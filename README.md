# Kodla Reels

Claude + Remotion + ElevenLabs ile dikey Reels üretim hattı (MB Digital Boost).
Talimatların tamamı **CLAUDE.md**'de; sahneler **docs/SAHNELER.md**'de.

```bash
bash scripts/setup.sh                       # kurulum
python3 scripts/make.py <videoId>           # ses → render → mastering → kalite kontrol
python3 scripts/auto_edit.py --video ...    # kendi kliplerinden müzikli kurgu
```

| Klasör | İçerik |
|---|---|
| `public/brands/<marka>/brand.json` | Floriva, Rovenna, Zephira, PELETBOX, TinyPuffy, Vellora, LumiPuf |
| `public/videos/<id>/storyboard.json` | Bir videonun sahneleri |
| `src/scenes/` | 18 sahne (kanca, ürün, kanıt, satış, medya) |
| `scripts/` | tts_elevenlabs, beats, prep_media, auto_edit, qc, make |

Örnekler: `public/videos/zephira-test` (voice modu), `public/videos/zephira-edit` (edit modu).
