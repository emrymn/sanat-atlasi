// SB1: Hikâyeler sekmesi (uygulamadaki Z4b–Z4h'nin site karşılığı)
import { test, expect } from '@playwright/test';
import { agiHazirla } from './ortak.js';

test.beforeEach(async ({ context }) => {
  await agiHazirla(context);
  // gerçek ses yok: çalar zamanlayıcıyla ilerler (konuşma sentezi ve kayıt beklenmez)
  await context.addInitScript(() => (window.__atlasSesYok = true));
});

test('Sekme sırası uygulamadaki gibi; Hikâyeler: vitrin, Temalar, dönem rafları', async ({ page }) => {
  await page.goto('./');
  const sekmeler = page.locator('#sekmeler a');
  await expect(sekmeler).toHaveCount(5);
  expect((await sekmeler.allTextContents()).map((t) => t.replace(/\d+/g, '').trim())).toEqual(['Bugün', 'Hikâyeler', 'Yolculuk', 'Çalış', 'Galeri']);
  await sekmeler.nth(1).click();
  await expect(page).toHaveURL(/#\/hikayeler$/);
  await expect(sekmeler.nth(1)).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-test="hk-vitrin"]')).toBeVisible();
  await expect(page.locator('[data-test="hk-dizi-kart"]')).toHaveCount(12);
  // SC4: ana ekranda dönem rafları (rafta en çok 5); bütün hikâyeler "Tümünü gör"de
  const raflar = page.locator('[data-test="hk-raf"]');
  expect(await raflar.count()).toBeGreaterThan(3);
  for (const n of await raflar.evaluateAll((l) => l.map((r) => r.querySelectorAll('[data-test="hk-kutu"]').length))) expect(n).toBeLessThanOrEqual(5);
  await page.locator('[data-test="hk-tumunu-gor"]').click();
  await expect(page).toHaveURL(/#\/hikayeler\/tumu$/);
  await expect(page.locator('.ust h1')).toHaveText('Bütün hikâyeler');
  await expect(page.locator('[data-test="hk-kutu"]')).toHaveCount(66);
  await page.locator('.ust .geri').click();
  await expect(page).toHaveURL(/#\/hikayeler$/);
  // Devam et şeridi yalnız yarım bırakılan yazı varken
  await expect(page.locator('[data-test="hk-devam"]')).toHaveCount(0);
});

test('Süzgeçler: Dönem rafları, Beğendiklerim ve Sonra oku boş/dolu', async ({ page }) => {
  await page.goto('./#/hikayeler');
  // SC4: Dönem rafları seçili gelir (uygulamadaki gibi; eski "Tümü" ve "Dönem" Tümünü gör sayfasında, raf raf)
  await expect(page.locator('[data-hk-suzgec]')).toHaveText(['Dönem rafları', 'Beğendiklerim', 'Sonra oku']);
  await expect(page.locator('[data-hk-suzgec="raflar"]')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-test="hk-raf"]').first()).toBeVisible();
  expect(await page.locator('[data-test="hk-raf"]').count()).toBeGreaterThan(3);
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

// ---------- SC4 · Hikâyeler'in ana ekranı uygulamadaki gibi (HikayelerSekmesi.swift, DonemRaflari.swift) ----------
test('SC4 · Kısa öne çıkanlar; sağ üstte arama ve Ben; önce Temalar, sonra Dönemler', async ({ page }) => {
  await page.goto('./#/hikayeler');
  await expect(page.locator('[data-test="hk-vitrin"]')).toBeVisible();
  // kapak 276 px (390×844'te güvenli alan yok); Oku düğmesi ilk ekranın üst yarısının biraz altında
  const kapak = await page.locator('.hk-vitrin-sayfa .hk-vitrin-resim').first().boundingBox();
  expect(Math.round(kapak.height)).toBe(276);
  const oku = await page.locator('[data-test="hk-vitrin-oku"]').first().boundingBox();
  expect(oku.y + oku.height).toBeLessThan(470);
  // Temalar başlığı ilk ekranda
  const temalar = page.locator('[data-test="hk-diziler"]');
  await expect(temalar.locator('h2')).toHaveText('Temalar');
  await expect(temalar.locator('.hk-bolum-bas span')).toHaveText('12 tema');
  expect((await temalar.locator('h2').boundingBox()).y).toBeLessThan(600);
  // sıra: vitrin → Temalar → Dönemler
  const sira = await page.evaluate(() => ['hk-vitrin', 'hk-diziler', 'hk-butun'].map((t) => document.querySelector(`[data-test="${t}"]`).getBoundingClientRect().top));
  expect(sira).toEqual([...sira].sort((a, b) => a - b));
  await expect(page.locator('[data-test="hk-butun"] h2')).toHaveText('Dönemler');
  // sağ üstte arama ve Ben: 44 px, başlıkla aynı satırda
  const ust = page.locator('.hk-ana-ust');
  const ara = ust.locator('[data-test="hk-ara"]');
  const ben = ust.locator('[data-test="hk-ben"]');
  for (const b of [ara, ben]) {
    const k = await b.boundingBox();
    expect(Math.round(k.width)).toBe(44);
    expect(k.x + k.width).toBeGreaterThan(300);
  }
  await expect(ben).toHaveAttribute('href', '#/ilerleme');
  // arama: yazı ya da sanatçı adıyla süzer; önce tema bölümleri
  await ara.click();
  const sorgu = page.locator('[data-test="hk-sorgu"]');
  await expect(sorgu).toBeFocused();
  await sorgu.fill('vermeer');
  await expect(page.locator('[data-test="hk-arama-satir"]').first()).toContainText('Vermeer');
  await sorgu.fill('qqqzz');
  await expect(page.locator('[data-test="hk-arama-bos"]')).toHaveText('Bu aramayla yazı yok.');
  await sorgu.fill('vermeer');
  await page.locator('[data-test="hk-arama-satir"]').first().click();
  await expect(page).toHaveURL(/#\/(hikaye|dizi)\//);
});

test('SC4 · Dönem rafı: başlık ve alt yazı, en çok 5 kutu, "Tümünü göster" rafın sayfasını açar; "Bu dönemin teması" köprüsü', async ({ page }) => {
  await page.goto('./#/hikayeler');
  const raf = page.locator('[data-test="hk-raf"]').first();
  await expect(raf.locator('h3')).toHaveText('Gotik ve Erken Rönesans');
  await expect(raf.locator('.hk-raf-bas small')).toHaveText('İtalyan fresklerinden perspektifin doğuşuna');
  const kopru = page.locator('[data-test="hk-tema-kopru"]').first();
  await expect(kopru).toContainText(/^Bu dönemin teması · /);
  const tumu = page.locator('[data-test="hk-raf-tumu"]').first();
  const rafId = await tumu.evaluate((a) => a.closest('[data-raf]').dataset.raf);
  const ad = await tumu.evaluate((a) => a.closest('[data-raf]').querySelector('h3').textContent);
  await tumu.click();
  await expect(page).toHaveURL(new RegExp(`#/hikayeler/raf/${rafId}$`));
  await expect(page.locator('.ust h1')).toHaveText(ad);
  expect(await page.locator('[data-test="hk-kutu"]').count()).toBeGreaterThan(5);
  await page.locator('.ust .geri').click();
  await expect(page).toHaveURL(/#\/hikayeler$/);
  await kopru.click();
  await expect(page).toHaveURL(/#\/dizi\/[^/]+\/[^/]+$/);
});
