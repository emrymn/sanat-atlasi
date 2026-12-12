// SC5 · Bugün → "Paylaş": günün tablosu tek bir görsel olarak (hikâye 1080×1920, gönderi 1080×1350). Uygulamadaki
// karşılığı: nora-sanat NoraSanat/Ekranlar/Bugun/BugunPaylas.swift (`PaylasYapragi`): "Kapat", "Günün tablosunu paylaş",
// Hikâye / Gönderi seçimi (Hikâye varsayılan), kartın önizlemesi, "Paylaş". Kart js/paylasKarti.js ile canvas'a çizilir;
// paylaşım tarayıcının paylaşım menüsüyle (dosya paylaşılabiliyorsa), değilse PNG indirilir.
import * as P from '../paylasKarti.js';
import { ikon } from '../tasarim.js';
import { kacis } from '../yardimci.js';

// Tema değişkenleri (renkler yalnız buradan)
function temaRenkleri() {
  const st = getComputedStyle(document.documentElement);
  const v = (ad) => st.getPropertyValue(ad).trim();
  return {
    zemin: v('--bg'),
    yuzey: v('--surface'),
    murekkep: v('--ink'),
    murekkep2: v('--ink-2'),
    murekkep3: v('--ink-3'),
    pirinc: v('--pirinc'),
    koyu: document.documentElement.dataset.tema !== 'gunduz',
    yazi: { serif: v('--serif'), sans: v('--sans'), okuma: v('--okuma') },
  };
}

async function yaziTipleri(y) {
  if (!document.fonts || !document.fonts.load) return;
  const iste = [`500 100px ${y.serif}`, `600 30px ${y.sans}`, `400 30px ${y.sans}`, `500 30px ${y.sans}`, `400 36px ${y.okuma}`];
  await Promise.race([Promise.all(iste.map((f) => document.fonts.load(f, 'Ağış').catch(() => null))), new Promise((r) => setTimeout(r, 2500))]);
}

// Tabloyu canvas'a çizilebilir biçimde (CORS) yükler; olmazsa sıradaki adres
function resimYukle(adresler) {
  const l = adresler.filter(Boolean);
  return new Promise((coz, red) => {
    const dene = (i) => {
      if (i >= l.length) return red(new Error('tablo yüklenemedi'));
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.decoding = 'async';
      img.onload = () => coz(img);
      img.onerror = () => dene(i + 1);
      img.src = l[i];
    };
    dene(0);
  });
}

const blobAl = (c) => new Promise((coz, red) => c.toBlob((b) => (b ? coz(b) : red(new Error('çizilemedi'))), 'image/png'));

// ic: { tarih, akim, eser, sanatciYil, nokta ({ad, metin, x, y, w, h} | null), odak ({x, y}), kirp, adresler: [büyük, küçük] }
export function paylasAc(ic) {
  const eski = document.querySelector('dialog.paylas-yaprak');
  if (eski) eski.remove();
  const dlg = document.createElement('dialog');
  dlg.className = 'paylas-yaprak';
  dlg.dataset.test = 'paylas-yaprak';
  dlg.setAttribute('aria-labelledby', 'paylas-baslik');
  dlg.innerHTML = `
    <header class="py-ust"><button type="button" class="py-kapat" data-py-kapat>Kapat</button><h2 id="paylas-baslik">Günün tablosunu paylaş</h2><span></span></header>
    <div class="py-boy" role="radiogroup" aria-label="Boy" data-test="paylas-boy">
      <button type="button" role="radio" data-py-boy="hikaye">Hikâye</button><button type="button" role="radio" data-py-boy="gonderi">Gönderi</button>
    </div>
    <div class="py-onizleme" data-py-onizleme><p class="py-durum" data-test="paylas-durum">Kart hazırlanıyor</p></div>
    <button type="button" class="py-gonder" data-py-gonder data-test="paylas-gonder" disabled>${ikon('paylas', 18, 1.7)}<span>Paylaş</span></button>`;
  document.body.append(dlg);
  dlg.showModal();

  const r = temaRenkleri();
  let boy = 'hikaye';
  let tablo = null;
  let hata = false;
  const cizilen = {}; // boy → { blob, url }
  const yer = dlg.querySelector('[data-py-onizleme]');
  const gonder = dlg.querySelector('[data-py-gonder]');

  function boyYaz() {
    dlg.querySelectorAll('[data-py-boy]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.pyBoy === boy)));
  }
  function goster() {
    const c = cizilen[boy];
    gonder.disabled = !c;
    if (c) yer.innerHTML = `<img src="${c.url}" alt="Paylaşılacak kart: ${kacis(ic.eser)}" data-test="paylas-onizleme" data-boy="${boy}">`;
    else if (hata) yer.innerHTML = `<p class="py-durum" data-test="paylas-durum">${ikon('kemer', 28, 1.4)}<span>Tablo yüklenemedi</span></p>`;
    else yer.innerHTML = '<p class="py-durum" data-test="paylas-durum">Kart hazırlanıyor</p>';
  }
  async function hazirla() {
    try {
      if (!tablo) {
        [tablo] = await Promise.all([resimYukle(ic.adresler), yaziTipleri(r.yazi)]);
      }
      if (cizilen[boy]) return goster();
      const b = boy;
      const B = P.BOYLAR[b];
      const c = document.createElement('canvas');
      c.width = B.w;
      c.height = B.h;
      const tw = tablo.naturalWidth;
      const th = tablo.naturalHeight;
      const nokta = ic.nokta ? { ...ic.nokta, kirpim: P.kareKirpim(ic.nokta, { w: tw, h: th }) } : null;
      P.ciz(c.getContext('2d'), { tablo, akim: ic.akim, eser: ic.eser, sanatciYil: ic.sanatciYil, nokta, odak: ic.odak, kirp: ic.kirp }, b, r, r.yazi);
      const blob = await blobAl(c);
      cizilen[b] = { blob, url: URL.createObjectURL(blob) };
      if (b === boy) goster();
    } catch {
      hata = true;
      goster();
    }
  }
  function kapat() {
    for (const c of Object.values(cizilen)) URL.revokeObjectURL(c.url);
    try {
      dlg.close();
    } catch {}
    dlg.remove();
  }
  async function paylas() {
    const c = cizilen[boy];
    if (!c) return;
    const ad = P.dosyaAdi(ic.tarih);
    const dosya = typeof File === 'function' ? new File([c.blob], ad, { type: 'image/png' }) : null;
    if (dosya && typeof navigator.canShare === 'function' && navigator.canShare({ files: [dosya] })) {
      try {
        await navigator.share({ files: [dosya], title: ic.eser });
        return;
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
    }
    // paylaşım menüsü yoksa PNG iner
    const a = document.createElement('a');
    a.href = c.url;
    a.download = ad;
    a.dataset.test = 'paylas-indir';
    document.body.append(a);
    a.click();
    a.remove();
  }

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-py-kapat]')) return kapat();
    const b = e.target.closest('[data-py-boy]');
    if (b && b.dataset.pyBoy !== boy) {
      boy = b.dataset.pyBoy;
      boyYaz();
      goster();
      if (!hata) hazirla();
      return;
    }
    if (e.target.closest('[data-py-gonder]')) paylas();
  });
  dlg.addEventListener('cancel', (e) => {
    e.preventDefault();
    kapat();
  });
  window.addEventListener('hashchange', () => dlg.isConnected && kapat(), { once: true });
  boyYaz();
  hazirla();
  return { kapat };
}
