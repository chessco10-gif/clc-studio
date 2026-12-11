/* ================= MIS ESPACIOS: obras y cuartos guardados ================= */
var ROOM_NAMES = ['Sala', 'Comedor', 'Cocina', 'Recámara principal', 'Recámara 2', 'Recámara 3', 'Baño', 'Baño de visitas', 'Estudio', 'Terraza', 'Pasillo', 'Local'];
function obrasList(){ var s = {}; Object.keys(DB.list).forEach(function(k){ var o = (DB.list[k].obra || '').trim(); if (o) s[o] = 1; }); return Object.keys(s).sort(); }
/* miniatura del cuarto actual (render real del 3D) */
function snapThumb(){
  if (!T.ok || !S.closed || !DB.cur) return;
  try { var c = renderShot(560, 350, true); if (c) { DB.thumbs[DB.cur] = c.toDataURL('image/jpeg', 0.74); dbWrite(); } } catch (e) {}
}
/* un escaneo nuevo entra como cuarto nuevo, en la misma obra */
function startSpace(src){
  hideHome(); if (T.ok){ measClear(); measToggle(false); }
  if (S.closed || S.pts.length){
    snapThumb(); dbSave();
    var ob = S.obra || DB.lastObra || '';
    DB.cur = uid(); S = newProject(src === 'manual' ? 'Cuarto nuevo' : 'Cuarto escaneado'); S.obra = ob; hist = []; $('bUndo').disabled = true;
  } else if (/^Proyecto nuevo$|^Cuarto nuevo$/.test(S.name)) S.name = 'Cuarto escaneado';
  if (!S.obra) S.obra = DB.lastObra || '';
  S.src = src; UI.sel = null; UI.sel3 = null; UI.props = null; T.meshMode = null;
  if (T.meshG) removeMeshLayer();
}
function decodeMesh(J){ return {pos: new Float32Array(b64ToBuf(J.pos)), idx: new Uint32Array(b64ToBuf(J.idx)), cls: new Uint8Array(b64ToBuf(J.cls))}; }
function restoreMesh(id){
  if (!S.hasMesh || !T.ok) return;
  meshGet(id).then(function(J){
    if (!J || DB.cur !== id) return;
    var M = decodeMesh(J), info = S.meshMeta && S.meshMeta.ceilY != null ? {fp: {meta: S.meshMeta}, floorY: S.meshMeta.floorY, ceilY: S.meshMeta.ceilY} : meshInfo(M.pos, M.idx, M.cls);
    if (info && info.fp){ T.meshJ = J; buildMeshClean(M.pos, M.idx, M.cls, info, J.frames); }
    if (UI.tab === 'diseno') renderSide();
  }).catch(function(){});
}
function openRoom(id){
  if (!DB.list[id]) return;
  if (id !== DB.cur){ snapThumb(); dbSave(); }
  DB.cur = id; S = Object.assign(newProject(), JSON.parse(JSON.stringify(DB.list[id]))); visitaFix(S); clampOps(S); try { mergeCejas(S); } catch (e) {}
  hist = []; $('bUndo').disabled = true; UI.sel = null; UI.sel3 = null; UI.props = null; T.meshMode = null; UI.chat = [];
  if (T.meshG) removeMeshLayer(); if (T.ok){ measClear(); measToggle(false); }
  closeLib(); hideHome(); fitPlan(); setMode(S.closed ? 'edit' : 'draw'); changed();
  restoreMesh(id);
  setTab(S.closed ? 'diseno' : 'planta');
}
function newRoom(){
  snapThumb(); dbSave();
  var ob = S.obra || DB.lastObra || '';
  if (T.meshG) removeMeshLayer(); if (T.ok){ measClear(); measToggle(false); }
  DB.cur = uid(); S = newProject('Cuarto nuevo'); S.obra = ob; hist = []; $('bUndo').disabled = true; UI.sel = null; UI.sel3 = null; UI.props = null; T.meshMode = null; UI.chat = [];
  closeLib(); hideHome(); setMode('draw'); setTab('planta'); fitPlan(); changed();
}
function deleteRoom(id){
  delete DB.list[id]; delete DB.thumbs[id]; meshDel(id);
  if (id === DB.cur){
    if (T.meshG) removeMeshLayer();
    var ks = Object.keys(DB.list).sort(function(a, b){ return (DB.list[b].updated || 0) - (DB.list[a].updated || 0); });
    if (ks.length){ DB.cur = ks[0]; S = Object.assign(newProject(), DB.list[ks[0]]); restoreMesh(ks[0]); } else { DB.cur = uid(); S = newProject('Cuarto nuevo'); }
    hist = []; UI.sel = null; UI.sel3 = null; fitPlan(); setMode(S.closed ? 'edit' : 'draw'); changed();
  } else dbWrite();
  renderList(); renderLib();
}
function dupRoom(id){
  var c = JSON.parse(JSON.stringify(DB.list[id])), nid = uid(); c.name = c.name + ' (copia)'; c.created = c.updated = Date.now(); c.hasMesh = false;
  DB.list[nid] = c; if (DB.thumbs[id]) DB.thumbs[nid] = DB.thumbs[id]; dbWrite(); renderList(); renderLib(); toast('Cuarto duplicado');
}
/* plano miniatura en SVG, para cuartos sin foto */
function miniPlan(P){
  if (!P.pts || P.pts.length < 3) return '<svg viewBox="0 0 160 100" class="mini"><text x="80" y="56" text-anchor="middle" font-size="11" fill="#8a9aa6">Sin trazar</text></svg>';
  var b = bbox(P.pts), w = b.x1 - b.x0 || 1, h = b.y1 - b.y0 || 1, s = Math.min(130 / w, 76 / h), ox = 80 - (b.x0 + w / 2) * s, oy = 50 - (b.y0 + h / 2) * s;
  var d = P.pts.map(function(p, i){ return (i ? 'L' : 'M') + (ox + p.x * s).toFixed(1) + ' ' + (oy + p.y * s).toFixed(1); }).join('') + 'Z';
  return '<svg viewBox="0 0 160 100" class="mini"><path d="' + d + '" fill="#e7eef0" stroke="#163847" stroke-width="3" stroke-linejoin="round"/></svg>';
}
function srcLabel(P){ return P.hasMesh ? 'Malla 3D' : P.src === 'scan' ? 'Escaneo LiDAR' : P.src === 'mesh' ? 'Malla 3D' : 'Trazado'; }
function relDate(t){
  if (!t) return ''; var d = (Date.now() - t) / 864e5;
  if (d < 1 && new Date(t).getDate() === new Date().getDate()) return 'hoy';
  if (d < 2) return 'ayer'; if (d < 7) return 'hace ' + Math.floor(d) + ' días';
  return new Date(t).toLocaleDateString('es-MX', {day: 'numeric', month: 'short'});
}
var libDel = null;
function renderLib(){
  var body = $('libBody'); if (!body || $('lib').classList.contains('hide')) return;
  var q = ($('libQ').value || '').trim().toLowerCase(), groups = {}, ids = Object.keys(DB.list), tot = 0, area = 0;
  ids.sort(function(a, b){ return (DB.list[b].updated || 0) - (DB.list[a].updated || 0); }).forEach(function(id){
    var P = DB.list[id], ob = (P.obra || '').trim() || 'Sin obra asignada';
    if (q && (P.name + ' ' + ob).toLowerCase().indexOf(q) < 0) return;
    (groups[ob] = groups[ob] || []).push(id); tot++; if (P.closed && P.pts.length > 2) area += polyArea(P.pts);
  });
  $('libSub').textContent = tot + (tot === 1 ? ' cuarto' : ' cuartos') + ' · ' + fmt(area, 1) + ' m² levantados';
  var order = Object.keys(groups).sort(function(a, b){ if (a === 'Sin obra asignada') return 1; if (b === 'Sin obra asignada') return -1; return (DB.list[groups[b][0]].updated || 0) - (DB.list[groups[a][0]].updated || 0); });
  if (!order.length){ body.innerHTML = '<div class="lib-empty"><b>' + (q ? 'Nada con ese nombre' : 'Aún no hay cuartos') + '</b><p>' + (q ? 'Prueba con otra palabra.' : 'Escanea o traza tu primer cuarto y aquí queda guardado.') + '</p></div>'; return; }
  body.innerHTML = order.map(function(ob){
    var ids2 = groups[ob], m2 = 0; ids2.forEach(function(id){ var P = DB.list[id]; if (P.closed && P.pts.length > 2) m2 += polyArea(P.pts); });
    return '<section class="lib-g"><header><h3>' + esc(ob) + '</h3><span>' + ids2.length + (ids2.length === 1 ? ' cuarto' : ' cuartos') + ' · ' + fmt(m2, 1) + ' m²</span></header><div class="cards">' + ids2.map(function(id){
      var P = DB.list[id], th = DB.thumbs[id], on = id === DB.cur, ar = P.closed && P.pts.length > 2 ? fmt(polyArea(P.pts), 1) + ' m²' : 'Sin cerrar';
      return '<article class="card' + (on ? ' cur' : '') + '" data-id="' + id + '"><button class="card-img" data-lact="open" aria-label="Abrir ' + esc(P.name) + '">' + (th ? '<img alt="" src="' + th + '">' : miniPlan(P)) + '<span class="badge' + (P.hasMesh ? ' mesh' : '') + '">' + srcLabel(P) + '</span></button>' +
        '<div class="card-t"><b>' + esc(P.name) + '</b><span>' + ar + ' · ' + fmt(P.H || 2.6) + ' m alto · ' + relDate(P.updated) + '</span></div>' +
        '<div class="card-a"><button data-lact="edit">Datos</button><button data-lact="dup">Duplicar</button><button data-lact="del" class="' + (libDel === id ? 'sure' : '') + '">' + (libDel === id ? '¿Borrar?' : 'Borrar') + '</button></div></article>';
    }).join('') + '</div></section>';
  }).join('');
}
function openLib(){ snapThumb(); dbSave(); libDel = null; $('lib').classList.remove('hide'); $('libQ').value = ''; renderLib(); }
function closeLib(){ $('lib').classList.add('hide'); libDel = null; }
function onLibClick(e){
  var b = e.target.closest('[data-lact]'); if (!b) { if (e.target === $('lib')) closeLib(); return; }
  var a = b.dataset.lact, card = b.closest('.card'), id = card ? card.dataset.id : null;
  if (a === 'close') closeLib();
  else if (a === 'new') newRoom();
  else if (a === 'scan' || a === 'mesh'){ closeLib(); nativePost({type: a}); }
  else if (a === 'open') openRoom(id);
  else if (a === 'dup') dupRoom(id);
  else if (a === 'edit') openNameSheet(false, id);
  else if (a === 'del'){ if (libDel === id) { libDel = null; deleteRoom(id); toast('Cuarto borrado'); } else { libDel = id; renderLib(); } }
}
/* hoja para nombrar el cuarto y su obra */
var NS = null;
function openNameSheet(isNew, id){
  id = id || DB.cur; var P = id === DB.cur ? S : DB.list[id]; if (!P) return;
  NS = {id: id, isNew: !!isNew};
  $('nsT').textContent = isNew ? '¿Qué cuarto escaneaste?' : 'Datos del cuarto';
  $('nsSub').textContent = isNew ? 'Ponle nombre para encontrarlo después. Queda guardado en el teléfono.' : 'Cambia el nombre o la obra a la que pertenece.';
  var nm = /^(Proyecto nuevo|Cuarto nuevo|Cuarto escaneado)$/.test(P.name) ? '' : P.name;
  $('nsName').value = nm; $('nsObra').value = P.obra || (isNew ? DB.lastObra || '' : '');
  $('obras').innerHTML = obrasList().map(function(o){ return '<option value="' + esc(o) + '">'; }).join('');
  var used = {}; Object.keys(DB.list).forEach(function(k){ if (k !== id && (DB.list[k].obra || '') === ($('nsObra').value || '')) used[DB.list[k].name] = 1; });
  $('nsChips').innerHTML = ROOM_NAMES.filter(function(n){ return !used[n]; }).map(function(n){ return '<button type="button" data-nm="' + esc(n) + '"' + (n === nm ? ' class="on"' : '') + '>' + esc(n) + '</button>'; }).join('');
  $('nsheet').classList.remove('hide'); setTimeout(function(){ if (!nm) $('nsName').focus(); }, 60);
}
function closeNameSheet(save){
  if (save && NS){
    var nm = $('nsName').value.trim(), ob = $('nsObra').value.trim(), P = NS.id === DB.cur ? S : DB.list[NS.id];
    if (P){
      if (nm) P.name = nm; P.obra = ob; if (ob) DB.lastObra = ob;
      if (nm && (!P.kind || P.kind === 'otro')) P.kind = kindFromName(nm);
      if (NS.id === DB.cur){ dbSave(); $('pname').value = S.name; renderObra(); if (UI.tab === 'doc') renderDoc(); renderSide(); }
      else { P.updated = Date.now(); dbWrite(); }
      toast('Guardado en ' + (ob || 'tus espacios'));
    }
  }
  $('nsheet').classList.add('hide'); NS = null; renderLib();
}
function onNsClick(e){
  var c = e.target.closest('[data-nm]');
  if (c){ $('nsName').value = c.dataset.nm; document.querySelectorAll('#nsChips button').forEach(function(x){ x.classList.toggle('on', x === c); }); return; }
  var b = e.target.closest('[data-ns]'); if (b) closeNameSheet(b.dataset.ns === 'ok'); else if (e.target === $('nsheet')) closeNameSheet(false);
}
function renderObra(){ var o = $('obraLbl'); if (o) o.textContent = S.obra || 'Sin obra'; }

/* ================= PROPUESTAS DE DISEÑO (render real de cada estilo) ================= */
var propCache = {};
function roomKey(P){ return JSON.stringify([P.pts, P.H, P.ops, P.furn]); }
function propsFor(){
  if (!S.closed || !T.ok) return null;
  var key = roomKey(S);
  if (!UI.props || UI.props.key !== key){ UI.props = {key: key, done: {}}; }
  return UI.props;
}
var propBusy = false;
function propPump(){
  if (propBusy || UI.tab !== 'diseno') return;
  var pr = propsFor(); if (!pr) return;
  var next = null; for (var i = 0; i < STYLES.length; i++){ var ck = pr.key + '|' + STYLES[i].id; if (!propCache[ck]){ next = STYLES[i]; break; } }
  if (!next) return;
  if (performance.now() - (T.lastMove || 0) < 900 || (T.upQ && T.upQ.length)){ setTimeout(propPump, 600); return; } // no estorbar mientras el usuario mueve la vista
  propBusy = true;
  setTimeout(function(){
    var keep = S, ck = pr.key + '|' + next.id, url = '';
    try {
      var C = JSON.parse(JSON.stringify(S)); C.cs = Object.assign({}, S.cs);
      applyStyle(C, next.id); S = C; T.texN = 256; rebuild3D(); T.texN = 0;
      var hm = T.meshG ? T.meshG.visible : null, hg = T.grp.visible; if (T.meshG){ T.meshG.visible = false; T.grp.visible = true; }
      var cv = renderShot(640, 400, 'room'); if (cv) url = cv.toDataURL('image/jpeg', 0.8);
      if (T.meshG){ T.meshG.visible = hm; T.grp.visible = hg; }
    } catch (e) {}
    S = keep; rebuild3D(); propCache[ck] = url || 'x'; propBusy = false;
    var im = document.querySelector('img[data-prop="' + next.id + '"]'); if (im && url){ im.src = url; im.closest('.prop').classList.add('ready'); }
    if (UI.props && UI.props.key === pr.key) setTimeout(propPump, 180);
  }, 60);
}

/* ================= INICIO ================= */
function renderHome(){
  var ids = Object.keys(DB.list).filter(function(id){ var P = DB.list[id]; return P.closed || (P.pts && P.pts.length); })
    .sort(function(a, b){ return (DB.list[b].updated || 0) - (DB.list[a].updated || 0); });
  var area = 0, obras = {};
  ids.forEach(function(id){ var P = DB.list[id]; if (P.closed && P.pts.length > 2) area += polyArea(P.pts); if ((P.obra || '').trim()) obras[P.obra.trim()] = 1; });
  $('hStats').innerHTML = '<div><b>' + ids.length + '</b><span>' + (ids.length === 1 ? 'cuarto' : 'cuartos') + '</span></div><div><b>' + fmt(area, 0) + '</b><span>m² levantados</span></div><div><b>' + Object.keys(obras).length + '</b><span>obras</span></div>';
  $('hCards').innerHTML = ids.length ? ids.slice(0, 8).map(function(id){
    var P = DB.list[id], th = DB.thumbs[id];
    return '<button class="h-card" data-hid="' + id + '"><span class="ci">' + (th ? '<img alt="" src="' + th + '">' : miniPlan(P)) + '</span><span class="ct"><b>' + esc(P.name) + '</b><span>' + esc(P.obra || 'Sin obra') + (P.closed && P.pts.length > 2 ? ' · ' + fmt(polyArea(P.pts), 1) + ' m²' : '') + '</span></span></button>';
  }).join('') : '<div class="h-empty">Aquí aparecerán tus cuartos escaneados.</div>';
  document.querySelectorAll('[data-hact=mesh],[data-hact=scan]').forEach(function(b){ b.disabled = !NATIVE; });
}
function showHome(){ snapThumb(); dbSave(); closeLib(); renderHome(); $('home').classList.remove('hide'); $('home').scrollTop = 0; }
function hideHome(){ $('home').classList.add('hide'); }
function onHomeClick(e){
  var c = e.target.closest('[data-hid]'); if (c){ hideHome(); openRoom(c.dataset.hid); return; }
  var b = e.target.closest('[data-hact]'); if (!b) return; var a = b.dataset.hact;
  if (a === 'mesh' || a === 'scan'){ if (NATIVE) nativePost({type: a}); else toast('El escaneo funciona en la app del iPhone'); }
  else if (a === 'draw'){ hideHome(); if (S.closed || S.pts.length) newRoom(); else { setMode('draw'); setTab('planta'); } }
  else if (a === 'lib'){ openLib(); }
}

/* ================= HOJA INFERIOR (teléfono) ================= */
var SHEET = {st: 'peek', drag: null};
var SHEET_H = {peek: 0.3, half: 0.56, full: 0.94};
function isPhone(){ return window.matchMedia('(max-width: 880px)').matches; }
function setSheet(st, px){
  var w = $('side').parentNode, H = w.clientHeight; if (!H) return;
  SHEET.st = st || SHEET.st; var vis = px != null ? px : H * SHEET_H[SHEET.st];
  w.style.setProperty('--sh', Math.round(vis) + 'px');
  if (px == null) w.style.setProperty('--vb', Math.round(Math.min(vis, H * SHEET_H.half)) + 'px');
}
function initSheet(){
  var side = $('side'), work = side.parentNode;
  side.addEventListener('pointerdown', function(e){
    if (!isPhone()) return; var r = side.getBoundingClientRect(); if (e.clientY - r.top > 34) return;
    SHEET.drag = {y: e.clientY, h: work.clientHeight - r.top + work.getBoundingClientRect().top, moved: false}; side.classList.add('drag'); side.setPointerCapture(e.pointerId);
  });
  side.addEventListener('pointermove', function(e){ var d = SHEET.drag; if (!d) return; var dy = e.clientY - d.y; if (Math.abs(dy) > 4) d.moved = true; setSheet(null, Math.max(80, Math.min(work.clientHeight * 0.94, d.h - dy))); });
  function end(e){
    var d = SHEET.drag; if (!d) return; SHEET.drag = null; side.classList.remove('drag');
    var H = work.clientHeight, vis = parseFloat(getComputedStyle(work).getPropertyValue('--sh')) || 0, best = 'peek', bd = 1e9;
    if (!d.moved){ best = SHEET.st === 'peek' ? 'half' : SHEET.st === 'half' ? 'full' : 'peek'; }
    else Object.keys(SHEET_H).forEach(function(k){ var dd = Math.abs(SHEET_H[k] * H - vis); if (dd < bd){ bd = dd; best = k; } });
    setSheet(best);
  }
  side.addEventListener('pointerup', end); side.addEventListener('pointercancel', end);
  window.addEventListener('resize', function(){ setSheet(); });
  setSheet('peek');
}

/* ================= COMPARTIR CON EL CLIENTE: visor de un solo archivo ================= */
/* fotos del escaneo más ligeras para compartir (WhatsApp abre archivos de menos de 10 MB) */
function lightFrames(F, maxW, q){
  return Promise.all((F || []).map(function(f){ return new Promise(function(res){
    var im = new Image(); im.onload = function(){ var s = Math.min(1, maxW / im.width), cv = document.createElement('canvas'); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
      cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); res({w: cv.width, h: cv.height, K: f.K.map(function(x){ return x * s; }), t: f.t, jpg: cv.toDataURL('image/jpeg', q).split(',')[1]}); };
    im.onerror = function(){ res(null); }; im.src = 'data:image/jpeg;base64,' + f.jpg; }); })).then(function(a){ return a.filter(Boolean); });
}
function shareClient(){
  if (!S.closed){ toast('Primero crea o escanea el cuarto'); return; }
  snapThumb(); toast('Preparando el archivo para tu cliente…');
  var J = T.meshG && T.meshJ ? T.meshJ : null;
  (J && J.frames ? lightFrames(J.frames, 720, 0.62) : Promise.resolve(null)).then(function(LF){
    var base = J ? J.pos.length + J.idx.length + J.cls.length : 0;
    if (LF){ var tot = base + LF.reduce(function(s, f){ return s + f.jpg.length; }, 0); while (tot > 8.2e6 && LF.length > 8){ LF = LF.filter(function(_, i){ return i % 2 === 0; }); tot = base + LF.reduce(function(s, f){ return s + f.jpg.length; }, 0); } }
    shareBuild({S: JSON.parse(JSON.stringify(S)), mesh: J && base < 8.5e6 ? {format: 'clcmesh', version: J.version || 1, pos: J.pos, idx: J.idx, cls: J.cls, frames: LF} : null, date: Date.now()});
  });
}
function shareBuild(data){
  var js = '<scr' + 'ipt>window.CLC_SHARE=' + JSON.stringify(data).replace(/<\//g, '<\\/') + ';<\/script>';
  // vista previa sin JavaScript: WhatsApp y la vista rápida del iPhone no corren el 3D, así que el cliente ve fotos y cómo abrirlo
  var shots = [];
  try {
    var mm = T.meshG ? T.meshMode : null; if (T.meshG){ T.meshMode = 'model'; applyMeshMode(); }
    var c1 = renderShot(1280, 800, true); if (c1) shots.push(c1.toDataURL('image/jpeg', 0.78));
    var c2 = renderShot(1280, 800, 'room'); if (c2) shots.push(c2.toDataURL('image/jpeg', 0.78));
    if (T.meshG && T.meshTextured){ T.meshMode = 'scan'; applyMeshMode(); var c3 = renderShot(1280, 800, true); if (c3) shots.push(c3.toDataURL('image/jpeg', 0.76)); }
    if (mm){ T.meshMode = mm; applyMeshMode(); }
  } catch (e) {}
  var q = quantities(S), wa = 'https://wa.me/527531406086';
  var fb = '<div id="qlFallback" style="position:fixed;inset:0;z-index:999;overflow:auto;background:#f3f5f6;font-family:-apple-system,Helvetica,Arial,sans-serif;color:#0c1f2a">' +
    '<div style="background:#0c2b37;color:#fff;padding:22px 20px"><div style="font-size:13px;color:#8fb4c2">Constructora Ligera de la Costa · CLC Studio</div><div style="font-size:26px;font-weight:800;margin-top:6px">' + esc(S.name) + '</div><div style="font-size:14px;color:#b9d0d8;margin-top:4px">' + (S.obra ? esc(S.obra) + ' · ' : '') + fmt(q.area, 1) + ' m² · ' + fmt(S.H) + ' m de alto</div></div>' +
    '<div style="margin:14px;padding:14px;border-radius:14px;background:#fff3d6;font-size:14px;line-height:1.45"><b>Para recorrerlo en 3D</b> abre este archivo en Safari o Chrome: toca el botón de compartir y elige «Abrir en…», o guárdalo en Archivos y ábrelo desde ahí. En la vista previa solo se ven las fotos.</div>' +
    shots.map(function(u, i){ return '<img src="' + u + '" alt="" style="display:block;width:calc(100% - 28px);margin:0 14px 12px;border-radius:14px">'; }).join('') +
    '<a href="' + wa + '" style="display:block;margin:6px 14px 30px;padding:15px;border-radius:12px;background:#1f9d55;color:#fff;text-align:center;font-weight:800;text-decoration:none">Escribir a CLC por WhatsApp</a></div>';
  // los datos van justo antes de Three.js (dentro de la página desde el 10-dic; en pruebas sin armar, desde internet).
  // Las marcas se arman en pedazos para no encontrarse a sí mismas dentro de este código.
  var at = SRC_HTML.indexOf('<script id="three' + '-r128">'); if (at < 0) at = SRC_HTML.indexOf('<script src="https:' + '//cdnjs');
  var html = (at < 0 ? SRC_HTML : SRC_HTML.slice(0, at) + js + '\n' + SRC_HTML.slice(at)).replace(/<div id="splash"[\s\S]*?<\/b><\/div>/, function(){ return fb; });
  var nm = ('CLC ' + (S.obra ? S.obra + ' ' : '') + S.name).replace(/[^\w\- áéíóúñÁÉÍÓÚÑ]+/g, '').trim().replace(/\s+/g, '_');
  saveFile(nm + '.html', new Blob([html], {type: 'text/html'}));
}

function buildMeshClean(pos, idx, cls, info, frames){
  var C = null; try { if (info.ceilY != null && S.pts && S.pts.length > 2) C = cleanMesh(pos, idx, cls, info, S.pts); } catch (e) { C = null; }
  if (C) buildMeshLayer(C.pos, C.idx, C.cls, info, frames); else buildMeshLayer(pos, idx, cls, info, frames);
}

/* ================= ENLACE PARA EL CLIENTE (GitHub Pages, cifrado) =================
   El cuarto se sube cifrado; la llave va solo en el enlace (después del #), así que nadie que vea
   el repositorio puede abrirlo. El enlace funciona en WhatsApp: abre el navegador normal del cliente. */
var VIS = {owner: 'chessco10-gif', repo: 'chessco10-gif.github.io', url: 'https://chessco10-gif.github.io/'}; // sitio de GitHub Pages que se publica solo
function ghToken(){ try { return localStorage.getItem('clc.ghToken') || ''; } catch (e) { return ''; } }
function setGhToken(t){ try { if (t) localStorage.setItem('clc.ghToken', t.trim()); else localStorage.removeItem('clc.ghToken'); } catch (e) {} }
function b64url(u8){ var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function unb64url(s){ s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function blobB64(blob){ return new Promise(function(res, rej){ var r = new FileReader(); r.onload = function(){ res(String(r.result).split(',')[1]); }; r.onerror = rej; r.readAsDataURL(blob); }); }
function simpleHash(s){ var h = 2166136261; for (var i = 0; i < s.length; i += 7){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return (h >>> 0).toString(16) + '-' + s.length; }
async function ghReq(path, opt){
  var r = await fetch('https://api.github.com/repos/' + VIS.owner + '/' + VIS.repo + '/contents/' + path, Object.assign({headers: {Authorization: 'Bearer ' + ghToken(), Accept: 'application/vnd.github+json'}}, opt || {}));
  if (r.status === 401 || r.status === 403) throw new Error('llave');
  if (r.status === 404 && (!opt || !opt.method)) return null;
  if (!r.ok) throw new Error('github ' + r.status);
  return r.json();
}
async function ghPut(path, b64, msg){
  var cur = await ghReq(path); var body = {message: msg, content: b64}; if (cur && cur.sha) body.sha = cur.sha;
  return ghReq(path, {method: 'PUT', body: JSON.stringify(body), headers: {Authorization: 'Bearer ' + ghToken(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json'}});
}
async function ensureViewer(){
  var ver = simpleHash(SRC_HTML), cur = await ghReq('ver.txt'), remote = cur && cur.content ? atob(cur.content.replace(/\n/g, '')).trim() : '';
  if (remote === ver) return false;
  await ghPut('index.html', await blobB64(new Blob([SRC_HTML], {type: 'text/html'})), 'Visor CLC Studio');
  await ghPut('.nojekyll', '', 'Sin Jekyll');
  await ghPut('ver.txt', btoa(ver), 'Versión del visor');
  return true;
}
async function shareLink(){
  if (!S.closed){ toast('Primero crea o escanea el cuarto'); return; }
  if (!ghToken()){ toast('Primero pega la llave de enlaces'); return; }
  UI.linkBusy = true; renderDocSafe(); toast('Creando el enlace…');
  try {
    var J = T.meshG && T.meshJ ? T.meshJ : null, LF = J && J.frames ? await lightFrames(J.frames, 800, 0.62) : null;
    var data = {S: JSON.parse(JSON.stringify(S)), mesh: J ? {format: 'clcmesh', version: J.version || 1, pos: J.pos, idx: J.idx, cls: J.cls, frames: LF} : null, date: Date.now()};
    if (NATIVE){ nativePost({type: 'link', payload: JSON.stringify(data), viewer: SRC_HTML, ver: simpleHash(SRC_HTML), token: ghToken()}); return; } // en el iPhone lo cifra y lo sube la app (más confiable)
    if (!window.crypto || !crypto.subtle) throw new Error('cifrado');
    var key = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, true, ['encrypt']), iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv: iv}, key, new TextEncoder().encode(JSON.stringify(data))));
    var out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
    var raw = new Uint8Array(await crypto.subtle.exportKey('raw', key)), id = b64url(crypto.getRandomValues(new Uint8Array(9)));
    var fresh = await ensureViewer();
    await ghPut('v/' + id + '.bin', await blobB64(new Blob([out])), 'Propuesta ' + id);
    var link = VIS.url + '?v=' + id + '#' + b64url(raw);
    S.links = (S.links || []).concat([{u: link, t: Date.now()}]); dbSave();
    UI.lastLink = link; UI.linkBusy = false; renderDocSafe();
    shareText('Hola, te comparto la propuesta de CLC para ' + S.name + (S.obra ? ' (' + S.obra + ')' : '') + '. Ábrela aquí y recórrela en 3D: ' + link);
    toast(fresh ? 'Enlace listo. La primera vez tarda 1 o 2 minutos en abrir.' : 'Enlace listo (tarda unos segundos en abrir)');
  } catch (e) {
    UI.linkBusy = false; renderDocSafe();
    linkFail(e && e.message);
  }
}
function linkFail(msg){
  UI.linkBusy = false; renderDocSafe(); msg = String(msg || '');
  if (msg === 'llave') toast('La llave no es válida, ya venció o no tiene permiso de escritura en el visor');
  else if (/^github 404/.test(msg)) toast('No encuentro el visor de CLC en GitHub (chessco10-gif.github.io)');
  else if (/^github 409/.test(msg)) toast('GitHub está ocupado con otro cambio. Intenta de nuevo en un minuto.');
  else if (/^github 422/.test(msg)) toast('GitHub rechazó el archivo (' + msg.slice(11, 80) + ')');
  else if (/^red/.test(msg) || /fetch/i.test(msg)) toast('Sin conexión con GitHub: ' + msg.replace(/^red: /, '').slice(0, 90));
  else toast('No se pudo crear el enlace: ' + msg.slice(0, 90));
}
window.clcLinkDone = function(r){
  if (!r || !r.ok){ linkFail(r && r.error); return; }
  var link = r.link; S.links = (S.links || []).concat([{u: link, t: Date.now()}]); dbSave();
  UI.lastLink = link; UI.linkBusy = false; renderDocSafe();
  shareText('Hola, te comparto la propuesta de CLC para ' + S.name + (S.obra ? ' (' + S.obra + ')' : '') + '. Ábrela aquí y recórrela en 3D: ' + link);
  toast('Enlace listo. Si es el primero, tarda 1 o 2 minutos en abrir.');
};
function shareText(t){
  if (NATIVE){ nativePost({type: 'shareText', text: t}); return; }
  if (navigator.share){ navigator.share({text: t}).catch(function(){}); return; }
  if (navigator.clipboard) navigator.clipboard.writeText(t).then(function(){ toast('Enlace copiado'); }, function(){});
}
function renderDocSafe(){ if (UI.tab === 'doc'){ renderDoc(); renderSide(); } }
/* recuperar un cuarto completo (con su escaneo) desde un enlace para el cliente: respaldo si el teléfono pierde los datos */
async function importFromLink(url){
  url = String(url || '').trim();
  var mv = /[?&]v=([\w-]+)/.exec(url), kk = (url.split('#')[1] || '').trim();
  if (!mv || !kk){ toast('Pega el enlace completo de CLC, con todo lo que va después del #'); return; }
  toast('Bajando el cuarto del enlace…');
  var d = null;
  try {
    var r = await fetch(VIS.url + 'v/' + mv[1] + '.bin', {cache: 'no-store'}); if (!r.ok) throw new Error('no se encontró (' + r.status + ')');
    var buf = new Uint8Array(await r.arrayBuffer()), key = await crypto.subtle.importKey('raw', unb64url(kk), {name: 'AES-GCM'}, false, ['decrypt']);
    d = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: buf.slice(0, 12)}, key, buf.slice(12))));
  } catch (e) { toast('No se pudo recuperar: ' + String(e && e.message || e).slice(0, 80)); return; }
  if (!d || !d.S){ toast('Ese enlace no trae un cuarto'); return; }
  snapThumb(); dbSave(); if (T.meshG) removeMeshLayer();
  var id = uid(), S2 = Object.assign(newProject(), d.S); S2.name = (S2.name || 'Cuarto') + ' (recuperado)'; S2.hasMesh = !!d.mesh; S2.created = Date.now();
  DB.cur = id; S = S2; dbSave();
  if (d.mesh){ try { await meshPut(id, d.mesh); } catch (e) { S.hasMesh = false; dbSave(); toast('El escaneo no cupo en este equipo'); } }
  openRoom(id);
  toast('Cuarto recuperado' + (d.mesh ? ' con su escaneo' : '') + ': ' + S.name);
}
/* el visor: abre ?v=<id>#<llave>, baja el archivo cifrado y lo descifra en el teléfono del cliente */
async function loadRemoteShare(id, keyS){
  var sp = document.querySelector('#splash b'), tries = 0;
  while (true){
    var r = await fetch('v/' + id + '.bin', {cache: 'no-store'});
    if (r.ok){
      var buf = new Uint8Array(await r.arrayBuffer()), key = await crypto.subtle.importKey('raw', unb64url(keyS), {name: 'AES-GCM'}, false, ['decrypt']);
      var pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: buf.slice(0, 12)}, key, buf.slice(12));
      return JSON.parse(new TextDecoder().decode(pt));
    }
    if (r.status !== 404 || ++tries > 40) throw new Error('no');
    if (sp) sp.textContent = 'Preparando tu propuesta…'; await new Promise(function(res){ setTimeout(res, 5000); });
  }
}
