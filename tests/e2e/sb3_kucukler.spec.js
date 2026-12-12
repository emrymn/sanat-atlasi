// SB3 (iPhone uygulamasındaki B1 ve B2): koleksiyon tek simge (yer imi), "Adı dinle", yanlış cevapta ilk ipucu
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
});

const YER_IMI = 'M6.5 4h11a1 1 0 0 1 1 1v15l-6.5-4-6.5 4V5a1 1 0 0 1 1-1z';

test('koleksiyon her yerde yer imi; boş koleksiyon yön söylemez', async ({ page }) => {
  await page.goto('./#/gozat');
  const giris = page.locator('[data-test="gz-koleksiyon"]');
  await expect(giris).toBeVisible();
  await expect(giris).toHaveAttribute('aria-label', 'Koleksiyonum, boş');
  await expect(giris.locator('path')).toHaveAttribute('d', YER_IMI);
  await giris.click();
  await expect(page.locator('[data-test="koleksiyon-bos"]')).toHaveText('Henüz eser işaretlemedin. Bir eseri büyütüp yer imine dokun.');
});

test('yanlış ve "Bilmiyorum" cevabında ipucunun ilk cümlesi "Sonraki"nin hemen üstünde', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./#/pekistir/donem/hepsi');
  await expect(page.locator('[data-test="sanatci-secenekleri"] button')).toHaveCount(4);
  const dogruId = await page.evaluate(() => window.__atlas.oturum.kart.id);
  await page.locator(`[data-test="sanatci-secenekleri"] button:not([data-sanatci="${dogruId}"])`).first().click();
  const ilk = page.locator('[data-test="ilk-ipucu"]');
  await expect(ilk).toBeVisible();
  await expect(ilk).toBeInViewport();
  // hemen altında geçiş satırı (SC2: sonuç ve "Sonraki" Yolculuk'taki gibi; BolumSoruKarti `gecisSatiri`)
  expect(await ilk.evaluate((el) => el.nextElementSibling.classList.contains('sk-gecis'))).toBe(true);
  const [a, b] = await Promise.all([ilk.boundingBox(), page.locator('[data-sonraki]').boundingBox()]);
  expect(b.y - (a.y + a.height)).toBeLessThan(24);
  // ilk cümle ipucu kutusunda tekrar edilmez
  const ilkMetin = (await ilk.textContent()).trim();
  const kutu = page.locator("[data-ipucu] .ipucu");
  if (await kutu.count()) expect((await kutu.textContent()).startsWith(ilkMetin)).toBe(false);
  await page.screenshot({ path: 'test-results/sb3-yanlis.png' });
  // doğru cevapta ilk ipucu satırı yok
  await page.locator('[data-sonraki]').click();
  const id2 = await page.evaluate(() => window.__atlas.oturum.kart.id);
  await page.locator(`[data-test="sanatci-secenekleri"] button[data-sanatci="${id2}"]`).click();
  await expect(page.locator('[data-test="sonuc"]')).toHaveAttribute('data-dogru', 'true');
  await expect(ilk).toHaveCount(0);
  // "Bilmiyorum"da da var
  await page.locator('[data-sonraki]').click();
  await page.locator('[data-test="bilmiyorum"]').click();
  await expect(page.locator('[data-test="sonuc"]')).toContainText('Bilmiyorum');
  await expect(ilk).toBeVisible();
});

test('karışık kartta birinci sorudan sonra akımı ele veren cümle görünmez', async ({ page }) => {
  await page.goto('./#/pekistir/karisik');
  await expect(page.locator('[data-test="sanatci-secenekleri"] button')).toHaveCount(4);
  await page.locator('[data-test="bilmiyorum"]').click();
  await expect(page.locator('[data-test="sonuc"]')).toBeVisible();
  const { akim } = await page.evaluate(() => ({ akim: window.__atlas.harita.get(window.__atlas.oturum.kart.id).akim }));
  const metin = await page.locator('.alt-yaprak').evaluate((y) => [...y.querySelectorAll('.ilk-ipucu, .ipucu')].map((x) => x.textContent).join(' '));
  const ilkBes = akim.toLocaleLowerCase('tr').split(/[\s()]+/).filter((w) => w.length >= 4).map((w) => w.slice(0, 5));
  for (const w of ilkBes) expect(metin.toLocaleLowerCase('tr')).not.toContain(w);
  await expect(page.locator('[data-ikinci]')).toBeVisible();
});
