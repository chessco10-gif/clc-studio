#!/usr/bin/env bash
# Arma el index.html de la app (una sola página, con Three.js adentro) y lo copia a la app de iPhone.
set -e
cd "$(dirname "$0")"
python3 build.py
python3 - <<'PY'
s = open('index.html', encoding='utf-8').read(); i = s.rindex('<script>')
open('/tmp/clc_check.js', 'w', encoding='utf-8').write(s[i + 8:s.rindex('</script>')])
PY
node --check /tmp/clc_check.js
