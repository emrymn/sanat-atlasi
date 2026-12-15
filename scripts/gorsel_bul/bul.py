#!/usr/bin/env python3
"""Eser görselleri için daha iyi kopya bulur, doğrular ve karşılaştırma paneli üretir (Emre, 2026-12-15).

Neden: Gemini'yle arama 404/bot engeline takıldı. Bu hat aramayı tahminle değil eserin kendi kayıtlarıyla yapar:
Wikidata kimliği → Commons (P18, P6243, kategori) + müze açık API'leri (Met, AIC, NGA, Cleveland, SMK, Rijksmuseum)
ve IIIF. Her aday indirilir ve mevcut görselle görsel olarak eşleştirilir (analiz.py): aynı eser mi, ayrıntı mı,
çerçeve/duvar, perspektif, parlama, renk, netlik, kamera çekimi, eserin kendisine düşen gerçek çözünürlük.
Lisans adayın kendi kaynağından okunur (Commons extmetadata, müzenin kamu malı alanı); bilinmeyen lisans öneri olmaz.

R2'ye ve uygulamanın verisine HİÇ dokunmaz. Yalnız gorsel_bul/ klasörüne yazar. Onaylanan adaylar `aktar` ile
gorsel_arama/adaylar/ biçimine yazılır; değiştirme yine scripts/gorsel_arama.py indir + scripts/r2_yukle.py ile,
Emre çalıştırınca olur.

Çalıştır (depo kökünde; Linux ya da macOS, Python 3.10+):
  pip install -r scripts/gorsel_bul/gereksinimler.txt
  python3 scripts/gorsel_bul/bul.py calistir Katalog-184.csv          # 184 eser (CSV sütunları aşağıda)
  python3 scripts/gorsel_bul/bul.py liste                              # uygulamadaki bütün görseller → gorsel_bul/hepsi.csv
  python3 scripts/gorsel_bul/bul.py calistir gorsel_bul/hepsi.csv --is 6   # 7.029 görsel (yarıda kalırsa yeniden çalıştır)
  python3 scripts/gorsel_bul/bul.py panel                              # yalnız panel ve CSV'leri yeniden üret
  python3 scripts/gorsel_bul/bul.py aktar KIMLIK1,KIMLIK2 | hepsi      # onaylananlar → gorsel_arama/adaylar/gorsel_bul.json
Çıktılar (gorsel_bul/): sonuc.json, oneriler.csv, bulunamayanlar.csv, panel/index.html (+ panel/k/ küçük resimler).

Girdi CSV sütunları: grup,kimlik,eski_liste,sanatci,eser,katalog_basligi,yil,muze,wikidata,mevcut_url,kaynak,not
(kimlik = uygulamadaki görsel adı, 16 hex; mevcut_url = R2'deki 1280'lik; kaynak = görselin geldiği sayfa).
"""
import argparse
import csv
import json
import re
import sys
import time
import traceback
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BURASI = Path(__file__).resolve().parent
sys.path.insert(0, str(BURASI))
sys.path.insert(0, str(BURASI.parent))
import analiz  # noqa: E402
import kaynaklar as ky  # noqa: E402
from ag import Ag  # noqa: E402

KOK = BURASI.parents[1]
SURUM = 1
SUTUNLAR = ['grup', 'kimlik', 'eski_liste', 'sanatci', 'eser', 'katalog_basligi', 'yil', 'muze', 'wikidata',
            'mevcut_url', 'kaynak', 'not']
KATEGORI_SINIR = 15  # kategori dosyalarından en çok kaç büyük aday denenir (detay çekimleri çok)
EN_KUCUK = 900  # bundan küçük adaylar denenmez (uzun kenar, boy biliniyorsa)


def cekim_ipucu(marka, dosya):
    try:
        import gorsel_arama as ga  # aynı kural (scripts/gorsel_arama.py)
        return ga.cekim_ipucu(marka, dosya)
    except Exception:
        return ''


def girdi_oku(yol):
    with open(yol, encoding='utf-8-sig', newline='') as f:
        satirlar = [dict(r) for r in csv.DictReader(f)]
    for r in satirlar:
        r['kimlik'] = (r.get('kimlik') or '').strip().lower()
        r['wikidata'] = (r.get('wikidata') or '').strip()
    return [r for r in satirlar if re.fullmatch(r'[0-9a-f]{16}', r['kimlik'])]


def r2_bilgi():
    try:
        return json.loads((KOK / 'data/gorsel_kaynagi.json').read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return {}


def ek_adaylari_oku(yollar):
    sonuc = {}
    for y in yollar or []:
        try:
            j = json.loads(Path(y).read_text(encoding='utf-8'))
        except (OSError, ValueError):
            print(f'okunamadı: {y}', file=sys.stderr)
            continue
        for a in j.get('adaylar', []) if isinstance(j, dict) else j:
            if isinstance(a, dict) and a.get('ad') and a.get('url'):
                sonuc.setdefault(a['ad'].lower(), []).append(a)
    return sonuc


# --- tek eser -------------------------------------------------------------------------------------------------

def mevcut_hazirla(ag, eser, r2, mevcut_commons):
    """Mevcut görsel: R2'deki 1280'lik analiz için, en büyük kopyanın (d/) boyu çözünürlük için."""
    m = {'kaynak': 'r2', 'url': eser['mevcut_url'], 'baslik': '', 'lisans': None}
    b, bayt = ag.dosya(eser['mevcut_url'])
    yuk = analiz.yukle(bayt) if bayt else None
    if not yuk and mevcut_commons:  # R2'ye ulaşılamazsa görselin geldiği Commons dosyası
        b, bayt = ag.dosya(mevcut_commons['onizleme'])
        yuk = analiz.yukle(bayt) if bayt else None
        m['kaynak'] = 'commons (R2 erişilemedi)'
    if not yuk:
        return None, m
    img, ozgun, _ = yuk
    m['genislik'], m['yukseklik'] = ozgun
    ad = eser['kimlik']
    if ad in set(r2.get('devasa') or []) and r2.get('adres'):
        s = (r2.get('surumler') or {}).get(ad)
        d_url = f"{r2['adres']}/d/{ad}{'-' + s if s else ''}.jpg"
        k, bas = ag.bas(d_url)
        olc = analiz.boyut_oku(bas)
        if olc:
            m['genislik'], m['yukseklik'] = olc[0], olc[1]
            m['en_buyuk_url'] = d_url
    elif mevcut_commons and mevcut_commons.get('genislik') and m['kaynak'] != 'r2':
        m['genislik'], m['yukseklik'] = mevcut_commons['genislik'], mevcut_commons['yukseklik']
    return img, m


def adresi_denetle(ag, aday):
    """Tam adres çalışıyor mu ve gerçekten görsel mi; gerçek boyu döndürür. (tamam, neden, nasıl denetlendi)

    Commons özgünleri (upload.wikimedia.org) bulut IP'lerine 429 veriyor: o zaman dosyanın Commons API'deki boyu ve
    türü (MediaWiki'nin kendi kaydı) ile thumb.php'nin gerçek bir görsel döndürmesi kanıt sayılır; panelde yazılır."""
    k, bas = ag.bas(aday['tam'])
    if k['durum'] == 429 and aday['kaynak'] == 'commons' and aday.get('genislik'):
        b, bayt = ag.dosya(aday['onizleme'])
        if bayt and analiz.boyut_oku(bayt[:262144]):
            return True, '', 'Commons API boyu + thumb.php görseli (özgün 429: Wikimedia hız sınırı)'
        return False, 'Commons dosyası açılamadı', ''
    if k['durum'] not in (200, 206):
        return False, f'adres {k["durum"] or "erişilemedi"}', ''
    olc = analiz.boyut_oku(bas)
    if not olc:
        return False, f'görsel değil ({k.get("tur") or "?"})', ''
    aday['genislik'], aday['yukseklik'], aday['bicim'] = olc
    aday['bayt'] = k.get('toplam') or None
    return True, '', f'adres indirildi ({k.get("tur") or olc[2]}, {olc[0]}×{olc[1]})'


def kucuk_kaydet(img, yol, uzun=560):
    import cv2
    h, w = img.shape[:2]
    o = min(1.0, uzun / max(h, w))
    if o < 1:
        img = cv2.resize(img, (round(w * o), round(h * o)), interpolation=cv2.INTER_AREA)
    yol.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(yol), img, [cv2.IMWRITE_JPEG_QUALITY, 82])


def eser_isle(ag, eser, wd, r2, ek, klasor):
    t0 = time.time()
    kayit = {'surum': SURUM, 'eser': {k: eser.get(k, '') for k in SUTUNLAR}, 'adaylar': [], 'bakilan': []}
    qid = eser['wikidata']
    if not qid:
        tur, no = ky.kaynaktan_numara(eser.get('kaynak'))
        if tur:
            qid = ky.qid_bul(ag, tur, no) or ''
            if qid:
                kayit['bulunan_qid'] = qid
                wd = ky.wikidata_kayitlari(ag, [qid]).get(qid)
    adaylar, bakilan, numaralar, mevcut_commons = ky.adaylari_topla(ag, eser, wd, ek)
    kayit['bakilan'], kayit['numaralar'] = bakilan, numaralar
    kayit['fiziksel_oran'] = (wd or {}).get('olcu')
    img_m, mevcut = mevcut_hazirla(ag, eser, r2, mevcut_commons)
    kamera_m = cekim_ipucu((mevcut_commons or {}).get('kamera'), ky.commons_dosya_adi(eser.get('kaynak')) or '')
    mevcut['kamera'] = kamera_m
    if mevcut_commons:
        mevcut['lisans'] = mevcut_commons.get('lisans')
    kayit['mevcut'] = mevcut
    if img_m is None:
        kayit['durum'] = 'mevcut görsel okunamadı'
        return kayit
    kayit['mevcut_olcum'] = analiz.tek_olcum(img_m)
    kucuk_kaydet(img_m, klasor / 'panel' / 'k' / f'{eser["kimlik"]}-m.jpg')

    # kategori dosyaları çok: yalnız en büyükleri; bilinen boyu çok küçük olanlar hiç denenmez
    uzun_m = max(mevcut.get('genislik') or 0, mevcut.get('yukseklik') or 0)
    p18 = set((wd or {}).get('p18') or [])
    sirali = []
    kategori_sayisi = 0
    for a in sorted(adaylar, key=lambda a: -((a.get('genislik') or 10**5) * (a.get('yukseklik') or 10**5))):
        uz = max(a.get('genislik') or 0, a.get('yukseklik') or 0)
        if uz and uz < EN_KUCUK and uz < uzun_m:
            continue
        if a['kaynak'] == 'commons' and a['baslik'] not in p18:
            kategori_sayisi += 1
            if kategori_sayisi > KATEGORI_SINIR:
                continue
        sirali.append(a)

    en_iyi, en_iyi_img = None, None
    for a in sirali:
        sonuc = {k: a.get(k) for k in ('kaynak', 'tam', 'onizleme', 'sayfa', 'baslik', 'lisans', 'kamera')}
        tamam, neden, nasil = adresi_denetle(ag, a)
        sonuc.update({'genislik': a.get('genislik'), 'yukseklik': a.get('yukseklik'), 'bayt': a.get('bayt'),
                      'baglanti': nasil})
        if not tamam:
            sonuc.update({'karar': 'red', 'sorun': [neden]})
            kayit['adaylar'].append(sonuc)
            continue
        _, bayt = ag.dosya(a['onizleme'])
        yuk = analiz.yukle(bayt) if bayt else None
        if not yuk:
            sonuc.update({'karar': 'red', 'sorun': ['önizleme inmedi']})
            kayit['adaylar'].append(sonuc)
            continue
        img_a = yuk[0]
        kamera_a = cekim_ipucu(a.get('kamera') or yuk[2], a.get('baslik') if a['kaynak'] == 'commons' else '')
        sonuc['kamera_ipucu'] = kamera_a
        es = analiz.eslestir(img_m, img_a)
        d = analiz.degerlendir(mevcut, a, es, kamera_m, kamera_a, kayit['fiziksel_oran'])
        sonuc.update({'eslesme': es, **d})
        kayit['adaylar'].append(sonuc)
        sira = {'oner': 2, 'elle': 1}.get(d['karar'], 0)
        if sira and (en_iyi is None or (sira, d['puan']) > ({'oner': 2, 'elle': 1}[en_iyi['karar']], en_iyi['puan'])):
            en_iyi, en_iyi_img = sonuc, img_a
    if en_iyi:
        kayit['durum'] = en_iyi['karar']
        kayit['secilen'] = kayit['adaylar'].index(en_iyi)
        kucuk_kaydet(en_iyi_img, klasor / 'panel' / 'k' / f'{eser["kimlik"]}-a.jpg')
    else:
        kayit['durum'] = 'bulunamadi'
    kayit['sure'] = round(time.time() - t0, 1)
    return kayit


# --- komutlar -------------------------------------------------------------------------------------------------

def calistir(argv):
    p = argparse.ArgumentParser(prog='bul.py calistir')
    p.add_argument('girdi')
    p.add_argument('--klasor', default=str(KOK / 'gorsel_bul'))
    p.add_argument('--is', type=int, default=4, dest='isci', help='aynı anda işlenen eser sayısı')
    p.add_argument('--sinir', type=int, default=0, help='yalnız ilk N eser (deneme)')
    p.add_argument('--ek-adaylar', nargs='*', default=[], help='gorsel_arama/adaylar biçiminde dışarıdan adaylar')
    p.add_argument('--yeniden', action='store_true', help='kaydı olan eserleri de yeniden işle')
    a = p.parse_args(argv)
    klasor = Path(a.klasor)
    (klasor / 'eserler').mkdir(parents=True, exist_ok=True)
    ag = Ag(klasor / 'onbellek')
    eserler = girdi_oku(a.girdi)
    if a.sinir:
        eserler = eserler[:a.sinir]
    r2 = r2_bilgi()
    ek = ek_adaylari_oku(a.ek_adaylar)
    yapilacak = [e for e in eserler if a.yeniden or not (klasor / 'eserler' / f'{e["kimlik"]}.json').exists()]
    print(f'{len(eserler)} eser; {len(eserler) - len(yapilacak)} zaten işlenmiş, {len(yapilacak)} işlenecek', flush=True)
    print('Wikidata kayıtları…', flush=True)
    wd = ky.wikidata_kayitlari(ag, [e['wikidata'] for e in yapilacak])
    if any(ky.kaynaktan_numara(e.get('kaynak'))[0] == 'nga' or (wd.get(e['wikidata']) or {}).get('numaralar', {}).get('nga')
           for e in yapilacak):
        print('NGA açık veri tablosu (bir kez ~90 MB)…', flush=True)
        ky.nga_tablosu(ag)
    bitti = 0
    with ThreadPoolExecutor(max_workers=max(1, a.isci)) as havuz:
        isler = {havuz.submit(eser_isle, ag, e, wd.get(e['wikidata']), r2, ek.get(e['kimlik'], []), klasor): e
                 for e in yapilacak}
        for f in as_completed(isler):
            e = isler[f]
            try:
                k = f.result()
            except Exception:
                k = {'surum': SURUM, 'eser': {s: e.get(s, '') for s in SUTUNLAR}, 'durum': 'hata',
                     'hata': traceback.format_exc()[-1500:]}
            (klasor / 'eserler' / f'{e["kimlik"]}.json').write_text(json.dumps(k, ensure_ascii=False, indent=1),
                                                                     encoding='utf-8')
            bitti += 1
            print(f'[{bitti}/{len(yapilacak)}] {k.get("durum")}: {e["sanatci"]} — {e.get("katalog_basligi") or e["eser"]}',
                  flush=True)
    print(f'istek {ag.sayac["istek"]}, önbellekten {ag.sayac["onbellek"]}, hata {ag.sayac["hata"]}')
    panel([f'--klasor={klasor}', f'--girdi={a.girdi}'])


def kayitlari_oku(klasor, girdi=None):
    kayitlar = {p.stem: json.loads(p.read_text(encoding='utf-8')) for p in sorted((klasor / 'eserler').glob('*.json'))}
    if girdi:  # girdi sırası ve yalnız girdideki eserler
        return [kayitlar[e['kimlik']] for e in girdi_oku(girdi) if e['kimlik'] in kayitlar]
    return list(kayitlar.values())


def panel(argv):
    import panel as pn
    p = argparse.ArgumentParser(prog='bul.py panel')
    p.add_argument('--klasor', default=str(KOK / 'gorsel_bul'))
    p.add_argument('--girdi', default=None)
    a = p.parse_args(argv)
    klasor = Path(a.klasor)
    kayitlar = kayitlari_oku(klasor, a.girdi)
    (klasor / 'sonuc.json').write_text(json.dumps({'surum': SURUM, 'eserler': kayitlar}, ensure_ascii=False),
                                       encoding='utf-8')
    pn.csvleri_yaz(kayitlar, klasor)
    pn.html_yaz(kayitlar, klasor / 'panel' / 'index.html')
    sayi = {}
    for k in kayitlar:
        sayi[k.get('durum')] = sayi.get(k.get('durum'), 0) + 1
    print('Sonuç:', ', '.join(f'{v} {k}' for k, v in sorted(sayi.items(), key=lambda x: -x[1])))
    print(f'Panel: {klasor / "panel" / "index.html"}')


def aktar(argv):
    """Onaylanan önerileri scripts/gorsel_arama.py'nin aday biçimine yazar (R2'ye dokunmaz)."""
    p = argparse.ArgumentParser(prog='bul.py aktar')
    p.add_argument('kimlikler', help='virgülle kimlikler ya da "oner" (bütün öneriler)')
    p.add_argument('--klasor', default=str(KOK / 'gorsel_bul'))
    a = p.parse_args(argv)
    kayitlar = {k['eser']['kimlik']: k for k in kayitlari_oku(Path(a.klasor))}
    secim = [k for k, v in kayitlar.items() if v.get('durum') == 'oner'] if a.kimlikler == 'oner' \
        else [x.strip().lower() for x in a.kimlikler.split(',') if x.strip()]
    cikti = []
    for kim in secim:
        k = kayitlar.get(kim)
        if not k or 'secilen' not in k:
            print(f'atlandı (seçilmiş aday yok): {kim}', file=sys.stderr)
            continue
        s = k['adaylar'][k['secilen']]
        buyuk = (s.get('cozunurluk_orani') or 0) >= 1.25
        cikti.append({'ad': kim, 'url': s['tam'], 'sayfa': s.get('sayfa') or '', 'kaynak': s['kaynak'],
                      'neden': 'buyuk' if buyuk else 'temiz',
                      'not': f"gorsel_bul: {'; '.join(s.get('iyilesme') or [])} · lisans: {(s.get('lisans') or {}).get('ad', '')}"[:300]})
    hedef = KOK / 'gorsel_arama' / 'adaylar' / 'gorsel_bul.json'
    hedef.parent.mkdir(parents=True, exist_ok=True)
    hedef.write_text(json.dumps({'adaylar': cikti}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'{len(cikti)} aday → {hedef.relative_to(KOK)}. Sonra (macOS): python3 scripts/gorsel_arama.py indir')
    print('Uyarı: gorsel_arama.py oranı %6\'dan fazla değişen adayı (ör. çerçevesi kırpılan) incelemeye ayırır; `kabul` ister.')


def liste(argv):
    """Uygulamadaki bütün görseller → girdi CSV'si (7.029 görsel için)."""
    p = argparse.ArgumentParser(prog='bul.py liste')
    p.add_argument('--cikti', default=str(KOK / 'gorsel_bul' / 'hepsi.csv'))
    a = p.parse_args(argv)
    yerel = json.loads((KOK / 'data/yerel_gorseller.json').read_text(encoding='utf-8'))['gorseller']
    onb = json.loads((KOK / 'data/eserler_onbellek.json').read_text(encoding='utf-8'))['sanatcilar']
    sanatcilar = {s['id']: s for s in json.loads((KOK / 'data/sanatcilar.json').read_text(encoding='utf-8'))}
    r2 = r2_bilgi()
    adres, bsur = r2.get('adres', ''), r2.get('b_surumler') or {}
    satirlar, goruldu = [], set()

    def ekle(sid, eser, g):
        anahtar = f"{g.get('k')}:{g.get('d') or g.get('i') or g.get('u') or ''}"
        ad = yerel.get(anahtar)
        if not ad or ad in goruldu:
            return
        goruldu.add(ad)
        if g.get('k') == 'commons':
            kaynak = 'https://commons.wikimedia.org/wiki/File:' + g['d']
        else:
            kaynak = g.get('s') or g.get('u') or ''
        satirlar.append({'grup': '', 'kimlik': ad, 'eski_liste': '', 'sanatci': (sanatcilar.get(sid) or {}).get('ad', sid),
                         'eser': eser.get('baslik', ''), 'katalog_basligi': eser.get('baslik', ''),
                         'yil': eser.get('yil') or '', 'muze': eser.get('muze') or '', 'wikidata': eser.get('qid') or '',
                         'mevcut_url': f"{adres}/b/{ad}{'-' + bsur[ad] if ad in bsur else ''}.jpg", 'kaynak': kaynak,
                         'not': ''})

    # önce Wikidata'lı kayıtlar (QID'li), sonra kursun verdiği dosyalar
    for sid, s in onb.items():
        for e in s.get('eserler') or []:
            for g in e.get('gorseller') or []:
                ekle(sid, e, g)
    for sid, s in sanatcilar.items():
        for e in s.get('kurs_eserleri') or []:
            if e.get('commons_dosya'):
                ekle(sid, {'baslik': e.get('baslik'), 'yil': e.get('tarih'), 'muze': e.get('yer')},
                     {'k': 'commons', 'd': e['commons_dosya']})
    Path(a.cikti).parent.mkdir(parents=True, exist_ok=True)
    with open(a.cikti, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, SUTUNLAR)
        w.writeheader()
        w.writerows(satirlar)
    print(f'{len(satirlar)} görsel ({len(yerel)} yerel kayıttan) → {a.cikti}')


def main():
    komutlar = {'calistir': calistir, 'panel': panel, 'aktar': aktar, 'liste': liste}
    if len(sys.argv) < 2 or sys.argv[1] not in komutlar:
        sys.exit(__doc__)
    komutlar[sys.argv[1]](sys.argv[2:])


if __name__ == '__main__':
    main()
