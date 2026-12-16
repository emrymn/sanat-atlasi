"""Görsel analizi: aynı eser mi, ve hangisi daha iyi (yalnız çözünürlük değil).

Bütün ölçümler mevcut görselle aday arasında, iki görselin ortak bölgesi üzerinden yapılır: SIFT öznitelikleri +
RANSAC homografisi adayı mevcut görselin üstüne oturtur. Bu tek eşleşmeden çıkanlar:

  aynı eser     yeterli tutarlı öznitelik eşleşmesi (inlier) ve oturtulan görüntülerin gri tonda benzerliği (NCC).
                Başka eser, başka kopya (atölye tekrarı ayrı tutulamaz, nota düşülür) ya da alakasız görsel geçmez.
  kapsama       her görselin ne kadarı ortak bölge: biri ötekinin yalnız bir parçasıysa ayrıntı (aday reddedilir);
                fazlalık kenarlardaysa çerçeve / duvar / sergi etiketi payı. Eserin Wikidata'daki fiziksel en/boy
                oranı (P2048/P2049) hangisinin "bütün eser" olduğunu ayırır.
  perspektif    homografinin dik açıdan sapması (derece): iki görselden biri eğik/yamuk çekilmiş.
  etkin boy     eserin kendisine düşen piksel (çerçeve ve duvar sayılmaz): asıl çözünürlük karşılaştırması.
  parlama       ortak bölgede birinde parlak ve renksiz (yansıma), ötekinde değil olan alan oranı.
  renk          ortak bölgede ortalama Lab farkı (ΔE), kontrast ve renklilik oranı (soluk / renk kayması).
  netlik        aynı ölçekte Laplace varyansı oranı (bulanıklık, odak kaçması, aşırı JPEG).
  kamera        EXIF'te tüketici fotoğraf makinesi/telefon ya da IMG_/DSC… dosya adı (scripts/gorsel_arama.py
                cekim_ipucu ile aynı kural).
"""
import io
import math
import threading

import cv2
import numpy as np
from PIL import Image, ImageFile

ImageFile.LOAD_TRUNCATED_IMAGES = True
Image.MAX_IMAGE_PIXELS = 400_000_000

ANALIZ_BOY = 1024  # analiz bu uzun kenarda yapılır (hızlı, 7.029 görselde de makul)
AYNI_INLIER = 25
AYNI_ORAN = 0.20
AYNI_NCC = 0.45
DETAY_SOZCUK = ('detail', 'detalle', 'dettaglio', 'détail', 'ausschnitt', 'detalj', 'ayrıntı', 'fragment', 'crop')


def boyut_oku(bas):
    """Dosyanın başından (Range ile alınan ilk ~256 KB) (genişlik, yükseklik, biçim) ya da None."""
    if not bas:
        return None
    p = ImageFile.Parser()
    try:
        p.feed(bas)
    except Exception:
        return None
    if p.image is not None:
        return p.image.size[0], p.image.size[1], p.image.format
    try:  # PNG/TIFF gibi biçimlerde Parser geç dolar
        im = Image.open(io.BytesIO(bas))
        return im.size[0], im.size[1], im.format
    except Exception:
        return None


def yukle(bayt, uzun=ANALIZ_BOY):
    """Baytlar → (BGR dizi ≤ uzun, özgün (g, y), EXIF marka+model). Görsel değilse None."""
    try:
        im = Image.open(io.BytesIO(bayt))
        im.draft('RGB', (uzun, uzun))  # büyük JPEG'i hızlı küçült
        ozgun = im.size
        exif = im.getexif() if hasattr(im, 'getexif') else {}
        marka = ' '.join(str(exif.get(t, '')).strip('\x00 ') for t in (271, 272)).strip()
        im = im.convert('RGB')
        im.thumbnail((uzun, uzun), Image.LANCZOS)
    except Exception:
        return None
    return cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR), ozgun, marka


# --- tek görsel ölçüleri --------------------------------------------------------------------------------------

def tek_olcum(bgr):
    """Karşılaştırma olmadan da anlamlı ölçüler (eşleşme bulunamazsa panelde bunlar görünür)."""
    gri = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    parlak = ((hsv[..., 2] > 240) & (hsv[..., 1] < 30)).astype(np.uint8)
    parlak = cv2.morphologyEx(parlak, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))  # tek tük beyaz noktalar sayılmaz
    return {
        'netlik': float(cv2.Laplacian(gri, cv2.CV_64F).var()),
        'parlak_oran': float(parlak.mean()),
        'kontrast': float(lab[..., 0].std()),
        'renklilik': renklilik(bgr),
        'kenar': kenar_payi(gri),
    }


def renklilik(bgr):
    """Hasler & Süsstrunk renklilik ölçüsü."""
    b, g, r = [c.astype(np.float32) for c in cv2.split(bgr)]
    rg, yb = r - g, 0.5 * (r + g) - b
    return float(math.hypot(rg.std(), yb.std()) + 0.3 * math.hypot(rg.mean(), yb.mean()))


def kenar_payi(gri):
    """Görselin kenarlarında resimden ayrı bir bant (çerçeve, duvar, paspartu) var mı: her kenarda, kenara paralel
    güçlü bir çizginin (çerçeve iç kenarı) görselin dış %20'sindeki en uzak konumu; 0 = bant yok. En büyük oranı
    döndürür. Yalnız eşleşme olmadığında ipucu olarak kullanılır."""
    h, w = gri.shape
    gx = np.abs(cv2.Sobel(gri, cv2.CV_32F, 1, 0, ksize=3))
    gy = np.abs(cv2.Sobel(gri, cv2.CV_32F, 0, 1, ksize=3))
    sut, sat = gx.mean(axis=0), gy.mean(axis=1)
    sonuc = 0.0
    for profil, n in ((sut, w), (sat, h)):
        esik = np.median(profil) * 4 + 1
        bant = int(n * 0.2)
        for kenar in (profil[:bant], profil[::-1][:bant]):
            tepe = np.where(kenar[3:] > esik)[0]
            if len(tepe):
                sonuc = max(sonuc, (tepe.max() + 3) / n)
    return round(float(sonuc), 3)


# --- eşleşme --------------------------------------------------------------------------------------------------

_yerel = threading.local()  # SIFT nesnesi iş parçacığı başına


def _oznitelik(bgr):
    if not hasattr(_yerel, 'sift'):
        _yerel.sift = cv2.SIFT_create(nfeatures=3000)
    _sift = _yerel.sift
    gri = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    gri = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(gri)  # renk/ışık farkına dayanıklı
    return _sift.detectAndCompute(gri, None)


def _poligon_alani(p):
    x, y = p[:, 0], p[:, 1]
    return 0.5 * abs(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1)))


def _kesisim_orani(kose, g, y):
    """Dörtgenin (g×y) görsel içinde kalan kısmının görsel alanına oranı."""
    tuval = np.zeros((y, g), np.uint8)
    cv2.fillConvexPoly(tuval, np.round(kose).astype(np.int32), 1)
    return float(tuval.mean())


def aci_sapmasi(kose):
    """Dörtgenin köşe açılarının 90°'den en büyük sapması (derece)."""
    en = 0.0
    for i in range(4):
        a, b, c = kose[i - 1], kose[i], kose[(i + 1) % 4]
        v1, v2 = a - b, c - b
        cos = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-9)
        en = max(en, abs(math.degrees(math.acos(max(-1, min(1, cos)))) - 90))
    return round(en, 2)


def eslestir(mevcut, aday):
    """İki BGR görsel → eşleşme ölçüleri. 'ayni' False ise öteki alanlar olmayabilir."""
    k1, d1 = _oznitelik(mevcut)
    k2, d2 = _oznitelik(aday)
    if d1 is None or d2 is None or len(k1) < 8 or len(k2) < 8:
        return {'ayni': False, 'neden': 'öznitelik yok'}
    eslesmeler = cv2.FlannBasedMatcher({'algorithm': 1, 'trees': 5}, {'checks': 64}).knnMatch(d2, d1, k=2)
    iyi = [m for m, *n in eslesmeler if n and m.distance < 0.75 * n[0].distance]
    if len(iyi) < 12:
        return {'ayni': False, 'neden': f'az eşleşme ({len(iyi)})', 'inlier': 0}
    p2 = np.float32([k2[m.queryIdx].pt for m in iyi])
    p1 = np.float32([k1[m.trainIdx].pt for m in iyi])
    H, maske = cv2.findHomography(p2, p1, cv2.RANSAC, 5.0)  # aday → mevcut
    if H is None:
        return {'ayni': False, 'neden': 'homografi yok', 'inlier': 0}
    inlier = int(maske.sum())
    oran = inlier / len(iyi)
    h1, w1 = mevcut.shape[:2]
    h2, w2 = aday.shape[:2]
    kose2 = np.float32([[0, 0], [w2, 0], [w2, h2], [0, h2]]).reshape(-1, 1, 2)
    kose_m = cv2.perspectiveTransform(kose2, H).reshape(-1, 2)  # adayın sınırları mevcutta
    if np.linalg.det(H[:2, :2]) <= 0 or not np.isfinite(kose_m).all():
        return {'ayni': False, 'neden': 'bozuk homografi', 'inlier': inlier}
    try:
        Hi = np.linalg.inv(H)
    except np.linalg.LinAlgError:
        return {'ayni': False, 'neden': 'bozuk homografi', 'inlier': inlier}
    kose1 = np.float32([[0, 0], [w1, 0], [w1, h1], [0, h1]]).reshape(-1, 1, 2)
    kose_a = cv2.perspectiveTransform(kose1, Hi).reshape(-1, 2)  # mevcudun sınırları adayda
    aci = aci_sapmasi(kose_m)
    kapsama_m = _kesisim_orani(kose_m, w1, h1)  # mevcut görselin ne kadarı adayda da var
    kapsama_a = _kesisim_orani(kose_a, w2, h2)  # adayın ne kadarı mevcutta da var

    # aday mevcut görselin üstüne oturtulur; ortak bölgede piksel karşılaştırmaları
    oturan = cv2.warpPerspective(aday, H, (w1, h1), flags=cv2.INTER_AREA)
    ortak = cv2.warpPerspective(np.full((h2, w2), 255, np.uint8), H, (w1, h1)) > 0
    ortak = cv2.erode(ortak.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)
    if ortak.sum() < 0.05 * w1 * h1:
        return {'ayni': False, 'neden': 'ortak bölge çok küçük', 'inlier': inlier}
    g1 = cv2.cvtColor(mevcut, cv2.COLOR_BGR2GRAY).astype(np.float32)[ortak]
    g2 = cv2.cvtColor(oturan, cv2.COLOR_BGR2GRAY).astype(np.float32)[ortak]
    ncc = float(np.corrcoef(g1, g2)[0, 1]) if g1.std() > 1 and g2.std() > 1 else 0.0
    ayni = inlier >= AYNI_INLIER and oran >= AYNI_ORAN and ncc >= AYNI_NCC and aci < 30
    sonuc = {'ayni': bool(ayni), 'inlier': inlier, 'inlier_orani': round(oran, 3), 'ncc': round(ncc, 3),
             'perspektif_farki': aci, 'kapsama_mevcut': round(kapsama_m, 3), 'kapsama_aday': round(kapsama_a, 3)}
    if not ayni:
        sonuc['neden'] = 'görsel eşleşmedi'
        return sonuc
    sonuc.update(ortak_olcumler(mevcut, oturan, ortak))
    return sonuc


def ortak_olcumler(mevcut, oturan, ortak):
    lab1 = cv2.cvtColor(mevcut, cv2.COLOR_BGR2LAB).astype(np.float32)
    lab2 = cv2.cvtColor(oturan, cv2.COLOR_BGR2LAB).astype(np.float32)
    # OpenCV 8 bit Lab: L 0..255 (=L*·2.55), a/b 128 merkezli
    m1, m2 = lab1[ortak], lab2[ortak]
    olc = np.array([100 / 255, 1, 1], np.float32)
    ort1, ort2 = (m1 * olc).mean(axis=0), (m2 * olc).mean(axis=0)
    de = float(np.linalg.norm(ort1 - ort2))
    # parlama: birinde parlak+renksiz, ötekinde belirgin koyu olan pikseller (önce genel parlaklık eşitlenir)
    hsv1 = cv2.cvtColor(mevcut, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv2 = cv2.cvtColor(oturan, cv2.COLOR_BGR2HSV).astype(np.float32)
    v1, v2 = hsv1[..., 2], hsv2[..., 2] * (hsv1[..., 2][ortak].mean() / max(1.0, hsv2[..., 2][ortak].mean()))

    def parlama(va, sa, vb):
        p = (va > 225) & (sa < 45) & (va - vb > 45) & ortak
        p = cv2.morphologyEx(p.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)).astype(bool)
        return float(p.sum() / max(1, ortak.sum()))

    def netlik(bgr):
        gri = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
        return float(cv2.Laplacian(gri, cv2.CV_64F)[ortak].var())

    k1, k2 = float(m1[:, 0].std()), float(m2[:, 0].std())
    r1 = renklilik(np.where(ortak[..., None], mevcut, 0).astype(np.uint8))
    r2 = renklilik(np.where(ortak[..., None], oturan, 0).astype(np.uint8))
    return {
        'renk_farki': round(de, 2),
        'sari_kayma': round(float(ort1[2] - ort2[2]), 2),  # + ise mevcut daha sarı (b*)
        'kontrast_orani': round(k2 / max(1e-3, k1), 3),  # >1 aday daha kontrastlı (mevcut soluk)
        'renklilik_orani': round(r2 / max(1e-3, r1), 3),
        'parlama_mevcut': round(parlama(v1, hsv1[..., 1], v2), 4),
        'parlama_aday': round(parlama(v2, hsv2[..., 1], v1), 4),
        'netlik_orani': round(netlik(oturan) / max(1e-3, netlik(mevcut)), 3),  # aynı ölçekte; >1 aday daha net
    }


# --- karar ----------------------------------------------------------------------------------------------------

def oran_uyumu(g, y, fiziksel):
    """Görselin en/boyunun eserin fiziksel en/boyuna göreli farkı (fiziksel yoksa None)."""
    if not fiziksel or not g or not y:
        return None
    return abs((g / y) / fiziksel - 1)


def degerlendir(mevcut, aday, es, kamera_mevcut, kamera_aday, fiziksel=None):
    """Mevcut ve aday bilgileri + eşleşme → {'karar', 'puan', 'iyilesme': [...], 'sorun': [...]}.

    mevcut/aday: {'genislik', 'yukseklik', 'baslik', 'kaynak', 'lisans'} (tam boy). Karar:
      'oner'     aynı eser, lisans serbest, adres çalışıyor ve en az bir yönde açıkça daha iyi, hiçbir yönde
                 belirgin kötü değil,
      'elle'     aynı eser ama kazanç belirsiz ya da bir yönde kötü (panelde bakılır),
      'red'      başka eser / ayrıntı / kısıtlı lisans / çalışmayan adres.
    """
    iyi, kotu, bilgi = [], [], []
    if not es.get('ayni'):
        return {'karar': 'red', 'puan': 0, 'iyilesme': [], 'sorun': [es.get('neden', 'eşleşmedi')]}
    km, ka = es['kapsama_mevcut'], es['kapsama_aday']
    baslik = (aday.get('baslik') or '').lower()
    detay_adi = any(s in baslik for s in DETAY_SOZCUK)
    uy_a = oran_uyumu(aday.get('genislik'), aday.get('yukseklik'), fiziksel)
    uy_m = oran_uyumu(mevcut.get('genislik'), mevcut.get('yukseklik'), fiziksel)
    aday_butun = (uy_a is not None and uy_a < 0.06) or (uy_a is None and ka >= 0.97 and not detay_adi)
    # ayrıntı: aday mevcut görselin küçük bir parçası ve bütün eser olduğu da gösterilemiyor
    if km < 0.6 and not (uy_a is not None and uy_a < 0.04):
        return {'karar': 'red', 'puan': 0, 'iyilesme': [], 'sorun': [f'ayrıntı: mevcudun yalnız %{round(km * 100)}\'i']}
    if detay_adi and km < 0.9:
        return {'karar': 'red', 'puan': 0, 'iyilesme': [], 'sorun': ['dosya adı ayrıntı diyor']}
    parca = km < 0.6  # aday mevcudun küçük bir bölümü: geniş salon çekimi de olabilir, çok parçalı eserin bir parçası da
    if parca:
        bilgi.append(f'aday mevcudun yalnız %{round(km * 100)}\'ini kaplıyor: mevcut geniş çekim mi, '
                     'çok parçalı eserin (poliptik, dizi) bir parçası mı, bak')
    if km < 0.92:
        if aday_butun:
            iyi.append(f'mevcutta çerçeve/duvar payı (%{round((1 - km) * 100)}) yok')
        else:
            kotu.append(f'aday mevcudun %{round(km * 100)}\'ini gösteriyor (kırpık olabilir)')
    fazla_alan = False
    if ka < 0.92:
        if uy_m is not None and uy_m < 0.06 or uy_a is not None and uy_a > 0.1:
            kotu.append(f'adayda çerçeve/duvar payı (%{round((1 - ka) * 100)})')
        else:
            # mevcut kırpık olabilir (fresk bezemesi, kesilmiş kenar) ya da adayda çerçeve var: karar insanın
            fazla_alan = True
            bilgi.append(f'aday mevcudun dışında %{round((1 - ka) * 100)} fazla alan gösteriyor (bezeme mi çerçeve mi, bak)')
    # etkin çözünürlük: eserin kendisine düşen piksel (ortak bölge), doğrusal oran
    pm = (mevcut.get('genislik') or 0) * (mevcut.get('yukseklik') or 0) * km
    pa = (aday.get('genislik') or 0) * (aday.get('yukseklik') or 0) * ka
    cozunurluk = math.sqrt(pa / pm) if pm and pa else None
    if cozunurluk:
        if cozunurluk >= 1.25:
            iyi.append(f'eserde {cozunurluk:.1f}× daha çok ayrıntı (piksel)')
        elif cozunurluk < 0.8:
            kotu.append(f'eserde {1 / cozunurluk:.1f}× daha az piksel')
    if es['perspektif_farki'] >= 2.5:
        # hangisi eğik: kamera çekimi işaretli olan; ikisi de değilse müze/IIIF kaynağı düz sayılır
        eğik_mevcut = bool(kamera_mevcut) or (aday.get('kaynak') not in ('commons', 'ek') and not kamera_aday)
        if eğik_mevcut and not kamera_aday:
            iyi.append(f'perspektif düzgün (mevcut {es["perspektif_farki"]:.0f}° yamuk)')
        else:
            kotu.append(f'perspektif farkı {es["perspektif_farki"]:.0f}° (aday yamuk olabilir)')
    pm_, pa_ = es['parlama_mevcut'], es['parlama_aday']
    if pm_ >= 0.004 and pm_ > 2 * pa_:
        iyi.append(f'parlama yok (mevcutta eserin %{pm_ * 100:.1f}\'i)')
    if pa_ >= 0.004 and pa_ > 2 * pm_:
        kotu.append(f'adayda parlama (%{pa_ * 100:.1f})')
    if es['renk_farki'] >= 8:
        guvenilir = aday.get('kaynak') not in ('commons', 'ek') or bool(kamera_mevcut)
        yon = 'mevcut daha sarı' if es['sari_kayma'] > 4 else ('mevcut daha mavi' if es['sari_kayma'] < -4 else '')
        metin = f'renk farkı ΔE {es["renk_farki"]:.0f}' + (f' ({yon})' if yon else '')
        (iyi if guvenilir else kotu).append(metin + ('; müze renkleri' if guvenilir else '; hangisi doğru, bak'))
    if es['kontrast_orani'] >= 1.2 and es['renklilik_orani'] >= 1.0:
        iyi.append('mevcut soluk, aday daha canlı')
    elif es['kontrast_orani'] <= 0.8:
        kotu.append('aday daha soluk')
    if es['netlik_orani'] >= 1.6:
        iyi.append('daha net')
    elif es['netlik_orani'] <= 0.6:
        kotu.append('daha bulanık')
    if kamera_mevcut and not kamera_aday:
        iyi.append(f'mevcut kamera çekimi ({kamera_mevcut}), aday değil')
    elif kamera_aday and not kamera_mevcut:
        kotu.append(f'aday kamera çekimi ({kamera_aday})')

    lis = (aday.get('lisans') or {}).get('sinif')
    if lis == 'kisitli':
        return {'karar': 'red', 'puan': 0, 'iyilesme': iyi, 'sorun': kotu + ['lisans kısıtlı: ' + aday['lisans']['ad']],
                'bilgi': bilgi, 'cozunurluk_orani': cozunurluk}
    if lis == 'bilinmiyor':
        bilgi.append('lisans bilinmiyor: elle doğrula')
    puan = len(iyi) * 2 - len(kotu) * 3 + (min(cozunurluk, 3) - 1 if cozunurluk else 0)
    if iyi and not kotu and not fazla_alan and not parca and lis in ('kamu', 'serbest') and (cozunurluk or 1) >= 0.95:
        karar = 'oner'
    elif iyi or (fazla_alan and (cozunurluk or 0) >= 0.9):
        karar = 'elle'
    else:
        karar = 'red'
        kotu.append('belirgin kazanç yok')
    return {'karar': karar, 'puan': round(puan, 2), 'iyilesme': iyi, 'sorun': kotu, 'bilgi': bilgi, 'cozunurluk_orani':
            round(cozunurluk, 3) if cozunurluk else None}
