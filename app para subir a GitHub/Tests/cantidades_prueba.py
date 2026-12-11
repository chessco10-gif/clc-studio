# Prueba de cantidades de material (pure.js materials): casos hechos a mano, uno por uno.
# Si alguien cambia una fórmula y el número cambia, esta prueba lo detiene antes de compilar.
# Uso: python3 Tests/cantidades_prueba.py [ruta/a/index.html]
import json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from web_prueba import chrome  # mismo Chrome que la prueba web

INDEX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'CLCStudio', 'index.html')

# Cuarto de L × W m, alto 2.60, una puerta de 0.90 × 2.10 en el muro 0, plafón liso blanco,
# muros pintados, piso laminado; todo marcado como "se hace". Sin LED ni spots.
CUARTO = '''function cuarto(L, W, toca){ var P = newProject('prueba'); P.pts = rectPts(L, W); P.closed = true;
  P.ops = [{type: 'puerta', wall: 0, pos: 1, w: 0.9, h: 2.1, sill: 0}]; P.cs.led = false; P.cs.spots = false;
  if (toca) P.touch = {c: 1, f: 1, w0: 1, w1: 1, w2: 1, w3: 1}; clampOps(P);
  var o = {}; materials(P).forEach(function(r){ o[r.c] = r.q; }); return o; }'''

CASOS = {
    # 4 × 3: plafón 12 m², perímetro 14 ml; muros 2×(4×2.6)+2×(3×2.6) − puerta 1.89 = 34.51 m² + plafón 12 = 46.51 m² de pintura
    'cuarto 4 × 3': ('cuarto(4, 3, true)', {
        'Panel Light 1.22 × 2.44': 5,                    # 12 × 1.10 / 2.9768 = 4.43 → 5 hojas
        'Listón 3.05 m (cada 61 cm)': 8,                 # 12 / 0.61 × 1.10 / 3.05 = 7.09 → 8
        'Canaleta de carga 3.05 m (cada 1.22 m)': 4,     # 12 / 1.22 × 1.10 / 3.05 = 3.55 → 4
        'Ángulo perimetral 3.05 m': 5,                   # 14 × 1.05 / 3.05 = 4.82 → 5
        'Tornillo para tablaroca': 300,                  # 12 × 25
        'Cinta para juntas (rollo de 75 m)': 1,          # 18 / 75
        'Pasta Ready Mix (caja de 12 kg)': 1,            # 9.6 kg / 12
        'Pintura vinílica, 2 manos': 10,                 # 46.51 × 2 / 10 = 9.30 → 10 L
        'Sellador vinílico': 5,                          # 46.51 / 10 = 4.65 → 5 L
        'Laminado roble natural': 13.2,                  # 12 × 1.10
        'Rodapié': 13.1,                                 # 14 − 0.90 de la puerta
        'Puertas': 1,
    }),
    # 1 × 2.2: 2.2 m² × 25 = 55 tornillos exactos (antes salían 56 por el ruido de los decimales)
    'cuarto 1 × 2.2 (decimales)': ('cuarto(1, 2.2, true)', {
        'Tornillo para tablaroca': 55,
        'Panel Light 1.22 × 2.44': 1,                    # 2.2 × 1.10 / 2.9768 = 0.81 → 1
        'Ángulo perimetral 3.05 m': 3,                   # 6.4 × 1.05 / 3.05 = 2.20 → 3
        'Pintura vinílica, 2 manos': 4,                  # (16.64 − 1.89 + 2.2) × 2 / 10 = 3.39 → 4 L
        'Laminado roble natural': 2.4,                   # 2.2 × 1.10 = 2.42 → 2.4
        'Rodapié': 5.5,                                  # 6.4 − 0.90
    }),
    # Material solo de lo que se hace: si no se tocó nada, solo sale la puerta
    'cuarto sin tocar': ('cuarto(4, 3, false)', {'Puertas': 1}),
}


def main():
    src = open(INDEX, encoding='utf-8').read()
    js = CUARTO + 'var R = {};' + ''.join('R[%s] = %s;' % (json.dumps(k), v[0]) for k, v in CASOS.items())
    spy = ('<script>window.confirm=function(){return false};addEventListener("load",function(){setTimeout(function(){var out;try{' + js +
           'out=R}catch(e){out={fail:e.message}}console.log("@@R"+JSON.stringify(out)+"@@R")},2000)});</script>')
    m = re.search(r'<head[^>]*>', src)
    d = tempfile.mkdtemp()
    try:
        f = os.path.join(d, 'i.html')
        open(f, 'w', encoding='utf-8').write(src[:m.end()] + spy + src[m.end():])
        try:
            p = subprocess.run([chrome(), '--headless=new', '--no-sandbox', '--disable-gpu', '--user-data-dir=' + os.path.join(d, 'u'),
                                '--enable-logging=stderr', '--v=0', '--virtual-time-budget=6000', '--dump-dom', 'file://' + f],
                               capture_output=True, text=True, timeout=120)
            out = p.stdout + p.stderr
        except subprocess.TimeoutExpired as e:
            out = (e.stdout or b'').decode('utf-8', 'ignore') + (e.stderr or b'').decode('utf-8', 'ignore')
    finally:
        shutil.rmtree(d, ignore_errors=True)
    r = re.findall(r'@@R(\{.*?\})@@R', out)
    if not r:
        sys.exit('PRUEBA CANTIDADES FALLÓ: la página no respondió')
    R = json.loads(r[-1])
    if 'fail' in R:
        sys.exit('PRUEBA CANTIDADES FALLÓ: ' + R['fail'])
    mal = []
    for caso, (_, esperado) in CASOS.items():
        got = R.get(caso, {})
        for concepto, q in esperado.items():
            if got.get(concepto) != q:
                mal.append('%s · %s: esperaba %s, salió %s' % (caso, concepto, q, got.get(concepto)))
        if caso == 'cuarto sin tocar' and set(got) != set(esperado):
            mal.append('%s: salió material de más: %s' % (caso, sorted(set(got) - set(esperado))))
        if not mal:
            print('OK', caso)
    if mal:
        sys.exit('PRUEBA CANTIDADES FALLÓ:\n  ' + '\n  '.join(mal))
    print('PRUEBA CANTIDADES OK')


if __name__ == '__main__':
    main()
