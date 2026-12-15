# Atlas toplu metinler · uygulama raporu (2026-12-15)

Kaynak: Emre'nin yüklediği `Atlas-Toplu-Prompt.txt`, `Atlas-Toplu-Metinler.zip`, `Atlas-Basyapit-Redaksiyon.zip`.
Dal `claude/atlas-toplu-metinler`, temel `af282ec` (paketlerin verdiği temel; `main` de buydu). **Canlıya gönderilmedi,
R2'ye yazılmadı, ses üretilmedi.** Uygulama tarafı: nora-sanat Z15.

## Uygulananlar

| Paket | Komut | Sonuç | Dosyalar |
|---|---|---|---|
| 02-Galeri | `uygula.py` → `--yaz` | 943 alan, çakışma yok | akim_bilgi (28), tanima_notlari (83), harita (40 gizli eser), basyapitlar (264 özet + 528 bölüm başlığı) |
| 03-Biyografiler | `uygula.py` → `--yaz` | 153 biyografi, 135 not yenilendi, 20 not eklendi, çakışma yok | biyografiler, eser_notlari |
| Başyapıt redaksiyonu | `uygula.py` → `--yaz` | 1456 + 1180 alan, çakışma yok | basyapitlar (1024 bölüm metni, 432 "bak"), eser_ayrintilari (1180 ayrıntı notu) |
| 01-Hikayeler | betik yok; elle | `data/hikaye_kitabi.json` eklendi (book.json, 66 sanatçı + 36 dizi bölümü, 1302 eser) | yeni dosya |

Ek olarak:
- `biyografiler.json`: her kayda `eserler` (paketin `eserAnahtarlari`, sıra ve anahtar aynen). Eski `kaynak` (Vikipedi) yeni metni
  doğrulamadığı için `onceki_kaynak`'a taşındı; `kaynak.ad` = "Sanat Atlası metni (2026-12, kaynak denetimi bekliyor)".
- Eski hikâye metinleri (`sanatci_hikayeleri.json`, `diziler.json`) yedek olarak değiştirilmedi; uygulama `hikaye_kitabi.json` varken onları göstermez.
- Paketin yardımcı dosyaları bu klasörde: `slots.json` (1460 görsel yerleşimi), `reports.json`, `kontrol.json`. Önizleme HTML'i depoya alınmadı.
- İki birim testi içeriğe bağlıydı, yeni metne göre güncellendi (`birlesme`, `biyografi_v2`). Birim testleri: 462/462.
- Redaksiyon dört ayrıntı notunda deponun denetimini (`scripts/ayrinti/denetle.py`: 2–4 cümle) bozuyordu: üçünde eski metindeki
  noktalı virgüller geri kondu (5 → 3 cümle, sözcükler paketin), Yıldızlı Gece'nin 5. notu (tek cümle) eski metnine döndü. Denetim: 0 hata.
- Paketlerdeki dosyalar birbirinin üstüne kopyalanmadı; kişisel notlar, ilerleme, görseller ve kaynak dosyalarına dokunulmadı.

## Denetimler

- **Biyografiler:** 153 metin paketle birebir, hepsi `\n\n` ile paragraflı, kesilen yok. 155 eser notu birebir. Biyografi ile eser notu
  hiçbir yerde aynı metni taşımıyor. 155 eser anahtarının hepsi katalogda (6'sı "sanatçı|özgün başlık" biçiminde, kurs eserlerinden).
  `sanatci_metinleri.json` bağımlılığı ne sitede ne uygulamada var. Biyografi kayıtlarında eski `bolumler` alanı yok (çift metin yok).
- **Caravaggio:** 1601 Londra Emmaus (`london` / Q318947, aynı görsel) ve 1606 Milano (Q2097931) ayrı görseller; uzun sürümde 42. ve 75. satır.
  Tomassoni bölümü (66–69. satır, dönüm noktası) "Aynı sofraya beş yıl sonra" bölümüne bağlanıyor. Eser notlarında iki Emmaus ayrı.
- **Gauguin:** dönüm noktası "Aline'den gelen son haber" (62); önce Bir Daha Asla (65, haberden önce bitirildiği metinde söyleniyor),
  sonra Nereden Geliyoruz? (68).
- **Ses kayıtları** (anahtar = metnin sha1'i, `ses_dizini.json`): yeni uzun hikâye metninin 4748 paragrafından yalnız 3'ünün kaydı var;
  biyografilerde ve yeni eser notlarında kayıt yok; Galeri ve redaksiyon metinlerinde yok. Eski ayrıntı notlarının 1180 kaydı ve değişen
  eser notlarının 85 kaydı artık hiçbir metne denk gelmiyor (silinmedi). Uygulama eski kaydı yeni metne çalmaz; dizi bölümlerinde Dinle gizlenir.

## Açık kalanlar

1. **Tarihsel iddialar doğrulanmadı.** Paketteki kaynak etiketleri yeni metinleri doğrulamıyor; hikâyelerde kaynakça hikâye düzeyinde.
   Tarih, çeviri, yorum ve kullanım hakları yayından önce ayrıca denetlenmeli (4748 paragraf + 153 biyografi + 155 not + Galeri metinleri).
2. **Düşük puanlı 36 görsel** (`kontrol.json`): 33'ünde eserin adı yakın metinde geçmiyor. Aşağıdaki tablo gözle bakılacakların listesi.
3. **Site (PWA):** sitenin Hikâyeler ekranı hâlâ eski uzun metni gösteriyor (kitap yalnız uygulamada); sitenin başyapıt bölüm metni
   `\n\n`'i boşluğa çeviriyor (688 bölüm artık iki paragraf); Bugün'deki biyografi kaynak bağlantısı `url`'siz kalınca boş bağlantı olur;
   Gotik + Uluslararası Gotik birleşmesi metinleri boşlukla birleştiriyor (paragraf sınırı kayboluyor). Uygulamada bu dördü yok ya da etkisiz.
4. Sesler: Emre baştan kaydedecek; eski kayıtlarla farklar açık iş değil (bu teslimde ses üretilmedi).
5. Yayın (`main` + Cloudflare) Emre'nin kararı; o zamana dek uygulama eski metinleri gösterir.

## Düşük puanlı görseller (kontrol.json)

| Yazı | Satır | Eser | Puan | Yakın metinde adı geçiyor mu? |
|---|---|---|---|---|
| caravaggio | 13 | Hilebazlar (Q663133) | 0.31 | evet (1/1) |
| hieronymus-bosch | 12 | İki Erkek Başı (Q1851182) | 1.75 | hayır/kısmen (0/2) |
| gustave-courbet | 74 | Uyku (Le Sommeil) (Q326503) | 1.5 | evet (2/2) |
| johannes-vermeer | 11 | Pezevenk Kadın (Q63692) | 1.99 | hayır/kısmen (0/2) |
| georges-de-la-tour | 70 | Çobanların Tapınması (Q9402747) | 1.57 | hayır/kısmen (0/2) |
| georges-de-la-tour | 71 | Tütün İçen (Q80113878) | 1.09 | hayır/kısmen (0/1) |
| francisco-de-zurbaran | 66 | Assisili Aziz Franciscus (Q19947676) | 2.15 | hayır/kısmen (0/3) |
| nicolas-poussin | 40 | İsrailoğullarının Çölde Man Toplaması (Q9387720) | 0.9 | hayır/kısmen (0/3) |
| jean-honore-fragonard | 61 | Aşk Çeşmesi (Q20179436) | 1.7 | hayır/kısmen (0/1) |
| jean-honore-fragonard | 68 | İlginç Öğrenci (Q78155713) | 2.71 | hayır/kısmen (0/2) |
| edouard-manet | 60 | Erik (Q731639) | 1.57 | hayır/kısmen (0/1) |
| william-blake | 26 | Merhamet (Q7199551) | 0.67 | hayır/kısmen (0/1) |
| cimabue | 68 | Çarmıha Geriliş (Sağ Transept) (Q16545900) | 1.29 | hayır/kısmen (0/3) |
| duccio-di-buoninsegna | 40 | İsa Havarilerin Ayaklarını Yıkıyor (üst); Son Akşam Yemeği (alt) (Q111821761) | 1.44 | hayır/kısmen (0/5) |
| duccio-di-buoninsegna | 66 | Doğuştan Körün İyileştirilmesi (Q26678230) | 1.5 | hayır/kısmen (0/3) |
| pietro-perugino | 48 | Apollon ile Marsyas (Q673112) | 1.57 | hayır/kısmen (0/2) |
| pietro-perugino | 69 | İsa'nın Vaftiz Edilişi (Q3220286) | 1.15 | hayır/kısmen (0/2) |
| pietro-perugino | 70 | Decemviri Sunak Arkalığı (Q3428061) | 0.91 | hayır/kısmen (0/3) |
| pietro-perugino | 71 | Bahçede Acı Çekme (Q3201606) | 0.98 | hayır/kısmen (0/2) |
| hans-holbein-genc | 66 | Sir Richard Southwell'in Portresi (Q3937666) | 2.87 | hayır/kısmen (0/3) |
| dueller-leonardo-michelangelo | 8 | Davut (cb3171986c7fe) | 2.18 | hayır/kısmen (0/1) |
| dueller-ghiberti-brunelleschi | 21 | Yakup ile Esav (cc6650b46c643) | 1.75 | hayır/kısmen (0/2) |
| ayni-konu-meryemin-evliligi | 21 | San Francesco al Prato Dirilişi (Q3212610) | 1.27 | hayır/kısmen (0/3) |
| ayni-konu-meryemin-evliligi | 22 | Otoportre (Q555821) | 1.27 | hayır/kısmen (0/1) |
| ayni-konu-venus-olympia | 26 | Folies-Bergère'de Bir Bar (Un Bar aux Folies-Bergère) (Q1245354) | 1.09 | hayır/kısmen (0/4) |
| skandallar-veronese-engizisyon | 18 | Levi'nin Evinde Ziyafet (Q951105) | 2.52 | hayır/kısmen (0/3) |
| hastalik-goya | 8 | Büyülenmiş Adam (Q3822732) | 1.57 | hayır/kısmen (0/2) |
| para-durer | 14 | Heller Sunağı (Q323141) | 1.09 | hayır/kısmen (0/2) |
| inanc-michelangelo | 32 | Epifania (Q2709726) | 0.54 | hayır/kısmen (0/1) |
| kiskanclik-vasari | 22 | Ağıt (Q2067212) | 1.4 | hayır/kısmen (0/1) |
| efsaneler-van-gogh-kulagi | 29 | Otoportre (Q3630735) | 2.88 | hayır/kısmen (0/1) |
| efsaneler-leonardo-son-nefes | 17 | Vaftizci Yahya (Q783215) | 1.2 | hayır/kısmen (0/2) |
| intikam-bernini-costanza | 15 | Aziz Petrus Bazilikası Baldakeni (cfdfcfca4b218) | 1.74 | hayır/kısmen (0/4) |
| cokusler-rembrandt-iflas | 17 | Manifaturacılar Loncası Sendikleri (Q1170480) | 1.02 | hayır/kısmen (0/3) |
| cokusler-rembrandt-iflas | 23 | Yahudi Gelin (Q766782) | 0.24 | hayır/kısmen (0/2) |
| cokusler-david-surgun | 32 | Marat'nın Ölümü (Q636537) | 1.63 | evet (2/2) |
