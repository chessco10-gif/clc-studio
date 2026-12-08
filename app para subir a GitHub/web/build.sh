#!/usr/bin/env bash
# Arma el index.html de la app (una sola página) a partir de los módulos y lo copia a la app de iPhone.
set -e
cd "$(dirname "$0")"
{ cat part1.html pure.js plan.js three.js lib.js design.js obra.js ui.js; printf '</script>\n</body>\n</html>\n'; } > index.html
python3 - <<'PY'
s = open('index.html', encoding='utf-8').read(); i = s.rindex('<script>')
open('/tmp/clc_check.js', 'w', encoding='utf-8').write(s[i + 8:s.rindex('</script>')])
PY
node --check /tmp/clc_check.js
cp index.html "../CLCStudio/CLCStudio/index.html"
echo "OK $(wc -c < index.html) bytes"
