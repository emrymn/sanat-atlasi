"""Aday görsel kaynakları: Wikidata → Commons + müze açık API'leri + IIIF.

Doğruluk (CLAUDE.md "Accuracy rule"): adaylar yalnız eserin kendi kayıtlarından gelir: eserin Wikidata kaydı (P18,
P373 kategorisi, Commons'ta P6243 "digital representation of" = QID olan dosyalar) ya da kaydın verdiği müze
numaraları (P3634 Met, P4610 AIC, P4683 NGA, P217 + P195 Cleveland/SMK/Rijksmuseum). Ad benzerliğiyle arama yok.
Aday yine de analiz.py'de görsel olarak mevcut görselle eşleşmek zorunda.

Her aday sözlüğü:
  kaynak     'commons' | 'met' | 'aic' | 'nga' | 'cma' | 'smk' | 'rijks' | 'ek' (dışarıdan verilen aday)
  tam        en büyük indirilebilir görselin adresi (bu adres denetlenir: çalışıyor mu, gerçekten görsel mi)
  onizleme   analiz için ≤1280 px kopya
  genislik, yukseklik   tam adresin vereceği boy (bilinmiyorsa None; denetimde baştan okunur)
  sayfa      insanın açacağı sayfa (Commons dosya sayfası, müze eser sayfası)
  lisans     {'ad', 'url', 'kamu': True/False/None, 'kaynak': lisansın nereden okunduğu}
  kamera     EXIF marka/model (Commons), yoksa ''
  baslik     dosya adı ya da müzedeki eser adı (ayrıntı/detail sözcükleri için)
"""
import csv
import html
import io
import re
import urllib.parse

WD_API = 'https://www.wikidata.org/w/api.php'
COMMONS_API = 'https://commons.wikimedia.org/w/api.php'
NGA_TABLO = 'https://raw.githubusercontent.com/NationalGalleryOfArt/opendata/main/data/published_images.csv'
AIC_GENISLIKLER = (3000, 1686, 843)  # AIC IIIF yalnız bunları geçirir (scripts/devasa_indir.py, İş 173)
ONIZLEME = 1280  # Commons'un hazır küçük resim boylarından (rastgele boylar 429/uzun bekleme)

KOLEKSIYON = {'Q657415': 'cma', 'Q671384': 'smk', 'Q190804': 'rijks'}
KAMU_LISANS = ('public domain', 'pd-', 'cc0', 'cc-zero', 'pdm')
SERBEST_LISANS = ('cc by', 'cc-by', 'cc by-sa', 'cc-by-sa', 'gfdl', 'attribution')


def lisans_sinifi(ad):
    """'kamu' (kamu malı/CC0), 'serbest' (atıf/aynı lisans), 'kisitli' ya da 'bilinmiyor'."""
    a = (ad or '').lower()
    if not a:
        return 'bilinmiyor'
    if any(k in a for k in KAMU_LISANS):
        return 'kamu'
    if any(k in a for k in SERBEST_LISANS):
        return 'kisitli' if re.search(r'\bnc\b|-nc|\bnd\b|-nd', a) else 'serbest'
    return 'kisitli'


def _iddeger(iddia):
    try:
        return iddia['mainsnak']['datavalue']['value']
    except (KeyError, TypeError):
        return None


def wikidata_kayitlari(ag, qidler):
    """{qid: {...}} — eserin görselle ilgili alanları. 50'lik partiler."""
    sonuc = {}
    qidler = [q for q in dict.fromkeys(qidler) if re.fullmatch(r'Q\d+', q or '')]
    for i in range(0, len(qidler), 50):
        parca = qidler[i:i + 50]
        j = ag.json(WD_API + '?' + urllib.parse.urlencode({
            'action': 'wbgetentities', 'ids': '|'.join(parca), 'props': 'claims|labels|sitelinks',
            'languages': 'en|tr', 'sitefilter': 'commonswiki', 'format': 'json'})) or {}
        for q, e in (j.get('entities') or {}).items():
            if 'missing' in e:
                continue
            if e.get('redirects'):
                q = e['redirects']['from']
            c = e.get('claims') or {}
            k = {'qid': e.get('id', q), 'p18': [], 'kategori': None, 'numaralar': {}, 'olcu': None}
            for iddia in c.get('P18', []):
                if _iddeger(iddia):
                    k['p18'].append(_iddeger(iddia))
            if c.get('P373') and _iddeger(c['P373'][0]):
                k['kategori'] = _iddeger(c['P373'][0])
            for p, ad in (('P3634', 'met'), ('P4610', 'aic'), ('P4683', 'nga')):
                if c.get(p) and _iddeger(c[p][0]):
                    k['numaralar'][ad] = str(_iddeger(c[p][0]))
            for iddia in c.get('P217', []):
                no = _iddeger(iddia)
                for nit in (iddia.get('qualifiers') or {}).get('P195', []):
                    kol = ((nit.get('datavalue') or {}).get('value') or {}).get('id')
                    if kol in KOLEKSIYON and no:
                        k['numaralar'].setdefault(KOLEKSIYON[kol], str(no))
            # fiziksel en/boy (P2048 yükseklik, P2049 genişlik): aday bütün eseri mi gösteriyor, çerçeveli mi
            try:
                y = float(_iddeger(c['P2048'][0])['amount'])
                g = float(_iddeger(c['P2049'][0])['amount'])
                if y > 0 and g > 0 and c['P2048'][0]['mainsnak']['datavalue']['value'].get('unit') == \
                        c['P2049'][0]['mainsnak']['datavalue']['value'].get('unit'):
                    k['olcu'] = g / y
            except (KeyError, IndexError, TypeError, ValueError):
                pass
            sonuc[q] = k
    return sonuc


def qid_bul(ag, tur, no):
    """Müze numarasından Wikidata QID (QID'si olmayan satırlar için). Tek sonuç değilse None."""
    p = {'aic': 'P4610', 'nga': 'P4683', 'met': 'P3634'}[tur]
    j = ag.json(WD_API + '?' + urllib.parse.urlencode({
        'action': 'query', 'list': 'search', 'srsearch': f'haswbstatement:{p}={no}', 'format': 'json'})) or {}
    s = (j.get('query') or {}).get('search') or []
    return s[0]['title'] if len(s) == 1 else None


def kaynaktan_numara(url):
    """CSV'deki 'kaynak' sayfasından müze ve numara: ('aic', '123') ya da (None, None)."""
    u = url or ''
    for desen, tur in ((r'artic\.edu/artworks/(\d+)', 'aic'), (r'nga\.gov/collection/art-object-page\.(\d+)', 'nga'),
                       (r'nga\.gov/artworks/(\d+)', 'nga'), (r'metmuseum\.org/art/collection/search/(\d+)', 'met')):
        m = re.search(desen, u)
        if m:
            return tur, m.group(1)
    return None, None


def commons_dosya_adi(url):
    u = urllib.parse.unquote(url or '')
    m = re.search(r'commons\.wikimedia\.org/wiki/(?:File|Dosya|Datei|Fichier):(.+)$', u)
    if m:
        return m.group(1).replace(' ', '_')
    m = re.search(r'upload\.wikimedia\.org/wikipedia/commons/(?:thumb/)?\w/\w\w/([^/]+)', u)
    return m.group(1) if m else None


# --- Commons --------------------------------------------------------------------------------------------------

def _temiz(metin):
    return html.unescape(re.sub(r'<[^>]+>', '', metin or '')).strip()


def commons_bilgi(ag, dosyalar):
    """{dosya_adı: aday} — imageinfo (boy, adres, lisans, EXIF marka). 50'lik partiler."""
    sonuc = {}
    dosyalar = [d.replace(' ', '_') for d in dict.fromkeys(dosyalar) if d]
    for i in range(0, len(dosyalar), 50):
        parca = dosyalar[i:i + 50]
        j = ag.json(COMMONS_API + '?' + urllib.parse.urlencode({
            'action': 'query', 'titles': '|'.join('File:' + d for d in parca), 'prop': 'imageinfo',
            'iiprop': 'url|size|mime|extmetadata|commonmetadata', 'iiurlwidth': ONIZLEME,
            'iiextmetadatafilter': 'LicenseShortName|LicenseUrl|Artist|Credit|UsageTerms|Copyrighted|ObjectName',
            'format': 'json'})) or {}
        q = j.get('query') or {}
        adlar = {n['to']: n['from'] for n in q.get('normalized', [])}
        for sayfa in (q.get('pages') or {}).values():
            ii = (sayfa.get('imageinfo') or [None])[0]
            if not ii or not (ii.get('mime') or '').startswith('image/'):
                continue
            ad = sayfa['title'].split(':', 1)[1].replace(' ', '_')
            em = ii.get('extmetadata') or {}
            cm = {m['name']: m['value'] for m in ii.get('commonmetadata') or [] if isinstance(m.get('value'), str)}
            lisans = _temiz((em.get('LicenseShortName') or {}).get('value'))
            sonuc[ad] = {
                'kaynak': 'commons', 'tam': ii['url'], 'onizleme': commons_kucuk(ad),
                'genislik': ii.get('width'), 'yukseklik': ii.get('height'),
                'sayfa': ii.get('descriptionurl'), 'baslik': ad,
                'lisans': {'ad': lisans, 'url': _temiz((em.get('LicenseUrl') or {}).get('value')),
                           'sinif': lisans_sinifi(lisans), 'kaynak': 'Commons dosya sayfası (extmetadata)',
                           'atif': _temiz((em.get('Artist') or {}).get('value'))[:200]},
                'kamera': ' '.join(x for x in (cm.get('Make', ''), cm.get('Model', '')) if x).strip(),
            }
            _ = adlar
    return sonuc


def commons_kucuk(dosya, genislik=ONIZLEME):
    """Commons küçük resmi thumb.php üzerinden. upload.wikimedia.org bulut IP'lerine 429 (Retry-After 600) veriyor
    ve yalnız standart boyları kabul ediyor; thumb.php aynı küçük resmi commons.wikimedia.org'dan verir."""
    return COMMONS_API.replace('api.php', 'thumb.php') + '?' + urllib.parse.urlencode({'f': dosya, 'w': genislik})


def commons_p6243(ag, qid):
    """Commons'ta yapılandırılmış veriyle (P6243) bu eseri gösterdiği yazılı dosyalar."""
    j = ag.json(COMMONS_API + '?' + urllib.parse.urlencode({
        'action': 'query', 'list': 'search', 'srsearch': f'haswbstatement:P6243={qid}', 'srnamespace': 6,
        'srlimit': 30, 'format': 'json'})) or {}
    return [s['title'].split(':', 1)[1].replace(' ', '_') for s in (j.get('query') or {}).get('search') or []]


def commons_kategori(ag, kategori, sinir=40):
    j = ag.json(COMMONS_API + '?' + urllib.parse.urlencode({
        'action': 'query', 'list': 'categorymembers', 'cmtitle': 'Category:' + kategori, 'cmtype': 'file',
        'cmlimit': sinir, 'format': 'json'})) or {}
    return [m['title'].split(':', 1)[1].replace(' ', '_') for m in (j.get('query') or {}).get('categorymembers') or []]


# --- Müzeler --------------------------------------------------------------------------------------------------

def met_aday(ag, no):
    j = ag.json(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{urllib.parse.quote(no)}')
    if not j or not j.get('primaryImage'):
        return []
    kamu = j.get('isPublicDomain') is True
    return [{'kaynak': 'met', 'tam': j['primaryImage'], 'onizleme': j.get('primaryImageSmall') or j['primaryImage'],
             'genislik': None, 'yukseklik': None, 'sayfa': j.get('objectURL'), 'baslik': j.get('title', ''),
             'lisans': {'ad': 'CC0 (Met Open Access)' if kamu else 'Met: açık erişim değil', 'sinif': 'kamu' if kamu else 'kisitli',
                        'url': 'https://www.metmuseum.org/policies/image-resources', 'kaynak': 'Met API isPublicDomain'},
             'kamera': ''}]


def aic_aday(ag, no):
    j = ag.json(f'https://api.artic.edu/api/v1/artworks/{urllib.parse.quote(no)}'
                '?fields=id,title,image_id,is_public_domain,thumbnail,artist_display') or {}
    d = j.get('data') or {}
    if not d.get('image_id'):
        return []
    t = d.get('thumbnail') or {}
    g, y = t.get('width'), t.get('height')
    taban = f"https://www.artic.edu/iiif/2/{d['image_id']}"
    # `3000,` uzun kenarı değil genişliği sınırlar ama özgünden büyütmez (devasa_indir.aic_iiif_adaylari)
    if g and y:
        olcek = min(1.0, 3000 / g)
        gg, yy = round(g * olcek), round(y * olcek)
    else:
        gg = yy = None
    kamu = d.get('is_public_domain') is True
    return [{'kaynak': 'aic', 'tam': f'{taban}/full/3000,/0/default.jpg', 'onizleme': f'{taban}/full/843,/0/default.jpg',
             'genislik': gg, 'yukseklik': yy, 'sayfa': f"https://www.artic.edu/artworks/{d['id']}",
             'baslik': d.get('title', ''), 'kamera': '',
             'lisans': {'ad': 'CC0 (AIC kamu malı)' if kamu else 'AIC: kamu malı değil', 'sinif': 'kamu' if kamu else 'kisitli',
                        'url': 'https://www.artic.edu/open-access/open-access-images', 'kaynak': 'AIC API is_public_domain'}}]


_nga = {}


def nga_tablosu(ag):
    """NGA açık veri tablosu (~90 MB, bir kez iner, önbellekte kalır): {nesne_no: (iiif, genişlik, yükseklik)}."""
    if _nga:
        return _nga
    b, veri = ag.dosya(NGA_TABLO, en_cok=400 * 2**20)
    if not veri:
        _nga['_yok'] = True
        return _nga
    for r in csv.DictReader(io.StringIO(veri.decode('utf-8'))):
        if r.get('openaccess') == '1' and r.get('viewtype') == 'primary' and r.get('iiifurl'):
            sira = int(r.get('sequence') or 0)
            onceki = _nga.get(r['depictstmsobjectid'])
            if not onceki or sira < onceki[3]:
                _nga[r['depictstmsobjectid']] = (r['iiifurl'], int(r['width'] or 0), int(r['height'] or 0), sira)
    return _nga


def nga_aday(ag, no):
    t = nga_tablosu(ag).get(str(no))
    if not t:
        return []
    iiif, g, y, _ = t
    uzun = max(g, y) or None
    tam = f'{iiif}/full/!4096,4096/0/default.jpg' if uzun and uzun > 4096 else f'{iiif}/full/max/0/default.jpg'
    if uzun and uzun > 4096:
        o = 4096 / uzun
        g, y = round(g * o), round(y * o)
    return [{'kaynak': 'nga', 'tam': tam, 'onizleme': f'{iiif}/full/!1280,1280/0/default.jpg',
             'genislik': g or None, 'yukseklik': y or None,
             'sayfa': f'https://www.nga.gov/collection/art-object-page.{no}.html', 'baslik': '', 'kamera': '',
             'lisans': {'ad': 'CC0 (NGA Open Access)', 'sinif': 'kamu', 'url': 'https://www.nga.gov/open-access-images.html',
                        'kaynak': 'NGA açık veri tablosu openaccess=1'}}]


def cma_aday(ag, no):
    j = ag.json(f'https://openaccess-api.clevelandart.org/api/artworks/{urllib.parse.quote(no)}'
                '?fields=accession_number,share_license_status,images,title,url') or {}
    d = j.get('data') or {}
    if str(d.get('accession_number')) != str(no):
        return []
    im = d.get('images') or {}
    tam = im.get('print') or im.get('web')
    if not tam:
        return []
    kamu = d.get('share_license_status') == 'CC0'
    return [{'kaynak': 'cma', 'tam': tam['url'], 'onizleme': (im.get('web') or tam)['url'],
             'genislik': int(tam['width']), 'yukseklik': int(tam['height']), 'sayfa': d.get('url'),
             'baslik': d.get('title', ''), 'kamera': '',
             'lisans': {'ad': 'CC0 (Cleveland Open Access)' if kamu else 'Cleveland: CC0 değil', 'sinif': 'kamu' if kamu else 'kisitli',
                        'url': 'https://www.clevelandart.org/open-access', 'kaynak': 'CMA API share_license_status'}}]


def smk_aday(ag, no):
    j = ag.json('https://api.smk.dk/api/v1/art/?' + urllib.parse.urlencode({'object_number': no, 'lang': 'en'})) or {}
    for i in j.get('items') or []:
        if i.get('object_number') != no or not i.get('image_native'):
            continue
        kamu = i.get('public_domain') is True
        return [{'kaynak': 'smk', 'tam': i['image_native'], 'onizleme': i.get('image_thumbnail') or i['image_native'],
                 'genislik': i.get('image_width'), 'yukseklik': i.get('image_height'),
                 'sayfa': f'https://open.smk.dk/artwork/image/{urllib.parse.quote(no)}', 'baslik': '', 'kamera': '',
                 'lisans': {'ad': 'Public domain (SMK Open)' if kamu else 'SMK: kamu malı değil', 'sinif': 'kamu' if kamu else 'kisitli',
                            'url': i.get('rights') or '', 'kaynak': 'SMK API public_domain'}}]
    return []


MUZELER = {'met': met_aday, 'aic': aic_aday, 'nga': nga_aday, 'cma': cma_aday, 'smk': smk_aday}
# Rijksmuseum: Linked Art zinciri id.rijksmuseum.nl üzerinden (scripts/muze_tercih.py rijks_aday); o alan adı bu
# ortamda kapalıysa aday çıkmaz, yalnız rapora "erişilemedi" diye düşer.


def rijks_aday(ag, no):
    j = ag.json('https://data.rijksmuseum.nl/search/collection?' + urllib.parse.urlencode({'objectNumber': no})) or {}
    nes = j.get('orderedItems') or []
    if len(nes) != 1:
        return []
    n = ag.json(nes[0]['id'])
    if not n:
        return []
    for gor in n.get('shows') or []:
        v = ag.json(gor['id']) or {}
        for dobj in v.get('digitally_shown_by') or []:
            do = ag.json(dobj['id']) or {}
            for ap in do.get('access_point') or []:
                u = ap.get('id', '')
                if 'iiif.micr.io/' in u:
                    taban = u.split('/full/')[0]
                    return [{'kaynak': 'rijks', 'tam': f'{taban}/full/max/0/default.jpg',
                             'onizleme': f'{taban}/full/1280,/0/default.jpg', 'genislik': None, 'yukseklik': None,
                             'sayfa': f'https://www.rijksmuseum.nl/en/collection/{urllib.parse.quote(no)}', 'baslik': '',
                             'kamera': '', 'lisans': {'ad': 'CC0 (Rijksmuseum)', 'sinif': 'kamu',
                                                      'url': 'https://creativecommons.org/publicdomain/zero/1.0/',
                                                      'kaynak': 'Rijksmuseum Linked Art (kurum politikası: kamu malı eserler CC0)'}}]
    return []


MUZELER['rijks'] = rijks_aday


def adaylari_topla(ag, eser, wd, ek_adaylar=()):
    """Bir eserin bütün adayları (henüz denetlenmemiş) ve hangi kaynağa bakıldığının listesi."""
    bakilan, dosyalar, adaylar = [], [], []
    numaralar = dict(wd.get('numaralar') or {}) if wd else {}
    tur, no = kaynaktan_numara(eser.get('kaynak'))
    if tur:
        numaralar.setdefault(tur, no)
    if wd:
        dosyalar += wd.get('p18') or []
        bakilan.append('wikidata')
        dosyalar += commons_p6243(ag, wd['qid'])
        bakilan.append('commons:P6243')
        if wd.get('kategori'):
            dosyalar += commons_kategori(ag, wd['kategori'])
            bakilan.append('commons:kategori')
    mevcut_dosya = commons_dosya_adi(eser.get('kaynak'))
    bilgi = commons_bilgi(ag, dosyalar + ([mevcut_dosya] if mevcut_dosya else []))
    for d in dict.fromkeys(x.replace(' ', '_') for x in dosyalar):
        if d in bilgi and d != mevcut_dosya:
            adaylar.append(bilgi[d])
    for t, n in numaralar.items():
        if t in MUZELER:
            bakilan.append(t)
            try:
                adaylar += MUZELER[t](ag, n)
            except Exception as e:  # tek müzenin hatası bütün eseri düşürmesin
                bakilan.append(f'{t}:hata:{type(e).__name__}')
    for a in ek_adaylar:
        adaylar.append({'kaynak': 'ek', 'tam': a['url'], 'onizleme': a['url'], 'genislik': None, 'yukseklik': None,
                        'sayfa': a.get('sayfa'), 'baslik': a.get('not', ''), 'kamera': '',
                        'lisans': {'ad': a.get('not', '')[:160], 'sinif': 'bilinmiyor', 'url': a.get('sayfa') or '',
                                   'kaynak': 'dışarıdan verilen aday: lisans elle doğrulanmalı'}})
    # aynı adres iki kez denenmesin
    goruldu, tekil = set(), []
    for a in adaylar:
        if a['tam'] not in goruldu:
            goruldu.add(a['tam'])
            tekil.append(a)
    return tekil, bakilan, numaralar, bilgi.get(mevcut_dosya) if mevcut_dosya else None
