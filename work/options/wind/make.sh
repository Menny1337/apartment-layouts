set -e
node wind/preview.cjs 'https://menny1337.github.io/apartment-layouts/?v=42ce502'
ls -lh wind/capture.webm;xxd -l 24 wind/capture.webm
ffmpeg -loglevel error -y -i wind/capture.webm -ss 1.0 -t 11.8 -af 'volume=22dB,afade=in:d=0.15,afade=out:st=11.45:d=0.35' -vf fps=24 -pix_fmt yuv420p -c:v libx264 -crf 16 -c:a aac -b:a 160k -movflags +faststart ../../outputs/Garden-breeze.mp4
ffmpeg -hide_banner -i ../../outputs/Garden-breeze.mp4 -vf 'freezedetect=n=-68dB:d=0.65' -af volumedetect -f null - 2>&1 |grep -E 'Duration|freeze_|volume:|Video:|Audio:'|head
