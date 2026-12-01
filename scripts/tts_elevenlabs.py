#!/usr/bin/env python3
"""ElevenLabs (doğrudan API) seslendirme + kelime zamanlaması.

Çıktılar:
  public/voiceover.mp3   -> videonun sesi
  public/captions.json   -> Remotion @remotion/captions Caption[] (kelime düzeyinde)

Anahtar koda yazılmaz: ELEVENLABS_API_KEY ortam değişkeninden ya da proje kökündeki .env dosyasından okunur.

Kullanım:
  python3 scripts/tts_elevenlabs.py "metin" [--voice VOICE_ID] [--model eleven_multilingual_v2]
"""
import argparse, base64, json, os, pathlib, re, sys, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public"
OUT.mkdir(exist_ok=True)

DEFAULT_VOICE = "IuRRIAcbQK5AQk1XevPj"  # Doga - Upbeat and Rich (Türkçe, İstanbul)


def load_key() -> str:
    key = os.environ.get("ELEVENLABS_API_KEY")
    env = ROOT / ".env"
    if not key and env.exists():
        for line in env.read_text().splitlines():
            if line.startswith("ELEVENLABS_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"')
    if not key:
        sys.exit("ELEVENLABS_API_KEY bulunamadı (.env veya ortam değişkeni).")
    return key


def tts(text: str, voice: str, model: str, key: str) -> dict:
    body = {
        "text": text,
        "model_id": model,
        "language_code": "tr",
        "voice_settings": {"stability": 0.5, "similarity_boost": 0.75},
    }
    if model.startswith("eleven_v3"):
        body.pop("language_code")  # v3 dili metinden algılar
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs hata {e.code}: {e.read().decode()[:500]}")


def words_from_alignment(al: dict, sentence_text: str) -> list:
    chars, starts, ends = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    words, cur, ws, we = [], "", None, None
    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if cur:
                words.append((cur, ws, we))
            cur, ws = "", None
            continue
        if ws is None:
            ws = s
        cur += ch
        we = e
    if cur:
        words.append((cur, ws, we))

    caps = []
    for i, (w, s, e) in enumerate(words):
        bare = re.sub(r"[.,!?;:…]+$", "", w)
        if not bare:
            continue
        c = {
            "text": (" " if caps else "") + bare,
            "startMs": round(s * 1000, 1),
            "endMs": round(e * 1000, 1),
            "timestampMs": round((s + e) * 500, 1),
            "confidence": 1,
        }
        if re.search(r"[.!?…]$", w):
            c["pageBreakAfter"] = True  # cümle sonu = sahne sınırı
        caps.append(c)
    return caps


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("text")
    ap.add_argument("--voice", default=DEFAULT_VOICE)
    ap.add_argument("--model", default="eleven_multilingual_v2")
    a = ap.parse_args()

    res = tts(a.text, a.voice, a.model, load_key())
    (OUT / "voiceover.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
    al = res.get("normalized_alignment") or res["alignment"]
    caps = words_from_alignment(res["alignment"] or al, a.text)
    (OUT / "captions.json").write_text(json.dumps(caps, ensure_ascii=False, indent=1))
    print(f"ok: {len(caps)} kelime, ses {caps[-1]['endMs']/1000:.2f} sn")


main()
