// SC4 · dönem rafları: nora-sanat Paketler/NoraCekirdek/Tests/.../HikayeRaflariTests.swift'in karşılığı
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { akimRafi, dogumRafi, gruplar, RAFLAR, rafBul } from '../../js/hikayeRaflari.js';

test('akım sırası → raf (Prerafaelitler moderne, Ukiyo-e romantiğe)', () => {
  assert.equal(akimRafi(2), 'gotik-erken');
  assert.equal(akimRafi(4), 'gotik-erken');
  assert.equal(akimRafi(6), 'yuksek-kuzey');
  assert.equal(akimRafi(8), 'venedik-maniyerizm');
  assert.equal(akimRafi(13), 'barok');
  assert.equal(akimRafi(17), 'romantik');
  assert.equal(akimRafi(18), 'modern');
  assert.equal(akimRafi(19), 'romantik');
  assert.equal(akimRafi(22), 'romantik');
  assert.equal(akimRafi(23), 'modern');
  assert.equal(dogumRafi(1600), 'barok');
  assert.equal(dogumRafi(1850), 'modern');
});

test('gruplar: boş raf çıkmaz, doğum sırası, akımı olmayan doğumla; tema raflar arasında tekrarlanmaz', () => {
  const akim = { giotto: 2, leonardo: 6, michelangelo: 6, caravaggio: 9, monet: 21 };
  const dogum = { giotto: 1267, leonardo: 1452, michelangelo: 1475, caravaggio: 1571, monet: 1840, bilinmez: 1600 };
  const hikayeler = ['monet', 'michelangelo', 'leonardo', 'caravaggio', 'bilinmez', 'giotto'].map((id) => ({ id }));
  const bolumler = [
    ['d1', 'leonardo', 'dueller'],
    ['d2', 'michelangelo', 'dueller'],
    ['k1', 'michelangelo', 'kiskanclik'],
    ['c1', 'caravaggio', 'olumler'],
  ].map(([id, s, dizi]) => ({ id, sanatcilar: [s], dizi }));
  const g = gruplar({ hikayeler, bolumler, akimSirasi: (s) => akim[s], dogum: (s) => dogum[s] });
  assert.deepEqual(
    g.map((x) => x.raf.id),
    ['gotik-erken', 'yuksek-kuzey', 'barok', 'modern'],
  );
  assert.deepEqual(
    g[1].hikayeler.map((h) => h.id),
    ['leonardo', 'michelangelo'],
  );
  assert.deepEqual(
    g[2].hikayeler.map((h) => h.id),
    ['caravaggio', 'bilinmez'],
  );
  assert.equal(g[0].tema, null);
  assert.equal(g[1].tema.id, 'd1');
  assert.equal(g[2].tema.id, 'c1');
});

test('altı raf, adları ve alt yazıları uygulamadaki gibi', () => {
  assert.equal(RAFLAR.length, 6);
  assert.equal(rafBul('gotik-erken').ad, 'Gotik ve Erken Rönesans');
  assert.equal(rafBul('gotik-erken').alt, 'İtalyan fresklerinden perspektifin doğuşuna');
  assert.equal(rafBul('yok'), null);
});
