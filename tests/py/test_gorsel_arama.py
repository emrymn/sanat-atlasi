"""İş 174: Gemini adaylarını indiren betiğin ağsız sınanabilen parçaları.

Çalıştır (depo kökünde): python3 -m unittest discover -s tests/py -v
"""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'scripts'))
import gorsel_arama as ga  # noqa: E402

AD = '00e990afa037057c'


class Adaylar(unittest.TestCase):
    def test_gecersiz_kayitlar_atilir(self):
        self.assertIsNone(ga.aday_dogrula({'ad': 'kisa', 'url': 'https://x/y.jpg'}))
        self.assertIsNone(ga.aday_dogrula({'ad': AD, 'url': 'ftp://x/y.jpg'}))
        self.assertIsNone(ga.aday_dogrula({'ad': AD, 'url': 'javascript:alert(1)'}))
        self.assertIsNone(ga.aday_dogrula('metin'))

    def test_neden_ve_kaynak_duzeltilir(self):
        a = ga.aday_dogrula({'ad': AD.upper(), 'url': ' https://x/y.jpg ', 'neden': 'baska', 'kaynak': 'Rijks'})
        self.assertEqual((a['ad'], a['url'], a['neden'], a['kaynak']), (AD, 'https://x/y.jpg', 'buyuk', 'rijks'))
        self.assertEqual(ga.aday_dogrula({'ad': AD, 'url': 'https://x/y.jpg', 'kaynak': 'louvre'})['kaynak'], 'diger')
        self.assertEqual(ga.aday_dogrula({'ad': AD, 'url': 'https://x/y.jpg', 'neden': 'temiz'})['neden'], 'temiz')

    def test_dosyalar_sirayla_birlesir_ayni_adres_bir_kez(self):
        bir = json.dumps({'adaylar': [{'ad': AD, 'url': 'https://a/1.jpg'}, {'ad': AD, 'url': 'https://a/2.jpg'}]})
        iki = json.dumps([{'ad': AD, 'url': 'https://a/1.jpg'}, {'ad': AD, 'url': 'https://a/3.jpg'}])
        s = ga.adaylari_oku([bir, 'bozuk json', iki])
        self.assertEqual([x['url'] for x in s[AD]], ['https://a/1.jpg', 'https://a/2.jpg', 'https://a/3.jpg'])


class Olculer(unittest.TestCase):
    def test_buyuk_en_az_bir_ceyrek_ve_1600(self):
        self.assertTrue(ga.boy_uyar('buyuk', 2500, 2000))
        self.assertFalse(ga.boy_uyar('buyuk', 2400, 2000))
        self.assertFalse(ga.boy_uyar('buyuk', 1500, 1300))
        self.assertTrue(ga.boy_uyar('buyuk', 1500, 550))   # küçük görselde 1600 şartı yok
        self.assertFalse(ga.boy_uyar('buyuk', 650, 550))   # ama yine 1,25 kat

    def test_temiz_kuculmesin(self):
        self.assertTrue(ga.boy_uyar('temiz', 2000, 2000))
        self.assertFalse(ga.boy_uyar('temiz', 1900, 2000))
        self.assertFalse(ga.boy_uyar('temiz', 1500, 1300))
        self.assertTrue(ga.boy_uyar('temiz', 1100, 1000))

    def test_oran_payi_nedene_gore(self):
        self.assertTrue(ga.oran_uyar('buyuk', (1020, 1000), 1.0))
        self.assertFalse(ga.oran_uyar('buyuk', (1050, 1000), 1.0))
        self.assertTrue(ga.oran_uyar('temiz', (1050, 1000), 1.0))
        self.assertFalse(ga.oran_uyar('temiz', (1100, 1000), 1.0))
        self.assertFalse(ga.oran_uyar('buyuk', (1000, 1000), None))

    def test_cekim_ipucu(self):
        self.assertTrue(ga.cekim_ipucu('Canon Canon EOS 5D Mark II', ''))
        self.assertTrue(ga.cekim_ipucu('Apple iPhone 12', ''))
        self.assertEqual(ga.cekim_ipucu('Phase One IQ180', ''), '')
        self.assertEqual(ga.cekim_ipucu('Hasselblad H6D-100c', ''), '')
        self.assertTrue(ga.cekim_ipucu('', 'IMG_4521.jpg'))
        self.assertTrue(ga.cekim_ipucu('', 'Louvre_DSC01234.JPG'))
        self.assertEqual(ga.cekim_ipucu('', 'Sandro_Botticelli_-_La_nascita_di_Venere_-_Google_Art_Project.jpg'), '')
        self.assertEqual(ga.cekim_ipucu('', ''), '')

    def test_json_ayikla(self):
        self.assertEqual(ga.json_ayikla('Buldum:\n```json\n{"adaylar": []}\n```\nBitti.'), {'adaylar': []})
        self.assertEqual(ga.json_ayikla('önce {"adaylar": [1]} sonra'), {'adaylar': [1]})
        self.assertIsNone(ga.json_ayikla('hiç json yok'))

    def test_adres_duzelt(self):
        self.assertEqual(ga.adres_duzelt('https://commons.wikimedia.org/wiki/File:A_b.jpg'),
                         'https://commons.wikimedia.org/wiki/Special:FilePath/A_b.jpg')
        self.assertEqual(ga.adres_duzelt('https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/A_b.jpg/1280px-A_b.jpg'),
                         'https://upload.wikimedia.org/wikipedia/commons/a/ab/A_b.jpg')
        self.assertEqual(ga.adres_duzelt('https://uploads8.wikiart.org/images/x/y.jpg!Large.jpg'),
                         'https://uploads8.wikiart.org/images/x/y.jpg')
        self.assertEqual(ga.adres_duzelt('https://images.metmuseum.org/a/original/b.jpg'),
                         'https://images.metmuseum.org/a/original/b.jpg')

    def test_sayfadan_gorsel(self):
        h = '<head><meta property="og:image" content="/img/full.jpg?w=4000&amp;q=9"></head>'
        self.assertEqual(ga.sayfadan_gorsel(h, 'https://muze.org/eser/1'), 'https://muze.org/img/full.jpg?w=4000&q=9')
        h2 = '<meta content="https://x/y.jpg" name="twitter:image">'
        self.assertEqual(ga.sayfadan_gorsel(h2, 'https://a/'), 'https://x/y.jpg')
        self.assertIsNone(ga.sayfadan_gorsel('<p>yok</p>', 'https://a/'))

    def test_partiler_sirayi_korur(self):
        self.assertEqual(ga.partile(list(range(5)), 2), [[0, 1], [2, 3], [4]])


if __name__ == '__main__':
    unittest.main()
