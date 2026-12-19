#!/usr/bin/env python3
"""Doré görsellerini işler: gravürü kenar ve alt yazıdan kırpar, k (400) / b (1280) / d (<=4096) kopyalarını üretir.
  python3 isle.py <kaynak.jpg> <anahtar> <depo_kökü> [--kirpma]
Çıktı: <kök>/gorseller/k/<ad>.jpg, <kök>/scripts/basyapit_arastirma/gorsel_ek/{b,d}/<ad>.jpg; stdout: ad oran
"""
import hashlib
import sys
from pathlib import Path

from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None
ACIK, ESIK = 225, 0.05  # kâğıttan koyu piksel; satırın en az %5'i koyuysa içerik


def kutu(im):
    """Gravürün kendisi: koyu satır/sütunların en uzun kesintisiz bloğu (kâğıt kenarı ve alt yazı dışarıda)."""
    g = ImageOps.grayscale(im)
    g.thumbnail((800, 800))
    w, h = g.size
    px = g.load()
    kenar = sorted([px[x, y] for x in range(w) for y in (0, 1, 2, h - 3, h - 2, h - 1)] + [px[x, y] for y in range(h) for x in (0, 1, 2, w - 3, w - 2, w - 1)])
    ACIK = min(225, kenar[len(kenar) // 2] - 30)  # kâğıdın tonuna göre (sararmış sayfa)

    def blok(dizi):
        en, bas, simdi = (0, 0, 0), None, 0
        for i, v in enumerate(dizi + [0]):
            if v > ESIK:
                if bas is None:
                    bas = i
            else:
                if bas is not None and i - bas > en[0]:
                    en = (i - bas, bas, i)
                bas = None
        return en[1], en[2]

    satir = [sum(1 for x in range(w) if px[x, y] < ACIK) / w for y in range(h)]
    y0, y1 = blok(satir)
    sutun = [sum(1 for y in range(y0, y1) if px[x, y] < ACIK) / max(1, y1 - y0) for x in range(w)]
    x0, x1 = blok(sutun)
    W, H = im.size
    sx, sy = W / w, H / h
    pay = 2
    return (max(0, int((x0 - pay) * sx)), max(0, int((y0 - pay) * sy)), min(W, int((x1 + pay) * sx)), min(H, int((y1 + pay) * sy)))


def kucult(im, uzun):
    im = im.copy()
    if max(im.size) > uzun:
        im.thumbnail((uzun, uzun), Image.LANCZOS)
    return im


def main():
    kaynak, anahtar, kok = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    im = Image.open(kaynak)
    im.draft('RGB', (6000, 6000))
    im = im.convert('L' if '--gri' in sys.argv else 'RGB')
    if '--kirpma' not in sys.argv:
        im = im.crop(kutu(im))
    ad = hashlib.sha1(anahtar.encode()).hexdigest()[:16]
    ek = kok / 'scripts/basyapit_arastirma/gorsel_ek'
    for alt, uzun, q, hedef in (('k', 400, 82, kok / 'gorseller/k'), ('b', 1280, 82, ek / 'b'), ('d', 3200, 84, ek / 'd')):
        hedef.mkdir(parents=True, exist_ok=True)
        kucult(im, uzun).save(hedef / f'{ad}.jpg', quality=q, optimize=True, progressive=True)
    print(ad, round(im.size[0] / im.size[1], 2))


if __name__ == '__main__':
    main()
