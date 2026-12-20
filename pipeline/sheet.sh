#!/usr/bin/env bash
set -euo pipefail
mkdir -p sheets
ffmpeg -loglevel error -y -ss "${2:-0}" -t "${3:-2000}" -i "films/$1.mp4" \
  -vf "fps=${4:-1},scale=${5:-128}:-2,tile=${6:-10x10}:padding=1" \
  -q:v 3 "sheets/$1-${2:-all}-%02d.jpg"
