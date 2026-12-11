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
  {id:'cuad_blanco', n:'Cuadriculado blanco con perfil negro', cat:'muro', sys:'cuad', tex:'grid', base:'#ecebe6', line:'#1c1c1e', tile:0.6},
  {id:'cuad_gris', n:'Cuadriculado gris oficina', cat:'muro', sys:'cuad', tex:'grid', base:'#a9adb0', line:'#d8dadb', tile:0.6, metal:1},
  {id:'cuad_negro', n:'Cuadriculado negro industrial', cat:'muro', sys:'cuad', tex:'grid', base:'#2b2c2e', line:'#8a8c8f', tile:0.6, metal:1},
  {id:'cuad_concreto', n:'Cuadriculado concreto con perfil negro', cat:'muro', sys:'cuad', tex:'grid', base:'#a8a49c', line:'#1c1c1e', tile:0.6},
  {id:'cuad_roble', n:'Cuadriculado roble con perfil negro', cat:'muro', sys:'cuad', tex:'grid', base:'#b48a5a', line:'#1c1c1e', tile:0.6, wood:1},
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
  {id:'plafon_ranurado', n:'Lambrín madera', cat:'plafon', sys:'wpc', tex:'fluted', base:'#a8804f', tile:0.6},
  /* plafón registrable: retícula de 61 cm (mosaico de 1.22 = 2 × 2 placas) con placas desmontables */
  {id:'reg_acustico', n:'Registrable acústico blanco', cat:'plafon', sys:'reg', tex:'grid', base:'#f2f1ec', line:'#fbfbf9', lw:0.04, tile:1.22, speck:1, metal:1},
  {id:'reg_blanco', n:'Registrable liso blanco', cat:'plafon', sys:'reg', tex:'grid', base:'#f6f5f1', line:'#e2e1dc', lw:0.04, tile:1.22, metal:1},
  {id:'reg_perfil_negro', n:'Registrable blanco con perfil negro', cat:'plafon', sys:'reg', tex:'grid', base:'#f3f2ee', line:'#1d1d1f', lw:0.04, tile:1.22, metal:1},
  {id:'reg_negro', n:'Registrable negro', cat:'plafon', sys:'reg', tex:'grid', base:'#2c2d2f', line:'#18181a', lw:0.04, tile:1.22, metal:1},
  {id:'reg_madera', n:'Registrable tipo madera', cat:'plafon', sys:'reg', tex:'grid', base:'#b48a5a', line:'#2b2622', lw:0.04, tile:1.22, wood:1, metal:1}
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
  {id:'trabe', n:'Trabe', w:2.0, d:0.25, h:0.3, top:1},
  {id:'muro', n:'Muro divisorio', w:2.0, d:0.09, h:2.6},
  {id:'ceja', n:'Ceja', w:0.9, d:0.12, h:0.4, top:1},
  {id:'mod', n:'Mueble a la medida', w:2.0, d:0.6, h:2.4}
];
/* ---------- muebles a la medida CLC (clóset, centro de entretenimiento, cocina, alacena, baño, taller, almacenamiento) ---------- */
var MODT = {
  closet: {n: 'Clóset', d: 0.6, max: 8, q: {mat: 'tablaroca', canal: 4, p: 2, ropa: 'mitad', cajN: 0, zapP: 15, zapMix: 1, largo: 1, pue: 'sin', led: 1, ledPos: ['repisas', 'barra'], ledCol: 'calido'}},
  ent: {n: 'Centro de entretenimiento', d: 0.45, max: 3.6, q: {tv: 65, lat: 1, panel: 'lambrin', led: 1}},
  cocina: {n: 'Cocina', d: 0.6, max: 6, q: {est: 1, tar: 1, ref: 1, alto: 1, caj: 1}},
  alacena: {n: 'Alacena', d: 0.45, max: 2.4, q: {mat: 'tablaroca', canal: 4, cajN: 0, ns: 6, pue: 'sin', led: 0}},
  bano: {n: 'Mueble de baño', d: 0.5, max: 2.0, q: {lav: 1, esp: 1, alto: 0}},
  taller: {n: 'Taller', d: 0.7, max: 4, q: {peg: 1, rep: 1}},
  almacen: {n: 'Almacenamiento', d: 0.45, max: 8, q: {mat: 'tablaroca', canal: 4, cajN: 0, ns: 5, pue: 'sin', led: 0}}
};
/* tablaroca: grueso terminado = canal + una hoja de 1.27 cm por cada lado (canal 4.1 → 7 cm, 6.35 → 9 cm, 9.2 → 12 cm) */
var CANALES = [[4, '4.1 cm', 0.07], [6, '6.35 cm', 0.09], [9, '9.2 cm', 0.12]];
function canalT(c){ for (var i = 0; i < CANALES.length; i++) if (CANALES[i][0] === +c) return CANALES[i][2]; return 0.07; }
function canalN(c){ for (var i = 0; i < CANALES.length; i++) if (CANALES[i][0] === +c) return CANALES[i][1]; return '4.1 cm'; }
function canalOfD(d){ var b = CANALES[0]; CANALES.forEach(function(c){ if (Math.abs(c[2] - d) < Math.abs(b[2] - d)) b = c; }); return b[0]; }
var MODFIN = [['roble', 'Roble', '#b48a5a'], ['nogal', 'Nogal', '#6a4429'], ['claro', 'Encino claro', '#cfae84'], ['blanco', 'Blanco', '#f1efe9'], ['gris', 'Gris', '#8d9092'], ['negro', 'Negro', '#2b2622'], ['verde', 'Verde salvia', '#7d8f78']];
var MODN = {colgar: 'Colgar', colgar2: 'Doble barra', largo: 'Colgado largo + zapatera', zapcolg: 'Zapatera abajo + colgado arriba', repisas: 'Repisas', cajones: 'Cajones', zapatera: 'Zapatera', tv: 'Pantalla', puertas: 'Puertas', tarja: 'Tarja', estufa: 'Estufa', refri: 'Refrigerador', lavabo: 'Lavabo', banco: 'Banco de trabajo', alacena: 'Alacena'};
var MODOPT = {closet: ['colgar', 'colgar2', 'largo', 'zapcolg', 'repisas', 'cajones', 'zapatera'], ent: ['repisas', 'tv', 'cajones', 'puertas'], cocina: ['puertas', 'cajones', 'tarja', 'estufa', 'refri'], alacena: ['alacena', 'repisas', 'cajones'], bano: ['lavabo', 'cajones', 'puertas'], taller: ['banco', 'repisas', 'cajones'], almacen: ['repisas', 'puertas', 'cajones']};
function modGen(f){ // arma los módulos según la entrevista y el ancho
  var q = f.q || {}, W = f.w, L = [], i;
  function fill(list){ var fixed = 0, flex = 0; list.forEach(function(m){ if (m.fix) fixed += m.w; else flex += m.w; }); var k = flex ? (W - fixed) / flex : 1; list.forEach(function(m){ if (!m.fix) m.w = m.w * k; m.w = Math.round(m.w * 1000) / 1000; delete m.fix; }); return list; }
  if (f.mt === 'closet'){
    // necesidades: cajones (4 por módulo), pares de zapatos (≈15 por módulo), colgado largo; lo demás según cómo guardan la ropa
    var cajN = q.cajN != null ? q.cajN : (q.caj | 0) * 4, zapP = q.zapP != null ? q.zapP : (q.zap ? 15 : 0);
    var n = Math.max(1, Math.round(W / 0.8)), nCaj = Math.ceil(cajN / 4), nZap = Math.ceil(zapP / 15), nLar = q.largo ? 1 : 0;
    while (nCaj + nZap + nLar > Math.max(0, n - 1)){ if (nZap > 1) nZap--; else if (nCaj > 1) nCaj--; else if (nLar) nLar = 0; else if (nZap) nZap = 0; else if (nCaj) nCaj = 0; else break; }
    var r = Math.max(1, n - nCaj - nZap - nLar), hang = [];
    for (i = 0; i < r; i++){ var t = q.ropa === 'dobl' ? (i === 0 ? 'colgar2' : 'repisas') : q.ropa === 'colg' ? (r >= 3 && i === r - 1 ? 'repisas' : (i === 1 ? 'colgar2' : 'colgar')) : (i % 2 ? 'repisas' : 'colgar'); hang.push(t); }
    if (q.p >= 2 && r >= 2 && hang.filter(function(x){ return /colgar/.test(x); }).length < 2) hang[1] = 'colgar';
    // más personas = más ropa colgada: doble barra (o repisas → doble barra) hasta que quepa lo que piden, dejando al menos una repisa
    var needC = (q.p || 1) * (q.ropa === 'colg' ? 1.2 : q.ropa === 'dobl' ? 0.4 : 0.8), mw = W / n;
    function capC(){ return hang.reduce(function(a, t){ return a + (t === 'colgar' ? mw : t === 'colgar2' ? 2 * mw : 0); }, 0) + (q.zapMix === 0 ? 0 : nZap * mw); }
    for (var gu = 0; gu < 16 && capC() < needC - 0.05; gu++){ var ixc = hang.indexOf('colgar'); if (ixc >= 0){ hang[ixc] = 'colgar2'; continue; } var nrep = hang.filter(function(t){ return t === 'repisas'; }).length; ixc = hang.indexOf('repisas'); if (ixc >= 0 && nrep > 1) hang[ixc] = 'colgar2'; else break; }
    var hl = hang.slice(0, Math.ceil(hang.length / 2)), hr = hang.slice(Math.ceil(hang.length / 2)), cj = [], left = cajN;
    for (i = 0; i < nCaj; i++){ var k = Math.max(2, Math.min(6, Math.ceil(left / (nCaj - i)))); cj.push({t: 'cajones', w: 1, nc: k}); left -= k; }
    hl.forEach(function(t){ L.push({t: t, w: 1}); }); cj.forEach(function(m){ L.push(m); }); if (nLar) L.push({t: 'largo', w: 1});
    // zapatera: si se pide, la mitad de abajo es zapatera y arriba se cuelga ropa (no se desperdicia el espacio de arriba)
    hr.forEach(function(t){ L.push({t: t, w: 1}); }); for (i = 0; i < nZap; i++) L.push({t: q.zapMix === 0 ? 'zapatera' : 'zapcolg', w: 1});
  } else if (f.mt === 'ent'){
    var tw = ({55: 1.23, 65: 1.45, 75: 1.68, 85: 1.9})[q.tv] || 1.45, cw = Math.min(W, tw + 0.3);
    if (q.lat && W - cw >= 0.6){ L = [{t: 'repisas', w: 1}, {t: 'tv', w: cw, fix: 1}, {t: 'repisas', w: 1}]; } else L = [{t: 'tv', w: 1}];
  } else if (f.mt === 'cocina'){
    if (q.ref) L.push({t: 'refri', w: 0.8, fix: 1}); L.push({t: 'puertas', w: 0.6});
    if (q.tar) L.push({t: 'tarja', w: 0.8, fix: 1}); for (i = 0; i < Math.max(0, q.caj | 0); i++) L.push({t: 'cajones', w: 0.6});
    if (q.est) L.push({t: 'estufa', w: 0.76, fix: 1}); L.push({t: 'puertas', w: 0.6});
    var fx = L.reduce(function(a, m){ return a + (m.fix ? m.w : 0); }, 0), extra = Math.floor((W - fx - 0.6 * L.filter(function(m){ return !m.fix; }).length) / 0.6);
    for (i = 0; i < extra && i < 6; i++) L.splice(L.length - 1, 0, {t: 'puertas', w: 0.6});
    while (fx > W - 0.3 && L.some(function(m){ return m.fix; })){ var ix = -1; L.forEach(function(m, j){ if (m.fix && m.t === 'refri') ix = j; }); if (ix < 0) L.forEach(function(m, j){ if (m.fix && ix < 0) ix = j; }); fx -= L[ix].w; L.splice(ix, 1); }
  } else if (f.mt === 'bano'){
    if (q.lav >= 2 && W >= 1.4) L = [{t: 'lavabo', w: 1}, {t: 'cajones', w: 0.6}, {t: 'lavabo', w: 1}]; else if (W >= 1.0) L = [{t: 'lavabo', w: 1.6}, {t: 'cajones', w: 1}]; else L = [{t: 'lavabo', w: 1}];
  } else {
    var tt = f.mt === 'taller' ? 'banco' : f.mt === 'alacena' ? 'alacena' : 'repisas', tg = f.mt === 'taller' ? 1.1 : f.mt === 'alacena' ? 0.6 : 0.9, nn = Math.max(1, Math.round(W / tg));
    var nc2 = f.mt === 'taller' ? 0 : Math.min(nn, Math.ceil((q.cajN | 0) / 4)), left2 = q.cajN | 0;
    for (i = 0; i < nn; i++){ var mm = {t: tt, w: 1}; if (q.ns && f.mt !== 'taller') mm.ns = q.ns; if (i < nc2){ var k2 = Math.max(2, Math.min(6, Math.ceil(left2 / (nc2 - i)))); mm.t = 'cajones'; mm.nc = k2; left2 -= k2; } L.push(mm); }
  }
  L = fill(L);
  return /^(closet|alacena|almacen)$/.test(f.mt) ? modSplitWide(f, L) : L;
}
/* resistencia: separación máxima entre divisiones verticales (soportes) para que repisas y planchas no se pandeen.
   Tablaroca con canal 4.1 → 90 cm, 6.35 → 1.20 m, 9.2 → 1.50 m; melamina de 18 mm → 80 cm. Es obligatorio. */
function modSpan(f){ var q = f.q || {}; return q.mat === 'tablaroca' ? (({4: 0.9, 6: 1.2, 9: 1.5})[q.canal] || 0.9) : 0.8; }
function modSplitWide(f, L){ var mx = modSpan(f), R = [];
  (L || []).forEach(function(m){ var k = Math.ceil(m.w / (mx + 0.001)); if (k <= 1){ R.push(m); return; }
    for (var i = 0; i < k; i++){ var c = JSON.parse(JSON.stringify(m)); c.w = Math.round(m.w / k * 1000) / 1000; if (m.t === 'cajones') c.nc = Math.max(2, Math.round((m.nc || 4) / k)); R.push(c); } });
  return R; }
function modTooWide(f){ var mx = modSpan(f); return (f.mods || []).filter(function(m){ return m.w > mx + 0.005; }).length; }
/* niveles de acabado de tablaroca (los mismos de la página de CLC): [nivel, nombre, qué lleva, kg de pasta por m², ml de cinta por m²] */
var NIVELES = [[0, 'Nivel 0', 'Solo las hojas atornilladas, sin cinta ni pasta. Para recubrir después con placa PVC, lambrín o panel.', 0, 0],
  [1, 'Nivel 1', 'Cinta en las juntas con una capa de pasta. Para zonas que no se ven.', 0.25, 1.0],
  [2, 'Nivel 2', 'Cinta y una mano de pasta en juntas y tornillos. Bodegas o donde va azulejo.', 0.45, 1.0],
  [3, 'Nivel 3', 'Cinta y dos manos en juntas y tornillos. Para textura gruesa.', 0.65, 1.0],
  [4, 'Nivel 4', 'Cinta, tres manos y lijado. Pintura mate: el acabado normal.', 0.85, 1.0],
  [5, 'Nivel 5', 'Nivel 4 más una capa de pasta en toda la superficie. Pintura brillante o luz que pega de lado.', 1.4, 1.0]];
function nivelOf(n){ return NIVELES[Math.max(0, Math.min(5, n == null ? 4 : n | 0))]; }
/* recubrimiento de muebles de tablaroca: pintura (con nivel), placa PVC, lambrín o panel PVC; y lo que va al fondo */
var MODACAB = [['pintura', 'Pintura'], ['placa', 'Placa PVC'], ['wpc', 'Lambrín'], ['lambrin', 'Panel PVC']];
function acabIds(sys){ return LIB.filter(function(m){ return m.sys === sys && !/^plafon_/.test(m.id); }).map(function(m){ return m.id; }); }
function modAcab(f){ var q = f.q || {}, a = q.acab || 'pintura'; return {acab: a, id: a === 'pintura' ? null : (q.acabId && libGet(q.acabId) ? q.acabId : acabIds(a)[0]), nivel: q.nivel != null ? q.nivel : (a === 'pintura' ? 4 : 0), fondo: q.fondo && libGet(q.fondo) ? q.fondo : null}; }
function modFit(P, wi, mt, skip, nearT){ // ancho libre más grande del muro (sin puertas ni ventanas bajas) y su centro
  var e = edgeInfo(P.pts, wi), cuts = P.ops.filter(function(o){ return o.wall === wi && (o.type === 'puerta' || o.sill < (mt === 'closet' || mt === 'alacena' || mt === 'almacen' || mt === 'ent' ? 2.0 : 0.9)); }).map(function(o){ return [o.pos - o.w / 2 - 0.08, o.pos + o.w / 2 + 0.08]; });
  // muros divisorios, columnas y otros muebles a la medida pegados a este muro también estorban
  var dep = (MODT[mt] || {d: 0.6}).d + 0.05;
  (P.furn || []).forEach(function(f){ if ((f.k !== 'muro' && f.k !== 'columna' && f.k !== 'mod') || f === skip || f.demo) return; var cs = furnCorners(f), t0 = 1e9, t1 = -1e9, near = false;
    cs.forEach(function(p){ var t = (p.x - e.a.x) * e.ux + (p.y - e.a.y) * e.uy, dn = (p.x - e.a.x) * e.nx + (p.y - e.a.y) * e.ny; t0 = Math.min(t0, t); t1 = Math.max(t1, t); if (dn < dep && dn > -0.3) near = true; });
    if (near && t1 > 0 && t0 < e.len) cuts.push([t0 - 0.01, t1 + 0.01]); });
  cuts.sort(function(a, b){ return a[0] - b[0]; });
  var segs = [], cur = 0.02; cuts.forEach(function(c){ if (c[0] > cur) segs.push([cur, c[0]]); cur = Math.max(cur, c[1]); }); if (e.len - 0.02 > cur) segs.push([cur, e.len - 0.02]);
  var best = nearT != null ? segs.filter(function(s){ return nearT >= s[0] - 0.05 && nearT <= s[1] + 0.05; })[0] : null;
  if (!best) best = segs.sort(function(a, b){ return (b[1] - b[0]) - (a[1] - a[0]); })[0]; if (!best) return null;
  var w = Math.min(best[1] - best[0], MODT[mt].max); if (mt === 'bano') w = Math.min(w, 1.2); if (mt === 'ent') w = Math.min(w, 3.2);
  return {e: e, t: (best[0] + best[1]) / 2, w: Math.round(w * 100) / 100};
}
function newMod(P, wi, mt){
  var ft = modFit(P, wi, mt); if (!ft || ft.w < 0.45) return null; var T0 = MODT[mt], e = ft.e, q = {}, k;
  for (k in T0.q) q[k] = T0.q[k];
  var h = mt === 'closet' || mt === 'alacena' || mt === 'almacen' ? Math.min(2.6, P.H - 0.02) : mt === 'ent' ? Math.min(2.4, P.H - 0.1) : mt === 'cocina' ? Math.min(2.2, P.H - 0.1) : mt === 'bano' ? 1.95 : 2.1;
  var f = {k: 'mod', mt: mt, w: ft.w, d: T0.d, h: Math.round(h * 100) / 100, q: q, fin: q.mat === 'tablaroca' || mt === 'cocina' ? 'blanco' : mt === 'bano' ? 'nogal' : mt === 'taller' ? 'claro' : 'roble', open: q.pue && q.pue !== 'sin' ? 0 : 1, label: T0.n + ' a la medida', wall: wi};
  f.r = Math.atan2(e.nx, e.ny); f.x = e.a.x + e.ux * ft.t + e.nx * (f.d / 2 + 0.01); f.y = e.a.y + e.uy * ft.t + e.ny * (f.d / 2 + 0.01);
  f.mods = modGen(f); return f;
}
/* diseños opcionales por tipo de mueble: cambian la entrevista completa y se rearma a la medida */
var MODVAR = {
  closet: [['Todo CLC', 'Tablaroca abierto: colgado, repisas y zapatera, sin puertas ni cajones', {mat: 'tablaroca', ropa: 'mitad', cajN: 0, zapP: 15, largo: 1, pue: 'sin'}],
    ['Más colgado', 'Ropa colgada, colgado largo para vestidos y abrigos', {ropa: 'colg', cajN: 4, zapP: 0, largo: 1}],
    ['Mitad y mitad', 'Colgado, repisas, cajones y zapatera', {ropa: 'mitad', cajN: 4, zapP: 15, largo: 0}],
    ['Más cajones', 'Ropa doblada: muchos cajones y repisas', {ropa: 'dobl', cajN: 12, zapP: 15, largo: 0}],
    ['Vestidor abierto con luz', 'Sin puertas, LED en repisas, costados y barra', {ropa: 'mitad', cajN: 8, zapP: 30, largo: 1, pue: 'sin', led: 1, ledPos: ['repisas', 'vertical', 'barra']}, 'nogal'],
    ['Moderno con planchas corridas', 'Maletero y plancha para cajas de lado a lado, lambrín nogal al fondo, ropa larga desde arriba y LED', {mat: 'tablaroca', ropa: 'mitad', cajN: 0, zapP: 15, zapMix: 1, largo: 1, pue: 'sin', plAb: 1, plAr: 1, led: 1, ledPos: ['repisas', 'barra'], fondo: 'wpc_nogal'}, 'blanco'],
    ['Boutique', 'Zapateras con ropa colgada arriba, colgado largo, panel roble al fondo y luz en costados', {mat: 'tablaroca', ropa: 'colg', cajN: 0, zapP: 30, zapMix: 1, largo: 1, pue: 'sin', plAr: 1, led: 1, ledPos: ['vertical', 'barra'], fondo: 'lambrin_roble'}, 'negro']],
  almacen: [['Solo entrepaños', 'Abierto, entrepaños parejos', {cajN: 0, ns: 5, pue: 'sin', led: 0}], ['Con cajones abajo', 'Cajones abajo y entrepaños arriba', {cajN: 8, ns: 4, pue: 'sin'}], ['Cerrado con puertas', 'Puertas abatibles en todo', {cajN: 0, ns: 5, pue: 'abatibles'}], ['Exhibidor con luz', 'Abierto, LED en entrepaños y costados', {cajN: 0, ns: 4, pue: 'sin', led: 1, ledPos: ['repisas', 'vertical']}]],
  alacena: [['Despensa abierta', 'Tablaroca con entrepaños a la vista: todo CLC', {mat: 'tablaroca', cajN: 0, ns: 6, pue: 'sin'}], ['Despensa de melamina', 'Melamina con entrepaños a la vista', {mat: 'tablero', cajN: 0, ns: 6, pue: 'sin'}], ['Con cajones', 'Cajones abajo y puertas', {cajN: 4, ns: 5, pue: 'abatibles'}], ['Cerrada', 'Puertas en toda la alacena', {cajN: 0, ns: 6, pue: 'abatibles'}]],
  ent: [['Minimal', 'Panel liso, sin repisas', {lat: 0, panel: 'liso', led: 0}], ['Lambrín con repisas', 'Panel de lambrín, repisas a los lados y LED', {lat: 1, panel: 'lambrin', led: 1}], ['Flotante con LED', 'Lambrín y luz detrás de la pantalla', {lat: 0, panel: 'lambrin', led: 1}]],
  cocina: [['Completa', 'Refri, tarja, estufa y gabinetes arriba', {ref: 1, tar: 1, est: 1, alto: 1, caj: 1}], ['Sin gabinetes arriba', 'Más despejada', {alto: 0}], ['Más cajones', 'Dos módulos de cajones', {caj: 2, alto: 1}]],
  bano: [['Sencillo', 'Un lavabo y espejo con luz', {lav: 1, esp: 1, alto: 0}], ['Doble lavabo', 'Dos lavabos', {lav: 2, esp: 1}], ['Con gabinete arriba', 'Más guardado', {lav: 1, alto: 1}]],
  taller: [['Banco y panel', 'Banco de trabajo con panel de herramientas', {peg: 1, rep: 1}], ['Solo repisas', 'Repisas para guardar', {peg: 0, rep: 1}]]
};
function modApplyQ(f, o, fin){ var q = {}, k; for (k in f.q) q[k] = f.q[k]; ['plAb', 'plAr', 'fondo'].forEach(function(x){ if (!(x in o)) delete q[x]; }); for (k in o) q[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; f.q = q; if (fin) f.fin = fin; if (o.pue) f.open = o.pue === 'sin' ? 1 : 0; f.custom = 0; f.mods = modGen(f); return f; }
function modSummary(mods){ var c = {}, ord = []; (mods || []).forEach(function(m){ var k = m.t === 'cajones' ? 'cajones' : m.t; if (!c[k]){ c[k] = 0; ord.push(k); } c[k] += m.t === 'cajones' ? (m.nc || 4) : 1; }); return ord.map(function(k){ return k === 'cajones' ? c[k] + ' cajones' : c[k] + ' ' + (MODN[k] || k).toLowerCase(); }).join(' · '); }
function modRefit(P, f){ // ajusta el mueble al hueco libre de su muro y, si no se tocó a mano, rearma sus módulos
  if (f.wall == null || f.wall >= P.pts.length) return false; var e0 = edgeInfo(P.pts, f.wall), ft = modFit(P, f.wall, f.mt, f, (f.x - e0.a.x) * e0.ux + (f.y - e0.a.y) * e0.uy); if (!ft) return false; var e = ft.e;
  f.w = ft.w; f.x = e.a.x + e.ux * ft.t + e.nx * (f.d / 2 + 0.01); f.y = e.a.y + e.uy * ft.t + e.ny * (f.d / 2 + 0.01); f.r = Math.atan2(e.nx, e.ny);
  if (!f.custom) f.mods = modGen(f); else { var s = f.mods.reduce(function(a, m){ return a + m.w; }, 0); f.mods.forEach(function(m){ m.w = Math.round(m.w * f.w / s * 1000) / 1000; }); }
  return true;
}
function modTD(f){ return f.q && f.q.mat === 'tablaroca' && /^(closet|alacena|almacen)$/.test(f.mt) ? canalT(f.q.canal) : 0.018; } // grueso de cada pared del mueble
function modClear(f, i){ var M = f.mods || [], td = modTD(f), m = M[i]; if (!m) return 0; return Math.max(0, m.w - (i === 0 ? td : td / 2) - (i === M.length - 1 ? td : td / 2)); }
function modArea(f){ // m² de tablero aproximados (cuerpo, repisas, frentes) → hojas de 1.22 × 2.44
  var n = (f.mods || []).length, h = f.h, d = f.d, W = f.w, a;
  if (f.mt === 'cocina') a = (n + 1) * 0.86 * d + 2 * W * d + W * 0.86 + W * 0.86 + (f.q.alto ? (n + 1) * 0.7 * 0.35 + 2 * W * 0.35 + W * 0.7 * 2 : 0);
  else if (f.mt === 'ent') a = W * 0.5 * 2 + W * d * 2 + 4 * 0.5 * d + (f.q.panel !== 'no' ? W * Math.min(2.2, h) : 0) + (f.q.lat ? 6 * 0.6 * 0.3 : 0);
  else if (f.mt === 'bano') a = W * 0.55 * 2 + W * d * 2 + (n + 1) * 0.55 * d;
  else if (f.q && f.q.mat === 'tablaroca'){ // muros de división, tapa y entrepaños de tablaroca (2 caras), canal alrededor de cada pieza
    var td = canalT(f.q.canal), nsh = 0, shW = 0; (f.mods || []).forEach(function(m){ var k = m.ns != null ? m.ns + (m.t === 'cajones' ? 1 : 0) : m.t === 'cajones' ? 2 : /colgar|largo|zapcolg/.test(m.t) ? 1 : Math.max(1, Math.floor((h - td) / 0.4)); nsh += k; shW += k * m.w; });
    var npl = (f.q.plAb ? 1 : 0) + (f.q.plAr ? 1 : 0); nsh += npl; shW += npl * W; /* planchas corridas de lado a lado */
    var tab = (n + 1) * h * d * 2 + (n + 1) * h * td + W * d * 2 + shW * d * 2 + (shW + W) * td, can = (n + 1) * 2 * (h + d) + 2 * (W + d) + nsh * 2 * d + shW * 2;
    return {m2: Math.round(tab * 10) / 10, hojas: Math.ceil(tab * 1.12 / 2.9768), tabla: 1, canal: f.q.canal, canalMl: Math.round(can * 10) / 10, esq: Math.round(((n + 1) * h + shW + W) * 10) / 10, td: td};
  }
  else a = (n + 1) * h * d + 2 * W * d + W * h + (f.q && f.q.pue !== 'sin' ? W * h : 0) + n * 4 * (W / Math.max(1, n)) * d;
  return {m2: Math.round(a * 10) / 10, hojas: Math.ceil(a * 1.15 / 2.9768)};
}
/* modelo fiel en Remodelación: muro, piso o plafón que no se ha cambiado conserva el color real del local */
function surfTouched(P, s){
  var T0 = P.touch || {}, cs = P.cs || {};
  if (!s) return true;
  if (s.t === 'wall' && s.key) return surfTouched(P, {t: 'face', key: s.key});
  if (s.t === 'wall') return !!T0['w' + s.i] || !!(P.walls[s.i] && P.walls[s.i] !== 'pared_blanco');
  if (s.t === 'face'){ if (T0[s.key] || (P.faceMat && P.faceMat[s.key])) return true; var m = /^p(\d+)/.exec(s.key); return m ? surfTouched(P, {t: 'wall', i: +m[1]}) : false; }
  if (s.t === 'floor') return !!T0.f || (P.floor || 'piso_madera') !== 'piso_madera';
  if (s.t === 'ceil') return !!T0.c || (P.ceil || 'plafon_blanco') !== 'plafon_blanco' || (cs.type || 'liso') !== 'liso' || !!cs.part || !!cs.stars;
  return true;
}
function touchSurf(P, s){ if (!s) return; P.touch = P.touch || {}; if (s.key) P.touch[s.key] = 1; else if (s.t === 'wall') P.touch['w' + s.i] = 1; else if (s.t === 'floor') P.touch.f = 1; else if (s.t === 'ceil') P.touch.c = 1; }
/* CLC no fabrica puertas, cajones ni melamina: esas partes van con proveedor externo (cotización aparte) */
var MOD_EXT_ALL = {cocina: 1, ent: 1, bano: 1, taller: 1}; // su cuerpo es de melamina
function modExt(f){
  var q = f.q || {}, M = f.mods || [], tb = /^(closet|alacena|almacen)$/.test(f.mt), r = {mel: 0, melM2: 0, pue: 0, pueT: q.pue === 'corredizas' ? 'corredizas' : 'abatibles', caj: 0};
  if (!(tb && q.mat === 'tablaroca')){ var a = modArea(f); r.mel = a.hojas; r.melM2 = a.m2; }
  function hojas(m){ return m.w > 0.6 ? 2 : 1; }
  M.forEach(function(m){
    if (m.t === 'cajones') r.caj += m.nc || 4;
    if (tb){ if ((q.pue && q.pue !== 'sin') || m.t === 'puertas') r.pue += hojas(m); }
    else if (/^(puertas|alacena|lavabo|tarja)$/.test(m.t)) r.pue += hojas(m);
    if (f.mt === 'cocina' && q.alto && !/refri/.test(m.t)) r.pue += hojas(m); // gabinetes de arriba
  });
  if (f.mt === 'bano' && q.alto) r.pue += Math.max(1, Math.round(f.w / 0.5));
  r.any = !!(r.mel || r.pue || r.caj);
  return r;
}
/* diseñador de clóset: metros de tira LED por lugar, cajillo de tablaroca arriba del mueble y lo que cabe contra lo que pidió el cliente */
var MODLEDN = {repisas: 'bajo repisas', vertical: 'costados', arriba: 'arriba', barra: 'barra de colgar', zoclo: 'zoclo', cajones: 'cajones', cajillo: 'cajillo', mueble: 'mueble'};
function modShelfK(f, m){ var td = modTD(f); return m.ns != null ? m.ns + (m.t === 'cajones' ? 1 : 0) : m.t === 'cajones' ? 2 : /colgar|largo|zapcolg/.test(m.t) ? 1 : Math.max(1, Math.floor((f.h - td) / 0.4)); }
function modLedMl(f){
  var q = f.q || {}, r = {ml: 0, by: {}, keys: []}; if (!q.led || f.exist) return r;
  var LP = q.ledPos && q.ledPos.length ? q.ledPos : ['repisas'], M = f.mods || [], W = f.w, td = modTD(f);
  function add(k, v){ if (!(v > 0)) return; if (!r.by[k]){ r.by[k] = 0; r.keys.push(k); } r.by[k] += v; r.ml += v; }
  if (!/^(closet|alacena|almacen)$/.test(f.mt)) add('mueble', W * (f.mt === 'ent' ? 1.5 : 1));
  else LP.forEach(function(p){
    if (p === 'repisas'){ M.forEach(function(m){ if (m.t === 'zapatera' && m.ns == null) return; add('repisas', modShelfK(f, m) * Math.max(0, m.w - td)); }); if (q.plAb) add('repisas', W); }
    else if (p === 'vertical') add('vertical', 2 * M.length * Math.max(0, f.h - 0.1));
    else if (p === 'arriba' || p === 'zoclo') add(p, W);
    else if (p === 'barra' && f.mt === 'closet') M.forEach(function(m){ if (/colgar|largo|zapcolg/.test(m.t)) add('barra', m.w * (m.t === 'colgar2' ? 2 : 1)); });
    else if (p === 'cajones') M.forEach(function(m){ if (m.t === 'cajones') add('cajones', (m.nc || 4) * Math.max(0, m.w - td)); });
    else if (p === 'cajillo' && q.cjl) add('cajillo', W);
  });
  r.ml = Math.round(r.ml * 10) / 10; r.keys.forEach(function(k){ r.by[k] = Math.round(r.by[k] * 10) / 10; });
  return r;
}
function modCjl(f, H){ // cajillo: caja de tablaroca del mueble al techo, sale 10 cm al frente para esconder la tira LED
  var q = f.q || {}; if (!q.cjl || f.exist || !/^(closet|alacena|almacen)$/.test(f.mt)) return null;
  var h = Math.round((H - f.h) * 100) / 100; if (h < 0.08) return null;
  var dd = f.d + 0.1, m2 = f.w * h + f.w * 0.1 + 2 * dd * h, can = 3 * f.w + 4 * (h + dd);
  return {h: h, d: dd, m2: Math.round(m2 * 10) / 10, hojas: Math.ceil(m2 * 1.12 / 2.9768), canalMl: Math.round(can * 10) / 10};
}
function modCap(f){ // lo que cabe en el clóset tal como está armado
  var c = {colg: 0, largo: 0, zap: 0, caj: 0, rep: 0}, td = modTD(f);
  (f.mods || []).forEach(function(m){ var w = Math.max(0, m.w - td), per = Math.max(1, Math.floor(w / 0.22)); /* un par de zapatos ≈ 22 cm */
    if (m.t === 'colgar') c.colg += w; else if (m.t === 'colgar2') c.colg += 2 * w; else if (m.t === 'zapcolg'){ c.colg += w; c.zap += 4 * per; }
    else if (m.t === 'largo'){ c.largo += w; c.zap += Math.max(0, Math.floor((f.h - 1.8) / 0.2)) * per; }
    else if (m.t === 'zapatera') c.zap += 5 * per; else if (m.t === 'cajones') c.caj += m.nc || 4;
    if (/repisas|cajones|zapatera|alacena/.test(m.t)) c.rep += modShelfK(f, m); });
  c.colg = Math.round(c.colg * 100) / 100; c.largo = Math.round(c.largo * 100) / 100; return c;
}
function modNeed(f){ // lo que pidió el cliente en la entrevista; colgado por persona: 1.2 m (más colgada), 0.8 (mitad), 0.4 (más doblada)
  var q = f.q || {}, p = q.p || 1, per = q.ropa === 'colg' ? 1.2 : q.ropa === 'dobl' ? 0.4 : 0.8;
  return {colg: Math.round(p * per * 100) / 100, largo: q.largo ? 0.4 * Math.min(2, p) : 0, zap: q.zapP | 0, caj: q.cajN | 0};
}
function modCheck(f){ function m2s(x){ return Number(x).toFixed(2); } // renglones [qué, cabe, pidió, ok]
  if (f.mt !== 'closet' || f.exist) return []; var c = modCap(f), n = modNeed(f), L = [];
  L.push(['Ropa colgada', m2s(c.colg) + ' m de barra', m2s(n.colg) + ' m', c.colg + 0.05 >= n.colg]);
  if (n.largo) L.push(['Colgado largo', m2s(c.largo) + ' m', m2s(n.largo) + ' m', c.largo + 0.05 >= n.largo]);
  if (n.zap) L.push(['Zapatos', c.zap + ' pares', n.zap + ' pares', c.zap >= n.zap]);
  if (n.caj) L.push(['Cajones', c.caj + '', n.caj + '', c.caj >= n.caj]);
  return L;
}
/* ===== Datos de la visita (los lee el panel de obras para elegir cómo fijar cada mueble) =====
   P.visita = {muros: {'<i del muro>': 'concreto'|'block'|'tabique'|'tablaroca'|'otro'},
             inst: {'<i>': {hay: true|false, alto: ['abajo','medio','arriba'], lado: ['izq','centro','der']}},
             loseta: true|false, techo: 'losa'|'plafon', ocupada: true|false, otros: true|false}
   En cada mueble a la medida: f.colgado true|false; f.lav = {tipo, ancho (m), modelo, desague: {h, x}, toma: {h, x}}
   (h = altura desde el piso en m; x = m desde la esquina izquierda del muro f.wall, viéndolo desde dentro).
   null = "no sé" (se revisa en obra). Sin la clave = no se ha preguntado. Las dos cosas salen como pendientes. */
/* OJO: P.obra es el NOMBRE de la obra (texto). Los datos de la visita van en P.visita. */
function visitaOf(P){ return P && P.visita && typeof P.visita === 'object' ? P.visita : {}; }
function visitaFix(P){ /* la versión ETAPA18 los guardó en P.obra y borró el nombre: se pasan a P.visita */ if (P && P.obra && typeof P.obra === 'object'){ if (!P.visita || typeof P.visita !== 'object') P.visita = P.obra; P.obra = ''; } return P; }
var OBRA_MAT = [['concreto', 'Concreto'], ['block', 'Block'], ['tabique', 'Tabique'], ['tablaroca', 'Tablaroca'], ['otro', 'Otro']];
var OBRA_LAVT = [['ovalin', 'Ovalín empotrado'], ['sobreponer', 'De sobreponer'], ['pedestal', 'Pedestal'], ['otro', 'Otro']];
function obraMods(P){ return (P.furn || []).filter(function(f){ return f.k === 'mod' && !f.exist && f.wall != null && P.pts && P.pts[f.wall]; }); }
function obraWalls(P){ var o = []; obraMods(P).forEach(function(f){ if (o.indexOf(f.wall) < 0) o.push(f.wall); }); return o.sort(function(a, b){ return a - b; }); }
function obraHasLav(f){ return f.k === 'mod' && !f.exist && (f.mods || []).some(function(m){ return m.t === 'lavabo' || m.t === 'tarja'; }); }
function obraLavN(f){ return (f.mods || []).some(function(m){ return m.t === 'lavabo'; }) ? 'lavabo' : 'tarja'; }
function obraFurnT(P, f){ var e = edgeInfo(P.pts, f.wall); return (f.x - e.a.x) * e.ux + (f.y - e.a.y) * e.uy; }
function obraLavX(P, f){ /* centro del primer lavabo (o tarja) medido desde la esquina izquierda del muro */
  if (f.wall == null || !P.pts[f.wall]) return null; var t0 = obraFurnT(P, f) - (f.w || 0) / 2, acc = 0, n = obraLavN(f), M = f.mods || [], i;
  for (i = 0; i < M.length; i++){ if (M[i].t === n) return Math.round((t0 + acc + M[i].w / 2) * 100) / 100; acc += M[i].w; }
  return Math.round(obraFurnT(P, f) * 100) / 100;
}
function obraPend(P){
  var O = visitaOf(P), M = O.muros || {}, I = O.inst || {}, L = [];
  obraWalls(P).forEach(function(i){ var m = M[i], wn = 'M' + (i + 1);
    if (m == null) L.push('Material del muro ' + wn + ' (concreto, block, tabique o tablaroca)');
    if (m !== 'tablaroca') return;
    obraMods(P).forEach(function(f){ if (f.wall === i && f.colgado == null) L.push((f.label || 'Mueble') + ': ¿va sobre el piso o colgado? (muro ' + wn + ' de tablaroca)'); });
    var x = I[i]; if (!x || x.hay == null) L.push('¿Hay contactos, apagadores o tubería en el muro ' + wn + '?');
    else if (x.hay && !((x.alto || []).length || (x.lado || []).length)) L.push('Dónde están los contactos o tubos del muro ' + wn);
  });
  (P.furn || []).forEach(function(f){ if (!obraHasLav(f)) return; var lv = f.lav || {}, n = obraLavN(f);
    if (!lv.tipo && !lv.modelo && !lv.ancho) L.push('Modelo o medidas del ' + n);
    if (!lv.desague || lv.desague.h == null || lv.desague.x == null) L.push('Dónde sale el desagüe del ' + n + ' (altura y distancia a la esquina)');
    if (!lv.toma || lv.toma.h == null || lv.toma.x == null) L.push('Dónde sale la toma de agua del ' + n + ' (altura y distancia a la esquina)');
  });
  if (O.loseta == null) L.push('Piso: ¿con loseta o sin loseta (concreto)?');
  if (O.techo == null) L.push('Techo: ¿losa de concreto o plafón de tablaroca?');
  if (O.ocupada == null) L.push('¿La obra está ocupada (funcionando mientras se trabaja)?');
  if (O.otros == null) L.push('¿Hay otros contratistas trabajando al mismo tiempo?');
  return L;
}
function obraSays(P){ /* lo ya contestado, en renglones cortos */
  var O = visitaOf(P), M = O.muros || {}, I = O.inst || {}, L = [], AL = {abajo: 'abajo', medio: 'a media altura', arriba: 'arriba'}, LA = {izq: 'izquierda', centro: 'centro', der: 'derecha'};
  function nm(list, v){ for (var k = 0; k < list.length; k++) if (list[k][0] === v) return list[k][1]; return v; }
  function cm(v){ return Math.round(v * 100) + ' cm'; }
  obraWalls(P).forEach(function(i){ var m = M[i]; if (m == null) return; var s = 'Muro M' + (i + 1) + ': ' + nm(OBRA_MAT, m).toLowerCase();
    if (m === 'tablaroca'){ obraMods(P).forEach(function(f){ if (f.wall === i && f.colgado != null) s += '; ' + (f.label || 'mueble') + (f.colgado ? ' colgado' : ' sobre el piso'); });
      var x = I[i]; if (x && x.hay === false) s += '; sin contactos ni tubos'; else if (x && x.hay) s += '; con contactos o tubos' + ((x.alto || []).length || (x.lado || []).length ? ' (' + (x.alto || []).map(function(a){ return AL[a] || a; }).concat((x.lado || []).map(function(a){ return LA[a] || a; })).join(', ') + ')' : ''); }
    L.push(s); });
  (P.furn || []).forEach(function(f){ if (!obraHasLav(f) || !f.lav) return; var lv = f.lav, n = obraLavN(f), s = (n === 'lavabo' ? 'Lavabo' : 'Tarja') + ':';
    if (lv.tipo) s += ' ' + nm(OBRA_LAVT, lv.tipo).toLowerCase(); if (lv.ancho) s += ' de ' + cm(lv.ancho); if (lv.modelo) s += ' (' + lv.modelo + ')';
    if (lv.desague && lv.desague.h != null) s += '; desagüe a ' + cm(lv.desague.h) + ' del piso' + (lv.desague.x != null ? ' y ' + cm(lv.desague.x) + ' de la esquina izquierda' : '');
    if (lv.toma && lv.toma.h != null) s += '; toma a ' + cm(lv.toma.h) + ' del piso' + (lv.toma.x != null ? ' y ' + cm(lv.toma.x) + ' de la esquina izquierda' : '');
    L.push(s); });
  if (O.loseta != null) L.push('Piso: ' + (O.loseta ? 'con loseta (no usar pistola de fulminante)' : 'sin loseta, concreto'));
  if (O.techo != null) L.push('Techo: ' + (O.techo === 'losa' ? 'losa de concreto' : 'plafón de tablaroca'));
  if (O.ocupada != null) L.push(O.ocupada ? 'Obra ocupada: el lugar sigue funcionando' : 'Obra vacía');
  if (O.otros != null) L.push(O.otros ? 'Hay otros contratistas trabajando al mismo tiempo' : 'No hay otros contratistas');
  return L;
}
function modExtText(r){ var L = []; if (r.mel) L.push('melamina (' + r.mel + (r.mel > 1 ? ' hojas)' : ' hoja)')); if (r.pue) L.push(r.pue + ' puerta' + (r.pue > 1 ? 's' : '')); if (r.caj) L.push(r.caj + (r.caj > 1 ? ' cajones' : ' cajón')); return L.join(', '); }
var NOOVER = {tapete: 1, cuadro: 1, cortina: 1, trabe: 1, ceja: 1, muro: 1};
var STRUCT = {columna: 1, trabe: 1, muro: 1, ceja: 1}; // partes del cuarto (no son muebles)
var WALLY = {mod: 1, columna: 1, trabe: 1, sofa: 1, cama: 1, ropero: 1, tv: 1, escritorio: 1, librero: 1, buro: 1, cuadro: 1, cortina: 1};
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
/* ---------- lámparas empotradas del plafón ---------- */
/* ---------- plafón parcial: de un muro hasta cierta distancia; el resto es losa a la vista ---------- */
function clipHalf(poly, a, n, d, keepLess){ // Sutherland-Hodgman contra la línea (p-a)·n = d
  var out = [], s = function(p){ var v = (p.x - a.x) * n.x + (p.y - a.y) * n.y - d; return keepLess ? -v : v; };
  for (var i = 0; i < poly.length; i++){
    var p = poly[i], q = poly[(i + 1) % poly.length], sp = s(p), sq = s(q);
    if (sp >= 0) out.push({x: p.x, y: p.y});
    if ((sp >= 0) !== (sq >= 0)){ var t = sp / (sp - sq); out.push({x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t}); }
  }
  return out.length >= 3 ? out : null;
}
function partInfo(P){ // {A: plafón, B: losa, cut:[segmentos], drop}
  var pt = P.cs.part; if (!pt || !P.closed || P.pts.length < 3) return null;
  var wi = Math.min(P.pts.length - 1, Math.max(0, pt.w | 0)), e = edgeInfo(P.pts, wi), n = {x: e.nx, y: e.ny};
  var A = clipHalf(P.pts, e.a, n, pt.d, true), B = clipHalf(P.pts, e.a, n, pt.d, false); if (!A || !B) return null;
  var cut = [];
  for (var i = 0; i < A.length; i++){ var p = A[i], q = A[(i + 1) % A.length], dp = (p.x - e.a.x) * n.x + (p.y - e.a.y) * n.y, dq = (q.x - e.a.x) * n.x + (q.y - e.a.y) * n.y; if (Math.abs(dp - pt.d) < 1e-6 && Math.abs(dq - pt.d) < 1e-6) cut.push([p, q]); }
  return {A: A, B: B, cut: cut, drop: pt.h || 0.3, wall: wi};
}
function ceilZone(P){ var pi = partInfo(P); if (pi) return pi.A; var ip = P.cs.type === 'cajillo' ? offsetPoly(P.pts, P.cs.width) : null; return ip || P.pts; }
function lampZone(P){ var pi = partInfo(P); if (pi) return offsetPoly(pi.A, 0.25) || pi.A; var ip = P.cs.type === 'cajillo' ? offsetPoly(P.pts, P.cs.width) : null; return ip || offsetPoly(P.pts, 0.3) || P.pts; }
/* ---------- perfiles LED empotrados en el plafón ---------- */
function clipLine(poly, p, d, L){ // tramos de la recta p + t·d (t en ±L) que quedan dentro
  var out = [], st = 0.02, inn = false, t0 = 0;
  for (var t = -L; t <= L + 1e-9; t += st){ var q = {x: p.x + d.x * t, y: p.y + d.y * t}, k = pip(q, poly); if (k && !inn){ inn = true; t0 = t; } else if (!k && inn){ inn = false; if (t - st - t0 > 0.3) out.push([{x: p.x + d.x * t0, y: p.y + d.y * t0}, {x: p.x + d.x * (t - st), y: p.y + d.y * (t - st)}]); } }
  if (inn && L - t0 > 0.3) out.push([{x: p.x + d.x * t0, y: p.y + d.y * t0}, {x: p.x + d.x * L, y: p.y + d.y * L}]);
  return out;
}
function polySegs(p){ var r = []; if (!p) return r; for (var i = 0; i < p.length; i++) r.push([p[i], p[(i + 1) % p.length]]); return r; }
function profSegs(P){
  var ty = P.cs.prof; if (!ty || ty === 'none') return [];
  var Z = ceilZone(P), b = bbox(Z), W = b.x1 - b.x0, D = b.y1 - b.y0, c = {x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2}, inner = offsetPoly(Z, 0.35) || Z, L = Math.max(W, D);
  if (!pip(c, Z)) c = findInside(Z);
  var along = W >= D ? {x: 1, y: 0} : {x: 0, y: 1}, across = W >= D ? {x: 0, y: 1} : {x: 1, y: 0}, S0 = W >= D ? D : W, segs = [];
  if (ty === 'lineas'){ var n = Math.max(1, Math.min(8, P.cs.profN || 3)), bi = bbox(inner), Si = W >= D ? bi.y1 - bi.y0 : bi.x1 - bi.x0, ci = W >= D ? (bi.y0 + bi.y1) / 2 - c.y : (bi.x0 + bi.x1) / 2 - c.x; for (var i = 0; i < n; i++){ var o = ci - Si / 2 + Si * (i + 0.5) / n; segs = segs.concat(clipLine(inner, {x: c.x + across.x * o, y: c.y + across.y * o}, along, L)); } }
  else if (ty === 'cuadro') segs = polySegs(offsetPoly(Z, 0.6));
  else if (ty === 'doble') segs = polySegs(offsetPoly(Z, 0.5)).concat(polySegs(offsetPoly(Z, 1.0)));
  else if (ty === 'centro'){ var hw = W * 0.22, hd = D * 0.22; segs = polySegs([{x: c.x - hw, y: c.y - hd}, {x: c.x + hw, y: c.y - hd}, {x: c.x + hw, y: c.y + hd}, {x: c.x - hw, y: c.y + hd}]); }
  else if (ty === 'cruz') segs = clipLine(inner, c, along, L).concat(clipLine(inner, c, across, L));
  return segs.filter(function(s){ return Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y) > 0.2; });
}
function profLen(P){ return profSegs(P).reduce(function(a, s){ return a + Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y); }, 0); }
/* bocinas empotradas: repartidas, sin encimarse con las lámparas */
function spkPos(P){
  var n = P.cs.spk | 0; if (!n) return [];
  if (P.cs.spkAt === 'cajillo' && P.cs.type === 'cajillo'){ // en la ceja del cajillo: repartidas a lo largo de la orilla
    var band = offsetPoly(P.pts, (P.cs.width || 0.6) / 2);
    if (band){ var per = perim(band), out = [], acc = 0, k0 = 0, step = per / n;
      for (var e = 0; e < band.length && out.length < n; e++){ var A = band[e], B = band[(e + 1) % band.length], L = Math.hypot(B.x - A.x, B.y - A.y);
        while (k0 < n && (k0 + 0.5) * step <= acc + L){ var t = ((k0 + 0.5) * step - acc) / L; out.push({x: Math.round((A.x + (B.x - A.x) * t) * 100) / 100, y: Math.round((A.y + (B.y - A.y) * t) * 100) / 100}); k0++; }
        acc += L; }
      return out; } }
  var Z = offsetPoly(lampZone(P), 0.3) || lampZone(P), pts = lampLayout(Z, n), LP = P.cs.spots ? lampsOf(P) : [];
  return pts.map(function(p){ var q = {x: p.x, y: p.y}; for (var k = 0; k < 6 && LP.some(function(l){ return Math.hypot(l.x - q.x, l.y - q.y) < 0.3; }); k++) q.x += 0.15; return q; });
}
function lampAuto(P){ return Math.max(2, Math.min(30, Math.round(polyArea(lampZone(P)) / 1.8))); }
function lampLayout(poly, n){ // cuadrícula pareja con n lámparas dentro de la zona (o lo más cercano)
  var b = bbox(poly), W = b.x1 - b.x0, D = b.y1 - b.y0, best = null;
  for (var c = 1; c <= 12; c++) for (var r = 1; r <= 12; r++){
    if (c * r < n || c * r > n * 2 + 2) continue;
    var sx = W / c, sy = D / r, pts = [];
    for (var i = 0; i < c; i++) for (var j = 0; j < r; j++){ var p = {x: b.x0 + sx * (i + 0.5), y: b.y0 + sy * (j + 0.5)}; if (pip(p, poly)) pts.push(p); }
    var sc = Math.abs(pts.length - n) * 10 + Math.abs(Math.log(sx / sy)) * 2 + (pts.length < n ? 5 : 0);
    if (!best || sc < best.sc) best = {sc: sc, pts: pts};
  }
  return best ? best.pts.map(function(p){ return {x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100}; }) : [];
}
function lampsOf(P){
  if (P.cs.lamps && P.cs.lamps.length) return P.cs.lamps.filter(function(p){ return pip(p, P.pts); });
  return lampLayout(lampZone(P), P.cs.nLamps || lampAuto(P));
}
/* lámparas que sí son de la obra: el plafón se cambió o se eligieron a mano (las de un cuarto sin tocar no se cotizan) */
function lampsOn(P){ var cs = P.cs || {}; return !!cs.spots && (surfTouched(P, {t: 'ceil'}) || regOn(P) || cs.nLamps != null || !!(cs.lamps && cs.lamps.length)); }
function regOn(P){ var m = libGet(P.ceil); return !!m && m.sys === 'reg'; } // plafón registrable (colgado bajo la losa)
function regDrop(P){ return Math.max(0.1, Math.min(1.2, (P.cs && P.cs.regDrop) || 0.25)); }
function lampY(P, p){ // altura del plafón donde va la lámpara (en la ceja del cajillo va más abajo)
  var pi = partInfo(P); if (pi) return pip(p, pi.A) ? P.H - pi.drop : P.H;
  if (regOn(P)) return P.H - regDrop(P);
  if (P.cs.type !== 'cajillo') return P.H; var ip = offsetPoly(P.pts, P.cs.width);
  return ip && !pip(p, ip) ? P.H - P.cs.drop : P.H;
}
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
/* punto más holgado del cuarto (lejos de los muros): ahí se para la cámara de "Dentro"; en una L no cae en la esquina de adentro */
function deepInside(pts){
  if (pts.length < 3) return findInside(pts);
  var b = bbox(pts), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, best = null, bs = -1e9, n = pts.length;
  for (var i = 1; i < 30; i++) for (var j = 1; j < 30; j++){
    var p = {x: b.x0 + (b.x1 - b.x0) * i / 30, y: b.y0 + (b.y1 - b.y0) * j / 30};
    if (!pip(p, pts)) continue;
    var dm = 1e9;
    for (var k = 0; k < n; k++){ var a = pts[k], c = pts[(k + 1) % n], vx = c.x - a.x, vy = c.y - a.y, L2 = vx * vx + vy * vy || 1e-9, t = Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / L2)); dm = Math.min(dm, Math.hypot(p.x - a.x - vx * t, p.y - a.y - vy * t)); }
    var sc = Math.min(dm, 1.2) - 0.05 * Math.hypot(p.x - cx, p.y - cy);
    if (sc > bs){ bs = sc; best = p; }
  }
  return best || findInside(pts);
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
/* ---------- zonas de la remodelación: cortes a lo largo del cuarto; una zona omitida no se cotiza ---------- */
function zoneList(P){
  var Z = P.zones; if (!Z || !Z.cuts || !P.closed || P.pts.length < 3) return [];
  var b = bbox(P.pts), ax = Z.ax === 'y' ? 'y' : 'x', lo = ax === 'x' ? b.x0 : b.y0, hi = ax === 'x' ? b.x1 : b.y1, B = [lo].concat(Z.cuts.slice().sort(function(a, c){ return a - c; })).concat([hi]), out = [];
  var nrm = ax === 'x' ? {x: 1, y: 0} : {x: 0, y: 1}, O = {x: 0, y: 0};
  for (var i = 0; i < B.length - 1; i++){
    var p = clipHalf(P.pts, O, nrm, B[i], false); p = p && clipHalf(p, O, nrm, B[i + 1], true);
    out.push({i: i, n: (Z.names && Z.names[i]) || 'Zona ' + (i + 1), off: !!(Z.off && Z.off[i]), a: B[i], b: B[i + 1], poly: p, area: p ? polyArea(p) : 0});
  }
  return out;
}
function zoneOfPoint(P, p){ var L = zoneList(P); for (var i = 0; i < L.length; i++){ var v = P.zones.ax === 'y' ? p.y : p.x; if (v >= L[i].a - 1e-6 && v <= L[i].b + 1e-6) return L[i]; } return null; }
function zonesSplit(P, n){ // n zonas iguales a lo largo del lado largo
  if (n < 2){ P.zones = null; return; } var b = bbox(P.pts), ax = (b.x1 - b.x0) >= (b.y1 - b.y0) ? 'x' : 'y', lo = ax === 'x' ? b.x0 : b.y0, L = ax === 'x' ? b.x1 - b.x0 : b.y1 - b.y0, cuts = [];
  for (var i = 1; i < n; i++) cuts.push(Math.round((lo + L * i / n) * 100) / 100);
  P.zones = {ax: ax, cuts: cuts, names: [], off: []};
}
/* ---------- diseño por giro: propuesta de muros y muebles para un local vacío ---------- */
var GIROS = [['locales', 'Locales en renta'], ['oficina', 'Oficina'], ['lavanderia', 'Lavandería'], ['consultorio', 'Consultorio'], ['cafeteria', 'Cafetería']];
function giroLayout(P, giro){
  var b = bbox(P.pts), ax = (b.x1 - b.x0) >= (b.y1 - b.y0) ? 'x' : 'y', L = ax === 'x' ? b.x1 - b.x0 : b.y1 - b.y0, Wd = ax === 'x' ? b.y1 - b.y0 : b.x1 - b.x0, F = [], names = [], cuts = [];
  function W2(t, s){ return ax === 'x' ? {x: b.x0 + t, y: b.y0 + s} : {x: b.x0 + s, y: b.y0 + t}; }
  var dT = ax === 'x' ? {x: 1, y: 0} : {x: 0, y: 1}, dS = ax === 'x' ? {x: 0, y: 1} : {x: 1, y: 0};
  function rOf(d){ return Math.atan2(-d.y, d.x); }
  function wall(t, s, dir, gapFrom, gapW){ // muro que cruza el cuarto por (t,s) en la dirección dir; hueco de puerta opcional
    var c = W2(t, s), segs = clipLine(P.pts, c, dir, Math.max(L, Wd) + 1); if (!segs.length) return;
    var sg = segs.sort(function(a, z){ return Math.hypot(z[1].x - z[0].x, z[1].y - z[0].y) - Math.hypot(a[1].x - a[0].x, a[1].y - a[0].y); })[0], A = sg[0], B = sg[1], len = Math.hypot(B.x - A.x, B.y - A.y), pieces = [[0, len]];
    if (gapW){ var g0 = Math.max(0.1, Math.min(len - gapW - 0.1, gapFrom === 'end' ? len - gapW - 0.15 : 0.15)); pieces = [[0, g0], [g0 + gapW, len]]; }
    pieces.forEach(function(pc){ var l = pc[1] - pc[0]; if (l < 0.25) return; var m = (pc[0] + pc[1]) / 2; F.push({k: 'muro', x: A.x + dir.x * m, y: A.y + dir.y * m, r: rOf(dir), w: Math.round(l * 100) / 100, d: 0.09, canal: 6, h: P.H, giro: 1}); });
  }
  function put(k, t, s, along, o){ var c = W2(t, s), f = {k: k, x: c.x, y: c.y, r: along ? rOf(dT) : rOf(dS), giro: 1}; for (var kk in (o || {})) f[kk] = o[kk]; if (furnCorners(f).every(function(p){ return pip(p, P.pts); })) F.push(f); return f; }
  if (giro === 'locales'){
    var nL = Math.max(2, Math.min(4, Math.floor(L / 3.5)));
    for (var i = 1; i < nL; i++){ var tc = L * i / nL; wall(tc, Wd / 2, dS); cuts.push(tc); }
    for (i = 0; i < nL; i++){ var t0 = L * i / nL; names.push('Local ' + (i + 1)); if (Wd >= 4){ var bw = W2(t0 + 0.65, Wd - 1.5); F.push({k: 'muro', x: bw.x, y: bw.y, r: rOf(dT), w: 1.3, d: 0.09, canal: 6, h: P.H, giro: 1}); var bs = W2(t0 + 1.3, Wd - 0.375); F.push({k: 'muro', x: bs.x, y: bs.y, r: rOf(dS), w: 0.75, d: 0.09, canal: 6, h: P.H, giro: 1}); } }
  } else if (giro === 'oficina'){
    var tp = L >= 6 ? L - 3 : L * 0.55; wall(tp, Wd / 2, dS, 'end', 0.9); cuts.push(tp); names.push('Recepción y área abierta', 'Privado');
    put('escritorio', tp + (L - tp) / 2, 0.6, true); put('silla', tp + (L - tp) / 2, 1.3, true); put('librero', L - 0.25, Wd / 2, false);
    put('escritorio', 2.4, 0.5, true, {label: 'Recepción'});
    for (var tt = 3.2; tt < tp - 0.9; tt += 1.9) for (var ss = Wd * 0.45; ss < Wd - 0.6; ss += 1.7){ put('escritorio', tt, ss, true); put('silla', tt, ss + 0.65, true); }
  } else if (giro === 'lavanderia'){
    var tb = L - 1.8; wall(tb, Wd / 2, dS, 'end', 0.9); cuts.push(1.8, tb); names.push('Atención', 'Lavado', 'Bodega y máquinas');
    put('escritorio', 0.9, Wd / 2, false, {label: 'Mostrador', w: Math.min(2.4, Wd - 1)});
    for (var tl = 2.2, li = 0; tl < tb - 0.4; tl += 0.75, li++) put('objeto', tl, 0.4, true, {label: li % 2 ? 'Secadora' : 'Lavadora', w: 0.7, d: 0.7, h: 0.95});
    if (Wd > 3.2) put('mesa', (1.8 + tb) / 2, Wd * 0.62, true, {label: 'Mesa de doblado', w: Math.min(2.4, (tb - 1.8) * 0.5), d: 0.9});
  } else if (giro === 'consultorio'){
    var tr = Math.min(3, L * 0.33), tbn = L - 1.6; wall(tr, Wd / 2, dS, 'end', 0.9); wall(tbn, Wd / 2, dS, 'end', 0.8); cuts.push(tr, tbn); names.push('Recepción y espera', 'Consultorio', 'Baño');
    put('escritorio', tr - 0.6, Wd / 2, false, {label: 'Recepción'}); put('sofa', 1.0, 0.5, true, {label: 'Sala de espera'});
    put('escritorio', tr + 1.0, 0.5, true); put('silla', tr + 1.0, 1.15, true); put('objeto', (tr + tbn) / 2 + 0.5, Wd - 0.5, true, {label: 'Camilla', w: 1.9, d: 0.7, h: 0.75});
  } else if (giro === 'cafeteria'){
    var tk = L - 2.2; cuts.push(tk); names.push('Salón', 'Barra y cocina');
    put('escritorio', tk + 0.4, Wd / 2, false, {label: 'Barra', w: Math.min(Wd - 1.2, 3.5), d: 0.6, h: 1.05});
    for (var tm = 1.2; tm < tk - 0.8; tm += 1.9) for (var sm = 1.1; sm < Wd - 0.8; sm += 1.9) put('mesa', tm, sm, true, {label: 'Mesa', w: 0.9, d: 0.9});
  }
  return {furn: F, zones: cuts.length ? {ax: ax, cuts: cuts.map(function(t){ return Math.round(((ax === 'x' ? b.x0 : b.y0) + t) * 100) / 100; }), names: names, off: []} : null};
}
/* ---------- caras de muro: cada muro del cuarto se parte donde le llega una división, y cada división tiene sus dos caras (adentro y afuera del baño, etc.) ---------- */
function furnUid(f){ if (!f.uid) f.uid = 'f' + Math.random().toString(36).slice(2, 8); return f.uid; }
function modKey(f){ return f.uid || ('m' + (f.mt || '') + '@' + f.wall + '@' + Math.round((f.w || 0) * 100)); } /* clave del mueble que NO escribe nada en él (el panel guarda sus muebles con su propia llave) */
function divSeg(f){ var ux = Math.cos(f.r || 0), uy = -Math.sin(f.r || 0), L = f.w || 1; return {ux: ux, uy: uy, nx: -uy, ny: ux, L: L, d: f.d || 0.09, a: {x: f.x - ux * L / 2, y: f.y - uy * L / 2}, b: {x: f.x + ux * L / 2, y: f.y + uy * L / 2}}; }
function faceSegs(len, cuts){ cuts.sort(function(a, b){ return a[0] - b[0]; }); var S0 = [], cur = 0; cuts.forEach(function(c){ if (c[0] - cur > 0.12) S0.push([cur, c[0]]); cur = Math.max(cur, c[1]); }); if (len - cur > 0.12) S0.push([cur, len]); return S0.length ? S0 : [[0, len]]; }
function wallFaces(P, all){
  var n = P.pts.length, F = [], LET = 'abcdefghij', num = n;
  if (!P.closed || n < 3) return F;
  var DV = (P.furn || []).filter(function(f){ return f.k === 'muro' && (all || !f.demo) && (f.w || 0) > 0.05; });
  var FM = P.faceMat || {};
  function offZone(x, y){ var z = P.zones ? zoneOfPoint(P, {x: x, y: y}) : null; return !!(z && z.off); }
  for (var i = 0; i < n; i++){
    var e = edgeInfo(P.pts, i), cuts = [];
    DV.forEach(function(f){ var D = divSeg(f); if (Math.abs(D.ux * e.ux + D.uy * e.uy) > 0.5) return; // solo divisiones que llegan de frente al muro
      [D.a, D.b].forEach(function(E){ var t = (E.x - e.a.x) * e.ux + (E.y - e.a.y) * e.uy, dn = (E.x - e.a.x) * e.nx + (E.y - e.a.y) * e.ny; if (t > 0.05 && t < e.len - 0.05 && dn > -0.2 && dn < D.d / 2 + 0.2) cuts.push([t - D.d / 2, t + D.d / 2]); }); });
    var SG = faceSegs(e.len, cuts), split = SG.length > 1;
    SG.forEach(function(s, k){
      var key = split ? 'p' + i + '.' + k : 'p' + i, od = 0, len = s[1] - s[0], mx = e.a.x + e.ux * (s[0] + s[1]) / 2 + e.nx * 0.2, my = e.a.y + e.uy * (s[0] + s[1]) / 2 + e.ny * 0.2;
      P.ops.forEach(function(o){ if (o.wall === i && o.pos >= s[0] - 0.01 && o.pos <= s[1] + 0.01) od += o.w * o.h; });
      var off = offZone(mx, my), gross = len * P.H;
      F.push({key: key, kind: 'p', i: i, k: k, t0: s[0], t1: s[1], len: len, h: P.H, gross: gross, open: od, net: off ? 0 : Math.max(0, gross - od), off: off, split: split,
        label: 'M' + (i + 1) + (split ? LET[k] || k : ''), mat: (split && FM[key]) || P.walls[i] || 'pared_blanco'});
    });
  }
  DV.forEach(function(f){
    var D = divSeg(f), h = f.h || P.H, uidF = furnUid(f), fi = P.furn.indexOf(f);
    [1, -1].forEach(function(sd){
      var cuts = [];
      DV.forEach(function(g){ if (g === f) return; var G = divSeg(g); if (Math.abs(G.ux * D.ux + G.uy * D.uy) > 0.5) return;
        [G.a, G.b].forEach(function(E){ var t = (E.x - D.a.x) * D.ux + (E.y - D.a.y) * D.uy, dn = ((E.x - f.x) * D.nx + (E.y - f.y) * D.ny) * sd; if (t > 0.05 && t < D.L - 0.05 && dn > D.d / 2 - 0.08 && dn < D.d / 2 + 0.2) cuts.push([t - G.d / 2, t + G.d / 2]); }); });
      var SG = faceSegs(D.L, cuts);
      SG.forEach(function(s, k){
        var key = 'd' + uidF + (sd > 0 ? 'A' : 'B') + (SG.length > 1 ? k : ''), len = s[1] - s[0], tm = (s[0] + s[1]) / 2;
        var mx = D.a.x + D.ux * tm + D.nx * sd * (D.d / 2 + 0.2), my = D.a.y + D.uy * tm + D.ny * sd * (D.d / 2 + 0.2), out = !pip({x: mx, y: my}, P.pts), off = offZone(mx, my) || out;
        var opd = pasoOpen(f, s[0], s[1], h);
        num++; F.push({key: key, kind: 'd', fi: fi, uid: uidF, side: sd, k: k, t0: s[0], t1: s[1], len: len, h: h, gross: len * h, open: opd, net: off ? 0 : Math.max(0, len * h - opd), off: off, out: out, demo: !!f.demo,
          label: 'M' + num, mat: FM[key] || 'pared_blanco'});
      });
    });
  });
  return F;
}
/* clave de la cara seleccionada: muro partido {t:'wall', i, key} o lado de división {t:'face', key} */
function selKey(s){ return !s ? null : s.t === 'face' ? s.key : s.t === 'wall' ? (s.key || 'p' + s.i) : null; }
function faceMatSet(P, key, id){ var m = /^p(\d+)$/.exec(key); if (m){ P.walls[+m[1]] = id; return; } P.faceMat = Object.assign({}, P.faceMat || {}); P.faceMat[key] = id; }
/* lista para recorrer con Anterior / Siguiente: muros del cuarto (por tramos) y los dos lados de cada división */
function faceNav(P){ return wallFaces(P).filter(function(f){ return !f.out; }).map(function(f){ return f.kind === 'p' ? (f.split ? {t: 'wall', i: f.i, key: f.key} : {t: 'wall', i: f.i}) : {t: 'face', key: f.key}; }); }
/* nombre de la división para mostrar: lado de adentro / afuera del espacio más chico (baño, bodega) */
function faceSideName(P, f){
  if (f.kind !== 'd') return '';
  var F2 = P.furn[f.fi], D = divSeg(F2), tm = (f.t0 + f.t1) / 2, bx0 = D.a.x + D.ux * tm, by0 = D.a.y + D.uy * tm, best = [0, 0];
  [1, -1].forEach(function(sd, j){ var d = 0; for (var s = 0.1; s < 12; s += 0.1){ var x = bx0 + D.nx * sd * (D.d / 2 + s), y = by0 + D.ny * sd * (D.d / 2 + s); if (!pip({x: x, y: y}, P.pts)) break;
    var hitW = (P.furn || []).some(function(g){ if (g === F2 || g.k !== 'muro' || g.demo) return false; var G = divSeg(g), t = (x - G.a.x) * G.ux + (y - G.a.y) * G.uy, dn = (x - g.x) * G.nx + (y - g.y) * G.ny; return t > -0.05 && t < G.L + 0.05 && Math.abs(dn) < G.d / 2 + 0.05; });
    if (hitW) break; d = s; } best[j] = d; });
  var mine = f.side > 0 ? best[0] : best[1], other = f.side > 0 ? best[1] : best[0];
  return Math.abs(mine - other) < 0.3 ? 'lado ' + (f.side > 0 ? 1 : 2) : mine < other ? 'lado de adentro' : 'lado de afuera';
}
function faceByKey(P, key){ var L = wallFaces(P, true); for (var i = 0; i < L.length; i++) if (L[i].key === key) return L[i]; return null; }
/* punto (x,y) del plano tocado sobre un muro partido o una división → su cara */
function faceAt(P, s, x, y){
  if (!s) return null; var L = wallFaces(P);
  if (s.t === 'wall'){ var e = edgeInfo(P.pts, s.i), t = (x - e.a.x) * e.ux + (y - e.a.y) * e.uy, A = L.filter(function(f){ return f.kind === 'p' && f.i === s.i; }); if (A.length < 2) return null; return A.filter(function(f){ return t >= f.t0 - 0.1 && t <= f.t1 + 0.1; })[0] || A[0]; }
  if (s.t === 'furn'){ var f = P.furn[s.n]; if (!f || f.k !== 'muro') return null; var D = divSeg(f), sd = ((x - f.x) * D.nx + (y - f.y) * D.ny) >= 0 ? 1 : -1, t2 = (x - D.a.x) * D.ux + (y - D.a.y) * D.uy, uidF = furnUid(f);
    var B = L.filter(function(g){ return g.kind === 'd' && g.uid === uidF && g.side === sd; }); return B.filter(function(g){ return t2 >= g.t0 - 0.1 && t2 <= g.t1 + 0.1; })[0] || B[0] || null; }
  return null;
}
/* ---------- la ceja sobre un paso es parte del muro: muro + ceja + muro = una sola pieza con hueco (f.pasos [{t, w, h}], t medido desde la punta a del muro) ---------- */
function muroPasos(f){
  var L = f.w || 1, A = (f.pasos || []).map(function(p){ return {a0: Math.max(0, p.t - p.w / 2), a1: Math.min(L, p.t + p.w / 2), h: p.h}; }).filter(function(p){ return p.a1 - p.a0 > 0.02 && p.h > 0.05; }).sort(function(a, b){ return a.a0 - b.a0; }), R = [];
  A.forEach(function(p){ var l = R[R.length - 1]; if (l && p.a0 <= l.a1 + 0.01){ l.a1 = Math.max(l.a1, p.a1); l.h = Math.min(l.h, p.h); } else R.push(p); });
  return R;
}
function muroSpans(f){ var L = f.w || 1, S0 = [], cur = 0; muroPasos(f).forEach(function(p){ if (p.a0 - cur > 0.005) S0.push([cur, p.a0]); cur = p.a1; }); if (L - cur > 0.005) S0.push([cur, L]); return S0; }
function spanCorners(f, t0, t1){ var L = f.w || 1, hd = furnOf(f).d / 2, c = Math.cos(f.r || 0), s = Math.sin(f.r || 0); return [[t0 - L / 2, -hd], [t1 - L / 2, -hd], [t1 - L / 2, hd], [t0 - L / 2, hd]].map(function(q){ return {x: f.x + q[0] * c + q[1] * s, y: f.y - q[0] * s + q[1] * c}; }); }
function pasoOpen(f, t0, t1, h){ return muroPasos(f).reduce(function(a, p){ var o = Math.min(t1, p.a1) - Math.max(t0, p.a0); return a + (o > 0 ? o * Math.min(p.h, h || p.h) : 0); }, 0); }
/* contorno del muro con sus pasos (muescas desde el piso), en coordenadas (t, altura) */
function muroOutline(L, H, pas){
  var R = [], s = pas.map(function(p){ return {a0: Math.max(0, p.a0), a1: Math.min(L, p.a1), h: Math.min(p.h, H - 0.02)}; }).filter(function(p){ return p.a1 - p.a0 > 0.02; });
  if (!s.length || s[0].a0 > 0.001) R.push([0, 0]);
  s.forEach(function(p){ if (p.a0 > 0.001) R.push([p.a0, 0]); R.push([p.a0, p.h], [p.a1, p.h]); if (p.a1 < L - 0.001) R.push([p.a1, 0]); });
  if (!s.length || s[s.length - 1].a1 < L - 0.001) R.push([L, 0]);
  R.push([L, H], [0, H]); return R;
}
/* une cejas con sus muros y corrige descuadres de los muros divisorios del escaneo (giro casi a escuadra, puntas que no llegan o se pasan del muro) */
function mergeCejas(P){
  if (!P || !P.furn || !P.closed || !P.pts || P.pts.length < 3) return 0;
  var H = P.H || 2.6, cnt = 0, EDG = P.pts.map(function(p, i){ return edgeInfo(P.pts, i); });
  function aMod(r){ return ((r || 0) % Math.PI + Math.PI) % Math.PI; }
  function par(a, b){ var d = Math.abs(aMod(a.r) - aMod(b.r)); return Math.min(d, Math.PI - d) < 0.14; }
  function snapDir(ux, uy){ var best = null, bd = 0.105;
    EDG.forEach(function(e){ var cr = Math.abs(ux * e.uy - uy * e.ux), dt = ux * e.ux + uy * e.uy, d1 = Math.atan2(cr, Math.abs(dt)), d2 = Math.atan2(Math.abs(dt), cr);
      if (d1 < bd){ bd = d1; best = dt >= 0 ? {x: e.ux, y: e.uy} : {x: -e.ux, y: -e.uy}; }
      if (d2 < bd){ bd = d2; var px = -e.uy, py = e.ux; best = ux * px + uy * py >= 0 ? {x: px, y: py} : {x: -px, y: -py}; } });
    return best || {x: ux, y: uy}; }
  function snapEnds(f){
    var D = divSeg(f), sA = 0, sB = D.L, bA = 0.25, bB = 0.25;
    EDG.forEach(function(e){ var den = D.ux * e.nx + D.uy * e.ny; if (Math.abs(den) < 0.5) return;
      var s = -((D.a.x - e.a.x) * e.nx + (D.a.y - e.a.y) * e.ny) / den, hx = D.a.x + D.ux * s, hy = D.a.y + D.uy * s, te = (hx - e.a.x) * e.ux + (hy - e.a.y) * e.uy;
      if (te < -0.15 || te > e.len + 0.15) return;
      if (Math.abs(s) < bA){ bA = Math.abs(s); sA = s; } if (Math.abs(s - D.L) < bB){ bB = Math.abs(s - D.L); sB = s; } });
    // punta que llega a otro muro divisorio (en T): termina en la cara de ese muro, del lado donde está este
    (P.furn || []).forEach(function(g){ if (g === f || g.k !== 'muro' || g.demo) return; var G = divSeg(g), den = D.ux * G.nx + D.uy * G.ny; if (Math.abs(den) < 0.5) return;
      var mside = ((f.x - g.x) * G.nx + (f.y - g.y) * G.ny) >= 0 ? 1 : -1;
      var s = (mside * G.d / 2 - ((D.a.x - g.x) * G.nx + (D.a.y - g.y) * G.ny)) / den, hx = D.a.x + D.ux * s, hy = D.a.y + D.uy * s, tg = (hx - G.a.x) * G.ux + (hy - G.a.y) * G.uy;
      if (tg < -0.05 || tg > G.L + 0.05) return;
      if (Math.abs(s) < bA + 0.001 && Math.abs(s) < 0.25){ bA = Math.abs(s); sA = s; } if (Math.abs(s - D.L) < bB + 0.001 && Math.abs(s - D.L) < 0.25){ bB = Math.abs(s - D.L); sB = s; } });
    if (sB - sA < 0.2 || (Math.abs(sA) < 0.004 && Math.abs(sB - D.L) < 0.004)) return;
    var ax = D.a.x + D.ux * sA, ay = D.a.y + D.uy * sA, L = sB - sA;
    f.x = +(ax + D.ux * L / 2).toFixed(3); f.y = +(ay + D.uy * L / 2).toFixed(3); f.w = +L.toFixed(3);
    if (f.pasos) f.pasos = f.pasos.map(function(p){ return {t: +(p.t - sA).toFixed(3), w: p.w, h: p.h}; });
  }
  function square(f){ var D = divSeg(f), u = snapDir(D.ux, D.uy); f.r = Math.atan2(-u.y, u.x); }
  function rebuild(list, extra){
    var all = list.concat(extra), base = list.slice().sort(function(a, b){ return (b.w || 0) - (a.w || 0); })[0], big = base || all[0];
    var B = divSeg(big), u = snapDir(B.ux, B.uy), nx = -u.y, ny = u.x, sw = 0, so = 0, tmin = 1e9, tmax = -1e9, Hw = base ? base.h || H : H;
    all.forEach(function(g){ var w = g.w || 1; sw += w; so += (g.x * nx + g.y * ny) * w; var G = divSeg(g); [G.a, G.b].forEach(function(E){ var t = E.x * u.x + E.y * u.y; tmin = Math.min(tmin, t); tmax = Math.max(tmax, t); }); });
    var off = so / sw, L = tmax - tmin, ax = u.x * tmin + nx * off, ay = u.y * tmin + ny * off, pas = [];
    all.forEach(function(g){ var G = divSeg(g), ta = G.a.x * u.x + G.a.y * u.y - tmin, sg = G.ux * u.x + G.uy * u.y >= 0 ? 1 : -1;
      if (g.k === 'ceja') pas.push({t: +((g.x * u.x + g.y * u.y) - tmin).toFixed(3), w: g.w || 0.9, h: +Math.max(0.3, Hw - (g.h || 0.4)).toFixed(3)});
      else (g.pasos || []).forEach(function(p){ pas.push({t: +(ta + sg * p.t).toFixed(3), w: p.w, h: p.h}); }); });
    var nf = {k: 'muro', x: +(ax + u.x * L / 2).toFixed(3), y: +(ay + u.y * L / 2).toFixed(3), r: Math.atan2(-u.y, u.x), w: +L.toFixed(3), d: Math.max.apply(null, all.map(function(g){ return g.k === 'muro' ? g.d || 0.09 : 0; }).concat([base ? 0 : big.d || 0.12])), pasos: pas};
    if (base){ ['uid', 'canal', 'h', 'giro', 'auto'].forEach(function(k){ if (base[k] != null) nf[k] = base[k]; }); } else if (big.auto) nf.auto = 1;
    if (!base && extra.some(function(g){ return g.auto; })) nf.auto = 1;
    if (!nf.pasos.length) delete nf.pasos;
    return nf;
  }
  var F = P.furn;
  F.forEach(function(f){ if (f.k === 'muro' && f.auto && !f.demo){ square(f); snapEnds(f); } });
  for (var guard = 0; guard < 60; guard++){
    var c = F.filter(function(f){ return f.k === 'ceja' && !f.demo; })[0]; if (!c) break;
    var C = divSeg(c);
    var mateAt = function(E, not){ var best = null, bd = 0.35; F.forEach(function(g){ if (g === not || g.k !== 'muro' || g.demo || !par(g, c)) return; var po = Math.abs((g.x - c.x) * C.nx + (g.y - c.y) * C.ny); if (po > ((g.d || 0.1) + (c.d || 0.1)) / 2 + 0.12) return;
      var G = divSeg(g); [G.a, G.b].forEach(function(Q){ var d = Math.hypot(Q.x - E.x, Q.y - E.y); if (d < bd){ bd = d; best = g; } }); }); return best; };
    var mA = mateAt(C.a, null), mB = mateAt(C.b, mA), list = [mA, mB].filter(Boolean);
    var nf = rebuild(list, [c]);
    P.furn = F = F.filter(function(g){ return g !== c && list.indexOf(g) < 0; }); F.push(nf); snapEnds(nf); cnt++;
  }
  // muros en la misma línea que casi se tocan (escaneo cortado): una sola pieza
  for (var g2 = 0; g2 < 40; g2++){
    var pair = null;
    F.forEach(function(a){ if (pair || a.k !== 'muro' || !a.auto || a.demo) return; var A = divSeg(a);
      F.forEach(function(b){ if (pair || b === a || b.k !== 'muro' || !b.auto || b.demo || !par(a, b)) return; var po = Math.abs((b.x - a.x) * A.nx + (b.y - a.y) * A.ny); if (po > 0.08) return;
        var Bs = divSeg(b); [[A.a, Bs.a], [A.a, Bs.b], [A.b, Bs.a], [A.b, Bs.b]].forEach(function(q){ if (Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) < 0.15) pair = [a, b]; }); }); });
    if (!pair) break;
    var nm = rebuild(pair, []); P.furn = F = F.filter(function(g){ return pair.indexOf(g) < 0; }); F.push(nm); snapEnds(nm); cnt++;
  }
  F.forEach(function(f){ if (f.k === 'muro' && f.auto && !f.demo) snapEnds(f); });
  return cnt;
}
function quantities(P){
  var n = P.pts.length, q = {area: 0, perim: 0, walls: [], floor: P.floor, ceil: P.ceil, opsArea: 0, cajillo: null};
  if (!P.closed || n < 3) return q;
  q.area = polyArea(P.pts); q.perim = perim(P.pts);
  q.areaOff = zoneList(P).reduce(function(a, z){ return a + (z.off ? z.area : 0); }, 0);
  for (var i = 0; i < n; i++){
    var e = edgeInfo(P.pts, i), gross = e.len * P.H, od = 0, zo = P.zones ? zoneOfPoint(P, {x: e.mx, y: e.my}) : null;
    P.ops.forEach(function(o){ if (o.wall === i) od += o.w * o.h; });
    q.opsArea += od;
    q.walls.push({i: i, len: e.len, gross: gross, open: od, net: zo && zo.off ? 0 : gross - od, off: !!(zo && zo.off), mat: P.walls[i] || 'pared_blanco'});
  }
  q.faces = wallFaces(P);
  if (P.cs.type === 'cajillo'){
    var ip = offsetPoly(P.pts, P.cs.width);
    if (ip) q.cajillo = {ml: perim(ip), band: q.area - polyArea(ip), inner: polyArea(ip), drop: P.cs.drop};
  }
  return q;
}

/* ---------- ¿qué trabajos van en la obra? (lo usan la app y el panel, 11-dic-2026) ----------
   Un grupo de material solo va si en el diseño se cambió algo de ese trabajo y no quedó en No en
   "¿Qué trabajos se van a hacer?" (P.works). Así el piso o el plafón que no se tocan no salen en el
   material ni en los trabajos del panel. */
var OBRA_GW = {'Demolición': ['demo'], 'Muros nuevos': ['muros'], 'Plafón': ['plafon'], 'Piso': ['piso'], 'Revestimiento': ['revest', 'plafon'] /* el Panel PVC o lambrín del plafón también va aquí */, 'Columnas y trabes': ['forro', 'revest', 'muroacab'],
  'Pintura': ['muroacab', 'plafon', 'muros'], 'Iluminación': ['ilum', 'spk'], 'Instalación eléctrica': ['elec'], 'Conexión eléctrica': ['elec']};
function obraWorkKeys(P, q){ /* {clave: true si se hace, false si quedó en No}; sin clave = no se movió en el diseño */
  var K = {}, cs = P.cs || {}, F = P.furn || []; q = q || quantities(P);
  function add(k){ K[k] = !(P.works && P.works[k] === false); }
  if (F.some(function(f){ return f.k === 'muro' && f.demo; })) add('demo');
  if (F.some(function(f){ return f.k === 'muro' && !f.auto; })) add('muros');
  if (surfTouched(P, {t: 'ceil'}) || regOn(P) || cs.type !== 'liso') add('plafon');
  /* 11-dic-2026 · el acabado de muros va en dos: 'revest' (placa PVC, lambrín, panel…) y 'muroacab' (pintura).
     Un No viejo en 'muroacab' («Acabado de muros») solo apaga la pintura: nunca quita un revestimiento que sí se hace. */
  (q.faces || []).forEach(function(w){ if (w.out || !surfTouched(P, w.kind === 'p' && !w.split ? {t: 'wall', i: w.i} : {t: 'face', key: w.key})) return; add(caraPintura(w) ? 'muroacab' : 'revest'); });
  if (F.some(function(f){ return (f.k === 'columna' || f.k === 'trabe') && !f.auto; })) add('forro'); /* forro nuevo de columna o trabe puesto a mano */
  if (surfTouched(P, {t: 'floor'})) add('piso');
  F.forEach(function(f){ if (f.k === 'mod' && !f.exist) add('mod' + modKey(f)); });
  if (lightCircuits(P).length) add('ilum');
  if ((P.elec || []).length) add('elec');
  if (cs.spk) add('spk');
  return K;
}
function faceEnObra(P, w, K){ /* cara de muro que lleva material: se cambió su acabado, o es de un muro nuevo */
  var f = w.kind === 'd' ? (P.furn || []).filter(function(x){ return x.uid === w.uid; })[0] : null;
  if (f && f.k === 'muro' && !f.auto) return !!K.muros;
  return !!(caraPintura(w) ? K.muroacab : K.revest) && surfTouched(P, w.kind === 'p' && !w.split ? {t: 'wall', i: w.i} : {t: 'face', key: w.key});
}
function caraPintura(w){ var m = libGet(w.mat) || libGet('pared_blanco'); return m.sys === 'paint'; } /* misma regla que el cálculo de material */
function obraGrupoVa(g, K){ var ks = OBRA_GW[g]; return !ks || ks.some(function(k){ return K[k]; }); }

/* ---------- cálculo de material (cantidades, sin precios) ---------- */
function materials(P){
  var q = quantities(P), R = [], i;
  if (!P.closed) return R;
  var K = obraWorkKeys(P, q); /* qué trabajos van en la obra */
  var SHEET = 1.22 * 2.44, STOCK = 3.05, area = Math.max(0, q.area - (q.areaOff || 0)), per = q.perim;
  function row(g, c, qty, u, nota){ R.push({g: g, c: c, q: qty, u: u, n: nota || ''}); }
  var plafArea = area + (q.cajillo ? q.cajillo.ml * P.cs.drop : 0);
  // plafón: sistema de tablaroca
  var REG = regOn(P);
  if (REG){ /* plafón registrable: retícula de 61 cm, placas, tes, ángulo perimetral y colgantes */
    var rb = +(P.cs || {}).regSize === 122, rm = libGet(P.ceil), rD = regDrop(P), nCol = Math.ceil(area / 1.49);
    row('Plafón', rm.n + (rb ? ' 61 × 122' : ' 61 × 61'), Math.ceil(area / (rb ? 0.7442 : 0.3721) * 1.05), 'placas', area.toFixed(1) + ' m² + 5% de cortes');
    row('Plafón', 'Te principal 3.66 m (cada 1.22 m)', Math.ceil(area / 1.22 * 1.05 / 3.66), 'piezas', fmt0(area / 1.22) + ' ml');
    row('Plafón', 'Te secundaria 1.22 m (cada 61 cm)', Math.ceil(area / 0.61 / 1.22 * 1.05), 'piezas');
    if (!rb) row('Plafón', 'Te secundaria 0.61 m', Math.ceil(area / 1.22 / 0.61 * 1.05), 'piezas', 'cierra los cuadros de 61 × 61');
    row('Plafón', 'Ángulo perimetral 3.05 m', Math.ceil(per * 1.05 / STOCK), 'piezas', fmt0(per) + ' ml');
    row('Plafón', 'Colgante: alambre galvanizado cal. 12 con taquete', nCol, 'pzas', 'uno cada 1.22 m sobre la te principal, ' + Math.round((rD + 0.3) * 100) + ' cm cada uno');
  }
  var lisoPz = Math.ceil(plafArea / 0.61 * 1.10 / STOCK), canPz = Math.ceil(plafArea / 1.22 * 1.10 / STOCK), angMl = per + (q.cajillo ? q.cajillo.ml * 2 : 0);
  if (!REG){
  row('Plafón', 'Panel Light 1.22 × 2.44', Math.ceil(plafArea * 1.10 / SHEET), 'hojas', plafArea.toFixed(1) + ' m² + 10% de desperdicio');
  row('Plafón', 'Listón 3.05 m (cada 61 cm)', lisoPz, 'piezas');
  row('Plafón', 'Canaleta de carga 3.05 m (cada 1.22 m)', canPz, 'piezas');
  row('Plafón', 'Ángulo perimetral 3.05 m', Math.ceil(angMl * 1.05 / STOCK), 'piezas', fmt0(angMl) + ' ml' + (q.cajillo ? ' incluye cajillo' : ''));
  row('Plafón', 'Tornillo para tablaroca', Math.ceil(plafArea * 25), 'piezas', '25 por m²');
  row('Plafón', 'Cinta para juntas (rollo de 75 m)', Math.ceil(plafArea * 1.5 / 75), 'rollos');
  row('Plafón', 'Pasta Ready Mix (caja de 12 kg)', Math.ceil(plafArea * 0.8 / 12), 'cajas', fmt0(plafArea * 0.8) + ' kg');
  }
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
  (P.furn || []).forEach(function(f){ // muros divisorios y cejas ya existen: se pintan por las dos caras
    var it = furnOf(f);
    if (f.k === 'ceja') paintM2 += (2 * (f.h || it.h) + it.d) * it.w;
    if (f.k === 'muro' && !f.demo) muroPasos(f).forEach(function(p){ paintM2 += ((p.a1 - p.a0) + 2 * p.h) * it.d; }); /* boquilla del paso: mochetas y fondo de la ceja */
  });
  var wpcM2 = 0, microM2 = 0;
  var cuadM2 = 0, demoM2 = 0;
  (q.faces || []).forEach(function(w){ if (!faceEnObra(P, w, K)) return; /* muro que no se toca o quedó en No: no lleva material */
    var m = libGet(w.mat) || libGet('pared_blanco'); if (m.sys === 'paint') paintM2 += w.net; else if (m.sys === 'lambrin') slatM2 += w.net; else if (m.sys === 'wpc') wpcM2 += w.net; else if (m.sys === 'micro') microM2 += w.net; else if (m.sys === 'cuad') cuadM2 += w.net; else plateM2 += w.net; });
  (P.furn || []).forEach(function(f){ if (f.k === 'muro' && f.demo) demoM2 += (f.w || 0) * (f.h || P.H); });
  if (demoM2 > 0.05) row('Demolición', 'Demoler muro divisorio y retirar escombro', +demoM2.toFixed(1), 'm²', (P.furn || []).filter(function(f){ return f.k === 'muro' && f.demo; }).length + ' muro(s); resanar piso, muros y plafón donde estaba');
  if (cuadM2 > 0.05) row('Revestimiento', 'Panel cuadriculado (industrial / oficina)', +(cuadM2 * 1.10).toFixed(1), 'm²', cuadM2.toFixed(1) + ' m² + 10% de desperdicio');
  var cm = libGet(P.ceil) || libGet('plafon_blanco'); if (!K.plafon){ /* plafón sin tocar o en No: sin material */ } else if (cm.sys === 'paint') paintM2 += plafArea; else if (cm.sys === 'wpc') wpcM2 += area; else if (cm.sys !== 'reg') slatM2 += area;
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
  // iluminación y servicios especiales del plafón
  var cs = P.cs || {};
  if (lampsOn(P)){ var nl = lampsOf(P).filter(function(p){ var z = P.zones ? zoneOfPoint(P, p) : null; return !(z && z.off); }).length; /* las de zonas que no entran no se cotizan */ if (nl) row('Iluminación', (regOn(P) ? 'Panel LED 61 × 61 para plafón registrable, ' : 'Lámpara empotrable LED ') + (({frio: 'luz fría 6500 K', calido: 'luz cálida 3000 K', cct: 'de 3 tonos (3000/4000/6500 K)'})[cs.temp] || 'luz neutra 4000 K'), nl, 'pzas'); }
  var ledMl = 0; if (cs.type === 'cajillo' && cs.led && q.cajillo) ledMl += q.cajillo.ml * (cs.ledPos === 'ambos' ? 2 : 1); if (cs.ledLiso) ledMl += per;
  if (ledMl > 0.1) row('Iluminación', 'Tira LED ' + ((typeof LED_COLS !== 'undefined' && (LED_COLS.filter(function(c){ return c[0] === (cs.ledCol || 'calido'); })[0] || [])[1]) || '').toLowerCase() + (cs.ledCol === 'rgb' ? ' con controlador' : ''), Math.ceil(ledMl * 1.05), 'ml', fmt0(ledMl) + ' ml + 5%');
  var pl = profLen(P); if (pl > 0.1) row('Iluminación', 'Perfil LED de aluminio empotrado con difusor', Math.ceil(pl * 1.05), 'ml', fmt0(pl) + ' ml');
  var wl = 0; (P.wled || []).forEach(function(k, i){ if (!k || i >= P.pts.length) return; var e = edgeInfo(P.pts, i); wl += k === 'h' ? e.len : Math.max(1, Math.floor(e.len / 0.8)) * (P.H - 0.2); }); if (wl > 0.1) row('Iluminación', 'Perfil LED en muros', Math.ceil(wl * 1.05), 'ml');
  if (cs.stars) row('Plafón', 'Cielo estrellado de fibra óptica', +(polyArea(ceilZone(P))).toFixed(1), 'm²', 'con generador de luz');
  if (cs.spk) row('Plafón', 'Bocina empotrable de plafón' + (cs.spkAt === 'cajillo' && cs.type === 'cajillo' ? ' (en el cajillo)' : ''), cs.spk, 'pzas', 'con amplificador');
  var pi = partInfo(P); if (pi) row('Plafón', 'Plafón parcial (cierre vertical)', +pi.cut.reduce(function(a, s){ return a + Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y); }, 0).toFixed(1), 'ml', 'plafón ' + fmt0(polyArea(pi.A)) + ' m², losa a la vista ' + fmt0(polyArea(pi.B)) + ' m²');
  (P.furn || []).forEach(function(f){ if (f.k !== 'mod' || f.exist) return; var ma = modArea(f), nmf = (f.label || 'Mueble') + ' ' + fmt0(f.w) + ' × ' + fmt0(f.h) + ' m';
    if (ma.tabla){ row('Muebles a la medida', nmf + ': tablaroca', ma.hojas, 'hojas', fmt0(ma.m2) + ' m², muros de ' + Math.round(ma.td * 100) + ' cm'); row('Muebles a la medida', nmf + ': canal y poste de ' + canalN(ma.canal), Math.ceil(ma.canalMl * 1.05 / STOCK), 'piezas', fmt0(ma.canalMl) + ' ml'); row('Muebles a la medida', nmf + ': esquinero', Math.ceil(ma.esq * 1.05 / STOCK), 'piezas', fmt0(ma.esq) + ' ml');
      var AC = modAcab(f), NV = nivelOf(AC.nivel), sup = ma.m2; /* superficie a recubrir: las caras de tablaroca del mueble */
      if (AC.acab === 'pintura'){ if (NV[3]) row('Muebles a la medida', nmf + ': pasta y cinta (' + NV[1].toLowerCase() + ')', Math.ceil(sup * NV[3]), 'kg', Math.ceil(sup * NV[4]) + ' ml de cinta'); var Lm = sup * 2 / 10; row('Muebles a la medida', nmf + ': pintura vinílica 2 manos (' + ((MODFIN.filter(function(c){ return c[0] === f.fin; })[0] || ['', 'blanco'])[1]).toLowerCase() + ')', Math.ceil(Lm), 'litros', fmt0(sup) + ' m² más sellador'); }
      else { var am = libGet(AC.id) || {n: 'Recubrimiento'}; if (AC.acab === 'placa') row('Muebles a la medida', nmf + ': ' + am.n + ' para recubrir', Math.ceil(sup * 1.12 / SHEET), 'hojas', fmt0(sup) + ' m² + 12%'); else row('Muebles a la medida', nmf + ': ' + am.n + ' para recubrir', +(sup * 1.12).toFixed(1), 'm²', fmt0(sup) + ' m² + 12%'); }
      if (AC.fondo){ var fo = libGet(AC.fondo), fa = f.w * f.h; row('Muebles a la medida', nmf + ': ' + fo.n + ' al fondo', fo.sys === 'placa' ? Math.ceil(fa * 1.1 / SHEET) : +(fa * 1.1).toFixed(1), fo.sys === 'placa' ? 'hojas' : 'm²', fmt0(fa) + ' m² del muro de atrás'); } }
    var ex = modExt(f), EX = 'Proveedor externo';
    if (ex.mel) row(EX, nmf + ': cuerpo de melamina 18 mm', ex.mel, 'hojas', fmt0(ex.melM2) + ' m², ' + (f.mods || []).length + ' módulos');
    if (ex.pue) row(EX, nmf + ': puertas ' + ex.pueT, ex.pue, 'pzas', 'hojas de puerta con herrajes');
    if (ex.caj) row(EX, nmf + ': cajones con correderas', ex.caj, 'pzas');
    var cj = modCjl(f, P.H); if (cj){ row('Muebles a la medida', nmf + ': cajillo de tablaroca arriba', cj.hojas, 'hojas', fmt0(cj.m2) + ' m², ' + Math.round(cj.h * 100) + ' cm del mueble al techo'); row('Muebles a la medida', nmf + ': canal y poste del cajillo', Math.ceil(cj.canalMl * 1.05 / STOCK), 'piezas', fmt0(cj.canalMl) + ' ml'); }
    var lm = modLedMl(f); if (lm.ml > 0.1){ var lcn = typeof LED_COLS !== 'undefined' ? ((LED_COLS.filter(function(c){ return c[0] === (f.q.ledCol || 'calido'); })[0] || [0, ''])[1]) : ''; row('Iluminación', nmf + ': tira LED' + (lcn ? ' ' + lcn.toLowerCase() : '') + ' (' + lm.keys.map(function(k){ return MODLEDN[k] + ' ' + fmt0(lm.by[k]) + ' m'; }).join(', ') + ')', Math.ceil(lm.ml * 1.05), 'ml', 'con perfil de aluminio y difusor'); row('Iluminación', nmf + ': fuente de 12 V para la tira LED', Math.max(1, Math.ceil(lm.ml / 10)), 'pzas', 'una por cada 10 m de tira'); } });
  // muros nuevos de tablaroca, separados por canal: canal arriba y abajo, poste cada 61 cm
  var MW = {}; (P.furn || []).forEach(function(f){ if (f.k !== 'muro' || f.auto) return; var c = f.canal || canalOfD(f.d || 0.09), L = f.w || 2, h = f.h || P.H, m = MW[c] = MW[c] || {a: 0, can: 0, pos: 0, n: 0, pasta: 0, cinta: 0, nv: {}}; m.a += L * h - pasoOpen(f, 0, L, h); var NVm = nivelOf(f.nivel); m.pasta += (L * h - pasoOpen(f, 0, L, h)) * 2 * NVm[3]; m.cinta += (L * h) * 2 * NVm[4]; m.nv[NVm[1].toLowerCase()] = 1; m.can += 2 * L; m.pos += (Math.ceil(L / 0.61) + 1) * Math.ceil(h / STOCK); m.n++; });
  Object.keys(MW).forEach(function(c){ var m = MW[c], tag = 'muro de ' + Math.round(canalT(c) * 100) + ' cm (canal ' + canalN(c) + ')'; row('Muros nuevos', 'Tablaroca 2 caras, ' + tag, Math.ceil(m.a * 2 * 1.1 / SHEET), 'hojas', fmt0(m.a) + ' m² de muro, ' + m.n + ' muro' + (m.n > 1 ? 's' : '')); row('Muros nuevos', 'Canal ' + canalN(c) + ' de 3.05 m', Math.ceil(m.can * 1.05 / STOCK), 'piezas', fmt0(m.can) + ' ml'); row('Muros nuevos', 'Poste ' + canalN(c) + ' de 3.05 m', m.pos, 'piezas', 'uno cada 61 cm'); if (m.pasta > 0.05) row('Muros nuevos', 'Pasta y cinta para juntas (' + Object.keys(m.nv).join(', ') + ')', Math.ceil(m.pasta), 'kg', Math.ceil(m.cinta) + ' ml de cinta'); });
  if (q.areaOff > 0.05) row('Zonas', 'Área que no entra en la obra', +q.areaOff.toFixed(1), 'm²', zoneList(P).filter(function(z){ return z.off; }).map(function(z){ return z.n; }).join(', '));
  if (typeof elecMaterials === 'function') elecMaterials(P, row); /* apagadores, contactos, cable y tubo (obra.js) */
  return R.filter(/* fuera lo que no se toca o quedó en No */function(r){ return obraGrupoVa(r.g, K); });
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
  // muebles altos pegados al muro (clósets y repisas de tablaroca): se juntan en un clóset existente por muro
  var BX = [], objs = [];
  (J.objects || []).forEach(function(o){ if (o.cat !== 'storage' || !(o.w > 0.1)) { objs.push(o); return; } var q = toPlan(o.cx, o.cz); BX.push({x: q.x, y: q.y, w: o.w, d: o.d, h: o.h, o: o}); });
  var CB = closetsFromBoxes(P, BX); CB.closets.forEach(function(f){ P.furn.push(f); notes.closets = (notes.closets || 0) + 1; });
  CB.rest.forEach(function(b){ objs.push(b.o); });
  objs.forEach(function(o){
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
/* ---------- unir escaneo rápido (RoomPlan) con la malla: se acomoda la planta rápida sobre la de la malla
   (giros de 90° + corrimiento) y se toman sus puertas y ventanas, que RoomPlan mide mejor ---------- */
function quickAlign(A, B){ // transforma B (rápido) sobre A (malla): {k, tx, ty, score}
  var bA = bbox(A), samp = [], x, y, st = Math.max(0.08, Math.sqrt(polyArea(B)) / 30), bB = bbox(B);
  for (x = bB.x0 + st / 2; x < bB.x1; x += st) for (y = bB.y0 + st / 2; y < bB.y1; y += st) if (pip({x: x, y: y}, B)) samp.push({x: x, y: y});
  var aA = polyArea(A), aB = polyArea(B), best = null;
  function rot(p, k){ return k === 0 ? {x: p.x, y: p.y} : k === 1 ? {x: -p.y, y: p.x} : k === 2 ? {x: -p.x, y: -p.y} : {x: p.y, y: -p.x}; }
  function score(R, tx, ty){ var c = 0; for (var i = 0; i < R.length; i++) if (pip({x: R[i].x + tx, y: R[i].y + ty}, A)) c++; var inter = c / R.length * aB; return inter / (aA + aB - inter); }
  for (var k = 0; k < 4; k++){
    var R = samp.map(function(p){ return rot(p, k); }), rb = bbox(B.map(function(p){ return rot(p, k); }));
    var cx = (bA.x0 + bA.x1) / 2 - (rb.x0 + rb.x1) / 2, cy = (bA.y0 + bA.y1) / 2 - (rb.y0 + rb.y1) / 2, bt = {s: -1};
    [[cx, cy], [bA.x0 - rb.x0, bA.y0 - rb.y0], [bA.x1 - rb.x1, bA.y1 - rb.y1], [bA.x0 - rb.x0, bA.y1 - rb.y1], [bA.x1 - rb.x1, bA.y0 - rb.y0]].forEach(function(t0){
      var tx = t0[0], ty = t0[1], s = score(R, tx, ty);
      [0.2, 0.05, 0.02].forEach(function(sp){ var moved = true; while (moved){ moved = false; [[sp, 0], [-sp, 0], [0, sp], [0, -sp]].forEach(function(d){ var s2 = score(R, tx + d[0], ty + d[1]); if (s2 > s + 1e-9){ s = s2; tx += d[0]; ty += d[1]; moved = true; } }); } });
      if (s > bt.s) bt = {s: s, tx: tx, ty: ty};
    });
    if (!best || bt.s > best.score) best = {k: k, tx: bt.tx, ty: bt.ty, score: bt.s};
  }
  best.map = function(p){ var q = rot(p, best.k); return {x: q.x + best.tx, y: q.y + best.ty}; };
  return best;
}
function mergeQuickScan(P, R){ // P: cuarto con malla, R: cuarto del escaneo rápido. Cambia P.ops; regresa notas
  var al = quickAlign(P.pts, R.pts), N = {score: al.score, nuevas: 0, mejoradas: 0, fuera: 0};
  if (al.score < 0.6){ N.fail = true; return N; }
  var n = P.pts.length;
  R.ops.forEach(function(o){
    var e = edgeInfo(R.pts, o.wall), c = al.map({x: e.a.x + e.ux * o.pos, y: e.a.y + e.uy * o.pos}), du = al.map({x: e.a.x + e.ux * (o.pos + 1), y: e.a.y + e.uy * (o.pos + 1)});
    var ux = du.x - c.x, uy = du.y - c.y, best = -1, bd = 1e9, bp = 0;
    for (var i = 0; i < n; i++){ var f = edgeInfo(P.pts, i); if (Math.abs(f.ux * ux + f.uy * uy) < 0.9) continue; var t = (c.x - f.a.x) * f.ux + (c.y - f.a.y) * f.uy, d = Math.abs((c.x - f.a.x) * f.nx + (c.y - f.a.y) * f.ny); if (t > -0.1 && t < f.len + 0.1 && d < bd){ bd = d; best = i; bp = t; } }
    if (best < 0 || bd > 0.4){ N.fuera++; return; }
    var no = {wall: best, pos: Math.round(bp * 100) / 100, w: o.w, h: o.h, sill: o.sill, type: o.type, qs: 1};
    var old = P.ops.filter(function(p){ return p.wall === best && Math.abs(p.pos - bp) < (p.w + o.w) / 2; });
    if (old.length){ var k = P.ops.indexOf(old[0]); if (old[0].vano) no.vano = 1; P.ops[k] = no; for (var j = 1; j < old.length; j++) P.ops.splice(P.ops.indexOf(old[j]), 1); N.mejoradas++; }
    else { P.ops.push(no); N.nuevas++; }
  });
  clampOps(P); return N;
}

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
  var fp = null; try { fp = meshFootprint(pos, idx, cls, floorY, ceilY); } catch (e) { fp = null; }
  if (!fp) fp = footprintFromPoints(pts, {R: 2, minEdge: 0.12, tol: 0.08});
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

/* ================= PLANTA DESDE LA MALLA (varios cuartos, forma en L, muros divisorios) =================
   Se trabaja en una cuadrícula de 5 cm girada con los muros. El contorno sale del piso + muros + objetos que vio
   el escaneo, y siempre es ortogonal (L, U, T…): ya no cae al rectángulo envolvente. */
function domYawWalls(pos, idx, cls){
  var H = new Float32Array(90), nf = cls.length, f;
  for (f = 0; f < nf; f++){ if (cls[f] !== 1) continue;
    var a = idx[3 * f] * 3, b = idx[3 * f + 1] * 3, c = idx[3 * f + 2] * 3;
    var ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, ar = Math.sqrt(nx * nx + ny * ny + nz * nz); if (ar < 1e-9 || Math.abs(ny) / ar > 0.3) continue;
    var t = Math.atan2(nz, nx) * 180 / Math.PI; t = ((t % 90) + 90) % 90; H[Math.floor(t) % 90] += ar; }
  var best = 0, bv = -1, i; for (i = 0; i < 90; i++){ var s = H[i] + 0.5 * (H[(i + 1) % 90] + H[(i + 89) % 90]); if (s > bv){ bv = s; best = i; } }
  // afinar con el promedio ponderado alrededor del pico
  var sw = 0, sa = 0; for (i = -2; i <= 2; i++){ var k = (best + i + 90) % 90; sw += H[k]; sa += H[k] * (best + i + 0.5); }
  return (sw > 0 ? sa / sw : best + 0.5) * Math.PI / 180;
}
function planGrid(pos, idx, cls, fy, cyy, th){
  var ct = Math.cos(-th), sn = Math.sin(-th), nf = cls.length, f, k, c = 0.05, P = [], x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  // tipo: 1 piso, 2 muro (banda media), 3 muro alto (para cejas), 4 objeto, 5 puerta/ventana
  for (f = 0; f < nf; f++){
    var cl = cls[f]; if (cl === 3) continue;
    for (k = 0; k < 4; k++){
      var x, y, z;
      if (k < 3){ var v = idx[3 * f + k] * 3; x = pos[v]; y = pos[v + 1]; z = pos[v + 2]; }
      else { var a = idx[3 * f] * 3, b = idx[3 * f + 1] * 3, d = idx[3 * f + 2] * 3; x = (pos[a] + pos[b] + pos[d]) / 3; y = (pos[a + 1] + pos[b + 1] + pos[d + 1]) / 3; z = (pos[a + 2] + pos[b + 2] + pos[d + 2]) / 3; }
      var t = 0;
      if (cl === 2){ if (Math.abs(y - fy) < 0.12) t = 1; }
      else if (cl === 1 || cl === 0){ if (y > fy + 0.3 && y < cyy - 0.3) t = cl === 1 ? 2 : 4; else if (cl === 1 && y >= cyy - 0.3 && y < cyy - 0.02) t = 3; else if (cl === 1 && y > fy + 0.05) t = 2; }
      else if (cl === 6 || cl === 7){ if (y > fy + 0.2 && y < cyy - 0.1) t = 5; }
      else if (y > fy + 0.05 && y < cyy - 0.3) t = 4;
      if (!t) continue;
      var px = x * ct - z * sn, pz = x * sn + z * ct; P.push(px, pz, y - fy, t);
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (pz < z0) z0 = pz; if (pz > z1) z1 = pz;
    }
  }
  if (!P.length || x1 - x0 > 60 || z1 - z0 > 60) return null;
  var PAD = 12, W = Math.ceil((x1 - x0) / c) + 2 * PAD, Hh = Math.ceil((z1 - z0) / c) + 2 * PAD;
  return {P: P, c: c, W: W, H: Hh, ox: x0 - PAD * c, oz: z0 - PAD * c, th: th};
}
function gMorph(G, src, r, erode){
  var W = G.W, H = G.H;
  function pass(s, horiz){
    var o = new Uint8Array(W * H), N1 = horiz ? W : H, N2 = horiz ? H : W, pre = new Int32Array(N1 + 1);
    for (var j = 0; j < N2; j++){
      for (var i = 0; i < N1; i++) pre[i + 1] = pre[i] + (s[horiz ? j * W + i : i * W + j] ? 1 : 0);
      for (i = 0; i < N1; i++){ var lo = Math.max(0, i - r), hi = Math.min(N1 - 1, i + r), n = pre[hi + 1] - pre[lo];
        if (erode ? n === hi - lo + 1 && hi - lo === 2 * r : n > 0) o[horiz ? j * W + i : i * W + j] = 1; }
    }
    return o;
  }
  return pass(pass(src, true), false);
}
function gFillOutside(G, wall){ // celdas alcanzables desde el borde sin cruzar "wall"
  var W = G.W, H = G.H, out = new Uint8Array(W * H), st = [], i;
  for (i = 0; i < W; i++){ st.push(i, (H - 1) * W + i); } for (i = 0; i < H; i++){ st.push(i * W, i * W + W - 1); }
  st = st.filter(function(q){ if (wall[q] || out[q]) return false; out[q] = 1; return true; });
  while (st.length){ var q = st.pop(), x = q % W, y = (q - x) / W;
    if (x > 0 && !out[q - 1] && !wall[q - 1]){ out[q - 1] = 1; st.push(q - 1); } if (x < W - 1 && !out[q + 1] && !wall[q + 1]){ out[q + 1] = 1; st.push(q + 1); }
    if (y > 0 && !out[q - W] && !wall[q - W]){ out[q - W] = 1; st.push(q - W); } if (y < H - 1 && !out[q + W] && !wall[q + W]){ out[q + W] = 1; st.push(q + W); } }
  return out;
}
function gLargest(G, m){
  var W = G.W, H = G.H, lab = new Int32Array(W * H), best = 0, bn = 0, cur = 0, i;
  for (i = 0; i < W * H; i++) if (m[i] && !lab[i]){ cur++; var n = 0, st = [i]; lab[i] = cur;
    while (st.length){ var q = st.pop(), x = q % W, y = (q - x) / W; n++;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){ var nx = x + d[0], ny = y + d[1], k = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && m[k] && !lab[k]){ lab[k] = cur; st.push(k); } }); }
    if (n > bn){ bn = n; best = cur; } }
  var o = new Uint8Array(W * H); for (i = 0; i < W * H; i++) o[i] = lab[i] === best && best ? 1 : 0; return {m: o, n: bn};
}
/* contorno ortogonal: quita escalones chicos uniendo las aristas paralelas vecinas */
function orthoSimplify(V, minEdge){
  var n = V.length, E = [], i;
  for (i = 0; i < n; i++){ var a = V[i], b = V[(i + 1) % n], h = Math.abs(a.y - b.y) < 1e-6; E.push({h: h, v: h ? a.y : a.x, w: Math.hypot(b.x - a.x, b.y - a.y)}); }
  // unir aristas consecutivas con la misma orientación
  var M = []; E.forEach(function(e){ var l = M[M.length - 1]; if (l && l.h === e.h){ l.v = (l.v * l.w + e.v * e.w) / (l.w + e.w || 1); l.w += e.w; } else M.push({h: e.h, v: e.v, w: e.w}); });
  while (M.length > 1 && M[0].h === M[M.length - 1].h){ var z = M.pop(); M[0].v = (M[0].v * M[0].w + z.v * z.w) / (M[0].w + z.w || 1); M[0].w += z.w; }
  function verts(){ var out = []; for (var k = 0; k < M.length; k++){ var p = M[(k + M.length - 1) % M.length], c = M[k]; out.push(c.h ? {x: p.v, y: c.v} : {x: c.v, y: p.v}); } return out; }
  function lens(){ var P = verts(); for (var k = 0; k < M.length; k++){ var a = P[k], b = P[(k + 1) % M.length]; M[k].w = Math.hypot(b.x - a.x, b.y - a.y); } }
  lens();
  for (var guard = 0; guard < 400 && M.length > 4; guard++){
    var mi = -1, mw = minEdge; for (i = 0; i < M.length; i++) if (M[i].w < mw){ mw = M[i].w; mi = i; }
    if (mi < 0) break;
    var L = M.length, a0 = (mi + L - 1) % L, b0 = (mi + 1) % L, A = M[a0], B = M[b0];
    A.v = (A.v * A.w + B.v * B.w) / (A.w + B.w || 1);
    var rm = [mi, b0].sort(function(x, y){ return y - x; }); rm.forEach(function(k){ M.splice(k, 1); });
    lens();
  }
  if (M.length < 4 || M.length % 2) return null;
  return verts();
}
/* salientes o entrantes chicos (≤1.8 m de ancho, ≤1.5 m de fondo) sin muro al fondo: es piso visto por una puerta
   o un rincón que no se escaneó. Se quitan y el muro queda derecho. */
function cutBumps(V, wallAt){
  for (var guard = 0; guard < 30 && V.length > 4; guard++){
    var n = V.length, done = false;
    for (var i = 0; i < n && !done; i++){
      var A = V[i], B = V[(i + 1) % n], Cq = V[(i + 2) % n], D = V[(i + 3) % n], E = V[(i + 4) % n], F = V[(i + 5) % n];
      var hAB = Math.abs(A.y - B.y) < 1e-6, hCD = Math.abs(Cq.y - D.y) < 1e-6, hEF = Math.abs(E.y - F.y) < 1e-6;
      if (hAB !== hCD || hAB !== hEF) continue;
      var line = hAB ? A.y : A.x, line2 = hEF ? E.y : E.x, far = hCD ? Cq.y : Cq.x;
      if (Math.abs(line - line2) > 0.08) continue;
      var depth = Math.abs(far - line), width = Math.hypot(D.x - Cq.x, D.y - Cq.y);
      if (depth < 0.08 || depth > 1.5 || width < 0.4 || width > 1.8) continue;
      // dirección: B->C y D->E opuestas (forma de U)
      var s1 = hAB ? Cq.y - B.y : Cq.x - B.x, s2 = hAB ? E.y - D.y : E.x - D.x; if (s1 * s2 >= 0) continue;
      var cov = 0, ns = 0, L = width, k;
      for (k = 0.1; k < L - 0.05; k += 0.05){ var t = k / L; ns++; if (wallAt(Cq.x + (D.x - Cq.x) * t, Cq.y + (D.y - Cq.y) * t)) cov++; }
      if (ns && cov / ns > 0.3) continue; // tiene muro al fondo: es un nicho real
      // A se queda; se quitan B, C, D, E; F se queda (A y F quedan alineados)
      var out = []; for (k = 0; k < n; k++){ var r = (k - (i + 1) + n) % n; if (r < 4) continue; out.push(V[k]); }
      if (hAB) out.forEach(function(p){ if (p === F) p.y = A.y; }); else out.forEach(function(p){ if (p === F) p.x = A.x; });
      // quitar vértices alineados que quedan
      var clean = []; for (k = 0; k < out.length; k++){ var p0 = out[(k + out.length - 1) % out.length], p1 = out[k], p2 = out[(k + 1) % out.length];
        var col = (Math.abs(p0.y - p1.y) < 1e-6 && Math.abs(p1.y - p2.y) < 1e-6) || (Math.abs(p0.x - p1.x) < 1e-6 && Math.abs(p1.x - p2.x) < 1e-6); if (!col) clean.push(p1); }
      if (clean.length >= 4){ V = clean; done = true; }
    }
    if (!done) break;
  }
  return V;
}
function meshFootprint(pos, idx, cls, fy, cyy){
  var th = domYawWalls(pos, idx, cls), G = planGrid(pos, idx, cls, fy, cyy, th); if (!G) return null;
  var W = G.W, H = G.H, P = G.P, c = G.c, occ = new Uint8Array(W * H), wal = new Uint8Array(W * H), i, nF = 0;
  for (i = 0; i < P.length; i += 4){ var gx = Math.floor((P[i] - G.ox) / c), gz = Math.floor((P[i + 1] - G.oz) / c), q = gz * W + gx; occ[q] = 1; if (P[i + 3] === 2 || P[i + 3] === 5) wal[q] = 1; if (P[i + 3] === 1) nF++; }
  if (nF < 100) return null;
  var cl = gMorph(G, gMorph(G, occ, 3, false), 3, true);          // cierra rendijas de 15 cm (grueso de muros divisorios)
  var out = gFillOutside(G, cl), inn = new Uint8Array(W * H);
  for (i = 0; i < W * H; i++) inn[i] = out[i] ? 0 : 1;                // huecos rellenos
  inn = gMorph(G, gMorph(G, inn, 5, true), 5, false);                 // quita salientes de menos de 50 cm (lo que se ve por puertas y ventanas)
  var big = gLargest(G, inn); if (big.n * c * c < 1.5) return null;
  var tr = traceMask(big.m, W, H); if (!tr || tr.length < 4) return null;
  var poly = tr.map(function(p){ return {x: G.ox + p.x * c, y: G.oz + p.y * c}; });
  var sp = orthoSimplify(poly, 0.22); if (!sp) return null;
  sp = cutBumps(sp, function(x, z){ // ¿hay muro cerca de este punto?
    var gx = Math.floor((x - G.ox) / c), gz = Math.floor((z - G.oz) / c);
    for (var a = -2; a <= 2; a++) for (var b = -2; b <= 2; b++){ var xx = gx + a, zz = gz + b; if (xx >= 0 && zz >= 0 && xx < W && zz < H && wal[zz * W + xx]) return true; }
    return false; });
  var inset = offsetPoly(sp, c / 2); if (inset) sp = inset;            // el contorno de celdas sobra media celda
  var bn = bbox(sp), fp = sp.map(function(p){ return {x: Math.round((p.x - bn.x0) * 100) / 100, y: Math.round((p.y - bn.y0) * 100) / 100}; });
  if (polyArea(fp) < 1) return null;
  fp.meta = {th: th, ox: bn.x0, oy: bn.y0};
  return fp;
}
/* muros divisorios, cejas sobre los pasos y vanos sin puerta, a partir de la malla y de la planta ya armada */
function meshPartitions(pos, idx, cls, info, pts){
  var m = info.fp.meta, fy = info.floorY, cyy = info.ceilY, G = planGrid(pos, idx, cls, fy, cyy, m.th); if (!G) return {furn: [], ops: []};
  var W = G.W, H = G.H, c = G.c, P = G.P, i, j;
  function toCell(px, pz){ return {x: Math.floor((px - G.ox) / c), y: Math.floor((pz - G.oz) / c)}; }
  function toPlanXY(gx, gy){ return {x: G.ox + (gx + 0.5) * c - m.ox, y: G.oz + (gy + 0.5) * c - m.oy}; }
  var wm = new Uint8Array(W * H), hiY = new Float32Array(W * H).fill(99), flo = new Uint8Array(W * H), loW = new Float32Array(W * H).fill(99), hiW = new Float32Array(W * H).fill(-1);
  for (i = 0; i < P.length; i += 4){ var g = toCell(P[i], P[i + 1]), q = g.y * W + g.x, t = P[i + 3], yy = P[i + 2];
    if (t === 2 || t === 3){
      if (yy < 1.6){ wm[q] = 1; if (yy < loW[q]) loW[q] = yy; }          // muro "de abajo": el que tapa el paso
      if (yy > hiW[q]) hiW[q] = yy;
      if (yy > 1.8 && yy < hiY[q]) hiY[q] = yy;                          // muro alto: ceja sobre un paso
    }
    else if (t === 1) flo[q] = 1; }
  function inside(gx, gy, mg){ var p = toPlanXY(gx, gy); return pip(p, pts) && distToPoly(p, pts) > mg; }
  // muros interiores: celdas de muro dentro de la planta, lejos del contorno
  var im = new Uint8Array(W * H);
  for (j = 0; j < H; j++) for (i = 0; i < W; i++){ var k = j * W + i; if (wm[k] && inside(i, j, 0.2)) im[k] = 1; }
  var furn = [], segs = [], cejas = [], HI_MIN = 0.6;
  function scan(horiz){
    var N1 = horiz ? W : H, N2 = horiz ? H : W, cov = new Int32Array(N2), work = im.slice(), a, b;
    function at(u, v){ return horiz ? v * W + u : u * W + v; } // u a lo largo del muro, v de lado
    for (var guard = 0; guard < 40; guard++){
      for (b = 0; b < N2; b++){ cov[b] = 0; for (a = 0; a < N1; a++) if (work[at(a, b)]) cov[b]++; }
      var bb = -1, bc = 9; for (b = 0; b < N2; b++) if (cov[b] > bc){ bc = cov[b]; bb = b; }
      if (bb < 0) break;
      var rows = []; for (b = Math.max(0, bb - 5); b <= Math.min(N2 - 1, bb + 5); b++) if (cov[b] >= bc * 0.3) rows.push(b);
      var r0 = rows[0], r1 = rows[rows.length - 1], un = new Uint8Array(N1), vmid = 0, vn = 0, ylo = 99, yhi = -1;
      for (b = r0; b <= r1; b++) for (a = 0; a < N1; a++){ var kk = at(a, b); if (work[kk]){ un[a] = 1; vmid += b; vn++; ylo = Math.min(ylo, loW[kk]); yhi = Math.max(yhi, hiW[kk]); } work[kk] = 0; }
      vmid = vmid / vn; var thick = Math.max(0.08, Math.min(0.25, (r1 - r0) * c));
      if (r1 - r0 < 1) thick = 0.12;
      if (r1 - r0 >= 1) vmid = (r0 + r1) / 2; // centro entre las dos caras
      // tramos con huecos de hasta 15 cm unidos
      var runs = [], s0 = -1, last = -9;
      for (a = 0; a < N1; a++){ if (!un[a]) continue; if (s0 < 0){ s0 = a; } else if (a - last > 3){ runs.push([s0, last]); s0 = a; } last = a; }
      if (s0 >= 0) runs.push([s0, last]);
      runs = runs.filter(function(r){ return (r[1] - r[0] + 1) * c >= 0.35; });
      if (!runs.length || yhi - ylo < 1.0) continue;
      // muro de verdad llega arriba: parte del tramo con muro alto (> 1.8 m); muebles, puertas abiertas y repisas no
      runs.forEach(function(r){ var ok = 0, vv = Math.round(vmid);
        for (var a2 = r[0]; a2 <= r[1]; a2++) for (var b2 = Math.max(0, vv - 3); b2 <= Math.min(N2 - 1, vv + 3); b2++){ if (hiW[at(a2, b2)] > 1.8){ ok++; break; } }
        r.hi = ok / (r[1] - r[0] + 1); });
      // alargar las puntas hasta el contorno, solo si el contorno queda a menos de 45 cm
      runs.forEach(function(r){
        [-1, 1].forEach(function(dir){
          var u = dir < 0 ? r[0] : r[1], v = Math.round(vmid);
          for (var d = 1; d <= 10; d++){ var uu = u + dir * d, p0 = horiz ? toPlanXY(uu, v) : toPlanXY(v, uu);
            if (!pip(p0, pts) || distToPoly(p0, pts) < 0.03){ if (dir < 0) r[0] = uu + 1; else r[1] = uu - 1; break; } }
        });
      });
      var lineSegs = runs.map(function(r){ return {horiz: horiz, a0: r[0], a1: r[1], v: vmid, t: thick, hi: r.hi}; });
      // pasos entre tramos: si el escaneo cruzó (hay piso) es un paso; muro alto encima = ceja
      for (var s = 0; s + 1 < lineSegs.length; s++){
        var A = lineSegs[s], B = lineSegs[s + 1], g0 = A.a1 + 1, g1 = B.a0 - 1, gw = (g1 - g0 + 1) * c;
        if (gw > 2.4) continue;
        var vv = Math.round(vmid), fl = 0, hv = [], cells = 0;
        for (a = g0; a <= g1; a++){ cells++; for (b = vv - 1; b <= vv + 1; b++){ var k2 = at(a, b); if (flo[k2]) { fl++; break; } }
          var mn2 = 99; for (b = vv - 3; b <= vv + 3; b++){ var k3 = at(a, b); if (hiY[k3] < mn2) mn2 = hiY[k3]; } if (mn2 < 99) hv.push(mn2); }
        if (gw < 0.55 || fl < cells * 0.4){ // no se cruzó: es muro que no se alcanzó a escanear, se une
          if (gw <= 1.5){ var la = A.a1 - A.a0 + 1, lb = B.a1 - B.a0 + 1; B.hi = (A.hi * la + B.hi * lb) / (la + lb); B.a0 = A.a0; A.dead = true; }
          continue;
        }
        A.doorR = B; B.doorL = A;
        if (hv.length >= cells * 0.4){ hv.sort(function(x, y){ return x - y; }); var bot = hv[Math.floor(hv.length * 0.2)], drop = (cyy - fy) - bot;
          if (drop > 0.05 && drop < (cyy - fy) - 1.7){ var mid = (g0 + g1) / 2, pc = horiz ? toPlanXY(mid, vmid) : toPlanXY(vmid, mid);
            cejas.push({A: A, B: B, f: {k: 'ceja', x: +pc.x.toFixed(3), y: +pc.y.toFixed(3), r: horiz ? 0 : -Math.PI / 2, w: Math.round(gw * 100) / 100, d: Math.round(thick * 100) / 100, h: Math.round(drop * 100) / 100, auto: 1}}); } }
      }
      lineSegs.forEach(function(sg){ if (!sg.dead) segs.push(sg); });
    }
  }
  scan(true); scan(false);
  meshPartitions.dbg = segs.map(function(sg){ return {horiz: sg.horiz, a0: sg.a0, a1: sg.a1, v: sg.v, hi: sg.hi}; });
  segs = segs.filter(function(sg){ return sg.hi >= HI_MIN; });
  segs.forEach(function(sg){ sg.door = (sg.doorR && segs.indexOf(sg.doorR) >= 0) || (sg.doorL && segs.indexOf(sg.doorL) >= 0); });
  // tramo corto atravesado por la punta de un muro perpendicular: es el remate de ese muro, no otro muro
  segs = segs.filter(function(sg){
    if ((sg.a1 - sg.a0 + 1) * c >= 0.7 || sg.door) return true;
    return !segs.some(function(o){
      if (o === sg || o.horiz === sg.horiz || (o.a1 - o.a0 + 1) <= (sg.a1 - sg.a0 + 1)) return false;
      var inner = o.v > sg.a0 + 2 && o.v < sg.a1 - 2, endNear = Math.min(Math.abs(o.a0 - sg.v), Math.abs(o.a1 - sg.v)) <= 3;
      return inner && endNear;
    });
  });
  cejas.forEach(function(q){ if (segs.indexOf(q.A) >= 0 && segs.indexOf(q.B) >= 0) furn.push(q.f); });
  // puntas que casi tocan un muro perpendicular se pegan a él (hasta 40 cm)
  segs.forEach(function(sg){
    segs.forEach(function(o){
      if (o.horiz === sg.horiz) return;
      if (sg.v < o.a0 - 2 || sg.v > o.a1 + 2) return;          // el otro muro pasa por esta línea
      var e0 = o.v - sg.a0, e1 = o.v - sg.a1;
      if (e0 < 0 && e0 > -9 && Math.abs(e0) < Math.abs(e1)) sg.a0 = Math.round(o.v); // punta inicial
      else if (e1 > 0 && e1 < 9) sg.a1 = Math.round(o.v);
      // esquina en L: la punta que se pasa del otro muro (hasta 30 cm) se recorta
      var oEnd = Math.min(Math.abs(o.a0 - sg.v), Math.abs(o.a1 - sg.v)) <= 6;
      if (oEnd && o.v > sg.a0 && o.v < sg.a1){
        var dA = o.v - sg.a0, dB = sg.a1 - o.v, keepA = sg.doorL && segs.indexOf(sg.doorL) >= 0, keepB = sg.doorR && segs.indexOf(sg.doorR) >= 0;
        if (dA <= 6 && !keepA && (dA < dB || keepB)) sg.a0 = Math.round(o.v);
        else if (dB <= 6 && !keepB && (dB < dA || keepA)) sg.a1 = Math.round(o.v);
      }
    });
  });
  // paso entre la punta de un muro y la pared de afuera (o otro muro): si se cruzó y hay muro alto encima, es ceja
  function cellK(horiz, u, v){ var gx = horiz ? u : v, gy = horiz ? v : u; return gx < 0 || gy < 0 || gx >= W || gy >= H ? -1 : gy * W + gx; }
  function hitsSeg(horiz, u, v){ return segs.some(function(o){ return o.horiz !== horiz && Math.abs(o.v - u) <= 2 && v >= o.a0 - 2 && v <= o.a1 + 2; }); }
  segs.forEach(function(sg){
    [-1, 1].forEach(function(dir){
      var u0 = dir < 0 ? sg.a0 : sg.a1, vv = Math.round(sg.v), d, end = 0;
      for (d = 1; d <= 34; d++){ var uu = u0 + dir * d, p0 = sg.horiz ? toPlanXY(uu, vv) : toPlanXY(vv, uu);
        if (segs.some(function(o){ return o !== sg && o.horiz === sg.horiz && Math.abs(o.v - sg.v) <= 3 && uu >= o.a0 && uu <= o.a1; })){ end = 0; break; } // otro tramo del mismo muro: ese paso ya se vio
        if (!pip(p0, pts) || distToPoly(p0, pts) < 0.06 || hitsSeg(sg.horiz, uu, vv)){ end = d - 1; break; } }
      if (!end) return;
      var gw = end * c; if (gw < 0.55 || gw > 1.6) return;
      var fl = 0, hv = [], cells = 0, a, b;
      for (d = 1; d <= end; d++){ a = u0 + dir * d; cells++;
        for (b = vv - 1; b <= vv + 1; b++){ var k2 = cellK(sg.horiz, a, b); if (k2 >= 0 && flo[k2]){ fl++; break; } }
        var mn2 = 99; for (b = vv - 3; b <= vv + 3; b++){ var k3 = cellK(sg.horiz, a, b); if (k3 >= 0 && hiY[k3] < mn2) mn2 = hiY[k3]; } if (mn2 < 99) hv.push(mn2); }
      if (fl < cells * 0.4 || hv.length < cells * 0.4) return;
      hv.sort(function(x, y){ return x - y; }); var bot = hv[Math.floor(hv.length * 0.2)], drop = (cyy - fy) - bot;
      if (!(drop > 0.05 && drop < (cyy - fy) - 1.7)) return;
      var mid = u0 + dir * (end + 1) / 2, pc = sg.horiz ? toPlanXY(mid, sg.v) : toPlanXY(sg.v, mid);
      furn.push({k: 'ceja', x: +pc.x.toFixed(3), y: +pc.y.toFixed(3), r: sg.horiz ? 0 : -Math.PI / 2, w: Math.round(gw * 100) / 100, d: Math.round(sg.t * 100) / 100, h: Math.round(drop * 100) / 100, auto: 1});
    });
  });
  segs.forEach(function(sg){
    var L = (sg.a1 - sg.a0 + 1) * c, mid = (sg.a0 + sg.a1 + 1) / 2 - 0.5, pc = sg.horiz ? toPlanXY(mid, sg.v) : toPlanXY(sg.v, mid);
    furn.push({k: 'muro', x: +pc.x.toFixed(3), y: +pc.y.toFixed(3), r: sg.horiz ? 0 : -Math.PI / 2, w: Math.round(L * 100) / 100, d: Math.round(sg.t * 100) / 100, auto: 1});
  });
  // vanos en el contorno sin puerta clasificada: tramo sin muro con piso visto del otro lado
  var ops = [], n = pts.length;
  for (var e = 0; e < n; e++){
    var ed = edgeInfo(pts, e), steps = Math.floor(ed.len / c), gap = -1, ct = Math.cos(m.th), st = Math.sin(m.th);
    function cellAt(px, py){ var wx = px + m.ox, wz = py + m.oy; return toCell(wx, wz); } // plano -> celda (mismo marco girado)
    var has = []; for (var s2 = 0; s2 < steps; s2++){ var u2 = (s2 + 0.5) * c, w0 = 0, fo = 0;
      for (var dd = -0.2; dd <= 0.15; dd += c){ var gq = cellAt(ed.a.x + ed.ux * u2 - ed.nx * dd, ed.a.y + ed.uy * u2 - ed.ny * dd), kq = gq.y * W + gq.x; if (gq.x >= 0 && gq.y >= 0 && gq.x < W && gq.y < H && wm[kq] && loW[kq] < 1.6) w0 = 1; }
      for (dd = 0.15; dd <= 0.8; dd += c){ var go = cellAt(ed.a.x + ed.ux * u2 - ed.nx * dd, ed.a.y + ed.uy * u2 - ed.ny * dd), ko = go.y * W + go.x; if (go.x >= 0 && go.y >= 0 && go.x < W && go.y < H && flo[ko]) fo = 1; }
      has.push({w: w0, f: fo}); }
    for (s2 = 0; s2 <= steps; s2++){ var open = s2 < steps && !has[s2].w;
      if (open && gap < 0) gap = s2;
      if (!open && gap >= 0){ var gw2 = (s2 - gap) * c, nfo = 0; for (var z = gap; z < s2; z++) if (has[z].f) nfo++;
        if (gw2 >= 0.6 && gw2 <= 1.8 && nfo >= (s2 - gap) * 0.5 && gap > 0 && s2 < steps) ops.push({wall: e, pos: Math.round((gap + s2) / 2 * c * 100) / 100, w: Math.round(gw2 * 100) / 100, h: 2.1, sill: 0, type: 'puerta', vano: 1});
        gap = -1; } }
  }
  return {furn: furn, ops: ops};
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
    if (y < cyy - 0.08 && y > cyy - 0.8 && dw > 0.12){ var bc = beamCells[key] || (beamCells[key] = {x: p.x, y: p.y, n: 0, ylo: 1e9, yhi: -1e9}); bc.n++; bc.ylo = Math.min(bc.ylo, y); bc.yhi = Math.max(bc.yhi, y); }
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
    var mx = 0, my = 0, lo = 1e9, hi = -1e9; comp.forEach(function(q){ mx += q.x; my += q.y; lo = Math.min(lo, q.ylo); hi = Math.max(hi, q.yhi); }); mx /= comp.length; my /= comp.length;
    if (hi < cyy - 0.2) return; // cuelga lejos del techo: es un objeto (clima, repisa), no una trabe
    var sxx = 0, syy = 0, sxy = 0; comp.forEach(function(q){ var dx = q.x - mx, dy = q.y - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
    var ang = 0.5 * Math.atan2(2 * sxy, sxx - syy), ux = Math.cos(ang), uy = Math.sin(ang), a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    comp.forEach(function(q){ var a = (q.x - mx) * ux + (q.y - my) * uy, bb = -(q.x - mx) * uy + (q.y - my) * ux; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, bb); b1 = Math.max(b1, bb); });
    var L = a1 - a0 + G + 0.24, W = b1 - b0, drop = cyy - lo;
    if (L < 0.9 || W < 0.12 || W > 0.7 || L < W * 3 || drop < 0.08) return;
    var off = Math.abs(ang) % (Math.PI / 2); if (Math.min(off, Math.PI / 2 - off) > 0.09) return; // chueca respecto a los muros: hoja de puerta abierta u objeto, no trabe
    var cxp = mx + ux * (a0 + a1) / 2 - uy * (b0 + b1) / 2, cyp = my + uy * (a0 + a1) / 2 + ux * (b0 + b1) / 2;
    out.push({k: 'trabe', x: +cxp.toFixed(3), y: +cyp.toFixed(3), r: -ang, w: Math.round(L * 100) / 100, d: Math.round(W * 100) / 100, h: Math.round(drop * 100) / 100, auto: 1});
  });
  return out;
}

/* ---------- clósets y repisas fijas que ya existen (tablaroca pegada al muro) ----------
   Se recorre cada muro de la planta: donde hay material alto (> 1 m) pegado al muro, de 25 a 95 cm de fondo y con frente
   libre, es un mueble fijo. Sus divisiones (paneles que van del piso hasta arriba) parten los módulos y los
   entrepaños (capas horizontales que cubren el módulo) se cuentan. Sale como mueble a la medida "existente" (exist:1):
   no se cotiza, se ve en el 3D en tablaroca y no se confunde con muros divisorios ni con objetos sueltos. */
function closetMake(P, wi, t0, t1, D, H, mods, extra){
  var e = edgeInfo(P.pts, wi), tc = (t0 + t1) / 2, W = t1 - t0;
  var q = {mat: 'tablaroca', canal: 4, p: 1, ropa: 'mitad', cajN: 0, zapP: 0, largo: 0, pue: 'sin', led: 0, ledPos: ['repisas'], ledCol: 'calido'};
  var al = H < 1.5, f = {k: 'mod', mt: al ? 'almacen' : 'closet', exist: 1, auto: 1, w: Math.round(W * 100) / 100, d: Math.round(D * 100) / 100, h: Math.round(H * 100) / 100, q: q, fin: 'blanco', open: 1, custom: 1, label: al ? 'Repisas existentes' : 'Clóset existente', wall: wi};
  if (al){ q.ns = 2; delete q.ropa; delete q.zapP; delete q.largo; delete q.p; }
  f.r = Math.atan2(e.nx, e.ny); f.x = +(e.a.x + e.ux * tc + e.nx * D / 2).toFixed(3); f.y = +(e.a.y + e.uy * tc + e.ny * D / 2).toFixed(3);
  var M = (mods && mods.length ? mods : [{t: al ? 'repisas' : 'colgar', w: W}]).map(function(m){ var o = {t: m.t, w: Math.round(m.w / W * f.w * 1000) / 1000}; if (m.ns != null) o.ns = m.ns; return o; });
  if (e.flip) M.reverse(); // los módulos van de izquierda a derecha viéndolo de frente
  f.mods = M; if (extra) for (var k in extra) f[k] = extra[k];
  return f;
}
function meshClosets(pos, idx, cls, info, pts, ops){
  var m = info.fp.meta, fy = info.floorY, cyy = info.ceilY, HH = cyy - fy, G = planGrid(pos, idx, cls, fy, cyy, m.th); if (!G) return [];
  var W = G.W, H = G.H, c = G.c, PP = G.P, NB = Math.ceil(HH / 0.05) + 2, i;
  var cnt = new Uint16Array(W * H), ylo = new Float32Array(W * H).fill(99), yhi = new Float32Array(W * H).fill(-1), bins = new Uint8Array(W * H * NB);
  for (i = 0; i < PP.length; i += 4){ var t = PP[i + 3]; if (t !== 2 && t !== 3 && t !== 4) continue;
    var gx = Math.floor((PP[i] - G.ox) / c), gz = Math.floor((PP[i + 1] - G.oz) / c), q = gz * W + gx, yy = PP[i + 2];
    if (gx < 0 || gz < 0 || gx >= W || gz >= H) continue;
    if (cnt[q] < 65000) cnt[q]++; if (yy < ylo[q]) ylo[q] = yy; if (yy > yhi[q]) yhi[q] = yy;
    var b = Math.max(0, Math.min(NB - 1, Math.floor(yy / 0.05))); bins[q * NB + b] = 1; }
  function cellOf(px, py){ var gx = Math.floor((px + m.ox - G.ox) / c), gz = Math.floor((py + m.oy - G.oz) / c); return gx < 0 || gz < 0 || gx >= W || gz >= H ? -1 : gz * W + gx; }
  var KMAX = 20, out = [], n = pts.length, e, wi;
  var runsAll = [];
  for (wi = 0; wi < n; wi++){
    e = edgeInfo(pts, wi); var NS = Math.floor(e.len / c), st = [];
    for (var s = 0; s < NS; s++){
      var tt = (s + 0.5) * c, cells = [], k, gap = 0, last = 0;
      for (k = 2; k <= KMAX + 3; k++){ var px = e.a.x + e.ux * tt + e.nx * (k + 0.5) * c, py = e.a.y + e.uy * tt + e.ny * (k + 0.5) * c, q2 = cellOf(px, py);
        var fl = q2 >= 0 && cnt[q2] > 0 && yhi[q2] >= 1.0; cells.push(q2);
        if (fl){ last = k; gap = 0; } else if (++gap > 1) break; }
      var ok = last >= 5 && last <= 18 && !(last >= KMAX) && cells.length >= 2 && (function(){ var a = cells[0], b2 = cells[1]; return (a >= 0 && cnt[a] && yhi[a] >= 1.0) || (b2 >= 0 && cnt[b2] && yhi[b2] >= 1.0); })();
      var top = -1, low = 99, div = 0, nk = 0, inn = 0, innT = 0;
      if (ok) for (k = 0; k <= last - 2; k++){ var q3 = cells[k]; if (q3 < 0 || !cnt[q3]) continue; nk++; if (yhi[q3] > top) top = yhi[q3]; if (ylo[q3] < low) low = ylo[q3]; if (ylo[q3] < 0.5 && yhi[q3] > 1.5) div++;
        if (k + 2 <= last - 2){ innT++; if (ylo[q3] < 1.5) inn++; } } // por dentro (sin el frente): abierto = se ven repisas o ropa; ropero o refri cerrado = solo la tapa
      st.push({ok: ok, D: (last + 1) * c, top: top, low: low, inn: inn, innT: innT, div: ok && nk && div >= nk * 0.6, cells: ok ? cells.slice(0, last - 1) : []});
    }
    // fuera las puertas de este muro
    (ops || []).forEach(function(o){ if (o.wall !== wi || o.type !== 'puerta') return; for (var s2 = 0; s2 < st.length; s2++){ var t2 = (s2 + 0.5) * c; if (t2 > o.pos - o.w / 2 - 0.05 && t2 < o.pos + o.w / 2 + 0.05) st[s2].ok = false; } });
    // tramos seguidos (huecos de hasta 20 cm se unen)
    var runs = [], r0 = -1, lastOk = -9;
    for (s = 0; s <= st.length; s++){ var okS = s < st.length && st[s].ok;
      if (okS){ if (r0 < 0) r0 = s; else if (s - lastOk > 4){ runs.push([r0, lastOk]); r0 = s; } lastOk = s; } }
    if (r0 >= 0) runs.push([r0, lastOk]);
    runs.forEach(function(r){
      var L = (r[1] - r[0] + 1) * c; if (L < 0.6) return;
      var S2 = st.slice(r[0], r[1] + 1).filter(function(x){ return x.ok; }), tops = S2.map(function(x){ return x.top; }).sort(function(a, b){ return a - b; }), Ds = S2.map(function(x){ return x.D; }).sort(function(a, b){ return a - b; });
      var top = tops[Math.floor(tops.length * 0.7)], D = Ds[Math.floor(Ds.length * 0.6)], lowF = S2.filter(function(x){ return x.low < 0.6; }).length / S2.length;
      if (top < 1.0 || lowF < 0.4) return; // colgado arriba (gabinete) o cosas sueltas: no es clóset de piso
      var iA = 0, iT = 0; S2.forEach(function(x){ iA += x.inn; iT += x.innT; }); if (iT && iA < iT * 0.3) return; // mueble cerrado (ropero, refri): es objeto, no clóset abierto
      runsAll.push({wi: wi, e: e, r: r, st: st, t0: r[0] * c, t1: (r[1] + 1) * c, D: Math.round(D / 0.05) * 0.05, top: top});
    });
  }
  // esquinas: el clóset que da vuelta se queda con la esquina; el del otro muro empieza en su frente
  runsAll.forEach(function(R){
    [0, 1].forEach(function(end){
      var gapL = end ? R.e.len - R.t1 : R.t0; if (gapL < 0.02 || gapL > 1.0) return;
      var adj = runsAll.filter(function(o){ return o !== R && o.wi === (end ? (R.wi + 1) % n : (R.wi + n - 1) % n); })[0];
      var fill = 0, tot = 0;
      for (var s3 = end ? Math.floor(R.t1 / c) : 0; s3 < (end ? Math.floor(R.e.len / c) : Math.floor(R.t0 / c)); s3++){
        for (var k3 = 2; k3 <= Math.round(R.D / c) - 1; k3++){ tot++; var tt3 = (s3 + 0.5) * c, q4 = cellOf(R.e.a.x + R.e.ux * tt3 + R.e.nx * (k3 + 0.5) * c, R.e.a.y + R.e.uy * tt3 + R.e.ny * (k3 + 0.5) * c); if (q4 >= 0 && cnt[q4] && yhi[q4] >= 1.0) fill++; } }
      if (gapL > 0.15 && (!tot || fill < tot * 0.7)) return;
      if (adj && adj.cornerTaken && adj.cornerTaken[end ? 0 : 1]) return;
      if (end) R.t1 = R.e.len; else R.t0 = 0;
      R.cornerTaken = R.cornerTaken || {}; R.cornerTaken[end] = 1;
      if (adj){ if (end){ if (adj.t0 < R.D + 0.15) adj.t0 = R.D; } else { if (adj.e.len - adj.t1 < R.D + 0.15) adj.t1 = adj.e.len - R.D; } }
    });
  });
  runsAll.forEach(function(R){
    var W = R.t1 - R.t0; if (W < 0.5) return;
    // divisiones: grupos de pasos con panel de piso a techo del mueble
    var divs = [], s, a = -1, st = R.st, s0 = Math.ceil(R.t0 / c), s1 = Math.floor(R.t1 / c) - 1;
    for (s = s0; s <= s1 + 1; s++){ var dv = s <= s1 && st[s] && st[s].div; if (dv && a < 0) a = s; if (!dv && a >= 0){ if (s - a <= 4) divs.push((a + s) / 2 * c); a = -1; } }
    divs = divs.filter(function(t){ return t > R.t0 + 0.25 && t < R.t1 - 0.25; });
    var bounds = [R.t0].concat(divs, [R.t1]), mods = [];
    for (var j = 0; j + 1 < bounds.length; j++){
      var ta = bounds[j], tb = bounds[j + 1], wM = tb - ta; if (wM < 0.2 && mods.length){ mods[mods.length - 1].w += wM; continue; }
      // entrepaños: capas de 5 cm que cubren la mitad o más de las celdas del módulo (capas delgadas, de ≤ 15 cm)
      var cellsM = []; for (s = Math.ceil((ta + 0.08) / c); s < Math.floor((tb - 0.08) / c); s++) if (st[s] && st[s].ok) st[s].cells.forEach(function(q5){ if (q5 >= 0) cellsM.push(q5); });
      var lv = 0, runB = 0, levels = [];
      if (cellsM.length >= 6) for (var b3 = 0; b3 < NB; b3++){ var y3 = b3 * 0.05, cov = 0; cellsM.forEach(function(q6){ if (bins[q6 * NB + b3]) cov++; });
        var on = cov >= cellsM.length * 0.5 && y3 > 0.3 && y3 < R.top - 0.12;
        if (on) runB++; else { if (runB && runB <= 3) levels.push(y3); runB = 0; } }
      lv = levels.length;
      mods.push(lv ? {t: 'repisas', w: wM, ns: lv} : {t: R.top >= 1.5 ? 'colgar' : 'repisas', w: wM, ns: R.top >= 1.5 ? undefined : 0});
    }
    var Hc = Math.min(HH - 0.02, Math.max(0.8, Math.round((R.top + 0.03) * 100) / 100));
    out.push(closetMake({pts: pts}, R.wi, R.t0, R.t1, Math.max(0.3, Math.min(0.9, R.D)), Hc, mods));
  });
  return out;
}
function inCloset(CL, x, y, mg){ mg = mg || 0; return (CL || []).some(function(f){ if (f.k !== 'mod' || !f.exist) return false; var dx = x - f.x, dy = y - f.y, c = Math.cos(f.r), s = Math.sin(f.r), lx = c * dx - s * dy, lz = s * dx + c * dy; return Math.abs(lx) <= f.w / 2 + mg && Math.abs(lz) <= f.d / 2 + mg; }); }
/* muro, ceja, columna o trabe que en realidad es parte de un clóset existente (su división o su tapa) */
function partOfCloset(CL, f){
  if (!CL || !CL.length) return false; var L = f.w || 0.3, c = Math.cos(f.r || 0), s = Math.sin(f.r || 0), n = 0, hit = 0;
  for (var k = -2; k <= 2; k++){ var a = k / 4 * L; n++; if (inCloset(CL, f.x + a * c, f.y - a * s, 0.12)) hit++; }
  return hit >= n * 0.6;
}
/* escaneo rápido: RoomPlan da cajas "storage"; las altas pegadas al muro se juntan por muro en un clóset existente */
function closetsFromBoxes(P, boxes){
  var by = {}, out = [], rest = [];
  boxes.forEach(function(b){
    if (b.h < 1.2 || b.d > 0.95){ rest.push(b); return; }
    var best = -1, bd = 1e9, bt = 0;
    for (var i = 0; i < P.pts.length; i++){ var e = edgeInfo(P.pts, i), dx = b.x - e.a.x, dy = b.y - e.a.y, t = dx * e.ux + dy * e.uy, dn = dx * e.nx + dy * e.ny;
      var off = Math.abs(dn - b.d / 2); if (t > -0.1 && t < e.len + 0.1 && dn > 0 && off < bd){ bd = off; best = i; bt = t; } }
    if (best < 0 || bd > 0.3){ rest.push(b); return; }
    (by[best] = by[best] || []).push({t0: bt - b.w / 2, t1: bt + b.w / 2, d: b.d, h: b.h, b: b});
  });
  Object.keys(by).forEach(function(wi){
    var L = by[wi].sort(function(a, b){ return a.t0 - b.t0; }), groups = [];
    L.forEach(function(x){ var g = groups[groups.length - 1]; if (g && x.t0 - g.t1 < 0.35){ g.items.push(x); g.t1 = Math.max(g.t1, x.t1); } else groups.push({t0: x.t0, t1: x.t1, items: [x]}); });
    groups.forEach(function(g){
      var e = edgeInfo(P.pts, +wi), t0 = Math.max(0, g.t0), t1 = Math.min(e.len, g.t1); if (t1 - t0 < 0.45){ g.items.forEach(function(x){ rest.push(x.b); }); return; }
      if (t0 < 0.3) t0 = 0; if (e.len - t1 < 0.3) t1 = e.len;
      var D = Math.max.apply(null, g.items.map(function(x){ return x.d; })), Hh = Math.max.apply(null, g.items.map(function(x){ return x.h; }));
      var cuts = [t0]; g.items.forEach(function(x, j){ if (j) cuts.push(Math.max(cuts[cuts.length - 1] + 0.2, Math.min(t1 - 0.2, (g.items[j - 1].t1 + x.t0) / 2))); }); cuts.push(t1);
      var mods = []; for (var j = 0; j + 1 < cuts.length; j++){ var w = cuts[j + 1] - cuts[j]; mods.push(Hh >= 1.5 ? {t: j % 2 ? 'repisas' : 'colgar', w: w} : {t: 'repisas', w: w, ns: 2}); }
      out.push(closetMake(P, +wi, t0, t1, D, Math.min(P.H - 0.02, Hh), mods));
    });
  });
  // dos clósets que se enciman en una esquina: el segundo empieza en el frente del primero
  out.forEach(function(A, ia){ out.forEach(function(B, ib){ if (ib <= ia) return; var cA = furnCorners(A), hit = furnCorners(B).some(function(p){ return furnHit(A, p.x, p.y); }) || cA.some(function(p){ return furnHit(B, p.x, p.y); }); if (!hit) return;
    var eB = edgeInfo(P.pts, B.wall), tB = (B.x - eB.a.x) * eB.ux + (B.y - eB.a.y) * eB.uy, b0 = tB - B.w / 2, b1 = tB + B.w / 2;
    if (b0 < A.d + 0.05) b0 = A.d; else if (eB.len - b1 < A.d + 0.05) b1 = eB.len - A.d; else return;
    if (b1 - b0 < 0.4) return; var M = B.mods; if (eB.flip) M = M.slice().reverse(); var R = closetMake(P, B.wall, b0, b1, B.d, B.h, M.map(function(m){ return {t: m.t, w: m.w, ns: m.ns}; })); for (var k in R) B[k] = R[k]; }); });
  return {closets: out, rest: rest};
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

/* ================= MODELO FIEL: objetos reales del escaneo y colores reales =================
   Objetos = caras que no son muro, piso, techo, puerta ni ventana y que se despegan del muro
   (clima, computadora, frascos, consola…). Se agrupan por cercanía y cada grupo es un objeto que se puede quitar. */
function meshObjects(pos, idx, cls, info, pts, walls){
  var m = info.fp.meta, c = Math.cos(-m.th), s = Math.sin(-m.th), fy = info.floorY, cyy = info.ceilY, nf = cls.length, G = 0.07, cells = {}, f, k;
  function toPlan(x, z){ return {x: x * c - z * s - m.ox, y: x * s + z * c - m.oy}; }
  // muros divisorios cuentan como pared: lo pegado a ellos es muro (o mueble contra el muro), no objeto suelto
  var WS = (walls || []).filter(function(w){ return w.k === 'muro'; }).map(function(w){ var ux = Math.cos(-w.r), uy = Math.sin(-w.r); return {x: w.x, y: w.y, ux: ux, uy: uy, L: w.w / 2, t: (w.d || 0.12) / 2}; });
  var CLS = (walls || []).filter(function(w){ return w.k === 'mod' && w.exist; });
  function distToPoly2(p, P){ var d = distToPoly(p, P); WS.forEach(function(w){ var dx = p.x - w.x, dy = p.y - w.y, a = Math.max(-w.L, Math.min(w.L, dx * w.ux + dy * w.uy)); d = Math.min(d, Math.max(0, Math.hypot(dx - a * w.ux, dy - a * w.uy) - w.t)); }); return d; }
  for (f = 0; f < nf; f++){
    var cl = cls[f]; if (cl !== 0 && cl !== 4 && cl !== 5) continue;
    var x = 0, y = 0, z = 0; for (k = 0; k < 3; k++){ var v = idx[3 * f + k] * 3; x += pos[v]; y += pos[v + 1]; z += pos[v + 2]; } x /= 3; y /= 3; z /= 3;
    if (y < fy + 0.025 || y > cyy - 0.05) continue;
    var p = toPlan(x, z); if (!pip(p, pts)) continue;
    if (CLS.length && CLS.some(function(q){ return y - fy < q.h + 0.2 && inCloset([q], p.x, p.y, 0.06); })) continue; // repisas del clóset existente
    var dw = distToPoly2(p, pts); if (dw < 0.045) continue;
    var key = Math.floor(x / G) + '_' + Math.floor(y / G) + '_' + Math.floor(z / G);
    (cells[key] || (cells[key] = {i: Math.floor(x / G), j: Math.floor(y / G), k: Math.floor(z / G), f: []})).f.push(f);
  }
  var seen = {}, out = [];
  Object.keys(cells).forEach(function(key){
    if (seen[key]) return; var comp = [], st = [key]; seen[key] = 1;
    while (st.length){ var cc = cells[st.pop()]; comp.push(cc);
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) for (var d = -1; d <= 1; d++){ var kk = (cc.i + a) + '_' + (cc.j + b) + '_' + (cc.k + d); if (cells[kk] && !seen[kk]){ seen[kk] = 1; st.push(kk); } } }
    var F = []; comp.forEach(function(q){ F = F.concat(q.f); });
    if (F.length < 80) return; // basura suelta del LiDAR
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, n4 = 0, n5 = 0;
    F.forEach(function(f2){ if (cls[f2] === 4) n4++; else if (cls[f2] === 5) n5++; for (var q = 0; q < 3; q++){ var v = idx[3 * f2 + q] * 3, p2 = toPlan(pos[v], pos[v + 2]), yy = pos[v + 1]; x0 = Math.min(x0, p2.x); x1 = Math.max(x1, p2.x); z0 = Math.min(z0, p2.y); z1 = Math.max(z1, p2.y); y0 = Math.min(y0, yy); y1 = Math.max(y1, yy); } });
    var w = x1 - x0, dd = z1 - z0, h = y1 - y0;
    if (Math.max(w, dd, h) < 0.1) return;
    if (Math.min(w, dd, h) < 0.04 && F.length < 200) return; // rayitas delgadas: bordes de muro o puerta, no objetos
    var cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, dwc = distToPoly2({x: cx, y: cz}, pts), lo = y0 - fy, top = lo + h, len = Math.max(w, dd), dep = Math.min(w, dd);
    var name = n4 > F.length * 0.4 ? 'Mesa' : n5 > F.length * 0.4 ? 'Asiento'
      : lo > 1.5 && dwc < 0.5 && h < 0.6 && len > 1.3 ? 'Gabinete alto'
      : lo > 1.5 && dwc < 0.5 && h < 0.6 && len > 0.45 ? 'Clima'
      : lo < 0.45 && top > 0.6 && top < 1.05 && len >= 1.3 && len <= 2.5 && dep >= 0.55 && dep <= 1.5 ? 'Sillón'
      : h > 1.2 && dwc < 0.8 ? 'Mueble alto'
      : Math.max(w, dd, h) < 0.4 ? 'Objeto chico' : 'Objeto';
    out.push({id: 'o' + Math.round(cx * 10) + '_' + Math.round(cz * 10) + '_' + Math.round(lo * 10), name: name, faces: F, x: cx, y: cz, w: w, d: dd, h: h, lo: lo});
  });
  out.sort(function(a, b){ return b.faces.length - a.faces.length; });
  var cnt = {}, seenId = {};
  out.forEach(function(o){ cnt[o.name] = (cnt[o.name] || 0) + 1; if (cnt[o.name] > 1) o.name += ' ' + cnt[o.name]; while (seenId[o.id]) o.id += 'b'; seenId[o.id] = 1; });
  return out;
}
/* color real de cada muro, piso, plafón y puertas: mediana de los colores de cara (lineales) que vienen de las fotos */
function realColors(pos, idx, cls, info, pts, FC, has, skip){
  var m = info.fp.meta, c = Math.cos(-m.th), s = Math.sin(-m.th), fy = info.floorY, cyy = info.ceilY, nf = cls.length, f, k, n = pts.length;
  function toPlan(x, z){ return {x: x * c - z * s - m.ox, y: x * s + z * c - m.oy}; }
  var W = [], all = [], fl = [], ce = [], dr = [];
  for (k = 0; k < n; k++) W.push([]);
  for (f = 0; f < nf; f++){
    if (!has[f] || (skip && skip[f])) continue; var cl = cls[f], col = [FC[3 * f], FC[3 * f + 1], FC[3 * f + 2]];
    if (cl === 2){ fl.push(col); continue; } if (cl === 3){ ce.push(col); continue; } if (cl === 7){ dr.push(col); continue; }
    if (cl !== 1) continue;
    var x = 0, y = 0, z = 0; for (k = 0; k < 3; k++){ var v = idx[3 * f + k] * 3; x += pos[v]; y += pos[v + 1]; z += pos[v + 2]; } x /= 3; y /= 3; z /= 3;
    if (y < fy + 0.25 || y > cyy - 0.25) continue;
    var p = toPlan(x, z), bi = -1, bd = 0.15;
    for (k = 0; k < n; k++){ var A = pts[k], B = pts[(k + 1) % n], dx = B.x - A.x, dy = B.y - A.y, L = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((p.x - A.x) * dx + (p.y - A.y) * dy) / L)), d = Math.hypot(A.x + dx * t - p.x, A.y + dy * t - p.y); if (d < bd){ bd = d; bi = k; } }
    if (bi < 0) continue; W[bi].push(col); all.push(col);
  }
  function med(L){ if (L.length < 12) return null; return [0, 1, 2].map(function(q){ return median(L.map(function(cc){ return cc[q]; })); }); }
  var wAll = med(all);
  return {walls: W.map(function(L){ return med(L) || wAll; }), wall: wAll, floor: med(fl), ceil: med(ce), door: med(dr)};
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
/* ================= Instalación eléctrica (antes en obra.js; aquí para que el panel de obras también la tenga en materials) ================= */
/* ---------- lo que se prende con apagador (circuitos de alumbrado) ---------- */
function lightCircuits(P){
  var cs = P.cs || {}, L = [];
  if (lampsOn(P)){ var lp = lampsOf(P); if (lp.length) L.push({id: 'lamp', n: regOn(P) ? 'Paneles LED del plafón' : 'Lámparas empotrables', pts: lp, led: 0}); }
  if (cs.type === 'cajillo' && cs.led){ var bz = offsetPoly(P.pts, Math.max(0.1, (cs.width || 0.6) - 0.08)); L.push({id: 'ledcaj', n: 'Tira LED del cajillo', pts: bz ? [bz[0]] : [], led: 1}); }
  if (cs.ledLiso) L.push({id: 'ledliso', n: 'Tira LED perimetral', pts: [offsetPoly(P.pts, 0.1) ? offsetPoly(P.pts, 0.1)[0] : P.pts[0]], led: 1});
  var ps = profSegs(P); if (ps.length) L.push({id: 'prof', n: 'Perfiles LED del plafón', pts: ps.map(function(s){ return s[0]; }), led: 1});
  var wl = []; (P.wled || []).forEach(function(k, i){ if (k && i < P.pts.length){ var e = edgeInfo(P.pts, i); wl.push({x: e.mx + e.nx * 0.05, y: e.my + e.ny * 0.05}); } }); if (wl.length) L.push({id: 'wled', n: 'Perfiles LED en muros', pts: wl, led: 1});
  if (cs.stars){ var c0 = findInside(ceilZone(P)); L.push({id: 'stars', n: 'Cielo estrellado', pts: [c0], led: 1}); }
  (P.furn || []).forEach(function(f){ if (f.k === 'mod' && !f.exist && f.q && f.q.led) L.push({id: 'mod' + modKey(f), n: 'LED del ' + (f.label || 'mueble').toLowerCase(), pts: [{x: f.x, y: f.y}], led: 1, mod: f}); });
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
  var nl = lampsOn(P) ? lampsOf(P).length : 0; row(G, 'Caja octagonal (registro en plafón)', nl + 1, 'pzas', 'una por lámpara y una de registro R1');
  var T0 = elecTotals(P); Object.keys(T0.cab).sort().forEach(function(k){ row(G, k, Math.ceil(T0.cab[k] * 1.1), 'm', 'según el diagrama eléctrico + 10%'); });
  Object.keys(T0.tub).forEach(function(k){ row(G, 'Tubo poliducto ' + k, Math.ceil(T0.tub[k] * 1.1), 'm'); });
  var nLed = lightCircuits(P).filter(function(c){ return c.led; }).length; if (nLed) row(G, 'Fuente (driver) LED 12 V', nLed, 'pzas', 'una por cada tira o grupo de perfiles; de la potencia de los metros de tira');
  if (sw.length || es.length) row(G, 'Pastilla termomagnética 15 A (alumbrado)', 1, 'pza');
  if (con.length) row(G, 'Pastilla termomagnética 20 A (contactos)', 1, 'pza');
  row(G, 'Conectores de resorte, cinta de aislar y guía', 1, 'juego');
}
