#!/usr/bin/env bash
# Partridge sunucu deploy betiği (spec 0037).
# GitHub Actions, gzip'lenmiş "docker save" arşivini SSH üzerinden bu betiğe akıtır;
# betik doğrular, yükler ve portföy imajını kademeli olarak yayına alır.
set -euo pipefail
umask 077

# --- Sabitler (ortamla ezilmez) ---
SERVIS="partridge-partridge-r7onf0"
IMAJ="partridge-app"
ALAN="abdullahkeklik.com.tr"
KORUNAN_SON=3

# --- Yalnızca testler için ortamla ezilebilen ayarlar ---
LOG="${PARTRIDGE_LOG:-/var/log/partridge/deploy.log}"
KILIT="${PARTRIDGE_LOCK:-/var/lock/partridge-deploy.lock}"
GECICI_KOK="${PARTRIDGE_TMP:-/var/tmp}"
MAKS_GZ="${PARTRIDGE_MAX_GZ:-419430400}"
MAKS_TAR="${PARTRIDGE_MAX_TAR:-1073741824}"
BEKLE="${PARTRIDGE_BEKLE:-3}"
GUNCELLE_SN="${PARTRIDGE_GUNCELLE_SN:-300}"

yaz() {
  # SSH bağlantısı koparsa yazma hatası (EPIPE) yayını ve geri almayı durdurmamalıdır.
  printf '%s\n' "$*" 2>/dev/null || true
}

sayi_mi() {
  [[ "$1" =~ ^[0-9]+$ ]]
}

# İmaj referansından etiketi ayıklar (digest ve depo yolu atılır).
etiket_ayikla() {
  local ref="${1%%@*}"
  local son="${ref##*/}"
  if [[ "$son" == *:* ]]; then
    printf '%s' "${son##*:}"
  else
    printf ''
  fi
}

# Servis imajı beklenen etiketle başlıyor mu ve güncelleme durumu sağlıklı mı?
sirket_dogrula() {
  local beklenen="$1"
  local canli="${2:-}"
  local imaj durum deneme
  if ! imaj="$(docker service inspect --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}' "$SERVIS")"; then
    yaz "DOĞRULAMA: servis bilgisi okunamadı."
    return 1
  fi
  if [[ "$imaj" != "$beklenen"* ]]; then
    yaz "DOĞRULAMA: servis imajı beklenen etiketle başlamıyor."
    return 1
  fi
  # Güncelleme durumu en çok 10 kez yoklanır; "updating" sonsuza dek süremez.
  for ((deneme = 1; deneme <= 10; deneme++)); do
    if ! durum="$(docker service inspect --format '{{if .UpdateStatus}}{{.UpdateStatus.State}}{{else}}none{{end}}' "$SERVIS")"; then
      yaz "DOĞRULAMA: servis bilgisi okunamadı."
      return 1
    fi
    case "$durum" in
      completed | none)
        return 0
        ;;
      rollback_completed)
        # Yalnızca canlı commit dalında (ONCEKI == ETIKET) kabul edilir.
        if [[ "$canli" == "canli" ]]; then
          yaz "DOĞRULAMA: canlı commit dalında rollback_completed kabul edildi."
          return 0
        fi
        yaz "DOĞRULAMA: güncelleme durumu kabul edilemez: $durum"
        return 1
        ;;
      rollback_* | paused)
        yaz "DOĞRULAMA: güncelleme durumu kabul edilemez: $durum"
        return 1
        ;;
    esac
    if ((deneme < 10)); then
      sleep "$BEKLE"
    fi
  done
  yaz "DOĞRULAMA: güncelleme durumu 10 denemede tamamlanmadı: $durum"
  return 1
}

# Yerel çözümleyici üzerinden site ayakta mı? En çok 10 deneme.
saglik_kontrolu() {
  local deneme
  for ((deneme = 1; deneme <= 10; deneme++)); do
    if curl -fsS -m 10 -o /dev/null --resolve "$ALAN:443:127.0.0.1" "https://$ALAN/"; then
      yaz "SAĞLIK: deneme $deneme başarılı."
      return 0
    fi
    if ((deneme < 10)); then
      sleep "$BEKLE"
    fi
  done
  yaz "SAĞLIK: 10 deneme de başarısız."
  return 1
}

# Başarısız yayından sonra servisi ONCEKI imaja döndürür.
geri_al() {
  local sonra
  # Zaman aşımından sonra servis durumu belirsizdir; önceki imaj her zaman yeniden gönderilir.
  if ! timeout "$GUNCELLE_SN" docker service update --quiet --detach=false --image "$ONCEKI" --update-order start-first --update-failure-action rollback "$SERVIS"; then
    yaz "GERİ ALMA BAŞARISIZ: geri alma komutu hata verdi."
    return 1
  fi
  sonra="$(docker service inspect --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}' "$SERVIS" 2>/dev/null || true)"
  if [[ "$sonra" != "$ONCEKI"* ]]; then
    yaz "GERİ ALMA BAŞARISIZ: servis önceki imaja dönmedi."
    return 1
  fi
  if ! saglik_kontrolu; then
    yaz "GERİ ALMA BAŞARISIZ: geri alma sonrası sağlık kontrolü başarısız."
    return 1
  fi
  yaz "GERİ ALMA BAŞARILI: servis önceki imaja döndü ve sağlık kontrolü geçti."
  return 0
}

# geri_al'ı çağırır; başarılıysa 6, başarısızsa 7 ile çıkar (set -e erken bitirmesin).
geri_al_ve_cik() {
  local durum=0
  geri_al || durum=$?
  if ((durum == 0)); then
    exit 6
  fi
  exit 7
}

# Eski 40 haneli etiketleri siler; hatalar deploy'u asla bozmaz.
temizlik() {
  local liste simdiki_imaj guncel_etiket onceki_etiket satir i etiket
  local -a adaylar=()
  if ! liste="$(docker images --format '{{.Tag}}' "$IMAJ" 2>/dev/null || true)"; then
    yaz "TEMİZLİK: etiket listesi alınamadı (yoksayıldı)."
    return 0
  fi
  while IFS= read -r satir; do
    if [[ "$satir" =~ ^[0-9a-f]{40}$ ]]; then
      adaylar+=("$satir")
    fi
  done <<<"$liste"
  if (("${#adaylar[@]}" == 0)); then
    return 0
  fi
  simdiki_imaj="$(docker service inspect --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}' "$SERVIS" 2>/dev/null || true)"
  guncel_etiket="$(etiket_ayikla "$simdiki_imaj")"
  onceki_etiket="$(etiket_ayikla "$ONCEKI")"
  for i in "${!adaylar[@]}"; do
    etiket="${adaylar[$i]}"
    if ((i < KORUNAN_SON)); then
      continue
    fi
    if [[ "$etiket" == "$guncel_etiket" || "$etiket" == "$onceki_etiket" ]]; then
      continue
    fi
    if ! docker rmi "$IMAJ:$etiket"; then
      yaz "TEMİZLİK: $IMAJ:$etiket silinemedi (yoksayıldı)."
    fi
  done
  return 0
}

ana() {
  set -euo pipefail

  # 1) SHA doğrulaması: ham değer asla çalıştırılmaz ve yazdırılmaz.
  local SHA="${SSH_ORIGINAL_COMMAND:-}"
  if [[ ! "$SHA" =~ ^[0-9a-f]{40}$ ]]; then
    yaz "HATA: SSH_ORIGINAL_COMMAND geçerli bir 40 haneli SHA değil."
    exit 2
  fi
  local ETIKET="$IMAJ:$SHA"

  # 2) Tek seferlik kilit.
  if ! ( : >"$KILIT" ) 2>/dev/null; then
    yaz "HATA: kilit dosyası kullanılamıyor."
    exit 3
  fi
  exec 9>>"$KILIT"
  if ! flock -w 600 9; then
    yaz "HATA: başka bir deploy sürüyor (kilit alınamadı)."
    exit 3
  fi

  # 3) Öldürülmüş çalışmaların kalıntıları (kilit bizde olduğundan güvenli) silinir.
  find "$GECICI_KOK" -maxdepth 1 -type d -name 'partridge-deploy.*' -exec rm -rf -- {} + 2>/dev/null || true

  # 4) Geçici dizin ve tuzak.
  local GECICI
  GECICI="$(mktemp -d "$GECICI_KOK/partridge-deploy.XXXXXX")"
  trap 'rm -rf -- "$GECICI"' EXIT
  trap 'exit 130' INT
  trap 'exit 143' TERM
  local GZ="$GECICI/imaj.tar.gz"
  local TAR="$GECICI/imaj.tar"
  local YENI_TAR="$GECICI/imaj-yeni.tar"

  # 5) Akışı sınırla: en çok MAKS_GZ+1 bayt diske yazılır.
  if ! head -c "$((MAKS_GZ + 1))" >"$GZ"; then
    yaz "HATA: arşiv akışı okunamadı."
    exit 4
  fi
  local gz_boyut
  gz_boyut="$(wc -c <"$GZ" | tr -d '[:space:]')"
  if ((gz_boyut > MAKS_GZ)); then
    yaz "HATA: gzip arşivi izin verilen boyutu aşıyor."
    exit 4
  fi

  # 6) Açma: en çok MAKS_TAR+1 bayt; SIGPIPE durumunda da temiz çıkış 4.
  # Not: PIPESTATUS, araya komut girmeden okunmalı (local bile durumu sıfırlar).
  local gz_durum
  set +o pipefail
  gzip -dc -- "$GZ" | head -c "$((MAKS_TAR + 1))" >"$TAR"
  gz_durum="${PIPESTATUS[0]}"
  set -o pipefail
  local tar_boyut
  tar_boyut="$(wc -c <"$TAR" | tr -d '[:space:]')"
  if ((tar_boyut > MAKS_TAR)); then
    yaz "HATA: açılmış arşiv izin verilen boyutu aşıyor."
    exit 4
  fi
  if ((gz_durum != 0)); then
    yaz "HATA: gzip çözülemedi (bozuk arşiv)."
    exit 4
  fi

  # 7) Arşiv doğrulaması ve yeniden yazımı: docker load ASLA yüklenen arşivi almaz.
  #    python3 yüklenen arşivi okur, doğrular ve YALNIZCA başvurulan blob'ları ile
  #    üretilmiş manifest.json'u içeren YENİ bir arşiv yazar; docker yalnızca onu görür.
  local dogrulama_cikti
  local dogrulama_durum=0
  dogrulama_cikti="$(python3 -I - "$TAR" "$ETIKET" "$YENI_TAR" 2>&1 <<'PY'
import io
import json
import re
import resource
import sys
import tarfile

# Doğrulayıcı kaynak sınırları: bellek 256 MiB, CPU 120 sn (soft = hard).
resource.setrlimit(resource.RLIMIT_AS, (256 * 1024 * 1024, 256 * 1024 * 1024))
resource.setrlimit(resource.RLIMIT_CPU, (120, 120))

yol = sys.argv[1]
beklenen = sys.argv[2]
cikti_yolu = sys.argv[3]
ima, sha = beklenen.split(":", 1)
kok = "docker.io/library/" + ima + ":" + sha
IZLENEN = ("manifest.json", "index.json", "repositories")
MAKS_UYE = 8 * 1024 * 1024
MAKS_UYE_SAYISI = 2000
BLOB_DESEN = re.compile(r"blobs/sha256/[0-9a-f]{64}")


def hata(mesaj):
    sys.stderr.write(mesaj + "\n")
    sys.exit(1)


def normalize(ad):
    while ad.startswith("./"):
        ad = ad[2:]
    return ad


def tehlikeli(ad):
    return ad.startswith("/") or ".." in ad.split("/")


def yukle(icerik, ad):
    try:
        return json.loads(icerik.decode("utf-8"))
    except Exception as hata_:
        hata("%s geçersiz JSON: %s" % (ad, hata_))


def blob_yolu(deger):
    return isinstance(deger, str) and BLOB_DESEN.fullmatch(deger) is not None


def calistir():
    sayac = {}
    icerik = {}
    aday = {}
    try:
        arsiv = tarfile.open(yol, "r:")
    except Exception as hata_:
        hata("tar açılamadı: %s" % hata_)

    with arsiv:
        uye_sayaci = 0
        for uye in arsiv:
            # Her üye sayılır (boş ve yinelenen adlar dahil); sınır aşımı ve seyrek
            # (sparse) üyeler docker load'dan ÖNCE reddedilir.
            uye_sayaci += 1
            if uye_sayaci > MAKS_UYE_SAYISI:
                hata("MAKS_UYE aşıldı: en çok %d üye" % MAKS_UYE_SAYISI)
            if uye.issparse():
                hata("seyrek (SPARSE) üye reddedildi: %s" % uye.name)
            ad = normalize(uye.name)
            if not ad:
                continue
            if tehlikeli(ad):
                hata("tehlikeli üye adı: %s" % ad)
            sayac[ad] = sayac.get(ad, 0) + 1
            if ad not in IZLENEN:
                aday[ad] = uye
                continue
            if sayac[ad] > 1:
                hata("yinelenen üye: %s" % ad)
            if not uye.isfile():
                hata("beklenen üye dosya değil: %s" % ad)
            if uye.size > MAKS_UYE:
                hata("üye çok büyük: %s" % ad)
            akis = arsiv.extractfile(uye)
            if akis is None:
                hata("üye okunamadı: %s" % ad)
            icerik[ad] = akis.read()

        if sayac.get("manifest.json", 0) != 1:
            hata("manifest.json bulunamadı veya tek değil")

        manifest = yukle(icerik["manifest.json"], "manifest.json")
        if not isinstance(manifest, list) or len(manifest) != 1:
            hata("manifest.json tek girdilik liste olmalı")
        girdi = manifest[0]
        if not isinstance(girdi, dict):
            hata("manifest.json girdisi nesne olmalı")
        repo_tags = girdi.get("RepoTags")
        if repo_tags != [beklenen]:
            hata("RepoTags beklenen etiketle eşleşmiyor: %r" % (repo_tags,))

        if "repositories" in icerik:
            depolar = yukle(icerik["repositories"], "repositories")
            if not isinstance(depolar, dict) or set(depolar.keys()) != {ima}:
                hata("repositories yalnızca %s içerebilir" % ima)
            etiketler = depolar[ima]
            if not isinstance(etiketler, dict) or set(etiketler.keys()) != {sha}:
                hata("repositories yalnızca %s etiketini içerebilir" % sha)

        if "index.json" in icerik:
            dizin = yukle(icerik["index.json"], "index.json")
            if not isinstance(dizin, dict):
                hata("index.json nesne olmalı")
            girdiler = dizin.get("manifests", [])
            if not isinstance(girdiler, list):
                hata("index.json manifests listesi olmalı")
            for oge in girdiler:
                if not isinstance(oge, dict):
                    hata("index.json girdisi nesne olmalı")
                notlar = oge.get("annotations") or {}
                if not isinstance(notlar, dict):
                    hata("index.json annotations nesne olmalı")
                deger = notlar.get("io.containerd.image.name")
                if deger is not None and deger != kok:
                    hata("index.json io.containerd.image.name beklenen değer değil: %s" % deger)
                deger = notlar.get("org.opencontainers.image.ref.name")
                if deger is not None and deger not in (sha, beklenen):
                    hata("index.json org.opencontainers.image.ref.name beklenen değer değil: %s" % deger)

        # Başvurulan yollar: Config ve her Layers girdisi tam blob yolu olmalı.
        yapilandirma = girdi.get("Config")
        if not blob_yolu(yapilandirma):
            hata("Config geçersiz blob yolu: %r" % (yapilandirma,))
        katmanlar = girdi.get("Layers")
        if not isinstance(katmanlar, list):
            hata("Layers listesi olmalı")
        for katman in katmanlar:
            if not blob_yolu(katman):
                hata("Layers girdisi geçersiz blob yolu: %r" % (katman,))

        # Aynı yol Layers içinde yinelenebilir; arşivde tam bir kez, düzenli dosya olmalı.
        basvurulan = []
        for ad in [yapilandirma] + list(katmanlar):
            if ad not in basvurulan:
                basvurulan.append(ad)
        for ad in basvurulan:
            if sayac.get(ad, 0) != 1:
                hata("başvurulan blob tam bir kez bulunmalı: %s" % ad)
            if not aday[ad].isfile():
                hata("başvurulan blob düzenli dosya değil: %s" % ad)

        govde = json.dumps(
            [{"Config": yapilandirma, "RepoTags": [beklenen], "Layers": list(katmanlar)}]
        ).encode("utf-8")

        # Yalnızca başvurulan blob'lar (bir kez, taze başlıkla) ve üretilmiş manifest.json.
        with tarfile.open(cikti_yolu, "w", format=tarfile.USTAR_FORMAT) as yeni_arsiv:
            for ad in basvurulan:
                uye = aday[ad]
                bilgi = tarfile.TarInfo(ad)
                bilgi.size = uye.size
                bilgi.mode = 0o644
                bilgi.mtime = 0
                akis = arsiv.extractfile(uye)
                if akis is None:
                    hata("blob okunamadı: %s" % ad)
                yeni_arsiv.addfile(bilgi, akis)
            bilgi = tarfile.TarInfo("manifest.json")
            bilgi.size = len(govde)
            bilgi.mode = 0o644
            bilgi.mtime = 0
            yeni_arsiv.addfile(bilgi, io.BytesIO(govde))

    print("arşiv doğrulandı ve yeniden yazıldı")


try:
    calistir()
except SystemExit:
    raise
except BaseException as hata_:
    sys.stderr.write("beklenmeyen hata: %s\n" % (hata_,))
    sys.exit(1)
PY
  )" || dogrulama_durum=$?
  # Sinyalle öldürülen python (128+N) dahil her hata 5 ile sonuçlanır.
  if ((dogrulama_durum != 0)); then
    yaz "HATA: arşiv doğrulaması başarısız: $dogrulama_cikti"
    exit 5
  fi
  if [[ ! -s "$YENI_TAR" ]]; then
    yaz "HATA: yeniden yazılan arşiv üretilemedi."
    exit 5
  fi
  yaz "DOĞRULAMA: $dogrulama_cikti"
  # Yüklenen arşivler docker'a hiç verilmez; disk için şimdi silinir.
  rm -f -- "$GZ" "$TAR"

  # 8) Güncellemeden ÖNCE mevcut servis imajını oku.
  local ONCEKI
  if ! ONCEKI="$(docker service inspect --format '{{.Spec.TaskTemplate.ContainerSpec.Image}}' "$SERVIS")"; then
    yaz "HATA: mevcut servis imajı okunamadı."
    exit 1
  fi
  yaz "ÖNCEKİ İMAJ: $ONCEKI"

  # 9) Aynı commit zaten yayındaysa (digest yok sayılır) yükleme ve güncelleme yapılmaz.
  if [[ "${ONCEKI%%@*}" == "$ETIKET" ]]; then
    if ! sirket_dogrula "$ETIKET" canli; then
      yaz "HATA: servis doğrulaması başarısız."
      exit 6
    fi
    if ! saglik_kontrolu; then
      yaz "HATA: sağlık kontrolü başarısız."
      exit 6
    fi
    yaz "ZATEN YAYINDA: $SHA"
    exit 0
  fi

  # 10) Yükle ve yayına al.
  if ! docker load -i "$YENI_TAR"; then
    yaz "HATA: docker load başarısız."
    exit 1
  fi
  if ! docker image inspect "$ETIKET" >/dev/null; then
    yaz "HATA: yüklenen imaj bulunamadı."
    exit 1
  fi
  if ! timeout "$GUNCELLE_SN" docker service update --quiet --detach=false --image "$ETIKET" --update-order start-first --update-failure-action rollback "$SERVIS"; then
    yaz "HATA: servis güncellemesi başarısız."
    geri_al_ve_cik
  fi

  # 11) Doğrulama ve sağlık kontrolü.
  if ! sirket_dogrula "$ETIKET"; then
    yaz "HATA: servis doğrulaması başarısız."
    geri_al_ve_cik
  fi
  if ! saglik_kontrolu; then
    yaz "HATA: sağlık kontrolü başarısız."
    geri_al_ve_cik
  fi

  # 12) Eski etiketlerin temizliği (asla deploy'u bozmaz).
  temizlik || true

  yaz "DEPLOY BASARILI: $SHA"
  exit 0
}

# Sayısal ayarları doğrula.
for deger in "$MAKS_GZ" "$MAKS_TAR" "$BEKLE" "$KORUNAN_SON" "$GUNCELLE_SN"; do
  if ! sayi_mi "$deger"; then
    printf 'HATA: sayısal ayar geçersiz.\n' >&2
    exit 1
  fi
done

# Günlük dosyası hazır olmalı.
if ! mkdir -p "$(dirname "$LOG")" 2>/dev/null || ! : >>"$LOG"; then
  printf 'HATA: günlük dosyası yazılamıyor: %s\n' "$LOG" >&2
  exit 1
fi

# Kopan SSH bağlantısı betiği ve geri almayı durdurmamalıdır: PIPE/HUP yok sayılır,
# tee ise okuyucusu kapansa bile günlüğe yazmaya devam eder.
trap '' PIPE HUP

# Çıktı hem stdout'a hem günlüğe gider; çıkış kodu ana işlevden korunur.
set +e
ana 2>&1 | tee --output-error=warn-nopipe -a "$LOG"
durum="${PIPESTATUS[0]}"
set -e
exit "$durum"
