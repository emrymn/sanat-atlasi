// SB1: Hikâyeler sekmesi (uygulamadaki Z4b–Z4h'nin site karşılığı)
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
  // gerçek ses yok: çalar zamanlayıcıyla ilerler (konuşma sentezi ve kayıt beklenmez)
  await context.addInitScript(() => (window.__atlasSesYok = true));
});

test('Sekme sırası uygulamadaki gibi; Hikâyeler: vitrin, Diziler, ızgara', async ({ page }) => {
  await page.goto('./');
  const sekmeler = page.locator('#sekmeler a');
  await expect(sekmeler).toHaveCount(5);
  expect((await sekmeler.allTextContents()).map((t) => t.replace(/\d+/g, '').trim())).toEqual(['Bugün', 'Hikâyeler', 'Yolculuk', 'Çalış', 'Galeri']);
  await sekmeler.nth(1).click();
  await expect(page).toHaveURL(/#\/hikayeler$/);
  await expect(sekmeler.nth(1)).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-test="hk-vitrin"]')).toBeVisible();
  await expect(page.locator('[data-test="hk-dizi-kart"]')).toHaveCount(12);
  await expect(page.locator('[data-test="hk-kutu"]')).toHaveCount(66);
  // Devam et şeridi yalnız yarım bırakılan yazı varken
  await expect(page.locator('[data-test="hk-devam"]')).toHaveCount(0);
});

test('Süzgeçler: Dönem başlıkları, Beğendiklerim ve Sonra oku boş/dolu', async ({ page }) => {
  await page.goto('./#/hikayeler');
  await page.locator('[data-hk-suzgec="donem"]').click();
  await expect(page.locator('[data-test="hk-donem"]').first()).toBeVisible();
  expect(await page.locator('[data-test="hk-donem"]').count()).toBeGreaterThan(3);
  await expect(page.locator('[data-test="hk-kutu"]')).toHaveCount(66);
  await page.locator('[data-hk-suzgec="begendiklerim"]').click();
  await expect(page.locator('[data-test="hk-bos"]')).toBeVisible();
  await expect(page.locator('[data-test="hk-kutu"]')).toHaveCount(0);

  // bir yazıyı beğen ve sonraya bırak
  await page.goto('./#/hikaye/johannes-vermeer');
  await expect(page.locator('[data-test="hk-okuma"]')).toBeVisible();
  const begen = page.locator('[data-test="hk-begen"]');
  await begen.click();
  await expect(begen).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-test="hk-sonra"]').click();
  await expect(page.locator('[data-test="hk-sonra"]')).toHaveAttribute('aria-pressed', 'true');

  await page.goto('./#/hikayeler');
  await page.locator('[data-hk-suzgec="begendiklerim"]').click();
  await expect(page.locator('[data-test="hk-kutu"]')).toHaveCount(1);
  await expect(page.locator('[data-test="hk-kutu"]')).toContainText('Vermeer');
  // sona kadar okunan yazı "Sonra oku"da görünmez (uygulamadaki kural)
  await page.locator('[data-hk-suzgec="sonra"]').click();
  await expect(page.locator('[data-test="hk-bos"]')).toBeVisible();
  await page.evaluate(() => {
    const k = JSON.parse(localStorage.getItem('sanat-atlasi:hikaye-kitapligi'));
    k.sonraOku['vincent-van-gogh'] = Date.now();
    localStorage.setItem('sanat-atlasi:hikaye-kitapligi', JSON.stringify(k));
  });
  await page.reload();
  await page.locator('[data-hk-suzgec="sonra"]').click();
  await expect(page.locator('[data-test="hk-kutu"]')).toHaveCount(1);
  await expect(page.locator('[data-test="hk-kutu"]')).toContainText('Van Gogh');
  // yeniden yüklemede kalır
  await page.reload();
  await page.locator('[data-hk-suzgec="begendiklerim"]').click();
  await expect(page.locator('[data-test="hk-kutu"]')).toHaveCount(1);
});

test('Okuma ekranı: bloklar, okuma yeri kaydedilir ve Devam et şeridi çıkar', async ({ page }) => {
  await page.goto('./#/hikaye/johannes-vermeer');
  const okuma = page.locator('[data-test="hk-okuma"]');
  await expect(okuma.locator('h1')).toContainText('Vermeer');
  await expect(okuma.locator('.hk-p').first()).toBeVisible();
  expect(await okuma.locator('.hk-ara').count()).toBeGreaterThan(2);
  expect(await okuma.locator('[data-test="hk-eser"]').count()).toBeGreaterThan(2);
  await expect(page.locator('[data-test="hk-kaynaklar"]')).toBeAttached();
  // ortalara kadar oku
  await okuma.locator('.hk-p').nth(12).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 100);
  await expect
    .poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem('sanat-atlasi:hikaye-yerleri') || '{}')['johannes-vermeer'] || {}).paragraf || 0))
    .toBeGreaterThan(5);
  await page.goto('./#/hikayeler');
  const devam = page.locator('[data-test="hk-devam-kart"]');
  await expect(devam).toHaveCount(1);
  await expect(devam).toContainText('Vermeer');
  await devam.click();
  await expect(page).toHaveURL(/#\/hikaye\/johannes-vermeer$/);
  // kaldığı paragrafa döner
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(1500);
});

test('Dinleme: okunan yer renkle ilerler, alttaki çalar durur ve kapanır', async ({ page }) => {
  await page.goto('./#/hikaye/johannes-vermeer');
  await page.locator('[data-test="hk-dinle"]').click();
  const calar = page.locator('[data-test="hk-ic-calar"]');
  await expect(calar).toBeVisible();
  await expect(page.locator('[data-test="hk-okuma"]')).toHaveClass(/dinleniyor/);
  // önce başlık okunur, sonra ilk paragraf; söylenen kelimeler renklenir
  await expect(page.locator('.hk-baslik')).toHaveClass(/okunan/);
  await expect(page.locator('.hk-p.okunan')).toHaveAttribute('data-p', '0', { timeout: 20_000 });
  await expect(page.locator('.hk-p.okunan .hk-soylenen')).not.toBeEmpty();
  // duraklat / sürdür
  await calar.locator('[data-test="hk-oynat"]').click();
  await expect(page.locator('[data-test="hk-dinle"]')).toHaveAttribute('aria-pressed', 'false');
  // kapat: vurgu kalkar
  await calar.locator('[data-test="hk-kapat"]').click();
  await expect(calar).toBeHidden();
  await expect(page.locator('.hk-p.okunan')).toHaveCount(0);
});

test('Diziler: dizi sayfası, bölüm listesi, bölüm okuma ve sıradaki bölüm', async ({ page }) => {
  await page.goto('./#/hikayeler');
  await page.locator('[data-test="hk-dizi-kart"]').first().click();
  await expect(page).toHaveURL(/#\/dizi\/[^/]+$/);
  const bolumler = page.locator('[data-test="hk-dizi-bolum"]');
  expect(await bolumler.count()).toBeGreaterThan(1);
  await expect(page.locator('[data-test="hk-dizi-basla"]')).toHaveText('Başla');
  await page.locator('[data-test="hk-dizi-basla"]').click();
  await expect(page).toHaveURL(/#\/dizi\/[^/]+\/[^/]+$/);
  await expect(page.locator('[data-test="hk-okuma"] .hk-p').first()).toBeVisible();
  await expect(page.locator('[data-test="hk-siradaki-bolum"] [data-test="hk-bag-kart"]').first()).toBeVisible();
});
