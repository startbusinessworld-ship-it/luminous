#!/bin/bash
# Finalize a v13 render: Instagram-safe H.264 (yuv420p, limited range, bt709), loudness -14 LUFS.
in=$1; out=$2
ffmpeg -v error -y -i "$in" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -vf "scale=out_range=tv:out_color_matrix=bt709" -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$out"
