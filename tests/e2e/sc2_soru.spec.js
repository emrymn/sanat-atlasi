// SC2: Yolculuk soru ekranı uygulamadaki gibi (nora-sanat BolumSoruKarti.swift): Geniş Tuval + El Yelpazesi
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

async function bolumSorusu(page) {
  await page.goto('./#/harita');
  const id = await page.locator('[data-test="harita-durak"][data-acik="true"]').first().getAttribute('data-bolum');
  await page.goto(`./#/pekistir/bolum/${id}/kolay`);
  // durağın tanışması (varsa) geçilir
  for (let i = 0; i < 12; i++) {
    if (await page.locator('[data-test="yelpaze-soru"] [data-test="sanatci-secenekleri"]').count()) break;
    const gec = page.locator('[data-test="konu-tanisma-gec"]');
    if (await gec.count()) {
      await gec.click();
      await expect(page.locator('[data-test="konu-tanisma-gec"].gidiyor')).toHaveCount(0);
    } else await page.waitForTimeout(200);
  }
  await expect(page.locator('[data-test="yelpaze-soru"]')).toBeVisible();
}

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
});

test('Yolculuk sorusu: cam ×, nokta + sayaç hapı, pirinç seviye; dört müze kartı yelpazede, Bilmiyorum başlığın sağında', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bolumSorusu(page);
  const toplam = Number((await page.locator('[data-test="sayac"]').textContent()).split('/')[1]);
  await expect(page.locator('.sk-hap .sk-noktalar i')).toHaveCount(toplam);
  await expect(page.locator('.sk-hap .sk-noktalar i.simdi')).toHaveCount(1);
  await expect(page.locator('.sk-seviye')).toHaveText('Kolay');
  const kartlar = page.locator('[data-test="sanatci-secenekleri"] .sk-kart');
  await expect(kartlar).toHaveCount(4);
  // açılar tasarımdaki gibi; ipucu yok (harf, yıl)
  const acilar = await kartlar.evaluateAll((k) => k.map((e) => e.style.getPropertyValue('--aci')));
  expect(acilar).toEqual(['-8.5deg', '-2.8deg', '2.8deg', '8.5deg']);
  await expect(page.locator('[data-test="sanatci-secenekleri"] .harf')).toHaveCount(0);
  // Bilmiyorum başlıkla aynı satırda, sağda
  const h2 = await page.locator('.sk-baslik h2').boundingBox();
  const b = await page.locator('.sk-baslik [data-test="bilmiyorum"]').boundingBox();
  expect(Math.abs(h2.y + h2.height / 2 - (b.y + b.height / 2))).toBeLessThan(12);
  expect(b.x).toBeGreaterThan(h2.x + h2.width);
  expect(b.height).toBeGreaterThanOrEqual(44);
  // her şey tek ekranda, yatay taşma yok
  for (const k of await kartlar.all()) await expect(k).toBeInViewport();
  expect(await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('Yolculuk cevabı: eser küçülmez; doğru ve seçilen kart döner (Doğrusu / Seçtiğin), geçiş satırında tek dolu düğme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await bolumSorusu(page);
  const once = await page.locator('[data-test="soru-resim"]').boundingBox();
  const yanlis = await page.evaluate(() => {
    const k = window.__atlas.oturum.kart;
    return k.secenekler.find((x) => x !== k.id);
  });
  await page.locator(`[data-sanatci="${yanlis}"]`).click();
  await expect(page.locator('.sk-donuk .sk-arka')).toHaveCount(2);
  await expect(page.locator('.sk-arka.dogru')).toContainText('Doğrusu');
  await expect(page.locator('.sk-arka.yanlis')).toContainText('Seçtiğin');
  await expect(page.locator('[data-test="gecis-satiri"] [data-test="sonuc"]')).toHaveAttribute('data-dogru', 'false');
  await expect(page.locator('[data-test="gecis-satiri"] [data-sonraki]')).toHaveCount(1);
  await expect(page.locator('[data-sonraki]')).toHaveCount(1);
  const sonra = await page.locator('[data-test="soru-resim"]').evaluate((e) => e.getBoundingClientRect().height);
  expect(Math.abs(sonra - once.height)).toBeLessThan(1);
  await expect(page.locator('.sk-hap .sk-noktalar i.yanlis')).toHaveCount(1);
  // yaprak şık alanının altında akar, "Sanatçı" yaprakta
  await expect(page.locator('.alt-yaprak.sk-yaprak a[href^="#/sanatci/"]')).toHaveCount(1);
  await page.locator('[data-sonraki]').click();
  await expect(page.locator('[data-test="sayac"]')).toHaveText(/^2 \//);
});
