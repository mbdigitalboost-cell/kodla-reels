#!/usr/bin/env python3
"""Ses yokken tahmini kelime zamanlaması (önizleme için). Gerçek seste tts_elevenlabs.py kullan.
  python3 scripts/mock_timings.py --video <videoId> [--text "..."]
"""
import argparse, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOWELS = "aeıioöuüAEIİOÖUÜ"

ap = argparse.ArgumentParser()
ap.add_argument("--video", required=True)
ap.add_argument("--text")
a = ap.parse_args()
vdir = ROOT / "public/videos" / a.video
sb = json.loads((vdir / "storyboard.json").read_text())
text = a.text or sb["script"]

t, caps = 350.0, []
for w in text.split():
    bare = re.sub(r"[.,!?;:…]+$", "", w)
    dur = 120 + max(1, sum(ch in VOWELS for ch in bare)) * 105
    c = {"text": (" " if caps else "") + bare, "startMs": round(t, 1), "endMs": round(t + dur, 1),
         "timestampMs": round(t + dur / 2, 1), "confidence": 1}
    t += dur + 50
    if re.search(r"[.!?…]$", w):
        t += 380
        c["pageBreakAfter"] = True
    elif w.endswith(","):
        t += 160
    caps.append(c)
(vdir / "captions.json").write_text(json.dumps(caps, ensure_ascii=False, indent=1))
sb["voiceover"] = None
(vdir / "storyboard.json").write_text(json.dumps(sb, ensure_ascii=False, indent=2))
print(f"ok (tahmini): {len(caps)} kelime, {caps[-1]['endMs']/1000:.2f} sn")
