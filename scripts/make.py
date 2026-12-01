#!/usr/bin/env python3
"""Tek komutla video üretimi:  python3 scripts/make.py <videoId> [seçenekler]

  1) voice modunda ses yoksa → ElevenLabs (ya da --mock ile tahmini zamanlama)
  2) müzik varsa ve beats.json yoksa → vuruş tespiti
  3) Remotion render → out/<id>.mp4
  4) mastering (-14 LUFS) + kalite kontrol → out/<id>_final.mp4, out/<id>_final_sheet.jpg
  5) her sahnenin ortasından kare → out/<id>_scenes.jpg (puanlama için)

Seçenekler: --mock (ses üretme), --allow-fallback (plan izin vermezse hazır ses), --retts (sesi yeniden üret),
            --scale 0.5 (hızlı taslak render)
"""
import argparse, json, pathlib, subprocess, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCENE_TONES_MEDIA = {"BeforeAfter", "MediaFull", "TextOnMedia", "Collage"}


def sh(cmd, check_ok=False):
    print("→", " ".join(cmd) if isinstance(cmd, list) else cmd)
    r = subprocess.run(cmd, cwd=ROOT)
    if r.returncode != 0 and not check_ok:
        sys.exit(f"Adım başarısız: {cmd}")
    return r


def sentence_ranges(caps):
    ends = [i for i, c in enumerate(caps) if c.get("pageBreakAfter") or i == len(caps) - 1]
    rs, s = [], 0
    for e in ends:
        rs.append([0 if s == 0 else caps[s]["startMs"], caps[e]["endMs"]])
        s = e + 1
    for i in range(len(rs) - 1):
        rs[i][1] = rs[i + 1][0]
    return rs


def scene_midpoints(sb, caps, beats):
    """src/lib/timing.ts ile aynı mantık (sadece puanlama karesi için)."""
    scenes = sb["scenes"]
    if sb.get("mode") == "voice" and caps:
        rs = sentence_ranges(caps)
        S, N = len(rs), len(scenes)
        last = caps[-1]["endMs"] + sb.get("tailMs", 900)
        assigned = [min(sc.get("sentence", (i * S) // N), S - 1) for i, sc in enumerate(scenes)]
        groups = sorted(set(assigned))
        mids = [0] * N
        for gi, s in enumerate(groups):
            fr = 0 if gi == 0 else rs[s][0]
            to = rs[groups[gi + 1]][0] if gi + 1 < len(groups) else last
            idx = [i for i, x in enumerate(assigned) if x == s]
            ln = (to - fr) / len(idx)
            for j, i in enumerate(idx):
                mids[i] = fr + (j + 0.6) * ln
        return mids
    cur, mids = 0, []
    avg = (beats[-1] - beats[0]) / (len(beats) - 1) if beats and len(beats) > 1 else 500
    for sc in scenes:
        start = cur
        if sc.get("beats") and beats:
            i = next((k for k, b in enumerate(beats) if b >= start - 60), len(beats) - 1)
            t = i + sc["beats"]
            end = beats[t] if t < len(beats) else beats[-1] + (t - len(beats) + 1) * avg
        elif sc.get("beats"):
            end = start + sc["beats"] * avg
        else:
            end = start + sc.get("durationMs", 2000)
        mids.append(start + (end - start) * 0.6)
        cur = end
    return mids


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--mock", action="store_true")
    ap.add_argument("--allow-fallback", action="store_true")
    ap.add_argument("--retts", action="store_true")
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--sheet-only", action="store_true", help="sadece sahne panosunu yeniden üret")
    a = ap.parse_args()

    vdir = ROOT / "public/videos" / a.video
    sbp = vdir / "storyboard.json"
    sb = json.loads(sbp.read_text())

    out = ROOT / "out" / f"{a.video}.mp4"
    if a.sheet_only:
        return scene_sheet(a.video, sbp, vdir, out)

    if sb.get("mode", "voice") == "voice":
        need = a.retts or not (vdir / "captions.json").exists() or (not sb.get("voiceover") and not a.mock)
        if need:
            if a.mock:
                sh(["python3", "scripts/mock_timings.py", "--video", a.video])
            else:
                cmd = ["python3", "scripts/tts_elevenlabs.py", "--video", a.video]
                if a.allow_fallback:
                    cmd.append("--allow-fallback")
                sh(cmd)
    if sb.get("music") and not (vdir / "beats.json").exists():
        sh(["python3", "scripts/beats.py", "--video", a.video])

    out = ROOT / "out" / f"{a.video}.mp4"
    out.parent.mkdir(exist_ok=True)
    cmd = ["npx", "remotion", "render", "Reel", str(out), f"--props={json.dumps({'videoId': a.video})}", "--log=error"]
    if a.scale != 1.0:
        cmd.append(f"--scale={a.scale}")
    sh(cmd)

    sh(["python3", "scripts/qc.py", str(out), "--master"] + (["--draft"] if a.scale != 1.0 else []), check_ok=True)
    scene_sheet(a.video, sbp, vdir, out)


def scene_sheet(video, sbp, vdir, out):
    """Her sahnenin ortasından bir kare → out/<id>_scenes.jpg (puanlama için)."""
    final = out.with_name(out.stem + "_final.mp4")
    src = final if final.exists() else out
    sb = json.loads(sbp.read_text())
    caps = json.loads((vdir / "captions.json").read_text()) if (vdir / "captions.json").exists() else None
    beats = json.loads((vdir / "beats.json").read_text())["beats"] if (vdir / "beats.json").exists() else None
    mids = scene_midpoints(sb, caps, beats)
    sel = "+".join(f"eq(n\\,{round(m / 1000 * 30)})" for m in mids)
    cols = min(len(mids), 4)
    rows = -(-len(mids) // cols)
    sheet = ROOT / "out" / f"{video}_scenes.jpg"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", f"select='{sel}',scale=360:-1,tile={cols}x{rows}:padding=6:color=white",
                    "-vsync", "vfr", "-frames:v", "1", "-q:v", "3", str(sheet)], cwd=ROOT)
    print(f"\nSahne panosu: {sheet}  ({len(mids)} sahne, soldan sağa sırayla)")


if __name__ == "__main__":
    main()
