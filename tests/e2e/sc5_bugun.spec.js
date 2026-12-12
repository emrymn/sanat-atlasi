// SC5 · Bugün: sağ üstte Paylaş (nora-sanat BugunPaylas.swift) ve İncele / Hayatı'nın yanında kulaklık: "Dinleyerek bak"
// (nora-sanat NoraSanat/Ekranlar/Dinle/DinleEkrani.swift)
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
  // sesler: tarayıcının sesi yok (yazı sessiz zamanlayıcıyla akar); paylaşım menüsü yok (PNG iner)
  await context.addInitScript(() => {
    window.__atlasSesYok = true;
    Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined, configurable: true });
  });
});

test("SC5: Bugün'de Paylaş Ben'in solunda, kulaklık Hayatı'nın yanında", async ({ page }) => {
  await page.goto('./');
  const kart = page.locator('[data-test="gunun-kart"]');
  const paylas = kart.locator('[data-test="bugun-paylas"]');
  const ben = kart.locator('.bugun-ben[href="#/ilerleme"]');
  await expect(paylas).toBeVisible();
  await expect(paylas).toHaveAttribute('aria-label', 'Günün tablosunu paylaş');
  const p = await paylas.boundingBox();
  const b = await ben.boundingBox();
  expect(Math.round(p.width)).toBe(44);
  expect(Math.abs(p.y - b.y)).toBeLessThan(1);
  expect(p.x + p.width).toBeLessThan(b.x);
  const dinle = kart.locator('[data-test="bugun-dinle"]');
  await expect(dinle).toBeVisible();
  await expect(dinle).toHaveAttribute('aria-label', 'Dinleyerek bak');
  const d = await dinle.boundingBox();
  const h = await kart.locator('[data-test="bugun-hayati"]').first().boundingBox();
  expect(Math.round(d.width)).toBe(48);
  expect(Math.round(d.height)).toBe(48);
  expect(d.x).toBeGreaterThan(h.x + h.width);
  expect(Math.abs(d.y + d.height / 2 - (h.y + h.height / 2))).toBeLessThan(2);
});

test('SC5: Paylaş yaprağı: Hikâye 1080×1920, Gönderi 1080×1350; Paylaş PNG verir; Kapat', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-test="bugun-paylas"]').click();
  const y = page.locator('[data-test="paylas-yaprak"]');
  await expect(y).toBeVisible();
  await expect(y.getByRole('heading', { name: 'Günün tablosunu paylaş' })).toBeVisible();
  await expect(y.getByRole('radio', { name: 'Hikâye' })).toHaveAttribute('aria-checked', 'true');
  const onizleme = y.locator('[data-test="paylas-onizleme"]');
  await expect(onizleme).toHaveAttribute('data-boy', 'hikaye', { timeout: 15000 });
  await expect.poll(() => onizleme.evaluate((i) => [i.naturalWidth, i.naturalHeight].join('×'))).toBe('1080×1920');
  // kart boş değil: tablo ve yazılar çizildi (tek renk değil)
  const renkler = await onizleme.evaluate((i) => {
    const c = document.createElement('canvas');
    c.width = 54;
    c.height = 96;
    const x = c.getContext('2d');
    x.drawImage(i, 0, 0, 54, 96);
    const v = x.getImageData(0, 0, 54, 96).data;
    const s = new Set();
    for (let k = 0; k < v.length; k += 4) s.add(`${v[k] >> 4},${v[k + 1] >> 4},${v[k + 2] >> 4}`);
    return s.size;
  });
  expect(renkler).toBeGreaterThan(20);
  await y.getByRole('radio', { name: 'Gönderi' }).click();
  await expect(y.getByRole('radio', { name: 'Gönderi' })).toHaveAttribute('aria-checked', 'true');
  await expect(onizleme).toHaveAttribute('data-boy', 'gonderi', { timeout: 15000 });
  await expect.poll(() => onizleme.evaluate((i) => [i.naturalWidth, i.naturalHeight].join('×'))).toBe('1080×1350');
  const gonder = y.locator('[data-test="paylas-gonder"]');
  await expect(gonder).toBeEnabled();
  const [indirme] = await Promise.all([page.waitForEvent('download'), gonder.click()]);
  expect(indirme.suggestedFilename()).toMatch(/^nora-sanat-\d{4}-\d{2}-\d{2}\.png$/);
  await y.getByRole('button', { name: 'Kapat' }).click();
  await expect(y).toHaveCount(0);
});

test('SC5: Dinleyerek bak: başlangıç, kelime kelime altyazı, ilerleme rayı, denetimler, bitiş', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-test="bugun-dinle"]').click();
  const dn = page.locator('[data-test="dinle-ekrani"]');
  await expect(dn).toBeVisible();
  await expect(dn).toContainText('Sesli rehber · Dinleyerek bak');
  await expect(dn.locator('[data-test="dinle-tanitim"]')).toHaveText(/(ayrıntı.* dakikalık sakin bir bakış|dakikalık yavaş bir gezinti)\.$/);
  // hız ve Sesli / Altyazı seçimi saklanır
  await dn.locator('[data-test="dinle-hiz"] button', { hasText: '2×' }).click();
  await expect(dn.locator('[data-test="dinle-hiz"] button', { hasText: '2×' })).toHaveAttribute('aria-pressed', 'true');
  await dn.locator('[data-test="dinle-sessiz"]').click();
  await expect(dn.locator('[data-test="dinle-sessiz"]')).toHaveText('Altyazı');
  expect(await page.evaluate(() => [localStorage.getItem('sanat-atlasi:dinle-hizi'), localStorage.getItem('sanat-atlasi:dinle-sessiz')])).toEqual([
    '2',
    'true',
  ]);
  const basla = dn.locator('[data-test="dinle-basla"]');
  await expect(basla).toBeEnabled({ timeout: 15000 });
  await basla.click();
  await expect(dn).toHaveAttribute('data-evre', 'anlatim');
  const altyazi = dn.locator('[data-test="dinle-altyazi"]');
  await expect(altyazi).not.toBeEmpty();
  // yazı akar: okunan kısım büyür
  await expect.poll(() => altyazi.locator('.dn-okunan').evaluate((e) => e.textContent.length), { timeout: 8000 }).toBeGreaterThan(0);
  const parcalar = await dn.locator('[data-test="dinle-ray"] > i').count();
  expect(parcalar).toBeGreaterThan(1);
  // dokununca denetimler; duraklat / oynat
  await dn.locator('[data-dn-sahne]').click({ force: true, position: { x: 195, y: 200 } });
  const oynat = dn.locator('[data-test="dinle-oynat"]');
  await expect(oynat).toBeVisible();
  await oynat.click();
  await expect(oynat).toHaveAttribute('aria-label', 'Oynat');
  await oynat.click();
  await expect(oynat).toHaveAttribute('aria-label', 'Duraklat');
  // sonraki adımlar; sonda bitiş
  const ileri = dn.locator('[data-test="dinle-ileri"]');
  // İleri'ye dokundukça denetimler açık kalır (3,5 sn)
  await expect(ileri).toBeVisible();
  for (let i = 0; i < parcalar && (await dn.getAttribute('data-evre')) !== 'bitis'; i++) await ileri.click();
  await expect(dn).toHaveAttribute('data-evre', 'bitis');
  await expect(dn.locator('[data-test="dinle-bitis"]')).toContainText('Tur tamamlandı');
  await expect(dn.locator('[data-test="dinle-ozet"]')).toHaveText(/^(\d+ ayrıntı · )?\d+ dakikalık altyazılı bakış$/);
  await dn.locator('[data-test="dinle-bitis"]').getByRole('button', { name: 'Kapat' }).click();
  await expect(dn).toHaveCount(0);
});

test('SC5: Dinleyerek bak kendi kendine ilerler ve Escape ile kapanır', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-test="bugun-dinle"]').click();
  const dn = page.locator('[data-test="dinle-ekrani"]');
  await dn.locator('[data-test="dinle-hiz"] button', { hasText: '2×' }).click();
  await dn.locator('[data-test="dinle-basla"]').click({ timeout: 15000 });
  const baslik = dn.locator('[data-test="dinle-baslik"]');
  await expect(baslik).toHaveAttribute('data-tur', 'acilis');
  // açılış (künye + not) bitince sonraki adıma kendiliğinden geçer
  await expect(baslik).not.toHaveAttribute('data-tur', 'acilis', { timeout: 40000 });
  await page.keyboard.press('Escape');
  await expect(dn).toHaveCount(0);
});
