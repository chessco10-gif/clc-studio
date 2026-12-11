# Arma el index.html de la app (una sola página) a partir de los módulos y lo copia a la app de iPhone.
# Mete Three.js (vendor/three.r128.min.js) DENTRO de la página: así el 3D funciona sin internet
# (en la obra sin señal) y el archivo/enlace que se manda al cliente también.
# Uso (Windows o Linux): python web/build.py
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PARTES = ['part1.html', 'pure.js', 'plan.js', 'three.js', 'lib.js', 'design.js', 'procesos.js', 'obra.js', 'ui.js']
# procesos.js es COPIA IDÉNTICA del panel (SITIO WEB …/portal/panel/procesos.js): no se edita aquí. Su huella se revisa en Tests/web_prueba.py.
PROCESOS_SHA = '1c9b23f0f230a53d8e2a2239b8d88eb33f1cab124aad49ad77ae276735c3727e'
CDN = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'


def leer(n):
    with open(os.path.join(HERE, n), encoding='utf-8') as f:
        return f.read()


def main():
    s = ''.join(leer(n) for n in PARTES) + '</script>\n</body>\n</html>\n'
    three = leer(os.path.join('vendor', 'three.r128.min.js'))
    if '</script' in three.lower() or '<!--' in three:
        sys.exit('ARMADO FALLÓ: three.min.js trae texto que rompe la página')
    if s.count(CDN) != 1:
        sys.exit('ARMADO FALLÓ: no encontré (una sola vez) la línea de Three.js en part1.html')
    s = s.replace(CDN, '<script id="three-r128">\n' + three.strip() + '\n</script>')
    for destino in [os.path.join(HERE, 'index.html'), os.path.join(HERE, '..', 'CLCStudio', 'index.html')]:
        with open(destino, 'w', encoding='utf-8', newline='\n') as f:
            f.write(s)
    print('OK %d bytes (con Three.js adentro)' % len(s.encode('utf-8')))


main()
