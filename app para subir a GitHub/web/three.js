
/* ================= 3D ================= */
var T = {ceilG: null, ok: false, scene: null, cam: null, ren: null, grp: null, scanG: null, dirty: true, inside: false, walls: [], dl: null, pl: null,
  v: {az: 35, el: 42, r: 8, tx: 0, ty: 1, tz: 0}, g: {az: 35, el: 42, r: 8, tx: 0, ty: 1, tz: 0}};
var matCache = {}, texObj = {};
function lin(hex){ return new THREE.Color(hex).convertSRGBToLinear(); }
function texSet(m, N){ // texturas three (color sRGB, normal y rugosidad lineales), en caché
  var key = m.id + '@' + N; if (texObj[key]) return texObj[key];
  var T0 = genTex(m, N), an = T.ren ? Math.min(12, T.ren.capabilities.getMaxAnisotropy()) : 4, o = {};
  ['map', 'normal', 'rough'].forEach(function(k){ var t = new THREE.CanvasTexture(T0[k]); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = an; if (k === 'map') t.encoding = THREE.sRGBEncoding; o[k] = t; });
  return texObj[key] = o;
}
var upBusy = false;
function texUpgrade(){ // genera las texturas en alta una por una, sin congelar la pantalla
  if (upBusy || !T.upQ || !T.upQ.length) return;
  if (performance.now() - (T.lastMove || 0) < 500){ setTimeout(texUpgrade, 400); return; }
  upBusy = true; var m = T.upQ.shift();
  try { texSet(m, 1024); } catch (e) {}
  upBusy = false;
  if (T.upQ.length) setTimeout(texUpgrade, 60); else { rebuild3D(); }
}
function threeMat(id, kind){
  var m = libGet(id) || libGet(kind === 'floor' ? 'piso_madera' : kind === 'ceil' ? 'plafon_blanco' : 'pared_blanco');
  var o = {roughness: 1, metalness: 0, envMapIntensity: 0.55};
  if (m.tex === 'paint'){
    var P0 = texSet({id: 'paint', tex: 'paint', color: '#ffffff'}, 512);
    o.color = lin(m.color); o.normalMap = P0.normal; o.roughnessMap = P0.rough; o.normalScale = new THREE.Vector2(0.35, 0.35); o.envMapIntensity = 0.25;
    var rep = kind === 'ceil' ? 1 / 1.5 : 1 / 1.5; [P0.normal, P0.rough].forEach(function(t){ t.repeat.set(rep, rep); });
    return new THREE.MeshStandardMaterial(o);
  }
  var NN = T.texN || 1024;
  if (!T.texN && !texObj[m.id + '@1024']){ NN = 256; T.upQ = T.upQ || []; if (T.upQ.indexOf(m) < 0) T.upQ.push(m); setTimeout(texUpgrade, 500); } // primero rápido, luego en alta
  var TS = texSet(m, NN), k = m.tex === 'tile' ? 2 : 1, rx = 1 / (m.tw * k), ry = 1 / (m.th * k);
  var mm = new THREE.MeshStandardMaterial({map: TS.map, normalMap: TS.normal, roughnessMap: TS.rough, roughness: 1, metalness: 0,
    normalScale: new THREE.Vector2(m.tex === 'fluted' ? 1.4 : 0.9, m.tex === 'fluted' ? 1.4 : 0.9), envMapIntensity: m.tex === 'marble' || m.look === 'marble' ? 1.0 : m.sys === 'porc' ? 0.8 : 0.5});
  [mm.map, mm.normalMap, mm.roughnessMap].forEach(function(t){ t.repeat.set(rx, ry); });
  return mm;
}
/* materiales de muebles */
var FMAT = {};
var WOODS = {roble: '#b48a5a', nogal: '#6a4429', claro: '#cfae84', negro: '#2b2622'};
function boxUV(geo, s){ // UV en metros proyectando por la normal dominante
  s = s || 1; var p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2), i;
  for (i = 0; i < p.count; i++){
    var ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), u, v;
    if (ax >= ay && ax >= az){ u = p.getZ(i); v = p.getY(i); } else if (ay >= az){ u = p.getX(i); v = p.getZ(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u * s; uv[i * 2 + 1] = v * s;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}
function fm(key){
  if (FMAT[key]) return FMAT[key];
  var p = key.split(':'), t = p[0], v = p[1], m;
  if (t === 'fab'){ var F = texSet({id: 'fabric', tex: 'fabric', base: '#ffffff', tw: 0.25, th: 0.25}, 512); m = new THREE.MeshStandardMaterial({color: lin(v), map: F.map, normalMap: F.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, metalness: 0, envMapIntensity: 0.25}); [F.map, F.normal].forEach(function(x){ x.repeat.set(4, 4); }); }
  else if (t === 'wood'){ var W = texSet({id: 'f_' + v, tex: 'board', base: WOODS[v] || v, wood: 1, tw: 1, th: 1}, 512); m = new THREE.MeshStandardMaterial({map: W.map, normalMap: W.normal, roughnessMap: W.rough, roughness: 0.9, metalness: 0, normalScale: new THREE.Vector2(0.4, 0.4), envMapIntensity: 0.6}); }
  else if (t === 'met'){ m = new THREE.MeshStandardMaterial({color: lin(v === 'laton' ? '#b8955a' : v === 'cromo' ? '#d6d9dc' : v === 'aluminio' ? '#c4c7c9' : '#1e1f21'), metalness: v === 'negro' ? 0.6 : v === 'aluminio' ? 0.8 : 1, roughness: v === 'cromo' ? 0.18 : v === 'aluminio' ? 0.38 : 0.32, envMapIntensity: 1.1}); }
  else if (t === 'lac'){ m = new THREE.MeshStandardMaterial({color: lin(v), roughness: 0.32, metalness: 0, envMapIntensity: 0.8}); }
  else if (t === 'mate'){ m = new THREE.MeshStandardMaterial({color: lin(v), roughness: 0.85, metalness: 0, envMapIntensity: 0.4}); }
  else if (t === 'glass'){ m = new THREE.MeshStandardMaterial({color: lin('#d9ecf3'), roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, envMapIntensity: 1.4, depthWrite: false}); }
  else if (t === 'screen'){ m = new THREE.MeshStandardMaterial({color: lin('#0b0d10'), roughness: 0.12, metalness: 0.2, envMapIntensity: 1.2}); }
  else if (t === 'leaf'){ m = new THREE.MeshStandardMaterial({color: lin(v || '#3f7d47'), roughness: 0.55, metalness: 0, envMapIntensity: 0.4, side: THREE.DoubleSide}); }
  else if (t === 'glow'){ m = new THREE.MeshStandardMaterial({color: lin('#fff6e4'), emissive: lin('#ffe2b0'), emissiveIntensity: 0.9, roughness: 0.9, side: THREE.DoubleSide}); }
  else m = new THREE.MeshStandardMaterial({color: lin(v || '#cccccc'), roughness: 0.7});
  m.userData.shared = true;
  return FMAT[key] = m;
}
function rboxGeo(w, h, d, r){
  r = Math.min(r || 0, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002);
  if (!(r > 0.004)) return boxUV(new THREE.BoxGeometry(w, h, d));
  var s = r * 0.7, W = w - 2 * s, Hh = h - 2 * s, cr = Math.max(0.0015, r - s), x = -W / 2, y = -Hh / 2, sh = new THREE.Shape();
  sh.moveTo(x + cr, y); sh.lineTo(x + W - cr, y); sh.quadraticCurveTo(x + W, y, x + W, y + cr); sh.lineTo(x + W, y + Hh - cr); sh.quadraticCurveTo(x + W, y + Hh, x + W - cr, y + Hh);
  sh.lineTo(x + cr, y + Hh); sh.quadraticCurveTo(x, y + Hh, x, y + Hh - cr); sh.lineTo(x, y + cr); sh.quadraticCurveTo(x, y, x + cr, y);
  var g = new THREE.ExtrudeGeometry(sh, {depth: Math.max(0.001, d - 2 * s), bevelEnabled: true, bevelThickness: s, bevelSize: s, bevelSegments: 3, curveSegments: 5});
  g.translate(0, 0, -(d - 2 * s) / 2); return boxUV(g);
}
function rb(gr, w, h, d, x, y, z, mat, r){ var m = new THREE.Mesh(rboxGeo(w, h, d, r), typeof mat === 'string' ? fm(mat) : mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; gr.add(m); return m; }
function cy(gr, r1, r2, h, x, y, z, mat, seg){ var g = boxUV(new THREE.CylinderGeometry(r1, r2, h, seg || 24)), m = new THREE.Mesh(g, typeof mat === 'string' ? fm(mat) : mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; gr.add(m); return m; }
function gradTex(kind){ // degradados para oclusión y sombras de contacto
  if (texObj['grad_' + kind]) return texObj['grad_' + kind];
  var c = document.createElement('canvas'), g = c.getContext('2d'), N = 128; c.width = c.height = N;
  if (kind === 'lin'){ var gr = g.createLinearGradient(0, N, 0, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(0.25, '#9a9a9a'); gr.addColorStop(0.6, '#2a2a2a'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, N, N); }
  else { var rg = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2); rg.addColorStop(0, '#fff'); rg.addColorStop(0.55, '#aaa'); rg.addColorStop(1, '#000'); g.fillStyle = rg; g.fillRect(0, 0, N, N); }
  var t = new THREE.CanvasTexture(c); return texObj['grad_' + kind] = t;
}
function aoMat(op){ var m = new THREE.MeshBasicMaterial({color: 0x000000, alphaMap: gradTex('lin'), transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}); return m; }
function quadGeo(P){ // 4 puntos [x,y,z]; v=0 en el borde P0-P1 (lado oscuro)
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([].concat(P[0], P[1], P[2], P[0], P[2], P[3]), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); return g;
}
function makeEnv(){
  try {
    var pm = new THREE.PMREMGenerator(T.ren), sc = new THREE.Scene(), B = function(c, k){ var m = new THREE.MeshBasicMaterial({color: lin(c), side: THREE.BackSide}); m.color.multiplyScalar(k || 1); return m; };
    var room = new THREE.Mesh(new THREE.BoxGeometry(12, 7, 12), B('#9a9d9f', 0.6)); room.position.y = 3; sc.add(room);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), B('#8a7f72', 0.5)); fl.rotation.x = -Math.PI / 2; fl.position.y = -0.4; sc.add(fl);
    function panel(w, h, x, y, z, ry, rx, c, k){ var p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: lin(c), side: THREE.DoubleSide})); p.material.color.multiplyScalar(k); p.position.set(x, y, z); p.rotation.y = ry || 0; p.rotation.x = rx || 0; sc.add(p); }
    panel(7, 4, 0, 6.4, 0, 0, Math.PI / 2, '#ffffff', 3.2); panel(5, 3, 5.9, 2.6, -1, -Math.PI / 2, 0, '#fff1dc', 7); panel(4, 2.5, -2, 2.4, -5.9, 0, 0, '#dfe9f3', 3.5); panel(3, 2, -5.9, 2, 2, Math.PI / 2, 0, '#ffffff', 2);
    T.scene.environment = pm.fromScene(sc, 0.035).texture; pm.dispose();
  } catch (e) {}
}
function initThree(){
  var cv = $('c3d');
  if (!window.THREE){ T.err = 'No se pudo cargar el visor 3D en este navegador.'; return; }
  try {
    T.ren = new THREE.WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance'}); T.basePR = Math.min(window.devicePixelRatio || 1, 3); T.ren.setPixelRatio(T.basePR);
    T.ren.setClearColor(0x000000, 0); T.ren.shadowMap.enabled = true; T.ren.shadowMap.type = THREE.PCFShadowMap;
    T.ren.outputEncoding = THREE.sRGBEncoding; T.ren.toneMapping = THREE.ACESFilmicToneMapping; T.ren.toneMappingExposure = 1.05;
  } catch (e) { T.err = 'Este dispositivo no permite gráficos 3D (WebGL).'; return; }
  cv.addEventListener('webglcontextlost', function(e){ e.preventDefault(); toast('Reiniciando el 3D…'); });
  cv.addEventListener('webglcontextrestored', function(){ texObj = {}; FMAT = {}; makeEnv(); rebuild3D(); T.dirty = true; });
  T.ok = true; T.scene = new THREE.Scene();
  T.cam = new THREE.PerspectiveCamera(42, 1, 0.05, 300);
  makeEnv();
  T.hemi = new THREE.HemisphereLight(0xfffbf4, 0xc2b8aa, 0.55); T.scene.add(T.hemi);
  T.dl = new THREE.DirectionalLight(0xffeedb, 0.95); T.dl.castShadow = true; T.dl.shadow.mapSize.set(2048, 2048); T.dl.shadow.bias = -0.0006; T.dl.shadow.normalBias = 0.025; T.dl.shadow.radius = 7;
  T.scene.add(T.dl); T.scene.add(T.dl.target);
  T.pl = new THREE.PointLight(0xffe9cc, 0.25, 0, 2); T.scene.add(T.pl);
  T.spots = []; for (var si = 0; si < 4; si++){ var sl = new THREE.PointLight(0xffe4bd, 0, 4.5, 2); sl.position.set(0, -50, 0); T.scene.add(sl); T.spots.push(sl); }
  T.grp = new THREE.Group(); T.scene.add(T.grp);
  var ptrs = {}, last = 0, down = null;
  function pd(){ var k = Object.keys(ptrs); if (k.length < 2) return 0; return Math.hypot(ptrs[k[0]].x - ptrs[k[1]].x, ptrs[k[0]].y - ptrs[k[1]].y); }
  var fdrag = null, gplane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function rayAt(e){ var r = cv.getBoundingClientRect(), mv = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(mv, T.cam); return rc; }
  function furnUnder(e){
    var rc = rayAt(e), objs = []; T.grp.traverse(function(o){ if (o.isMesh && o.userData.surf && o.userData.surf.t === 'furn') objs.push(o); });
    var h = rc.intersectObjects(objs, false)[0]; return h ? h.object.userData.surf.n : -1;
  }
  cv.addEventListener('pointerdown', function(e){
    cv.setPointerCapture(e.pointerId); ptrs[e.pointerId] = {x: e.clientX, y: e.clientY}; last = pd(); down = {x: e.clientX, y: e.clientY, moved: false}; fdrag = null;
    if (Object.keys(ptrs).length === 1 && T.ok && S.closed && !T.meas.on){
      var fi = furnUnder(e);
      if (fi >= 0 && S.furn[fi]){ var pt = new THREE.Vector3(); if (rayAt(e).ray.intersectPlane(gplane, pt)) fdrag = {fi: fi, dx: S.furn[fi].x - pt.x, dy: S.furn[fi].y - pt.z, cp: false}; }
    }
  });
  cv.addEventListener('pointermove', function(e){
    var p = ptrs[e.pointerId]; if (!p) return;
    if (Object.keys(ptrs).length > 1){ ptrs[e.pointerId] = {x: e.clientX, y: e.clientY}; var d = pd(); if (last){ T.g.r = T.v.r = Math.max(1.5, Math.min(60, T.v.r * last / d)); } last = d; down = null; T.dirty = true; return; }
    var dx = e.clientX - p.x, dy = e.clientY - p.y; if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.moved = true;
    if (fdrag){
      if (!down || !down.moved){ return; }
      var pt = new THREE.Vector3(), f = S.furn[fdrag.fi];
      if (f && rayAt(e).ray.intersectPlane(gplane, pt)){
        if (!fdrag.cp){ checkpoint(); fdrag.cp = true; UI.sel = {k: 'furn', n: fdrag.fi}; UI.sel3 = null; applyHighlight(); }
        f.x = Math.round((pt.x + fdrag.dx) / 0.05) * 0.05; f.y = Math.round((pt.z + fdrag.dy) / 0.05) * 0.05; snapFurn(S, f);
        T.grp.children.forEach(function(c){ if (c.userData.fi === fdrag.fi){ c.position.x = f.x; c.position.z = f.y; c.rotation.y = f.r; } });
        ptrs[e.pointerId] = {x: e.clientX, y: e.clientY}; T.dirty = true;
      }
      return;
    }
    if (T.inside){ T.v.az += dx * 0.3; T.v.el = Math.max(-80, Math.min(80, T.v.el + dy * 0.3)); } else { T.v.az -= dx * 0.4; T.v.el = Math.max(8, Math.min(88, T.v.el + dy * 0.3)); }
    T.g.az = T.v.az; T.g.el = T.v.el; ptrs[e.pointerId] = {x: e.clientX, y: e.clientY}; T.dirty = true;
  });
  function up(e){ delete ptrs[e.pointerId]; last = 0; var fd = fdrag; fdrag = null; if (fd && fd.cp){ changed(); down = null; return; } if (down && !down.moved && e.type === 'pointerup') pick(e); down = null; }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function(e){ e.preventDefault(); T.g.r = T.v.r = Math.max(1.5, Math.min(60, T.v.r * (1 + e.deltaY * 0.001))); T.dirty = true; }, {passive: false});
  new ResizeObserver(resize3D).observe($('view'));
  (function loop(){
    requestAnimationFrame(loop);
    if (UI.tab !== 'diseno') return;
    var V = T.v, G = T.g, moving = false;
    ['az', 'el', 'r', 'tx', 'ty', 'tz'].forEach(function(k){ var d = G[k] - V[k]; if (k === 'az'){ d = ((d + 540) % 360) - 180; } if (Math.abs(d) > 0.002){ V[k] += d * 0.16; moving = true; } else if (G[k] !== V[k]) V[k] = G[k]; });
    if (moving) T.dirty = true;
    var now = performance.now();
    if (T.dirty && !T.hqPass){ T.lastMove = now; if (T.hq) hqMode(false); }
    else if (!T.dirty && !T.hq && now - (T.lastMove || 0) > 350){ hqMode(true); T.dirty = true; T.hqPass = true; }
    else T.hqPass = false;
    if (T.dirty){ T.dirty = false; try { place3D(); if (T.meshCeil && T.meshCeil.userData.hideAll) T.meshCeil.visible = false; renderMain(); } catch (err) { $('err').style.display = 'block'; $('err').textContent = '3D: ' + err.message; } }
  })();
  resize3D();
}
/* calidad máxima en reposo: al soltar la vista se vuelve a dibujar con más pixeles y sombras finas */
function hqMode(on){
  if (!T.ok) return; T.hq = on;
  var v = $('pane-diseno'), w = v.clientWidth, h = v.clientHeight; if (!w) return;
  var dpr = window.devicePixelRatio || 1, pr = on ? Math.min(Math.max(dpr * 1.5, 2), dpr >= 3 ? 3.5 : 4, Math.sqrt(12e6 / (w * h))) : T.basePR;
  T.ren.setPixelRatio(pr); T.ren.setSize(w, h, false);
  var ms = 2048;
  if (T.dl.shadow.mapSize.x !== ms){ T.dl.shadow.mapSize.set(ms, ms); if (T.dl.shadow.map){ T.dl.shadow.map.dispose(); T.dl.shadow.map = null; } }
}
function resize3D(){
  if (T.ok && UI.tab === 'diseno'){ var v = $('pane-diseno'), w = v.clientWidth, h = v.clientHeight; if (w){ T.hq = false; T.ren.setPixelRatio(T.basePR); T.ren.setSize(w, h, false); T.cam.aspect = w / h; T.cam.updateProjectionMatrix(); T.dirty = true; } }
  fitIfNeeded(); drawPlan();
}
var lastPlanW = 0;
function fitIfNeeded(){ var z = planSize(); if (z.w && !lastPlanW){ fitPlan(); } if (z.w) lastPlanW = z.w; }
function place3D(){
  var V = T.v, az = V.az * Math.PI / 180, el = V.el * Math.PI / 180;
  if (T.inside){
    var ey = 1.55;
    T.cam.position.set(V.tx, ey, V.tz);
    T.cam.lookAt(V.tx + Math.sin(az) * Math.cos(el), ey + Math.sin(el), V.tz + Math.cos(az) * Math.cos(el));
    if (T.ceilG) T.ceilG.visible = true; if (T.meshCeil) T.meshCeil.visible = true;
    T.walls.forEach(function(w){ setWallHidden(w, false); });
  } else {
    T.cam.position.set(V.tx + Math.sin(az) * Math.cos(el) * V.r, V.ty + Math.sin(el) * V.r, V.tz + Math.cos(az) * Math.cos(el) * V.r);
    T.cam.lookAt(V.tx, V.ty, V.tz);
    var cp = T.cam.position; if (T.ceilG) T.ceilG.visible = cp.y < S.H; if (T.meshCeil) T.meshCeil.visible = cp.y < S.H;
    T.walls.forEach(function(w){ setWallHidden(w, ((cp.x - w.mx) * w.nx + (cp.z - w.my) * w.ny) < -0.05); });
  }
}
function setWallHidden(w, hide){
  if (w.hidden === hide) return; w.hidden = hide;
  w.mats.forEach(function(m){ m.colorWrite = !hide; m.depthWrite = !hide; });
  w.extras.forEach(function(o){ o.visible = !hide; });
}
function setView(v){
  UI.view = v;
  document.querySelectorAll('[data-view]').forEach(function(b){ b.classList.toggle('on', b.dataset.view === v); });
  if (!T.ok) return;
  var bb = S.pts.length ? bbox(S.pts) : {x0: 0, y0: 0, x1: 4, y1: 3}, m = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0), c = S.closed ? findInside(S.pts) : {x: (bb.x0 + bb.x1) / 2, y: (bb.y0 + bb.y1) / 2};
  var was = T.inside;
  if (v === 'aerea'){
    T.inside = false; T.cam.fov = 42; T.cam.updateProjectionMatrix();
    var cx = (bb.x0 + bb.x1) / 2, cz = (bb.y0 + bb.y1) / 2;
    var az0 = 35; if (S.closed){ var ea = edgeInfo(S.pts, accentWall(S)); az0 = Math.atan2(ea.nx, ea.ny) * 180 / Math.PI + 32; }
    var fitK = Math.min(1, (T.cam.aspect || 1) * 1.25);
    T.g = {az: az0, el: 40, r: (m * 1.55 + 2.2) / fitK, tx: cx, ty: S.H * 0.3, tz: cz};
    if (was) T.v = Object.assign({}, T.g, {r: T.g.r * 1.3, el: 60});
  } else {
    T.inside = true; T.cam.fov = 74; T.cam.updateProjectionMatrix();
    T.g = {az: v === 'plafon' ? 20 : 0, el: v === 'plafon' ? 68 : 4, r: 1, tx: c.x, ty: 1.55, tz: c.y};
    T.v = Object.assign({}, T.g);
  }
  T.dirty = true;
}
function disposeGroup(g){
  while (g.children.length){ var o = g.children.pop(); o.traverse(function(n){ if (n.geometry) n.geometry.dispose(); [n.material, n.userData.realMat].forEach(function(mm){ if (mm){ (Array.isArray(mm) ? mm : [mm]).forEach(function(m){ if (!m.userData.shared) m.dispose(); }); } }); }); }
}
function buildMeshLayer(pos, idx, cls, info, F){
  if (!T.ok) return;
  removeMeshLayer();
  var HEX = ['#c9ced1', '#dde1e2', '#b5a48b', '#eef0f0', '#9b7650', '#6b7f95', '#8cc4e8', '#a9825a'], RGB = HEX.map(function(h){ var c = lin(h); return [c.r, c.g, c.b]; });
  var nf = cls.length, f, k, nMain = 0, nCeil = 0, CEN = meshCenter(pos);
  for (f = 0; f < nf; f++) cls[f] === 3 ? nCeil++ : nMain++;
  function make(count, wantCeil){
    var P = new Float32Array(count * 9), C = new Float32Array(count * 9), o = 0;
    for (f = 0; f < nf; f++){
      if ((cls[f] === 3) !== wantCeil) continue;
      var rgb = RGB[cls[f]] || RGB[0];
      var ord = faceOrder(pos, idx, f, CEN);
      for (var kk = 0; kk < 3; kk++){ k = ord[kk]; var v = idx[3 * f + k] * 3; P[o] = pos[v]; P[o + 1] = pos[v + 1]; P[o + 2] = pos[v + 2]; C[o] = rgb[0]; C[o + 1] = rgb[1]; C[o + 2] = rgb[2]; o += 3; }
    }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals();
    var m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.92, metalness: 0, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1}));
    m.castShadow = false; m.receiveShadow = false; return m;
  }
  var meta = info.fp.meta, grp = new THREE.Group(), ceil = new THREE.Group();
  grp.add(make(nMain, false)); ceil.add(make(nCeil, true));
  [grp, ceil].forEach(function(g){ g.rotation.y = meta.th; g.position.set(-meta.ox, -info.floorY, -meta.oy); T.scene.add(g); });
  T.meshG = grp; T.meshCeil = ceil; T.meshMode = 'scan'; T.meshTextured = false;
  T.objs = null; T.objSrc = {pos: pos, idx: idx, cls: cls, info: info};
  try { if (S.closed && S.pts && S.pts.length > 2) T.objs = meshObjects(pos, idx, cls, info, S.pts, S.furn); } catch (e) { T.objs = null; }
  buildObjLayer(null);
  applyMeshMode(); T.dirty = true; $('bCmp').classList.remove('hide');
  if (F && F.length) texturedMeshLayer(pos, idx, cls, info, F);
}
/* ---------- objetos reales del escaneo (se pueden quitar uno por uno) ---------- */
function linHex(c){ return c ? '#' + new THREE.Color(c[0], c[1], c[2]).convertLinearToSRGB().getHexString() : null; }
function objOff(id){ return !!(S.objOff && S.objOff[id]); }
function buildObjLayer(td){
  if (T.objG){ T.scene.remove(T.objG); T.objG.traverse(function(n){ if (n.geometry) n.geometry.dispose(); disposeMat(n.material, false); }); T.objG = null; }
  var O = T.objs, src = T.objSrc; if (!O || !O.length || !src) return;
  var pos = src.pos, idx = src.idx, cls = src.cls, meta = src.info.fp.meta, g0 = new THREE.Group();
  var HEX = ['#b9b4ac', '#dde1e2', '#b5a48b', '#eef0f0', '#9b7650', '#6b7f95', '#8cc4e8', '#a9825a'], RGB = HEX.map(function(h){ var c = lin(h); return [c.r, c.g, c.b]; });
  O.forEach(function(ob){
    var lists = {}, F = ob.faces;
    F.forEach(function(f){ var k = td && td.best[f] >= 0 && td.CV[td.best[f]] ? td.best[f] : -1; (lists[k] = lists[k] || []).push(f); });
    var n = F.length, P = new Float32Array(n * 9), UV = new Float32Array(n * 6), C = new Float32Array(n * 9), g = new THREE.BufferGeometry(), mats = [], o = 0, mi = 0;
    Object.keys(lists).forEach(function(key){
      var k = +key, L = lists[key], start = o, B = k >= 0 ? td.BB[k] : null;
      L.forEach(function(f){
        var rgb = td && td.has[f] ? [td.FC[3 * f], td.FC[3 * f + 1], td.FC[3 * f + 2]] : (RGB[cls[f]] || RGB[0]);
        for (var j = 0; j < 3; j++){
          var v = idx[3 * f + j] * 3, q = o * 3, r = o * 2;
          P[q] = pos[v]; P[q + 1] = pos[v + 1]; P[q + 2] = pos[v + 2]; C[q] = rgb[0]; C[q + 1] = rgb[1]; C[q + 2] = rgb[2];
          if (B){ UV[r] = (td.uvp[f * 6 + j * 2] - B.x0) / B.cw; UV[r + 1] = 1 - (td.uvp[f * 6 + j * 2 + 1] - B.y0) / B.ch; }
          o++;
        }
      });
      g.addGroup(start, o - start, mi++);
      mats.push(k >= 0 ? new THREE.MeshBasicMaterial({map: td.tex(k), color: new THREE.Color().setScalar(Math.pow(td.GAIN[k], 2.2)), side: THREE.DoubleSide})
                       : new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.85, metalness: 0, side: THREE.DoubleSide}));
    });
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals(); g.computeBoundingBox();
    var me = new THREE.Mesh(g, mats); me.userData.surf = {t: 'obj', id: ob.id}; me.userData.oid = ob.id; g0.add(me);
  });
  g0.rotation.y = meta.th; g0.position.set(-meta.ox, -src.info.floorY, -meta.oy); T.scene.add(g0); T.objG = g0;
  applyLook(); T.dirty = true;
}
/* marca el objeto elegido con una caja naranja */
function objHighlight(){
  if (T.objBox){ T.scene.remove(T.objBox); T.objBox.geometry.dispose(); T.objBox.material.dispose(); T.objBox = null; }
  if (!T.objG || !UI.selObj) { T.dirty = true; return; }
  var me = null; T.objG.children.forEach(function(c){ if (c.userData.oid === UI.selObj) me = c; });
  if (!me || !me.visible){ T.dirty = true; return; }
  T.objG.updateMatrixWorld(true); T.objBox = new THREE.BoxHelper(me, 0xf0a23b); T.objBox.material.depthTest = false; T.objBox.renderOrder = 22; T.scene.add(T.objBox); T.dirty = true;
}
/* "fiel" = el modelo con los colores reales del escaneo y todos los objetos; si no, el diseño con los objetos que se quedan */
function setLook(real){
  if (!T.ok || !T.grp) return; real = !!real && !!T.real;
  T.grp.traverse(function(o){
    var u = o.userData;
    if (u.realMat){ if (real && !u.isReal){ u.dsgMat = o.material; o.material = u.realMat; u.isReal = true; } else if (!real && u.isReal){ o.material = u.dsgMat; u.isReal = false; } }
    if (u.dsgOnly) o.visible = !real; if (u.realOnly) o.visible = real;
  });
  if (T.objG){ T.objG.visible = T.grp.visible && meshModeNow() !== 'ambos'; T.objG.children.forEach(function(c){ c.visible = real || !objOff(c.userData.oid); }); }
  T.look = real; T.dirty = true;
}
function applyLook(){ setLook(!!T.meshG && meshModeNow() === 'real'); objHighlight(); }
/* caras orientadas hacia el centro del cuarto: se ven desde dentro y desde afuera desaparecen (corte tipo maqueta) */
function meshCenter(pos){ var a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9], i, k; for (i = 0; i < pos.length; i += 3) for (k = 0; k < 3; k++){ var v = pos[i + k]; if (v < a[k]) a[k] = v; if (v > b[k]) b[k] = v; } return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
function faceOrder(pos, idx, f, C){
  var a = idx[3 * f] * 3, b = idx[3 * f + 1] * 3, c = idx[3 * f + 2] * 3;
  var ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
  var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
  var dx = C[0] - (pos[a] + pos[b] + pos[c]) / 3, dy = C[1] - (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3, dz = C[2] - (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3;
  return nx * dx + ny * dy + nz * dz >= 0 ? [0, 1, 2] : [0, 2, 1];
}
/* ---------- textura real: las fotos del escaneo se proyectan sobre la malla ---------- */
function prepFrames(F){
  return F.map(function(f){
    var I = new THREE.Matrix4().fromArray(f.t).invert().elements;
    return {I: I, px: f.t[12], py: f.t[13], pz: f.t[14], K: f.K, w: f.w, h: f.h, dep: f.depth ? new Uint16Array(b64ToBuf(f.depth)) : null, dw: f.dw || 0, dh: f.dh || 0};
  });
}
function loadFrameImgs(F){
  return Promise.all(F.map(function(f){ return new Promise(function(res){ var im = new Image(); im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = 'data:image/jpeg;base64,' + f.jpg; }); }));
}
/* elige para cada cara la mejor foto: de frente, cerca, sin estar tapada (profundidad LiDAR) y lejos del borde.
   Segunda pasada más permisiva para huecos, luego suavizado de etiquetas (quita el "confeti" de triángulos sueltos). */
function makeProj(FM){
  var tmp = new Float32Array(6);
  function proj(fr, x, y, z, k, mg){
    var e = fr.I, X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
    if (Z > -0.08) return -1;
    var u = fr.K[0] * X / -Z + fr.K[2], v = fr.K[1] * Y / Z + fr.K[3];
    if (u < mg || v < mg || u > fr.w - mg || v > fr.h - mg) return -1;
    tmp[k] = u; tmp[k + 1] = v; return -Z;
  }
  function occluded(fr, zc, tol){
    if (!fr.dep) return false; var pu = (tmp[0] + tmp[2] + tmp[4]) / 3, pv = (tmp[1] + tmp[3] + tmp[5]) / 3;
    var di = fr.dep[Math.min(fr.dh - 1, Math.floor(pv / fr.h * fr.dh)) * fr.dw + Math.min(fr.dw - 1, Math.floor(pu / fr.w * fr.dw))];
    return di > 0 && di / 1000 < zc - tol;
  }
  return {tmp: tmp, proj: proj, occluded: occluded};
}
function assignFaces(pos, idx, FM, onDone, onProg){
  var nf = idx.length / 3, best = new Int16Array(nf), uvp = new Float32Array(nf * 6), f = 0, nfr = FM.length, prevBest = -1, P = makeProj(FM), tmp = P.tmp, pass = 1;
  var N = new Float32Array(nf * 3), Cn = new Float32Array(nf * 3);
  for (f = 0; f < nf; f++){
    var a = idx[3 * f] * 3, b = idx[3 * f + 1] * 3, c = idx[3 * f + 2] * 3;
    var ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1e-9;
    N[3 * f] = nx / nl; N[3 * f + 1] = ny / nl; N[3 * f + 2] = nz / nl;
    Cn[3 * f] = (pos[a] + pos[b] + pos[c]) / 3; Cn[3 * f + 1] = (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3; Cn[3 * f + 2] = (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3;
    best[f] = -1;
  }
  f = 0;
  function score(f, relaxed){
    var a = idx[3 * f] * 3, b = idx[3 * f + 1] * 3, c = idx[3 * f + 2] * 3, nx = N[3 * f], ny = N[3 * f + 1], nz = N[3 * f + 2], mx = Cn[3 * f], my = Cn[3 * f + 1], mz = Cn[3 * f + 2], bs = 0, bi = -1;
    var minCs = relaxed ? 0.05 : 0.2, maxD = relaxed ? 12 : 7, mg = relaxed ? 1 : 3, tol = relaxed ? 0.2 : 0.09;
    for (var k = 0; k < nfr; k++){
      var fr = FM[k], dx = mx - fr.px, dy = my - fr.py, dz = mz - fr.pz, dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < 0.15 || dist > maxD) continue;
      var cs = Math.abs(nx * dx + ny * dy + nz * dz) / dist; if (cs < minCs) continue;
      var z0 = P.proj(fr, pos[a], pos[a + 1], pos[a + 2], 0, mg); if (z0 < 0) continue;
      var z1 = P.proj(fr, pos[b], pos[b + 1], pos[b + 2], 2, mg); if (z1 < 0) continue;
      var z2 = P.proj(fr, pos[c], pos[c + 1], pos[c + 2], 4, mg); if (z2 < 0) continue;
      if (P.occluded(fr, (z0 + z1 + z2) / 3, tol)) continue;
      var ex = (tmp[0] + tmp[2] + tmp[4]) / 3 / fr.w - 0.5, ey = (tmp[1] + tmp[3] + tmp[5]) / 3 / fr.h - 0.5, cen = 1 - (ex * ex + ey * ey) * 1.4;
      var sc = cs * cs * cen / (0.6 + dist) * (k === prevBest ? 1.12 : 1) * (fr.sharp || 1);
      if (sc > bs){ bs = sc; bi = k; uvp.set(tmp, f * 6); }
    }
    return bi;
  }
  function step(){
    var t0 = performance.now();
    while (f < nf){ var end = Math.min(nf, f + 400); for (; f < end; f++){ if (pass === 2 && best[f] >= 0) continue; var bi = score(f, pass === 2); best[f] = bi; if (bi >= 0) prevBest = bi; } if (performance.now() - t0 > 24) break; }
    if (onProg) onProg((f / nf + pass - 1) / 2);
    if (f < nf){ setTimeout(step, 0); return; }
    if (pass === 1){ pass = 2; f = 0; setTimeout(step, 0); return; }
    smoothLabels(); onDone(best, uvp, N);
  }
  // vecinos por vértice compartido; la etiqueta mayoritaria gana si esa foto también ve la cara
  function smoothLabels(){
    var nv = pos.length / 3, cnt = new Int32Array(nv + 1), i, k;
    for (i = 0; i < idx.length; i++) cnt[idx[i] + 1]++;
    for (i = 0; i < nv; i++) cnt[i + 1] += cnt[i];
    var fill = cnt.slice(0, nv), vf = new Int32Array(idx.length);
    for (i = 0; i < idx.length; i++) vf[fill[idx[i]]++] = (i / 3) | 0;
    for (var it = 0; it < 2; it++){
      var nb = best.slice();
      for (var f2 = 0; f2 < nf; f2++){
        var votes = {}, top = -1, topN = 0, cur = best[f2], curN = 0;
        for (k = 0; k < 3; k++){ var v = idx[3 * f2 + k]; for (var j = cnt[v]; j < cnt[v + 1]; j++){ var g = vf[j]; if (g === f2) continue; var l = best[g]; if (l < 0) continue; var n = votes[l] = (votes[l] || 0) + 1; if (n > topN){ topN = n; top = l; } } }
        if (cur >= 0) curN = votes[cur] || 0;
        if (top < 0 || top === cur || topN < 3 || topN <= curN + 1) continue;
        var fr = FM[top], a = idx[3 * f2] * 3, b = idx[3 * f2 + 1] * 3, c = idx[3 * f2 + 2] * 3;
        var z0 = P.proj(fr, pos[a], pos[a + 1], pos[a + 2], 0, 0), z1 = z0 < 0 ? -1 : P.proj(fr, pos[b], pos[b + 1], pos[b + 2], 2, 0), z2 = z1 < 0 ? -1 : P.proj(fr, pos[c], pos[c + 1], pos[c + 2], 4, 0);
        if (z2 < 0 || P.occluded(fr, (z0 + z1 + z2) / 3, 0.25)) continue;
        nb[f2] = top; uvp.set(tmp, f2 * 6);
      }
      best.set(nb);
    }
    smoothLabels.adj = {cnt: cnt, vf: vf};
  }
  assignFaces.lastAdj = smoothLabels;
  step();
}
/* imágenes chicas para leer color y brillo de cada foto */
function frameStats(imgs){
  var cv = document.createElement('canvas'), W = 96, H = 72; cv.width = W; cv.height = H; var g = cv.getContext('2d', {willReadFrequently: true});
  return imgs.map(function(im){
    if (!im) return null; g.drawImage(im, 0, 0, W, H); var d = g.getImageData(0, 0, W, H).data, L = 0;
    for (var i = 0; i < d.length; i += 4) L += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return {px: new Uint8ClampedArray(d), w: W, h: H, mean: L / (W * H)};
  });
}
/* carga una foto a la vez (no todas juntas: en el iPhone eso se acaba la memoria y el 3D se pone azul) */
function loadOneImg(f){ return new Promise(function(res){ var im = new Image(); im.onload = function(){ res(im); }; im.onerror = function(){ res(null); }; im.src = 'data:image/jpeg;base64,' + f.jpg; }); }
var TEX_BUDGET = 14e6;   // píxeles de textura en total (~56 MB): cabe holgado en un iPhone
function texturedMeshLayer(pos, idx, cls, info, F){
  if (!T.ok || !F || !F.length) return;
  var FM = prepFrames(F), token = T.meshTok = (T.meshTok || 0) + 1;
  T.meshTexturing = true; if (UI.tab === 'diseno') renderSide();
  assignFaces(pos, idx, FM, function(best, uvp){
    if (T.meshTok !== token || !T.meshG) return;
    var nfr = F.length, BB = [], k, f0, nf0 = cls.length;
    for (k = 0; k < nfr; k++) BB.push(null);
    for (f0 = 0; f0 < nf0; f0++){ k = best[f0]; if (k < 0) continue; var B = BB[k] || (BB[k] = {x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, n: 0}); B.n++;
      for (var j = 0; j < 3; j++){ var u = uvp[f0 * 6 + 2 * j], v = uvp[f0 * 6 + 2 * j + 1]; if (u < B.x0) B.x0 = u; if (u > B.x1) B.x1 = u; if (v < B.y0) B.y0 = v; if (v > B.y1) B.y1 = v; } }
    var area = 0;
    BB.forEach(function(B, k){ if (!B) return; B.x0 = Math.max(0, Math.floor(B.x0) - 2); B.y0 = Math.max(0, Math.floor(B.y0) - 2); B.x1 = Math.min(F[k].w, Math.ceil(B.x1) + 2); B.y1 = Math.min(F[k].h, Math.ceil(B.y1) + 2); B.cw = Math.max(4, B.x1 - B.x0); B.ch = Math.max(4, B.y1 - B.y0); area += B.cw * B.ch; });
    var sc = Math.min(1, Math.sqrt(TEX_BUDGET / Math.max(1, area))), ST = [], CV = [], order = [];
    BB.forEach(function(B, k){ if (B) order.push(k); });
    var sm = document.createElement('canvas'); sm.width = 96; sm.height = 72; var sg = sm.getContext('2d', {willReadFrequently: true});
    (function next(i){
      if (T.meshTok !== token || !T.meshG) return;
      if (i >= order.length){ finish(); return; }
      var k = order[i], B = BB[k];
      loadOneImg(F[k]).then(function(im){
        if (im){
          sg.drawImage(im, 0, 0, 96, 72); var d = sg.getImageData(0, 0, 96, 72).data, L = 0;
          for (var q = 0; q < d.length; q += 4) L += 0.2126 * d[q] + 0.7152 * d[q + 1] + 0.0722 * d[q + 2];
          ST[k] = {px: new Uint8ClampedArray(d), w: 96, h: 72, mean: L / (96 * 72)};
          var W = Math.max(4, Math.min(2048, Math.round(B.cw * sc))), H = Math.max(4, Math.min(2048, Math.round(B.ch * sc))), c = document.createElement('canvas');
          c.width = W; c.height = H; c.getContext('2d').drawImage(im, B.x0, B.y0, B.cw, B.ch, 0, 0, W, H); CV[k] = c;
          im.src = '';   // suelta la foto completa
        }
        if (T.onTexProg) T.onTexProg(0.5 + 0.5 * (i + 1) / order.length);
        setTimeout(function(){ next(i + 1); }, 0);
      });
    })(0);
    function finish(){
      var means = ST.filter(Boolean).map(function(s){ return s.mean; }).sort(function(x, y){ return x - y; }), mid = means[means.length >> 1] || 128;
      var GAIN = []; for (k = 0; k < nfr; k++) GAIN.push(ST[k] ? Math.max(0.75, Math.min(1.35, mid / Math.max(20, ST[k].mean))) : 1);
      var FC = new Float32Array(nf0 * 3), has = new Uint8Array(nf0), adj = assignFaces.lastAdj.adj, it;
      for (f0 = 0; f0 < nf0; f0++){ var k0 = best[f0]; if (k0 < 0 || !ST[k0]) continue; var s0 = ST[k0], u0 = (uvp[f0 * 6] + uvp[f0 * 6 + 2] + uvp[f0 * 6 + 4]) / 3 / F[k0].w, v0 = (uvp[f0 * 6 + 1] + uvp[f0 * 6 + 3] + uvp[f0 * 6 + 5]) / 3 / F[k0].h;
        var pi = (Math.min(s0.h - 1, Math.floor(v0 * s0.h)) * s0.w + Math.min(s0.w - 1, Math.floor(u0 * s0.w))) * 4, gn = GAIN[k0];
        FC[3 * f0] = Math.min(1, Math.pow(s0.px[pi] / 255 * gn, 2.2)); FC[3 * f0 + 1] = Math.min(1, Math.pow(s0.px[pi + 1] / 255 * gn, 2.2)); FC[3 * f0 + 2] = Math.min(1, Math.pow(s0.px[pi + 2] / 255 * gn, 2.2)); has[f0] = 1; }
      for (it = 0; it < 40; it++){ var chg = 0, nh = has.slice();
        for (f0 = 0; f0 < nf0; f0++){ if (has[f0]) continue; var r = 0, gg = 0, bb = 0, n = 0;
          for (var kk = 0; kk < 3; kk++){ var vv = idx[3 * f0 + kk]; for (var jj = adj.cnt[vv]; jj < adj.cnt[vv + 1]; jj++){ var gf = adj.vf[jj]; if (!has[gf]) continue; r += FC[3 * gf]; gg += FC[3 * gf + 1]; bb += FC[3 * gf + 2]; n++; } }
          if (n){ FC[3 * f0] = r / n; FC[3 * f0 + 1] = gg / n; FC[3 * f0 + 2] = bb / n; nh[f0] = 1; chg++; } }
        has = nh; if (!chg) break; }
      var HEX = ['#c9ced1', '#dde1e2', '#b5a48b', '#eef0f0', '#9b7650', '#6b7f95', '#8cc4e8', '#a9825a'], RGB = HEX.map(function(h){ var c = lin(h); return [c.r, c.g, c.b]; });
      var an = Math.min(4, T.ren.capabilities.getMaxAnisotropy()), texs = {}, CEN = meshCenter(pos);
      function tex(k){ if (texs[k]) return texs[k]; var t = new THREE.CanvasTexture(CV[k]); t.encoding = THREE.sRGBEncoding; t.anisotropy = an; t.needsUpdate = true; return texs[k] = t; }
      function make(wantCeil){
        var lists = {}, nf = cls.length, f, cnt = 0;
        for (f = 0; f < nf; f++){ if ((cls[f] === 3) !== wantCeil) continue; var k = best[f] >= 0 && CV[best[f]] ? best[f] : -1; (lists[k] = lists[k] || []).push(f); cnt++; }
        var P = new Float32Array(cnt * 9), UV = new Float32Array(cnt * 6), C = new Float32Array(cnt * 9), g = new THREE.BufferGeometry(), mats = [], o = 0, mi = 0;
        Object.keys(lists).forEach(function(key){
          var k = +key, L = lists[key], start = o, B = k >= 0 ? BB[k] : null;
          L.forEach(function(f){
            var rgb = has[f] ? [FC[3 * f], FC[3 * f + 1], FC[3 * f + 2]] : (RGB[cls[f]] || RGB[0]), ord = faceOrder(pos, idx, f, CEN);
            for (var jj = 0; jj < 3; jj++){
              var j = ord[jj], v = idx[3 * f + j] * 3, q = o * 3, r = o * 2;
              P[q] = pos[v]; P[q + 1] = pos[v + 1]; P[q + 2] = pos[v + 2]; C[q] = rgb[0]; C[q + 1] = rgb[1]; C[q + 2] = rgb[2];
              if (B){ UV[r] = (uvp[f * 6 + j * 2] - B.x0) / B.cw; UV[r + 1] = 1 - (uvp[f * 6 + j * 2 + 1] - B.y0) / B.ch; }
              o++;
            }
          });
          g.addGroup(start, o - start, mi++);
          mats.push(k >= 0 ? new THREE.MeshBasicMaterial({map: tex(k), color: new THREE.Color().setScalar(Math.pow(GAIN[k], 2.2)), side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1})
                           : new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1}));
        });
        g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals();
        return new THREE.Mesh(g, mats);
      }
      [[T.meshG, false], [T.meshCeil, true]].forEach(function(p){
        var grp = p[0]; if (!grp) return;
        while (grp.children.length){ var o2 = grp.children.pop(); o2.geometry.dispose(); disposeMat(o2.material, true); }
        grp.add(make(p[1]));
      });
      // modelo fiel: color real de muros, piso, plafón y puertas + objetos con su foto
      try {
        var skip = new Uint8Array(nf0); (T.objs || []).forEach(function(ob){ ob.faces.forEach(function(f){ skip[f] = 1; }); });
        var RC = S.closed && S.pts.length > 2 ? realColors(pos, idx, cls, info, S.pts, FC, has, skip) : null;
        T.real = RC && RC.wall ? {walls: RC.walls.map(linHex), wall: linHex(RC.wall), floor: linHex(RC.floor), ceil: linHex(RC.ceil), door: linHex(RC.door), n: S.pts.length} : null;
        buildObjLayer({best: best, uvp: uvp, BB: BB, CV: CV, tex: tex, GAIN: GAIN, FC: FC, has: has});
        if (T.real && typeof rebuild3D === 'function') rebuild3D();
      } catch (e) { T.real = null; }
      var covered = 0; for (var i = 0; i < best.length; i++) if (best[i] >= 0) covered++;
      T.texPx = 0; CV.forEach(function(c){ if (c) T.texPx += c.width * c.height; });
      T.meshTextured = true; T.meshTexturing = false; T.dirty = true; applyMeshMode(); nativePost({type: 'meshOK'});
      if (UI.tab === 'diseno') renderSide();
      toast('Textura real lista: ' + Math.round(covered / Math.max(1, best.length) * 100) + '% de la malla con foto');
    }
  }, function(p){ if (T.onTexProg) T.onTexProg(p * 0.5); });
}
/* libera materiales sueltos o en lista (la malla con fotos usa una lista de materiales) */
function disposeMat(m, tex){ (Array.isArray(m) ? m : m ? [m] : []).forEach(function(x){ if (tex && x.map) x.map.dispose(); if (x.dispose) x.dispose(); }); }
function removeMeshLayer(){
  [T.meshG, T.meshCeil].forEach(function(g){ if (!g) return; T.scene.remove(g); g.traverse(function(n){ if (n.geometry) n.geometry.dispose(); disposeMat(n.material, true); }); });
  if (T.cmp && T.cmp.on){ T.cmp.on = false; $('cmpBar').classList.add('hide'); $('bCmp').classList.remove('on'); } $('bCmp').classList.add('hide');
  T.meshG = T.meshCeil = null; T.meshTok = (T.meshTok || 0) + 1; T.meshTextured = T.meshTexturing = false; if (T.grp) T.grp.visible = true; T.dirty = true;
  T.objs = null; T.objSrc = null; UI.selObj = null; buildObjLayer(null); setLook(false); T.real = null; objHighlight();
}
function meshModeNow(){ var m = T.meshMode || (typeof stageOf === 'function' && stageOf(S) === 'diseno' ? 'model' : 'scan'); return m === 'real' && !T.real ? 'model' : m; }
function applyMeshMode(){
  if (!T.meshG) return; var m = meshModeNow();
  T.grp.visible = m !== 'scan'; T.meshG.visible = m === 'scan' || m === 'ambos'; T.dirty = true;
  if (T.meshCeil) T.meshCeil.userData.hideAll = m === 'model' || m === 'real';
  applyLook();
}
function flipMesh(){
  if (!T.meshG) return; T.flip = !T.flip;
  [T.meshG, T.meshCeil].forEach(function(g){ g.traverse(function(n){ if (n.material) n.material.side = T.flip ? THREE.BackSide : THREE.FrontSide; }); }); T.dirty = true;
}
function shapeOf(pts){ var s = new THREE.Shape(); pts.forEach(function(p, i){ i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); }); return s; }
function flatGeo(pts, holePts, down){
  var s = shapeOf(down ? pts : pts.map(function(p){ return {x: p.x, y: -p.y}; }));
  if (holePts){ var h = new THREE.Path(); (down ? holePts : holePts.map(function(p){ return {x: p.x, y: -p.y}; })).forEach(function(p, i){ i ? h.lineTo(p.x, p.y) : h.moveTo(p.x, p.y); }); s.holes.push(h); }
  var g = new THREE.ShapeGeometry(s); g.rotateX(down ? Math.PI / 2 : -Math.PI / 2); return g;
}
function tag(mesh, surf){ mesh.userData.surf = surf; return mesh; }
function sm(color, o){ var p = {color: typeof color === 'string' ? lin(color) : color, roughness: 0.75, metalness: 0, envMapIntensity: 0.5}; if (o) for (var k in o) p[k] = o[k]; return new THREE.MeshStandardMaterial(p); }
function bx(gr, w, h, d, x, y, z, color, o){
  var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : sm(color, o)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; gr.add(m); return m;
}
function cyl(gr, r, h, x, y, z, color, seg){ var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 20), sm(color)); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; gr.add(m); return m; }

/* ---------- muebles (frente hacia +z), modelados con cantos redondeados y materiales reales ---------- */
function buildFurn(k){
  var g = new THREE.Group(), i, j, it = furnGet(k);
  if (k === 'sofa'){
    var F = 'fab:#8e8a82', F2 = 'fab:#9a968e';
    rb(g, 2.0, 0.2, 0.86, 0, 0.2, 0, F, 0.03);
    rb(g, 0.18, 0.42, 0.86, -0.91, 0.43, 0, F, 0.07); rb(g, 0.18, 0.42, 0.86, 0.91, 0.43, 0, F, 0.07);
    rb(g, 1.64, 0.46, 0.2, 0, 0.53, -0.33, F, 0.06);
    rb(g, 0.81, 0.15, 0.64, -0.41, 0.37, 0.09, F2, 0.06); rb(g, 0.81, 0.15, 0.64, 0.41, 0.37, 0.09, F2, 0.06);
    rb(g, 0.79, 0.4, 0.16, -0.41, 0.63, -0.2, F2, 0.07).rotation.x = -0.14; rb(g, 0.79, 0.4, 0.16, 0.41, 0.63, -0.2, F2, 0.07).rotation.x = -0.14;
    rb(g, 0.42, 0.38, 0.12, -0.55, 0.6, -0.06, 'fab:#c9a46b', 0.05).rotation.set(-0.25, 0.25, 0); rb(g, 0.42, 0.38, 0.12, 0.55, 0.6, -0.06, 'fab:#e4dfd3', 0.05).rotation.set(-0.25, -0.25, 0);
    [[-0.88, -0.36], [0.88, -0.36], [-0.88, 0.36], [0.88, 0.36]].forEach(function(p){ cy(g, 0.016, 0.012, 0.1, p[0], 0.05, p[1], 'met:negro', 12); });
  } else if (k === 'cama'){
    rb(g, 1.66, 0.3, 2.06, 0, 0.17, 0.01, 'wood:nogal', 0.02);
    rb(g, 1.56, 0.24, 1.98, 0, 0.43, 0.03, 'fab:#f4f2ed', 0.08);
    rb(g, 1.78, 1.05, 0.08, 0, 0.6, -1.0, 'fab:#8f8a80', 0.035);
    for (i = 0; i < 4; i++) rb(g, 0.41, 0.95, 0.04, -0.63 + i * 0.42, 0.62, -0.95, 'fab:#9a958b', 0.02);
    rb(g, 1.6, 0.06, 1.25, 0, 0.58, 0.38, 'fab:#d9d2c4', 0.03);
    rb(g, 1.6, 0.05, 0.4, 0, 0.62, 0.55, 'fab:#6f7d73', 0.025);
    rb(g, 0.66, 0.14, 0.4, -0.38, 0.62, -0.7, 'fab:#fbfaf7', 0.06).rotation.x = -0.25; rb(g, 0.66, 0.14, 0.4, 0.38, 0.62, -0.7, 'fab:#fbfaf7', 0.06).rotation.x = -0.25;
    rb(g, 0.5, 0.12, 0.3, -0.25, 0.68, -0.52, 'fab:#c9a46b', 0.05).rotation.x = -0.35; rb(g, 0.5, 0.12, 0.3, 0.27, 0.68, -0.52, 'fab:#e4dfd3', 0.05).rotation.x = -0.35;
  } else if (k === 'mesa'){
    rb(g, 1.6, 0.04, 0.9, 0, 0.74, 0, 'wood:roble', 0.012);
    [[-0.68, -0.34], [0.68, -0.34], [-0.68, 0.34], [0.68, 0.34]].forEach(function(p){ cy(g, 0.022, 0.018, 0.72, p[0], 0.36, p[1], 'met:negro', 12); });
    [[-0.4, -1], [0.4, -1], [-0.4, 1], [0.4, 1]].forEach(function(p){
      var z = p[1] * 0.56, c = new THREE.Group(); c.position.set(p[0], 0, z); c.rotation.y = p[1] > 0 ? Math.PI : 0; g.add(c);
      rb(c, 0.44, 0.05, 0.42, 0, 0.46, 0, 'fab:#cdbfa8', 0.02); rb(c, 0.44, 0.36, 0.04, 0, 0.7, 0.2, 'wood:roble', 0.012).rotation.x = 0.08;
      [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(function(q){ cy(c, 0.014, 0.012, 0.44, q[0], 0.22, q[1], 'wood:roble', 10); });
    });
    cy(g, 0.09, 0.06, 0.16, 0, 0.84, 0, 'lac:#e9e5dc', 28); for (i = 0; i < 5; i++){ var lf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), fm('leaf:#5d7f52')); lf.position.set(Math.cos(i * 1.3) * 0.05, 0.96 + (i % 2) * 0.04, Math.sin(i * 1.3) * 0.05); g.add(lf); }
  } else if (k === 'escritorio'){
    rb(g, 1.4, 0.035, 0.65, 0, 0.74, 0, 'wood:roble', 0.01);
    [[-0.66, -0.29], [0.66, -0.29], [-0.66, 0.29], [0.66, 0.29]].forEach(function(p){ rb(g, 0.035, 0.72, 0.035, p[0], 0.36, p[1], 'met:negro', 0.006); });
    rb(g, 0.42, 0.16, 0.5, 0.42, 0.63, 0, 'lac:#efece6', 0.01); rb(g, 0.12, 0.012, 0.015, 0.42, 0.63, 0.26, 'met:laton', 0.004);
    rb(g, 0.6, 0.36, 0.02, -0.15, 1.0, -0.14, 'screen', 0.008); cy(g, 0.012, 0.012, 0.2, -0.15, 0.85, -0.16, 'met:cromo', 10); rb(g, 0.18, 0.01, 0.14, -0.15, 0.76, -0.16, 'met:cromo', 0.004);
    rb(g, 0.42, 0.015, 0.13, -0.15, 0.765, 0.14, 'lac:#e4e6e8', 0.005);
  } else if (k === 'ropero'){
    rb(g, 1.8, 2.12, 0.6, 0, 1.06, 0, 'lac:#e8e3da', 0.008);
    for (i = 0; i < 3; i++){ rb(g, 0.585, 2.04, 0.02, -0.6 + i * 0.6, 1.06, 0.305, 'wood:roble', 0.004); rb(g, 0.015, 0.4, 0.025, -0.6 + i * 0.6 + (i === 1 ? -0.25 : 0.25), 1.1, 0.33, 'met:negro', 0.005); }
    rb(g, 1.8, 0.06, 0.58, 0, 0.03, 0, 'mate:#2b2a28', 0.005);
  } else if (k === 'tv'){
    rb(g, 1.6, 0.42, 0.42, 0, 0.27, 0, 'wood:nogal', 0.012);
    for (i = 0; i < 3; i++) rb(g, 0.52, 0.36, 0.015, -0.53 + i * 0.53, 0.27, 0.212, 'wood:nogal', 0.004);
    [[-0.74, -0.16], [0.74, -0.16], [-0.74, 0.16], [0.74, 0.16]].forEach(function(p){ cy(g, 0.015, 0.012, 0.06, p[0], 0.03, p[1], 'met:negro', 10); });
    rb(g, 1.3, 0.75, 0.03, 0, 1.12, -0.18, 'met:negro', 0.006); rb(g, 1.27, 0.72, 0.006, 0, 1.12, -0.163, 'screen', 0.002);
    rb(g, 0.6, 0.06, 0.08, 0.3, 0.51, 0.05, 'lac:#efece6', 0.02);
  } else if (k === 'tapete'){
    var tg = boxUV(new THREE.BoxGeometry(2.0, 0.012, 1.4)), tm = new THREE.Mesh(tg, fm('fab:#d8cdb8')); tm.position.y = 0.006; tm.receiveShadow = true; g.add(tm);
    var bd = new THREE.Mesh(boxUV(new THREE.BoxGeometry(1.86, 0.013, 1.26)), fm('fab:#c4b59a')); bd.position.y = 0.0065; bd.receiveShadow = true; g.add(bd);
    var cn = new THREE.Mesh(boxUV(new THREE.BoxGeometry(1.74, 0.014, 1.14)), fm('fab:#ddd3c0')); cn.position.y = 0.007; cn.receiveShadow = true; g.add(cn);
  } else if (k === 'planta'){
    cy(g, 0.17, 0.13, 0.34, 0, 0.17, 0, 'lac:#d9d4ca', 32); cy(g, 0.155, 0.155, 0.02, 0, 0.335, 0, 'mate:#3d2f24', 24);
    for (i = 0; i < 22; i++){
      var a = i * 2.39996, h = 0.45 + (i % 7) * 0.09, leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.34, 1, 3), fm(i % 3 ? 'leaf:#3f7d47' : 'leaf:#4e8c52'));
      var pa = leaf.geometry.attributes.position; for (j = 0; j < pa.count; j++){ var yy = pa.getY(j); pa.setZ(j, -Math.pow(yy + 0.17, 2) * 0.9); pa.setX(j, pa.getX(j) * (1 - Math.abs(yy) * 1.6)); }
      leaf.geometry.computeVertexNormals(); leaf.position.set(Math.cos(a) * 0.06, 0.34 + h * 0.55, Math.sin(a) * 0.06); leaf.rotation.set(-0.5 - (i % 4) * 0.12, -a + Math.PI / 2, 0); leaf.castShadow = true; g.add(leaf);
      cy(g, 0.006, 0.006, h * 0.6, Math.cos(a) * 0.03, 0.34 + h * 0.3, Math.sin(a) * 0.03, 'leaf:#3a5d33', 5);
    }
  } else if (k === 'librero'){
    var LW = 'wood:roble';
    rb(g, 1.0, 1.9, 0.015, 0, 0.95, -0.165, 'mate:#e9e5dd', 0.003); rb(g, 0.025, 1.9, 0.35, -0.4875, 0.95, 0, LW, 0.004); rb(g, 0.025, 1.9, 0.35, 0.4875, 0.95, 0, LW, 0.004);
    for (i = 0; i <= 5; i++) rb(g, 0.95, 0.025, 0.33, 0, 0.02 + i * 0.37, 0, LW, 0.004);
    var cols = ['#7d3b2f', '#2f4d63', '#c9a46b', '#4d6b53', '#e8e2d4', '#3b3b3b', '#a7553b'];
    for (i = 0; i < 5; i++){ var x0 = -0.44; for (j = 0; j < 11; j++){ var bw = 0.025 + ((i * 7 + j * 3) % 4) * 0.008, bh = 0.2 + ((i + j * 5) % 4) * 0.03; if ((i + j) % 6 === 5){ x0 += 0.1; continue; } if (x0 + bw > 0.44) break; rb(g, bw, bh, 0.2, x0 + bw / 2, 0.033 + i * 0.37 + bh / 2, 0.02, 'mate:' + cols[(i * 3 + j) % 7], 0.003); x0 += bw + 0.003; } }
    cy(g, 0.06, 0.05, 0.16, 0.3, 1.19, 0.02, 'lac:#1f1f1f', 20);
  } else if (k === 'buro'){
    rb(g, 0.5, 0.44, 0.42, 0, 0.29, 0, 'wood:nogal', 0.012);
    rb(g, 0.46, 0.18, 0.012, 0, 0.39, 0.21, 'wood:nogal', 0.004); rb(g, 0.46, 0.18, 0.012, 0, 0.18, 0.21, 'wood:nogal', 0.004);
    rb(g, 0.12, 0.01, 0.015, 0, 0.42, 0.222, 'met:laton', 0.003); rb(g, 0.12, 0.01, 0.015, 0, 0.21, 0.222, 'met:laton', 0.003);
    [[-0.21, -0.17], [0.21, -0.17], [-0.21, 0.17], [0.21, 0.17]].forEach(function(p){ cy(g, 0.012, 0.01, 0.07, p[0], 0.035, p[1], 'met:laton', 10); });
    cy(g, 0.07, 0.09, 0.2, 0.1, 0.61, -0.05, 'lac:#d9d0c1', 24); var sh = cy(g, 0.11, 0.13, 0.15, 0.1, 0.78, -0.05, 'glow', 28); sh.castShadow = false;
  } else if (k === 'silla'){
    rb(g, 0.46, 0.06, 0.46, 0, 0.46, 0, 'fab:#b9ab93', 0.025); rb(g, 0.46, 0.38, 0.05, 0, 0.72, -0.2, 'wood:roble', 0.015).rotation.x = -0.1;
    [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]].forEach(function(p){ cy(g, 0.016, 0.013, 0.44, p[0], 0.22, p[1], 'wood:roble', 10); });
  } else if (k === 'lampara'){
    cy(g, 0.15, 0.16, 0.025, 0, 0.0125, 0, 'met:negro', 32); cy(g, 0.011, 0.011, 1.32, 0, 0.68, 0, 'met:laton', 10);
    var sh2 = cy(g, 0.15, 0.2, 0.3, 0, 1.45, 0, 'glow', 36); sh2.castShadow = false;
  } else if (k === 'cuadro'){
    rb(g, 1.0, 0.7, 0.03, 0, 0.35, 0, 'wood:negro', 0.004); rb(g, 0.92, 0.62, 0.01, 0, 0.35, 0.012, 'mate:#f4f1ea', 0.002);
    rb(g, 0.7, 0.44, 0.006, 0, 0.35, 0.02, 'mate:#d9cbb4', 0.001); rb(g, 0.7, 0.16, 0.007, 0, 0.21, 0.021, 'mate:#4f6d62', 0.001); var sun = cy(g, 0.09, 0.09, 0.008, 0.12, 0.45, 0.022, 'mate:#c27a54', 32); sun.rotation.x = Math.PI / 2;
  } else if (k === 'columna'){
    rb(g, it.w, it.h, it.d, 0, it.h / 2, 0, 'mate:#d4d4d0', 0.004);
  } else if (k === 'trabe'){
    rb(g, it.w, it.h, it.d, 0, it.h / 2, 0, 'mate:#d9d9d5', 0.004);
  } else if (k === 'muro' || k === 'ceja'){
    rb(g, it.w, it.h, it.d, 0, it.h / 2, 0, 'mate:#ecebe6', 0.002);
  } else if (k === 'objeto'){
    rb(g, it.w, it.h, it.d, 0, it.h / 2, 0, 'lac:#e4e7e9', 0.02);
  } else if (k === 'cortina'){
    cy(g, 0.012, 0.012, 1.9, 0, 2.38, 0, 'met:negro', 10).rotation.z = Math.PI / 2;
    var cg = new THREE.PlaneGeometry(1.8, 2.32, 60, 1), cp = cg.attributes.position; for (i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 26) * 0.035);
    cg.computeVertexNormals(); boxUV(cg); var cm = fm('fab:#e7e1d6').clone(); cm.side = THREE.DoubleSide; var cu = new THREE.Mesh(cg, cm); cu.position.set(0, 1.19, 0); cu.castShadow = true; cu.receiveShadow = true; g.add(cu);
  }
  return g;
}
function rebuild3D(){
  if (!T.ok) return;
  if (T.look) setLook(false);
  disposeGroup(T.grp); T.walls = [];
  var H = S.H, n = S.pts.length, i;
  if (!S.closed || n < 3){ T.dirty = true; return; }
  // colores reales del escaneo (modelo fiel / "antes")
  var RL = T.real && T.meshG ? T.real : null;
  function realM(hex, fb){ var m = sm(hex || fb, {roughness: 0.9}); return m; }
  var bb = bbox(S.pts), m = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0), cx = (bb.x0 + bb.x1) / 2, cz = (bb.y0 + bb.y1) / 2;
  // luces
  T.dl.position.set(cx + m * 0.6, m * 1.6 + H, cz + m * 0.5); T.dl.target.position.set(cx, 0, cz);
  var sc = T.dl.shadow.camera, R = m * 1.2 + 2; sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 0.5; sc.far = m * 4 + 20; sc.updateProjectionMatrix();
  T.pl.position.set(cx, H - 0.3, cz);
  // piso + losa + sombra de contacto
  var fl = new THREE.Mesh(flatGeo(S.pts, null, false), threeMat(S.floor, 'floor')); fl.receiveShadow = true; tag(fl, {t: 'floor'}); if (RL) fl.userData.realMat = realM(RL.floor, '#b9ab96'); T.grp.add(fl);
  var slabGeo = new THREE.ExtrudeGeometry(shapeOf(S.pts.map(function(p){ return {x: p.x, y: -p.y}; })), {depth: 0.14, bevelEnabled: false}); slabGeo.rotateX(-Math.PI / 2); slabGeo.translate(0, -0.145, 0);
  var slab = new THREE.Mesh(slabGeo, sm('#d5dadc')); slab.receiveShadow = true; T.grp.add(slab);
  var gp = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShadowMaterial({opacity: 0.16})); gp.rotation.x = -Math.PI / 2; gp.position.set(cx, -0.141, cz); gp.receiveShadow = true; T.grp.add(gp);
  // muros con grosor
  for (i = 0; i < n; i++){
    var e = edgeInfo(S.pts, i), fr = e.flip ? {sx: e.b.x, sy: e.b.y, dx: -e.ux, dy: -e.uy} : {sx: e.a.x, sy: e.a.y, dx: e.ux, dy: e.uy};
    var cA = isConvex(S.pts, i), cB = isConvex(S.pts, (i + 1) % n), x0 = -((e.flip ? cB : cA) ? WT : 0), x1 = e.len + ((e.flip ? cA : cB) ? WT : 0);
    var sh = new THREE.Shape(); sh.moveTo(x0, 0); sh.lineTo(x1, 0); sh.lineTo(x1, H); sh.lineTo(x0, H);
    var ops = S.ops.filter(function(o){ return o.wall === i; });
    ops.forEach(function(o){
      var u = e.flip ? e.len - o.pos : o.pos, a0 = u - o.w / 2, a1 = u + o.w / 2, y0 = Math.max(o.sill, 0.003), y1 = Math.min(o.sill + o.h, H - 0.02);
      var h = new THREE.Path(); h.moveTo(a0, y0); h.lineTo(a1, y0); h.lineTo(a1, y1); h.lineTo(a0, y1); sh.holes.push(h);
    });
    var geo = new THREE.ExtrudeGeometry(sh, {depth: WT, bevelEnabled: false}); geo.translate(0, 0, -WT);
    var faceMat = threeMat(S.walls[i] || 'pared_blanco', 'wall'), sideMat = sm('#e9ecee', {roughness: 0.9});
    var wm = new THREE.Mesh(geo, [faceMat, sideMat]); wm.castShadow = true; wm.receiveShadow = true; tag(wm, {t: 'wall', i: i});
    var realFace = RL ? realM(RL.n === n ? RL.walls[i] : RL.wall, '#e4e1da') : null; if (realFace) wm.userData.realMat = [realFace, sideMat];
    var gr = new THREE.Group(); gr.position.set(fr.sx, 0, fr.sy); gr.rotation.y = Math.atan2(-fr.dy, fr.dx); gr.add(wm);
    var extras = [];
    // rodapié (se interrumpe en las puertas)
    var cuts = ops.filter(function(o){ return o.type === 'puerta'; }).map(function(o){ var u = e.flip ? e.len - o.pos : o.pos; return [u - o.w / 2, u + o.w / 2]; }).sort(function(a, b){ return a[0] - b[0]; });
    var segs = [], cur = 0; cuts.forEach(function(c){ if (c[0] > cur + 0.02) segs.push([cur, c[0]]); cur = Math.max(cur, c[1]); }); if (cur < e.len - 0.02) segs.push([cur, e.len]);
    segs.forEach(function(s){ var b = rb(gr, s[1] - s[0], 0.08, 0.015, (s[0] + s[1]) / 2, 0.04, 0.0075, 'lac:#f3f2ee', 0.004); b.userData.noPick = true; extras.push(b); });
    // oclusión ambiental falsa: unión muro-piso, muro-plafón y esquinas
    (function(){
      var a = e.a, b = e.b, nx = e.nx, ny = e.ny, o = 0.003, W1 = 0.32, W2 = 0.2, top = S.cs.type === 'cajillo' && offsetPoly(S.pts, S.cs.width) ? H - S.cs.drop : H;
      function add(P, op){ var q = new THREE.Mesh(quadGeo(P), aoMat(op)); q.userData.noPick = true; q.renderOrder = 2; T.grp.add(q); extras.push(q); }
      add([[a.x, o, a.y], [b.x, o, b.y], [b.x + nx * W1, o, b.y + ny * W1], [a.x + nx * W1, o, a.y + ny * W1]], 0.3);
      add([[a.x + nx * o, 0, a.y + ny * o], [b.x + nx * o, 0, b.y + ny * o], [b.x + nx * o, W2, b.y + ny * o], [a.x + nx * o, W2, a.y + ny * o]], 0.2);
      add([[a.x + nx * o, top, a.y + ny * o], [b.x + nx * o, top, b.y + ny * o], [b.x + nx * o, top - W2, b.y + ny * o], [a.x + nx * o, top - W2, a.y + ny * o]], 0.16);
      var cw = Math.min(0.28, e.len / 3);
      if (isConvex(S.pts, i)) add([[a.x + nx * o, 0, a.y + ny * o], [a.x + nx * o, top, a.y + ny * o], [a.x + nx * o + e.ux * cw, top, a.y + ny * o + e.uy * cw], [a.x + nx * o + e.ux * cw, 0, a.y + ny * o + e.uy * cw]], 0.2);
      if (isConvex(S.pts, (i + 1) % n)) add([[b.x + nx * o, 0, b.y + ny * o], [b.x + nx * o, top, b.y + ny * o], [b.x + nx * o - e.ux * cw, top, b.y + ny * o - e.uy * cw], [b.x + nx * o - e.ux * cw, 0, b.y + ny * o - e.uy * cw]], 0.2);
      T.aoCeil = T.aoCeil || []; T.aoCeil.push([[a.x, top - o, a.y], [b.x, top - o, b.y], [b.x + nx * W1, top - o, b.y + ny * W1], [a.x + nx * W1, top - o, a.y + ny * W1]]);
    })();
    ops.forEach(function(o){
      var u = e.flip ? e.len - o.pos : o.pos, y0 = Math.max(o.sill, 0.003), hh = Math.min(o.h, H - 0.02 - y0), tk = 0.05, zc = -WT / 2;
      var frm = o.type === 'ventana' ? fm('met:aluminio') : fm('lac:#f1efe9');
      function fb(w, h, d, x, y, z, mm){ var b = bx(gr, w, h, d, x, y, z, mm || frm); b.userData.noPick = true; extras.push(b); return b; }
      if (o.type === 'ventana'){
        fb(o.w, tk, WT * 0.9, u, y0 + tk / 2, zc); fb(o.w, tk, WT * 0.9, u, y0 + hh - tk / 2, zc); fb(tk, hh, WT * 0.9, u - o.w / 2 + tk / 2, y0 + hh / 2, zc); fb(tk, hh, WT * 0.9, u + o.w / 2 - tk / 2, y0 + hh / 2, zc); fb(tk * 0.7, hh, 0.04, u, y0 + hh / 2, zc);
        var glm = fm('glass').clone(); glm.side = THREE.DoubleSide; var gl = new THREE.Mesh(new THREE.PlaneGeometry(o.w - tk, hh - tk), glm); gl.position.set(u, y0 + hh / 2, zc); gl.userData.noPick = true; gr.add(gl); extras.push(gl);
        fb(o.w + 0.1, 0.03, 0.14, u, y0 - 0.015, -WT / 2 + 0.04);
      } else {
        fb(0.05, hh, WT, u - o.w / 2 + 0.025, y0 + hh / 2, zc); fb(0.05, hh, WT, u + o.w / 2 - 0.025, y0 + hh / 2, zc); fb(o.w, 0.05, WT, u, y0 + hh - 0.025, zc);
        var lfm = new THREE.Mesh(rboxGeo(o.w - 0.12, hh - 0.06, 0.04, 0.004), fm('wood:nogal')); lfm.position.set(u, y0 + (hh - 0.06) / 2, zc + 0.02); lfm.castShadow = true; lfm.receiveShadow = true; lfm.userData.noPick = true; if (RL && RL.door) lfm.userData.realMat = realM(RL.door); gr.add(lfm); extras.push(lfm);
        var kn = new THREE.Mesh(rboxGeo(0.14, 0.018, 0.018, 0.008), fm('met:negro')); kn.position.set(u + o.w / 2 - 0.16, y0 + 1.0, zc + 0.065); kn.userData.noPick = true; gr.add(kn); extras.push(kn);
      }
    });
    T.walls.push({g: gr, mats: realFace ? [faceMat, sideMat, realFace] : [faceMat, sideMat], extras: extras, hidden: false, mx: e.mx, my: e.my, nx: e.nx, ny: e.ny, face: faceMat});
    T.grp.add(gr);
  }
  // plafón
  var ceilG = new THREE.Group(); T.ceilG = ceilG; T.grp.add(ceilG);
  var cm = threeMat(S.ceil, 'ceil'), cs = S.cs, ip = cs.type === 'cajillo' ? offsetPoly(S.pts, cs.width) : null, topY = H, k;
  function ceilMesh(geo, mat, y){ var mm = new THREE.Mesh(geo, mat); mm.position.y = y; mm.receiveShadow = false; tag(mm, {t: 'ceil'}); if (RL) mm.userData.realMat = realM(RL.ceil, '#eceae4'); ceilG.add(mm); return mm; }
  if (ip){
    var dropY = H - cs.drop;
    ceilMesh(flatGeo(S.pts, ip, true), cm, dropY).userData.dsgOnly = true; ceilMesh(flatGeo(ip, null, true), cm.clone(), H).userData.dsgOnly = true;
    if (RL){ var flatC = ceilMesh(flatGeo(S.pts, null, true), realM(RL.ceil, '#eceae4'), H); flatC.userData.realOnly = true; flatC.visible = false; delete flatC.userData.realMat; }
    for (k = 0; k < ip.length; k++){
      var a = ip[k], b = ip[(k + 1) % ip.length], gg = new THREE.BufferGeometry();
      gg.setAttribute('position', new THREE.Float32BufferAttribute([a.x, dropY, a.y, b.x, dropY, b.y, b.x, H, b.y, a.x, dropY, a.y, b.x, H, b.y, a.x, H, a.y], 3)); gg.computeVertexNormals();
      var ml = cm.clone(); ml.side = THREE.DoubleSide; var sidem = new THREE.Mesh(gg, ml); tag(sidem, {t: 'ceil'}); sidem.userData.dsgOnly = true; ceilG.add(sidem);
      if (cs.led){
        var ie = edgeInfo(ip, k), led = new THREE.Mesh(new THREE.BoxGeometry(ie.len - 0.02, 0.016, 0.035), new THREE.MeshBasicMaterial({color: 0xfff1cf}));
        led.position.set((a.x + b.x) / 2 + ie.nx * 0.03, H - 0.014, (a.y + b.y) / 2 + ie.ny * 0.03); led.rotation.y = Math.atan2(-ie.uy, ie.ux); led.userData.dsgOnly = true; ceilG.add(led);
      }
    }
  } else { ceilMesh(flatGeo(S.pts, null, true), cm, H); }
  (T.aoCeil || []).forEach(function(P){ var q = new THREE.Mesh(quadGeo(P), aoMat(0.22)); q.renderOrder = 2; ceilG.add(q); }); T.aoCeil = [];
  var spotPos = [];
  T.spots.forEach(function(l){ l.intensity = 0; l.userData.on = false; l.position.set(0, -50, 0); }); // siempre visibles: cambiar el número de luces recompila todos los shaders
  if (cs.spots){
    var poly = ip || offsetPoly(S.pts, 0.3) || S.pts, bq = bbox(poly), area = polyArea(poly), sp = Math.max(0.9, Math.sqrt(area / 12)), cnt = 0, x, y, smt = new THREE.MeshBasicMaterial({color: 0xfff6dc}), rim = sm('#dfe2e4');
    for (x = bq.x0 + sp / 2; x < bq.x1 && cnt < 48; x += sp) for (y = bq.y0 + sp / 2; y < bq.y1 && cnt < 48; y += sp){
      if (!pip({x: x, y: y}, poly)) continue;
      var sd = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 20), smt); sd.position.set(x, topY - 0.006, y); sd.userData.dsgOnly = true; ceilG.add(sd); spotPos.push([x, y]);
      var rg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.01, 24), rim); rg.position.set(x, topY - 0.004, y); rg.userData.dsgOnly = true; ceilG.add(rg); cnt++;
    }
  }
  if (spotPos.length){ var stp = Math.max(1, Math.floor(spotPos.length / 4)); for (var q = 0, li = 0; q < spotPos.length && li < 4; q += stp, li++){ var L0 = T.spots[li]; L0.position.set(spotPos[q][0], topY - 0.08, spotPos[q][1]); L0.intensity = 0.32; L0.distance = Math.max(3.5, H * 1.7); L0.userData.on = true; } }
  if (cs.type === 'cajillo' && cs.led && ip){ var L1 = T.spots[3]; if (!L1.userData.on){ var ci = findInside(ip); L1.position.set(ci.x, H - 0.1, ci.y); L1.intensity = 0.25; L1.userData.on = true; } }
  // muebles
  var NOSHADOW = {cuadro: 1, cortina: 1, trabe: 1, tapete: 1, muro: 1, ceja: 1};
  S.furn.forEach(function(f, idx){
    var fg = buildFurn(f.k), base = furnGet(f.k); var hh = f.h || (f.k === 'columna' || f.k === 'muro' ? S.H : base.h); fg.scale.set((f.w || base.w) / base.w, hh / base.h, (f.d || base.d) / base.d); fg.position.set(f.x, base.top ? S.H - hh : (base.elev || 0), f.y); fg.rotation.y = f.r; fg.userData.fi = idx;
    // muros divisorios, cejas, columnas y trabes: en el modelo fiel van del color real de los muros
    if (RL && STRUCT[f.k] && RL.wall){ var rmS = realM(RL.wall, '#e4e1da'); fg.traverse(function(o){ if (o.isMesh) o.userData.realMat = rmS; }); }
    if (!NOSHADOW[f.k] && !base.top && !base.elev){
      var cs0 = new THREE.Mesh(new THREE.PlaneGeometry(base.w + 0.22, base.d + 0.22), new THREE.MeshBasicMaterial({color: 0x000000, alphaMap: gradTex('rad'), transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3}));
      cs0.rotation.x = -Math.PI / 2; cs0.position.y = 0.004; cs0.renderOrder = 3; fg.add(cs0);
    }
    fg.traverse(function(o){ if (o.isMesh){ o.userData.surf = {t: 'furn', n: idx}; } });
    if (RL && !f.auto && !STRUCT[f.k] && f.k !== 'objeto') fg.userData.dsgOnly = true; // en el "antes" solo va lo que ya existe
    T.grp.add(fg);
  });
  applyHighlight(); applyLook(); T.dirty = true;
}
function applyHighlight(){
  if (!T.ok) return;
  T.grp.traverse(function(o){
    if (!o.isMesh || !o.userData.surf) return;
    var s = o.userData.surf, sel = UI.sel3, selF = UI.sel && UI.sel.k === 'furn' ? UI.sel : null, on;
    if (s.t === 'furn') on = !!selF && selF.n === s.n; else on = !!sel && sel.t === s.t && (s.t !== 'wall' || sel.i === s.i);
    var mt = Array.isArray(o.material) ? o.material[0] : o.material;
    if (s.t === 'furn') return;
    if (mt && mt.emissive && !mt.userData.shared){ mt.emissive.set(on ? 0x0e8a8c : 0x000000); mt.emissiveIntensity = on ? 0.22 : 1; }
  });
  T.grp.children.forEach(function(c){
    if (c.userData.fi === undefined) return;
    var old = c.getObjectByName('selring'); if (old){ c.remove(old); old.geometry.dispose(); }
    var selF2 = UI.sel && UI.sel.k === 'furn' && UI.sel.n === c.userData.fi; if (!selF2) return;
    var bs = furnGet(S.furn[c.userData.fi].k), hw = bs.w / 2 + 0.05, hd = bs.d / 2 + 0.05, t = 0.035, sh = new THREE.Shape(), ho = new THREE.Path();
    sh.moveTo(-hw - t, -hd - t); sh.lineTo(hw + t, -hd - t); sh.lineTo(hw + t, hd + t); sh.lineTo(-hw - t, hd + t); ho.moveTo(-hw, -hd); ho.lineTo(-hw, hd); ho.lineTo(hw, hd); ho.lineTo(hw, -hd); sh.holes.push(ho);
    var rg = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({color: 0xf0a23b, depthTest: false, transparent: true, opacity: 0.95})); rg.rotation.x = -Math.PI / 2; rg.position.y = 0.012 - c.position.y / Math.max(0.01, c.scale.y); rg.renderOrder = 9; rg.name = 'selring'; c.add(rg);
  });
  T.dirty = true;
}
function pick(e){
  if (!T.ok || !S.closed) return;
  if (T.meas.on){ measPick(e); return; }
  var cv = $('c3d'), r = cv.getBoundingClientRect(), mv = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  var rc = new THREE.Raycaster(); rc.setFromCamera(mv, T.cam);
  var objs = []; T.grp.traverse(function(o){ if (o.isMesh && o.userData.surf){ var hid = o.parent && T.walls.some(function(w){ return w.g === o.parent && w.hidden; }); if (!hid && !(o.parent === T.ceilG && !T.ceilG.visible)) objs.push(o); } });
  if (T.objG && T.objG.visible && T.grp.visible) T.objG.children.forEach(function(c){ if (c.visible) objs.push(c); });
  var hit = rc.intersectObjects(objs, false)[0], s = hit ? hit.object.userData.surf : null;
  UI.selObj = null;
  if (s && s.t === 'obj'){ UI.selObj = s.id; UI.sel3 = null; if (UI.sel && UI.sel.k === 'furn') UI.sel = null; }
  else if (s && s.t === 'furn'){ UI.sel = {k: 'furn', n: s.n}; UI.sel3 = null; }
  else { UI.sel3 = s; if (UI.sel && UI.sel.k === 'furn') UI.sel = null; }
  applyHighlight(); objHighlight(); renderSide(); if (s && isPhone() && SHEET.st === 'peek') setSheet('half');
}
/* ---------- render a cualquier resolución (miniaturas y 4K) ---------- */
function renderShot(W, H, aerial){
  if (!T.ok || !S.closed) return null;
  var ren = T.ren, pr = ren.getPixelRatio(), sz = new THREE.Vector2(); ren.getSize(sz);
  var cam = T.cam, asp = cam.aspect, c = cam, big = W * H > 4e6;
  if (aerial === true){
    var bb = bbox(S.pts), m = Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0), cx = (bb.x0 + bb.x1) / 2, cz = (bb.y0 + bb.y1) / 2, az = 35 * Math.PI / 180, el = 46 * Math.PI / 180, r = m * 1.45 + 2.4;
    c = new THREE.PerspectiveCamera(38, W / H, 0.05, 300); c.position.set(cx + Math.sin(az) * Math.cos(el) * r, S.H * 0.3 + Math.sin(el) * r, cz + Math.cos(az) * Math.cos(el) * r); c.lookAt(cx, S.H * 0.25, cz);
    T.walls.forEach(function(w){ setWallHidden(w, ((c.position.x - w.mx) * w.nx + (c.position.z - w.my) * w.ny) < -0.05); });
    if (T.ceilG) T.ceilG.visible = false; if (T.meshCeil) T.meshCeil.visible = false;
  } else if (aerial === 'room'){ // foto desde dentro, de frente al muro principal
    var ai = accentWall(S), ew = edgeInfo(S.pts, ai), d = 0.4, mx = ew.mx, my = ew.my;
    while (d < 12 && pip({x: mx + ew.nx * (d + 0.3), y: my + ew.ny * (d + 0.3)}, S.pts)) d += 0.1;
    d = Math.max(1.2, d - 0.15);
    c = new THREE.PerspectiveCamera(Math.min(80, Math.max(60, 2 * Math.atan(ew.len * 0.62 / d) * 180 / Math.PI * 0.75)), W / H, 0.05, 300);
    c.position.set(mx + ew.nx * d, Math.min(1.5, S.H - 0.4), my + ew.ny * d); c.lookAt(mx, Math.min(1.25, S.H * 0.48), my);
    T.walls.forEach(function(w){ setWallHidden(w, false); });
    if (T.ceilG) T.ceilG.visible = true; if (T.meshCeil) T.meshCeil.visible = false;
  } else { c.aspect = W / H; c.updateProjectionMatrix(); }
  if (big && T.upQ && T.upQ.length){ while (T.upQ.length){ try { texSet(T.upQ.shift(), 1024); } catch (e) {} } rebuild3D(); } // la foto final siempre con texturas en alta
  var out = document.createElement('canvas'); out.width = W; out.height = H; var g = out.getContext('2d');
  var gr = g.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, Math.max(W, H) * 0.8); gr.addColorStop(0, '#fbfbf9'); gr.addColorStop(0.6, '#e6eaeb'); gr.addColorStop(1, '#d2d9db');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // por mosaicos: el teléfono nunca tiene que reservar un lienzo 3D gigante (eso congelaba la foto 4K en el iPhone)
  var maxT = 1024, nx = Math.ceil(W / maxT), ny = Math.ceil(H / maxT), tw = Math.ceil(W / nx), th = Math.ceil(H / ny), ix, iy;
  if (c !== cam){ c.aspect = W / H; c.updateProjectionMatrix(); }
  ren.setPixelRatio(1); ren.setSize(tw, th, false);
  for (iy = 0; iy < ny; iy++) for (ix = 0; ix < nx; ix++){
    var x0 = ix * tw, y0 = iy * th, w0 = Math.min(tw, W - x0), h0 = Math.min(th, H - y0);
    c.setViewOffset(W, H, x0, y0, tw, th); ren.render(T.scene, c);
    g.drawImage(ren.domElement, 0, 0, w0, h0, x0, y0, w0, h0);
  }
  c.clearViewOffset();
  ren.setPixelRatio(pr); ren.setSize(sz.x, sz.y, false); cam.aspect = asp; cam.updateProjectionMatrix(); T.dirty = true;
  return out;
}

/* ================= MEDIR SOBRE EL 3D ================= */
T.meas = {on: false, a: null, items: [], g: null};
function measGroup(){ if (!T.meas.g){ T.meas.g = new THREE.Group(); T.meas.g.renderOrder = 20; T.scene.add(T.meas.g); } return T.meas.g; }
function measHitObjects(){
  var objs = [];
  if (T.meshG && T.meshG.visible) T.meshG.traverse(function(o){ if (o.isMesh) objs.push(o); });
  if (T.meshCeil && T.meshCeil.visible) T.meshCeil.traverse(function(o){ if (o.isMesh) objs.push(o); });
  if (T.objG && T.objG.visible && T.grp.visible) T.objG.children.forEach(function(o){ if (o.visible) objs.push(o); });
  if (T.grp.visible) T.grp.traverse(function(o){
    if (!o.isMesh || o.userData.noPick && !(o.parent && o.parent.userData && o.parent.userData.fi !== undefined)) return;
    var hid = o.parent && T.walls.some(function(w){ return w.g === o.parent && w.hidden; }); if (hid) return;
    if (T.ceilG && !T.ceilG.visible && (o.parent === T.ceilG)) return;
    var mt = Array.isArray(o.material) ? o.material[0] : o.material; if (mt && mt.transparent && mt.opacity < 0.5) return;
    objs.push(o);
  });
  return objs;
}
function measDot(p){ var m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), new THREE.MeshBasicMaterial({color: 0xf0a23b, depthTest: false})); m.position.copy(p); m.renderOrder = 21; measGroup().add(m); return m; }
function measPick(e){
  var cv = $('c3d'), r = cv.getBoundingClientRect(), mv = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster(); rc.setFromCamera(mv, T.cam);
  var hit = rc.intersectObjects(measHitObjects(), false)[0]; if (!hit){ toast('Toca una superficie del cuarto'); return; }
  var p = hit.point.clone();
  if (!T.meas.a){ T.meas.a = {p: p, dot: measDot(p)}; toast('Ahora toca el segundo punto'); }
  else {
    var a = T.meas.a.p, g = new THREE.BufferGeometry().setFromPoints([a, p]), ln = new THREE.Line(g, new THREE.LineBasicMaterial({color: 0xf0a23b, depthTest: false, linewidth: 2})); ln.renderOrder = 20; measGroup().add(ln);
    var d2 = measDot(p), lab = document.createElement('div'); lab.className = 'mlab'; lab.textContent = fmt(a.distanceTo(p)) + ' m';
    var dy = Math.abs(p.y - a.y), dh = Math.hypot(p.x - a.x, p.z - a.z); if (dy > 0.05 && dh > 0.05) lab.title = 'horizontal ' + fmt(dh) + ' m · vertical ' + fmt(dy) + ' m';
    $('pane-diseno').appendChild(lab);
    T.meas.items.push({a: a, b: p, objs: [T.meas.a.dot, d2, ln], lab: lab}); T.meas.a = null; measLabels();
  }
  T.dirty = true; if (UI.tab === 'diseno') renderSide();
}
function measLabels(){
  if (!T.meas.items.length) return;
  var cv = $('c3d'), w = cv.clientWidth, h = cv.clientHeight, v = new THREE.Vector3();
  T.meas.items.forEach(function(it){ v.copy(it.a).add(it.b).multiplyScalar(0.5).project(T.cam); var on = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1; it.lab.style.display = on ? 'block' : 'none'; it.lab.style.left = ((v.x + 1) / 2 * w) + 'px'; it.lab.style.top = ((1 - v.y) / 2 * h) + 'px'; });
}
function measClear(){
  if (T.meas.g){ T.meas.g.traverse(function(o){ if (o.geometry) o.geometry.dispose(); disposeMat(o.material); }); T.scene.remove(T.meas.g); T.meas.g = null; }
  T.meas.items.forEach(function(it){ it.lab.remove(); }); T.meas.items = []; T.meas.a = null; T.dirty = true;
}
function measToggle(on){
  T.meas.on = on == null ? !T.meas.on : on; if (!T.meas.on && T.meas.a){ T.meas.a.dot.parent.remove(T.meas.a.dot); T.meas.a = null; }
  document.body.classList.toggle('measuring', T.meas.on); var b = $('bMeas'); if (b) b.classList.toggle('on', T.meas.on);
  if (T.meas.on) toast('Toca dos puntos para medir'); T.dirty = true; if (UI.tab === 'diseno') renderSide();
}

/* ================= ANTES / DESPUÉS ================= */
T.cmp = {on: false, x: 0.5};
function cmpToggle(on){
  if (!T.meshG){ toast('Necesitas un escaneo con malla para comparar'); return; }
  T.cmp.on = on == null ? !T.cmp.on : on; $('cmpBar').classList.toggle('hide', !T.cmp.on); var b = $('bCmp'); if (b) b.classList.toggle('on', T.cmp.on);
  cmpPlace(); T.dirty = true; if (UI.tab === 'diseno') renderSide();
}
function cmpPlace(){ $('cmpBar').style.left = (T.cmp.x * 100) + '%'; }
function renderMain(){
  var r = T.ren;
  if (T.cmp.on && T.meshG){
    var sz = new THREE.Vector2(); r.getSize(sz); var w = sz.x, h = sz.y, x = Math.round(w * T.cmp.x);
    var gv = T.grp.visible, mv = T.meshG.visible, cv = T.meshCeil ? T.meshCeil.visible : false, look = T.look, bx0 = T.objBox ? T.objBox.visible : false;
    r.setScissorTest(true);
    if (T.real){ // antes = modelo fiel (colores reales y todos los objetos); después = acabados nuevos sin los objetos quitados
      if (T.objBox) T.objBox.visible = false;
      T.grp.visible = true; T.meshG.visible = false; if (T.meshCeil) T.meshCeil.visible = false;
      r.setScissor(0, 0, x, h); setLook(true); if (T.objG) T.objG.visible = true; r.render(T.scene, T.cam);
      r.setScissor(x, 0, w - x, h); setLook(false); if (T.objG) T.objG.visible = true; r.render(T.scene, T.cam);
      setLook(look); if (T.objBox) T.objBox.visible = bx0;
    } else {
      r.setScissor(0, 0, x, h); T.grp.visible = false; T.meshG.visible = true; if (T.objG) T.objG.visible = false; r.render(T.scene, T.cam);
      r.setScissor(x, 0, w - x, h); T.grp.visible = true; T.meshG.visible = false; if (T.meshCeil) T.meshCeil.visible = false; if (T.objG) T.objG.visible = true; r.render(T.scene, T.cam);
    }
    r.setScissorTest(false); r.setScissor(0, 0, w, h); T.grp.visible = gv; T.meshG.visible = mv; if (T.meshCeil) T.meshCeil.visible = cv;
    if (T.objG) T.objG.visible = gv && meshModeNow() !== 'ambos';
  } else r.render(T.scene, T.cam);
  measLabels();
}
function initCmpBar(){
  var bar = $('cmpBar'), pane = $('pane-diseno'), drag = false;
  bar.addEventListener('pointerdown', function(e){ drag = true; bar.setPointerCapture(e.pointerId); e.stopPropagation(); });
  bar.addEventListener('pointermove', function(e){ if (!drag) return; var r = pane.getBoundingClientRect(); T.cmp.x = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width)); cmpPlace(); T.dirty = true; });
  bar.addEventListener('pointerup', function(){ drag = false; }); bar.addEventListener('pointercancel', function(){ drag = false; });
}
