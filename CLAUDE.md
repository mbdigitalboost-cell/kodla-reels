# Kodla Reels — Claude talimatları

Bilal'in (MB Digital Boost) mağazaları ve müşterileri için dikey Reels üretim hattı.
Video bir yapay zekâ video modelinden gelmez: her sahne React bileşenidir, Remotion kare kare çizer.
İletişim Türkçe; Bilal teknik detay değil sonuç ister. Kilit kararlarda (senaryo, ses, müzik) onay al, sonra sonuna kadar bitir.

## İlk iş (her yeni oturumda)
```bash
bash scripts/setup.sh          # npm ci + librosa + Chrome ayarı kontrolü
```
ElevenLabs anahtarı oturumla silinir: `.env` yoksa Bilal'den iste ve `ELEVENLABS_API_KEY=...` olarak `.env`'ye yaz.
Anahtarı asla koda, commit'e, storyboard'a ya da yanıt metnine yazma. Anahtarda "Text to Speech: Access" + "Voices: Read" izni gerekir.

## İki mod
| Mod | Ne zaman | Zamanlamayı belirleyen |
|---|---|---|
| `voice` | Seslendirmeli tanıtım/reklam (ürün fotoğrafı ya da kodla çizim) | Seslendirmenin cümleleri (sahne `sentence`) |
| `edit` | Bilal'in kendi klipleri/fotoğrafları (Google Flow klipleri, ürün çekimleri) + müzik | Müzik vuruşları (sahne `beats`) ya da `durationMs` |

## Video klasörü
`public/videos/<videoId>/` → `storyboard.json`, `media/`, `music.mp3`, `voiceover.mp3`, `captions.json`, `beats.json`
(son üçünü betikler üretir). Marka: `public/brands/<slug>/brand.json`.

## Akış — voice modu
1. **Ürünü öğren**: mağaza açıksa `curl https://<domain>/products.json` → başlık, açıklama, fiyat, varyant, görseller. Fiyat/özellik **uydurma**; yalnız mağazadaki bilgiyi kullan.
2. **Senaryo** (onaya sun): 15-25 sn, ~2.7 kelime/sn. İlk cümle kanca (aşağıdaki kalıplardan), son cümle net çağrı. Rakamları yazıyla yaz ("on iki buçuk gram", "bin dokuz yüz doksan dokuz lira") ki seslendirme doğru okusun.
3. **Görseller**: `scripts/prep_media.sh <id> dosyalar...` (ürün görsellerini mağazadan indir).
4. **Storyboard**: her cümleye bir sahne (`sentence: i`). Bir cümleye iki sahne verilirse süre eşit bölünür. Sahne kataloğu: `docs/SAHNELER.md`.
5. **Üret**: `python3 scripts/make.py <id>` → ses + zamanlama + render + mastering + kalite kontrol + sahne panosu.
   Ses henüz onaylanmadıysa önizleme: `--mock`. Plan sesi reddederse: `--allow-fallback`.
6. **Puanla**: `out/<id>_scenes.jpg`'yi Read ile aç, her sahneye 10 üzerinden puan ver:
   kanca ilk 2 sn'de mi? ekranın yarısından fazlası boş mu? yazı okunuyor mu (özellikle açık zeminde)? hareket var mı? tempo kırılıyor mu?
   7 altını düzelt, en çok 3 tur. Sonra `out/<id>_final.mp4`'ü gönder.

## Akış — edit modu
1. Medya + müzik: `scripts/prep_media.sh <id> klipler... muzik.mp3` (müzik → `music.mp3`).
2. Kurgu: `python3 scripts/auto_edit.py --video <id> --brand <slug> --hook "..." --texts "..." "..." --cta "..." --order dosya1 dosya2 ...`
   (ilk dosya kanca görseli olur; sıralamayı hikâyeye göre ver: dikkat → ürün → detay → çeşit → fiyat → CTA)
3. `python3 scripts/make.py <id>` (vuruşları kendisi bulur). Puanlama aynı.
   Elle ince ayar: storyboard'da sahne `beats`, `kenBurns`, `transition`, `trimStartMs` değiştir.

## Kalite kuralları (değişmez)
- 1080×1920, 30 fps. Ses −14 LUFS, tepe ≤ −1 dBTP (`qc.py --master` sağlar). QC "SORUN VAR" derse teslim etme.
- İlk 3 sn kancadır: giriş, selam, logo animasyonu yok; ilk kare vaadin kendisi.
- En geç 2-3 sn'de bir sahne/yazı/vurgu değişir; 3-4 hızlı sahneden sonra bir sakin sahne (Statement/Stat).
- Altyazı: ekranda en çok 3-4 kelime, konuşulan kelime marka vurgu rengiyle; alt ~330 px Instagram arayüzüne ayrılı, içerik oraya girmez.
- Medya üstündeki yazıda `shadow` ve üst karartma şart (açık renkli fotoğrafta beyaz yazı kaybolur).
- Hızlı kesimlerde (1 vuruş) geçiş `cut` olsun; flaş/zoom güçlü vuruşlara.
- Yalnız marka renkleri/fontları; görsel yoksa kodla çizilen yer tutucu (ProductVisual) kullanılır, gerçek ürün görseli her zaman tercih.
- Telifli müzik kullanma; Bilal'in verdiği müziği kullan. Organik paylaşımda müziği Instagram'dan eklemek de seçenek (o zaman `music: null`).

## Kanca kalıpları (kütüphane — beğenilen yeni kalıp buraya eklenir)
1. Yeniden çerçeve: "Bu sadece bir X değil."
2. Algı/şaşırtma: "Uzaktan bakan gerçek sanıyor."
3. İtiraz çevirme: "X pahalı mı? Asıl pahalı olan…"
4. Yanlış inanış: "Herkes X sanıyor, oysa…"
5. Soru: "Hedef kitlenin can alıcı sorusu?"
6. Rakam: "12,6 gram. Gün boyu hissetmezsin."

## Ses (ElevenLabs, doğrudan API — Composio/Creative Claw TTS kullanma)
- Varsayılan: Umit Dogan `dDcfsSsiSzmphdMGCECb` (TR, enerjik). Alternatif: Doga `IuRRIAcbQK5AQk1XevPj` (Creator planı ister).
- Ücretsiz planda kütüphane sesleri API'den çalışmaz → `--allow-fallback` hazır sese (Liam) geçer; bunu Bilal'e söyle.
- Hesaptaki sesleri listele: `curl -H "xi-api-key: $KEY" https://api.elevenlabs.io/v2/voices`.

## Markalar
`public/brands/*/brand.json` (renkler, fontlar mağaza sitelerinden çekildi). Yeni marka:
sitenin HTML'inden renk/font/logo çıkar → brand.json yaz → `npm i @fontsource/<font>` → `python3 scripts/sync_fonts.py`.

## Ortam notları
- Remotion Chrome indiremez (remotion.media kapalı) → `remotion.config.ts` kurulu `/usr/bin/google-chrome`'u kullanır.
- Studio önizleme: `npx remotion studio` → Reel kompozisyonu, props'ta `videoId`.
- Değişiklikleri `main`'e commit + push et (Bilal'in yeni oturumları buradan çeker).
