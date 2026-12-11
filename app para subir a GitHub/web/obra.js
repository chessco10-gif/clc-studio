
/* ================= OBRA: instalación eléctrica, trabajos que se hacen y plan de obra para el colaborador ================= */
/* el cálculo eléctrico (lightCircuits, elecSuggest, elecRuns, elecTotals, elecMaterials) vive en pure.js: lo usa también el panel */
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
/* ---------- el plan de obra, paso por paso: los MISMOS pasos del panel de obras (procesos.js, window.CLCProcesos) ---------- */
/* La app no escribe pasos propios: orden, nombres, quién, horas y fotos los manda el panel. Debajo de cada sección van los anexos
   que solo saca la app (diagrama eléctrico, tramos de cable, plafón, frente del mueble, cortes de metal). */
var OBRA_EQUIPO = [{email: 'oficial', puesto: 'oficial'}, {email: 'ayudante', puesto: 'ayudante'}]; /* cuadrilla de ejemplo: oficial + ayudante */
var OBRA_GW = {'Demolición': ['demo'], 'Muros nuevos': ['muros'], 'Plafón': ['plafon'], 'Piso': ['piso'], 'Revestimiento': ['muroacab'], 'Columnas y trabes': ['muroacab'],
  'Pintura': ['muroacab', 'plafon', 'muros'], 'Iluminación': ['ilum', 'spk'], 'Instalación eléctrica': ['elec'], 'Conexión eléctrica': ['elec']};
function obraTrabajos(P){ /* trabajosDe del panel, sin lo que en "¿Qué trabajos se van a hacer?" quedó en No */
  var C = window.CLCProcesos; if (!C) return null;
  var T = C.trabajosDe(P, {}, {}), keys = {}; obraWorks(P).forEach(function(w){ keys[w.k] = w.on; });
  function vale(ks){ return !ks.length || ks.some(function(k){ return keys[k]; }); } /* sin cambio en el diseño = no es trabajo de esta obra */
  T.grupos = T.grupos.filter(function(G){ return G.g !== 'Zonas' && vale(OBRA_GW[G.g] || []); });
  T.muebles = T.muebles.filter(function(m){ return vale(['mod' + furnUid(m.f)]); });
  return T;
}
function obraMd(s){ return esc(String(s == null ? '' : s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
function obraPasoHTML(p, k){
  var C = window.CLCProcesos, hrs = C.horasDe(p, p.q), h = '<div class="paso"><p><b>' + k + '. ' + esc(p.t) + '</b><br><small>👷 ' + esc(C.QUIEN[p.p] || p.p || '') +
    (hrs ? ' · ⏱️ ' + fmt(Math.max(0.5, Math.round(hrs * 2) / 2), 1) + ' h' : '') + (p.s ? ' · ⏳ esperar secado (sigue otro día)' : '') + (p.foto ? ' · 📷 foto: ' + esc(p.foto) : '') + '</small></p>';
  if (p.que || p.det){
    if (p.que) h += '<p><b>Qué se hace:</b> ' + obraMd(p.que) + '</p>';
    if (p.nec) h += '<p><b>Qué necesitas:</b> ' + obraMd(p.nec) + '</p>';
    if (p.det && p.det.length) h += '<ol>' + p.det.map(function(s){ return '<li>' + obraMd(s) + '</li>'; }).join('') + '</ol>';
    if (p.rev && p.rev.length) h += '<p><b>Revisa:</b></p><ul class="chk">' + p.rev.map(function(s){ return '<li>☐ ' + obraMd(s) + '</li>'; }).join('') + '</ul>';
    if (p.mal && p.mal.length) h += '<p><b>Si algo sale mal:</b></p><ul>' + p.mal.map(function(s){ return '<li>' + obraMd(s) + '</li>'; }).join('') + '</ul>';
  } else if (p.c) h += '<p>' + obraMd(p.c) + '</p>';
  if (p.a) h += '<p class="note">Mientras tanto el ayudante: ' + esc(p.a) + '</p>';
  return h + '</div>';
}
function obraPlanHTML(P){
  var C = window.CLCProcesos, W = obraWorks(P).filter(function(w){ return w.on; });
  if (!C) return '<h3 id="plan-obra">Plan de obra para el colaborador</h3><p class="note">No se cargaron los procesos de obra.</p>';
  var MT = materials(P), H = P.H, T = obraTrabajos(P), secs = C.seccionesDe(T), plan = C.agregarAlPlan([], T, OBRA_EQUIPO);
  var dias = plan.reduce(function(a, x){ return Math.max(a, x.d || 0); }, 0);
  function mat(rows){ return rows && rows.length ? '<ul class="mat">' + rows.map(function(r){ return '<li><b>' + esc(String(r.q)) + ' ' + esc(r.u) + '</b> · ' + esc(r.c) + (r.n ? ' <small>(' + esc(r.n) + ')</small>' : '') + '</li>'; }).join('') + '</ul>' : ''; }
  function anexo(S){ /* lo que solo saca la app, debajo de su sección */
    if (S.tipo === 'mueble'){ var f = S.m.f, f0 = (P.furn || []).filter(function(x){ return x.k === 'mod' && furnUid(x) === furnUid(f); })[0] || f, TB = f0.q && f0.q.mat === 'tablaroca';
      return modElevSVG(f0) + (TB ? '<p class="sub">Lista de cortes del armazón</p>' + cutTable(modMetal(f0)) : ''); }
    if (S.tipo !== 'grupo') return '';
    if (S.nombre === 'Instalación eléctrica') return elecSVG(P) + elecRunsTable(P);
    if (S.nombre === 'Plafón') return ceilSVG(P);
    if (S.nombre === 'Muros nuevos'){ var ML = []; (P.furn || []).filter(function(f){ return f.k === 'muro' && !f.auto && !f.demo; }).forEach(function(f, k){ muroMetal(f, H).forEach(function(r){ r.d = 'Muro ' + (k + 1) + ': ' + r.d; ML.push(r); }); });
      return ML.length ? '<p class="sub">Lista de cortes</p>' + cutTable(ML) : ''; }
    return '';
  }
  function matDe(S){
    if (S.tipo === 'grupo') return S.G.filas;
    if (S.tipo === 'mueble'){ var f = S.m.f, nm = (f.label || 'Mueble') + ' ' + fmt0(f.w) + ' × ' + fmt0(f.h) + ' m'; return MT.filter(function(r){ return r.c.indexOf(nm) === 0; }); }
    return [];
  }
  var h = '<h3 id="plan-obra">Plan de obra para el colaborador</h3><p class="note">Hecho por CLC Studio con el escaneo y el diseño de ' + esc(P.name) + '. Son los mismos pasos del panel de obras de CLC. Síguelos en orden. Cada paso dice quién lo hace, cuánto tarda y qué foto subir. Si algo no coincide con lo que ves en obra, para y avisa a CLC.</p>';
  h += '<div class="obra-sum"><b>Trabajos incluidos:</b> ' + (W.length ? esc(W.map(function(w){ return w.n; }).join(' · ')) : 'ninguno marcado') + '<br><b>Tiempo aproximado:</b> ' + dias + ' día(s) con una cuadrilla (oficial y ayudante). Es una estimación con los rendimientos de hoy: se corrige con los cierres de obra del panel.<br><b>Seguridad:</b> luz apagada al trabajar con cables, lentes y guantes al cortar, escalera firme.</div>';
  var OS = obraSays(P), OP = obraPend(P);
  if (OS.length) h += '<div class="obra-sum"><b>Datos de la visita:</b><ul>' + OS.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>';
  if (OP.length) h += '<div class="obra-sum"><b>Pendiente de confirmar en visita (revísalo al llegar, antes de taladrar):</b><ul>' + OP.map(function(s){ return '<li>☐ ' + esc(s) + '</li>'; }).join('') + '</ul></div>';
  var PL = C.PLANTILLAS.otro, n = 0;
  function seccion(nombre, resumen, pasos, rows, extra){
    n++; var x = '<div class="task"><h4>' + n + ' · ' + esc(nombre) + '</h4>' + (resumen ? '<p class="note">' + esc(resumen) + '</p>' : '');
    if (rows && rows.length) x += '<p><b>Material:</b></p>' + mat(rows);
    x += pasos.map(function(p, k){ return obraPasoHTML(p, k + 1); }).join('');
    return x + (extra || '') + '</div>';
  }
  h += seccion('Llegada', '', [PL[0]]);
  secs.forEach(function(S){ h += seccion(S.nombre, S.resumen, S.pasos, matDe(S), anexo(S)); });
  h += seccion('Entrega', '', [PL[PL.length - 1]]);
  var ext = MT.filter(function(r){ return r.g === 'Proveedor externo'; });
  if (ext.length) h += '<h4>Lo que hace el proveedor externo (aparte)</h4>' + mat(ext);
  if (plan.length) h += '<h4>Plan por días (cuadrilla de oficial y ayudante)</h4><table class="cut"><thead><tr><th>Día</th><th>Quién</th><th>Tarea</th></tr></thead><tbody>' +
    plan.map(function(x){ return '<tr><td>' + x.d + '</td><td>' + esc(C.QUIEN[x.p] || x.p) + '</td><td>' + esc(x.t) + '</td></tr>'; }).join('') + '</tbody></table>';
  return h;
}
function elecRunsTable(P){
  var RR = elecRuns(P).runs; if (!RR.length) return '';
  return '<p class="sub">Tramos: tubo y cables que lleva cada uno</p><table class="cut"><thead><tr><th>Tramo</th><th>Tubo</th><th>Cables</th><th>Largo</th></tr></thead><tbody>' + RR.map(function(r){
    return '<tr><td><b>' + r.id + '</b> ' + esc(r.de) + ' → ' + esc(r.a) + (r.nota ? '<div class="note" style="margin:2px 0 0">' + esc(r.nota) + '</div>' : '') + '</td><td>' + r.tubo + '</td><td>' + r.hilos.length + ': ' + esc(r.hilos.map(function(w){ return w.u + ' ' + w.c + ' cal. ' + w.cal; }).join(', ')) + '</td><td>' + fmt(r.largo, 1) + ' m</td></tr>'; }).join('') + '</tbody></table>';
}
