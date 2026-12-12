// SC5 · "Dinleyerek bak" akışı. Uygulamadaki karşılığı nora-sanat Paketler/NoraCekirdek/Tests/NoraCekirdekTests/
// DinlemeTests.swift (testKunyeVeNoktalama, testBaslangicAnlari, testNoktalariBirlestir, testHepsiOkunur,
// testAralarKisa, testHizlar) ve DinleSesTests.swift (testPlanGercekSureyiKullanir; burada `tam` plan için).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as D from '../../js/dinleme.js';
import { anahtar, duzgun, okumaSuresi } from '../../js/hikayeSesi.js';

const nokta = (i, harf = 150) => ({
  ad: `Ayrıntı ${i}`,
  metin: 'a'.repeat(harf - 1) + '.',
  kutu: { x: (i % 5) * 0.18, y: Math.floor(i / 5) * 0.4, w: 0.15, h: 0.15 },
});
const kaynak = (n, olay = [], ek = []) => ({
  baslik: 'Arnolfini Portresi',
  sanatci: 'Jan van Eyck',
  tarih: '1434',
  notMetni: 'n'.repeat(180),
  olay,
  ek,
  noktalar: Array.from({ length: n }, (_, i) => nokta(i)),
});

test('künye ve noktalama', () => {
  assert.equal(D.kunye(kaynak(0)), 'Arnolfini Portresi. Jan van Eyck, 1434.');
  assert.equal(D.kunye({ baslik: 'Yıldızlı Gece', sanatci: '', tarih: '' }), 'Yıldızlı Gece.');
});

test('hepsi okunur: açılış, anlatı, noktalar, ek, kapanış; sessiz bakış yok', () => {
  const p = D.plan(kaynak(30, ['o1', 'o2'], ['e1', 'e2', 'e3']));
  assert.equal(p.adimlar[0].tur, 'acilis');
  assert.equal(p.adimlar.at(-1).tur, 'kapanis');
  assert.equal(p.adimlar.filter((a) => a.tur === 'nokta').length, 30);
  assert.equal(p.adimlar.filter((a) => a.tur === 'anlati').length, 5);
  assert.deepEqual(
    p.adimlar.map((a) => a.tur),
    ['acilis', 'anlati', 'anlati', ...Array(30).fill('nokta'), 'anlati', 'anlati', 'anlati', 'kapanis'],
  );
  // anlatıda kamera bölgeler arasında dolaşır
  assert.deepEqual(p.adimlar[1].kutu, D.GEZINTI[0]);
  assert.deepEqual(p.adimlar[2].kutu, D.GEZINTI[1]);
});

test('aralar kısa; açılış künye + not; başlangıç anları', () => {
  const p = D.plan(kaynak(3, ['Ne oluyor']));
  for (const a of p.adimlar) {
    assert.ok(D.adimSuresi(a) - (a.gecikme + a.konusma) <= 3.0 + 1e-9, a.tur);
    assert.ok(a.gecikme <= 1.5);
  }
  assert.ok(p.adimlar[0].metin.startsWith('Arnolfini Portresi. Jan van Eyck, 1434.'));
  assert.equal(p.adimlar[0].kayit, null);
  assert.equal(D.baslangic(p, 0), 0);
  assert.ok(Math.abs(D.baslangic(p, 1) - D.adimSuresi(p.adimlar[0])) < 1e-9);
  assert.ok(Math.abs(D.baslangic(p, p.adimlar.length) - p.toplam) < 1e-9);
  // noktada ayrıntı en az 4 sn ekranda
  assert.ok(p.adimlar.filter((a) => a.tur === 'nokta').every((a) => a.yaklasma >= 4));
  assert.deepEqual(D.HIZLAR, [1, 1.5, 2]);
  const dk = Math.max(1, Math.round(p.toplam / 60));
  assert.equal(D.ozet(p, false), `3 ayrıntı · ${dk} dakikalık altyazılı bakış`);
  assert.equal(D.ozet(D.plan(kaynak(0)), true), '1 dakikalık sesli bakış');
});

test('kaydı olan parça kaydın gerçek süresiyle ve metniyle', () => {
  const k = {
    ...kaynak(0),
    notMetni: 'Bir çiftin  tam boy portresi',
    noktalar: [
      { ad: 'Ayna', metin: 'Dışbükey aynada iki konuk görünür', kutu: { x: 0.4, y: 0.2, w: 0.2, h: 0.2 } },
      { ad: 'Köpek', metin: 'Küçük bir köpek.', kutu: { x: 0.4, y: 0.75, w: 0.2, h: 0.2 } },
    ],
  };
  const parcalar = {};
  for (const [m, s] of [
    [k.notMetni, 7.5],
    [k.noktalar[0].metin, 9.25],
    [D.KAPANIS_METNI, 3.25],
  ])
    parcalar[anahtar(duzgun(m))] = s;
  const p = D.plan(k, { klasor: 'ses/Fola', parcalar });
  const eski = D.plan(k);
  assert.deepEqual(
    p.adimlar.map((a) => a.tur),
    eski.adimlar.map((a) => a.tur),
  );
  // notun kaydı var: ses yalnız notu okur, künye ekranda
  assert.equal(p.adimlar[0].metin, 'Bir çiftin tam boy portresi.');
  assert.equal(p.adimlar[0].konusma, 7.5);
  assert.ok(!p.adimlar[0].metin.includes('Jan van Eyck'));
  const ayna = p.adimlar.find((a) => a.baslik === 'Ayna');
  assert.equal(ayna.konusma, 9.25);
  assert.equal(ayna.metin, 'Dışbükey aynada iki konuk görünür.');
  assert.ok(ayna.kayit);
  const kopek = p.adimlar.find((a) => a.baslik === 'Köpek');
  assert.equal(kopek.kayit, null);
  assert.equal(kopek.konusma, okumaSuresi('Küçük bir köpek.'));
  assert.equal(p.adimlar.at(-1).konusma, 3.25);
  assert.equal(p.adimlar.at(-1).kayit, '06595c992253ae11');
  // boş dizin: plan dizinsizle aynı
  assert.deepEqual(D.plan(k, { klasor: 'ses/Fola', parcalar: {} }), eski);
});

test('noktaları birleştirir: aynı ad ya da örtüşen nokta ikinci kez alınmaz', () => {
  const a = { ad: 'Ayna', metin: 'm', kutu: { x: 0.4, y: 0.2, w: 0.2, h: 0.2 } };
  const ayniAd = { ad: 'ayna', metin: 'm2', kutu: { x: 0, y: 0, w: 0.1, h: 0.1 } };
  const ortusen = { ad: 'Dışbükey ayna', metin: 'm3', kutu: { x: 0.41, y: 0.21, w: 0.2, h: 0.2 } };
  const baska = { ad: 'Köpek', metin: 'm4', kutu: { x: 0.4, y: 0.75, w: 0.2, h: 0.2 } };
  assert.deepEqual(
    D.noktalariBirlestir([[a], [ayniAd, ortusen, baska]]).map((n) => n.ad),
    ['Ayna', 'Köpek'],
  );
});

test('kaynak: ayrıntılar, yürüyüş ve hikâyenin karakterleri; hikâyenin parçaları', () => {
  const k = D.kaynak({
    baslik: 'Nedimeler',
    sanatci: 'Diego Velázquez',
    tarih: 1656,
    notMetni: 'Saray atölyesi.',
    ayrinti: { noktalar: [{ ad: 'Ressam', metin: 'r', x: 0.1, y: 0.2, w: 0.2, h: 0.3 }] },
    yuruyus: [
      { ad: 'ressam', metin: 'aynı ad', x: 0.6, y: 0.6, w: 0.1, h: 0.1 },
      { ad: 'Köpek', metin: 'k', x: 0.6, y: 0.7, w: 0.2, h: 0.2 },
      { ad: 'Bozuk', metin: 'b', x: 0.1 },
    ],
    hikaye: {
      olay: ['o1'],
      kim: [
        { ad: 'Infanta', metin: 'i', kutu: [0.4, 0.4, 0.1, 0.2] },
        { ad: 'Kutusuz', metin: 'x' },
      ],
      ressam: ['r1'],
      gozden: ['g1'],
    },
  });
  assert.deepEqual(
    k.noktalar.map((n) => n.ad),
    ['Ressam', 'Köpek', 'Infanta'],
  );
  assert.equal(k.tarih, '1656');
  assert.deepEqual(k.olay, ['o1']);
  assert.deepEqual(k.ek, ['r1', 'g1']);
  assert.equal(D.tanitim(D.plan(k)), `3 ayrıntı ve hikâyesiyle yaklaşık ${Math.max(1, Math.round(D.plan(k).toplam / 60))} dakikalık sakin bir bakış.`);
  assert.match(D.tanitim(D.plan({ ...k, olay: [], ek: [], noktalar: [] })), /^Tablonun üzerinde yaklaşık 1 dakikalık yavaş bir gezinti\.$/);
});

test('kamera: tam görünümde ölçek 1; ayrıntıda 1,48–2,68 ve kenarda boşluk kalmaz', () => {
  const taban = { w: 390, h: 300 };
  const sahne = { w: 390, h: 844 };
  const tam = D.kamera(null, taban, sahne);
  assert.equal(tam.s, 1);
  assert.equal(tam.tx, 0);
  const kucuk = D.kamera({ x: 0.45, y: 0.45, w: 0.02, h: 0.02 }, taban, sahne);
  assert.equal(kucuk.s, 2.68);
  const buyuk = D.kamera({ x: 0, y: 0, w: 1, h: 1 }, taban, sahne);
  assert.equal(buyuk.s, 1.48);
  // sol kenardaki ayrıntı: tablonun sol kenarı sahnenin sol kenarını geçmez
  const sol = D.kamera({ x: 0, y: 0.4, w: 0.05, h: 0.05 }, taban, sahne);
  const solKenar = sahne.w / 2 + sol.tx - (taban.w * sol.s) / 2;
  assert.ok(Math.abs(solKenar) < 1e-9, String(solKenar));
  assert.equal(D.kamera({ x: 0.2, y: 0.2, w: 0.6, h: 0.6 }, taban, sahne, 'anlati').s, 1.24);
});
