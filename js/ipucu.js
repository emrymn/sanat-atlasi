// SB3 (iPhone uygulamasındaki B2'nin karşılığı: nora-sanat Paketler/NoraCekirdek/.../Pekistir/CevapYazilari.swift
// `cumleler`, `akimiGizle`, `ilkIpucu`, `akimiAciklarMi`): cevap yaprağındaki ipucunun cümleleri.
// Yanlış ya da "bilmiyorum" cevabında ilk cümle "Sonraki"nin hemen üstünde görünür; karışık kartta birinci sorudan sonra
// yalnız akımı ele veren cümleler gizlenir (eskiden ipucu bütünüyle gizlenirdi).

const kucuk = (x) => x.toLocaleLowerCase('tr');
const BOSLUK = /\s/;
const BUYUK = /\p{Lu}/u;
const HARF = /\p{L}/u;

// Metin akımı ele veriyor mu? Akımın 4 harften uzun her sözcüğünün ilk beş harfi metinde aranır.
export function akimiAciklarMi(metin, akim) {
  const m = kucuk(metin);
  return kucuk(akim)
    .split(/[\s()]+/)
    .filter((w) => w.length >= 4)
    .some((w) => m.includes(w.slice(0, 5)));
}

// Metnin cümleleri. Nokta, ünlem, soru ya da üç noktadan sonra boşluk ve büyük harf gelirse bölünür;
// kısaltmalar ("M.Ö. 500", "y.y. Floransa") ve küçük harfle süren yerler bölünmez. Noktalama cümlede kalır.
export function cumleler(metin) {
  const h = Array.from(metin || '');
  const sonuc = [];
  const ekle = (a, b) => {
    const t = h.slice(a, b).join('').trim();
    if (t) sonuc.push(t);
  };
  let bas = 0;
  let i = 0;
  while (i < h.length) {
    if ('.!?…'.includes(h[i]) && i + 2 < h.length && BOSLUK.test(h[i + 1])) {
      let j = i + 1;
      while (j < h.length && BOSLUK.test(h[j])) j++;
      // son sözcük (noktalamasız) bir-iki harf ya da içinde nokta varsa ("M.Ö.", "y.y.") kısaltma sayılır
      let k = i;
      while (k > bas && !BOSLUK.test(h[k - 1])) k--;
      const sozcuk = h.slice(k, i);
      const harf = sozcuk.filter((c) => HARF.test(c)).length;
      const kisaltma = h[i] === '.' && ((harf >= 1 && harf <= 2) || sozcuk.includes('.'));
      if (j < h.length && BUYUK.test(h[j]) && !kisaltma) {
        ekle(bas, i + 1);
        bas = j;
        i = j;
        continue;
      }
    }
    i++;
  }
  ekle(bas, h.length);
  return sonuc;
}

// Karışık kartta birinci cevaptan sonra gösterilen ipucu: akımı ele veren cümleler (akimiAciklarMi ya da akımın tam adı)
// çıkar, kalanı gösterilir.
export function akimiGizle(ipucu, akim) {
  if (!akim) return ipucu || '';
  const tam = kucuk(akim);
  return cumleler(ipucu)
    .filter((c) => !akimiAciklarMi(c, akim) && !kucuk(c).includes(tam))
    .join(' ');
}

// Yanlış cevapta "Sonraki"nin üstünde görünen ilk cümle ve yaprakta kalan kısmı
export function ilkIpucu(ipucu) {
  const c = cumleler(ipucu);
  if (!c.length) return { ilk: '', kalan: '' };
  return { ilk: c[0], kalan: c.slice(1).join(' ') };
}
