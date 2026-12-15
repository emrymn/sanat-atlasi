# Görsel bul: daha iyi eser görselleri (betikle, doğrulamalı)

Eserin **kendi kayıtlarından** (Wikidata kimliği, müze envanter numaraları) aday görseller toplar, her birini
indirip mevcut görselle **görsel olarak eşleştirir** ve yalnız çözünürlüğe değil fotoğrafın kendisine de bakar.
Sonuç: yan yana karşılaştırma paneli, öneriler CSV'si ve bulunamayanlar CSV'si.
**R2'ye ve `data/` dosyalarına dokunmaz.**

## Kurulum ve çalıştırma (depo kökünde)

```sh
pip install -r scripts/gorsel_bul/gereksinimler.txt        # Pillow, numpy, opencv-python-headless
python3 scripts/gorsel_bul/bul.py calistir Katalog-184.csv  # 184 eser: ~15-25 dk
open gorsel_bul/panel/index.html                            # karşılaştırma paneli
```

Bütün görseller (7.029) için:

```sh
python3 scripts/gorsel_bul/bul.py liste                     # uygulamanın verisinden gorsel_bul/hepsi.csv
caffeinate -i python3 scripts/gorsel_bul/bul.py calistir gorsel_bul/hepsi.csv --is 6
```

Yarıda kesilirse aynı komutu yeniden çalıştır: işlenmiş eserler (`gorsel_bul/eserler/*.json`) atlanır, sorulmuş
her adres diskte önbellekte (`gorsel_bul/onbellek/`). `--sinir 20` ile önce kısa bir deneme yapılabilir.
`--ek-adaylar dosya.json` başka bir yoldan (ör. Gemini, `gorsel_arama/adaylar/` biçimi) bulunmuş adresleri de aynı
denetimlerden geçirir.

## Adaylar nereden gelir

| Kaynak | Nasıl | Lisans nereden |
|---|---|---|
| Wikimedia Commons | eserin Wikidata P18 görseli, Commons'ta P6243 = eser olan dosyalar, eserin P373 kategorisi | dosyanın Commons kaydı (extmetadata) |
| The Met | P3634 → Open Access API | `isPublicDomain` |
| Art Institute of Chicago | P4610 ya da kaynak sayfası → API + IIIF (en çok 3000 px genişlik) | `is_public_domain` |
| National Gallery of Art | P4683 ya da kaynak sayfası → açık veri tablosu + IIIF | tablo `openaccess=1` |
| Cleveland | P217 + koleksiyon → Open Access API | `share_license_status` = CC0 |
| SMK, Rijksmuseum | P217 + koleksiyon → API / Linked Art | müzenin alanı |

Ad benzerliğiyle arama yapılmaz: CLAUDE.md "Accuracy rule".

## Denetimler (`analiz.py`)

- **Aynı eser mi:** SIFT öznitelikleri + RANSAC homografisi, ardından oturtulan görüntülerin benzerliği (NCC).
  Başka eser, ilgisiz görsel geçmez. Aday mevcudun küçük bir parçasıysa **ayrıntı** sayılıp reddedilir.
- **Çerçeve / duvar / etiket:** iki görselin ortak bölgesinin her birini ne kadar kapladığı; eserin Wikidata'daki
  fiziksel en/boyu hangisinin bütün eser olduğunu ayırır. Aday mevcudun dışında fazla alan gösteriyorsa (fresk
  bezemesi mi, çerçeve mi belli değil) "elle bak" olur.
- **Perspektif:** homografinin dik açıdan sapması (yamuk çekim).
- **Parlama:** ortak bölgede birinde parlak ve renksiz, ötekinde koyu olan alan.
- **Renk:** ortalama Lab farkı (ΔE), sarı/mavi kayma, kontrast ve renklilik (soluk kopya).
- **Netlik:** aynı ölçekte Laplace varyansı.
- **Kamera çekimi:** EXIF'te tüketici makinesi/telefon ya da IMG_/DSC dosya adı (`gorsel_arama.py` ile aynı kural).
- **Gerçek çözünürlük:** eserin kendisine düşen piksel (çerçeve ve duvar sayılmaz), uygulamadaki en büyük kopyayla
  (R2 `d/`) karşılaştırılır.
- **Bağlantı:** tam boy adresi indirilir (ilk 256 KB): çalışıyor mu, gerçekten görsel mi, boyu ne.
- **Lisans:** kısıtlı (NC/ND, müzenin kamu malı demediği) olan önerilmez; bilinmeyen "elle bak" olur.

Karar: **Öneri** (aynı eser, açık lisans, en az bir yönde açıkça daha iyi, hiçbir yönde kötü değil),
**Elle bak** (aynı eser ama bir sorun ya da belirsizlik var), **Bulunamadı**.

## Onay ve değiştirme

Panelde beğendiklerini işaretle, alttaki komutu kopyala:

```sh
python3 scripts/gorsel_bul/bul.py aktar KIMLIK1,KIMLIK2     # ya da: aktar oner (bütün öneriler)
caffeinate -i python3 scripts/gorsel_arama.py indir          # macOS: indirir, yerine koyar (eski kopya saklanır)
python3 scripts/r2_yukle.py --10gb-ustu                      # R2'ye yükleme: yalnız Emre
```

`aktar` adayları `gorsel_arama/adaylar/gorsel_bul.json`'a yazar; asıl değiştirme mevcut, denenmiş yoldan geçer.

## Bilinen sınırlar

- Bulutta (Claude'un ortamı) `upload.wikimedia.org` özgün dosyalara 429 veriyor. O zaman Commons API'nin boyu
  ve `thumb.php`'nin gerçek bir görsel döndürmesi kanıt sayılır; panelde "Denetim" satırında yazar. Mac'te
  çalıştırınca özgün dosyanın kendisi denetlenir.
- SMK (`api.smk.dk`, `iip.smk.dk`) bulut ortamından açılmıyor (izinli olduğu hâlde bağlantı TLS'te kapanıyor);
  Mac'te çalışır. Rijksmuseum (`data.rijksmuseum.nl` → `id.rijksmuseum.nl` → `iiif.micr.io`) çalışıyor.
- Sanatçının kendi tekrarları (aynı kompozisyonun ikinci versiyonu) görsel olarak ayrılamaz; müze ve envanter
  bilgisi panelde yazılı, elle bakılır.
