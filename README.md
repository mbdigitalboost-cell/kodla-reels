# Kodla Reels Hattı

Claude + Remotion + ElevenLabs ile tek satırdan dikey (1080×1920, 30 fps) Reels.
Video bir yapay zekâ video modelinden gelmez: her sahne bir React bileşenidir, Remotion kare kare çizer.

## Yeni oturumda kurulum

```bash
git clone <bu depo> reels-hatti && cd reels-hatti
npm i
echo "ELEVENLABS_API_KEY=..." > .env   # anahtar asla depoya girmez (.gitignore)
```

Bulut ortamında Chrome indirilemediği için `remotion.config.ts` kurulu `/usr/bin/google-chrome`'u kullanır.

## Akış

1. Senaryoyu yaz (ilk cümle kanca, son cümle çağrı).
2. Ses + kelime zamanlaması:
   ```bash
   python3 scripts/tts_elevenlabs.py "senaryo metni" --voice <VOICE_ID>
   ```
   → `public/voiceover.mp3` + `public/captions.json` (Remotion Caption[]; cümle sonları `pageBreakAfter`)
3. Ses yoksa tahmini zamanlama: `python3 scripts/mock_timings.py "senaryo metni"`
4. Sahneleri markaya göre düzenle: `src/palette.ts`, `src/scenes.tsx`
5. Kareleri puanla: `npx remotion still FlorivaReel out/f.png --frame=45`
6. Render: `npx remotion render FlorivaReel out/video.mp4`
   Sesli videoda: `ffmpeg -i out/video.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy out/final.mp4`

## Dosyalar

| Dosya | Görevi |
|---|---|
| `src/Captions.tsx` | Kinetik altyazı: 3-4 kelime, konuşulan kelime vurgulu, güvenli alanda |
| `src/fonts.tsx` | Montserrat (Türkçe karakterler için latin + latin-ext) |
| `src/palette.ts` | Marka renkleri |
| `src/scenes.tsx` | Sahne bileşenleri (Kanca, Özellik, Nefes, CTA) |
| `src/FlorivaReel.tsx` | Cümle sınırlarından sahneleri kurar, ses + altyazıyı bağlar |
| `src/Root.tsx` | Kompozisyon; süreyi son kelimeden hesaplar |
| `scripts/tts_elevenlabs.py` | ElevenLabs with-timestamps → ses + kelime zamanlaması |
| `scripts/mock_timings.py` | Ses olmadan tahmini zamanlama |

## Ses notu

ElevenLabs ücretsiz planda API'den yalnızca hazır sesler kullanılabilir. Kütüphane sesleri
(Umit Dogan `dDcfsSsiSzmphdMGCECb`, Doga `IuRRIAcbQK5AQk1XevPj`) ücretli plan ister.
API anahtarında "Text to Speech: Access" ve "Voices: Read" izinleri açık olmalı.
