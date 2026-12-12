// SC3 · Galeri ışık kılavuzu: nora-sanat Paketler/NoraCekirdek/Tests/.../KemerYayiTests.swift'in karşılığı
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kart, komsu, centikler, akimYillari, akimDurumu, eylemOpakligi, donemi, donemGruplari, donemIkonu, DONEM_SEMBOLU } from '../../js/galeriKilavuzu.js';
import { BOLGELER } from '../../js/harita.js';

const yakin = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≈ ${b}`);

test('ortadaki kart tam boy, düz; komşu küçük, eğik, alçak; yazı söner', () => {
  const o = kart(0);
  yakin(o.olcek, 1);
  yakin(o.kayma, 0);
  yakin(o.aci, 0);
  yakin(o.opaklik, 1);
  yakin(o.yaziOpakligi, 1);
  const sag = kart(1);
  yakin(sag.olcek, 0.89);
  yakin(sag.kayma, 15);
  yakin(sag.aci, 2.6);
  yakin(sag.opaklik, 0.64);
  yakin(sag.yaziOpakligi, 0);
  yakin(kart(-1).aci, -2.6);
  yakin(kart(2).aci, 3.2);
  yakin(kart(-5).aci, -3.2);
  yakin(kart(3).olcek, 0.89);
  const y = Math.cos(0.25 * Math.PI);
  yakin(kart(0.5).kayma, (1 - y) * 15);
  yakin(kart(0.5).yaziOpakligi, Math.pow(1 - 0.5 / 0.58, 1.15));
});

test('hareket azaltılmışsa eğim ve kayma yok; ölçek ve opaklık kalır', () => {
  for (const f of [-1.4, -0.5, 0.3, 1, 2]) {
    const k = kart(f, true);
    assert.equal(k.aci, 0);
    assert.equal(k.kayma, 0);
    assert.equal(k.yaziKaymasi, 0);
    yakin(k.olcek, kart(f).olcek);
    yakin(k.opaklik, kart(f).opaklik);
  }
});

test('kılavuzun komşuları: uçta yok', () => {
  assert.equal(komsu(0, -1, 28), null);
  assert.equal(komsu(0, 1, 28), 1);
  assert.equal(komsu(9, -1, 28), 8);
  assert.equal(komsu(27, 1, 28), null);
});

test('çentikler yayla akar: 24 çentik, ortada en parlak; yarım akımda 7 kayar', () => {
  const c0 = centikler(0);
  assert.equal(c0.length, 24);
  yakin(c0[0].x, 28);
  const orta = c0.reduce((a, b) => (Math.abs(a.x - 195) < Math.abs(b.x - 195) ? a : b));
  yakin(orta.y, 14, 0.01);
  yakin(orta.opaklik, 0.65, 0.01);
  assert.ok(c0.every((c) => c.opaklik <= 0.65 && c.y >= 14));
  yakin(centikler(0.5)[0].x, 35);
  assert.equal(centikler(0.5).length, 24);
  assert.deepEqual(
    centikler(1).map((c) => c.x),
    c0.map((c) => c.x),
  );
});

test('eylem yuvası açık ↔ kilitli sınırında söner', () => {
  const a = [true, true, false, false];
  assert.equal(eylemOpakligi(0.5, a), 1);
  assert.equal(eylemOpakligi(1, a), 1);
  yakin(eylemOpakligi(1.5, a), 0.38);
  yakin(eylemOpakligi(1.25, a), 0.38 + 0.62 * 0.5);
  assert.equal(eylemOpakligi(3, a), 1);
  assert.equal(eylemOpakligi(0, []), 1);
});

test('yıllar ve durum satırı ("✦ 1210–1427", "9 / 9 sanatçı açık")', () => {
  const s = (dogum, olum) => ({ dogum, olum });
  assert.equal(akimYillari([s(1582, 1666), s(1632, 1675), s(1628, 1682)]), '1582–1682');
  assert.equal(akimYillari([s(null, 1348), s(1210, null)]), '1210–1348');
  assert.equal(akimYillari([s(null, null)]), '');
  assert.equal(akimYillari([]), '');
  assert.equal(akimDurumu({ acik: true, toplam: 5, acikSayisi: 2 }), '2 / 5 sanatçı açık');
  assert.equal(akimDurumu({ acik: true, toplam: 9, acikSayisi: 9 }), '9 / 9 sanatçı açık');
  assert.equal(akimDurumu({ acik: false, toplam: 4, acikSayisi: 0, acilacagiKonu: 37 }), "Konu 37'de açılır");
});

test('dönemler: dokuz simge haritanın bölgeleriyle aynı; çekmece dönem dönem gruplanır', () => {
  assert.deepEqual(
    Object.keys(DONEM_SEMBOLU),
    BOLGELER.map((b) => b.id),
  );
  assert.equal(donemi(0), 'ortacag');
  assert.equal(donemi(4), 'ronesans');
  assert.equal(donemi(40), 'modern');
  assert.match(donemIkonu('romantik'), /^<svg[^>]*stroke="currentColor"[^>]*aria-hidden="true">/);
  const g = donemGruplari([{ s: 0 }, { s: 3 }, { s: 4 }, { s: 9 }, { s: 10 }], (a) => a.s);
  assert.deepEqual(
    g.map((x) => [x.donem, x.oge.map((o) => o.i)]),
    [
      ['ortacag', [0, 1]],
      ['ronesans', [2]],
      ['barok', [3, 4]],
    ],
  );
});
