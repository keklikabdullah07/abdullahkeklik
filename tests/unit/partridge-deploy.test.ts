import { execFileSync, spawn, spawnSync } from "node:child_process";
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
durum_oku() {
  local dizi="\${STUB_GUNCELLEME_DURUMLARI:-}"
  if [[ -z "$dizi" ]]; then
    printf '%s' "\${STUB_GUNCELLEME_DURUMU:-completed}"
    return 0
  fi
  local sayac=0
  if [[ -f "$STUB_DURUM_SAYAC" ]]; then
    sayac="$(cat "$STUB_DURUM_SAYAC")"
  fi
  printf '%s' "$((sayac + 1))" > "$STUB_DURUM_SAYAC"
  local IFS=,
  local -a diziler=($dizi)
  local adet=\${#diziler[@]}
  local dizin=$sayac
  if ((dizin >= adet)); then dizin=$((adet - 1)); fi
  printf '%s' "\${diziler[$dizin]}"
}

case "\${args[0]:-}" in
  service)
    if [[ "\${args[1]:-}" == "inspect" ]]; then
      mevcut="$(cat "$STUB_DURUM")"
      if [[ "$bicim" == *"UpdateStatus"* && "$bicim" == *"ContainerSpec.Image"* ]]; then
        printf '%s|%s\\n' "$mevcut" "$(durum_oku)"
      elif [[ "$bicim" == *"UpdateStatus"* ]]; then
        printf '%s\\n' "$(durum_oku)"
      else
        printf '%s\\n' "$mevcut"
      fi
      exit 0
    fi
    if [[ "\${args[1]:-}" == "update" ]]; then
      if [[ "\${STUB_GUNCELLEME_DURAKLA:-0}" == "1" && ! -e "$STUB_GUNCELLEME_SERBEST" ]]; then
        : > "$STUB_GUNCELLEME_SINYAL"
        for ((k = 0; k < 400; k++)); do
          [[ -e "$STUB_GUNCELLEME_SERBEST" ]] && break
          sleep 0.05
        done
      fi
      if [[ -n "\${STUB_GUNCELLEME_UYKU:-}" && ! -e "$STUB_UYKU_YAPILDI" ]]; then
        : > "$STUB_UYKU_YAPILDI"
        exec sleep "$STUB_GUNCELLEME_UYKU"
      fi
      if [[ "\${STUB_GUNCELLEME_BASARISIZ:-0}" == "1" ]]; then exit 1; fi
      if [[ -n "\${STUB_GUNCELLEME_BASARISIZ_IMAJ:-}" && "$imaj" == "$STUB_GUNCELLEME_BASARISIZ_IMAJ" ]]; then
        exit 1
      fi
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

const GERCEK_TIMEOUT = execFileSync("bash", ["-c", "command -v timeout"], {
  encoding: "utf8",
}).trim();

/** Betiğin service update çağrılarını gerçekten `timeout` ile sardığını kaydeder. */
const TIMEOUT_VEKILI = `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$STUB_TIMEOUT_GUNLUK"
exec "${GERCEK_TIMEOUT}" "$@"
`;

const CURL_VEKILI = `#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$STUB_CURL_GUNLUK"
if [[ "\${STUB_CURL_BASARISIZ:-0}" == "1" ]]; then exit 22; fi
if [[ -n "\${STUB_CURL_BASARISIZ_SAYI:-}" ]]; then
  sayac=0
  if [[ -f "$STUB_CURL_SAYAC" ]]; then sayac="$(cat "$STUB_CURL_SAYAC")"; fi
  sayac=$((sayac + 1))
  printf '%s' "$sayac" > "$STUB_CURL_SAYAC"
  if ((sayac <= STUB_CURL_BASARISIZ_SAYI)); then exit 22; fi
fi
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
let sinyalYolu = "";
let serbestYolu = "";
let uykuYapildiYolu = "";
let durumSayacYolu = "";
let timeoutGunluk = "";
let curlSayacYolu = "";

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

/** Hazır parçalardan (başlık + veri blokları) gzip'li arşiv üretir. */
function gzipParcalari(parcalar: Buffer[]): Buffer {
  return zlib.gzipSync(Buffer.concat([...parcalar, Buffer.alloc(1024, 0)]));
}

/** "%d keyword=value\n" biçiminde tek bir PAX kaydı üretir. */
function paxKayit(anahtar: string, deger: string): Buffer {
  const govde = ` ${anahtar}=${deger}\n`;
  let uzunluk = govde.length + 1;
  while (String(uzunluk).length + govde.length !== uzunluk) uzunluk += 1;
  return Buffer.from(`${uzunluk}${govde}`, "ascii");
}

/** PAX genişletilmiş başlığı (typeflag 'x') ve ardından gelen üyeyi üretir. */
function paxliGirdi(uye: HamUye, kayitlar: Buffer[]): Buffer {
  const veri = uye.veri ?? Buffer.from(uye.icerik ?? "", "utf8");
  const kayitVerisi = Buffer.concat(kayitlar);
  const paxBaslik = tarBasligi({ ad: "PaxHeaders.0/uye", tur: "x" }, kayitVerisi.length);
  return Buffer.concat([
    paxBaslik,
    blokla(kayitVerisi),
    tarBasligi(uye, veri.length),
    blokla(veri),
  ]);
}

/** GNU sparse 0.0 PAX kayıtları: depolanan veri küçük, beyan edilen boyut 200 MB. */
function sparseKayitlari(): Buffer[] {
  return [
    paxKayit("GNU.sparse.size", "200000000"),
    paxKayit("GNU.sparse.numbytes", "5"),
    paxKayit("GNU.sparse.offset", "0"),
  ];
}

// --- Bellek sınırını aşan PAX başlığı: sabit uzunluklu, benzersiz anahtarlı kayıtlar. ---
const PAX_SABLON = Buffer.from(`115 c00000000=${"x".repeat(100)}\n`, "ascii");
const PAX_BASLIK_BOYUTU = 300_000_000;

function buyukPaxParcasi(ilkIndis: number, adet: number): Buffer {
  const parca = Buffer.alloc(adet * PAX_SABLON.length);
  for (let i = 0; i < adet; i++) {
    const bas = i * PAX_SABLON.length;
    PAX_SABLON.copy(parca, bas);
    let n = ilkIndis + i;
    for (let h = 7; h >= 0; h--) {
      parca[bas + 5 + h] = 48 + (n % 10);
      n = Math.floor(n / 10);
    }
  }
  return parca;
}

/** ~300 MB'lık geçerli PAX başlığını parça parça üretip gzip'li dosyaya yazar. */
async function buyukPaxArsiviGz(
  yol: string,
  digerParcalar: Buffer[],
  baslikBoyutu: number = PAX_BASLIK_BOYUTU,
): Promise<Buffer> {
  const kayitSayisi = Math.ceil(baslikBoyutu / PAX_SABLON.length);
  const kayitBoyutu = kayitSayisi * PAX_SABLON.length;
  const akis = zlib.createGzip({ level: 1 });
  const dosya = fs.createWriteStream(yol);
  const bitti = new Promise<void>((cozumle, reddet) => {
    dosya.on("close", () => cozumle());
    dosya.on("error", reddet);
  });
  akis.pipe(dosya);
  const yaz = async (veri: Buffer): Promise<void> => {
    if (!akis.write(veri)) {
      await new Promise<void>((cozumle) => akis.once("drain", () => cozumle()));
    }
  };
  await yaz(tarBasligi({ ad: "PaxHeaders.0/uye", tur: "x" }, kayitBoyutu));
  const parcaAdet = 8000;
  for (let i = 0; i < kayitSayisi; i += parcaAdet) {
    await yaz(buyukPaxParcasi(i, Math.min(parcaAdet, kayitSayisi - i)));
  }
  await yaz(Buffer.alloc((512 - (kayitBoyutu % 512)) % 512, 0));
  for (const parca of digerParcalar) await yaz(parca);
  await yaz(Buffer.alloc(1024, 0));
  akis.end();
  await bitti;
  return fs.readFileSync(yol);
}

/** Geçici kökte sınırdan büyük dosya kaldı mı? */
function buyukDosyalar(sinir = 1024 * 1024): string[] {
  const bulunan: string[] = [];
  const gez = (dizin: string): void => {
    for (const giris of fs.readdirSync(dizin, { withFileTypes: true })) {
      const tamYol = path.join(dizin, giris.name);
      if (giris.isDirectory()) gez(tamYol);
      else if (fs.statSync(tamYol).size > sinir) bulunan.push(tamYol);
    }
  };
  if (fs.existsSync(geciciKok)) gez(geciciKok);
  return bulunan;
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

function timeoutSatirlari(): string[] {
  if (!fs.existsSync(timeoutGunluk)) return [];
  return fs
    .readFileSync(timeoutGunluk, "utf8")
    .split("\n")
    .filter((satir) => satir.length > 0);
}

/** UpdateStatus.State kaç kez okundu? */
function okunanDurumSayisi(): number {
  if (!fs.existsSync(durumSayacYolu)) return 0;
  return Number.parseInt(fs.readFileSync(durumSayacYolu, "utf8").trim(), 10);
}

function ortam(ek: Record<string, string>): NodeJS.ProcessEnv {
  return {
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
    STUB_GUNCELLEME_SINYAL: sinyalYolu,
    STUB_GUNCELLEME_SERBEST: serbestYolu,
    STUB_UYKU_YAPILDI: uykuYapildiYolu,
    STUB_DURUM_SAYAC: durumSayacYolu,
    STUB_TIMEOUT_GUNLUK: timeoutGunluk,
    STUB_CURL_SAYAC: curlSayacYolu,
    ...ek,
  };
}

function bekleDosya(yol: string, zamanAsimiMs = 15000): Promise<void> {
  return new Promise((cozumle, reddet) => {
    const baslangic = Date.now();
    const denetle = (): void => {
      if (fs.existsSync(yol)) {
        cozumle();
        return;
      }
      if (Date.now() - baslangic > zamanAsimiMs) {
        reddet(new Error(`zaman aşımı: ${yol}`));
        return;
      }
      setTimeout(denetle, 20);
    };
    denetle();
  });
}

/**
 * Betiği asenkron çalıştırır; vekil servis güncellemesinin ortasında sinyal verir,
 * test o anda çocuğun stdout okuyucusunu kapatır (SSH bağlantısı koptu).
 */
function calistirKopuk(girdi: Buffer, ek: Record<string, string> = {}) {
  return new Promise<{ status: number | null; stdout: string; stderr: string }>(
    (cozumle, reddet) => {
      const cocuk = spawn("bash", [BETIK], { env: ortam(ek), stdio: ["pipe", "pipe", "pipe"] });
      const ciktiAkisi = cocuk.stdout;
      const hataAkisi = cocuk.stderr;
      const girdiAkisi = cocuk.stdin;
      if (!ciktiAkisi || !hataAkisi || !girdiAkisi) {
        cocuk.kill("SIGKILL");
        reddet(new Error("çocuk süreç akışları kurulamadı"));
        return;
      }

      let stdout = "";
      let stderr = "";

      ciktiAkisi.setEncoding("utf8");
      ciktiAkisi.on("data", (parca: string) => {
        stdout += parca;
      });
      ciktiAkisi.on("error", () => {});
      hataAkisi.setEncoding("utf8");
      hataAkisi.on("data", (parca: string) => {
        stderr += parca;
      });
      hataAkisi.on("error", () => {});
      girdiAkisi.on("error", () => {});
      girdiAkisi.end(girdi);

      const zamanAsimi = setTimeout(() => {
        cocuk.kill("SIGKILL");
        reddet(new Error("betik zaman aşımına uğradı"));
      }, 30000);

      cocuk.on("error", (hata) => {
        clearTimeout(zamanAsimi);
        reddet(hata);
      });
      cocuk.on("close", (kod) => {
        clearTimeout(zamanAsimi);
        cozumle({ status: kod, stdout, stderr });
      });

      bekleDosya(sinyalYolu)
        .then(() => {
          ciktiAkisi.destroy();
          fs.writeFileSync(serbestYolu, "");
        })
        .catch((hata: unknown) => {
          clearTimeout(zamanAsimi);
          cocuk.kill("SIGKILL");
          reddet(hata instanceof Error ? hata : new Error(String(hata)));
        });
    },
  );
}

function calistir(girdi: string | Buffer, ek: Record<string, string> = {}) {
  return spawnSync("bash", [BETIK], {
    input: girdi,
    encoding: "utf8",
    timeout: 30000,
    env: ortam(ek),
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
  sinyalYolu = path.join(dizin, "guncelleme-sinyali");
  serbestYolu = path.join(dizin, "guncelleme-serbest");
  uykuYapildiYolu = path.join(dizin, "uyku-yapildi");
  durumSayacYolu = path.join(dizin, "durum-sayaci");
  timeoutGunluk = path.join(dizin, "timeout-cagrilari");
  curlSayacYolu = path.join(dizin, "curl-sayaci");
  vekilYaz("docker", DOCKER_VEKILI);
  vekilYaz("curl", CURL_VEKILI);
  vekilYaz("timeout", TIMEOUT_VEKILI);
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

  it("sağlık kontrolü hep başarısızsa geri alma da başarısız olur ve 7 ile çıkar", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), { STUB_CURL_BASARISIZ: "1" });
    const guncellemeler = dockerSatirlari().filter((satir) => satir.startsWith("service update"));

    expect(sonuc.status).toBe(7);
    expect(curlSatirlari().length).toBe(20);
    expect(guncellemeler.length).toBe(2);
    expect(guncellemeler[0]).toContain(`--image partridge-app:${SHA}`);
    expect(guncellemeler[1]).toContain(`--image partridge-app:${ONCEKI_SHA}`);
    expect(fs.readFileSync(durumDosyasi, "utf8")).toBe(`partridge-app:${ONCEKI_SHA}`);
    expect(sonuc.stdout).toContain("GERİ ALMA BAŞARISIZ");
    expect(sonuc.stdout).not.toContain("GERİ ALMA BAŞARILI");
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

describe("partridge-deploy.sh — dayanıklılık (spec 0037, 2. tur)", () => {
  it("sayısal olmayan PARTRIDGE_GUNCELLE_SN reddedilir", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), { PARTRIDGE_GUNCELLE_SN: "abc" });

    expect(sonuc.status).toBe(1);
    expect(dockerSatirlari()).toEqual([]);
  });

  it("kilit alındıktan sonra öldürülmüş çalışmaların kalıntıları silinir, yabancı dizinler kalır", () => {
    const kalinti = path.join(geciciKok, "partridge-deploy.abc123");
    fs.mkdirSync(kalinti);
    fs.writeFileSync(path.join(kalinti, "imaj.tar"), "kalıntı");
    const yabanciDizin = path.join(geciciKok, "baska-dizin");
    fs.mkdirSync(yabanciDizin);
    fs.writeFileSync(path.join(yabanciDizin, "dosya"), "dokunulma");
    const yabanciDosya = path.join(geciciKok, "partridge-deploy.dosya");
    fs.writeFileSync(yabanciDosya, "dosya");
    const benzerAd = path.join(geciciKok, "xpartridge-deploy.def456");
    fs.mkdirSync(benzerAd);

    const sonuc = calistir(arsivYaz(gecerliUyeler()));

    expect(sonuc.status).toBe(0);
    expect(fs.existsSync(kalinti)).toBe(false);
    expect(fs.existsSync(yabanciDizin)).toBe(true);
    expect(fs.readFileSync(path.join(yabanciDizin, "dosya"), "utf8")).toBe("dokunulma");
    expect(fs.existsSync(yabanciDosya)).toBe(true);
    expect(fs.existsSync(benzerAd)).toBe(true);
  });

  it("canlı commit yeniden dağıtılırken load ve güncelleme atlanır", () => {
    fs.writeFileSync(durumDosyasi, `${BEKLENEN_ETIKET}@sha256:${"f".repeat(64)}`);

    const sonuc = calistir(arsivYaz(gecerliUyeler()));
    const satirlar = dockerSatirlari();

    expect(sonuc.status).toBe(0);
    expect(sonuc.stdout).toContain(`ZATEN YAYINDA: ${SHA}`);
    expect(satirlar.filter((satir) => satir.startsWith("load"))).toEqual([]);
    expect(satirlar.filter((satir) => satir.startsWith("service update"))).toEqual([]);
    expect(satirlar.filter((satir) => satir.startsWith("rmi"))).toEqual([]);
    expect(curlSatirlari().length).toBe(1);
  });

  it("canlı commit doğrulaması başarısızsa geri alma yapılmadan 6 ile çıkar", () => {
    fs.writeFileSync(durumDosyasi, `${BEKLENEN_ETIKET}@sha256:${"f".repeat(64)}`);

    const sonuc = calistir(arsivYaz(gecerliUyeler()), { STUB_CURL_BASARISIZ: "1" });
    const satirlar = dockerSatirlari();

    expect(sonuc.status).toBe(6);
    expect(curlSatirlari().length).toBe(10);
    expect(satirlar.filter((satir) => satir.startsWith("load"))).toEqual([]);
    expect(satirlar.filter((satir) => satir.startsWith("service update"))).toEqual([]);
    expect(sonuc.stdout).not.toContain("GERİ ALMA");
  });

  it("güncelleme zaman aşımı başarısızlıktır ve geri alma önceki imajı yeniden gönderir", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), {
      PARTRIDGE_GUNCELLE_SN: "1",
      STUB_GUNCELLEME_UYKU: "5",
    });
    const guncellemeler = dockerSatirlari().filter((satir) => satir.startsWith("service update"));
    const sarilanlar = timeoutSatirlari().filter((satir) =>
      satir.includes("docker service update"),
    );

    expect(sonuc.status).toBe(6);
    expect(guncellemeler.length).toBe(2);
    expect(guncellemeler[0]).toContain(`--image partridge-app:${SHA}`);
    expect(guncellemeler[1]).toContain(`--image partridge-app:${ONCEKI_SHA}`);
    expect(sarilanlar.length).toBe(2);
    expect(sarilanlar[0].startsWith("1 ")).toBe(true);
    expect(sarilanlar[1].startsWith("1 ")).toBe(true);
    expect(fs.readFileSync(durumDosyasi, "utf8")).toBe(`partridge-app:${ONCEKI_SHA}`);
    expect(sonuc.stdout).toContain("GERİ ALMA BAŞARILI");
  }, 30000);

  it("güncelleme durumu updating → completed olduğunda doğrulama geçer", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), {
      STUB_GUNCELLEME_DURUMLARI: "updating,completed",
    });

    expect(sonuc.status).toBe(0);
    expect(okunanDurumSayisi()).toBe(2);
  });

  it("güncelleme durumu hep updating kalırsa 10 yoklamadan sonra başarısız olur", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), { STUB_GUNCELLEME_DURUMLARI: "updating" });

    expect(sonuc.status).toBe(6);
    expect(okunanDurumSayisi()).toBe(10);
    expect(sonuc.stdout).toContain("GERİ ALMA BAŞARILI");
  }, 30000);

  it("rollback_* durumu ilk yoklamada reddedilir", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), {
      STUB_GUNCELLEME_DURUMLARI: "rollback_paused",
    });

    expect(sonuc.status).toBe(6);
    expect(okunanDurumSayisi()).toBe(1);
  });

  it("SSH bağlantısı koparsa betik ve geri alma durmaz", async () => {
    const sonuc = await calistirKopuk(arsivYaz(gecerliUyeler()), {
      STUB_CURL_BASARISIZ: "1",
      STUB_GUNCELLEME_DURAKLA: "1",
    });
    const guncellemeler = dockerSatirlari().filter((satir) => satir.startsWith("service update"));

    expect(sonuc.status).toBe(7);
    expect(guncellemeler.length).toBe(2);
    expect(guncellemeler[1]).toContain(`--image partridge-app:${ONCEKI_SHA}`);
    expect(fs.readFileSync(logYolu, "utf8")).toContain("GERİ ALMA BAŞARISIZ");
  }, 40000);
});

describe("partridge-deploy.sh — doğrulayıcı kaynak sınırları (spec 0037, 4. tur)", () => {
  it("PAX sparse üye: yükleme küçük, beyan 200 MB → 5, load yok, 1 MB üstü çıktı yok", () => {
    const arsiv = gzipParcalari([
      paxliGirdi({ ad: BLOB_KATMAN, veri: Buffer.from("abcde", "ascii") }, sparseKayitlari()),
      ...gecerliUyeler()
        .filter((uye) => uye.ad !== BLOB_KATMAN)
        .map(hamGirdi),
    ]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(sonuc.stdout).toContain("SPARSE");
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
    expect(fs.existsSync(yuklenenYolu)).toBe(false);
    expect(buyukDosyalar()).toEqual([]);
  }, 30000);

  it("2001 boş üye → 5, load yok", () => {
    const bosUyeler = Array.from({ length: 2001 }, () => hamGirdi({ ad: "", icerik: "" }));
    const arsiv = gzipParcalari([...bosUyeler, ...gecerliUyeler().map(hamGirdi)]);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(sonuc.stdout).toContain("MAKS_UYE");
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
    expect(fs.existsSync(yuklenenYolu)).toBe(false);
  }, 30000);

  it("bellek sınırını aşan PAX başlığı → 5, load yok", async () => {
    // Kontrol: aynı kayıt biçimiyle küçük bir PAX başlığı geçerlidir; tek fark boyuttur.
    const kontrolArsiv = await buyukPaxArsiviGz(
      path.join(dizin, "kucuk-pax.tar.gz"),
      gecerliUyeler().map(hamGirdi),
      1_000_000,
    );
    const kontrol = calistir(kontrolArsiv);
    expect(kontrol.status).toBe(0);

    // Kontrol çalışmasının kayıtları silinir; aşağıdaki iddialar yalnızca büyük arşive bakar.
    fs.rmSync(dockerGunluk, { force: true });
    fs.rmSync(yuklenenYolu, { force: true });

    const arsiv = await buyukPaxArsiviGz(
      path.join(dizin, "buyuk-pax.tar.gz"),
      gecerliUyeler().map(hamGirdi),
    );

    // Yükleme küçüktür: PARTRIDGE_MAX_GZ reddetme nedeni olmamalı.
    expect(arsiv.length).toBeLessThan(64 * 1024 * 1024);

    const sonuc = calistir(arsiv);

    expect(sonuc.status).toBe(5);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("load"))).toEqual([]);
    expect(fs.existsSync(yuklenenYolu)).toBe(false);
    expect(buyukDosyalar()).toEqual([]);
  }, 30000);

  it("mutlu yol kaynak sınırları altında da geçer", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()));

    expect(sonuc.status).toBe(0);
    expect(
      yuklenenUyeler()
        .map((uye) => uye.ad)
        .sort(),
    ).toEqual([BLOB_KATMAN, BLOB_YAPILANDIRMA, "manifest.json"].sort());
  });
});

describe("partridge-deploy.sh — dürüst geri alma raporlaması (spec 0037, 4. tur)", () => {
  it("yeni imajda curl başarısız, geri almadan sonra sağlık geçerse 6 ve başarı satırı", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), { STUB_CURL_BASARISIZ_SAYI: "10" });
    const guncellemeler = dockerSatirlari().filter((satir) => satir.startsWith("service update"));

    expect(sonuc.status).toBe(6);
    expect(curlSatirlari().length).toBe(11);
    expect(guncellemeler.length).toBe(2);
    expect(guncellemeler[1]).toContain(`--image partridge-app:${ONCEKI_SHA}`);
    expect(fs.readFileSync(durumDosyasi, "utf8")).toBe(`partridge-app:${ONCEKI_SHA}`);
    expect(sonuc.stdout).toContain("GERİ ALMA BAŞARILI");
  }, 30000);

  it("curl hep başarısızsa 7 ve başarısızlık satırı", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), { STUB_CURL_BASARISIZ: "1" });

    expect(sonuc.status).toBe(7);
    expect(curlSatirlari().length).toBe(20);
    expect(sonuc.stdout).toContain("GERİ ALMA BAŞARISIZ");
    expect(sonuc.stdout).not.toContain("GERİ ALMA BAŞARILI");
  }, 30000);

  it("geri alma güncellemesi hata verirse 7", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), {
      STUB_CURL_BASARISIZ: "1",
      STUB_GUNCELLEME_BASARISIZ_IMAJ: `partridge-app:${ONCEKI_SHA}`,
    });
    const guncellemeler = dockerSatirlari().filter((satir) => satir.startsWith("service update"));

    expect(sonuc.status).toBe(7);
    expect(curlSatirlari().length).toBe(10);
    expect(guncellemeler.length).toBe(2);
    expect(sonuc.stdout).toContain("geri alma komutu hata verdi");
    expect(sonuc.stdout).not.toContain("GERİ ALMA BAŞARILI");
  }, 30000);
});

describe("partridge-deploy.sh — canlı commit rollback_completed (spec 0037, 4. tur)", () => {
  it("canlı commit dalında rollback_completed kabul edilir", () => {
    fs.writeFileSync(durumDosyasi, `${BEKLENEN_ETIKET}@sha256:${"f".repeat(64)}`);

    const sonuc = calistir(arsivYaz(gecerliUyeler()), {
      STUB_GUNCELLEME_DURUMLARI: "rollback_completed",
    });
    const satirlar = dockerSatirlari();

    expect(sonuc.status).toBe(0);
    expect(sonuc.stdout).toContain(`ZATEN YAYINDA: ${SHA}`);
    expect(satirlar.filter((satir) => satir.startsWith("load"))).toEqual([]);
    expect(satirlar.filter((satir) => satir.startsWith("service update"))).toEqual([]);
    expect(curlSatirlari().length).toBe(1);
  });

  it("canlı commit dalında rollback_completed olsa da sağlık kontrolü uygulanır", () => {
    fs.writeFileSync(durumDosyasi, `${BEKLENEN_ETIKET}@sha256:${"f".repeat(64)}`);

    const sonuc = calistir(arsivYaz(gecerliUyeler()), {
      STUB_GUNCELLEME_DURUMLARI: "rollback_completed",
      STUB_CURL_BASARISIZ: "1",
    });

    expect(sonuc.status).toBe(6);
    expect(curlSatirlari().length).toBe(10);
    expect(dockerSatirlari().filter((satir) => satir.startsWith("service update"))).toEqual([]);
    expect(sonuc.stdout).not.toContain("GERİ ALMA");
  });

  it("normal yolda rollback_completed reddedilir ve geri alma yapılır", () => {
    const sonuc = calistir(arsivYaz(gecerliUyeler()), {
      STUB_GUNCELLEME_DURUMLARI: "rollback_completed",
    });

    expect(sonuc.status).toBe(6);
    expect(okunanDurumSayisi()).toBe(1);
    expect(sonuc.stdout).toContain("GERİ ALMA BAŞARILI");
  }, 30000);
});
