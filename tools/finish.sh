#!/usr/bin/env bash
# Render a project, then make the file to post: about -14 LUFS, smaller, ready to stream.
#   bash tools/finish.sh two-fishermen
set -euo pipefail; cd "$(dirname "$0")/.."; export HYPERFRAMES_NO_TELEMETRY=1; mkdir -p renders
npx hyperframes render "projects/$1" --output "renders/$1-master.mp4" --quality high
AF=loudnorm=I=-14:TP=-1.5:LRA=11
M=$(ffmpeg -hide_banner -nostats -i "renders/$1-master.mp4" -vn -af $AF:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
v() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i "renders/$1-master.mp4" -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -af "$AF:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset)" -ar 48000 -c:a aac -b:a 192k -movflags +faststart "renders/$1.mp4"
ls -la "renders/$1.mp4"
