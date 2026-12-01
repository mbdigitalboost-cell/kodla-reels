#!/usr/bin/env python3
"""Müzikteki vuruşları bulur → public/videos/<id>/beats.json  ({bpm, beats:[ms], downbeats:[ms]})
Edit modunda kesimler bu vuruşlara oturur (sahne "beats": n).
  python3 scripts/beats.py --video <videoId> [--music public/videos/<id>/music.mp3]
"""
import argparse, json, pathlib
import numpy as np
import librosa

ROOT = pathlib.Path(__file__).resolve().parent.parent
ap = argparse.ArgumentParser()
ap.add_argument("--video", required=True)
ap.add_argument("--music")
a = ap.parse_args()
vdir = ROOT / "public/videos" / a.video
sbp = vdir / "storyboard.json"
sb = json.loads(sbp.read_text()) if sbp.exists() else {}
music = pathlib.Path(a.music) if a.music else ROOT / "public" / sb["music"]["src"]
start_ms = (sb.get("music") or {}).get("startMs", 0)

y, sr = librosa.load(str(music), sr=22050, mono=True, offset=start_ms / 1000)
tempo, frames = librosa.beat.beat_track(y=y, sr=sr, units="frames", tightness=120)
times = librosa.frames_to_time(frames, sr=sr)
# en güçlü vuruşlar: onset gücü yüksek olanlardan her 4'te birini "downbeat" kabul et
onset = librosa.onset.onset_strength(y=y, sr=sr)
strength = onset[np.clip(frames, 0, len(onset) - 1)]
phase = int(np.argmax([strength[i::4].mean() if len(strength[i::4]) else 0 for i in range(4)]))
beats = [round(float(t) * 1000) for t in times]
out = {"bpm": round(float(np.atleast_1d(tempo)[0]), 1), "beats": beats, "downbeats": beats[phase::4]}
(vdir / "beats.json").write_text(json.dumps(out, indent=1))
print(f"ok: {out['bpm']} BPM, {len(beats)} vuruş, ilk vuruş {beats[0] if beats else '-'} ms")
