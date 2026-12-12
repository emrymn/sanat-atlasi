// SC5 · Bugün'ün "Paylaş" kartı (saf geometri birim testli; çizim canvas'a). Uygulamadaki karşılığı:
// nora-sanat NoraSanat/Ekranlar/Bugun/BugunPaylas.swift (PaylasKartiGorunumu, ölçüler) ve
// Paketler/NoraCekirdek/Sources/NoraCekirdek/Bugun/PaylasKarti.swift (kapak yerleşimi, ayrıntı çerçevesi, kare kırpım).
// Tasarım: nora-sanat dalı neon/paylas-karti-tasarim, Yön 4 "Perde ve ayrıntı" (tasarim/paylas-karti/yon-4.html; CSS
// pikseli = kart pikseli). Renkler çağıranın verdiği tema değişkenlerinden (--bg, --surface, --ink, --ink-2, --ink-3,
// --pirinc). Kenardan kenara tablo altta zemine erir; akım, eserin adı, sanatçı · yıl, cam not kartı (solda ayrıntının
// kare kırpımı) ve imza "Sanat Atlası · atlas.noracloud.ai".

// İki boy (piksel): Instagram hikâyesi (varsayılan) ve gönderi / mesaj
export const BOYLAR = {
  hikaye: { w: 1080, h: 1920, kapakH: 1030 },
  gonderi: { w: 1080, h: 1350, kapakH: 756 },
};
// Odak kapağın bu noktasına gelir (yatayda orta, dikeyde biraz yukarıda: alt kenar zemine erir)
export const HEDEF = { x: 0.5, y: 0.42 };
// Kapağın görünen payı: ayrıntı çerçevesi bunun içinde kalmalı
export const GORUNUR_ALT = 0.93;

// Yürüyüşün kırpımı [x, y, w, h] (0–1); geçersizse bütün tablo
export function kirpim(kirp) {
  const r = Array.isArray(kirp) ? kirp : [];
  if (r.length === 4 && r.every((v) => Number.isFinite(v) && v >= 0 && v <= 1) && r[2] > 0 && r[3] > 0)
    return { x: r[0], y: r[1], w: Math.min(r[2], 1 - r[0]), h: Math.min(r[3], 1 - r[1]) };
  return { x: 0, y: 0, w: 1, h: 1 };
}

// Tablonun kutudaki dikdörtgeni: tablo kırpımı kaplar, odak kutunun `hedef` noktasına gelir; kırpımın dışı görünmez
export function yerlesim(resim, kirp, kutu, odak, hedef = HEDEF) {
  if (!(resim.w > 0 && resim.h > 0 && kutu.w > 0 && kutu.h > 0)) return { x: 0, y: 0, w: 0, h: 0 };
  const b = { x: kirp.x * resim.w, y: kirp.y * resim.h, w: Math.max(1e-9, kirp.w * resim.w), h: Math.max(1e-9, kirp.h * resim.h) };
  const s = Math.max(kutu.w / b.w, kutu.h / b.h);
  const sinirla = (v, enAz, enCok) => Math.min(enCok, Math.max(enAz, v));
  const x = sinirla(kutu.w * hedef.x - odak.x * resim.w * s, kutu.w - (b.x + b.w) * s, -b.x * s);
  const y = sinirla(kutu.h * hedef.y - odak.y * resim.h * s, kutu.h - (b.y + b.h) * s, -b.y * s);
  return { x, y, w: resim.w * s, h: resim.h * s };
}

// Tablonun 0–1 kesirleriyle bir alan → tablonun `yerlesim` ile çizildiği kutudaki dikdörtgen
export const alan = (a, y) => ({ x: y.x + a.x * y.w, y: y.y + a.y * y.h, w: a.w * y.w, h: a.h * y.h });

const icinde = (d, c) => c.x >= d.x && c.y >= d.y && c.x + c.w <= d.x + d.w && c.y + c.h <= d.y + d.h;

// Kartın kapağı: tablo odakla kırpımı kaplar. Ayrıntı görünen paya sığmıyorsa odak ayrıntının ortasına alınır; o da
// sığdırmıyorsa çerçeve çizilmez (cerceve: null)
export function kapak(resim, kirp, odak, nokta, boy) {
  const k = kirpim(kirp);
  const B = BOYLAR[boy];
  const kutu = { w: B.w, h: B.kapakH };
  const gorunur = { x: -0.5, y: -0.5, w: kutu.w + 1, h: kutu.h * GORUNUR_ALT + 1 };
  const dene = (o) => {
    const y = yerlesim(resim, k, kutu, o);
    const c = nokta ? alan(nokta, y) : null;
    return { resim: y, cerceve: c && icinde(gorunur, c) ? c : null };
  };
  const ilk = dene(odak);
  if (!nokta || ilk.cerceve) return ilk;
  return dene({ x: nokta.x + nokta.w / 2, y: nokta.y + nokta.h / 2 });
}

// Not kartındaki kare kırpım (tablonun pikseliyle): ayrıntının ortasında, ayrıntıyı payla içine alan kare
export function kareKirpim(a, resim, pay = 0.06) {
  if (!(resim.w > 0 && resim.h > 0)) return { x: 0, y: 0, w: 0, h: 0 };
  const w = a.w * resim.w;
  const h = a.h * resim.h;
  const kenar = Math.min(Math.max(w, h) * (1 + 2 * pay), resim.w, resim.h);
  const mx = (a.x + a.w / 2) * resim.w;
  const my = (a.y + a.h / 2) * resim.h;
  const x = Math.min(resim.w - kenar, Math.max(0, mx - kenar / 2));
  const y = Math.min(resim.h - kenar, Math.max(0, my - kenar / 2));
  return { x, y, w: kenar, h: kenar };
}

// "Vincent van Gogh · 1889"
export const sanatciYil = (sanatci, yil) => [sanatci, yil == null ? null : String(yil)].filter((x) => x).join(' · ');
// Paylaşılan dosyanın adı
export const dosyaAdi = (tarih) => `nora-sanat-${tarih}.png`;
// Yürüyüşte o an açık olan nokta: adım 0 kapak, 1 künye, 2… noktalar; değilse ilk nokta
export function noktaSirasi(adim, noktaSayisi) {
  if (!(noktaSayisi > 0)) return null;
  const i = adim - 2;
  return i >= 0 && i < noktaSayisi ? i : 0;
}

// ---------- çizim ----------

// "#rrggbb" ya da "rgb(…)" → [r, g, b]
export function rgb(renk) {
  const s = String(renk || '').trim();
  const h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s);
  if (h) {
    const t = h[1].length === 3 ? [...h[1]].map((c) => c + c).join('') : h[1];
    return [0, 2, 4].map((i) => parseInt(t.slice(i, i + 2), 16));
  }
  const m = s.match(/[\d.]+/g);
  return m && m.length >= 3 ? m.slice(0, 3).map(Number) : [0, 0, 0];
}
const rgba = (c, a) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

// Metni genişliğe sığan satırlara böler (en çok `enCok` satır; taşarsa son satır "…" ile biter)
export function satirlar(ctx, metin, genislik, enCok = Infinity) {
  const kelimeler = String(metin || '')
    .split(/\s+/)
    .filter(Boolean);
  const l = [];
  let s = '';
  for (const k of kelimeler) {
    const aday = s ? `${s} ${k}` : k;
    if (!s || ctx.measureText(aday).width <= genislik) s = aday;
    else {
      l.push(s);
      s = k;
    }
  }
  if (s) l.push(s);
  if (l.length <= enCok) return l;
  const kes = l.slice(0, enCok);
  let son = kes[enCok - 1];
  while (son && ctx.measureText(`${son}…`).width > genislik) son = son.replace(/\s*\S+$/, '');
  kes[enCok - 1] = `${son}…`;
  return kes;
}

function yuvarlak(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

// Büyüteç (not kartındaki kırpımın köşesi): 22/18 px, çizgi
function buyutec(ctx, cx, cy, boy, renk) {
  const r = boy * 0.34;
  ctx.save();
  ctx.strokeStyle = renk;
  ctx.lineWidth = boy * 0.11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx - boy * 0.08, cy - boy * 0.08, r, 0, Math.PI * 2);
  ctx.moveTo(cx - boy * 0.08 + r * 0.72, cy - boy * 0.08 + r * 0.72);
  ctx.lineTo(cx + boy * 0.4, cy + boy * 0.4);
  ctx.stroke();
  ctx.restore();
}

// Kartı çizer. m: { tablo (yüklenmiş <img>/ImageBitmap; doğal boyuyla), akim, eser, sanatciYil, nokta ({ad, metin, x, y,
// w, h} | null), odak ({x, y} 0–1), kirp }. r: { zemin, yuzey, murekkep, murekkep2, murekkep3, pirinc, koyu (Gece mi) }.
// y: { serif, sans, okuma } yazı aileleri.
export function ciz(ctx, m, boy, r, y) {
  const B = BOYLAR[boy];
  const hikaye = boy === 'hikaye';
  const { w: W, h: H } = B;
  const zemin = rgb(r.zemin);
  const ink = rgb(r.murekkep);
  const pirinc = rgb(r.pirinc);
  // tablonun üstündeki öğeler (hap, çerçeve, büyüteç) iki temada da koyu zemin + açık yazı
  const koyu = r.koyu ? zemin : ink;
  const acik = r.koyu ? ink : zemin;
  const yazi = (aile, boyut, agirlik = 400) => `${agirlik} ${boyut}px ${aile}`;

  // zemin, doku (6 px aralıkla 1 px noktalar, mürekkep %3,5), sağ altta pirinç hale
  ctx.fillStyle = rgba(zemin, 1);
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = rgba(ink, 0.035);
  for (let yy = 3; yy < H; yy += 6) for (let xx = 3; xx < W; xx += 6) ctx.fillRect(xx - 0.5, yy - 0.5, 1, 1);
  ctx.save();
  ctx.globalCompositeOperation = r.koyu ? 'source-over' : 'multiply';
  ctx.translate(0.96 * W, H);
  ctx.scale(1, (0.42 * H) / (0.95 * W));
  const hale = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.95 * W);
  hale.addColorStop(0, rgba(pirinc, r.koyu ? 0.24 : 0.18));
  hale.addColorStop(0.48, rgba(pirinc, r.koyu ? 0.07 : 0.05));
  hale.addColorStop(0.82, rgba(pirinc, 0));
  ctx.fillStyle = hale;
  ctx.fillRect(-W, -2 * W, 2 * W, 2 * W);
  ctx.restore();

  // kapak: tablo, ayrıntının çerçevesi, alt kenarı zemine eriyen perde
  const tw = m.tablo.naturalWidth || m.tablo.width;
  const th = m.tablo.naturalHeight || m.tablo.height;
  const k = kapak({ w: tw, h: th }, m.kirp, m.odak, m.nokta, boy);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, B.kapakH);
  ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(m.tablo, k.resim.x, k.resim.y, k.resim.w, k.resim.h);
  if (k.cerceve) {
    const c = k.cerceve;
    const kose = Math.min(22, Math.min(c.w, c.h) / 4);
    ctx.save();
    ctx.shadowColor = rgba(koyu, 0.32);
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.strokeStyle = rgba(koyu, 0.34);
    ctx.lineWidth = 2;
    yuvarlak(ctx, c.x - 1, c.y - 1, c.w + 2, c.h + 2, kose + 2);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = rgba(acik, 0.88);
    ctx.lineWidth = 2.5;
    yuvarlak(ctx, c.x + 1.25, c.y + 1.25, c.w - 2.5, c.h - 2.5, kose);
    ctx.stroke();
  }
  const perde = ctx.createLinearGradient(0, 0, 0, B.kapakH);
  const duraklar = hikaye
    ? [
        [0, koyu, r.koyu ? 0.44 : 0.24],
        [0.18, zemin, 0],
        [0.66, zemin, 0],
        [0.8, zemin, 0.32],
        [0.93, zemin, 0.86],
        [1, zemin, 1],
      ]
    : [
        [0, koyu, r.koyu ? 0.44 : 0.24],
        [0.2, zemin, 0],
        [0.64, zemin, 0],
        [0.78, zemin, 0.36],
        [0.92, zemin, 0.88],
        [1, zemin, 1],
      ];
  for (const [d, c, a] of duraklar) perde.addColorStop(d, rgba(c, a));
  ctx.fillStyle = perde;
  ctx.fillRect(0, 0, W, B.kapakH);
  ctx.restore();

  // içerik: üstte hap; altta (alttan yukarı) imza, not kartı, sanatçı · yıl, eserin adı, akım
  const sol = 72;
  const genislik = W - 2 * sol;
  const ust = hikaye ? 232 : 54;
  let alt = H - (hikaye ? 204 : 74);

  // hap "Günün tablosu"
  ctx.font = yazi(y.sans, hikaye ? 26 : 23, 600);
  const hapYazi = 'Günün tablosu';
  const px = hikaye ? 24 : 20;
  const py = hikaye ? 12 : 10;
  const hapYaziH = hikaye ? 31 : 28;
  const hapW = px * 2 + 10 + 11 + ctx.measureText(hapYazi).width;
  const hapH = py * 2 + hapYaziH;
  yuvarlak(ctx, sol, ust, hapW, hapH, hapH / 2);
  ctx.fillStyle = rgba(koyu, 0.46);
  ctx.fill();
  ctx.strokeStyle = rgba(acik, 0.22);
  ctx.lineWidth = 1;
  yuvarlak(ctx, sol + 0.5, ust + 0.5, hapW - 1, hapH - 1, hapH / 2);
  ctx.stroke();
  ctx.fillStyle = rgba(pirinc, 1);
  ctx.beginPath();
  ctx.arc(sol + px + 5, ust + hapH / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(acik, 1);
  ctx.textBaseline = 'middle';
  ctx.fillText(hapYazi, sol + px + 21, ust + hapH / 2 + 1);

  // imza
  ctx.textBaseline = 'alphabetic';
  const imzaH = hikaye ? 36 : 32;
  ctx.font = yazi(y.serif, hikaye ? 30 : 27, 500);
  ctx.fillStyle = r.murekkep2;
  ctx.fillText('Sanat Atlası', sol, alt - 8);
  ctx.font = yazi(y.sans, hikaye ? 26 : 24, 500);
  ctx.fillStyle = r.murekkep3;
  ctx.textAlign = 'right';
  ctx.fillText('atlas.noracloud.ai', W - sol, alt - 8);
  ctx.textAlign = 'left';
  alt -= imzaH + (hikaye ? 40 : 30);

  // not kartı
  if (m.nokta) {
    const pad = hikaye ? 32 : 22;
    const kirpBoy = hikaye ? 280 : 196;
    const ara = hikaye ? 34 : 26;
    const kose = hikaye ? 44 : 34;
    const kirpVar = !!m.nokta.kirpim;
    const metinW = genislik - 2 * pad - (kirpVar ? kirpBoy + ara : 0) - 8;
    ctx.font = yazi(y.sans, hikaye ? 28 : 24, 600);
    const adSat = satirlar(ctx, m.nokta.ad, metinW, 2);
    const adLH = hikaye ? 34 : 29;
    ctx.font = yazi(y.okuma, hikaye ? 36 : 29);
    const notSat = satirlar(ctx, m.nokta.metin, metinW, hikaye ? 8 : 5);
    const notLH = hikaye ? 54.72 : 41.76;
    const metinH = adSat.length * adLH + (hikaye ? 12 : 8) + notSat.length * notLH;
    const ic = Math.max(kirpVar ? kirpBoy : 0, metinH);
    const kartH = ic + 2 * pad;
    const kx = sol;
    const ky = alt - kartH;
    ctx.save();
    ctx.shadowColor = rgba(koyu, r.koyu ? 0.44 : 0.12);
    ctx.shadowBlur = r.koyu ? 64 : 52;
    ctx.shadowOffsetY = r.koyu ? 28 : 24;
    yuvarlak(ctx, kx, ky, genislik, kartH, kose);
    ctx.fillStyle = rgba(rgb(r.yuzey), r.koyu ? 0.72 : 0.88);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = rgba(ink, r.koyu ? 0.14 : 0.12);
    ctx.lineWidth = 1.5;
    yuvarlak(ctx, kx + 0.75, ky + 0.75, genislik - 1.5, kartH - 1.5, kose);
    ctx.stroke();
    let mx = kx + pad;
    if (kirpVar) {
      const q = m.nokta.kirpim;
      const kxx = mx;
      const kyy = ky + pad + (ic - kirpBoy) / 2;
      const kk = hikaye ? 26 : 22;
      ctx.save();
      yuvarlak(ctx, kxx, kyy, kirpBoy, kirpBoy, kk);
      ctx.clip();
      ctx.drawImage(m.tablo, q.x, q.y, q.w, q.h, kxx, kyy, kirpBoy, kirpBoy);
      // büyüteç
      const bb = hikaye ? 48 : 40;
      const bp = hikaye ? 14 : 11;
      const bx = kxx + kirpBoy - bp - bb / 2;
      const by = kyy + kirpBoy - bp - bb / 2;
      ctx.beginPath();
      ctx.arc(bx, by, bb / 2, 0, Math.PI * 2);
      ctx.fillStyle = rgba(koyu, 0.56);
      ctx.fill();
      ctx.strokeStyle = rgba(acik, 0.22);
      ctx.lineWidth = 1;
      ctx.stroke();
      buyutec(ctx, bx, by, hikaye ? 22 : 18, rgba(acik, 1));
      ctx.restore();
      ctx.strokeStyle = rgba(ink, r.koyu ? 0.11 : 0.08);
      ctx.lineWidth = 1;
      yuvarlak(ctx, kxx + 0.5, kyy + 0.5, kirpBoy - 1, kirpBoy - 1, kk);
      ctx.stroke();
      mx += kirpBoy + ara;
    }
    let my = ky + pad + (ic - metinH) / 2;
    ctx.textBaseline = 'top';
    ctx.font = yazi(y.sans, hikaye ? 28 : 24, 600);
    ctx.fillStyle = r.pirinc;
    for (const s of adSat) {
      ctx.fillText(s, mx, my + 2);
      my += adLH;
    }
    my += hikaye ? 12 : 8;
    ctx.font = yazi(y.okuma, hikaye ? 36 : 29);
    ctx.fillStyle = r.murekkep;
    for (const s of notSat) {
      ctx.fillText(s, mx, my + (notLH - (hikaye ? 36 : 29)) / 2);
      my += notLH;
    }
    ctx.textBaseline = 'alphabetic';
    alt = ky - (hikaye ? 40 : 26);
  }

  // sanatçı · yıl
  const syBoy = hikaye ? 36 : 29;
  ctx.font = yazi(y.sans, syBoy);
  ctx.fillStyle = r.murekkep2;
  ctx.fillText(satirlar(ctx, m.sanatciYil, genislik, 1)[0] || '', sol, alt - syBoy * 0.25);
  alt -= syBoy * 1.2 + (hikaye ? 14 : 8);

  // eserin adı: en çok 2 satır; sığmazsa yazı %55'e kadar küçülür
  let boyut = hikaye ? 100 : 74;
  const enAz = boyut * 0.55;
  let sat;
  for (;;) {
    ctx.font = yazi(y.serif, boyut, 500);
    sat = satirlar(ctx, m.eser, genislik, Infinity);
    if (sat.length <= 2 || boyut <= enAz) break;
    boyut = Math.max(enAz, boyut - 4);
  }
  sat = satirlar(ctx, m.eser, genislik, 2);
  const lh = boyut * 1.02;
  ctx.fillStyle = r.murekkep;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${-boyut / 100}px`;
  for (let i = sat.length - 1; i >= 0; i--) {
    ctx.fillText(sat[i], sol, alt - boyut * 0.22);
    alt -= lh;
  }
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  alt -= hikaye ? 12 : 8;

  // akım (pirinç)
  if (m.akim) {
    ctx.font = yazi(y.sans, hikaye ? 31 : 26, 600);
    ctx.fillStyle = r.pirinc;
    ctx.fillText(m.akim, sol, alt - 4);
  }
}
