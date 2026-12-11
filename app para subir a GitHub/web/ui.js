
/* ================= PLANO (SVG) Y DOCUMENTO ================= */
function planSVG(){
  var n = S.pts.length; if (!S.closed || n < 3) return '';
  var VW = 840, VH = 600, b = bbox(S.pts), bw = b.x1 - b.x0, bh = b.y1 - b.y0, sc = Math.min(720 / (bw + 1.5), 410 / (bh + 1.5)), ox = 420 - (b.x0 + bw / 2) * sc, oy = 255 - (b.y0 + bh / 2) * sc;
  var X = function(x){ return ox + x * sc; }, Y = function(y){ return oy + y * sc; }, o = '', i;
  function path(p){ return p.map(function(q, k){ return (k ? 'L' : 'M') + X(q.x).toFixed(1) + ' ' + Y(q.y).toFixed(1); }).join('') + 'Z'; }
  o += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + VW + ' ' + VH + '" width="100%" style="display:block;font-family:Helvetica,Arial,sans-serif"><rect width="' + VW + '" height="' + VH + '" fill="#fff"/>';
  o += '<rect x="10" y="10" width="820" height="580" fill="none" stroke="#0f2230" stroke-width="2"/>';
  o += '<path d="' + path(S.pts) + '" fill="#f6f9f9"/>';
  o += '<path fill-rule="evenodd" d="' + path(offsetRaw(S.pts, -WT)) + path(S.pts) + '" fill="#0f2230"/>';
  S.ops.forEach(function(op){
    var e = edgeInfo(S.pts, op.wall), a0 = op.pos - op.w / 2, a1 = op.pos + op.w / 2, ext = WT + 0.03;
    var Q = [[a0, 0], [a1, 0], [a1, -ext], [a0, -ext]].map(function(q){ return {x: e.a.x + e.ux * q[0] + e.nx * q[1], y: e.a.y + e.uy * q[0] + e.ny * q[1]}; });
    o += '<path d="' + path(Q) + '" fill="#fff"/>';
    var A = {x: X(e.a.x + e.ux * a0), y: Y(e.a.y + e.uy * a0)}, B = {x: X(e.a.x + e.ux * a1), y: Y(e.a.y + e.uy * a1)};
    if (op.type === 'ventana'){ [0.25, 0.5, 0.75].forEach(function(f){ o += '<line x1="' + (A.x - e.nx * WT * f * sc).toFixed(1) + '" y1="' + (A.y - e.ny * WT * f * sc).toFixed(1) + '" x2="' + (B.x - e.nx * WT * f * sc).toFixed(1) + '" y2="' + (B.y - e.ny * WT * f * sc).toFixed(1) + '" stroke="#2b78c2" stroke-width="1.4"/>'; }); }
    else { var rr = op.w * sc, cross = e.ux * e.ny - e.uy * e.nx; o += '<line x1="' + A.x.toFixed(1) + '" y1="' + A.y.toFixed(1) + '" x2="' + (A.x + e.nx * rr).toFixed(1) + '" y2="' + (A.y + e.ny * rr).toFixed(1) + '" stroke="#9a5b1e" stroke-width="1.6"/><path d="M' + (A.x + e.nx * rr).toFixed(1) + ' ' + (A.y + e.ny * rr).toFixed(1) + ' A' + rr.toFixed(1) + ' ' + rr.toFixed(1) + ' 0 0 ' + (cross > 0 ? 0 : 1) + ' ' + B.x.toFixed(1) + ' ' + B.y.toFixed(1) + '" fill="none" stroke="#9a5b1e" stroke-width="1"/>'; }
  });
  S.furn.forEach(function(f){
    if (f.k === 'muro' && !f.demo && muroPasos(f).length){ muroSpans(f).forEach(function(sp){ o += '<path d="' + path(spanCorners(f, sp[0], sp[1])) + '" fill="#0f2230"/>'; }); muroPasos(f).forEach(function(p){ o += '<path d="' + path(spanCorners(f, p.a0, p.a1)) + '" fill="none" stroke="#2c4a5f" stroke-width="1.2" stroke-dasharray="4 3"/>'; }); return; }
    if (f.k === 'muro'){ o += f.demo ? '<path d="' + path(furnCorners(f)) + '" fill="none" stroke="#c0392b" stroke-width="1.2" stroke-dasharray="3 2"/>' : '<path d="' + path(furnCorners(f)) + '" fill="#0f2230"/>'; return; }
    if (f.k === 'ceja'){ o += '<path d="' + path(furnCorners(f)) + '" fill="none" stroke="#2c4a5f" stroke-width="1.2" stroke-dasharray="4 3"/>'; return; }
    o += '<path d="' + path(furnCorners(f)) + '" fill="' + (f.k === 'tapete' ? '#e3f1f1' : '#fafbfa') + '" stroke="#7b8d99" stroke-width="1.2"/>'; var c = {x: X(f.x), y: Y(f.y)}; o += '<text x="' + c.x.toFixed(1) + '" y="' + (c.y + 3).toFixed(1) + '" text-anchor="middle" font-size="9" fill="#2c4a5f">' + esc(furnOf(f).n) + '</text>'; });
  for (i = 0; i < n; i++){
    var ee = edgeInfo(S.pts, i), off = WT + 0.34, ax = X(ee.a.x - ee.nx * off), ay = Y(ee.a.y - ee.ny * off), bxx = X(ee.b.x - ee.nx * off), byy = Y(ee.b.y - ee.ny * off);
    var ang = Math.atan2(byy - ay, bxx - ax) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    o += '<g stroke="#5c7080" stroke-width="0.9"><line x1="' + X(ee.a.x - ee.nx * (WT + 0.05)).toFixed(1) + '" y1="' + Y(ee.a.y - ee.ny * (WT + 0.05)).toFixed(1) + '" x2="' + ax.toFixed(1) + '" y2="' + ay.toFixed(1) + '"/><line x1="' + X(ee.b.x - ee.nx * (WT + 0.05)).toFixed(1) + '" y1="' + Y(ee.b.y - ee.ny * (WT + 0.05)).toFixed(1) + '" x2="' + bxx.toFixed(1) + '" y2="' + byy.toFixed(1) + '"/><line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + bxx.toFixed(1) + '" y2="' + byy.toFixed(1) + '"/></g>';
    o += '<text transform="translate(' + ((ax + bxx) / 2).toFixed(1) + ' ' + ((ay + byy) / 2).toFixed(1) + ') rotate(' + ang.toFixed(1) + ')" text-anchor="middle" dy="-4" font-size="12" font-weight="700" fill="#0f2230" paint-order="stroke" stroke="#fff" stroke-width="4">' + fmt(ee.len) + '</text>';
  }
  wallFaces(S).forEach(function(fc){ if (fc.out) return; var px, py, nx, ny;
    if (fc.kind === 'p'){ var e9 = edgeInfo(S.pts, fc.i), t9 = (fc.t0 + fc.t1) / 2; px = e9.a.x + e9.ux * t9; py = e9.a.y + e9.uy * t9; nx = e9.nx; ny = e9.ny; }
    else { var D9 = divSeg(S.furn[fc.fi]), t8 = (fc.t0 + fc.t1) / 2; nx = D9.nx * fc.side; ny = D9.ny * fc.side; px = D9.a.x + D9.ux * t8 + nx * D9.d / 2; py = D9.a.y + D9.uy * t8 + ny * D9.d / 2; }
    o += '<text x="' + (X(px) + nx * 14).toFixed(1) + '" y="' + (Y(py) + ny * 14 + 3).toFixed(1) + '" text-anchor="middle" font-size="' + (fc.kind === 'p' ? 10 : 9) + '" font-weight="700" fill="#0e8a8c" paint-order="stroke" stroke="#fff" stroke-width="3">' + fc.label + '</text>'; });
  var ci = findInside(S.pts);
  o += '<text x="' + X(ci.x).toFixed(1) + '" y="' + Y(ci.y).toFixed(1) + '" text-anchor="middle" font-size="22" font-weight="800" fill="#0f2230" opacity=".22">' + fmt(polyArea(S.pts), 1) + ' m²</text>';
  // cuadro de datos
  o += '<g stroke="#0f2230" stroke-width="1.2" fill="none"><rect x="10" y="500" width="820" height="90"/><line x1="130" y1="500" x2="130" y2="590"/><line x1="560" y1="500" x2="560" y2="590"/><line x1="130" y1="545" x2="560" y2="545"/></g>';
  o += '<rect x="22" y="520" width="94" height="50" fill="#0e8a8c"/><text x="69" y="553" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">CLC</text>';
  o += '<text x="142" y="520" font-size="11" fill="#5c7080">Proyecto</text><text x="142" y="538" font-size="15" font-weight="700" fill="#0f2230">' + esc(S.name) + '</text>';
  o += '<text x="142" y="561" font-size="11" fill="#5c7080">Plano de planta con acotaciones en metros</text><text x="142" y="578" font-size="12" fill="#0f2230">Superficie ' + fmt(polyArea(S.pts)) + ' m²  ·  Altura ' + fmt(S.H) + ' m  ·  Perímetro ' + fmt(perim(S.pts)) + ' m</text>';
  o += '<text x="574" y="520" font-size="11" fill="#5c7080">Constructora Ligera de la Costa</text><text x="574" y="538" font-size="12" fill="#0f2230">Lázaro Cárdenas, Michoacán</text>';
  o += '<text x="574" y="561" font-size="11" fill="#5c7080">Fecha: ' + new Date().toLocaleDateString('es-MX') + '</text><text x="574" y="578" font-size="11" fill="#5c7080">Medidas por verificar en obra</text>';
  var bar = sc, bx0 = 34, by0 = 462;
  o += '<rect x="' + bx0 + '" y="' + by0 + '" width="' + (bar / 2).toFixed(1) + '" height="6" fill="#0f2230"/><rect x="' + (bx0 + bar / 2).toFixed(1) + '" y="' + by0 + '" width="' + (bar / 2).toFixed(1) + '" height="6" fill="#fff" stroke="#0f2230"/><text x="' + bx0 + '" y="' + (by0 + 18) + '" font-size="10" fill="#0f2230">0</text><text x="' + (bx0 + bar).toFixed(1) + '" y="' + (by0 + 18) + '" font-size="10" text-anchor="end" fill="#0f2230">1 m</text>';
  return o + '</svg>';
}
function renderDoc(){
  var q = quantities(S), h = '';
  if (!S.closed){ $('pane-doc').innerHTML = '<div class="sheet"><p class="note">Cierra el cuarto en Planta para ver aquí el plano y las medidas.</p></div>'; return; }
  var designed = !!(S.designed || S.style), STR = S.furn.filter(function(f){ return STRUCT[f.k]; }), MUE = S.furn.filter(function(f){ return !STRUCT[f.k]; });
  h += '<div class="sheet">' + planSVG();
  // 1) levantamiento: solo lo que existe hoy, sin acabados ni material
  h += '<h3>Levantamiento</h3><table><thead><tr><th>Superficie</th><th class="l" style="text-align:left">Medida</th><th></th><th>m²</th></tr></thead><tbody>';
  h += '<tr><td>Piso</td><td class="l">' + fmt(q.area) + ' m²</td><td></td><td>' + fmt(q.area) + '</td></tr>';
  h += '<tr><td>Plafón</td><td class="l">' + fmt(q.area) + ' m²</td><td></td><td>' + fmt(q.area) + '</td></tr>';
  q.walls.forEach(function(w){ h += '<tr><td>Muro ' + (w.i + 1) + '</td><td class="l">' + fmt(w.len) + ' × ' + fmt(S.H) + (w.open ? ' − vanos ' + fmt(w.open) : '') + '</td><td></td><td>' + fmt(w.net) + '</td></tr>'; });
  var wallsNet = q.walls.reduce(function(s, w){ return s + w.net; }, 0);
  h += '<tr><td><b>Muros netos</b></td><td></td><td></td><td><b>' + fmt(wallsNet) + '</b></td></tr></tbody></table>';
  h += '<h3>Datos del espacio</h3><table><tbody><tr><td>Perímetro</td><td></td><td></td><td>' + fmt(q.perim) + ' ml</td></tr><tr><td>Altura</td><td></td><td></td><td>' + fmt(S.H) + ' m</td></tr><tr><td>Vanos (puertas y ventanas)</td><td></td><td></td><td>' + S.ops.length + ' · ' + fmt(q.opsArea) + ' m²</td></tr></tbody></table>';
  if (S.ops.length){
    h += '<h3>Puertas y ventanas</h3><table><thead><tr><th>Tipo</th><th></th><th>Ancho × alto</th><th>Antepecho</th></tr></thead><tbody>';
    S.ops.forEach(function(o){ h += '<tr><td>' + (o.type === 'ventana' ? 'Ventana' : 'Puerta') + ' · M' + (o.wall + 1) + '</td><td></td><td>' + fmt(o.w) + ' × ' + fmt(o.h) + '</td><td>' + fmt(o.sill) + '</td></tr>'; });
    h += '</tbody></table>';
  }
  if (STR.length){
    h += '<h3>Muros divisorios, cejas, columnas y trabes</h3><table><thead><tr><th>Elemento</th><th></th><th>Medida</th><th>Superficie</th></tr></thead><tbody>';
    STR.forEach(function(f){ var it = furnOf(f);
      if (f.k === 'muro'){ var hm = f.h || S.H, npa = muroPasos(f).length; h += '<tr><td>Muro divisorio' + (npa ? ' con ' + npa + ' paso' + (npa > 1 ? 's' : '') + ' y su ceja' : '') + '</td><td></td><td>' + fmt(it.w) + ' m · ' + fmt(it.d) + ' grueso · ' + fmt(hm) + ' alto</td><td>' + fmt(2 * (it.w * hm - pasoOpen(f, 0, it.w, hm))) + ' m² (2 caras)</td></tr>'; }
      else if (f.k === 'ceja'){ var hc = f.h || it.h; h += '<tr><td>Ceja</td><td></td><td>' + fmt(it.w) + ' m · ' + fmt(it.d) + ' grueso · ' + fmt(hc) + ' caída</td><td>' + fmt((2 * hc + it.d) * it.w) + ' m²</td></tr>'; }
      else if (f.k === 'columna'){ var hh = f.h || S.H; h += '<tr><td>Columna</td><td></td><td>' + fmt(it.w) + ' × ' + fmt(it.d) + ' × ' + fmt(hh) + ' m</td><td>' + fmt(2 * (it.w + it.d) * hh) + ' m²</td></tr>'; }
      else { var dr = f.h || it.h; h += '<tr><td>Trabe</td><td></td><td>' + fmt(it.w) + ' m · ' + fmt(it.d) + ' ancho · ' + fmt(dr) + ' peralte</td><td>' + fmt((2 * dr + it.d) * it.w) + ' m²</td></tr>'; } });
    h += '</tbody></table>';
  }
  var OSd = obraSays(S), OPd = obraPend(S);
  if (OSd.length || OPd.length) h += '<h3>Datos de la visita</h3>' + (OSd.length ? '<ul class="note">' + OSd.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '') + (OPd.length ? '<div class="pend"><b>Pendiente de confirmar en visita</b><ul>' + OPd.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' : '');
  if (S.brief && S.brief.ans) h += '<h3>Lo que pidió el cliente</h3><div class="brief-sum">' + briefSummary(S.brief.ans) + '</div>';
  if (S.services && S.services.length) h += '<h3>Servicios CLC elegidos</h3><table><tbody>' + S.services.map(function(id){ var s = svcGet(id); return s ? '<tr><td>' + esc(s.n) + '</td><td></td><td></td><td></td></tr>' : ''; }).join('') + '</tbody></table>';
  // 2) propuesta: solo cuando ya se eligió un diseño o un acabado
  if (!designed){
    h += '<div class="pend"><b>Aún no hay propuesta de remodelación</b><p>Esto es el levantamiento del espacio tal como está. Cuando elijas un diseño en el Diseñador CLC o cambies un acabado, aquí aparecen los acabados elegidos y el cálculo de material.</p><button class="btn p" data-docgo="diseno">Ir al diseñador</button></div>';
  } else {
    var byMat = {}; function add(id, m2){ byMat[id] = (byMat[id] || 0) + m2; }
    h += '<h3>Propuesta · acabados</h3><table><thead><tr><th>Superficie</th><th class="l" style="text-align:left">Acabado</th><th></th><th>m²</th></tr></thead><tbody>';
    h += '<tr><td>Piso</td><td class="l">' + esc(mn(q.floor)) + '</td><td></td><td>' + fmt(q.area) + '</td></tr>'; add(q.floor, q.area);
    h += '<tr><td>Plafón</td><td class="l">' + esc(mn(q.ceil)) + (q.cajillo ? ' · cajillo ' + fmt(q.cajillo.ml) + ' ml' : '') + '</td><td></td><td>' + fmt(q.area) + '</td></tr>'; add(q.ceil, q.area);
    (q.faces || []).forEach(function(w){ if (w.out) return; h += '<tr><td>Muro ' + w.label.slice(1) + (w.kind === 'd' ? ' <small>(división, ' + esc(faceSideName(S, w)) + ')</small>' : '') + '</td><td class="l">' + esc(mn(w.mat)) + (w.off ? ' · no entra' : '') + '</td><td></td><td>' + fmt(w.net) + '</td></tr>'; add(w.mat, w.net); });
    (S.furn || []).forEach(function(f){ if (f.k === 'muro' && f.demo) h += '<tr><td>Muro divisorio</td><td class="l">Se demuele</td><td></td><td>' + fmt((f.w || 0) * (f.h || S.H)) + '</td></tr>'; });
    h += '</tbody></table><h3>Total por acabado</h3><table><tbody>';
    Object.keys(byMat).forEach(function(id){ h += '<tr><td>' + esc(mn(id)) + '</td><td></td><td></td><td>' + fmt(byMat[id]) + ' m²</td></tr>'; });
    h += '</tbody></table>';
    var MT = materials(S);
    if (MT.length){
      h += '<h3>Cálculo de material</h3><p class="note">Cantidades con desperdicio incluido. Aún sin precios.</p><table><thead><tr><th>Concepto</th><th></th><th>Cantidad</th><th>Unidad</th></tr></thead><tbody>';
      var gp = '';
      MT.forEach(function(r){ if (r.g !== gp){ gp = r.g; h += '<tr><td colspan="4" style="font-weight:800;padding-top:12px">' + esc(gp) + '</td></tr>'; } h += '<tr><td>' + esc(r.c) + (r.n ? '<div class="note" style="margin:2px 0 0">' + esc(r.n) + '</div>' : '') + '</td><td></td><td>' + esc(String(r.q)) + '</td><td>' + esc(r.u) + '</td></tr>'; });
      h += '</tbody></table>';
    }
    if (MUE.length){ h += '<h3>Muebles de la propuesta</h3><table><tbody>'; MUE.forEach(function(f){ var it = furnOf(f); h += '<tr><td>' + esc(it.n) + '</td><td></td><td>' + fmt(it.w) + ' × ' + fmt(it.d) + ' m</td><td></td></tr>'; }); h += '</tbody></table>'; }
    try { h += obraPlanHTML(S); } catch (e) { h += '<p class="note">No se pudo armar el plan de obra: ' + esc(String(e && e.message)) + '</p>'; }
  }
  $('pane-doc').innerHTML = h + '</div>';
}
function summaryText(){
  var q = quantities(S), t = 'CLC STUDIO · ' + S.name + '\nSuperficie: ' + fmt(q.area) + ' m² · Perímetro: ' + fmt(q.perim) + ' ml · Altura: ' + fmt(S.H) + ' m\n';
  (q.faces || []).forEach(function(w){ if (!w.out) t += 'Muro ' + w.label.slice(1) + (w.kind === 'd' ? ' (división, ' + faceSideName(S, w) + ')' : '') + ': ' + fmt(w.len) + ' m · ' + mn(w.mat) + ' · ' + fmt(w.net) + ' m² netos\n'; });
  (S.furn || []).forEach(function(f){ if (f.k === 'muro' && f.demo) t += 'Muro divisorio de ' + fmt(f.w) + ' m: se demuele\n'; });
  t += 'Piso: ' + mn(q.floor) + ' · Plafón: ' + mn(q.ceil) + (q.cajillo ? ' con cajillo (' + fmt(q.cajillo.ml) + ' ml)' : ' liso');
  S.ops.forEach(function(o){ t += '\n' + (o.type === 'ventana' ? 'Ventana' : 'Puerta') + ' M' + (o.wall + 1) + ': ' + fmt(o.w) + ' × ' + fmt(o.h); });
  S.furn.forEach(function(f){ t += '\nMueble: ' + furnOf(f).n; });
  var OS = obraSays(S), OP = obraPend(S);
  if (OS.length) t += '\n\nDatos de la visita:\n' + OS.join('\n');
  if (OP.length) t += '\n\nPendiente de confirmar en visita:\n- ' + OP.join('\n- ');
  return t;
}
var DL = null;
function saveFile(name, data){
  if (!DL){ toast('La descarga no está disponible aquí'); return; }
  DL.save({filename: name, data: data}).then(function(){ toast('Guardado'); }, function(e){ if (!e || e.code !== 'declined') toast('No se pudo guardar'); });
}

/* ================= PANEL LATERAL ================= */
function sec(title, body, cls){ return '<section class="sec' + (cls ? ' ' + cls : '') + '">' + (title ? '<h3>' + title + '</h3>' : '') + body + '</section>'; }
function swGrid(cat, cur, act){
  return '<div class="sw-grid">' + LIB.filter(function(m){ return m.cat === cat; }).map(function(m){
    return '<button class="sw' + (m.id === cur ? ' on' : '') + '" data-act="' + act + '" data-id="' + m.id + '">' + swImg(m) + esc(m.n.replace('Lambrín PVC ', 'Lambrín ').replace('Placa PVC ', 'PVC ').replace('Plafón ', '')) + '</button>';
  }).join('') + '</div>';
}
function swImg(m, cls){ // miniatura del material; si aún no existe se genera después sin trabar la pantalla
  if (prevCache[m.id]) return '<img alt="" class="' + (cls || '') + '" src="' + prevCache[m.id] + '">';
  return '<img alt="" class="' + (cls || '') + '" data-mat="' + m.id + '" style="background:' + (m.base || m.color) + '" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==">';
}
var hydT = 0;
function hydrateSwatches(){
  clearTimeout(hydT);
  (function step(){ var im = document.querySelector('img[data-mat]'); if (!im) return; var m = libGet(im.dataset.mat); var u = m ? previewURL(m) : ''; document.querySelectorAll('img[data-mat="' + im.dataset.mat + '"]').forEach(function(x){ x.src = u; x.removeAttribute('data-mat'); }); hydT = setTimeout(step, 16); })();
}
function surfChooser(s3){
  var t = s3 ? s3.t : '';
  return '<div class="row gap12"><button class="btn' + (t === 'floor' ? ' p' : '') + '" data-act="sel" data-t="floor">Piso</button><button class="btn' + (t === 'ceil' ? ' p' : '') + '" data-act="sel" data-t="ceil">Plafón</button><button class="btn' + (t === 'wall' ? ' p' : '') + '" data-act="sel" data-t="wall" data-i="' + (s3 && s3.t === 'wall' ? s3.i : 0) + '">Muros</button></div>';
}
/* ---------- diseñador de muebles a la medida ---------- */
var MODLEDP = [['repisas', 'Bajo cada repisa'], ['vertical', 'Tiras en los costados'], ['arriba', 'Arriba, bañando el fondo'], ['barra', 'En la barra de colgar'], ['zoclo', 'Abajo, luz al piso'], ['cajones', 'En cada cajón'], ['cajillo', 'En el cajillo de arriba']];
function modNs(f, i){ var m = f.mods[i]; if (m.ns != null) return m.ns; var top = f.h - modTD(f), y0 = f.q && f.q.mat === 'tablaroca' ? 0 : 0.098, span = top - y0, step = f.mt === 'alacena' ? 0.32 : 0.36; if (m.t === 'cajones') span -= (m.nc || 4) * 0.2; if (m.t === 'zapatera') span -= 1.15; var n = 0; for (var y = step; y < span - 0.12; y += step) n++; return n; }
var MODMAT = [['mat', '¿De qué se hace?', [['tablaroca', 'Tablaroca (CLC)'], ['tablero', 'Melamina 18 mm (externo)']]], ['canal', 'Canal (grueso de cada pared del mueble)', [[4, 'Canal 4.1 → 7 cm'], [6, 'Canal 6.35 → 9 cm'], [9, 'Canal 9.2 → 12 cm']]],
  ['plAb', 'Plancha corrida abajo (para cajas; sin patas, la cargan las divisiones)', [[0, 'No'], [1, 'Sí']]], ['plAr', 'Plancha corrida arriba (maletero de lado a lado)', [[0, 'No'], [1, 'Sí']]]];
var MODQ = {
  closet: [['p','¿Cuántas personas lo usan?', [[1, '1'], [2, '2'], [3, '3'], [4, '4']]], ['ropa', '¿Cómo guardan la ropa?', [['colg', 'Más colgada'], ['mitad', 'Mitad y mitad'], ['dobl', 'Más doblada']]], ['cajN', '¿Cuántos cajones? (los hace un proveedor externo)', [[0, 'Ninguno'], [4, '4'], [8, '8'], [12, '12']]], ['zapP', '¿Cuántos pares de zapatos?', [[0, 'Ninguno'], [15, '15'], [30, '30'], [45, '45']]], ['zapMix', 'Zapatera', [[1, 'Abajo zapatos, arriba ropa colgada'], [0, 'Zapatera completa']]], ['largo', 'Colgado largo (vestidos, abrigos)', [[1, 'Sí'], [0, 'No']]], ['pue', 'Puertas (proveedor externo)', [['sin', 'Sin puertas'], ['abatibles', 'Abatibles'], ['corredizas', 'Corredizas']]], ['cjl', 'Cajillo de tablaroca arriba, hasta el techo', [[0, 'No'], [1, 'Sí']]], ['led', 'Luz LED', [[1, 'Sí'], [0, 'No']]]],
  ent: [['tv', 'Pantalla', [[55, '55"'], [65, '65"'], [75, '75"'], [85, '85"']]], ['lat', 'Repisas a los lados', [[1, 'Sí'], [0, 'No']]], ['panel', 'Panel de fondo', [['lambrin', 'Lambrín'], ['liso', 'Liso'], ['no', 'Sin panel']]], ['led', 'LED detrás de la pantalla y repisas', [[1, 'Sí'], [0, 'No']]]],
  cocina: [['est', 'Estufa', [[1, 'Sí'], [0, 'No']]], ['tar', 'Tarja', [[1, 'Sí'], [0, 'No']]], ['ref', 'Espacio para refri', [[1, 'Sí'], [0, 'No']]], ['caj', 'Módulos de cajones', [[0, 'Sin'], [1, '1'], [2, '2']]], ['alto', 'Gabinetes arriba', [[1, 'Sí'], [0, 'No']]], ['led', 'LED bajo gabinetes', [[1, 'Sí'], [0, 'No']]]],
  alacena: [['cajN', '¿Cuántos cajones? (externo)', [[0, 'Ninguno'], [4, '4'], [8, '8']]], ['ns', 'Entrepaños por módulo', [[4, '4'], [5, '5'], [6, '6'], [7, '7']]], ['pue', 'Puertas (externo)', [['sin', 'Abierta'], ['abatibles', 'Abatibles']]], ['led', 'Luz LED', [[1, 'Sí'], [0, 'No']]]],
  bano: [['lav', 'Lavabos', [[1, '1'], [2, '2']]], ['esp', 'Espejo con luz', [[1, 'Sí'], [0, 'No']]], ['alto', 'Gabinete arriba', [[1, 'Sí'], [0, 'No']]]],
  taller: [['peg', 'Panel para herramientas', [[1, 'Sí'], [0, 'No']]], ['rep', 'Repisas arriba', [[1, 'Sí'], [0, 'No']]]],
  almacen: [['cajN', '¿Cuántos cajones? (externo)', [[0, 'Ninguno'], [4, '4'], [8, '8'], [12, '12']]], ['ns', 'Entrepaños por módulo', [[3, '3'], [4, '4'], [5, '5'], [6, '6']]], ['pue', 'Puertas (externo)', [['sin', 'Abierto'], ['abatibles', 'Abatibles'], ['corredizas', 'Corredizas']]], ['led', 'Luz LED', [[1, 'Sí'], [0, 'No']]]]
};
function modCatalog(wi){ return sec('Muebles a la medida CLC', '<div class="fgrid">' + Object.keys(MODT).map(function(k){ return '<button class="fi" data-act="modnew" data-v="' + k + '"><b>' + esc(MODT[k].n) + '</b><span>' + (MOD_EXT_ALL[k] ? 'proveedor externo' : 'tablaroca CLC') + '</span></button>'; }).join('') + '</div><p class="note gap8">Se ajusta solo al ancho libre del muro ' + (wi + 1) + ' (sin tapar puertas). Luego eliges con la entrevista, módulo por módulo.</p>'); }
/* ---------- diseñador de clóset paso a paso (entrevista una pregunta a la vez; el 3D se ve cambiar con cada respuesta) ---------- */
function modLedOk(f, k){ if (k === 'barra') return f.mt === 'closet'; if (k === 'cajillo') return !!(f.q && f.q.cjl); if (k === 'cajones') return (f.mods || []).some(function(m){ return m.t === 'cajones'; }); return true; }
function modSetQ(f, kq, vq){ // aplica una respuesta de la entrevista; regresa un aviso (o '')
  var msg = ''; f.q[kq] = /^\d+$/.test(String(vq)) ? parseInt(vq, 10) : vq; if (kq === 'pue') f.open = vq === 'sin' ? 1 : 0;
  if (kq === 'mat' && vq === 'tablaroca'){ f.fin = 'blanco'; if (!f.q.canal) f.q.canal = 4; }
  if (kq === 'led' && f.q.led){ if (!f.q.ledPos || !f.q.ledPos.length) f.q.ledPos = ['repisas']; if (f.q.cjl && f.q.ledPos.indexOf('cajillo') < 0) f.q.ledPos.push('cajillo'); if (!f.open && /^(closet|alacena|almacen)$/.test(f.mt)){ f.open = 1; msg = 'Se muestra por dentro para que veas la luz'; } }
  if (kq === 'cjl'){ var lp = (f.q.ledPos || []).filter(function(p){ return p !== 'cajillo'; });
    if (f.q.cjl){ if (S.H - f.h < 0.2){ f.h = Math.round((S.H - 0.3) * 100) / 100; msg = 'Mueble de ' + fmt(f.h) + ' m y cajillo de 30 cm hasta el techo'; } else msg = 'Cajillo de ' + Math.round((S.H - f.h) * 100) + ' cm hasta el techo'; if (f.q.led) lp.push('cajillo'); }
    f.q.ledPos = lp.length ? lp : ['repisas']; }
  if (kq === 'canal' || kq === 'mat'){ var nw0 = (f.mods || []).length; f.mods = modSplitWide(f, f.mods); if (f.mods.length > nw0) msg = 'Se agregaron divisiones: máximo ' + Math.round(modSpan(f) * 100) + ' cm entre soportes'; }
  if (kq === 'plAb' || kq === 'plAr'){ if (f.q[kq] && !f.open) f.open = 1; }
  else if (!/^(mat|canal|led|cjl)$/.test(kq)){ f.mods = modGen(f); f.custom = 0; }
  return msg;
}
function wizSteps(f){
  var q = f.q || {}, TB = q.mat === 'tablaroca', L = [
    {k: 'p', t: '¿Cuántas personas lo van a usar?', o: [[1, '1 persona'], [2, '2 personas'], [3, '3 personas'], [4, '4 personas']]},
    {k: 'ropa', t: '¿Cómo guardan más su ropa?', h: 'Con esto se decide cuántos tubos de colgar y cuántas repisas lleva.', o: [['colg', 'Más colgada'], ['mitad', 'Mitad y mitad'], ['dobl', 'Más doblada']]},
    {k: 'largo', t: '¿Tienen vestidos, abrigos o trajes largos?', o: [[1, 'Sí'], [0, 'No']]},
    {k: 'zapP', t: '¿Cuántos pares de zapatos quieren guardar?', o: [[0, 'Ninguno'], [15, '15 pares'], [30, '30 pares'], [45, '45 pares']]}];
  if (q.zapP > 0) L.push({k: 'zapMix', t: '¿Cómo quieren la zapatera?', o: [[1, 'Zapatos abajo y ropa colgada arriba'], [0, 'Zapatera completa']]});
  L.push({k: 'cajN', t: '¿Quieren cajones?', h: 'Los cajones los hace un proveedor externo: se cotizan aparte.', o: [[0, 'Sin cajones'], [4, '4 cajones'], [8, '8 cajones'], [12, '12 cajones']]},
    {k: 'pue', t: '¿Lleva puertas?', h: 'Las puertas las hace un proveedor externo.', o: [['sin', 'Abierto, sin puertas'], ['abatibles', 'Abatibles'], ['corredizas', 'Corredizas']]},
    {k: 'acab', t: '¿Qué acabado lleva el mueble?', o: TB ? [['pintura:blanco', 'Pintura blanca'], ['pintura:gris', 'Pintura gris'], ['pintura:negro', 'Pintura negra'], ['pintura:verde', 'Pintura verde salvia'], ['wpc', 'Lambrín'], ['lambrin', 'Panel PVC'], ['placa', 'Placa PVC tipo mármol']] : MODFIN.map(function(c){ return ['fin:' + c[0], c[1]]; })});
  if (TB) L.push({k: 'fondo', t: '¿Qué lleva al fondo (el muro de atrás)?', h: 'Un fondo de otro material hace que el clóset se vea de diseño.', o: [['', 'Igual que el mueble']].concat(acabIds('wpc').slice(0, 3).concat(acabIds('lambrin').slice(0, 3)).map(function(id){ return [id, libGet(id).n]; }))});
  L.push({k: 'cjl', t: '¿Cerramos arriba hasta el techo con un cajillo de tablaroca?', h: 'Se ve más limpio, arriba no junta polvo y ahí se esconde una tira de luz.', o: [[1, 'Sí, con cajillo'], [0, 'No']]},
    {k: 'led', t: '¿Lleva luz LED?', o: [[1, 'Sí'], [0, 'No']]});
  if (q.led) L.push({k: 'ledPos', t: '¿Dónde van las luces?', h: 'Puedes escoger varias. Luego toca «Siguiente».', multi: 1}, {k: 'ledCol', t: '¿De qué color la luz?', color: 1});
  return L;
}
function wizCur(f, k){ var q = f.q || {}; if (k === 'acab') return q.mat !== 'tablaroca' ? 'fin:' + f.fin : (!q.acab || q.acab === 'pintura' ? 'pintura:' + f.fin : q.acab); if (k === 'fondo') return q.fondo || ''; return q[k]; }
function wizApply(f, k, v){
  var q = f.q;
  if (k === 'acab'){ if (/^fin:/.test(v)) f.fin = v.slice(4); else if (/^pintura:/.test(v)){ q.acab = 'pintura'; delete q.acabId; q.nivel = 4; f.fin = v.slice(8); } else { q.acab = v; delete q.acabId; q.nivel = 0; f.open = 1; } return ''; }
  if (k === 'fondo'){ if (v) q.fondo = v; else delete q.fondo; f.open = 1; return ''; }
  return modSetQ(f, k, v);
}
function modCapHTML(f){
  var L = modCheck(f); if (!L.length) return ''; var bad = L.filter(function(x){ return !x[3]; }).length;
  return '<div class="extbox' + (bad ? '' : ' ok') + '"><b>' + (bad ? 'No cabe todo lo que pidió' : 'Cabe todo lo que pidió') + '</b>' + L.map(function(x){ return (x[3] ? '✓ ' : '✗ ') + esc(x[0]) + ': cabe ' + esc(x[1]) + ' · pidió ' + esc(x[2]); }).join('<br>') + (bad ? '<br>Prueba otro diseño, menos zapatera o cajones, más alto o más muro.' : '') + '</div>';
}
function modWizard(f){
  var S0 = wizSteps(f), n = S0.length, i = Math.max(0, Math.min(UI.wiz.i, n)), h = '<div class="wizbar"><i style="width:' + Math.round(i / n * 100) + '%"></i></div>';
  if (i >= n){
    var lm = modLedMl(f), X = modExt(f);
    h += '<p class="wizq">¡Listo! Así queda el clóset</p><p class="note">' + fmt(f.w) + ' × ' + fmt(f.h) + ' m, fondo ' + fmt(f.d) + ' m · ' + esc(modSummary(f.mods)) + '</p>' + modCapHTML(f);
    if (lm.ml) h += '<p class="note gap8">Luz LED: ' + lm.keys.map(function(k){ return MODLEDN[k] + ' ' + fmt(lm.by[k], 1) + ' m'; }).join(', ') + ' (total ' + fmt(lm.ml, 1) + ' m).</p>';
    var cj = modCjl(f, S.H); if (cj) h += '<p class="note gap4">Cajillo de ' + Math.round(cj.h * 100) + ' cm hasta el techo.</p>';
    h += '<div class="extbox' + (X.any ? '' : ' ok') + '">' + (X.any ? '<b>Proveedor externo</b>' + esc(modExtText(X)) + '.' : '<b>Todo lo hace CLC</b>Tablaroca, repisas y LED.') + '</div>';
    h += '<div class="row gap12"><button class="btn p" data-act="wizexit">Listo</button><button class="btn" data-act="wizstart">Volver a empezar</button></div><p class="note gap8">Después puedes mover cada módulo, cambiar medidas o escoger otro diseño.</p>';
    return h;
  }
  var st = S0[i], cur = wizCur(f, st.k);
  h += '<p class="note">Pregunta ' + (i + 1) + ' de ' + n + '</p><p class="wizq">' + esc(st.t) + '</p>' + (st.h ? '<p class="note">' + esc(st.h) + '</p>' : '');
  if (st.multi){ var lp = f.q.ledPos && f.q.ledPos.length ? f.q.ledPos : ['repisas']; h += '<div class="wizopts">' + MODLEDP.filter(function(p){ return modLedOk(f, p[0]); }).map(function(p){ return '<button class="' + (lp.indexOf(p[0]) >= 0 ? 'on' : '') + '" data-act="wizledp" data-v="' + p[0] + '">' + (lp.indexOf(p[0]) >= 0 ? '✓ ' : '') + esc(p[1]) + '</button>'; }).join('') + '</div><div class="row gap8"><button class="btn p" data-act="wiznext">Siguiente</button></div>'; }
  else if (st.color) h += ledChips('wizcol', f.q.ledCol || 'calido');
  else h += '<div class="wizopts">' + st.o.map(function(o){ return '<button class="' + (String(cur) === String(o[0]) ? 'on' : '') + '" data-act="wizans" data-v="' + esc(String(o[0])) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>';
  h += '<div class="row gap12">' + (i ? '<button class="btn sm" data-act="wizback">‹ Atrás</button>' : '') + '<button class="btn sm" data-act="wiznext">Saltar</button><button class="btn sm" data-act="wizexit">Ver todo el editor</button></div>';
  return h;
}
/* ===== Datos de la visita: se contestan con toques; "No sé" guarda null y queda pendiente de confirmar en obra ===== */
function obq(path, cur, list){
  return '<div class="chips gap8">' + list.concat([['nose', 'No sé']]).map(function(c){ var on = c[0] === 'nose' ? cur === null : cur != null && String(cur) === String(c[0]); return '<button class="' + (on ? 'on' : '') + '" data-act="obq" data-k="' + path + '" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
}
function obqMulti(path, cur, list){ cur = cur || []; return '<div class="chips gap8">' + list.map(function(c){ return '<button class="' + (cur.indexOf(c[0]) >= 0 ? 'on' : '') + '" data-act="obqm" data-k="' + path + '" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>'; }
function obraVal(v){ if (v === 'nose') return null; if (v === 'true') return true; if (v === 'false') return false; if (v !== '' && !isNaN(Number(v))) return Number(v); return v; }
function obraRoot(path){ /* 'f.<uid>.x' = un mueble; lo demás va en S.visita (S.obra es el nombre de la obra) */
  var p = path.split('.'); if (p[0] === 'f'){ var u = p[1], f = (S.furn || []).filter(function(g){ return g.uid === u; })[0]; return f ? {o: f, p: p.slice(2)} : null; }
  S.visita = S.visita && typeof S.visita === 'object' ? S.visita : {}; return {o: S.visita, p: p};
}
function obraSet(path, v){ var r = obraRoot(path); if (!r) return; var o = r.o, p = r.p, i;
  for (i = 0; i < p.length - 1; i++){ if (!o[p[i]] || typeof o[p[i]] !== 'object') o[p[i]] = {}; o = o[p[i]]; }
  if (v === undefined) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = v;
}
function obraGet(path){ var r = obraRoot(path); if (!r) return undefined; var o = r.o; for (var i = 0; i < r.p.length; i++){ if (o == null || typeof o !== 'object') return undefined; o = o[r.p[i]]; } return o; }
function obraInstHTML(i){ var I = (visitaOf(S).inst || {})[i], hay = I ? I.hay : undefined, h = '<p class="note gap8">¿Hay contactos, apagadores o tubería en este muro?</p>' + obq('inst.' + i + '.hay', hay, [['true', 'Sí hay'], ['false', 'No hay']]);
  if (hay) h += '<p class="note gap8">¿Dónde, más o menos? (viendo el muro de frente; puede ser varias)</p>' + obqMulti('inst.' + i + '.alto', I.alto, [['abajo', 'Abajo (contactos)'], ['medio', 'A media altura (apagadores)'], ['arriba', 'Arriba']]) + obqMulti('inst.' + i + '.lado', I.lado, [['izq', 'Izquierda'], ['centro', 'Centro'], ['der', 'Derecha']]);
  return h; }
function obraPipeHTML(f, k, nm, hs){ var u = furnUid(f), lv = f.lav || {}, o = lv[k], p = 'f.' + u + '.lav.' + k, h = '<p class="note gap8"><b>' + nm + '</b>: ¿a qué altura sale del piso?</p><div class="chips gap8">';
  h += hs.map(function(v){ return '<button class="' + (o && o.h === v ? 'on' : '') + '" data-act="obq" data-k="' + p + '.h" data-v="' + v + '">' + Math.round(v * 100) + ' cm</button>'; }).join('') + '<button class="' + (o === null ? 'on' : '') + '" data-act="obq" data-k="' + p + '" data-v="nose">No sé</button></div>';
  if (o !== null){ h += '<div class="row gap8"><label class="f">Otra altura (cm)<input data-obf="' + p + '.h" type="number" step="1" inputmode="numeric" value="' + (o && o.h != null ? Math.round(o.h * 100) : '') + '"></label><label class="f">Desde la esquina izquierda (cm)<input data-obf="' + p + '.x" type="number" step="1" inputmode="numeric" value="' + (o && o.x != null ? Math.round(o.x * 100) : '') + '"></label></div>';
    h += '<div class="chips gap8"><button class="' + (o && o.x != null && o.x === obraLavX(S, f) ? 'on' : '') + '" data-act="obqx" data-k="' + p + '.x" data-u="' + u + '">Al centro del ' + obraLavN(f) + '</button></div>'; }
  return h; }
function obraLavHTML(f){ var u = furnUid(f), lv = f.lav || {}, n = obraLavN(f);
  return '<p class="sub gap12">' + (n === 'lavabo' ? 'Lavabo' : 'Tarja') + ' · ' + esc(f.label || 'mueble') + '</p>' + obq('f.' + u + '.lav.tipo', lv.tipo, OBRA_LAVT) +
    '<p class="note gap8">Ancho del ' + n + '</p>' + obq('f.' + u + '.lav.ancho', lv.ancho, [[0.4, '40 cm'], [0.5, '50 cm'], [0.6, '60 cm'], [0.8, '80 cm']]) +
    '<label class="f gap8">Modelo (opcional)<input data-obf="f.' + u + '.lav.modelo" data-obt="s" type="text" autocomplete="off" value="' + esc(lv.modelo || '') + '"></label>' +
    obraPipeHTML(f, 'desague', 'Desagüe', [0.4, 0.45, 0.5, 0.55]) + obraPipeHTML(f, 'toma', 'Toma de agua', [0.5, 0.55, 0.6]); }
function obraModHTML(f){ /* lo que necesita saber el colaborador para fijar este mueble */
  if (f.k !== 'mod' || f.exist || f.wall == null || !S.pts[f.wall]) return '';
  var M = visitaOf(S).muros || {}, i = f.wall, h = '<p class="sub gap12">Datos para instalarlo</p><p class="note gap4">Si no sabes, toca «No sé»: queda pendiente de confirmar en la visita.</p>';
  h += '<p class="note gap8">¿De qué es el muro M' + (i + 1) + '?</p>' + obq('muros.' + i, M[i], OBRA_MAT);
  if (M[i] === 'tablaroca') h += '<p class="note gap8">¿El mueble va sobre el piso o colgado (sin tocar el piso)?</p>' + obq('f.' + furnUid(f) + '.colgado', f.colgado, [['false', 'Sobre el piso'], ['true', 'Colgado']]) + obraInstHTML(i);
  if (obraHasLav(f)) h += obraLavHTML(f);
  return h;
}
function obraCard(){
  var O = visitaOf(S), PD = obraPend(S), h = '<p class="note">Lo que el colaborador necesita saber antes de llegar. Contesta con un toque; si no sabes, «No sé» y queda pendiente de confirmar en la visita.</p>';
  h += '<p class="note gap4">' + (PD.length ? '<b>Faltan ' + PD.length + '</b> por confirmar' : '<b>✓ Todo contestado</b>') + '</p>';
  h += '<p class="sub gap12">Piso</p><p class="note gap4">Con loseta no se usa la pistola de fulminante.</p>' + obq('loseta', O.loseta, [['true', 'Con loseta'], ['false', 'Sin loseta (concreto)']]);
  h += '<p class="sub gap12">Techo</p>' + obq('techo', O.techo, [['losa', 'Losa de concreto'], ['plafon', 'Plafón de tablaroca']]);
  h += '<p class="sub gap12">¿La obra está ocupada?</p><p class="note gap4">Consultorio, negocio o casa funcionando mientras se trabaja.</p>' + obq('ocupada', O.ocupada, [['true', 'Sí, sigue funcionando'], ['false', 'No, está vacía']]);
  h += '<p class="sub gap12">¿Hay otros contratistas trabajando al mismo tiempo?</p>' + obq('otros', O.otros, [['true', 'Sí'], ['false', 'No']]);
  var M = O.muros || {};
  obraWalls(S).forEach(function(i){ var FS = obraMods(S).filter(function(f){ return f.wall === i; });
    h += '<p class="sub gap12">Muro M' + (i + 1) + ' · ' + esc(FS.map(function(f){ return f.label || 'mueble'; }).join(', ')) + '</p><p class="note gap4">¿De qué es el muro?</p>' + obq('muros.' + i, M[i], OBRA_MAT);
    if (M[i] === 'tablaroca'){ FS.forEach(function(f){ h += '<p class="note gap8">' + esc(f.label || 'Mueble') + ': ¿sobre el piso o colgado?</p>' + obq('f.' + furnUid(f) + '.colgado', f.colgado, [['false', 'Sobre el piso'], ['true', 'Colgado']]); }); h += obraInstHTML(i); } });
  (S.furn || []).forEach(function(f){ if (obraHasLav(f)) h += obraLavHTML(f); });
  if (PD.length) h += '<p class="sub gap12">Pendiente de confirmar en la visita</p><ul class="note">' + PD.map(function(s){ return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>';
  return sec('', '<details class="more"><summary>Datos de la visita para la obra</summary><div>' + h + '</div></details>');
}
function modEditor(f){
  if (UI.wiz && UI.wiz.u === f.uid && f.mt === 'closet' && !f.exist) return sec('Diseñar el clóset<small>paso a paso</small>', modWizard(f));
  var it = furnOf(f), q = f.q || {}, h = '', ma = modArea(f), ms = UI.modSel, EXI = !!f.exist;
  if (f.mt === 'closet' && !EXI) h += '<button class="btn p wide" data-act="wizstart">Diseñar el clóset paso a paso</button>';
  if (EXI){ // clóset o repisas que ya están en el local (salieron del escaneo): se ve fiel y no se cotiza
    h += '<div class="extbox ok"><b>Ya existe en el local</b>Salió del escaneo. No se cotiza. Corrige aquí sus medidas y módulos para que quede igual al real.</div>';
    h += '<div class="row gap8"><button class="btn" data-act="modexnew">Rehacerlo nuevo (cotizar)</button><button class="btn d" data-act="fdel">Quitar del cuarto</button></div>';
  } else h += '<div class="row"><button class="btn" data-act="fdup">Duplicar</button><button class="btn" data-act="modopen">' + (f.open ? 'Con puertas' : 'Ver por dentro') + '</button><button class="btn d" data-act="fdel">Quitar</button></div>';
  // diseños opcionales: cada uno se arma a la medida de este mueble
  var VV = EXI ? [] : MODVAR[f.mt] || [];
  if (VV.length) h += '<p class="sub gap12">Diseños para escoger</p><div class="mvars">' + VV.map(function(v, i){ var c = JSON.parse(JSON.stringify(f)); modApplyQ(c, v[2], v[3]); return '<button class="mvar' + (f.variant === i && !f.custom ? ' on' : '') + '" data-act="modvar" data-v="' + i + '"><b>' + esc(v[0]) + '</b><span>' + esc(v[1]) + '</span><em>' + esc(modSummary(c.mods)) + '</em>' + (function(){ var x = modExt(c); return x.any ? '<em class="ext">Externo: ' + esc(modExtText(x)) + '</em>' : '<em class="clc">Todo lo hace CLC</em>'; })() + '</button>'; }).join('') + '</div>';
  h += '<div class="row gap12"><label class="f">Ancho (m)<input data-fld="fw" type="number" step="0.01" inputmode="decimal" value="' + fmt(it.w) + '"></label><label class="f">Fondo (m)<input data-fld="fd" type="number" step="0.01" inputmode="decimal" value="' + fmt(it.d) + '"></label><label class="f">Alto (m)<input data-fld="fh" type="number" step="0.01" inputmode="decimal" value="' + fmt(it.h) + '"></label></div>';
  h += '<div class="row gap8">' + (f.wall != null ? '<button class="btn sm" data-act="modfit">Ajustar a todo el muro</button>' : '') + (/^(closet|alacena|almacen)$/.test(f.mt) ? '<button class="btn sm" data-act="modtecho">Hasta el techo</button>' : '') + '</div>' + (EXI ? '' : '<p class="note gap4">Al cambiar el ancho, los módulos se rearman solos' + (f.custom ? ' (ya los ajustaste a mano: se estiran parejo; escoge un diseño para rearmar)' : '') + '.</p>');
  if (!EXI) h += '<p class="sub gap12">Necesidades del cliente</p>';
  (EXI ? [] : (/^(closet|alacena|almacen)$/.test(f.mt) ? MODMAT : []).concat(MODQ[f.mt] || [])).forEach(function(Q){ if (Q[0] === 'canal' && q.mat !== 'tablaroca') return; h += '<p class="sub gap12">' + Q[1] + '</p>' + chipRow('modq', q[Q[0]] == null && /^pl/.test(Q[0]) ? 0 : q[Q[0]], Q[2]).replace(/data-act="modq"/g, 'data-act="modq" data-k="' + Q[0] + '"');
    if (Q[0] === 'led' && q.led){
      if (/^(closet|alacena|almacen)$/.test(f.mt)){ var lp = q.ledPos && q.ledPos.length ? q.ledPos : ['repisas']; h += '<p class="sub gap8">¿Dónde quiere las luces? (puede ser varias)</p><div class="chips gap8">' + MODLEDP.filter(function(p){ return modLedOk(f, p[0]); }).map(function(p){ return '<button class="' + (lp.indexOf(p[0]) >= 0 ? 'on' : '') + '" data-act="modledp" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>'; }
      h += '<p class="sub gap8">Color de la luz</p>' + ledChips('modledc', q.ledCol || 'calido'); } });
  var TBm = q.mat === 'tablaroca' && /^(closet|alacena|almacen)$/.test(f.mt), AC = TBm ? modAcab(f) : null;
  if (TBm && !EXI){ // recubrimiento del mueble de tablaroca y su nivel de acabado
    h += '<p class="sub gap12">Acabado del mueble</p>' + chipRow('modacab', AC.acab, MODACAB);
    if (AC.acab !== 'pintura') h += '<div class="chips gap8">' + acabIds(AC.acab).map(function(id){ var m = libGet(id); return '<button class="' + (AC.id === id ? 'on' : '') + '" data-act="modacid" data-v="' + id + '">' + esc(m.n) + '</button>'; }).join('') + '</div>';
  }
  if (!TBm || AC.acab === 'pintura') h += '<p class="sub gap12">' + (TBm ? 'Color de la pintura' : 'Acabado') + '</p><div class="chips gap8 ledc">' + MODFIN.map(function(c){ return '<button class="' + (f.fin === c[0] ? 'on' : '') + '" data-act="modfin" data-v="' + c[0] + '"><i style="background:' + c[2] + '"></i>' + c[1] + '</button>'; }).join('') + '</div>';
  if (TBm && !EXI){
    var NV = nivelOf(AC.nivel);
    h += '<p class="sub gap12">Nivel de acabado de la tablaroca</p>' + chipRow('modniv', NV[0], NIVELES.map(function(n){ return [n[0], n[1]]; })) + '<p class="note gap4">' + esc(NV[2]) + (AC.acab !== 'pintura' && NV[0] > 1 ? ' (si se va a recubrir, basta nivel 0 o 1)' : '') + '</p>';
    h += '<p class="sub gap12">Al fondo del mueble</p><div class="chips gap8"><button class="' + (!AC.fondo ? 'on' : '') + '" data-act="modfondo" data-v="">Igual que el mueble</button>' + ['wpc', 'lambrin', 'placa'].map(function(sy){ return acabIds(sy).map(function(id){ return '<button class="' + (AC.fondo === id ? 'on' : '') + '" data-act="modfondo" data-v="' + id + '">' + esc(libGet(id).n) + '</button>'; }).join(''); }).join('') + '</div>';
    var tw = modTooWide(f); h += '<p class="note gap8">Resistencia: divisiones verticales a no más de ' + Math.round(modSpan(f) * 100) + ' cm' + (q.plAb || q.plAr ? '; las planchas corridas se apoyan en cada división' : '') + '.</p>' + (tw ? '<div class="extbox"><b>Falta soporte</b>' + tw + ' módulo(s) pasan de ' + Math.round(modSpan(f) * 100) + ' cm. <button class="btn sm" data-act="modsoporte">Agregar divisiones</button></div>' : '');
  }
  h += modCapHTML(f);
  h += '<p class="sub gap12">Módulos (de izquierda a derecha, viéndolo de frente)</p><div class="chips gap8">' + (f.mods || []).map(function(m, i){ return '<button class="' + (ms === i ? 'on' : '') + '" data-act="modsel" data-v="' + i + '">' + (i + 1) + '. ' + esc(MODN[m.t] || m.t) + ' · ' + Math.round(m.w * 100) + ' cm</button>'; }).join('') + '</div>';
  if (ms != null && f.mods[ms]){
    h += '<div class="objsel gap8"><b>Módulo ' + (ms + 1) + '</b><span>' + Math.round(f.mods[ms].w * 100) + ' cm · hueco libre ' + Math.round(modClear(f, ms) * 100) + ' cm</span>' + chipRow('modt', f.mods[ms].t, (MODOPT[f.mt] || []).map(function(t){ return [t, MODN[t]]; })) +
      '<div class="row gap8"><button class="btn sm" data-act="modw" data-v="-0.05">− 5 cm</button><button class="btn sm" data-act="modw" data-v="-0.01">− 1 cm</button><button class="btn sm" data-act="modw" data-v="0.01">+ 1 cm</button><button class="btn sm" data-act="modw" data-v="0.05">+ 5 cm</button></div>' +
      (f.mods[ms].t === 'cajones' ? '<div class="row gap8 stp"><span class="sub">Cajones: <b>' + (f.mods[ms].nc || 4) + '</b></span><button class="btn sm" data-act="modnc" data-v="-1">−</button><button class="btn sm" data-act="modnc" data-v="1">+</button></div>' : '') +
      (/^(repisas|cajones|zapatera|puertas|alacena)$/.test(f.mods[ms].t) && /^(closet|alacena|almacen)$/.test(f.mt) ? '<div class="row gap8 stp"><span class="sub">Entrepaños: <b>' + modNs(f, ms) + '</b></span><button class="btn sm" data-act="modns" data-v="-1">−</button><button class="btn sm" data-act="modns" data-v="1">+</button></div>' : '') +
      '<div class="row gap8"><button class="btn sm" data-act="modsplit">Dividir en dos</button><button class="btn sm d" data-act="moddel">Quitar módulo</button><button class="btn sm" data-act="modsel" data-v="">Listo</button></div></div>';
  }
  if (!EXI) h += '<p class="note gap12">' + esc(it.n) + ': ' + fmt(it.w) + ' × ' + fmt(it.h) + ' m, fondo ' + fmt(it.d) + ' m, ' + (f.mods || []).length + ' módulos, acabado ' + esc((MODFIN.filter(function(c){ return c[0] === f.fin; })[0] || ['', ''])[1].toLowerCase()) + '. Material aproximado: ' + (ma.tabla ? fmt(ma.m2, 1) + ' m² de tablaroca (' + ma.hojas + ' hojas), ' + fmt(ma.canalMl, 1) + ' ml de canal ' + canalN(ma.canal) + '; cada pared del mueble mide ' + Math.round(ma.td * 100) + ' cm de grueso.' : fmt(ma.m2, 1) + ' m² de tablero (' + ma.hojas + ' hojas de 1.22 × 2.44).') + '</p>';
  var X = modExt(f); if (!EXI) h += '<div class="extbox' + (X.any ? '' : ' ok') + '">' + (X.any ? '<b>Proveedor externo</b>' + esc(modExtText(X)) + '. CLC no fabrica puertas, cajones ni melamina: esto se cotiza aparte con el proveedor.' : '<b>Todo lo hace CLC</b>Tablaroca, repisas y LED, sin puertas ni cajones.') + '</div>';
  if (!EXI) h += obraModHTML(f);
  h += stepRow() + arrows4('fmove');
  return sec(esc(it.n) + '<small>' + fmt(it.w) + ' × ' + fmt(it.h) + ' m</small>', h);
}
function furnEditor(){
  var f = S.furn[UI.sel.n], it = furnOf(f);
  if (f.k === 'mod') return modEditor(f);
  return sec(esc(it.n) + '<small>' + fmt(it.w) + ' × ' + fmt(it.d) + ' m</small>',
    '<div class="row"><button class="btn" data-act="frot">Girar 90°</button><button class="btn" data-act="fdup">Duplicar</button><button class="btn d" data-act="fdel">Quitar</button></div>' +
    '<div class="row gap12"><label class="f">' + (f.k === 'muro' || f.k === 'ceja' ? 'Largo' : 'Ancho') + ' (m)<input data-fld="fw" type="number" step="0.01" inputmode="decimal" value="' + fmt(it.w) + '"></label><label class="f">' + (f.k === 'muro' || f.k === 'ceja' ? 'Grueso' : 'Fondo') + ' (m)<input data-fld="fd" type="number" step="0.01" inputmode="decimal" value="' + fmt(it.d) + '"></label><label class="f">' + (f.k === 'ceja' ? 'Caída' : 'Alto') + ' (m)<input data-fld="fh" type="number" step="0.01" inputmode="decimal" value="' + fmt((f.k === 'columna' || f.k === 'muro') && !f.h ? S.H : it.h) + '"></label></div>' +
    (f.k === 'muro' ? '<p class="sub gap12">Canal del muro (grueso terminado con tablaroca en las dos caras)</p>' + chipRow('fcanal', f.canal || (f.auto ? '' : canalOfD(f.d || 0.09)), CANALES.map(function(c){ return [c[0], 'Canal ' + c[1] + ' → ' + Math.round(c[2] * 100) + ' cm']; })) + (f.auto ? '' : '<p class="sub gap12">Nivel de acabado de la tablaroca</p>' + chipRow('fniv', nivelOf(f.nivel)[0], NIVELES.map(function(n){ return [n[0], n[1]]; })) + '<p class="note gap4">' + esc(nivelOf(f.nivel)[2]) + '</p>') : '') +
    stepRow() + arrows4('fmove') +
    '<p class="note gap8">También puedes arrastrarlo en la planta.</p>');
}
/* paso para mover: 1 cm (fino) o 10 cm */
function mstep(){ return UI.mstep || 0.01; }
function stepRow(){ var s = mstep(); return '<div class="row gap12 stp"><span class="sub">Mover de</span><button class="btn sm' + (s < 0.05 ? ' p' : '') + '" data-act="mstep" data-v="0.01">1 cm</button><button class="btn sm' + (s >= 0.05 ? ' p' : '') + '" data-act="mstep" data-v="0.1">10 cm</button></div>'; }
function arrows4(act){ return '<div class="arrows gap8"><span></span><button data-act="' + act + '" data-dx="0" data-dy="-1" aria-label="Arriba">↑</button><span></span><button data-act="' + act + '" data-dx="-1" data-dy="0" aria-label="Izquierda">←</button><button data-act="' + act + '" data-dx="0" data-dy="1" aria-label="Abajo">↓</button><button data-act="' + act + '" data-dx="1" data-dy="0" aria-label="Derecha">→</button></div>'; }
/* puerta o ventana: medidas y moverla a lo largo del muro */
function opEditor(){
  var o = S.ops[UI.sel.n], e = edgeInfo(S.pts, o.wall);
  return sec((o.type === 'ventana' ? 'Ventana' : 'Puerta') + '<small>muro ' + (o.wall + 1) + '</small>',
    '<div class="row"><label class="f">Ancho (m)<input data-fld="op.w" type="number" step="0.01" inputmode="decimal" value="' + fmt(o.w) + '"></label><label class="f">Alto (m)<input data-fld="op.h" type="number" step="0.01" inputmode="decimal" value="' + fmt(o.h) + '"></label></div>' +
    '<div class="row gap8"><label class="f">Antepecho (m)<input data-fld="op.sill" type="number" step="0.01" inputmode="decimal" value="' + fmt(o.sill) + '"></label><label class="f">Centro desde el inicio (m)<input data-fld="op.pos" type="number" step="0.01" inputmode="decimal" value="' + fmt(o.pos) + '"></label></div>' +
    stepRow() + '<div class="row gap8 opmv"><button class="btn" data-act="opmove" data-dx="-1">← Izquierda</button><button class="btn" data-act="opmove" data-dx="1">Derecha →</button></div>' +
    '<div class="row gap8 opmv"><button class="btn" data-act="opmove" data-dy="1">↑ Subir</button><button class="btn" data-act="opmove" data-dy="-1">↓ Bajar</button></div>' +
    '<p class="note gap8">Izquierda y derecha como la ves desde dentro del cuarto. Muro de ' + fmt(e.len) + ' m.</p>' +
    '<div class="row gap12"><button class="btn d" data-act="delop">Quitar</button>' + (UI.tab === 'diseno' ? '<button class="btn" data-act="opdone">Listo</button>' : '') + '</div>');
}
/* al cambiar luces o plafón: si se ve solo el escaneo o la vista Fiel, pasa al diseño para que el cambio se vea */
function showDesign(){ if (T.meshG && meshModeNow() !== 'model'){ T.meshMode = 'model'; applyMeshMode(); } }
/* colores de LED (botones con muestra) */
function ledChips(act, cur){ return '<div class="chips gap8 ledc">' + LED_COLS.map(function(c){ return '<button class="' + (cur === c[0] ? 'on' : '') + '" data-act="' + act + '" data-v="' + c[0] + '"><i style="background:' + c[2] + '"></i>' + c[1] + '</button>'; }).join('') + '</div>'; }
function chipRow(act, cur, list){ return '<div class="chips gap8">' + list.map(function(c){ return '<button class="' + (String(cur) === String(c[0]) ? 'on' : '') + '" data-act="' + act + '" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>'; }
/* LED, perfiles, cielo estrellado, bocinas y plafón parcial */
function ceilExtrasCard(){
  var cs = S.cs, h = '', caj = cs.type === 'cajillo' && !cs.part && !regOn(S);
  if (regOn(S)){ // plafón registrable: tamaño de placa y cuánto baja de la losa
    var rA = polyArea(S.pts), rs = +cs.regSize === 122 ? 122 : 61;
    h += '<p class="sub">Plafón registrable</p>' + chipRow('regsize', rs, [[61, 'Placas 61 × 61'], [122, 'Placas 61 × 122']]);
    h += '<div class="row gap8"><label class="f">Bajada desde la losa (cm)<input data-fld="cs.regDrop" type="number" step="1" inputmode="numeric" value="' + Math.round(regDrop(S) * 100) + '"></label></div>';
    h += '<p class="note gap8">Queda a ' + fmt(S.H - regDrop(S)) + ' m del piso · ' + fmt(rA) + ' m² · unas ' + Math.ceil(rA / (rs === 122 ? 0.7442 : 0.3721) * 1.05) + ' placas. Las lámparas van como panel LED de 61 × 61.</p><div class="gap12"></div>';
  }
  if (caj){
    h += '<label style="display:block"><input type="checkbox" data-fld="cs.led"' + (cs.led ? ' checked' : '') + '> Tira LED en el cajillo</label>';
    if (cs.led) h += '<p class="sub gap12">Hacia dónde alumbra</p>' + chipRow('ledpos', cs.ledPos || 'ceja', [['ceja', 'Sacado: refleja en el plafón'], ['muro', 'Pegado al muro: baja por la pared'], ['ambos', 'Los dos']]) + '<p class="sub gap12">Color</p>' + ledChips('ledcol', cs.ledCol || 'calido');
  } else {
    h += '<label style="display:block"><input type="checkbox" data-fld="cs.ledLiso"' + (cs.ledLiso ? ' checked' : '') + '> Tira LED perimetral (luz que baña los muros)</label>';
    if (cs.ledLiso) h += '<p class="sub gap12">Color</p>' + ledChips('ledcol', cs.ledCol || 'calido');
  }
  var ps = cs.prof || 'none';
  h += '<p class="sub gap12">Perfiles LED empotrados</p>' + chipRow('prof', ps, [['none', 'Ninguno'], ['lineas', 'Líneas'], ['cuadro', 'Cuadro'], ['doble', 'Doble cuadro'], ['centro', 'Al centro'], ['cruz', 'Cruz']]);
  if (ps === 'lineas') h += '<p class="sub gap8">Cuántas líneas</p>' + chipRow('profn', cs.profN || 3, [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']]);
  if (ps !== 'none') h += '<p class="sub gap8">Color de los perfiles</p>' + ledChips('profcol', cs.profCol || cs.ledCol || 'calido') + '<p class="note gap8">' + fmt(profLen(S), 1) + ' m de perfil LED.</p>';
  h += '<p class="sub gap12">Servicios especiales CLC</p><label style="display:block"><input type="checkbox" data-fld="cs.stars"' + (cs.stars ? ' checked' : '') + '> Cielo estrellado (fibra óptica)</label>';
  h += '<p class="sub gap8">Plafón con sonido: bocinas empotradas</p>' + chipRow('spk', cs.spk || 0, [[0, 'Sin bocinas'], [2, '2'], [4, '4'], [6, '6']]);
  if (cs.spk && cs.type === 'cajillo') h += '<p class="sub gap8">¿Dónde van las bocinas?</p>' + chipRow('spkat', cs.spkAt || 'liso', [['liso', 'En el plafón liso (centro)'], ['cajillo', 'En el cajillo (orilla)']]);
  var pt = cs.part;
  h += '<p class="sub gap12">Plafón parcial</p><label style="display:block"><input type="checkbox" data-fld="cs.part"' + (pt ? ' checked' : '') + '> Plafón solo en una parte; el resto, losa a la vista</label>';
  if (pt){
    var pi = partInfo(S);
    h += '<div class="row gap8"><button class="btn sm" data-act="partwall" data-v="-1">←</button><span class="sub" style="margin:0;flex:1;text-align:center">Desde el muro ' + (pt.w + 1) + '</span><button class="btn sm" data-act="partwall" data-v="1">→</button></div>';
    h += '<div class="row gap8"><label class="f">Hasta (m del muro)<input data-fld="part.d" type="number" step="0.05" inputmode="decimal" value="' + fmt(pt.d) + '"></label><label class="f">Bajada del plafón (cm)<input data-fld="part.h" type="number" step="1" inputmode="numeric" value="' + Math.round((pt.h || 0.3) * 100) + '"></label></div>';
    h += '<p class="note gap8">' + (pi ? 'Plafón ' + fmt(polyArea(pi.A)) + ' m² · losa a la vista ' + fmt(polyArea(pi.B)) + ' m² · cierre de ' + fmt(pi.cut.reduce(function(a, s){ return a + Math.hypot(s[1].x - s[0].x, s[1].y - s[0].y); }, 0)) + ' m.' : 'Esa distancia no corta el cuarto: ajústala.') + '</p>';
  }
  return sec('LED y extras del plafón', h);
}
/* lámparas empotradas: cuántas, dónde y color de luz */
function lampCard(){
  var cs = S.cs, h = '<label style="display:block"><input type="checkbox" data-fld="cs.spots"' + (cs.spots ? ' checked' : '') + '> Lámparas empotradas</label>';
  if (cs.spots){
    var LP = lampsOf(S), n = LP.length, cust = !!(cs.lamps && cs.lamps.length), auto = lampAuto(S);
    h += '<p class="sub gap12">Cuántas lámparas</p><div class="chips gap8">' + [[0, 'Auto (' + auto + ')'], [4, '4'], [6, '6'], [8, '8'], [9, '9'], [12, '12'], [16, '16']].map(function(c){ var on = !cust && ((c[0] === 0 && !cs.nLamps) || c[0] === cs.nLamps); return '<button class="' + (on ? 'on' : '') + '" data-act="lampn" data-v="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>';
    h += '<p class="sub gap12">Color de la luz</p><div class="row gap8">' + [['frio', 'Fría'], ['neutro', 'Neutra'], ['calido', 'Cálida'], ['cct', '3 tonos']].map(function(t){ return '<button class="btn sm' + ((cs.temp || 'neutro') === t[0] ? ' p' : '') + '" data-act="lampk" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + (cs.temp === 'cct' ? '<p class="note gap4">Lámparas de 3 tonos: cambian entre fría, neutra y cálida apagando y prendiendo el apagador.</p>' : '');
    var ls = UI.lampSel;
    if (ls != null && LP[ls]){
      h += '<div class="objsel gap12"><b>Lámpara ' + (ls + 1) + ' de ' + n + '</b><span>' + fmt(LP[ls].x) + ', ' + fmt(LP[ls].y) + '</span>' + stepRow() + arrows4('lampmove') + '<div class="row gap8"><button class="btn d" data-act="lampdel">Quitar esta</button><button class="btn" data-act="lampsel" data-v="">Listo</button></div></div>';
    }
    h += '<div class="row gap12"><button class="btn" data-act="lampadd">Agregar lámpara</button>' + (cust ? '<button class="btn" data-act="lampn" data-v="' + (cs.nLamps || 0) + '">Acomodar parejo</button>' : '') + '</div>';
    h += '<p class="note gap8">' + n + ' lámpara' + (n === 1 ? '' : 's') + (cust ? ' (acomodadas a mano)' : '') + '. Toca una lámpara en el 3D para moverla o quitarla. Va en plafón liso y en cajillo.</p>';
  }
  return sec('Iluminación del plafón', h);
}
/* muros nuevos, zonas de la obra y distribución por giro del negocio */
function zoneCard(){
  var Z = zoneList(S), nz = Z.length || 1, h = '';
  var nm = S.furn.filter(function(f){ return f.k === 'muro' && !f.auto; }).length;
  h += '<div class="row"><button class="btn" data-act="addfurn" data-k="muro">Agregar muro divisorio</button></div><p class="note gap8">' + (nm ? nm + ' muro' + (nm > 1 ? 's' : '') + ' nuevo' + (nm > 1 ? 's' : '') + ' de tablaroca (se cotizan en el material). ' : '') + 'Tócalo en el plano para moverlo, girarlo o cambiar su largo; para quitar un muro existente selecciónalo y bórralo.</p>';
  h += '<p class="note gap12"><b>Zonas de la obra</b>: parte el local y apaga las zonas que el cliente no quiere remodelar; no entran en el material.</p>' + chipRow('zonen', String(nz), [['1', 'Todo junto'], ['2', '2 zonas'], ['3', '3 zonas'], ['4', '4 zonas']]);
  if (Z.length){
    h += Z.map(function(z, i){ return '<div class="zrow' + (z.off ? ' off' : '') + '"><input data-fld="zname" data-i="' + i + '" value="' + esc(z.n) + '"><span>' + fmt(z.area) + ' m²</span><button class="btn sm' + (z.off ? '' : ' p') + '" data-act="zoff" data-i="' + i + '">' + (z.off ? 'No entra' : 'Sí entra') + '</button>' + (i < Z.length - 1 ? '<label class="f zc">Largo (m)<input data-fld="zcut" data-i="' + i + '" type="number" step="0.05" inputmode="decimal" value="' + fmt(z.b - z.a) + '"></label>' : '') + '</div>'; }).join('');
  }
  h += '<p class="note gap12"><b>Diseño por giro</b>: propone muros, zonas y muebles según el negocio. Después se ajusta todo a mano.</p><div class="furnish"><select id="giroSel">' + GIROS.map(function(g){ return '<option value="' + g[0] + '"' + (S.giro === g[0] ? ' selected' : '') + '>' + esc(g[1]) + '</option>'; }).join('') + '</select><button class="btn p" data-act="giro">Proponer</button></div>' + (S.furn.some(function(f){ return f.giro; }) ? '<div class="row gap8"><button class="btn d" data-act="girorm">Quitar la propuesta</button></div>' : '');
  return sec('Muros, zonas y giro', h);
}
function furnCatalog(){
  return sec('Muebles', '<div class="fgrid">' + FURN.filter(function(it){ return it.id !== 'mod'; }).map(function(it){ return '<button class="fi" data-act="addfurn" data-k="' + it.id + '"><b>' + esc(it.n) + '</b><span>' + fmt(it.w) + ' × ' + fmt(it.d) + ' m</span></button>'; }).join('') + '</div>');
}
function meshCard(){
  if (!T.meshG) return '';
  var md = meshModeNow();
  function b(id, t){ return '<button class="btn' + (md === id ? ' p' : '') + '" data-act="meshmode" data-id="' + id + '">' + t + '</button>'; }
  var st = T.meshTexturing ? '<p class="msg">Pegando las fotos del escaneo sobre la malla…</p>' : T.meshTextured ? '<p class="note gap8">Malla con textura real: las fotos de tu escaneo pegadas sobre la forma exacta del cuarto. El modelo es lo editable.</p>' : '<p class="note gap8">La malla muestra todo lo que vio el LiDAR: columnas, trabes y detalles. Para verla con fotos reales, escanea con la versión nueva de la app.</p>';
  return sec('Escaneo real', '<div class="row gap8">' + b('scan', 'Escaneo') + (T.real ? b('real', 'Fiel') : '') + b('model', 'Modelo') + b('ambos', 'Ambos') + '</div><div class="row gap8">' + (T.meshTextured ? '' : '<button class="btn" data-act="meshflip">Voltear caras</button>') + '<button class="btn d" data-act="meshrm">Quitar</button></div>' + st + (T.real ? '<p class="note gap8"><b>Fiel</b>: el cuarto como está hoy, con el color real de muros, piso, plafón y puertas sacado de las fotos, y con sus objetos.</p><label class="gap8" style="display:block"><input type="checkbox" data-fld="ceilScan"' + (S.ceilScan !== false ? ' checked' : '') + '> Techo tal cual del escaneo (trabes, contactos, textura y color reales)</label>' : ''));
}
/* objetos reales del escaneo: se quedan o se quitan en la remodelación */
/* limpiar el cuarto: quitar de una vez todos los objetos del escaneo (o volver a ponerlos) */
function objCleanRow(O, nOff){
  O = O || T.objs || []; if (!O.length) return ''; if (nOff == null) nOff = O.filter(function(o){ return objOff(o.id); }).length;
  return '<div class="row gap8">' + (nOff < O.length ? '<button class="btn d" data-act="objclean">Limpiar el cuarto (quitar ' + (O.length - nOff) + ' objeto' + (O.length - nOff > 1 ? 's' : '') + ')</button>' : '<span class="sub" style="margin:0;flex:1">Cuarto limpio: sin objetos del escaneo</span>') + (nOff ? '<button class="btn" data-act="objall">Volver a poner todos</button>' : '') + '</div>';
}
function objCard(){
  var O = T.objs; if (!T.meshG || !O || !O.length) return '';
  var sel = UI.selObj, h = '', nOff = O.filter(function(o){ return objOff(o.id); }).length;
  var so = sel && O.filter(function(o){ return o.id === sel; })[0];
  h += objCleanRow(O, nOff);
  if (so){ var off = objOff(so.id); h += '<div class="objsel"><b>' + esc(so.name) + '</b><span>' + fmt(Math.max(so.w, so.d)) + ' × ' + fmt(so.h) + ' m</span><div class="row gap8"><button class="btn' + (off ? ' p' : ' d') + '" data-act="objtog" data-id="' + so.id + '">' + (off ? 'Volver a poner' : 'Quitar del cuarto') + '</button><button class="btn" data-act="objsel" data-id="">Listo</button></div></div>'; }
  h += '<div class="objs">' + O.map(function(o){ var off = objOff(o.id); return '<div class="obj' + (off ? ' off' : '') + (o.id === sel ? ' on' : '') + '"><button class="lnk" data-act="objsel" data-id="' + o.id + '">' + esc(o.name) + '</button><button class="btn sm' + (off ? ' p' : '') + '" data-act="objtog" data-id="' + o.id + '">' + (off ? 'Poner' : 'Quitar') + '</button></div>'; }).join('') + '</div>';
  h += '<p class="note gap8">' + O.length + ' objeto' + (O.length > 1 ? 's' : '') + ' del escaneo' + (nOff ? ', ' + nOff + ' quitado' + (nOff > 1 ? 's' : '') : '') + '. Tócalos en el 3D o aquí: al quitarlos se borran de una vez. Solo el «antes» del Antes / Después los sigue mostrando.</p>';
  return sec('Objetos del cuarto', h);
}
function propCard(st){
  var on = S.style === st.id, pr = UI.props, url = pr ? propCache[pr.key + '|' + st.id] : '';
  var ok = url && url !== 'x';
  return '<button class="prop' + (on ? ' on' : '') + (ok ? ' ready' : '') + '" data-act="style" data-id="' + st.id + '"><span class="prop-img"><img alt="" data-prop="' + st.id + '" src="' + (ok ? url : 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==') + '"><i class="prop-sw">' + [st.floor, st.base, st.acc].map(function(id){ var m = libGet(id); return '<em style="background:' + ((m && (m.base || m.color)) || '#ccc') + '"></em>'; }).join('') + '</i>' + (on ? '<span class="prop-on">Aplicado</span>' : '') + '</span><b>' + esc(st.n) + '</b><span class="prop-d">' + esc(st.d) + '</span></button>';
}
function chatHTML(){
  var h = '';
  (UI.chat || []).forEach(function(m){
    if (m.role === 'user') h += '<div class="bub me">' + esc(m.text) + '</div>';
    else {
      h += '<div class="bub ai' + (m.err ? ' err' : '') + '">' + esc(m.text);
      if (m.changes && m.changes.length) h += '<ul class="chg">' + m.changes.map(function(c){ return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
      if (m.undo) h += '<button class="lnk" data-act="undo">Deshacer estos cambios</button>';
      h += '</div>';
    }
  });
  if (aiBusy) h += '<div class="bub ai typing"><i></i><i></i><i></i></div>';
  return h;
}
function aiCard(){
  if (!S.closed) return '';
  var kd = kindGet(S.kind) || kindGet('otro'), chat = !!sampleFn; propsFor();
  var h = '<div class="dz-h"><h3>Diseñador CLC</h3><p>Propuestas hechas sobre tu cuarto real. Toca una y se aplica completa: muros, piso, plafón y luz.</p></div>';
  h += '<div class="props">' + STYLES.map(propCard).join('') + '</div>';
  h += '<div class="furnish"><label for="kindSel">Amueblar como</label><select id="kindSel">' + KINDS.map(function(k){ return '<option value="' + k.id + '"' + (k.id === kd.id ? ' selected' : '') + '>' + esc(k.n) + '</option>'; }).join('') + '</select><button class="btn" data-act="furnish">Amueblar</button></div>';
  h += '<div class="ask"><div class="ask-h"><b>Pídeselo con tus palabras</b></div>';
  if (chat){
    if (UI.chat && UI.chat.length) h += '<div class="chat" id="chat">' + chatHTML() + '</div>';
    h += '<div class="composer"><textarea id="aiText" rows="2" placeholder="Ej. muro de la cama en nogal ranurado y luz cálida indirecta"></textarea><div class="comp-a"><button class="ic mic hide" id="aiMic" data-act="mic" aria-label="Dictar"><svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button><button class="ic send" data-act="ai" id="aiGo" aria-label="Enviar"' + (aiBusy ? ' disabled' : '') + '><svg class="i" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></div></div>';
    h += '<div class="chips">' + AI_EX.map(function(t, i){ return '<button data-act="aiex" data-i="' + i + '">' + esc(t) + '</button>'; }).join('') + '</div>';
  } else h += '<p class="note">La conversación con IA se activa en la app cuando CLC conecte su servidor. Las propuestas y el amueblado de arriba funcionan sin internet.</p>';
  return sec('', h + '</div>', 'designer');
}
var AI_EX = ['Muro del fondo en panel ranurado nogal', 'Hazlo más luminoso y fresco', 'Piso de mármol y luz indirecta', 'Que se vea de lujo sin ser oscuro'];
/* amueblado por tipo de espacio */
function wallsByLen(P, free){ var r = []; for (var i = 0; i < P.pts.length; i++){ var has = P.ops.some(function(o){ return o.wall === i; }); if (!free || !has) r.push({i: i, len: edgeInfo(P.pts, i).len}); } return r.sort(function(a, b){ return b.len - a.len; }); }
function oppositeWall(P, i){ var e = edgeInfo(P.pts, i), best = -1, bd = 1; for (var j = 0; j < P.pts.length; j++){ if (j === i) continue; var f = edgeInfo(P.pts, j), d = e.nx * f.nx + e.ny * f.ny; if (d < bd){ bd = d; best = j; } } return best; }
function furnishKind(P, kind){
  var kd = kindGet(kind); if (!kd || !kd.set.length) return [];
  var added = [], fw = wallsByLen(P, true), main = (fw[0] || wallsByLen(P, false)[0]).i;
  function put(k, w){ var f = placeFurn(P, k, w); P.furn.push(f); added.push(furnGet(k).n); return f; }
  P.furn = P.furn.filter(function(f){ return STRUCT[f.k] || f.k === 'objeto'; });
  if (kind === 'sala' || kind === 'terraza'){ put('tapete'); put('sofa', main); if (kind === 'sala'){ var op = oppositeWall(P, main); put('tv', op >= 0 ? op : undefined); put('lampara'); } put('planta'); if (kind === 'terraza') put('planta'); }
  else if (kind === 'recamara'){
    var bed = put('cama', main), e = edgeInfo(P.pts, main);
    [-1, 1].forEach(function(sg){ var b = {k: 'buro', x: bed.x + e.ux * sg * 1.12, y: bed.y + e.uy * sg * 1.12, r: bed.r}; var it = furnGet('buro'); b.x = bed.x + e.ux * sg * 1.12 - e.nx * (1.025 - it.d / 2 - 0.04); b.y = bed.y + e.uy * sg * 1.12 - e.ny * (1.025 - it.d / 2 - 0.04); if (pip({x: b.x, y: b.y}, P.pts)){ P.furn.push(b); added.push('Buró'); } });
    var w2 = (fw[1] || {}).i; put('ropero', typeof w2 === 'number' ? w2 : undefined); put('tapete');
  }
  else if (kind === 'comedor'){ put('mesa'); put('planta'); var wc = (fw[0] || {}).i; if (typeof wc === 'number') put('cuadro', wc); }
  else if (kind === 'estudio'){ put('escritorio', main); put('silla'); var w3 = (fw[1] || {}).i; put('librero', typeof w3 === 'number' ? w3 : undefined); put('planta'); }
  return added;
}
function viewerSide(){
  var q = quantities(S), wa = 'https://wa.me/527531406086?text=' + encodeURIComponent('Hola CLC, vi la propuesta de ' + S.name + (S.obra ? ' (' + S.obra + ')' : '') + ' y me interesa.');
  var h = '<div class="v-card"><h3>' + esc(S.name) + '</h3><p>' + (S.obra ? esc(S.obra) + ' · ' : '') + fmt(q.area, 1) + ' m² · ' + fmt(S.H) + ' m de alto<br>Propuesta de Constructora Ligera de la Costa. Gira el cuarto con el dedo, entra con «Dentro»' + (T.meshG ? ' y compara tu cuarto real con la propuesta en «Antes / Después»' : '') + '.</p><a class="v-wa" href="' + wa + '" target="_blank" rel="noopener">Escribir a CLC por WhatsApp</a></div>';
  return sec('', h);
}
function renderSide(){
  if (SHARE){ $('side').innerHTML = viewerSide(); return; }
  var h = '', q = quantities(S), sel = UI.sel;
  if (UI.tab === 'planta'){
    if (S.closed) h += stageBar();
    if (S.closed && stageOf(S) === 'levantamiento'){ var SF = scanRepFalta();
      if (SF && SF.length) h += '<div class="screp" style="margin:0 18px 8px"><div class="sig"><i>➜</i><div><b>FALTA ESCANEAR</b><span>' + SF.join(', ') + '. En la planta salen en naranja (a medias) o rojo (casi no se vio).</span></div></div>' + (NATIVE ? '<button class="btn sm p" data-act="rescan">Seguir escaneando</button>' : '') + '</div>';
      else if (SF) h += '<p class="note" style="padding:0 18px">✓ El escaneo agarró todos los muros, el piso y el techo.</p>';
      h += '<p class="note" style="padding:0 18px">Etapa 1: revisa aquí la forma, medidas, puertas y ventanas. La lista para cerrar el levantamiento está en 3D.</p>'; }
    if (S.closed){
      h += sec('Cuarto', '<div class="nums"><div><b>' + fmt(q.area) + '</b><span>m²</span></div><div><b>' + fmt(q.perim) + '</b><span>m perímetro</span></div><div><b>' + S.pts.length + '</b><span>muros</span></div></div><label class="f">Altura del plafón (m)<input data-fld="H" type="number" step="0.05" inputmode="decimal" value="' + S.H + '"></label><div class="row gap12">' + (S.hasMesh ? '<button class="btn p" data-act="replan">Rehacer planta con el escaneo</button>' : '') + '<button class="btn" data-act="redraw">Trazar otro cuarto</button></div>');
    } else if (S.pts.length){
      h += sec('Dibujando', '<p class="note">' + S.pts.length + ' esquina' + (S.pts.length > 1 ? 's' : '') + ' marcada' + (S.pts.length > 1 ? 's' : '') + '.</p><div class="row gap12"><button class="btn" data-act="undopt">Quitar la última</button><button class="btn p" data-act="close"' + (S.pts.length >= 3 ? '' : ' disabled') + '>Cerrar cuarto</button></div>');
    } else h += sec('Planta', '<p class="note">Crea el cuarto con medidas o dibújalo esquina por esquina. Cuando esté cerrado podrás agregar puertas, ventanas y muebles.</p>');
    if (S.closed && sel && sel.k === 'wall'){
      var e = edgeInfo(S.pts, sel.i);
      h += sec('Muro ' + (sel.i + 1), '<label class="f">Longitud (m)<input data-fld="wlen" type="number" step="0.01" inputmode="decimal" value="' + fmt(e.len) + '"></label><p class="note gap8">Al cambiarla se recorre la esquina y el cuarto se ajusta.</p><div class="row gap12"><button class="btn" data-act="addop" data-type="puerta">Agregar puerta</button><button class="btn" data-act="addop" data-type="ventana">Agregar ventana</button></div>');
    }
    if (S.closed && sel && sel.k === 'op' && S.ops[sel.n]) h += opEditor();
    if (S.closed && sel && sel.k === 'furn' && S.furn[sel.n]) h += furnEditor();
    if (S.closed) h += zoneCard() + furnCatalog();
    h += sec('', '<details><summary>Importar un escaneo</summary><div><p class="note">Escanea con la app CLC Scan (iPhone con LiDAR) y sube el archivo .clcscan: trae paredes, puertas, ventanas y muebles. También acepta GLB u OBJ de Polycam.</p><input type="file" id="scanFile" accept=".json,.clcscan,.clcmesh,.glb,.gltf,.obj" class="gap8" style="width:100%;font-size:13px;margin-top:8px">' + (UI.scan ? '<div class="nums gap12"><div><b>' + fmt(UI.scan.x) + '</b><span>m en X</span></div><div><b>' + fmt(UI.scan.z) + '</b><span>m en Z</span></div><div><b>' + fmt(UI.scan.y) + '</b><span>m de alto</span></div></div>' + (UI.scan.fp ? '<div class="row"><button class="btn p" data-act="scanfp">Usar la forma del cuarto (' + UI.scan.fp.length + ' esquinas)</button></div><div class="row gap8"><button class="btn" data-act="scanroom">Solo rectángulo</button></div>' : '<div class="row"><button class="btn p" data-act="scanroom">Crear cuarto con esto</button></div>') + '<div class="row gap8"><button class="btn" data-act="scanrot">Eje Z hacia arriba</button><button class="btn d" data-act="scanrm">Quitar</button></div>' : '') + '</div></details>');
  } else if (UI.tab === 'diseno'){
    if (S.closed) h += stageBar();
    if (S.closed && sel && sel.k === 'op' && S.ops[sel.n]) h += opEditor();
    if (S.closed && stageOf(S) === 'levantamiento'){ if (sel && sel.k === 'furn' && S.furn[sel.n]) h += furnEditor(); h += surveyCard() + obraCard(); }
    if (!S.closed || stageOf(S) !== 'diseno'){ h += meshCard(); if (S.closed) h += objCard(); }
    if (!S.closed) h += sec('Diseño', '<p class="note">Primero crea el cuarto en Planta; aquí lo vas a ver en 3D y le cambias los acabados.</p>');
    else if (stageOf(S) === 'levantamiento') {}
    else {
      h += surveyClosedCard();
      var s3 = UI.sel3;
      if (sel && sel.k === 'furn' && S.furn[sel.n]) h += furnEditor();
      if (!s3) h += finishSummary() + elecCard() + worksCard() + obraCard();
      else {
        h += sec('', surfChooser(s3).replace('gap12', 'gap0'));
        h += finishPicker(s3);
        if (s3.t === 'ceil' && S.cs.type === 'cajillo'){
          var cb = '<div class="row"><label class="f">Caída (cm)<input data-fld="cs.drop" type="number" step="1" inputmode="numeric" value="' + Math.round(S.cs.drop * 100) + '"></label><label class="f">Ceja (cm)<input data-fld="cs.width" type="number" step="5" inputmode="numeric" value="' + Math.round(S.cs.width * 100) + '"></label></div>';
          h += sec('Medidas del cajillo', cb);
        }
        if (s3.t === 'ceil') h += lampCard() + ceilExtrasCard() + elecCard();
        if (s3.t === 'wall') h += modCatalog(s3.i);
        if (s3.t === 'wall') h += sec('Perfiles LED en este muro', chipRow('wled', (S.wled || [])[s3.i] || '', [['', 'Ninguno'], ['v', 'Líneas verticales'], ['h', 'Línea arriba']]) + '<p class="note gap8">Van sobre cualquier acabado: lambrín, panel PVC, mármol o pintura. El color se elige en Plafón → LED.</p>');
        h += '<div class="row" style="padding:0 18px"><button class="btn" data-act="sel0">← Ver todos</button></div>';
      }
      if (T.meshG) h += meshCard() + objCard();
      h += sec('', '<details class="more"><summary>Ideas automáticas: entrevista al cliente, estilos y servicios</summary><div>' + briefCard() + aiCard() + servicesCard() + '</div></details>');
      h += furnCatalog();
    }
  } else {
    var tok = !!ghToken(), lk = UI.lastLink || (S.links && S.links.length ? S.links[S.links.length - 1].u : '');
  h += sec('Enlace para el cliente', tok ? '<div class="row"><button class="btn p" data-act="link"' + (S.closed && !UI.linkBusy ? '' : ' disabled') + '>' + (UI.linkBusy ? 'Creando enlace…' : 'Crear enlace y compartir') + '</button></div>' + (lk ? '<p class="note gap8">Último enlace: <a href="' + esc(lk) + '" target="_blank" rel="noopener">abrir</a> · <button class="lnk" data-act="linkcopy">compartir otra vez</button></p><div class="row gap8"><button class="btn" data-act="linkobra">Mandar el plan de obra al colaborador</button></div><p class="note gap4">El mismo enlace, pero abre directo en el plan de obra: planos, diagrama eléctrico, cortes de metal y tareas paso a paso. Si cambiaste el diseño, crea primero un enlace nuevo.</p>' : '') + '<p class="note gap8">Se manda por WhatsApp y el cliente lo abre con un toque: ve su cuarto en 3D, la propuesta y el antes y después. Va cifrado: solo quien tenga el enlace puede verlo.</p><p class="note"><button class="lnk" data-act="tokdel">Quitar la llave de enlaces</button></p>'
    : '<p class="note">Para crear enlaces se necesita, una sola vez, la llave de GitHub del visor de CLC.</p><div class="row gap8"><input id="tokIn" type="password" autocomplete="off" placeholder="Pega aquí la llave (github_pat_…)" style="flex:1;min-width:0;padding:10px;border:1px solid var(--galv);border-radius:9px;font-size:15px"><button class="btn p" data-act="toksave">Guardar</button></div>');
  h += sec('Entregables', '<div class="row"><button class="btn" data-act="share"' + (S.closed ? '' : ' disabled') + '>Archivo para el cliente</button></div><p class="note gap8">Un archivo que se abre en el navegador de una computadora. Para teléfonos usa el enlace.</p><div class="row gap12"><button class="btn" data-act="expsvg"' + (S.closed ? '' : ' disabled') + '>Descargar plano</button></div><div class="row gap8"><button class="btn" data-act="copysum"' + (S.closed ? '' : ' disabled') + '>Copiar resumen</button><button class="btn" data-act="expjson">Guardar proyecto</button></div><p class="note gap12">Estas cantidades son la base del presupuesto y del cálculo de material.</p>');
    h += sec('', '<details><summary>Abrir un proyecto guardado</summary><div><input type="file" id="impJson" accept=".json" style="width:100%;font-size:13px"></div></details>');
    h += sec('', '<details><summary>Recuperar un cuarto desde su enlace</summary><div><p class="note">Pega un enlace para el cliente que ya hayas creado: se baja el cuarto completo con su escaneo y queda como cuarto nuevo en Mis espacios.</p><div class="row gap8"><input id="linkIn" type="url" autocomplete="off" placeholder="https://chessco10-gif.github.io/?v=…" style="flex:1;min-width:0;padding:10px;border:1px solid var(--galv);border-radius:9px;font-size:15px"><button class="btn p" data-act="linkimport">Recuperar</button></div></div></details>');
  }
  var keepText = $('aiText') ? $('aiText').value : '', hadFocus = document.activeElement && document.activeElement.id === 'aiText';
  // los desplegables abiertos (Ideas automáticas, etc.) siguen abiertos al tocar un botón, y no se pierde dónde iba
  var sd0 = $('side'), opn = {}, sc0 = sd0.scrollTop, sc1 = sd0.parentNode ? sd0.parentNode.scrollTop : 0;
  sd0.querySelectorAll('details').forEach(function(d){ var su = d.querySelector('summary'); if (su) opn[su.textContent] = d.open; });
  UI.dOpen = Object.assign(UI.dOpen || {}, opn);
  sd0.innerHTML = h;
  sd0.querySelectorAll('details').forEach(function(d){ var su = d.querySelector('summary'); if (su && UI.dOpen[su.textContent]) d.open = true; });
  var sk = UI.tab + '|' + stageOf(S); if (UI.sideKey === sk){ sd0.scrollTop = sc0; if (sd0.parentNode) sd0.parentNode.scrollTop = sc1; } UI.sideKey = sk;
  if ($('aiText')){ $('aiText').value = keepText; if (hadFocus) $('aiText').focus(); }
  if (micAvail && $('aiMic')) $('aiMic').classList.remove('hide');
  var ch = $('chat'); if (ch) ch.scrollTop = ch.scrollHeight;
  hydrateSwatches();
  if (UI.tab === 'diseno') setTimeout(propPump, 700);
}

/* ================= IA ================= */
var sampleFn = null, dict = null, micAvail = false, aiBusy = false;
function aiPrompt(user){
  var q = quantities(S), walls = '';
  q.walls.forEach(function(w){ var e = edgeInfo(S.pts, w.i); walls += 'Muro ' + w.i + ': ' + fmt(w.len) + ' m, lado ' + wallSide(e) + ', acabado ' + w.mat + S.ops.filter(function(o){ return o.wall === w.i; }).map(function(o){ return ', ' + o.type + ' ' + fmt(o.w) + 'x' + fmt(o.h); }).join('') + '\n'; });
  var lib = LIB.map(function(m){ return m.id + ' (' + m.cat + ': ' + m.n + ')'; }).join('; '), fl = FURN.map(function(f){ return f.id + ' (' + f.n + ' ' + fmt(f.w) + 'x' + fmt(f.d) + ')'; }).join('; ');
  var sty = STYLES.map(function(t){ return t.id + ' (' + t.n + ': ' + t.d + ')'; }).join('; ');
  return 'Eres el diseñador de interiores de CLC Studio (constructora de tablaroca, plafones, lambrín PVC, panel ranurado y remodelaciones en Lázaro Cárdenas, clima de costa). Tu trabajo debe verse de revista: paletas coherentes de 2 o 3 tonos, máximo un muro de acento, maderas y piedras que combinen, luz cálida. Evita combinaciones chillonas o muchos colores distintos. Interpreta lo que pide el cliente y devuelve SOLO un JSON válido, sin texto adicional ni bloques de código, con la forma {"message":"explicación breve y cálida en español, 1 a 3 frases, sin tecnicismos","actions":[...]}.\n' +
    'Si la petición encaja con un estilo completo, usa primero {"op":"applyStyle","id":"<id>"} y luego ajusta. Estilos: ' + sty + '.\n{"op":"furnish","kind":"sala"|"comedor"|"recamara"|"estudio"|"terraza"} amuebla el cuarto completo.\n' +
    'Acciones permitidas:\n{"op":"setMaterial","target":"floor"|"ceiling"|"allWalls"|"wall:<n>","mat":"<id>"}\n{"op":"setCeiling","style":"liso"|"cajillo","dropCm":number,"widthCm":number,"led":boolean,"spots":boolean}\n{"op":"addOpening","wall":<n>,"type":"puerta"|"ventana","pos":<metros desde el inicio del muro>,"width":number,"height":number,"sill":number}\n{"op":"removeOpening","index":<n>}\n{"op":"setHeight","h":<metros 2.2 a 4>}\n{"op":"addFurniture","item":"<id>","wall":<n opcional: pega el mueble a ese muro mirando hacia adentro>}\n{"op":"clearFurniture"}\n' +
    'Reglas: usa solo ids de esta biblioteca; muros solo categoría muro, piso solo piso, plafón solo plafon: ' + lib + '.\nMuebles disponibles: ' + fl + '.\nSi dicen "muro del fondo", elige el muro más lejos de la puerta. Si algo es ambiguo, haz lo razonable y explícalo en message. No inventes medidas del cuarto ni agregues más de 6 muebles por petición.\n' +
    'Cuarto actual (altura ' + fmt(S.H) + ' m, ' + fmt(q.area) + ' m²). Piso: ' + S.floor + '. Plafón: ' + S.ceil + ' (' + S.cs.type + '). Muebles: ' + (S.furn.map(function(f){ return f.k; }).join(', ') || 'ninguno') + '.\n' + walls + 'Aberturas existentes (índice: tipo muro): ' + S.ops.map(function(o, i){ return i + ': ' + o.type + ' muro ' + o.wall; }).join('; ') + '\n\nPetición del usuario: ' + user;
}
function parseJSONLoose(t){
  t = String(t).trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  var a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < 0) throw new Error('Respuesta sin JSON'); return JSON.parse(t.slice(a, b + 1));
}
function applyActions(list){
  S.designed = true;
  var done = [];
  checkpoint();
  list.forEach(function(a){
    try {
      if (a.op === 'setMaterial'){
        var m = libGet(a.mat); if (!m) return;
        if (a.target === 'floor' && m.cat === 'piso'){ S.floor = m.id; done.push('Piso: ' + m.n); }
        else if (a.target === 'ceiling' && m.cat === 'plafon'){ S.ceil = m.id; done.push('Plafón: ' + m.n); }
        else if (a.target === 'allWalls' && m.cat === 'muro'){ S.walls = S.pts.map(function(){ return m.id; }); done.push('Todos los muros: ' + m.n); }
        else if (/^wall:\d+$/.test(a.target) && m.cat === 'muro'){ var wi = parseInt(a.target.split(':')[1], 10); if (wi >= 0 && wi < S.pts.length){ S.walls[wi] = m.id; done.push('Muro ' + (wi + 1) + ': ' + m.n); } }
      } else if (a.op === 'setCeiling'){
        if (a.style === 'liso' || a.style === 'cajillo') S.cs.type = a.style;
        if (typeof a.dropCm === 'number') S.cs.drop = Math.max(0.05, Math.min(0.5, a.dropCm / 100));
        if (typeof a.widthCm === 'number') S.cs.width = Math.max(0.15, Math.min(1.2, a.widthCm / 100));
        if (typeof a.led === 'boolean') S.cs.led = a.led;
        if (typeof a.spots === 'boolean') S.cs.spots = a.spots;
        done.push('Plafón ' + S.cs.type);
      } else if (a.op === 'addOpening'){
        if (typeof a.wall === 'number' && a.wall >= 0 && a.wall < S.pts.length){
          var v = a.type === 'ventana';
          S.ops.push({wall: a.wall, pos: +a.pos || 1, w: +a.width || (v ? 1.2 : 0.9), h: +a.height || (v ? 1.1 : 2.1), sill: v ? (typeof a.sill === 'number' ? a.sill : 1.0) : 0, type: v ? 'ventana' : 'puerta'});
          done.push((v ? 'Ventana' : 'Puerta') + ' en el muro ' + (a.wall + 1));
        }
      } else if (a.op === 'removeOpening'){
        if (typeof a.index === 'number' && S.ops[a.index]){ S.ops.splice(a.index, 1); done.push('Abertura quitada'); }
      } else if (a.op === 'setHeight'){
        if (typeof a.h === 'number' && a.h >= 2.2 && a.h <= 4){ S.H = a.h; done.push('Altura ' + fmt(a.h) + ' m'); }
      } else if (a.op === 'addFurniture'){
        if (furnGet(a.item) && S.furn.length < 24){ S.furn.push(placeFurn(S, a.item, typeof a.wall === 'number' ? a.wall : undefined)); done.push(furnGet(a.item).n + (typeof a.wall === 'number' ? ' en el muro ' + (a.wall + 1) : '')); }
      } else if (a.op === 'clearFurniture'){ if (S.furn.length){ S.furn = []; done.push('Muebles quitados'); } }
      else if (a.op === 'applyStyle'){ var st = styleGet(a.id); if (st && applyStyle(S, st.id)) done.push('Estilo ' + st.n); }
      else if (a.op === 'furnish'){ if (kindGet(a.kind)){ S.kind = a.kind; var ad = furnishKind(S, a.kind); if (ad.length) done.push('Amueblado: ' + ad.join(', ')); } }
    } catch (e) {}
  });
  if (!done.length){ hist.pop(); $('bUndo').disabled = !hist.length; }
  return done;
}
async function runAI(){
  var txt = ($('aiText').value || '').trim();
  if (!txt || aiBusy) return;
  UI.chat = UI.chat || [];
  if (!S.closed){ UI.chat.push({role: 'ai', text: 'Primero necesito el cuarto: escanéalo o créalo en Planta.', err: true}); renderSide(); return; }
  if (!sampleFn){ UI.chat.push({role: 'ai', text: 'El chat no está disponible aquí. Usa los estilos de arriba.', err: true}); renderSide(); return; }
  UI.chat.push({role: 'user', text: txt}); $('aiText').value = ''; aiBusy = true; renderSide();
  try {
    var r = await sampleFn(aiPrompt(txt), {modelTier: 'quick', cache: false});
    var j = parseJSONLoose(r.text), done = applyActions(Array.isArray(j.actions) ? j.actions : []);
    UI.chat.forEach(function(m){ m.undo = false; });
    UI.chat.push({role: 'ai', text: j.message || 'Listo.', changes: done, undo: done.length > 0});
    aiBusy = false; UI.sel = null; changed(true);
  } catch (e) {
    aiBusy = false;
    UI.chat.push({role: 'ai', err: true, text: e && e.code === 'not_granted' ? 'Falta tu permiso para usar la IA. Envía otra vez y acepta.' : e && e.code === 'rate_limited' ? 'Demasiadas peticiones seguidas. Espera un momento.' : 'No entendí bien esa petición. ¿Me la dices de otra forma?'});
    renderSide();
  }
  if (UI.chat.length > 30) UI.chat = UI.chat.slice(-30);
}

/* ================= ESCANEO ================= */
function loadScript(src){ return new Promise(function(res, rej){ var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
function b64ToBuf(b){ var s = atob(b), n = s.length, u = new Uint8Array(n), i; for (i = 0; i < n; i++) u[i] = s.charCodeAt(i); return u.buffer; }
/* rehace la planta del cuarto abierto con su escaneo guardado (sin volver a escanear) */
function replanFromMesh(){
  if (T.meshJ){ applyMeshJSON(T.meshJ, {replan: true}); return; }
  // el escaneo todavía no se carga (o no cupo en 3D): se lee directo de lo guardado
  var id = DB.cur; toast('Leyendo el escaneo guardado…');
  meshGet(id).then(function(J){ if (DB.cur !== id) return; if (!J){ toast('Este cuarto no tiene escaneo guardado'); return; } applyMeshJSON(J, {replan: true}); })
    .catch(function(e){ toast('No se pudo leer el escaneo: ' + String(e && e.message || e).slice(0, 60)); });
}
/* Pasa las puertas, ventanas y acabados del levantamiento anterior a la planta nueva (misma posición en el cuarto real).
   Lo que ya estaba manda; de lo que detectó el escaneo nuevo solo se agrega lo que no se encima. */
function carryPlan(O, P, toPlan){
  var m = O.meta, ct = Math.cos(m.th), st = Math.sin(m.th);
  function toWorld(p){ var u = p.x + m.ox, v = p.y + m.oy; return {x: ct * u - st * v, z: st * u + ct * v}; }
  function onNew(p, dirOld){ /* muro nuevo más cercano a ese punto y con la misma dirección */
    var w = toWorld(p), q = toPlan(w.x, w.z), best = null;
    for (var i = 0; i < P.pts.length; i++){ var e = edgeInfo(P.pts, i), t = (q.x - e.a.x) * e.ux + (q.y - e.a.y) * e.uy, d = Math.abs((q.x - e.a.x) * e.nx + (q.y - e.a.y) * e.ny);
      if (t < -0.15 || t > e.len + 0.15) continue;
      if (dirOld){ var w2 = toWorld({x: p.x + dirOld.x, y: p.y + dirOld.y}), q2 = toPlan(w2.x, w2.z), dd = Math.abs((q2.x - q.x) * e.ux + (q2.y - q.y) * e.uy); if (dd < 0.9) continue; }
      if (!best || d < best.d) best = {i: i, t: Math.max(0, Math.min(e.len, t)), d: d, e: e}; }
    return best && best.d < 0.4 ? best : null;
  }
  var ops = [], walls = P.pts.map(function(){ return null; });
  O.ops.forEach(function(o){ if (!O.pts[o.wall]) return; var e = edgeInfo(O.pts, o.wall), p = {x: e.a.x + e.ux * o.pos, y: e.a.y + e.uy * o.pos}, b = onNew(p, {x: e.ux, y: e.uy}); if (!b) return;
    /* la dirección del muro nuevo puede ir al revés: la posición se mide desde su inicio */
    var n = Object.assign({}, o, {wall: b.i, pos: Math.round(b.t * 1000) / 1000}); ops.push(n); });
  var nuevas = 0;
  P.ops.forEach(function(o){ if (!ops.some(function(p){ return p.wall === o.wall && Math.abs(p.pos - o.pos) < (p.w + o.w) / 2; })){ ops.push(o); nuevas++; } });
  (O.walls || []).forEach(function(mat, i){ if (!mat || !O.pts[i]) return; var e = edgeInfo(O.pts, i), b = onNew({x: e.mx, y: e.my}, {x: e.ux, y: e.uy}); if (b && walls[b.i] == null) walls[b.i] = mat; });
  return {ops: ops, walls: walls, nuevas: nuevas};
}
function applyMeshJSON(J, opt){
  if (typeof J === 'string'){ try { J = JSON.parse(J); } catch (e) { toast('El escaneo no se puede leer'); return; } }
  if (!J || J.format !== 'clcmesh' || !J.pos || !J.idx || !J.cls){ toast('No es un escaneo de malla de CLC'); return; }
  var repl = !!(opt && opt.replan), OLD = T.meshJ || (opt && opt.old) || null;
  var resumed = !repl && !!(OLD && S.hasMesh && ((J.resumed && S.scanId && J.scanId === S.scanId) || (UI.mergeNext && UI.mergeNext === S.scanId))), alignInfo = null, trust = true;
  UI.mergeNext = null;
  if (resumed){ try { J = alignAndMerge(OLD, J); alignInfo = J.align; trust = J.trust; delete J.align; delete J.trust; } catch (e) { resumed = false; toast('No se pudo unir: ' + e.message); } }
  var keepWalls = resumed ? S.walls.slice() : null, oldPlan = resumed && S.meshMeta ? {pts: S.pts.slice(), ops: S.ops.slice(), walls: S.walls.slice(), meta: S.meshMeta} : null;
  var pos = new Float32Array(b64ToBuf(J.pos)), idx = new Uint32Array(b64ToBuf(J.idx)), cls = new Uint8Array(b64ToBuf(J.cls));
  var info = meshInfo(pos, idx, cls); if (!info.fp){ toast('No se pudo sacar la forma del cuarto de la malla'); return; }
  var m = info.fp.meta, c = Math.cos(-m.th), s = Math.sin(-m.th);
  function toPlan(x, z){ return {x: x * c - z * s - m.ox, y: x * s + z * c - m.oy}; }
  if (!resumed && !repl) startSpace('mesh'); else if (T.meshG) removeMeshLayer();
  var P = newProject(); P.pts = info.fp.map(function(p){ return {x: p.x, y: p.y}; }); P.closed = true; P.walls = P.pts.map(function(){ return null; });
  P.H = Math.max(2.2, Math.min(5, Math.round(info.H * 100) / 100));
  var notes = {ops: 0, furn: 0, skipped: 0}; placeOpenings(P, meshOpenings(pos, idx, cls, info.floorY), toPlan, info.floorY, notes); clampOps(P);
  // ventana y puerta encimadas en el mismo lugar: se deja la puerta
  P.ops = P.ops.filter(function(o){ return o.type !== 'ventana' || !P.ops.some(function(p){ return p.type === 'puerta' && p.wall === o.wall && Math.abs(p.pos - o.pos) < Math.min(p.w, o.w) * 0.5; }); });
  var STR = []; try { STR = meshStructure(pos, idx, cls, info, P.pts); } catch (e) {}
  var PART = {furn: [], ops: []}; try { PART = meshPartitions(pos, idx, cls, info, P.pts); } catch (e) {}
  // un muro divisorio detectado puede parecer "columna" o "trabe": se quitan las que caen encima de un muro
  STR = STR.filter(function(q){ return !PART.furn.some(function(w){
    if (w.k === 'muro' && furnHit(w, q.x, q.y)) return true;
    // columna que toca un muro divisorio: es la punta del muro (u objeto pegado), no columna
    if (w.k === 'muro' && q.k === 'columna'){ var qa = (q.w || 0.3) / 2 + 0.05, qb = (q.d || 0.3) / 2 + 0.05;
      for (var sx = -1; sx <= 1; sx++) for (var sy = -1; sy <= 1; sy++) if (furnHit(w, q.x + sx * qa, q.y + sy * qb)) return true; }
    // trabe sobre la línea de un muro divisorio (su parte alta o la ceja): no es trabe
    var da = Math.abs(((q.r - w.r) % Math.PI + Math.PI) % Math.PI); da = Math.min(da, Math.PI - da);
    var ux = Math.cos(-w.r), uy = Math.sin(-w.r), off = Math.abs(-(q.x - w.x) * uy + (q.y - w.y) * ux);
    return q.k === 'trabe' && da < 0.15 && off < 0.2;
  }); });
  PART.ops.forEach(function(o){ if (!P.ops.some(function(p){ return p.wall === o.wall && Math.abs(p.pos - o.pos) < (p.w + o.w) / 2; })){ P.ops.push(o); notes.ops++; } }); clampOps(P);
  /* al seguir escaneando, lo que ya estaba revisado (puertas, ventanas y acabados de cada muro) se queda */
  if (oldPlan){ var CP = carryPlan(oldPlan, P, toPlan); P.ops = CP.ops; clampOps(P); keepWalls = CP.walls; notes.ops = CP.nuevas; }
  // lo que cae donde abre una puerta (la hoja abierta) no es columna ni trabe
  STR = STR.filter(function(q){ return !P.ops.some(function(o){ if (o.type !== 'puerta' || o.vano) return false; var e = edgeInfo(P.pts, o.wall), dx = q.x - e.a.x, dy = q.y - e.a.y, t = dx * e.ux + dy * e.uy - o.pos, nn = Math.abs(-dx * e.uy + dy * e.ux);
    return Math.abs(t) <= o.w / 2 + 0.1 && nn <= o.w + 0.1; }); });
  // clósets y repisas fijas: sus divisiones no son muros divisorios ni columnas, y su tapa no es trabe
  var CL = []; try { CL = meshClosets(pos, idx, cls, info, P.pts, P.ops); } catch (e) { CL = []; }
  STR = PART.furn.concat(STR).filter(function(q){ return !partOfCloset(CL, q); });
  var keepFurn = resumed || repl ? S.furn.filter(function(f){ return !f.auto || (!STRUCT[f.k] && !f.exist); }) : [];
  STR = STR.concat(CL);
  checkpoint(); S.pts = P.pts; S.closed = true; S.walls = keepWalls && keepWalls.length === P.walls.length ? keepWalls : P.walls; S.H = P.H; S.ops = P.ops; S.furn = STR.concat(keepFurn); S.floor = S.floor || 'piso_madera'; if (J.scanId) S.scanId = J.scanId; S.surveyOk = false; S.stage = 'levantamiento'; S.chk = {}; mergeCejas(S);
  S.hasMesh = true; S.src = 'mesh'; S.meshMeta = {th: m.th, ox: m.ox, oy: m.oy, floorY: info.floorY, ceilY: info.ceilY};
  try { S.scanRep = scanReport(pos, idx, cls, info.floorY, S.H, S.pts, S.ops, toPlan, (J.frames || []).length); } catch (e) { S.scanRep = null; }
  fitPlan(); setMode('edit'); changed();
  if (T.ok){ T.meshJ = J; buildMeshClean(pos, idx, cls, info, J.frames); }
  var sid = DB.cur; if (!repl) meshPut(sid, J).catch(function(){ S.hasMesh = false; dbSave(); toast('La malla no se pudo guardar en este equipo'); });
  setTab('diseno'); var nc = STR.filter(function(q){ return q.k === 'columna'; }).length, nt = STR.filter(function(q){ return q.k === 'trabe'; }).length, nm = STR.filter(function(q){ return q.k === 'muro'; }).length, nj = STR.filter(function(q){ return q.k === 'ceja'; }).length, ncl = CL.length;
  if (resumed) S.scans = (S.scans || 1) + 1; else if (!repl) S.scans = 1;
  function pl(n, a, b){ return n ? ', ' + n + ' ' + (n > 1 ? b : a) : ''; }
  toast((repl ? 'Planta rehecha: ' : resumed ? 'Escaneo ' + S.scans + ' unido al anterior' + (alignInfo && !alignInfo.identity ? ' (acomodado solo)' : '') + ': ' : 'Malla cargada: ') + P.pts.length + ' esquinas, ' + notes.ops + ' vanos' + pl(nm, 'muro divisorio', 'muros divisorios') + pl(nj, 'ceja', 'cejas') + pl(ncl, 'clóset o repisa fija', 'clósets o repisas fijas') + pl(nc, 'columna', 'columnas') + pl(nt, 'trabe', 'trabes') + (resumed && !trust ? '. Ojo: no estoy seguro de cómo empalmó con el anterior; no se borró nada de lo anterior, revisa la planta.' : '')); if (!resumed && !repl) openNameSheet(true);
  try { if (window.innerWidth < 900) setSheet('half'); } catch (e) {}
}
/* La app nativa entrega el escaneo aquí. Primero se muestra "Armando tu cuarto…" y luego se procesa,
   para que la pantalla nunca se vea congelada. opt.lite = reintento con menos memoria. */
function busyOn(t){ var b = $('busy'); if (!b){ b = document.createElement('div'); b.id = 'busy'; b.innerHTML = '<div><i></i><b></b><span></span></div>'; document.body.appendChild(b); } b.querySelector('b').textContent = t; b.querySelector('span').textContent = ''; b.classList.add('on'); }
function busyOff(){ var b = $('busy'); if (b) b.classList.remove('on'); }
window.clcImportMesh = function(J, opt){
  TEX_BUDGET = opt && opt.lite ? 5e6 : 14e6;
  busyOn(opt && opt.lite ? 'Recuperando tu escaneo…' : 'Armando tu cuarto…');
  function run(old){
    try { applyMeshJSON(J, old ? {old: old} : null); } catch (e) { toast('No se pudo abrir el escaneo: ' + (e && e.message || e)); nativePost({type: 'meshOK'}); }
    busyOff();
    if (!T.meshTexturing) nativePost({type: 'meshOK'});
  }
  setTimeout(function(){
    /* "Seguir escaneando" y el 3D no tenía cargada la malla anterior (o la página se recargó por memoria):
       se lee la guardada para UNIRLA, en vez de crear un cuarto aparte y perder la anterior */
    var J0 = J; try { if (typeof J0 === 'string') J0 = JSON.parse(J0); } catch (e) {}
    var want = J0 && S.hasMesh && S.scanId && ((J0.resumed && J0.scanId === S.scanId) || UI.mergeNext === S.scanId);
    if (want && !T.meshJ){ var id = DB.cur; J = J0;
      meshGet(id).then(function(old){ run(DB.cur === id ? old : null); }).catch(function(){ run(null); }); return; }
    run(null);
  }, 60);
};
var NATIVE = !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.clc);
function nativePost(m){ try { window.webkit.messageHandlers.clc.postMessage(m); } catch (e) {} }
function applyScanJSON(J){
  if (typeof J === 'string'){ try { J = JSON.parse(J); } catch (e) { toast('El escaneo no se puede leer'); return; } }
  var R = roomFromScan(J); if (!R){ toast('No se pudo armar el cuarto con ese escaneo'); return; }
  var qm = null; try { qm = localStorage.getItem('clcQuickMerge'); localStorage.removeItem('clcQuickMerge'); } catch (e) {}
  if (qm && qm.split('|')[0] === DB.cur && Date.now() - (+qm.split('|')[1] || 0) < 36e5 && S.closed && S.hasMesh){
    checkpoint(); var N = mergeQuickScan(S, R);
    if (N.fail){ toast('El escaneo rápido no coincide con este cuarto (' + Math.round(N.score * 100) + '%). No se cambió nada.'); return; }
    S.chk = S.chk || {}; S.chk.vanos = false; changed(); setTab('planta');
    toast('Escaneo rápido unido (' + Math.round(N.score * 100) + '% igual): ' + N.mejoradas + ' vanos corregidos, ' + N.nuevas + ' nuevos' + (N.fuera ? ', ' + N.fuera + ' no cuadraron' : '') + '. Revisa puertas y ventanas.');
    return;
  }
  startSpace('scan'); checkpoint(); S.pts = R.pts; S.closed = true; S.walls = R.walls; S.H = R.H; S.ops = R.ops; S.furn = R.furn; S.floor = S.floor || 'piso_madera';
  fitPlan(); setMode('edit'); changed(); setTab('planta');
  toast('Cuarto escaneado: ' + R.pts.length + ' esquinas, ' + R.notes.ops + ' vanos, ' + (R.notes.closets ? R.notes.closets + (R.notes.closets > 1 ? ' clósets o repisas fijas, ' : ' clóset o repisa fija, ') : '') + R.notes.furn + ' muebles'); openNameSheet(true);
}
window.clcImportScan = applyScanJSON;
function b64Of(data){
  return new Promise(function(res, rej){
    var blob = data instanceof Blob ? data : new Blob([data]), fr = new FileReader();
    fr.onload = function(){ res(String(fr.result).split(',')[1] || ''); }; fr.onerror = rej; fr.readAsDataURL(blob);
  });
}
async function importScan(file){
  if (/\.(json|clcscan|clcmesh)$/i.test(file.name)){
    var J; try { J = JSON.parse(await file.text()); } catch (e) { toast('El archivo no se puede leer'); return; }
    if (J && J.format === 'clcmesh') applyMeshJSON(J); else applyScanJSON(J); return;
  }
  if (!T.ok){ toast('El visor 3D no está disponible'); return; }
  var ext = file.name.split('.').pop().toLowerCase(), buf = await file.arrayBuffer(), obj;
  try {
    if (ext === 'obj'){ if (!THREE.OBJLoader) await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/OBJLoader.js'); obj = new THREE.OBJLoader().parse(new TextDecoder().decode(buf)); }
    else { if (!THREE.GLTFLoader) await loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'); obj = await new Promise(function(res, rej){ new THREE.GLTFLoader().parse(buf, '', function(g){ res(g.scene); }, rej); }); }
  } catch (e) { toast('No se pudo leer el archivo'); return; }
  if (T.scanG){ T.scene.remove(T.scanG); T.scanG = null; }
  T.scanG = new THREE.Group(); T.scanG.add(obj); measureScan(); toast('Escaneo leído');
}
function capturePNG(){
  if (!T.ok || !S.closed){ toast('Primero crea el cuarto'); return; }
  toast('Generando imagen 4K…');
  setTimeout(function(){
    var c = null; try { c = renderShot(3840, 2160, UI.tab !== 'diseno'); } catch (e) {}
    if (!c){ toast('No se pudo crear la imagen'); return; }
    var g = c.getContext('2d'), fs = 46; g.font = '600 ' + fs + 'px -apple-system, "Segoe UI", sans-serif'; g.fillStyle = 'rgba(15,34,48,.6)';
    g.fillText((S.name || 'Proyecto') + '  ·  CLC Studio', 64, 2160 - 64);
    c.toBlob(function(b){ if (b) saveFile((S.name || 'proyecto').replace(/[^\w\-]+/g, '_') + '-4K.jpg', b); else toast('No se pudo crear la imagen'); }, 'image/jpeg', 0.93);
  }, 60);
}
function measureScan(){
  var bxx = new THREE.Box3().setFromObject(T.scanG), sz = new THREE.Vector3(); bxx.getSize(sz);
  UI.scan = {x: sz.x, y: sz.y, z: sz.z, fp: null};
  try {
    T.scanG.updateMatrixWorld(true); var pts = [], v = new THREE.Vector3(), lo = bxx.min.y + Math.min(0.4, sz.y * 0.15), hi = bxx.max.y - Math.min(0.4, sz.y * 0.15), tot = 0;
    T.scanG.traverse(function(o){ if (o.isMesh && o.geometry && o.geometry.attributes.position) tot += o.geometry.attributes.position.count; });
    var step = Math.max(1, Math.floor(tot / 80000));
    T.scanG.traverse(function(o){ if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return; var pa = o.geometry.attributes.position; for (var i = 0; i < pa.count; i += step){ v.fromBufferAttribute(pa, i).applyMatrix4(o.matrixWorld); if (v.y >= lo && v.y <= hi) pts.push([v.x, v.z]); } });
    UI.scan.fp = footprintFromPoints(pts);
  } catch (err) { UI.scan.fp = null; }
  renderSide();
}

/* ================= EVENTOS ================= */
function setTab(t){
  UI.tab = t; if (typeof setSheet === 'function' && isPhone()) setSheet('peek');
  document.querySelectorAll('#tabs button').forEach(function(b){ b.classList.toggle('on', b.dataset.tab === t); });
  ['planta', 'diseno', 'doc'].forEach(function(k){ $('pane-' + k).classList.toggle('hide', k !== t); });
  $('c3d').style.visibility = t === 'diseno' ? 'visible' : 'hidden';
  if (t === 'planta'){ lastPlanW = 0; fitIfNeeded(); drawPlan(); }
  if (t === 'diseno'){
    if (T.ok){ resize3D(); rebuild3D(); setView(UI.view || 'aerea'); }
    else $('hint').textContent = T.err || '';
  }
  if (t === 'doc') renderDoc();
  renderSide(); updateOverlay();
  if (t === 'diseno' && !T.ok && T.err){ $('hint').textContent = T.err; $('hint').classList.remove('hide'); }
}
function onSideClick(e){
  var b = e.target.closest('[data-act]'); if (!b) return;
  var a = b.dataset.act, id = b.dataset.id;
  if (onDesignClick(a, b)) return;
  if (/^(mat|cs$|style$|furnish$)/.test(a)){ S.designed = true; } // a partir de aquí ya hay propuesta de remodelación
  if (a === 'matwall'){ if (UI.sel3 && (UI.sel3.t === 'wall' || UI.sel3.t === 'face')){ checkpoint(); touchSurf(S, UI.sel3); faceMatSet(S, selKey(UI.sel3), id); changed(); } }
  else if (a === 'matfloor'){ checkpoint(); touchSurf(S, {t: 'floor'}); S.floor = id; changed(); }
  else if (a === 'matceil'){ checkpoint(); touchSurf(S, {t: 'ceil'}); S.ceil = id; changed(); }
  else if (a === 'matallwalls'){ if (UI.sel3 && (UI.sel3.t === 'wall' || UI.sel3.t === 'face')){ checkpoint(); var fc0 = faceByKey(S, selKey(UI.sel3)), cur = (fc0 && fc0.mat) || 'pared_blanco'; S.walls = S.pts.map(function(){ return cur; }); S.faceMat = {}; S.touch = S.touch || {};
    wallFaces(S).forEach(function(f){ if (f.kind === 'd') S.faceMat[f.key] = cur; S.touch[f.split || f.kind === 'd' ? f.key : 'w' + f.i] = 1; }); changed(); toast('Aplicado a todos los muros'); } }
  else if (a === 'sel0'){ UI.sel3 = null; applyHighlight(); renderSide(); }
  else if (a === 'sel'){ if (T.meshG && meshModeNow() === 'scan'){ T.meshMode = 'model'; applyMeshMode(); } UI.sel = null; var dk = b.dataset.key; UI.sel3 = b.dataset.t === 'wall' ? {t: 'wall', i: parseInt(b.dataset.i, 10) || 0} : b.dataset.t === 'face' ? {t: 'face', key: dk} : {t: b.dataset.t}; if (dk && UI.sel3.t === 'wall') UI.sel3.key = dk; applyHighlight(); renderSide(); }
  else if (a === 'prevwall' || a === 'nextwall'){ var NV = faceNav(S), ck = selKey(UI.sel3), ix = 0; NV.forEach(function(v, j){ if (selKey(v) === ck) ix = j; }); if (NV.length){ UI.sel3 = NV[(ix + (a === 'nextwall' ? 1 : NV.length - 1)) % NV.length]; } applyHighlight(); renderSide(); }
  else if (a === 'faceedit'){ UI.sel = {k: 'furn', n: parseInt(b.dataset.n, 10)}; UI.sel3 = null; applyHighlight(); renderSide(); }
  else if (a === 'demo'){ var dn = parseInt(b.dataset.n, 10), dw = S.furn[dn]; if (dw && dw.k === 'muro'){ checkpoint(); S.designed = true; if (dw.auto){ dw.demo = 1; toast('Muro marcado para demoler'); } else { S.furn.splice(dn, 1); toast('Muro quitado'); } UI.sel = null; UI.sel3 = null; changed(); } }
  else if (a === 'undemo'){ var un = S.furn[parseInt(b.dataset.n, 10)]; if (un){ checkpoint(); delete un.demo; changed(); toast('El muro se queda'); } }
  else if (a === 'cs'){ checkpoint(); S.cs.type = b.dataset.v; if (S.cs.type === 'cajillo' && !offsetPoly(S.pts, S.cs.width)) toast('El cuarto es muy chico para esa ceja'); changed(); }
  else if (a === 'addfurn') addFurn(b.dataset.k);
  else if (a === 'fniv'){ var fn2 = UI.sel && UI.sel.k === 'furn' && S.furn[UI.sel.n]; if (fn2 && fn2.k === 'muro'){ checkpoint(); fn2.nivel = parseInt(b.dataset.v, 10); changed(); toast(nivelOf(fn2.nivel)[1] + ': ' + nivelOf(fn2.nivel)[2]); } }
  else if (a === 'fcanal'){ var fc = UI.sel && UI.sel.k === 'furn' && S.furn[UI.sel.n]; if (fc && fc.k === 'muro'){ checkpoint(); fc.canal = +b.dataset.v; fc.d = canalT(fc.canal); changed(); toast('Muro de ' + Math.round(fc.d * 100) + ' cm (canal ' + canalN(fc.canal) + ')'); } }
  else if (a === 'zonen'){ checkpoint(); zonesSplit(S, +b.dataset.v); changed(); }
  else if (a === 'zoff'){ if (S.zones){ checkpoint(); var zi = +b.dataset.i; S.zones.off = (S.zones.off || []).slice(); S.zones.off[zi] = !S.zones.off[zi]; changed(); } }
  else if (a === 'giro'){ var gs = $('giroSel'), gv = gs ? gs.value : ''; if (!gv) return; checkpoint(); var GL = giroLayout(S, gv); S.furn = S.furn.filter(function(f){ return !f.giro; }).concat(GL.furn); S.zones = GL.zones; S.giro = gv; S.designed = true; UI.sel = null; changed(); toast('Distribución de ' + GIROS.filter(function(g){ return g[0] === gv; })[0][1].toLowerCase() + ': ' + GL.furn.filter(function(f){ return f.k === 'muro'; }).length + ' muros nuevos'); }
  else if (a === 'girorm'){ checkpoint(); S.furn = S.furn.filter(function(f){ return !f.giro; }); S.zones = null; S.giro = ''; changed(); }
  else if (a === 'frot'){ checkpoint(); var f = S.furn[UI.sel.n]; f.r = ((f.r + Math.PI / 2) % (Math.PI * 2)); changed(); }
  else if (a === 'fdup'){ checkpoint(); var f0 = S.furn[UI.sel.n], fc0 = JSON.parse(JSON.stringify(f0)); delete fc0.auto; fc0.x += 0.3; fc0.y += 0.3; S.furn.push(fc0); UI.sel = {k: 'furn', n: S.furn.length - 1}; changed(); }
  else if (a === 'fdel'){ checkpoint(); S.furn.splice(UI.sel.n, 1); UI.sel = null; changed(); }
  else if (a === 'fmove'){ checkpoint(); var f1 = S.furn[UI.sel.n]; f1.x = Math.round((f1.x + parseFloat(b.dataset.dx) * mstep()) * 1000) / 1000; f1.y = Math.round((f1.y + parseFloat(b.dataset.dy) * mstep()) * 1000) / 1000; changed(); }
  else if (a === 'mstep'){ UI.mstep = parseFloat(b.dataset.v) || 0.01; renderSide(); }
  else if (a === 'opmove'){ if (UI.sel && UI.sel.k === 'op' && S.ops[UI.sel.n]){ checkpoint(); var om = S.ops[UI.sel.n], st = mstep(); if (b.dataset.dx) om.pos = Math.round((om.pos + parseFloat(b.dataset.dx) * st) * 1000) / 1000; if (b.dataset.dy) om.sill = Math.max(0, Math.round((om.sill + parseFloat(b.dataset.dy) * st) * 1000) / 1000); changed(); } }
  else if (a === 'opdone'){ UI.sel = null; renderSide(); }
  else if (a === 'obq'){ checkpoint(); obraSet(b.dataset.k, obraVal(b.dataset.v)); changed(false); }
  else if (a === 'obqm'){ checkpoint(); var ol = obraGet(b.dataset.k); ol = Array.isArray(ol) ? ol.slice() : []; var oi = ol.indexOf(b.dataset.v); if (oi >= 0) ol.splice(oi, 1); else ol.push(b.dataset.v); obraSet(b.dataset.k, ol); changed(false); }
  else if (a === 'obqx'){ var fx = (S.furn || []).filter(function(g){ return g.uid === b.dataset.u; })[0], xx = fx ? obraLavX(S, fx) : null; if (xx != null){ checkpoint(); obraSet(b.dataset.k, xx); changed(false); } }
  else if (a === 'lampn'){ checkpoint(); S.designed = true; S.cs.spots = true; S.cs.lamps = null; S.cs.nLamps = parseInt(b.dataset.v, 10) || 0; UI.lampSel = null; changed(); toast(lampsOf(S).length + ' lámparas'); }
  else if (a === 'modnew'){ if (UI.sel3 && UI.sel3.t === 'wall'){ var nm = newMod(S, UI.sel3.i, b.dataset.v); if (!nm){ toast('En este muro no queda espacio libre suficiente'); return; } checkpoint(); S.designed = true; S.furn.push(nm); UI.sel = {k: 'furn', n: S.furn.length - 1}; UI.sel3 = null; UI.modSel = null; UI.wiz = nm.mt === 'closet' ? {u: furnUid(nm), i: 0} : null; changed(); toast(nm.label + ': ' + fmt(nm.w) + ' m'); } }
  else if (a === 'modexnew'){ var fx0 = UI.sel && UI.sel.k === 'furn' && S.furn[UI.sel.n]; if (!fx0 || fx0.k !== 'mod') return; checkpoint(); S.designed = true; delete fx0.exist; fx0.auto = 0; fx0.label = (MODT[fx0.mt] || {n: 'Mueble'}).n + ' a la medida'; changed(); toast('Ahora es un mueble nuevo: se cotiza y puedes escoger su diseño'); }
  else if (/^wiz(start|ans|back|next|exit|ledp|col)$/.test(a)){ // diseñador de clóset paso a paso
    var fw = UI.sel && UI.sel.k === 'furn' && S.furn[UI.sel.n]; if (!fw || fw.k !== 'mod'){ UI.wiz = null; renderSide(); return; }
    if (a === 'wizstart'){ UI.wiz = {u: furnUid(fw), i: 0}; UI.modSel = null; renderSide(); return; }
    if (!UI.wiz || UI.wiz.u !== fw.uid || a === 'wizexit'){ UI.wiz = null; renderSide(); return; }
    if (a === 'wizback'){ UI.wiz.i = Math.max(0, UI.wiz.i - 1); renderSide(); return; }
    if (a === 'wiznext'){ UI.wiz.i++; renderSide(); return; }
    var stw = wizSteps(fw)[UI.wiz.i]; if (!stw){ renderSide(); return; }
    checkpoint(); S.designed = true; showDesign(); var wm = '';
    if (a === 'wizledp'){ var lw = (fw.q.ledPos && fw.q.ledPos.length ? fw.q.ledPos : ['repisas']).slice(), pw = b.dataset.v, iw = lw.indexOf(pw); if (iw >= 0){ if (lw.length > 1) lw.splice(iw, 1); else wm = 'Deja al menos un lugar con luz'; } else lw.push(pw); fw.q.ledPos = lw; if (pw !== 'zoclo' && pw !== 'cajillo') fw.open = 1; }
    else if (a === 'wizcol'){ fw.q.ledCol = b.dataset.v; UI.wiz.i++; }
    else { wm = wizApply(fw, stw.k, b.dataset.v); UI.wiz.i++; }
    changed(); if (wm) toast(wm); }
  else if (/^mod(q|fin|sel|t|w|split|del|open|var|fit|techo|ledp|ledc|ns|nc|acab|acid|niv|fondo|soporte)$/.test(a)){
    var fm0 = UI.sel && UI.sel.k === 'furn' && S.furn[UI.sel.n]; if (!fm0 || fm0.k !== 'mod') return;
    if (a === 'modsel'){ UI.modSel = b.dataset.v === '' ? null : parseInt(b.dataset.v, 10); renderSide(); return; }
    checkpoint(); S.designed = true; var MM = fm0.mods, si = UI.modSel;
    if (a === 'modq'){ var mq = modSetQ(fm0, b.dataset.k, b.dataset.v); if (mq) toast(mq); UI.modSel = null; }
    else if (a === 'modacab'){ fm0.q.acab = b.dataset.v; delete fm0.q.acabId; fm0.q.nivel = b.dataset.v === 'pintura' ? 4 : 0; fm0.open = 1; }
    else if (a === 'modacid') fm0.q.acabId = b.dataset.v;
    else if (a === 'modniv') fm0.q.nivel = parseInt(b.dataset.v, 10);
    else if (a === 'modfondo'){ if (b.dataset.v) fm0.q.fondo = b.dataset.v; else delete fm0.q.fondo; fm0.open = 1; }
    else if (a === 'modsoporte'){ var n0 = MM.length; fm0.mods = modSplitWide(fm0, MM); toast((fm0.mods.length - n0) + ' división(es) más para que aguante'); UI.modSel = null; }
    else if (a === 'modvar'){ var vv = (MODVAR[fm0.mt] || [])[+b.dataset.v]; if (!vv) return; modApplyQ(fm0, vv[2], vv[3]); fm0.variant = +b.dataset.v; if (fm0.q.led && /^(closet|alacena|almacen)$/.test(fm0.mt)) fm0.open = 1; UI.modSel = null; toast('Diseño «' + vv[0] + '»: ' + modSummary(fm0.mods)); }
    else if (a === 'modfit'){ if (!modRefit(S, fm0)){ toast('No se encontró el muro de este mueble'); return; } toast('Ajustado a ' + fmt(fm0.w) + ' m'); }
    else if (a === 'modtecho'){ fm0.h = Math.round((S.H - 0.01) * 100) / 100; if (fm0.q.cjl) modSetQ(fm0, 'cjl', 0); toast('Alto ' + fmt(fm0.h) + ' m, hasta el techo'); }
    else if (a === 'modledp'){ var lp = (fm0.q.ledPos && fm0.q.ledPos.length ? fm0.q.ledPos : ['repisas']).slice(), pv = b.dataset.v, pi2 = lp.indexOf(pv); if (pi2 >= 0){ if (lp.length > 1) lp.splice(pi2, 1); } else lp.push(pv); fm0.q.ledPos = lp; if (pv !== 'zoclo' && !fm0.open) fm0.open = 1; }
    else if (a === 'modledc') fm0.q.ledCol = b.dataset.v;
    else if (a === 'modfin') fm0.fin = b.dataset.v;
    else if (a === 'modopen') fm0.open = fm0.open ? 0 : 1;
    else if (si != null && MM[si]){
      var nb = si < MM.length - 1 ? si + 1 : si - 1;
      fm0.custom = 1;
      if (a === 'modt'){ MM[si].t = b.dataset.v; if (MM[si].t === 'cajones' && !MM[si].nc) MM[si].nc = 4; }
      else if (a === 'modnc'){ MM[si].nc = Math.max(1, Math.min(8, (MM[si].nc || 4) + parseInt(b.dataset.v, 10))); }
      else if (a === 'modns'){ MM[si].ns = Math.max(0, Math.min(12, modNs(fm0, si) + parseInt(b.dataset.v, 10))); }
      else if (a === 'modw'){ var dw = parseFloat(b.dataset.v); if (nb < 0){ toast('Solo hay un módulo: cambia el ancho del mueble'); return; } if (MM[si].w + dw < 0.25 || MM[nb].w - dw < 0.25){ toast('Un módulo no puede quedar de menos de 25 cm'); return; }
        if (/^(closet|alacena|almacen)$/.test(fm0.mt) && Math.max(MM[si].w + dw, MM[nb].w - dw) > modSpan(fm0) + 0.005){ toast('Máximo ' + Math.round(modSpan(fm0) * 100) + ' cm entre divisiones: si no, la repisa se pandea'); return; } MM[si].w = Math.round((MM[si].w + dw) * 1000) / 1000; MM[nb].w = Math.round((MM[nb].w - dw) * 1000) / 1000; }
      else if (a === 'modsplit'){ if (MM[si].w < 0.5){ toast('Muy angosto para dividir'); return; } var hw2 = Math.round(MM[si].w / 2 * 1000) / 1000; MM.splice(si + 1, 0, {t: MM[si].t, w: Math.round((MM[si].w - hw2) * 1000) / 1000}); MM[si].w = hw2; }
      else if (a === 'moddel'){ if (MM.length < 2){ toast('Es el único módulo'); return; } if (/^(closet|alacena|almacen)$/.test(fm0.mt) && MM[nb].w + MM[si].w > modSpan(fm0) + 0.005){ toast('No se puede quitar: el hueco pasaría de ' + Math.round(modSpan(fm0) * 100) + ' cm sin soporte'); return; } MM[nb].w = Math.round((MM[nb].w + MM[si].w) * 1000) / 1000; MM.splice(si, 1); UI.modSel = null; }
    }
    changed();
  }
  else if (a === 'ledpos'){ checkpoint(); S.designed = true; showDesign(); S.cs.ledPos = b.dataset.v; changed(); }
  else if (a === 'ledcol'){ checkpoint(); S.designed = true; showDesign(); S.cs.ledCol = b.dataset.v; changed(); }
  else if (a === 'profcol'){ checkpoint(); S.designed = true; showDesign(); S.cs.profCol = b.dataset.v; changed(); }
  else if (a === 'prof'){ checkpoint(); S.designed = true; showDesign(); S.cs.prof = b.dataset.v; changed(); var pl = profLen(S); if (b.dataset.v !== 'none') toast(pl ? fmt(pl, 1) + ' m de perfil LED' : 'Ese diseño no cabe en este plafón'); }
  else if (a === 'profn'){ checkpoint(); S.cs.profN = parseInt(b.dataset.v, 10) || 3; changed(); }
  else if (a === 'regsize'){ checkpoint(); S.designed = true; S.cs.regSize = parseInt(b.dataset.v, 10) || 61; changed(); }
  else if (/^elec(auto|add|mv|h|wall|del|circ|sel)$/.test(a)) elecAct(a, b);
  else if (a === 'work'){ checkpoint(); S.works = Object.assign({}, S.works || {}); if (b.dataset.v === '1') delete S.works[b.dataset.k]; else S.works[b.dataset.k] = false; changed(); }
  else if (a === 'linkobra'){ var lk3 = UI.lastLink || (S.links && S.links.length ? S.links[S.links.length - 1].u : ''); if (lk3) shareText('Plan de obra de CLC para ' + S.name + ' (planos, material y tareas paso a paso): ' + lk3.replace(/(\?v=[\w-]+)/, '$1&obra=1')); }
  else if (a === 'spkat'){ checkpoint(); S.designed = true; S.cs.spkAt = b.dataset.v; showDesign(); changed(); }
  else if (a === 'spk'){ checkpoint(); S.designed = true; S.cs.spk = parseInt(b.dataset.v, 10) || 0; changed(); }
  else if (a === 'partwall'){ if (S.cs.part){ checkpoint(); var nw = S.pts.length; S.cs.part.w = (S.cs.part.w + parseInt(b.dataset.v, 10) + nw) % nw; changed(); } }
  else if (a === 'wled'){ if (UI.sel3 && UI.sel3.t === 'wall'){ checkpoint(); S.designed = true; S.wled = (S.wled || []).slice(); while (S.wled.length < S.pts.length) S.wled.push(''); S.wled[UI.sel3.i] = b.dataset.v; changed(); } }
  else if (a === 'lampk'){ checkpoint(); S.designed = true; showDesign(); S.cs.temp = b.dataset.v; changed(); toast('Luz ' + ({frio: 'fría', neutro: 'neutra', calido: 'cálida', cct: 'de 3 tonos'})[b.dataset.v]); }
  else if (a === 'lampsel'){ UI.lampSel = b.dataset.v === '' ? null : parseInt(b.dataset.v, 10); rebuild3D(); renderSide(); }
  else if (a === 'lampadd'){ checkpoint(); S.designed = true; var LA = lampsOf(S).slice(), cz = findInside(lampZone(S)); LA.push({x: Math.round(cz.x * 100) / 100, y: Math.round(cz.y * 100) / 100}); S.cs.lamps = LA; UI.lampSel = LA.length - 1; changed(); toast('Lámpara agregada: muévela con las flechas'); }
  else if (a === 'lampdel'){ if (UI.lampSel != null){ checkpoint(); var LD = lampsOf(S).slice(); LD.splice(UI.lampSel, 1); S.cs.lamps = LD; if (!LD.length){ S.cs.spots = false; S.cs.lamps = null; } UI.lampSel = null; changed(); } }
  else if (a === 'lampmove'){ if (UI.lampSel != null){ var LM = lampsOf(S).slice(), lp = LM[UI.lampSel]; if (lp){ checkpoint(); var np = {x: Math.round((lp.x + parseFloat(b.dataset.dx) * mstep()) * 1000) / 1000, y: Math.round((lp.y + parseFloat(b.dataset.dy) * mstep()) * 1000) / 1000}; if (!pip(np, S.pts)){ toast('Ahí ya es fuera del cuarto'); return; } LM[UI.lampSel] = np; S.cs.lamps = LM; changed(); } } }
  else if (a === 'undopt'){ checkpoint(); S.pts.pop(); S.walls.pop(); changed(false); }
  else if (a === 'close') closeRoom();
  else if (a === 'redraw'){ checkpoint(); S.pts = []; S.closed = false; S.ops = []; S.walls = []; S.furn = []; UI.sel = null; setMode('draw'); fitPlan(); changed(); }
  else if (a === 'addop'){ if (UI.sel && UI.sel.k === 'wall'){ var e2 = edgeInfo(S.pts, UI.sel.i); addOpening(UI.sel.i, e2.len / 2, b.dataset.type); } }
  else if (a === 'delop'){ if (UI.sel && UI.sel.k === 'op'){ checkpoint(); S.ops.splice(UI.sel.n, 1); UI.sel = null; changed(); } }
  else if (a === 'expsvg'){ saveFile('plano-' + (S.name || 'clc').replace(/[^\w\-]+/g, '_') + '.svg', planSVG()); }
  else if (a === 'copysum'){ try { navigator.clipboard.writeText(summaryText()).then(function(){ toast('Resumen copiado'); }, function(){ toast('No se pudo copiar'); }); } catch (x) { toast('No se pudo copiar'); } }
  else if (a === 'expjson'){ saveFile('proyecto-' + (S.name || 'clc').replace(/[^\w\-]+/g, '_') + '.json', JSON.stringify(S, null, 1)); }
  else if (a === 'style'){ checkpoint(); if (applyStyle(S, id)){ changed(); if (!T.inside) setView('aerea'); toast('Estilo ' + styleGet(id).n + ' aplicado'); } }
  else if (a === 'furnish'){ var kk = $('kindSel').value; checkpoint(); S.kind = kk; var ad = furnishKind(S, kk); changed(); toast(ad.length ? 'Listo: ' + ad.length + ' muebles' : 'Para ese espacio no hay amueblado automático'); }
  else if (a === 'undo') undo();
  else if (a === 'ai') runAI();
  else if (a === 'aiex'){ $('aiText').value = AI_EX[parseInt(b.dataset.i, 10)]; $('aiText').focus(); }
  else if (a === 'mic') toggleMic(b);
  else if (a === 'scanroom'){
    var sc = UI.scan, L2 = Math.round(Math.max(sc.x, sc.z) * 100) / 100, W2 = Math.round(Math.min(sc.x, sc.z) * 100) / 100, H2 = Math.round(sc.y * 100) / 100;
    checkpoint(); S.pts = rectPts(L2, W2); S.walls = S.pts.map(function(){ return null; }); S.closed = true; S.H = Math.max(2.2, Math.min(5, H2)); S.ops = []; S.furn = []; fitPlan(); setMode('edit'); changed(); toast('Cuarto creado con las medidas del escaneo');
  }
  else if (a === 'scanfp'){
    var fp = UI.scan && UI.scan.fp; if (fp){ checkpoint(); S.pts = fp.map(function(p){ return {x: p.x, y: p.y}; }); S.walls = S.pts.map(function(){ return null; }); S.closed = true; S.H = Math.max(2.2, Math.min(5, Math.round(UI.scan.y * 100) / 100)); S.ops = []; S.furn = []; fitPlan(); setMode('edit'); changed(); toast('Forma del cuarto tomada del escaneo'); }
  }
  else if (a === 'png'){ capturePNG(); }
  else if (a === 'share'){ shareClient(); }
  else if (a === 'link'){ shareLink(); }
  else if (a === 'linkcopy'){ var lk2 = UI.lastLink || (S.links && S.links.length ? S.links[S.links.length - 1].u : ''); if (lk2) shareText('Propuesta de CLC para ' + S.name + ': ' + lk2); }
  else if (a === 'toksave'){ var tv = ($('tokIn').value || '').trim(); if (tv.length < 20){ toast('Esa llave está incompleta'); return; } setGhToken(tv); renderSide(); toast('Llave guardada en este teléfono'); }
  else if (a === 'tokdel'){ setGhToken(''); renderSide(); }
  else if (a === 'linkimport'){ importFromLink(($('linkIn') || {}).value); }
  else if (a === 'meshmode'){ T.meshMode = b.dataset.id; applyMeshMode(); renderSide(); }
  else if (a === 'meshflip'){ flipMesh(); }
  else if (a === 'objsel'){ UI.selObj = id || null; if (id && T.meshG && meshModeNow() === 'scan'){ T.meshMode = 'model'; applyMeshMode(); } objHighlight(); renderSide(); }
  else if (a === 'objclean'){ var OC = T.objs || []; if (!OC.length) return; checkpoint(); S.objOff = {}; OC.forEach(function(o){ S.objOff[o.id] = 1; }); UI.selObj = null; if (T.meshG && meshModeNow() === 'scan' && T.real){ T.meshMode = 'real'; applyMeshMode(); } changed(); renderSide(); toast('Cuarto limpio: ' + OC.length + ' objeto' + (OC.length > 1 ? 's' : '') + ' quitado' + (OC.length > 1 ? 's' : '') + ' (Deshacer para regresarlos)'); }
  else if (a === 'objall'){ checkpoint(); S.objOff = {}; changed(); renderSide(); toast('Objetos de vuelta'); }
  else if (a === 'objtog'){ checkpoint(); S.objOff = S.objOff || {}; if (S.objOff[id]) delete S.objOff[id]; else S.objOff[id] = 1; if (S.objOff[id] && UI.selObj === id) UI.selObj = null; if (S.objOff[id] && T.meshG && meshModeNow() === 'scan' && T.real){ T.meshMode = 'real'; applyMeshMode(); } changed(); toast(S.objOff[id] ? 'Objeto quitado' : 'Objeto de vuelta'); }
  else if (a === 'meshrm'){ removeMeshLayer(); renderSide(); }
  else if (a === 'scanrot'){ if (T.scanG){ T.scanG.rotation.x = T.scanG.rotation.x ? 0 : -Math.PI / 2; T.scanG.updateMatrixWorld(true); measureScan(); } }
  else if (a === 'scanrm'){ T.scanG = null; UI.scan = null; renderSide(); }
}
function onStartClick(e){
  var b = e.target.closest('[data-act]'); if (!b) return; var a = b.dataset.act;
  if (a === 'nativescan'){ nativePost({type: 'scan'}); return; }
  if (a === 'nativemesh'){ nativePost({type: 'mesh'}); return; }
  if (a === 'rect' || a === 'lshape'){
    var L = parseFloat($('tL').value), W = parseFloat($('tW').value);
    if (!(L >= 1 && L <= 30 && W >= 1 && W <= 30)){ toast('Largo y ancho entre 1 y 30 m'); return; }
    checkpoint(); S.pts = a === 'rect' ? rectPts(L, W) : lPts(L, W); S.walls = S.pts.map(function(){ return null; }); S.closed = true; S.furn = [];
    S.ops = [{wall: 0, pos: Math.min(0.8, L / 3), w: 0.9, h: 2.1, sill: 0, type: 'puerta'}, {wall: 2, pos: L / 2, w: Math.min(1.4, L / 2), h: 1.1, sill: 1.0, type: 'ventana'}];
    fitPlan(); setMode('edit'); changed(); setView('aerea');
  }
}
function onSideInput(e){
  var t = e.target, f = t.dataset && t.dataset.fld;
  if (t.dataset && t.dataset.obf){ /* datos de la visita escritos a mano: texto, o cm que se guardan en m */
    var ov = t.dataset.obt === 's' ? (t.value.trim() || undefined) : (t.value === '' ? undefined : Math.round(parseFloat(t.value)) / 100);
    if (typeof ov === 'number' && !(isFinite(ov) && ov >= 0 && ov < 50)) { toast('Medida no válida'); renderSide(); return; }
    checkpoint(); obraSet(t.dataset.obf, ov); changed(false); return; }
  if (t.id === 'scanFile' && t.files[0]){ importScan(t.files[0]); return; }
  if (t.id === 'impJson' && t.files[0]){
    t.files[0].text().then(function(tx){ var p = JSON.parse(tx); if (!p || !Array.isArray(p.pts)) throw 0; checkpoint(); S = Object.assign(newProject(), p); DB.cur = uid(); UI.sel = null; UI.sel3 = null; fitPlan(); changed(); toast('Proyecto abierto'); }).catch(function(){ toast('Ese archivo no es un proyecto válido'); });
    return;
  }
  if (!f) return;
  if (f === 'zname'){ if (S.zones){ var zi = +t.dataset.i; S.zones.names = (S.zones.names || []).slice(); S.zones.names[zi] = t.value.trim(); changed(); } return; }
  if (f === 'zcut'){ var zc = parseFloat(t.value), ci = +t.dataset.i; if (S.zones && zc === zc){ var zl = zoneList(S)[ci]; if (zl){ var nv = zl.a + zc; var nx = zoneList(S)[ci + 1]; if (zc > 0.3 && (!nx || nv < nx.b - 0.3)){ checkpoint(); var cs2 = S.zones.cuts.slice().sort(function(a, c){ return a - c; }); cs2[ci] = Math.round(nv * 100) / 100; S.zones.cuts = cs2; changed(); } else toast('Esa medida no cabe'); } } return; }
  var v = t.type === 'checkbox' ? t.checked : parseFloat(t.value);
  if (t.type !== 'checkbox' && !(v === v)) return;
  if (f === 'H'){ if (v >= 2.2 && v <= 5){ checkpoint(); S.H = v; changed(); } else toast('La altura va de 2.2 a 5 m'); }
  else if (f === 'fw' || f === 'fd' || f === 'fh'){ if (UI.sel && UI.sel.k === 'furn' && S.furn[UI.sel.n]){ if (v >= 0.03 && v <= 12){ checkpoint(); var fz = S.furn[UI.sel.n], ow = fz.w; fz[f === 'fw' ? 'w' : f === 'fd' ? 'd' : 'h'] = Math.round(v * 100) / 100; if (fz.k === 'mod' && f === 'fw' && fz.mods && ow){ if (!fz.custom) fz.mods = modGen(fz); else { var kw = fz.w / ow; fz.mods.forEach(function(m){ m.w = Math.round(m.w * kw * 1000) / 1000; }); } }
        if (fz.k === 'muro' && f === 'fd') delete fz.canal; // grueso a mano: ya no corresponde a un canal fijo
        if (fz.k === 'mod' && f === 'fh' && fz.h > S.H){ fz.h = S.H; toast('No puede pasar del techo: ' + fmt(S.H) + ' m'); }
        changed(); } else toast('Medida entre 0.03 y 12 m'); } }
  else if (f === 'wlen'){ if (UI.sel && UI.sel.k === 'wall'){ if (v >= 0.3 && v <= 40) setWallLen(UI.sel.i, v); else toast('Medida no válida'); } }
  else if (f.indexOf('op.') === 0){ if (UI.sel && UI.sel.k === 'op' && S.ops[UI.sel.n]){ checkpoint(); S.ops[UI.sel.n][f.slice(3)] = Math.max(0, v); changed(); } }
  if (f === 'ceilScan'){ S.ceilScan = !!v; dbSave(); applyMeshMode(); return; }
  if (f === 'fielBase'){ S.fielBase = !!v; dbSave(); applyLook(); renderSide(); return; }
  if (/^cs\./.test(f)) S.designed = true;
  if (f === 'cs.drop'){ checkpoint(); S.cs.drop = Math.max(0.05, Math.min(0.5, v / 100)); changed(); }
  else if (f === 'cs.width'){ checkpoint(); S.cs.width = Math.max(0.15, Math.min(1.2, v / 100)); changed(); }
  else if (f === 'cs.led'){ checkpoint(); S.cs.led = v; changed(); }
  else if (f === 'cs.spots'){ checkpoint(); S.cs.spots = v; changed(); }
  else if (f === 'cs.ledLiso'){ checkpoint(); S.cs.ledLiso = v; changed(); }
  else if (f === 'cs.stars'){ checkpoint(); S.cs.stars = v; var cl = libGet(S.ceil); if (v && cl && cl.tex === 'paint' && S.ceil !== 'plafon_grafito' && libGet('plafon_grafito')){ S.ceil = 'plafon_grafito'; toast('Plafón en grafito para que luzca el cielo estrellado'); } changed(); }
  else if (f === 'cs.part'){ checkpoint(); if (v){ var lw = wallsByLen(S, false)[0], le = lw ? lw.i : 0, bb2 = bbox(S.pts), dd = Math.round(Math.min(bb2.x1 - bb2.x0, bb2.y1 - bb2.y0) * 0.5 * 20) / 20; S.cs.part = {w: le, d: Math.max(0.6, dd), h: 0.3}; } else S.cs.part = null; changed(); }
  else if (f === 'part.d'){ if (S.cs.part && v > 0.2 && v < 40){ checkpoint(); S.cs.part.d = v; changed(); } }
  else if (f === 'cs.regDrop'){ if (v >= 10 && v <= 120){ checkpoint(); S.cs.regDrop = v / 100; changed(); } }
  else if (f === 'part.h'){ if (S.cs.part && v >= 5 && v <= 120){ checkpoint(); S.cs.part.h = v / 100; changed(); } }
}
function toggleMic(btn){ if (!dict) return; if (btn.classList.contains('on')){ dict.stop(); return; } dict.start().catch(function(){ toast('No se pudo activar el micrófono'); }); }

function init(){
  if (SHARE){ DB = {cur: 'share', list: {}, thumbs: {}, lastObra: ''}; dbWrite = function(){}; } else dbLoad();
  if (SHARE){ DB.cur = 'share'; DB.list.share = SHARE.S; }
  if (DB.cur && DB.list[DB.cur]) S = Object.assign(newProject(), DB.list[DB.cur]); else { DB.cur = uid(); S = newProject(); }
  visitaFix(S); try { mergeCejas(S); } catch (e) {}
  clampOps(S);
  $('pname').value = S.name;
  $('pname').addEventListener('change', function(){ S.name = this.value.trim() || 'Proyecto sin nombre'; dbSave(); if (UI.tab === 'doc') renderDoc(); });
  $('pane-doc').addEventListener('click', function(e){ var g = e.target.closest('[data-docgo]'); if (g) setTab(g.dataset.docgo); });
  $('bLib').onclick = openLib; $('bHome').onclick = showHome; $('home').addEventListener('click', onHomeClick); $('bObra').onclick = function(){ openNameSheet(false); };
  $('lib').addEventListener('click', onLibClick); $('libQ').addEventListener('input', renderLib);
  $('nsheet').addEventListener('click', onNsClick); $('nsName').addEventListener('keydown', function(e){ if (e.key === 'Enter') closeNameSheet(true); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape'){ if (!$('nsheet').classList.contains('hide')) closeNameSheet(false); else closeLib(); } });
  renderObra();
  $('bUndo').onclick = undo;
  document.querySelectorAll('#tabs button').forEach(function(b){ b.onclick = function(){ setTab(b.dataset.tab); }; });
  document.querySelectorAll('#planTools [data-mode]').forEach(function(b){ b.onclick = function(){ if (!S.closed && b.dataset.mode !== 'draw'){ toast('Primero cierra el cuarto'); return; } setMode(b.dataset.mode); }; });
  $('bFit').onclick = function(){ fitPlan(); drawPlan(); };
  $('zIn').onclick = function(){ var z = planSize(); zoomAt(z.w / 2, z.h / 2, 1.25); };
  $('zOut').onclick = function(){ var z = planSize(); zoomAt(z.w / 2, z.h / 2, 0.8); };
  document.querySelectorAll('[data-view]').forEach(function(b){ b.onclick = function(){ setView(b.dataset.view); }; });
  $('side').addEventListener('click', onSideClick); $('side').addEventListener('change', onSideInput);
  $('empty').addEventListener('click', onStartClick); $('bPng').addEventListener('click', capturePNG); $('bMeas').onclick = function(){ measToggle(); }; $('bCmp').onclick = function(){ cmpToggle(); }; initCmpBar();
  document.addEventListener('keydown', function(e){
    var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return;
    if ((e.ctrlKey || e.metaKey) && e.key === 'z'){ e.preventDefault(); undo(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && UI.sel && UI.sel.k === 'furn'){ checkpoint(); S.furn.splice(UI.sel.n, 1); UI.sel = null; changed(); }
    else if (e.key === 'r' && UI.sel && UI.sel.k === 'furn'){ checkpoint(); S.furn[UI.sel.n].r = (S.furn[UI.sel.n].r + Math.PI / 2) % (Math.PI * 2); changed(); }
  });
  planPointer();
  new ResizeObserver(function(){ if (UI.tab === 'planta'){ fitIfNeeded(); drawPlan(); } }).observe($('pane-planta'));
  initThree();
  $('c3d').style.visibility = 'hidden';
  dbSave(); fitPlan(); setMode(S.closed ? 'edit' : 'draw'); renderSide(); drawPlan(); updateOverlay();
  if (S.closed) rebuild3D();
  restoreMesh(DB.cur);
  if (NATIVE){
    document.body.classList.add('native');
    DL = {save: function(o){ return b64Of(o.data).then(function(b){ nativePost({type: 'save', filename: o.filename, b64: b}); }); }};
    var ai = $('aiGo'); 
  }
  if (window.claude && window.claude.use){
    window.claude.use('sample').then(function(s){ sampleFn = s; }).catch(function(){});
    window.claude.use('downloads').then(function(d){ DL = d; }).catch(function(){});
    window.claude.use('dictation').then(function(d){
      if (!d) return; dict = d; micAvail = true; if ($('aiMic')) $('aiMic').classList.remove('hide');
      d.onFinal(function(r){ var t = $('aiText'); if (t) t.value = (t.value ? t.value + ' ' : '') + r.text; });
      d.onState(function(s){ var m = $('aiMic'); if (m) m.classList.toggle('on', s.state === 'listening'); });
    }).catch(function(){});
  }
}
function boot(){
init();
initSheet();
if (SHARE){
  var qf = document.getElementById('qlFallback'); if (qf) qf.remove();
  document.body.classList.add('viewer'); $('pname').readOnly = true;
  if (/[?&]obra=1/.test(location.search)){ document.body.classList.add('obra'); setTab('doc'); setTimeout(function(){ var po = document.getElementById('plan-obra'); if (po) po.scrollIntoView(); }, 600); } // enlace del colaborador: abre en el plan de obra
  else setTab('diseno');
  if (SHARE.mesh && T.ok){ var M0 = decodeMesh(SHARE.mesh), i0 = S.meshMeta && S.meshMeta.ceilY != null ? {fp: {meta: S.meshMeta}, floorY: S.meshMeta.floorY, ceilY: S.meshMeta.ceilY} : meshInfo(M0.pos, M0.idx, M0.cls); if (i0 && i0.fp){ T.meshJ = SHARE.mesh; buildMeshClean(M0.pos, M0.idx, M0.cls, i0, SHARE.mesh.frames); T.meshMode = 'model'; applyMeshMode(); } }
} else { renderHome(); $('home').classList.remove('hide'); }
setTimeout(function(){ var sp = $('splash'); if (!sp) return; sp.classList.add('out'); setTimeout(function(){ sp.remove(); }, 500); }, 700);
}
(function(){
  var mv = !SHARE && /[?&]v=([\w-]+)/.exec(location.search), kk = location.hash.slice(1);
  if (mv && kk){ loadRemoteShare(mv[1], kk).then(function(d){ SHARE = d; boot(); }, function(){ var sp = document.querySelector('#splash b'); if (sp) sp.textContent = 'No se encontró esta propuesta. Pide a CLC un enlace nuevo.'; var sc = document.querySelector('#splash .sp-scan'); if (sc) sc.remove(); }); }
  else boot();
})();
