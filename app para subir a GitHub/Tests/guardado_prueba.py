# Prueba del guardado de cuartos (plan.js dbLoad/dbWrite): que nunca se pierdan cuartos en silencio.
# Casos: guardado normal, datos dañados (se respaldan), dañados sin espacio (no se sobrescriben) y memoria llena (avisa).
# Uso: python3 Tests/guardado_prueba.py [ruta/a/index.html]
import json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from web_prueba import chrome  # mismo Chrome que la prueba web

INDEX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'CLCStudio', 'index.html')
STORE = "'clc-studio-v1'"
TOAST = 'document.getElementById("toast").textContent'


def correr(src, pre, post):
    spy = ('<script>window.__errs=[];addEventListener("error",function(e){__errs.push(e.message)});window.confirm=function(){return false};' + pre +
           'addEventListener("load",function(){setTimeout(function(){var r={errs:__errs};try{' + post + '}catch(e){r.fail=e.message}'
           'setTimeout(function(){r.toast=' + TOAST + ';console.log("@@R"+JSON.stringify(r)+"@@")},100)},2500)});</script>')
    m = re.search(r'<head[^>]*>', src)
    d = tempfile.mkdtemp()
    try:
        f = os.path.join(d, 'i.html')
        open(f, 'w', encoding='utf-8').write(src[:m.end()] + spy + src[m.end():])
        try:
            p = subprocess.run([chrome(), '--headless=new', '--no-sandbox', '--disable-gpu', '--user-data-dir=' + os.path.join(d, 'u'),
                                '--enable-logging=stderr', '--v=0', '--virtual-time-budget=8000', '--dump-dom', 'file://' + f],
                               capture_output=True, text=True, timeout=120)
            out = p.stdout + p.stderr
        except subprocess.TimeoutExpired as e:  # Chrome a veces no se cierra solo: el resultado ya está en el registro
            out = (e.stdout or b'').decode('utf-8', 'ignore') + (e.stderr or b'').decode('utf-8', 'ignore')
        r = re.findall(r'@@R(\{.*?\})@@', out)
        if not r:
            sys.exit('PRUEBA GUARDADO FALLÓ: la página no respondió')
        return json.loads(r[-1])
    finally:
        shutil.rmtree(d, ignore_errors=True)


def revisar(nombre, r, cond):
    try:
        bien = not r.get('errs') and not r.get('fail') and cond(r)
    except (KeyError, TypeError):
        bien = False
    if not bien:
        sys.exit('PRUEBA GUARDADO FALLÓ (' + nombre + '): ' + json.dumps(r, ensure_ascii=False))
    print('OK', nombre)


def main():
    src = open(INDEX, encoding='utf-8').read()
    r = correr(src, '', 'r.ok=dbWrite();r.guardado=!!localStorage.getItem(' + STORE + ');')
    revisar('guardado normal', r, lambda r: r['ok'] is True and r['guardado'])

    r = correr(src, 'localStorage.setItem(' + STORE + ',"{roto");',
               'var ks=Object.keys(localStorage).filter(function(k){return k.indexOf(".respaldo-")>0});r.respaldo=ks.length===1&&localStorage.getItem(ks[0])==="{roto";')
    revisar('datos dañados se respaldan', r, lambda r: r['respaldo'] and 'respaldo' in r['toast'])

    r = correr(src, 'localStorage.setItem(' + STORE + ',"{roto");var _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.indexOf("respaldo")>0)throw new Error("lleno");return _s.call(this,k,v)};',
               'r.ok=dbWrite();r.original=localStorage.getItem(' + STORE + ');')
    revisar('dañados sin espacio no se sobrescriben', r, lambda r: r['ok'] is False and r['original'] == '{roto' and 'no se guardará' in r['toast'])

    r = correr(src, 'window.__lleno=false;var _s=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.__lleno)throw new Error("lleno");return _s.call(this,k,v)};',
               'window.__lleno=true;DB.thumbs={a:1,b:2,c:3,d:4};r.ok=dbWrite();window.__lleno=false;')
    revisar('memoria llena avisa', r, lambda r: r['ok'] is False and 'NO se guardó' in r['toast'])
    print('PRUEBA GUARDADO OK')


main()
