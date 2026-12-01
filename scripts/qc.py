#!/usr/bin/env python3
"""Render sonrası kalite kontrol + ses mastering.

  python3 scripts/qc.py out/video.mp4              -> rapor + out/video_sheet.jpg (kare panosu)
  python3 scripts/qc.py out/video.mp4 --master     -> önce -14 LUFS / -1.5 dBTP'ye çeker (out/video_final.mp4)

Kontroller: 1080x1920, 30 fps, süre 5-90 sn, ses seviyesi (-14±1.5 LUFS), tepe (≤ -1 dBTP),
uzun siyah/donuk ekran, uzun sessizlik.
"""
import argparse, json, pathlib, re, subprocess, sys


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(p):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", str(p)])
    return json.loads(r.stdout)


def loudness(p):
    r = run(["ffmpeg", "-hide_banner", "-i", str(p), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    return json.loads(m.group(0)) if m else None


def _lufs(path, af=None):
    cmd = ["ffmpeg", "-hide_banner", "-i", str(path)]
    cmd += ["-af", (af + "," if af else "") + "ebur128=peak=true", "-f", "null", "-"]
    err = run(cmd).stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", err)
    return float(i[-1]) if i else None


def master(src, dst, target=-14.0):
    """Reels mastering (müzikte de konuşmada da tutarlı):
    1) hafif sıkıştırma + tepe sınırlama (dinamik aralığı toparlar)
    2) ölç → hedefe kalan kazancı hesapla
    3) kazanç + son güvenlik limitleyicisi (-2.5 dBFS; AAC sonrası tepe ≤ -1 dBTP kalır)"""
    pre = "acompressor=threshold=-22dB:ratio=3:attack=3:release=100:makeup=1,alimiter=limit=0.5:attack=1:release=40:level=false"
    measured = _lufs(src, pre)
    if measured is None or measured < -70:
        return False
    gain = max(-20.0, min(30.0, target - measured))
    for _ in range(2):  # limitleyicinin yediği seviyeyi tek turda telafi et
        ok = _render_master(src, dst, pre, gain)
        out_i = _lufs(dst) if ok else None
        if out_i is None or abs(target - out_i) <= 0.5:
            return ok
        gain += target - out_i
    return ok


def _render_master(src, dst, pre, gain):
    # gerçek tepe (true-peak) sınırlama: 192 kHz'de limitle, sonra 48 kHz'e indir
    af = (f"{pre},volume={gain:.2f}dB,aresample=192000,"
          "alimiter=limit=0.7:attack=1:release=50:level=false,lowpass=f=19000,aresample=48000")
    r = run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", af,
             "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(dst)])
    return r.returncode == 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--master", action="store_true")
    ap.add_argument("--draft", action="store_true", help="yarı boyut taslak: boyut kontrolünü atla")
    a = ap.parse_args()
    src = pathlib.Path(a.video)
    info = probe(src)
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    if a.master and has_audio:
        dst = src.with_name(src.stem + "_final.mp4")
        if master(src, dst):
            print(f"mastering: {dst}")
            src, info = dst, probe(dst)

    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    dur = float(info["format"]["duration"])
    num, den = map(int, v["r_frame_rate"].split("/"))
    fps = num / den
    checks = []
    if not a.draft:
        checks.append(("Boyut 1080x1920", v["width"] == 1080 and v["height"] == 1920, f"{v['width']}x{v['height']}"))
    checks.append(("30 fps", abs(fps - 30) < 0.01, f"{fps:.2f}"))
    checks.append(("Süre 5-90 sn", 5 <= dur <= 90, f"{dur:.1f} sn"))

    if has_audio:
        m = loudness(src)
        if m:
            i, tp = float(m["input_i"]), float(m["input_tp"])
            checks.append(("Ses seviyesi ≈ -14 LUFS", abs(i + 14) <= 1.5, f"{i:.1f} LUFS"))
            checks.append(("Tepe ≤ -1 dBTP (kırpılma yok)", tp <= -1.0, f"{tp:.1f} dBTP"))
        sil = run(["ffmpeg", "-hide_banner", "-i", str(src), "-af", "silencedetect=n=-45dB:d=1.5", "-f", "null", "-"]).stderr
        n_sil = len(re.findall(r"silence_start", sil))
        checks.append(("1.5 sn'den uzun sessizlik yok", n_sil == 0, f"{n_sil} adet"))
    else:
        checks.append(("Ses var", False, "ses kanalı yok (sessiz video)"))

    bd = run(["ffmpeg", "-hide_banner", "-i", str(src), "-vf", "blackdetect=d=0.5:pix_th=0.08", "-an", "-f", "null", "-"]).stderr
    n_black = len(re.findall(r"black_start", bd))
    checks.append(("Siyah ekran yok (>0.5 sn)", n_black == 0, f"{n_black} adet"))
    fr = run(["ffmpeg", "-hide_banner", "-i", str(src), "-vf", "freezedetect=n=0.002:d=2.5", "-an", "-f", "null", "-"]).stderr
    n_freeze = len(re.findall(r"freeze_start", fr))
    checks.append(("Donuk ekran yok (>2.5 sn)", n_freeze == 0, f"{n_freeze} adet"))

    # kare panosu: 12 eşit aralıklı kare, 4x3
    sheet = src.with_name(src.stem + "_sheet.jpg")
    step = dur / 12
    run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", f"fps=1/{step:.3f},scale=270:-1,tile=4x3:padding=6:color=white", "-frames:v", "1", "-q:v", "3", str(sheet)])

    ok = all(c[1] for c in checks)
    for name, passed, val in checks:
        print(f"  {'✓' if passed else '✗'} {name:34s} {val}")
    print(f"\n{'GEÇTİ' if ok else 'SORUN VAR'} — kare panosu: {sheet}")
    sys.exit(0 if ok else 1)


main()
