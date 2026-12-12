// SA1 (uygulamadaki A2 · KonuBitirmeOnizlemesi): "Kursta bu konuyu bitirdim" önce o konuyla tekrar sırasına girecek
// sanatçıları gösterir: portreler ve adlar, altında "Evet, bitirdim" / "Vazgeç". Ben'deki sıradaki konu ve Yolculuk'taki
// kurs penceresi kullanır. Kurs kartındaki "İşlendi" anahtarı doğrudan çalışır (önizlemesiz).
import { d, kucukKareleriDoldur } from './ortak.js';
import { kacis } from '../yardimci.js';
import { bilinenAd } from '../adlar.js';

// konunun sanatçıları: önce kurstakiler (Ben'deki konu kartıyla aynı sıra)
function konuSanatcilari(no) {
  const l = d.sanatcilar.filter((s) => s.konu === no);
  return [...l.filter((s) => s.kaynak === 'kurs'), ...l.filter((s) => s.kaynak !== 'kurs')];
}

let acikKok = null;

// Dönen söz: true (bitirdim) | false (vazgeçti)
export function konuBitirOnizle(no, baslik = '') {
  if (acikKok) acikKok.__kapat(false);
  const l = konuSanatcilari(no);
  const ad = (s) => kacis(bilinenAd(s.ad, (d.kisaAdlar || {})[s.id]));
  const kok = document.createElement('div');
  kok.className = 'konu-bitir';
  kok.dataset.test = 'konu-bitir';
  kok.innerHTML = `<div class="konu-bitir-perde" data-konu-bitir="hayir"></div>
    <section class="konu-bitir-yaprak" role="dialog" aria-modal="true" aria-labelledby="konu-bitir-baslik">
      <span class="konu-bitir-ust">Konu ${no}${baslik ? ` · ${kacis(baslik)}` : ''}</span>
      <h2 id="konu-bitir-baslik" tabindex="-1">Kursta bu konuyu bitirdin mi?</h2>
      <p class="konu-bitir-yazi">${
        l.length ? `Bitirdiysen şu ${l.length} sanatçı tekrar sırana girer:` : 'Bu konuda yeni sanatçı yok; konu işlendi sayılır.'
      }</p>
      ${
        l.length
          ? `<ul class="konu-bitir-liste" data-test="konu-bitir-sanatcilar">${l
              .map((s, i) => `<li style="--i:${i}"><span class="konu-bitir-portre" data-kucuk="${kacis(s.id)}"></span><span>${ad(s)}</span></li>`)
              .join('')}</ul>`
          : ''
      }
      <div class="konu-bitir-dugmeler">
        <button type="button" class="dugme acik" data-konu-bitir="evet" data-test="konu-bitir-evet">Evet, bitirdim</button>
        <button type="button" class="konu-bitir-vazgec" data-konu-bitir="hayir" data-test="konu-bitir-vazgec">Vazgeç</button>
      </div>
    </section>`;
  document.body.append(kok);
  acikKok = kok;
  const odak = document.activeElement;
  kucukKareleriDoldur(kok);
  requestAnimationFrame(() => kok.classList.add('acik'));
  kok.querySelector('h2').focus({ preventScroll: true });
  return new Promise((coz) => {
    const tus = (e) => e.key === 'Escape' && kok.__kapat(false);
    kok.__kapat = (sonuc) => {
      if (acikKok === kok) acikKok = null;
      document.removeEventListener('keydown', tus);
      kok.classList.remove('acik');
      setTimeout(() => kok.remove(), 400);
      if (odak && odak.isConnected) odak.focus({ preventScroll: true });
      coz(sonuc);
    };
    document.addEventListener('keydown', tus);
    kok.addEventListener('click', (e) => {
      const b = e.target.closest('[data-konu-bitir]');
      if (b) kok.__kapat(b.dataset.konuBitir === 'evet');
    });
  });
}
