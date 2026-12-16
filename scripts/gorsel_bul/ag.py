"""Ağ katmanı: nazik istek, diskte önbellek, sunucu başına hız sınırı, yeniden deneme.

Bütün istekler buradan geçer; aynı adres ikinci kez sorulmaz (önbellek: gorsel_bul/onbellek/). 7.029 görsellik tam
çalıştırma günlerce sürebilir: yarıda kesilirse yeniden başlatmak yeter, sorulmuş her şey diskten okunur.

Kimlik: Wikimedia'nın istediği biçimde açık bir ad (kişisel bilgi yok). Müze sunucuları bot adına kapalı olabildiği
için onlara scripts/gorsel_arama.py'deki genel tarayıcı adı gönderilir (aynı davranış).
"""
import hashlib
import json
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

KIMLIK = 'SanatAtlasi-GorselBul/1.0 (https://sanat-atlasi.pages.dev/; personal study app)'
TARAYICI = ('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 '
            '(KHTML, like Gecko) Version/17.0 Safari/605.1.15')
WIKIMEDIA = ('wikidata.org', 'wikimedia.org', 'wikipedia.org')
# Sunucu başına iki istek arası en az bekleme (sn). Wikimedia API'leri seri isteklere sorun çıkarmaz; küçük resim
# sunucusu (upload.wikimedia.org) sık isteklerde 429 veriyor.
ARALIK = {'upload.wikimedia.org': 0.35, 'commons.wikimedia.org/thumb': 1.0, 'query.wikidata.org': 1.0, 'commons.wikimedia.org': 0.15,
          'www.wikidata.org': 0.15, 'collectionapi.metmuseum.org': 0.25, 'images.metmuseum.org': 0.25}
VARSAYILAN_ARALIK = 0.3
ZAMAN_ASIMI = 60


class Ag:
    def __init__(self, klasor, cevrimdisi=False):
        self.klasor = Path(klasor)
        self.klasor.mkdir(parents=True, exist_ok=True)
        self.cevrimdisi = cevrimdisi  # yalnız önbellek (sınamalar ve yeniden panel üretimi için)
        self._kilit = threading.Lock()
        self._son = {}
        self._sunucu_kilit = {}
        self.sayac = {'istek': 0, 'onbellek': 0, 'hata': 0}
        self.engelli = {}  # sunucu → bu ana dek istek gönderme (uzun 429)

    # --- yardımcılar -------------------------------------------------------------------------------------------
    def _yol(self, url, tur, ek=''):
        h = hashlib.sha1((url + ek).encode()).hexdigest()
        return self.klasor / tur / h[:2] / h

    def _bekle(self, sunucu):
        with self._kilit:
            k = self._sunucu_kilit.setdefault(sunucu, threading.Lock())
        with k:
            aralik = ARALIK.get(sunucu, VARSAYILAN_ARALIK)
            gecen = time.monotonic() - self._son.get(sunucu, 0)
            if gecen < aralik:
                time.sleep(aralik - gecen)
            self._son[sunucu] = time.monotonic()

    @staticmethod
    def _anahtar(url):
        """Hız sınırı anahtarı: sunucu; Commons'un thumb.php'si (görsel üretir, sıkı sınırlı) ayrı."""
        p = urllib.parse.urlparse(url)
        return p.netloc + ('/thumb' if p.path.endswith('/thumb.php') else '')

    def _istek(self, url, basliklar=None, deneme=4):
        """(durum, başlıklar, gövde). Ağ hatasında durum 0."""
        anahtar = self._anahtar(url)
        sunucu = urllib.parse.urlparse(url).netloc
        b = {'User-Agent': KIMLIK if sunucu.endswith(WIKIMEDIA) else TARAYICI, 'Accept': '*/*'}
        if sunucu.endswith(WIKIMEDIA):
            b['Api-User-Agent'] = KIMLIK
        b.update(basliklar or {})
        son = (0, {}, b'')
        if self.engelli.get(anahtar, 0) > time.monotonic():
            return 429, {}, b''
        for i in range(deneme):
            self._bekle(anahtar)
            self.sayac['istek'] += 1
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=b), timeout=ZAMAN_ASIMI) as r:
                    return r.status, dict(r.headers), r.read()
            except urllib.error.HTTPError as e:
                govde = e.read()[:2000] if hasattr(e, 'read') else b''
                son = (e.code, dict(e.headers or {}), govde)
                if e.code in (429, 500, 502, 503, 504):
                    bekle = e.headers.get('Retry-After') if e.headers else None
                    bekle = float(bekle) if bekle and str(bekle).isdigit() else 3 * (i + 1) ** 2
                    if bekle > 30 and sunucu == 'upload.wikimedia.org':
                        # özgün dosyalar bulut IP'lerine uzun süre kapalı (600 sn): beklemek yerine bir süre atla
                        self.engelli[anahtar] = time.monotonic() + bekle
                        break
                    time.sleep(min(bekle, 20))
                    continue
                break
            except Exception as e:  # zaman aşımı, bağlantı kesilmesi
                son = (0, {}, str(e).encode()[:500])
                time.sleep(2 * (i + 1))
        self.sayac['hata'] += 1
        return son

    # --- dış arayüz --------------------------------------------------------------------------------------------
    def json(self, url, veri=None):
        """JSON ya da None. Başarılı cevaplar ve kalıcı hatalar (404) önbelleğe yazılır; geçici hatalar yazılmaz."""
        yol = self._yol(url, 'json', json.dumps(veri, sort_keys=True) if veri else '')
        if yol.exists():
            self.sayac['onbellek'] += 1
            k = json.loads(yol.read_text(encoding='utf-8'))
            return k.get('j')
        if self.cevrimdisi:
            return None
        if veri:  # POST (SPARQL uzun sorgular)
            durum, _, govde = self._istek_post(url, veri)
        else:
            durum, _, govde = self._istek(url, {'Accept': 'application/json'})
        j = None
        if durum == 200:
            try:
                j = json.loads(govde.decode('utf-8'))
            except ValueError:
                j = None
        if durum == 200 or durum in (400, 404, 410):
            yol.parent.mkdir(parents=True, exist_ok=True)
            yol.write_text(json.dumps({'u': url, 'durum': durum, 'j': j}, ensure_ascii=False), encoding='utf-8')
        return j

    def _istek_post(self, url, veri):
        sunucu = urllib.parse.urlparse(url).netloc
        govde = urllib.parse.urlencode(veri).encode()
        for i in range(4):
            self._bekle(sunucu)
            self.sayac['istek'] += 1
            try:
                r = urllib.request.Request(url, data=govde, headers={
                    'User-Agent': KIMLIK, 'Api-User-Agent': KIMLIK, 'Accept': 'application/sparql-results+json',
                    'Content-Type': 'application/x-www-form-urlencoded'})
                with urllib.request.urlopen(r, timeout=ZAMAN_ASIMI) as c:
                    return c.status, dict(c.headers), c.read()
            except urllib.error.HTTPError as e:
                if e.code in (429, 500, 502, 503, 504):
                    time.sleep(5 * (i + 1))
                    continue
                return e.code, {}, b''
            except Exception:
                time.sleep(3 * (i + 1))
        return 0, {}, b''

    def dosya(self, url, en_cok=40 * 2**20):
        """Görsel baytları (önbellekten ya da indirilerek) ve sonuç: ({'durum', 'tur', 'bayt'}, baytlar|None)."""
        yol = self._yol(url, 'dosya')
        bilgi = yol.with_suffix('.json')
        if bilgi.exists():
            self.sayac['onbellek'] += 1
            b = json.loads(bilgi.read_text())
            return b, (yol.read_bytes() if yol.exists() else None)
        if self.cevrimdisi:
            return {'durum': 0, 'tur': '', 'bayt': 0, 'hata': 'çevrimdışı'}, None
        durum, bas, govde = self._istek(url)
        tur = {k.lower(): v for k, v in bas.items()}.get('content-type', '')
        b = {'durum': durum, 'tur': tur, 'bayt': len(govde) if durum == 200 else 0}
        yol.parent.mkdir(parents=True, exist_ok=True)
        if durum == 200 and len(govde) <= en_cok:
            yol.write_bytes(govde)
        elif durum == 200:
            b['hata'] = 'çok büyük'
        if durum in (200, 403, 404, 410):  # geçici hatalar (0, 429, 5xx) yeniden denensin
            bilgi.write_text(json.dumps(b))
        return b, (govde if durum == 200 and len(govde) <= en_cok else None)

    def bas(self, url, bayt=262144):
        """Dosyanın yalnız başı (Range). Boyutu indirmeden okumak için: ({'durum', 'tur', 'toplam'}, baytlar)."""
        yol = self._yol(url, 'bas', str(bayt))
        bilgi = yol.with_suffix('.json')
        if bilgi.exists():
            self.sayac['onbellek'] += 1
            return json.loads(bilgi.read_text()), (yol.read_bytes() if yol.exists() else b'')
        if self.cevrimdisi:
            return {'durum': 0, 'tur': '', 'toplam': 0}, b''
        durum, b, govde = self._istek(url, {'Range': f'bytes=0-{bayt - 1}'})
        b = {k.lower(): v for k, v in b.items()}
        toplam = 0
        if b.get('content-range', '').rpartition('/')[2].isdigit():
            toplam = int(b['content-range'].rpartition('/')[2])
        elif durum == 200:
            toplam = int(b.get('content-length') or len(govde))
        k = {'durum': durum, 'tur': b.get('content-type', ''), 'toplam': toplam}
        yol.parent.mkdir(parents=True, exist_ok=True)
        if durum in (200, 206):
            yol.write_bytes(govde[:bayt])
        if durum in (200, 206, 403, 404, 410):
            bilgi.write_text(json.dumps(k))
        return k, (govde[:bayt] if durum in (200, 206) else b'')
