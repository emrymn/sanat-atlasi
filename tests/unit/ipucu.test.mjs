// SB3: yanlış cevapta ilk ipucu ve karışık kartta akımı ele vermeyen ipucu. Örnekler uygulamanın
// IpucuCumleleriTests.swift'iyle aynı (nora-sanat B2); iki taraf aynı cevabı vermeli.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cumleler, ilkIpucu, akimiGizle, akimiAciklarMi } from '../../js/ipucu.js';

test('cümlelere bölme', () => {
  assert.deepEqual(cumleler('Işık sert. Figürler karanlıktan çıkar! Kim bu? Yok.'), ['Işık sert.', 'Figürler karanlıktan çıkar!', 'Kim bu?', 'Yok.']);
  // kısaltma ve küçük harfle süren yerler bölünmez
  assert.deepEqual(cumleler("M.Ö. 500'de yapıldı. Sonra unutuldu."), ["M.Ö. 500'de yapıldı.", 'Sonra unutuldu.']);
  assert.deepEqual(cumleler('1503. yılda başladı. Bitmedi.'), ['1503. yılda başladı.', 'Bitmedi.']);
  assert.deepEqual(cumleler('Tavan 1512. Duvar sonra.'), ['Tavan 1512.', 'Duvar sonra.']);
  assert.deepEqual(cumleler('Bu 15. yy. Floransa işi. Altın zemin.'), ['Bu 15. yy. Floransa işi.', 'Altın zemin.']);
  assert.deepEqual(cumleler('Ünlü… Çünkü ışık.'), ['Ünlü…', 'Çünkü ışık.']);
  assert.deepEqual(cumleler('  '), []);
  assert.deepEqual(cumleler(''), []);
  assert.deepEqual(cumleler(undefined), []);
  assert.deepEqual(cumleler('Tek cümle'), ['Tek cümle']);
});

test('ilk ipucu ve kalanı', () => {
  assert.deepEqual(ilkIpucu('Sert ışık. Karanlık zemin. Gerçekçi yüzler.'), { ilk: 'Sert ışık.', kalan: 'Karanlık zemin. Gerçekçi yüzler.' });
  assert.equal(ilkIpucu('Tek.').kalan, '');
  assert.equal(ilkIpucu('').ilk, '');
});

test('karışık kartta akımı ele veren cümleler çıkar', () => {
  assert.equal(akimiGizle("Sert ışık ve karanlık. Barok'un ustası.", 'Barok'), 'Sert ışık ve karanlık.');
  // kısa sözcüklü akım adı (akimiAciklarMi yakalamaz) tam adıyla yakalanır
  assert.equal(akimiGizle("Çizgi roman kareleri. Pop Art'ın yüzü.", 'Pop Art'), 'Çizgi roman kareleri.');
  // hepsi ele veriyorsa hiçbir şey
  assert.equal(akimiGizle('Gotik katedral gibi.', 'Gotik'), '');
  assert.equal(akimiGizle('Altın zemin.', ''), 'Altın zemin.');
  // akımın ilk beş harfi yeter (sitenin eski kuralı)
  assert.equal(akimiAciklarMi('İzlenimcilerin ışığı', 'İzlenimcilik'), true);
  assert.equal(akimiAciklarMi('Altın zemin', 'Barok'), false);
});

test('gerçek ipuçlarında ilk cümle boş değil ve ipucunun başı', async () => {
  const { readFileSync } = await import('node:fs');
  const s = JSON.parse(readFileSync(new URL('../../data/sanatcilar.json', import.meta.url), 'utf8'));
  for (const x of s) {
    const ip = x.taninma || x.kurs_notu || x.anlatim || '';
    if (!ip.trim()) continue;
    const { ilk, kalan } = ilkIpucu(ip);
    assert.ok(ilk, x.id);
    assert.ok(ip.trim().startsWith(ilk), x.id);
    assert.equal([ilk, kalan].filter(Boolean).join(' ').replace(/\s+/g, ' '), ip.trim().replace(/\s+/g, ' '), x.id);
  }
});
