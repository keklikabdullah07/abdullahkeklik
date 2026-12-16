import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

/**
 * Sunucu deploy betiği (spec 0037) uçtan uca sınanır.
 * Gerçek docker/curl ASLA çalışmaz: PATH'in başına vekil betikler konur ve çağrılar kaydedilir.
 */

const KOK = process.cwd();
const BETIK = path.join(KOK, "scripts", "deploy", "partridge-deploy.sh");
const SHA = "a".repeat(40);
const ONCEKI_SHA = "b".repeat(40);
const ESKI1 = "c".repeat(40);
const ESKI2 = "d".repeat(40);
const ESKI3 = "e".repeat(40);

const DOCKER_VEKILI = `#!/usr/bin/env bash
set -uo pipefail
printf '%s\\n' "$*" >> "$STUB_DOCKER_GUNLUK"
args=("$@")
bicim=""
imaj=""
for ((i = 0; i < \${#args[@]}; i++)); do
  if [[ "\${args[$i]}" == "--format" ]]; then bicim="\${args[$((i + 1))]}"; fi
  if [[ "\${args[$i]}" == "--image" ]]; then imaj="\${args[$((i + 1))]}"; fi
done
case "\${args[0]:-}" in
  service)
    if [[ "\${args[1]:-}" == "inspect" ]]; then
      mevcut="$(cat "$STUB_DURUM")"
      if [[ "$bicim" == *"UpdateStatus"* ]]; then
        printf '%s|%s\\n' "$mevcut" "\${STUB_GUNCELLEME_DURUMU:-completed}"
      else
        printf '%s\\n' "$mevcut"
      fi
      exit 0
    fi
    if [[ "\${args[1]:-}" == "update" ]]; then
      if [[ "\${STUB_GUNCELLEME_BASARISIZ:-0}" == "1" ]]; then exit 1; fi
      printf '%s' "$imaj" > "$STUB_DURUM"
      exit 0
    fi
    ;;
  images)
    cat "$STUB_ETIKETLER"
    exit 0
    ;;
  rmi)
    exit "\${STUB_RMI_KOD:-0}"
    ;;
esac
exit 0
`;

const CURL_VEKILI = `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$STUB_CURL_GUNLUK"
if [[ "\${STUB_CURL_BASARISIZ:-0}" == "1" ]]; then exit 22; fi
exit 0
`;

let dizin = "";
let binDizini = "";
let geciciKok = "";
let logYolu = "";
let kilitYolu = "";
let durumDosyasi = "";
let etiketDosyasi = "";
let dockerGunluk = "";
let curlGunluk = "";
let arsivSayac = 0;

function vekilYaz(ad: string, icerik: string): void {
  const yol = path.join(binDizini, ad);
  fs.writeFileSync(yol, icerik, { mode: 0o755 });
  fs.chmodSync(yol, 0o755);
}

function dockerSatirlari(): string[] {
  if (!fs.existsSync(dockerGunluk)) return [];
  return fs
    .readFileSync(dockerGunluk, "utf8")
    .split("\n")
    .filter((satir) => satir.length > 0);
}

function curlSatirlari(): string[] {
  if (!fs.existsSync(curlGunluk)) return [];
  return fs
    .readFileSync(curlGunluk, "utf8")
    .split("\n")
    .filter((satir) => satir.length > 0);
}

function manifestIcerik(etiketler: string[] = [`partridge-app:${SHA}`]): string {
  return JSON.stringify([{ Config: "blobs/sha256/abc", RepoTags: etiketler, Layers: [] }]);
}

function indexIcerik(notlar: Record<string, string>): string {
  return JSON.stringify({ schemaVersion: 2, manifests: [{ annotations: notlar }] });
}

function gecerliNotlar(): Record<string, string> {
  return {
    "io.containerd.image.name": `docker.io/library/partridge-app:${SHA}`,
    "org.opencontainers.image.ref.name": SHA,
  };
}

/** python3 ile gzip'lenmiş tar üretir (stdlib dışına çıkmaz). */
function arsivYaz(uyeler: Array<{ ad: string; icerik: string }>): Buffer {
  const kod = [
    "import io, json, sys, tarfile",
    "uyeler = json.loads(sys.argv[1])",
    "with tarfile.open(sys.argv[2], 'w:gz') as tf:",
    "    for uye in uyeler:",
    "        veri = uye['icerik'].encode('utf-8')",
    "        bilgi = tarfile.TarInfo(uye['ad'])",
    "        bilgi.size = len(veri)",
    "        bilgi.mtime = 0",
    "        tf.addfile(bilgi, io.BytesIO(veri))",
  ].join("\n");
  arsivSayac += 1;
  const cikti = path.join(geciciKok, `arsiv-${arsivSayac}.tar.gz`);
  execFileSync("python3", ["-I", "-c", kod, JSON.stringify(uyeler), cikti]);
  return fs.readFileSync(cikti);
}

function gecerliUyeler(): Array<{ ad: string; icerik: string }> {
  return [
    { ad: "manifest.json", icerik: manifestIcerik() },
    { ad: "repositories", icerik: JSON.stringify({ "partridge-app": { [SHA]: "sha256:abc" } }) },
    { ad: "index.json", icerik: indexIcerik(gecerliNotlar()) },
    { ad: "blobs/sha256/abc", icerik: "{}" },
  ];
}

function calistir(girdi: string | Buffer, ek: Record<string, string> = {}) {
  return spawnSync("bash", [BETIK], {
    input: girdi,
    encoding: "utf8",
    timeout: 30000,
    env: {
      ...process.env,
      PATH: `${binDizini}${path.delimiter}${process.env.PATH ?? ""}`,
      SSH_ORIGINAL_COMMAND: SHA,
      PARTRIDGE_LOG: logYolu,
      PARTRIDGE_LOCK: kilitYolu,
      PARTRIDGE_TMP: geciciKok,
      PARTRIDGE_BEKLE: "0",
      STUB_DOCKER_GUNLUK: dockerGunluk,
      STUB_CURL_GUNLUK: curlGunluk,
      STUB_DURUM: durumDosyasi,
      STUB_ETIKETLER: etiketDosyasi,
      ...ek,
    },
  });
}

beforeEach(() => {
  dizin = fs.mkdtempSync(path.join(os.tmpdir(), "partridge-deploy-test-"));
  binDizini = path.join(dizin, "bin");
  geciciKok = path.join(dizin, "tmp");
  fs.mkdirSync(binDizini);
  fs.mkdirSync(geciciKok);
  logYolu = path.join(dizin, "deploy.log");
  kilitYolu = path.join(dizin, "deploy.lock");
  durumDosyasi = path.join(dizin, "servis-imaj");
  etiketDosyasi = path.join(dizin, "etiketler");
  dockerGunluk = path.join(dizin, "docker-cagrilari");
  curlGunluk = path.join(dizin, "curl-cagrilari");
  vekilYaz("docker", DOCKER_VEKILI);
  vekilYaz("curl", CURL_VEKILI);
  fs.writeFileSync(durumDosyasi, `partridge-app:${ONCEKI_SHA}`);
  // En yeniden eskiye yerel etiketler; "latest" 40 haneli olmadığı için dokunulmamalı.
  fs.writeFileSync(etiketDosyasi, [SHA, ESKI1, ESKI2, ESKI3, "latest", ONCEKI_SHA].join("\n"));
});

afterEach(() => {
  fs.rmSync(dizin, { recursive: true, force: true });
});

describe("partridge-deploy.sh — girdi kapıları", () => {
  it("geçersiz SHA reddedilir ve docker hiç çağrılmaz", () => {
    for (const kotu of ["bash", "", `${SHA}; id`, SHA.toUpperCase(), SHA.slice(0, 39)]) {
      const sonuc = calistir("", { SSH_ORIGINAL_COMMAND: kotu });

      expect(sonuc.status, `"${kotu}" reddedilmeli`).toBe(2);
      expect(dockerSatirlari()).toEqual([]);
    }
  });

  it("yabancı etiketli arşiv reddedilir ve load çağrılmaz", () => {
    const arsiv = arsivYaz([
      { ad: "manifest.json", icerik: manifestIcerik([`sirinler-app:${SHA}`]) },
      { ad: "blobs/sha256/abc", icerik: "{}" },
    ]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
  });

  it("iki etiketten biri yabancıysa reddedilir", () => {
    const arsiv = arsivYaz([
      {
        ad: "manifest.json",
        icerik: manifestIcerik([`partridge-app:${SHA}`, `sirinler-app:${SHA}`]),
      },
      { ad: "blobs/sha256/abc", icerik: "{}" },
    ]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
  });

  it("index.json notasyonunda yabancı ad varsa reddedilir", () => {
    const uyeler = gecerliUyeler().map((uye) =>
      uye.ad === "index.json"
        ? {
            ad: "index.json",
            icerik: indexIcerik({
              "io.containerd.image.name": `docker.io/library/sirinler-app:${SHA}`,
              "org.opencontainers.image.ref.name": SHA,
            }),
          }
        : uye,
    );

    const sonuc = calistir(arsivYaz(uyeler));

    expect(sonuc.status).toBe(5);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
  });

  it("yinelenen manifest.json reddedilir", () => {
    const arsiv = arsivYaz([
      { ad: "./manifest.json", icerik: manifestIcerik() },
      { ad: "manifest.json", icerik: manifestIcerik() },
      { ad: "blobs/sha256/abc", icerik: "{}" },
    ]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
  });

  it("boyut sınırını aşan girdi 4 ile çıkar", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), { PARTRIDGE_MAX_GZ: "16" });

    expect(sonuc.status).toBe(4);
    expect(dockerSatirlari()).toEqual([]);
  });

  it("bozuk gzip 4 ile çıkar", () => {
    const sonuc = calistir("bu bir gzip arşivi değil");

    expect(sonuc.status).toBe(4);
    expect(dockerSatirlari()).toEqual([]);
  });
});

describe("partridge-deploy.sh — yayın akışı", () => {
  it("mutlu yol: load güncellemeden önce gelir ve temizlik yalnızca 40 haneli etiket siler", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()));
    const satirlar = dockerSatirlari();

    expect(sonuc.status).toBe(0);
    expect(sonuc.stdout).toContain(`DEPLOY BASARILI: ${SHA}`);

    const loadSira = satirlar.findIndex((satir) => satir.startsWith("load"));
    const guncellemeSira = satirlar.findIndex((satir) => satir.startsWith("service update"));
    expect(loadSira).toBeGreaterThanOrEqual(0);
    expect(guncellemeSira).toBeGreaterThan(loadSira);
    expect(satirlar[guncellemeSira]).toContain(`--image partridge-app:${SHA}`);
    expect(satirlar[guncellemeSira]).toContain("--update-order start-first");
    expect(satirlar[guncellemeSira]).toContain("--update-failure-action rollback");

    const rmiSatirlari = satirlar.filter((satir) => satir.startsWith("rmi"));
    expect(rmiSatirlari).toEqual([`rmi partridge-app:${ESKI3}`]);
    expect(rmiSatirlari.join(" ")).not.toContain("latest");
    expect(rmiSatirlari.join(" ")).not.toContain(" -f");
    expect(curlSatirlari().length).toBe(1);
  });

  it("sağlık kontrolü başarısızsa 6 ile çıkar ve servis önceki imaja döner", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), { STUB_CURL_BASARISIZ: "1" });
    const guncellemeler = dockerSatirlari().filter((satir) => satir.startsWith("service update"));

    expect(sonuc.status).toBe(6);
    expect(curlSatirlari().length).toBe(10);
    expect(guncellemeler.length).toBe(2);
    expect(guncellemeler[0]).toContain(`--image partridge-app:${SHA}`);
    expect(guncellemeler[1]).toContain(`--image partridge-app:${ONCEKI_SHA}`);
    expect(fs.readFileSync(durumDosyasi, "utf8")).toBe(`partridge-app:${ONCEKI_SHA}`);
    expect(sonuc.stdout).toContain("GERİ ALMA BAŞARILI");
  });
});
