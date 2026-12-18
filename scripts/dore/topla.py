#!/usr/bin/env python3
"""Gustave Doré'nin eserlerini toplar (Emre'nin Mac'inde; yalnız Python 3 standart kütüphanesi).

Kaynak önceliği: müzeler (Wikidata'daki müze kaydı + The Met), sonra Commons. Wikidata yalnız eserin kimliği,
yılı ve müzesi için; görseller Commons'tan (müzenin fotoğrafı ya da kitabın taraması).

  python3 scripts/dore/topla.py            # hepsi (~10–20 dk; Wikimedia'ya saniyede ~1 istek)
  python3 scripts/dore/topla.py --kitaplar # yalnız Commons kitap kategorileri
  python3 scripts/dore/topla.py blake      # aynısı William Blake için  → scripts/dore/sonuc/blake/
  python3 scripts/dore/topla.py daumier    # aynısı Honoré Daumier için → scripts/dore/sonuc/daumier/

Çıktı (scripts/dore/sonuc/):
  tablolar.json   Wikidata'da Doré'ye atfedilen eserler: müze, envanter no, yıl, Commons görseli, müze sayfası
  met.json        The Met'in Doré kayıtları (sanatçı QID'si Q6682 olanlar, kamu malı)
  kitaplar.json   Commons'taki kitap kategorileri: her birinde dosyalar ad sırasıyla (levha sırası), boyut, lisans
  inceleme.html   hepsinin küçük resimleri; tarayıcıda aç, beğenmediğini not al
Bittikten sonra: git add scripts/dore/sonuc/*.json && git commit -m "Doré: toplanan adaylar" && git push
"""
import html
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

# Sanatçı: (QID, Met'te arama adı, Commons kök kategorileri, kategori adında aranacak sözcükler)
SANATCILAR = {
    'dore': ('Q6682', 'Gustave Doré', ['Category:Illustrations by Gustave Doré', 'Category:Gustave Doré'], ('doré', 'dore')),
    'blake': ('Q41513', 'William Blake', ['Category:William Blake', 'Category:Illuminated books by William Blake',
                                          'Category:Illustrations by William Blake'], ('blake',)),
    'daumier': ('Q187506', 'Honoré Daumier', ['Category:Honoré Daumier', 'Category:Lithographs by Honoré Daumier'],
                ('daumier',)),
}
SECILEN = next((a for a in sys.argv[1:] if a in SANATCILAR), 'dore')
QID, MET_AD, KOK_KATEGORILER, SOZCUKLER = SANATCILAR[SECILEN]
UA = 'SanatAtlasi/1.0 (https://sanat-atlasi.pages.dev/; personal study app)'
SONUC = Path(__file__).resolve().parent / 'sonuc' / ('' if SECILEN == 'dore' else SECILEN)
DERINLIK = 3


def getir(url, bekleme=1.0):
    for deneme in range(6):
        istek = urllib.request.Request(url, headers={'User-Agent': UA, 'Api-User-Agent': UA, 'Accept': 'application/json'})
        try:
            with urllib.request.urlopen(istek, timeout=60) as y:
                veri = json.loads(y.read().decode('utf-8'))
            time.sleep(bekleme)
            return veri
        except urllib.error.HTTPError as h:
            if h.code in (429, 503, 502):
                b = int(h.headers.get('Retry-After') or 0) or 15 * (deneme + 1)
                print(f'   {h.code}, {b} sn bekleniyor…', flush=True)
                time.sleep(b)
                continue
            raise
        except (urllib.error.URLError, TimeoutError) as h:
            print(f'   ağ hatası ({h}), yeniden…', flush=True)
            time.sleep(10 * (deneme + 1))
    raise RuntimeError('vazgeçildi: ' + url)


def commons(**p):
    p.update(format='json', formatversion='2', maxlag='5')
    return getir('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p))


def tablolar():
    sorgu = f"""
SELECT ?e ?ad ?adEn ?turLabel ?kolLabel ?env ?yil ?resim ?sayfa WHERE {{
  ?e wdt:P170 wd:{QID} .
  OPTIONAL {{ ?e rdfs:label ?ad . FILTER(LANG(?ad) = "tr") }}
  OPTIONAL {{ ?e rdfs:label ?adEn . FILTER(LANG(?adEn) = "en") }}
  OPTIONAL {{ ?e wdt:P31 ?tur }}
  OPTIONAL {{ ?e wdt:P195 ?kol }}
  OPTIONAL {{ ?e wdt:P217 ?env }}
  OPTIONAL {{ ?e wdt:P571 ?t . BIND(YEAR(?t) AS ?yil) }}
  OPTIONAL {{ ?e wdt:P18 ?resim }}
  OPTIONAL {{ ?e wdt:P973 ?sayfa }}
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "tr,en,fr". }}
}}"""
    v = getir('https://query.wikidata.org/sparql?format=json&query=' + urllib.parse.quote(sorgu), 2)
    e = {}
    for b in v['results']['bindings']:
        k = b['e']['value'].rsplit('/', 1)[-1]
        x = e.setdefault(k, {'qid': k, 'ad': None, 'ad_en': None, 'tur': [], 'muze': [], 'envanter': [], 'yil': None,
                             'commons': None, 'sayfa': []})

        def al(a):
            return b[a]['value'] if a in b else None

        x['ad'] = x['ad'] or al('ad')
        x['ad_en'] = x['ad_en'] or al('adEn')
        for alan, kaynak in (('tur', 'turLabel'), ('muze', 'kolLabel'), ('envanter', 'env'), ('sayfa', 'sayfa')):
            d = al(kaynak)
            if d and d not in x[alan] and not d.startswith('http://www.wikidata.org/.well-known'):
                x[alan].append(d)
        if al('yil'):
            x['yil'] = int(al('yil'))
        if al('resim'):
            x['commons'] = urllib.parse.unquote(al('resim').rsplit('/', 1)[-1])
    liste = sorted(e.values(), key=lambda x: (x['yil'] or 9999, x['ad_en'] or ''))
    print(f'Wikidata: {len(liste)} eser, {sum(1 for x in liste if x["commons"])} görselli', flush=True)
    return liste


def met():
    kok = 'https://collectionapi.metmuseum.org/public/collection/v1'
    try:
        ara = getir(f'{kok}/search?artistOrCulture=true&hasImages=true&q=' + urllib.parse.quote(MET_AD), 0.2)
    except Exception as h:
        print('Met atlandı:', h)
        return []
    sonuc = []
    for i in (ara.get('objectIDs') or [])[:400]:
        try:
            n = getir(f'{kok}/objects/{i}', 0.1)
        except Exception:
            continue
        if not n.get('isPublicDomain') or not str(n.get('artistWikidata_URL', '')).endswith('/' + QID):
            continue
        sonuc.append({k: n.get(k) for k in ('objectID', 'title', 'objectDate', 'objectBeginDate', 'classification',
                                              'medium', 'accessionNumber', 'objectURL', 'primaryImage', 'primaryImageSmall')})
    print(f'Met: {len(sonuc)} eser', flush=True)
    return sonuc


def kategoriler():
    gorulen, sira, bulunan = set(), [(k, 0) for k in KOK_KATEGORILER], []
    while sira:
        kat, d = sira.pop(0)
        if kat in gorulen:
            continue
        gorulen.add(kat)
        devam = {}
        while True:
            v = commons(action='query', list='categorymembers', cmtitle=kat, cmtype='subcat', cmlimit='500', **devam)
            for m in v['query']['categorymembers']:
                bulunan.append(m['title'])
                if d + 1 < DERINLIK:
                    sira.append((m['title'], d + 1))
            if 'continue' not in v:
                break
            devam = {'cmcontinue': v['continue']['cmcontinue']}
    print(f'Commons: {len(gorulen)} kategori tarandı', flush=True)
    return [k for k in dict.fromkeys(bulunan) if any(w in k.lower() for w in SOZCUKLER)]


def dosyalar(kat):
    liste, devam = [], {}
    while True:
        v = commons(action='query', generator='categorymembers', gcmtitle=kat, gcmtype='file', gcmlimit='50',
                    prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth='400',
                    iiextmetadatafilter='LicenseShortName|DateTimeOriginal', **devam)
        for s in (v.get('query') or {}).get('pages', []):
            ii = (s.get('imageinfo') or [{}])[0]
            md = ii.get('extmetadata') or {}
            liste.append({'dosya': s['title'].removeprefix('File:'), 'en': ii.get('width'), 'boy': ii.get('height'),
                          'kucuk': ii.get('thumburl'), 'sayfa': ii.get('descriptionurl'),
                          'lisans': (md.get('LicenseShortName') or {}).get('value'),
                          'tarih': (md.get('DateTimeOriginal') or {}).get('value')})
        if 'continue' not in v:
            break
        devam = dict(v['continue'])
    return sorted(liste, key=lambda x: x['dosya'].lower())


def kitaplar():
    sonuc = {}
    for kat in kategoriler():
        liste = dosyalar(kat)
        if liste:
            sonuc[kat.removeprefix('Category:')] = liste
            print(f'   {kat}: {len(liste)} dosya', flush=True)
    return sonuc


def inceleme(tab, mt, kit):
    p = ['<!doctype html><meta charset=utf-8><title>Adaylar</title><style>body{font:14px system-ui;margin:16px}'
         'figure{display:inline-block;width:180px;margin:6px;vertical-align:top}img{width:180px;height:180px;'
         'object-fit:contain;background:#eee}figcaption{font-size:12px}</style><h1>' + MET_AD + ' adayları</h1>']

    def kare(u, yazi):
        return f'<figure><img loading=lazy src="{html.escape(u or "")}" alt=""><figcaption>{yazi}</figcaption></figure>'

    def fp(d):
        return 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(d) + '?width=360'

    p.append(f'<h2>Tablolar ve eserler (Wikidata, {len(tab)})</h2>')
    for x in tab:
        if x['commons']:
            p.append(kare(fp(x['commons']), html.escape(
                f"{x['yil'] or '?'} · {x['ad_en'] or x['ad']} · {', '.join(x['muze'])} · {x['qid']}")))
    p.append(f'<h2>The Met ({len(mt)})</h2>')
    for x in mt:
        p.append(kare(x['primaryImageSmall'], html.escape(f"{x['objectDate']} · {x['title']} · {x['accessionNumber']}")))
    for kat, liste in kit.items():
        p.append(f'<h2>{html.escape(kat)} ({len(liste)})</h2>')
        for i, x in enumerate(liste, 1):
            p.append(kare(x['kucuk'], html.escape(f"{i}. {x['dosya']} · {x['en']}×{x['boy']} · {x['lisans'] or '?'}")))
    return '\n'.join(p)


def main():
    SONUC.mkdir(parents=True, exist_ok=True)

    def yaz(ad, v):
        (SONUC / ad).write_text(json.dumps(v, ensure_ascii=False, indent=1) + '\n')

    def oku(ad):
        y = SONUC / ad
        return json.loads(y.read_text()) if y.exists() else []

    yalniz_kitap = '--kitaplar' in sys.argv
    tab = [] if yalniz_kitap else tablolar()
    if tab:
        yaz('tablolar.json', tab)
    mt = [] if yalniz_kitap else met()
    if mt:
        yaz('met.json', mt)
    kit = kitaplar()
    yaz('kitaplar.json', kit)
    (SONUC / 'inceleme.html').write_text(inceleme(tab or oku('tablolar.json'), mt or oku('met.json'), kit))
    print('Bitti:', SONUC / 'inceleme.html')


if __name__ == '__main__':
    main()
