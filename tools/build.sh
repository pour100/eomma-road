#!/bin/sh
# source/game.html(원본) + source/paywall.html(결제 잠금) → gzip → p0.bin~p7.bin
set -e
cd "$(dirname "$0")/.."
python3 - <<'PY'
import gzip, math
s = open("source/game.html", encoding="utf-8").read()
pw = open("source/paywall.html", encoding="utf-8").read()
marker = '<div id="crt"></div>'
assert s.count(marker) == 1
s = s.replace(marker, pw + marker)
data = gzip.compress(s.encode("utf-8"), 9, mtime=0)
n = 8; size = math.ceil(len(data) / n)
for i in range(n):
    open(f"p{i}.bin", "wb").write(data[i*size:(i+1)*size])
print("built", len(s), "->", len(data), "bytes")
PY
