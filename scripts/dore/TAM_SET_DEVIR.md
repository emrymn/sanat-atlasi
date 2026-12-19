# Doré tam setleri: devir notu (Kutsal Kitap, Perrault Masalları, Don Kişot)

Bu not, Doré kitaplarını tam sete çıkaracak oturum içindir. Dante (Cehennem 76, Araf ve Cennet 60),
Kaybolmuş Cennet (50) ve Yaşlı Denizci (38) bitti ve canlıda (site 1.95.11, sanat-atlasi #323, #324;
nora-sanat #155, #156). Aynı yöntemle kalan üç kitap yapılacak.

## Hedef
| Kitap (eslesme.json adı) | Şu an | Tam set (yaklaşık) | Tasarımın gravürleri |
|---|---|---|---|
| Kutsal Kitap | 8 | ~240 | IA `gustavedore` (numaralı, İngilizce adlı dosyalar: `002 The Creation of Eve.jpg` …) |
| Perrault Masalları | 3 | ~40 | Commons (`La_Belle_au_Bois_Dormant_(136548149).jpg` vb.) |
| Don Kişot | 5 | ~370 (çoğu metin içi küçük resim) | IA `historyofdonquix00cerv_1` (`page/nNN.jpg`) |

Önerilen sıra: Kutsal Kitap → Perrault → Don Kişot. Her kitap ayrı PR olabilir.

## Kurallar (değişmez)
- Metinler, commit ve PR'lar **Türkçe**. Commit kimliği: `GIT_AUTHOR_NAME=emrymn GIT_AUTHOR_EMAIL=emrymn@users.noreply.github.com`
  (committer aynı). Commit ve PR'lara model adı yazma.
- **Yalnız serbest lisanslı görsel** (kamu malı taramalar: Internet Archive, Commons, Gallica, Gutenberg).
  WikiArt ve Meisterdrucke görselleri **asla**.
- Bir esere sanatçı atfı yalnız güvenilir kaynaktan: Doré'nin o kitap için yaptığı levha olduğu belli olmalı.
- `data/sanatcilar.json` içerik alanlarına ve `tools/` klasörüne dokunma. `eslesme.json`'u değiştirme
  (uygulamanın üreticisi tasarım sırasını onunla denetliyor).
- sanat-atlasi'de birleştirme **canlıya çıkar**: kullanıcının açık onayı olmadan birleştirme.
  nora-sanat PR'ı CI `derle` yeşilse birleştirilebilir, ama **site canlıya çıktıktan sonra** (yeni görseller sitede).
- Force-push ve geçmiş yeniden yazma yok.
- Commons buluttan 429 veriyor: Commons'tan indirme Mac'te yapılır (`orijinal_indir.py` örneği). Internet Archive
  buluttan çalışıyor. Tarayıcı kılığına girmek (User-Agent taklidi) yok.
- R2'ye buluttan yazılamaz. Kullanıcı Mac'te yükler (aşağıdaki blok). **Kullanıcıya komutları her zaman tek,
  yapıştırılabilir blok olarak ver** (dal değiştirme dahil); bunu unutmak kullanıcıyı çok kızdırıyor.

## Veri yapısı
- `scripts/dore/tam_setler.json` → `kitaplar["<eslesme kitap adı>"]`: kitabın **bütün** gravürleri metindeki sırayla:
  `{"baslik", "yer"?, "gorsel": {"k":"ia","u","s","l":"Kamu malı","ad","oran"}}` ya da Commons için
  `{"k":"commons","d":"<Dosya_adı.jpg>","l":"Kamu malı"}` (ad/oran yoksa görsel doğrudan Commons'tan gösterilir).
- Tasarımın gravürleri tam sette **aynı görselle** (IA adresi `u` ya da Commons `d`) yer almalı; `katalog_yaz.py`
  onları görsel kimliğiyle eşler ve tasarımın başlığını, yerini ve konu bağlarını korur. Eksikse betik durur.
  Tasarımın başlık ve yerini tam sete aynen yaz (Perrault'da "Peri vaftiz anne" `degisti`: başlığı "Cam ayakkabı").
- `yer` biçimleri: Kutsal Kitap `"Yaratılış 2"`, `"Matta 27"` (Türkçe kitap adı + bölüm); Don Kişot
  `"I. kısım · 5. bölüm"`; Perrault masalın adı (`"Külkedisi"`).
- Başlıklar kısa Türkçe (2–5 kelime), kaynağın alt yazısından/başlığından; uydurma yok.

## Görsel işleme
`scripts/dore/isle.py <kaynak.jpg> "<anahtar>" <çıktı_kökü> --gri [--kirpma]`
- Anahtar: IA için `ia:<u>`, Commons için `commons:<d>` (ad = sha1(anahtar)[:16]).
- Çıktı: `<kök>/gorseller/k/<ad>.jpg` (400), `<kök>/scripts/basyapit_arastirma/gorsel_ek/{b,d}/<ad>.jpg` (1280, 3200).
  Stdout: `ad oran`. Kâğıt kenarını ve alt yazıyı kırpar; koyu tam sayfa görsellerde `--kirpma` kullan.
- Çıktıyı ayrı bir klasöre yaz; `k` kopyalarını bu dalın `gorseller/k/`ine, `b/d` kopyalarını
  `claude/dore-gorsel-ek` dalına (asla main'e birleşmez) koy. Yeni `ad`'ları ve `d` dosya boyutlarını
  `data/gorsel_kaynagi.json` `devasa` / `devasa_bayt`'a ekle (tek satır JSON, sonda satır sonu var).
- **Kırpmaları mutlaka kişi sayfasında (contact sheet) gözle kontrol et.** IA taramalarında `page/nN` numarası
  `_jp2.zip` içindeki dosya numarasıyla aynı değil; görseli `https://archive.org/download/<id>/page/nN.jpg`
  adresinden indir (Kaybolmuş Cennet'te bu yüzden yanlış sayfalar kırpıldı, düzeltildi).

## Adımlar (kitap başına)
1. Kaynağı bul ve **sırayı** kur (kitabın metin sırası). Levha alt yazılarındaki bölüm/dize numarası, Gutenberg'in
   görsel sırası ya da IA dosya numarası iyi ölçüttür. Tasarımın gravürlerinin doğru yere düştüğünü denetle.
2. Görselleri `isle.py --gri` ile işle, kişi sayfasıyla kontrol et.
3. `tam_setler.json`'a kitabı ekle; `python3 scripts/dore/katalog_yaz.py` çalıştır (çıktıda eser sayısı).
4. Sürüm yamasını artır: `sw.js` SURUM, `js/surum.js`, `tests/unit/paket8.test.mjs` (251–253, regex dahil),
   `tests/e2e/paket8.spec.js` (268, 284). Minor artış yenilikler kaydı ister, yalnız yama artır.
5. `KARARLAR.md`'ye bölüm (en üstteki Doré bölümünün üstüne). `node --test "tests/unit/*.test.mjs"` (462 geçmeli).
6. sanat-atlasi'de taslak PR; `claude/dore-gorsel-ek`'e b/d kopyalarını gönder.
7. nora-sanat: `node Testler/kitaplik/donustur.mjs <Atlas-Claude-Dore>/01-Dore/katalog.json <sanat-atlasi>/scripts/dore/eslesme.json <sanat-atlasi>/data`
   (tasarım paketi `katalog.json` kullanıcıdaki Atlas-Claude-Dore zip'inde; yoksa kullanıcıdan iste).
   `Paketler/NoraCekirdek/Tests/NoraCekirdekTests/KitaplikTests.swift` sayılarını güncelle. Dikkat:
   - `kitaplar.map(\.eserler.count)`, `gravurSayisi`, `hepsi.count`, `ara("")`, `ara(...)` sayıları değişir
     (arama alt dize ve her kelime: Python'la `kitapliklar.json` üzerinden hesapla).
   - `v.kitaplar[1].eserler.last` = "Cam ayakkabı" (Perrault'nun son gravürü) ve `v.kitaplar[2].eserler.first` =
     "Şövalyenin dönüşü" (Don Kişot'un ilki) varsayımları sıra değişince bozulur; başlıkla bulacak şekilde düzelt.
   - Swift yok; testler yalnız CI `derle`'de (~6 dk). Taslak PR'ı `POST /pulls/{n}/ccr/ready_for_review` ile hazır yap.
8. Kullanıcıya R2 bloğunu ver; "TAMAM" görünce, **onayıyla** siteyi birleştir, canlıyı doğrula
   (`js/surum.js`, `data/eserler_onbellek.json` Doré sayısı, yeni bir `gorseller/k/<ad>.jpg` 200), sonra uygulamayı birleştir.

## R2 bloğu (kullanıcıya aynen ver, commit mesajını değiştir)
```bash
(
set -e
D=~/sanat-atlasi
[ -f "$D/scripts/basyapit_arastirma/r2_ek_yukle.py" ] || D=$(dirname "$(dirname "$(dirname "$(find ~ -maxdepth 5 -path '*/scripts/basyapit_arastirma/r2_ek_yukle.py' -not -path '*/Library/*' 2>/dev/null | head -1)")")")
[ -f "$D/scripts/basyapit_arastirma/r2_ek_yukle.py" ] || { echo "HATA: sanat-atlasi klasörü bulunamadı"; exit 1; }
cd "$D"; echo "Klasör: $D"
if [ -n "$(git status --porcelain)" ]; then echo "HATA: kaydedilmemiş değişiklik var:"; git status --short; exit 1; fi
git fetch origin
git checkout claude/dore-gorsel-ek
git pull --ff-only origin claude/dore-gorsel-ek
python3 scripts/basyapit_arastirma/r2_ek_yukle.py
git add data/gorsel_kaynagi.json
git commit -m "R2: <kitap> tam seti" || echo "(kaydedilecek değişiklik yok)"
git push origin claude/dore-gorsel-ek
git checkout main
git pull --ff-only origin main
echo "TAMAM: R2 yüklendi, main'e dönüldü"
)
```

## GitHub
GraphQL kapalı, REST kullan: PR aç `gh api repos/O/R/pulls -f title -f head -f base -F draft=true -F body=@dosya`,
birleştir `PUT /pulls/{n}/merge -f merge_method=squash`. Fetch'lerde açık refspec kullan
(`git fetch origin main:refs/remotes/origin/main`).
