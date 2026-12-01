#!/usr/bin/env bash
# Yeni oturumda tek seferlik kurulum
set -e
cd "$(dirname "$0")/.."
npm ci --no-audit --no-fund >/dev/null && echo "✓ npm paketleri"
python3 -c "import librosa" 2>/dev/null || pip install librosa --break-system-packages -q 2>/dev/null
python3 -c "import librosa" && echo "✓ librosa (vuruş tespiti)"
command -v ffmpeg >/dev/null && echo "✓ ffmpeg" || echo "✗ ffmpeg yok"
[ -x /usr/bin/google-chrome ] && echo "✓ Chrome (render)" || echo "✗ /usr/bin/google-chrome yok → remotion.config.ts'deki setBrowserExecutable'ı güncelle"
[ -f .env ] && grep -q ELEVENLABS_API_KEY .env && echo "✓ ElevenLabs anahtarı" || echo "• ElevenLabs anahtarı yok → Bilal'den iste, .env'ye ELEVENLABS_API_KEY=... yaz"
