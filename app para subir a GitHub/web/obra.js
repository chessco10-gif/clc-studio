
/* ================= OBRA: instalación eléctrica, trabajos que se hacen y plan de obra para el colaborador ================= */
/* ---------- lo que se prende con apagador (circuitos de alumbrado) ---------- */
function lightCircuits(P){
  var cs = P.cs || {}, L = [];
  if (cs.spots){ var lp = lampsOf(P); if (lp.length) L.push({id: 'lamp', n: regOn(P) ? 'Paneles LED del plafón' : 'Lámparas empotrables', pts: lp, led: 0}); }
  if (cs.type === 'cajillo' && cs.led){ var bz = offsetPoly(P.pts, Math.max(0.1, (cs.width || 0.6) - 0.08)); L.push({id: 'ledcaj', n: 'Tira LED del cajillo', pts: bz ? [bz[0]] : [], led: 1}); }
  if (cs.ledLiso) L.push({id: 'ledliso', n: 'Tira LED perimetral', pts: [offsetPoly(P.pts, 0.1) ? offsetPoly(P.pts, 0.1)[0] : P.pts[0]], led: 1});
  var ps = profSegs(P); if (ps.length) L.push({id: 'prof', n: 'Perfiles LED del plafón', pts: ps.map(function(s){ return s[0]; }), led: 1});
  var wl = []; (P.wled || []).forEach(function(k, i){ if (k && i < P.pts.length){ var e = edgeInfo(P.pts, i); wl.push({x: e.mx + e.nx * 0.05, y: e.my + e.ny * 0.05}); } }); if (wl.length) L.push({id: 'wled', n: 'Perfiles LED en muros', pts: wl, led: 1});
  if (cs.stars){ var c0 = findInside(ceilZone(P)); L.push({id: 'stars', n: 'Cielo estrellado', pts: [c0], led: 1}); }
  (P.furn || []).forEach(function(f){ if (f.k === 'mod' && !f.exist && f.q && f.q.led) L.push({id: 'mod' + furnUid(f), n: 'LED del ' + (f.label || 'mueble').toLowerCase(), pts: [{x: f.x, y: f.y}], led: 1, mod: f}); });
  return L;
}
var ELK = {apa: 'Apagador', esc: 'Apagador de escalera', con: 'Contacto'};
function elecXY(P, p){ var e = edgeInfo(P.pts, Math.min(p.wall, P.pts.length - 1)); return {x: e.a.x + e.ux * p.pos + e.nx * 0.012, y: e.a.y + e.uy * p.pos + e.ny * 0.012, e: e}; }
function elecBlocked(P, wall, t, h){
  if (P.ops.some(function(o){ return o.wall === wall && Math.abs(t - o.pos) < o.w / 2 + 0.08 && h > o.sill - 0.05 && h < o.sill + o.h + 0.05; })) return true;
  var e = edgeInfo(P.pts, wall);
  return (P.furn || []).some(function(f){ if (f.k !== 'mod' || f.wall !== wall) return false; var tc = (f.x - e.a.x) * e.ux + (f.y - e.a.y) * e.uy; return Math.abs(t - tc) < f.w / 2 + 0.05 && h < (f.h || 2.4); });
}
/* apagadores junto a cada puerta (del lado con muro libre), contactos cada ~3 m a 30 cm y los que piden los muebles */
function elecSuggest(P){
  var C = lightCircuits(P), out = [], n = P.pts.length;
  var doors = P.ops.filter(function(o){ return o.type === 'puerta' && !o.vano; }).sort(function(a, b){ return b.w - a.w; });
  if (!doors.length) doors = P.ops.filter(function(o){ return o.type === 'puerta'; });
  function side(o, h){ var e = edgeInfo(P.pts, o.wall), a = o.pos - o.w / 2 - 0.15, b = o.pos + o.w / 2 + 0.15;
    var okA = a > 0.12 && !elecBlocked(P, o.wall, a, h), okB = b < e.len - 0.12 && !elecBlocked(P, o.wall, b, h);
    if (okA && okB) return e.len - b > a ? b : a; if (okB) return b; if (okA) return a; return Math.max(0.12, Math.min(e.len - 0.12, b)); }
  if (C.length){
    var d0 = doors[0] || {wall: 0, pos: 0.3, w: 0}, t0 = side(d0, 1.2), dir = t0 > d0.pos ? 1 : -1;
    for (var k = 0; k * 3 < C.length; k++) out.push({k: 'apa', wall: d0.wall, pos: Math.round((t0 + dir * k * 0.12) * 100) / 100, h: 1.2, circ: C.slice(k * 3, k * 3 + 3).map(function(c){ return c.id; })});
    doors.slice(1).forEach(function(o){ out.push({k: 'esc', wall: o.wall, pos: Math.round(side(o, 1.2) * 100) / 100, h: 1.2, circ: [C[0].id]}); });
  }
  for (var i = 0; i < n; i++){
    var e = edgeInfo(P.pts, i); if (e.len < 1.0) continue;
    var cnt = Math.max(1, Math.round(e.len / 3));
    for (var j = 0; j < cnt; j++){ var t = e.len * (j + 0.5) / cnt, ok = null;
      [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9].some(function(dt){ var tt = t + dt; if (tt > 0.25 && tt < e.len - 0.25 && !elecBlocked(P, i, tt, 0.3) && !out.some(function(p){ return p.wall === i && Math.abs(p.pos - tt) < 0.3; })){ ok = tt; return true; } return false; });
      if (ok != null) out.push({k: 'con', wall: i, pos: Math.round(ok * 100) / 100, h: 0.3}); }
  }
  (P.furn || []).forEach(function(f){ if (f.k !== 'mod' || f.exist || f.wall == null || f.wall >= n) return; var e = edgeInfo(P.pts, f.wall), tc = (f.x - e.a.x) * e.ux + (f.y - e.a.y) * e.uy;
    if (f.mt === 'ent') out.push({k: 'con', wall: f.wall, pos: Math.round(tc * 100) / 100, h: 1.0, nota: 'pantalla'});
    if (f.mt === 'cocina') for (var tk = tc - f.w / 2 + 0.4; tk < tc + f.w / 2 - 0.2; tk += 1.2) out.push({k: 'con', wall: f.wall, pos: Math.round(tk * 100) / 100, h: 1.1, nota: 'barra de cocina'});
    if (f.mt === 'bano') out.push({k: 'con', wall: f.wall, pos: Math.round((tc + f.w / 2 + 0.2) * 100) / 100, h: 1.1, nota: 'junto al espejo'}); });
  return out;
}
function elecLabel(P, p){ var E = P.elec || [], same = E.filter(function(q){ return q.k === p.k || (p.k !== 'con' && q.k !== 'con'); }), i = same.indexOf(p); return (p.k === 'con' ? 'C' : 'S') + (i + 1); }
function circName(P, id){ var c = lightCircuits(P).filter(function(x){ return x.id === id; })[0]; return c ? c.n : id; }
/* cable: [uso, color, calibre] · tubo según cuántos cables lleva */
function wire(u, col, cal){ return {u: u, c: col, cal: cal}; }
function tubeFor(H){ var u = H.reduce(function(a, w){ return a + (w.cal <= 12 ? 1.3 : w.cal >= 18 ? 0.5 : 1); }, 0); return u <= 5 ? '1/2"' : u <= 9 ? '3/4"' : '1"'; }
function mDist(a, b){ return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); } // la tubería corre derecha (a escuadra)
function chainLen(start, pts){ var rest = pts.slice(), cur = start, L = 0; while (rest.length){ var bi = 0, bd = 1e9; rest.forEach(function(p, i){ var d = mDist(cur, p); if (d < bd){ bd = d; bi = i; } }); L += bd; cur = rest.splice(bi, 1)[0]; } return L; }
function perimS(P, wall, pos){ var s = 0; for (var i = 0; i < wall; i++) s += edgeInfo(P.pts, i).len; return s + pos; }
function elecRuns(P){
  var E = P.elec || [], C = lightCircuits(P), R = [], H = P.H, per = perim(P.pts);
  if (!E.length) return {runs: R};
  var sw = E.filter(function(p){ return p.k === 'apa'; }), es = E.filter(function(p){ return p.k === 'esc'; }), con = E.filter(function(p){ return p.k === 'con'; });
  var main = sw[0] || es[0] || con[0], pm = elecXY(P, main), reg = {x: pm.x + pm.e.nx * 0.35, y: pm.y + pm.e.ny * 0.35};
  function push(o){ o.tubo = tubeFor(o.hilos); o.largo = Math.round(o.largo * 10) / 10; R.push(o); }
  var lightSw = sw.concat(es);
  if (lightSw.length){
    push({id: 'A1', circ: 'A', de: 'Centro de carga', a: 'Registro R1 (caja en el plafón, arriba del apagador)', largo: 1.5 + (H - 1.6) + 0.35, hilos: [wire('Fase', 'negro', 14), wire('Neutro', 'blanco', 14), wire('Tierra', 'verde', 14)]});
    sw.forEach(function(s){ var xy = elecXY(P, s), ret = (s.circ || []).map(function(id, k){ return wire('Retorno ' + circName(P, id), 'rojo', 14); });
      push({id: 'A' + (R.length + 1), circ: 'A', de: 'Registro R1', a: 'Apagador ' + elecLabel(P, s) + ' (' + (s.circ || []).length + ((s.circ || []).length > 1 ? ' botones' : ' botón') + ')', largo: (H - s.h) + mDist(reg, xy) + 0.3, hilos: [wire('Fase', 'negro', 14)].concat(ret)}); });
    es.forEach(function(s){ var xy = elecXY(P, s);
      push({id: 'A' + (R.length + 1), circ: 'A', de: 'Registro R1', a: 'Apagador de escalera ' + elecLabel(P, s), largo: (H - s.h) + mDist(reg, xy) + 0.3, hilos: [wire('Viajero', 'amarillo', 14), wire('Viajero', 'amarillo', 14), wire('Retorno', 'rojo', 14)], nota: 'el otro extremo es el primer botón de ' + elecLabel(P, sw[0] || s) + ' (también de escalera)'}); });
    C.forEach(function(c){ var used = E.some(function(p){ return p.k !== 'con' && (p.circ || []).indexOf(c.id) >= 0; }); if (!used || !c.pts.length) return;
      var Lc = chainLen(reg, c.pts) + c.pts.length * 0.15; if (c.mod) Lc += H - (c.mod.h || 2.4);
      push({id: 'A' + (R.length + 1), circ: 'A', de: 'Registro R1', a: c.n + (c.pts.length > 1 ? ' (' + c.pts.length + ' salidas, de una en una)' : ''), largo: Lc, hilos: [wire('Retorno', 'rojo', 14), wire('Neutro', 'blanco', 14), wire('Tierra', 'verde', 14)], nota: c.led ? 'llega a la fuente LED de 12 V; de la fuente a la tira van 2 cables cal. 18 (rojo + y negro −), sin tubo' : ''}); });
  }
  if (con.length){
    var srt = con.slice().sort(function(a, b){ return perimS(P, a.wall, a.pos) - perimS(P, b.wall, b.pos); }), s0 = perimS(P, main.wall, main.pos), prev = null;
    srt.forEach(function(c, i){ var s = perimS(P, c.wall, c.pos), d = prev ? Math.min(Math.abs(s - prev.s), per - Math.abs(s - prev.s)) : Math.min(Math.abs(s - s0), per - Math.abs(s - s0)), dh = prev ? Math.abs(c.h - prev.h) : Math.abs(1.6 - c.h);
      push({id: 'C' + (i + 1), circ: 'C', de: prev ? 'Contacto ' + elecLabel(P, prev.p) : 'Centro de carga', a: 'Contacto ' + elecLabel(P, c) + (c.nota ? ' (' + c.nota + ')' : '') + ' a ' + Math.round(c.h * 100) + ' cm', largo: d + dh + 0.4, hilos: [wire('Fase', 'negro', 12), wire('Neutro', 'blanco', 12), wire('Tierra', 'verde', 12)]});
      prev = {s: s, h: c.h, p: c}; });
  }
  return {runs: R, reg: reg, main: main};
}
function elecTotals(P){
  var RR = elecRuns(P).runs, cab = {}, tub = {};
  RR.forEach(function(r){ r.hilos.forEach(function(w){ var k = 'Cable THW cal. ' + w.cal + ' ' + w.c; cab[k] = (cab[k] || 0) + r.largo + 0.4; }); tub[r.tubo] = (tub[r.tubo] || 0) + r.largo; });
  return {cab: cab, tub: tub, runs: RR};
}
function elecMaterials(P, row){
  var E = P.elec || []; if (!E.length) return;
  var G = 'Instalación eléctrica', sw = E.filter(function(p){ return p.k === 'apa'; }), es = E.filter(function(p){ return p.k === 'esc'; }), con = E.filter(function(p){ return p.k === 'con'; });
  var bt = {1: 0, 2: 0, 3: 0}; sw.forEach(function(s){ bt[Math.max(1, Math.min(3, (s.circ || []).length || 1))]++; });
  if (bt[1]) row(G, 'Apagador sencillo con placa', bt[1], 'pzas'); if (bt[2]) row(G, 'Apagador doble con placa', bt[2], 'pzas'); if (bt[3]) row(G, 'Apagador triple con placa', bt[3], 'pzas');
  if (es.length) row(G, 'Apagador de escalera (3 vías)', es.length + 1, 'pzas', 'uno en cada puerta; el primer botón del apagador principal también es de escalera');
  if (con.length) row(G, 'Contacto dúplex con tierra y placa', con.length, 'pzas');
  row(G, 'Chalupa (caja) para apagador o contacto', sw.length + es.length + con.length, 'pzas');
  var nl = (P.cs && P.cs.spots) ? lampsOf(P).length : 0; row(G, 'Caja octagonal (registro en plafón)', nl + 1, 'pzas', 'una por lámpara y una de registro R1');
  var T0 = elecTotals(P); Object.keys(T0.cab).sort().forEach(function(k){ row(G, k, Math.ceil(T0.cab[k] * 1.1), 'm', 'según el diagrama eléctrico + 10%'); });
  Object.keys(T0.tub).forEach(function(k){ row(G, 'Tubo poliducto ' + k, Math.ceil(T0.tub[k] * 1.1), 'm'); });
  var nLed = lightCircuits(P).filter(function(c){ return c.led; }).length; if (nLed) row(G, 'Fuente (driver) LED 12 V', nLed, 'pzas', 'una por cada tira o grupo de perfiles; de la potencia de los metros de tira');
  if (sw.length || es.length) row(G, 'Pastilla termomagnética 15 A (alumbrado)', 1, 'pza');
  if (con.length) row(G, 'Pastilla termomagnética 20 A (contactos)', 1, 'pza');
  row(G, 'Conectores de resorte, cinta de aislar y guía', 1, 'juego');
}
/* ---------- en 3D: placas en el muro ---------- */
function elec3D(grp){
  if (!S.elec || !S.elec.length || stageOf(S) !== 'diseno') return;
  S.elec.forEach(function(p, i){ if (p.wall >= S.pts.length) return; var xy = elecXY(S, p), e = xy.e, g = new THREE.Group();
    var pl = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.12, 0.008), sm('#f4f4f1', {roughness: 0.5})); g.add(pl);
    if (p.k === 'con'){ [-0.025, 0.025].forEach(function(dy){ var s1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 0.004), sm('#9a9c9b')); s1.position.set(0, dy, 0.005); g.add(s1); }); }
    else { var nb = Math.max(1, Math.min(3, (p.circ || []).length || 1)); for (var b = 0; b < nb; b++){ var t1 = new THREE.Mesh(new THREE.BoxGeometry(0.05 / nb * 0.8 + 0.01, 0.06, 0.006), sm(p.k === 'esc' ? '#e6dfc8' : '#e9e9e6')); t1.position.set(-0.025 + (b + 0.5) * 0.05 / nb, 0, 0.005); g.add(t1); } }
    g.position.set(xy.x, p.h, xy.y); g.rotation.y = Math.atan2(e.nx, e.ny); g.traverse(function(o){ if (o.isMesh) o.userData.surf = {t: 'elec', n: i}; }); g.userData.dsgOnly = true; grp.add(g); });
}
/* ---------- en la planta ---------- */
function elecPlan(g, w2s){
  if (!S.elec || !S.elec.length || !S.closed) return;
  S.elec.forEach(function(p, i){ if (p.wall >= S.pts.length) return; var xy = elecXY(S, p), q = w2s(xy.x + xy.e.nx * 0.12, xy.y + xy.e.ny * 0.12), sel = UI.elecSel === i;
    g.save(); g.beginPath(); g.arc(q.x, q.y, 8, 0, Math.PI * 2); g.fillStyle = sel ? '#0e8a8c' : '#fff'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = p.k === 'con' ? '#2b78c2' : '#c0392b'; g.stroke();
    g.fillStyle = sel ? '#fff' : (p.k === 'con' ? '#2b78c2' : '#c0392b'); g.font = '700 9px -apple-system,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(elecLabel(S, p), q.x, q.y + 0.5); g.restore(); });
}
/* ---------- tarjeta: apagadores y contactos ---------- */
function elecCard(){
  var C = lightCircuits(S), E = S.elec || [], h = '';
  if (!C.length && !E.length) return '';
  h += '<p class="note">Dónde van los apagadores (a 1.20 m) y los contactos (a 30 cm). Con esto sale el diagrama eléctrico y el cable para el colaborador.</p>';
  if (C.length) h += '<p class="sub gap8">Se prende con apagador: ' + esc(C.map(function(c){ return c.n; }).join(' · ')) + '</p>';
  if (!E.length) h += '<div class="row gap8"><button class="btn p" data-act="elecauto">Poner apagadores y contactos sugeridos</button></div>';
  else {
    h += '<div class="elist gap8">' + E.map(function(p, i){ var on = UI.elecSel === i;
      return '<div class="erow' + (on ? ' on' : '') + '"><button class="lnk" data-act="elecsel" data-n="' + i + '"><b>' + elecLabel(S, p) + '</b> ' + ELK[p.k] + (p.k !== 'con' ? ' de ' + ((p.circ || []).length || 1) + (((p.circ || []).length || 1) > 1 ? ' botones' : ' botón') : '') + ' · M' + (p.wall + 1) + ' a ' + Math.round(p.pos * 100) + ' cm · ' + Math.round(p.h * 100) + ' cm de alto' + (p.nota ? ' · ' + esc(p.nota) : '') + '</button>' +
        (on ? '<div class="row gap8"><button class="btn sm" data-act="elecmv" data-v="-0.1">◀ 10 cm</button><button class="btn sm" data-act="elecmv" data-v="0.1">10 cm ▶</button><button class="btn sm" data-act="elecwall" data-v="-1">Muro ant.</button><button class="btn sm" data-act="elecwall" data-v="1">Muro sig.</button></div><div class="row gap8"><button class="btn sm" data-act="elech" data-v="-0.1">Bajar</button><button class="btn sm" data-act="elech" data-v="0.1">Subir</button><button class="btn sm d" data-act="elecdel">Quitar</button></div>' +
          (p.k === 'apa' && C.length ? '<p class="sub gap8">¿Qué prende este apagador?</p><div class="chips gap4">' + C.map(function(c){ return '<button class="' + ((p.circ || []).indexOf(c.id) >= 0 ? 'on' : '') + '" data-act="eleccirc" data-v="' + c.id + '">' + esc(c.n) + '</button>'; }).join('') + '</div>' : '') : '') + '</div>'; }).join('') + '</div>';
    h += '<div class="row gap8"><button class="btn sm" data-act="elecadd" data-v="apa">+ Apagador</button><button class="btn sm" data-act="elecadd" data-v="con">+ Contacto</button><button class="btn sm" data-act="elecauto">Volver a sugerir</button></div>';
  }
  return sec('Apagadores y contactos', h);
}
function elecAct(a, b){
  var E = S.elec = S.elec || [], p = UI.elecSel != null ? E[UI.elecSel] : null;
  if (a === 'elecsel'){ var ni = +b.dataset.n; UI.elecSel = UI.elecSel === ni ? null : ni; renderSide(); if (typeof drawPlan === 'function') drawPlan(); return; }
  checkpoint(); S.designed = true;
  if (a === 'elecauto'){ S.elec = elecSuggest(S); UI.elecSel = null; toast(S.elec.filter(function(x){ return x.k !== 'con'; }).length + ' apagador(es) y ' + S.elec.filter(function(x){ return x.k === 'con'; }).length + ' contacto(s)'); }
  else if (a === 'elecadd'){ var w0 = UI.sel3 && UI.sel3.t === 'wall' ? UI.sel3.i : (S.ops.filter(function(o){ return o.type === 'puerta'; })[0] || {wall: 0}).wall, e = edgeInfo(S.pts, w0), k = b.dataset.v;
    E.push({k: k, wall: w0, pos: Math.round(e.len / 2 * 100) / 100, h: k === 'con' ? 0.3 : 1.2, circ: k === 'apa' ? lightCircuits(S).slice(0, 1).map(function(c){ return c.id; }) : undefined}); UI.elecSel = E.length - 1; toast(ELK[k] + ' en el muro ' + (w0 + 1) + ': muévelo con las flechas'); }
  else if (p && a === 'elecmv'){ var e2 = edgeInfo(S.pts, p.wall); p.pos = Math.max(0.08, Math.min(e2.len - 0.08, Math.round((p.pos + parseFloat(b.dataset.v)) * 100) / 100)); }
  else if (p && a === 'elech') p.h = Math.max(0.15, Math.min(2.2, Math.round((p.h + parseFloat(b.dataset.v)) * 100) / 100));
  else if (p && a === 'elecwall'){ var n = S.pts.length; p.wall = (p.wall + parseInt(b.dataset.v, 10) + n) % n; p.pos = Math.round(edgeInfo(S.pts, p.wall).len / 2 * 100) / 100; }
  else if (p && a === 'elecdel'){ E.splice(UI.elecSel, 1); UI.elecSel = null; }
  else if (p && a === 'eleccirc'){ var c = p.circ = p.circ || [], ix = c.indexOf(b.dataset.v); if (ix >= 0) c.splice(ix, 1); else if (c.length < 3) c.push(b.dataset.v); else toast('Máximo 3 botones por placa'); }
  changed();
}
/* ---------- ¿qué trabajos se van a hacer? (de todo lo que se movió) ---------- */
function obraWorks(P){
  var W = [], q = quantities(P), cs = P.cs || {};
  function add(k, n, d){ W.push({k: k, n: n, d: d || '', on: !(P.works && P.works[k] === false)}); }
  if ((P.furn || []).some(function(f){ return f.k === 'muro' && f.demo; })) add('demo', 'Demolición de muros', 'Muros marcados para demoler');
  var nm = (P.furn || []).filter(function(f){ return f.k === 'muro' && !f.auto; }); if (nm.length) add('muros', 'Muros nuevos de tablaroca', nm.length + ' muro(s)');
  if (surfTouched(P, {t: 'ceil'}) || regOn(P) || cs.type !== 'liso') add('plafon', 'Plafón', mn(P.ceil) + (cs.type === 'cajillo' ? ' con cajillo' : regOn(P) ? ' registrable' : ''));
  var fc = (q.faces || []).filter(function(w){ return !w.out && surfTouched(P, w.kind === 'p' && !w.split ? {t: 'wall', i: w.i} : {t: 'face', key: w.key}); });
  if (fc.length) add('muroacab', 'Acabado de muros', fc.map(function(w){ return w.label; }).join(', '));
  if (surfTouched(P, {t: 'floor'})) add('piso', 'Piso', mn(P.floor));
  (P.furn || []).forEach(function(f){ if (f.k === 'mod' && !f.exist) add('mod' + furnUid(f), f.label || 'Mueble a la medida', fmt(f.w) + ' × ' + fmt(f.h) + ' m'); });
  if (lightCircuits(P).length) add('ilum', 'Iluminación (lámparas y LED)', lightCircuits(P).map(function(c){ return c.n; }).join(', '));
  if ((P.elec || []).length) add('elec', 'Instalación eléctrica', (P.elec || []).length + ' salidas');
  if (cs.spk) add('spk', 'Bocinas empotradas', cs.spk + ' bocinas');
  return W;
}
function workOn(P, k){ return !(P.works && P.works[k] === false); }
function worksCard(){
  var W = obraWorks(S); if (!W.length) return '';
  return sec('¿Qué trabajos se van a hacer?', '<p class="note">De todo lo que se movió en el diseño, marca lo que sí se va a hacer. Con esto sale el plan de obra para el colaborador (Plano → Plan de obra).</p>' +
    W.map(function(w){ return '<div class="row gap8" style="align-items:center"><span style="flex:1;font-size:13px"><b>' + esc(w.n) + '</b><br><small>' + esc(w.d) + '</small></span><div class="chips"><button class="' + (w.on ? 'on' : '') + '" data-act="work" data-k="' + w.k + '" data-v="1">Sí</button><button class="' + (!w.on ? 'on' : '') + '" data-act="work" data-k="' + w.k + '" data-v="0">No</button></div></div>'; }).join('') +
    '<div class="row gap12"><button class="btn p" data-act="gotab" data-v="doc">Ver el plan de obra</button></div>');
}
/* ---------- metales: lista de cortes y barras de 3.05 m ---------- */
function packBars(pieces, stock){ // primero las más largas; cada barra de 3.05 m se llena con lo que quepa
  var bars = [], P2 = pieces.slice().sort(function(a, b){ return b - a; });
  P2.forEach(function(L){ L = Math.min(L, stock); var b = bars.filter(function(x){ return x.left >= L + 0.003; }).sort(function(x, y){ return x.left - y.left; })[0]; if (!b){ b = {left: stock, cuts: []}; bars.push(b); } b.left -= L + 0.003; b.cuts.push(L); });
  return bars;
}
function cutRows(list){ var m = {}; list.forEach(function(p){ var k = p.t + '|' + p.d + '|' + p.L.toFixed(3); if (!m[k]) m[k] = {t: p.t, d: p.d, L: p.L, n: 0}; m[k].n += p.n || 1; }); return Object.keys(m).map(function(k){ return m[k]; }).sort(function(a, b){ return a.t < b.t ? -1 : a.t > b.t ? 1 : b.L - a.L; }); }
function modShelvesOf(f, m, span){ if (m.ns != null) return m.ns + (m.t === 'cajones' ? 1 : 0); return m.t === 'repisas' ? Math.max(1, Math.floor(span / 0.36)) : m.t === 'cajones' ? 2 : m.t === 'zapatera' ? Math.floor(1.0 / 0.2) + Math.max(0, Math.floor((span - 1.15) / 0.36)) : m.t === 'zapcolg' ? 1 + 4 : m.t === 'largo' ? 1 : /colgar/.test(m.t) ? 2 : 1; }
function modMetal(f){ // armazón de un mueble de tablaroca: divisiones, tapa, repisas y planchas corridas
  var q = f.q || {}, M = f.mods || [], H = f.h, D = f.d, W = f.w, td = modTD(f), cn = 'canal ' + canalN(q.canal), ps = 'poste ' + canalN(q.canal), L = [], i;
  var PB = q.plAb ? 0.35 : null, PT = q.plAr ? Math.max((PB || 0) + 1.2, H - td - 0.42) : null, top = PT != null ? PT : H - td, base = PB != null ? PB + td : 0;
  for (i = 0; i <= M.length; i++){ var endS = i === 0 || i === M.length, hh = endS ? H : (PT != null ? PT + td : H) - (PB != null ? PB : 0);
    L.push({t: ps, d: 'División ' + (i + 1) + ': poste de frente y de atrás', L: hh - 0.01, n: 2}); L.push({t: cn, d: 'División ' + (i + 1) + ': canal arriba y abajo', L: D - 0.01, n: 2});
    var tr = Math.max(0, Math.ceil(hh / 0.6) - 1); if (tr) L.push({t: cn, d: 'División ' + (i + 1) + ': travesaño cada 60 cm (para atornillar repisas)', L: D - 0.01, n: tr}); }
  L.push({t: ps, d: 'Tapa: poste de frente y de atrás', L: W - 0.01, n: 2}); L.push({t: cn, d: 'Tapa: travesaño cada 61 cm', L: D - 0.01, n: Math.ceil(W / 0.61) + 1});
  if (PB != null){ L.push({t: ps, d: 'Plancha corrida de abajo (a 35 cm): frente y atrás, colgada de las divisiones', L: W - 2 * td - 0.01, n: 2}); L.push({t: cn, d: 'Plancha de abajo: travesaño cada 40 cm', L: D - 0.04, n: Math.ceil((W - 2 * td) / 0.4) + 1}); }
  if (PT != null){ L.push({t: ps, d: 'Plancha corrida de arriba (maletero): frente y atrás', L: W - 2 * td - 0.01, n: 2}); L.push({t: cn, d: 'Plancha de arriba: travesaño cada 40 cm', L: D - 0.04, n: Math.ceil((W - 2 * td) / 0.4) + 1}); }
  M.forEach(function(m, k){ var cw = modClear(f, k), nsh = modShelvesOf(f, m, top - base); if (!nsh) return;
    L.push({t: ps, d: 'Módulo ' + (k + 1) + ' (' + (MODN[m.t] || m.t).toLowerCase() + '): ' + nsh + ' repisa(s), frente y atrás', L: cw - 0.005, n: 2 * nsh});
    L.push({t: cn, d: 'Módulo ' + (k + 1) + ': travesaños de repisa cada 40 cm', L: D - 0.04, n: nsh * (Math.ceil(cw / 0.4) + 1)}); });
  return L;
}
function muroMetal(f, H){ var L = f.w || 1, h = f.h || H, c = f.canal || canalOfD(f.d || 0.09), R = [];
  R.push({t: 'canal ' + canalN(c), d: 'Canal a piso y a techo', L: L, n: 2});
  var np = Math.ceil(L / 0.61) + 1; R.push({t: 'poste ' + canalN(c), d: 'Postes cada 61 cm', L: h - 0.01, n: np});
  muroPasos(f).forEach(function(p){ R.push({t: 'canal ' + canalN(c), d: 'Cabezal del paso de ' + fmt(p.a1 - p.a0) + ' m', L: p.a1 - p.a0 + 0.1, n: 1}); R.push({t: 'poste ' + canalN(c), d: 'Refuerzo a los lados del paso (doble poste)', L: h - 0.01, n: 2}); });
  return R; }
function cutTable(L){ var rows = cutRows(L), byT = {};
  rows.forEach(function(r){ (byT[r.t] = byT[r.t] || []); for (var i = 0; i < r.n; i++) byT[r.t].push(r.L); });
  var h = '<table class="cut"><thead><tr><th>Pieza</th><th>Perfil</th><th>Largo</th><th>Piezas</th></tr></thead><tbody>' + rows.map(function(r){ return '<tr><td>' + esc(r.d) + '</td><td>' + esc(r.t) + '</td><td>' + Math.round(r.L * 100) + ' cm</td><td>' + r.n + '</td></tr>'; }).join('') + '</tbody></table>';
  h += '<p class="note">' + Object.keys(byT).map(function(t){ var Lst = byT[t].map(function(x){ return Math.min(x, 3.05); }), bars = packBars(Lst, 3.05), over = byT[t].filter(function(x){ return x > 3.05; }).length; return '<b>' + esc(t) + ':</b> ' + bars.length + ' barra(s) de 3.05 m' + (over ? ' (' + over + ' pieza(s) de más de 3.05 m: se empalman con un traslape de 20 cm)' : ''); }).join(' · ') + '</p>';
  return h; }
/* ---------- dibujos: frente del mueble, diagrama eléctrico y plafón ---------- */
function modElevSVG(f){
  var W = f.w, H = f.h, q = f.q || {}, td = modTD(f), M = f.mods || [], sc = Math.min(560 / W, 300 / H), ox = 40, oy = 26, X = function(x){ return ox + x * sc; }, Y = function(y){ return oy + (H - y) * sc; }, o = '';
  var PB = q.plAb ? 0.35 : null, PT = q.plAr ? Math.max((PB || 0) + 1.2, H - td - 0.42) : null, top = PT != null ? PT : H - td, base = PB != null ? PB + td : 0, xs = [0];
  M.forEach(function(m){ xs.push(xs[xs.length - 1] + m.w); });
  o += '<svg viewBox="0 0 ' + (W * sc + 90) + ' ' + (H * sc + 70) + '" width="100%" style="max-width:640px;display:block;font-family:Helvetica,Arial,sans-serif;background:#fff">';
  o += '<rect x="' + X(0) + '" y="' + Y(H) + '" width="' + W * sc + '" height="' + H * sc + '" fill="#f6f9f9" stroke="#0f2230" stroke-width="1.5"/>';
  o += '<rect x="' + X(0) + '" y="' + Y(H) + '" width="' + W * sc + '" height="' + td * sc + '" fill="#9fb3bf"/>';
  xs.forEach(function(x, i){ var endS = i === 0 || i === M.length, y0 = endS || PB == null ? 0 : PB, y1 = endS || PT == null ? H : PT + td, xx = Math.min(W - td, Math.max(0, x - td / 2)); o += '<rect x="' + X(xx) + '" y="' + Y(y1) + '" width="' + td * sc + '" height="' + (y1 - y0) * sc + '" fill="#9fb3bf"/>'; });
  if (PB != null) o += '<rect x="' + X(0) + '" y="' + Y(PB + td) + '" width="' + W * sc + '" height="' + td * sc + '" fill="#0e8a8c"/><text x="' + X(W / 2) + '" y="' + (Y(PB / 2) + 4) + '" font-size="10" text-anchor="middle" fill="#5c7080">espacio libre para cajas (sin patas)</text>';
  if (PT != null) o += '<rect x="' + X(0) + '" y="' + Y(PT + td) + '" width="' + W * sc + '" height="' + td * sc + '" fill="#0e8a8c"/><text x="' + X(W / 2) + '" y="' + (Y((PT + H) / 2) + 4) + '" font-size="10" text-anchor="middle" fill="#5c7080">maletero corrido</text>';
  M.forEach(function(m, k){ var a = xs[k] + td / 2, b = xs[k + 1] - td / 2, cx = (a + b) / 2, n = modShelvesOf(f, m, top - base), lab = MODN[m.t] || m.t;
    if (/colgar|largo|zapcolg/.test(m.t)){ var ry = m.t === 'largo' || m.t === 'zapcolg' ? top - 0.06 : top - 0.38; o += '<line x1="' + X(a + 0.03) + '" y1="' + Y(ry) + '" x2="' + X(b - 0.03) + '" y2="' + Y(ry) + '" stroke="#5c7080" stroke-width="2.5"/>'; }
    if (m.t === 'repisas' || m.t === 'cajones'){ for (var j = 1; j <= n; j++){ var yy = base + (top - base) * j / (n + 1); o += '<line x1="' + X(a) + '" y1="' + Y(yy) + '" x2="' + X(b) + '" y2="' + Y(yy) + '" stroke="#0f2230" stroke-width="2"/>'; } }
    if (m.t === 'zapcolg' || m.t === 'zapatera'){ var zm = m.t === 'zapcolg' ? base + Math.min(1.0, (top - base) / 2) : base + 1.1; for (var zy = base + 0.2; zy < zm - 0.05; zy += 0.2) o += '<line x1="' + X(a) + '" y1="' + Y(zy) + '" x2="' + X(b) + '" y2="' + Y(zy + 0.06) + '" stroke="#7b8d99" stroke-width="1.5"/>'; o += '<line x1="' + X(a) + '" y1="' + Y(zm) + '" x2="' + X(b) + '" y2="' + Y(zm) + '" stroke="#0f2230" stroke-width="2"/>'; }
    o += '<text x="' + X(cx) + '" y="' + (Y(H) - 6) + '" font-size="10" text-anchor="middle" fill="#0f2230">' + (k + 1) + '. ' + esc(({colgar: 'Colgar', colgar2: 'Doble barra', largo: 'Largo', zapcolg: 'Zapat.+colg.', repisas: 'Repisas', cajones: 'Cajones', zapatera: 'Zapatera', puertas: 'Puertas', alacena: 'Alacena'})[m.t] || lab) + '</text>';
    o += '<text x="' + X(cx) + '" y="' + (Y(0) + 16) + '" font-size="10" text-anchor="middle" fill="#0e8a8c" font-weight="700">' + Math.round(modClear(f, k) * 100) + '</text>'; });
  o += '<text x="' + X(W / 2) + '" y="' + (Y(0) + 36) + '" font-size="11" text-anchor="middle" fill="#0f2230" font-weight="700">Frente: ' + fmt(W) + ' m · alto ' + fmt(H) + ' m · fondo ' + fmt(f.d) + ' m · huecos libres en cm</text>';
  o += '<text transform="translate(' + (X(0) - 10) + ' ' + Y(H / 2) + ') rotate(-90)" font-size="11" text-anchor="middle" fill="#0f2230">' + fmt(H) + ' m</text>';
  return o + '</svg>';
}
function planFrame(P){ var b = bbox(P.pts), bw = b.x1 - b.x0, bh = b.y1 - b.y0, sc = Math.min(560 / (bw + 1), 380 / (bh + 1)); return {sc: sc, X: function(x){ return 40 + (x - b.x0) * sc; }, Y: function(y){ return 30 + (y - b.y0) * sc; }, W: Math.max(380, bw * sc + 80), H: bh * sc + 100}; }
function elecSVG(P){
  var E = P.elec || []; if (!E.length) return '';
  var F = planFrame(P), X = F.X, Y = F.Y, o = '<svg viewBox="0 0 ' + F.W + ' ' + F.H + '" width="100%" style="max-width:680px;display:block;font-family:Helvetica,Arial,sans-serif;background:#fff">';
  o += '<path d="' + P.pts.map(function(p, i){ return (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join('') + 'Z" fill="#f6f9f9" stroke="#0f2230" stroke-width="3"/>';
  (P.furn || []).forEach(function(f){ if (f.k === 'muro' && !f.demo) o += '<path d="' + furnCorners(f).map(function(p, i){ return (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join('') + 'Z" fill="#0f2230"/>'; });
  var ER = elecRuns(P), reg = ER.reg, C = lightCircuits(P);
  C.forEach(function(c){ var used = E.some(function(p){ return p.k !== 'con' && (p.circ || []).indexOf(c.id) >= 0; }); if (!used) return; var cur = reg, rest = c.pts.slice();
    while (rest.length){ var bi = 0, bd = 1e9; rest.forEach(function(p, i){ var d = mDist(cur, p); if (d < bd){ bd = d; bi = i; } }); var nx = rest.splice(bi, 1)[0];
      o += '<path d="M' + X(cur.x).toFixed(1) + ' ' + Y(cur.y).toFixed(1) + ' L' + X(nx.x).toFixed(1) + ' ' + Y(cur.y).toFixed(1) + ' L' + X(nx.x).toFixed(1) + ' ' + Y(nx.y).toFixed(1) + '" fill="none" stroke="#c0392b" stroke-width="1.4" stroke-dasharray="5 3"/>'; cur = nx; }
    c.pts.forEach(function(p){ o += c.id === 'lamp' ? '<g><circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="6" fill="#fff" stroke="#c0392b" stroke-width="1.4"/><path d="M' + (X(p.x) - 4).toFixed(1) + ' ' + (Y(p.y) - 4).toFixed(1) + 'l8 8m0 -8l-8 8" stroke="#c0392b" stroke-width="1.2"/></g>' : '<rect x="' + (X(p.x) - 5).toFixed(1) + '" y="' + (Y(p.y) - 5).toFixed(1) + '" width="10" height="10" fill="#fff4d6" stroke="#c98a00" stroke-width="1.4"/>'; }); });
  E.forEach(function(p){ var xy = elecXY(P, p); if (p.k !== 'con') o += '<path d="M' + X(reg.x).toFixed(1) + ' ' + Y(reg.y).toFixed(1) + ' L' + X(xy.x).toFixed(1) + ' ' + Y(xy.y).toFixed(1) + '" stroke="#c0392b" stroke-width="1.4"/>'; });
  var con = E.filter(function(p){ return p.k === 'con'; }).sort(function(a, b){ return perimS(P, a.wall, a.pos) - perimS(P, b.wall, b.pos); });
  var inner = offsetPoly(P.pts, 0.08) || P.pts, per = perim(P.pts);
  function atS(s){ s = ((s % per) + per) % per; for (var k = 0; k < P.pts.length; k++){ var e = edgeInfo(P.pts, k); if (s <= e.len + 1e-6) return {x: e.a.x + e.ux * s + e.nx * 0.08, y: e.a.y + e.uy * s + e.ny * 0.08}; s -= e.len; } return P.pts[0]; }
  function pathS(s0, s1){ var fw = ((s1 - s0) % per + per) % per, dir = fw <= per - fw ? 1 : -1, len = dir > 0 ? fw : per - fw, pts = [atS(s0)], acc = 0, cs = [];
    for (var k = 0, sk = 0; k < P.pts.length; k++){ cs.push(sk); sk += edgeInfo(P.pts, k).len; }
    var mids = cs.map(function(c){ var d = dir > 0 ? ((c - s0) % per + per) % per : ((s0 - c) % per + per) % per; return {c: c, d: d}; }).filter(function(m){ return m.d > 1e-4 && m.d < len - 1e-4; }).sort(function(a, b){ return a.d - b.d; });
    mids.forEach(function(m){ pts.push(inner[cs.indexOf(m.c)] || atS(m.c)); }); pts.push(atS(s1)); return pts; }
  con.forEach(function(p, i){ if (!i) return; var pp = pathS(perimS(P, con[i - 1].wall, con[i - 1].pos), perimS(P, p.wall, p.pos)); o += '<path d="' + pp.map(function(q, k){ return (k ? 'L' : 'M') + X(q.x).toFixed(1) + ' ' + Y(q.y).toFixed(1); }).join('') + '" fill="none" stroke="#2b78c2" stroke-width="1.6"/>'; });
  o += '<rect x="' + (X(reg.x) - 6).toFixed(1) + '" y="' + (Y(reg.y) - 6).toFixed(1) + '" width="12" height="12" fill="#0f2230"/><text x="' + (X(reg.x) + 9).toFixed(1) + '" y="' + (Y(reg.y) - 8).toFixed(1) + '" font-size="10" font-weight="700" fill="#0f2230">R1</text>';
  E.forEach(function(p){ var xy = elecXY(P, p), x = X(xy.x + xy.e.nx * 0.18), y = Y(xy.y + xy.e.ny * 0.18), col = p.k === 'con' ? '#2b78c2' : '#c0392b'; o += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" fill="#fff" stroke="' + col + '" stroke-width="1.6"/><text x="' + x.toFixed(1) + '" y="' + (y + 3.5).toFixed(1) + '" font-size="9" font-weight="800" text-anchor="middle" fill="' + col + '">' + elecLabel(P, p) + '</text>'; });
  o += '<g font-size="10" fill="#0f2230"><text x="40" y="' + (F.H - 36) + '"><tspan fill="#c0392b">— —</tspan> alumbrado (cal. 14) · <tspan fill="#2b78c2">——</tspan> contactos (cal. 12)</text><text x="40" y="' + (F.H - 22) + '">■ R1 registro · ⊗ lámpara · ▢ fuente LED 12 V</text><text x="40" y="' + (F.H - 8) + '">S = apagador a 1.20 m · C = contacto a 30 cm (o la altura indicada)</text></g>';
  return o + '</svg>';
}
function ceilSVG(P){
  var F = planFrame(P), X = F.X, Y = F.Y, Z = P.pts, b = bbox(Z), reg = regOn(P), o = '<svg viewBox="0 0 ' + F.W + ' ' + F.H + '" width="100%" style="max-width:680px;display:block;font-family:Helvetica,Arial,sans-serif;background:#fff">';
  o += '<path d="' + Z.map(function(p, i){ return (i ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1); }).join('') + 'Z" fill="#f6f9f9" stroke="#0f2230" stroke-width="3"/>';
  var along = (b.x1 - b.x0) >= (b.y1 - b.y0), L = Math.max(b.x1 - b.x0, b.y1 - b.y0) + 1, c = {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2};
  function lines(step, dirAlong, col, w, dash){ var dir = dirAlong ? (along ? {x: 1, y: 0} : {x: 0, y: 1}) : (along ? {x: 0, y: 1} : {x: 1, y: 0}), acr = {x: dir.y, y: dir.x}, span = dirAlong ? (along ? b.y1 - b.y0 : b.x1 - b.x0) : (along ? b.x1 - b.x0 : b.y1 - b.y0), s0 = dirAlong ? (along ? b.y0 : b.x0) : (along ? b.x0 : b.y0);
    for (var t = step; t < span - 0.05; t += step){ var p = {x: acr.x ? s0 + t : c.x, y: acr.y ? s0 + t : c.y}; clipLine(Z, p, dir, L).forEach(function(sg){ o += '<line x1="' + X(sg[0].x).toFixed(1) + '" y1="' + Y(sg[0].y).toFixed(1) + '" x2="' + X(sg[1].x).toFixed(1) + '" y2="' + Y(sg[1].y).toFixed(1) + '" stroke="' + col + '" stroke-width="' + w + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }); } }
  if (reg){ lines(1.22, true, '#0f2230', 2); lines(0.61, false, '#7b8d99', 1); if (+(P.cs || {}).regSize !== 122) lines(0.61, true, '#7b8d99', 1, '3 2'); }
  else { lines(1.22, true, '#0f2230', 2.2); lines(0.61, false, '#0e8a8c', 1.2); }
  o += '<text x="40" y="' + (F.H - 8) + '" font-size="10" fill="#0f2230">' + (reg ? 'Gruesa: te principal cada 1.22 m · delgada: te secundaria cada 61 cm · colgante cada 1.22 m sobre la te principal' : 'Gruesa: canaleta de carga cada 1.22 m (con colgante cada 1.22 m) · verde: listón cada 61 cm, atravesado') + '</text>';
  return o + '</svg>';
}
/* ---------- el plan de obra, paso por paso ---------- */
function obraPlanHTML(P){
  var W = obraWorks(P).filter(function(w){ return w.on; }), on = {}; W.forEach(function(w){ on[w.k] = 1; });
  var MT = materials(P), cs = P.cs || {}, H = P.H, q = quantities(P), tasks = [], i;
  function rowsOf(g, filt){ return MT.filter(function(r){ return r.g === g && (!filt || filt(r)); }); }
  function mat(rows){ return rows.length ? '<ul class="mat">' + rows.map(function(r){ return '<li><b>' + esc(String(r.q)) + ' ' + esc(r.u) + '</b> · ' + esc(r.c) + (r.n ? ' <small>(' + esc(r.n) + ')</small>' : '') + '</li>'; }).join('') + '</ul>' : ''; }
  function task(t){ tasks.push(t); }
  task({n: 'Preparar y trazar', obj: 'Dejar el lugar protegido y marcado antes de cortar o atornillar nada.', tools: 'Cinta métrica, nivel láser o manguera de nivel, hilo de marcar (reventón), lápiz de carpintero, plástico y cartón para proteger.',
    steps: ['Cubre el piso y lo que se queda en el cuarto con cartón y plástico.', 'Apaga la luz del cuarto desde el centro de carga y pon una nota para que nadie la prenda.', 'Marca con el láser una línea de nivel a 1.00 m del piso en todos los muros: de ahí se miden todas las alturas.',
      on.plafon ? 'Marca la altura del plafón: ' + (regOn(P) ? fmt(H - regDrop(P)) + ' m (registrable, ' + Math.round(regDrop(P) * 100) + ' cm abajo de la losa)' : cs.type === 'cajillo' ? fmt(H) + ' m el plafón y ' + fmt(H - (cs.drop || 0.2)) + ' m el fondo del cajillo, con ' + Math.round((cs.width || 0.6) * 100) + ' cm de ceja' : fmt(H) + ' m') + '.' : '',
      on.muros ? 'Marca en el piso los muros nuevos con hilo (las medidas están en el plano). Pasa la marca al techo con plomada o láser.' : '',
      on.elec ? 'Marca dónde van apagadores (1.20 m) y contactos (30 cm o lo que diga el diagrama).' : '',
      Object.keys(on).some(function(k){ return /^mod/.test(k); }) ? 'Marca en el muro el ancho y el alto de cada mueble y el centro de cada división.' : ''].filter(Boolean),
    check: ['Las marcas de nivel cierran en todo el cuarto (no hay diferencia al dar la vuelta).', 'Nada del cliente queda sin proteger.'], days: 0.5});
  if (on.demo) task({n: 'Demoler muros', obj: 'Quitar los muros marcados en rojo en el plano sin dañar lo demás.', tools: 'Marro, cincel, careta, guantes, cubrebocas, carretilla y costales.', mat: rowsOf('Demolición'),
    steps: ['Revisa que no pasen tubos o cables por el muro (si hay, desconéctalos y avisa).', 'Quita primero el acabado y luego el muro de arriba hacia abajo.', 'Saca el escombro en costales al final del día.', 'Resana piso, muros y techo donde estaba el muro.'], check: ['No quedaron pedazos colgando del techo.', 'El piso quedó parejo para el acabado nuevo.'], days: 1});
  if (on.elec){ var ET = elecTotals(P);
    task({n: 'Instalación eléctrica (tubería, cajas y cables)', obj: 'Dejar cada apagador, contacto y luz con su cable, probado, antes de cerrar muros y plafón.', tools: 'Ranuradora o esmeril con disco de concreto, taladro, guía de acero, pinzas, multímetro, cinta de aislar.', mat: rowsOf('Instalación eléctrica'),
      steps: ['Coloca la chalupa de cada apagador (S) y contacto (C) en el lugar y altura del diagrama.', 'Pon el registro R1 en el plafón arriba del apagador principal.', 'Mete el tubo poliducto por el plafón y baja por el muro a cada chalupa, como en el diagrama (líneas rojas alumbrado, azules contactos).', 'Pasa los cables tramo por tramo con la guía, con los colores de la tabla: negro fase, blanco neutro, verde tierra, rojo retorno, amarillo viajero.', 'Deja 20 cm de cable de sobra en cada caja.', 'Conecta apagadores, contactos y lámparas. Une con conectores de resorte, nunca solo con cinta.', 'Prende la pastilla y prueba cada botón y cada contacto con el multímetro (127 V entre fase y neutro).'],
      check: ['Cada botón prende lo que dice el diagrama.', 'Todos los contactos tienen tierra.', 'Ningún tubo lleva más cables de los que dice la tabla.'], days: Math.max(1, (P.elec || []).length / 6), extra: elecSVG(P) + elecRunsTable(P)}); }
  if (on.muros){ var nm = (P.furn || []).filter(function(f){ return f.k === 'muro' && !f.auto; }), ML = []; nm.forEach(function(f, k){ muroMetal(f, H).forEach(function(r){ r.d = 'Muro ' + (k + 1) + ': ' + r.d; ML.push(r); }); });
    task({n: 'Muros nuevos de tablaroca', obj: 'Levantar los muros nuevos derechos, a plomo y firmes.', tools: 'Taladro, atornillador, tijera para lámina, nivel, plomada, cúter para tablaroca, escofina.', mat: rowsOf('Muros nuevos'),
      steps: ['Fija el canal al piso y al techo sobre la marca, con taquete y tornillo cada 60 cm.', 'Mete los postes en el canal cada 61 cm (centro a centro), a plomo. Atornilla con tornillo de lámina por los dos lados.', 'En cada paso: pon doble poste a los lados y un cabezal de canal arriba del paso.', 'Si va a llevar cable, mételo antes de forrar.', 'Forra con hojas de tablaroca acostadas o paradas, juntas cuatrapeadas entre una cara y otra. Tornillo cada 30 cm en orillas y 40 cm en el centro.'],
      check: ['El muro está a plomo (nivel parado sin luz).', 'No se mueve al empujarlo.', 'Los tornillos quedan apenas hundidos, sin romper el papel.'], days: Math.max(1, nm.reduce(function(a, f){ return a + (f.w || 1) * (f.h || H); }, 0) / 10), extra: '<p class="sub">Lista de cortes</p>' + cutTable(ML)}); }
  if (on.plafon) task({n: 'Plafón', obj: regOn(P) ? 'Armar la retícula del plafón registrable a nivel y colocar las placas.' : 'Armar la estructura del plafón a nivel y forrarla.', tools: 'Láser, taladro, atornillador, tijera para lámina, cúter, escalera o andamio.', mat: rowsOf('Plafón'),
    steps: regOn(P) ? ['Atornilla el ángulo perimetral en todos los muros sobre la marca de nivel.', 'Pon colgantes de alambre cal. 12 en la losa con taquete cada 1.22 m, en línea con las tes principales.', 'Cuelga las tes principales cada 1.22 m (líneas gruesas del dibujo) y nivélalas con los colgantes.', 'Engancha las tes secundarias cada 61 cm.', 'Revisa que cada cuadro mida igual en diagonal (que esté a escuadra).', 'Pon primero las lámparas (paneles de 61 × 61) y al final las placas.']
      : ['Atornilla el ángulo perimetral sobre la marca de nivel.', 'Pon colgantes cada 1.22 m en la losa.', 'Cuelga la canaleta de carga cada 1.22 m (líneas gruesas del dibujo) y nivélala.', 'Atraviesa el listón cada 61 cm (líneas verdes) amarrado o atornillado a la canaleta.', cs.type === 'cajillo' ? 'Arma el cajillo: bajada de ' + Math.round((cs.drop || 0.2) * 100) + ' cm y ceja de ' + Math.round((cs.width || 0.6) * 100) + ' cm; deja el hueco para la tira LED.' : '', 'Haz los huecos de lámparas y bocinas antes de forrar, según el plano.', 'Forra con tablaroca, juntas cuatrapeadas, tornillo cada 30 cm.'].filter(Boolean),
    check: ['El plafón está a nivel en todo el cuarto (láser).', 'No se mueve al empujarlo.', 'Los huecos de lámparas quedaron donde dice el plano.'], days: Math.max(1, q.area / 12), extra: ceilSVG(P)});
  (P.furn || []).forEach(function(f){ if (f.k !== 'mod' || f.exist || !on['mod' + furnUid(f)]) return; var TB = f.q && f.q.mat === 'tablaroca', nm2 = (f.label || 'Mueble') + ' ' + fmt0(f.w) + ' × ' + fmt0(f.h) + ' m', AC = TB ? modAcab(f) : null;
    if (!TB){ task({n: f.label || 'Mueble a la medida', obj: 'Este mueble lo fabrica el proveedor externo. CLC solo deja el muro listo y lo recibe.', tools: '-', mat: MT.filter(function(r){ return r.c.indexOf(nm2) === 0; }), steps: ['Deja el muro a plomo y pintado detrás del mueble.', 'Recibe el mueble y revisa medidas contra el plano.'], check: ['Mide lo mismo que el plano.'], days: 0.5, extra: modElevSVG(f)}); return; }
    task({n: (f.label || 'Mueble') + ' de tablaroca', obj: 'Armar el mueble con su estructura metálica, firme y a plomo, con los huecos exactos del dibujo.', tools: 'Taladro, atornillador, tijera para lámina, nivel, escuadra, cúter, cinta métrica.', mat: MT.filter(function(r){ return r.c.indexOf(nm2) === 0; }),
      steps: ['Marca en el muro y en el piso el centro de cada división (dibujo: el número verde es el hueco libre en cm).', 'Arma cada división como un marco: dos postes parados (frente y atrás) y canal arriba y abajo; pon un travesaño cada 60 cm para atornillar las repisas.', 'Fija las divisiones al piso, al muro y arriba a la tapa. La separación máxima entre divisiones es ' + Math.round(modSpan(f) * 100) + ' cm: no la pases porque las repisas se pandean.',
        f.q.plAb ? 'Plancha corrida de abajo a 35 cm del piso: marco de lado a lado atornillado a cada división (no lleva patas: la cargan las divisiones y la plancha de arriba).' : '', f.q.plAr ? 'Plancha corrida de arriba (maletero): marco de lado a lado atornillado a cada división.' : '',
        'Arma cada repisa como un marco con travesaños cada 40 cm y atorníllala a los travesaños de las divisiones.', f.q.led ? 'Antes de forrar, deja el canal o perfil para la tira LED (' + (f.q.ledPos || []).map(function(k){ return MODLEDN[k] || k; }).join(', ') + ') y pasa el cable a la fuente.' : '', modCjl(f, P.H) ? 'Cajillo: del techo a la tapa del mueble (' + Math.round(modCjl(f, P.H).h * 100) + ' cm), con canal y poste, saliendo 10 cm al frente' + (f.q.led && (f.q.ledPos || []).indexOf('cajillo') >= 0 ? '; la tira LED va escondida en esa ceja y alumbra el frente del mueble.' : '.') : '',
        'Forra todo con tablaroca y pon esquinero en todas las aristas.', AC && AC.acab !== 'pintura' ? 'Recubre con ' + esc((libGet(AC.id) || {n: ''}).n) + ' (pegado o atornillado según el fabricante).' : 'Juntas y pasta: ' + nivelOf(AC && AC.nivel).slice(1, 3).join(': ') + '.',
        AC && AC.fondo ? 'Al fondo: ' + esc(libGet(AC.fondo).n) + ' en el muro de atrás, antes de poner repisas.' : '', (f.mods || []).some(function(m){ return /colgar|largo|zapcolg/.test(m.t); }) ? 'Pon los tubos de colgar a la altura del dibujo, con soportes atornillados a las divisiones.' : ''].filter(Boolean),
      check: ['Cada división está a plomo.', 'Las repisas no se mueven al cargarlas.', 'Los huecos miden lo que dice el dibujo (±5 mm).'], days: Math.max(1, f.w * f.h / 3), extra: modElevSVG(f) + '<p class="sub">Lista de cortes del armazón</p>' + cutTable(modMetal(f))}); });
  var acab = rowsOf('Revestimiento').concat(rowsOf('Columnas y trabes'));
  if (on.muroacab && acab.length) task({n: 'Recubrimientos de muros', obj: 'Colocar placa PVC, lambrín o panel derecho y sin juntas abiertas.', tools: 'Nivel, cúter o sierra fina, pistola de silicón, adhesivo de montaje, tornillos.', mat: acab,
    steps: ['Revisa que el muro esté seco, firme y a plomo; si no, corrígelo antes.', 'Empieza desde una esquina con la primera pieza a plomo (nivel).', 'Pega o atornilla según el material; deja 3 mm de dilatación en las orillas.', 'Corta los huecos de apagadores y contactos antes de colocar cada pieza.', 'Remata esquinas y orillas con su perfil.'], check: ['Todas las piezas a plomo.', 'Sin juntas abiertas.'], days: Math.max(1, acab.reduce(function(a, r){ return a + (r.u === 'm²' ? +r.q : r.u === 'hojas' ? r.q * 2.98 : 0); }, 0) / 10)});
  var nivs = (P.furn || []).filter(function(f){ return f.k === 'muro' && !f.auto; }).map(function(f){ return nivelOf(f.nivel); });
  if (on.muros || on.plafon) task({n: 'Juntas y nivel de acabado de la tablaroca', obj: 'Dejar la tablaroca lista para pintar, según el nivel pedido' + (nivs.length ? ' (' + nivs.map(function(n){ return n[1].toLowerCase(); }).filter(function(v, i, a){ return a.indexOf(v) === i; }).join(', ') + ')' : '') + '.', tools: 'Espátulas de 10, 20 y 30 cm, charola, lija 120, lámpara para revisar.',
    steps: NIVELES.slice(1).map(function(n){ return n[1] + ': ' + n[2]; }).concat(['Deja secar cada mano antes de la siguiente (lo que diga la pasta).']), check: ['Con la lámpara de lado no se ven juntas ni tornillos.'], days: Math.max(1, q.area / 15)});
  var pin = rowsOf('Pintura'); if (pin.length && (on.muroacab || on.plafon || on.muros)) task({n: 'Pintura', obj: 'Pintar parejo, sin manchas ni marcas de rodillo.', tools: 'Rodillo, brocha, charola, cinta de enmascarar, escalera.', mat: pin,
    steps: ['Enmascara marcos, apagadores y lo que no se pinta.', 'Una mano de sellador.', 'Dos manos de pintura en el color del plano, cruzando el rodillo.', 'Quita la cinta antes de que seque por completo.'], check: ['Color parejo con luz natural y artificial.'], days: Math.max(1, (pin[0] ? +String(pin[0].n).split(' ')[0] || 30 : 30) / 40)});
  if (on.piso) task({n: 'Piso', obj: 'Colocar el piso a nivel y con juntas parejas.', tools: 'Nivel, cortadora, llana dentada, crucetas, mazo de goma.', mat: rowsOf('Piso'),
    steps: ['Revisa que el firme esté limpio y a nivel.', 'Empieza desde el centro del cuarto con hilo a escuadra.', 'Coloca con crucetas para que las juntas queden iguales.', 'Remata con rodapié o zoclo.'], check: ['No hay piezas huecas (golpea suave).', 'Juntas derechas.'], days: Math.max(1, q.area / 12)});
  if (on.ilum){ var ilu = rowsOf('Iluminación'); task({n: 'Luces y LED', obj: 'Dejar todas las luces puestas, conectadas y probadas.', tools: 'Pinzas, multímetro, cautín si se sueldan tiras.', mat: ilu,
    steps: ['Coloca cada lámpara en su hueco del plafón y conéctala (retorno, neutro y tierra).', 'Pega la tira LED limpia de polvo; pon la fuente de 12 V en un lugar ventilado y registrable.', 'Respeta + y − de la tira. No pases de 5 m de tira por cada conexión a la fuente.', 'Prueba cada botón del apagador.'], check: ['Todas las luces prenden con su botón.', 'La tira no parpadea ni cambia de color al final.'], days: 1}); }
  if (on.spk) task({n: 'Bocinas', obj: 'Dejar las bocinas empotradas y probadas.', tools: 'Sierra de copa, pinzas.', mat: MT.filter(function(r){ return /Bocina/.test(r.c); }), steps: ['Haz el hueco de cada bocina donde marca el plano.', 'Pasa cable de bocina desde el amplificador.', 'Prueba el sonido en cada una.'], check: ['Todas suenan sin ruido.'], days: 0.5});
  task({n: 'Limpieza y entrega', obj: 'Entregar el cuarto limpio y revisado con el cliente.', tools: 'Escoba, aspiradora, trapo, bolsas.', steps: ['Saca todo el escombro y el material sobrante.', 'Limpia polvo de muros, piso, plafón y muebles.', 'Recorre el cuarto con el cliente y con este plan: revisa punto por punto.', 'Toma fotos de cómo quedó.'], check: ['El cliente revisó y quedó conforme.'], days: 0.5});
  var ext = rowsOf('Proveedor externo');
  var h = '<h3 id="plan-obra">Plan de obra para el colaborador</h3><p class="note">Hecho por CLC Studio con el escaneo y el diseño de ' + esc(P.name) + '. Sigue las tareas en orden. Cada una dice qué material lleva, con qué herramienta y cómo revisar que quedó bien. Si algo no coincide con lo que ves en obra, para y avisa a CLC.</p>';
  h += '<div class="obra-sum"><b>Trabajos incluidos:</b> ' + (W.length ? esc(W.map(function(w){ return w.n; }).join(' · ')) : 'ninguno marcado') + '<br><b>Tiempo aproximado:</b> ' + Math.ceil(tasks.reduce(function(a, t){ return a + (t.days || 0); }, 0)) + ' jornadas con 2 personas<br><b>Seguridad:</b> luz apagada al trabajar con cables, lentes y guantes al cortar, escalera firme.</div>';
  var OS = obraSays(P), OP = obraPend(P);
  if (OS.length) h += '<div class="obra-sum"><b>Datos de la visita:</b><ul>' + OS.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>';
  if (OP.length) h += '<div class="obra-sum"><b>Pendiente de confirmar en visita (revísalo al llegar, antes de taladrar):</b><ul>' + OP.map(function(s){ return '<li>☐ ' + esc(s) + '</li>'; }).join('') + '</ul></div>';
  tasks.forEach(function(t, k){
    h += '<div class="task"><h4>Tarea ' + (k + 1) + ' · ' + esc(t.n) + '</h4><p><b>Objetivo:</b> ' + esc(t.obj) + '</p>';
    if (t.mat && t.mat.length) h += '<p><b>Material:</b></p>' + mat(t.mat);
    h += '<p><b>Herramienta:</b> ' + esc(t.tools) + '</p><p><b>Pasos:</b></p><ol>' + t.steps.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
    if (t.extra) h += t.extra;
    h += '<p><b>Revisa al terminar:</b></p><ul class="chk">' + t.check.map(function(s){ return '<li>☐ ' + esc(s) + '</li>'; }).join('') + '</ul><p class="note">Tiempo aproximado: ' + fmt(Math.max(0.5, Math.round((t.days || 0.5) * 2) / 2), 1) + ' jornada(s)</p></div>'; });
  if (ext.length) h += '<h4>Lo que hace el proveedor externo (aparte)</h4>' + mat(ext);
  return h;
}
function elecRunsTable(P){
  var RR = elecRuns(P).runs; if (!RR.length) return '';
  return '<p class="sub">Tramos: tubo y cables que lleva cada uno</p><table class="cut"><thead><tr><th>Tramo</th><th>Tubo</th><th>Cables</th><th>Largo</th></tr></thead><tbody>' + RR.map(function(r){
    return '<tr><td><b>' + r.id + '</b> ' + esc(r.de) + ' → ' + esc(r.a) + (r.nota ? '<div class="note" style="margin:2px 0 0">' + esc(r.nota) + '</div>' : '') + '</td><td>' + r.tubo + '</td><td>' + r.hilos.length + ': ' + esc(r.hilos.map(function(w){ return w.u + ' ' + w.c + ' cal. ' + w.cal; }).join(', ')) + '</td><td>' + fmt(r.largo, 1) + ' m</td></tr>'; }).join('') + '</tbody></table>';
}
