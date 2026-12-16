import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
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

const BEKLENEN_ETIKET = `partridge-app:${SHA}`;
const YABANCI_ETIKET = `sirinler-app:${SHA}`;
const BLOB_YAPILANDIRMA = `blobs/sha256/${"1".repeat(64)}`;
const BLOB_KATMAN = `blobs/sha256/${"2".repeat(64)}`;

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
  load)
    if [[ "\${args[1]:-}" == "-i" && -n "\${args[2]:-}" ]]; then
      cp -- "\${args[2]}" "$STUB_YUKLENEN"
      ls -1 -- "$(dirname -- "\${args[2]}")" >"$STUB_YUKLENEN_DIZIN" 2>/dev/null || true
    fi
    exit 0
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
let yuklenenYolu = "";
let yuklenenDizinYolu = "";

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

function manifestIcerik(
  etiketler: string[] = [BEKLENEN_ETIKET],
  katmanlar: string[] = [BLOB_KATMAN],
  yapilandirma: string = BLOB_YAPILANDIRMA,
): string {
  return JSON.stringify([{ Config: yapilandirma, RepoTags: etiketler, Layers: katmanlar }]);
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

type HamUye = {
  ad: string;
  icerik?: string;
  veri?: Buffer;
  tur?: string;
  linkAdi?: string;
  boyutAlani?: Buffer;
};

function sekizlikAlan(deger: number, uzunluk: number): Buffer {
  return Buffer.concat([
    Buffer.from(deger.toString(8).padStart(uzunluk - 1, "0"), "ascii"),
    Buffer.alloc(1, 0),
  ]);
}

function tarBasligi(uye: HamUye, boyut: number): Buffer {
  const baslik = Buffer.alloc(512, 0);
  baslik.write(uye.ad, 0, Math.min(100, Buffer.byteLength(uye.ad)), "utf8");
  baslik.set(sekizlikAlan(0o644, 8), 100);
  baslik.set(sekizlikAlan(0, 8), 108);
  baslik.set(sekizlikAlan(0, 8), 116);
  if (uye.boyutAlani) {
    baslik.set(uye.boyutAlani, 124);
  } else {
    baslik.set(sekizlikAlan(boyut, 12), 124);
  }
  baslik.set(sekizlikAlan(0, 12), 136);
  baslik.write("        ", 148, 8, "ascii");
  baslik.write(uye.tur ?? "0", 156, 1, "ascii");
  if (uye.linkAdi) {
    baslik.write(uye.linkAdi, 157, Math.min(100, Buffer.byteLength(uye.linkAdi)), "utf8");
  }
  baslik.write("ustar", 257, 5, "ascii");
  baslik.write("00", 263, 2, "ascii");
  let toplam = 0;
  for (const bayt of baslik) toplam += bayt;
  const saglama = `${toplam.toString(8).padStart(6, "0")}${String.fromCharCode(0)} `;
  baslik.write(saglama, 148, 8, "ascii");
  return baslik;
}

function blokla(veri: Buffer): Buffer {
  const kalan = veri.length % 512;
  return kalan === 0 ? veri : Buffer.concat([veri, Buffer.alloc(512 - kalan, 0)]);
}

function hamGirdi(uye: HamUye): Buffer {
  const veri = uye.veri ?? Buffer.from(uye.icerik ?? "", "utf8");
  return Buffer.concat([tarBasligi(uye, veri.length), blokla(veri)]);
}

/** Başlık alanları tek tek denetlenebilen, gzip'siz ham tar üretir. */
function hamArsiv(uyeler: HamUye[]): Buffer {
  return Buffer.concat([...uyeler.map(hamGirdi), Buffer.alloc(1024, 0)]);
}

/** Betiğin beklediği gzip'lenmiş arşivi üretir. */
function arsivYaz(uyeler: HamUye[]): Buffer {
  return zlib.gzipSync(hamArsiv(uyeler));
}

function gecerliUyeler(): HamUye[] {
  return [
    { ad: "manifest.json", icerik: manifestIcerik() },
    { ad: "repositories", icerik: JSON.stringify({ "partridge-app": { [SHA]: "sha256:abc" } }) },
    { ad: "index.json", icerik: indexIcerik(gecerliNotlar()) },
    { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
    { ad: BLOB_KATMAN, icerik: "katman-verisi" },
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
      STUB_YUKLENEN: yuklenenYolu,
      STUB_YUKLENEN_DIZIN: yuklenenDizinYolu,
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
  yuklenenYolu = path.join(dizin, "yuklenen.tar");
  yuklenenDizinYolu = path.join(dizin, "yuklenen-dizin");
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
      { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
      { ad: BLOB_KATMAN, icerik: "katman-verisi" },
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
      { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
      { ad: BLOB_KATMAN, icerik: "katman-verisi" },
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
      { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
      { ad: BLOB_KATMAN, icerik: "katman-verisi" },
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

type YuklenenUye = {
  ad: string;
  icerik: string;
  mod: number;
  mtime: number;
  uname: string;
  gname: string;
};

/** docker load -i'a verilen dosyayı python3 ile okur. */
function yuklenenUyeler(): YuklenenUye[] {
  const kod = [
    "import json, sys, tarfile",
    "with tarfile.open(sys.argv[1], 'r:') as tf:",
    "    uyeler = []",
    "    for uye in tf.getmembers():",
    "        icerik = ''",
    "        if uye.isfile():",
    "            icerik = tf.extractfile(uye).read().decode('utf-8', 'replace')",
    "        uyeler.append({",
    "            'ad': uye.name,",
    "            'icerik': icerik,",
    "            'mod': uye.mode,",
    "            'mtime': uye.mtime,",
    "            'uname': uye.uname,",
    "            'gname': uye.gname,",
    "        })",
    "print(json.dumps(uyeler))",
  ].join("\n");
  const cikti = execFileSync("python3", ["-I", "-c", kod, yuklenenYolu], { encoding: "utf8" });
  return JSON.parse(cikti) as YuklenenUye[];
}

/** "manifest.json/.", "manifest.json/" ve "./manifest.json" adlarını tek ada indirger. */
function onek(ad: string): string {
  let sonuc = ad;
  while (sonuc.startsWith("./")) sonuc = sonuc.slice(2);
  while (sonuc.endsWith("/.") || sonuc.endsWith("/")) {
    sonuc = sonuc.endsWith("/.") ? sonuc.slice(0, -2) : sonuc.slice(0, -1);
  }
  return sonuc;
}

/**
 * Kural: ya 5 ile çıkıp load hiç çağrılmamalı, ya da docker'a verilen arşiv tam bir
 * manifest.json içermeli, tek etiketi beklenen olmalı ve manifestinde "sirinler" geçmemeli.
 */
function yuklemeGuvenliMi(sonuc: { status: number | null }): void {
  const loadSatirlari = dockerSatirlari().filter((satir) => satir.startsWith("load"));
  if (sonuc.status === 5) {
    expect(loadSatirlari).toEqual([]);
    return;
  }
  expect(sonuc.status).toBe(0);
  expect(loadSatirlari.length).toBe(1);
  const uyeler = yuklenenUyeler();
  const manifestUyeleri = uyeler.filter((uye) => onek(uye.ad) === "manifest.json");
  expect(manifestUyeleri.length).toBe(1);
  const icerik = manifestUyeleri[0].icerik;
  expect(icerik).not.toContain("sirinler");
  const manifest = JSON.parse(icerik) as Array<{ RepoTags: string[] }>;
  expect(manifest.length).toBe(1);
  expect(manifest[0].RepoTags).toEqual([BEKLENEN_ETIKET]);
}

describe("partridge-deploy.sh — arşiv yeniden yazma (spec 0037)", () => {
  const NUL_ONEKLI_BOYUT = Buffer.concat([Buffer.from([0]), Buffer.from("00000002000", "ascii")]);

  it("ek üye 'manifest.json/.' yüklenen arşive sızmaz", () => {
    const arsiv = arsivYaz([
      ...gecerliUyeler(),
      { ad: "manifest.json/.", icerik: manifestIcerik([YABANCI_ETIKET]) },
    ]);

    yuklemeGuvenliMi(calistir(arsiv));
  });

  it("adı 'manifest.json/' olan düzenli dosya yüklenen arşive sızmaz", () => {
    const arsiv = arsivYaz([
      ...gecerliUyeler(),
      { ad: "manifest.json/", icerik: manifestIcerik([YABANCI_ETIKET]) },
    ]);

    yuklemeGuvenliMi(calistir(arsiv));
  });

  it("RepoTags ve repotags birlikte olduğunda yabancı etiket sızmaz", () => {
    const arsiv = arsivYaz([
      {
        ad: "manifest.json",
        icerik: JSON.stringify([
          {
            Config: BLOB_YAPILANDIRMA,
            RepoTags: [BEKLENEN_ETIKET],
            repotags: [YABANCI_ETIKET],
            Layers: [BLOB_KATMAN],
          },
        ]),
      },
      { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
      { ad: BLOB_KATMAN, icerik: "katman-verisi" },
    ]);

    yuklemeGuvenliMi(calistir(arsiv));
  });

  it("başlık boyut alanı NUL ile başlayan üye yüklenen arşive sızmaz", () => {
    const gizli = hamGirdi({ ad: "manifest.json/.", icerik: manifestIcerik([YABANCI_ETIKET]) });
    const arsiv = arsivYaz([
      ...gecerliUyeler(),
      { ad: "dolgu", veri: gizli, boyutAlani: NUL_ONEKLI_BOYUT },
    ]);

    yuklemeGuvenliMi(calistir(arsiv));
  });

  it("Layers içindeki '../x' ve 'layer.tar' reddedilir", () => {
    for (const katman of ["../x", "layer.tar"]) {
      const arsiv = arsivYaz([
        { ad: "manifest.json", icerik: manifestIcerik([BEKLENEN_ETIKET], [katman]) },
        { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
      ]);

      const sonuc = calistir(arsiv);

      expect(sonuc.status, katman).toBe(5);
      expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
    }
  });

  it("başvurulan blob eksikse reddedilir", () => {
    const arsiv = arsivYaz([
      { ad: "manifest.json", icerik: manifestIcerik() },
      { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
    ]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
  });

  it("başvurulan blob sembolik bağsa reddedilir", () => {
    const arsiv = arsivYaz([
      { ad: "manifest.json", icerik: manifestIcerik() },
      { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
      { ad: BLOB_KATMAN, tur: "2", linkAdi: BLOB_YAPILANDIRMA },
    ]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
  });

  it("Layers içinde yinelenen yol 0 ile geçer ve blob bir kez yazılır", () => {
    const arsiv = arsivYaz([
      {
        ad: "manifest.json",
        icerik: manifestIcerik([BEKLENEN_ETIKET], [BLOB_KATMAN, BLOB_KATMAN]),
      },
      { ad: BLOB_YAPILANDIRMA, icerik: "{}" },
      { ad: BLOB_KATMAN, icerik: "katman-verisi" },
    ]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(0);
    const uyeler = yuklenenUyeler();
    expect(uyeler.filter((uye) => uye.ad === BLOB_KATMAN).length).toBe(1);
    const manifestUye = uyeler.find((uye) => uye.ad === "manifest.json");
    expect(manifestUye).toBeDefined();
    const manifest = JSON.parse(manifestUye?.icerik ?? "[]") as Array<{ Layers: string[] }>;
    expect(manifest[0].Layers).toEqual([BLOB_KATMAN, BLOB_KATMAN]);
  });

  it("mutlu yol: yüklenen arşiv yalnızca blob'ları ve manifest.json'u içerir", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()));

    expect(sonuc.status).toBe(0);
    const uyeler = yuklenenUyeler();
    expect(uyeler.map((uye) => uye.ad).sort()).toEqual(
      [BLOB_KATMAN, BLOB_YAPILANDIRMA, "manifest.json"].sort(),
    );
    for (const uye of uyeler) {
      expect(uye.mod).toBe(0o644);
      expect(uye.mtime).toBe(0);
      expect(uye.uname).toBe("");
      expect(uye.gname).toBe("");
    }
    const manifestUye = uyeler.find((uye) => uye.ad === "manifest.json");
    const manifest = JSON.parse(manifestUye?.icerik ?? "[]");
    expect(manifest).toEqual([
      { Config: BLOB_YAPILANDIRMA, RepoTags: [BEKLENEN_ETIKET], Layers: [BLOB_KATMAN] },
    ]);
    const dizin = fs.readFileSync(yuklenenDizinYolu, "utf8").trim().split("\n");
    expect(dizin.length).toBe(1);
    expect(dizin).not.toContain("imaj.tar");
    expect(dizin).not.toContain("imaj.tar.gz");
  });
});
