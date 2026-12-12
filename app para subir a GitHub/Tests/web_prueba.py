# Prueba de la web de CLC Studio: abre index.html en un Chrome invisible y revisa que la app arranque
# (sin errores de JavaScript, con Three.js cargado y la pantalla de Inicio visible).
# Si falla, la compilación se detiene y no sale un .ipa en blanco.
# Uso: python3 Tests/web_prueba.py [ruta/a/index.html]
import json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
INDEX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'CLCStudio', 'index.html')

# Espía que se pone antes que todo: junta errores y, ya cargada la app, escribe el resultado en la página.
ESPIA = r'''<script>
window.__errs = [];
window.addEventListener('error', function(e){ window.__errs.push((e.message || 'error') + ' (línea ' + (e.lineno || '?') + ')'); });
window.addEventListener('unhandledrejection', function(e){ window.__errs.push('Promesa: ' + (e.reason && e.reason.message || e.reason)); });
window.confirm = function(){ return false; };
window.addEventListener('load', function(){ setTimeout(function(){
  var h = document.getElementById('home');
  var r = { errores: window.__errs, three: typeof THREE !== 'undefined', boot: typeof boot === 'function',
            inicio: !!h && !h.classList.contains('hide'), splash: !!document.getElementById('splash'),
            procesos: typeof window.CLCProcesos === 'object' && typeof window.CLCProcesos.trabajosDe === 'function' };
  try { r.plan = typeof obraPlanHTML === 'function' && obraPlanHTML(S).indexOf('plan-obra') > 0; } catch (e) { r.plan = 'error: ' + e.message; }
  var p = document.createElement('pre'); p.id = '__prueba'; p.textContent = '@@' + JSON.stringify(r) + '@@';
  document.body.appendChild(p);
  console.log('@@' + JSON.stringify(r) + '@@'); // también al registro: sirve aunque Chrome no se cierre solo

}, 2500); });
</script>'''


def chrome():
    for c in [os.environ.get('CHROME', ''),
              '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
              r'C:\Program Files\Google\Chrome\Application\chrome.exe',
              r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
              shutil.which('google-chrome') or '', shutil.which('chromium') or '']:
        if c and os.path.exists(c):
            return c
    sys.exit('PRUEBA WEB: no encontré Chrome')


def procesos(html):
    # procesos.js es copia IDÉNTICA del panel de obras: su huella debe ser la de web/build.py y debe ir entero dentro de index.html
    import hashlib
    web = os.path.join(HERE, '..', 'web')
    sha = re.search(r"PROCESOS_SHA = '([0-9a-f]{64})'", open(os.path.join(web, 'build.py'), encoding='utf-8').read()).group(1)
    src = open(os.path.join(web, 'procesos.js'), 'rb').read()
    if hashlib.sha256(src).hexdigest() != sha:
        sys.exit('PRUEBA WEB FALLÓ: web/procesos.js no es el del panel (la huella no coincide). Los procesos solo se cambian en el panel.')
    if src.decode('utf-8') not in html:
        sys.exit('PRUEBA WEB FALLÓ: index.html no trae procesos.js entero (arma con python web/build.py)')
    print('procesos.js del panel OK (' + sha[:12] + '…)')


def main():
    html = open(INDEX, encoding='utf-8').read()
    procesos(html)
    m = re.search(r'<head[^>]*>', html, re.I)
    if not m:
        sys.exit('PRUEBA WEB FALLÓ: index.html no tiene <head>')
    html = html[:m.end()] + ESPIA + html[m.end():]
    d = tempfile.mkdtemp(prefix='clc_web_')
    f = os.path.join(d, 'index.html')
    open(f, 'w', encoding='utf-8').write(html)
    url = 'file:///' + f.replace('\\', '/').lstrip('/')
    # Sin internet a propósito: la app debe abrir y cargar el 3D aunque en la obra no haya señal.
    cmd = [chrome(), '--headless=new', '--no-sandbox', '--disable-gpu', '--use-angle=swiftshader',
           '--enable-unsafe-swiftshader', '--user-data-dir=' + os.path.join(d, 'perfil'),
           '--host-resolver-rules=MAP * ~NOTFOUND',
           '--enable-logging=stderr', '--v=0',
           '--virtual-time-budget=15000', '--dump-dom', url]
    # En el Mac de GitHub, Chrome a veces se queda abierto (el 3D sigue dibujando). La página escribe el
    # resultado en el registro a los 2.5 s; si Chrome no se cierra solo, se cierra y se lee lo que ya escribió.
    espera = int(os.environ.get('CLC_PRUEBA_SEG', '90'))
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=espera)
        out = (p.stdout or '') + '\n' + (p.stderr or '')
    except subprocess.TimeoutExpired as e:
        txt = lambda x: x.decode('utf-8', 'replace') if isinstance(x, bytes) else (x or '')
        out = txt(e.stdout) + '\n' + txt(e.stderr)
        print('Aviso: Chrome no se cerró solo en %d s; se usa lo que ya escribió' % espera)
    shutil.rmtree(d, ignore_errors=True)
    m = re.search(r'@@(\{.*?\})@@', out.replace('\\"', '"'))
    if not m:
        sys.exit('PRUEBA WEB FALLÓ: la página no terminó de cargar (¿se quedó en blanco?)')
    r = json.loads(m.group(1))
    print('Resultado:', json.dumps(r, ensure_ascii=False))
    mal = []
    if r['errores']: mal.append('errores de JavaScript: ' + ' | '.join(r['errores'][:5]))
    if not r['three']: mal.append('no cargó Three.js (3D) sin internet: debe ir dentro de la página (python web/build.py)')
    if not r['boot']: mal.append('el código principal no se cargó')
    if not r['inicio']: mal.append('no apareció la pantalla de Inicio')
    if not r.get('procesos'): mal.append('no cargaron los procesos del panel (procesos.js)')
    if r.get('plan') is not True: mal.append('no salió el plan de obra: ' + str(r.get('plan')))
    if mal:
        sys.exit('PRUEBA WEB FALLÓ: ' + '; '.join(mal))
    print('PRUEBA WEB OK: la app abre sin errores')


if __name__ == "__main__":
    main()
