// SC6 · Sanatçı sayfası: "Hikâyesi" kartında "Oku" ve "Hikâyeyi dinle · N dk", ardından "Temalarda"
// (nora-sanat NoraSanat/Ekranlar/Galeri/SanatciSayfasi.swift, Hikayeler/HikayeKopruleri.swift `SanatciHikayeKarti`,
// `SanatciDiziBolumleri`)
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
});

test('SC6: Hikâyesi kartı: Oku ve Hikâyeyi dinle · N dk yan yana, yazı kesilmez; sonra Temalarda, sonra Eserleri', async ({ page }) => {
  await page.goto('./#/sanatci/johannes-vermeer');
  const kart = page.locator('[data-test="hk-kopru-kart"]');
  await expect(kart).toBeVisible();
  await expect(kart.locator('.hk-kopru-yazi small')).toHaveText('Hikâyesi');
  const sure = await kart.locator('.hk-kopru-yazi > span').textContent();
  const dk = sure.match(/(\d+) dk dinleme/)[1];
  const oku = kart.locator('[data-test="hk-kopru-oku"]');
  const dinle = kart.locator('[data-test="hk-kopru-dinle"]');
  await expect(oku).toHaveText('Oku');
  // dinleme süresi kartın üstündeki süreyle aynı
  await expect(dinle).toHaveText(`Hikâyeyi dinle · ${dk} dk`);
  await expect(dinle).toHaveClass(/dolu/);
  await expect(oku).not.toHaveClass(/dolu/);
  const o = await oku.boundingBox();
  const d = await dinle.boundingBox();
  expect(Math.abs(o.y - d.y)).toBeLessThan(1);
  expect(o.x + o.width).toBeLessThan(d.x);
  // alt piksel yuvarlaması (43.99997 ölçülebiliyor)
  expect(Math.round(o.height)).toBeGreaterThanOrEqual(44);
  expect(Math.round(o.width)).toBeGreaterThanOrEqual(44);
  // yazı üç noktayla kısalmaz
  expect(await dinle.locator('span').evaluate((s) => s.scrollWidth <= s.clientWidth)).toBe(true);
  // sonra Temalarda (bölüm satırları), sonra Eserleri
  const temalar = page.locator('[data-test="hk-kopru-diziler"]');
  await expect(temalar).toHaveAttribute('aria-label', 'Temalarda');
  await expect(temalar.locator('h2')).toHaveText('Temalarda');
  const satir = temalar.locator('[data-test="hk-kopru-bolum"]').first();
  await expect(satir).toContainText(/· \d+\. bölüm/);
  const k = await kart.boundingBox();
  const t = await temalar.boundingBox();
  const e = await page.locator('#eserler').boundingBox();
  expect(k.y + k.height).toBeLessThanOrEqual(t.y);
  expect(t.y + t.height).toBeLessThanOrEqual(e.y);
  // satır temanın bölümüne gider
  await satir.click();
  await expect(page).toHaveURL(/#\/(hikaye|dizi)\//);
});
