#!/usr/bin/env bash
# Konversi video Playwright (webm) menjadi GIF untuk disematkan di PR.
# Pemakaian: bash scripts/make-gifs.sh phase-2
set -euo pipefail

PHASE="${1:?Pemakaian: make-gifs.sh <nama-fase> (mis. phase-2)}"
OUT="docs/media/$PHASE"
mkdir -p "$OUT"

found=0
while IFS= read -r -d '' vid; do
  found=1
  name="$(basename "$(dirname "$vid")" | sed 's/^media-//;s/-chromium$//')"
  echo "→ $vid → $OUT/$name.gif"
  ffmpeg -y -nostdin -loglevel error -i "$vid" \
    -vf "fps=8,scale=720:-1:flags=lanczos" -loop 0 "$OUT/$name.gif"
done < <(find test-results/media -name '*.webm' -print0 2>/dev/null)

if [ "$found" -eq 0 ]; then
  echo "Tidak ada video .webm di test-results/media — jalankan 'pnpm media:capture' dulu."
fi
