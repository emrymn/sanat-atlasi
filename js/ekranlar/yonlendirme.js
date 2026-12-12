// Adres (#/…) → ekran eşlemesi.
import { akimAdi } from '../birlesme.js';
import { gecisBildir, yonAl } from '../gecis.js';
import { d, sekmeleriCiz, hataGoster, cizimBaslat, geriDonusBildir, sekmedenMi, bellektenGeriKoy, sekmeKokuMu } from './ortak.js';
import { anaSayfa, gununSayfasi } from './bugun.js';
import { gozAt, akimSayfasi, tumEserler, sanatciSayfasi, karsilastirSayfasi, basyapitListesi, konuListesi, konuGrubu, konuSayfasi } from './gozat.js';
import { basyapitSayfasi, basyapitDersSayfasi } from './basyapit.js';
import { pekistirMenusu, pekistir, devamEt } from './pekistir.js';
import { soruTuru } from './soruTurlari.js';
import { dersMenusu, dersSayfasi, gorAdimi, ogrenAdimi, ayirtAdimi } from './ders.js';
import { ilerlemeSayfasi } from './ilerleme.js';
import { ayarlarSayfasi } from './ayarlar.js';
import { aramaSayfasi } from './arama.js';
import { zamanSayfasi } from './zaman.js';
import { koleksiyonSayfasi } from './koleksiyon.js';
import { haritaSayfasi } from './harita.js';
import { akimKarsilastirSayfasi } from './akim.js';
import { hikayelerSayfasi, hikayeListesi, hikayeSayfasi, diziSayfasi, diziBolumSayfasi } from './hikayeler.js';

// ---------- yönlendirme ----------
const rotalar = [
  [/^#?\/?$/, anaSayfa, 'bugun'],
  [/^#\/gozat$/, gozAt, 'gozat'],
  [/^#\/ara$/, aramaSayfasi, 'gozat'],
  [/^#\/zaman$/, zamanSayfasi, 'gozat'],
  [/^#\/akim-karsilastir\/([^/]+)\/([^/]+)$/, akimKarsilastirSayfasi, null],
  [/^#\/akim\/(.+)$/, akimSayfasi, 'gozat'],
  [/^#\/sanatci\/(.+)\/eserler$/, tumEserler, 'gozat'],
  [/^#\/sanatci\/(.+)$/, sanatciSayfasi, 'gozat'],
  [/^#\/karsilastir\/([^/]+)\/([^/]+)$/, karsilastirSayfasi, null],
  [/^#\/basyapitlar$/, basyapitListesi, 'gozat'],
  [/^#\/konular$/, konuListesi, 'gozat'],
  [/^#\/konular\/([^/]+)$/, konuGrubu, 'gozat'],
  [/^#\/konu\/(.+)$/, konuSayfasi, 'gozat'],
  [/^#\/basyapit\/(.+)\/ders$/, basyapitDersSayfasi, 'gozat'], // İş 188: aynı sayfa, ayrıntılı anlatım açık (yayın kapılı)
  [/^#\/basyapit\/(.+)$/, basyapitSayfasi, 'gozat'],
  // 1.79.0: Çalış'ın girişi ders düzeni; eski menü (karışık tur sahnesi, salonlar) "Başka turlar → Döneme göre"de
  [/^#\/pekistir$/, dersMenusu, 'pekistir'],
  [/^#\/pekistir\/donem$/, pekistirMenusu, 'pekistir'],
  [/^#\/pekistir\/ders\/([^/]+)$/, dersSayfasi, 'pekistir'],
  [/^#\/pekistir\/ders\/([^/]+)\/gor$/, gorAdimi, null],
  [/^#\/pekistir\/ders\/([^/]+)\/ogren$/, ogrenAdimi, null],
  [/^#\/pekistir\/ders\/([^/]+)\/ayirt$/, ayirtAdimi, null],
  // İş 191: Sına adımı kalktı; eski adres dersin sayfasına gider
  [/^#\/pekistir\/ders\/([^/]+)\/sina$/, dersSayfasi, 'pekistir'],
  [/^#\/pekistir\/donem\/(.+)$/, (ad) => pekistir('donem', ad), null],
  [/^#\/pekistir\/karisik$/, () => pekistir('karisik', null), null],
  [/^#\/pekistir\/konu\/(\d+)$/, (no) => pekistir('konu', no), null],
  [/^#\/pekistir\/hatalar$/, () => pekistir('hatalar', null), null],
  [/^#\/pekistir\/devam$/, () => devamEt(), null],
  // İş 105: bölüm turu ve konu (ikonografi) turu; haritanın #/pekistir/bolum/<id>/<seviye> adresiyle çakışmaz
  [/^#\/pekistir\/bolum$/, () => soruTuru('bolum'), null],
  [/^#\/pekistir\/ikonografi$/, () => soruTuru('ikonografi'), null],
  [/^#\/pekistir\/bolum\/(\d+-\d+)\/(kolay|orta|zor|tanitim(?:-orta)?(?:-\d+)?)$/, (id, sv) => pekistir('bolum', `${id}/${sv}`), null],
  [/^#\/ilerleme$/, () => ilerlemeSayfasi(), 'bugun'],
  [/^#\/ayarlar$/, ayarlarSayfasi, 'bugun'],
  [/^#\/koleksiyon$/, koleksiyonSayfasi, 'gozat'],
  [/^#\/harita$/, () => haritaSayfasi(), 'harita'],
  [/^#\/gunun$/, () => gununSayfasi(null), 'bugun'],
  [/^#\/gunun\/(.+)$/, (id) => gununSayfasi(id), 'bugun'],
  // SB1: Hikâyeler sekmesi; okurken sekme çubuğu yok (uygulamadaki gibi)
  [/^#\/hikayeler$/, hikayelerSayfasi, 'hikayeler'],
  // SC4: "Tümünü gör" ve rafın "Tümünü göster"i (uygulamadaki HikayeListeSayfasi)
  [/^#\/hikayeler\/tumu$/, () => hikayeListesi(null), 'hikayeler'],
  [/^#\/hikayeler\/raf\/([a-z-]+)$/, (id) => hikayeListesi(id), 'hikayeler'],
  [/^#\/hikaye\/([^/]+)$/, hikayeSayfasi, null],
  [/^#\/dizi\/([^/]+)$/, diziSayfasi, 'hikayeler'],
  [/^#\/dizi\/([^/]+)\/([^/]+)$/, diziBolumSayfasi, null],
];

export function yonlendir() {
  const h = location.hash || '#/';
  cizimBaslat();
  // tarayıcının kendi kaydırma geri yüklemesi her geçmiş kaydında kapalı (yeni kayıtlar "auto" başlayabiliyor; İş 57)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  // İş 75: yön gezin()'den (ileri / geri oku / kenardan kaydırma / sekme); adres çubuğu gibi dış değişimler ileri
  const yon = yonAl() || 'ileri';
  const geriMi = yon === 'geri' || yon === 'kaydirma';
  const ilk = !d.yigin.length;
  if (geriMi) {
    // dönülen sayfaya kadar yığından çıkılır
    const i = d.yigin.lastIndexOf(h);
    if (i >= 0) d.yigin.length = i + 1;
    else d.yigin = [h];
  } else if (yon === 'bolum' && d.yigin.length) d.yigin[d.yigin.length - 1] = h;
  else if (d.yigin[d.yigin.length - 1] !== h) d.yigin.push(h);
  // İş 76: sekmelerin ana sayfalarında geri yok
  if (sekmeKokuMu(h)) d.yigin = [h];
  const sekmeden = sekmedenMi(h) || yon === 'sekme';
  gecisBildir({ yon: sekmeden ? 'sekme' : yon, ilk });
  // geri dönüşte ve sekme çubuğundan dönüşte ekran eski kaydırma yerine döner (İş 51); ileri gidişte en baştan
  geriDonusBildir(sekmeden || geriMi ? h : null);
  for (const [desen, fn, sekme] of rotalar) {
    const m = desen.exec(h);
    if (m) {
      sekmeleriCiz(sekme);
      // geri dönüş ve sekmeler arası geçiş: sayfa bellekten (yeniden çizilmez)
      const tur = geriMi ? yon : sekmeden ? 'sekme' : null;
      if (tur && bellektenGeriKoy(h, tur)) return;
      // İş 174: bozuk yüzde kodlaması (#/sanatci/%ZZ) yakalanmamış URIError atıyordu; artık hata ekranı
      let args;
      try {
        args = m.slice(1).map((x) => akimAdi(decodeURIComponent(x))); // 1.78.0: birleşen akımın eski adresleri hedefe
      } catch (e) {
        hataGoster(new Error('Bu adres bozuk; açılamadı.'));
        return;
      }
      Promise.resolve(fn(...args)).catch(hataGoster);
      return;
    }
  }
  sekmeleriCiz('bugun');
  anaSayfa();
}
