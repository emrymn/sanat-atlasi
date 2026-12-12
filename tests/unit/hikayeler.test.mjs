// SB1 · Hikâyeler sekmesi: saf mantık (uygulamadaki HikayelerTests, HikayeVitriniTests, DizilerTests karşılığı) ve ses
// sözleşmesi. Beklenen ses değerleri scripts/ses_uret.py'nin kendi fonksiyonlarından (duzgun, anahtar, hikaye_parcalari).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as H from '../../js/hikayeler.js';
import * as S from '../../js/hikayeSesi.js';

const oku = (ad) => JSON.parse(readFileSync(new URL(`../../data/${ad}`, import.meta.url), 'utf8'));
const hikayeler = H.hikayeleriCoz(oku('sanatci_hikayeleri.json'));
const diziler = H.dizileriCoz(oku('diziler.json'));
const dizin = S.dizinAl(oku('ses_dizini.json'));
const bul = (id) => hikayeler.find((h) => h.id === id);

const ornek = (id, ek = {}) => ({
  id,
  baslik: `B ${id}`,
  altBaslik: 'Alt',
  giris: ['Giriş bir.', 'Giriş iki.'],
  bolumler: [
    { baslik: 'Bölüm A', yillar: '1600–1610', paragraflar: ['A1.', 'A2.'], eserler: [{ qid: 'Q1', bag: '' }, { qid: 'Q2', bag: '' }, { qid: 'Q3', bag: '' }] },
    { baslik: 'Boş', yillar: '', paragraflar: [], eserler: [] },
  ],
  kapanis: ['Son.'],
  baglantilar: [],
  kaynaklar: [],
  kelime: 320,
  olusturma: '2026-12-01',
  dizi: null,
  sanatcilar: [],
  bolumSirasi: null,
  ...ek,
});

test('veri: hikâyeler ve diziler okunur; bozuk kayıt atlanır', () => {
  assert.ok(hikayeler.length >= 60);
  assert.ok(diziler.diziler.length >= 1);
  for (const d of diziler.diziler) for (const b of d.bolumIds) assert.equal(diziler.bolumler[b].dizi, d.id);
  const l = H.hikayeleriCoz({ sanatcilar: { a: { baslik: 'X', giris: ['p'] }, b: { baslik: '', giris: ['p'] }, c: { baslik: 'Y', giris: [] }, d: null } });
  assert.deepEqual(l.map((h) => h.id), ['a']);
  assert.deepEqual(H.hikayeleriCoz(null), []);
  const dz = H.dizileriCoz({ diziler: [{ id: 'x', ad: 'X', bolumler: ['b1', 'yok', 'b1'] }, { id: 'x', ad: 'Tekrar', bolumler: ['b1'] }, { id: 'bos', ad: 'Boş', bolumler: ['yok'] }], bolumler: { b1: { dizi: 'x', baslik: 'Bir', sanatcilar: ['s'], giris: ['iki kelime'], bolumler: [{ baslik: '', eserler: [{ commons: 'A b.jpg', sanatci: 's', bag: '' }] }] } } });
  assert.deepEqual(dz.diziler.map((d) => [d.id, d.bolumIds]), [['x', ['b1']]]);
  assert.equal(dz.bolumler.b1.bolumSirasi, 1);
  assert.equal(dz.bolumler.b1.kelime, 2); // kelime verilmemişse paragraflardan sayılır
  assert.deepEqual(dz.bolumler.b1.bolumler[0].eserler[0], { qid: '', bag: '', sanatci: 's', commons: 'A b.jpg' });
});

test('bloklar: bölümün i. eseri i. paragraftan sonra, fazlası bölüm sonunda; boş bölüm yok; kapanış', () => {
  const b = H.bloklar(ornek('x'));
  assert.deepEqual(
    b.map((x) => (x.tur === 'paragraf' ? `p${x.no}` : x.tur === 'eser' ? x.eser.qid : x.tur)),
    ['p0', 'p1', 'araBaslik', 'p2', 'Q1', 'p3', 'Q2', 'Q3', 'kapanis', 'p4'],
  );
  assert.equal(H.paragraflar(ornek('x')).length, 5);
  assert.equal(H.kapakEseri(ornek('x')).qid, 'Q1');
});

test('okuma yeri: geri kaydırma geri almaz, sona gelince bitti; dinleme yeri', () => {
  let y = H.ilerle(null, { paragraf: 3, toplam: 10, tarih: 1 });
  assert.equal(y.paragraf, 3);
  y = H.ilerle(y, { paragraf: 1, toplam: 10, tarih: 2 });
  assert.equal(y.paragraf, 3);
  assert.ok(H.yarimMi(y));
  assert.equal(H.yerOrani(y), 0.3);
  assert.equal(H.kalanDakika(10, y), 7);
  y = H.ilerle(y, { paragraf: 9, toplam: 10, sonda: true, tarih: 3 });
  assert.deepEqual([y.bitti, y.paragraf, H.yerOrani(y), H.yarimMi(y)], [true, 10, 1, false]);
  const d = H.dinlendi(null, { parca: 5, an: 2.5, paragraf: 2, toplam: 10, tarih: 4 });
  assert.deepEqual([d.parca, d.an, d.paragraf], [5, 2.5, 2]);
  assert.equal(H.dinlendi(d, { parca: 9, an: 1, toplam: 10, bitti: true }).parca, null);
  assert.deepEqual(H.yerleriAl({ a: { paragraf: 1, toplam: 2 }, b: { paragraf: 'x' } }), { a: { paragraf: 1, toplam: 2, bitti: false, parca: null, an: null, tarih: 0 } });
});

test('durum: Yeni yalnız en yeni dördünde; yarım "N dk kaldı"; Okundu', () => {
  const bugun = Date.UTC(2026, 11, 5, 12);
  const l = ['a', 'b', 'c', 'd', 'e'].map((id, i) => ornek(id, { olusturma: `2026-12-0${i + 1}` }));
  const y = H.yeniler(l, bugun);
  assert.deepEqual([...y].sort(), ['b', 'c', 'd', 'e']);
  assert.equal(H.durum(l[0], null, { bugun, yeniler: y }).tur, 'yok');
  assert.equal(H.durum(l[4], null, { bugun, yeniler: y }).tur, 'yeni');
  assert.deepEqual(H.durum(l[4], { paragraf: 1, toplam: 2, bitti: false }, { bugun, yeniler: y }), { tur: 'yarim', kalanDk: 1 });
  assert.equal(H.durum(l[4], { paragraf: 2, toplam: 2, bitti: true }, { bugun }).tur, 'okundu');
  assert.equal(H.yeniMi('2026-11-20', bugun), false);
});

test('vitrin: en yeni sırası, öne çıkanlar, Devam et, dönemler, sıradaki', () => {
  const l = [ornek('a', { olusturma: '2026-11-01' }), ornek('b', { olusturma: '2026-12-01' }), ornek('c', { olusturma: '2026-12-01' })];
  assert.deepEqual(H.enYeni(l).map((h) => h.id), ['c', 'b', 'a']);
  const yerler = { c: { paragraf: 5, toplam: 5, bitti: true, tarih: 9 }, a: { paragraf: 2, toplam: 5, bitti: false, parca: 3, tarih: 7 }, b: { paragraf: 1, toplam: 5, bitti: false, tarih: 8 } };
  assert.deepEqual(H.oneCikanlar(l, yerler).map((h) => h.id), ['b', 'a']);
  assert.deepEqual(H.devamEt(l, yerler).map((x) => [x.hikaye.id, x.dinleme]), [['b', false], ['a', true]]);
  assert.deepEqual(H.siradaki(l, 'b', yerler).map((h) => h.id), ['a']);
  const g = H.donemler(l, (id) => ({ a: 1606, b: 1599, c: null })[id]);
  assert.deepEqual(g.map((x) => [x.baslik, x.hikayeler.map((h) => h.id)]), [['XVI. yüzyıl', ['b']], ['XVII. yüzyıl', ['a']], ['Diğer', ['c']]]);
  assert.equal(H.roma(H.yuzyil(1300)), 'XIII');
  assert.equal(H.roma(H.yuzyil(1301)), 'XIV');
});

test('kitaplık: beğeni ve sonra oku aç/kapa; bitirilen sonra oku listesinde yok', () => {
  const k = H.kitaplikAl(null);
  const l = [ornek('a'), ornek('b')];
  assert.equal(H.begen(k, 'a', 1), true);
  assert.equal(H.begen(k, 'b', 2), true);
  assert.deepEqual(H.begenilenler(k, l).map((h) => h.id), ['b', 'a']);
  assert.equal(H.begen(k, 'b'), false);
  H.sonraOkuDegistir(k, 'a', 1);
  H.sonraOkuDegistir(k, 'b', 2);
  assert.deepEqual(H.sonraOkunacaklar(k, l, { b: { bitti: true } }).map((h) => h.id), ['a']);
  assert.deepEqual(H.kitaplikAl({ begenilen: { a: 'x', b: 3 } }).begenilen, { b: 3 });
});

test('bağlantılar ve kaynaklar: id’siz ve hikâyesiz bağlantı kart olmaz; aynı alan adı bir kez', () => {
  const h = ornek('a', {
    baglantilar: [{ sanatci: 'B', id: 'b' }, { sanatci: 'Yok', id: null }, { sanatci: 'A', id: 'a' }, { sanatci: 'B2', id: 'b' }, { sanatci: 'C', id: 'c' }],
    kaynaklar: [{ baslik: 'nga.gov', adres: 'https://www.nga.gov/1' }, { baslik: 'NGA.gov', adres: 'https://nga.gov/2' }, { baslik: 'met.org', adres: 'x' }],
  });
  assert.deepEqual(H.baglantilar(h, new Set(['a', 'b'])).map((b) => b.id), ['b']);
  assert.deepEqual(H.kaynaklar(h).map((k) => k.adres), ['https://www.nga.gov/1', 'x']);
  assert.equal(H.alanAdi('https://www.nga.gov/collection'), 'nga.gov');
  assert.deepEqual(H.ara([ornek('diego-velazquez')], 'VELAZQUEZ', () => 'Diego Velázquez').length, 1);
});

test('diziler: ilerleme, sıralama, kapak kolajı, sıradaki bölüm', () => {
  const k = diziler;
  const d = k.diziler[0];
  const [b1, b2, b3] = d.bolumIds;
  const yerler = { [b1]: { paragraf: 9, toplam: 9, bitti: true, tarih: 5 }, [b2]: { paragraf: 2, toplam: 10, bitti: false, tarih: 6 } };
  const il = H.diziIlerleme(k, d.id, yerler);
  assert.deepEqual([il.okunan, il.yarim, il.toplam, il.bitti, il.baslandi], [1, 1, 3, false, true]);
  assert.equal(H.diziSirala(k, yerler)[0].id, d.id);
  assert.equal(H.siradakiBolum(k, d.id, yerler).id, b2);
  assert.deepEqual(H.diziSiradaki(k, d.id, b1, yerler).map((b) => b.id), [b2, b3]);
  const kapak = H.kapakEserleri(k, d.id);
  assert.ok(kapak.length >= 1 && kapak.length <= 3);
  assert.equal(new Set(kapak.map(H.eserKimligi)).size, kapak.length);
  assert.ok(kapak.every((e) => e.sanatci));
  assert.equal(H.bolumDurumu(k.bolumler[b2], yerler[b2]).tur, 'yarim');
  const mich = H.sanatcininBolumleri(k, 'michelangelo');
  assert.ok(mich.length >= 1 && mich.every((b) => b.sanatcilar.includes('michelangelo')));
});

// ---------- ses ----------
test('ses: duzgun ve anahtar ses_uret.py ile aynı', () => {
  assert.equal(S.duzgun('a  b c'), 'a b c.');
  assert.equal(S.anahtar(S.duzgun('a  b c')), 'db1be2833b2b54d8');
  assert.equal(S.duzgun(' x\x1cy '), 'x y.');
  assert.equal(S.anahtar('x y.'), 'ad61635ca5d2b4be');
  assert.equal(S.duzgun('“Söz”'), '“Söz”');
  assert.equal(S.anahtar('Şimdi tablonun tamamına bir kez daha bak.'), '06595c992253ae11');
  assert.equal(S.sha1('abc'), 'a9993e364706816aba3e25717850c26c9cd0d89d');
  assert.equal(S.sha1(''), 'da39a3ee5e6b4b0d3255bfef95601890afd80709');
});

test('ses: hikâye parçaları betiğin sırasıyla; bütün parçaların kaydı dizinde', () => {
  const v = S.parcalar(bul('johannes-vermeer'));
  assert.equal(v.length, 38);
  assert.equal(v[0].anahtar, 'fb78ceab342e8a0b');
  assert.equal(S.parcalar(bul('vincent-van-gogh')).length, 38);
  const r = S.parcalar(bul('rembrandt-van-rijn'));
  assert.equal(r.length, 43);
  assert.equal(r[r.length - 1].anahtar, '891234d360f2a8bb');
  let toplam = 0;
  for (const h of [...hikayeler, ...H.tumBolumler(diziler)]) for (const p of S.parcalar(h)) toplam += S.kayitli(p, dizin) ? 1 : 0;
  assert.ok(toplam > 3000);
  assert.ok(S.dinlenebilir(bul('johannes-vermeer'), dizin));
  assert.equal(S.dinlenebilir({ ...ornek('x'), dizi: 'd' }, null), false);
  assert.equal(S.dinlenebilir(ornek('x'), null), true); // sanatçı hikâyesini telefonun sesi okur
  assert.equal(S.okumaSuresi('Bir iki üç.'), Math.round((11 / 12 + 0.35) * 10) / 10);
  assert.deepEqual(S.kayitAdresleri({ klasor: 'ses/Fola', parcalar: { k: 1.5 } }, 'k', 'https://r2/'), { mp3: 'https://r2/ses/Fola/k.mp3?v=1.500', json: 'https://r2/ses/Fola/k.json?v=1.500' });
});

test('ses: geçen süre, yer, ±15 sn parça sınırlarını aşar; hız ve saat yazısı', () => {
  const s = [10, 5, 20];
  assert.equal(S.gecen(s, 1, 2), 12);
  assert.deepEqual(S.yer(s, 12), { sira: 1, an: 2 });
  assert.deepEqual(S.yer(s, 99), { sira: 2, an: 20 });
  assert.deepEqual(S.atla(s, 0, 4, 15), { sira: 2, an: 4 });
  assert.deepEqual(S.atla(s, 1, 1, -15), { sira: 0, an: 0 });
  assert.equal(S.sonrakiHiz(1), 1.5);
  assert.equal(S.sonrakiHiz(2), 1);
  assert.equal(S.hizYazisi(1.5), '1,5×');
  assert.equal(S.saat(247), '4:07');
  assert.equal(S.saat(3725), '1:02:05');
});

test('ses: bölüm işaretleri; paragrafsız son bölüm kapanışla birleşir', () => {
  const h = ornek('x');
  const p = S.parcalar(h);
  const s = S.sureler(p, null);
  const i = S.bolumIsaretleri(h, p, s);
  assert.deepEqual(i.map((x) => x.ad), ['Giriş', 'Bölüm A', 'Kapanış']);
  assert.ok(Math.abs(i.reduce((t, x) => t + x.sure, 0) - s.reduce((t, x) => t + x, 0)) < 1e-9);
  assert.equal(S.isaretSirasi(i, i[1].bas + 0.5), 1);
  const r = bul('rembrandt-van-rijn');
  const ri = S.bolumIsaretleri(r, S.parcalar(r), S.sureler(S.parcalar(r), dizin));
  assert.equal(ri.filter((x) => x.ad === 'Kapanış').length, 1);
});

test('ses: kelime akışı (JSON kod noktası → UTF-16), tahmini akış, cümle ve ayırma', () => {
  const j = { metin: 'Şu an. İkinci cümle burada!', sure: 3, kelimeler: [[0.1, 0, 2], [0.4, 3, 6], [1, 7, 13], [1.5, 14, 19], [2, 20, 27]] };
  const a = S.akisAl(j);
  assert.equal(a.kelimeler.length, 5);
  assert.equal(S.kelimeAni(a, 1.2), 2);
  assert.equal(S.kelimeAni(a, 0), -1);
  assert.deepEqual(S.cumle(a, 3), [2, 5]);
  assert.deepEqual(S.ayir(a, 2, [2, 5]), { okunan: 'İkinci', kalan: ' cümle burada!' });
  assert.deepEqual(S.ayir(a, 0), { okunan: 'Şu', kalan: ' an. İkinci cümle burada!' });
  assert.equal(S.akisAl({ metin: 'ab', kelimeler: [[0, 0, 5]] }), null);
  const t = S.tahminiAkis('Bir, iki. Üç', 4);
  assert.equal(t.kelimeler.length, 3);
  assert.equal(t.kelimeler[0].bas, 0.12);
  assert.ok(t.kelimeler[2].bas < 4);
  assert.equal(S.kelimeKonumu(t, 5), 1);
  const uzun = S.tahminiAkis(Array.from({ length: 30 }, (_, i) => `k${i}`).join(' ') + '.', 10);
  assert.deepEqual(S.cumle(uzun, 20), [15, 30]);
  assert.equal(S.paragrafinParcasi(0, S.parcalar(ornek('x'))), 2);
});
