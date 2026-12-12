// Tasarım yardımcıları: akım renkleri, kontrast, yüzyıl aralığı, ince çizgi SVG ikonlar.

// WCAG göreli parlaklık ve kontrast oranı
function parlaklik(hex) {
  const h = hex.replace('#', '');
  const c = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function kontrast(a, b) {
  const [x, y] = [parlaklik(a), parlaklik(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// Akım rengi metinde yalnızca zemine karşı kontrast yeterliyse (≥ 4.5) kullanılır
export function metinRengi(renk, zemin) {
  return renk && zemin && kontrast(renk, zemin) >= 4.5 ? renk : null;
}

// Yıl → yüzyıl numarası (MÖ için negatif): 1305 → 14, 1300 → 13, -450 → -5
export function yuzyil(yil) {
  return yil > 0 ? Math.floor((yil - 1) / 100) + 1 : -(Math.floor(-yil / 100) + 1);
}

// 14 → "XIV" (yüzyıllar için yeter: 1–39)
export function roma(n) {
  return 'X'.repeat(Math.floor(n / 10)) + ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10];
}

function yuzyilYaz(y, r) {
  const n = Math.abs(y);
  const yazi = r ? roma(n) : `${n}.`;
  return y < 0 ? `MÖ ${yazi}` : yazi;
}

// "13.–14. yüzyıl" ya da "15. yüzyıl"; roma: true → "XIII–XIV. yüzyıl", "XV. yüzyıl"
export function yuzyilAraligi(bas, son, { roma: r = false } = {}) {
  if (bas == null && son == null) return '';
  const a = yuzyil(bas ?? son);
  const b = yuzyil(son ?? bas);
  const nokta = r ? '.' : '';
  return a === b ? `${yuzyilYaz(a, r)}${nokta} yüzyıl` : `${yuzyilYaz(a, r)}–${yuzyilYaz(b, r)}${nokta} yüzyıl`;
}

// Bir akımın sanatçılarından yüzyıl aralığı (çalışma hayatı: doğum + 20 … ölüm)
export function akimYuzyillari(uyeler, secenek) {
  const bas = uyeler.map((s) => (s.dogum != null ? s.dogum + 20 : s.olum != null ? s.olum - 30 : null)).filter((x) => x != null);
  const son = uyeler.map((s) => s.olum ?? (s.dogum != null ? s.dogum + 60 : null)).filter((x) => x != null);
  if (!bas.length) return '';
  return yuzyilAraligi(Math.min(...bas), Math.max(...son), secenek);
}

const YOLLAR = {
  // Pigment düğmeleri (1.80.0): simgeler anlam taşır. Fırça = alıştırma (Çalış), portre çerçevesi = sanatçı,
  // sütun = akım, mühür = yedek, kum saati = geri yükleme
  firca: '<path d="M20 4l-9 9"/><path d="M11 13c-2.2-.6-4.6.8-5 3.2-.2 1.4-.9 2.4-2.5 3 3.4 1.2 8.3.3 9-3.4.2-1-.4-2.1-1.500-2.800z"/>',
  portre: '<rect x="5" y="3" width="14" height="18" rx="1"/><circle cx="12" cy="10" r="2.5"/><path d="M8 18c.6-2.400 2.200-3.600 4-3.600s3.400 1.200 4 3.600"/>',
  sutun: '<path d="M5.500 4.500h13M7 4.500V7h10V4.500M9 7v10M12 7v10M15 7v10M7 19.500V17h10v2.500M5.500 19.500h13"/>',
  muhur: '<circle cx="12" cy="9.500" r="5.500"/><path d="M9 14.200 7.500 21l4.500-2.500 4.500 2.500-1.500-6.800"/>',
  'kum-saati': '<path d="M7 3.500h10M7 20.500h10M8 3.500c0 4 4 5.500 4 8.500s-4 4.500-4 8.500M16 3.500c0 4-4 5.500-4 8.500s4 4.500 4 8.500"/>',
  geri: '<path d="m15 18-6-6 6-6"/>',
  ileri: '<path d="m9 18 6-6-6-6"/>',
  asagi: '<path d="m6 9 6 6 6-6"/>',
  in: '<path d="M12 4v15"/><path d="m6 13 6 6 6-6"/>',
  cik: '<path d="M12 20V5"/><path d="m6 11 6-6 6 6"/>',
  'karsilastir-ok': '<path d="M4 12h16"/><path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/>',
  kapat: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  dogru: '<path d="M20 6 9 17l-5-5"/>',
  yanlis: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  kilit: '<rect x="5.5" y="10.5" width="13" height="9" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  buyut: '<path d="M14 5h5v5M10 19H5v-5M19 5l-6 6M5 19l6-6"/>',
  izgara: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
  karsilastir: '<rect x="3" y="4" width="7.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="7.5" height="16" rx="1.5"/>',
  ara: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  arti: '<path d="M12 5v14M5 12h14"/>',
  karistir: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>',
  eksi: '<path d="M5 12h14"/>',
  daha: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
  // SB3: cevap yaprağında "Sonraki"nin üstündeki ilk ipucu
  ampul: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  isaret: '<path d="M6.5 4h11a1 1 0 0 1 1 1v15l-6.5-4-6.5 4V5a1 1 0 0 1 1-1z"/>',
  kitap:'<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
  // sekme çubuğu (tasarım A mockup'larındaki çizgi ikonlar)
  bugun:
    '<path d="M12 2v8"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="m8 6 4-4 4 4"/><path d="M16 18a4 4 0 0 0-8 0"/>',
  gozat: '<path d="M3 22h18"/><path d="M6 18v-7"/><path d="M10 18v-7"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M12 2l8 5H4z"/>',
  pekistir:
    '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M22 12.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/><path d="M22 17.65l-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/>',
  ilerleme: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  // sekme çubuğu (İş 171, Tasarım B çizimi): çerçeve, patika, galeri duvarı, kart destesi
  kemer: '<path d="M5 21V11a7 7 0 0 1 14 0v10"/><path d="M3 21h18"/><path d="M9.5 21v-9.5a2.5 2.5 0 0 1 5 0V21"/>',
  'zaman-cizgi': '<path d="M3 12h18M7 8v8M12 6v12M17 8v8"/>',
  kalp: '<path d="M12 20s-7-4.3-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.5c0 5.2-7 9.500-7 9.500z"/>',
  // SB1 · Hikâyeler sekmesi: açık kitap (uygulamadaki Simge.hikayeler gibi) ve çaların simgeleri
  'sekme-hikayeler': '<path d="M12 6.5C10.3 5.2 7.9 4.6 4 4.7v13.6c3.9-.1 6.3.5 8 1.8 1.7-1.3 4.1-1.9 8-1.8V4.7c-3.9-.1-6.3.5-8 1.8z"/><path d="M12 6.5v13.6"/>',
  kulaklik: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.5"/>',
  oynat: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  duraklat: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3"/>',
  paylas: '<path d="M12 3.5v11"/><path d="m8 7.5 4-4 4 4"/><path d="M6 11.5H5v8.5h14v-8.5h-1"/>',
  // SB2: çalar denetimleri
  'geri-15': '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4 4v4h4"/><text x="12" y="15.6" text-anchor="middle" font-size="7.6" font-weight="700" font-family="system-ui, sans-serif" fill="currentColor" stroke="none">15</text>',
  'ileri-15': '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M20 4v4h-4"/><text x="12" y="15.6" text-anchor="middle" font-size="7.6" font-weight="700" font-family="system-ui, sans-serif" fill="currentColor" stroke="none">15</text>',
  'onceki-bolum': '<path d="M6 5.5v13"/><path d="M18.5 5.5v13L9 12z" fill="currentColor"/>',
  'sonraki-bolum': '<path d="M18 5.5v13"/><path d="M5.5 5.5v13L15 12z" fill="currentColor"/>',
  liste: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.5" cy="6.5" r="0.9" fill="currentColor"/><circle cx="4.5" cy="12" r="0.9" fill="currentColor"/><circle cx="4.5" cy="17.5" r="0.9" fill="currentColor"/>',
  metin: '<path d="M4 6h16M4 10.5h16M4 15h16M4 19.5h10"/>',
  yukari: '<path d="m6 15 6-6 6 6"/>',
  'sekme-bugun': '<rect x="4" y="3.5" width="16" height="17" rx="1.5"/><rect x="7.5" y="7" width="9" height="10"/>',
  'sekme-harita': '<path d="M6 20c0-4 12-4 12-8s-12-4-12-8"/><circle cx="6" cy="20" r="1.4"/><circle cx="6" cy="4" r="1.4"/>',
  'sekme-gozat': '<rect x="3.5" y="4" width="7.5" height="9"/><rect x="13.5" y="4" width="7" height="5.5"/><rect x="13.5" y="12" width="7" height="8"/><rect x="3.5" y="15.5" width="7.5" height="4.5"/>',
  'sekme-pekistir': '<rect x="7" y="4" width="12" height="16" rx="1.5"/><path d="M7 7.5 4 8.3l2.6 10.7"/>',
  // SC4: Hikâyeler'in üstündeki "Ben" (uygulamadaki HikayeIkon .ben)
  ben: '<circle cx="12" cy="8.2" r="3.6"/><path d="M5.5 19.5c.8-3.6 3.3-5.3 6.5-5.3s5.7 1.7 6.5 5.3"/>',
  'sekme-ilerleme': '<rect x="5" y="4" width="14" height="17" rx="1.5"/><path d="M8.5 2.5v3M12 2.5v3M15.5 2.5v3"/><path d="M8 16c1.4-3.2 2.8-3.2 3.8 0s2.6 1.2 4.2-3"/>',
  // yolculuk haritası: katlanmış harita ve üstünde yol
  harita: '<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5"/><path d="M15 6.5V20"/>',
  gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
  ay: '<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/>',
  // telefonu çevirince tablonun oynaması (hareket izni)
  hareket: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M11 18h2"/><path d="M4.5 8.5a7.5 7.5 0 0 0 0 7"/><path d="M19.5 8.5a7.5 7.5 0 0 1 0 7"/>',
  ayarlar:
    '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
};

// İnce çizgi ikon (dekoratif; erişilebilir ad düğmede verilir)
export function ikon(ad, boyut = 20, kalinlik = 1.6) {
  return `<svg class="ikon" width="${boyut}" height="${boyut}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${kalinlik}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${YOLLAR[ad] || ''}</svg>`;
}

// Pigment diski (1.80.0): düğmenin solundaki boya hokkası. renk: lapis | okra | sinoper | malakit | umbra
export function pgDisk(ad, renk = 'umbra', boyut = 18) {
  return `<span class="pg-disk pg-${renk}" aria-hidden="true">${ikon(ad, boyut, 1.6)}</span>`;
}
