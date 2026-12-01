#!/usr/bin/env python3
"""Placeholder word timings when no real voiceover exists yet.
Estimates per-word duration from syllable count at a natural Turkish ad pace,
adds pauses after punctuation. Output: public/captions.json (Remotion Caption[]).
Replace with real wordTimings from the TTS provider when available.
Usage: python3 scripts/mock_timings.py "metin"
"""
import json, re, sys, pathlib

TEXT = sys.argv[1]
OUT = pathlib.Path(__file__).resolve().parent.parent / "public"
OUT.mkdir(exist_ok=True)

VOWELS = "aeıioöuüAEIİOÖUÜ"

def syllables(w):
    return max(1, sum(1 for ch in w if ch in VOWELS))

words = TEXT.split()
t = 350.0  # small lead-in ms
captions = []
for i, w in enumerate(words):
    bare = re.sub(r"[.,!?;:]+$", "", w)
    dur = 120 + syllables(bare) * 105  # ms
    start, end = t, t + dur
    captions.append({
        "text": (" " if i > 0 else "") + bare,
        "startMs": round(start, 1),
        "endMs": round(end, 1),
        "timestampMs": round((start + end) / 2, 1),
        "confidence": 1,
    })
    t = end + 50
    if w.endswith((".", "!", "?")):
        t += 380
        captions[-1]["pageBreakAfter"] = True
    elif w.endswith(","):
        t += 160

(OUT / "captions.json").write_text(json.dumps(captions, ensure_ascii=False, indent=1))
print(f"ok: {len(captions)} words, ends at {captions[-1]['endMs']/1000:.2f}s")
