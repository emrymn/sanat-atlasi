// SC2: Yolculuk soru ekranının kuralları (uygulamadaki SoruYelpazesi.swift ve SoruYelpazesiTests.swift ile aynı sonuçlar)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aci, dusus, noktalar, kalanlar, olcu, satirSayisi, EN_COK_NOKTA } from '../../js/soruYelpazesi.js';

const sanatcilar = ['Jan van Eyck', 'Robert Campin', 'Rogier van der Weyden', 'Petrus Christus'];

test('dört kartın açısı ve düşüşü tasarımdaki gibi (sik-5.html)', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => aci(i, 4)), [-8.5, -2.8, 2.8, 8.5]);
  assert.deepEqual([0, 1, 2, 3].map((i) => dusus(i, 4)), [8, 1, 1, 8]);
});

test('başka adette yay simetrik ve sınırlı', () => {
  assert.deepEqual([0, 1, 2].map((i) => aci(i, 3)), [-8.5, 0, 8.5]);
  assert.equal(aci(0, 1), 0);
  assert.equal(dusus(1, 3), 1);
  assert.equal(dusus(0, 3), 8);
  assert.equal(aci(5, 4), 0);
});

test('kartlar tasarımdan geniş, yelpaze ekrana sığar; kısa ekranda kartlar alçak', () => {
  const b = olcu(390, 763, sanatcilar);
  assert.equal(b.kucuk, false);
  assert.equal(b.kartYuksekligi, 146);
  assert.ok(b.kartGenisligi > 90 && b.kartGenisligi <= 104);
  const k = olcu(375, 647, sanatcilar);
  assert.equal(k.kucuk, true);
  assert.equal(k.kartYuksekligi, 126);
  for (const [g, h] of [[390, 763], [375, 647], [393, 759], [430, 839]]) {
    const o = olcu(g, h, sanatcilar);
    const tasma = o.kartYuksekligi * Math.sin((8.5 * Math.PI) / 180);
    const en = 4 * o.kartGenisligi - 3 * (o.kucuk ? 12 : 14) + 2 * tasma;
    assert.ok(en <= g - 16, `${g}: ${en}`);
  }
});

test('uzun ad en çok iki satıra iner; kısa adlar büyük puntoda', () => {
  const o = olcu(390, 763, sanatcilar);
  assert.ok(o.satir <= 2);
  assert.ok(o.punto <= 13.5 && o.punto >= 11);
  assert.equal(o.izgara, false);
  assert.ok(olcu(375, 647, sanatcilar).satir <= 2);
  // tasarımın 90 px kartında aynı ad 3 satıra kırılıyordu
  assert.equal(satirSayisi('Rogier van der Weyden', 90 - 20, 13.5), 3);
  const kisa = olcu(390, 763, ['Barok', 'Rokoko', 'Gotik', 'Rönesans']);
  assert.equal(kisa.punto, 13.5);
  assert.equal(kisa.satir, 1);
});

test('uzun sözcük ortasından kırılmaz: punto küçülür; hiç sığmazsa ızgara', () => {
  assert.ok(olcu(390, 763, ['Barok', 'Rokoko', 'Gotik', 'Maniyerizm']).punto < 13.5);
  assert.equal(satirSayisi('Barok', 70, 13.5), 1);
  assert.equal(satirSayisi('Kuzey Rönesansı', 70, 13.5), 2);
  assert.equal(satirSayisi('', 70, 13.5), 1);
  assert.ok(satirSayisi('Postempresyonizmciler', 60, 13.5) >= 3);
  assert.equal(olcu(390, 763, ['Pierre-Auguste Renoir de la Grande Jatte', 'Barok', 'Gotik', 'Rokoko']).izgara, true);
});

test('birleşik hapın noktaları; uzun turda çubuk', () => {
  assert.deepEqual(noktalar(4, 2), ['gecildi', 'gecildi', 'simdi', 'bekliyor']);
  assert.deepEqual(noktalar(3, 0, false), ['yanlis', 'bekliyor', 'bekliyor']);
  assert.deepEqual(noktalar(2, 1, true), ['gecildi', 'dogru']);
  assert.equal(noktalar(EN_COK_NOKTA + 1, 0), null);
  assert.equal(noktalar(0, 0), null);
});

test('cevaptan sonra yalnız doğru ve seçilen kalır, şıkların sırasıyla', () => {
  assert.deepEqual(kalanlar(sanatcilar, 'Jan van Eyck', 'Petrus Christus'), ['Jan van Eyck', 'Petrus Christus']);
  assert.deepEqual(kalanlar(sanatcilar, 'Petrus Christus', 'Jan van Eyck'), ['Jan van Eyck', 'Petrus Christus']);
  assert.deepEqual(kalanlar(sanatcilar, 'Jan van Eyck', 'Jan van Eyck'), ['Jan van Eyck']);
  assert.deepEqual(kalanlar(sanatcilar, 'Robert Campin', '__bilmiyorum__'), ['Robert Campin']);
});
