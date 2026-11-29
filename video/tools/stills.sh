#!/bin/bash
# usage: tools/stills.sh frame [frame...]
cd "$(dirname "$0")/.."
for f in "$@"; do npx remotion still src/index.ts Main out/still_$f.png --frame=$f --scale=0.5 --log=error 2>&1 | tail -2; done
