// SC5 · Bugün paylaş kartının geometrisi. Uygulamadaki karşılığı nora-sanat
// Paketler/NoraCekirdek/Tests/NoraCekirdekTests/PaylasKartiTests.swift (aynı örnekler).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../../js/paylasKarti.js';

const yakin = (a, b, d = 1e-6) => assert.ok(Math.abs(a - b) <= d, `${a} ≈ ${b}`);
const esit = (a, b, d = 1e-6) => {
  assert.ok(a, 'boş');
  for (const k of ['x', 'y', 'w', 'h']) yakin(a[k], b[k], d);
};
const butun = P.kirpim(null);

test('kırpım geçersizse bütün tablo; taşan kırpım kenarda kesilir', () => {
  assert.deepEqual(P.kirpim(null), { x: 0, y: 0, w: 1, h: 1 });
  assert.deepEqual(P.kirpim([0.1, 0.2]), { x: 0, y: 0, w: 1, h: 1 });
  assert.deepEqual(P.kirpim([0.1, 0.2, 0, 0.5]), { x: 0, y: 0, w: 1, h: 1 });
  assert.deepEqual(P.kirpim([0.1, 1.2, 0.5, 0.5]), { x: 0, y: 0, w: 1, h: 1 });
  esit(P.kirpim([0.1, 0.2, 0.5, 0.6]), { x: 0.1, y: 0.2, w: 0.5, h: 0.6 });
  esit(P.kirpim([0.6, 0, 0.6, 1]), { x: 0.6, y: 0, w: 0.4, h: 1 });
});

test('yerleşim: cover, odak ortada; kenarda sınırlanır; sınır yokken odak hedefe', () => {
  const r = { w: 2000, h: 1000 };
  const kutu = { w: 1080, h: 1030 };
  const orta = { x: 0.5, y: 0.5 };
  esit(P.yerlesim(r, butun, kutu, orta, orta), { x: (1080 - 2060) / 2, y: 0, w: 2060, h: 1030 });
  yakin(P.yerlesim(r, butun, kutu, { x: 0.02, y: 0.5 }, orta).x, 0, 1e-9);
  const sag = P.yerlesim(r, butun, kutu, { x: 0.98, y: 0.5 }, orta);
  yakin(sag.x + sag.w, 1080, 1e-9);
  const ara = P.yerlesim(r, butun, kutu, { x: 0.4, y: 0.5 }, orta);
  yakin(ara.x + 0.4 * ara.w, 540, 1e-9);
});

test('kırpım kutuyu kaplar, tablo kırpımın dışına kaymaz', () => {
  const k = { x: 0.1, y: 0.2, w: 0.6, h: 0.5 };
  const kutu = { w: 1080, h: 756 };
  const y = P.yerlesim({ w: 1000, h: 1000 }, k, kutu, { x: 0, y: 0 }, { x: 0.5, y: 0.42 });
  yakin(y.w, 1800, 1e-9);
  yakin(y.x, -0.1 * 1800, 1e-9);
  yakin(y.y, -0.2 * 1800, 1e-9);
  const kk = P.alan(k, y);
  assert.ok(kk.x <= 0 && kk.y <= 0);
  assert.ok(kk.x + kk.w >= kutu.w - 1e-9 && kk.y + kk.h >= kutu.h - 1e-9);
  esit(P.alan({ x: 0.13, y: 0.55, w: 0.28, h: 0.35 }, { x: -100, y: -50, w: 2000, h: 1600 }), { x: 160, y: 830, w: 560, h: 560 });
});

test('kapak: Yıldızlı Gece örneğinde çerçeve görünür payda; tablo kapağı kaplar', () => {
  const resim = { w: 1280, h: 1014 };
  const servi = { x: 0.13, y: 0.55, w: 0.28, h: 0.35 };
  for (const boy of Object.keys(P.BOYLAR)) {
    const k = P.kapak(resim, null, { x: 0.5, y: 0.4 }, servi, boy);
    const c = k.cerceve;
    assert.ok(c, boy);
    esit(c, P.alan(servi, k.resim));
    assert.ok(c.y >= -0.5 && c.y + c.h <= P.BOYLAR[boy].kapakH * P.GORUNUR_ALT + 0.5);
    assert.ok(k.resim.x <= 0 && k.resim.y <= 0);
    assert.ok(k.resim.x + k.resim.w >= 1080 - 1e-9 && k.resim.y + k.resim.h >= P.BOYLAR[boy].kapakH - 1e-9);
  }
});

test('ayrıntı dışarıdaysa odak ayrıntıya alınır; sığmayan ayrıntı çerçevesiz', () => {
  const resim = { w: 800, h: 2000 };
  const nokta = { x: 0.4, y: 0.6, w: 0.2, h: 0.1 };
  const kutu = { w: 1080, h: P.BOYLAR.hikaye.kapakH };
  const odakla = P.yerlesim(resim, butun, kutu, { x: 0.5, y: 0.2 });
  assert.ok(P.alan(nokta, odakla).y > kutu.h);
  const k = P.kapak(resim, null, { x: 0.5, y: 0.2 }, nokta, 'hikaye');
  assert.ok(k.cerceve);
  yakin(k.cerceve.y + k.cerceve.h / 2, kutu.h * P.HEDEF.y);
  assert.notDeepEqual(k.resim, odakla);
  const r = { w: 1000, h: 1000 };
  assert.equal(P.kapak(r, null, { x: 0.5, y: 0.5 }, { x: 0, y: 0, w: 1, h: 1 }, 'gonderi').cerceve, null);
  const yok = P.kapak(r, null, { x: 0.5, y: 0.5 }, null, 'gonderi');
  assert.equal(yok.cerceve, null);
  assert.deepEqual(yok.resim, P.yerlesim(r, butun, { w: 1080, h: 756 }, { x: 0.5, y: 0.5 }));
});

test('kare kırpım ayrıntıyı payla içine alır, tablonun dışına taşmaz', () => {
  const resim = { w: 1280, h: 1014 };
  const k = P.kareKirpim({ x: 0.13, y: 0.55, w: 0.28, h: 0.35 }, resim);
  assert.equal(k.w, k.h);
  yakin(k.w, 358.4 * 1.12);
  assert.ok(k.y + k.h <= 1014 + 1e-9);
  yakin(k.x + k.w / 2, 0.27 * 1280);
  const kose = P.kareKirpim({ x: 0.95, y: 0.95, w: 0.05, h: 0.05 }, resim);
  yakin(kose.x + kose.w, 1280, 1e-9);
  yakin(kose.y + kose.h, 1014, 1e-9);
  assert.deepEqual(P.kareKirpim({ x: 0, y: 0, w: 1, h: 1 }, resim), { x: 133, y: 0, w: 1014, h: 1014 });
});

test('nokta sırası, dosya adı, sanatçı · yıl', () => {
  assert.equal(P.noktaSirasi(3, 0), null);
  assert.equal(P.noktaSirasi(0, 3), 0);
  assert.equal(P.noktaSirasi(1, 3), 0);
  assert.equal(P.noktaSirasi(3, 3), 1);
  assert.equal(P.noktaSirasi(4, 3), 2);
  assert.equal(P.noktaSirasi(5, 3), 0);
  assert.equal(P.dosyaAdi('2026-11-24'), 'nora-sanat-2026-11-24.png');
  assert.equal(P.sanatciYil('Vincent van Gogh', 1889), 'Vincent van Gogh · 1889');
  assert.equal(P.sanatciYil('Giotto', null), 'Giotto');
});

test('renk çözümü ve satırlara bölme', () => {
  assert.deepEqual(P.rgb('#121110'), [18, 17, 16]);
  assert.deepEqual(P.rgb('#fff'), [255, 255, 255]);
  assert.deepEqual(P.rgb('rgb(201, 164, 92)'), [201, 164, 92]);
  // her harf 10 px
  const ctx = { measureText: (s) => ({ width: [...s].length * 10 }) };
  assert.deepEqual(P.satirlar(ctx, 'bir iki üç dört', 70), ['bir iki', 'üç dört']);
  const kes = P.satirlar(ctx, 'bir iki üç dört beş altı', 70, 2);
  assert.equal(kes.length, 2);
  assert.ok(kes[1].endsWith('…') && kes[1].length * 10 <= 70 + 10);
});
