// SB2: tam ekran hikâye çaları, küçük çalar, "Sıradaki · Burada dur" ve hikâye köprüleri (uygulamadaki Z4e, Z4f, Z4i, B2)
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
  // gerçek ses yok: çalar zamanlayıcıyla ilerler
  await context.addInitScript(() => (window.__atlasSesYok = true));
});

const tam = (page) => page.locator('[data-test="hk-tam-calar"]');
const gecen = async (page) => {
  const t = (await page.locator('[data-htc-gecen]').textContent()).split(':').map(Number);
  return t[0] * 60 + t[1];
};
// ilerleme çubuğunu sürükleyip bırakmak (0–1000)
const ilerlemeyeGit = (page, deger) =>
  page.locator('[data-htc-aralik]').evaluate((el, v) => {
    el.value = String(v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, deger);

test('Tam ekran çalar: altyazı, hız, ±15 sn, bölümler; küçülünce alttaki küçük çalar ve ✕', async ({ page }) => {
  await page.goto('./#/hikayeler');
  await page.locator('[data-test="hk-vitrin-dinle"]').first().click();
  await expect(tam(page)).toBeVisible();
  await expect(page).toHaveURL(/#\/hikayeler$/); // bulunulan yerde açılır
  // altyazıda okunan cümle, söylenen kısmı renkli
  await expect(page.locator('[data-htc-soz] .htc-okunan')).not.toBeEmpty({ timeout: 8000 });
  // hız 1× → 1,5× → 2× → 1×
  const hiz = page.locator('[data-test="hk-tam-hiz"]');
  await expect(hiz).toContainText('1×');
  await hiz.click();
  await expect(hiz).toContainText('1,5×');
  await hiz.click();
  await expect(hiz).toContainText('2×');
  await hiz.click();
  await expect(hiz).toContainText('1×');
  // +15 / −15
  const once = await gecen(page);
  await page.locator('[data-test="hk-tam-ileri"]').click();
  await expect.poll(() => gecen(page)).toBeGreaterThanOrEqual(once + 14);
  await page.locator('[data-test="hk-tam-geri"]').click();
  await expect.poll(() => gecen(page)).toBeLessThan(once + 14);
  // Bölümler: üçüncü bölüme
  await page.locator('[data-test="hk-tam-bolumler"]').click();
  const yaprak = page.locator('[data-test="hk-bolumler"]');
  await expect(yaprak).toBeVisible();
  await yaprak.locator('[data-htc-bolum-git]').nth(2).click();
  await expect(yaprak).toBeHidden();
  await expect.poll(() => gecen(page)).toBeGreaterThan(60);
  // resme dokununca denetimler gizlenir, yeniden dokununca açılır
  await page.locator('[data-htc-bosluk]').click();
  await expect(tam(page)).toHaveClass(/sade/);
  await page.locator('[data-htc-bosluk]').click();
  await expect(tam(page)).not.toHaveClass(/sade/);
  // küçült: küçük çalar sekme çubuğunun üstünde, öbür sekmede de
  await page.locator('[data-test="hk-tam-kucult"]').click();
  await expect(tam(page)).toHaveCount(0);
  const mini = page.locator('[data-test="hk-mini"]');
  await expect(mini).toBeVisible();
  await page.locator('#sekmeler a').nth(4).click();
  await expect(mini).toBeVisible();
  // dokununca tam ekran
  await mini.locator('[data-mini-ac]').click();
  await expect(tam(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tam(page)).toHaveCount(0);
  // ✕: çalar kapanır
  await page.locator('[data-test="hk-mini-kapat"]').click();
  await expect(mini).toBeHidden();
});

test('Yazının son 15 saniyesinde "Sıradaki · Burada dur"', async ({ page }) => {
  await page.goto('./#/hikayeler');
  await page.locator('[data-test="hk-vitrin-dinle"]').first().click();
  await expect(tam(page)).toBeVisible();
  const baslik = await page.locator('.htc-baslik b').textContent();
  const son = page.locator('[data-htc-son]');
  await expect(son).toBeHidden();
  // Burada dur: soru kalkar, yazı bitince sıradakine geçilmez
  await ilerlemeyeGit(page, 996);
  await expect(son).toBeVisible();
  await expect(son).toContainText('Sıradaki');
  await page.locator('[data-test="hk-son-burada-dur"]').click();
  await expect(son).toBeHidden();
  await page.locator('[data-test="hk-tam-hiz"]').click();
  await page.locator('[data-test="hk-tam-hiz"]').click(); // 2×
  await expect(page.locator('[data-test="hk-tam-oynat"]')).toHaveAttribute('aria-label', 'Oynat', { timeout: 15_000 });
  await page.waitForTimeout(2600);
  await expect(page.locator('.htc-baslik b')).toHaveText(baslik);
  // "Burada dur" yalnız o dinlemeyi etkiler: çalar kapanıp yeniden açılınca soru yine çıkar; "Sıradaki" hemen geçer
  await page.locator('[data-test="hk-tam-kucult"]').click();
  await page.locator('[data-test="hk-mini-kapat"]').click();
  await page.locator('[data-test="hk-vitrin-dinle"]').first().click();
  await expect(tam(page)).toBeVisible();
  await ilerlemeyeGit(page, 996);
  await expect(son).toBeVisible();
  await page.locator('[data-test="hk-son-siradaki"]').click();
  await expect(page.locator('.htc-baslik b')).not.toHaveText(baslik);
  await expect(tam(page)).toBeVisible();
});

test('Köprüler: sanatçı sayfasında hikâye kartı ve "Temalarda"; okuma sonunda "Galeride"', async ({ page }) => {
  await page.goto('./#/sanatci/michelangelo');
  const kart = page.locator('[data-test="hk-kopru-kart"]');
  await expect(kart).toBeVisible();
  await expect(kart).toContainText('Michelangelo');
  await expect(page.locator('[data-test="hk-kopru-bolum"]').first()).toBeVisible();
  await expect(page.locator('[data-test="hk-kopru-diziler"]')).toContainText('Temalarda');
  // Hikâyeyi dinle (SC6): tam ekran bulunulan yerde
  await expect(kart.locator('[data-test="hk-kopru-dinle"]')).toHaveText(/^Hikâyeyi dinle · \d+ dk$/);
  await kart.locator('[data-test="hk-kopru-dinle"]').click();
  await expect(tam(page)).toBeVisible();
  await expect(page).toHaveURL(/#\/sanatci\/michelangelo$/);
  await page.locator('[data-test="hk-tam-kucult"]').click();
  // Oku: yazı açılır; sonunda Galeride → sanatçı sayfası
  await kart.locator('[data-test="hk-kopru-oku"]').click();
  await expect(page).toHaveURL(/#\/hikaye\/michelangelo$/);
  // dinlenen yazının okumasında küçük çalar yok (yazının içindeki çalar var)
  await expect(page.locator('[data-test="hk-mini"]')).toBeHidden();
  await expect(page.locator('[data-test="hk-ic-calar"]')).toBeVisible();
  const galeride = page.locator('[data-test="hk-galeride-sanatci"]');
  await galeride.scrollIntoViewIfNeeded();
  await galeride.click();
  await expect(page).toHaveURL(/#\/sanatci\/michelangelo$/);
});

test('Köprüler: Yolculuk durak penceresinde hikâyeler şeridi, Bugün’de günün sanatçısının hikâyesi', async ({ page }) => {
  await page.goto('./#/harita');
  await page.locator('[data-test="harita-durak"]').first().click();
  const serit = page.locator('[data-test="hk-kopru-serit"]');
  await expect(serit).toBeVisible();
  await serit.locator('[data-test="hk-serit-kutu"]').first().click();
  await expect(page).toHaveURL(/#\/hikaye\/[^/]+$/);
  await expect(page.locator('[data-test="hk-okuma"]')).toBeVisible();

  await page.goto('./');
  const son = page.locator('[data-test="yur-son"]');
  if (await son.count()) {
    // Günün sanatçısı tarihe bağlı; hikâyesi olmayan günde yer tutucu boş kalır. Yer tutucu dolunca, sanatçının
    // hikâyesi olup olmadığı sitenin kendi çözücüsüyle (hikayeleriCoz) okunur ve kart ona göre beklenir.
    const yer = son.locator('[data-hk-kopru="kart"]');
    await expect(yer).toHaveAttribute('data-dolu', '1');
    const sid = await yer.getAttribute('data-sid');
    const varMi = await page.evaluate(async (sid) => {
      const H = await import('./js/hikayeler.js');
      const ham = await (await fetch('data/sanatci_hikayeleri.json')).json();
      return H.hikayeleriCoz(ham).some((h) => h.id === sid);
    }, sid);
    await expect(son.locator('[data-test="hk-kopru-kart"]')).toHaveCount(varMi ? 1 : 0);
  }
});
