set -e
ffprobe -v error -show_entries stream=duration,codec_name public/$1.mp4
ffmpeg -i public/$1.mp4 -af ebur128=peak=true -f null - 2>&1|tail -14
