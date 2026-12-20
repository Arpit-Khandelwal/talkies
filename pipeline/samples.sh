set -e
for f in raja moon train; do
 i=1
 [ "$f" != moon ] || i=8
 [ "$f" != train ] || i=5
 ffmpeg -v error -y -i "cache/$f-$i.wav" -b:a 128k "public/$f-voice.mp3"
done
