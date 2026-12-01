#!/usr/bin/env python3
"""Edit modu: elindeki klip/fotoğrafları müziğin vuruşlarına göre kesen storyboard üretir.

  python3 scripts/auto_edit.py --video <id> --brand zephira \\
      --hook "Uzaktan bakan *gerçek* sanıyor" \\
      --texts "Piton deseni" "6 renk" "12,6 gram" \\
      --cta "Koleksiyonu keşfet" [--beats-per-cut 2] [--order dosya1.jpg dosya2.mp4 ...]

Kurallar (kaliteli kurgu için):
  - İlk sahne kanca: ilk medya + büyük başlık, 4 vuruş (≈2 sn @120 BPM)
  - Kesimler vuruşa oturur; temel ritim --beats-per-cut, her 4. kesimde tempo kırılır (1 vuruşluk hızlı kesim)
  - Ken Burns yönleri sırayla değişir (aynı hareket art arda gelmez)
  - Güçlü vuruşlarda (downbeat) flaş/zoom geçiş, diğerlerinde düz kesim
  - Yazılar sırayla klip üstlerine dağıtılır (her yazı en az 2 vuruş ekranda)
  - 4+ fotoğraf varsa ortada bir kolaj, sonda CTA (6 vuruş)
"""
import argparse, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("--video", required=True)
ap.add_argument("--brand", required=True)
ap.add_argument("--hook", required=True)
ap.add_argument("--texts", nargs="*", default=[])
ap.add_argument("--cta")
ap.add_argument("--beats-per-cut", type=int, default=2)
ap.add_argument("--order", nargs="*")
ap.add_argument("--music-volume", type=float, default=0.9)
a = ap.parse_args()

vdir = ROOT / "public/videos" / a.video
media_dir = vdir / "media"
files = a.order or sorted(p.name for p in media_dir.iterdir() if p.suffix.lower() in (".jpg", ".png", ".mp4"))
rel = lambda f: f"videos/{a.video}/media/{f}"
photos = [f for f in files if not f.endswith(".mp4")]
directions = ["in", "left", "out", "right", "up"]

scenes = [{
    "type": "TextOnMedia", "beats": 4, "transition": "cut",
    "props": {"src": rel(files[0]), "headline": a.hook, "kenBurns": "in", "strength": 0.14},
}]
texts = list(a.texts)
body = files[1:]
collage_at = len(body) // 2 if len(photos) >= 4 else -1
for i, f in enumerate(body):
    if i == collage_at:
        scenes.append({"type": "Collage", "beats": 4, "transition": "flash",
                       "props": {"items": [rel(p) for p in photos[:4]], "title": texts.pop(0) if texts else None}})
    fast = (i % 4 == 3)
    beats = 1 if fast else a.beats_per_cut
    overlay = texts.pop(0) if texts and not fast else None
    if overlay:
        beats = max(beats, 2)
    scenes.append({
        "type": "MediaFull", "beats": beats,
        "transition": "zoom" if i % 4 == 0 else ("flash" if i % 8 == 6 else "cut"),
        "props": {"src": rel(f), "kenBurns": directions[i % len(directions)], "strength": 0.12,
                  **({"overlayText": overlay} if overlay else {})},
    })
scenes.append({"type": "CTA", "beats": 6, "transition": "fade",
               "props": {"sub": a.cta or "", "image": rel(photos[0]) if photos else None}})

sbp = vdir / "storyboard.json"
music = "music.mp3" if (vdir / "music.mp3").exists() else None
sb = {
    "brand": a.brand, "mode": "edit", "captions": {"enabled": False},
    "music": {"src": f"videos/{a.video}/{music}", "volume": a.music_volume, "duckTo": 0.15} if music else None,
    "scenes": scenes,
}
sbp.write_text(json.dumps(sb, ensure_ascii=False, indent=2))
print(f"ok: {len(scenes)} sahne → {sbp.relative_to(ROOT)}" + ("" if music else "  (UYARI: music.mp3 yok, süreler 2 sn varsayıldı)"))
