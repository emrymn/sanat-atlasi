// SC1: Çalış'ın "Bugünün oturumu" kuralları (uygulamadaki CalisOturumu.swift ile aynı sonuçlar)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dakika,
  turDakikasi,
  adimKalani,
  dersKalanDakika,
  devamAltYazisi,
  oturumDakikasi,
  ritim,
  haftaAraligi,
  ritimSatiri,
  yarinYazisi,
  ritimNotu,
  boncukCapi,
  yolAltYazisi,
  kilitliAltYazisi,
  yolOzeti,
  akimYayi,
} from '../../js/calisOturumu.js';

// Gör: 3 eserde 18 ayrıntı, Öğren: 4 özellik, Ayırt et: 2 ikili
function ders(kayit, siradaki) {
  const adimlar = ['gor', 'ogren', 'ayirt'];
  const durum = { siradaki, bitti: !siradaki, adimlar: adimlar.map((a) => ({ adim: a, bitti: kayit[a].i >= 1, i: kayit[a].i })) };
  return { adimlar, gor: { toplam: 18, eserler: [1, 2, 3] }, ogren: [1, 2, 3, 4], ayirt: [1, 2], kayit, durum, acik: [1, 2, 3, 4, 5] };
}
const yeni = () => ders({ gor: { i: 0 }, ogren: { i: 0 }, ayirt: { i: 0 } }, 'gor');

test('süre: saniye → dakika ve tekrar kartı', () => {
  assert.equal(dakika(0), 0);
  assert.equal(dakika(10), 1);
  assert.equal(dakika(150), 3);
  assert.equal(turDakikasi(8), 3);
  assert.equal(turDakikasi(1), 1);
});

test('adımda kalan ve dersin kalan süresi', () => {
  const b = yeni();
  assert.deepEqual(adimKalani(b, 'gor'), { adim: 'gor', kalan: 18, birim: 'ayrıntı', saniye: 360 });
  // 18 × 20 sn + 4 × 60 sn + 2 × 60 sn = 720 sn
  assert.equal(dersKalanDakika(b), 12);
  assert.equal(devamAltYazisi(b, 'yedek'), '~6 dk · 18 ayrıntı kaldı');
  // Öğren'in yarısı görüldü: 2 özellik kaldı, ~2 dk
  const s = ders({ gor: { i: 1 }, ogren: { i: 0.5 }, ayirt: { i: 0 } }, 'ogren');
  assert.equal(adimKalani(s, 'gor').saniye, 0);
  assert.equal(devamAltYazisi(s), '~2 dk · 2 özellik kaldı');
  // bitmiş ders
  const t = ders({ gor: { i: 1 }, ogren: { i: 1 }, ayirt: { i: 1 } }, null);
  assert.equal(dersKalanDakika(t), 0);
  assert.equal(devamAltYazisi(t), '');
  assert.equal(yolAltYazisi(t), '5 sanatçı · 3 adım tamam');
  assert.equal(yolAltYazisi(b), '5 sanatçı · 3 adım');
});

test('oturumun süresi: ders + tekrar (kart yoksa yalnız ders)', () => {
  assert.equal(oturumDakikasi(14, 8), 17);
  assert.equal(oturumDakikasi(14, 0), 14);
});

test('hafıza ritmi: günler, aralık, satırlar', () => {
  const gunluk = [14, 6, 0, 3, 0, 0, 2, 1, 0, 0, 0, 4, 0, 0];
  const g = ritim(gunluk, '2026-11-24');
  assert.equal(g.length, 14);
  assert.equal(g[0].ad, 'Bugün, 24 Kas');
  assert.equal(g[1].ad, 'Yarın, 25 Kas');
  assert.equal(g[2].ad, 'Perşembe, 26 Kas');
  assert.equal(g[0].harf, 'S');
  assert.equal(g[0].yogun, true);
  assert.equal(g[2].dinlenme, true);
  assert.equal(haftaAraligi(g.slice(0, 7)), '24–30 Kas');
  assert.equal(haftaAraligi(g.slice(7)), '1–7 Ara');
  assert.equal(haftaAraligi(ritim([1, 1, 1, 1, 1, 1, 1], '2026-11-28')), '28 Kas – 4 Ara');
  assert.deepEqual(ritimSatiri(g[0]), { vurgu: 'Bugün, 24 Kas:', metin: ' 14 kart (~5 dk) · en yoğun gün.' });
  assert.deepEqual(ritimSatiri(g[2]), { vurgu: 'Perşembe, 26 Kas:', metin: ' dinlenme günü, tekrar yok.' });
  assert.equal(yarinYazisi(gunluk), '6 kart · ~2 dk');
  assert.equal(yarinYazisi([3, 0]), 'Dinlenme günü');
  assert.deepEqual(ritimNotu(gunluk), ['30 sanatçı', '8 dinlenme günü']);
  assert.equal(boncukCapi(0, 14), 10);
  assert.equal(boncukCapi(14, 14), 32);
  assert.equal(boncukCapi(1, 16), 20);
});

test('dönem yolu: kilitli yazısı, özet ve akım yayı', () => {
  assert.equal(kilitliAltYazisi({ acilacagiKonu: 14 }, [11, 12, 13]), "Konu 14'te açılır · 1 konu kaldı");
  assert.equal(kilitliAltYazisi({ acilacagiKonu: null }, [1]), 'Henüz açılmadı');
  assert.equal(yolOzeti(['bitti', 'bitti', 'suruyor', 'sirada']), '2 bitti · 1 sürüyor');
  assert.equal(yolOzeti(['sirada', 'sirada']), '2 sırada');
  assert.deepEqual(akimYayi(['A', 'B', 'C'], ['D'], 'B'), { onceki: 'A', bugunku: 'B', sonraki: 'C', sonrakiKilitli: false });
  assert.deepEqual(akimYayi(['A', 'B'], ['D'], null), { onceki: 'A', bugunku: 'B', sonraki: 'D', sonrakiKilitli: true });
  assert.equal(akimYayi([], ['D'], null), null);
});
