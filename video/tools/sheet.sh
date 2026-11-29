#!/bin/bash
# usage: tools/sheet.sh out.jpg sec1 sec2 ...   (renders stills at given seconds, tiles 3 per row)
cd "$(dirname "$0")/.."
OUT=$1; shift
rm -rf out/tmp; mkdir -p out/tmp
i=0
for s in "$@"; do
  f=$(python3 -c "print(int($s*30))")
  npx remotion still src/index.ts ${COMP:-Main} out/tmp/$(printf %03d $i).png --frame=$f --scale=0.4 --log=error >/dev/null 2>&1
  i=$((i+1))
done
ffmpeg -v error -y -framerate 1 -i out/tmp/%03d.png -vf "tile=3x$(( (i+2)/3 ))" -frames:v 1 $OUT
