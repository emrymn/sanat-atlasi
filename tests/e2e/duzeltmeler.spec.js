// Rapor düzeltme paketi: D1 (tek kart sayısı), D4 (büyük soru görseli, 2×2 seçenek), D7 (ad sırası), D8 (slayt notları)
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
});

test('D1: Pekiştir menüsü ve tur sayacı aynı kart sayısını gösterir', async ({ page }) => {
  // 1.30: Bugün'deki tablonun önünde düğme yok (Pekiştir alt çubukta)
  await page.goto('./#/pekistir');
  const hap = page.locator('[data-test="karisik-dugme"] [data-test="tur-sayi"]');
  await expect(hap).toBeVisible();
  const n = Number(await hap.textContent());
  expect(n).toBeGreaterThan(0);
  await expect(page.locator('[data-test="karisik-dugme"] [data-test="tur-alt"]')).toHaveText(/^\d+ tekrar( · \d+ pekiştirme)? · \d+ yeni$/);
  await page.locator('[data-test="karisik-dugme"]').click();
  await expect(page.locator('[data-test="sayac"]')).toHaveText(`1 / ${n}`);
});

test('D1: dönem satırındaki kart sayısı turun sayacıyla aynı', async ({ page }) => {
  await page.goto('./#/pekistir/donem'); // 1.79.0: salonlar Turlar sayfasında
  const satir = page.locator('a[href="#/pekistir/donem/Gotik"]');
  const m = /(\d+) kart/.exec(await satir.textContent());
  expect(m).toBeTruthy();
  await satir.click();
  await expect(page.locator('[data-test="sayac"]')).toHaveText(`1 / ${m[1]}`);
});

test('D4: soru görseli tuvali doldurur, şıklar yelpazede, Bilmiyorum ekranda', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' }); // şıklar sırayla gelir; konumlar hareket bitince ölçülür
  await page.goto('./#/pekistir/karisik');
  // SC2 (#309 denetimi): Pekiştir de Yolculuk'un Geniş Tuval + El Yelpazesi ekranını kullanır
  // (nora-sanat PekistirmeEkrani.swift #110: ters olmayan kart BolumSoruKarti)
  await expect(page.locator('[data-test="yelpaze-soru"]')).toBeVisible();
  const secenekler = page.locator('[data-test="sanatci-secenekleri"] button');
  await expect(secenekler).toHaveCount(4);
  await expect(page.locator('[data-test="sanatci-secenekleri"] .harf')).toHaveCount(0);
  // yelpaze (ad sığmazsa iki sütunlu ızgara: SoruYelpazesi `izgara`); A–D harfi yok
  await expect(page.locator('[data-test="sanatci-secenekleri"]')).toHaveClass(/sk-yelpaze/);
  const kutular = await Promise.all([0, 1, 2, 3].map((i) => secenekler.nth(i).boundingBox()));
  // tuval ekranın üçte birinden yüksek; tablo tuvalin içinde (oranı ne olursa olsun), şıkların üstünde
  const tuval = await page.locator('.sk-tuval').boundingBox();
  expect(tuval.height).toBeGreaterThan(844 / 3);
  await expect(page.locator('[data-test="soru-resim"]')).toBeVisible();
  const resim = await page.locator('[data-test="soru-resim"]').boundingBox();
  expect(resim.y).toBeGreaterThanOrEqual(tuval.y - 1);
  expect(resim.y + resim.height).toBeLessThanOrEqual(tuval.y + tuval.height + 1);
  expect(resim.y + resim.height).toBeLessThanOrEqual(Math.min(...kutular.map((k) => k.y)));
  for (const k of await secenekler.all()) await expect(k).toBeInViewport();
  await expect(page.locator('[data-test="bilmiyorum"]')).toBeInViewport({ ratio: 1 });
});

test('D7: Giotto sayfasında büyük satır "Giotto", altında tam ad', async ({ page }) => {
  await page.goto('./#/sanatci/giotto-di-bondone');
  const son = page.locator('h1 .ad-son');
  const tam = page.locator('h1 .ad-tam');
  await expect(son).toHaveText('Giotto');
  await expect(tam).toHaveText('Giotto di Bondone');
  await expect(page.locator('h1 .ad-ilk:not(.ad-tam)')).toHaveCount(0);
  const [a, b] = [await son.boundingBox(), await tam.boundingBox()];
  expect(b.y).toBeGreaterThan(a.y);
});

test('D8: sanatçı sayfasında eser adlarında ve tarihlerinde slayt notu yok', async ({ page }) => {
  await page.goto('./#/sanatci/giotto-di-bondone');
  await expect(page.locator('.eserler .eser').first()).toBeVisible();
  const yazilar = await page.locator('.eserler').allTextContents();
  expect(yazilar.join(' ')).not.toMatch(/slayt/i);
});
