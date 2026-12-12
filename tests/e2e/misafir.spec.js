// SA0: yeni ziyaretçiye sahibinin başlangıç konuları (data/baslangic_ilerleme.json) uygulanmaz: bütün konular açık başlar.
// Otomasyon tarayıcısı normalde eski davranışla açılır; burada misafir kipi zorlanır (window.__atlasMisafir).
import { test, expect } from '@playwright/test';
import { agiHazirla, ilerleme } from './ortak.js';

async function misafir(context) {
  await agiHazirla(context);
  await context.addInitScript(() => (window.__atlasMisafir = true));
}

test('yeni ziyaretçi: soru yok, bütün konular açık', async ({ page, context }) => {
  await misafir(context);
  await page.goto('./');
  await page.waitForFunction(() => window.__atlas && window.__atlas.ilerleme);
  const hepsi = await page.evaluate(() => window.__atlas.konular.map((x) => x.no).sort((a, b) => a - b));
  await expect.poll(async () => (await ilerleme(page))?.islenen).toEqual(hepsi);
  await page.goto('./#/ilerleme');
  await expect(page.locator('[data-test="siradaki-konu"]')).toContainText('Bütün konular işlendi');
  await page.waitForTimeout(600);
  await page.screenshot({ path: test.info().outputPath('misafir-ben.png') });
});

test('kaydı olan tarayıcıya dokunulmaz', async ({ page, context }) => {
  await misafir(context);
  await context.addInitScript(() => {
    if (!localStorage.getItem('sanat-atlasi:ilerleme')) localStorage.setItem('sanat-atlasi:ilerleme', JSON.stringify({ islenen: [1, 2], skorlar: {} }));
  });
  await page.goto('./');
  await page.waitForFunction(() => window.__atlas && window.__atlas.ilerleme);
  expect((await ilerleme(page)).islenen).toEqual([1, 2]);
});
