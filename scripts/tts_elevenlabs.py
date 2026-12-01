#!/usr/bin/env python3
"""ElevenLabs (doğrudan API) seslendirme + kelime zamanlaması.

  python3 scripts/tts_elevenlabs.py --video <videoId>
      storyboard.json'daki script + voice ile seslendirir;
      public/videos/<id>/voiceover.mp3 + captions.json yazar, storyboard'a voiceover yolunu ekler.

  python3 scripts/tts_elevenlabs.py --video <videoId> --text "..." --voice <ID>   (storyboard'u ezer)

Anahtar: ELEVENLABS_API_KEY ortam değişkeni ya da proje kökündeki .env (asla koda/depoya yazılmaz).
"""
import argparse, base64, json, os, pathlib, re, sys, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEFAULT_VOICE = "dDcfsSsiSzmphdMGCECb"  # Umit Dogan (TR, enerjik) — ücretli plan ister
FREE_FALLBACK = "TX3LPaxmHKxFdv7VOQHJ"  # Liam (hazır ses, ücretsiz planda çalışır)


def load_key() -> str:
    key = os.environ.get("ELEVENLABS_API_KEY")
    env = ROOT / ".env"
    if not key and env.exists():
        for line in env.read_text().splitlines():
            if line.startswith("ELEVENLABS_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"')
    if not key:
        sys.exit("ELEVENLABS_API_KEY yok. Bilal'den anahtarı iste ve .env'ye yaz.")
    return key


def tts(text, voice, model, key):
    body = {"text": text, "model_id": model, "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}
    if not model.startswith("eleven_v3"):
        body["language_code"] = "tr"
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return json.loads(r.read()), None
    except urllib.error.HTTPError as e:
        return None, (e.code, e.read().decode()[:400])


def to_captions(al):
    words, cur, ws, we = [], "", None, None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append((cur, ws, we))
            cur, ws = "", None
            continue
        if ws is None:
            ws = s
        cur, we = cur + ch, e
    if cur:
        words.append((cur, ws, we))
    caps = []
    for w, s, e in words:
        bare = re.sub(r"[.,!?;:…\"“”]+$", "", w).lstrip("\"“")
        if not bare:
            continue
        c = {"text": (" " if caps else "") + bare, "startMs": round(s * 1000, 1), "endMs": round(e * 1000, 1),
             "timestampMs": round((s + e) * 500, 1), "confidence": 1}
        if re.search(r"[.!?…][\"”]?$", w):
            c["pageBreakAfter"] = True
        caps.append(c)
    return caps


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--text")
    ap.add_argument("--voice")
    ap.add_argument("--model")
    ap.add_argument("--allow-fallback", action="store_true", help="Ses plan yüzünden reddedilirse ücretsiz hazır sese geç")
    a = ap.parse_args()

    vdir = ROOT / "public/videos" / a.video
    sbp = vdir / "storyboard.json"
    sb = json.loads(sbp.read_text()) if sbp.exists() else {}
    text = a.text or sb.get("script")
    if not text:
        sys.exit("Metin yok: storyboard.json'a 'script' ekle ya da --text ver.")
    voice = a.voice or (sb.get("voice") or {}).get("voiceId") or DEFAULT_VOICE
    model = a.model or (sb.get("voice") or {}).get("model") or "eleven_multilingual_v2"

    key = load_key()
    res, err = tts(text, voice, model, key)
    if err and err[0] in (400, 402) and ("tier" in err[1] or "paid" in err[1] or "library" in err[1]):
        msg = f"Bu ses ({voice}) mevcut ElevenLabs planında API'den kullanılamıyor."
        if not a.allow_fallback:
            sys.exit(msg + " Planı yükselt ya da --allow-fallback ile hazır sese geç.")
        print(msg, "Hazır sese geçiliyor:", FREE_FALLBACK)
        voice = FREE_FALLBACK
        res, err = tts(text, voice, model, key)
    if err:
        sys.exit(f"ElevenLabs hata {err[0]}: {err[1]}")

    vdir.mkdir(parents=True, exist_ok=True)
    (vdir / "voiceover.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
    caps = to_captions(res["alignment"])
    (vdir / "captions.json").write_text(json.dumps(caps, ensure_ascii=False, indent=1))
    if sb:
        sb["voiceover"] = f"videos/{a.video}/voiceover.mp3"
        sb.setdefault("voice", {})["usedVoiceId"] = voice
        sbp.write_text(json.dumps(sb, ensure_ascii=False, indent=2))
    sentences = sum(1 for c in caps if c.get("pageBreakAfter"))
    print(f"ok: {len(caps)} kelime, {sentences} cümle, {caps[-1]['endMs']/1000:.2f} sn — ses: {voice}")


main()
