#!/usr/bin/env python3
"""Doré: eslesme.json'daki Commons görsellerinin büyük kopyalarını indirir (Mac'te; Commons buluttan 429 veriyor).

  python3 scripts/dore/orijinal_indir.py

Çıktı scripts/dore/orijinal/<sıra>.jpg (uzun kenar en çok 3200 px) ve scripts/dore/orijinal/liste.json
(sıra → Commons dosya adı). Dosyalar büyük olduğu için ana dala değil, yalnız yükleme için açılan
claude/dore-gorsel-ek dalına gönderilir (komutlar README yerine kullanıcıya ayrıca verildi).
Claude bunları kırpıp 400/1280/3200 kopyalarını üretir.
"""
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BURASI = Path(__file__).resolve().parent
UA = 'SanatAtlasi/1.0 (https://sanat-atlasi.pages.dev/; personal study app)'


def getir(url):
    for deneme in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA, 'Api-User-Agent': UA}), timeout=120) as y:
                v = y.read()
            time.sleep(1.5)
            return v
        except urllib.error.HTTPError as h:
            if h.code in (429, 502, 503):
                b = int(h.headers.get('Retry-After') or 0) or 20 * (deneme + 1)
                print(f'   {h.code}, {b} sn bekleniyor…', flush=True)
                time.sleep(b)
                continue
            raise
    raise RuntimeError('vazgeçildi: ' + url)


def commons_dosyalari():
    e = json.loads((BURASI / 'eslesme.json').read_text())
    eserler = [x for k in e['kitaplar'] for x in k['eserler']] + e['tablolar'] + e['karsilastirma']
    dosyalar = []
    for x in eserler:
        g = x.get('gorsel') or {}
        if g.get('k') == 'commons' and g['d'] not in dosyalar:
            dosyalar.append(g['d'])
    return dosyalar


def main():
    hedef = BURASI / 'orijinal'
    hedef.mkdir(exist_ok=True)
    kayit = {}
    for i, d in enumerate(commons_dosyalari(), 1):
        cikti = hedef / f'{i:03d}.jpg'
        kayit[f'{i:03d}'] = d
        if cikti.exists() and cikti.stat().st_size > 10000:
            continue
        u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(d.replace(' ', '_')) + '?width=3200'
        try:
            cikti.write_bytes(getir(u))
        except Exception as h:
            print('   alınamadı:', d, h)
            continue
        print(i, d[:70], f'{cikti.stat().st_size // 1024} KB', flush=True)
    (hedef / 'liste.json').write_text(json.dumps(kayit, ensure_ascii=False, indent=1) + '\n')
    print('Bitti:', len(kayit), 'dosya →', hedef)


if __name__ == '__main__':
    main()
