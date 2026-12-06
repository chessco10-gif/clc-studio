window.onerror = function(m, s, l){ var e = document.getElementById('err'); e.style.display = 'block'; e.textContent = 'Error: ' + m + ' (línea ' + l + ')'; };

/*PURE*/
var WT = 0.12; // grosor de muro (m)
var LIB = [
  // pintura (sys paint)
  {id:'pared_blanco', n:'Blanco ostión', cat:'muro', tex:'paint', color:'#f1eee7'},
  {id:'pared_hueso', n:'Hueso', cat:'muro', tex:'paint', color:'#e6ddcb'},
  {id:'pared_greige', n:'Greige', cat:'muro', tex:'paint', color:'#cfc6b7'},
  {id:'pared_arena', n:'Arena', cat:'muro', tex:'paint', color:'#d6c19e'},
  {id:'pared_gris', n:'Gris perla', cat:'muro', tex:'paint', color:'#cdd0d1'},
  {id:'pared_salvia', n:'Verde salvia', cat:'muro', tex:'paint', color:'#a8b59b'},
  {id:'pared_olivo', n:'Verde olivo', cat:'muro', tex:'paint', color:'#6c7155'},
  {id:'pared_azul', n:'Azul niebla', cat:'muro', tex:'paint', color:'#a6b6c3'},
  {id:'pared_petroleo', n:'Azul petróleo', cat:'muro', tex:'paint', color:'#2e4a53'},
  {id:'pared_terracota', n:'Terracota', cat:'muro', tex:'paint', color:'#b66d50'},
  {id:'pared_grafito', n:'Grafito', cat:'muro', tex:'paint', color:'#3d4147'},
  // revestimientos
  {id:'lambrin_blanco', n:'Panel PVC blanco', cat:'muro', sys:'lambrin', tex:'slats', base:'#ebe9e3', wood:0.15, tile:1},
  {id:'lambrin_roble', n:'Panel PVC roble', cat:'muro', sys:'lambrin', tex:'slats', base:'#b48a5a', wood:1, tile:1},
  {id:'lambrin_nogal', n:'Panel PVC nogal', cat:'muro', sys:'lambrin', tex:'slats', base:'#6a4429', wood:1, tile:1},
  {id:'lambrin_gris', n:'Panel PVC gris', cat:'muro', sys:'lambrin', tex:'slats', base:'#8e9091', wood:0.35, tile:1},
  {id:'wpc_roble', n:'Lambrín roble', cat:'muro', sys:'wpc', tex:'fluted', base:'#b8915f', tile:0.6},
  {id:'wpc_nogal', n:'Lambrín nogal', cat:'muro', sys:'wpc', tex:'fluted', base:'#6d462b', tile:0.6},
  {id:'wpc_negro', n:'Lambrín negro', cat:'muro', sys:'wpc', tex:'fluted', base:'#2a2a2b', tile:0.6},
  {id:'pvc_marmol', n:'Placa PVC mármol blanco', cat:'muro', sys:'placa', tex:'marble', base:'#eeedea', vein:'#8d8a86', gold:1, tw:1.22, th:2.44},
  {id:'pvc_negro', n:'Placa PVC mármol negro', cat:'muro', sys:'placa', tex:'marble', base:'#1f2022', vein:'#d9d7d2', tw:1.22, th:2.44},
  {id:'pvc_travertino', n:'Placa PVC travertino', cat:'muro', sys:'placa', tex:'travertine', base:'#d9c7a8', tw:1.22, th:2.44},
  {id:'muro_micro', n:'Microcemento', cat:'muro', sys:'micro', tex:'concrete', base:'#b9b4ab', tile:1.5},
  // pisos
  {id:'piso_madera', n:'Laminado roble natural', cat:'piso', sys:'lam', tex:'planks', base:'#a97c4d', tw:1.2, th:1.2},
  {id:'piso_roble_claro', n:'Vinílico roble claro', cat:'piso', sys:'vinil', tex:'planks', base:'#c9a67a', tw:1.2, th:1.2},
  {id:'piso_nogal', n:'Laminado nogal', cat:'piso', sys:'lam', tex:'planks', base:'#6e4a30', tw:1.2, th:1.2},
  {id:'piso_marmol', n:'Porcelanato mármol 60×120', cat:'piso', sys:'porc', tex:'tile', look:'marble', base:'#ecebe8', vein:'#8f8c88', tw:0.6, th:1.2},
  {id:'piso_travertino', n:'Porcelanato travertino 60×120', cat:'piso', sys:'porc', tex:'tile', look:'travertine', base:'#d8c6a6', tw:0.6, th:1.2},
  {id:'piso_gris', n:'Porcelanato gris 60×60', cat:'piso', sys:'porc', tex:'tile', look:'stone', base:'#b3b5b6', tw:0.6, th:0.6},
  {id:'piso_beige', n:'Porcelanato beige 60×60', cat:'piso', sys:'porc', tex:'tile', look:'stone', base:'#d6cab3', tw:0.6, th:0.6},
  {id:'piso_oscuro', n:'Porcelanato grafito 60×60', cat:'piso', sys:'porc', tex:'tile', look:'stone', base:'#4b4d50', tw:0.6, th:0.6},
  {id:'piso_concreto', n:'Concreto pulido', cat:'piso', sys:'micro', tex:'concrete', base:'#a9a69f', tile:2, gloss:1},
  // plafón
  {id:'plafon_blanco', n:'Plafón blanco', cat:'plafon', tex:'paint', color:'#fbfaf7'},
  {id:'plafon_hueso', n:'Plafón hueso', cat:'plafon', tex:'paint', color:'#eee7d7'},
  {id:'plafon_gris', n:'Plafón gris claro', cat:'plafon', tex:'paint', color:'#d6d8d9'},
  {id:'plafon_grafito', n:'Plafón grafito', cat:'plafon', tex:'paint', color:'#4c5056'},
  {id:'plafon_pvc_blanco', n:'Panel PVC blanco', cat:'plafon', sys:'lambrin', tex:'slats', base:'#f1efea', wood:0.12, tile:1},
  {id:'plafon_roble', n:'Panel PVC roble', cat:'plafon', sys:'lambrin', tex:'slats', base:'#b48a5a', wood:1, tile:1},
  {id:'plafon_nogal', n:'Panel PVC nogal', cat:'plafon', sys:'lambrin', tex:'slats', base:'#6a4429', wood:1, tile:1},
  {id:'plafon_ranurado', n:'Lambrín madera', cat:'plafon', sys:'wpc', tex:'fluted', base:'#a8804f', tile:0.6}
];
LIB.forEach(function(m){ if (!m.sys) m.sys = 'paint'; if (!m.tw){ m.tw = m.th = m.tile || 1; } });
/* estilos curados: base, acento (un muro), piso, plafón */
var STYLES = [
  {id:'costero', n:'Costero', d:'Luz, madera clara y travertino. Fresco para la costa.', base:'pared_blanco', acc:'wpc_roble', floor:'piso_travertino', ceil:'plafon_blanco', cs:{type:'cajillo', led:true, spots:true}},
  {id:'calido', n:'Moderno cálido', d:'Greige, lambrín nogal y piso de roble.', base:'pared_greige', acc:'wpc_nogal', floor:'piso_madera', ceil:'plafon_hueso', cs:{type:'cajillo', led:true, spots:true}},
  {id:'minimal', n:'Minimalista', d:'Blanco total con mármol en piso y muro.', base:'pared_blanco', acc:'pvc_marmol', floor:'piso_marmol', ceil:'plafon_blanco', cs:{type:'liso', led:false, spots:true}},
  {id:'nordico', n:'Nórdico', d:'Roble claro, blanco y un toque salvia.', base:'pared_blanco', acc:'pared_salvia', floor:'piso_roble_claro', ceil:'plafon_blanco', cs:{type:'liso', led:false, spots:true}},
  {id:'industrial', n:'Industrial', d:'Microcemento, concreto pulido y grafito.', base:'muro_micro', acc:'pared_grafito', floor:'piso_concreto', ceil:'plafon_grafito', cs:{type:'liso', led:false, spots:true}},
  {id:'lujo', n:'Lujo oscuro', d:'Mármol negro, nogal y luz indirecta.', base:'pared_greige', acc:'pvc_negro', floor:'piso_oscuro', ceil:'plafon_ranurado', cs:{type:'cajillo', led:true, spots:true}},
  {id:'mexicano', n:'Mexicano contemporáneo', d:'Terracota, hueso y panel PVC nogal en plafón.', base:'pared_hueso', acc:'pared_terracota', floor:'piso_beige', ceil:'plafon_nogal', cs:{type:'liso', led:false, spots:true}},
  {id:'petroleo', n:'Azul petróleo', d:'Acento profundo con roble y blanco.', base:'pared_blanco', acc:'pared_petroleo', floor:'piso_madera', ceil:'plafon_blanco', cs:{type:'cajillo', led:true, spots:true}}
];
function styleGet(id){ for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return STYLES[i]; return null; }
function accentWall(P){ // el muro sin aberturas más largo, lo más lejos posible de la puerta
  var n = P.pts.length, best = -1, bs = -1e9, doors = P.ops.filter(function(o){ return o.type === 'puerta'; });
  for (var i = 0; i < n; i++){
    var e = edgeInfo(P.pts, i), has = P.ops.some(function(o){ return o.wall === i; }), sc = e.len - (has ? 4 : 0);
    doors.forEach(function(o){ var d = edgeInfo(P.pts, o.wall), px = d.a.x + d.ux * o.pos, py = d.a.y + d.uy * o.pos; sc += Math.hypot(px - e.mx, py - e.my) * 0.6; });
    if (sc > bs){ bs = sc; best = i; }
  }
  return best;
}
function applyStyle(P, id){
  var st = styleGet(id); if (!st || !P.closed) return false;
  var acc = accentWall(P);
  P.walls = P.pts.map(function(p, i){ return i === acc ? st.acc : st.base; });
  P.floor = st.floor; P.ceil = st.ceil; P.style = st.id;
  P.cs.type = st.cs.type; P.cs.led = st.cs.led; P.cs.spots = st.cs.spots;
  if (P.cs.type === 'cajillo' && !offsetPoly(P.pts, P.cs.width)) P.cs.type = 'liso';
  return true;
}
/* tipos de espacio y su amueblado sugerido */
var KINDS = [
  {id:'sala', n:'Sala', set:['sofa', 'tv', 'tapete', 'planta', 'lampara']},
  {id:'comedor', n:'Comedor', set:['mesa', 'planta', 'cuadro']},
  {id:'cocina', n:'Cocina', set:[]},
  {id:'recamara', n:'Recámara', set:['cama', 'buro', 'buro', 'ropero', 'tapete']},
  {id:'bano', n:'Baño', set:[]},
  {id:'estudio', n:'Estudio', set:['escritorio', 'silla', 'librero', 'planta']},
  {id:'terraza', n:'Terraza', set:['sofa', 'planta', 'planta']},
  {id:'otro', n:'Otro', set:[]}
];
function kindGet(id){ for (var i = 0; i < KINDS.length; i++) if (KINDS[i].id === id) return KINDS[i]; return null; }
function kindFromName(nm){
  var s = String(nm || '').toLowerCase();
  if (/sala|estar|living/.test(s)) return 'sala'; if (/comedor/.test(s)) return 'comedor'; if (/cocina/.test(s)) return 'cocina';
  if (/rec[aá]mara|cuarto|dormitorio|habitaci/.test(s)) return 'recamara'; if (/ba[nñ]o/.test(s)) return 'bano';
  if (/estudio|oficina|despacho/.test(s)) return 'estudio'; if (/terraza|balc|patio/.test(s)) return 'terraza'; return 'otro';
}
function libGet(id){ for (var i = 0; i < LIB.length; i++) if (LIB[i].id === id) return LIB[i]; return null; }
function mn(id){ var m = libGet(id); return m ? m.n : String(id); }
var FURN = [
  {id:'sofa', n:'Sofá', w:2.0, d:0.9, h:0.85},
  {id:'cama', n:'Cama matrimonial', w:1.6, d:2.05, h:1.0},
  {id:'mesa', n:'Comedor con sillas', w:1.6, d:1.4, h:0.9},
  {id:'escritorio', n:'Escritorio', w:1.4, d:0.65, h:0.75},
  {id:'ropero', n:'Ropero', w:1.8, d:0.6, h:2.1},
  {id:'tv', n:'Mueble de TV', w:1.5, d:0.45, h:1.2},
  {id:'tapete', n:'Tapete', w:2.0, d:1.4, h:0.02},
  {id:'planta', n:'Planta', w:0.45, d:0.45, h:1.1},
  {id:'librero', n:'Librero', w:1.0, d:0.35, h:1.9},
  {id:'buro', n:'Buró', w:0.5, d:0.42, h:0.5},
  {id:'silla', n:'Silla', w:0.5, d:0.5, h:0.9},
  {id:'lampara', n:'Lámpara de pie', w:0.4, d:0.4, h:1.6},
  {id:'cuadro', n:'Cuadro', w:1.0, d:0.04, h:0.7, elev:1.3},
  {id:'cortina', n:'Cortina', w:1.8, d:0.1, h:2.4},
  {id:'objeto', n:'Objeto', w:0.6, d:0.6, h:0.8},
  {id:'columna', n:'Columna', w:0.3, d:0.3, h:2.6},
  {id:'trabe', n:'Trabe', w:2.0, d:0.25, h:0.3, top:1}
];
var NOOVER = {tapete: 1, cuadro: 1, cortina: 1, trabe: 1};
var WALLY = {columna: 1, trabe: 1, sofa: 1, cama: 1, ropero: 1, tv: 1, escritorio: 1, librero: 1, buro: 1, cuadro: 1, cortina: 1};
function furnGet(id){ for (var i = 0; i < FURN.length; i++) if (FURN[i].id === id) return FURN[i]; return null; }

/* ---------- geometría ---------- */
function polyArea(p){ return Math.abs(signedArea(p)); }
function signedArea(p){ var a = 0, n = p.length; for (var i = 0; i < n; i++){ var q = p[(i + 1) % n]; a += p[i].x * q.y - q.x * p[i].y; } return a / 2; }
function pip(pt, poly){ var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++){ var a = poly[i], b = poly[j]; if (((a.y > pt.y) !== (b.y > pt.y)) && (pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x)) c = !c; } return c; }
function edgeInfo(pts, i){
  var n = pts.length, a = pts[i], b = pts[(i + 1) % n];
  var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1e-9, ux = dx / len, uy = dy / len;
  var nx = -uy, ny = ux, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  var flip = !pip({x: mx + nx * 0.02, y: my + ny * 0.02}, pts);
  if (flip){ nx = -nx; ny = -ny; }
  return {a: a, b: b, len: len, ux: ux, uy: uy, nx: nx, ny: ny, flip: flip, mx: mx, my: my};
}
function offsetRaw(pts, d){ // d>0 hacia adentro, d<0 hacia afuera
  var n = pts.length, lines = [], i;
  for (i = 0; i < n; i++){ var e = edgeInfo(pts, i); lines.push({px: e.a.x + e.nx * d, py: e.a.y + e.ny * d, ux: e.ux, uy: e.uy}); }
  var out = [];
  for (i = 0; i < n; i++){
    var l1 = lines[(i + n - 1) % n], l2 = lines[i], den = l1.ux * l2.uy - l1.uy * l2.ux;
    if (Math.abs(den) < 1e-6){ out.push({x: l2.px, y: l2.py}); continue; }
    var t = ((l2.px - l1.px) * l2.uy - (l2.py - l1.py) * l2.ux) / den;
    out.push({x: l1.px + l1.ux * t, y: l1.py + l1.uy * t});
  }
  return out;
}
function offsetPoly(pts, d){ // hacia adentro; null si se degenera
  var out = offsetRaw(pts, d), n = pts.length, i;
  if (polyArea(out) < 0.05 || polyArea(out) >= polyArea(pts)) return null;
  for (i = 0; i < n; i++){
    if (!pip(out[i], pts)) return null;
    var q = out[(i + 1) % n], e0 = edgeInfo(pts, i);
    if ((q.x - out[i].x) * e0.ux + (q.y - out[i].y) * e0.uy <= 0.02) return null;
  }
  return out;
}
function isConvex(pts, i){
  var n = pts.length, e0 = edgeInfo(pts, (i + n - 1) % n), e1 = edgeInfo(pts, i);
  var cr = e0.ux * e1.uy - e0.uy * e1.ux, sg = signedArea(pts) >= 0 ? 1 : -1;
  return cr * sg > 1e-6;
}
function perim(p){ var s = 0; for (var i = 0; i < p.length; i++){ var q = p[(i + 1) % p.length]; s += Math.hypot(q.x - p[i].x, q.y - p[i].y); } return s; }
function bbox(p){ var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; p.forEach(function(q){ x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }); return {x0: x0, y0: y0, x1: x1, y1: y1}; }
function findInside(pts){
  if (!pts.length) return {x: 0, y: 0};
  var b = bbox(pts), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
  if (pts.length < 3 || pip({x: cx, y: cy}, pts)) return {x: cx, y: cy};
  var best = null, bd = 1e9;
  for (var i = 1; i < 20; i++) for (var j = 1; j < 20; j++){
    var p = {x: b.x0 + (b.x1 - b.x0) * i / 20, y: b.y0 + (b.y1 - b.y0) * j / 20};
    if (pip(p, pts)){ var d = Math.hypot(p.x - cx, p.y - cy); if (d < bd){ bd = d; best = p; } }
  }
  return best || pts[0];
}
function wallSide(e){
  if (Math.abs(e.ny) >= Math.abs(e.nx)) return e.ny > 0 ? 'norte (arriba en el plano)' : 'sur (abajo en el plano)';
  return e.nx > 0 ? 'oeste (izquierda en el plano)' : 'este (derecha en el plano)';
}
function furnOf(f){ var it = furnGet(f.k), o = {}, k; for (k in it) o[k] = it[k]; if (f.w) o.w = f.w; if (f.d) o.d = f.d; if (f.h) o.h = f.h; if (f.label) o.n = f.label; return o; }
function furnCorners(f){
  var it = furnOf(f), hw = it.w / 2, hd = it.d / 2, c = Math.cos(f.r), s = Math.sin(f.r);
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(function(q){ return {x: f.x + q[0] * c + q[1] * s, y: f.y - q[0] * s + q[1] * c}; });
}
function furnHit(f, x, y){
  var it = furnOf(f), dx = x - f.x, dy = y - f.y, c = Math.cos(f.r), s = Math.sin(f.r);
  var lx = c * dx - s * dy, lz = s * dx + c * dy;
  return Math.abs(lx) <= it.w / 2 + 0.05 && Math.abs(lz) <= it.d / 2 + 0.05;
}

/* ---------- proyecto ---------- */
function newProject(name){
  return {name: name || 'Cuarto nuevo', H: 2.6, pts: [], closed: false, ops: [], furn: [],
    floor: 'piso_madera', ceil: 'plafon_blanco', walls: [], kind: 'otro', obra: '', src: 'manual', created: Date.now(),
    cs: {type: 'liso', drop: 0.12, width: 0.35, led: true, spots: true}};
}
function rectPts(L, W){ return [{x: 0, y: 0}, {x: L, y: 0}, {x: L, y: W}, {x: 0, y: W}]; }
function lPts(L, W){ return [{x: 0, y: 0}, {x: L, y: 0}, {x: L, y: W * 0.55}, {x: L * 0.55, y: W * 0.55}, {x: L * 0.55, y: W}, {x: 0, y: W}]; }
function clampOps(P){
  if (!P.furn) P.furn = [];
  if (!P.closed) return;
  var n = P.pts.length;
  P.ops = P.ops.filter(function(o){ return o.wall >= 0 && o.wall < n; });
  P.ops.forEach(function(o){
    var len = edgeInfo(P.pts, o.wall).len;
    o.w = Math.max(0.3, Math.min(o.w, len - 0.1));
    o.pos = Math.max(o.w / 2 + 0.05, Math.min(o.pos, len - o.w / 2 - 0.05));
    if (o.h > P.H - 0.05) o.h = P.H - 0.05;
  });
  while (P.walls.length < n) P.walls.push(null);
  P.walls.length = n;
}
function rectsOverlap(A, B){
  var sets = [A, B], s, i, k;
  for (s = 0; s < 2; s++){
    var P = sets[s];
    for (i = 0; i < 2; i++){
      var ex = P[i + 1].x - P[i].x, ey = P[i + 1].y - P[i].y, l = Math.hypot(ex, ey) || 1, ax = -ey / l, ay = ex / l;
      var a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
      for (k = 0; k < 4; k++){ var pa = A[k].x * ax + A[k].y * ay, pb = B[k].x * ax + B[k].y * ay; a0 = Math.min(a0, pa); a1 = Math.max(a1, pa); b0 = Math.min(b0, pb); b1 = Math.max(b1, pb); }
      if (a1 <= b0 + 0.02 || b1 <= a0 + 0.02) return false;
    }
  }
  return true;
}
function furnFree(P, f){
  var cs = furnCorners(f), i, j;
  for (i = 0; i < cs.length; i++) if (!pip(cs[i], P.pts)) return false;
  for (i = 0; i < P.furn.length; i++){
    var g = P.furn[i]; if (NOOVER[g.k] || NOOVER[f.k]) continue;
    if (rectsOverlap(cs, furnCorners(g))) return false;
  }
  return true;
}
function placeFurn(P, k, wallIdx){
  var it = furnGet(k), c = findInside(P.pts), f = {k: k, x: c.x, y: c.y, r: 0};
  if (typeof wallIdx !== 'number' && P.furn.length){
    var b = bbox(P.pts), best = null, bd = 1e9, gx, gy;
    for (gx = b.x0 + 0.3; gx < b.x1; gx += 0.25) for (gy = b.y0 + 0.3; gy < b.y1; gy += 0.25){
      var t = {k: k, x: gx, y: gy, r: 0}; if (!furnFree(P, t)) continue;
      var d = Math.hypot(gx - c.x, gy - c.y); if (d < bd){ bd = d; best = t; }
    }
    if (best) f = best; else { f.x += 0.25 * P.furn.length; f.y += 0.25 * P.furn.length; }
  }
  if (typeof wallIdx === 'number' && wallIdx >= 0 && wallIdx < P.pts.length){
    var e = edgeInfo(P.pts, wallIdx);
    f.x = e.mx + e.nx * (it.d / 2 + WT * 0 + 0.04); f.y = e.my + e.ny * (it.d / 2 + 0.04); f.r = Math.atan2(e.nx, e.ny);
    if (k === 'tapete'){ f.x = c.x; f.y = c.y; }
    var tries = 0; while (!furnFree(P, f) && tries < 12){ f.x += e.ux * 0.35 * (tries % 2 ? -1 : 1) * Math.ceil(tries / 2 + 0.5); f.y += e.uy * 0.35 * (tries % 2 ? -1 : 1) * Math.ceil(tries / 2 + 0.5); tries++; }
  }
  return f;
}
function snapFurn(P, f){ // imán: si queda a menos de 15 cm de un muro, se pega y mira hacia adentro
  if (!WALLY[f.k] || !P.closed) return false;
  var it = furnOf(f), cs = furnCorners(f), n = P.pts.length, best = null, i, k;
  for (i = 0; i < n; i++){
    var e = edgeInfo(P.pts, i), gap = 1e9;
    for (k = 0; k < 4; k++) gap = Math.min(gap, (cs[k].x - e.a.x) * e.nx + (cs[k].y - e.a.y) * e.ny);
    var t = (f.x - e.a.x) * e.ux + (f.y - e.a.y) * e.uy;
    if (t > -0.1 && t < e.len + 0.1 && gap > -0.12 && gap < 0.16 && (!best || Math.abs(gap) < Math.abs(best.gap))) best = {e: e, gap: gap};
  }
  if (!best) return false;
  var e0 = best.e, th = Math.atan2(e0.nx, e0.ny), c = Math.cos(th), s = Math.sin(th), hd = it.d / 2;
  // centro = punto de la pared + normal * (hd + holgura), conservando la posición a lo largo del muro
  var t0 = (f.x - e0.a.x) * e0.ux + (f.y - e0.a.y) * e0.uy;
  f.r = th; f.x = e0.a.x + e0.ux * t0 + e0.nx * (hd + 0.02); f.y = e0.a.y + e0.uy * t0 + e0.ny * (hd + 0.02);
  return true;
}
function quantities(P){
  var n = P.pts.length, q = {area: 0, perim: 0, walls: [], floor: P.floor, ceil: P.ceil, opsArea: 0, cajillo: null};
  if (!P.closed || n < 3) return q;
  q.area = polyArea(P.pts); q.perim = perim(P.pts);
  for (var i = 0; i < n; i++){
    var e = edgeInfo(P.pts, i), gross = e.len * P.H, od = 0;
    P.ops.forEach(function(o){ if (o.wall === i) od += o.w * o.h; });
    q.opsArea += od;
    q.walls.push({i: i, len: e.len, gross: gross, open: od, net: gross - od, mat: P.walls[i] || 'pared_blanco'});
  }
  if (P.cs.type === 'cajillo'){
    var ip = offsetPoly(P.pts, P.cs.width);
    if (ip) q.cajillo = {ml: perim(ip), band: q.area - polyArea(ip), inner: polyArea(ip), drop: P.cs.drop};
  }
  return q;
}

/* ---------- cálculo de material (cantidades, sin precios) ---------- */
function materials(P){
  var q = quantities(P), R = [], i;
  if (!P.closed) return R;
  var SHEET = 1.22 * 2.44, STOCK = 3.05, area = q.area, per = q.perim;
  function row(g, c, qty, u, nota){ R.push({g: g, c: c, q: qty, u: u, n: nota || ''}); }
  var plafArea = area + (q.cajillo ? q.cajillo.ml * P.cs.drop : 0);
  // plafón: sistema de tablaroca
  var lisoPz = Math.ceil(plafArea / 0.61 * 1.10 / STOCK), canPz = Math.ceil(plafArea / 1.22 * 1.10 / STOCK), angMl = per + (q.cajillo ? q.cajillo.ml * 2 : 0);
  row('Plafón', 'Panel Light 1.22 × 2.44', Math.ceil(plafArea * 1.10 / SHEET), 'hojas', plafArea.toFixed(1) + ' m² + 10% de desperdicio');
  row('Plafón', 'Listón 3.05 m (cada 61 cm)', lisoPz, 'piezas');
  row('Plafón', 'Canaleta de carga 3.05 m (cada 1.22 m)', canPz, 'piezas');
  row('Plafón', 'Ángulo perimetral 3.05 m', Math.ceil(angMl * 1.05 / STOCK), 'piezas', fmt0(angMl) + ' ml' + (q.cajillo ? ' incluye cajillo' : ''));
  row('Plafón', 'Tornillo para tablaroca', Math.ceil(plafArea * 25), 'piezas', '25 por m²');
  row('Plafón', 'Cinta para juntas (rollo de 75 m)', Math.ceil(plafArea * 1.5 / 75), 'rollos');
  row('Plafón', 'Pasta Ready Mix (caja de 12 kg)', Math.ceil(plafArea * 0.8 / 12), 'cajas', fmt0(plafArea * 0.8) + ' kg');
  // columnas y trabes: forro de tablaroca
  var forro = 0, esq = 0;
  (P.furn || []).forEach(function(f){
    if (f.k === 'columna'){ var it = furnOf(f), hh = f.h || P.H; forro += 2 * (it.w + it.d) * hh; esq += 4 * hh; }
    else if (f.k === 'trabe'){ var it2 = furnOf(f), dr = f.h || it2.h; forro += (2 * dr + it2.d) * it2.w; esq += 2 * it2.w; }
  });
  if (forro > 0.05){
    row('Columnas y trabes', 'Tablaroca 1.22 × 2.44 para forro', Math.ceil(forro * 1.15 / SHEET), 'hojas', forro.toFixed(1) + ' m² + 15% de desperdicio');
    row('Columnas y trabes', 'Poste y canal metálico 3.05 m', Math.ceil(esq * 1.1 / STOCK) + Math.ceil(forro * 0.8 / STOCK), 'piezas', 'aristas y refuerzos');
    row('Columnas y trabes', 'Esquinero vinílico 3.05 m', Math.ceil(esq * 1.05 / STOCK), 'piezas', fmt0(esq) + ' ml de aristas');
    row('Columnas y trabes', 'Tornillo, cinta y pasta', Math.ceil(forro * 25), 'tornillos', 'más ' + Math.ceil(forro * 0.8) + ' kg de pasta');
  }
  // pintura
  var paintM2 = forro, slatM2 = 0, plateM2 = 0;
  var wpcM2 = 0, microM2 = 0;
  q.walls.forEach(function(w){ var m = libGet(w.mat) || libGet('pared_blanco'); if (m.sys === 'paint') paintM2 += w.net; else if (m.sys === 'lambrin') slatM2 += w.net; else if (m.sys === 'wpc') wpcM2 += w.net; else if (m.sys === 'micro') microM2 += w.net; else plateM2 += w.net; });
  var cm = libGet(P.ceil) || libGet('plafon_blanco'); if (cm.sys === 'paint') paintM2 += plafArea; else if (cm.sys === 'wpc') wpcM2 += area; else slatM2 += area;
  if (paintM2 > 0.05){ var L = paintM2 * 2 / 10; row('Pintura', 'Pintura vinílica, 2 manos', Math.ceil(L), 'litros', paintM2.toFixed(1) + ' m² · ' + (L >= 19 ? Math.ceil(L / 19) + ' cubeta(s) de 19 L' : Math.ceil(L / 3.785) + ' galón(es)')); row('Pintura', 'Sellador vinílico', Math.ceil(paintM2 / 10 / 1), 'litros', 'una mano'); }
  if (slatM2 > 0.05) row('Revestimiento', 'Panel PVC', +(slatM2 * 1.10).toFixed(1), 'm²', slatM2.toFixed(1) + ' m² + 10% de desperdicio');
  if (wpcM2 > 0.05) row('Revestimiento', 'Lambrín', +(wpcM2 * 1.10).toFixed(1), 'm²', wpcM2.toFixed(1) + ' m² + 10% de desperdicio');
  if (microM2 > 0.05) row('Revestimiento', 'Microcemento (sistema completo)', +(microM2 * 1.05).toFixed(1), 'm²', microM2.toFixed(1) + ' m² + 5%');
  if (plateM2 > 0.05) row('Revestimiento', 'Placa PVC 1.22 × 2.44', Math.ceil(plateM2 * 1.10 / SHEET), 'hojas', plateM2.toFixed(1) + ' m² + 10% de desperdicio');
  // piso y rodapié
  var fm = libGet(P.floor) || libGet('piso_madera'), doors = 0; P.ops.forEach(function(o){ if (o.type === 'puerta') doors += o.w; });
  row('Piso', fm.n, +(area * 1.10).toFixed(1), 'm²', area.toFixed(1) + ' m² + 10% de desperdicio');
  if (fm.sys === 'porc'){ row('Piso', 'Adhesivo para porcelanato (bulto de 20 kg)', Math.ceil(area * 5 / 20), 'bultos', '5 kg por m²'); row('Piso', 'Boquilla (kg)', Math.ceil(area * 0.5), 'kg', '0.5 kg por m²'); }
  row('Piso', 'Rodapié', +(per - doors).toFixed(1), 'ml', 'perímetro menos puertas');
  var puertas = P.ops.filter(function(o){ return o.type === 'puerta'; }).length, vent = P.ops.length - puertas;
  if (puertas) row('Vanos', 'Puertas', puertas, 'pzas'); if (vent) row('Vanos', 'Ventanas', vent, 'pzas');
  return R;
}
function fmt0(x){ return Number(x).toFixed(1); }

/* ---------- forma del cuarto a partir de un escaneo ---------- */
function rdp(pts, tol){ // Douglas-Peucker sobre polilínea abierta
  if (pts.length < 3) return pts.slice();
  var a = pts[0], b = pts[pts.length - 1], dm = 0, di = 0, i;
  for (i = 1; i < pts.length - 1; i++){
    var l = Math.hypot(b.x - a.x, b.y - a.y) || 1e-9, d = Math.abs((b.x - a.x) * (a.y - pts[i].y) - (a.x - pts[i].x) * (b.y - a.y)) / l;
    if (d > dm){ dm = d; di = i; }
  }
  if (dm > tol){ var l1 = rdp(pts.slice(0, di + 1), tol), l2 = rdp(pts.slice(di), tol); return l1.slice(0, -1).concat(l2); }
  return [a, b];
}
function traceMask(mask, W, H){ // contorno exterior de la región (esquinas de celda), sentido horario en pantalla
  var sx = -1, sy = -1, x, y;
  for (y = 0; y < H && sx < 0; y++) for (x = 0; x < W; x++) if (mask[y * W + x]){ sx = x; sy = y; break; }
  if (sx < 0) return null;
  function at(cx, cy){ return cx >= 0 && cy >= 0 && cx < W && cy < H && mask[cy * W + cx] === 1; }
  var D = [[1, 0], [0, 1], [-1, 0], [0, -1]], cx = sx, cy = sy, d = 0, out = [], guard = 0, first = true;
  while (guard++ < 4 * W * H){
    var L, R;
    if (d === 0){ L = at(cx, cy - 1); R = at(cx, cy); } else if (d === 1){ L = at(cx, cy); R = at(cx - 1, cy); } else if (d === 2){ L = at(cx - 1, cy); R = at(cx - 1, cy - 1); } else { L = at(cx - 1, cy - 1); R = at(cx, cy - 1); }
    var nd = (R && !L) ? d : (R && L) ? (d + 3) % 4 : (d + 1) % 4;
    if (nd !== d || first){ out.push({x: cx, y: cy}); first = false; }
    d = nd; cx += D[d][0]; cy += D[d][1];
    if (cx === sx && cy === sy) break;
  }
  return out;
}
function footprintFromPoints(P2, opt){
  opt = opt || {}; // P2: [[x,z],...] en metros -> polígono ortogonalizado o null
  if (!P2 || P2.length < 50) return null;
  var c = 0.05, b = {x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9}, i, k;
  for (i = 0; i < P2.length; i++){ var p = P2[i]; if (p[0] < b.x0) b.x0 = p[0]; if (p[0] > b.x1) b.x1 = p[0]; if (p[1] < b.y0) b.y0 = p[1]; if (p[1] > b.y1) b.y1 = p[1]; }
  if (b.x1 - b.x0 > 40 || b.y1 - b.y0 > 40 || b.x1 - b.x0 < 0.5 || b.y1 - b.y0 < 0.5) return null;
  var R = opt.R || 13, PAD = R + 3, W = Math.ceil((b.x1 - b.x0) / c) + 2 * PAD, H = Math.ceil((b.y1 - b.y0) / c) + 2 * PAD, g = new Uint8Array(W * H), t = new Uint8Array(W * H), x, y;
  for (i = 0; i < P2.length; i++){ x = Math.floor((P2[i][0] - b.x0) / c) + PAD; y = Math.floor((P2[i][1] - b.y0) / c) + PAD; g[y * W + x] = 1; }
  function pass(src, r, horiz, erode){
    var o = new Uint8Array(W * H), xx, yy, k2, N1 = horiz ? W : H, N2 = horiz ? H : W;
    for (yy = 0; yy < N2; yy++){
      var cnt = 0, pre = new Int32Array(N1 + 1);
      for (xx = 0; xx < N1; xx++) pre[xx + 1] = pre[xx] + (src[horiz ? yy * W + xx : xx * W + yy] ? 1 : 0);
      for (xx = 0; xx < N1; xx++){
        var lo = Math.max(0, xx - r), hi = Math.min(N1 - 1, xx + r), n = pre[hi + 1] - pre[lo], full = (hi - lo + 1) === 2 * r + 1;
        var v = erode ? (full && n === 2 * r + 1) : n > 0;
        if (v) o[horiz ? yy * W + xx : xx * W + yy] = 1;
      }
    }
    return o;
  }
  function dil(src, r){ return pass(pass(src, r, true, false), r, false, false); }
  function ero(src, r){ return pass(pass(src, r, true, true), r, false, true); }
  var d = dil(g, R), out = new Uint8Array(W * H), st = [0];
  out[0] = 1; // relleno desde fuera
  while (st.length){ var s = st.pop(), sx = s % W, sy = (s - sx) / W; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(dd){ var nx = sx + dd[0], ny = sy + dd[1]; if (nx >= 0 && ny >= 0 && nx < W && ny < H && !out[ny * W + nx] && !d[ny * W + nx]){ out[ny * W + nx] = 1; st.push(ny * W + nx); } }); }
  var inn = new Uint8Array(W * H); for (i = 0; i < W * H; i++) inn[i] = out[i] ? 0 : 1;
  inn = ero(inn, R);
  // componente más grande
  var lab = new Int32Array(W * H), best = 0, bestN = 0, cur = 0;
  for (i = 0; i < W * H; i++) if (inn[i] && !lab[i]){ cur++; var n = 0, stk = [i]; lab[i] = cur; while (stk.length){ var q = stk.pop(), qx = q % W, qy = (q - qx) / W; n++; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(dd){ var nx = qx + dd[0], ny = qy + dd[1]; if (nx >= 0 && ny >= 0 && nx < W && ny < H && inn[ny * W + nx] && !lab[ny * W + nx]){ lab[ny * W + nx] = cur; stk.push(ny * W + nx); } }); } if (n > bestN){ bestN = n; best = cur; } }
  if (!best || bestN * c * c < 1.5) return null;
  for (i = 0; i < W * H; i++) t[i] = lab[i] === best ? 1 : 0;
  var tr = traceMask(t, W, H); if (!tr || tr.length < 4) return null;
  var poly = tr.map(function(p){ return {x: b.x0 + (p.x - PAD) * c, y: b.y0 + (p.y - PAD) * c}; });
  // simplificar (anillo cerrado)
  var far = 0, fd = -1; poly.forEach(function(p, j){ var dd = Math.hypot(p.x - poly[0].x, p.y - poly[0].y); if (dd > fd){ fd = dd; far = j; } });
  var r1 = rdp(poly.slice(0, far + 1), opt.tol || 0.12), r2 = rdp(poly.slice(far).concat([poly[0]]), opt.tol || 0.12), sp = r1.slice(0, -1).concat(r2.slice(0, -1));
  if (sp.length < 3) return null;
  // ángulo dominante (módulo 90°)
  var sx4 = 0, sy4 = 0, n2 = sp.length;
  for (i = 0; i < n2; i++){ var a = sp[i], bb = sp[(i + 1) % n2], l = Math.hypot(bb.x - a.x, bb.y - a.y), an = Math.atan2(bb.y - a.y, bb.x - a.x); sx4 += l * Math.cos(4 * an); sy4 += l * Math.sin(4 * an); }
  var th = Math.atan2(sy4, sx4) / 4, ct = Math.cos(-th), sn = Math.sin(-th);
  var rp = sp.map(function(p){ return {x: p.x * ct - p.y * sn, y: p.x * sn + p.y * ct}; });
  // orientar cada arista a H o V, fusionar iguales y recomponer por intersección
  var ed = [];
  for (i = 0; i < rp.length; i++){ var e1 = rp[i], e2 = rp[(i + 1) % rp.length], dx = e2.x - e1.x, dy = e2.y - e1.y; var hh = Math.abs(dx) >= Math.abs(dy), ln = Math.hypot(dx, dy); if (ln < (opt.minEdge || 0.25) && ed.length) hh = ed[ed.length - 1].h; ed.push({h: hh, len: ln, v: 0, w: 0, s: 0}); var ee = ed[ed.length - 1]; ee.v = ee.h ? (e1.y + e2.y) / 2 : (e1.x + e2.x) / 2; ee.w = ee.len; }
  var mg = []; ed.forEach(function(e){ var l = mg[mg.length - 1]; if (l && l.h === e.h){ l.v = (l.v * l.w + e.v * e.w) / (l.w + e.w); l.w += e.w; } else mg.push({h: e.h, v: e.v, w: e.w}); });
  while (mg.length > 1 && mg[0].h === mg[mg.length - 1].h){ var z = mg.pop(); mg[0].v = (mg[0].v * mg[0].w + z.v * z.w) / (mg[0].w + z.w); mg[0].w += z.w; }
  var pts = null;
  if (mg.length >= 4 && mg.length % 2 === 0){
    pts = [];
    for (i = 0; i < mg.length; i++){ var pr = mg[(i + mg.length - 1) % mg.length], cu = mg[i]; pts.push(cu.h ? {x: pr.v, y: cu.v} : {x: cu.v, y: pr.v}); }
  }
  if (pts){ for (i = 0; i < pts.length; i++){ var q1 = pts[i], q2 = pts[(i + 1) % pts.length]; if (Math.abs(q1.x - q2.x) > 0.02 && Math.abs(q1.y - q2.y) > 0.02){ pts = null; break; } } }
  if (!pts){ var bx = bbox(rp); pts = [{x: bx.x0, y: bx.y0}, {x: bx.x1, y: bx.y0}, {x: bx.x1, y: bx.y1}, {x: bx.x0, y: bx.y1}]; }
  // quitar aristas diminutas y normalizar al origen, en pasos de 5 cm
  var clean = [];
  pts.forEach(function(p){ var l = clean[clean.length - 1]; if (!l || Math.hypot(p.x - l.x, p.y - l.y) > (opt.minEdge ? Math.min(0.12, opt.minEdge) : 0.12)) clean.push(p); });
  if (clean.length > 3 && Math.hypot(clean[0].x - clean[clean.length - 1].x, clean[0].y - clean[clean.length - 1].y) <= 0.12) clean.pop();
  var okAx = clean.length >= 4;
  for (i = 0; i < clean.length && okAx; i++){ var q1 = clean[i], q2 = clean[(i + 1) % clean.length]; if (Math.abs(q1.x - q2.x) > 0.02 && Math.abs(q1.y - q2.y) > 0.02) okAx = false; }
  if (!okAx){ var bb2 = bbox(rp); clean = [{x: bb2.x0, y: bb2.y0}, {x: bb2.x1, y: bb2.y0}, {x: bb2.x1, y: bb2.y1}, {x: bb2.x0, y: bb2.y1}]; }
  if (!opt.keepBias){ var inset = offsetPoly(clean, c / 2); if (inset) clean = inset; } // el contorno de celdas sobra media celda por lado
  var bn = bbox(clean);
  clean = clean.map(function(p){ return {x: Math.round((p.x - bn.x0) / 0.05) * 0.05, y: Math.round((p.y - bn.y0) / 0.05) * 0.05}; });
  if (polyArea(clean) < 1) return null;
  clean.meta = {th: th, ox: bn.x0, oy: bn.y0};
  return clean;
}
/* ---------- archivo de la app CLC Scan (iPhone, RoomPlan) ---------- */
var SCANLABEL = {refrigerator: 'Refrigerador', stove: 'Estufa', oven: 'Horno', sink: 'Fregadero', toilet: 'Inodoro', bathtub: 'Tina', washerDryer: 'Lavadora', dishwasher: 'Lavavajillas', fireplace: 'Chimenea', stairs: 'Escalera', storage: 'Mueble'};
function polyFromWalls(walls){ // contorno exacto: intersección de las rectas de cada pared
  var n = walls.length; if (n < 3) return null;
  var segs = walls.map(function(w){ var hx = w.dx * w.len / 2, hz = w.dz * w.len / 2; return {a: {x: w.cx - hx, y: w.cz - hz}, b: {x: w.cx + hx, y: w.cz + hz}}; });
  function dist(p, q){ return Math.hypot(p.x - q.x, p.y - q.y); }
  var used = [true], order = [{i: 0, rev: false}], k, j, tol = 0.6;
  for (k = 1; k < n; k++){
    var lo = order[order.length - 1], end = lo.rev ? segs[lo.i].a : segs[lo.i].b, best = -1, bd = 1e9, brev = false;
    for (j = 0; j < n; j++){ if (used[j]) continue; var d1 = dist(end, segs[j].a), d2 = dist(end, segs[j].b); if (d1 < bd){ bd = d1; best = j; brev = false; } if (d2 < bd){ bd = d2; best = j; brev = true; } }
    if (best < 0 || bd > tol) return null;
    used[best] = true; order.push({i: best, rev: brev});
  }
  var lf = order[order.length - 1]; if (dist(lf.rev ? segs[lf.i].a : segs[lf.i].b, segs[0].a) > tol) return null;
  var L = order.map(function(o){ var s = segs[o.i], p = o.rev ? s.b : s.a, q = o.rev ? s.a : s.b, l = dist(p, q) || 1e-9; return {p: p, q: q, dx: (q.x - p.x) / l, dy: (q.y - p.y) / l}; });
  var pts = [];
  for (k = 0; k < n; k++){
    var A = L[(k + n - 1) % n], B = L[k], cr = A.dx * B.dy - A.dy * B.dx, mid = {x: (A.q.x + B.p.x) / 2, y: (A.q.y + B.p.y) / 2}, P = mid;
    if (Math.abs(cr) > 0.12){ var t = ((B.p.x - A.p.x) * B.dy - (B.p.y - A.p.y) * B.dx) / cr; P = {x: A.p.x + A.dx * t, y: A.p.y + A.dy * t}; if (dist(P, mid) > 0.8) P = mid; }
    pts.push(P);
  }
  var out = []; // quitar vértices alineados
  for (k = 0; k < pts.length; k++){ var p0 = pts[(k + pts.length - 1) % pts.length], p1 = pts[k], p2 = pts[(k + 1) % pts.length], l2 = dist(p0, p2) || 1e-9, dd = Math.abs((p2.x - p0.x) * (p0.y - p1.y) - (p0.x - p1.x) * (p2.y - p0.y)) / l2; if (dd > 0.02 && dist(p0, p1) > 0.08) out.push(p1); }
  return out.length >= 3 && polyArea(out) > 1 ? out : null;
}
function placeOpenings(P, list, toPlan, floorY, notes){
  var n = P.pts.length, i;
  list.forEach(function(o){
    var q = toPlan(o.cx, o.cz), best = -1, bd = 1e9, pos = 0, e, d;
    for (i = 0; i < n; i++){ e = edgeInfo(P.pts, i); var t = (q.x - e.a.x) * e.ux + (q.y - e.a.y) * e.uy; d = Math.abs((q.x - e.a.x) * e.nx + (q.y - e.a.y) * e.ny); if (t > -0.2 && t < e.len + 0.2 && d < bd){ bd = d; best = i; pos = t; } }
    if (best < 0 || bd > 0.5){ notes.skipped++; return; }
    var win = o.kind === 'window', sill = Math.max(0, (o.cy - o.h / 2) - floorY);
    P.ops.push({wall: best, pos: Math.round(pos * 100) / 100, w: Math.round(o.w * 100) / 100, h: Math.round(o.h * 100) / 100, sill: win ? Math.max(0.3, Math.round(sill * 100) / 100) : 0, type: win ? 'ventana' : 'puerta'}); notes.ops++;
  });
}
function roomFromScan(J){
  if (!J || J.format !== 'clcscan' || !J.walls || !J.walls.length) return null;
  var i, fp = null, m, exact = polyFromWalls(J.walls);
  if (exact){
    var li = 0, ll = 0; for (i = 0; i < exact.length; i++){ var l = Math.hypot(exact[(i + 1) % exact.length].x - exact[i].x, exact[(i + 1) % exact.length].y - exact[i].y); if (l > ll){ ll = l; li = i; } }
    var a0 = exact[li], b0 = exact[(li + 1) % exact.length], th0 = Math.atan2(b0.y - a0.y, b0.x - a0.x), c0 = Math.cos(-th0), s0 = Math.sin(-th0);
    var rot = exact.map(function(p){ return {x: p.x * c0 - p.y * s0, y: p.x * s0 + p.y * c0}; }), bb = bbox(rot);
    fp = rot.map(function(p){ return {x: Math.round((p.x - bb.x0) * 100) / 100, y: Math.round((p.y - bb.y0) * 100) / 100}; });
    m = {th: th0, ox: bb.x0, oy: bb.y0};
  } else {
    var pts = []; J.walls.forEach(function(w){ var n = Math.max(2, Math.ceil(w.len / 0.02)); for (var k = 0; k <= n; k++){ var t = k / n - 0.5; pts.push([w.cx + w.dx * w.len * t, w.cz + w.dz * w.len * t]); } });
    fp = footprintFromPoints(pts); if (!fp) return null; m = fp.meta;
  }
  var c = Math.cos(-m.th), s = Math.sin(-m.th);
  function toPlan(x, z){ return {x: x * c - z * s - m.ox, y: x * s + z * c - m.oy}; }
  var P = newProject(); P.pts = fp.map(function(p){ return {x: p.x, y: p.y}; }); P.closed = true; P.walls = P.pts.map(function(){ return null; });
  var H = 0; J.walls.forEach(function(w){ H = Math.max(H, w.h || 0); }); P.H = Math.max(2.2, Math.min(5, Math.round((H || J.height || 2.6) * 100) / 100));
  var floorY = J.floorY || 0, n = P.pts.length, notes = {ops: 0, furn: 0, skipped: 0, exact: !!exact};
  placeOpenings(P, (J.doors || []).concat(J.windows || []).concat(J.openings || []), toPlan, floorY, notes);
  (J.objects || []).forEach(function(o){
    var k = SCANCAT[o.cat], label = null;
    if (o.cat === 'storage') k = (o.h || 0) > 1.5 ? 'ropero' : 'buro';
    if (!k){ k = 'objeto'; label = SCANLABEL[o.cat] || 'Objeto'; }
    var q = toPlan(o.cx, o.cz), fz = {x: o.fx * c - o.fz * s, y: o.fx * s + o.fz * c};
    var f = {k: k, x: Math.round(q.x * 100) / 100, y: Math.round(q.y * 100) / 100, r: Math.atan2(fz.x, fz.y)};
    if (o.w > 0.1 && o.d > 0.04 && o.h > 0.04){ f.w = Math.round(o.w * 100) / 100; f.d = Math.round(o.d * 100) / 100; f.h = Math.round(o.h * 100) / 100; }
    if (label) f.label = label;
    P.furn.push(f); notes.furn++;
  });
  clampOps(P); P.notes = notes; return P;
}
var SCANCAT = {sofa: 'sofa', bed: 'cama', table: 'mesa', television: 'tv', chair: 'silla'};

/* ---------- malla LiDAR (ARKit): clases 1 muro, 2 piso, 3 techo, 6 ventana, 7 puerta ---------- */
function median(a){ if (!a.length) return 0; a = a.slice().sort(function(x, y){ return x - y; }); return a[a.length >> 1]; }
function meshInfo(pos, idx, cls){
  var nf = cls.length, i, k, fy = [], cy = [], f, c, v, ymin = 1e9, ymax = -1e9;
  for (f = 0; f < nf; f++){
    c = cls[f]; if (c !== 2 && c !== 3) continue;
    var yy = (pos[idx[3 * f] * 3 + 1] + pos[idx[3 * f + 1] * 3 + 1] + pos[idx[3 * f + 2] * 3 + 1]) / 3;
    (c === 2 ? fy : cy).push(yy);
  }
  for (i = 1; i < pos.length; i += 3){ if (pos[i] < ymin) ymin = pos[i]; if (pos[i] > ymax) ymax = pos[i]; }
  var floorY = fy.length > 20 ? median(fy) : ymin, ceilY = cy.length > 20 ? median(cy) : ymax;
  if (ceilY - floorY < 1.8 || ceilY - floorY > 8) ceilY = floorY + 2.6;
  var lo = floorY + 0.3, hi = ceilY - 0.3, pts = [];
  for (f = 0; f < nf; f++){
    c = cls[f]; if (c !== 1 && c !== 6 && c !== 7) continue;
    for (k = 0; k < 3; k++){ v = idx[3 * f + k] * 3; var y = pos[v + 1]; if (y >= lo && y <= hi) pts.push([pos[v], pos[v + 2]]); }
  }
  var fp = footprintFromPoints(pts, {R: 2, minEdge: 0.12, tol: 0.08});
  return {fp: fp, floorY: floorY, ceilY: ceilY, H: Math.round((ceilY - floorY) * 100) / 100, nPts: pts.length};
}

function meshOpenings(pos, idx, cls, floorY){ // grupos de caras clasificadas como puerta (7) o ventana (6)
  var nf = cls.length, cells = {}, f, k, out = [], G = 0.2;
  for (f = 0; f < nf; f++){
    var c = cls[f]; if (c !== 6 && c !== 7) continue;
    var x = 0, y = 0, z = 0; for (k = 0; k < 3; k++){ var v = idx[3 * f + k] * 3; x += pos[v]; y += pos[v + 1]; z += pos[v + 2]; }
    x /= 3; y /= 3; z /= 3; var key = c + '_' + Math.floor(x / G) + '_' + Math.floor(y / G) + '_' + Math.floor(z / G);
    (cells[key] = cells[key] || {c: c, gx: Math.floor(x / G), gy: Math.floor(y / G), gz: Math.floor(z / G), pts: []}).pts.push([x, y, z]);
  }
  var keys = Object.keys(cells), seen = {};
  keys.forEach(function(key){
    if (seen[key]) return; var comp = [], st = [key]; seen[key] = true;
    while (st.length){
      var cur = cells[st.pop()]; comp.push(cur);
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) for (var dz = -1; dz <= 1; dz++){
        var kk = cur.c + '_' + (cur.gx + dx) + '_' + (cur.gy + dy) + '_' + (cur.gz + dz); if (cells[kk] && !seen[kk]){ seen[kk] = true; st.push(kk); }
      }
    }
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, np = 0;
    comp.forEach(function(cc){ cc.pts.forEach(function(p){ np++; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]); }); });
    var w = Math.hypot(x1 - x0, z1 - z0), h = y1 - y0;
    if (np < 12 || w < 0.4 || h < 0.5 || w > 4 || h > 3) return;
    var isWin = comp[0].c === 6, bottom = y0 - floorY;
    out.push({kind: isWin ? 'window' : 'door', cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, cy: (y0 + y1) / 2, w: w, h: h});
  });
  return out;
}
/*ENDPURE*/

/* ---------- columnas y trabes desde la malla (se vuelven elementos editables del plano) ---------- */
function distToPoly(p, P){ var d = 1e9; for (var i = 0; i < P.length; i++){ var a = P[i], b = P[(i + 1) % P.length], dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)); d = Math.min(d, Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y)); } return d; }
function gridComps(cells){ // componentes conectados (8 vecinos) de un mapa "i_j" -> datos
  var seen = {}, out = [];
  Object.keys(cells).forEach(function(k){
    if (seen[k]) return; var comp = [], st = [k]; seen[k] = 1;
    while (st.length){ var c = st.pop(), ij = c.split('_'), i = +ij[0], j = +ij[1]; comp.push(cells[c]);
      for (var di = -1; di <= 1; di++) for (var dj = -1; dj <= 1; dj++){ var kk = (i + di) + '_' + (j + dj); if (cells[kk] && !seen[kk]){ seen[kk] = 1; st.push(kk); } } }
    out.push(comp);
  });
  return out;
}
function meshStructure(pos, idx, cls, info, pts){
  var m = info.fp.meta, c = Math.cos(-m.th), s = Math.sin(-m.th), fy = info.floorY, cyy = info.ceilY, Hh = cyy - fy, G = 0.1, out = [];
  function toPlan(x, z){ return {x: x * c - z * s - m.ox, y: x * s + z * c - m.oy}; }
  var colCells = {}, beamCells = {}, nf = cls.length, f, k;
  for (f = 0; f < nf; f++){
    var cl = cls[f]; if (cl === 2 || cl === 4 || cl === 5 || cl === 6 || cl === 7) continue;
    var x = 0, y = 0, z = 0; for (k = 0; k < 3; k++){ var v = idx[3 * f + k] * 3; x += pos[v]; y += pos[v + 1]; z += pos[v + 2]; } x /= 3; y /= 3; z /= 3;
    var p = toPlan(x, z); if (!pip(p, pts)) continue;
    var key = Math.floor(p.x / G) + '_' + Math.floor(p.y / G), dw = distToPoly(p, pts);
    if (cl !== 3 && y > fy + 0.3 && y < cyy - 0.3 && dw > 0.18){ var cc = colCells[key] || (colCells[key] = {x: p.x, y: p.y, n: 0, y0: 1e9, y1: -1e9, px0: 1e9, px1: -1e9, py0: 1e9, py1: -1e9}); cc.n++; cc.y0 = Math.min(cc.y0, y); cc.y1 = Math.max(cc.y1, y); cc.px0 = Math.min(cc.px0, p.x); cc.px1 = Math.max(cc.px1, p.x); cc.py0 = Math.min(cc.py0, p.y); cc.py1 = Math.max(cc.py1, p.y); }
    if (y < cyy - 0.08 && y > cyy - 0.8 && dw > 0.12){ var bc = beamCells[key] || (beamCells[key] = {x: p.x, y: p.y, n: 0, ylo: 1e9}); bc.n++; bc.ylo = Math.min(bc.ylo, y); }
  }
  function box(comp){ var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; comp.forEach(function(q){ x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }); return {x0: x0 - G / 2, x1: x1 + G / 2, y0: y0 - G / 2, y1: y1 + G / 2}; }
  gridComps(colCells).forEach(function(comp){
    if (comp.length < 3) return; var b = {x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9}, lo = 1e9, hi = -1e9;
    comp.forEach(function(q){ b.x0 = Math.min(b.x0, q.px0); b.x1 = Math.max(b.x1, q.px1); b.y0 = Math.min(b.y0, q.py0); b.y1 = Math.max(b.y1, q.py1); });
    var w = b.x1 - b.x0, d = b.y1 - b.y0;
    comp.forEach(function(q){ lo = Math.min(lo, q.y0); hi = Math.max(hi, q.y1); });
    if (w < 0.12 || d < 0.12 || w > 1.3 || d > 1.3 || hi - lo < Hh * 0.55) return;
    out.push({k: 'columna', x: +((b.x0 + b.x1) / 2).toFixed(3), y: +((b.y0 + b.y1) / 2).toFixed(3), r: 0, w: Math.round(w * 100) / 100, d: Math.round(d * 100) / 100, auto: 1});
  });
  gridComps(beamCells).forEach(function(comp){
    if (comp.length < 8) return;
    var mx = 0, my = 0, lo = 1e9; comp.forEach(function(q){ mx += q.x; my += q.y; lo = Math.min(lo, q.ylo); }); mx /= comp.length; my /= comp.length;
    var sxx = 0, syy = 0, sxy = 0; comp.forEach(function(q){ var dx = q.x - mx, dy = q.y - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
    var ang = 0.5 * Math.atan2(2 * sxy, sxx - syy), ux = Math.cos(ang), uy = Math.sin(ang), a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    comp.forEach(function(q){ var a = (q.x - mx) * ux + (q.y - my) * uy, bb = -(q.x - mx) * uy + (q.y - my) * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, bb); b1 = Math.max(b1, bb); });
    var L = a1 - a0 + G + 0.24, W = b1 - b0, drop = cyy - lo;
    if (L < 0.9 || W < 0.12 || W > 0.7 || L < W * 3 || drop < 0.08) return;
    var cxp = mx + ux * (a0 + a1) / 2 - uy * (b0 + b1) / 2, cyp = my + uy * (a0 + a1) / 2 + ux * (b0 + b1) / 2;
    out.push({k: 'trabe', x: +cxp.toFixed(3), y: +cyp.toFixed(3), r: -ang, w: Math.round(L * 100) / 100, d: Math.round(W * 100) / 100, h: Math.round(drop * 100) / 100, auto: 1});
  });
  return out;
}

/* ---------- malla más limpia y estructurada: quita basura suelta y aplana muros, piso y techo ---------- */
function cleanMesh(pos, idx, cls, info, pts){
  var nf = cls.length, nv = pos.length / 3, i, f, k;
  // 1) componentes conectados por vértice; fuera los pedacitos sueltos (ruido del LiDAR)
  var par = new Int32Array(nv), wm = {}; for (i = 0; i < nv; i++) par[i] = i;
  for (i = 0; i < nv; i++){ var key = Math.round(pos[3 * i] * 500) + '_' + Math.round(pos[3 * i + 1] * 500) + '_' + Math.round(pos[3 * i + 2] * 500); if (wm[key] === undefined) wm[key] = i; else par[i] = wm[key]; } // une vértices repetidos entre bloques
  function fd(x){ while (par[x] !== x){ par[x] = par[par[x]]; x = par[x]; } return x; }
  for (f = 0; f < nf; f++){ var a = fd(idx[3 * f]), b = fd(idx[3 * f + 1]), c = fd(idx[3 * f + 2]); if (a !== b) par[b] = a; var a2 = fd(a); if (a2 !== fd(c)) par[fd(c)] = a2; }
  var cnt = {}; for (f = 0; f < nf; f++){ var r = fd(idx[3 * f]); cnt[r] = (cnt[r] || 0) + 1; }
  var keep = []; for (f = 0; f < nf; f++) if (cnt[fd(idx[3 * f])] >= 40) keep.push(f);
  var idx2 = new Uint32Array(keep.length * 3), cls2 = new Uint8Array(keep.length);
  keep.forEach(function(f0, j){ idx2[3 * j] = idx[3 * f0]; idx2[3 * j + 1] = idx[3 * f0 + 1]; idx2[3 * j + 2] = idx[3 * f0 + 2]; cls2[j] = cls[f0]; });
  // 2) aplanar: vértices de muro pegados a la línea del muro, de piso al nivel del piso y de techo al del techo
  var P = new Float32Array(pos), m = info.fp.meta, cs = Math.cos(-m.th), sn = Math.sin(-m.th), cb = Math.cos(m.th), sb = Math.sin(m.th), fy = info.floorY, cy = info.ceilY;
  var role = new Uint8Array(nv); // 1 muro, 2 piso, 3 techo
  for (var j = 0; j < keep.length; j++){ var cl = cls2[j], ro = cl === 1 ? 1 : cl === 2 ? 2 : cl === 3 ? 3 : 0; if (!ro) continue; for (k = 0; k < 3; k++){ var v = idx2[3 * j + k]; if (!role[v] || ro === 1) role[v] = ro; } }
  var moved = 0;
  for (i = 0; i < nv; i++){
    var ro2 = role[i]; if (!ro2) continue; var x = P[3 * i], y = P[3 * i + 1], z = P[3 * i + 2];
    if (ro2 === 2 && Math.abs(y - fy) < 0.05){ P[3 * i + 1] = fy; moved++; continue; }
    if (ro2 === 3 && Math.abs(y - cy) < 0.06){ P[3 * i + 1] = cy; moved++; continue; }
    if (ro2 !== 1) continue;
    var px = x * cs - z * sn - m.ox, py = x * sn + z * cs - m.oy, best = 0.07, bx = 0, by = 0, hit = false;
    for (k = 0; k < pts.length; k++){ var A = pts[k], B = pts[(k + 1) % pts.length], dx = B.x - A.x, dy = B.y - A.y, L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((px - A.x) * dx + (py - A.y) * dy) / L)), qx = A.x + dx * t, qy = A.y + dy * t, d = Math.hypot(qx - px, qy - py); if (d < best){ best = d; bx = qx; by = qy; hit = true; } }
    if (!hit) continue;
    var wx = bx + m.ox, wz = by + m.oy; P[3 * i] = wx * cb - wz * sb; P[3 * i + 2] = wx * sb + wz * cb; moved++;
  }
  return {pos: P, idx: idx2, cls: cls2, removed: nf - keep.length, moved: moved};
}

/* ================= UNIR ESCANEOS: alinea el escaneo nuevo con el anterior =================
   El iPhone deja el piso horizontal, así que solo hay que encontrar el giro (alrededor de Y) y el desplazamiento.
   Se buscan los muros del nuevo sobre los muros del viejo (vista de planta), primero grueso y luego fino. */
function scanWallPts(pos, idx, cls, floorY, ceilY, maxN){ // puntos de muros, puertas, ventanas y objetos: x, altura sobre el piso, z
  var pts = [], nf = cls.length, f, k, step = Math.max(1, Math.floor(nf / (maxN || 4000)));
  for (f = 0; f < nf; f += step){ var c = cls[f]; if (c === 2 || c === 3) continue;
    var x = 0, y = 0, z = 0; for (k = 0; k < 3; k++){ var v = idx[3 * f + k] * 3; x += pos[v]; y += pos[v + 1]; z += pos[v + 2]; }
    y /= 3; if (y < floorY + 0.08 || y > ceilY - 0.08) continue; pts.push(x / 3, y - floorY, z / 3); }
  return pts;
}
function scanDomYaw(pos, idx, cls){ // dirección dominante de los muros (0..90°)
  var H = new Float32Array(90), nf = cls.length, f;
  for (f = 0; f < nf; f++){ if (cls[f] !== 1) continue;
    var a = idx[3 * f] * 3, b = idx[3 * f + 1] * 3, c = idx[3 * f + 2] * 3;
    var ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, ar = Math.sqrt(nx * nx + ny * ny + nz * nz); if (ar < 1e-9 || Math.abs(ny) / ar > 0.3) continue;
    var t = Math.atan2(nz, nx) * 180 / Math.PI; t = ((t % 90) + 90) % 90; H[Math.floor(t) % 90] += ar; }
  var best = 0, bv = -1; for (var i = 0; i < 90; i++){ var s = H[i] + 0.5 * (H[(i + 1) % 90] + H[(i + 89) % 90]); if (s > bv){ bv = s; best = i; } }
  return (best + 0.5) * Math.PI / 180;
}
function rotXZ(a, x, z){ var c = Math.cos(a), s = Math.sin(a); return [c * x + s * z, -s * x + c * z]; }
function scanAlign(Mo, Mn, io, inf, opt){
  opt = opt || {};
  var A = scanWallPts(Mo.pos, Mo.idx, Mo.cls, io.floorY, io.ceilY, 9000), B = scanWallPts(Mn.pos, Mn.idx, Mn.cls, inf.floorY, inf.ceilY, 9000);
  if (A.length < 90 || B.length < 60) return null;
  var K = 100003, KY = 1000;
  function grid3(P, G, dil){ var g = new Set(); for (var i = 0; i < P.length; i += 3){ var gx = Math.floor(P[i] / G), gy = Math.floor(P[i + 1] / G), gz = Math.floor(P[i + 2] / G);
    for (var dx = -dil; dx <= dil; dx++) for (var dy = -dil; dy <= dil; dy++) for (var dz = -dil; dz <= dil; dz++) g.add(((gx + dx) * K + (gz + dz)) * KY + (gy + dy)); } return g; }
  function grid2(P, G, dil, st){ var g = new Set(); for (var i = 0; i < P.length; i += st){ var gx = Math.floor(P[i] / G), gz = Math.floor(P[i + st - 1] / G); for (var dx = -dil; dx <= dil; dx++) for (var dz = -dil; dz <= dil; dz++) g.add((gx + dx) * K + (gz + dz)); } return g; }
  function floorPts(M){ var F = [], n = M.cls.length; for (var f = 0; f < n; f += 2){ if (M.cls[f] !== 2) continue; var v = M.idx[3 * f] * 3; F.push(M.pos[v], M.pos[v + 2]); } return F; }
  // espacio libre que vio cada escaneo: piso lejos de muros. Un muro de uno no puede caer en el espacio libre del otro.
  var fA = grid2(floorPts(Mo), 0.2, 0, 2), nA = grid2(A, 0.1, 3, 3), fB = grid2(floorPts(Mn), 0.2, 0, 2), nB = grid2(B, 0.1, 3, 3);
  function sub(P, n){ var o = [], st = 3 * Math.max(1, Math.floor(P.length / 3 / n)); for (var i = 0; i < P.length; i += st) o.push(P[i], P[i + 1], P[i + 2]); return o; }
  var Bs = sub(B, 900), As = sub(A, 900), Bf = sub(B, 1200);
  function score(g, G, a, tx, tz, pts){
    var c = Math.cos(a), s = Math.sin(a), hit = 0, bad = 0, i, x, z;
    for (i = 0; i < pts.length; i += 3){ x = c * pts[i] + s * pts[i + 2] + tx; z = -s * pts[i] + c * pts[i + 2] + tz;
      if (g.has((Math.floor(x / G) * K + Math.floor(z / G)) * KY + Math.floor(pts[i + 1] / G))) hit++;
      else if (fA.has(Math.floor(x / 0.2) * K + Math.floor(z / 0.2)) && !nA.has(Math.floor(x / 0.1) * K + Math.floor(z / 0.1))) bad++; }
    // al revés: lo del escaneo anterior llevado al nuevo
    for (i = 0; i < As.length; i += 3){ var dx = As[i] - tx, dz = As[i + 2] - tz; x = c * dx - s * dz; z = s * dx + c * dz;
      if (fB.has(Math.floor(x / 0.2) * K + Math.floor(z / 0.2)) && !nB.has(Math.floor(x / 0.1) * K + Math.floor(z / 0.1))) bad++; }
    return (hit - 1.5 * bad) / (pts.length / 3);
  }
  var yo = scanDomYaw(Mo.pos, Mo.idx, Mo.cls), yn = scanDomYaw(Mn.pos, Mn.idx, Mn.cls), cands = [];
  for (var k = 0; k < 4; k++) cands.push(yn - yo + k * Math.PI / 2);
  var g1 = grid3(A, 0.15, 1), tops = [], R0 = opt.near ? (opt.r || 0.6) : 6, S0 = opt.near ? 0.1 : 0.15;
  function cen(P){ var x = 0, z = 0; for (var i = 0; i < P.length; i += 3){ x += P[i]; z += P[i + 2]; } return [x / (P.length / 3), z / (P.length / 3)]; }
  var cA = cen(A), cB = cen(Bs);
  if (opt.near){ cands = []; var M = opt.deg || 3; for (var dg = -M; dg <= M + 1e-6; dg += Math.max(1, M / 5)) cands.push(dg * Math.PI / 180); }
  function push(c){ for (var i = 0; i < tops.length; i++){ var t = tops[i]; if (Math.abs(t.a - c.a) < 0.05 && Math.hypot(t.tx - c.tx, t.tz - c.tz) < 0.35){ if (c.s > t.s) tops[i] = c; return; } } tops.push(c); tops.sort(function(x, y){ return y.s - x.s; }); if (tops.length > 6) tops.length = 6; }
  cands.forEach(function(a){
    var r = rotXZ(a, cB[0], cB[1]), bx = opt.near ? 0 : cA[0] - r[0], bz = opt.near ? 0 : cA[1] - r[1];
    for (var tx = -R0; tx <= R0 + 1e-6; tx += S0) for (var tz = -R0; tz <= R0 + 1e-6; tz += S0){
      var s = score(g1, 0.15, a, bx + tx, bz + tz, Bs);
      if (tops.length < 6 || s > tops[tops.length - 1].s) push({s: s, a: a, tx: bx + tx, tz: bz + tz}); }
  });
  // fino y estricto (4 cm): cada candidato se afina y gana el que de verdad empalma
  var gT = grid3(A, 0.04, 0), gL = grid3(A, 0.04, 1);
  function tight(a, tx, tz){ return score(gT, 0.04, a, tx, tz, Bf) + 0.3 * score(gL, 0.04, a, tx, tz, Bf); }
  var best = null, bs = -9;
  tops.forEach(function(t0){
    var cur = {a: t0.a, tx: t0.tx, tz: t0.tz}, cs = tight(cur.a, cur.tx, cur.tz);
    for (var it = 0; it < 5; it++){
      var b0 = cur, st = [0.08, 0.04, 0.02, 0.01, 0.005][it], da = [1.2, 0.6, 0.3, 0.15, 0.08][it];
      for (var ai = -2; ai <= 2; ai++) for (var xi = -2; xi <= 2; xi++) for (var zi = -2; zi <= 2; zi++){
        var a2 = b0.a + ai * da * Math.PI / 180, X2 = b0.tx + xi * st, Z2 = b0.tz + zi * st, s2 = tight(a2, X2, Z2);
        if (s2 > cs){ cs = s2; cur = {a: a2, tx: X2, tz: Z2}; } }
    }
    if (cs > bs){ bs = cs; best = cur; }
  });
  scanAlign.dbg = function(a, tx, tz){ return [tight(a, tx, tz), score(g1, 0.15, a, tx, tz, Bs)]; };
  var id0 = tight(0, 0, 0);
  if (id0 >= bs - 0.02) return {a: 0, tx: 0, ty: io.floorY - inf.floorY, tz: 0, fit: id0, identity: true};
  return {a: best.a, tx: best.tx, ty: io.floorY - inf.floorY, tz: best.tz, fit: bs};
}
function applyAlign(pos, R){ var c = Math.cos(R.a), s = Math.sin(R.a); for (var i = 0; i < pos.length; i += 3){ var x = pos[i], z = pos[i + 2]; pos[i] = c * x + s * z + R.tx; pos[i + 1] += R.ty; pos[i + 2] = -s * x + c * z + R.tz; } return pos; }
function alignFrameT(t, R){ // t: matriz 4×4 por columnas (cámara → mundo)
  var c = Math.cos(R.a), s = Math.sin(R.a), o = t.slice();
  for (var col = 0; col < 4; col++){ var x = t[col * 4], y = t[col * 4 + 1], z = t[col * 4 + 2], w = t[col * 4 + 3];
    o[col * 4] = c * x + s * z + R.tx * w; o[col * 4 + 1] = y + R.ty * w; o[col * 4 + 2] = -s * x + c * z + R.tz * w; }
  return o;
}
