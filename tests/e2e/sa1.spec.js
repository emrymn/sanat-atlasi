// SA1: Çalış · Ben · Kurs düzeltmeleri (iPhone uygulamasındaki A1 ve A2'nin site karşılığı)
import { test, expect } from '@playwright/test';
import { agiHazirla, ilerleme, ayarAc } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
});

async function karisikCevapla(page) {
  await page.locator('[data-test="sanatci-secenekleri"] button').first().click();
  await page.locator('[data-ikinci]').click();
  await page.locator('[data-test="akim-secenekleri"] button').first().click();
}

test('yarım tur ×: önce "Turu sil?" onayı; Vazgeç turu bırakır, onay siler', async ({ page }) => {
  await page.goto('./#/pekistir/karisik');
  for (let i = 0; i < 2; i++) {
    await karisikCevapla(page);
    await page.locator('[data-sonraki]').click();
  }
  const toplam = (await page.locator('[data-test="sayac"]').textContent()).split('/')[1].trim();
  await page.goto('./#/pekistir');
  const kart = page.locator('[data-test="devam-kart"]');
  await expect(kart).toBeVisible();
  const sorular = [];
  page.on('dialog', (dl) => {
    sorular.push(dl.message());
    return sorular.length === 1 ? dl.dismiss() : dl.accept();
  });
  await page.locator('[data-yarim-bitir]').click();
  await expect.poll(() => sorular.length).toBe(1);
  expect(sorular[0]).toContain('Turu sil?');
  expect(sorular[0]).toContain(`2/${toplam} kart tamamlandı`);
  await expect(kart).toBeVisible();
  await page.locator('[data-yarim-bitir]').click();
  await expect(page.locator('[data-test="devam-kart"]')).toHaveCount(0);
});

test('yedek: birincil dosya kaydı "son yedek"i yazar, pano yazmaz', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('./#/ayarlar');
  await page.waitForFunction(() => localStorage.getItem('sanat-atlasi:ilerleme'));
  const yedek = page.locator('[data-test="yedek"]');
  await expect(yedek).toContainText('Henüz dosya yedeği yok.');
  await page.locator('[data-test="yedek-pano"]').click();
  await expect(page.locator('#yedek-mesaj')).toContainText('panoya');
  expect((await ilerleme(page)).sonYedek).toBeNull();
  // panodaki metinde son yedek yine bugünün tarihi
  const pano = JSON.parse(await page.evaluate(() => navigator.clipboard.readText()));
  expect(pano.ilerleme.sonYedek).toBe(pano.ilerleme.gunluk.tarih);

  const [indirme] = await Promise.all([page.waitForEvent('download'), page.locator('[data-test="yedek-dosya"]').click()]);
  expect(indirme.suggestedFilename()).toMatch(/^sanat-atlasi-yedek-\d{4}-\d{2}-\d{2}\.json$/);
  await expect(page.locator('#yedek-mesaj')).toContainText('dosyaya kaydedildi');
  await expect(page.locator('[data-test="son-yedek"]')).toHaveText('Son yedek: bugün.');
  const i = await ilerleme(page);
  expect(i.sonYedek).toBe(i.gunluk.tarih);
});

test('Ben panosu: Tekrar ve Yeni, Çalış’taki günlük turla aynı; düğme turun kart sayısı', async ({ page }) => {
  await page.goto('./#/pekistir');
  const alt = await page.locator('[data-test="karisik-dugme"] [data-test="tur-alt"]').textContent();
  const toplam = Number(await page.locator('[data-test="karisik-dugme"] [data-test="tur-sayi"]').textContent());
  const tekrar = Number(alt.match(/(\d+) tekrar/)[1]);
  const yeni = Number(alt.match(/(\d+) yeni/)[1]);
  await page.goto('./#/ilerleme');
  await expect(page.locator('[data-test="pano-tekrar"]')).toHaveText(String(tekrar));
  await expect(page.locator('[data-test="pano-yeni"]')).toHaveText(String(yeni));
  const dugme = page.locator('.ilr-baslat');
  await expect(dugme).toContainText(String(toplam));
  await expect(dugme).toContainText(tekrar ? 'Tekrar bekliyor' : yeni ? 'Yeni kartlar' : 'Bugünün turu');
  await page.waitForTimeout(700);
  await page.screenshot({ path: test.info().outputPath('ben-pano.png') });
});

test('geliştirici modu: Ben ve Çalış başlığında DENEME', async ({ page }) => {
  await page.goto('./#/ilerleme');
  await expect(page.locator('[data-test="deneme-isaret"]')).toHaveCount(0);
  await page.goto('./#/ayarlar');
  await ayarAc(page, 'gelismis'); // SA2: Gelişmiş kapalı bölüm
  await page.locator('[data-ayar-gelistirici]').check();
  await expect(page.locator('#gelistirici-mesaj')).toContainText('Açıldı');
  await page.goto('./#/ilerleme');
  await expect(page.locator('.ust [data-test="deneme-isaret"]')).toHaveText('DENEME');
  await page.waitForTimeout(500);
  await page.screenshot({ path: test.info().outputPath('ben-deneme.png'), clip: { x: 0, y: 0, width: 390, height: 140 } });
  await page.goto('./#/pekistir');
  await expect(page.locator('.co-kapak-ust [data-test="deneme-isaret"]')).toHaveText('DENEME');
  await page.screenshot({ path: test.info().outputPath('calis-deneme.png'), clip: { x: 0, y: 0, width: 390, height: 160 } });
});

test('konu bitirme önizlemesi 390×844', async ({ page }) => {
  await page.goto('./#/ilerleme');
  await page.locator('[data-konu-isle]').click();
  await expect(page.locator('[data-test="konu-bitir"].acik')).toBeVisible();
  await page.waitForTimeout(900);
  await page.screenshot({ path: test.info().outputPath('konu-bitir.png') });
});
