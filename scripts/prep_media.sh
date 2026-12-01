#!/usr/bin/env bash
# Kullanıcı medyasını Remotion için hazırlar → public/videos/<id>/media/
#  - Videolar: H.264, sabit 30 fps, yuv420p, en fazla 1080x1920 (dikeye uygun), ses korunur
#  - Fotoğraflar: en fazla 2160 px, JPEG kalite 92 (Ken Burns yakınlaşmasında netlik kalsın)
# Kullanım: scripts/prep_media.sh <videoId> dosya1 [dosya2 ...]
set -euo pipefail
id="$1"; shift
out="$(dirname "$0")/../public/videos/$id/media"
mkdir -p "$out"
for f in "$@"; do
  base="$(basename "${f%.*}" | tr ' ' '_' )"
  case "${f,,}" in
    *.mp4|*.mov|*.m4v|*.webm|*.mkv)
      ffmpeg -v error -y -i "$f" -vf "scale='min(1080,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease,fps=30,format=yuv420p" \
        -c:v libx264 -preset veryfast -crf 18 -c:a aac -b:a 192k -movflags +faststart "$out/$base.mp4"
      echo "video: media/$base.mp4 ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out/$base.mp4") sn)";;
    *.jpg|*.jpeg|*.png|*.webp|*.heic)
      ffmpeg -v error -y -i "$f" -vf "scale='min(2160,iw)':-2" -q:v 2 "$out/$base.jpg"
      echo "foto: media/$base.jpg";;
    *.mp3|*.wav|*.m4a|*.aac)
      ffmpeg -v error -y -i "$f" -ar 44100 -b:a 192k "$out/../music.mp3"
      echo "müzik: music.mp3";;
    *) echo "atlandı: $f";;
  esac
done
