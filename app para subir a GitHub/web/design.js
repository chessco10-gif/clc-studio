/* ================= ETAPAS: 1 levantamiento → 2 diseño ================= */
function stageOf(P){ if (P.surveyOk) return 'diseno'; if (P.scanId || P.hasMesh) return 'levantamiento'; return (P.designed || P.style) ? 'diseno' : 'levantamiento'; }
function stageBar(){
  var st = stageOf(S), ok = !!S.surveyOk || st === 'diseno';
  return '<div class="stages"><button class="stg' + (st === 'levantamiento' ? ' on' : ' done') + '" data-act="stage" data-v="levantamiento"><i>' + (ok ? '✓' : '1') + '</i><span>Levantamiento</span></button><em></em><button class="stg' + (st === 'diseno' ? ' on' : '') + '" data-act="stage" data-v="diseno"' + (ok ? '' : ' disabled') + '><i>2</i><span>Remodelación</span></button></div>';
}
/* Etapa 1: lista de revisión. No se puede pasar a remodelación hasta cerrar todo. */
var SURVEY = [
  {k: 'malla', n: 'Escaneo completo', d: 'Que no falten muros, esquinas, piso ni techo. Si falta algo, sigue escaneando.'},
  {k: 'planta', n: 'Forma del cuarto', d: 'La planta coincide con el cuarto real: esquinas y muros en su lugar.'},
  {k: 'medidas', n: 'Medidas y altura', d: 'Largo de cada muro y altura al techo. Puedes corregirlas en Planta.'},
  {k: 'vanos', n: 'Puertas y ventanas', d: 'Están todas, en su muro y con su tamaño.'},
  {k: 'estructura', n: 'Muros divisorios, cejas, columnas y trabes', d: 'Los muros de en medio, las cejas sobre los pasos y lo que sale de muros o techo quedaron marcados.'}
];
function surveyCard(){
  var q = quantities(S), C = S.chk = S.chk || {};
  if (!S.hasMesh) C.malla = true;
  var nOk = SURVEY.filter(function(x){ return C[x.k]; }).length, all = nOk === SURVEY.length;
  var nc = S.furn.filter(function(f){ return f.k === 'columna'; }).length, nt = S.furn.filter(function(f){ return f.k === 'trabe'; }).length;
  var h = scanRepHTML() + '<p class="note">Revisa cada punto y márcalo. Cuando los ' + SURVEY.length + ' estén listos, cierra el levantamiento para pasar a la remodelación.</p>';
  h += '<div class="svprog"><div style="width:' + Math.round(nOk * 100 / SURVEY.length) + '%"></div></div><p class="note gap4"><b>' + nOk + ' de ' + SURVEY.length + '</b> revisados</p>';
  SURVEY.forEach(function(x){
    var extra = '';
    if (x.k === 'malla' && S.hasMesh) extra = NATIVE ? '<button class="btn sm p" data-act="rescan">' + (S.scanId ? 'Seguir escaneando' : 'Volver a escanear') + '</button>' : '';
    if (x.k === 'planta') extra = '<button class="btn sm" data-act="gotab" data-v="planta">Ver planta</button>';
    if (x.k === 'medidas') extra = '<span class="svinfo">' + S.pts.length + ' muros · ' + fmt(q.area) + ' m² · alto ' + fmt(S.H) + ' m</span><button class="btn sm" data-act="gotab" data-v="planta">Corregir</button>';
    if (x.k === 'vanos') extra = '<span class="svinfo">' + S.ops.filter(function(o){ return o.type === 'puerta'; }).length + ' puertas · ' + S.ops.filter(function(o){ return o.type === 'ventana'; }).length + ' ventanas</span><button class="btn sm" data-act="gotab" data-v="planta">Revisar</button>' + (S.hasMesh && NATIVE ? '<button class="btn sm p" data-act="quickmerge">Completar con escaneo rápido</button>' : '');
    if (x.k === 'estructura'){ var nmu = S.furn.filter(function(f){ return f.k === 'muro'; }).length, nce = S.furn.filter(function(f){ return f.k === 'ceja'; }).length;
      extra = '<span class="svinfo">' + nmu + ' muros · ' + nce + ' cejas · ' + nc + ' columnas · ' + nt + ' trabes</span><button class="btn sm" data-act="gotab" data-v="planta">Revisar</button>' + (S.hasMesh ? '<button class="btn sm p" data-act="replan">Rehacer planta con el escaneo</button>' : ''); }
    h += '<div class="svitem' + (C[x.k] ? ' ok' : '') + '"><button class="svchk" data-act="svchk" data-k="' + x.k + '" aria-pressed="' + !!C[x.k] + '">' + (C[x.k] ? '✓' : '') + '</button><div><b>' + x.n + '</b><p>' + x.d + '</p>' + (extra ? '<div class="svx">' + extra + '</div>' : '') + '</div></div>';
  });
  h += '<div class="row gap12"><button class="btn p big" data-act="svclose"' + (all ? '' : ' disabled') + '>' + (all ? 'Cerrar levantamiento' : 'Faltan ' + (SURVEY.length - nOk) + ' por revisar') + '</button></div>';
  return sec('Etapa 1 · Levantamiento', h);
}
/* ================= LO QUE AGARRÓ EL ESCANEO =================
   Cuánto se vio de cada muro (abajo y arriba, sin contar puertas y ventanas), del piso y del techo.
   toPlan(x, z) pasa del mundo del escaneo a la planta. Se guarda en S.scanRep. */
function scanReport(pos, idx, cls, floorY, H, pts, ops, toPlan, nFotos){
  var n = pts.length, E = [], i, f, B = 0.1;
  for (i = 0; i < n; i++){ var e = edgeInfo(pts, i), nb = Math.max(1, Math.ceil(e.len / B)); E.push({e: e, nb: nb, lo: new Uint8Array(nb), hi: new Uint8Array(nb)}); }
  var G = 0.25, fl = new Set(), ce = new Set(), nf = cls.length, st = Math.max(1, Math.floor(nf / 300000));
  for (f = 0; f < nf; f += st){
    var c = cls[f], a = idx[3 * f] * 3, b = idx[3 * f + 1] * 3, d = idx[3 * f + 2] * 3;
    var y = (pos[a + 1] + pos[b + 1] + pos[d + 1]) / 3 - floorY, p = toPlan((pos[a] + pos[b] + pos[d]) / 3, (pos[a + 2] + pos[b + 2] + pos[d + 2]) / 3);
    if (c === 2){ if (y < 0.3) fl.add(Math.floor(p.x / G) + '_' + Math.floor(p.y / G)); continue; }
    if (c === 3){ if (y > H * 0.7) ce.add(Math.floor(p.x / G) + '_' + Math.floor(p.y / G)); continue; }
    if (c !== 0 && c !== 1 && c !== 6 && c !== 7) continue;
    if (y < 0.05 || y > H - 0.05) continue;
    for (i = 0; i < n; i++){ var w = E[i], q = w.e, dx = p.x - q.a.x, dy = p.y - q.a.y, t = dx * q.ux + dy * q.uy;
      if (t < 0 || t > q.len || Math.abs(dx * q.nx + dy * q.ny) > 0.2) continue;
      (y < H / 2 ? w.lo : w.hi)[Math.min(w.nb - 1, Math.floor(t / B))] = 1; }
  }
  var walls = E.map(function(w, i){
    var hl = 0, hh = 0, cnt = 0;
    for (var k = 0; k < w.nb; k++){ var t = (k + 0.5) * B;
      if ((ops || []).some(function(o){ return o.wall === i && Math.abs(t - o.pos) < o.w / 2; })) continue; /* puertas y ventanas no cuentan */
      cnt++; hl += w.lo[k]; hh += w.hi[k]; }
    if (!cnt) return {lo: 100, hi: 100, pct: 100};
    var lo = Math.round(hl * 100 / cnt), hi = Math.round(hh * 100 / cnt);
    return {lo: lo, hi: hi, pct: Math.round((lo + hi) / 2)};
  });
  var bb = bbox(pts), tot = 0, hf = 0, hc = 0;
  for (var gx = Math.floor(bb.x0 / G); gx <= Math.floor(bb.x1 / G); gx++) for (var gy = Math.floor(bb.y0 / G); gy <= Math.floor(bb.y1 / G); gy++){
    if (!pip({x: (gx + 0.5) * G, y: (gy + 0.5) * G}, pts)) continue; tot++;
    var key = gx + '_' + gy; if (fl.has(key)) hf++; if (ce.has(key)) hc++; }
  return {walls: walls, piso: tot ? Math.round(hf * 100 / tot) : 0, techo: tot ? Math.round(hc * 100 / tot) : 0, fotos: nFotos || 0, n: n, at: Date.now()};
}
function scanRepEst(p){ return p >= 85 ? 'ok' : p >= 40 ? 'mid' : 'no'; }
/* lo que falta escanear, en corto (M4 arriba, techo…); null si no hay reporte vigente */
function scanRepFalta(){
  var R = S.scanRep; if (!R || !S.hasMesh || R.n !== S.pts.length) return null;
  var F = [];
  R.walls.forEach(function(w, i){ if (w.pct >= 85) return; F.push('M' + (i + 1) + (w.lo < 70 && w.hi >= 70 ? ' abajo' : w.hi < 70 && w.lo >= 70 ? ' arriba' : '')); });
  if (R.piso < 85) F.push('piso'); if (R.techo < 85) F.push('techo');
  return F;
}
function scanRepHTML(){
  var R = S.scanRep; if (!R || !S.hasMesh) return '';
  if (R.n !== S.pts.length) return '<div class="screp"><h4>Lo que agarró el escaneo</h4><p class="note">La planta cambió desde el escaneo. Toca <b>Rehacer planta con el escaneo</b> para revisar otra vez qué agarró.</p></div>';
  var IC = {ok: '✓', mid: '◐', no: '○'}, li = [], falta = [];
  R.walls.forEach(function(w, i){
    var s = scanRepEst(w.pct), nm = 'M' + (i + 1), len = edgeInfo(S.pts, i).len, why = '';
    if (s !== 'ok'){ why = w.lo < 70 && w.hi >= 70 ? 'falta la parte de abajo (puede estar tapada por muebles)' : w.hi < 70 && w.lo >= 70 ? 'falta la parte de arriba' : 'falta buena parte';
      falta.push(nm + (w.lo < 70 && w.hi >= 70 ? ' abajo' : w.hi < 70 && w.lo >= 70 ? ' arriba' : '')); }
    li.push('<li class="' + s + '"><em>' + IC[s] + '</em><span><b>' + nm + '</b> · ' + fmt(len) + ' m</span><small>' + (s === 'ok' ? 'Listo · ' + w.pct + '%' : w.pct + '% · ' + why) + '</small></li>');
  });
  [['Piso', R.piso, 'apunta hacia abajo'], ['Techo', R.techo, 'apunta hacia arriba']].forEach(function(x){ var s = scanRepEst(x[1]);
    if (s !== 'ok') falta.push(x[0].toLowerCase());
    li.push('<li class="' + s + '"><em>' + IC[s] + '</em><span><b>' + x[0] + '</b></span><small>' + (s === 'ok' ? 'Listo · ' + x[1] + '%' : x[1] + '% · falta: ' + x[2]) + '</small></li>'); });
  var sf = R.fotos >= 30 ? 'ok' : R.fotos >= 10 ? 'mid' : 'no';
  li.push('<li class="' + sf + '"><em>' + IC[sf] + '</em><span><b>Fotos</b> (color real)</span><small>' + R.fotos + ' fotos' + (sf === 'ok' ? '' : ' · pocas: algunas partes pueden salir sin su color') + '</small></li>');
  var all = R.walls.concat([{pct: R.piso}, {pct: R.techo}]), avg = Math.round(all.reduce(function(s, w){ return s + w.pct; }, 0) / all.length);
  var cnt = function(k){ return S.furn.filter(function(f){ return f.k === k; }).length; }, ops = function(t){ return S.ops.filter(function(o){ return o.type === t; }).length; };
  var found = ops('puerta') + ' puertas · ' + ops('ventana') + ' ventanas · ' + cnt('muro') + ' muros divisorios · ' + cnt('ceja') + ' cejas · ' + cnt('columna') + ' columnas · ' + cnt('trabe') + ' trabes · ' + S.furn.filter(function(f){ return f.k === 'mod' && f.exist; }).length + ' clósets o repisas';
  var sig = falta.length
    ? '<i>➜</i><div><b>QUÉ SIGUE</b><span>Toca <u>Seguir escaneando</u> y apunta a: ' + falta.slice(0, 6).join(', ') + (falta.length > 6 ? '…' : '') + '. Lo que ya está no se pierde. En la planta, los muros que faltan salen en naranja.</span></div>'
    : '<i>✓</i><div><b>QUÉ SIGUE</b><span>El escaneo agarró todo. Revisa los puntos de abajo y márcalos.</span></div>';
  return '<div class="screp"><h4>Lo que agarró el escaneo · ' + avg + '%' + (S.scans > 1 ? ' <span class="note">(' + S.scans + ' escaneos unidos)</span>' : '') + '</h4>' +
    '<div class="sig">' + sig + '</div>' + (falta.length && NATIVE ? '<button class="btn sm p" data-act="rescan">Seguir escaneando</button>' : '') +
    '<ul>' + li.join('') + '</ul><p class="found"><b>Encontró:</b> ' + found + '.</p></div>';
}
function surveyClosedCard(){
  if (!S.surveyOk) return '';
  return '<div class="svdone"><span>✓ Levantamiento cerrado' + (S.surveyAt ? ' el ' + new Date(S.surveyAt).toLocaleDateString('es-MX') : '') + '</span><button class="btn sm" data-act="svreopen">Reabrir</button></div>';
}

/* ================= SERVICIOS CLC ================= */
var SERVICES = [
  {id:'lambrin', n:'Panel PVC en muro', d:'Duela lisa de PVC en uno o varios muros. Resiste humedad.', kind:'wall', mats:['lambrin_blanco', 'lambrin_roble', 'lambrin_nogal', 'lambrin_gris']},
  {id:'ranurado', n:'Lambrín', d:'Panel de varillas, ideal para muro de TV o cabecera.', kind:'wall', mats:['wpc_roble', 'wpc_nogal', 'wpc_negro']},
  {id:'placa', n:'Placa PVC tipo mármol', d:'Placas de 1.22 × 2.44 m con vetas de mármol o travertino.', kind:'wall', mats:['pvc_marmol', 'pvc_negro', 'pvc_travertino']},
  {id:'pintura', n:'Pintura', d:'Pintura vinílica en los muros que elijas.', kind:'wall', mats:['pared_blanco', 'pared_hueso', 'pared_greige', 'pared_arena', 'pared_gris', 'pared_salvia', 'pared_azul', 'pared_petroleo', 'pared_terracota', 'pared_grafito']},
  {id:'muro_tabla', n:'Muro o forro de tablaroca', d:'Muros nuevos, divisiones o forrar muros chuecos y columnas.', kind:'wall', mats:['pared_blanco', 'pared_hueso', 'pared_greige']},
  {id:'plafon_liso', n:'Plafón de tablaroca liso', d:'Plafón nuevo, liso y pintado.', kind:'ceil', ceil:'plafon_blanco', cs:'liso'},
  {id:'plafon_cajillo', n:'Plafón con cajillo y luz LED', d:'Ceja perimetral con tira LED indirecta y luces empotradas.', kind:'ceil', ceil:'plafon_blanco', cs:'cajillo'},
  {id:'plafon_lambrin', n:'Plafón de panel PVC', d:'En lugar de tablaroca: techo de panel PVC, ligero y sin mantenimiento.', kind:'ceilmat', mats:['plafon_pvc_blanco', 'plafon_roble', 'plafon_nogal']},
  {id:'piso', n:'Piso (remodelación)', d:'Laminado, vinílico o porcelanato 60 × 60 / 60 × 120.', kind:'floor', mats:['piso_madera', 'piso_roble_claro', 'piso_nogal', 'piso_gris', 'piso_beige', 'piso_oscuro', 'piso_marmol', 'piso_travertino']}
];
function svcGet(id){ for (var i = 0; i < SERVICES.length; i++) if (SERVICES[i].id === id) return SERVICES[i]; return null; }
function servicesCard(){
  var open = UI.svc, h = '';
  if (!open){
    h += '<p class="note">Todo lo que hace CLC. Toca un servicio y elige dónde lo quieres.</p><div class="svcs">' + SERVICES.map(function(s){ var m = libGet(s.mats ? s.mats[0] : s.ceil); return '<button class="svc" data-act="svc" data-id="' + s.id + '">' + (m ? swImg(m, 'svc-i') : '') + '<b>' + esc(s.n) + '</b><span>' + esc(s.d) + '</span></button>'; }).join('') + '</div>';
    return sec('Servicios CLC', h);
  }
  var s = svcGet(open.id);
  h += '<button class="lnk" data-act="svcback">← Todos los servicios</button><p class="note gap8">' + esc(s.d) + '</p>';
  if (s.kind === 'wall'){
    var sel = open.walls || [];
    h += '<p class="lab gap12">¿En qué muros?</p><div class="nchips">' + S.pts.map(function(p, i){ return '<button type="button" data-act="svcwall" data-i="' + i + '" class="' + (sel.indexOf(i) >= 0 ? 'on' : '') + '">Muro ' + (i + 1) + ' · ' + fmt(edgeInfo(S.pts, i).len) + ' m</button>'; }).join('') + '<button type="button" data-act="svcwall" data-i="all">Todos</button></div>';
  }
  if (s.mats){ h += '<p class="lab gap12">Acabado</p>' + '<div class="sw-grid">' + s.mats.map(function(id){ var m = libGet(id); return '<button class="sw' + (open.mat === id ? ' on' : '') + '" data-act="svcmat" data-id="' + id + '">' + swImg(m) + esc(m.n.replace('Lambrín PVC ', 'Lambrín ').replace('Placa PVC ', 'PVC ')) + '</button>'; }).join('') + '</div>'; }
  var ok = s.kind === 'wall' ? (open.walls && open.walls.length && open.mat) : s.mats ? !!open.mat : true;
  h += '<div class="row gap12"><button class="btn p" data-act="svcapply"' + (ok ? '' : ' disabled') + '>Aplicar ' + esc(s.n.toLowerCase()) + '</button></div>';
  return sec(s.n, h);
}
function svcApply(){
  var o = UI.svc, s = svcGet(o.id); if (!s) return;
  checkpoint(); S.designed = true;
  if (s.kind === 'wall') o.walls.forEach(function(i){ S.walls[i] = o.mat; touchSurf(S, {t: 'wall', i: i}); });
  else if (s.kind === 'floor'){ S.floor = o.mat; touchSurf(S, {t: 'floor'}); }
  else if (s.kind === 'ceilmat'){ S.ceil = o.mat; touchSurf(S, {t: 'ceil'}); }
  else if (s.kind === 'ceil'){ touchSurf(S, {t: 'ceil'}); S.ceil = s.ceil; S.cs.type = s.cs; if (s.cs === 'cajillo'){ S.cs.led = true; S.cs.spots = true; if (!offsetPoly(S.pts, S.cs.width)){ S.cs.type = 'liso'; toast('El cuarto es muy chico para cajillo: quedó liso'); } } }
  S.services = S.services || []; if (S.services.indexOf(s.id) < 0) S.services.push(s.id);
  UI.svc = null; changed(); toast(s.n + ' aplicado');
}

/* ================= ASISTENTE DE DISEÑO (preguntas al cliente) ================= */
var BRIEF_Q = [
  {k:'uso', q:'¿Para qué se usa este espacio?', opts:['Sala', 'Recámara', 'Cocina', 'Baño', 'Oficina', 'Local comercial', 'Otro']},
  {k:'metas', q:'¿Qué te gustaría lograr?', multi:true, opts:['Que se vea más amplio', 'Más moderno', 'Más cálido y acogedor', 'Elegante, de lujo', 'Resistente a la humedad', 'Mejor iluminación', 'Esconder imperfecciones']},
  {k:'estilo', q:'¿Qué estilo te gusta más?', opts:['Recomiéndame tú'].concat(STYLES.map(function(s){ return s.n; }))},
  {k:'colores', q:'¿Qué colores prefieres?', opts:['Claros', 'Madera', 'Oscuros', 'Con un toque de color']},
  {k:'servicios', q:'¿Qué te interesa hacer?', multi:true, opts:SERVICES.map(function(s){ return s.n; })},
  {k:'presupuesto', q:'¿Qué presupuesto tienes en mente?', opts:['Económico', 'Medio', 'Alto']}
];
function briefCard(){
  var B = UI.brief;
  if (!B){
    var done = S.brief && S.brief.ans;
    var h = done ? '<p class="note">Ya tenemos las respuestas del cliente. La propuesta se armó con ellas.</p><div class="brief-sum">' + briefSummary(S.brief.ans) + '</div><div class="row gap12"><button class="btn" data-act="brief">Volver a preguntar</button></div>'
                 : '<p class="note">6 preguntas rápidas al cliente sobre su idea. Con sus respuestas se arma la propuesta y queda anotado lo que pidió.</p><div class="row gap12"><button class="btn p big" data-act="brief">Empezar con el cliente</button></div>';
    return sec('Asistente de diseño', h, 'brief');
  }
  var Q = BRIEF_Q[B.step], cur = B.ans[Q.k] || (Q.multi ? [] : '');
  var h2 = '<div class="bq-step">Pregunta ' + (B.step + 1) + ' de ' + BRIEF_Q.length + '</div><div class="bq">' + esc(Q.q) + '</div><div class="nchips big">' + Q.opts.map(function(o){ var on = Q.multi ? cur.indexOf(o) >= 0 : cur === o; return '<button type="button" data-act="bopt" data-v="' + esc(o) + '" class="' + (on ? 'on' : '') + '">' + esc(o) + '</button>'; }).join('') + '</div>';
  h2 += '<div class="row gap16"><button class="btn" data-act="bback">' + (B.step ? 'Atrás' : 'Cancelar') + '</button><button class="btn p" data-act="bnext"' + ((Q.multi ? cur.length : cur) ? '' : ' disabled') + '>' + (B.step === BRIEF_Q.length - 1 ? 'Ver propuesta' : 'Siguiente') + '</button></div>';
  return sec('Asistente de diseño', h2, 'brief');
}
function briefSummary(A){
  return BRIEF_Q.map(function(Q){ var v = A[Q.k]; if (!v || (Array.isArray(v) && !v.length)) return ''; return '<div><span>' + esc(Q.q.replace('¿', '').replace('?', '')) + '</span><b>' + esc(Array.isArray(v) ? v.join(', ') : v) + '</b></div>'; }).join('');
}
function briefStyle(A){
  var named = STYLES.filter(function(s){ return s.n === A.estilo; })[0]; if (named) return named.id;
  var sc = {}; STYLES.forEach(function(s){ sc[s.id] = 0; });
  var M = A.metas || [], c = A.colores;
  function add(ids, v){ ids.forEach(function(i){ sc[i] += v; }); }
  if (M.indexOf('Que se vea más amplio') >= 0) add(['minimal', 'nordico', 'costero'], 2);
  if (M.indexOf('Más moderno') >= 0) add(['calido', 'minimal', 'industrial'], 2);
  if (M.indexOf('Más cálido y acogedor') >= 0) add(['calido', 'mexicano', 'nordico'], 2);
  if (M.indexOf('Elegante, de lujo') >= 0) add(['lujo', 'minimal'], 3);
  if (M.indexOf('Resistente a la humedad') >= 0) add(['costero', 'minimal'], 1);
  if (c === 'Claros') add(['minimal', 'nordico', 'costero'], 2);
  if (c === 'Madera') add(['calido', 'costero', 'nordico'], 2);
  if (c === 'Oscuros') add(['lujo', 'industrial'], 3);
  if (c === 'Con un toque de color') add(['petroleo', 'mexicano', 'nordico'], 3);
  if (A.presupuesto === 'Económico'){ sc.industrial -= 1; sc.lujo -= 2; }
  if (A.presupuesto === 'Alto'){ sc.lujo += 1; sc.minimal += 1; }
  return Object.keys(sc).sort(function(a, b){ return sc[b] - sc[a]; })[0];
}
function briefFinish(){
  var A = UI.brief.ans; UI.brief = null;
  checkpoint(); S.brief = {ans: A, t: Date.now()}; S.designed = true;
  var kind = kindFromName(A.uso || ''); if (kind && kind !== 'otro') S.kind = kind;
  var sid = briefStyle(A); applyStyle(S, sid);
  var M = A.metas || [], want = A.servicios || [], acc = accentWall(S), extra = [];
  if (M.indexOf('Mejor iluminación') >= 0 && offsetPoly(S.pts, S.cs.width)){ S.cs.type = 'cajillo'; S.cs.led = true; S.cs.spots = true; extra.push('cajillo con luz LED'); }
  if (M.indexOf('Resistente a la humedad') >= 0 && /^pared_/.test(S.walls[acc] || '')){ S.walls[acc] = 'lambrin_blanco'; extra.push('lambrín PVC en el muro principal'); }
  want.forEach(function(n){
    var s = SERVICES.filter(function(x){ return x.n === n; })[0]; if (!s) return;
    if (s.id === 'lambrin' && !/^lambrin/.test(S.walls[acc])) S.walls[acc] = /oscur/i.test(A.colores || '') ? 'lambrin_nogal' : 'lambrin_roble';
    if (s.id === 'ranurado') S.walls[acc] = A.colores === 'Oscuros' ? 'wpc_negro' : 'wpc_nogal';
    if (s.id === 'placa') S.walls[acc] = A.colores === 'Oscuros' ? 'pvc_negro' : 'pvc_marmol';
    if (s.id === 'plafon_cajillo' && offsetPoly(S.pts, S.cs.width)){ S.cs.type = 'cajillo'; S.cs.led = true; S.cs.spots = true; }
    if (s.id === 'plafon_liso') S.cs.type = 'liso';
    if (s.id === 'plafon_lambrin') S.ceil = A.colores === 'Oscuros' ? 'plafon_nogal' : 'plafon_roble';
  });
  S.services = want.map(function(n){ var s = SERVICES.filter(function(x){ return x.n === n; })[0]; return s && s.id; }).filter(Boolean);
  if (!S.furn.some(function(f){ return !STRUCT[f.k]; })) furnishKind(S, S.kind);
  changed(); if (!T.inside) setView('aerea');
  toast('Propuesta lista: ' + styleGet(sid).n + (extra.length ? ' con ' + extra.join(' y ') : ''));
}
function onDesignClick(a, b){
  if (a === 'stage'){ var v = b.dataset.v; if (v === 'diseno' && stageOf(S) !== 'diseno'){ toast('Primero cierra el levantamiento'); return true; } if (v === 'levantamiento' && S.surveyOk){ toast('El levantamiento ya está cerrado. Toca Reabrir si necesitas corregirlo.'); return true; } if (UI.tab !== 'diseno') setTab('diseno'); else renderSide(); return true; }
  if (a === 'svchk'){ var C = S.chk = S.chk || {}; C[b.dataset.k] = !C[b.dataset.k]; dbSave(); renderSide(); return true; }
  if (a === 'svclose'){ var C2 = S.chk || {}; if (!SURVEY.every(function(x){ return C2[x.k]; })) return true; checkpoint(); S.surveyOk = true; S.surveyAt = Date.now(); S.stage = 'diseno'; T.meshMode = null; changed(); applyMeshMode(); renderSide(); if (UI.tab === 'doc') renderDoc(); toast('Levantamiento cerrado. Ya puedes diseñar la remodelación.'); return true; }
  if (a === 'svreopen'){ toast('Levantamiento reabierto. Tu remodelación sigue guardada; ciérralo otra vez para seguir diseñando.'); checkpoint(); S.surveyOk = false; S.stage = 'levantamiento'; T.meshMode = null; changed(); applyMeshMode(); renderSide(); return true; }
  if (a === 'fin'){ finApply(b.dataset.cat, b.dataset.f); return true; }
  if (a === 'gotab'){ setTab(b.dataset.v); return true; }
  if (a === 'replan'){ if (!S.hasMesh){ toast('Este cuarto no tiene escaneo guardado'); return true; } replanFromMesh(); return true; } // sin confirm(): en la app del iPhone (WKWebView) confirm() siempre regresa "no"; se puede deshacer
  if (a === 'quickmerge'){ try { localStorage.setItem('clcQuickMerge', DB.cur + '|' + Date.now()); } catch (e) {} dbSave(); toast('Haz el escaneo rápido del mismo cuarto: sus puertas y ventanas se juntan con la malla'); nativePost({type: 'scan'}); return true; }
  if (a === 'rescan'){ if (!S.scanId) S.scanId = 'r' + Date.now().toString(36); UI.mergeNext = S.scanId; dbSave(); nativePost({type: 'mesh', resume: S.scanId}); return true; }
  if (a === 'svc'){ UI.svc = {id: b.dataset.id, walls: [], mat: null}; var s = svcGet(b.dataset.id); if (s && s.kind !== 'wall' && s.mats) UI.svc.mat = s.mats[0]; if (s && s.kind === 'wall') UI.svc.walls = [accentWall(S)]; renderSide(); return true; }
  if (a === 'svcback'){ UI.svc = null; renderSide(); return true; }
  if (a === 'svcwall'){ var o = UI.svc, i = b.dataset.i; if (i === 'all') o.walls = o.walls.length === S.pts.length ? [] : S.pts.map(function(p, k){ return k; }); else { i = +i; var p = o.walls.indexOf(i); if (p >= 0) o.walls.splice(p, 1); else o.walls.push(i); } renderSide(); return true; }
  if (a === 'svcmat'){ UI.svc.mat = b.dataset.id; renderSide(); return true; }
  if (a === 'svcapply'){ svcApply(); return true; }
  if (a === 'brief'){ UI.brief = {step: 0, ans: S.brief && S.brief.ans ? JSON.parse(JSON.stringify(S.brief.ans)) : {}}; renderSide(); return true; }
  if (a === 'bopt'){ var Q = BRIEF_Q[UI.brief.step], v2 = b.dataset.v; if (Q.multi){ var L = UI.brief.ans[Q.k] = UI.brief.ans[Q.k] || []; var j = L.indexOf(v2); if (j >= 0) L.splice(j, 1); else L.push(v2); } else UI.brief.ans[Q.k] = v2; renderSide(); return true; }
  if (a === 'bback'){ if (UI.brief.step) UI.brief.step--; else UI.brief = null; renderSide(); return true; }
  if (a === 'bnext'){ if (UI.brief.step < BRIEF_Q.length - 1){ UI.brief.step++; renderSide(); } else briefFinish(); return true; }
  return false;
}

/* ================= SEGUIR ESCANEANDO: unir el escaneo nuevo con el anterior ================= */
function u8b64(u8){ var s = '', CH = 0x8000; for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); }
function alignAndMerge(Jo, Jn){
  var Mo = decodeMesh(Jo), Mn = decodeMesh(Jn), io = meshInfo(Mo.pos, Mo.idx, Mo.cls), inf = meshInfo(Mn.pos, Mn.idx, Mn.cls), R = null;
  try {
    // el iPhone se ubicó con el mapa guardado: ya están casi alineados, solo se afina
    if (Jn.relocalized) R = scanAlign(Mo, Mn, io, inf, {near: true, r: 0.4, deg: 3});
    else {
      // sin mapa: primero cerca de donde empezó el escaneo anterior; si no empalma, búsqueda completa
      var Rn = scanAlign(Mo, Mn, io, inf, {near: true, r: 1.2, deg: 20}), Rf = null;
      if (!Rn || Rn.fit < 0.3){ Rf = scanAlign(Mo, Mn, io, inf); R = Rn && (!Rf || Rn.fit >= Rf.fit * 0.6) ? Rn : Rf; } else R = Rn;
    }
  } catch (e) { R = null; }
  if (R && !R.identity){
    applyAlign(Mn.pos, R);
    Jn = Object.assign({}, Jn, {pos: u8b64(new Uint8Array(Mn.pos.buffer)), frames: (Jn.frames || []).map(function(f){ return Object.assign({}, f, {t: alignFrameT(f.t, R)}); })});
  }
  /* se confía en el acomodo si el iPhone se ubicó con el mapa del cuarto o si los muros empalmaron; si no, no se borra nada de lo viejo */
  var trust = !!Jn.relocalized || !!(R && (R.identity || R.fit >= 0.3));
  var J = mergeMesh(Jo, Jn, {trust: trust}); J.align = R; J.trust = trust; return J;
}
/* Une la malla vieja con la nueva SIN perder lo que ya estaba:
   una cara vieja solo se cambia por la nueva si el escaneo nuevo tiene ESA MISMA superficie (a menos de ~5 cm y con la misma orientación).
   Antes se borraba todo lo viejo a 16–24 cm de cualquier punto nuevo: un muro visto de lejos se comía los muebles y detalles pegados a él. */
function meshVertNormals(p, ix){
  var N = new Float32Array(p.length), f;
  for (f = 0; f < ix.length; f += 3){ var a = ix[f] * 3, b = ix[f + 1] * 3, c = ix[f + 2] * 3;
    var ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    [a, b, c].forEach(function(k){ N[k] += nx; N[k + 1] += ny; N[k + 2] += nz; }); }
  return N;
}
function mergeMesh(Jo, Jn, opt){
  var po = new Float32Array(b64ToBuf(Jo.pos)), io = new Uint32Array(b64ToBuf(Jo.idx)), co = new Uint8Array(b64ToBuf(Jo.cls));
  var pn = new Float32Array(b64ToBuf(Jn.pos)), inn = new Uint32Array(b64ToBuf(Jn.idx)), cn = new Uint8Array(b64ToBuf(Jn.cls)), G = 0.05, i, f;
  var trust = !opt || opt.trust !== false, keep = [];
  function K(x, y, z){ return ((Math.floor(x / G) + 4096) * 8192 + (Math.floor(y / G) + 4096)) * 8192 + (Math.floor(z / G) + 4096); }
  if (trust){
    /* orientación de la superficie nueva en cada celda de 5 cm (suma de normales: el signo no importa) */
    var NN = meshVertNormals(pn, inn), cell = new Map();
    for (i = 0; i < pn.length; i += 3){ var nx = NN[i], ny = NN[i + 1], nz = NN[i + 2], l = Math.hypot(nx, ny, nz); if (l < 1e-9) continue; nx /= l; ny /= l; nz /= l;
      var k = K(pn[i], pn[i + 1], pn[i + 2]), e = cell.get(k); if (!e){ e = []; cell.set(k, e); } if (e.length < 6) e.push(nx, ny, nz); }
    for (f = 0; f < co.length; f++){
      var a = io[3 * f] * 3, b = io[3 * f + 1] * 3, c = io[3 * f + 2] * 3, x = (po[a] + po[b] + po[c]) / 3, y = (po[a + 1] + po[b + 1] + po[c + 1]) / 3, z = (po[a + 2] + po[b + 2] + po[c + 2]) / 3;
      var ux = po[b] - po[a], uy = po[b + 1] - po[a + 1], uz = po[b + 2] - po[a + 2], vx = po[c] - po[a], vy = po[c + 1] - po[a + 1], vz = po[c + 2] - po[a + 2];
      var fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx, fl = Math.hypot(fx, fy, fz), same = false;
      if (fl > 1e-12){ fx /= fl; fy /= fl; fz /= fl;
        for (var dx = -1; dx <= 1 && !same; dx++) for (var dy = -1; dy <= 1 && !same; dy++) for (var dz = -1; dz <= 1 && !same; dz++){
          var L = cell.get(K(x + dx * G, y + dy * G, z + dz * G)); if (!L) continue;
          for (var j = 0; j < L.length; j += 3) if (Math.abs(L[j] * fx + L[j + 1] * fy + L[j + 2] * fz) > 0.8){ same = true; break; } } }
      if (!same) keep.push(f); /* lo viejo que el escaneo nuevo no volvió a capturar se queda */
    }
  } else for (f = 0; f < co.length; f++) keep.push(f);
  var nvO = po.length / 3, P = new Float32Array(po.length + pn.length), I = new Uint32Array(keep.length * 3 + inn.length), C = new Uint8Array(keep.length + cn.length);
  P.set(po); P.set(pn, po.length);
  keep.forEach(function(f0, j){ I[3 * j] = io[3 * f0]; I[3 * j + 1] = io[3 * f0 + 1]; I[3 * j + 2] = io[3 * f0 + 2]; C[j] = co[f0]; });
  for (i = 0; i < inn.length; i++) I[keep.length * 3 + i] = inn[i] + nvO;
  C.set(cn, keep.length);
  return {format: 'clcmesh', version: 2, scanId: Jn.scanId, pos: u8b64(new Uint8Array(P.buffer)), idx: u8b64(new Uint8Array(I.buffer)), cls: u8b64(C), frames: mergeFrames(Jo.frames || [], Jn.frames || []), kept: keep.length, oldFaces: co.length};
}
/* Fotos: se quedan todas las nuevas y las viejas que no repiten una nueva (misma posición y hacia el mismo lado).
   Así las zonas que no volviste a escanear no se quedan sin textura. Tope 150 (la textura igual se ajusta a la memoria). */
function mergeFrames(A, B){
  function pose(f){ var t = f.t || []; return {x: t[12] || 0, y: t[13] || 0, z: t[14] || 0, dx: -(t[8] || 0), dy: -(t[9] || 0), dz: -(t[10] || 0)}; }
  var PB = B.map(pose), old = A.filter(function(f){ var p = pose(f); return !PB.some(function(q){ return Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.3 && p.dx * q.dx + p.dy * q.dy + p.dz * q.dz > 0.93; }); });
  var MAX = 150, room = Math.max(0, MAX - B.length);
  if (old.length > room){ var st = old.length / room, pick = []; for (var i = 0; i < room; i++) pick.push(old[Math.floor(i * st)]); old = pick; }
  return old.concat(B.slice(-MAX));
}

/* ================= ACABADOS POR SUPERFICIE: toca un muro → elige acabado CLC → elige color ================= */
function libIds(re){ return LIB.filter(function(m){ return re.test(m.id); }).map(function(m){ return m.id; }); }
var FINISH = {
  muro: [
    {id: 'pintura', n: 'Pintura', d: 'Vinílica, en el color que quieras.', ids: libIds(/^pared_/)},
    {id: 'pvc', n: 'Panel PVC', d: 'Duela lisa de PVC. Resiste humedad y no se pinta.', ids: libIds(/^lambrin_/)},
    {id: 'lambrin', n: 'Lambrín', d: 'Varillas tipo madera. Ideal para muro de TV o cabecera.', ids: libIds(/^wpc_/)},
    {id: 'placa', n: 'Placa PVC 1.22 × 2.44', d: 'Hojas tipo mármol o travertino.', ids: libIds(/^pvc_/)},
    {id: 'micro', n: 'Microcemento', d: 'Acabado continuo tipo cemento.', ids: ['muro_micro']},
    {id: 'cuad', n: 'Panel cuadriculado', d: 'Cuadros de 30 cm con perfil. Estilo industrial u oficina.', ids: libIds(/^cuad_/)}
  ],
  plafon: [
    {id: 'liso', n: 'Tablaroca lisa', d: 'Plafón liso y pintado.', ids: ['plafon_blanco', 'plafon_hueso', 'plafon_gris', 'plafon_grafito'], cs: 'liso'},
    {id: 'cajillo', n: 'Tablaroca con cajillo y LED', d: 'Ceja perimetral con luz indirecta.', ids: ['plafon_blanco', 'plafon_hueso', 'plafon_gris', 'plafon_grafito'], cs: 'cajillo'},
    {id: 'pvc', n: 'Panel PVC', d: 'En lugar de tablaroca. Sin pintura ni mantenimiento.', ids: ['plafon_pvc_blanco', 'plafon_roble', 'plafon_nogal'], cs: 'liso'},
    {id: 'lambrin', n: 'Lambrín', d: 'Varillas tipo madera en el techo.', ids: ['plafon_ranurado'], cs: 'liso'},
    {id: 'reg', n: 'Plafón registrable', d: 'Retícula de 61 cm con placas que se quitan. Para oficinas, locales y consultorios.', ids: libIds(/^reg_/), cs: 'reg'}
  ],
  piso: [
    {id: 'madera', n: 'Laminado o vinílico', d: 'Duela tipo madera.', ids: ['piso_madera', 'piso_roble_claro', 'piso_nogal']},
    {id: 'p60', n: 'Porcelanato 60 × 60', d: 'Piezas de 60 × 60 cm.', ids: ['piso_gris', 'piso_beige', 'piso_oscuro']},
    {id: 'p120', n: 'Porcelanato 60 × 120', d: 'Gran formato tipo mármol o travertino.', ids: ['piso_marmol', 'piso_travertino']},
    {id: 'concreto', n: 'Concreto pulido', d: 'Continuo, moderno.', ids: ['piso_concreto']}
  ]
};
function famOf(cat, id){ var L = FINISH[cat], i; for (i = 0; i < L.length; i++) if (L[i].ids.indexOf(id) >= 0 && (cat !== 'plafon' || !L[i].cs || L[i].id === 'pvc' || L[i].id === 'lambrin' || L[i].cs === S.cs.type)) return L[i]; return L[0]; }
function faceTitle(f){ return f.kind === 'p' ? 'Muro ' + f.label.slice(1) : 'Muro ' + f.label.slice(1) + ' · división, ' + faceSideName(S, f); }
function surfState(s3){
  if ((s3.t === 'wall' && s3.key) || s3.t === 'face'){ var fc = faceByKey(S, s3.key); if (fc) return {cat: 'muro', cur: fc.mat, act: 'matwall', face: fc, title: faceTitle(fc) + '<small>' + fmt(fc.len) + ' m × ' + fmt(fc.h) + ' m</small>'}; }
  if (s3.t === 'wall') return {cat: 'muro', cur: S.walls[s3.i] || 'pared_blanco', act: 'matwall', title: 'Muro ' + (s3.i + 1) + '<small>' + fmt(edgeInfo(S.pts, s3.i).len) + ' m × ' + fmt(S.H) + ' m</small>'};
  if (s3.t === 'floor') return {cat: 'piso', cur: S.floor, act: 'matfloor', title: 'Piso<small>' + fmt(quantities(S).area) + ' m²</small>'};
  return {cat: 'plafon', cur: S.ceil || 'plafon_blanco', act: 'matceil', title: 'Plafón<small>' + fmt(quantities(S).area) + ' m²</small>'};
}
function finishPicker(s3){
  var st = surfState(s3), fam = famOf(st.cat, st.cur);
  var h = '<div class="fins">' + FINISH[st.cat].map(function(F){
    var m = libGet(F.ids.indexOf(st.cur) >= 0 ? st.cur : F.ids[0]);
    return '<button class="fin' + (F === fam ? ' on' : '') + '" data-act="fin" data-cat="' + st.cat + '" data-f="' + F.id + '">' + swImg(m) + '<span><b>' + F.n + '</b><em>' + F.d + '</em></span></button>';
  }).join('') + '</div>';
  if (fam.ids.length > 1) h += '<p class="lab gap12">Color</p><div class="sw-grid">' + fam.ids.map(function(id){ var m = libGet(id); return '<button class="sw' + (id === st.cur ? ' on' : '') + '" data-act="' + st.act + '" data-id="' + id + '">' + swImg(m) + esc(m.n.replace(/^(Panel PVC|Lambrín|Placa PVC|Plafón|Porcelanato) /, '').replace(/ \d+×\d+$/, '')) + '</button>'; }).join('') + '</div>';
  if (s3.t === 'wall' || s3.t === 'face') h += '<div class="row gap12"><button class="btn" data-act="prevwall">← Anterior</button><button class="btn" data-act="nextwall">Siguiente →</button></div><div class="row gap8"><button class="btn" data-act="matallwalls">Poner esto en todos los muros</button></div>';
  if (s3.t === 'face' && st.face){ var dv = S.furn[st.face.fi];
    if (dv) h += '<div class="row gap12"><button class="btn" data-act="faceedit" data-n="' + st.face.fi + '">Mover o cambiar medidas</button><button class="btn d" data-act="demo" data-n="' + st.face.fi + '">' + (dv.auto ? 'Demoler este muro' : 'Quitar este muro') + '</button></div><p class="note gap8">' + (dv.auto ? 'Al demolerlo se cotiza la demolición y deja de verse en el diseño; en el "antes" sigue apareciendo.' : 'Es un muro nuevo: se quita del diseño y del material.') + '</p>'; }
  return sec(st.title, h);
}
function finishSummary(){
  var FB = T.real && T.meshG && S.fielBase !== false, RLc = T.real || {};
  function asIs(s, hex){ return FB && !surfTouched(S, s) ? {img: '<i class="mini" style="display:inline-block;width:34px;height:34px;border-radius:8px;background:' + (hex || '#ddd') + '"></i>', txt: 'Como está en el local'} : null; }
  var rows = wallFaces(S).filter(function(f){ return !f.out; }).map(function(f){ var id = f.mat, F = famOf('muro', id), sv = f.kind === 'p' ? (f.split ? {t: 'wall', i: f.i, key: f.key} : {t: 'wall', i: f.i}) : {t: 'face', key: f.key};
    var ai = asIs(sv, f.kind === 'p' && RLc.n === S.pts.length ? RLc.walls[f.i] : RLc.wall);
    return '<button class="fsum" data-act="sel" data-t="' + sv.t + '"' + (sv.t === 'wall' ? ' data-i="' + f.i + '"' : '') + (sv.key ? ' data-key="' + sv.key + '"' : '') + '>' + (ai ? ai.img : swImg(libGet(id), 'mini')) + '<span><b>Muro ' + f.label.slice(1) + '</b> · ' + fmt(f.len) + ' m' + (f.kind === 'd' ? ' · división, ' + faceSideName(S, f) : '') + '</span><em>' + (ai ? ai.txt : F.n + (F.ids.length > 1 ? ' · ' + esc(libGet(id).n.replace(/^(Panel PVC|Lambrín|Placa PVC|Cuadriculado) /, '')) : '')) + '</em></button>'; });
  var dem = (S.furn || []).map(function(f, j){ return f.k === 'muro' && f.demo ? '<div class="row gap8" style="align-items:center"><span style="flex:1;font-size:13px">Muro divisorio de ' + fmt(f.w) + ' m · se demuele</span><button class="btn" data-act="undemo" data-n="' + j + '">Volver a poner</button></div>' : ''; }).join('');
  if (dem) rows.push('<p class="lab gap12">Muros que se demuelen</p>' + dem);
  var ac = asIs({t: 'ceil'}, RLc.ceil), af = asIs({t: 'floor'}, RLc.floor);
  rows.push('<button class="fsum" data-act="sel" data-t="ceil">' + (ac ? ac.img : swImg(libGet(S.ceil || 'plafon_blanco'), 'mini')) + '<span><b>Plafón</b></span><em>' + (ac ? ac.txt : famOf('plafon', S.ceil || 'plafon_blanco').n) + '</em></button>');
  rows.push('<button class="fsum" data-act="sel" data-t="floor">' + (af ? af.img : swImg(libGet(S.floor), 'mini')) + '<span><b>Piso</b></span><em>' + (af ? af.txt : esc(libGet(S.floor).n)) + '</em></button>');
  var fbx = T.real && T.meshG ? '<label class="gap8" style="display:block;font-size:13px"><input type="checkbox" data-fld="fielBase"' + (S.fielBase !== false ? ' checked' : '') + '> Lo que no cambies se queda como está en el local (colores reales); los objetos que quitaste no salen</label>' + objCleanRow() : '';
  return sec('¿Qué quieres cambiar?', '<p class="note">Toca un muro, el plafón o el piso en el 3D, o elígelo aquí.</p>' + fbx + '<div class="fsums gap8">' + rows.join('') + '</div>');
}
function finApply(cat, fid){
  var F = FINISH[cat].filter(function(x){ return x.id === fid; })[0]; if (!F) return;
  var st = surfState(UI.sel3 || {t: cat === 'muro' ? 'wall' : cat === 'piso' ? 'floor' : 'ceil', i: 0}), id = F.ids.indexOf(st.cur) >= 0 ? st.cur : F.ids[0];
  checkpoint(); S.designed = true; touchSurf(S, cat === 'muro' ? UI.sel3 : {t: cat === 'piso' ? 'floor' : 'ceil'});
  if (cat === 'muro' && UI.sel3 && (UI.sel3.t === 'wall' || UI.sel3.t === 'face')) faceMatSet(S, selKey(UI.sel3), id);
  else if (cat === 'piso') S.floor = id;
  else if (cat === 'plafon'){ S.ceil = id; if (F.cs){ S.cs.type = F.cs; if (F.cs === 'reg'){ if (!S.cs.regDrop) S.cs.regDrop = 0.25; if (!S.cs.regSize) S.cs.regSize = 61; } if (F.cs === 'cajillo'){ S.cs.led = true; if (!offsetPoly(S.pts, S.cs.width)) toast('El cuarto es muy chico para esa ceja'); } } }
  changed();
}
