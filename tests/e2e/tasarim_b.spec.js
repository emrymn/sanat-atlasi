// İş 171 (Tasarım B, Fable): soru ve cevap ekranlarının yeni görünümü
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
});

test('soru: parça parça ilerleme, şıklar başparmak bölgesinde ve en az 56 px; cevapta Leitner kutuları altı nokta', async ({ page }) => {
  await page.goto('./#/pekistir/karisik');
  const sayac = await page.locator('[data-test="sayac"]').textContent();
  const toplam = Number(sayac.split('/')[1]);
  // her kart bir nokta; şimdiki işaretli. SC2 (#309 denetimi): ilerleme Yolculuk'taki gibi üstteki cam hapta
  // (nora-sanat BolumSoruKarti `birlesikHap`), çizgi şeridi yok
  await expect(page.locator('.sk-hap .sk-noktalar i')).toHaveCount(toplam);
  await expect(page.locator('.sk-hap .sk-noktalar i.simdi')).toHaveCount(1);
  expect((await page.locator('.sk-hap .sk-noktalar i').first().boundingBox()).height).toBeLessThanOrEqual(8);
  const siklar = page.locator('[data-test="sanatci-secenekleri"] .secenek');
  await expect(siklar).toHaveCount(4);
  for (const s of await siklar.all()) {
    const k = await s.boundingBox();
    expect(k.height).toBeGreaterThanOrEqual(56);
    expect(k.y).toBeGreaterThan(844 * 0.45); // ekranın alt yarısı
  }
  // doğru cevap: kutu ilerler, son nokta dolar; yazıda ne zaman tekrar edileceği
  const dogru = await page.evaluate(() => window.__atlas.oturum.kart.id);
  await page.locator(`[data-sanatci="${dogru}"]`).click();
  await page.locator('[data-test="yaprak-ayrinti"] summary').click(); // 1.80.0: ikincil satırlar "Ayrıntılar"ın altında
  const satir = page.locator('[data-test="kutu-satir"]');
  await expect(satir).toBeVisible();
  await expect(satir.locator('.kutu-noktalar i')).toHaveCount(6);
  await expect(satir.locator('.kutu-noktalar i.dolu')).toHaveCount(1);
  await expect(satir).toContainText('1. kutu · 1 gün sonra tekrar');
  // ana düğme geçiş satırında, dokunma hedefi en az 44 px (SC2: uygulamadaki kapsül 46 pt)
  await expect.poll(async () => (await page.locator('[data-ikinci]').boundingBox()).height).toBeGreaterThanOrEqual(44); // giriş animasyonu bitince
  // akım sorusunda yanlış cevap: kutu boşalır
  await page.locator('[data-ikinci]').click();
  const akim = await page.evaluate(() => window.__atlas.harita.get(window.__atlas.oturum.kart.id).akim);
  await page.locator(`[data-test="akim-secenekleri"] .secenek:not([data-akim="${akim}"])`).first().click();
  await page.locator('[data-test="yaprak-ayrinti"] summary').click(); // 1.80.0: ikincil satırlar "Ayrıntılar"ın altında
  await expect(page.locator('[data-test="kutu-satir"] .kutu-noktalar i.dolu')).toHaveCount(0);
  await expect(page.locator('[data-test="kutu-satir"]')).toContainText('Baştan');
  expect(await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('harita: sembol aynen kalır, çevresinde madalyon; sıradaki durakta nabız ve etiket, kilitlide kilit; pencerede seviye merdiveni', async ({ page }) => {
  await page.goto('./#/harita');
  const duraklar = page.locator('[data-test="harita-durak"]');
  await expect(duraklar.first()).toBeVisible();
  const n = await duraklar.count();
  // her durakta sembolün kendisi (aynı çizim dosyası) ve çevresinde halka
  await expect(page.locator('[data-test="harita-durak"] > img[src*="sembol_"]')).toHaveCount(n);
  await expect(page.locator('[data-test="harita-durak"] .durak-halka')).toHaveCount(n);
  const simdiki = page.locator('.harita-durak.simdiki');
  await expect(simdiki.locator('.durak-nabiz')).toHaveCount(1);
  await expect(simdiki.locator('.durak-yildizlar .yildiz-sekil')).toHaveCount(3);
  await expect(simdiki.locator('.durak-etiket')).toContainText('Kolay · 8 soru seni bekliyor');
  await expect(page.locator('.harita-durak.kilit .durak-kilit').first()).toBeAttached();
  // etiket ekranın içinde ve sekme çubuğunun üstünde
  const e = await simdiki.locator('.durak-etiket').boundingBox();
  const cubuk = await page.locator('#sekmeler').boundingBox();
  expect(e.x).toBeGreaterThanOrEqual(0);
  expect(e.x + e.width).toBeLessThanOrEqual(390);
  expect(e.y + e.height).toBeLessThanOrEqual(cubuk.y);
  // 1.89 G2: pencere tek yüzey; kapak durağın eseri, zemin onun bulanık kopyası; tanışma satırları, Kolay / Orta / Zor;
  // tek dolu düğme sıradaki seviyeye götürür
  await simdiki.click({ force: true });
  const pencere = page.locator('.harita-pencere-ic.hp2');
  await expect(pencere).toBeVisible();
  await expect(pencere.locator('.hp2-kapak img')).toHaveCount(1);
  await expect(pencere.locator('[data-hp2-zemin] img')).toHaveCount(1);
  const satirlar = pencere.locator('[data-test="hp-sinav"] [data-test="harita-seviye"]');
  await expect(pencere.locator('[data-test="hp-tanis"] [data-test="harita-tanitim"], [data-test="hp-tanis"] [data-test="harita-tanitim-grup"]').first()).toBeVisible();
  await expect(satirlar).toHaveCount(3);
  await expect(satirlar.nth(0)).toHaveClass(/sirada/);
  await expect(satirlar.nth(1)).toHaveClass(/kapali/);
  const basla = pencere.locator('[data-test="harita-basla"]');
  await expect(basla).toContainText('Kolay’a başla');
  expect((await basla.boundingBox()).height).toBeGreaterThanOrEqual(48);
  await expect(basla).toHaveAttribute('href', /#\/pekistir\/bolum\/\d+-\d+\/kolay$/);
});

// 1.76.3: Başyapıtlar rafı Galeri'den kalktı (Başyapıtlar hapında); Koleksiyon aramanın yanındaki kalp, Karşılaştır Çalış'ta
test('Galeri: Başyapıtlar hapı ve Koleksiyon kalbi; Çalış: Başka turlar ızgarası ve Karşılaştır', async ({ page }) => {
  await page.goto('./#/gozat');
  await expect(page.locator('[data-test="gz-raf"]')).toHaveCount(0);
  expect((await page.locator('[data-test="gz-koleksiyon"]').boundingBox()).height).toBeGreaterThanOrEqual(44);
  await page.locator('[data-test="basyapit-giris"]').click();
  await expect(page).toHaveURL(/#\/basyapitlar$/);
  expect(await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // Çalış
  await page.goto('./#/pekistir');
  const izgara = page.locator('[data-test="ek-turlar"] .tur-izgara');
  await expect(izgara.locator('[data-test="donem-turu"]')).toBeVisible();
  await expect(izgara.locator('[data-test="bolum-turu"]')).toBeVisible();
  await expect(izgara.locator('[data-test="konu-turu"]')).toBeVisible();
  await expect(izgara.locator('[data-test="gz-karsilastir"]')).toBeVisible();
  await izgara.locator('[data-test="donem-turu"]').click();
  await expect(page.locator('.pk-salonlar')).toBeInViewport();
});

test('Yolculuk: kurs rozeti; panelde sıradaki konu "Kursta bu konuyu bitirdim" + onayla işlenir ve sayı artar', async ({ page }) => {
  await page.goto('./#/harita');
  const rozet = page.locator('[data-test="kurs-rozet"]');
  await expect(rozet).toBeVisible();
  const [once, toplam] = (await rozet.locator('b').textContent()).match(/\d+/g).map(Number);
  expect(toplam).toBeGreaterThan(once);
  expect((await rozet.boundingBox()).height).toBeGreaterThanOrEqual(44);
  await rozet.click();
  const panel = page.locator('[data-test="kurs-pencere"]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-test="kurs-siradaki"]')).toContainText('Sıradaki · Konu');
  const acikOnce = await page.evaluate(() => window.__atlas.ilerleme.islenen.length);
  await panel.locator('[data-test="kurs-isle"]').click();
  // SA1: önce önizleme; Vazgeç hiçbir şeyi değiştirmez
  await page.locator('[data-test="konu-bitir-vazgec"]').click();
  await expect(page.locator('[data-test="konu-bitir"]')).toHaveCount(0);
  expect(await page.evaluate(() => window.__atlas.ilerleme.islenen.length)).toBe(acikOnce);
  await panel.locator('[data-test="kurs-isle"]').click();
  await page.locator('[data-test="konu-bitir-evet"]').click();
  await expect.poll(() => page.evaluate(() => window.__atlas.ilerleme.islenen.length)).toBe(acikOnce + 1);
  await expect(page.locator('[data-test="kurs-rozet"] b')).toHaveText(`${once + 1} / ${toplam} konu`);
  await expect(page.locator('[data-test="kurs-pencere"]')).toBeVisible();
  // bütün konular Ben sayfasında
  await page.locator('[data-test="kurs-hepsi"]').click();
  await expect(page.getByRole('heading', { name: 'Ben' })).toBeVisible();
});
