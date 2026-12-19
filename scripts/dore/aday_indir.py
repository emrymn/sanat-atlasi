#!/usr/bin/env python3
"""Doré: kalan eserlerin Commons adaylarını küçük resim olarak indirir (Mac'te; Commons buluttan 429 veriyor).

  python3 scripts/dore/aday_indir.py

Çıktı scripts/dore/aday/<grup>/<sıra>.jpg (uzun kenar 360 px) ve scripts/dore/aday/liste.json (sıra → Commons dosya adı).
Claude görüntülere bakıp hangi dosyanın hangi gravür olduğunu eşler. Bittikten sonra:
  git add scripts/dore/aday && git commit -m "Doré: Commons adayları" && git push
"""
import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

BURASI = Path(__file__).resolve().parent
UA = 'SanatAtlasi/1.0 (https://sanat-atlasi.pages.dev/; personal study app)'
GRUPLAR = {
    'londra': (r'^Bpt6k10470488 f\d+\.jpg$|London a Pilgrimage|YCBA', None),
    'denizci': (r'^Der Alte Matrose b \d+\.jpg$|Albatross-Dore', None),
    'kuzgun': (r'^The Raven MET |^Dore The Raven 1884-\d+\.jpg$|^Paul Gustave Dore Raven1\.jpg$', None),
    'perrault': (r'\(1365\d+\)|Cinderella', None),
}


def getir(url, ham=False):
    for deneme in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA, 'Api-User-Agent': UA}), timeout=60) as y:
                v = y.read()
            time.sleep(1.0)
            return v if ham else json.loads(v)
        except urllib.error.HTTPError as h:
            if h.code in (429, 502, 503):
                b = int(h.headers.get('Retry-After') or 0) or 15 * (deneme + 1)
                print(f'   {h.code}, {b} sn bekleniyor…', flush=True)
                time.sleep(b)
                continue
            raise
    raise RuntimeError('vazgeçildi: ' + url)


def main():
    kitaplar = json.loads((BURASI / 'sonuc/kitaplar.json').read_text())
    tum = {}
    for liste in kitaplar.values():
        for f in liste:
            tum.setdefault(f['dosya'], f)
    # Tasarımın verdiği ama listede olmayan iki dosya
    for d in ('Cinderella by Gustav Dore (136548322).jpg', 'YCBA London a Pilgrimage 06 (cropped).jpg'):
        tum.setdefault(d, {'dosya': d})
    hedef = BURASI / 'aday'
    kayit = {}
    for grup, (desen, _) in GRUPLAR.items():
        dosyalar = sorted((d for d in tum if re.search(desen, d)), key=lambda d: [int(x) if x.isdigit() else x for x in re.split(r'(\d+)', d)])
        (hedef / grup).mkdir(parents=True, exist_ok=True)
        for i, d in enumerate(dosyalar, 1):
            cikti = hedef / grup / f'{i:03d}.jpg'
            kayit[f'{grup}/{i:03d}'] = d
            if cikti.exists():
                continue
            u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(d.replace(' ', '_')) + '?width=360'
            try:
                cikti.write_bytes(getir(u, ham=True))
            except Exception as h:
                print('   alınamadı:', d, h)
                continue
            print(grup, i, d[:70], flush=True)
    (hedef / 'liste.json').write_text(json.dumps(kayit, ensure_ascii=False, indent=1) + '\n')
    print('Bitti:', len(kayit), 'aday →', hedef)


if __name__ == '__main__':
    main()
