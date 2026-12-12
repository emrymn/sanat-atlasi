// SB2 · Hikâye çalarının tam ekranı ve küçük çaları (uygulamadaki HikayeTamCalar.swift, HikayeCalarGorunumu.swift;
// Z4e, Z4f, B2). Tek örnek, her ekranda:
//   - Tam ekran: o an dinlenen bölümün eseri bütün ekranda (kırpılmadan; bölümde birden çok eser varsa 14 sn'de bir
//     değişir), arkasında renk halesi; altta okunan cümle kelime kelime renklenir (altyazı). Resme dokununca denetimler
//     gizlenir/açılır. İlerleme çubuğunda bölüm başları çentik; önceki bölüm · −15 · oynat · +15 · sonraki bölüm;
//     altta Hız (1× · 1,5× · 2×) · Bölümler (sıradaki yazılar ve "Otomatik sonraki") · Metin (yazıya döner).
//     Yazının son 15 saniyesinde "Sıradaki · Burada dur" (B2). Aşağı çekince ya da ⌄ ile küçülür.
//   - Küçük çalar: sekme çubuğunun hemen üstünde ince cam şerit (kapak, sanatçı · bölüm, okunan cümle, −15, oynat, ✕);
//     dokununca tam ekran. Dinlenen yazının okuma ekranında görünmez (orada yazının içindeki çalar var).
import { kacis } from '../yardimci.js';
import { eserBaslik } from '../eserler.js';
import { ikon } from '../tasarim.js';
import { hareketAz } from '../gecis.js';
import * as H from '../hikayeler.js';
import * as S from '../hikayeSesi.js';
import * as D from './hikayeDeposu.js';
import * as C from './hikayeCalar.js';

const { c } = C;
let tam = null; // tam ekran kökü
let mini = null; // küçük çalar kökü
let arayuz = true; // denetimler görünür
let eserSirasi = 0;
let eserZamani = null;
let eserAnahtari = ''; // hikâye|bölüm işareti
let eserListesi = []; // o bölümün eserleri (katalog nesneleri)
let surukle = null; // ilerleme sürüklenirken 0…1
let onceOdak = null;

const okumaAdresi = (h) => D.yaziAdresi(h);
// Dinlenen yazının okuma ekranında mıyız (orada yazının içindeki çalar görünür)
function okumasindaMi() {
  if (!c.hikaye) return false;
  const a = okumaAdresi(c.hikaye);
  return location.hash === a || decodeURIComponent(location.hash) === decodeURIComponent(a);
}

// ---------- bölümün eserleri ----------
// Bölümün kendi eserleri; giriş, kapanış ya da eseri olmayan bölümde yazının kapak eseri
function bolumHikayeEserleri(h, isaret) {
  const b = isaret && isaret.bolum != null ? h.bolumler[isaret.bolum] : null;
  const l = b ? b.eserler.filter((e) => H.eserKimligi(e)) : [];
  if (l.length) return l;
  const k = H.kapakEseri(h);
  return k ? [k] : [];
}
function eserleriYenile() {
  const h = c.hikaye;
  if (!h) return;
  const i = C.simdikiIsaret();
  const a = `${h.id}|${C.isaretSirasi()}`;
  if (a === eserAnahtari) return;
  eserAnahtari = a;
  eserSirasi = 0;
  clearInterval(eserZamani);
  const hl = bolumHikayeEserleri(h, i);
  Promise.all(hl.map((e) => D.eserBul(h, e).catch(() => null))).then((l) => {
    if (eserAnahtari !== a) return;
    eserListesi = l.filter((e) => e && D.gorselSec(e));
    eserCiz();
    if (eserListesi.length > 1)
      eserZamani = setInterval(() => {
        eserSirasi++;
        eserCiz();
      }, 14000);
  });
}
const simdikiEser = () => (eserListesi.length ? eserListesi[eserSirasi % eserListesi.length] : null);
function eserCiz() {
  if (!tam) return;
  const e = simdikiEser();
  const alan = tam.querySelector('[data-htc-eser]');
  const hale = tam.querySelector('[data-htc-hale]');
  const yeni = e ? D.resimHtml(e, 1280, { tembel: false }) : '';
  if (alan.dataset.kimlik === (e ? e.anahtar || e.qid || '' : '')) return;
  alan.dataset.kimlik = e ? e.anahtar || e.qid || '' : '';
  // yumuşak geçiş: yeni resim eskisinin üstünde belirir
  const kat = document.createElement('div');
  kat.className = 'htc-eser-kat';
  kat.innerHTML = yeni;
  alan.append(kat);
  const img = kat.querySelector('img');
  const goster = () => {
    kat.classList.add('acik');
    for (const k of [...alan.children]) if (k !== kat) setTimeout(() => k.remove(), hareketAz() ? 0 : 900);
  };
  if (img && !img.complete) img.addEventListener('load', goster, { once: true }), img.addEventListener('error', goster, { once: true });
  else requestAnimationFrame(goster);
  hale.innerHTML = e ? D.resimHtml(e, 400, { tembel: false }) : '';
  tam.querySelector('[data-htc-kunye]').textContent = kunye(e);
  tam.querySelector('[data-htc-eser]').setAttribute('aria-label', e ? `Eser: ${eserBaslik(e)}. Denetimleri göster ya da gizle` : 'Denetimleri göster ya da gizle');
}
// "Küçük Sokak, 1658"
const kunye = (e) => (e ? [eserBaslik(e), e.tarih].filter(Boolean).join(', ') : '');

// ---------- tam ekran ----------
function tamHtml(h) {
  return `<div class="htc${arayuz ? '' : ' sade'}" role="dialog" aria-modal="true" aria-label="Hikâye çaları" data-test="hk-tam-calar">
    <div class="htc-hale" data-htc-hale aria-hidden="true"></div>
    <button type="button" class="htc-eser" data-htc-eser aria-label="Denetimleri göster ya da gizle"></button>
    <div class="htc-karartma" aria-hidden="true"></div>
    <div class="htc-ic">
      <header class="htc-ust">
        <button type="button" class="htc-yuvarlak" data-htc-kucult aria-label="Çaları küçült" data-test="hk-tam-kucult">${ikon('asagi', 22, 2)}</button>
        <div class="htc-baslik"><small>${kacis(D.sanatciAdlari(h))}</small><b>${kacis(h.baslik)}</b></div>
        <button type="button" class="htc-yuvarlak" data-htc-begen aria-pressed="${D.begenildi(h.id)}" aria-label="Beğen">${ikon('kalp', 20, 1.7)}</button>
      </header>
      <div class="htc-bosluk" data-htc-bosluk></div>
      <div class="htc-altyazi" data-test="hk-altyazi">
        <p class="htc-yer"><span data-htc-bolum></span><span class="htc-kunye" data-htc-kunye></span></p>
        <p class="htc-soz" data-htc-soz aria-live="off"></p>
      </div>
      <div class="htc-son" data-htc-son hidden></div>
      <div class="htc-denetim" data-htc-denetim>
        <div class="htc-ilerleme">
          <div class="htc-cubuk" data-htc-cubuk><span class="htc-iz"></span><span class="htc-dolu" data-htc-dolu></span><span data-htc-centik></span><span class="htc-tutamak" data-htc-tutamak></span>
            <input type="range" min="0" max="1000" step="1" value="0" data-htc-aralik aria-label="İlerleme" data-test="hk-tam-ilerleme">
          </div>
          <div class="htc-saatler"><span data-htc-gecen>0:00</span><span class="htc-surukle-bolum" data-htc-surukle-bolum></span><span data-htc-kalan>-0:00</span></div>
        </div>
        <div class="htc-dugmeler">
          <button type="button" data-htc-onceki aria-label="Önceki bölüm">${ikon('onceki-bolum', 22, 1.8)}</button>
          <button type="button" data-htc-geri aria-label="15 saniye geri" data-test="hk-tam-geri">${ikon('geri-15', 28, 1.6)}</button>
          <button type="button" class="htc-oynat" data-htc-oynat data-test="hk-tam-oynat"></button>
          <button type="button" data-htc-ileri aria-label="15 saniye ileri" data-test="hk-tam-ileri">${ikon('ileri-15', 28, 1.6)}</button>
          <button type="button" data-htc-sonraki aria-label="Sonraki bölüm">${ikon('sonraki-bolum', 22, 1.8)}</button>
        </div>
        <div class="htc-serit">
          <button type="button" data-htc-hiz data-test="hk-tam-hiz"><b data-htc-hiz-yazi></b><span>Hız</span></button>
          <button type="button" data-htc-bolumler data-test="hk-tam-bolumler">${ikon('liste', 21, 1.6)}<span>Bölümler</span></button>
          <button type="button" data-htc-metin data-test="hk-tam-metin">${ikon('metin', 21, 1.6)}<span>Metin</span></button>
        </div>
      </div>
    </div>
    <div class="htc-yaprak-zemin" data-htc-yaprak-zemin hidden></div>
    <section class="htc-yaprak" data-htc-yaprak role="dialog" aria-label="Bölümler" data-test="hk-bolumler" hidden></section>
  </div>`;
}

function tamAc() {
  if (!c.hikaye) return;
  if (!tam) {
    onceOdak = document.activeElement;
    arayuz = true;
    const kap = document.createElement('div');
    kap.innerHTML = tamHtml(c.hikaye);
    tam = kap.firstElementChild;
    document.body.append(tam);
    document.documentElement.classList.add('htc-acik');
    tamOlaylari(tam);
    eserAnahtari = '';
    eserleriYenile();
    requestAnimationFrame(() => tam && tam.classList.add('gir'));
    tam.querySelector('[data-htc-oynat]').focus({ preventScroll: true });
  }
  tamGuncelle('yeni');
}
function tamKapat() {
  if (!tam) return;
  const t = tam;
  tam = null;
  clearInterval(eserZamani);
  eserAnahtari = '';
  document.documentElement.classList.remove('htc-acik');
  t.classList.remove('gir');
  t.classList.add('cik');
  setTimeout(() => t.remove(), hareketAz() ? 0 : 320);
  if (onceOdak && onceOdak.isConnected) onceOdak.focus({ preventScroll: true });
  onceOdak = null;
}

function arayuzDegistir() {
  arayuz = !arayuz;
  tam.classList.toggle('sade', !arayuz);
}

function tamOlaylari(t) {
  t.addEventListener('click', (ev) => {
    const x = (s) => ev.target.closest(s);
    if (x('[data-htc-kucult]')) return C.tamEkranSec(false);
    if (x('[data-htc-eser]') || x('[data-htc-bosluk]') || x('.htc-altyazi')) return arayuzDegistir();
    if (x('[data-htc-begen]')) {
      const b = x('[data-htc-begen]');
      b.setAttribute('aria-pressed', String(D.begenDegistir(c.hikaye.id)));
      return;
    }
    if (x('[data-htc-oynat]')) return C.degistir();
    if (x('[data-htc-geri]')) return C.atla(-15);
    if (x('[data-htc-ileri]')) return C.atla(15);
    if (x('[data-htc-onceki]')) return C.oncekiBolum();
    if (x('[data-htc-sonraki]')) return C.sonrakiBolum();
    if (x('[data-htc-hiz]')) return C.hizSec();
    if (x('[data-htc-bolumler]')) return yaprakAc();
    if (x('[data-htc-metin]')) {
      const h = c.hikaye;
      C.tamEkranSec(false);
      location.hash = okumaAdresi(h);
      return;
    }
    if (x('[data-htc-yaprak-zemin]') || x('[data-htc-yaprak-kapat]')) return yaprakKapat();
    const bolum = x('[data-htc-bolum-git]');
    if (bolum) {
      C.bolumeGit(Number(bolum.dataset.htcBolumGit));
      return yaprakKapat();
    }
    const sira = x('[data-htc-siradaki]');
    if (sira) {
      const h = D.yazi(sira.dataset.htcSiradaki);
      yaprakKapat();
      if (h) C.siradakineGec(h);
      return;
    }
    if (x('[data-htc-son-gec]')) return C.siradakineGec(D.yazi(x('[data-htc-son-gec]').dataset.htcSonGec));
    if (x('[data-htc-son-dur]')) return C.buradaDurdur();
  });
  t.addEventListener('change', (ev) => {
    if (ev.target.matches('[data-htc-otomatik]')) C.otomatikSec(ev.target.checked);
  });
  // ilerleme: sürükleyince o anın bölümü yazar, bırakınca oraya gider
  const aralik = t.querySelector('[data-htc-aralik]');
  aralik.addEventListener('input', () => {
    surukle = Number(aralik.value) / 1000;
    t.querySelector('[data-htc-cubuk]').classList.add('surukleniyor');
    ilerlemeCiz();
  });
  aralik.addEventListener('change', () => {
    if (surukle != null) C.git(surukle * C.toplamSure());
    surukle = null;
    t.querySelector('[data-htc-cubuk]').classList.remove('surukleniyor');
    ilerlemeCiz();
  });
  // aşağı çekince küçülür
  let bas = null;
  t.addEventListener(
    'touchstart',
    (ev) => {
      if (ev.target.closest('input, .htc-yaprak, .htc-denetim, .htc-son')) return (bas = null);
      bas = { y: ev.touches[0].clientY, z: performance.now() };
    },
    { passive: true },
  );
  t.addEventListener(
    'touchmove',
    (ev) => {
      if (!bas) return;
      const dy = Math.max(0, ev.touches[0].clientY - bas.y);
      t.style.transform = dy ? `translateY(${dy}px)` : '';
    },
    { passive: true },
  );
  t.addEventListener('touchend', (ev) => {
    if (!bas) return;
    const dy = ev.changedTouches[0].clientY - bas.y;
    const hiz = dy / Math.max(1, performance.now() - bas.z);
    bas = null;
    if (dy > 120 || hiz > 0.8) {
      t.style.transform = '';
      C.tamEkranSec(false);
    } else {
      t.style.transition = 'transform 0.25s ease';
      t.style.transform = '';
      setTimeout(() => (t.style.transition = ''), 260);
    }
  });
  t.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      ev.stopPropagation();
      if (!t.querySelector('[data-htc-yaprak]').hidden) yaprakKapat();
      else C.tamEkranSec(false);
    } else if (ev.key === ' ' && !ev.target.closest('button, input')) {
      ev.preventDefault();
      C.degistir();
    }
  });
}

// ---------- Bölümler yaprağı ----------
function yaprakHtml() {
  const s = C.isaretSirasi();
  const sira = C.siradaki();
  const bolumler = c.isaretler
    .map(
      (x, i) => `<li><button type="button" data-htc-bolum-git="${i}"${i === s ? ' aria-current="true"' : ''}>
        <span><b>${kacis(x.ad)}</b><small>${kacis([x.yillar, `${H.dakika(x.sure)} dk`].filter(Boolean).join(' · '))}</small></span>
        <time>${S.saat(x.bas)}</time></button></li>`,
    )
    .join('');
  const sonraki = sira.length
    ? `<div class="htc-sira-bas"><h3>Sıradaki</h3><label class="htc-anahtar"><span>Otomatik sonraki</span><input type="checkbox" role="switch" data-htc-otomatik${c.otomatik ? ' checked' : ''}></label></div>
      ${sira
        .map((h) => {
          const st = D.satir(h);
          return `<button type="button" class="htc-sira" data-htc-siradaki="${kacis(h.id)}"><span class="htc-sira-kapak" data-hk-kapak-tam="${kacis(h.id)}"></span><span><b>${kacis(h.baslik)}</b><small>${kacis(st.sanatci)} · ${st.dinlemeDk} dk dinleme</small></span>${ikon('ileri', 16, 1.8)}</button>`;
        })
        .join('')}`
    : '';
  return `<div class="htc-yaprak-bas"><h2>Bölümler</h2><button type="button" class="htc-yuvarlak" data-htc-yaprak-kapat aria-label="Kapat">${ikon('kapat', 18, 1.8)}</button></div>
    <div class="htc-yaprak-ic"><ol class="htc-bolumler">${bolumler}</ol>${sonraki}</div>`;
}
function yaprakAc() {
  const y = tam.querySelector('[data-htc-yaprak]');
  y.innerHTML = yaprakHtml();
  for (const el of y.querySelectorAll('[data-hk-kapak-tam]')) {
    const h = D.yazi(el.dataset.hkKapakTam);
    if (h) D.kapakBul(h).then((e) => e && (el.innerHTML = D.resimHtml(e, 200)));
  }
  y.hidden = false;
  tam.querySelector('[data-htc-yaprak-zemin]').hidden = false;
  requestAnimationFrame(() => y.classList.add('acik'));
  const s = y.querySelector('[aria-current]');
  if (s) s.scrollIntoView({ block: 'center' });
  (s || y.querySelector('button')).focus({ preventScroll: true });
}
function yaprakKapat() {
  if (!tam) return;
  const y = tam.querySelector('[data-htc-yaprak]');
  y.classList.remove('acik');
  y.hidden = true;
  tam.querySelector('[data-htc-yaprak-zemin]').hidden = true;
  tam.querySelector('[data-htc-bolumler]').focus({ preventScroll: true });
}

// ---------- güncelleme ----------
function ilerlemeCiz() {
  const t = C.toplamSure();
  const oran = surukle ?? (t ? Math.min(1, C.gecenSure() / t) : 0);
  const an = oran * t;
  tam.querySelector('[data-htc-dolu]').style.width = `${(oran * 100).toFixed(2)}%`;
  tam.querySelector('[data-htc-tutamak]').style.left = `${(oran * 100).toFixed(2)}%`;
  const ar = tam.querySelector('[data-htc-aralik]');
  if (surukle == null) ar.value = String(Math.round(oran * 1000));
  ar.setAttribute('aria-valuetext', `${S.saat(an)}, toplam ${S.saat(t)}`);
  tam.querySelector('[data-htc-gecen]').textContent = S.saat(an);
  tam.querySelector('[data-htc-kalan]').textContent = `-${S.saat(Math.max(0, t - an))}`;
  const sb = tam.querySelector('[data-htc-surukle-bolum]');
  sb.textContent = surukle != null && c.isaretler.length ? c.isaretler[S.isaretSirasi(c.isaretler, an)].ad : '';
}
function altyaziCiz() {
  const soz = tam.querySelector('[data-htc-soz]');
  const a = c.akis;
  if (!a || !a.kelimeler.length) {
    soz.innerHTML = `<span>${kacis(C.parcaMetni())}</span>`;
    return;
  }
  const r = S.cumle(a, Math.max(0, c.kelime));
  const y = S.ayir(a, c.kelime, r);
  soz.innerHTML = `<span><span class="htc-okunan">${kacis(y.okunan)}</span><span class="htc-kalan">${kacis(y.kalan)}</span></span>`;
}
function sonSorusuCiz() {
  const k = tam.querySelector('[data-htc-son]');
  const s = C.sonaYakinSiradaki();
  if (!s) {
    if (!k.hidden) (k.hidden = true), (k.innerHTML = '');
    return;
  }
  if (k.dataset.id === s.id && !k.hidden) return;
  k.dataset.id = s.id;
  k.innerHTML = `<div class="htc-son-bas"><span class="htc-son-kapak" data-hk-son-kapak></span><span><small>Sıradaki</small><b>${kacis(s.baslik)}</b></span></div>
    <div class="htc-son-dugmeler"><button type="button" class="htc-son-gec" data-htc-son-gec="${kacis(s.id)}" aria-label="Sıradakini dinle: ${kacis(s.baslik)}" data-test="hk-son-siradaki">Sıradaki</button><button type="button" class="htc-son-dur" data-htc-son-dur data-test="hk-son-burada-dur" title="Bu yazı bitince sıradakine geçilmez">Burada dur</button></div>`;
  k.hidden = false;
  const el = k.querySelector('[data-hk-son-kapak]');
  D.kapakBul(s).then((e) => e && (el.innerHTML = D.resimHtml(e, 200)));
}
function tamGuncelle(neden) {
  if (!tam) return;
  const h = c.hikaye;
  if (neden === 'yeni') {
    tam.querySelector('.htc-baslik small').textContent = D.sanatciAdlari(h);
    tam.querySelector('.htc-baslik b').textContent = h.baslik;
    tam.querySelector('[data-htc-begen]').setAttribute('aria-pressed', String(D.begenildi(h.id)));
    const ct = tam.querySelector('[data-htc-centik]');
    const t = C.toplamSure();
    ct.innerHTML = t
      ? c.isaretler
          .slice(1)
          .map((x) => `<i class="htc-centik" style="left:${((x.bas / t) * 100).toFixed(2)}%"></i>`)
          .join('')
      : '';
  }
  if (neden !== 'tik') {
    const o = tam.querySelector('[data-htc-oynat]');
    o.innerHTML = ikon(c.caliyor ? 'duraklat' : 'oynat', 26, 1.8);
    o.setAttribute('aria-label', c.caliyor ? 'Duraklat' : 'Oynat');
    tam.querySelector('[data-htc-hiz-yazi]').textContent = S.hizYazisi(c.hiz);
    tam.querySelector('[data-htc-hiz]').setAttribute('aria-label', `Hız ${S.hizYazisi(c.hiz)}`);
    const s = C.isaretSirasi();
    tam.querySelector('[data-htc-sonraki]').disabled = s >= c.isaretler.length - 1;
    tam.classList.toggle('bekliyor', !!c.bekliyor);
  }
  tam.querySelector('[data-htc-bolum]').textContent = C.bolumBasligi();
  eserleriYenile();
  ilerlemeCiz();
  altyaziCiz();
  sonSorusuCiz();
}

// ---------- küçük çalar ----------
function miniHtml() {
  return `<div class="hk-mini" data-test="hk-mini" role="region" aria-label="Hikâye çaları">
    <button type="button" class="hk-mini-ac" data-mini-ac aria-label="Tam ekran çalar">
      <span class="hk-mini-kapak" data-mini-kapak></span>
      <span class="hk-mini-yazi"><b data-mini-ust></b><small data-mini-alt></small></span>
    </button>
    <button type="button" class="hk-mini-dugme" data-mini-geri aria-label="15 saniye geri">${ikon('geri-15', 22, 1.6)}</button>
    <button type="button" class="hk-mini-dugme hk-mini-oynat" data-mini-oynat data-test="hk-mini-oynat"></button>
    <button type="button" class="hk-mini-dugme hk-mini-kapat" data-mini-kapat aria-label="Çaları kapat" data-test="hk-mini-kapat">${ikon('kapat', 16, 2)}</button>
    <span class="hk-mini-cizgi" aria-hidden="true"><i data-mini-cizgi></i></span>
  </div>`;
}
function miniKur() {
  const kap = document.createElement('div');
  kap.innerHTML = miniHtml();
  mini = kap.firstElementChild;
  mini.hidden = true;
  document.body.append(mini);
  mini.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-mini-ac]')) return C.tamEkranSec(true);
    if (ev.target.closest('[data-mini-geri]')) return C.atla(-15);
    if (ev.target.closest('[data-mini-oynat]')) return C.degistir();
    if (ev.target.closest('[data-mini-kapat]')) return C.kapat();
  });
}
let miniHikaye = '';
function miniGuncelle(neden) {
  const goster = !!c.hikaye && !c.tamEkran && !okumasindaMi();
  if (!mini) {
    if (!goster) return;
    miniKur();
  }
  mini.hidden = !goster;
  document.documentElement.classList.toggle('hk-mini-acik', goster);
  if (!goster) return;
  const h = c.hikaye;
  if (miniHikaye !== h.id) {
    miniHikaye = h.id;
    const k = mini.querySelector('[data-mini-kapak]');
    k.innerHTML = '';
    D.kapakBul(h).then((e) => e && c.hikaye === h && (k.innerHTML = D.resimHtml(e, 200)));
  }
  const t = C.toplamSure();
  mini.querySelector('[data-mini-cizgi]').style.width = `${t ? ((C.gecenSure() / t) * 100).toFixed(2) : 0}%`;
  if (neden === 'tik') return;
  mini.querySelector('[data-mini-ust]').textContent = `${D.sanatciAdlari(h)} · ${C.bolumBasligi()}`;
  mini.querySelector('[data-mini-alt]').textContent = C.parcaMetni();
  mini.querySelector('[data-mini-ac]').setAttribute('aria-label', `Tam ekran çalar: ${h.baslik}`);
  const o = mini.querySelector('[data-mini-oynat]');
  o.innerHTML = ikon(c.caliyor ? 'duraklat' : 'oynat', 18, 1.8);
  o.setAttribute('aria-label', c.caliyor ? 'Duraklat' : 'Oynat');
}

// ---------- bağlama ----------
let kuruldu = false;
export function calarlariKur() {
  if (kuruldu || typeof document === 'undefined') return;
  kuruldu = true;
  C.dinle((_, neden) => {
    if (!c.hikaye) {
      tamKapat();
      miniGuncelle(neden);
      return;
    }
    if (c.tamEkran) {
      if (!tam) tamAc();
      else tamGuncelle(neden === 'yeni' ? 'yeni' : neden);
    } else tamKapat();
    miniGuncelle(neden);
  });
  window.addEventListener('hashchange', () => miniGuncelle('yeni'));
}

// Yazıyı tam ekranda dinlemeye başlar (Devam et'teki dinleme kartları, öne çıkanların "Dinle"si, köprüler)
export async function tamEkrandaDinle(h, secenek) {
  await C.baslat(h, secenek);
  C.tamEkranSec(true);
}

// Modül yüklenince bir kez kurulur (Hikâyeler yönlendirmeyle açılışta yüklenir)
calarlariKur();
