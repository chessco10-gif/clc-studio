
var S = newProject();
var UI = {tab: 'planta', mode: 'draw', sel: null, sel3: null, view: 'aerea', ai: null, scan: null};
var hist = [];
var $ = function(id){ return document.getElementById(id); };
var fmt = function(x, d){ return Number(x).toFixed(d == null ? 2 : d); };
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
var toastT = 0;
function toast(t){ var e = $('toast'); e.textContent = t; e.className = 'toast on'; clearTimeout(toastT); toastT = setTimeout(function(){ e.className = 'toast'; }, 2000); }
function checkpoint(){ hist.push(JSON.stringify(S)); if (hist.length > 50) hist.shift(); $('bUndo').disabled = false; }
function undo(){
  if (!hist.length) return;
  S = Object.assign(newProject(), JSON.parse(hist.pop())); $('bUndo').disabled = !hist.length;
  UI.sel = null; UI.sel3 = null; changed(true);
}

/* ---------- persistencia ---------- */
var STORE = 'clc-studio-v1', DB = {cur: null, list: {}, thumbs: {}, lastObra: ''};
function dbLoad(){
  var r = null;
  try { r = localStorage.getItem(STORE); } catch (e) {}
  if (r){
    var d = null;
    try { d = JSON.parse(r); } catch (e) {}
    if (d && typeof d === 'object') DB = d;
    else { // lo guardado no se pudo leer: NO se sobrescribe; se respalda aparte y solo así se vuelve a guardar
      try { localStorage.setItem(STORE + '.respaldo-' + Date.now(), r); } catch (e) { DB_NOWRITE = true; }
      dbAviso('No se pudieron leer los cuartos guardados.' + (DB_NOWRITE ? ' Para no borrarlos, no se guardará nada hasta revisarlo.' : ' Se guardó un respaldo.'));
    }
  }
  if (!DB.thumbs) DB.thumbs = {}; if (!DB.list) DB.list = {}; Object.keys(DB.list).forEach(function(k){ visitaFix(DB.list[k]); });
}
var DB_NOWRITE = false, dbAvisoT = 0;
function dbAviso(t){ // aviso de guardado: dura 6 s y sale como mucho uno cada 30 s
  var n = Date.now(); if (n - dbAvisoT < 30000) return; dbAvisoT = n;
  setTimeout(function(){ try { toast(t); clearTimeout(toastT); toastT = setTimeout(function(){ $('toast').className = 'toast'; }, 6000); } catch (e) {} }, 0);
}
function dbWrite(){
  if (DB_NOWRITE){ dbAviso('No se guardó: los cuartos guardados no se pudieron leer.'); return false; }
  try { localStorage.setItem(STORE, JSON.stringify(DB)); return true; }
  catch (e) { // sin espacio: soltar miniaturas viejas y reintentar
    var ks = Object.keys(DB.thumbs).sort(function(a, b){ return ((DB.list[a] || {}).updated || 0) - ((DB.list[b] || {}).updated || 0); });
    while (ks.length > 2){ delete DB.thumbs[ks.shift()]; try { localStorage.setItem(STORE, JSON.stringify(DB)); return true; } catch (e2) {} }
    dbAviso('Sin espacio: el cuarto NO se guardó. Borra cuartos viejos o manda el enlace al cliente como respaldo.');
    return false;
  }
}
function dbSave(){ S.updated = Date.now(); DB.list[DB.cur] = S; dbWrite(); renderList(); }
function renderList(){ var n = Object.keys(DB.list).length, b = $('bLibN'); if (b) b.textContent = n; }
/* mallas 3D: van en IndexedDB (pueden pesar varios MB) */
var IDBP = null;
function idb(){
  if (IDBP) return IDBP;
  IDBP = new Promise(function(res, rej){ try { var r = indexedDB.open('clc-studio', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('mesh'); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ rej(r.error); }; } catch (e) { rej(e); } });
  return IDBP;
}
function idbDo(mode, fn){ return idb().then(function(db){ return new Promise(function(res, rej){ var tx = db.transaction('mesh', mode), st = tx.objectStore('mesh'), rq = fn(st); tx.oncomplete = function(){ res(rq && rq.result); }; tx.onerror = function(){ rej(tx.error); }; }); }); }
function meshPut(id, J){ return idbDo('readwrite', function(st){ return st.put({format: 'clcmesh', version: J.version || 1, pos: J.pos, idx: J.idx, cls: J.cls, frames: J.frames || null}, id); }); }
function meshGet(id){ return idbDo('readonly', function(st){ return st.get(id); }); }
function meshDel(id){ return idbDo('readwrite', function(st){ return st.delete(id); }).catch(function(){}); }
function uid(){ return 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

/* ---------- texturas procedurales PBR (color + relieve + rugosidad) ---------- */
var texCache = {}, prevCache = {};
function rnd(seed){ var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function(){ s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function hexRGB(h){ h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; }
function mkNoise(seed){
  var r = rnd(seed), V = new Float32Array(256), P = new Uint8Array(512), i;
  for (i = 0; i < 256; i++){ V[i] = r(); P[i] = i; }
  for (i = 255; i > 0; i--){ var j = Math.floor(r() * (i + 1)), t = P[i]; P[i] = P[j]; P[j] = t; }
  for (i = 0; i < 256; i++) P[i + 256] = P[i];
  function n2(x, y, px, py){ // ruido de valor periódico (px, py enteros)
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var x0 = ((xi % px) + px) % px, y0 = ((yi % py) + py) % py, x1 = (x0 + 1) % px, y1 = (y0 + 1) % py;
    var a = V[P[P[x0 & 255] + (y0 & 255)]], b = V[P[P[x1 & 255] + (y0 & 255)]], c = V[P[P[x0 & 255] + (y1 & 255)]], d = V[P[P[x1 & 255] + (y1 & 255)]];
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(u, v, fx, fy, oct){ // u,v en [0,1): frecuencia base entera fx, fy
    var s = 0, amp = 0.5, norm = 0, k;
    for (k = 0; k < (oct || 4); k++){ s += amp * n2(u * fx, v * fy, fx, fy); norm += amp; amp *= 0.5; fx *= 2; fy *= 2; }
    return s / norm;
  }
  return {n2: n2, fbm: fbm, r: r};
}
function sstep(a, b, x){ var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function mix3(a, b, t){ return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
/* veta de madera: a = a lo largo de la veta, b = a lo ancho (ambos en [0,1) del área), K anillos */
function woodAt(Nz, a, b, K, ph){
  var warp = Nz.fbm(a, b + ph * 0.1, 1, 2, 5), t = b * K + warp * 6 + ph;
  var ring = Math.pow(0.5 + 0.5 * Math.cos(t * Math.PI * 2), 3) * (0.55 + 0.45 * Nz.fbm(a, b, 3, 8, 2));
  var streak = Nz.fbm(a + ph, b, 2, 256, 2), patch = Nz.fbm(a, b + ph * 0.3, 1, 2, 3);
  return 0.92 - 0.16 * ring + (streak - 0.5) * 0.16 + (patch - 0.5) * 0.1;
}
function genTex(m, N){
  var key = m.id + '@' + N; if (texCache[key]) return texCache[key];
  var Nz = mkNoise(11 + m.id.length * 97 + m.id.charCodeAt(0) * 7), r = Nz.r, tex = m.tex, base = hexRGB(m.base || m.color || '#cccccc');
  var C = new Float32Array(N * N * 3), H = new Float32Array(N * N), R = new Float32Array(N * N), x, y, i, u, v;
  var vein = m.vein ? hexRGB(m.vein) : [0.5, 0.5, 0.5], nrm = 3;
  function put(i, c, h, ro){ C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2]; H[i] = h; R[i] = ro; }
  function marbleAt(uu, vv, off){ // vetas diagonales que serpentean con turbulencia fuerte
    var qx = Nz.fbm(uu + off, vv, 2, 2, 5) - 0.5, qy = Nz.fbm(uu, vv + off * 1.7, 2, 2, 5) - 0.5, wx = uu + qx * 0.3, wy = vv + qy * 0.3;
    var t1 = Nz.fbm(wx, wy + off, 2, 2, 7) - 0.5, t2 = Nz.fbm(wy + off, wx, 3, 3, 6) - 0.5;
    var s1 = Math.abs(Math.sin(Math.PI * 2 * (wx + wy) + t1 * 9)), s2 = Math.abs(Math.sin(Math.PI * 2 * (2 * wx - wy) + t2 * 11));
    var thick = 0.55 + 0.45 * Nz.fbm(wx, wy, 3, 3, 3);
    var vn = (1 - sstep(0, 0.035 * thick, s1)) * 0.9 + (1 - sstep(0, 0.3, s1)) * 0.22 * thick * thick + (1 - sstep(0, 0.012, s2)) * 0.45 * Nz.fbm(uu, vv + off, 2, 2, 3);
    var cloud = (Nz.fbm(uu + off * 1.3, vv, 2, 2, 5) - 0.5) * 0.1 + (Nz.fbm(wx, wy, 8, 8, 3) - 0.5) * 0.03;
    return {v: Math.min(1, vn), cloud: cloud};
  }
  if (tex === 'paint'){
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var st = Nz.fbm(u, v, 64, 64, 3), lo = Nz.fbm(u, v, 6, 6, 4);
      put(i, [1 + (lo - 0.5) * 0.04, 1 + (lo - 0.5) * 0.04, 1 + (lo - 0.5) * 0.04], st * 0.6 + lo * 0.4, 0.86 + (st - 0.5) * 0.08); }
    nrm = 1.2;
  } else if (tex === 'slats' || tex === 'fluted' || tex === 'board'){
    var fl = tex === 'fluted', n = tex === 'board' ? 1 : fl ? 15 : 5, gapF = fl ? 0.3 : 0.012, wood = m.wood == null ? 1 : m.wood, tones = [];
    for (i = 0; i < n; i++) tones.push({t: 1 + (r() - 0.5) * (fl ? 0.12 : 0.1) * wood, ph: r() * 10});
    var gapCol = fl ? [0.06, 0.06, 0.065] : mix3(base, [0, 0, 0], 0.55);
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var su = u * n, k = Math.floor(su), lu = su - k, T0 = tones[k % n];
      var g = woodAt(Nz, v, u, fl ? 90 : 60, T0.ph), lum = 1 + (g - 0.88) * wood * 1.7;
      var c = [base[0] * lum * T0.t, base[1] * lum * T0.t, base[2] * lum * T0.t];
      var inGap = fl ? (lu < gapF) : (lu < gapF || lu > 1 - gapF * 0.4), h;
      if (fl){ var q = (lu - gapF) / (1 - gapF); h = inGap ? 0 : 0.55 + 0.45 * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.max(0, Math.min(1, q))))); }
      else h = inGap ? 0.1 : 0.85 + (g - 0.9) * 0.1;
      put(i, inGap ? gapCol : c, h, inGap ? 0.95 : (fl ? 0.62 : tex === 'board' ? 0.55 : 0.42) + (1 - g) * 0.15);
    }
    nrm = fl ? 5 : 3;
  } else if (tex === 'marble'){
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var M = marbleAt(u, v, 0.37, 1, 1), c2 = mix3(base, vein, M.v * 0.85);
      if (m.gold) c2 = mix3(c2, [0.78, 0.66, 0.45], M.v * 0.25 * Nz.fbm(u, v, 8, 8, 2));
      c2 = [c2[0] + M.cloud, c2[1] + M.cloud, c2[2] + M.cloud];
      var edge = (x < 1 || y < 1) ? 1 : 0;
      put(i, edge ? mix3(c2, [0, 0, 0], 0.35) : c2, edge ? 0.2 : 0.9, 0.1 + M.v * 0.05);
    }
    nrm = 1;
  } else if (tex === 'grid'){ // panel cuadriculado: 2 × 2 cuadros por mosaico con perfil (marco) alrededor
    var lc = hexRGB(m.line || '#1c1c1e'), cells = 2, lw = m.lw || 0.035, wd = m.wood || 0;
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var gu = u * cells, gv = v * cells, fu = gu - Math.floor(gu), fv = gv - Math.floor(gv), dE = Math.min(fu, 1 - fu, fv, 1 - fv);
      var onL = dE < lw / 2, nb = Nz.fbm(u, v, 6, 6, 3), wg = wd ? woodAt(Nz, v, u, 40, Math.floor(gu) * 3 + Math.floor(gv)) : 0.9, lm2 = 1 + (nb - 0.5) * 0.05 + (wg - 0.88) * wd * 1.5;
      if (m.speck && !onL) lm2 += (Nz.n2(u * 380, v * 380, 380, 380) - 0.5) * 0.14 + (Nz.n2(u * 90, v * 90, 90, 90) - 0.5) * 0.05; /* placa acústica: textura fisurada */
      var bev = !onL && dE < lw / 2 + 0.012;
      put(i, onL ? lc : [base[0] * lm2 * (bev ? 0.9 : 1), base[1] * lm2 * (bev ? 0.9 : 1), base[2] * lm2 * (bev ? 0.9 : 1)], onL ? 1 : bev ? 0.55 : 0.75 + nb * 0.05, onL ? (m.metal ? 0.3 : 0.5) : 0.6);
    }
    nrm = 3;
  } else if (tex === 'travertine' || tex === 'concrete'){
    var trav = tex === 'travertine';
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var b1 = trav ? Nz.fbm(u, v, 2, 28, 5) : Nz.fbm(u, v, 3, 3, 6), b2 = Nz.fbm(u, v, 8, 8, 3), pit = Nz.n2(u * (trav ? 220 : 160), v * (trav ? 110 : 160), trav ? 220 : 160, trav ? 110 : 160);
      var L = 1 + (b1 - 0.5) * (trav ? 0.22 : 0.16) + (b2 - 0.5) * 0.06, pd = pit > (trav ? 0.9 : 0.9) ? (trav ? 0.72 : 0.8) : 1;
      var edge2 = trav && (x < 1 || y < 1);
      put(i, [base[0] * L * pd, base[1] * L * pd, base[2] * L * pd], edge2 ? 0.1 : (pd < 1 ? 0.3 : 0.8 + b2 * 0.2), (m.gloss ? 0.32 : trav ? 0.55 : 0.78) + (b2 - 0.5) * 0.15);
    }
    nrm = trav ? 2.5 : 1.6;
  } else if (tex === 'planks'){
    var rows = 6, joints = [], ptone = [];
    for (i = 0; i < rows; i++){ joints.push(r()); ptone.push([1 + (r() - 0.5) * 0.16, 1 + (r() - 0.5) * 0.16, r() * 10, r() * 10]); }
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var sv = v * rows, rw = Math.floor(sv), lv = sv - rw, j = joints[rw], second = u >= j, pt = ptone[rw], tt = second ? pt[1] : pt[0], ph = second ? pt[3] : pt[2];
      var gg = woodAt(Nz, u, v, 72, ph), lm = (1 + (gg - 0.88) * 1.7) * tt;
      var groove = lv < 0.012 || lv > 0.992 || Math.abs(u - j) < 0.0016;
      put(i, groove ? mix3(base, [0, 0, 0], 0.6) : [base[0] * lm, base[1] * lm, base[2] * lm], groove ? 0.15 : 0.85 + (gg - 0.9) * 0.15, groove ? 0.9 : (m.sys === 'vinil' ? 0.6 : 0.5) + (1 - gg) * 0.2);
    }
    nrm = 3;
  } else if (tex === 'tile'){
    var gw = 0.0028, ntile = 2, lk = m.look, grout = base[0] + base[1] + base[2] > 1.6 ? [0.78, 0.78, 0.76] : [0.2, 0.2, 0.21], toff = [];
    for (i = 0; i < 4; i++) toff.push([r() * 10, 1 + (r() - 0.5) * 0.05]);
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var tx = Math.floor(u * ntile), ty = Math.floor(v * ntile), lu2 = u * ntile - tx, lv2 = v * ntile - ty, to = toff[ty * 2 + tx];
      var gx = Math.min(lu2, 1 - lu2) * m.tw, gy = Math.min(lv2, 1 - lv2) * m.th, gd = Math.min(gx, gy);
      if (gd < gw / 2){ put(i, grout, 0, 0.9); continue; }
      var cc, ro2;
      if (lk === 'marble'){ var MM = marbleAt(lu2 * 0.5, lv2 * 0.5, to[0], 1, 2); cc = mix3(base, vein, MM.v * 0.8); cc = [cc[0] + MM.cloud, cc[1] + MM.cloud, cc[2] + MM.cloud]; ro2 = 0.1; }
      else if (lk === 'travertine'){ var t1 = Nz.fbm(u + to[0] * 0.1, v, 2, 40, 5), pz = Nz.n2(u * 300, v * 150, 300, 150) > 0.9 ? 0.8 : 1, L2 = (1 + (t1 - 0.5) * 0.2) * pz * to[1]; cc = [base[0] * L2, base[1] * L2, base[2] * L2]; ro2 = 0.4; }
      else { var s1 = Nz.fbm(u + to[0], v, 4, 4, 5), sp = Nz.n2(u * 260, v * 260, 260, 260), L3 = (1 + (s1 - 0.5) * 0.12 + (sp > 0.8 ? -0.05 : sp < 0.15 ? 0.04 : 0)) * to[1]; cc = [base[0] * L3, base[1] * L3, base[2] * L3]; ro2 = 0.32; }
      var bev = sstep(gw / 2, gw / 2 + 0.0015, gd);
      put(i, cc, 0.4 + 0.6 * bev, ro2);
    }
    nrm = 2;
  } else if (tex === 'fabric'){
    for (y = 0; y < N; y++) for (x = 0; x < N; x++){ i = y * N + x; u = x / N; v = y / N;
      var wa = Math.sin(u * Math.PI * 2 * 128), wb = Math.sin(v * Math.PI * 2 * 128), sl = Nz.fbm(u, v, 4, 64, 3), wv = ((x >> 2) + (y >> 2)) & 1 ? wa : wb;
      var L4 = 0.9 + wv * 0.05 + (sl - 0.5) * 0.12;
      put(i, [L4, L4, L4], 0.5 + wv * 0.35 + (sl - 0.5) * 0.2, 0.95);
    }
    nrm = 2.2;
  }
  // canvases: color, normal, rugosidad
  function cnv(){ var c = document.createElement('canvas'); c.width = c.height = N; return c; }
  var cm = cnv(), cn = cnv(), cr = cnv(), gm = cm.getContext('2d'), gn = cn.getContext('2d'), gr = cr.getContext('2d');
  var Im = gm.createImageData(N, N), In = gn.createImageData(N, N), Ir = gr.createImageData(N, N), sc = nrm * N / 256;
  for (y = 0; y < N; y++) for (x = 0; x < N; x++){
    i = y * N + x; var o = i * 4;
    Im.data[o] = Math.max(0, Math.min(255, C[i * 3] * 255)); Im.data[o + 1] = Math.max(0, Math.min(255, C[i * 3 + 1] * 255)); Im.data[o + 2] = Math.max(0, Math.min(255, C[i * 3 + 2] * 255)); Im.data[o + 3] = 255;
    var hl = H[y * N + (x + N - 1) % N], hr = H[y * N + (x + 1) % N], hu = H[((y + N - 1) % N) * N + x], hd = H[((y + 1) % N) * N + x];
    var nx = (hl - hr) * sc, ny = (hd - hu) * sc, l = Math.sqrt(nx * nx + ny * ny + 1);
    In.data[o] = (nx / l * 0.5 + 0.5) * 255; In.data[o + 1] = (ny / l * 0.5 + 0.5) * 255; In.data[o + 2] = (1 / l * 0.5 + 0.5) * 255; In.data[o + 3] = 255;
    var rv = Math.max(0.02, Math.min(1, R[i])) * 255; Ir.data[o] = rv; Ir.data[o + 1] = rv; Ir.data[o + 2] = rv; Ir.data[o + 3] = 255;
  }
  gm.putImageData(Im, 0, 0); gn.putImageData(In, 0, 0); gr.putImageData(Ir, 0, 0);
  return texCache[key] = {map: cm, normal: cn, rough: cr};
}
function texCanvas(m, N){ return genTex(m, N || 512).map; }
function previewURL(m){
  if (prevCache[m.id]) return prevCache[m.id];
  var c = document.createElement('canvas'); c.width = 168; c.height = 136; var g = c.getContext('2d');
  if (m.tex === 'paint'){
    g.fillStyle = m.color; g.fillRect(0, 0, 168, 136);
    var t0 = genTex({id: 'paint', tex: 'paint', color: '#ffffff'}, 128).normal; g.globalAlpha = 0.07; g.drawImage(t0, 0, 0, 168, 136); g.globalAlpha = 1;
  } else {
    var t = genTex(m, 256).map, p = g.createPattern(t, 'repeat'), sx = 168 / (m.tw * 1.4 * 256 / 168) / 1.2, sy = sx * m.tw / m.th;
    if (m.tex === 'tile') { sx = 0.5; sy = 0.5 * m.tw / m.th * 1; }
    g.save(); g.scale(Math.max(0.25, Math.min(1.2, sx)), Math.max(0.25, Math.min(1.2, sy))); g.fillStyle = p; g.fillRect(0, 0, 900, 900); g.restore();
  }
  var gr = g.createLinearGradient(0, 0, 168, 136); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 168, 136);
  return prevCache[m.id] = c.toDataURL('image/jpeg', 0.86);
}

/* ---------- ciclo de cambios ---------- */
function changed(rebuild){
  clampOps(S);
  if (UI.sel && UI.sel.k === 'furn' && !S.furn[UI.sel.n]) UI.sel = null;
  dbSave();
  if (rebuild !== false) rebuild3D();
  drawPlan(); renderSide(); updateOverlay(); if (UI.tab === 'doc') renderDoc();
  if (document.activeElement !== $('pname')) $('pname').value = S.name;
}
function updateOverlay(){
  var empty = !S.closed && !S.pts.length && UI.tab === 'planta';
  $('empty').classList.toggle('hide', !empty);
  var st = $('stats');
  if (S.closed && UI.tab !== 'doc'){ st.innerHTML = fmt(polyArea(S.pts)) + ' m² <span>· ' + fmt(perim(S.pts)) + ' m de perímetro · ' + fmt(S.H) + ' m de alto</span>'; st.classList.remove('hide'); }
  else st.classList.add('hide');
  updateHint();
}
function updateHint(){
  var h = '', hi = $('hint');
  if (UI.tab === 'planta'){
    if (!S.closed){ h = S.pts.length === 0 ? '' : S.pts.length < 3 ? 'Sigue marcando las esquinas del cuarto' : 'Toca la primera esquina para cerrar el cuarto'; }
    else if (UI.mode === 'edit') h = 'Arrastra una esquina o un mueble · toca una pared para medirla';
    else if (UI.mode === 'door') h = 'Toca una pared para poner la puerta';
    else if (UI.mode === 'window') h = 'Toca una pared para poner la ventana';
    else h = '';
  } else if (UI.tab === 'diseno') h = S.closed ? 'Toca un muro, el piso, el plafón o un mueble · arrastra para girar' : 'Crea el cuarto en Planta para verlo aquí';
  hi.textContent = h; hi.classList.toggle('hide', !h);
}

/* ---------- editor de planta ---------- */
var PV = {s: 80, ox: 80, oy: 80}, planDown = null, planPtrs = {}, planCursor = null;
function planSize(){ var c = $('plan'); return {w: c.clientWidth, h: c.clientHeight}; }
function fitPlan(){
  var z = planSize(); if (!z.w) return;
  if (S.pts.length < 2){ PV.s = 80; PV.ox = z.w / 2 - 200; PV.oy = z.h / 2 - 130; return; }
  var b = bbox(S.pts), padX = Math.min(120, z.w * 0.18) + 70, padY = 80, bw = Math.max(b.x1 - b.x0, 0.5), bh = Math.max(b.y1 - b.y0, 0.5);
  PV.s = Math.max(18, Math.min(260, Math.min((z.w - padX) / bw, (z.h - padY * 1.5 - (z.w < 700 ? 30 : 0)) / bh)));
  var top = z.w < 700 ? 40 : 0; PV.ox = (z.w - bw * PV.s) / 2 - b.x0 * PV.s + (z.w < 700 ? 0 : 30); PV.oy = (z.h - bh * PV.s) / 2 - b.y0 * PV.s + 6 + top / 2;
}
function w2s(x, y){ return {x: PV.ox + x * PV.s, y: PV.oy + y * PV.s}; }
function s2w(x, y){ return {x: (x - PV.ox) / PV.s, y: (y - PV.oy) / PV.s}; }
function snapPt(x, y, last){
  if (last){
    var dx = x - last.x, dy = y - last.y;
    if (Math.abs(dy) < Math.abs(dx) * 0.16) y = last.y; else if (Math.abs(dx) < Math.abs(dy) * 0.16) x = last.x;
  }
  return {x: Math.round(x / 0.05) * 0.05, y: Math.round(y / 0.05) * 0.05};
}
function nearestVertex(sx, sy, tol){
  var best = -1, bd = tol;
  S.pts.forEach(function(p, i){ var q = w2s(p.x, p.y), d = Math.hypot(q.x - sx, q.y - sy); if (d < bd){ bd = d; best = i; } });
  return best;
}
function nearestWall(sx, sy, tol){
  var n = S.pts.length, cnt = S.closed ? n : n - 1, best = null, bd = tol;
  for (var i = 0; i < cnt; i++){
    var a = S.pts[i], b = S.pts[(i + 1) % n], A = w2s(a.x, a.y), B = w2s(b.x, b.y);
    var vx = B.x - A.x, vy = B.y - A.y, L2 = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((sx - A.x) * vx + (sy - A.y) * vy) / L2));
    var d = Math.hypot(sx - (A.x + vx * t), sy - (A.y + vy * t));
    if (d < bd){ bd = d; best = {i: i, pos: t * Math.sqrt(L2) / PV.s}; }
  }
  return best;
}
function nearestOp(sx, sy){
  if (!S.closed) return -1;
  var best = -1, bd = 18;
  S.ops.forEach(function(o, k){ var e = edgeInfo(S.pts, o.wall), c = w2s(e.a.x + e.ux * o.pos, e.a.y + e.uy * o.pos), d = Math.hypot(c.x - sx, c.y - sy); if (d < bd){ bd = d; best = k; } });
  return best;
}
function furnAt(wx, wy){ for (var i = S.furn.length - 1; i >= 0; i--) if (furnHit(S.furn[i], wx, wy)) return i; return -1; }
function setMode(m){
  UI.mode = m;
  document.querySelectorAll('#planTools [data-mode]').forEach(function(b){ b.classList.toggle('on', b.dataset.mode === m); });
  updateHint(); drawPlan();
}

var COL = {ink: '#0f2230', ink3: '#2c4a5f', mare: '#0e8a8c', sol: '#f0a23b', paper: '#f2f3ef', galv: '#cbd3d6'};
function drawPlan(){
  var c = $('plan'), z = planSize(); if (!z.w) return;
  var dpr = window.devicePixelRatio || 1;
  if (c.width !== Math.round(z.w * dpr) || c.height !== Math.round(z.h * dpr)){ c.width = Math.round(z.w * dpr); c.height = Math.round(z.h * dpr); }
  var g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, z.w, z.h);
  g.fillStyle = COL.paper; g.fillRect(0, 0, z.w, z.h);
  // cuadrícula: menor cada 10/50 cm según zoom, mayor cada metro
  var p0 = s2w(0, 0), p1 = s2w(z.w, z.h), x, y, minor = PV.s >= 90 ? 0.1 : PV.s >= 40 ? 0.5 : 0;
  function vline(wx, col, lw){ var X = Math.round(w2s(wx, 0).x) + 0.5; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(X, 0); g.lineTo(X, z.h); g.stroke(); }
  function hline(wy, col, lw){ var Y = Math.round(w2s(0, wy).y) + 0.5; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(0, Y); g.lineTo(z.w, Y); g.stroke(); }
  if (minor){ for (x = Math.floor(p0.x / minor) * minor; x <= p1.x; x += minor) if (Math.abs(x - Math.round(x)) > 1e-6) vline(x, '#e6e9e6', 1); for (y = Math.floor(p0.y / minor) * minor; y <= p1.y; y += minor) if (Math.abs(y - Math.round(y)) > 1e-6) hline(y, '#e6e9e6', 1); }
  var major = PV.s >= 28 ? 1 : 5;
  for (x = Math.floor(p0.x / major) * major; x <= p1.x; x += major) vline(x, '#d7dcd9', 1);
  for (y = Math.floor(p0.y / major) * major; y <= p1.y; y += major) hline(y, '#d7dcd9', 1);
  var n = S.pts.length, i; if (!n) return;
  var wpx = Math.max(WT * PV.s, 5);
  if (S.closed){
    var outer = offsetRaw(S.pts, -WT);
    g.beginPath(); S.pts.forEach(function(p, k){ var q = w2s(p.x, p.y); k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath();
    g.fillStyle = '#fff'; g.fill();
    zoneList(S).forEach(function(zz, zi){ if (!zz.poly) return; g.save(); g.beginPath(); zz.poly.forEach(function(p, k){ var q = w2s(p.x, p.y); k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath();
      if (zz.off){ g.fillStyle = 'rgba(160,150,135,.22)'; g.fill(); g.clip(); g.strokeStyle = 'rgba(120,110,95,.35)'; g.lineWidth = 1; for (var hx = -z.h; hx < z.w; hx += 10){ g.beginPath(); g.moveTo(hx, z.h); g.lineTo(hx + z.h, 0); g.stroke(); } }
      else { g.fillStyle = ['rgba(14,138,140,.05)', 'rgba(240,162,59,.07)'][zi % 2]; g.fill(); }
      g.restore(); var zb = bbox(zz.poly), zc = {x: (zb.x0 + zb.x1) / 2, y: zb.y1 - 0.3}; if (!pip(zc, zz.poly)) zc = findInside(zz.poly); var zq = w2s(zc.x, zc.y); g.fillStyle = zz.off ? '#7a6f60' : COL.mare; g.font = '600 12px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(zz.n + (zz.off ? ' · no entra' : ''), zq.x, zq.y - 14); g.font = '11px system-ui,sans-serif'; g.fillText(fmt(zz.area) + ' m²', zq.x, zq.y); g.textAlign = 'start';
      if (zi < zoneList(S).length - 1){ var cx = zz.b, b0 = bbox(S.pts), A = S.zones.ax === 'x' ? w2s(cx, b0.y0) : w2s(b0.x0, cx), B = S.zones.ax === 'x' ? w2s(cx, b0.y1) : w2s(b0.x1, cx); g.save(); g.setLineDash([6, 5]); g.strokeStyle = COL.mare; g.lineWidth = 1.5; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke(); g.restore(); } });
    g.beginPath();
    outer.forEach(function(p, k){ var q = w2s(p.x, p.y); k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath();
    S.pts.forEach(function(p, k){ var q = w2s(p.x, p.y); k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath();
    g.fillStyle = COL.ink; g.fill('evenodd');
  } else {
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = COL.ink; g.lineWidth = wpx;
    g.beginPath(); S.pts.forEach(function(p, k){ var q = w2s(p.x, p.y); k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.stroke();
  }
  // pared seleccionada
  if (UI.sel && UI.sel.k === 'wall' && S.closed){
    var ew = edgeInfo(S.pts, UI.sel.i), A = w2s(ew.a.x, ew.a.y), B = w2s(ew.b.x, ew.b.y);
    g.strokeStyle = COL.sol; g.lineWidth = 4; g.lineCap = 'butt'; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.stroke();
  }
  // muebles
  S.furn.forEach(function(f, k){
    var cs = furnCorners(f), it = furnOf(f), sel = UI.sel && UI.sel.k === 'furn' && UI.sel.n === k;
    g.beginPath(); cs.forEach(function(p, j){ var q = w2s(p.x, p.y); j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath();
    if (f.k === 'muro' && f.demo){ g.save(); g.setLineDash([5, 4]); g.strokeStyle = '#c0392b'; g.lineWidth = 1.5; g.stroke(); g.restore(); return; }
    if (f.k === 'muro' && muroPasos(f).length){ // muro con paso: macizo relleno y el paso (con su ceja arriba) punteado
      g.fillStyle = sel ? COL.sol : COL.ink; muroSpans(f).forEach(function(sp){ g.beginPath(); spanCorners(f, sp[0], sp[1]).forEach(function(p, j){ var q = w2s(p.x, p.y); j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath(); g.fill(); });
      g.save(); g.setLineDash([5, 4]); g.strokeStyle = sel ? COL.sol : COL.ink3; g.lineWidth = sel ? 2.5 : 1.5; muroPasos(f).forEach(function(p){ g.beginPath(); spanCorners(f, p.a0, p.a1).forEach(function(pp, j){ var q = w2s(pp.x, pp.y); j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath(); g.stroke(); }); g.restore();
      if (it.w * PV.s > 60){ var cm2 = w2s(f.x, f.y); g.save(); g.translate(cm2.x, cm2.y); g.rotate(Math.abs(f.r) > 1.2 ? -Math.PI / 2 : 0); g.font = '700 11px -apple-system,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillStyle = COL.ink3; g.fillText(fmt(it.w), 0, -Math.max(4, it.d * PV.s / 2 + 2)); g.restore(); }
      return; }
    if (f.k === 'muro'){ g.fillStyle = sel ? COL.sol : COL.ink; g.fill(); if (it.w * PV.s > 60){ var cm = w2s(f.x, f.y), ang = -f.r; g.save(); g.translate(cm.x, cm.y); g.rotate(Math.abs(ang) > 1.2 ? -Math.PI / 2 : 0); g.font = '700 11px -apple-system,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillStyle = COL.ink3; g.fillText(fmt(it.w), 0, -Math.max(4, it.d * PV.s / 2 + 2)); g.restore(); } return; }
    if (f.k === 'ceja'){ g.setLineDash([5, 4]); g.strokeStyle = sel ? COL.sol : COL.ink3; g.lineWidth = sel ? 3 : 1.5; g.stroke(); g.setLineDash([]); return; }
    g.fillStyle = f.k === 'tapete' ? 'rgba(14,138,140,.12)' : '#f7f8f6'; g.fill();
    g.strokeStyle = sel ? COL.sol : '#7b8d99'; g.lineWidth = sel ? 3 : 1.5; g.stroke();
    // marca del frente
    var c0 = w2s((cs[2].x + cs[3].x) / 2, (cs[2].y + cs[3].y) / 2), c1 = w2s(f.x, f.y);
    g.strokeStyle = sel ? COL.sol : '#9aa9b3'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(c1.x, c1.y); g.lineTo(c0.x, c0.y); g.stroke();
    g.font = '600 11px -apple-system,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = COL.ink3;
    if (it.w * PV.s > 46) g.fillText(it.n, c1.x, c1.y - 8);
  });
  if (typeof elecPlan === 'function') elecPlan(g, w2s); // apagadores (S) y contactos (C)
  // aberturas
  if (S.closed) S.ops.forEach(function(o, k){
    var e = edgeInfo(S.pts, o.wall), selO = UI.sel && UI.sel.k === 'op' && UI.sel.n === k;
    var a0 = o.pos - o.w / 2, a1 = o.pos + o.w / 2, ext = WT + 0.03;
    var P = [[a0, 0], [a1, 0], [a1, -ext], [a0, -ext]].map(function(q){ var w = w2s(e.a.x + e.ux * q[0] + e.nx * q[1], e.a.y + e.uy * q[0] + e.ny * q[1]); return w; });
    g.beginPath(); P.forEach(function(q, j){ j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath(); g.fillStyle = '#fff'; g.fill();
    var A = w2s(e.a.x + e.ux * a0, e.a.y + e.uy * a0), B = w2s(e.a.x + e.ux * a1, e.a.y + e.uy * a1);
    var col = selO ? COL.sol : o.type === 'ventana' ? '#2b78c2' : '#9a5b1e';
    g.lineWidth = selO ? 3 : 1.6; g.strokeStyle = col; g.lineCap = 'butt';
    if (o.type === 'ventana'){
      [0.25, 0.5, 0.75].forEach(function(f){ var ox = -e.nx * WT * f * PV.s, oy = -e.ny * WT * f * PV.s; g.beginPath(); g.moveTo(A.x + ox, A.y + oy); g.lineTo(B.x + ox, B.y + oy); g.stroke(); });
    } else {
      var rr = o.w * PV.s, dxl = e.nx * rr, dyl = e.ny * rr;
      g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(A.x + dxl, A.y + dyl); g.stroke();
      g.lineWidth = 1.1; g.beginPath(); var an1 = Math.atan2(dyl, dxl), an2 = Math.atan2(B.y - A.y, B.x - A.x), df = ((an2 - an1 + Math.PI * 3) % (Math.PI * 2)) - Math.PI; g.arc(A.x, A.y, rr, an1, an1 + df, df < 0); g.stroke();
    }
  });
  // cotas
  g.font = '700 12px -apple-system,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  var cnt = S.closed ? n : n - 1;
  for (i = 0; i < cnt; i++){
    var a = S.pts[i], b = S.pts[(i + 1) % n], len = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / (len || 1), uy = (b.y - a.y) / (len || 1), nx, ny;
    if (S.closed){ var ei = edgeInfo(S.pts, i); nx = -ei.nx; ny = -ei.ny; } else { nx = uy; ny = -ux; }
    var off = (WT * PV.s) + 26, A2 = w2s(a.x, a.y), B2 = w2s(b.x, b.y), sx = nx * off, sy = ny * off;
    g.strokeStyle = '#8fa1ad'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(A2.x + nx * (WT * PV.s + 4), A2.y + ny * (WT * PV.s + 4)); g.lineTo(A2.x + sx + nx * 5, A2.y + sy + ny * 5); g.moveTo(B2.x + nx * (WT * PV.s + 4), B2.y + ny * (WT * PV.s + 4)); g.lineTo(B2.x + sx + nx * 5, B2.y + sy + ny * 5);
    g.moveTo(A2.x + sx, A2.y + sy); g.lineTo(B2.x + sx, B2.y + sy); g.stroke();
    [[A2, 1], [B2, -1]].forEach(function(t){ var cx0 = t[0].x + sx, cy0 = t[0].y + sy; g.beginPath(); g.moveTo(cx0 - 4 * (ux - nx), cy0 - 4 * (uy - ny)); g.lineTo(cx0 + 4 * (ux - nx), cy0 + 4 * (uy - ny)); g.stroke(); });
    /* levantamiento con escaneo: nombre de cada muro (M1, M2…) y los que el escaneo no agarró bien, en naranja o rojo */
    var SR = S.closed && S.hasMesh && !S.surveyOk && S.scanRep && S.scanRep.n === n ? S.scanRep.walls[i] : null, srs = SR ? scanRepEst(SR.pct) : null;
    if (SR && srs !== 'ok'){ g.save(); g.strokeStyle = srs === 'no' ? '#d64545' : '#e8892b'; g.lineWidth = 6; g.setLineDash([10, 6]); g.beginPath(); g.moveTo(A2.x, A2.y); g.lineTo(B2.x, B2.y); g.stroke(); g.restore(); }
    var tx = (SR ? 'M' + (i + 1) + ' · ' : '') + fmt(len) + (SR && srs !== 'ok' ? ' · falta ' + (100 - SR.pct) + '%' : ''), tw = g.measureText(tx).width + 12, mx = (A2.x + B2.x) / 2 + sx, my = (A2.y + B2.y) / 2 + sy;
    var selW = UI.sel && UI.sel.k === 'wall' && UI.sel.i === i;
    g.fillStyle = selW ? COL.sol : SR && srs !== 'ok' ? (srs === 'no' ? '#fde2e2' : '#fdebd6') : COL.paper; g.fillRect(mx - tw / 2, my - 9, tw, 18);
    g.fillStyle = COL.ink; g.fillText(tx, mx, my + 0.5);
  }
  // esquinas (solo al editar o dibujar)
  if (!S.closed || UI.mode === 'edit') S.pts.forEach(function(p, k){
    var q = w2s(p.x, p.y), first = k === 0 && !S.closed, selV = UI.sel && UI.sel.k === 'vtx' && UI.sel.i === k;
    g.fillStyle = selV ? COL.sol : first ? COL.mare : '#fff'; g.strokeStyle = first ? COL.mare : COL.ink; g.lineWidth = 2;
    if (first){ g.beginPath(); g.arc(q.x, q.y, 14, 0, 7); g.fillStyle = 'rgba(14,138,140,.16)'; g.fill(); g.fillStyle = COL.mare; }
    g.beginPath(); g.arc(q.x, q.y, first ? 6.5 : 5.5, 0, 7); g.fill(); g.stroke();
  });
  // línea guía
  if (!S.closed && planCursor && UI.mode === 'draw'){
    var last = S.pts[n - 1], sp = snapPt(planCursor.x, planCursor.y, last), A3 = w2s(last.x, last.y), B3 = w2s(sp.x, sp.y);
    g.setLineDash([7, 6]); g.strokeStyle = COL.mare; g.lineWidth = 2; g.beginPath(); g.moveTo(A3.x, A3.y); g.lineTo(B3.x, B3.y); g.stroke(); g.setLineDash([]);
    var lt = fmt(Math.hypot(sp.x - last.x, sp.y - last.y)), lw = g.measureText(lt).width + 12;
    g.fillStyle = COL.mare; g.fillRect((A3.x + B3.x) / 2 - lw / 2, (A3.y + B3.y) / 2 - 24, lw, 18); g.fillStyle = '#fff'; g.fillText(lt, (A3.x + B3.x) / 2, (A3.y + B3.y) / 2 - 14.5);
  }
  if (S.closed){
    var cc = w2s(findInside(S.pts).x, findInside(S.pts).y);
    g.font = '800 24px -apple-system,"Segoe UI",Roboto,sans-serif'; g.fillStyle = 'rgba(15,34,48,.14)'; g.fillText(fmt(polyArea(S.pts), 1) + ' m²', cc.x, cc.y + (S.furn.length ? 0 : 0));
  }
}

function addOpening(wi, pos, type){
  checkpoint();
  S.ops.push(type === 'ventana' ? {wall: wi, pos: pos, w: 1.2, h: 1.1, sill: 1.0, type: 'ventana'} : {wall: wi, pos: pos, w: 0.9, h: 2.1, sill: 0, type: 'puerta'});
  UI.sel = {k: 'op', n: S.ops.length - 1}; clampOps(S); setMode('edit'); changed();
}
function closeRoom(){
  if (S.pts.length < 3){ toast('Marca al menos 3 esquinas'); return; }
  checkpoint(); S.closed = true; clampOps(S); fitPlan(); setMode('edit'); changed(); setView(UI.view || 'aerea');
}
function setWallLen(i, L){
  var n = S.pts.length, e = edgeInfo(S.pts, i); L = Math.max(0.3, L);
  var nb = {x: e.a.x + e.ux * L, y: e.a.y + e.uy * L}, dx = nb.x - e.b.x, dy = nb.y - e.b.y;
  var j = (i + 1) % n, k = (i + 2) % n, e2 = edgeInfo(S.pts, j);
  checkpoint(); S.pts[j] = nb;
  if (Math.abs(e.ux * e2.ux + e.uy * e2.uy) < 0.02 && n > 3){ S.pts[k] = {x: S.pts[k].x + dx, y: S.pts[k].y + dy}; }
  fitPlan(); changed();
}
function addFurn(k, wallIdx){
  if (!S.closed){ toast('Primero crea el cuarto'); return; }
  checkpoint(); var nf = placeFurn(S, k, wallIdx); if (k === 'muro'){ nf.canal = 6; nf.d = canalT(6); } S.furn.push(nf); UI.sel = {k: 'furn', n: S.furn.length - 1}; UI.sel3 = null; changed(); toast(furnGet(k).n + ' agregado');
}

function planPointer(){
  var c = $('plan'), pts = planPtrs, lastPinch = 0;
  function pos(e){ var r = c.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
  function pd(){ var k = Object.keys(pts); if (k.length < 2) return 0; return Math.hypot(pts[k[0]].x - pts[k[1]].x, pts[k[0]].y - pts[k[1]].y); }
  c.addEventListener('pointerdown', function(e){
    c.setPointerCapture(e.pointerId); var p = pos(e); pts[e.pointerId] = p; lastPinch = pd();
    if (Object.keys(pts).length > 1){ planDown = null; return; }
    planDown = {x: p.x, y: p.y, moved: false, kind: 'pan', vtx: -1, fi: -1, ox: PV.ox, oy: PV.oy, cp: false};
    if (S.closed && UI.mode === 'edit'){
      var v = nearestVertex(p.x, p.y, 16); if (v >= 0){ planDown.kind = 'vtx'; planDown.vtx = v; UI.sel = {k: 'vtx', i: v}; return; }
      var w = s2w(p.x, p.y), fi = furnAt(w.x, w.y);
      if (fi >= 0){ planDown.kind = 'furn'; planDown.fi = fi; planDown.dx = S.furn[fi].x - w.x; planDown.dy = S.furn[fi].y - w.y; UI.sel = {k: 'furn', n: fi}; drawPlan(); renderSide(); return; }
    }
  });
  c.addEventListener('pointermove', function(e){
    var p = pos(e); planCursor = s2w(p.x, p.y);
    if (!pts[e.pointerId]){ if (!S.closed && UI.mode === 'draw' && S.pts.length) drawPlan(); return; }
    pts[e.pointerId] = p;
    if (Object.keys(pts).length > 1){
      var d = pd(); if (lastPinch){ var f = d / lastPinch, k = Object.keys(pts), mx = (pts[k[0]].x + pts[k[1]].x) / 2, my = (pts[k[0]].y + pts[k[1]].y) / 2, w = s2w(mx, my); PV.s = Math.max(12, Math.min(400, PV.s * f)); PV.ox = mx - w.x * PV.s; PV.oy = my - w.y * PV.s; }
      lastPinch = d; drawPlan(); return;
    }
    if (!planDown) return;
    var dx = p.x - planDown.x, dy = p.y - planDown.y;
    if (!planDown.moved && Math.hypot(dx, dy) > 5){ planDown.moved = true; if ((planDown.kind === 'vtx' || planDown.kind === 'furn') && !planDown.cp){ checkpoint(); planDown.cp = true; } }
    if (!planDown.moved) return;
    var w2 = s2w(p.x, p.y);
    if (planDown.kind === 'vtx'){ S.pts[planDown.vtx] = snapPt(w2.x, w2.y, null); clampOps(S); drawPlan(); }
    else if (planDown.kind === 'furn'){ var f2 = S.furn[planDown.fi]; f2.x = Math.round((w2.x + planDown.dx) / 0.05) * 0.05; f2.y = Math.round((w2.y + planDown.dy) / 0.05) * 0.05; snapFurn(S, f2); drawPlan(); }
    else { PV.ox = planDown.ox + dx; PV.oy = planDown.oy + dy; drawPlan(); }
  });
  function up(e){
    var p = pos(e), had = pts[e.pointerId]; delete pts[e.pointerId]; lastPinch = 0;
    if (!had || !planDown) return;
    var d = planDown; planDown = null;
    if (d.moved){ if (d.kind === 'vtx' || d.kind === 'furn') changed(d.kind === 'vtx' || d.kind === 'furn'); return; }
    var w = s2w(p.x, p.y);
    if (!S.closed){
      if (UI.mode !== 'draw') return;
      if (S.pts.length >= 3){ var q0 = w2s(S.pts[0].x, S.pts[0].y); if (Math.hypot(q0.x - p.x, q0.y - p.y) < 18){ closeRoom(); return; } }
      var sp = snapPt(w.x, w.y, S.pts.length ? S.pts[S.pts.length - 1] : null);
      if (S.pts.length && Math.hypot(sp.x - S.pts[S.pts.length - 1].x, sp.y - S.pts[S.pts.length - 1].y) < 0.1) return;
      checkpoint(); S.pts.push(sp); S.walls.push(null); UI.sel = null; changed(false); return;
    }
    if (d.kind === 'furn'){ renderSide(); return; }
    var nw = nearestWall(p.x, p.y, 18);
    if (UI.mode === 'door' || UI.mode === 'window'){ if (nw) addOpening(nw.i, nw.pos, UI.mode === 'door' ? 'puerta' : 'ventana'); else toast('Toca sobre una pared'); return; }
    var no = nearestOp(p.x, p.y), fi = furnAt(w.x, w.y);
    if (no >= 0) UI.sel = {k: 'op', n: no}; else if (fi >= 0) UI.sel = {k: 'furn', n: fi}; else if (nw) UI.sel = {k: 'wall', i: nw.i}; else UI.sel = null;
    drawPlan(); renderSide();
  }
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', function(e){ delete pts[e.pointerId]; planDown = null; });
  c.addEventListener('pointerleave', function(){ planCursor = null; if (!S.closed) drawPlan(); });
  c.addEventListener('wheel', function(e){ e.preventDefault(); zoomAt(e.clientX - c.getBoundingClientRect().left, e.clientY - c.getBoundingClientRect().top, Math.exp(-e.deltaY * 0.0015)); }, {passive: false});
}
function zoomAt(x, y, f){ var w = s2w(x, y); PV.s = Math.max(12, Math.min(400, PV.s * f)); PV.ox = x - w.x * PV.s; PV.oy = y - w.y * PV.s; drawPlan(); }
