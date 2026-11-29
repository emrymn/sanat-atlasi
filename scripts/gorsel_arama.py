#!/usr/bin/env python3
"""Gemini'nin (Google aramasıyla) bulduğu daha iyi görselleri kendiliğinden indirir ve doğrular (İş 174).

Emre'nin kararı (2026-11-29): bulanık/küçük ve kötü çekilmiş (çerçeve, yansıma, soluk) görseller için daha iyisi
aransın; kaynak sınırı yok ("her yer", kişisel kullanım: müze siteleri, Google Arts & Culture, WikiArt da olur).
Arama Gemini'nin işi (Google'a erişimi var); indirme ve denetim bu betiğin. Tek tek elle indirme yok.

Üç adım:
  1. liste   Elimizdeki en büyük kopyası ZAYIF (3000 px) altında kalan görseller ve büyük olsa da fotoğraf makinesi
             çekimi gibi görünenler (EXIF'te tüketici makinesi/telefon markası ya da IMG_/DSC… dosya adı; müzelerin
             Phase One/Hasselblad çekimleri ve taramalar sayılmaz), 40'lık partilere bölünür: gorsel_arama/parti-001.json
             … (eser, sanatçı, yıl, müze, şimdiki boy, şimdiki görselin adresi, çekim ipucu). Önce küçükler.
             --hepsi ile bütün görseller (ipucu olmayan kötü çekimler için; çok uzun sürer).
  2. Gemini  Her partiye bakıp aday adresleri gorsel_arama/adaylar/parti-001.json'a yazar (görev metni:
             scripts/gorsel_arama_gorev.md). Gemini hiçbir şey indirmez, depoya dokunmaz.
             Dosyaya erişemeyen web Gemini (gemini.google.com) için: `kopyala N` görev + partiyi panoya koyar,
             cevabı kopyalayınca `yapistir N` adayları dosyaya yazar.
  3. indir   Adayları indirir ve yalnız bütün denetimlerden geçeni yerine koyar (aşağıda). Eski kopya
             gorseller_devasa/.onceki/ altında saklanır (1280'lik ve 400'lük de .onceki/b, .onceki/k); geri almak
             için oradan geri kopyalanır. 1280'lik ve 400'lük her değişende yeni görselden yeniden üretilir.

Denetimler (scripts/daha_buyuk.py ile aynı ölçüler; aday "doğru eser" olduğunu kendisi kanıtlamalı, Gemini'nin sözü
yetmez, CLAUDE.md "Accuracy rule"):
  - küçük hâli uygulamadakiyle örtüşmeli: fark karması ≤ 12/64 ve renkli (başka eser, ayrıntı, kesik çekim geçmez),
  - en/boy oranı uygulamadakinden en çok %3 (neden "buyuk") ya da %6 (neden "temiz": çerçevesiz/kırpık daha temiz çekim)
    farklı olmalı,
  - "buyuk": elimizdekinden en az 1,25 kat ve en az 1600 px; "temiz": elimizdekinden küçük olmamalı ve en az 1600 px.
Her eserde adaylar Gemini'nin yazdığı sırayla denenir; geçen ilki alınır.
Oranı tutmayan ama yeterince büyük aday atılmaz (Emre: şimdiki görsel çerçeveli/kırpık olabilir): en büyüğü
gorsel_arama/inceleme/'ye konur ve once-sonra.html'in altında şimdikiyle yan yana görünür. Beğenilenler
`kabul AD …` (ya da `kabul hepsi`) ile alınır; o zaman data/gorsel_oranlari.json'daki oranı da yenilenir.

İndirmede genel bir tarayıcı adı gönderilir (müze siteleri bot adına kapalı olabiliyor); kişisel bilgi gönderilmez.

Çalıştır (depo kökünde, macOS: görsel işleme için hazır gelen `sips`):
  python3 scripts/gorsel_arama.py liste             # partileri yazar
  caffeinate -i python3 scripts/gorsel_arama.py indir   # adayları indirir, denetler, yerine koyar
  open gorsel_arama/once-sonra.html                 # değişenler: eskisi ve yenisi yan yana
Sonra (daha_buyuk.py'deki gibi):
  python3 scripts/r2_yukle.py --10gb-ustu
  git add gorseller/k data/daha_buyuk.json data/gorsel_kaynagi.json data/b_yenilenen.json data/gorsel_oranlari.json
  git commit -m "Daha iyi görseller (Gemini, İş 174)" && git push
Yarıda kalırsa yeniden çalıştır: sonuçlar gorsel_arama/sonuc.json'da, denenen adres yeniden indirilmez. İnemeyen
adresler nedeniyle (403, zaman aşımı, sayfada görsel yok…) ayrıca tutulur; `indir --yeniden` onları da yeniden dener.
Adres bir sayfaysa (ya da sunucu reddederse ve eserin sayfası biliniyorsa) sayfadaki ana görsel (og:image) denenir;
Commons dosya sayfası ve küçük resim adresleri özgün dosyaya çevrilir.
"""
import html
import json
import math
import re
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import daha_buyuk as db  # noqa: E402  eserler, mevcut_boy, imza_uyar, b_yenile, Kayit
import devasa_indir as di  # noqa: E402  boyut, EN_BUYUK, KALITE

KOK = db.KOK
KLASOR = KOK / 'gorsel_arama'
ADAYLAR = KLASOR / 'adaylar'
SONUC = KLASOR / 'sonuc.json'
INCELEME = KLASOR / 'inceleme'  # oranı tutmayan adaylar: Emre karşılaştırma sayfasında bakıp `kabul` ile alır
ORANLAR = KOK / 'data/gorsel_oranlari.json'
PARTI = 40
ORAN_PAYI = {'buyuk': 0.03, 'temiz': 0.06}
NEDENLER = tuple(ORAN_PAYI)
# Görüntüleyicinin altyazısında adı yazan kaynaklar (js/gorsel.js KAYNAK_ADI); öteki kaynaklar altyazıda yazılmaz
BILINEN_KAYNAK = {'commons', 'met', 'aic', 'cma', 'nga', 'rijks', 'yuag', 'smk'}
TARAYICI = ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 '
            '(KHTML, like Gecko) Version/17.0 Safari/605.1.15')
BEKLE = 1.5
ZAMAN_ASIMI = 60  # sn; bağlantı bu kadar sessiz kalırsa aday inemedi sayılır


# Fotoğraf makinesiyle (müzede, duvarda) çekilmiş görselin ipuçları. Müzelerin kendi çekimleri genelde orta format
# arkalıklarla (Phase One, Hasselblad, Leaf, Sinar) ya da tarayıcıyla yapılır; bunlar çekim sayılmaz.
MAKINELER = ('apple', 'canon', 'nikon', 'sony', 'panasonic', 'olympus', 'om digital', 'fujifilm', 'samsung', 'pentax',
             'ricoh', 'leica', 'xiaomi', 'huawei', 'google', 'oneplus', 'motorola', 'lg', 'kodak', 'casio', 'sigma')
PROFESYONEL = ('phase one', 'hasselblad', 'leaf', 'sinar', 'mamiya', 'scan', 'epson', 'creo', 'cruse')
DOSYA_IPUCU = ('img_', 'dsc', 'dscn', 'dscf', 'p10', 'pxl_', 'photo', 'foto')


# --- saf yardımcılar (tests/py/test_gorsel_arama.py sınar) ---------------------------------------------------------

def cekim_ipucu(marka, dosya):
    """Fotoğraf makinesi çekimi gibi mi? Neden metni ya da ''. marka: EXIF make + model; dosya: Commons dosya adı."""
    m = (marka or '').lower()
    kelimeler = set(re.findall(r'[a-z0-9]+', m))
    if m and not any(p in m for p in PROFESYONEL) and any(k in m if ' ' in k else k in kelimeler for k in MAKINELER):
        return f'EXIF: {marka.strip()}'
    d = (dosya or '').lower().replace(' ', '_')
    if any(d.startswith(k) or f'_{k}' in d for k in DOSYA_IPUCU):
        return 'dosya adı makine çekimi gibi'
    return ''


def partile(isler, boy=PARTI):
    """[[...], ...] — sırayı bozmadan boy'luk gruplar."""
    return [isler[i:i + boy] for i in range(0, len(isler), boy)]


def aday_dogrula(x):
    """Gemini'nin yazdığı bir aday kaydını düzeltir ya da None: ad (16 hex), http(s) adresi, neden buyuk|temiz."""
    if not isinstance(x, dict):
        return None
    ad = str(x.get('ad', '')).strip().lower()
    url = str(x.get('url', '')).strip()
    neden = str(x.get('neden', 'buyuk')).strip().lower()
    if len(ad) != 16 or any(c not in '0123456789abcdef' for c in ad):
        return None
    if urllib.parse.urlparse(url).scheme not in ('http', 'https'):
        return None
    if neden not in NEDENLER:
        neden = 'buyuk'
    kaynak = str(x.get('kaynak', '')).strip().lower()
    return {'ad': ad, 'url': url, 'neden': neden, 'kaynak': kaynak if kaynak in BILINEN_KAYNAK else 'diger',
            'sayfa': str(x.get('sayfa', '')).strip(), 'not': str(x.get('not', '')).strip()[:300]}


def adaylari_oku(metinler):
    """Aday dosyalarının metinleri → {ad: [aday, ...]} (dosya ve dosya içi sırası korunur, aynı adres bir kez)."""
    sonuc = {}
    for metin in metinler:
        try:
            j = json.loads(metin)
        except ValueError:
            continue
        liste = j.get('adaylar', []) if isinstance(j, dict) else j
        for x in liste if isinstance(liste, list) else []:
            a = aday_dogrula(x)
            if a and all(a['url'] != b['url'] for b in sonuc.get(a['ad'], [])):
                sonuc.setdefault(a['ad'], []).append(a)
    return sonuc


def boy_uyar(neden, yeni, mevcut):
    """Yeni uzun kenar yeterli mi? buyuk: 1,25 kat ve 1600 px; temiz: küçülmez ve 1600 px.
    Elimizdeki 1280 px'ten küçükse 1600 px şartı aranmaz (Emre: 550 px'lik görsele 1500 px'lik aday da büyük kazanç;
    uygulamanın çoğu yerde gösterdiği 1280'lik ondan yeniden üretilir. 1600 altındaki en büyük kopyayı r2_yukle zaten
    yüklemez, 1280'lik yüklenir)."""
    if not yeni:
        return False
    en_az = db.EN_AZ if (mevcut or 0) >= 1280 else 0
    if neden == 'temiz':
        return yeni >= en_az and yeni >= (mevcut or 0)
    return yeni >= en_az and yeni >= (mevcut or 0) * db.KAT


def oran_uyar(neden, boy, oran):
    return bool(oran) and bool(boy) and abs(math.log((boy[0] / boy[1]) / oran)) <= ORAN_PAYI[neden]


# --- 1. liste ------------------------------------------------------------------------------------------------------

def exif_marka(ad):
    """gorseller_devasa/<ad>.jpg'nin EXIF'teki makine markası ve modeli ('' yoksa)."""
    yol = db.HEDEF / f'{ad}.jpg'
    if not yol.exists():
        return ''
    r = subprocess.run(['sips', '-g', 'make', '-g', 'model', str(yol)], capture_output=True, text=True)
    degerler = [ln.split(':', 1)[1].strip() for ln in r.stdout.splitlines()[1:] if ':' in ln]
    return ' '.join(v for v in degerler if v and v != '<nil>')


def liste(hepsi_mi):
    hepsi = db.eserler()
    uzak = json.loads((KOK / 'data/gorsel_kaynagi.json').read_text())
    adlar = {s['id']: s['ad'] for s in json.loads((KOK / 'data/sanatcilar.json').read_text())}
    eser_bilgisi = {}
    for sid, v in json.loads((KOK / 'data/eserler_onbellek.json').read_text())['sanatcilar'].items():
        for e in v['eserler']:
            if e.get('qid'):
                eser_bilgisi.setdefault(e['qid'], e)
    bitti = {ad for ad, s in db.oku(SONUC, {}).items() if s.get('durum') == 'degisti'}
    isler = []
    for n, (ad, (g, qid, sid, baslik)) in enumerate(sorted(hepsi.items()), 1):
        if n % 500 == 0:
            print(f'   boyutlara bakılıyor: {n}/{len(hepsi)}', flush=True)
        if ad in bitti:
            continue
        m = db.mevcut_boy(ad)
        ipucu = cekim_ipucu(exif_marka(ad), g.get('d') or '')
        if not hepsi_mi and m >= db.ZAYIF and not ipucu:
            continue
        e = eser_bilgisi.get(qid) or {}
        surum = uzak.get('b_surumler', {}).get(ad)
        isler.append({
            'ad': ad, 'sanatci': adlar.get(sid, sid), 'eser': baslik, 'yil': e.get('yil'), 'muze': e.get('muze') or '',
            'wikidata': qid or '', 'simdiki_px': m,
            'simdiki_gorsel': f"{uzak['adres']}/b/{ad}{'-' + surum if surum else ''}.jpg",
            'commons_dosyasi': g.get('d') or '', 'cekim_ipucu': ipucu,
        })
    # önce küçükler (bulanık), sonra büyük ama çekim gibi görünenler
    isler.sort(key=lambda x: (x['simdiki_px'] >= db.ZAYIF, x['simdiki_px'] or 0, x['sanatci'], x['eser']))
    KLASOR.mkdir(exist_ok=True)
    ADAYLAR.mkdir(exist_ok=True)
    for eski in KLASOR.glob('parti-*.json'):
        eski.unlink()
    partiler = partile(isler)
    for i, p in enumerate(partiler, 1):
        (KLASOR / f'parti-{i:03d}.json').write_text(json.dumps({'parti': i, 'eserler': p}, ensure_ascii=False, indent=1) + '\n')
    print(f"Küçük ({db.ZAYIF} px altı): {sum(x['simdiki_px'] < db.ZAYIF for x in isler)} · "
          f"büyük ama makine çekimi gibi: {sum(x['simdiki_px'] >= db.ZAYIF for x in isler)}")
    print(f'{len(isler)} görsel · {len(partiler)} parti ({PARTI}\'lık) → {KLASOR.relative_to(KOK)}/parti-NNN.json')
    print('Sıradaki adım: Gemini görevini (scripts/gorsel_arama_gorev.md) Gemini klasöründe başlat.')


# --- 3. indir ------------------------------------------------------------------------------------------------------

def getir(url, referer=None, deneme=2):
    """(içerik, tür) ya da (None, neden). Genel tarayıcı adıyla, istekler arasında BEKLE sn; Referer olarak eserin
    sayfası (yoksa sitenin kökü) gider (bazı müze sunucuları başka yerden gelen isteği 403'le geri çevirir). Yanıt
    vermeyen sunucuda uzun beklenmez (ZAMAN_ASIMI sn, bir kez yeniden)."""
    neden = 'ag'
    for _ in range(deneme):
        time.sleep(BEKLE)
        try:
            u = urllib.parse.quote(url, safe=":/?&=%!,~+;@$'()*#")
            p = urllib.parse.urlparse(u)
            req = urllib.request.Request(u, headers={
                'User-Agent': TARAYICI, 'Accept': 'image/avif,image/webp,image/*,text/html;q=0.8,*/*;q=0.5',
                'Accept-Language': 'en-US,en;q=0.9', 'Referer': referer or f'{p.scheme}://{p.netloc}/'})
            with urllib.request.urlopen(req, timeout=ZAMAN_ASIMI) as y:
                return y.read(), y.headers.get('Content-Type', '')
        except urllib.error.HTTPError as e:
            neden = str(e.code)
            if e.code in (400, 401, 403, 404, 410):
                return None, neden
        except Exception as e:  # noqa: BLE001  ağ kopması, zaman aşımı
            neden = type(e).__name__
        time.sleep(5)
    return None, neden


def adres_duzelt(url):
    """Bilinen küçük resim / sayfa adreslerini özgün görsel adresine çevirir."""
    p = urllib.parse.urlparse(url)
    if p.netloc.endswith('commons.wikimedia.org') and '/wiki/' in p.path:
        ad = p.path.split('/wiki/', 1)[1]
        for onek in ('File:', 'Dosya:', 'Datei:', 'Fichier:'):
            if ad.startswith(onek):
                return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + ad[len(onek):]
    m = re.match(r'(https?://upload\.wikimedia\.org/wikipedia/[^/]+)/thumb/(\w/\w\w/[^/]+)/[^/]+$', url)
    if m:
        return f'{m.group(1)}/{m.group(2)}'
    if 'wikiart.org' in p.netloc:
        return re.sub(r'![A-Za-z]+\.(jpe?g|png)$', '', url)
    return url


def sayfadan_gorsel(metin, taban):
    """Bir HTML sayfasındaki ana görselin adresi (og:image, twitter:image, image_src) ya da None."""
    for desen in (r'<meta[^>]+(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image(?::src)?)["\'][^>]*>',
                  r'<link[^>]+rel=["\']image_src["\'][^>]*>'):
        for etiket in re.findall(desen, metin, re.I):
            m = re.search(r'(?:content|href)=["\']([^"\']+)["\']', etiket, re.I)
            if m:
                return urllib.parse.urljoin(taban, html.unescape(m.group(1)))
    return None


def gorsel_getir(url, sayfa=''):
    """Adresten görsel baytları ya da (None, neden). Adres sayfaysa (ya da reddedildiyse ve eserin sayfası
    biliniyorsa) sayfadaki ana görsel denenir."""
    url = adres_duzelt(url)
    if urllib.parse.urlparse(url).netloc.endswith('wikimedia.org'):
        # Wikimedia genel tarayıcı adıyla hızlı gelen isteği 429'la keser (Emre'nin ilk denemesi): Commons dosyaları
        # yıllardır çalışan devasa_indir yolundan iner (kendi tanıtımı, istekler arası bekleme, 429'da geri çekilme)
        veri = di.getir(url, 600)
        return (veri, '') if veri else (None, 'wikimedia')
    veri, tur = getir(url, referer=sayfa or None)
    if veri is not None and not tur.startswith('text/'):
        return veri, ''
    kaynak_sayfa = (url, veri) if veri is not None else (sayfa, None)
    if not kaynak_sayfa[0]:
        return None, tur  # tur burada hata nedeni
    metin = kaynak_sayfa[1]
    if metin is None:
        metin, t = getir(kaynak_sayfa[0])
        if metin is None or not t.startswith('text/'):
            return None, tur or 'sayfa'
    ic = sayfadan_gorsel(metin.decode('utf-8', 'replace'), kaynak_sayfa[0])
    if not ic:
        return None, 'sayfada görsel yok'
    veri, t = getir(adres_duzelt(ic), referer=kaynak_sayfa[0])
    if veri is None or t.startswith('text/'):
        return None, t if veri is None else 'sayfa'
    return veri, ''


def indir_ve_cevir(url, cikti, sayfa=''):
    """devasa_indir.indir ile aynı: 4096'dan büyükse küçültür, asla büyütmez, JPEG'e çevirir. ((g, y), '') ya da
    (None, neden)."""
    veri, neden = gorsel_getir(url, sayfa)
    if not veri:
        return None, neden
    ham = cikti.with_suffix('.ham')
    ham.write_bytes(veri)
    ozgun = di.boyut(ham)
    if not ozgun:
        ham.unlink(missing_ok=True)
        return None, 'görsel değil'

    if max(ozgun) <= di.EN_BUYUK and veri[:2] == b'\xff\xd8':
        ham.replace(cikti)
        return ozgun, ''
    komut = ['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', di.KALITE]
    if max(ozgun) > di.EN_BUYUK:
        komut += ['-Z', str(di.EN_BUYUK)]
    r = subprocess.run(komut + [str(ham), '--out', str(cikti)], capture_output=True)
    ham.unlink(missing_ok=True)
    b = di.boyut(cikti) if not r.returncode and cikti.exists() else None
    if not b or max(b) > max(ozgun):
        cikti.unlink(missing_ok=True)
        return None, 'çevrilemedi'
    return b, ''


def kucukleri_yenile(ad):
    """1280'liği (gorseller/b) ve 400'lüğü (gorseller/k) yeni en büyük kopyadan yeniden üretir; eskileri
    gorseller_devasa/.onceki/{b,k}/ altında saklanır. (daha_buyuk.b_yenile yalnız 1280'den küçük 1280'liği yeniler;
    burada daha temiz çekim de gelebildiği için her zaman yenilenir.)"""
    kaynak = db.HEDEF / f'{ad}.jpg'
    for klasor, boy, kalite in ((db.B, 1280, '82'), (db.K, 400, '75')):
        hedef = klasor / f'{ad}.jpg'
        if hedef.exists():
            (db.ONCEKI / klasor.name).mkdir(parents=True, exist_ok=True)
            yedek = db.ONCEKI / klasor.name / f'{ad}.jpg'
            if not yedek.exists():
                shutil.copyfile(hedef, yedek)
        klasor.mkdir(parents=True, exist_ok=True)
        gecici = klasor / f'{ad}.yeni'
        komut = ['sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', kalite]
        b = di.boyut(kaynak)
        if b and max(b) > boy:
            komut += ['-Z', str(boy)]  # asla büyütmez
        r = subprocess.run(komut + [str(kaynak), '--out', str(gecici)], capture_output=True)
        if not r.returncode and gecici.exists():
            gecici.replace(hedef)
        else:
            gecici.unlink(missing_ok=True)


def yerine_koy(ad, yol, x, kayit):
    """yol'daki görseli en büyük kopyanın yerine koyar (eskisi .onceki'de), 1280'lik ve 400'lüğü yeniden üretir."""
    eski = db.HEDEF / f'{ad}.jpg'
    if eski.exists():
        db.ONCEKI.mkdir(parents=True, exist_ok=True)
        yedek = db.ONCEKI / f'{ad}.jpg'
        if not yedek.exists():
            shutil.copyfile(eski, yedek)
    shutil.move(str(yol), str(eski))
    if x.get('kaynak') in BILINEN_KAYNAK and x['kaynak'] != 'commons':
        kayit.kaynaklar[ad] = x['kaynak']  # altyazıda en büyük kopyanın kaynağı
    else:
        kayit.kaynaklar.pop(ad, None)
    kucukleri_yenile(ad)  # uygulamanın çoğu yerde gösterdiği 1280'lik ve ızgaradaki 400'lük de yeni görselden
    kayit.b_liste.add(ad)
    kayit.adlar[ad] = 'gemini'


def dene(ad, adaylar, kayit, oran, sonuc, yeniden=False):
    """Adayları sırayla dener; bütün denetimlerden geçen ilkini yerine koyar. Dönüş: durum ('degisti', 'ag', 'kucuk',
    'oran', 'imza'). İnemeyen adresler `inemedi`de nedeniyle tutulur; yalnız --yeniden ile yeniden denenir.
    Oranı tutmayan (ama yeterince büyük) aday atılmaz: gorsel_arama/inceleme/'ye konur (en büyüğü), Emre karşılaştırma
    sayfasında bakıp `kabul` ile alabilir (eski görsel çerçeveli/kırpık olabilir; betik hangisinin doğru olduğunu
    bilemez)."""
    onceki = sonuc.get(ad, {})
    denenen = set(onceki.get('denenen', []))
    inemedi = {} if yeniden else dict(onceki.get('inemedi', {}))
    inceleme = onceki.get('inceleme')
    son = 'yok'
    for x in adaylar:
        if x['url'] in denenen or x['url'] in inemedi:
            continue
        mevcut = db.mevcut_boy(ad)
        gecici = db.HEDEF / f'{ad}.aday'
        b, neden = indir_ve_cevir(x['url'], gecici, x['sayfa'])
        if not b:
            son = 'ag'
            inemedi[x['url']] = neden
            print(f'      inemedi ({neden}): {x["url"][:90]}', flush=True)
            continue
        denenen.add(x['url'])
        if not boy_uyar(x['neden'], max(b), mevcut):
            son = 'kucuk'
            print(f'      aday küçük: {max(b)} px (bizimki {mevcut or "?"} px)', flush=True)
        elif not oran_uyar(x['neden'], b, oran):
            son = 'oran'
            print(f'      oranı farklı: bizim {oran}, aday {b[0] / b[1]:.2f} ({b[0]}×{b[1]}) → incelemeye', flush=True)
            if not inceleme or max(b) > max(inceleme['boy']):
                INCELEME.mkdir(parents=True, exist_ok=True)
                shutil.move(str(gecici), str(INCELEME / f'{ad}.jpg'))
                inceleme = {'url': x['url'], 'sayfa': x['sayfa'], 'neden': x['neden'], 'kaynak': x['kaynak'],
                            'boy': list(b), 'oran_bizim': oran, 'once': mevcut}
        elif not db.imza_uyar(ad, gecici):
            son = 'imza'
        else:
            yerine_koy(ad, gecici, x, kayit)
            (INCELEME / f'{ad}.jpg').unlink(missing_ok=True)
            sonuc[ad] = {'durum': 'degisti', 'url': x['url'], 'sayfa': x['sayfa'], 'neden': x['neden'],
                         'once': mevcut, 'sonra': max(b), 'denenen': sorted(denenen), 'inemedi': inemedi}
            return 'degisti'
        gecici.unlink(missing_ok=True)
    if denenen or inemedi or inceleme:
        sonuc[ad] = {'durum': son, 'denenen': sorted(denenen), 'inemedi': inemedi, 'v': 3}
        if inceleme:
            sonuc[ad]['inceleme'] = inceleme
    return son


def kabul(adlar):
    """İncelemedeki adayları alır: en büyük kopyanın yerine koyar ve uygulamadaki en/boy oranını yeniler."""
    sonuc = db.oku(SONUC, {})
    bekleyen = [ad for ad, s in sorted(sonuc.items()) if s.get('inceleme') and (INCELEME / f'{ad}.jpg').exists()]
    if adlar == ['hepsi']:
        adlar = bekleyen
    bilinmeyen = [ad for ad in adlar if ad not in bekleyen]
    if bilinmeyen:
        sys.exit(f'İncelemede yok: {", ".join(bilinmeyen)} (bekleyenler: {", ".join(bekleyen) or "yok"})')
    kayit = db.Kayit()
    oran_dosyasi = json.loads(ORANLAR.read_text())
    for ad in adlar:
        s = sonuc[ad]
        i = s.pop('inceleme')
        yerine_koy(ad, INCELEME / f'{ad}.jpg', i, kayit)
        g, y = i['boy']
        oran_dosyasi['oranlar'][ad] = round(g / y, 2)
        sonuc[ad] = {**s, 'durum': 'degisti', 'url': i['url'], 'sayfa': i['sayfa'], 'neden': i['neden'],
                     'once': i.get('once'), 'sonra': max(g, y), 'elle': True}
        print(f'   {ad}: alındı ({g}×{y}, oran {i["oran_bizim"]} → {round(g / y, 2)})')
    ORANLAR.write_text(json.dumps(oran_dosyasi, ensure_ascii=False, separators=(',', ':')) + '\n')
    kayit.yaz()
    SONUC.write_text(json.dumps(sonuc, ensure_ascii=False, indent=1, sort_keys=True) + '\n')
    once_sonra(sonuc)
    print(f'{len(adlar)} görsel alındı. data/gorsel_oranlari.json da güncellendi (commit\'e ekle).')


def once_sonra(sonuc):
    """Değişenleri eskisi (.onceki) ve yenisi yan yana gösteren yerel sayfa."""
    satirlar = []
    for ad, s in sorted(sonuc.items()):
        if s.get('durum') != 'degisti':
            continue
        eski = db.ONCEKI / f'{ad}.jpg'
        yeni = db.HEDEF / f'{ad}.jpg'
        satirlar.append(
            f'<tr><td><img src="{html.escape(eski.as_uri()) if eski.exists() else ""}"><br>{s.get("once") or "?"} px</td>'
            f'<td><img src="{html.escape(yeni.as_uri())}"><br>{s.get("sonra")} px · {html.escape(s.get("neden", ""))}</td>'
            f'<td><code>{ad}</code><br><a href="{html.escape(s.get("sayfa") or s["url"])}">kaynak</a></td></tr>')
    bekleyen = []
    for ad, s in sorted(sonuc.items()):
        i = s.get('inceleme')
        aday = INCELEME / f'{ad}.jpg'
        if not i or not aday.exists():
            continue
        simdiki = next((p for p in (db.HEDEF / f'{ad}.jpg', db.B / f'{ad}.jpg') if p.exists()), None)
        g, y = i['boy']
        bekleyen.append(
            f'<tr><td><img src="{html.escape(simdiki.as_uri()) if simdiki else ""}"><br>şimdiki · {i.get("once") or "?"} px'
            f' · oran {i.get("oran_bizim")}</td>'
            f'<td><img src="{html.escape(aday.as_uri())}"><br>aday · {g}×{y} · oran {g / y:.2f}</td>'
            f'<td><code>{ad}</code><br><a href="{html.escape(i.get("sayfa") or i["url"])}">kaynak</a></td></tr>')
    komut = ('<p>Beğendiklerini almak için: <code>python3 scripts/gorsel_arama.py kabul AD AD …</code> '
             '(hepsi için <code>kabul hepsi</code>)</p>')
    (KLASOR / 'once-sonra.html').write_text(
        '<!doctype html><meta charset="utf-8"><title>Önce · sonra</title><style>body{font:14px system-ui;background:#111;'
        'color:#ddd}img{max-width:46vw;max-height:60vh}td{vertical-align:top;padding:8px}a{color:#c9a45c}'
        'code{user-select:all;background:#222;padding:2px 4px}</style>'
        f'<h1>Değişen {len(satirlar)} görsel</h1><table>' + ''.join(satirlar) + '</table>'
        f'<h1>İnceleme bekleyen {len(bekleyen)} görsel (oranı farklı)</h1>'
        '<p>Aynı eser ama en/boy oranı uygulamadakinden farklı: biri çerçeveli, kenar boşluklu ya da kırpılmış olabilir. '
        'Aday daha iyiyse al, değilse bırak.</p>' + komut + '<table>' + ''.join(bekleyen) + '</table>\n')


def indir(yeniden=False):
    if subprocess.run(['which', 'sips'], capture_output=True).returncode:
        sys.exit('sips bulunamadı (macOS gerekir).')
    adaylar = adaylari_oku(p.read_text() for p in sorted(ADAYLAR.glob('*.json')))
    if not adaylar:
        sys.exit(f'{ADAYLAR.relative_to(KOK)}/ içinde aday yok. Önce Gemini görevini çalıştır.')
    for p in db.HEDEF.glob('*.aday'):
        p.unlink()  # yarıda kalmış indirme
    oranlar = json.loads((KOK / 'data/gorsel_oranlari.json').read_text())['oranlar']
    kayit = db.Kayit()
    sonuc = db.oku(SONUC, {})
    for s in sonuc.values():
        if 'inemedi' not in s and s.get('durum') != 'degisti':
            s['denenen'] = []  # eski kayıt (inemeyenler ayrı tutulmuyordu): hepsi yeniden denenir
        if s.get('durum') == 'oran' and (s.get('v') or 0) < 2:
            s['denenen'] = []  # inceleme klasöründen önceki kayıt: oranı tutmayanlar bir kez daha inip incelemeye konur
        if s.get('durum') == 'kucuk' and (s.get('v') or 0) < 3:
            s['denenen'] = []  # 1600 px şartı küçük görsellerde kalktı: "küçük" diye bırakılanlar bir kez daha denenir
    sayi = {}
    isler = [ad for ad in adaylar if sonuc.get(ad, {}).get('durum') != 'degisti']
    print(f'{len(adaylar)} eser için aday var · {len(isler)} tanesine bakılacak', flush=True)
    for n, ad in enumerate(isler, 1):
        print(f'   [{n}/{len(isler)}] {ad}: {len(adaylar[ad])} aday deneniyor…', flush=True)
        d = dene(ad, adaylar[ad], kayit, oranlar.get(ad), sonuc, yeniden)
        sayi[d] = sayi.get(d, 0) + 1
        if d == 'degisti':
            s = sonuc[ad]
            print(f'      değişti: {s["once"] or "?"} → {s["sonra"]} px ({s["neden"]})', flush=True)
        else:
            print(f'      alınmadı ({d})', flush=True)
        kayit.yaz()
        SONUC.write_text(json.dumps(sonuc, ensure_ascii=False, indent=1, sort_keys=True) + '\n')
        if n % 20 == 0:
            print(f'   {n}/{len(isler)} · {sayi}', flush=True)
    once_sonra(sonuc)
    adlar = {'degisti': 'değişti', 'kucuk': 'aday küçük', 'oran': 'oranı farklı', 'imza': 'örtüşmüyor',
             'ag': 'inemedi', 'yok': 'yeni aday yok'}
    print('Bitti: ' + (' · '.join(f'{adlar.get(k, k)} {v}' for k, v in sayi.items()) or 'bakılacak aday yok'))
    bekleyen = sum(1 for s in sonuc.values() if s.get('inceleme'))
    print(f'Karşılaştırma: open {(KLASOR / "once-sonra.html").relative_to(KOK)}'
          + (f' · oranı farklı {bekleyen} aday incelemede (sayfanın altında)' if bekleyen else ''))
    print('Sonra: python3 scripts/r2_yukle.py --10gb-ustu')


# --- web Gemini için: kopyala / yapıştır ---------------------------------------------------------------------------

def json_ayikla(metin):
    """Gemini'nin cevabından JSON'u çıkarır (```json … ``` bloğu ya da ilk { … son }). Bulamazsa None."""
    m = re.search(r'```(?:json)?\s*(.*?)```', metin, re.S)
    aday = m.group(1) if m else metin[metin.find('{'):metin.rfind('}') + 1] if '{' in metin else ''
    try:
        return json.loads(aday)
    except ValueError:
        return None


def kopyala(no):
    """Görev metni + partiyi panoya koyar (gemini.google.com'a yapıştırmak için)."""
    parti = KLASOR / f'parti-{no:03d}.json'
    if not parti.exists():
        sys.exit(f'{parti.relative_to(KOK)} yok (önce: python3 scripts/gorsel_arama.py liste)')
    gorev = (KOK / 'scripts/gorsel_arama_gorev.md').read_text()
    gorev = gorev.split('## Çıktı')[0]  # dosya yazma kısmı web'de geçersiz
    metin = (gorev + '\n## Çıktı\n\nDosya yazamazsın: cevabının sonunda tek bir ```json bloğu ver, biçimi '
             '{"adaylar": [{"ad": …, "url": …, "sayfa": …, "kaynak": …, "neden": "buyuk" ya da "temiz", "not": …}]}. '
             'Aday bulamadığın eseri yazma. Bir esere en çok 3 aday, en iyisi önce.\n\n## Parti\n\n```json\n'
             + parti.read_text() + '```\n')
    subprocess.run(['pbcopy'], input=metin.encode(), check=True)
    print(f'Parti {no} panoda ({len(metin)} karakter). gemini.google.com\'a yapıştır; cevabı kopyalayınca:')
    print(f'  python3 scripts/gorsel_arama.py yapistir {no}')


def yapistir(no):
    """Panodaki Gemini cevabından adayları gorsel_arama/adaylar/parti-NNN.json'a yazar."""
    metin = subprocess.run(['pbpaste'], capture_output=True, text=True).stdout
    j = json_ayikla(metin)
    adaylar = adaylari_oku([json.dumps(j)]) if j is not None else {}
    if not adaylar:
        sys.exit('Panoda geçerli aday bulunamadı. Gemini\'nin cevabını (json bloğu dahil) kopyaladığından emin ol.')
    ADAYLAR.mkdir(parents=True, exist_ok=True)
    liste = [a for v in adaylar.values() for a in v]
    (ADAYLAR / f'parti-{no:03d}.json').write_text(json.dumps({'adaylar': liste}, ensure_ascii=False, indent=1) + '\n')
    print(f'Parti {no}: {len(adaylar)} esere {len(liste)} aday yazıldı. Sıradaki: python3 scripts/gorsel_arama.py kopyala {no + 1}')


def main():
    komutlar = ('liste', 'indir', 'kopyala', 'yapistir', 'kabul')
    if len(sys.argv) < 2 or sys.argv[1] not in komutlar:
        sys.exit('Kullanım: python3 scripts/gorsel_arama.py liste [--hepsi] | kopyala N | yapistir N | indir [--yeniden]'
                 ' | kabul AD … | kabul hepsi')
    if sys.argv[1] == 'kabul':
        if len(sys.argv) < 3:
            sys.exit('Hangi görseller? python3 scripts/gorsel_arama.py kabul AD AD … (ya da kabul hepsi)')
        kabul([a.strip().lower() for a in sys.argv[2:]])
    elif sys.argv[1] == 'liste':
        liste('--hepsi' in sys.argv)
    elif sys.argv[1] == 'indir':
        indir('--yeniden' in sys.argv)
    else:
        try:
            no = int(sys.argv[2])
        except (IndexError, ValueError):
            sys.exit(f'Parti numarası gerekli: python3 scripts/gorsel_arama.py {sys.argv[1]} 1')
        (kopyala if sys.argv[1] == 'kopyala' else yapistir)(no)


if __name__ == '__main__':
    main()
