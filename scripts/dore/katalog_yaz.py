#!/usr/bin/env python3
"""Doré: doğrulanmış eşleşmeleri (eslesme.json) sitenin verisine yazar.

  python3 scripts/dore/katalog_yaz.py

- data/eserler_onbellek.json › sanatcilar["gustave-dore"]: tablolar ve kitap gravürleri. Gravürlerde
  kitap / kitapSira / kitapYeri / konular alanları (nora-sanat Z22 sözleşmesi).
- data/kitaplar.json: kitaplar yayın yılı sırasıyla; ad, yazar, renk, tanıtım tasarımın metinleridir.
- tam_setler.json: bir kitabın tüm gravürleri metindeki sırayla (Dante). Varsa kitap bu sırayla yazılır;
  tasarımın gravürleri görsel adresiyle eşleşip kendi başlık ve konularını korur, kitapSira tam sıradır.
- data/yerel_gorseller.json, data/gorsel_oranlari.json: işlenmiş görsellerin (gorseller/k, R2 b/ d/) adları ve oranları.

Yalnız durumu tamam, dusuk ya da degisti olanlar girer; kontrol ve yok girmez. Betik tekrar çalıştırılabilir.
"""
import hashlib
import json
import re
import unicodedata
from pathlib import Path

BURASI = Path(__file__).resolve().parent
KOK = BURASI.parents[1]
SID = 'gustave-dore'
QID = 'Q6682'
KABUL = {'tamam', 'dusuk', 'degisti'}
LISANS = {'ia': 'Kamu malı', 'commons': 'Kamu malı', 'gutenberg': 'Kamu malı', 'nga': 'CC0'}


def slug(s):
    s = s.replace('I', 'ı').replace('İ', 'i').lower().replace('ı', 'i')
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def yil_sayisi(t):
    m = re.search(r'(\d{4})', str(t or ''))
    return int(m.group(1)) if m else None


def oku(yol):
    return json.loads(yol.read_text())


def yaz(yol, veri):
    """Sitenin büyük veri dosyaları gibi: tek satır, sonda satır sonu yok."""
    yol.write_text(json.dumps(veri, ensure_ascii=False, separators=(',', ':')))


def gorsel_kimligi(g):
    """Tam setle tasarımı eşleştirmek için: Internet Archive adresi ya da Commons dosya adı."""
    return g.get('u') or 'commons:' + g.get('d', '').replace(' ', '_')


def site_gorseli(x):
    """eslesme gorsel → (sitenin gorsel kaydı, yerel anahtar ya da None, yerel ad, oran)."""
    g = x['gorsel']
    k = g['k']
    if k == 'ia':
        s = {'k': 'ia', 'u': g['u'], 'l': LISANS[k], 's': g['s'], 'p': 100}
        anahtar = 'ia:' + g['u']
    elif k == 'commons':
        s = {'k': 'commons', 'd': g['d'], 'l': LISANS[k], 'p': 90}
        anahtar = 'commons:' + g['d']
    elif k == 'nga':
        s = {'k': 'nga', 'i': g['i'], 'l': LISANS[k], 'p': 100}
        anahtar = None
    elif k == 'gutenberg':
        s = {'k': 'gutenberg', 'u': g['u'], 'l': LISANS[k], 's': x['tasarim_kaynagi'], 'p': 40}
        anahtar = None
    else:
        raise SystemExit('bilinmeyen görsel türü: ' + k)
    ad = g.get('ad')
    if ad and anahtar and hashlib.sha1(anahtar.encode()).hexdigest()[:16] != ad:
        raise SystemExit(f'ad tutmuyor: {x["baslik"]} {anahtar} {ad}')
    return s, (anahtar if ad else None), ad, g.get('oran')


def main():
    e = oku(BURASI / 'eslesme.json')
    # Tabloların Wikidata kimliği (Commons dosyasıyla)
    wd = {}
    for t in oku(BURASI / 'sonuc/tablolar.json'):
        if t.get('commons'):
            wd[t['commons'].replace(' ', '_')] = t['qid']

    tam_yol = BURASI / 'tam_setler.json'
    tam_setler = oku(tam_yol)['kitaplar'] if tam_yol.exists() else {}

    konular = {}
    for k in e['konular']:
        konular.setdefault((k['grup'], k['sira']), []).append(k['id'])

    eserler, kitaplar, yerel, oranlar, rapor = [], [], {}, {}, []

    def ekle(x, grup, sira, kitap=None, konu_sira=-1):
        if konu_sira == -1:
            konu_sira = sira
        if x['durum'] not in KABUL or not x.get('gorsel'):
            rapor.append(f'girmedi · {grup} · {x["baslik"]} ({x["durum"]})')
            return
        g, anahtar, ad, oran = site_gorseli(x)
        baslik = x['baslik']
        if x['durum'] == 'degisti':  # sitenin seçtiği başka gravür: notun sonundaki "Başlık: …" (nora-sanat donustur.mjs ile aynı)
            m = re.search(r'Başlık:\s*([^.;]+)$', x.get('not', ''))
            if m:
                baslik = m.group(1).strip()
        eser = {'baslik': baslik}
        if kitap:
            eser['yil'] = kitap['yil']
        else:
            y = yil_sayisi(x.get('yil'))
            if y:
                eser['yil'] = y
            if x.get('yil') and str(x['yil']) != str(y):
                eser['tarih'] = x['yil']
            if x.get('muze'):
                eser['muze'] = x['muze']
            q = wd.get(g.get('d', ''))
            if q:
                eser['qid'] = q
        eser['kaynaklar'] = [g['k']]
        eser['gorseller'] = [g]
        if kitap:
            eser['kitap'] = kitap['id']
            eser['kitapSira'] = sira
            if x.get('yer'):
                eser['kitapYeri'] = x['yer']
        if konular.get((grup, konu_sira)):
            eser['konular'] = konular[(grup, konu_sira)]
        eserler.append(eser)
        if anahtar:
            yerel[anahtar] = ad
            if oran:
                oranlar[ad] = oran
        if x['durum'] == 'dusuk':
            rapor.append(f'düşük çözünürlük · {grup} · {x["baslik"]}')

    for x in e['tablolar']:
        ekle(x, 'Tablolar ve çizimler', e['tablolar'].index(x) + 1)

    sirali = sorted(enumerate(e['kitaplar']), key=lambda p: (p[1]['yil'], p[0]))
    for _, k in sirali:
        kitap = {'id': 'dore-' + slug(k['ad']), 'sanatci': SID, 'ad': k['ad'], 'yazar': k['yazar'], 'yil': k['yil'],
                 'renk': k['renk'], 'tanitim': k['tanitim']}
        once = len(eserler)
        tam = tam_setler.get(k['ad'])
        if tam:
            tasarim = {gorsel_kimligi(x['gorsel']): (j, x) for j, x in enumerate(k['eserler'], 1) if x.get('gorsel')}
            eksik = set(tasarim) - {gorsel_kimligi(t['gorsel']) for t in tam}
            if eksik:
                raise SystemExit(f'tam sette tasarımın gravürü yok: {k["ad"]} {sorted(eksik)}')
            for i, t in enumerate(tam, 1):
                if gorsel_kimligi(t['gorsel']) in tasarim:
                    j, x = tasarim[gorsel_kimligi(t['gorsel'])]
                    ekle(x, k['ad'], i, kitap, konu_sira=j)
                else:
                    ekle({**t, 'durum': 'tamam'}, k['ad'], i, kitap, konu_sira=None)
        else:
            for j, x in enumerate(k['eserler'], 1):
                ekle(x, k['ad'], j, kitap)
        if len(eserler) > once:
            kitaplar.append(kitap)
        else:
            rapor.append(f'kitap girmedi (doğrulanmış gravür yok) · {k["ad"]}')

    # Karşılaştırmadaki Doré gravürü (Newgate): katalogda eser değil, yalnız yerel görsel
    for x in e['karsilastirma']:
        g = x.get('gorsel') or {}
        if x.get('durum') in KABUL and g.get('ad'):
            _, anahtar, ad, oran = site_gorseli(x)
            yerel[anahtar] = ad
            oranlar[ad] = oran

    # eserler_onbellek.json
    yol = KOK / 'data/eserler_onbellek.json'
    ob = oku(yol)
    ob['sanatcilar'][SID] = {'qid': QID, 'eserler': eserler}
    yaz(yol, ob)

    (KOK / 'data/kitaplar.json').write_text(json.dumps({'surum': 1, 'kitaplar': kitaplar}, ensure_ascii=False, indent=1) + '\n')

    yol = KOK / 'data/yerel_gorseller.json'
    yg = oku(yol)
    yg['gorseller'].update(yerel)
    yg['buyuk'] = sorted(set(yg['buyuk']) | set(yerel))
    yaz(yol, yg)

    yol = KOK / 'data/gorsel_oranlari.json'
    go = oku(yol)
    go['oranlar'].update(oranlar)
    yaz(yol, go)

    gravur = sum(1 for x in eserler if 'kitap' in x)
    print(f'{len(eserler)} eser ({len(eserler) - gravur} tablo, {gravur} gravür), {len(kitaplar)} kitap, '
          f'{sum(1 for x in eserler if x.get("konular"))} konu bağlı eser, {len(yerel)} yerel görsel')
    for r in rapor:
        print(' ', r)


if __name__ == '__main__':
    main()
