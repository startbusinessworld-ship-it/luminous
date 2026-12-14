#!/usr/bin/env bash
# Downloads the real source assets into public/ (needs the "luminous (video assets)"
# cloud environment, which allows d8j0ntlcm91z4.cloudfront.net and elevenlabsusercontent.com).
# Usage: VO_URL="<signed ElevenLabs mp3 url>" scripts/fetch-assets.sh
set -euo pipefail
cd "$(dirname "$0")/../public"
H=https://d8j0ntlcm91z4.cloudfront.net/user_3CCSavpho7yqd18YAAojSSXVXWj
curl -fsSL -o bg.png      "$H/hf_20261214_171140_73ee21ae-5b51-4a7f-bcc2-3944d6002eef.png"
curl -fsSL -o calm.png    "$H/hf_20261214_171303_fdcfced9-7480-40b3-815d-0b49523f8fdb.png"
curl -fsSL -o worried.png "$H/hf_20261214_171601_289f906c-ce57-414a-87c6-026cef7f99b9.png"
curl -fsSL -o happy.png   "$H/hf_20261214_171602_11d1ffc3-e0c4-4829-b020-208989315c4c.png"
if [ -n "${VO_URL:-}" ]; then curl -fsSL -o vo.mp3 "$VO_URL"; fi
ls -la
