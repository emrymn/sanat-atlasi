"""scripts/gorsel_bul: ağsız sınanabilen parçalar (eşleşme, karar, lisans, girdi).

Çalıştır (depo kökünde): python3 -m unittest tests.py.test_gorsel_bul -v   (opencv-python-headless gerekir)
Görseller burada üretilir (sentetik "tablo"): aynı eser / kırpık / çerçeveli / yamuk / başka eser.
"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts' / 'gorsel_bul'))
try:  # numpy/opencv kurulu değilse (CI'daki düz Python) atla
    import numpy as np
    import cv2
    import analiz
    import kaynaklar as ky
except ImportError:
    cv2 = None


def tablo(tohum=1, g=900, y=700):
    r = np.random.default_rng(tohum)
    img = np.full((y, g, 3), 120, np.uint8)
    for _ in range(140):
        renk = tuple(int(c) for c in r.integers(0, 255, 3))
        x0, y0 = int(r.integers(0, g)), int(r.integers(0, y))
        if r.random() < 0.5:
            cv2.circle(img, (x0, y0), int(r.integers(8, 70)), renk, -1)
        else:
            cv2.rectangle(img, (x0, y0), (x0 + int(r.integers(10, 120)), y0 + int(r.integers(10, 120))), renk, -1)
    return cv2.GaussianBlur(img, (3, 3), 0)


@unittest.skipIf(cv2 is None, 'opencv yok')
class Eslesme(unittest.TestCase):
    def setUp(self):
        self.t = tablo()

    def test_ayni_eser_farkli_boy(self):
        b = cv2.resize(self.t, (450, 350))
        es = analiz.eslestir(b, self.t)
        self.assertTrue(es['ayni'])
        self.assertLess(es['perspektif_farki'], 1.5)
        self.assertGreater(es['kapsama_mevcut'], 0.95)

    def test_baska_eser_eslesmez(self):
        self.assertFalse(analiz.eslestir(self.t, tablo(7))['ayni'])

    def test_cerceveli_mevcut(self):
        cerceve = cv2.copyMakeBorder(self.t, 60, 60, 60, 60, cv2.BORDER_CONSTANT, value=(30, 60, 90))
        es = analiz.eslestir(cerceve, self.t)
        self.assertTrue(es['ayni'])
        self.assertLess(es['kapsama_mevcut'], 0.8)
        self.assertGreater(es['kapsama_aday'], 0.97)
        mevcut = {'genislik': 1020, 'yukseklik': 820}
        aday = {'genislik': 1800, 'yukseklik': 1400, 'kaynak': 'met', 'baslik': '', 'lisans': {'sinif': 'kamu'}}
        d = analiz.degerlendir(mevcut, aday, es, '', '', fiziksel=900 / 700)
        self.assertEqual(d['karar'], 'oner')
        self.assertTrue(any('çerçeve' in x for x in d['iyilesme']))

    def test_cok_parcali_eserin_parcasi_onerilmez(self):
        # mevcut: dört panelli bir dizi (ya da geniş salon çekimi); aday yalnız bir panel → en çok "elle bak"
        dizi = np.hstack([self.t, tablo(3), tablo(4)])
        es = analiz.eslestir(dizi, self.t)
        aday = {'genislik': 3600, 'yukseklik': 2800, 'kaynak': 'commons', 'baslik': 'x.jpg', 'lisans': {'sinif': 'kamu'}}
        d = analiz.degerlendir({'genislik': 2700, 'yukseklik': 700}, aday, es, '', '', fiziksel=900 / 700)
        self.assertNotEqual(d['karar'], 'oner')

    def test_ayrinti_reddedilir(self):
        parca = cv2.resize(self.t[100:400, 200:560], (720, 600))
        es = analiz.eslestir(self.t, parca)
        aday = {'genislik': 4000, 'yukseklik': 3300, 'kaynak': 'commons', 'baslik': 'x.jpg', 'lisans': {'sinif': 'kamu'}}
        d = analiz.degerlendir({'genislik': 900, 'yukseklik': 700}, aday, es, '', '', fiziksel=900 / 700)
        self.assertEqual(d['karar'], 'red')

    def test_yamuk_cekim_olculur(self):
        kaynak = np.float32([[0, 0], [900, 0], [900, 700], [0, 700]])
        hedef = np.float32([[60, 30], [860, 0], [900, 700], [0, 650]])
        yamuk = cv2.warpPerspective(self.t, cv2.getPerspectiveTransform(kaynak, hedef), (900, 700))
        es = analiz.eslestir(yamuk, self.t)
        self.assertTrue(es['ayni'])
        self.assertGreater(es['perspektif_farki'], 2.5)

    def test_parlama_mevcutta(self):
        parlak = self.t.copy()
        cv2.circle(parlak, (200, 200), 60, (252, 252, 252), -1)
        es = analiz.eslestir(parlak, self.t)
        self.assertGreater(es['parlama_mevcut'], es['parlama_aday'])
        self.assertGreater(es['parlama_mevcut'], 0.004)

    def test_kisitli_lisans_onerilmez(self):
        b = cv2.resize(self.t, (450, 350))
        es = analiz.eslestir(b, self.t)
        aday = {'genislik': 1800, 'yukseklik': 1400, 'kaynak': 'commons', 'baslik': '', 'lisans': {'sinif': 'kisitli', 'ad': 'CC BY-NC'}}
        d = analiz.degerlendir({'genislik': 450, 'yukseklik': 350}, aday, es, '', '')
        self.assertEqual(d['karar'], 'red')


@unittest.skipIf(cv2 is None, 'opencv yok')
class Yardimcilar(unittest.TestCase):
    def test_lisans_sinifi(self):
        self.assertEqual(ky.lisans_sinifi('Public domain'), 'kamu')
        self.assertEqual(ky.lisans_sinifi('CC0'), 'kamu')
        self.assertEqual(ky.lisans_sinifi('CC BY-SA 4.0'), 'serbest')
        self.assertEqual(ky.lisans_sinifi('CC BY-NC-SA 2.0'), 'kisitli')
        self.assertEqual(ky.lisans_sinifi(''), 'bilinmiyor')

    def test_kaynaktan_numara(self):
        self.assertEqual(ky.kaynaktan_numara('https://www.artic.edu/artworks/27992/x'), ('aic', '27992'))
        self.assertEqual(ky.kaynaktan_numara('https://www.nga.gov/collection/art-object-page.46.html'), ('nga', '46'))
        self.assertEqual(ky.kaynaktan_numara('https://www.metmuseum.org/art/collection/search/437133'), ('met', '437133'))

    def test_commons_dosya_adi(self):
        self.assertEqual(ky.commons_dosya_adi('https://commons.wikimedia.org/wiki/File:Boucher%2C_Le_Jugement.jpg'),
                         'Boucher,_Le_Jugement.jpg')

    def test_boyut_bastan_okunur(self):
        ok, veri = cv2.imencode('.jpg', tablo())
        self.assertEqual(analiz.boyut_oku(veri.tobytes()[:4000])[:2], (900, 700))


if __name__ == '__main__':
    unittest.main()
