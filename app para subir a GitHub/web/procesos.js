/* CLC · procesos.js — los procesos de obra de CLC en un solo lugar (panel de obras y CLC Studio usan este mismo archivo).
   · Qué hay: plantillas y plan por días (antes plan.js), muebles a la medida pieza por pieza, cortes, pasos y semáforo
     (antes muebles.js), y las hojas de toda la obra (antes hojas.js).
   · Script clásico: sin import/export, sin DOM, sin Supabase. Deja todo en window.CLCProcesos.
   · Usa, al llamarse (no al cargar), lo de clc-studio.js / pure.js de CLC Studio: materials, quantities, libGet, zoneOfPoint, divSeg.
   · Medidas en sitio: CLCProcesos.ponerMedidas({...}); sin llamarla no hay (la app de CLC Studio no la usa).
   · REGLA: los procesos se cambian SOLO aquí (sesión del panel) y CLC Studio copia el archivo idéntico (SHA-256).
   · plan.js tenía su propio pasosDe(tipo, rend): aquí se llama pasosPlantilla. pasosDe(m) es el de los muebles. */
(function () {
'use strict';

/* ==================== antes plan.js ==================== */
/* CLC · Plan de trabajo por días: pasos con sus cuidados y reparto por puesto */
const PUNTO_ANTES = 'Fotos del lugar antes de empezar';
const PUNTO_DESPUES = 'Fotos de la obra terminada';
const MIN_FOTOS_ANTES = 4;
const PUESTOS = { encargado: 'Encargado de obra', oficial: 'Oficial tablaroquero', ayudante: 'Ayudante general', pintor: 'Pintor', electrico: 'Instalador LED / eléctrico' };
const QUIEN = { todos: 'Todos juntos', ...PUESTOS };
/* Quién hace una tarea si en la obra no hay nadie con ese puesto */
const SUPLE = { encargado: 'oficial', pintor: 'oficial', electrico: 'oficial', oficial: 'encargado', ayudante: 'todos' };

const INICIO = { t: 'Llegada, ' + PUNTO_ANTES.toLowerCase() + ' y protección del área', p: 'todos', f: 1.5,
  c: 'Antes de mover nada, toma 4 fotos o más: cada muro, el techo, el piso y cualquier daño que ya esté (golpes, manchas, humedad). Enséñaselo al cliente: así queda claro que no fuimos nosotros. Luego cubre pisos y muebles con plástico y cinta. Sin estas fotos el panel no te deja subir avances. ⏱️ Cuenta el material contra la lista hoy mismo: lo que falte se pide ya, no el día que se necesita. Arma una mesa de corte cerca de donde se trabaja, con la luz y la extensión ahí.' };
const FINAL = { t: 'Limpieza final, retiro de sobrantes y ' + PUNTO_DESPUES.toLowerCase(), p: 'todos', f: 2,
  c: 'Barre, aspira y saca plásticos, recortes y cajas. Toma las fotos del después desde los mismos lugares que las del antes. Revisa con el encargado que no quede nada pendiente, y hasta entonces llamen al cliente.' };

/* v42 · método CLC de pasta (plafón y muro): malla en juntas de fábrica, papel en juntas cortas y esquinas de adentro,
   dos manos de Easy Set 45 el mismo día y una mano final muy delgada de Redimix. La unión con concreto lleva sellador flexible (zona sísmica) */
const CINTA = 'Junta de fábrica (orilla larga, rebajada): cinta de malla y Easy Set 45 encima, apretando para que llene. Junta cortada y esquina de adentro: Easy Set, cinta de papel encima y aplánala. Tornillos: dos pasadas cruzadas. Mezcla solo lo que uses en 30 min. ⏱️ Cuando ya no se raye con la uña (1 a 2 h), raspa los bordos con la espátula, sin lijar (está dura pero húmeda y tapa la lija), y da la segunda mano de Easy Set el mismo día: la de 8 o 10 en juntas de fábrica, la de 10 en juntas cortadas. Donde la tabla toca muro, piso o techo de concreto: sin cinta ni pasta; esa unión lleva sellador acrílico pintable, porque con el movimiento del suelo la pasta se raja.';
const FINAL_PASTA = 'Una sola mano final, muy delgada, de Redimix con la de 12: centrada en las juntas de fábrica, y en dos pasadas, una a cada lado, en las juntas cortadas (que quede abierta de 30 a 40 cm). Rebájalo con un chorrito de agua y pásalo casi raspando. Mientras más delgada, más rápido seca. Ventilador y a secar hasta el día siguiente.';
/* v42 · lijado de la mano final de Redimix con la rotorbital grande (muro y plafón) y las esquinas con la multiherramienta: ya no se lija a mano junto al concreto */
const LIJA = 'Lija solo cuando la pasta esté blanca y pareja: si hay manchas grises, sigue húmeda y tapa la lija. ⏱️ Lo plano, con la lijadora rotorbital grande y lija de grano 120 a 150: muévela siempre, pareja y sin apretar; si se detiene en un lugar hace hoyo o rompe el papel. Esquinas, orillas junto al muro o al techo y alrededor de cajas: con la multiherramienta DeWalt, que cuida las manos del concreto y del texturizado. Pon una lámpara de lado para ver las ondas. Cubrebocas, lentes y, si la lijadora tiene, la aspiradora conectada. ⏱️ Antes de pintar, sella las uniones con el concreto con sellador acrílico pintable (nunca pasta ni silicón): cinta masking a los dos lados, sellador, alísalo con el dedo mojado y quita la masking en ese momento. Así queda pintado con todo.';
/* v42 · esquinero vinílico asentado en Easy Set: no se oxida con el salitre de la costa y no lleva clavos */
const ESQ = 'Esquinero vinílico (de PVC) en las esquinas de afuera: unta Easy Set en las dos caras, asiéntalo derecho y apriétalo con la espátula, sin clavos. No se oxida con el salitre. ';

/* Pasos por tipo de obra. r = unidades por persona por día de 8 h, f = horas fijas, s = esperar secado (el siguiente paso empieza otro día),
   a = tarea en paralelo para el ayudante mientras el oficial hace el paso */
const PLANTILLAS = {
  'Plafón de tablaroca': [
    INICIO,
    { t: 'Trazo de la altura del plafón en todos los muros', p: 'oficial', f: 1, r: 120, a: 'Descargar y acomodar material; contar hojas, canales, ángulos y tornillos contra la lista',
      c: 'Marca con el láser la altura del plafón en todos los muros. Compárala con el plano antes de fijar nada. ¿No cuadra? Avisa antes de seguir.' },
    { t: 'Ángulo perimetral y colgantes', p: 'todos', r: 25,
      c: 'Pon el ángulo en todo el borde, sobre la raya. Cuelga alambre galvanizado a cada 1.22 m como máximo, con taquete y clavo. Amarra en los colgantes la canaleta de carga, también a cada 1.22 m: ella carga todo el plafón. Nunca cuelgues de tubos, ductos ni del plafón viejo: se puede caer.' },
    { t: 'Canal listón a cada 61 cm, nivelado', p: 'todos', r: 20, a: 'Cortar canal listón a la medida y pasar piezas',
      c: 'Atraviesa el canal listón sobre la canaleta de carga y amárralo en cada cruce. Nivela con una regla de 3 m antes de forrar: un plafón chueco ya no tiene arreglo. Deja refuerzo donde van lámparas, cajillo o bocinas, y márcalo en el muro.' },
    { t: 'Cableado de lámparas y LED antes de cerrar', p: 'electrico', f: 2,
      c: 'Primero corta la luz. Deja las cajas y las guías marcadas. Toma foto de los cables antes de tapar.' },
    { t: 'Forrado con hojas, tornillo a cada 30 cm', p: 'todos', r: 18, a: 'Cortar hojas y huecos de lámparas',
      c: 'La hoja va atravesada al canal listón, nunca a lo largo. Hojas cuatrapeadas: que las juntas no queden en línea. Las orillas cortas caen siempre sobre un canal. Tornillo hundido, sin romper el papel. Deja 3 mm entre la hoja y el muro. Antes de subir cada hoja, marca y corta en el piso los huecos de lámparas: arriba tarda el triple.' },
    { t: 'Cinta y primera mano de compuesto', p: 'oficial', r: 40, a: 'Limpiar recortes y polvo del área',
      c: ESQ.replace('esquinas de afuera', 'esquinas de afuera (cajillos)') + CINTA },
    { t: 'Segunda mano de compuesto (más ancha)', p: 'oficial', r: 50, s: 1, c: FINAL_PASTA },
    { t: 'Lijado y resanes', p: 'todos', r: 60, c: LIJA },
    { t: 'Sellador y pintura a dos manos', p: 'pintor', r: 60, s: 1,
      c: 'Primero sellador. Orillas con brocha, luego rodillo. Entre manos, espera lo que diga la lata.' },
    FINAL
  ],
  'Muro de tablaroca': [
    INICIO,
    { t: 'Trazo del muro a plomo y escuadra en piso y techo', p: 'oficial', f: 1, r: 60, a: 'Descargar y acomodar material; contar contra la lista',
      c: 'Marca en el piso y en el techo dónde va el muro, con puertas y ventanas, como dice el plano. Antes de fijar, revisa la escuadra: 3 m de un lado, 4 m del otro, y la diagonal debe dar 5 m.' },
    { t: 'Canal de piso y techo, postes a cada 61 cm', p: 'todos', r: 18, a: 'Cortar postes a la medida contra un tope fijo',
      c: 'Fija el canal a cada 60 cm y a 5 cm de cada punta: en concreto sin loseta, con la pistola de fulminante; sobre loseta o en block, con taquete y rotomartillo. Mide los postes desde donde arranca la primera hoja, a cada 61 cm: así cada junta cae en un poste. Cada poste derecho: revísalo con el nivel. Usa el canal del grueso que dice el plano (4.1, 6.35 o 9.2). Corta todos los postes iguales de una vez, con uno de molde.' },
    { t: 'Refuerzos para muebles, puertas e instalaciones', p: 'oficial', f: 1.5,
      c: 'Donde se va a colgar un mueble, una tele o una repisa, pon refuerzo de madera o poste doble. Toma foto de dónde quedó, para encontrarlo después.' },
    { t: 'Instalaciones dentro del muro', p: 'electrico', f: 2,
      c: 'Cajas a la altura del plano. Toma foto de todo antes de cerrar la segunda cara.' },
    { t: 'Forrado de ambas caras, tornillo a cada 30 cm', p: 'todos', r: 16, a: 'Cortar hojas y huecos de contactos',
      c: 'Forra primero una cara completa; la segunda, hasta que estén las instalaciones y su foto. Que las juntas de una cara no coincidan con las de la otra, y que cada junta caiga en un poste. Tornillo hundido, sin romper el papel. La hoja queda 1 cm arriba del piso, para que no chupe humedad.' },
    { t: 'Cinta y primera mano de compuesto', p: 'oficial', r: 40, c: ESQ + CINTA },
    { t: 'Segunda mano de compuesto', p: 'oficial', r: 50, s: 1, c: FINAL_PASTA },
    { t: 'Lijado y resanes', p: 'todos', r: 60, c: LIJA },
    { t: 'Sellador y pintura a dos manos', p: 'pintor', r: 60, s: 1, c: 'Primero sellador. Orillas con brocha, luego rodillo.' },
    FINAL
  ],
  'Pintura': [
    INICIO,
    { t: 'Mover muebles, cubrir pisos y encintar', p: 'todos', f: 1, r: 150, c: 'Cinta en zoclos, marcos, contactos y apagadores. Quita las tapas de los contactos y guárdalas juntas en una bolsa.' },
    { t: 'Raspado, resanes y lijado', p: 'todos', r: 60, s: 1, c: 'Raspa lo que esté flojo. Tapa grietas y hoyos de una vez en todos los muros, para que sequen juntos. Deja secar hasta mañana.' },
    { t: 'Sellador', p: 'pintor', r: 90, a: 'Limpieza de polvo y preparar pintura', c: 'Primero lija los resanes ya secos, hasta que con la mano no sientas el borde, y quita el polvo. Luego sellador en lo resanado y en todo lo nuevo.' },
    { t: 'Primera mano de pintura', p: 'pintor', r: 80, s: 1, c: 'Primero las orillas con brocha. Luego rodillo en W, sin dejar rayas.' },
    { t: 'Segunda mano y detalles', p: 'pintor', r: 90, c: 'Revisa con una lámpara de lado. Retoca orillas y esquinas.' },
    FINAL
  ],
  'PVC mármol / lambrín': [
    INICIO,
    { t: 'Revisar el muro: plano, seco y firme', p: 'oficial', f: 1, a: 'Descargar piezas sin rayarlas; acomodar por tono',
      c: 'Revisa con la regla que el muro esté plano. ¿Tiene humedad o está flojo? Avisa antes de pegar: el PVC no quita la humedad, la esconde, y luego se despega. Huecos, grietas y escalones de más de 1 mm se rellenan con Easy Set y se raspan a ras; nunca con silicón, porque el pegamento no pega encima. No hace falta empastar todo el muro.' },
    { t: 'Trazo, niveles y acomodo de piezas', p: 'oficial', r: 60, c: 'Empieza por el centro o por el lado que más se ve. Acomoda las piezas antes de pegar, para que las vetas del mármol casen: en los muros la veta va hacia arriba. Escribe en el plástico de cada pieza su número del acomodo y una flecha ↑ de la veta.' },
    { t: 'Instalación de piezas', p: 'todos', r: 12, a: 'Cortes con la cortadora de tiras y aplicación de adhesivo',
      c: 'Placa PVC: corta las tiras con la cortadora de tiras (la de tablaroca), a lo largo de la placa, y luego cada pieza con cúter y escuadra; es mucho más rápido que con regla. En una esquina de afuera, las dos caras salen de la misma tira, una tras otra, para que la veta siga. Pega cada pieza donde dice su número. Pegamento en cordones parados, no en puntitos. Deja la junta que pide la pieza. No quites el plástico hasta el final.' },
    { t: 'Remates, esquinas y molduras', p: 'oficial', r: 30, c: 'Cortes a 45°, limpios. Lija la orilla del corte.' },
    { t: 'Sellado de juntas', p: 'oficial', r: 40, c: 'Silicón del color de la pieza. Limpia lo que sobre en ese momento.' },
    FINAL
  ],
  'Impermeabilización': [
    INICIO,
    { t: 'Limpieza a fondo de la azotea', p: 'todos', r: 120, c: 'Quita el impermeabilizante viejo que esté suelto, la tierra y las hojas. Revisa que las bajadas de agua corran.' },
    { t: 'Resanes de grietas y chaflanes', p: 'oficial', r: 80, s: 1, a: 'Destapar y limpiar bajadas de agua', c: 'Abre cada grieta en V antes de resanar. Haz chaflán (media caña) en todos los pretiles.' },
    { t: 'Primario', p: 'todos', r: 150, s: 1, c: 'Cubre todo, sin dejar charcos. Si va a llover, no se aplica: revisa el clima antes.' },
    { t: 'Primera capa con malla en puntos críticos', p: 'todos', r: 80, s: 1, c: 'Malla en grietas, pretiles y bajadas. Pon lo que dice la cubeta por m², ni menos.' },
    { t: 'Segunda capa en sentido cruzado', p: 'todos', r: 90, c: 'Cruzada a la primera, para que no queden poros.' },
    FINAL
  ],
  otro: [
    INICIO,
    { t: 'Trazo y preparación según el plano', p: 'oficial', f: 2, a: 'Descargar y acomodar material', c: 'Revisa las medidas contra el plano antes de empezar.' },
    { t: 'Trabajo principal', p: 'todos', r: 15, c: 'Revisa nivel y plomo a cada rato. Toma foto antes de tapar cualquier cosa.' },
    { t: 'Detalles y acabados', p: 'oficial', r: 40, c: 'Revisa con una lámpara de lado.' },
    FINAL
  ]
};

/* Cantidad de trabajo según las partidas (m² primero; si no hay, la suma de todo) */
function cantidadObra(partidas) {
  const ps = (partidas || []).filter(p => Number(p.q) > 0);
  const area = ps.filter(p => /m\s*(²|2)/i.test(p.u || '')).reduce((s, p) => s + Number(p.q), 0);
  return area || ps.reduce((s, p) => s + Number(p.q), 0) || 20;
}
const nuevoId = () => Math.random().toString(36).slice(2, 10);

/* Pasos del tipo de obra con los rendimientos corregidos (tabla rendimientos); si no hay dato, el de siempre.
   rend = [{tipo, paso, actual, horas_fijas, secado}] */
function pasosPlantilla(tipo, rend) {
  const k = PLANTILLAS[tipo] ? tipo : 'otro';
  return PLANTILLAS[k].map(p => {
    const x = (rend || []).find(r => r.tipo === k && r.paso === p.t);
    if (!x) return p;
    return { ...p, r: p.r && Number(x.actual) > 0 ? Number(x.actual) : p.r, f: x.horas_fijas != null ? Number(x.horas_fijas) : p.f, s: x.secado != null ? Number(x.secado) : p.s };
  });
}
const tipoPlantilla = tipo => (PLANTILLAS[tipo] ? tipo : 'otro');
/* Quién hace el paso según el equipo (si no hay nadie de ese puesto, lo suple otro) y cuántos son */
function quienHace(puesto, equipo) {
  const hay = p => equipo.some(e => e.puesto === p);
  let x = puesto, n = 0; while (x !== 'todos' && !hay(x) && n++ < 3) x = SUPLE[x] || 'todos';
  const p = hay(x) || x === 'todos' ? x : 'todos';
  return { p, n: p === 'todos' ? Math.max(1, equipo.length) : Math.max(1, equipo.filter(e => e.puesto === p).length) };
}

/* Arma el plan: pasos en orden, repartidos en días de 8 h según la cantidad y la gente asignada */
function generarPlan(tipo, partidas, equipo, rend) {
  const pasos = pasosPlantilla(tipo, rend);
  const qty = cantidadObra(partidas);
  const hay = p => equipo.some(e => e.puesto === p);
  const tareas = []; let dia = 1, horas = 0;
  for (const paso of pasos) {
    const { p, n } = quienHace(paso.p, equipo);
    let falta = (paso.f || 0) + (paso.r ? qty / (paso.r * n) * 8 : 0);
    falta = Math.max(0.5, Math.round(falta * 2) / 2);
    let parte = 0;
    while (falta > 0 && dia <= 60) {
      if (horas >= 8) { dia++; horas = 0; }
      const ahora = Math.min(falta, 8 - horas);
      tareas.push({ id: nuevoId(), d: dia, p, k: paso.t, t: paso.t + (parte ? ' (continúa)' : ''), c: paso.c });
      if (hay('ayudante') && p !== 'ayudante' && p !== 'todos') tareas.push({ id: nuevoId(), d: dia, p: 'ayudante',
        t: paso.a || 'Apoyar a ' + (QUIEN[p] || 'el oficial').toLowerCase() + ': pasar material, limpiar y dejar listo el siguiente paso',
        c: 'Mientras se hace: ' + paso.t.toLowerCase() + '. Ten el material a la mano antes de que te lo pidan y el área limpia: así nadie se queda esperando.' });
      horas += ahora; falta -= ahora; parte++;
    }
    if (paso.s) { dia++; horas = 0; }
  }
  return tareas;
}

/* Días de descanso obligatorio (artículo 74 de la Ley Federal del Trabajo): se pagan y no se trabajan */
const cacheFest = {};
function festivos(anio) {
  if (cacheFest[anio]) return cacheFest[anio];
  const nLunes = (mes, n) => { const d = new Date(Date.UTC(anio, mes, 1)); while (d.getUTCDay() !== 1) d.setUTCDate(d.getUTCDate() + 1); d.setUTCDate(d.getUTCDate() + 7 * (n - 1)); return d.toISOString().slice(0, 10); };
  const f = [anio + '-01-01', nLunes(1, 1), nLunes(2, 3), anio + '-05-01', anio + '-09-16', nLunes(10, 3), anio + '-12-25'];
  if ((anio - 2024) % 6 === 0) f.push(anio + '-12-01');   /* cambio de Presidente */
  return (cacheFest[anio] = new Set(f));
}
const esFestivo = s => festivos(Number(String(s).slice(0, 4))).has(String(s).slice(0, 10));
const laborable = d => d.getUTCDay() !== 0 && !esFestivo(d.toISOString().slice(0, 10));

/* Fecha del día n del plan (de lunes a sábado, sin festivos) */
function fechaDia(inicio, n) {
  if (!inicio) return null;
  const d = new Date(inicio + 'T12:00:00Z'); let k = 1;
  while (!laborable(d)) d.setUTCDate(d.getUTCDate() + 1);
  while (k < n) { d.setUTCDate(d.getUTCDate() + 1); if (laborable(d)) k++; }
  return d.toISOString().slice(0, 10);
}
/* Qué día del plan es hoy (1 si todavía no empieza) */
function diaDeHoy(inicio, hoy, total) {
  if (!inicio || hoy <= inicio) return 1;
  for (let n = 1; n <= total; n++) if (fechaDia(inicio, n) >= hoy) return n;
  return total;
}

/* ==================== antes hojas.js ==================== */
/* v35 · en el orden real del trabajo: TODO el metal primero (cortar, bastidores, esqueleto) y después TODA la tabla */
const TAREAS = { medidas: 'Medir y trazar', metal: 'Cortar metal', bastidores: 'Armar bastidores', fijar: 'Armar el esqueleto de metal', tabla: 'Cortar tabla', forro: 'Forrar (primero lo horizontal)', acabado: 'Acabado y limpieza', bitacora: 'Bitácora del día' };
const CORTADOR = { max: 0.61, extra: 0.002 };
/* A qué tarea de toda la obra pertenece un paso de una sección */
const POR_ID = { medir: 'medidas', trazo: 'medidas', metal: 'metal', bastidores: 'bastidores', fijar: 'fijar', refuerzos: 'fijar', 'cortar-hojas': 'tabla', 'forro-h': 'forro', 'forro-div': 'forro', entrepanos: 'forro', cantos: 'forro', recibir: 'acabado', final: 'acabado' };
const POR_ETAPA = { 'Medir y trazar': 'medidas', 'Estructura': 'fijar', 'Forrar': 'forro', 'Forrar o instalar': 'forro', 'Acabado': 'acabado', 'Revisión': 'acabado' };
const tareaDePaso = p => POR_ID[p.id] || POR_ETAPA[p.e] || 'acabado';

/* Letra de cada mueble de CLC (A, B, C…) para que las piezas de varios muebles no se revuelvan */
function letras(secciones) {
  const L = {}; let i = 0;
  secciones.forEach(s => { if (s.tipo === 'mueble' && s.F && s.F.clc) L[s.key] = String.fromCharCode(65 + i++); });
  return L;
}
/* v44 · solo = llaves de los muebles que entran en la hoja; las letras se sacan de TODA la obra (si B queda fuera, C sigue siendo C) */
const muebles = (S, solo) => S.filter(s => s.tipo === 'mueble' && s.F && s.F.clc && (!solo || solo.includes(s.key)));

/* ---------- metal de toda la obra ---------- */
function hojaMetal(S, solo) {
  const L = letras(S), grupos = [];
  muebles(S, solo).forEach(s => s.F.metal.forEach(x => [['Canal', x.b.nCanal, x.b.lCanal], ['Poste', x.b.nPost, x.b.lPoste], ['Poste', x.b.nApoyo || 0, x.b.lApoyo]].forEach(([mt, n, l]) => {
    if (!n) return;
    const canal = s.F.G.canal, k = mt + '|' + canal + '|' + cm1(l);
    let g = grupos.find(z => z.k === k);
    if (!g) { g = { k, mt, canal, l, n: 0, ets: [] }; grupos.push(g); }
    g.n += n; g.ets.push(L[s.key] + '-' + x.et + (n > 1 ? '×' + n : ''));
  })));
  grupos.sort((a, b) => (a.mt === b.mt ? (a.canal === b.canal ? b.l - a.l : a.canal - b.canal) : a.mt === 'Canal' ? -1 : 1));
  const tramos = {};
  [...new Set(grupos.map(g => g.mt + '|' + g.canal))].forEach(k => { tramos[k] = tramosDe(grupos.filter(g => g.mt + '|' + g.canal === k)); });
  return { grupos, tramos, letras: L, total: grupos.reduce((s, g) => s + g.n, 0) };
}

/* ---------- tabla de toda la obra: tiras y cortes ---------- */
function hojaTabla(S, cfg, solo) {
  const C = { ...CORTADOR, ...(cfg || {}) }, L = letras(S), piezas = [];
  muebles(S, solo).forEach(s => (s.F.tiras || []).forEach(t => {
    let l = Math.max(t.a, t.b), w = Math.min(t.a, t.b);
    const n = L[s.key] + '-' + t.n;
    while (l > HOJA.l + 0.001) { piezas.push({ l: HOJA.l, w, n: n + ' (empalme)', forro: s.F.FR.n }); l -= HOJA.l; }
    if (l > 0.01) piezas.push({ l, w, n, forro: s.F.FR.n });
  }));
  /* tiras: piezas del mismo ancho (al mm y del mismo forro) en tiras de 244 */
  const porAncho = {};
  piezas.forEach(p => { const k = p.forro + '|' + Math.round(p.w * 1000); (porAncho[k] = porAncho[k] || []).push(p); });
  const tiras = [];
  Object.values(porAncho).forEach(ps => {
    ps.sort((a, b) => b.l - a.l);
    const T = [];
    ps.forEach(p => { const t = T.find(x => HOJA.l - x.u >= p.l - 0.0005); if (t) { t.items.push(p); t.u += p.l; } else T.push({ w: p.w, forro: p.forro, items: [p], u: p.l }); });
    tiras.push(...T);
  });
  /* hojas: tiras acomodadas a lo ancho (cada tira gasta su ancho + 2 mm); la tira más ancha primero */
  tiras.sort((a, b) => b.w - a.w);
  const hojas = [];
  tiras.forEach(t => {
    const gasto = t.w + C.extra;
    let h = hojas.find(x => x.forro === t.forro && HOJA.w - x.u >= gasto - 0.0005 && !(t.w + C.extra > C.max && x.tiras.some(y => y.w + C.extra > C.max)));
    if (!h) { h = { forro: t.forro, tiras: [], u: 0 }; hojas.push(h); }
    h.tiras.push(t); h.u += gasto;
  });
  /* pasos del cortador en cada hoja: primero las tiras angostas desde la orilla; la ancha (> 61) es la que queda al final */
  hojas.forEach((h, i) => {
    h.n = i + 1;
    const chicas = h.tiras.filter(t => t.w + C.extra <= C.max + 0.0005), grande = h.tiras.find(t => t.w + C.extra > C.max + 0.0005);
    const pasos = [];
    let resta = HOJA.w;
    chicas.forEach(t => { const pon = t.w + C.extra; pasos.push({ pon, saca: t, txt: 'Cortador en ' + cm1(pon) + ' cm → tira de ' + cm1(t.w) + ' cm' }); resta -= t.w; });
    if (grande) {
      /* v49 · regla de Javier: tira de más de 61 = se corta lo que sobra (lo que queda de la hoja − la tira) + 2 mm de la máquina; lo que queda es la tira exacta */
      const sobra = resta - grande.w, quita = sobra + C.extra;
      if (sobra > 0.004) pasos.push({ pon: quita, sobra: true, txt: 'Cortador en ' + cm1(quita) + ' cm → esa tira sale de sobra (guárdala); lo que queda es la tira de ' + cm1(grande.w) + ' cm' });
      else pasos.push({ pon: 0, txt: 'Lo que queda de la hoja (' + cm1(resta) + ' cm) es la tira de ' + cm1(grande.w) + ' cm: no se corta' });
      pasos.push({ saca: grande, grande: true, txt: 'Tira de ' + cm1(grande.w) + ' cm (la que queda)' });
    } else if (resta > 0.02) pasos.push({ txt: 'Sobra una tira de ' + cm1(resta) + ' cm: guárdala para reparaciones' });
    h.pasos = pasos;
  });
  return { hojas, tiras, piezas, letras: L, cfg: C };
}

/* dibujo de la hoja con sus tiras a lo ancho */
function svgTiras(h) {
  const k = 200, W = HOJA.w * k, H = 40; let x = 0;
  const r = h.tiras.slice().sort((a, b) => (a.w + CORTADOR.extra > CORTADOR.max) - (b.w + CORTADOR.extra > CORTADOR.max)).map(t => { const w = (t.w + CORTADOR.extra) * k, s = '<rect x="' + x + '" y="0" width="' + w + '" height="' + H + '" fill="#e9e6df" stroke="#1a1307"/><text x="' + (x + w / 2) + '" y="' + H / 2 + '" font-size="12" text-anchor="middle" dominant-baseline="middle" fill="#1a1307">' + cm1(t.w) + '</text>'; x += w; return s; }).join('');
  return '<svg class="hs-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tiras de la hoja ' + h.n + '"><rect width="' + W + '" height="' + H + '" fill="#2a2c30"/>' + r + '</svg>';
}

/* ==================== antes muebles.js ==================== */
const HOJA = { w: 1.22, l: 2.44 };          /* hoja de tablaroca */
const TRAMO = 3.05, EMPALME = 0.30;                      /* canal, poste y esquinero vienen en tramos de 3.05 m */
const CANALES = { 4: ['4.1 cm', 0.07], 6: ['6.35 cm', 0.09], 9: ['9.2 cm', 0.12] };
const TIPOS = { closet: 'Clóset', ent: 'Centro de entretenimiento', cocina: 'Cocina', alacena: 'Alacena', bano: 'Mueble de baño', taller: 'Taller', almacen: 'Almacenamiento' };
const MODN = { colgar: 'Colgar', colgar2: 'Doble barra', largo: 'Colgado largo', zapcolg: 'Zapatera y colgado', repisas: 'Repisas', cajones: 'Cajones', zapatera: 'Zapatera', tv: 'Pantalla', puertas: 'Puertas', tarja: 'Tarja', estufa: 'Estufa', refri: 'Refrigerador', lavabo: 'Lavabo', banco: 'Banco de trabajo', alacena: 'Alacena' };
const FIN = { roble: '#b48a5a', nogal: '#6a4429', claro: '#cfae84', blanco: '#f1efe9', gris: '#8d9092', negro: '#2b2622', verde: '#7d8f78' };
const NIVEL = { 0: [0, 0], 1: [0.25, 1], 2: [0.45, 1], 3: [0.65, 1], 4: [0.85, 1], 5: [1.4, 1] }; /* kg de pasta y ml de cinta por m² */
const LED_N = { calido: 'cálida', neutro: 'neutra', frio: 'fría', rgb: 'RGB' };
const r2 = n => Math.round(n * 100) / 100;
const cm = n => Math.round(n * 100);
const fm = n => r2(n).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ---------- 2 · muebles y sus piezas ---------- */
const esTabla = f => /^(closet|alacena|almacen)$/.test(f.mt) && f.q && f.q.mat === 'tablaroca';
/* Material del forro de los muebles de tablaroca (lo elige CLC en el panel; en CLC Studio todo sale como tablaroca) */
const FORROS = {
  tablaroca: { n: 'Tablaroca', hoja: 'Hoja de tablaroca 1.22 × 2.44', torn: 'Tornillo para tablaroca 1"', cinta: 'Cinta de malla (juntas de fábrica) y de papel (juntas cortas y esquinas de adentro)', pasta: 'Pasta: Easy Set 45 en polvo y Redimix para la mano final' },
  rh: { n: 'Tablaroca RH (verde, contra humedad)', hoja: 'Hoja de tablaroca RH (verde) 1.22 × 2.44', torn: 'Tornillo para tablaroca 1"', cinta: 'Cinta de malla (juntas de fábrica) y de papel (juntas cortas y esquinas de adentro)', pasta: 'Pasta: Easy Set 45 en polvo y Redimix para la mano final' },
  permabase: { n: 'Permabase (tablacemento)', hoja: 'Tablacemento (permabase) 1.22 × 2.44', torn: 'Tornillo para tablacemento 1 1/4" punta broca', cinta: 'Cinta de malla de fibra de vidrio', pasta: 'Basecoat (juntas y cantos)', kg: 1.5 }
};
/* Llave fija de cada mueble para guardar sus ajustes aunque se saque otro enlace del mismo cuarto */
const llaveMueble = f => f.uid || (f.mt + '@' + f.wall + '@' + Math.round((f.w || 0) * 100));
/* Acabado de los muebles de tablaroca: lo de CLC Studio, o lo que elige CLC en el panel.
   pvc = placa PVC en planchas, lados, interiores y cantos; los cielos (cara de abajo de tapa y planchas) van texturizados */
const ACABADOS = { pvc: 'Placa PVC (cielos texturizados)', pintura: 'Pasta y pintura' };
const acabDe = f => ACABADOS[f.acab] ? f.acab : (f.q && f.q.acab && f.q.acab !== 'pintura' ? (f.q.acab === 'placa' ? 'pvc' : f.q.acab) : 'pintura');
/* aj = ajustes de la obra: {muebles: {llave: {oculto, forro, acab, nombre}}, grupos: {nombre: {oculto}}, extras: [...]} */
/* medidas_sitio de la obra abierta: { 'm:<llave>': {ancho:[3], alto:[2], fondo, llena, email, confirmado} } */
let MEDIDAS = {};
function ponerMedidas(m) { MEDIDAS = m || {}; }
/* v40 · SEMÁFORO ÚNICO de tolerancias (en metros). Todos los textos y avisos lo leen de aquí.
   verde: sigue · amarillo: lo arregla la cuadrilla, sin esperar a nadie · rojo: no se corta ese mueble hasta que CLC autorice */
const SEMAFORO = {
  piso:     { n: 'Piso', v: 0.003, a: 0.02, am: 'pon calzas bajo el canal de abajo de cada pata. Las tablas que tocan el piso ya vienen más largas: recórtalas a la forma del piso.' },
  /* v40 · lo de arriba manda (la plancha, el lavabo, lo que se ve): si el muro se METE, calza detrás; si se SALE abajo, se dobla el canal de abajo */
  atras:    { n: 'Muro de atrás', v: 0.005, a: 0.015, am: 'lo de arriba manda. Si el muro se mete, pon calzas detrás de los postes. Si se sale abajo y estorba, corta las alas del canal de abajo y dóblalo para que siga al muro.' },
  costado:  { n: 'Muro del costado', v: 0.005, a: 0.01, am: 'lo de arriba manda. Si el muro se mete, la rendija lleva cordón de espuma y sellador. Si se sale abajo y estorba, corta las alas del canal de abajo y dóblalo para que siga al muro.' },
  ancho:    { n: 'Ancho (abajo, en medio y arriba)', v: 0.005, a: 0.01, am: 'el mueble se hace con el ancho más chico; la rendija lleva cordón de espuma y sellador.' },
  techo:    { n: 'Techo', v: 0.005, a: 0.01, am: 'pon calzas entre el metal y el techo donde quede hueco, y sella la rendija.' },
  escuadra: { n: 'Escuadra (diagonal de 100 cm)', v: 0.003, a: 0.01, am: 'traza el frente con hilo, a escuadra con el muro de atrás, aunque el muro del costado no lo esté.' },
  ajuste:   { n: 'Cambio contra el escaneo', v: 0.01, a: 0.05, am: 'el panel ya ajustó el mueble al hueco y recalculó los cortes.' },
  falta:    { n: 'Falta espacio para la medida del cliente', v: 0, a: 0.01, am: 'el mueble se hace hasta 1 cm más chico para que quepa; el cliente no lo nota.' }
};
const colorSem = (k, x) => x <= SEMAFORO[k].v + 1e-6 ? 'v' : x <= SEMAFORO[k].a + 1e-6 ? 'a' : 'r';
const SEM_IC = { v: '🟢', a: '🟡', r: '🔴' };
const mmTxt = x => x < 0.0095 ? Math.round(x * 1000) + ' mm' : (Math.round(x * 1000) / 10) + ' cm';
/* Revisa las medidas de un mueble contra el semáforo. md = medidas en metros; e0 = diseño {w,h,d}; f = mueble */
function revisarSemaforo(md, e0, f) {
  const R = [], dif = xs => (xs && xs.length > 1 ? Math.max(...xs) - Math.min(...xs) : 0), add = (k, x) => R.push({ k, x, c: colorSem(k, x) });
  if (md.piso && md.piso.length) add('piso', dif(md.piso));
  if (md.atras != null) add('atras', md.atras);
  if (md.costado != null) add('costado', md.costado);
  if (md.ancho && md.ancho.length) add('ancho', dif(md.ancho));
  if (md.techo && md.techo.length) add('techo', dif(md.techo));
  if (md.diag != null) add('escuadra', Math.abs(md.diag - 1));
  const W = md.ancho && md.ancho.length ? Math.min(...md.ancho) : e0.w, llena = md.llena || f.pegado === 'ambos';
  const H = f.alTecho && md.techo && md.piso ? Math.min(...md.techo) + Math.min(...md.piso) - 0.003 : null;
  /* lo que cambia porque el cliente pidió llenar el hueco o llegar al techo: es lo esperado; solo se para si es tanto que parece error */
  const aj = Math.max(llena ? Math.abs(W - e0.w) : 0, H ? Math.abs(H - e0.h) : 0);
  if (llena || H) add('ajuste', aj);
  /* lo que el lugar le quita a la medida del cliente: el hueco más angosto (si no llena) o menos fondo */
  const falta = Math.max(!llena && W < e0.w ? e0.w - W : 0, md.fondo > 0.1 && md.fondo < e0.d ? e0.d - md.fondo : 0);
  add('falta', falta);
  return R;
}
/* v41 · en verde no «falta espacio»: se dice «la medida del cliente cabe completa» */
const textoSem = (r, aut) => SEM_IC[r.c] + ' ' + (r.k === 'falta' && r.x === 0 ? 'Medida del cliente: cabe completa' : SEMAFORO[r.k].n + ': ' + mmTxt(r.x)) + (r.c === 'a' ? ' → ' + SEMAFORO[r.k].am : r.c === 'r' ? (aut ? ' → CLC ya lo autorizó.' : ' → para: no se corta este mueble hasta que CLC autorice.') : '');
/* v29 · Cambio de medidas pedido por el cliente (ajustes.muebles[llave].dim = {w,h,d} en metros). Reemplaza el diseño del escaneo:
   los módulos se estiran parejo si cambia el ancho, y si cambia el fondo el mueble crece hacia el frente (la parte de atrás sigue pegada al muro). */
const limpiarDim = dm => { const r = {}; [['w', 0.2, 4], ['h', 0.3, 3], ['d', 0.1, 1.2]].forEach(([k, a, b]) => { const n = Number(dm && dm[k]); if (n >= a && n <= b) r[k] = n; }); return Object.keys(r).length ? r : null; };
function conDim(S, f0, a) {
  const dm = limpiarDim(a && a.dim); if (!dm) return f0;
  const f = { ...f0 };
  if (dm.w && Math.abs(dm.w - f0.w) > 0.0005) { const k = dm.w / f0.w; f.w = dm.w; f.mods = (f0.mods || []).map(m => ({ ...m, w: m.w * k })); }
  if (dm.h) f.h = dm.h;
  if (dm.d && Math.abs(dm.d - f0.d) > 0.0005) {
    f.d = dm.d;
    if (f0.wall != null && (S.pts || []).length) {                       /* el centro se corre medio aumento, alejándose del muro */
      const e = muroDe(S, f0.wall); let nx = -e.uy, ny = e.ux;
      if ((f0.x - e.a.x) * nx + (f0.y - e.a.y) * ny < 0) { nx = -nx; ny = -ny; }
      f.x = f0.x + nx * (dm.d - f0.d) / 2; f.y = f0.y + ny * (dm.d - f0.d) / 2;
    }
  }
  f.cambio = { w: f0.w, h: f0.h, d: f0.d };
  return f;
}
/* Con lavabo, el mueble toma las medidas que pide el lavabo, salvo las que el cliente haya puesto a mano */
function ajLavabo(f0, a) {
  const nLav = Number(a && a.lavabo) || 0, L = nLav > 0 ? lavaboAjuste({ ...f0, acab: a.acab, lavMed: a.lavMed }, nLav) : null;
  if (!L) return a;
  const dm = limpiarDim(a.dim) || {}, auto = {};
  if (L.W > f0.w + 0.0005) auto.w = L.W;
  if (L.d > f0.d + 0.0005) auto.d = L.d;
  return { ...a, dim: { ...auto, ...dm } };
}
/* v52 · mueble que en CLC Studio quedó en No («¿Qué trabajos se van a hacer?», S.works['mod' + uid]): no va en esta obra.
   Lo que CLC decida en el panel manda: «No va en esta obra» lo quita y «Volver a poner» (oculto: false) lo regresa. */
function noVaEnStudio(S, f) {
  if (!f || !S || !S.works) return false;
  const W = typeof window !== 'undefined' ? window : globalThis, k = typeof W.modKey === 'function' ? W.modKey(f) : f.uid;   /* modKey (pure.js): uid o tipo@muro@ancho, sin escribir nada */
  return !!k && S.works['mod' + k] === false;
}
function mueblesDe(S, aj, conOcultos) {
  const A = (aj && aj.muebles) || {}, todos0 = (S.furn || []).filter(f => f.k === 'mod' && !f.exist && f.mods && f.mods.length);
  const todos = todos0.map(g => conDim(S, g, ajLavabo(g, A[llaveMueble(g)])));   /* la llave siempre sale del diseño original */
  return todos.map((g0, i) => {
    const f0 = todos0[i], k = llaveMueble(f0), a = A[k] || {}, f = { ...g0, forro: FORROS[a.forro] ? a.forro : 'tablaroca', acab: ACABADOS[a.acab] ? a.acab : '', pegado: /^(izq|der|ambos)$/.test(a.pegado) ? a.pegado : '', lavMed: a.lavMed && typeof a.lavMed === 'object' ? a.lavMed : null };
    /* v39 · llega al techo: va pegado al techo SIN tabla arriba (como los muros) y su alto es el que se mida */
    const alTecho = g0.h >= (S.H || 2.6) - 0.03;
    f.alTecho = alTecho && esTabla(f);
    /* v44 · datos de la visita (CLC Studio, S.obra): con qué se fija cada cosa. null o sin dato = «no sé» */
    f.visita = visitaDe(S, g0);
    const nLav = Number(a.lavabo) || 0, aLav = nLav > 0 ? lavaboAjuste({ ...f0, acab: a.acab, lavMed: f.lavMed }, nLav) : null;   /* v29 · módulo (1, 2, 3…) que lleva el lavabo empotrado */
    if (aLav) {   /* el módulo del lavabo toma el ancho que pide; los demás se reparten lo que sobra */
      const n = f.mods.length, j = nLav - 1, wj = n === 1 ? f.w : Math.min(aLav.wj, f.w - (n - 1) * 0.1), sumO = f.mods.reduce((s, m, x) => s + (x === j ? 0 : m.w), 0), kk = sumO > 0 ? (f.w - wj) / sumO : 1;
      f.mods = f.mods.map((m, x) => x === j ? { ...m, t: 'lavabo', w: wj } : { ...m, w: m.w * kk });
    }
    const auto = (f.label || TIPOS[f.mt] || 'Mueble') + (todos.filter(g => g.mt === f.mt).length > 1 ? ' ' + (i + 1) : '');
    let ub = null, planta = '';
    try { ub = ubicacionDe(S, g0); planta = svgUbicacion(S, g0, todos); } catch { /* escaneo sin plano */ }
    /* medidas confirmadas en sitio: reemplazan las del escaneo (ancho si el mueble llena el hueco; alto si llega al techo) */
    const md = MEDIDAS['m:' + k];
    if (md) {
      /* v40 · alto al techo con la raya del láser: (raya al techo, la más chica) + (raya al piso, la más chica) = del punto más alto del piso al más bajo del techo.
         Las medidas de la v39 (alto de piso a techo a la izq. y der.) se siguen leyendo igual */
      const W = Math.min(...(md.ancho || []).filter(x => x > 0.1)), H = md.techo && md.piso ? Math.min(...md.techo) + Math.min(...md.piso) : Math.min(...(md.alto || []).filter(x => x > 0.1));
      f.medido = { w: g0.w, h: g0.h, d: g0.d, por: md.email, cuando: md.confirmado };
      const llenaM = md.llena || f.pegado === 'ambos';
      /* v39 · pegado a los dos muros: siempre llena el hueco (si no, queda metal sin tabla a la vista) */
      if (llenaM && isFinite(W) && Math.abs(W - g0.w) > 0.0005) { const k2 = W / g0.w; f.w = W; f.mods = (f.mods || []).map(m => ({ ...m, w: m.w * k2 })); }
      /* v40 · si no llena el hueco y el hueco es más angosto que el mueble, el mueble se achica para caber (5 mm de juego) */
      else if (!llenaM && md.piso && isFinite(W) && W - 0.005 < g0.w) { const W2 = W - 0.005, k2 = W2 / g0.w; f.w = W2; f.mods = (f.mods || []).map(m => ({ ...m, w: m.w * k2 })); }
      /* v39 · al techo: el alto medido exacto, crezca o se achique (antes nunca crecía y quedaba hueco arriba), menos 3 mm para meterlo */
      if (isFinite(H) && alTecho) f.h = H - 0.003;
      else if (isFinite(H) && H < g0.h) f.h = H - 0.005;
      /* v40 · desnivel del piso (lo usan las tablas que tocan el piso) y espera de CLC cuando algo salió en rojo */
      f.desnivel = md.piso && md.piso.length > 1 ? Math.max(...md.piso) - Math.min(...md.piso) : 0;
      /* v42 · muro del costado chueco (solo si va pegado): lo que toca ese muro de frente (tira del canto y tabla de arriba) sale más ancho y se recorta al muro */
      f.costado = f.pegado && md.costado > SEMAFORO.costado.v / 2 ? md.costado : 0;
      f.espera = !!(md.rojo && !md.aprobado);
      if (md.fondo > 0.1 && md.fondo < g0.d) f.d = md.fondo;           /* el fondo medido solo puede achicar el diseño; para agrandarlo se usa «Cambio del cliente» */
      f.medido.dif = Math.max(Math.abs(f.w - g0.w), Math.abs(f.h - g0.h), Math.abs(f.d - g0.d));
    }
    /* v38 · lavabo a tope de un lado: se reparte con el ancho final (ya con las medidas en sitio) */
    /* el hueco de repisas con división nueva solo si CLC lo marca (cambia metales, tabla y material) */
    if (aLav && esTabla(f) && (a.lavaboLado === 'izq' || a.lavaboLado === 'der')) { f.lavaboLado = a.lavaboLado; if (a.lavaboHueco) { f.lavaboHueco = true; f.mods = modsLavaboLado(f); } }
    return { i, k, f, esc: { w: f0.w, h: f0.h, d: f0.d }, dim: limpiarDim(a.dim), lavAuto: aLav, nombre: (a.nombre || '').trim() || auto, auto, oculto: a.oculto != null ? !!a.oculto : noVaEnStudio(S, f0), clc: esTabla(f), ub, planta };
  }).filter(m => conOcultos || !m.oculto);
}

/* v44 · lo que se contestó en la visita (CLC Studio) para este mueble. Muros: el de atrás es f.wall; el de la izquierda (viéndolo de frente)
   es el anterior y el de la derecha el siguiente, porque en CLC Studio la esquina izquierda del muro es su primer punto (como obraLavX). */
const objVisita = S => S && [S.visita, S.obra].find(o => o && typeof o === 'object') || null;   /* S.obra también es el nombre de la obra (texto) */
function visitaDe(S, f) {
  const O = objVisita(S); if (!O) return null;
  const M = O.muros || {}, I = O.inst || {}, n = (S.pts || []).length, w = f.wall, mat = i => (i == null || !n ? undefined : M[i] != null ? M[i] : M[String(i)]);
  let x0 = null;
  try { if (w != null && n) { const e = muroDe(S, w); x0 = (f.x - e.a.x) * e.ux + (f.y - e.a.y) * e.uy - (f.w || 0) / 2; } } catch { /* sin plano */ }
  return { atras: mat(w), izq: w != null && n ? mat((w + n - 1) % n) : undefined, der: w != null && n ? mat((w + 1) % n) : undefined,
    inst: w != null ? I[w] || I[String(w)] || null : null, loseta: O.loseta, techo: O.techo, ocupada: O.ocupada, otros: O.otros,
    colgado: f.colgado, lav: f.lav || null, x0 };
}
/* Dónde va el mueble: muro (y tramo, si el muro está partido), distancia a cada extremo y cuarto. Sale del plano de CLC Studio. */
function muroDe(S, i) {
  const P = S.pts || [], n = P.length, a = P[i], b = P[(i + 1) % n];
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1e-9;
  return { a, b, len, ux: dx / len, uy: dy / len };
}
function ubicacionDe(S, f) {
  const n = (S.pts || []).length;
  if (f.wall == null || !n) return null;
  const e = muroDe(S, f.wall), t = (f.x - e.a.x) * e.ux + (f.y - e.a.y) * e.uy, w = f.w || 0;
  let seg = { t0: 0, t1: e.len, label: 'M' + (f.wall + 1) };
  try { const caras = (window.quantities && window.quantities(S).faces) || []; seg = caras.find(c => c.kind === 'p' && c.i === f.wall && t >= c.t0 - 0.01 && t <= c.t1 + 0.01) || seg; } catch { /* sin cálculo de Studio: muro completo */ }
  const extremo = (enEsquina, otro) => enEsquina ? { la: 1, n: 'esquina con M' + otro } : { la: 0, n: 'muro nuevo' };
  const ini = extremo(seg.t0 < 0.02, (f.wall + n - 1) % n + 1), fin = extremo(seg.t1 > e.len - 0.02, (f.wall + 1) % n + 1);
  const d1 = Math.max(0, t - w / 2 - seg.t0), d2 = Math.max(0, seg.t1 - (t + w / 2));
  const lado = (d, a) => d < 0.02 ? 'pegado ' + (a.la ? 'a la ' : 'al ') + a.n : 'a ' + cm(d) + ' cm ' + (a.la ? 'de la ' : 'del ') + a.n;
  let cuarto = '';
  try { const z = S.zones && window.zoneOfPoint && window.zoneOfPoint(S, { x: f.x, y: f.y }); if (z && z.n) cuarto = z.n; } catch { /* sin zonas */ }
  return { muro: seg.label, cuarto, largoMuro: seg.t1 - seg.t0, d1, d2,
    texto: (cuarto ? cuarto + ', ' : '') + 'muro ' + seg.label + ' (' + cm(seg.t1 - seg.t0) + ' cm de largo): ' + lado(d1, ini) + ' y ' + lado(d2, fin) + '. Va de piso a ' + cm(f.h) + ' cm de alto, pegado al muro.' };
}
/* Plano chico del cuarto con el mueble marcado (y los demás en gris) */
function svgUbicacion(S, f, todos) {
  const P = S.pts || []; if (P.length < 3) return '';
  const xs = P.map(p => p.x), ys = P.map(p => p.y), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0, H = Math.max(...ys) - y0;
  const k = 300 / Math.max(W, H, 0.5), pad = 26, X = x => pad + (x - x0) * k, Y = y => pad + (y - y0) * k;
  const caja = g => { if (g.wall == null) return ''; const e = muroDe(S, g.wall); let nx = -e.uy, ny = e.ux;
    if ((g.x - e.a.x) * nx + (g.y - e.a.y) * ny < 0) { nx = -nx; ny = -ny; }
    const hw = (g.w || 0) / 2, hd = (g.d || 0) / 2, c = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([u, v]) => X(g.x + e.ux * u + nx * v) + ',' + Y(g.y + e.uy * u + ny * v)).join(' ');
    return '<polygon points="' + c + '" fill="' + (g === f ? '#c9a96e' : '#5b5f66') + '" stroke="' + (g === f ? '#f2e3c2' : 'none') + '" stroke-width="1.5"/>'; };
  const etiquetas = P.map((p, i) => { const q = P[(i + 1) % P.length], mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2;
    return '<text x="' + X(mx) + '" y="' + Y(my) + '" font-size="19" text-anchor="middle" dominant-baseline="middle" fill="' + (i === f.wall ? '#f2e3c2' : '#9aa0a8') + '" font-weight="' + (i === f.wall ? 700 : 400) + '" paint-order="stroke" stroke="#16181c" stroke-width="5">M' + (i + 1) + '</text>'; }).join('');
  /* muros nuevos (divisiones de CLC Studio) */
  const nuevos = (S.furn || []).filter(g => g.k === 'muro' && !g.demo && window.divSeg).map(g => { try { const D = window.divSeg(g); return '<line x1="' + X(D.a.x) + '" y1="' + Y(D.a.y) + '" x2="' + X(D.b.x) + '" y2="' + Y(D.b.y) + '" stroke="#8a8f96" stroke-width="' + Math.max(3, (g.d || 0.1) * k) + '"/>'; } catch { return ''; } }).join('');
  return '<svg class="mb-planta" viewBox="0 0 ' + (W * k + 2 * pad) + ' ' + (H * k + 2 * pad) + '" role="img" aria-label="Plano del cuarto: el mueble va en el muro M' + (f.wall + 1) + '">' +
    '<polygon points="' + P.map(p => X(p.x) + ',' + Y(p.y)).join(' ') + '" fill="#202328" stroke="#8a8f96" stroke-width="2"/>' +
    nuevos + (todos || []).filter(g => g !== f).map(caja).join('') + caja(f) + etiquetas + '</svg>';
}

/* Arma el mueble pieza por pieza igual que CLC Studio (buildMod): x de izquierda a derecha viéndolo de frente,
   y hacia arriba desde el piso, z desde el muro (0) hacia el frente (D). Cada pieza es una caja. */
function piezasDe(f) {
  usarLav(f);
  const W = f.w, D = f.d, H = f.h, q = f.q || {}, M = f.mods || [], P = [], tabla = esTabla(f);
  const canal = CANALES[q.canal] ? q.canal : 4, c = ALMA[canal] || 0.041;
  /* costado pegado a un muro: sin tabla por ese lado; su metal arranca en 0 y el hueco de ese módulo gana el grosor de la hoja */
  const { e: eLado, eL, eR } = lados(f), qL = tabla ? eLado - eL : 0, qR = tabla ? eLado - eR : 0;
  /* v39 · grueso REAL de cada pieza forrada: metal + tabla de cada lado (+ placa PVC). Antes era 7 cm fijo y la pieza mide 6.64 */
  const TD = tabla ? c + 2 * eLado : 0.018;
  const SHT = tabla ? c + 2 * ESP + (acabDe(f) === 'pvc' ? ESP_PVC : 0) : TD;   /* entrepaño: cielo abajo (texturizado), metal y tabla arriba (+PVC) */
  /* v39 · al techo no lleva tabla arriba: el metal de la tapa va pegado al techo */
  const alTecho = tabla && !!f.alTecho, eT = tabla ? (alTecho ? 0 : eLado) : 0;
  const col = tabla ? (acabDe(f) !== 'pintura' ? '#c9b79a' : FIN[f.fin] || '#f1efe9') : FIN[f.fin] || '#b48a5a';
  const LP = q.ledPos && q.ledPos.length ? q.ledPos : ['repisas'], has = k => !!q.led && LP.includes(k);
  const xs = tabla && /^(closet|alacena|almacen)$/.test(f.mt) ? xsReales(M, W, TD, qL, qR) : [0];
  if (xs.length === 1) M.forEach(m => xs.push(xs[xs.length - 1] + m.w));
  const add = (tipo, nombre, x0, x1, y0, y1, z0, z1, extra) => { P.push({ id: P.length, tipo, nombre, x0, x1, y0, y1, z0, z1, col: extra && extra.col || col, ...extra }); };
  const led = (x0, x1, y) => { if (!q.led || !has('repisas')) return; add('led', 'Tira LED bajo repisa', x0 + 0.02, x1 - 0.02, y - 0.008, y - 0.002, D - 0.06, D - 0.045, { col: '#ffd27a', ml: x1 - x0 - 0.04 }); };
  if (!/^(closet|alacena|almacen)$/.test(f.mt)) {
    /* melamina: lo hace el proveedor externo; aquí solo el volumen por módulo para verlo */
    const alto = { cocina: 0.9, bano: 0.85, taller: 0.9, ent: 0.5 }[f.mt] || H;
    M.forEach((m, i) => add('ext', (MODN[m.t] || m.t) + ' (proveedor externo)', xs[i] + 0.003, xs[i + 1] - 0.003, 0, Math.min(H, m.t === 'refri' ? 1.8 : alto), 0, D, { col: m.t === 'refri' ? '#b9bec2' : col }));
    if (f.mt === 'cocina' && q.alto) M.forEach((m, i) => { if (!/refri|estufa/.test(m.t)) add('ext', 'Gabinete alto (proveedor externo)', xs[i] + 0.003, xs[i + 1] - 0.003, 1.45, Math.min(H, 2.2), 0, 0.35); });
    if (f.mt === 'ent' && q.panel !== 'no') add('ext', 'Panel de fondo (proveedor externo)', 0, W, 0, Math.min(H, 2.4), -0.03, 0, { col: q.panel === 'lambrin' ? '#6a4429' : col });
    return { P, TD, canal, xs, W, D, H };
  }
  const kick = tabla ? 0 : 0.08;
  /* v34 · en tablaroca el entrepaño va de muro a frente como las patas (antes quedaba 1 cm separado del muro y 2 cm metido del frente) */
  const zE0 = tabla ? 0 : 0.01, zE1 = tabla ? D : D - 0.02;
  /* v39 · en tablaroca la tapa va ENTRE las patas, como un entrepaño más: metal de H − eT − c a H − eT, y su cielo abajo.
     top = cara de abajo del cielo de la tapa (lo más alto que queda libre adentro) */
  const top0 = tabla ? H - eT - c - ESP : H - TD;
  let top = top0;
  if (!tabla) add('tapa', 'Tapa (techo del mueble)', 0, W, H - TD, H, 0, D);
  const PB = q.plAb ? 0.35 : null, PT = q.plAr ? Math.max((PB || 0) + 1.2, top - 0.42) : null, yBase = PB != null ? PB + SHT : kick;
  const llega = [];   /* qué patas llegan hasta la tapa */
  for (let s = 0; s <= M.length; s++) {
    const extremo = s === 0 || s === M.length, vy0 = extremo || PB == null ? 0 : PB, vy1 = extremo || PT == null ? (tabla ? H : H - TD) : PT + SHT;
    llega[s] = extremo || PT == null;
    const cx = Math.min(W - TD / 2, Math.max(TD / 2, xs[s]));
    add('div', s === 0 ? 'Costado izquierdo' : s === M.length ? 'Costado derecho' : 'División ' + s, cx - TD / 2, cx + TD / 2 - (s === 0 ? qL : 0), vy0, vy1, 0, D, { s });
    if (s === M.length) P[P.length - 1].x0 += qR, P[P.length - 1].x1 = W;
  }
  /* v42 · Javier: la tapa se SIENTA encima de las patas (metal sobre metal), no entre ellas colgada de tornillos.
     Un solo marco de la cara de afuera de un costado a la del otro (o hasta el muro si va pegado). Al techo sigue entre las patas. */
  const sobre = tabla && !alTecho;
  if (sobre) add('tapa', 'Tapa (techo del mueble)', eL, W - eR, top0, H, 0, D, { sa: 0, sb: M.length, sobre: true });
  /* v39 · una tapa por cada tramo entre dos patas que llegan arriba (de cara terminada a cara terminada) */
  else if (tabla) {
    const divs = P.filter(p => p.tipo === 'div'), conTapa = divs.filter(p => llega[p.s]), nT = conTapa.length - 1;
    conTapa.slice(0, -1).forEach((pa, j) => { const pb = conTapa[j + 1];
      add('tapa', nT > 1 ? 'Tapa del módulo ' + (pb.s - pa.s === 1 ? pa.s + 1 : (pa.s + 1) + ' a ' + pb.s) : 'Tapa (techo del mueble)', pa.x1, pb.x0, top0, H, 0, D, { mod: pb.s - pa.s === 1 ? pa.s + 1 : null, sa: pa.s, sb: pb.s }); });
  }
  if (PB != null) { add('ent', 'Plancha corrida abajo', TD - qL, W - TD + qR, PB, PB + SHT, zE0, zE1); led(TD - qL, W - TD + qR, PB); }
  if (PT != null) { add('ent', 'Plancha corrida arriba (maletero)', TD - qL, W - TD + qR, PT, PT + SHT, zE0, zE1); top = PT; }
  const shelf = (a, b, y, nom, mod) => { add('ent', nom || 'Entrepaño', a, b, y - SHT / 2, y + SHT / 2, zE0, zE1, { mod }); led(a, b, y - SHT / 2); };
  /* v39 · repisas con los ESPACIOS iguales (antes se igualaban los centros y el primero y el último salían 3–4 cm más altos):
     espacio = (alto libre − n × grueso) ÷ (n + 1). Sin número de repisas, caben las que den un espacio cercano a META_ESP */
  const repartir = (a, b, y0, y1, n, mod) => { if (n <= 0) return; const g = (y1 - y0 - n * SHT) / (n + 1); if (g < 0.05) return;
    for (let k = 1; k <= n; k++) shelf(a, b, y0 + k * g + (k - 1) * SHT + SHT / 2, null, mod); };
  const nDe = (m, span) => m.ns != null ? Math.max(0, Math.round(m.ns)) : Math.max(0, Math.round((span + SHT) / ((f.mt === 'alacena' ? META_ESP_ALACENA : META_ESP) + SHT)) - 1);
  const barra = (a, b, y, mod) => { add('barra', 'Tubo para colgar', a + 0.005, b - 0.005, y - 0.012, y + 0.012, D / 2 - 0.012, D / 2 + 0.012, { col: '#a7b0b5', ml: b - a - 0.01, mod });
    if (has('barra')) add('led', 'Tira LED en barra', a + 0.03, b - 0.03, y + 0.014, y + 0.02, D / 2 - 0.005, D / 2 + 0.005, { col: '#ffd27a', ml: b - a - 0.06 }); };
  /* v39 · el centro del tubo va 6 cm abajo de la cara de abajo del entrepaño (antes 4.5: quedaban 3.3 cm para el gancho) */
  const bajoDe = yc => yc - SHT / 2 - TUBO_BAJO;
  const zapS = (a, b, ya, yb, mod) => { for (let zy = ya + 0.12; zy < yb - 0.08; zy += 0.2) add('zap', 'Repisa inclinada de zapatera', a, b, zy + 0.04, zy + 0.06, 0.04, D - 0.04, { mod }); };
  M.forEach((m, i) => {
    const a = xs[i] + (i === 0 ? TD - qL : TD / 2), b = xs[i + 1] - (i === M.length - 1 ? TD - qR : TD / 2), y0 = yBase, mod = i + 1;
    if (m.t === 'lavabo') {   /* v29 · hueco libre para el vaso y el sifón: sin entrepaños. El lavabo va empotrado en la tapa, con su borde encima */
      const v = moverLav(lavaboPos({ D }, c, eLado, a, b), lavX0(f, W, c, eLado, eL, eR, i, M.length));
      add('ext', 'Lavabo de cerámica (borde)', v.rx0, v.rx1, H, H + LAV.borde, Math.max(0, v.rimB), v.rimF, { col: '#ffffff', mod });
      add('ext', 'Lavabo de cerámica (vaso)', v.cx - LAV.intL / 2 - LAV.gr, v.cx + LAV.intL / 2 + LAV.gr, H - (LAV.alto - LAV.borde), H, v.zb + 0.01, v.zf - 0.01, { col: '#eef0f1', mod });
    }
    else if (m.t === 'colgar') { const ym = top - 0.3; shelf(a, b, ym, 'Entrepaño de arriba (maletero)', mod); barra(a, b, bajoDe(ym), mod); shelf(a, b, y0 + 0.3, 'Repisa baja', mod); }
    else if (m.t === 'largo') { const ry = top - 0.06; let zt = ry - 1.62; barra(a, b, ry, mod); if (zt - y0 >= 0.25) { zapS(a, b, y0, zt, mod); shelf(a, b, zt + SHT / 2, 'Repisa sobre zapatera', mod); } else zt = y0; }
    else if (m.t === 'zapcolg') { const zm = y0 + Math.min(1.0, (top - y0) / 2); zapS(a, b, y0, zm, mod); shelf(a, b, zm + SHT / 2, 'Repisa sobre zapatera', mod); barra(a, b, top - 0.06, mod); }
    else if (m.t === 'colgar2') { const ym = top - 0.3, mid = y0 + (top - y0) / 2; shelf(a, b, ym, 'Entrepaño de arriba (maletero)', mod); barra(a, b, bajoDe(ym), mod); shelf(a, b, mid, 'Entrepaño de en medio', mod); barra(a, b, bajoDe(mid), mod); }
    else if (m.t === 'cajones') { const nc = m.nc || 4, zh = Math.min(top - y0 - 0.3, nc * 0.2);
      for (let k = 0; k < nc; k++) add('ext', 'Cajón (proveedor externo)', a + 0.003, b - 0.003, y0 + zh / nc * k + 0.003, y0 + zh / nc * (k + 1) - 0.003, D - 0.02, D, { col: '#b48a5a', mod });
      shelf(a, b, y0 + zh + SHT / 2, 'Entrepaño sobre cajones', mod); repartir(a, b, y0 + zh + SHT, top, nDe(m, top - y0 - zh - SHT), mod); }
    else if (m.t === 'zapatera') { zapS(a, b, y0, y0 + 1.1, mod); repartir(a, b, y0 + 1.15, top, nDe(m, top - y0 - 1.15), mod); }
    else repartir(a, b, y0, top, nDe(m, top - y0), mod);
    if (has('arriba')) add('led', 'Tira LED arriba', a + 0.02, b - 0.02, top - 0.008, top - 0.002, D - 0.05, D - 0.035, { col: '#ffd27a', ml: b - a - 0.04 });
    if (m.t === 'puertas' || (!f.open && q.pue && q.pue !== 'sin')) add('ext', 'Puertas (proveedor externo)', xs[i] + 0.003, xs[i + 1] - 0.003, kick, H, D, D + 0.018, { col: '#b48a5a', mod });
  });
  if (has('vertical')) for (let s = 0; s <= M.length; s++) {
    const cx = Math.min(W - TD / 2, Math.max(TD / 2, xs[s]));
    [-1, 1].forEach(sd => { const fx = cx + sd * (TD / 2 + 0.004); if (fx < 0.01 || fx > W - 0.01) return; add('led', 'Tira LED vertical', fx - 0.003, fx + 0.003, yBase + 0.05, top - 0.05, D - 0.035, D - 0.02, { col: '#ffd27a', ml: top - yBase - 0.1 }); });
  }
  if (has('zoclo')) add('led', 'Tira LED en zoclo', 0.03, W - 0.03, 0.006, 0.014, D - 0.02, D - 0.008, { col: '#ffd27a', ml: W - 0.06 });
  /* eT: tabla (+ PVC) encima de la tapa; 0 si va al techo. bajo[s]: esa pata termina abajo de la tapa (lavabo a tope de ese lado: la tapa se apoya encima) */
  const n = M.length, bajo = {};
  /* v42 · con la tapa encima, TODAS las patas que llegan arriba terminan abajo del metal de la tapa */
  if (sobre) llega.forEach((l, s) => { if (l) bajo[s] = true; });
  else {
    if (tabla && f.lavaboLado === 'izq' && M[0] && M[0].t === 'lavabo') bajo[0] = true;
    if (tabla && f.lavaboLado === 'der' && M[n - 1] && M[n - 1].t === 'lavabo') bajo[n] = true;
  }
  const G1 = { P, TD, SHT, canal, xs, W, D, H, top, top0, yBase, eL, eR, eT, alTecho, bajo, sobre, llega };
  G1.lavs = lavabosDe(f, G1);
  return G1;
}
/* v39 · dónde va el centro de cada división: los huecos TERMINADOS salen en la misma proporción que los módulos del diseño.
   Con un costado pegado al muro, la tabla que no lleva se reparte entre todos los huecos (antes se la quedaba el módulo de ese lado). */
function xsReales(M, W, TD, qL, qR) {
  const n = M.length; if (!n) return [0, W];
  const base = M.map((m, i) => Math.max(0.01, m.w - (i === 0 ? TD : TD / 2) - (i === n - 1 ? TD : TD / 2)));
  const libre = W - (TD - qL) - (TD - qR) - (n - 1) * TD, suma = base.reduce((s, x) => s + x, 0);
  const xs = [0]; let x = TD - qL;
  base.forEach((h, i) => { x += h * libre / suma; if (i < n - 1) { xs.push(x + TD / 2); x += TD; } });
  xs.push(W);
  return xs;
}

/* ---------- 3 · lista de cortes, plano de corte de hojas y material ---------- */
/* Pieza de tablaroca = bastidor de metal + hoja por las dos caras + tira en el canto del frente con esquinero.
   Las medidas del modelo son TERMINADAS (con tabla). El metal se corta más corto: se le resta la tabla que lo va a tapar.
   Método CLC de armado en serie (bastidores en mesa):
   · Costados y divisiones: bastidor de piso hasta abajo del metal de la tapa (la tapa se apoya metal con metal).
     Fondo del metal = fondo terminado − la tira del frente (y la placa PVC si lleva).
   · Tapa: bastidor encima de los costados; largo = ancho total − la tabla de afuera de cada costado (esa tabla sube hasta arriba).
   · Entrepaños: bastidor del ancho del hueco YA FORRADO menos 3 mm de holgura: entra entre las tablas de las divisiones
     y se atornilla a través de la tabla al poste (tornillo de 1 5/8"). Así las tablas de las divisiones van enteras. */
const ESP = 0.0127;                                        /* grosor de la hoja (tablaroca, RH y permabase: 12.7 mm) */
const ESP_PVC = 0.003;                                     /* placa PVC encima del forro */
/* v34 · lo que ocupa por fuera cada costado: tabla + placa PVC si lleva (antes solo la tabla y el mueble salía 3 mm más ancho por lado) */
const lados = f => { const e = ESP + (acabDe(f) === 'pvc' ? ESP_PVC : 0); return { e, eL: /^(izq|ambos)$/.test(f.pegado) ? 0 : e, eR: /^(der|ambos)$/.test(f.pegado) ? 0 : e }; };
const ALMA = { 4: 0.041, 6: 0.0635, 9: 0.092 };            /* ancho real del canal */
const HOLG = 0.003;                                        /* holgura para que el bastidor entre entre dos tablas */
const cm1 = n => (Math.round(n * 1000) / 10).toLocaleString('es-MX', { maximumFractionDigits: 1 });
/* v29 · Lavabo de cerámica para empotrar (Lux Sany T103, CS-9060E): medidas de la ficha del vendedor, en metros */
const LAV_STD = { L: 0.615, A: 0.47, alto: 0.165, borde: 0.01, intL: 0.44, intA: 0.278, gr: 0.01, frente: 0.077, atras: 0.115, lat: 0.087, nom: 'Lux Sany T103, CS-9060E' };
/* Hueco que se corta en la tapa: el vaso por fuera (interior + 1 cm de cerámica por lado) + 1 cm de holgura por lado; el borde se apoya en la tapa */
const corteDe = L => ({ w: L.intL + 2 * L.gr + 0.02, d: L.intA + 2 * L.gr + 0.02 });
/* v38 · cada mueble puede llevar otro lavabo (ajustes.muebles[k].lavMed, en metros: L, A, alto, intL, intA, frente, nom).
   Lo que no se captura sale en proporción al lavabo de siempre. LAV y CORTE_LAV son los del mueble que se está calculando:
   cada entrada (piezas, ficha, pasos, plano, tarjeta) llama usarLav(f) antes de usarlos. */
let LAV = LAV_STD, CORTE_LAV = corteDe(LAV_STD);
function lavDe(f) {
  const m = f && f.lavMed; if (!m || typeof m !== 'object') return LAV_STD;
  const v = k => (Number(m[k]) > 0 ? Number(m[k]) : null), S = LAV_STD;
  const L = v('L') || S.L, A = v('A') || S.A;
  const intL = Math.min(v('intL') || S.intL * L / S.L, L - 0.04), intA = Math.min(v('intA') || S.intA * A / S.A, A - 0.06);
  const frente = Math.min(v('frente') || (A - intA) * S.frente / (S.frente + S.atras), A - intA - 0.02);
  return { ...S, L, A, intL, intA, alto: v('alto') || S.alto, frente, atras: A - intA - frente, lat: (L - intL) / 2, nom: String(m.nom || '').trim() || 'lavabo de ' + cm1(L) + ' × ' + cm1(A) + ' cm' };
}
function usarLav(f) { LAV = lavDe(f); CORTE_LAV = corteDe(LAV); }
/* Atrás del lavabo va la llave (grifo, orificio de 4 cm) y las llaves de paso. El canal de atrás va pegado al muro: el borde del lavabo empieza después del ancho del canal + esta holgura */
const HOLG_LLAVE = 0.02;
const ALA = 0.032;                                      /* v34 · ala del poste de 4.1 (1¼" = 3.2 cm): lo que ocupa de lado un poste parado. Antes 3.5 y salían travesaños cortos */
/* v39 · espacio libre que se busca entre repisas cuando el módulo no dice cuántas lleva (se reparten iguales) */
const META_ESP = 0.33, META_ESP_ALACENA = 0.30;
/* v39 · del centro del tubo para colgar a la cara de abajo del entrepaño de arriba (deja ~5 cm libres para el gancho) */
const TUBO_BAJO = 0.06;
/* v34 · caras del METAL que encierran el módulo i (de metal a metal), medidas desde la izquierda del mueble */
function carasMetal(G, i) {
  const c = ALMA[G.canal] || 0.041, n = G.xs.length - 1, cxd = s => Math.min(G.W - G.TD / 2, Math.max(G.TD / 2, G.xs[s]));
  return [i === 0 ? (G.eL || 0) + c : cxd(i) + c / 2, i === n - 1 ? G.W - (G.eR || 0) - c : cxd(i + 1) - c / 2];
}
/* v34 · tramos de tabla de una cara de pata dentro del módulo i: van ENTRE las planchas (el forro horizontal se pone primero, de metal a metal) */
function tramosCara(p, G, i, top) {
  const c = ALMA[G.canal] || 0.041, bandas = G.P.filter(e => e.tipo === 'ent' && (e.mod == null || e.mod === i + 1) && e.y0 >= p.y0 - 0.005 && e.y1 <= top + 0.08)
    .map(e => [e.y0, e.y1]).sort((a, b) => a[0] - b[0]);   /* v39 · el entrepaño ya trae su grueso real (con la placa PVC de arriba si lleva) */
  const out = []; let y = p.y0;
  bandas.forEach(([a, b]) => { if (a - y > 0.02) out.push(a - y); y = Math.max(y, b); });
  if (top - y > 0.02) out.push(top - y);
  return out;
}
/* Dónde cae el lavabo en un módulo: centrado en el hueco; el hueco de la tapa queda justo detrás del canal del frente. z desde el muro (0) al frente (D) */
function lavaboPos(G, c, eFr, a, b) {
  const cx = (a + b) / 2, zf = G.D - eFr - c - 0.005, zb = zf - CORTE_LAV.d, rimF = zf + (LAV.frente - LAV.gr - 0.01), rimB = rimF - LAV.A;
  return { cx, x0: cx - CORTE_LAV.w / 2, x1: cx + CORTE_LAV.w / 2, zf, zb, rimF, rimB, hueco: b - a, rx0: cx - LAV.L / 2, rx1: cx + LAV.L / 2,
    minD: LAV.A - (LAV.frente - LAV.gr - 0.01) + 0.005 + eFr + 2 * c + HOLG_LLAVE };
}
/* v38 · lavabo a tope de un lado (ajustes.muebles[k].lavaboLado = 'izq' | 'der'): el hueco se corre a esa orilla.
   El borde de cerámica llega hasta la orilla del mueble si el hueco libra el metal y la tabla del costado (más 5 mm); si no, se queda lo más pegado posible.
   Devuelve dónde empieza el hueco (x0 desde la izquierda) o null si va centrado. */
function lavX0(f, W, c, e, eL, eR, i, n) {
  const izq = f.lavaboLado === 'izq' && i === 0, der = f.lavaboLado === 'der' && i === n - 1;
  if (!izq && !der) return null;
  /* v42 · con la tapa sentada encima: entre la orilla de afuera de la pata y el corte caben dos travesaños (el sentado sobre la pata y el de la orilla del corte) */
  const d = Math.max((izq ? eL : eR) + c + e + 0.005, (LAV.L - CORTE_LAV.w) / 2, esTabla(f) && !f.alTecho ? (izq ? eL : eR) + 2 * ALA + 0.003 : 0);
  return izq ? d : W - d - CORTE_LAV.w;
}
/* v42 · muro del costado chueco: la tira del canto y la tabla de arriba del lado pegado salen esto más anchas (lo que se sale el muro + 5 mm)
   y en la obra se rayan con el muro y se recortan. Hasta 3 mm no hace falta: lo cierra el sellador */
const escribeMuro = f => f && f.costado > 0.003 ? f.costado + 0.005 : 0;
const moverLav = (v, x0) => { if (x0 == null) return v; const dx = x0 - v.x0; v.cx += dx; v.x0 += dx; v.x1 += dx; v.rx0 += dx; v.rx1 += dx; return v; };
/* v38 · con el lavabo a un lado, su módulo toma solo lo que pide (el hueco + 5 mm + la tabla de la división nueva) y todo lo que sobra queda junto,
   del otro lado, como un módulo de repisas. Si lo que sobra no alcanza para un hueco útil (10 cm terminados), se queda un solo módulo con el lavabo corrido. */
function modsLavaboLado(f) {
  usarLav(f);
  const M = f.mods || [], j = M.findIndex(m => m.t === 'lavabo'), izq = f.lavaboLado === 'izq';
  if (j < 0 || (izq ? j !== 0 : j !== M.length - 1)) return M;
  const q = f.q || {}, canal = ALMA[q.canal] ? q.canal : 4, c = ALMA[canal], { e, eL, eR } = lados(f);
  const d = Math.max((izq ? eL : eR) + c + e + 0.005, (LAV.L - CORTE_LAV.w) / 2, esTabla(f) && !f.alTecho ? (izq ? eL : eR) + 2 * ALA + 0.003 : 0);
  const wLav = d + CORTE_LAV.w + 0.005 + e + c / 2;                       /* hasta el centro de la división nueva */
  const resto = f.w - wLav, huecoResto = resto - c / 2 - c - (izq ? eR : eL) - 2 * e;
  if (huecoResto < 0.10) return M;
  const otros = M.filter((m, x) => x !== j), sum = otros.reduce((s, m) => s + m.w, 0);
  const lado = otros.length ? otros.map(m => ({ ...m, w: m.w * resto / sum })) : [{ t: 'repisas', w: resto, ns: 1 }];
  return izq ? [{ ...M[j], w: wLav }, ...lado] : [...lado, { ...M[j], w: wLav }];
}
/* Medidas que pide el lavabo (el mueble se hace a su medida): fondo = holgura de llaves + canal atrás + borde del lavabo + canal y tabla del frente;
   hueco del módulo = corte + 1 cm por lado; el borde (61.5) debe caber en el ancho. Devuelve lo que se aplica solo cuando no hay medida puesta por el cliente */
function lavaboAjuste(f0, nLav) {
  usarLav(f0);
  const M = f0.mods || [], j = nLav - 1; if (!M[j]) return null;
  const q = f0.q || {}, canal = ALMA[q.canal] ? q.canal : 4, TD = CANALES[canal][1], c = ALMA[canal], eFr = ESP + (acabDe(f0) === 'pvc' ? ESP_PVC : 0), n = M.length;
  const wj = CORTE_LAV.w + 0.03 + (n === 1 ? 2 * TD : j === 0 || j === n - 1 ? 1.5 * TD : TD);
  const D = lavaboPos({ D: 1 }, c, eFr, 0, 0).minD, r = x => Math.ceil(x * 200 - 1e-6) / 200;
  const W = r(Math.max(f0.w, wj + (n - 1) * (0.2 + 1.5 * TD), LAV.L + 0.03));
  return { wj, W, d: Math.max(r(D), f0.d), minD: D, hueco: wj - (n === 1 ? 2 * TD : j === 0 || j === n - 1 ? 1.5 * TD : TD) };
}
function lavabosDe(f, G) {
  usarLav(f);
  const c = ALMA[G.canal] || 0.041, eFr = ESP + (acabDe(f) === 'pvc' ? ESP_PVC : 0), M = f.mods || [], out = [];
  M.forEach((m, i) => {
    if (m.t !== 'lavabo') return;
    const a = G.xs[i] + (i === 0 ? G.TD - ESP + G.eL : G.TD / 2), b = G.xs[i + 1] - (i === M.length - 1 ? G.TD - ESP + G.eR : G.TD / 2), v = lavaboPos(G, c, eFr, a, b);
    /* hueco real: de metal a metal (como se traza) menos la tabla (y la placa PVC) de cada lado */
    const cxd = s => Math.min(G.W - G.TD / 2, Math.max(G.TD / 2, G.xs[s]));
    const mIzq = i === 0 ? G.eL + c : cxd(i) + c / 2, mDer = i === M.length - 1 ? G.W - G.eR - c : cxd(i + 1) - c / 2;
    v.metalGap = mDer - mIzq; v.huecoReal = v.metalGap - 2 * eFr; v.hueco = v.huecoReal;
    const dx = (mIzq + mDer) / 2 - v.cx; v.cx += dx; v.x0 += dx; v.x1 += dx; v.rx0 += dx; v.rx1 += dx;   /* centrado en el hueco real, no en el nominal */
    const xL = lavX0(f, G.W, c, eFr, G.eL, G.eR, i, M.length); moverLav(v, xL); v.lado = xL == null ? '' : f.lavaboLado;
    const av = [];
    if (xL != null && (v.x0 < mIzq + eFr - 0.0005 || v.x1 > mDer - eFr + 0.0005)) av.push('El hueco del lavabo (' + cm1(v.x0) + ' a ' + cm1(v.x1) + ' cm) pega con el metal o la tabla del módulo (libre de ' + cm1(mIzq + eFr) + ' a ' + cm1(mDer - eFr) + ' cm). Haz el mueble más ancho.');
    if (v.rimB < c + HOLG_LLAVE - 0.0005) av.push('El borde del lavabo quedaría a ' + cm1(Math.max(0, v.rimB)) + ' cm del muro: el canal de atrás ocupa ' + cm1(c) + ' cm y la llave necesita ' + cm1(HOLG_LLAVE) + ' cm de holgura (mínimo ' + cm1(c + HOLG_LLAVE) + ' cm). El fondo mínimo del mueble es ' + cm1(v.minD) + ' cm y tiene ' + cm1(G.D) + ' cm.');
    if (xL == null && v.huecoReal < CORTE_LAV.w + 0.01) av.push('El hueco terminado del módulo mide ' + cm1(v.huecoReal) + ' cm (de metal a metal ' + cm1(v.metalGap) + ' menos la tabla de cada lado) y el vaso del lavabo necesita ' + cm1(CORTE_LAV.w + 0.01) + ' cm.');
    if (v.rx0 < (xL != null && v.lado === 'izq' ? -0.0005 : 0.005) || v.rx1 > G.W - (xL != null && v.lado === 'der' ? -0.0005 : 0.005)) av.push('El borde del lavabo (' + cm1(LAV.L) + ' cm) se sale del mueble: queda de ' + cm1(v.rx0) + ' a ' + cm1(v.rx1) + ' cm y el mueble mide ' + cm1(G.W) + ' cm de ancho. Centra el módulo del lavabo o haz el mueble más ancho.');
    out.push({ mod: i + 1, ...v, av });
  });
  return out;
}
/* Entrepaños y repisas que se atornillan a una división o costado: a esa altura el bastidor lleva un poste acostado (travesaño de apoyo).
   Si no lo lleva, al tapar la división no hay metal donde agarrar el entrepaño. Centro del poste = centro del metal del entrepaño.
   v39 · también el tubo para colgar: su soporte se atornilla a la pata, así que la pata lleva travesaño a la altura del tubo (r.tubos).
   La tapa NO necesita travesaño de apoyo: su punta se atornilla al canal de arriba de la pata, que queda a su misma altura. */
function apoyosDe(p, G, c) {
  const ys = [], tubos = [], comp = [], pon = y => { if (!ys.some(z => Math.abs(z - y) < 0.005)) ys.push(y); };
  G.P.filter(s => (s.tipo === 'ent' || s.tipo === 'zap') && s.y0 >= p.y0 - 0.005 && s.y1 <= p.y1 + 0.005 && (Math.abs(s.x0 - p.x1) < 0.005 || Math.abs(s.x1 - p.x0) < 0.005))
    .forEach(s => pon(s.tipo === 'zap' ? (s.y0 + s.y1) / 2 : s.y0 + ESP + c / 2));
  /* dos repisas de módulos vecinos a casi la misma altura chocarían: un solo travesaño (tiene un ala hacia cada hueco) a la mitad sirve a las dos */
  ys.sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) if (ys[i] - ys[i - 1] < ALA) { ys[i - 1] = (ys[i - 1] + ys[i]) / 2; ys.splice(i, 1); i--; }
  G.P.filter(s => s.tipo === 'barra' && s.mod && (p.s === s.mod - 1 || p.s === s.mod) && s.y0 >= p.y0 && s.y1 <= p.y1)
    .forEach(s => { const y = (s.y0 + s.y1) / 2, ya = ys.find(z => Math.abs(z - y) < ALA);
      /* si ya hay un travesaño (de la repisa del módulo de al lado) a menos de un ala, chocarían: el soporte del tubo se atornilla a ese */
      if (ya != null) { tubos.push(ya); comp.push(ya); } else { pon(y); tubos.push(y); } });
  const r = ys.sort((a, b) => a - b); r.tubos = tubos; r.comp = comp;
  return r;
}
const cxdDe = (G, s) => Math.min(G.W - G.TD / 2, Math.max(G.TD / 2, G.xs[s]));
function bastidor(p, G, f) {
  const TD = G.TD, c = ALMA[G.canal] || 0.041, pvc = acabDe(f) === 'pvc', eFr = ESP + (pvc ? ESP_PVC : 0);
  const h = p.y1 - p.y0, d = p.z1 - p.z0, dm = d - eFr, n = G.xs.length - 1;
  const ext = p.tipo === 'div' && /Costado/.test(p.nombre), alMuro = ext && (/izquierdo/.test(p.nombre) ? G.eL : G.eR) === 0;
  if (p.tipo === 'div') {                        /* pata (costado o división): canal arriba y abajo, postes al frente, atrás y a cada 61 cm */
    /* v39 · la pata que llega arriba sube hasta ABAJO de la tabla de arriba (o hasta el techo): la tapa entra entre las patas, como un entrepaño.
       Si el lavabo va a tope de ese lado, ese costado termina abajo del metal de la tapa y la tapa se apoya encima */
    const aTapa = Math.abs(p.y1 - G.H) < 0.005, bajo = aTapa && G.bajo && G.bajo[p.s];
    const hm = aTapa ? G.H - G.eT - (bajo ? c : 0) : h;
    const nPost = 2 + Math.max(0, Math.ceil(dm / 0.61) - 1), lp = hm - 0.01;
    const ap0 = apoyosDe(p, G, c), apoyos = ap0.filter(y => y + ALA / 2 <= p.y0 + hm - 0.03), lApoyo = Math.max(0.05, (dm - nPost * ALA) / (nPost - 1)), nApoyo = apoyos.length * (nPost - 1);
    apoyos.tubos = ap0.tubos; apoyos.comp = ap0.comp;
    /* v34 · forro DESPUÉS de todo el metal: por dentro, la tabla va en tramos entre el cielo de la tapa y cada plancha */
    /* v42 · con la tapa encima, lo vertical se forra primero: la tabla de adentro sube hasta el metal de la tapa y el cielo va entre tablas */
    const top = aTapa ? G.H - G.eT - c - (G.sobre ? 0 : ESP) : p.y1, s = p.s != null ? p.s : 0, caras = [];
    /* v40 · piso desnivelado (más de 3 mm): lo que toca el piso se corta más largo (desnivel + 1 cm) y se recorta en sitio a la forma del piso.
       Así no queda rendija ni se ven las calzas del lado bajo */
    const pisoX = p.y0 < 0.005 && f.desnivel > SEMAFORO.piso.v ? f.desnivel + 0.01 : 0, mas = pisoX ? ' (+' + cm1(pisoX) + ' cm para recortar al piso)' : '';
    if (ext && !alMuro) caras.push([G.H + pisoX, dm, 'cara de afuera, entera de piso a ' + cm(G.H) + ' cm' + mas]);
    [s - 1, s].filter(i => i >= 0 && i < n).forEach(i => {
      const tr = tramosCara(p, G, i, top), lado = n === 0 ? '' : i < s ? 'lado izq.' : 'lado der.';
      const alPiso = pisoX && !G.P.some(e => e.tipo === 'ent' && (e.mod == null || e.mod === i + 1) && e.y0 <= p.y0 + 0.02);
      tr.forEach((hh, j) => caras.push([hh + (j === 0 && alPiso ? pisoX : 0), dm, (ext ? 'cara de adentro' : lado) + (tr.length > 1 ? ' tramo ' + (j + 1) + ' de abajo' : '') + (j === 0 && alPiso ? mas : '')]));
    });
    /* v39 · canto con el grueso REAL: metal + tabla de cada lado (pegado al muro: metal + una tabla). Esquinero solo en las orillas que se ven */
    const escM = alMuro ? escribeMuro(f) : 0;
    return { canal: 2 * dm, poste: nPost * lp + nApoyo * lApoyo, nPost, nCanal: 2, lCanal: dm, lPoste: lp, hm, dm, apoyos, nApoyo, lApoyo, bajo,
      caras, canto: [(aTapa ? G.H : h) + pisoX, c + (alMuro ? 1 : 2) * ESP + escM, alMuro ? 1 : 2], pisoX, escM, ext: ext && !alMuro, alMuro };
  }
  /* v42 · tapa SENTADA encima de las patas (Javier): de la cara de afuera de un costado a la del otro.
     Travesaños: 1) a cada lado del corte del lavabo; 2) uno sentado sobre cada pata, al ras de su cara de adentro
     (división: al centro), y se atornilla hacia abajo; 3) junto a cada cara de pata, separado el grueso de la tabla
     (la tabla de la pata se pone primero y sube hasta la tapa), para atornillar la orilla del cielo; 4) a cada 61 cm. */
  if (p.tipo === 'tapa' && p.sobre) {
    const fa = G.eL, Lm = G.W - G.eR - G.eL, R = x => x - fa, patas = [];
    for (let s = 0; s <= n; s++) if (G.llega && G.llega[s]) patas.push(s === 0 ? [G.eL, G.eL + c, 'izq'] : s === n ? [G.W - G.eR - c, G.W - G.eR, 'der'] : [cxdDe(G, s) - c / 2, cxdDe(G, s) + c / 2, 'div']);
    const lavs = lavabosDe(f, G), huecos = lavs.map(v => [R(v.x0), R(v.x1)]), T = [];
    const choca = x => x < -1e-6 || x > Lm - ALA + 1e-6 || T.some(t => Math.abs(t.x - x) < ALA - 1e-6) || huecos.some(([a, b]) => x + ALA > a + 1e-6 && x < b - 1e-6);
    huecos.forEach(([a, b]) => T.push({ x: Math.max(0, a - ALA), k: 'lav' }, { x: Math.min(Lm - ALA, b), k: 'lav' }));
    /* si choca con el del lavabo, se corre dentro de la pata (sigue sentado sobre ella) */
    patas.forEach(([m0, m1, t]) => { const lo = R(m0), hi = R(m1) - ALA, pref = t === 'izq' ? hi : t === 'der' ? lo : (lo + hi) / 2;
      const x = [pref, lo, hi].find(z => !choca(z)); if (x != null) T.push({ x, k: 'pata' }); });
    /* el del cielo: si choca con el del lavabo, ese mismo agarra el cielo (lavabo a ras del muro, decisión de Javier) */
    const cielos = [];
    for (let j = 0; j < patas.length - 1; j++) {
      const a = patas[j][1], b = patas[j + 1][0]; cielos.push([a + ESP, b - ESP]);
      [R(a + ESP), R(b - ESP) - ALA].forEach((x, lado) => {
        if (!choca(x)) { T.push({ x, k: 'cielo' }); return; }
        /* v42 · si el del borde del corte le queda a menos de un ala pero NO alcanza la orilla del cielo, se corre hasta ella
           (se aleja del corte, nunca entra en él): así un solo travesaño agarra el corte y el cielo */
        const u = T.find(t => t.k === 'lav' && Math.abs(t.x - x) < ALA - 1e-6);
        if (u && (lado === 0 ? u.x > x + 1e-6 : u.x < x - 1e-6) && !T.some(t => t !== u && Math.abs(t.x - x) < ALA - 1e-6)) u.x = x;
      });
    }
    T.sort((u, w) => u.x - w.x);
    const trav = [], travK = [];
    T.forEach((u, i) => {
      trav.push(u.x); travK.push(u.k);
      const t = T[i + 1]; if (!t) return;
      const g0 = u.x + ALA, gap = t.x - g0;
      if (huecos.some(hh => g0 >= hh[0] - 0.001 && t.x <= hh[1] + 0.001)) return;
      const k = Math.max(0, Math.ceil(gap / 0.61) - 1);
      for (let j = 1; j <= k; j++) { trav.push(g0 + gap * j / (k + 1) - ALA / 2); travK.push('medio'); }
    });
    const ord = trav.map((x, i) => i).sort((i, j) => trav[i] - trav[j]), lt = dm - 0.01, cantoH = c + 2 * ESP;
    const cantos = cielos.map(([a, b]) => [b - a + 2 * ESP - 2 * eFr, cantoH, 2]);
    return { canal: 2 * Lm, poste: trav.length * lt, nPost: trav.length, nCanal: 2, lCanal: Lm, lPoste: lt, Lm, dm, trav: ord.map(i => trav[i]), travK: ord.map(i => travK[i]), lavs, fa, sobre: true,
      caras: cielos.map(([a, b], j) => [b - a, dm, 'cielo (abajo)' + (cielos.length > 1 ? ', hueco ' + (j + 1) : '') + ', entre las tablas de las patas']),
      canto: [cantos.reduce((s, x) => s + x[0], 0), cantoH, 2], cantos, ext: false };
  }
  let Lm, carasL, fa, trav = null, lavs = [];
  if (p.tipo === 'tapa') {
    /* v39 · tapa ENTRE las patas, de metal a metal, como un entrepaño (antes iba encima y su unión con las patas no existía).
       Su travesaño de cada punta queda lado a lado con el canal de arriba de la pata y ahí se atornilla. Con lavabo a tope,
       del lado del lavabo la tapa pasa ENCIMA de ese costado (G.bajo) y su travesaño se apoya sobre él. */
    const sa = p.sa, sb = p.sb, bI = G.bajo && G.bajo[sa], bD = G.bajo && G.bajo[sb];
    const ma = sa === 0 ? G.eL + c : cxdDe(G, sa) + c / 2, mb = sb === n ? G.W - G.eR - c : cxdDe(G, sb) - c / 2;
    fa = bI ? ma - c : ma + HOLG / 2;
    const fb = bD ? mb + c : mb - HOLG / 2;
    Lm = fb - fa; carasL = mb - ma;
    lavs = lavabosDe(f, G).filter(v => v.x0 >= fa - 0.001 && v.x1 <= fb + 0.001);
    const fijos = [{ x: 0, k: 0 }, { x: Lm - ALA, k: 0 }], huecos = [];
    lavs.forEach(v => { const a0 = v.x0 - fa, a1 = v.x1 - fa; fijos.push({ x: Math.max(0, a0 - ALA), k: 1 }, { x: Math.min(Lm - ALA, a1), k: 1 }); huecos.push([a0, a1]); });
    fijos.sort((u, w) => u.x - w.x);
    /* v38 · si el travesaño de la punta choca con el del borde del hueco, se queda el del hueco: así el corte nunca pega con metal */
    /* del lado donde la tapa pasa encima del costado (lavabo a tope), el travesaño de la punta sobra si el del hueco le queda a menos de dos alas */
    const choca = (u, w) => Math.abs(w.x - u.x) < ((bI && (u.x === 0 || w.x === 0)) || (bD && (u.x === Lm - ALA || w.x === Lm - ALA)) ? 2 * ALA : ALA);
    const lim = []; fijos.forEach(u => { const o = lim.find(w => choca(u, w)); if (!o) lim.push(u); else if (u.k > o.k) Object.assign(o, u); });
    lim.sort((u, w) => u.x - w.x); trav = [];
    lim.forEach((u, i) => {
      trav.push(u.x);
      const t = lim[i + 1]; if (!t) return;
      const g0 = u.x + ALA, gap = t.x - g0;
      if (huecos.some(hh => g0 >= hh[0] - 0.001 && t.x <= hh[1] + 0.001)) return;
      const k = Math.max(0, Math.ceil(gap / 0.61) - 1);
      for (let j = 1; j <= k; j++) trav.push(g0 + gap * j / (k + 1) - ALA / 2);
    });
    trav.sort((u, w) => u - w);
  } else {   /* v34 · entrepaño de metal a metal (entre los metales de las patas), no entre tablas: se ancla metal con metal */
    const [ma, mb] = p.mod ? carasMetal(G, p.mod - 1) : carasMetal({ ...G, xs: [G.xs[0], G.xs[n]] }, 0);
    fa = ma + HOLG / 2; Lm = mb - ma - HOLG; carasL = mb - ma;
  }
  const nTrav = trav ? trav.length : 2 + Math.max(0, Math.ceil(Lm / 0.61) - 1);
  const lt = dm - 0.01; /* horizontal: escalera de 2 canales y travesaños de poste */
  /* canto del frente: del ancho del hueco terminado. Tapa: cielo + metal + tabla de arriba (al techo, sin tabla y sin esquinero arriba) */
  const cantoH = p.tipo === 'tapa' ? c + ESP + (G.alTecho ? 0 : ESP) : c + 2 * ESP;
  return { canal: 2 * Lm, poste: nTrav * lt, nPost: nTrav, nCanal: 2, lCanal: Lm, lPoste: lt, Lm, dm, trav, lavs, fa,
    caras: p.tipo === 'tapa' ? [[carasL, dm, 'cielo (abajo)']] : [[carasL, dm, 'arriba'], [carasL, dm, 'cielo (abajo)']], canto: [carasL - 2 * eFr, cantoH, p.tipo === 'tapa' && G.alTecho ? 1 : 2], ext: false };
}
/* Acomoda las tiras en hojas de 1.22 × 2.44 por columnas (cortes rectos de lado a lado) */
function planoCorte(tiras) {
  const piezas = [];
  tiras.forEach(t => {
    let l = Math.max(t.a, t.b), w = Math.min(t.a, t.b);
    if (w > HOJA.w) { const tmp = l; l = w; w = tmp; }       /* nunca pasa en muebles; por si acaso */
    while (l > HOJA.l + 0.001) { piezas.push({ l: HOJA.l, w, n: t.n, emp: 0 }); l -= HOJA.l; }   /* más larga que la hoja: va en dos con empalme */
    if (l > 0.02) piezas.push({ l, w, n: t.n, emp: l < Math.max(t.a, t.b) - 0.001 ? 1 : 0 });
  });
  piezas.sort((a, b) => b.l - a.l || b.w - a.w);
  const hojas = [];
  piezas.forEach(p => {
    let ok = false;
    for (const h of hojas) {
      for (const c of h.cols) if (c.w >= p.w - 0.0005 && c.w - p.w < 0.06 && HOJA.l - c.y >= p.l - 0.0005) { c.items.push({ ...p, x: c.x, y: c.y }); c.y += p.l; ok = true; break; }
      if (ok) break;
      if (HOJA.w - h.x >= p.w - 0.0005) { h.cols.push({ x: h.x, w: p.w, y: p.l, items: [{ ...p, x: h.x, y: 0 }] }); h.x += p.w; ok = true; break; }
    }
    if (!ok) hojas.push({ x: p.w, cols: [{ x: 0, w: p.w, y: p.l, items: [{ ...p, x: 0, y: 0 }] }] });
  });
  return hojas.map(h => h.cols.flatMap(c => c.items));
}
/* v49 · placa PVC siguiendo la veta (Javier, 11 dic 2026). La placa se corta en tiras a lo largo con la cortadora de tiras
   (la de tablaroca) y cada tira se corta en piezas, una tras otra. La veta corre a lo largo de la tira, así que:
   - lo vertical (costados, fondos, muros) va con la veta hacia arriba; lo horizontal (planchas), a lo largo del mueble;
   - cadenas: piezas que se ven juntas salen de la MISMA tira, en orden. Primero la cara de afuera del costado y, de lo
     que sobra de esa tira, la plancha: así la veta sube por el costado y sigue en la plancha.
   Cada pieza lleva su número (1, 2, 3…) en el orden de corte, para escribirlo en el plástico y saber dónde va.
   t.v = lo que mide la pieza en el sentido de la veta (si no viene, el lado largo). Cada tira gasta su ancho + 2 mm. */
function planoVeta(tiras, cadenas) {
  const K = CORTADOR.extra, TOL = 0.06;
  const pz = t => {
    let l = t.v != null ? t.v : Math.max(t.a, t.b), w = t.v != null ? (Math.abs(t.a - t.v) < 1e-9 ? t.b : t.a) : Math.min(t.a, t.b);
    const L0 = l, out = [];
    /* más ancha que la placa (un fondo de más de 1.22): va en columnas de 1.22 y el resto, como un muro, con la veta igual */
    for (let r = w; r > 0.02; r -= HOJA.w) {
      const ww = Math.min(HOJA.w, r), uni = r > HOJA.w + 0.0005 || ww < w - 0.001;
      let ll = L0;
      while (ll > HOJA.l + 0.001) { out.push({ l: HOJA.l, w: ww, n: t.n, emp: 0 }); ll -= HOJA.l; }
      if (ll > 0.02) out.push({ l: ll, w: ww, n: t.n, emp: ll < L0 - 0.001 || uni ? 1 : 0 });
    }
    return out;
  };
  const gasto = w => (w >= HOJA.w - 0.001 ? HOJA.w : w + K);
  const hojas = [];
  const abrir = w => {
    let h = hojas.find(x => HOJA.w - x.x >= gasto(w) - 0.0005);
    if (!h) { h = { x: 0, cols: [] }; hojas.push(h); }
    const c = { x: h.x, w, y: 0, items: [] }; h.cols.push(c); h.x += gasto(w); return c;
  };
  const poner = (c, p, cad) => { c.items.push({ ...p, x: c.x, y: c.y, cad: cad || 0 }); c.y += p.l; };
  const usadas = new Set();
  (cadenas || []).forEach((cad, ci) => {
    const ps = cad.flatMap(t => { usadas.add(t); return pz(t); });
    if (!ps.length) return;
    const w = Math.max(...ps.map(p => p.w));
    let c = abrir(w);
    ps.forEach(p => { if (HOJA.l - c.y < p.l - 0.0005) c = abrir(w); poner(c, p, ci + 1); });
  });
  const resto = tiras.filter(t => !usadas.has(t)).flatMap(pz).sort((a, b) => b.l - a.l || b.w - a.w);
  resto.forEach(p => {
    let c = null;
    for (const h of hojas) { c = h.cols.find(k => k.w >= p.w - 0.0005 && k.w - p.w < TOL && HOJA.l - k.y >= p.l - 0.0005); if (c) break; }
    poner(c || abrir(p.w), p);
  });
  /* número de corte: en cada placa, primero las tiras angostas desde la orilla (la ancha, > 61 cm, es la que queda); en cada tira, de un extremo al otro */
  let num = 0;
  return hojas.map(h => {
    const cols = h.cols.slice().sort((a, b) => ((a.w + K > CORTADOR.max) - (b.w + K > CORTADOR.max)) || a.x - b.x);
    return cols.flatMap((c, ti) => c.items.map(it => ({ ...it, num: ++num, tira: ti + 1, tw: c.w })));
  });
}
/* v49 · pasos de la cortadora de tiras para UNA placa del acomodo (sale de planoVeta): igual que en la tablaroca */
function cortesPlaca(items) {
  const K = CORTADOR.extra, tiras = [];
  items.forEach(it => { let t = tiras.find(x => x.tira === it.tira); if (!t) { t = { tira: it.tira, w: it.tw, items: [] }; tiras.push(t); } t.items.push(it); });
  tiras.sort((a, b) => a.tira - b.tira);
  const pasos = []; let resta = HOJA.w;
  tiras.forEach(t => {
    const nums = t.items.map(it => it.num).join(', ');
    const ancha = t.w + K > CORTADOR.max + 0.0005;
    if (t.w >= HOJA.w - 0.001) pasos.push('Placa entera a lo ancho (' + cm1(HOJA.w) + ' cm): no lleva tira. Corta de un extremo las piezas ' + nums + '.');
    else if (!ancha) { pasos.push('Cortadora en ' + cm1(t.w + K) + ' cm → tira de ' + cm1(t.w) + ' cm. Córtala de un extremo al otro: piezas ' + nums + '.'); resta -= t.w; }
    else {
      /* regla de Javier: más de 61 → cortadora en (lo que queda − la tira) + 2 mm; lo que queda es la tira exacta */
      const sobra = resta - t.w;
      if (sobra > 0.004) pasos.push('Cortadora en ' + cm1(sobra + K) + ' cm (' + cm1(resta) + ' − ' + cm1(t.w) + ' + 0.2 de la máquina) → esa tira sale de sobra (guárdala).');
      pasos.push('Lo que queda es la tira de ' + cm1(t.w) + ' cm. Córtala de un extremo al otro: piezas ' + nums + '.');
      resta = 0;
    }
  });
  if (resta > 0.02 && resta < HOJA.w - 0.001) pasos.push('Sobra una tira de ' + cm1(resta) + ' cm: guárdala para remates.');
  return pasos;
}
function cadenasVeta(T) {
  const planchas = T.filter(t => t.k === 'plancha').sort((a, b) => b.y - a.y), usadas = new Set();
  return T.filter(t => t.k === 'fuera').map(c => {
    const wc = c.b, resta = HOJA.l - c.v - CORTADOR.extra;
    const p = planchas.find(x => !usadas.has(x) && x.v <= resta + 0.0005 && x.b <= wc + 0.0005 && wc - x.b < 0.06);
    if (p) usadas.add(p);
    return p ? [c, p] : [c];
  });
}
function fichaDe(f) {
  usarLav(f);
  const G = piezasDe(f), q = f.q || {}, TD = G.TD, clc = esTabla(f);
  const grupos = {}, tiras = [];
  let canal = 0, poste = 0, nPost = 0, esq = 0, m2 = 0, nPiezas = 0, m2Pvc = 0, m2Tex = 0;
  const acab = acabDe(f), pvc = clc && acab === 'pvc', tirasPvc = [];
  const aPvc = (a, b, n, o) => { if (!pvc) return; tirasPvc.push({ a, b, n, v: a, ...(o || {}) }); m2Pvc += a * b; };   /* v49 · v = a: el primer lado va en el sentido de la veta */
  /* etiqueta de cada pieza para marcarla con plumón: C1 y C2 costados, D1… divisiones, T tapa, E1… entrepaños, Z1… zapatera */
  const metal = [], cuenta = { D: 0, E: 0, Z: 0, T: 0 }, nTapas = G.P.filter(p => p.tipo === 'tapa').length;
  const etiqueta = p => p.tipo === 'tapa' ? 'T' + (nTapas > 1 ? ++cuenta.T : '') :p.tipo === 'div' ? (/izquierdo/.test(p.nombre) ? 'C1' : /derecho/.test(p.nombre) ? 'C2' : 'D' + (++cuenta.D)) : p.tipo === 'zap' ? 'Z' + (++cuenta.Z) : 'E' + (++cuenta.E);
  G.P.forEach(p => {
    if (!clc || !/^(tapa|div|ent|zap)$/.test(p.tipo)) return;
    const b = bastidor(p, G, f), L = p.tipo === 'div' ? p.y1 - p.y0 : p.x1 - p.x0, d = p.z1 - p.z0, et = etiqueta(p);
    p.et = et;
    metal.push({ et, id: p.id, nombre: p.nombre, tipo: p.tipo, mod: p.mod, b, L, d, p });
    const k = p.nombre.replace(/ \d+$/, '').replace(/izquierdo|derecho/, 'izq./der.') + '|' + cm1(b.lCanal) + '|' + cm1(b.lPoste) + '|' + cm(L) + '|' + (b.apoyos || []).map(cm1).join(',') + '|' + (b.trav || []).map(cm1).join(',');
    if (!grupos[k]) grupos[k] = { nombre: p.tipo === 'div' ? (/Costado/.test(p.nombre) ? 'Costado' : 'División') : p.nombre, L, d, n: 0, canal: b.canal, poste: b.poste, nPost: b.nPost, b, ids: [], ets: [], vert: p.tipo === 'div' };
    grupos[k].n++; grupos[k].ids.push(p.id); grupos[k].ets.push(et);
    canal += b.canal; poste += b.poste; nPost += b.nPost + (b.nApoyo || 0); nPiezas++; esq += (b.canto[2] || 2) * b.canto[0];
    b.caras.forEach(c => {
      const cara = c[2] ? ' (' + c[2] + ')' : '';
      tiras.push({ a: c[0], b: c[1], n: et + ' ' + p.nombre + cara }); m2 += c[0] * c[1];
      if (pvc && /cielo/.test(c[2])) m2Tex += c[0] * c[1];   /* cara de abajo = cielo: texturizado */
      else aPvc(c[0], c[1], et + ' ' + p.nombre + cara, /cara de afuera/.test(c[2] || '') ? { k: 'fuera' } : c[2] === 'arriba' ? { k: 'plancha', y: p.y1 } : null);
    });
    (b.cantos || [b.canto]).forEach((cn, j, A) => tiras.push({ a: cn[0], b: cn[1], n: et + ' canto' + (A.length > 1 ? ' ' + (j + 1) : '') + (b.escM ? ' (+' + cm1(b.escM) + ' cm de ancho para recortar al muro)' : '') })); m2 += b.canto[0] * b.canto[1];
    aPvc(b.canto[0], b.canto[1] + (pvc ? (b.canto[2] || 2) * ESP_PVC : 0), et + ' ' + p.nombre + ' (canto)');
  });
  /* v39 · tabla de arriba: UNA pieza encima de todas las patas y tapas (entre las tablas de afuera de los costados, o hasta el muro si va pegado).
     Al techo no lleva: el metal va pegado al techo */
  if (clc && !G.alTecho) {
    const escT = (f.pegado === 'ambos' ? 2 : f.pegado ? 1 : 0) * escribeMuro(f), w = G.W - G.eL - G.eR + escT, dm = G.D - ESP - (pvc ? ESP_PVC : 0);
    tiras.push({ a: w, b: dm, n: 'T tabla de arriba (entera)' + (escT ? ' (+' + cm1(escT) + ' cm para recortar al muro del costado)' : '') }); m2 += w * dm; aPvc(w, dm, 'T tabla de arriba', { k: 'plancha', y: 99 });
  }
  /* metal en serie: todas las piezas iguales se cortan juntas */
  const serie = [];
  metal.forEach(x => [['Canal', x.b.nCanal, x.b.lCanal], ['Poste', x.b.nPost, x.b.lPoste], ['Poste', x.b.nApoyo || 0, x.b.lApoyo]].forEach(([mt, n, l]) => {
    if (!n) return;
    const k = mt + '|' + cm1(l); let s = serie.find(z => z.k === k);
    if (!s) { s = { k, mt, l, n: 0, ets: [] }; serie.push(s); }
    s.n += n; if (!s.ets.includes(x.et)) s.ets.push(x.et);
  }));
  serie.sort((a, b) => (a.mt === b.mt ? b.l - a.l : a.mt === 'Canal' ? -1 : 1));
  /* interiores: el fondo de cada hueco (el muro de atrás) también lleva placa */
  if (pvc) (f.mods || []).forEach((m, i) => { const w = carasMetal(G, i)[1] - carasMetal(G, i)[0] - 2 * (ESP + ESP_PVC), h = (G.top || G.H - TD) - (G.yBase || 0); if (w > 0.05 && h > 0.05) aPvc(w, h, 'Fondo módulo ' + (i + 1), { v: h }); });
  /* v49 · cadenas de veta: cara de afuera de cada costado + de lo que sobra de su tira, la plancha más alta que quepa (primero la de arriba) */
  let _pv = null;
  const placasDeVeta = () => _pv || (_pv = planoVeta(tirasPvc, cadenasVeta(tirasPvc)));
  const cortes = Object.values(grupos).sort((a, b) => (b.vert - a.vert) || b.L - a.L);
  const hojas = clc ? planoCorte(tiras) : [];
  const barras = G.P.filter(p => p.tipo === 'barra'), ledMl = G.P.filter(p => p.tipo === 'led').reduce((s, p) => s + (p.ml || 0), 0);
  const nv = NIVEL[q.nivel != null ? q.nivel : (q.acab && q.acab !== 'pintura' ? 0 : 4)] || NIVEL[4];
  const ext = { caj: 0, pue: 0 };
  G.P.forEach(p => { if (/Cajón/.test(p.nombre)) ext.caj++; if (/Puertas/.test(p.nombre)) ext.pue += p.x1 - p.x0 > 0.6 ? 2 : 1; });
  const mat = [];
  const FR = FORROS[f.forro] || FORROS.tablaroca, pb = f.forro === 'permabase';
  if (clc) {
    const nombreCanal = CANALES[G.canal][0], tC = tramosDe(serie.filter(s => s.mt === 'Canal')).length, tP = tramosDe(serie.filter(s => s.mt === 'Poste')).length;
    mat.push([FR.hoja, hojas.length, 'hojas', fm(m2) + ' m² de forro (incluye cantos)']);
    mat.push(['Canal de ' + nombreCanal + (pb ? ' galvanizada' : ''), tC, 'tramos de 3.05 m', fm(canal) + ' m, según el acomodo de cortes']);
    if (poste > 0) mat.push(['Poste de ' + nombreCanal + (pb ? ' galvanizado' : ''), tP, 'tramos de 3.05 m', fm(poste) + ' m · ' + nPost + ' piezas, según el acomodo de cortes']);
    const nEnt = metal.filter(x => x.tipo === 'ent' || x.tipo === 'zap').length;
    if (nEnt) mat.push(['Tornillo de 1 5/8" (entrepaño a la división, a través de la tabla)', Math.ceil(nEnt * 8 / 50) * 50, 'pzas', '4 por lado de cada entrepaño, al travesaño de apoyo del costado o división']);    const lavs = G.lavs || [];
    if (lavs.length) {
      mat.push(['Lavabo de cerámica para empotrar con rebosadero, ' + cm1(LAV.L) + ' × ' + cm1(LAV.A) + ' cm (' + LAV.nom + ')', lavs.length, 'pzas', 'borde de ' + cm1(LAV.L) + ' × ' + cm1(LAV.A) + ' cm; se compra aparte']);
      mat.push(['Silicón sanitario', lavs.length, 'cartuchos', 'bajo el borde del lavabo y en el contorno']);
    }
    if (!pvc) mat.push([pb ? 'Esquinero galvanizado para tablacemento' : 'Esquinero vinílico (de PVC)', Math.ceil(esq / TRAMO), 'tramos de 3.05 m', fm(esq) + ' m en los cantos del frente']);
    mat.push([FR.torn, Math.ceil(m2 * (pb ? 20 : 16) / 50) * 50, 'pzas', pb ? 'a cada 20 cm' : 'a cada 30 cm']);
    mat.push(['Tornillo framer (canal con poste)', Math.ceil((nPost * 4 + nPiezas * 4) / 50) * 50, 'pzas', '4 por unión']);
    /* v39 · también al techo (si llega) y al muro de lado de cada costado pegado */
    const nPeg = (G.eL === 0 ? 1 : 0) + (G.eR === 0 ? 1 : 0);
    mat.push(['Taquete con tornillo', Math.ceil((G.W * 2 + (G.xs.length) * G.H * 2 + (G.alTecho ? G.W * 2 : 0) + nPeg * G.H * 2) / 0.6), 'pzas', 'a cada 60 cm donde toca muro, piso o techo' + (G.alTecho ? ' (incluye el techo)' : '') + (nPeg ? ' (incluye el muro de lado del costado pegado)' : '')]);
    if (pvc) {
      /* la placa va pegada sobre el forro; la cinta y la pasta solo en los cielos, que van texturizados */
      if (m2Tex > 0) {
        mat.push([FR.cinta, Math.ceil(m2Tex * 1.5), 'm', 'solo en los cielos']);
        mat.push([FR.pasta, Math.ceil(m2Tex * (FR.kg || nv[0] || 0.85) * 1.1), 'kg', 'solo en los cielos']);
        mat.push(['Sellador y texturizado para cielos', fm(m2Tex), 'm²', 'cara de abajo de la tapa y de cada plancha']);
      }
    } else if (pb) {
      mat.push([FR.cinta, Math.ceil(m2 + esq), 'm', 'en juntas y cantos']);
      mat.push([FR.pasta, Math.ceil(m2 * FR.kg * 1.1), 'kg', 'juntas, tornillos y cantos']);
    } else {
      if (nv[1]) mat.push([FR.cinta, Math.ceil(m2 * nv[1] + esq), 'm', '']);
      if (nv[0]) mat.push([FR.pasta, Math.ceil(m2 * nv[0] * 1.1), 'kg', 'nivel ' + (q.nivel != null ? q.nivel : 4)]);
    }
    if (pvc) {
      mat.push(['Placa PVC 1.22 × 2.44', placasDeVeta().length, 'placas', fm(m2Pvc) + ' m² en planchas, lados, fondos y cantos (sin cielos)']);
      mat.push(['Adhesivo para placa PVC', Math.max(1, Math.ceil(m2Pvc / 1.5)), 'cartuchos', '']);
      mat.push(['Perfil esquinero para placa PVC', Math.ceil(esq / 2 / 2.9), 'tramos', fm(esq / 2) + ' m de cantos del frente, o corte a 45°']);
      mat.push(['Silicón del color de la placa', Math.max(1, Math.ceil(esq / 6)), 'cartuchos', 'remates con muro, piso y cielos']);
    } else if (acab === 'pintura') mat.push([pb ? 'Sellador y pintura de esmalte (zona húmeda)' : 'Sellador y pintura', fm(m2), 'm²', 'dos manos']);
    else mat.push([{ wpc: 'Lambrín', lambrin: 'Panel PVC' }[acab] || 'Recubrimiento', fm(m2), 'm²', 'recubrimiento sobre el forro']);
  }
  const placasPvc = pvc ? placasDeVeta() : [];
  if (barras.length) {
    mat.push(['Tubo para colgar', fm(barras.reduce((s, p) => s + p.ml, 0) * 1.05), 'm', barras.length + ' barras · ' + barras.map(p => cm(p.ml) + ' cm').join(', ')]);
    mat.push(['Soporte para tubo', barras.length * 2, 'pzas', '2 por barra']);
  }
  if (ledMl > 0) {
    mat.push(['Tira LED ' + (LED_N[q.ledCol] || 'cálida'), fm(ledMl * 1.1), 'm', 'incluye 10 % de cortes']);
    mat.push(['Perfil de aluminio con difusor', Math.ceil(ledMl / 2), 'tramos de 2 m', '']);
    mat.push(['Fuente de 12 V', Math.ceil(ledMl * 10 * 1.25 / 10) * 10, 'W mínimo', '10 W por metro + 25 % de reserva']);
  }
  return { f, G, clc, cortes, hojas, mat, ext, ledMl, barras, m2, esq, FR, pb, acab, pvc, placasPvc, m2Pvc, m2Tex, metal, serie, tiras,
    tramos: { Canal: tramosDe(serie.filter(s => s.mt === 'Canal')), Poste: tramosDe(serie.filter(s => s.mt === 'Poste')) } };
}
/* Acomoda los cortes en tramos de 3.05 m (el más largo primero; 3 mm por cada corte del disco o la tijera) */
function tramosDe(serie) {
  const piezas = [];
  serie.forEach(s => { for (let i = 0; i < s.n; i++) piezas.push({ l: s.l }); });
  /* pieza más larga que el tramo: un tramo completo + el resto, unidos con empalme (pedazo de 30 cm por dentro, atornillado).
     v36 · el pedazo de 30 cm de cada empalme también se corta: entra al acomodo marcado como «empalme» (t.pe) */
  const T = [];
  piezas.slice().forEach(pz => { while (pz.l > TRAMO + 0.0005) { T.push({ p: [TRAMO], pe: [false], u: TRAMO, emp: true }); pz.l = Math.round((pz.l - TRAMO) * 10000) / 10000; piezas.push({ l: EMPALME, e: true }); } });
  piezas.sort((a, b) => b.l - a.l);
  piezas.forEach(z => { const t = T.find(x => !x.emp && TRAMO - x.u >= z.l + 0.003); if (t) { t.p.push(z.l); t.pe.push(!!z.e); t.u += z.l + 0.003; } else T.push({ p: [z.l], pe: [!!z.e], u: z.l + 0.003 }); });
  return T;
}

/* ---------- 4 · pasos de fabricación (también sirven para el plan por días) ---------- */
/* r = unidad por persona por día de 8 h, f = horas fijas, s = secado (lo siguiente empieza otro día) */
function alturas(f, G) {
  const M = f.mods || [];
  return M.map((m, i) => {
    const ys = G.P.filter(p => p.mod === i + 1 && (p.tipo === 'ent')).map(p => cm(p.y1)).sort((a, b) => a - b);
    const bs = G.P.filter(p => p.mod === i + 1 && p.tipo === 'barra').map(p => cm((p.y0 + p.y1) / 2));
    return 'Módulo ' + (i + 1) + ' (' + (MODN[m.t] || m.t) + ', ' + cm(G.xs[i + 1] - G.xs[i]) + ' cm)' + (ys.length ? ': entrepaños a ' + ys.join(', ') + ' cm' : '') + (bs.length ? (ys.length ? '; ' : ': ') + 'tubo a ' + bs.join(', ') + ' cm' : '');
  });
}
/* Junta las piezas que se arman igual: «E1 a E10 (10 iguales) · Entrepaño: …» */
function agrupar(xs, txt) {
  const g = [];
  xs.forEach(x => { const t = txt(x).replace(/^\S+ · /, '').replace(/ \(módulo \d+\)/, ''); const k = g.find(y => y.t === t); if (k) k.ets.push(x.et); else g.push({ t, ets: [x.et] }); });
  return g.map(y => (y.ets.length > 2 ? y.ets[0] + ' a ' + y.ets[y.ets.length - 1] : y.ets.join(' y ')) + (y.ets.length > 1 ? ' (' + y.ets.length + ' iguales)' : '') + ' · ' + y.t);
}
/* v39 · lo que ve el cliente en cada módulo: ancho del hueco terminado y cada espacio libre de abajo hacia arriba (para revisar y entregar) */
function medidasCliente(F) {
  const G = F.G; if (!F.clc) return [];
  const eFr = ESP + (F.pvc ? ESP_PVC : 0), M = G.xs.length - 1;
  return Array.from({ length: M }, (_, i) => {
    const [ma, mb] = carasMetal(G, i), mod = G.P.find(p => p.tipo === 'ent' && p.mod === i + 1);
    const hs = G.P.filter(p => p.tipo === 'ent' && (p.mod === i + 1 || p.mod == null)).sort((a, b) => a.y0 - b.y0);
    const esp = []; let y = 0, de = 'piso';
    hs.forEach(p => { const et = p.et || 'repisa'; esp.push({ de, a: et, h: p.y0 - y }); y = p.y1; de = et; });
    esp.push({ de, a: G.alTecho ? 'techo' : 'tapa', h: G.top0 - y });
    const tipo = (F.f && F.f.mods && F.f.mods[i] && (MODN[F.f.mods[i].t] || F.f.mods[i].t)) || (mod ? 'Repisas' : 'Módulo');
    return { mod: i + 1, tipo, ancho: mb - ma - 2 * eFr, esp: tipo === 'Lavabo' ? [] : esp, tubo: G.P.filter(p => p.tipo === 'barra' && p.mod === i + 1).map(p => (p.y0 + p.y1) / 2) };
  });
}
/* v41 · casos del muro chueco (plegados dentro del paso) */
const MURO_CHUECO = { t: 'Si el muro no está derecho', l: [
  'Si el muro se **mete** (queda hueco detrás): pon calzas detrás del poste.',
  'Si el muro se **sale** abajo y choca con el canal: deja la pata derecha desde arriba.',
  'Corta con la tijera las dos alas del canal de abajo donde choca. ⚠️ No cortes la cara ancha.',
  'Dobla el canal hasta que truene y siga al muro, como una varilla.',
  'Pon un framer a cada lado del doblez y un taquete cerca, para que no se mueva.',
  /* v42 · muro del COSTADO chueco (mueble pegado): la pata va a plomo; el hueco que queda contra el muro se tapa de frente, no con pasta */
  'Muro del **costado** chueco: la pata va derecha de todos modos. El hueco que queda entre la pata y el muro queda escondido detrás de la tabla de adentro.',
  'Ese hueco solo se ve de frente y arriba: ahí lo tapan la tira del canto y la tabla de arriba, que se recortan a la forma del muro (paso de los cantos) y luego sellador acrílico.',
  '⚠️ Nunca pasta en esa unión: el mueble y el muro se mueven distinto y en un temblor se raja.'] };
/* v42 · muro de tablaroca (obra del Consultorio Osvaldo): el método de Javier, con los postes del muro primero */
const MURO_TABLAROCA = { t: 'Si el muro es de tablaroca', l: [
  'Busca los postes del muro: pasa un **imán** por la tabla. Se pega a los tornillos, que van en fila sobre cada poste. Casi siempre van a cada **61 cm** (a veces 40.6) desde la esquina.',
  'Donde caiga un poste: atornilla tu pata directo a él, metal con metal, con pija punta broca. No lleva taquete. Es lo más fuerte.',
  'Donde no caiga poste: taquete **metálico** para tablaroca (de expansión o de mariposa).',
  'Taquete de **plástico** para tablaroca: solo si el mueble va sobre el piso. Uno a menos de **10 cm** de cada punta y luego a cada **40 cm**, arriba y abajo.',
  '⏱️ Perfora primero tu canal o poste con broca para metal, preséntalo, marca los hoyos en el muro con plumón y luego perfora el muro.',
  '⚠️ No taladres arriba ni abajo de contactos y apagadores: los cables bajan en vertical desde ahí.',
  'Si el mueble va colgado (sin tocar el piso) sobre tablaroca: 🆘 avisa a CLC antes de fijar. Necesita los postes del muro o un refuerzo por dentro.'] };
function pasosDe(m) {
  usarLav(m.f);
  const f = m.f, F = fichaDe(f), G = F.G, q = f.q || {};
  if (!F.clc) return [
    { id: 'medir', e: 'Medir y trazar', foto: 'Medidas', t: 'Revisar medidas en sitio para el proveedor', p: 'encargado', f: 1, c: (m.ub ? 'Dónde va: ' + m.ub.texto + ' ' : '') + 'Ancho ' + cm(G.W) + ' cm, fondo ' + cm(G.D) + ' cm, alto ' + cm(G.H) + ' cm. Toma fotos del muro con cinta métrica y súbelas; el mueble lo fabrica el proveedor externo con estas medidas.',
      /* v42 · también en 5 partes */
      que: 'Confirmar las medidas del lugar: con ellas el proveedor fabrica el mueble.' + (m.ub ? ' Dónde va: ' + m.ub.texto : ''),
      nec: 'cinta y tu teléfono.',
      det: ['Mide el lugar. Debe dar **' + cm(G.W) + ' cm** de ancho, **' + cm(G.D) + ' cm** de fondo y **' + cm(G.H) + ' cm** de alto.', 'Toma fotos del muro con la cinta puesta.', 'Súbelas aquí.'],
      rev: ['En cada foto se lee la cinta.'],
      mal: ['Si el lugar no da esas medidas: avisa a CLC antes de que el proveedor fabrique.'] },
    { id: 'recibir', e: 'Revisión', foto: 'Terminado', t: 'Preparar el muro y recibir el mueble', p: 'oficial', f: 2, c: 'Muro a plomo, contactos y salidas donde marca el plano. Revisa que el mueble llegue sin golpes antes de firmar de recibido. Ponlo a nivel con sus patas o con calzas, nunca recargado chueco al muro. Si el piso baja más de 2 cm o el muro se sale más de 1.5 cm, pide ayuda a CLC antes de fijarlo.',
      que: 'Dejar listo el muro y recibir el mueble del proveedor, sin golpes.',
      nec: 'nivel, calzas, cinta y tu teléfono.',
      det: ['Revisa que el muro esté derecho y que los contactos y salidas estén donde dice el plano.', 'Cuando llegue el mueble, revísalo **antes** de firmar de recibido.', 'Ponlo a nivel con sus patas o con calzas.', '⚠️ Nunca lo recargues chueco al muro.'],
      rev: ['El mueble queda a nivel, derecho y sin golpes.'],
      mal: ['Si llegó golpeado: no firmes. Toma fotos y avisa a CLC.', 'Si el piso baja más de 2 cm o el muro se sale más de 1.5 cm: 🆘 pide ayuda antes de fijarlo.'] }];
  const nDiv = G.xs.length, nEnt = G.P.filter(p => p.tipo === 'ent' || p.tipo === 'zap').length;
  const acab = F.acab !== 'pintura' && !F.pvc ? ({ wpc: 'lambrín', lambrin: 'panel PVC' }[F.acab] || 'recubrimiento') : null;
  const c = ALMA[G.canal] || 0.041, eFr = ESP + (F.pvc ? ESP_PVC : 0);
  const verts = F.metal.filter(x => x.tipo === 'div').sort((a, b) => a.p.x0 - b.p.x0);
  const horiz = F.metal.filter(x => x.tipo !== 'div');
  /* v39 · una tapa por hueco, entre las patas; los entrepaños de abajo hacia arriba en cada módulo */
  const tapas = horiz.filter(x => x.tipo === 'tapa'), ents = horiz.filter(x => x.tipo !== 'tapa').sort((a, b) => ((a.mod || 0) - (b.mod || 0)) || (a.p.y0 - b.p.y0));
  const alTecho = !!G.alTecho, chico = G.W <= 1.2 && G.H <= 1.5, H0 = cm(G.H), D0 = cm(G.D);
  const peg = [G.eL === 0 ? 'C1 (muro de la izquierda)' : '', G.eR === 0 ? 'C2 (muro de la derecha)' : ''].filter(Boolean), escM = peg.length ? escribeMuro(f) : 0;
  /* v44 · lo que se contestó en la visita (CLC Studio): con eso se dice con qué se fija cada cosa. Sin dato, el paso trae las dos opciones */
  const V = f.visita || {}, matPeg = [G.eL === 0 ? V.izq : null, G.eR === 0 ? V.der : null].filter(x => x != null);
  const conTR = V.atras === 'tablaroca' || matPeg.includes('tablaroca');
  const comoMuro = mat => mat === 'concreto' ? 'el muro es de concreto: con la **pistola de fulminante**.'
    : mat === 'block' || mat === 'tabique' ? 'el muro es de ' + mat + ': con **taquete** y rotomartillo. ⚠️ La pistola revienta el ' + mat + '.'
    : mat === 'tablaroca' ? 'el muro es de **tablaroca**: busca sus postes con el imán y atornilla ahí, metal con metal; donde no haya poste, ' + (V.colgado ? 'taquete de **mariposa**' : 'taquete para tablaroca') + '. Abre «Si el muro es de tablaroca», abajo.' : null;
  const fijaAtras = (quien, donde = ' al muro de atrás') => comoMuro(V.atras) ? quien + donde + ', arriba y abajo; ' + comoMuro(V.atras)
    : quien + donde + ', arriba y abajo: en muro de concreto, con la pistola; en block o tabique, siempre con taquete. Muro de tablaroca: abre «Si el muro es de tablaroca», abajo.';
  const pisoFija = (que) => V.loseta === true ? [que + ' a cada **60 cm** con **taquete** y rotomartillo: la visita dice que el piso tiene **loseta**. ⚠️ Nunca la pistola: revienta la loseta.']
    : V.loseta === false ? [que + ' a cada **60 cm**. ⏱️ El piso es de concreto sin loseta (lo dijo la visita): clavo con la **pistola de fulminante**. Con más de **1 cm** de calza, taquete.']
    : [que + ' a cada **60 cm**. ⏱️ Piso de concreto sin loseta: clavo con la **pistola de fulminante**.', 'Sobre loseta, o con más de **1 cm** de calza: taquete con el rotomartillo. ⚠️ La pistola revienta la loseta.'];
  const techoFija = V.techo === 'plafon' ? 'El techo es **plafón de tablaroca** (lo dijo la visita): ⚠️ nada de pistola. Busca con el imán los canales del plafón y atornilla ahí, metal con metal; donde no caiga canal, taquete de mariposa.'
    : V.techo === 'losa' ? 'El techo es losa de concreto: fija con la **pistola de fulminante** a cada **60 cm**. Si queda hueco, calza antes de fijar.' : null;
  const matCostado = [...new Set(matPeg)], pegLinea = 'El costado pegado (' + peg.join(' y ') + ') va directo al muro, sin tabla: fíjalo abajo, en medio y arriba; ' +
    (matCostado.length === 1 && comoMuro(matCostado[0]) ? comoMuro(matCostado[0]) : 'con taquete.') +
    ' Si queda rendija entre la pata y el muro, pon una calza en cada fijación antes de apretar: sin calza, jala la pata y la chuequea.';
  const lugarInst = x => [].concat((x.alto || []).map(a => ({ abajo: 'abajo', medio: 'a media altura', arriba: 'arriba' })[a] || a), (x.lado || []).map(a => ({ izq: 'a la izquierda', centro: 'al centro', der: 'a la derecha' })[a] || a)).join(', ');
  const arribaMetal = G.H - G.eT;   /* cara de arriba del metal de la tapa */
  /* v42 · la tapa va SENTADA encima de las patas (no al techo): las patas terminan c abajo */
  const sobre = !!G.sobre, topPata = sobre ? arribaMetal - c : arribaMetal;
  /* dónde va cada metal vertical, medido desde la izquierda viéndolo de frente */
  const xMetal = x => { const cx = (x.p.x0 + x.p.x1) / 2; return x.et === 'C1' ? [G.eL, G.eL + c] : x.et === 'C2' ? [G.W - G.eR - c, G.W - G.eR] : [cx - c / 2, cx + c / 2]; };
  const trazo = verts.map(x => { const [a, b] = xMetal(x); return x.et + ' de ' + cm1(a) + ' a ' + cm1(b) + ' cm'; });
  const huecosN = verts.slice(0, -1).map((x, i) => { const y = verts[i + 1], met = xMetal(y)[0] - xMetal(x)[1]; return { de: x.et + ' → ' + y.et, met, fin: met - 2 * eFr }; });
  const huecos = huecosN.map(h => 'Entre ' + h.de.replace(' → ', ' y ') + ': de metal a metal ' + cm1(h.met) + ' cm; hueco terminado ' + cm1(h.fin) + ' cm (menos ' + cm1(eFr) + ' cm de tabla' + (F.pvc ? ' y placa PVC' : '') + ' de cada lado)');
  /* v39 · las alturas SIEMPRE desde la orilla de abajo del bastidor (si el piso se calzó, «del piso» ya no es lo mismo) */
  const aCuanto = (x, y) => cm1(y - x.p.y0) + ' cm';
  const tuboDe = x => (x.b.apoyos.tubos || []).filter(t => x.b.apoyos.some(y => Math.abs(y - t) < 0.005));
  const apoyoTxt = x => { const b = x.b; if (!b.apoyos || !b.apoyos.length) return ''; const tb = tuboDe(x);
    return ' Lleva ' + b.nApoyo + ' travesaños de apoyo de ' + cm1(b.lApoyo) + ' cm (poste acostado ' + (b.nPost > 2 ? 'entre cada par de postes' : 'entre el poste del frente y el de atrás') + ', de ala a ala) con su CENTRO a ' + b.apoyos.map(y => aCuanto(x, y)).join(', ') + ' desde la orilla de abajo del bastidor.' + (tb.length ? tb.map(y => ' El de ' + aCuanto(x, y) + ((x.b.apoyos.comp || []).some(z => Math.abs(z - y) < 0.005) ? ' recibe también el soporte del tubo.' : ' es para el soporte del tubo.')).join('') : '') + ' Ahí se ancla, metal con metal, la punta de cada entrepaño.'; };
  const TK = { pata: 'sentado sobre la pata', cielo: 'agarra el cielo', lav: 'orilla del lavabo', medio: 'en medio' };
  const travTxt = x => { const b = x.b; if (!b.trav) return '';
    if (b.sobre) return ' Cara IZQUIERDA de cada travesaño, desde la punta izquierda de su metal: ' + b.trav.map((t, i) => cm1(t) + ' (' + TK[b.travK[i]] + ')').join(', ') + ' cm. Sobre cada pata va uno, al ras de su cara de adentro; junto a él, separado ' + cm1(ESP) + ' cm (el grueso de la tabla de la pata), va el que agarra la orilla del cielo.' + (b.lavs && b.lavs.length ? ' A cada lado del corte del lavabo va uno, y ninguno dentro del corte.' : '');
    return (b.lavs && b.lavs.length ? ' Lleva un travesaño a cada lado del corte del lavabo y ninguno dentro del corte.' : '') + (b.nPost > 2 ? ' Cara IZQUIERDA de cada travesaño, desde la punta izquierda de su metal: ' + b.trav.map(cm1).join(', ') + ' cm.' : ''); };
  const bast = x => { const b = x.b;
    return x.tipo === 'div' ? x.et + ' · ' + x.nombre + ': 2 canales de ' + cm1(b.lCanal) + ' cm (arriba y abajo) + ' + b.nPost + ' postes de ' + cm1(b.lPoste) + ' cm (al frente, atrás' + (b.nPost > 2 ? ' y a cada 61 cm' : '') + '). Alto del bastidor ' + cm1(b.hm) + ' cm, fondo ' + cm1(b.dm) + ' cm.' + (b.bajo ? (sobre ? ' Termina ' + cm1(c) + ' cm abajo del metal de la tapa: la tapa se sienta encima.' : ' Es ' + cm1(c) + ' cm más bajo que las otras patas: la tapa pasa ENCIMA de él (lavabo a tope de ese lado).') : '') + apoyoTxt(x)
      : b.sobre ? x.et + ' · ' + x.nombre + ': 2 canales de ' + cm1(b.lCanal) + ' cm (frente y atrás) + ' + b.nPost + ' travesaños de ' + cm1(b.lPoste) + ' cm. Queda de ' + cm1(b.lCanal) + ' × ' + cm1(b.dm) + ' cm y va SENTADA encima de las patas, de la cara de afuera de ' + (G.eL ? 'C1' : 'el muro') + ' a la de ' + (G.eR ? 'C2' : 'el muro') + '.' + travTxt(x)
      : x.et + ' · ' + x.nombre + (x.tipo !== 'tapa' && x.mod ? ' (módulo ' + x.mod + ')' : '') + ': 2 canales de ' + cm1(b.lCanal) + ' cm (frente y atrás) + ' + b.nPost + ' travesaños de ' + cm1(b.lPoste) + ' cm (uno en cada punta' + (b.nPost > 2 ? ' y los demás a cada 61 cm como máximo' : '') + '). Queda de ' + cm1(b.lCanal) + ' × ' + cm1(b.dm) + ' cm: de metal a metal entre sus patas, menos ' + cm1(HOLG) + ' cm para que entre.' + (x.tipo === 'tapa' ? travTxt(x) : ''); };
  const conApoyo = verts.filter(x => x.b.apoyos && x.b.apoyos.length), lavs = G.lavs || [];
  /* v44 · avisos de la visita para el paso de medir: mueble colgado, dónde salen los tubos del lavabo, obra ocupada, otros contratistas */
  const visitaMedir = [], LV = V.lav || {}, enMueble = t => t && t.x != null && V.x0 != null ? t.x - V.x0 : null;
  if (V.colgado === true) visitaMedir.push('🆘 La visita dice que este mueble va **colgado** (sin tocar el piso) en muro de tablaroca. El panel lo arma sobre el piso: avisa a CLC **antes de cortar**.');
  if (lavs.length && (LV.desague || LV.toma)) {
    const dx = enMueble(LV.desague), tx = enMueble(LV.toma), v = lavs[0];
    if (LV.desague && LV.desague.h != null) visitaMedir.push('Según la visita, el desagüe sale a **' + cm1(LV.desague.h) + ' cm** del piso' + (dx != null ? ' y a **' + cm1(dx) + ' cm** de la orilla izquierda del mueble' : '') + '. Confírmalo con tu cinta.');
    if (LV.toma && LV.toma.h != null) visitaMedir.push('Según la visita, la toma de agua sale a **' + cm1(LV.toma.h) + ' cm** del piso' + (tx != null ? ' y a **' + cm1(tx) + ' cm** de la orilla izquierda del mueble' : '') + '.');
    if (dx != null && (dx < v.x0 || dx > v.x1)) visitaMedir.push('⚠️ Con lo que dijo la visita, el desagüe **cae fuera** del hueco del lavabo (' + cm1(v.x0) + ' a ' + cm1(v.x1) + ' cm). Revísalo primero: si es así, 🆘 avisa a CLC antes de cortar.');
  }
  if (lavs.length && LV.ancho && Math.abs(LV.ancho - LAV.L) > 0.01 && !f.lavMed) visitaMedir.push('⚠️ La visita dice que el lavabo mide **' + cm1(LV.ancho) + ' cm**' + (LV.modelo ? ' (' + LV.modelo + ')' : '') + ', y el panel calcula con uno de ' + cm1(LAV.L) + ' cm. 🆘 Que CLC ponga las medidas del lavabo antes de cortar.');
  if (V.ocupada === true) visitaMedir.push('La obra está **ocupada** (funcionando): protege con plástico lo que esté cerca, no bloquees el paso y deja limpio cada día.');
  if (V.otros === true) visitaMedir.push('Hay **otros contratistas** en la obra: pónganse de acuerdo en horarios y en dónde dejar el material.');
  /* v39 · tabla de alturas de cada pata (para la vara de alturas) */
  const tablaApoyos = { cab: ['Pata', 'Alto de la pata', 'Centro de cada travesaño (desde la orilla de abajo)'], filas: verts.map(x => [x.et, cm1(x.b.hm) + ' cm', x.b.apoyos.length ? x.b.apoyos.map(y => aCuanto(x, y)).join(' · ') : '—']) };
  const alturaEnt = x => x.et + (x.mod ? ' (módulo ' + x.mod + ')' : '') + ': cara de ABAJO del metal a ' + cm1(x.p.y0 + ESP) + ' cm de la orilla de abajo de la pata; su metal va de ' + cm1(x.b.fa) + ' a ' + cm1(x.b.fa + x.b.Lm) + ' cm desde la izquierda; cara de arriba terminada a ' + cm1(x.p.y1) + ' cm';
  const tablaEnts = { cab: ['Pieza', 'Cara de abajo del metal', 'Arriba terminada'], filas: ents.filter(x => x.tipo === 'ent').map(x => [x.et + (x.mod ? ' · mód. ' + x.mod : ''), cm1(x.p.y0 + ESP) + ' cm', cm1(x.p.y1) + ' cm']) };
  const serieTxt = F.serie.map(s => s.n + ' ' + (s.mt === 'Canal' ? 'canales' : 'postes') + ' de ' + cm1(s.l) + ' cm → ' + s.ets.join(', '));
  const tramosTxt = ['Canal', 'Poste'].flatMap(mt => F.tramos[mt].map((t, i) => mt + ' tramo ' + (i + 1) + ': ' + t.p.map((l, j) => cm1(l) + (t.pe && t.pe[j] ? ' (empalme)' : '')).join(' + ') + ' cm' + (t.emp ? ' (tramo completo de una pieza larga: únelo a su resto con un pedazo de 30 cm por dentro)' : ' (sobra ' + cm1(Math.max(0, TRAMO - t.u)) + ')')));
  /* v34 · tramos de tabla de las patas (van entre planchas) */
  const tramosPatas = verts.map(x => x.et + ': ' + x.b.caras.map(cc => cm1(cc[0]) + ' × ' + cm1(cc[1]) + ' (' + cc[2] + ')').join(' · '));
  const espTxt = r => { const hs = r.esp.map(e => e.h), eq = hs.length > 1 && hs.every(h => Math.abs(h - hs[0]) < 0.0015);
    return (hs.length ? (eq ? hs.length + ' iguales de ' + cm1(hs[0]) : hs.map(cm1).join(' · ')) + ' cm' : 'sin repisas') + (r.tubo.length ? '; tubo con el centro a ' + r.tubo.map(cm1).join(', ') + ' cm del piso' : ''); };
  const MC = medidasCliente(F), mcTxt = MC.map(r => 'Módulo ' + r.mod + ' (' + r.tipo + '): hueco de ' + cm1(r.ancho) + ' cm de ancho; espacios de abajo hacia arriba: ' + espTxt(r) + '.');
  const tablaCliente = { cab: ['Módulo', 'Ancho del hueco', 'Espacios de abajo hacia arriba'], filas: MC.map(r => [r.mod + ' · ' + r.tipo, cm1(r.ancho) + ' cm', espTxt(r)]) };
  const cantoTxt = 'patas de ' + cm1(c + 2 * ESP) + ' cm' + (peg.length ? ' (la pegada al muro, ' + cm1(c + ESP) + ' cm)' : '') + ' de piso a ' + H0 + ' cm' + (f.desnivel > SEMAFORO.piso.v ? ' (se cortan ' + cm1(f.desnivel + 0.01) + ' cm más largas, para recortarlas al piso)' : '') + '; entrepaños de ' + cm1(c + 2 * ESP) + ' cm de alto y tapa de ' + cm1(c + ESP + (alTecho ? 0 : ESP)) + ' cm de alto, cada una del ancho de su hueco terminado';
  /* v40 · pasos en 5 partes y en palabras sencillas: que (qué vamos a hacer), nec (necesitas), det (haz esto: una acción por renglón),
     rev (¿quedó bien?, con número), mal (¿no quedó bien?), ref (datos de consulta, plegados). c queda como resumen para el plan */
  const desn = f.desnivel > SEMAFORO.piso.v ? f.desnivel + 0.01 : 0, pinta = F.acab === 'pintura';
  /* v42 · unión de la tabla con el concreto (muro, piso, techo): sin cinta ni pasta, con sellador flexible (zona sísmica).
     Con pintura se sella ANTES de pintar, para que el sellador quede pintado; con placa o recubrimiento, al final */
  const sellado = ['Sella todas las uniones con muro, piso' + (alTecho ? ' y techo' : '') + ' de concreto.',
    'Usa ' + (F.pvc ? 'el **sellador del color de la placa**' : '**sellador acrílico pintable** (flexible)') + ', nunca pasta: con el movimiento del suelo la pasta se raja.' + (pinta ? ' Tampoco silicón: la pintura no pega en el silicón.' : ''),
    'Para una línea limpia: cinta masking a los dos lados de la unión, el sellador, alísalo con el dedo mojado y quita la masking en ese momento.',
    'Rendija de hasta **5 mm**: solo sellador.',
    'Rendija de 5 mm a 1 cm: primero cordón de espuma, y encima sellador.'];
  const semRef = Object.keys(SEMAFORO).filter(k => k !== 'ajuste' && k !== 'falta' && (k !== 'techo' || alTecho) && ((k !== 'costado' && k !== 'escuadra') || peg.length))
    .map(k => SEMAFORO[k].n + ': 🟢 hasta ' + mmTxt(SEMAFORO[k].v) + ' · 🟡 hasta ' + mmTxt(SEMAFORO[k].a) + ' (' + SEMAFORO[k].am + ') · 🔴 más de ' + mmTxt(SEMAFORO[k].a) + '.');
  const P = [
    { id: 'medir', e: 'Medir y trazar', t: 'Medir el lugar: piso, muros' + (alTecho ? ', techo' : '') + ' y ancho', p: 'encargado', f: 0.75, foto: 'Medidas',
      c: 'Medir con la raya del láser el piso' + (alTecho ? ', el techo' : '') + ', los muros y el ancho. El panel pinta cada medida en verde, amarillo o rojo y recalcula los cortes.',
      que: 'Saber cómo está de verdad el lugar: si el piso, los muros' + (alTecho ? ' y el techo' : '') + ' están derechos. Con tus medidas el panel saca los cortes solo.' + (m.ub ? ' Dónde va: ' + m.ub.texto : ''),
      nec: 'cinta, láser, nivel de 1 m, plumón y tu teléfono.',
      det: [
        'Prende el láser. Marca una raya en el muro, a unos **100 cm** del piso.',
        'Mide de la raya **al piso**: a la izquierda, en medio y a la derecha del mueble.',
        alTecho ? 'Mide de la raya **al techo**: a la izquierda, en medio y a la derecha.' : '',
        'Mide el ancho del hueco **abajo, en medio y arriba**.',
        'Mide el fondo libre **arriba**, a la altura de la tapa: lo de arriba manda. Si abajo el muro se sale, anótalo en la nota.',
        'Pon el nivel parado contra el muro de atrás. Mide cuántos **mm** se separa.',
        peg.length ? 'Haz lo mismo en el muro del costado.' : '',
        peg.length ? 'Marca **60 cm** en el muro de atrás y **80 cm** en el del costado. Mide de marca a marca.' : '',
        /* v42 · el desagüe se revisa ANTES de cortar metal: si cae detrás de una pata, después ya no tiene arreglo */
        ...lavs.map((v, i) => 'Lavabo' + (lavs.length > 1 ? ' ' + (i + 1) : '') + ': mide desde la izquierda dónde sale del muro el **desagüe**. Debe caer entre **' + cm1(v.x0) + ' y ' + cm1(v.x1) + ' cm**, debajo del vaso. Las llaves de paso, dentro de ese mismo hueco.'),
        /* v44 · lo que dijo la visita: se confirma aquí, antes de cortar */
        ...visitaMedir,
        'Anota todo en las casillas de abajo y toca «Guardar».',
        'Toma una foto de cada medida con la cinta puesta.',
        /* v42 · el metal y la tabla se cortan en el taller con estas medidas: el día del armado se llega con todo cortado */
        '🏠 Con tus medidas guardadas, el metal y la tabla se cortan en el taller. El día del armado se llega con todo cortado.',
        pinta ? '⏱️ Ya que estás aquí: resana el muro donde va el mueble y dale una mano de sellador con rodillo. Para el día del armado ya está seco.' : ''].filter(Boolean),
      rev: ['🟢 Todo en verde: listo, ya se puede cortar en el taller.', '🟡 Algo en amarillo: el panel te dice cómo arreglarlo. Lo arreglas tú, sin esperar a nadie.'],
      mal: ['🔴 Algo en rojo: ⚠️ no se corta este mueble. Que **otra persona** lo vuelva a medir.', 'Si da lo mismo, guarda: CLC recibe el aviso solo. Mientras contesta, sigan con otra sección.']
        .concat(lavs.length ? ['Si el desagüe o las llaves caen fuera del hueco del lavabo: 🆘 avisa a CLC **antes de cortar metal**. Se mueve el lavabo o el tubo; después ya no se puede.'] : []),
      /* v42 · lo que hace el ayudante mientras se mide (en el plan por días) */
      a: pinta ? 'Resanar y sellar el muro donde va el mueble mientras se mide: para el día del armado ya está seco' : 'Revisar por dónde entra el material y dónde se conecta la extensión; tomar fotos del lugar',
      refT: 'Lo que pidió el cliente y el semáforo',
      ref: ['El cliente pidió **' + cm(G.W) + ' × ' + H0 + ' × ' + D0 + ' cm** (ancho × alto × fondo), terminado. Eso es lo que se respeta.',
        'Los muros y pisos chuecos se arreglan abajo y atrás, donde no se ve: con calzas si se meten, doblando el canal de abajo si se salen. **Nunca** se corta un metal más corto o más largo que los demás: por eso todo se corta en serie.',
        '**Lo de arriba manda:** la plancha, el lavabo y el frente quedan exactos, derechos y a nivel. Lo chueco se queda abajo.',
        'El alto de ' + H0 + ' cm se cuenta desde el punto **más alto** del piso.']
        .concat(alTecho ? ['Va del piso al techo: pegado al techo y sin tabla arriba. El alto lo calcula el panel con la raya del láser.'] : [],
          peg.length ? ['Va pegado al muro en ' + peg.join(' y ') + ': ahí **no** lleva tabla, el metal va directo al muro.'] : [], semRef) },
    { id: 'trazo', e: 'Trazar en la obra', t: 'Marcar en el piso dónde va cada pata', p: 'oficial', f: 0.5, r: 30, q: nDiv, foto: 'Trazo',
      c: 'Rayar en el piso y en el muro dónde va el metal de cada pata: ' + trazo.join('; ') + '.',
      que: 'Rayar en el piso y en el muro dónde va el metal de cada pata.',
      nec: 'cinta, plumón, hilo o láser y nivel.',
      tabla: { cab: ['Pata', 'Su metal va de… a… (desde la izquierda)'], filas: verts.map(x => { const [a, b] = xMetal(x); return [x.et, cm1(a) + ' a ' + cm1(b) + ' cm']; }) },
      det: [m.ub ? 'Ubica el mueble: ' + m.ub.texto : '',
        'Mide siempre desde la **izquierda**, viendo el mueble de frente.',
        'Raya cada pata donde dice la tabla: de dónde a dónde va su metal.',
        'Raya la línea del frente del metal a **' + cm1(G.D - eFr) + ' cm** del muro. Usa hilo de punta a punta.',
        'Esa línea va derecha aunque el muro no lo esté.',
        'Sube cada raya al muro de atrás con el nivel.',
        /* v44 · contactos o tubos en el muro (lo dijo la visita) */
        V.inst && V.inst.hay ? '⚠️ La visita dice que en el muro de atrás hay contactos, apagadores o tubos' + (lugarInst(V.inst) ? ' (' + lugarInst(V.inst) + ')' : '') + '. Márcalos con plumón antes de taladrar. No taladres arriba ni abajo de ellos: por ahí bajan los cables.' : '',
        alTecho ? 'Pasa cada raya al techo con el láser.' : chico && sobre ? 'Marca en el muro la altura de arriba de la tapa de metal: **' + cm1(arribaMetal) + ' cm** sobre el punto más alto del piso (las patas llegan a ' + cm1(topPata) + ' cm y la tapa va encima).' : 'Marca en el muro la altura de arriba de las patas: **' + cm1(topPata) + ' cm** sobre el punto más alto del piso. La tapa va encima y llega a **' + cm1(arribaMetal) + ' cm**.',
        /* v42 · el fondo de cada hueco es el muro: sin el mueble enfrente se resana y se sella con rodillo en minutos */
        pinta ? '⏱️ Si el muro de atrás no se resanó el día de medir: resánalo ahora entre las rayas y séllalo con rodillo, antes de parar el metal. Ya con el mueble puesto, hueco por hueco y con brocha, tarda el triple.' : ''].filter(Boolean),
      a: 'Bajar los marcos y las tablas en orden (C1, D1…) y recargarlos cerca, sin pisar las tablas; tener lista la pistola de fulminante',
      refT: 'Huecos entre patas y lados pegados',
      ref: huecos.concat(G.eL ? [] : ['C1 va pegado al muro de la izquierda: sin tabla por fuera, su metal empieza en 0 cm.'], G.eR ? [] : ['C2 va pegado al muro de la derecha: sin tabla por fuera, su metal llega a ' + cm1(G.W) + ' cm.'],
        ['Por atrás no lleva tabla: el metal va pegado al muro. Los ' + cm1(eFr) + ' cm que faltan para los ' + D0 + ' cm de fondo son la tabla del frente.']),
      rev: huecosN.map(h => 'Hueco ' + h.de + ': de metal a metal **' + cm1(h.met) + ' cm**, ± 2 mm, en el piso y en el muro.').concat(['La línea del frente no se separa del hilo más de **2 mm**.']),
      mal: ['Si un hueco no da: borra la raya y vuelve a medir desde la izquierda. No muevas las demás patas.', 'Si la línea del frente choca con el muro porque se sale mucho: 🆘 pide ayuda.'] },
    { id: 'metal', e: '🏠 En el taller', t: 'Cortar todo el metal y marcarlo', p: 'ayudante', r: 60, q: nDiv + nEnt, foto: 'Metales cortados',
      c: '🏠 En el taller, antes de ir a la obra. Canal de ' + CANALES[G.canal][0] + '. Corta todas las piezas iguales de una vez contra un tope fijo (mide una y úsala para poner el tope). Marca cada pieza con plumón (C1, C2, D1… T, E1…). El desnivel se calza, no se corta. ' + serieTxt.join('; ') + '.',
      ci: 'Canal de ' + CANALES[G.canal][0] + '. Corta todas las piezas iguales de una vez y márcalas con plumón. El desnivel se calza, no se corta.',
      que: '🏠 En el taller, antes de ir a la obra: cortar todo el metal en montones iguales y escribirle a cada pieza su nombre. Así nadie se confunde al armar.',
      nec: 'canal y poste de ' + CANALES[G.canal][0] + ', tronzadora con disco para metal (o tijera de lámina), un tope (bloque de madera y prensa), cinta, plumón, lima, guantes, lentes y tapones para los oídos.',
      lista: F.serie.map(s => ({ n: s.n, mt: s.mt === 'Canal' ? 'canales' : 'postes', l: cm1(s.l), ets: s.ets })),
      /* v42 · corte en el taller con tope fijo: se mide una vez por medida y quien arma empieza con el primer montón completo */
      det: ['Mide y corta **una** pieza de cada medida. Revisa que dé exacta.',
        '⏱️ Pon el **tope**: recarga esa pieza en el disco y prensa un bloque en la otra punta. Las demás se cortan contra el tope, sin volver a medir.',
        'Con tronzadora, encima **2 o 3** piezas iguales, con las alas hacia el mismo lado, y córtalas juntas.',
        'Corta tramo por tramo como dice el acomodo (abajo). Así sobra menos metal.',
        'Quita la rebaba con la lima: corta los guantes, los cables y la tabla.',
        'Escribe con plumón el nombre de cada pieza: C1, D1, T, E1…',
        'En la lista de abajo, toca **+1** o **+3** por cada pieza que cortes. Tu compañero ve la misma cuenta en su teléfono.',
        '⏱️ Junta las piezas por nombre: cada montón es ' + (alTecho && !chico ? 'una pata, una tapa o una repisa' : 'un marco') + '. En cuanto un montón esté completo, quien arma lo arma. No espera a que se acabe de cortar todo.']
        /* v41 · armado en su lugar: la prueba del travesaño se hace con la primera pata ya parada */
        .concat(conApoyo.length ? ['⚠️ Travesaños de apoyo: antes de cortarlos todos, ' + (alTecho && !chico ? 'para la primera pata (' + conApoyo[0].et + ') en su lugar' : 'arma un marco (' + conApoyo[0].et + ')') + ' y mide entre sus postes, de orilla a orilla. Debe dar **' + cm1(conApoyo[0].b.lApoyo) + ' cm**. Si da distinto, córtalos todos a tu medida y anótalo en la bitácora.'] : []),
      refT: 'Cómo acomodar los cortes en tramos de 3.05 m',
      ref: tramosTxt,
      rev: ['Mide una pieza de cada montón: igual que la lista, **± 1 mm**.', 'Cada pieza tiene su nombre escrito.'],
      mal: ['Si una pieza salió corta: no la uses. Córtala otra vez con el tramo extra del kit.', 'Si salió larga: córtale lo que sobra.', 'Si varias salen distintas: el tope se movió. Vuelve a medir y a prensar el tope antes de seguir.', '⚠️ Un piso chueco **nunca** se arregla cortando el metal: se arregla con calzas.'] },
    { id: 'bastidores', e: '🏠 En el taller', t: 'Armar los marcos de metal en el piso', p: 'todos', r: 20, q: nDiv + nEnt + tapas.length, foto: 'Bastidores armados',
      c: '🏠 En el taller, conforme se completa cada montón de metal. Con dos reglas a escuadra de molde, arma seguidos todos los marcos (bastidores) iguales: poste dentro del canal y un framer de cada lado en cada esquina. Diagonales iguales.',
      que: '🏠 En el taller: armar todos los marcos de metal (bastidores), uno tras otro y con el mismo molde, así salen iguales. Se empieza con el primer montón completo, sin esperar a que se acabe de cortar.',
      nec: 'las piezas cortadas, framer, pinzas de presión, dos reglas, cinta' + (conApoyo.length ? ' y un poste para la vara de alturas.' : '.'),
      tabla: conApoyo.length ? tablaApoyos : null,
      det: ['Pon dos reglas en el piso formando una **L**. Es tu molde.',
        'Mete el poste dentro del canal, en la esquina del molde.',
        'Pon un framer de cada lado en cada esquina.',
        /* v42 · canal de abajo primero (Javier): con el esqueleto armado, la pistola y el rotomartillo no caben entre postes y travesaños */
        '⚠️ En cada **pata**, el canal de abajo lleva solo **una pija de cada lado**, no framer: en la obra se quita para fijarlo primero al piso, con el paso libre.',
        'Mide las dos diagonales del marco. Deben dar igual.']
        .concat(conApoyo.length ? [
          'Corta un poste del alto de la pata más alta (**' + cm1(Math.max(...verts.map(x => x.b.hm))) + ' cm**). Es la vara de alturas.',
          'Marca en la vara el centro de cada travesaño, como dice la tabla.',
          'Pon la vara junto a cada pata, con las puntas parejas. Copia las marcas a los postes.',
          'Mete cada travesaño de apoyo **acostado** entre los postes, con su centro en la marca.',
          'Que la cara ancha quede acostada y las orillas paradas: ahí se atornilla la repisa' + (F.barras.length ? ' o el soporte del tubo.' : '.'),
          'Pon 2 framer en cada punta del travesaño.'] : [],
          [sobre ? 'La tapa es un marco que va **encima** de las patas. Pon sus travesaños donde dice su medida: uno sentado sobre cada pata y, junto a él, separado ' + cm1(ESP) + ' cm (el grueso de la tabla), el que agarra el cielo.' : 'La tapa se arma igual que una repisa: va arriba, entre las patas.', 'Escribe el nombre grande en cada marco y recárgalos en orden: C1, D1…, C2, T, E1…',
            'Para llevarlos: parados y amarrados, sin nada encima. Las tablas van aparte, acostadas.']),
      refT: 'Medidas de cada marco', ref: agrupar(verts.concat(tapas, ents), bast),
      rev: ['Diagonales de cada marco iguales, **± 2 mm**.'].concat(verts.length ? ['Alto de cada pata igual a la tabla, **± 1 mm**.'] : [], conApoyo.length ? ['Centro de cada travesaño en su marca de la vara, **± 2 mm**.'] : []),
      mal: ['Si las diagonales no dan igual: afloja un framer, empuja la esquina de la diagonal larga y vuelve a apretar.', 'Si un travesaño quedó fuera de su marca: quítale los framer y ponlo en su marca. No muevas la marca.'] },
    { id: 'fijar', e: 'Armar estructura', t: 'Parar el esqueleto de metal', p: 'todos', f: 0.75, r: 6, q: nDiv + nEnt, foto: 'Estructura de metal completa',
      c: sobre ? 'Todo el metal va antes que cualquier tabla. Patas paradas, calzadas y fijas; ' + (ents.length ? 'las repisas entran entre las patas, metal con metal, con framer a cada 15 cm; ' : '') + 'la tapa se sienta encima de las patas y se atornilla hacia abajo a cada 15 cm.'
        : 'Todo el metal va antes que cualquier tabla. Patas paradas, calzadas y fijas; luego las tapas y las repisas entran entre las patas, metal con metal, con framer a cada 15 cm.',
      que: sobre ? 'Parar las patas derechas en su lugar' + (ents.length ? ', meter entre ellas las repisas' : '') + ' y sentar la tapa de metal encima. ⚠️ Todo el metal va antes que cualquier tabla.'
        : 'Parar las patas derechas en su lugar y meter entre ellas las tapas' + (ents.length ? ' y las repisas' : '') + ' de metal. ⚠️ Todo el metal va antes que cualquier tabla.',
      nec: 'los marcos con su nombre, calzas de metal o plástico, pistola de fulminante con sus clavos, rotomartillo y taquetes, framer, pinzas de presión, nivel, láser, lentes y tapones' + (conApoyo.length ? ', y la vara de alturas.' : '.'),
      tabla: tablaEnts.filas.length ? tablaEnts : null,
      /* v42 · canal de abajo primero (Javier): se fija suelto, con el paso libre, y luego entran los postes. Ya armado, la pistola y el
         rotomartillo no caben entre los postes, los travesaños y la tapa. Al techo (y no chico) ya se arma así, en su lugar. */
      det: (!alTecho ? [
        'Quita las pijas del canal de abajo de cada pata y sácalo. Ponlo sobre su raya del piso, con su nombre hacia arriba.',
        'Prende el láser a la altura de la orilla de arriba del canal que quedó **más alto** (el del punto más alto del piso). Pon calzas debajo de los demás hasta que su orilla toque esa línea.',
        'Pon calzas a cada **40 cm** como máximo. ⚠️ Nunca de madera, y máximo **2 cm** de calzas.',
        /* v42 · la pistola de fulminante fija en segundos lo que el taquete tarda minutos; sobre loseta la revienta. v44 · si la visita dijo el piso, solo esa opción */
        ...pisoFija('Fija cada canal al piso, ahora que no estorba nada,')
      ].concat(chico ? [
        'Este mueble es chico: arma el esqueleto acostado en el piso, a un lado, y luego se para.',
        'Acuesta las patas (ya sin su canal de abajo) de espaldas sobre el piso, separadas como dice el trazo.',
        ...(sobre ? ['Pon la tapa contra la punta de arriba de las patas, **tapándolas** (no entre ellas), a ras con su cara de afuera' + (peg.length ? ' (y con el muro)' : '') + '.', 'Atorníllala a cada pata, a cada **15 cm**, por el travesaño que cae sobre la pata. Ya parado, la tapa queda sentada encima: metal sobre metal.']
          : ['Mete cada tapa arriba, entre sus dos patas, a ras con la punta.', 'Aprieta con la pinza y pon un framer a cada **15 cm**.']),
        'Mide las dos diagonales del esqueleto. Deben dar igual.',
        'Páralo entre dos y mete los postes de cada pata en su canal del piso.'
      ] : ['Mete los postes de cada pata en su canal del piso.'], [
        'Pon un framer de cada lado en cada poste, con el canal.',
        chico && sobre ? 'Con el láser en la marca de **' + cm1(topPata + c) + ' cm**: la cara de arriba de la tapa de metal debe tocar la línea en todo lo largo.'
          : 'Con el láser en la marca de **' + cm1(topPata) + ' cm**: la punta de arriba de cada pata debe tocar la línea.',
        'Si no la toca: el canal quedó mal calzado. Corrígelo ahí, antes de seguir.'
      ]) : [
        'Pon el canal de abajo de cada pata sobre su raya.',
        'Pon una calza debajo de cada poste. Súbela hasta que la pata quede a la altura de la raya del láser.',
        'Pon más calzas a cada **40 cm** como máximo. ⚠️ Nunca de madera, y máximo **2 cm** de calzas.',
        ...pisoFija('Fija el canal de abajo al piso')
      ]).concat([
        'Pon el nivel parado en la pata. Muévela hasta que quede derecha (a plomo). **Lo de arriba manda.** Si el muro no está derecho, abre «Si el muro no está derecho», abajo.',
        fijaAtras('Fija cada pata')],
        peg.length ? [pegLinea] : [],
        chico ? [] : sobre ? ['Sienta la tapa **encima** de las patas, a ras con su cara de afuera' + (peg.length ? ' (y con el muro)' : '') + '.', 'Atorníllala hacia abajo a cada pata, a cada **15 cm**, por el travesaño que cae encima de la pata. Así carga metal sobre metal: el tornillo solo la detiene.']
          : ['Mete cada tapa arriba, entre sus dos patas, a ras con la punta de las patas.', 'Aprieta con la pinza y pon un framer a cada **15 cm**.'],
        alTecho ? [techoFija ? 'Fija las patas y las tapas al techo a cada **60 cm**. ' + techoFija : 'Fija las patas y las tapas al techo a cada **60 cm**: losa de concreto, con la pistola; si no, con taquete. Si queda hueco, pon calza antes de fijar.'] : [],
        !sobre && G.bajo && (G.bajo[0] || G.bajo[G.xs.length - 1]) ? ['Del lado del lavabo, la tapa pasa **encima** del costado bajo: atorníllala de arriba hacia abajo a cada 15 cm.'] : [],
        ents.length ? ['Antes de cada repisa, mide de metal a metal a su altura. Debe dar lo del hueco (± 2 mm).',
          'Apoya la repisa en dos pedazos de poste parados, cortados a la altura de la tabla.',
          'Mete la repisa entre sus patas, junto a su travesaño de apoyo.',
          'Nivélala, apriétala y pon framer a cada **15 cm** de cada lado.'] : [],
        ['Toma una foto del esqueleto completo.']),
      /* v41 · los casos del muro chueco van aparte (plegados): la secuencia normal queda limpia. v42 · y el muro de tablaroca */
      /* v44 · si la visita dijo todos los muros y ninguno es de tablaroca, ese caso ya no se muestra */
      si: !conTR && V.atras != null && matPeg.length === peg.length ? [MURO_CHUECO] : [MURO_CHUECO, MURO_TABLAROCA],
      refT: ents.length ? 'Altura de cada repisa (desde la orilla de abajo de la pata)' : '', ref: ents.filter(x => x.tipo === 'ent').map(alturaEnt),
      rev: ['Cada pata derecha (a plomo): máximo **2 mm** de diferencia de arriba a abajo.', 'Cada tapa y repisa a nivel: con un nivel de 1 m, que no quepan más de **2 mm** debajo de la punta.']
        .concat(huecosN.length ? ['Huecos de metal a metal como el trazo, **± 2 mm**.'] : [], ['La línea del frente no se separa del hilo más de **2 mm**.']),
      mal: ['⚠️ Si una repisa no entra: **no la cortes**. Vuelve a poner derechas sus dos patas.', 'Si a una repisa le sobran más de **5 mm**: pon una calza en la punta, entre la repisa y la pata.', 'Si una pata no queda derecha ni con calzas, o necesita más de 2 cm de calza: 🆘 pide ayuda.', 'Si el muro se sale más de **1.5 cm** abajo, o se sale arriba (donde va la plancha o el lavabo): 🆘 pide ayuda. Ahí no se dobla el canal.'] }
  ];
  /* v41 · decisión de Javier (10 dic 2026): el mueble que va al techo se arma DIRECTO EN SU LUGAR, como un muro (canal abajo al piso,
     canal arriba al techo, postes y travesaños ya parados). Se quita «Armar bastidores»: no se cargan marcos ni se paran.
     Mismas piezas y misma lista de cortes. Los muebles bajos o chicos se siguen armando en el piso (sin techo, las patas solas se tambalean).
     v42 · se recuperó: la carpeta v42 se copió antes de este cambio. Fijación al piso y al techo con las reglas de la v42 (pistola o taquete). */
  if (alTecho && !chico) {
    const ib = P.findIndex(p => p.id === 'bastidores'); if (ib >= 0) P.splice(ib, 1);
    const ij = P.findIndex(p => p.id === 'fijar'), viejo = P[ij], alto = Math.max(...verts.map(x => x.b.hm));
    if (viejo) P[ij] = { ...viejo, id: 'fijar', e: 'Armar estructura', t: 'Armar el esqueleto de metal en su lugar', p: 'todos', f: 0.75, r: 5, q: nDiv + nEnt + tapas.length,
      c: 'Se arma directo en su lugar, como un muro: canal de abajo calzado y fijo al piso, canal de arriba fijo al techo, postes entre los dos y luego los travesaños, las tapas y las repisas, metal con metal. Todo el metal va antes que cualquier tabla.',
      que: 'Armar cada pata directo en su lugar, como un muro, y meter entre ellas las tapas' + (ents.length ? ' y las repisas' : '') + ' de metal. ⚠️ Todo el metal va antes que cualquier tabla.',
      nec: 'las piezas cortadas con su nombre, calzas de metal o plástico, pistola de fulminante con sus clavos, rotomartillo y taquetes, framer, pinzas de presión, nivel y láser' + (conApoyo.length ? ', y un poste para la vara de alturas.' : '.'),
      tabla: conApoyo.length ? tablaApoyos : tablaEnts.filas.length ? tablaEnts : null,
      det: [
        'Pon el canal de abajo de cada pata sobre su raya del piso.',
        'Pon una calza debajo, hasta que el canal quede a la altura de la raya del láser. Más calzas a cada **40 cm** como máximo. ⚠️ Nunca de madera, y máximo **2 cm** de calzas.',
        pisoFija('Fija el canal de abajo al piso').join(' '),
        'Con el láser, pasa cada raya al techo. Fija ahí el canal de arriba de cada pata, justo encima del de abajo, a cada **60 cm**' + (techoFija ? '. ' + techoFija : ': losa de concreto, con la pistola; si no, con taquete. Si queda hueco, calza antes de fijar.'),
        'Mete los postes de cada pata entre sus dos canales: al frente y atrás' + (verts.some(x => x.b.nPost > 2) ? ' (y a cada 61 cm donde dice «Medidas de cada pieza»)' : '') + '. Un framer de cada lado en cada punta.',
        'Pon el nivel parado en cada poste. Muévelo hasta que quede derecho (a plomo). **Lo de arriba manda.** Si el muro no está derecho, abre «Si el muro no está derecho», abajo.',
        fijaAtras('Fija el poste de atrás', ' al muro')]
        .concat(peg.length ? [pegLinea] : [],
          conApoyo.length ? [
            'Corta un poste de **' + cm1(alto) + ' cm**. Es la vara de alturas. Marca en ella el centro de cada travesaño, como dice la tabla.',
            'Para la vara junto a cada pata, con su punta a ras de la orilla de abajo del canal de abajo. Copia las marcas a los dos postes.',
            'Mete cada travesaño de apoyo **acostado** entre los postes, con su centro en la marca: la cara ancha acostada y las orillas paradas, ahí se atornilla la repisa' + (F.barras.length ? ' o el soporte del tubo.' : '.'),
            'Pon 2 framer en cada punta del travesaño.'] : [],
          ['Arma cada tapa' + (ents.length ? ' y cada repisa' : '') + ' (en el taller o en el piso): canal al frente y atrás, y sus travesaños (abre «Medidas de cada pieza»).',
            'Mete cada tapa arriba, entre sus dos patas, pegada al techo. Aprieta con la pinza, pon un framer a cada **15 cm** y fíjala al techo a cada **60 cm**.'],
          G.bajo && (G.bajo[0] || G.bajo[G.xs.length - 1]) ? ['Del lado del lavabo, la tapa pasa **encima** del costado bajo: atorníllala de arriba hacia abajo a cada 15 cm.'] : [],
          ents.length ? ['Antes de cada repisa, mide de metal a metal a su altura. Debe dar lo del hueco (± 2 mm).',
            'Apoya la repisa en dos pedazos de poste parados, cortados a la altura de la tabla.',
            'Mete la repisa entre sus patas, junto a su travesaño de apoyo.',
            'Nivélala, apriétala y pon framer a cada **15 cm** de cada lado.'] : [],
          ['Toma una foto del esqueleto completo.']),
      refT: 'Medidas de cada pieza', ref: agrupar(verts.concat(tapas, ents), bast).concat(ents.filter(x => x.tipo === 'ent').map(alturaEnt)),
      rev: ['Cada poste derecho (a plomo): máximo **2 mm** de diferencia de arriba a abajo.']
        .concat(conApoyo.length ? ['Centro de cada travesaño en su marca de la vara, **± 2 mm**.'] : [],
          ['Cada tapa y repisa a nivel: con un nivel de 1 m, que no quepan más de **2 mm** debajo de la punta.'],
          huecosN.length ? ['Huecos de metal a metal como el trazo, **± 2 mm**.'] : [], ['La línea del frente no se separa del hilo más de **2 mm**.']),
      mal: (conApoyo.length ? ['Si un travesaño quedó fuera de su marca: quítale los framer y ponlo en su marca. No muevas la marca.'] : []).concat(viejo.mal) };
  }
  /* v39 · el tubo ya no lleva refuerzo aparte: la pata trae su travesaño a la altura del tubo */
  if (F.ledMl > 0 || F.barras.length) {
    const alturasTubo = [...new Set(F.barras.map(b => cm1((b.y0 + b.y1) / 2)))].join(', ');
    P.push({ id: 'refuerzos', e: 'Armar estructura', t: F.barras.length && F.ledMl > 0 ? 'Marcar los tubos y pasar el cable del LED antes de forrar' : F.ledMl > 0 ? 'Pasar el cable del LED antes de forrar' : 'Marcar dónde van los tubos antes de forrar', p: F.ledMl > 0 ? 'electrico' : 'oficial', f: 0.25 + (F.ledMl > 0 ? 1 : 0), foto: 'Instalaciones antes de tapar',
      c: (F.barras.length ? 'Tubo para colgar: centro a ' + alturasTubo + ' cm; sus soportes van al travesaño que la pata trae para eso. ' : '') + (F.ledMl > 0 ? 'Tira LED ' + (LED_N[q.ledCol] || 'cálida') + ': ' + fm(F.ledMl) + ' m; cable antes de cerrar.' : ''),
      que: 'Dejar marcado ' + (F.barras.length ? 'dónde quedó el travesaño del tubo' : '') + (F.barras.length && F.ledMl > 0 ? ' y ' : '') + (F.ledMl > 0 ? 'pasado el cable del LED' : '') + ', antes de que la tabla lo tape.',
      nec: 'plumón' + (F.ledMl > 0 ? ', cable, fuente de 12 V y cinta de aislar.' : '.'),
      det: (F.barras.length ? ['El centro del tubo va a **' + alturasTubo + ' cm**. La pata ya trae su travesaño a esa altura.', 'Marca con plumón en el piso y en el muro dónde quedó ese travesaño. Así lo encuentras después.'] : [])
        .concat(F.ledMl > 0 ? ['Tira LED ' + (LED_N[q.ledCol] || 'cálida') + ': **' + fm(F.ledMl) + ' m**.', 'Pasa el cable antes de cerrar con tabla.', 'Deja la fuente en un lugar con aire y fácil de cambiar.', 'Toma una foto de los cables antes de tapar.'] : []),
      rev: (F.barras.length ? ['Las marcas del travesaño del tubo se ven en el piso y en el muro.'] : []).concat(F.ledMl > 0 ? ['El cable llega a donde va cada tira, sin quedar apretado.'] : []),
      mal: ['Si ya tapaste sin marcar: busca el travesaño con un imán o con la vara de alturas, antes de taladrar.'] });
  }
  P.push(
    { id: 'cortar-hojas', e: '🏠 En el taller', t: 'Cortar toda la tabla y marcarla', p: 'ayudante', r: 25, q: F.hojas.length,
      c: '🏠 En el taller, el mismo día que el metal. ' + F.hojas.length + ' hojas de ' + F.FR.n.toLowerCase() + ': corta todas las tablas siguiendo el plano de corte y escribe en cada pedazo su etiqueta. Lleva 1 hoja extra. Tiras del canto: ' + cantoTxt + '.',
      que: '🏠 En el taller, el mismo día que el metal: cortar todas las tablas siguiendo el plano de corte y escribirle a cada pedazo su nombre. Así no se desperdicia tabla y en la obra solo se atornilla.',
      nec: F.hojas.length + ' hojas de ' + F.FR.n.toLowerCase() + ' y 1 extra, ' + (F.pb ? 'cúter de carburo o pulidora con disco de diamante, cubrebocas' : 'cúter') + ', regla de 1.22 m, cepillo de tablaroca y plumón.',
      /* v42 · se corta en el taller: las medidas salen de los metales ya cortados exactos, no hace falta esperar el esqueleto */
      det: ['Las medidas salen de los metales ya cortados: no hace falta esperar a que se arme el esqueleto.',
        'Corta todas las tablas siguiendo el plano de corte.',
        'Escribe en cada pedazo su nombre: T cielo, E1 arriba, C1 cara de afuera…',
        F.pb ? 'El tablacemento se corta con cúter de carburo por las dos caras, o con la pulidora y disco de diamante, afuera y con cubrebocas.' : 'Corta con el cúter por la cara y quiebra. Pásale el cepillo a la orilla.',
        alTecho ? 'Este mueble va al techo: **no** lleva tabla arriba.' : 'La tabla de arriba es **una sola pieza** de ' + cm1(G.W - G.eL - G.eR) + ' × ' + cm1(G.D - eFr) + ' cm' + (G.W - G.eL - G.eR > HOJA.l ? ' (más larga que la hoja: va en dos, con la junta encima de una pata).' : '.'),
        desn ? '⚠️ El piso está desnivelado: las tablas que tocan el piso ya vienen **' + cm1(desn) + ' cm** más largas. No las recortes aquí: se recortan en la obra, en su lugar.' : '',
        'Tiras del canto: ' + cantoTxt + '.',
        'Amarra los pedazos por mueble y llévalos acostados. Lleva también la hoja extra y los sobrantes grandes.'].filter(Boolean),
      refT: 'Pedazos de tabla de cada pata (alto × fondo, en cm)', ref: tramosPatas,
      rev: ['Cada pedazo tiene su nombre.', 'Cuenta los pedazos contra el plano de corte: no falta ninguno.'],
      mal: ['Si un pedazo salió mal: córtalo de los sobrantes o de la hoja extra, y anótalo en la bitácora.', 'Si en la obra un pedazo entra apretado: rebájale la orilla con el cepillo. Si quedó corto más de **3 mm**: córtalo nuevo de la hoja extra.'] },
    /* v42 · el hueco del lavabo se corta ANTES de atornillar la tapa (antes el paso pedía cortar el cielo ya puesto) */
    ...lavs.map((v, i) => ({ id: 'lavabo-hueco' + (lavs.length > 1 ? i + 1 : ''), e: 'Forrar', t: 'Hueco del lavabo en la tapa, antes de forrarla' + (lavs.length > 1 ? ' ' + (i + 1) : ''), p: 'oficial', f: 0.75, foto: 'Hueco del lavabo',
      c: 'Antes de atornillar la tapa: hueco de ' + cm1(CORTE_LAV.w) + ' × ' + cm1(CORTE_LAV.d) + ' cm en la tabla de arriba y en el cielo, de ' + cm1(v.x0) + ' a ' + cm1(v.x1) + ' cm desde la izquierda y de ' + cm1(G.D - v.zf) + ' a ' + cm1(G.D - v.zb) + ' cm desde el frente. Calca el vaso con el lavabo en mano.' + (v.av.length ? ' ¡ATENCIÓN! ' + v.av.join(' ') : ''),
      que: 'Cortar el hueco del lavabo en las dos tablas de la tapa **antes** de atornillarlas. Ya puestas, el corte sale chueco y tarda el doble.' + (v.av.length ? ' ⚠️ ' + v.av.join(' ') : ''),
      nec: 'el lavabo, la tabla de arriba y el cielo de la tapa del lavabo (ya cortados en el taller), plumón, cinta, dos burros, taladro y la multiherramienta (la que corta y lija), caladora o segueta.',
      det: ['Pasa por el hueco de abajo el desagüe, el sifón y las mangueras. Después ya no caben.',
        'Detrás del vaso deja **' + cm1(Math.max(0, v.zb + 0.01 - c)) + ' cm** libres: ahí no van travesaños ni tornillos.',
        escM ? '⚠️ Muro del costado chueco: la tabla de arriba viene **' + cm1(escM) + ' cm** más ancha. **Primero** preséntala, raya con el taquito y el lápiz la forma del muro y recórtala. Así el hueco se mide bien desde el muro.' : '',
        'Pon en su lugar, sin tornillos, la tabla de arriba.',
        'Pon el lavabo de cabeza encima y calca el vaso con plumón.',
        'Revisa que el calco caiga en el corte: de **' + cm1(v.x0) + ' a ' + cm1(v.x1) + ' cm** desde la izquierda y de **' + cm1(G.D - v.zf) + ' a ' + cm1(G.D - v.zb) + ' cm** desde el frente.',
        'Baja la tabla y corta el hueco en el suelo, apoyada en dos burros.',
        'Usa esa tabla de molde: calca el hueco en el cielo y córtalo igual.'].filter(Boolean),
      rev: ['Los dos huecos quedan uno encima del otro y caen entre los travesaños del marco.', 'El vaso entra sin forzarlo y el borde asienta parejo.'],
      mal: ['Si el calco no cae en el corte: ⚠️ no cortes. 🆘 pide ayuda.', 'Si el hueco quedó chico: agrándalo con la caladora, poco a poco, hasta que entre el vaso.'],
      refT: 'Medidas del lavabo y del corte',
      ref: ['Medidas del lavabo: borde ' + cm1(LAV.L) + ' × ' + cm1(LAV.A) + ' cm, vaso por dentro ' + cm1(LAV.intL) + ' × ' + cm1(LAV.intA) + ' cm, altura ' + cm1(LAV.alto) + ' cm, cerámica de ' + cm1(LAV.gr) + ' cm. Lados del borde ' + cm1(LAV.lat) + ' cm, frente ' + cm1(LAV.frente) + ' cm, atrás (llave) ' + cm1(LAV.atras) + ' cm. El borde queda ' + cm1(LAV.borde) + ' cm arriba de la tapa.',
        'Entre los metales de las divisiones: ' + cm1(v.metalGap) + ' cm. Hueco terminado del módulo (de tabla a tabla): ' + cm1(v.huecoReal) + ' cm (restando ' + cm1(eFr) + ' cm de tabla' + (F.pvc ? ' y placa PVC' : '') + ' de cada lado).',
        'Corte en la tapa: de ' + cm1(v.x0) + ' a ' + cm1(v.x1) + ' cm desde la izquierda del mueble (' + cm1(CORTE_LAV.w) + ' cm de ancho) y de ' + cm1(G.D - v.zf) + ' a ' + cm1(G.D - v.zb) + ' cm desde el frente (' + cm1(CORTE_LAV.d) + ' cm de fondo). Queda libre entre los dos travesaños del marco y entre los canales del frente y de atrás.',
        'Borde del lavabo: de ' + cm1(v.rx0) + ' a ' + cm1(v.rx1) + ' cm desde la izquierda y a ' + cm1(G.D - v.rimF) + ' cm del frente del mueble hacia atrás.',
        'Llaves: el canal de atrás de la tapa va pegado al muro y ocupa ' + cm1(c) + ' cm; el borde del lavabo empieza a ' + cm1(Math.max(0, v.rimB)) + ' cm del muro (canal + ' + cm1(Math.max(0, v.rimB - c)) + ' cm de holgura, mínimo ' + cm1(HOLG_LLAVE) + ' cm). Así la llave y las mangueras no quedan pegadas a la pared. Orificio de la llave (4 cm de diámetro) en el borde del lavabo, al centro del lavabo: a ' + cm1(v.cx) + ' cm desde la izquierda del mueble; confirma su posición en el propio lavabo.',
        'El cielo de la tapa lleva el mismo corte del vaso (' + cm1(CORTE_LAV.w) + ' × ' + cm1(CORTE_LAV.d) + ' cm), justo debajo del de arriba. La salida del desagüe cae al centro del vaso.'] })),
    { id: 'forro-h', e: 'Forrar', t: 'Forrar primero lo acostado: cielos y caras de arriba', p: 'todos', r: 15, q: F.m2 * 0.45, foto: 'Planchas forradas',
      c: sobre ? (ents.length ? 'Primero el cielo (cara de abajo) de cada repisa, de metal a metal; luego la cara de arriba de cada repisa y ' : '') + 'la tabla de arriba, una sola pieza. El cielo de la tapa va después, cuando las patas ya estén forradas.'
        : 'Primero el cielo (cara de abajo) de cada tapa y repisa, de metal a metal; luego la cara de arriba de cada repisa' + (alTecho ? '. Va al techo: sin tabla arriba.' : ' y al final la tabla de arriba, una sola pieza.'),
      que: sobre ? 'Atornillar ' + (ents.length ? 'las tablas de abajo (cielos) y de arriba de cada repisa, y ' : '') + 'la tabla de arriba del mueble.' : 'Atornillar las tablas de abajo (cielos) y de arriba de cada tapa y repisa.',
      nec: 'las tablas cortadas en el taller, ' + F.FR.torn.toLowerCase() + ', atornillador con tope (deja el tornillo hundido sin romper el papel) y cepillo de tablaroca.',
      det: (sobre ? (ents.length ? ['Pon primero el **cielo** de cada repisa: la tabla de abajo, de metal a metal.', 'Atorníllalo a los travesaños de la punta y a los canales.', 'Luego la cara de **arriba** de cada repisa, de metal a metal.'] : [])
          .concat(['⚠️ El cielo de la tapa **todavía no**: va después de forrar las patas.'])
        : ['Pon primero el **cielo** de cada tapa y repisa: la tabla de abajo, de metal a metal.',
        'Atorníllalo a los travesaños de la punta y a los canales.',
        'Luego la cara de **arriba** de cada repisa, de metal a metal.']).concat([
        alTecho ? 'Este mueble va al techo: no lleva tabla arriba.' : 'Al final, la tabla de arriba: una sola pieza encima de todo, atornillada a los canales.',
        !alTecho && escM && !lavs.length ? '⚠️ La tabla de arriba viene **' + cm1(escM) + ' cm** más ancha del lado del muro chueco: preséntala, raya con el taquito y el lápiz la forma del muro, recórtala y luego atorníllala.' : '',
        lavs.length ? (sobre ? 'La tabla de arriba del lavabo ya lleva su hueco' : 'La tapa del lavabo ya lleva su hueco') + ': revisa que caiga entre los travesaños antes de atornillar.' : '',
        F.pb ? 'Tornillo a cada **20 cm**, a ras, sin romper la malla.' : 'Tornillo a cada **30 cm**, hundido sin romper el papel.',
        '⚠️ Todavía no pongas las tablas de las patas ni las tiras del canto.']).filter(Boolean),
      rev: ['Ninguna orilla de tabla queda al aire: todas caen sobre metal.'].concat(alTecho ? [] : ['La tabla de arriba queda a **' + H0 + ' cm** del punto más alto del piso, ± 2 mm, y a nivel.']),
      mal: ['Si una orilla queda al aire: pon debajo un pedazo de poste atornillado al metal, y atornilla la tabla ahí.', 'Si un pedazo no entra: no lo fuerces. Rebájale la orilla con el cepillo.'] },
    { id: 'forro-div', e: 'Forrar', t: 'Forrar las patas', p: 'todos', r: 15, q: F.m2 * 0.55, foto: 'Patas forradas',
      c: 'Por dentro, las patas se forran en tramos entre las planchas ya forradas' + (sobre ? ', el de arriba hasta el metal de la tapa' : '') + '; por fuera, la cara de afuera de C1 y C2 va entera de piso a ' + H0 + ' cm.' + (sobre ? ' Al final, el cielo de la tapa, entre las tablas de las patas.' : ''),
      que: 'Tapar las patas con tabla: por dentro en pedazos, entre las repisas; por fuera, de una sola pieza.',
      nec: 'los pedazos de las patas, ' + F.FR.torn.toLowerCase() + ', atornillador con tope, cepillo de tablaroca' + (desn ? ', lápiz y cúter.' : '.'),
      tabla: tablaCliente,
      det: [sobre ? 'Por dentro: el pedazo de arriba sube hasta el metal de la tapa' + (ents.length ? '; los demás, apretados entre repisa y repisa.' : '.') : 'Por dentro: mete cada pedazo apretado entre el cielo y la repisa de abajo.',
        'Por fuera: la cara de afuera de C1 y C2 va **entera**, del piso a ' + H0 + ' cm.' + (peg.length ? ' El costado pegado al muro no lleva tabla por fuera.' : ''),
        desn ? 'El piso está desnivelado: pon la tabla, raya con lápiz la forma del piso y recórtala. Que no quede rendija.' : '',
        'Si en el esqueleto doblaste un canal por un muro salido: pon la tabla, raya la forma del muro y recórtala.',
        F.pb ? 'Tornillo a cada **20 cm**.' : 'Tornillo a cada **30 cm**, hundido sin romper el papel.',
        sobre ? 'Al final, el **cielo de la tapa**: entra entre las tablas de las patas y se atornilla al travesaño que va junto a cada pata y a los canales.' : '',
        sobre && lavs.length ? 'El cielo de la tapa del lavabo ya lleva su hueco: que quede justo debajo del hueco de la tabla de arriba antes de atornillarlo.' : '',
        '⚠️ Todavía no pongas las tiras del canto: van al final.'].filter(Boolean),
      refT: 'Pedazos de cada pata (alto × fondo, en cm)', ref: tramosPatas,
      rev: ['Mide cada espacio entre repisas, ya forrado: igual que la tabla de arriba, **± 2 mm**.'],
      mal: ['Si un espacio no da por más de 2 mm: revisa si la repisa se bajó. Afloja, súbela a su marca y vuelve a atornillar.', 'Si falta más de 1 cm: 🆘 pide ayuda antes de seguir.'] },
    { id: 'cantos', e: 'Forrar', t: 'Poner las tiras del canto del frente', p: 'oficial', r: 30, q: F.esq / 2, foto: 'Forro terminado',
      c: 'Tiras del canto en el frente de cada pata, tapa y entrepaño: ' + cantoTxt + '. Primero las de las patas; luego las de tapas y entrepaños. A ras, sin escalones.',
      que: 'Tapar con tiras las orillas de las tablas que se ven de frente.',
      a: F.pvc ? 'Barrer y aspirar los recortes; tener listo el material de los cielos' : 'Barrer y aspirar los recortes; cortar el esquinero a la medida de cada canto',
      nec: 'las tiras del canto, ' + F.FR.torn.toLowerCase() + ', atornillador con tope' + (desn || escM ? ', lápiz, un taquito de madera y la multiherramienta.' : '.'),
      det: ['Primero las tiras de las patas, enteras del piso a **' + H0 + ' cm**.',
        desn ? 'El piso está desnivelado: raya abajo la forma del piso y recórtala.' : '',
        /* v42 · muro del costado chueco: la tira de la pata pegada viene más ancha y se «escribe» contra el muro */
        escM ? '⚠️ El muro del costado está chueco: la tira de ' + peg.join(' y ') + ' viene **' + cm1(escM) + ' cm** más ancha. Preséntala a ras con la cara de adentro, recarga el taquito con el lápiz en el muro y bájalo: queda rayada la forma del muro. Recórtala con la multiherramienta y atorníllala.' : '',
        peg.length ? 'Donde la tira toca el muro: si queda rendija de más de **3 mm**, recórtala mejor; la de 3 mm o menos la cierra el sellador al final.' : '',
        'Luego las de las tapas y repisas, entre las de las patas.',
        'Que queden a ras con las caras: sin escalón.'].filter(Boolean),
      refT: 'Medida de las tiras', ref: ['Tiras del canto: ' + cantoTxt + '.'],
      rev: ['Pasa la mano por cada canto: no se siente escalón.'],
      mal: ['Si hay un escalón de más de 1 mm: quita la tira y vuelve a ponerla, o líjala.'] },
    ...(F.pvc ? [
    { t: 'Cielos: cinta y ' + (F.pb ? 'basecoat' : 'pasta'), p: 'oficial', f: 0.5, r: 35, q: F.m2Tex, s: 1,
      c: 'Solo los cielos: la cara de abajo de la tapa y de cada plancha (' + fm(F.m2Tex) + ' m²). ' + (F.pb ? 'Cinta de malla y basecoat' : 'Cinta y pasta') + ' en juntas y tornillos, y remata la orilla con el costado. Lo demás no lleva pasta: ahí va la placa PVC.',
      /* v42 · acabados también en 5 partes */
      que: 'Dejar lisos los cielos: la tabla de abajo de la tapa y de cada repisa. Lo demás no lleva ' + (F.pb ? 'basecoat' : 'pasta') + ': ahí va la placa PVC.',
      nec: (F.pb ? 'cinta de malla, basecoat' : 'cinta, pasta') + ' y espátula.',
      det: F.pb ? ['Pon cinta en cada junta de los cielos.', 'Cubre con basecoat la cinta y cada tornillo.', 'Remata la orilla donde el cielo junta con la pata.', 'Deja secar 24 h.']
        : ['Junta de fábrica (orilla rebajada): cinta de **malla** y Easy Set 45 encima, apretando para que llene la malla.', 'Junta cortada y esquina con la pata: Easy Set, **cinta de papel** encima y aplánala con la espátula.', 'Tornillos: dos pasadas cruzadas con la espátula chica.', '⏱️ Cuando ya no se raye con la uña (1 a 2 h): raspa los bordos con la espátula y dale la segunda mano de Easy Set. No lijes entre manos.', 'Al final, una mano muy delgada de Redimix con la de 12.', 'Deja secar hasta el día siguiente.'],
      rev: ['Pasa la mano: no se sienten la cinta ni los tornillos.'],
      mal: ['Si se nota la junta: dale otra mano delgada y más ancha.'].concat(F.pb ? [] : ['Si usaste pasta de secado (la de cubeta o la normal en polvo): espera 24 h entre manos.']) },
    { t: 'Cielos: sellador y texturizado', p: 'pintor', f: 0.5, r: 30, q: F.m2Tex, s: 1,
      c: 'Sellador y luego el texturizado que indique CLC, parejo en todos los cielos. Hazlo antes de la placa para no mancharla; protege las orillas con cinta.',
      que: 'Sellar y texturizar los cielos. Va antes de la placa PVC, para no mancharla.',
      nec: 'sellador, el texturizado que diga CLC, rodillo y cinta de papel.',
      det: ['Protege las orillas con cinta.', 'Primero el sellador. Deja secar.', 'Luego el texturizado, parejo en todos los cielos.'],
      rev: ['Todos los cielos con el mismo dibujo, sin partes pelonas.'],
      mal: ['Si una parte quedó dispareja: dale otra pasada solo ahí.'] },
    { t: 'Cortar placa PVC según el acomodo', p: 'ayudante', f: 0.5, r: 12, q: F.placasPvc.length,
      c: F.placasPvc.length + ' placas PVC. ' + 'Con la cortadora de tiras (la de tablaroca): ponla al ancho de la tira y pásala a lo largo de la placa; la veta corre a lo largo de la tira. Luego corta cada pieza de la tira con cúter y escuadra, en el orden del acomodo.' + ' Primero la cara de afuera de cada costado y, de lo que sobra de esa misma tira, la plancha: así la veta sube por el costado y sigue en la plancha. Escribe en el plástico de cada pieza su número y su nombre. No quites el plástico protector.',
      que: 'Cortar todas las placas PVC en tiras con la cortadora, siguiendo la veta, y numerar cada pieza.',
      nec: F.placasPvc.length + ' placas PVC, la cortadora de tiras, cúter, escuadra y plumón.',
      det: ['Abre el acomodo de placa PVC (pestaña Cortes). Cada pieza trae su número: 1, 2, 3…',
        'Pon la cortadora al ancho de la tira que dice la placa y pásala a lo largo. La veta corre a lo largo de la tira.',
        'Corta las tiras angostas primero, desde la orilla; la ancha es la que queda al final.',
        'Corta cada tira en piezas con cúter y escuadra, de un extremo al otro, en el orden de los números.',
        'Costado y plancha salen de la misma tira: primero la cara de afuera del costado y, de lo que sobra, la plancha. Así la veta sube por el costado y sigue en la plancha.',
        'Con plumón, escribe en el plástico de cada pieza su número y su nombre (por ejemplo «3 · C1 cara de afuera») y una flecha ↑ hacia donde corre la veta.',
        '⚠️ No quites el plástico protector.'],
      rev: ['Cuenta las piezas contra el acomodo: están todos los números.', 'Cada pieza tiene número, nombre y flecha de la veta.'],
      mal: ['Si una pieza salió mal: avisa al encargado antes de abrir otra placa. Sácala de la misma tira si sobra, para que la veta siga.'] },
    { t: 'Placa PVC en planchas, lados e interiores', p: 'oficial', r: 6, q: F.m2Pvc,
      c: 'Sobre el forro limpio, seco y plano. Va en la cara de arriba de la tapa y de cada plancha, los costados por dentro y por fuera, el fondo de cada hueco y los cantos del frente (' + fm(F.m2Pvc) + ' m²). Los cielos NO llevan placa. Adhesivo para placa PVC, cantos con perfil o corte a 45° y silicón del color en los remates. Quita el plástico al final.',
      que: 'Pegar la placa PVC en todo lo que se ve, menos en los cielos.',
      nec: 'las placas cortadas, adhesivo para placa PVC, cúter y silicón del color de la placa.',
      a: 'Pasar las piezas por número y limpiar cada cara antes de que la peguen',
      det: ['Limpia el forro: seco, plano y sin polvo.',
        'Debajo de la placa **no** lleva cinta ni pasta. Solo si hay un hueco o un escalón de más de **1 mm**: rellénalo con Easy Set y ráspalo a ras con la espátula.',
        '⚠️ Nunca rellenes con silicón: el adhesivo de la placa no pega sobre el silicón.', 'En el fondo de cada hueco va el muro: quítale el polvo y la pintura floja para que pegue.', 'Pega la placa arriba de la tapa y de cada repisa, en las patas por dentro y por fuera, en el fondo de cada hueco y en los cantos del frente.', 'Pega cada pieza donde dice su número y nombre, con la flecha de la veta como la marcaste: hacia arriba en lo parado y a lo largo en las planchas. El costado y su plancha van seguidos, para que la veta siga.', '⚠️ Los cielos **no** llevan placa.']
        .concat(lavs.length ? ['En la tapa del lavabo, corta la placa con el mismo hueco: calca desde abajo por el hueco de la tabla.'] : [],
          ['En los cantos, perfil o corte a 45°.', 'Silicón del color en los remates.', 'Al final, quita el plástico.']),
      rev: ['Sin burbujas ni orillas levantadas.', 'La veta sube por los costados y sigue en la plancha, sin cortes de dibujo.'],
      mal: ['Si una orilla se levanta: ponle adhesivo y sujétala con cinta hasta que pegue.'] }] : F.pb ? [
    { t: 'Esquinero, cinta de malla y basecoat', p: 'oficial', r: 35, q: F.m2, s: 1,
      c: 'Esquinero galvanizado en los cantos del frente (' + fm(F.esq) + ' m). Cinta de malla de fibra de vidrio en juntas y basecoat encima; cubre tornillos. Deja secar.',
      que: 'Proteger las esquinas del frente y tapar juntas y tornillos.',
      nec: fm(F.esq) + ' m de esquinero galvanizado, cinta de malla, basecoat y llana.',
      det: ['Pon esquinero en los cantos del frente, derecho.', 'Cinta de malla en cada junta.', 'Basecoat encima de la cinta y de cada tornillo.', 'Deja secar.'],
      rev: ['No se ven la malla ni los tornillos.'],
      mal: ['Si se ve la malla: dale otra mano delgada.'] },
    { t: 'Segunda mano de basecoat y planitud', p: 'oficial', r: 45, q: F.m2, s: 1, c: 'Mano delgada para emparejar; revisa con regla que la cubierta quede plana para el lavabo o el producto.',
      que: 'Dejar la tapa plana, para que el lavabo o lo que lleve asiente bien.',
      nec: 'basecoat, llana y regla.',
      det: ['Dale una mano delgada para emparejar.', 'Pasa la regla encima de la tapa, a lo largo y a lo ancho.'],
      rev: ['Con la regla encima, no caben más de **2 mm** debajo.'],
      mal: ['Si hay bordo: líjalo. Si hay hueco: otra mano delgada ahí.'] }] : [
    /* v42 · método CLC de pasta (lo confirmó Javier): malla en juntas de fábrica, papel en juntas cortas y esquinas de adentro,
       dos manos de Easy Set 45 el mismo día (se raspa con espátula, no se lija entre manos) y una sola mano final muy delgada de Redimix.
       La tabla contra muro, piso o techo de concreto NO lleva cinta ni pasta: se sella con sellador flexible (zona sísmica) */
    { t: 'Esquinero, cinta y primera mano de pasta', p: 'oficial', r: 40, q: F.m2,
      c: 'Esquinero vinílico en los cantos del frente (' + fm(F.esq) + ' m), asentado en Easy Set, sin clavos. Malla en juntas de fábrica y papel en juntas cortas y esquinas de adentro. Dos manos de Easy Set 45 el mismo día: entre una y otra, 1 a 2 h y se raspa con espátula, sin lijar. Donde la tabla toca muro, piso o techo de concreto, no lleva cinta ni pasta.',
      que: 'Poner esquineros y cintas, y dar las dos manos de Easy Set el mismo día. Rellena lo que tiene que rellenar y no se encoge. El esquinero es vinílico: no se oxida con el salitre de la costa.',
      nec: fm(F.esq) + ' m de esquinero vinílico (de PVC), cinta de malla blanca, cinta de papel, Easy Set 45 en polvo, cubeta limpia, agua, tijera y espátulas de 6, 8 o 10 pulgadas.',
      det: ['Mezcla la Easy Set en cubeta limpia. ⚠️ Solo lo que uses en **30 min**: después se endurece en la cubeta.',
        '**Esquinero vinílico** en cada canto del frente: unta Easy Set en las dos caras de la orilla, asienta el esquinero derecho y apriétalo con la espátula. Raspa lo que salga. No lleva clavos ni grapas.',
        'Donde se juntan dos esquineros (canto de pata con canto de repisa): córtalos a 45° con la tijera, para que casen sin bordo.',
        '**Junta de fábrica** (la orilla larga, rebajada): pega la **malla** y cúbrela con Easy Set, apretando para que llene la malla.',
        '**Junta cortada** y **esquina de adentro** (tabla con tabla): primero Easy Set, luego la **cinta de papel** encima. Aplánala con la espátula, sin burbujas.',
        '**Tornillos**: dos pasadas cruzadas con la espátula chica (una de arriba abajo y otra de lado).',
        '⚠️ Donde la tabla toca el muro, el piso o el techo de concreto: **sin cinta ni pasta**. Esa unión se sella al final con sellador flexible.',
        '⏱️ Cuando ya no se raye con la uña (1 a 2 h): raspa los bordos con la espátula. **No lijes**: está dura pero húmeda y tapa la lija.',
        'Segunda mano de Easy Set, el mismo día: en la junta de fábrica con la de **8 o 10**; en la junta cortada con la de **10**.',
        'Espera otra vez a que no se raye con la uña y raspa los bordos.',
        'Lava la cubeta y la espátula entre cada mezcla.'],
      rev: ['No se ven la cinta ni los tornillos.', 'Cada esquinero derecho: con el nivel encima, sin panza.', 'Antes de cada mano, la de abajo ya no se raya con la uña.', 'Ninguna unión con concreto lleva pasta.'],
      mal: ['Si un esquinero quedó chueco: quítalo antes de que endurezca la pasta y vuelve a asentarlo.', 'Si la pasta empezó a endurecer en la cubeta: tírala. No le pongas agua ni la revuelvas con pasta nueva.', 'Si a la malla se le ven los cuadros: otra pasada de Easy Set apretando, antes de la segunda mano.', 'Si quedó una burbuja en el papel: córtala con el cúter, mete pasta y aplánala.'] },
    { t: 'Segunda mano de pasta', p: 'oficial', r: 50, q: F.m2, s: 1, c: 'Mano final muy delgada de Redimix con la de 12: centrada en las juntas de fábrica y en dos pasadas, una de cada lado, en las juntas cortas. Arriba de cada repisa, bien lisa. Seca hasta el día siguiente.',
      que: 'Dejar todo liso con una sola mano final, muy delgada, de Redimix. Mientras más delgada, más rápido seca y menos se lija.',
      nec: 'Redimix, un chorrito de agua, espátula de 12 pulgadas y un ventilador.',
      det: ['Si el Redimix viene espeso, rebájalo con un chorrito de agua.',
        'Junta de fábrica: una pasada con la de **12**, centrada.',
        'Junta cortada: dos pasadas con la de **12**, **una a cada lado** de la junta. Que quede abierta de **30 a 40 cm**: así no se nota la panza.',
        'Pásala casi raspando: que apenas cubra. Si se ve la textura de la mano de abajo, está bien.',
        'Arriba de cada repisa, déjala bien lisa: ahí se ponen las cosas.',
        '⏱️ Pon el ventilador apuntando al mueble. Deja secar hasta el día siguiente.'],
      rev: ['Ya no se nota dónde estaba la junta.', 'Con la regla encima de una junta cortada no se ve panza.'],
      mal: ['Si se nota la junta: otra pasada delgada más ancha, no más gruesa. Mientras menos pasta sobre, menos lijas.'] },
    /* v42 · en el mueble la rotorbital grande no cabe en los huecos: adentro se lija a mano y las esquinas con la multiherramienta DeWalt */
    { t: 'Lijado y resanes', p: 'todos', r: 60, q: F.m2, c: 'Solo con la pasta blanca y pareja: si hay manchas grises, todavía está húmeda y tapa la lija. Adentro de los huecos, a mano con lija o esponja; las esquinas, con la multiherramienta DeWalt. Las caras grandes de afuera, con la rotorbital si cabe. Luz de lado para ver ondas. Cubrebocas y lentes.',
      que: 'Dejar todo liso, listo para pintar. Adentro del mueble la lijadora grande no cabe: se lija a mano y las esquinas con la multiherramienta.',
      nec: 'lija de grano 120 a 150 con taco, esponja de lijar, la multiherramienta DeWalt con su lija de triángulo, la rotorbital (solo para las caras grandes de afuera), una lámpara, cubrebocas y lentes.',
      det: ['Revisa el color: **blanco y parejo** = ya secó. Si hay manchas grises, todavía está húmeda: espera, o la lija se tapa.',
        'Pon la lámpara de lado: así se ven las ondas.',
        'Adentro de cada hueco (cielos, repisas y patas): lija **a mano** con taco o esponja, ligera y sin apretar.',
        '⏱️ Esquinas de adentro y orillas junto al muro: con la **multiherramienta DeWalt** y su lija de triángulo. Llega a la esquina sin lastimarte la mano con el concreto.',
        'Con la multiherramienta, no te detengas en un lugar ni toques los esquineros: hace hoyo o los raya.',
        'Caras grandes de afuera (los costados C1 y C2' + (alTecho ? '' : ' y la tabla de arriba') + '): con la **rotorbital** si cabe, siempre en movimiento.',
        'Resana lo que falte.']
        .concat(pinta ? ['⏱️ Antes de pintar, ya con el polvo limpio: así el sellador queda pintado con todo el mueble.'].concat(sellado) : []),
      rev: ['Con la lámpara de lado no se ven ondas ni rayas.'],
      mal: ['Si la lija se tapa: la pasta sigue húmeda. Para y espera a que quede blanca.', 'Si sigue la onda: resana, deja secar y lija otra vez.'] }]),
    ...(F.pvc ? [] : [acab ? { t: 'Recubrimiento de ' + acab, p: 'oficial', r: 10, q: F.m2, c: 'Sobre tablaroca limpia y seca. Cortes limpios en los cantos; no quites el plástico protector hasta el final.',
        que: 'Poner el recubrimiento de ' + acab + '.',
        nec: 'el recubrimiento, su pegamento, cúter y regla.',
        det: ['Revisa que la tabla esté limpia y seca.', 'Cortes limpios en los cantos.', 'No quites el plástico hasta el final.'],
        rev: ['Sin burbujas ni orillas levantadas.'],
        mal: ['Si una orilla se levanta: pégala otra vez antes de seguir.'] }
      : { t: 'Sellador y pintura a dos manos', p: 'pintor', r: 60, q: F.m2, s: 1, c: (F.pb ? 'Zona húmeda: sellador para tablacemento y pintura de esmalte. ' : '') + 'Sellador primero. Brocha en esquinas por dentro, rodillo chico en entrepaños. Color: ' + ({ blanco: 'blanco', gris: 'gris', negro: 'negro' }[f.fin] || 'el que indica el plano') + '. El muro de atrás de cada hueco también se resana y se pinta del mismo color (es el fondo del mueble).',
        que: 'Pintar todo el mueble. El muro de atrás de cada hueco también se pinta: es el fondo del mueble. Ya va resanado y sellado desde el trazo.',
        nec: (F.pb ? 'sellador para tablacemento, pintura de esmalte' : 'sellador, pintura') + ' color ' + ({ blanco: 'blanco', gris: 'gris', negro: 'negro' }[f.fin] || 'el que indica el plano') + ', brocha y rodillo chico.',
        det: ['Revisa el muro de atrás de cada hueco: si quedó algún golpe al armar, resánalo ahora.']
          /* v42 · el tablacemento no tiene paso de lijado: las uniones con el concreto se sellan aquí, antes de pintar */
          .concat(F.pb ? sellado : [],
            ['Primero el sellador en todo lo nuevo. Deja secar.', '⏱️ Pinta por hueco, de arriba hacia abajo: cielo, muro de atrás, patas y al final la repisa. Así lo que escurre cae en lo que aún no pintas.', 'Esquinas por dentro con brocha; lo plano con rodillo chico.', 'Dos manos. Entre una y otra, espera lo que diga la lata.']),
        rev: ['Color parejo, sin manchas ni escurridos.'],
        mal: ['Si hay una mancha o un escurrido: lija suave y retoca.'] }]),
    /* v42 · el lavabo se pega con el acabado ya hecho: si se pega antes, la pasta, la pintura o la placa PVC lo ensucian y lo rodean mal */
    ...lavs.map((v, i) => ({ id: 'lavabo' + (lavs.length > 1 ? i + 1 : ''), e: 'Revisión', t: 'Pegar y probar el lavabo' + (lavs.length > 1 ? ' ' + (i + 1) : ''), p: 'oficial', f: 0.75, foto: 'Lavabo instalado',
      c: 'Con el acabado ya hecho: pega el lavabo (' + cm1(LAV.L) + ' × ' + cm1(LAV.A) + ' cm) con silicón sanitario, sin tapar el rebosadero; conecta desagüe y mangueras y prueba con agua.',
      que: 'Pegar el lavabo en su hueco, conectarlo y dejarlo sin fugas. Va al final, para que la pasta y la pintura no lo manchen.',
      nec: 'el lavabo, silicón sanitario, cinta de teflón, trapo, alcohol y una cubeta de agua.',
      det: ['Limpia con alcohol la orilla del hueco y el borde de abajo del lavabo.',
        'Pon un cordón de silicón sanitario alrededor del hueco.',
        'Asienta el lavabo derecho y aprieta parejo con las manos.',
        'Limpia el silicón que salga, en ese momento. No tapes el rebosadero (el hoyito de arriba del vaso).',
        'Conecta el desagüe, el sifón y las mangueras. Teflón en las roscas.',
        'Deja secar el silicón lo que diga el tubo antes de probar.',
        'Abre el agua 1 minuto y revisa por abajo con la mano y con luz.'],
      rev: ['Del muro al borde del lavabo hay **' + cm1(Math.max(0, v.rimB)) + ' cm**: la llave cabe sin pegar a la pared.', 'Con agua corriendo 1 minuto, abajo no cae ni una gota.', 'El borde no se mueve al empujarlo.'],
      mal: ['Si gotea una conexión: apriétala un cuarto de vuelta. Si sigue, desarma, pon teflón nuevo y prueba otra vez.', 'Si gotea el silicón: quítalo de esa parte, seca, sella otra vez y prueba cuando seque.'] })),
    /* v39 · solo habla de tubos o LED si el mueble los lleva (en CLC Studio «Luz LED: No» deja q.led en 0 y no hay tiras) */
    { id: 'final', e: 'Revisión', t: F.barras.length && F.ledMl > 0 ? 'Tubos, LED y revisión final con fotos' : F.barras.length ? 'Tubos y revisión final con fotos' : F.ledMl > 0 ? 'LED y revisión final con fotos' : 'Revisión final con fotos', p: 'oficial', f: 1 + F.barras.length * 0.25 + (F.ledMl > 0 ? 1 : 0), foto: 'Terminado',
      c: (F.barras.length ? 'Instala los tubos. ' : '') + (F.ledMl > 0 ? 'Conecta y prueba el LED. ' : '') + (pinta ? 'Revisa que las uniones con el concreto ya estén selladas y pintadas' : 'Sella con sellador flexible (nunca pasta) las uniones con muro, piso' + (alTecho ? ' y techo' : '')) + '; mide cada hueco y espacio contra «Medidas que ve el cliente» y toma las fotos de entrega.',
      que: 'Sellar las uniones, medir todo con la cinta y tomar las fotos de entrega.',
      a: 'Limpiar el mueble por dentro y por fuera, y sacar recortes y cajas',
      nec: (pinta ? 'sellador acrílico pintable y pintura para retocar' : 'sellador ' + (F.pvc ? 'del color de la placa' : 'acrílico') + ', cordón de espuma, cinta masking') + ', cinta métrica y tu teléfono.',
      tabla: tablaCliente,
      det: (F.barras.length ? ['Pon los tubos con sus soportes, atornillados al travesaño de la pata (donde lo marcaste).'] : [])
        .concat(F.ledMl > 0 ? ['Conecta el LED y préndelo para probarlo.'] : [],
          pinta ? ['Revisa que las uniones con el concreto ya estén selladas y pintadas (se sellaron antes de pintar). Si falta una: séllala con acrílico pintable y retócala.'] : sellado,
          ['Mide con la cinta cada hueco y cada espacio. Compara con la tabla.',
            'Toma una foto de frente de cada módulo, con la cinta puesta.']),
      ref: mcTxt, refT: 'Medidas que ve el cliente (en texto)',
      rev: ['Cada hueco y cada espacio como la tabla, **± 2 mm**.', 'Repisas a nivel: no más de **2 mm** en 1 m.', 'Sin marcas ni manchas.'],
      mal: ['Si algo no da por más de 2 mm: 🆘 pide ayuda antes de entregar.', 'Si hay una rendija de más de 1 cm: 🆘 pide ayuda. No la tapes con pasta.'] });
  P.forEach((x, i) => { if (!x.id) x.id = 'acab' + i; if (!x.e) x.e = 'Acabado'; });
  /* v42 · la placa PVC se corta ANTES de los cielos: cuando los cielos secan, la placa ya está lista y se pega sin esperar.
     Se mueve después de poner los id, para que el avance guardado de cada paso no cambie */
  const iPvc = P.findIndex(x => x.t === 'Cortar placa PVC según el acomodo'), iCielo = P.findIndex(x => /^Cielos: cinta/.test(x.t));
  if (iPvc > iCielo && iCielo >= 0) P.splice(iCielo, 0, P.splice(iPvc, 1)[0]);
  /* v42 · taller: con las medidas guardadas se corta el metal, se arman los marcos y se corta la tabla en el taller;
     el trazo se hace el día del armado, ya en la obra. Solo se mueven pasos de antes del acabado: los id acabN no cambian */
  const mover = (id, trasId) => { const i = P.findIndex(x => x.id === id); if (i < 0) return; const x = P.splice(i, 1)[0]; P.splice(P.findIndex(y => y.id === trasId) + 1, 0, x); };
  mover('cortar-hojas', P.some(x => x.id === 'bastidores') ? 'bastidores' : 'metal');   /* al techo no hay bastidores (v41): va después del metal */
  mover('trazo', 'cortar-hojas');
  return P;
}

const PISO = [
  { t: 'Revisar nivel del firme y trazo de la modulación', p: 'oficial', f: 1, r: 80, a: 'Descargar piezas sin golpearlas; revisar tono y calibre de las cajas',
    c: 'Revisa el nivel con regla de 3 m. Hasta 3 mm: sigue. De 3 mm a 1 cm: empareja con el mismo adhesivo y los niveladores. Más de 1 cm: pide ayuda a CLC antes de pegar (lleva autonivelante). Arranca el trazo desde la puerta principal para que los cortes queden en los rincones.' },
  { t: 'Colocar porcelanato con doble untado y niveladores', p: 'todos', r: 9, a: 'Preparar adhesivo y pasar piezas',
    c: 'Adhesivo en el piso y en la pieza (doble untado), llana dentada de 1/2". Niveladores y junta de 2 mm. No pisar en 24 h.' },
  { t: 'Cortes y remates en puertas, muros y rincones', p: 'oficial', r: 30, s: 1, c: 'Cortes limpios con cortadora; deja 5 mm de dilatación junto a los muros (la tapa el rodapié).' },
  { t: 'Boquilla, rodapié y limpieza', p: 'todos', r: 35, c: 'Quita niveladores, limpia juntas y aplica boquilla del color indicado; limpia el exceso antes de que seque. Rodapié a nivel.' }
];
const LAMPARAS = [
  { t: 'Hueco en plafón e instalación de lámparas', p: 'electrico', f: 0.5, r: 14, c: 'Corta la luz del circuito. Hueco con sierra copa a la medida de la lámpara; respeta la distribución del plano. Conexiones con conector, nunca con cinta sola.' },
  { t: 'Prueba de encendido y ajuste', p: 'electrico', f: 0.5, c: 'Prueba cada apagador; todas las lámparas del mismo tono. Limpia huellas del plafón.' }
];
const DEMOLER = [{ t: 'Demolición y retiro de escombro', p: 'todos', r: 6, c: 'Protege pisos y lo que se queda. Revisa que no haya instalaciones dentro del muro antes de romper. Retira el escombro el mismo día.' }];
/* v47 · pasos que vienen de CLC Studio (revisados para el panel). Cada paso: {t, p, f, r, s, a, c} + 5 partes (que, nec, det, rev, mal).
   r = unidades por persona por día de 8 h (salidas, m², ml o pzas según el paso), f = horas fijas, s = secado. Rendimientos: primera estimación. */
/* Instalación eléctrica (grupo 'Instalación eléctrica' de materials: llega cuando el plano trae salidas). q = número de salidas (chalupas) */
const ELEC_ANTES = [
  { t: 'Trazo de apagadores, contactos y registros', p: 'electrico', f: 1, r: 40, a: 'Descargar material eléctrico y contarlo contra la lista',
    c: 'Marca cada chalupa a la altura del diagrama: apagadores a 1.20 m y contactos a 30 cm. Registro R1 en el plafón, arriba del apagador principal.',
    que: 'Marcar en los muros dónde va cada apagador, contacto y registro.',
    nec: 'diagrama eléctrico, nivel láser, cinta y lápiz.',
    det: ['Apagadores a **1.20 m** y contactos a **30 cm** del piso, o lo que diga el diagrama.', 'El registro R1 va en el plafón, arriba del apagador principal.', 'Marca cada salida con su nombre (S1, C1…).'],
    rev: ['Cada marca coincide con el diagrama.', 'Ninguna marca queda detrás de un mueble.'],
    mal: ['Si un mueble o una puerta tapa una salida, 🆘 avisa a CLC antes de ranurar.'] },
  { t: 'Ranurado y colocación de chalupas', p: 'electrico', r: 12, a: 'Recoger polvo y escombro de las ranuras',
    c: 'Corta la luz. Concreto, block o tabique: ranura derecha con esmeril y disco de diamante. Tablaroca que ya existe: hueco con sierra copa entre postes, sin cortar postes. Chalupa a plomo y al ras del acabado final. En muros nuevos de tablaroca no se ranura: la chalupa va con la estructura parada.',
    que: 'Abrir el camino del tubo y poner cada chalupa en su lugar.',
    nec: 'esmeril con disco de diamante o sierra copa, rotomartillo, lentes, cubrebocas y aspiradora.',
    det: ['**Corta la luz** antes de empezar.', 'En concreto, block o tabique: ranura derecha y a escuadra, nunca en diagonal.', 'En tablaroca que ya existe: hueco con sierra copa entre los postes. **No cortes ningún poste.**',
      'En muros nuevos de tablaroca no se ranura: la chalupa y el tubo se ponen con la estructura parada, antes de forrar la segunda cara (paso «Instalaciones dentro del muro»).',
      'La chalupa va a plomo y al ras del acabado final (si va placa PVC o lambrín, al ras de la pieza).'],
    rev: ['Chalupas a plomo y al ras.', 'Ranuras rectas, sin romper de más.'],
    mal: ['Si al ranurar sale varilla o tubo de agua: para y 🆘 avisa a CLC.'] },
  { t: 'Tubería poliducto', p: 'electrico', r: 25,
    c: 'Tubo de la medida de la tabla (1/2", 3/4" o 1"), máximo 2 curvas entre cajas. En plafón amarrado a la estructura, nunca suelto. Foto antes de tapar.',
    que: 'Meter el tubo de caja a caja, como dice el diagrama.',
    nec: 'poliducto de la medida de la tabla, grapas y alambre recocido.',
    det: ['Usa la medida de tubo que dice la tabla: **1/2", 3/4" o 1"**.', 'Entre dos cajas, máximo **2 curvas**.', 'En el plafón, amárralo a la estructura; nunca suelto sobre las hojas.', 'En las ranuras, fíjalo con grapa o mezcla antes de resanar.'],
    rev: ['Toma foto de todos los tubos antes de tapar.'],
    mal: ['Si un tramo necesita más de 2 curvas, pon un registro en medio.'] },
  { t: 'Cableado con los colores y calibres de la tabla', p: 'electrico', r: 20, a: 'Pasar la guía y desenrollar el cable sin torcerlo',
    c: 'Negro fase, blanco neutro, verde tierra, rojo retorno, amarillo viajero. Calibre 14 alumbrado, 12 contactos. 20 cm de sobra en cada caja.',
    que: 'Pasar los cables por los tubos, tramo por tramo como dice la tabla.',
    nec: 'guía de acero, cable THW de cada color y calibre, y pinzas.',
    det: ['Colores: **negro** fase, **blanco** neutro, **verde** tierra, **rojo** retorno, **amarillo** viajero.', 'Calibre **14** en alumbrado y **12** en contactos.', 'Deja **20 cm** de sobra en cada caja.'],
    rev: ['Cada tubo lleva solo los cables que dice la tabla.', 'Cada punta tiene su sobra de 20 cm.'],
    mal: ['Si el cable se atora, no lo jales a la fuerza: saca la guía y revisa la curva.'] }
].map((p, i) => ({ ...p, id: 'el' + i, e: ['Medir y trazar', 'Ranurar y entubar', 'Ranurar y entubar', 'Cablear'][i] }));
/* Conexión eléctrica: con la pintura y los acabados ya hechos (sección aparte, al final, antes de la iluminación) */
const ELEC_FINAL = [
  { t: 'Conexión de apagadores, contactos y pastillas', p: 'electrico', r: 16,
    c: 'Con la luz cortada. Conector de resorte, nunca solo cinta. Pastilla 15 A alumbrado y 20 A contactos. Contactos siempre con tierra.',
    que: 'Conectar cada apagador, contacto y las pastillas del centro de carga.',
    nec: 'conectores de resorte, desarmadores, pinzas y multímetro.',
    det: ['**Siempre con la luz cortada.**', 'Une los cables con conector de resorte, nunca solo con cinta.', 'Pastilla de **15 A** para alumbrado y de **20 A** para contactos.', 'Los contactos llevan tierra (verde) siempre.'],
    rev: ['Ningún cable de cobre queda a la vista fuera del conector.'],
    mal: ['Si la pastilla se bota al subirla, hay un corto: no la vuelvas a subir y revisa la última conexión.'] },
  { t: 'Prueba con multímetro y de cada botón', p: 'electrico', f: 1,
    c: '127 V entre fase y neutro; tierra en todos los contactos. Cada botón prende lo del diagrama. Foto de las placas puestas.',
    que: 'Probar que todo prende y que todos los contactos tienen tierra.',
    nec: 'multímetro y probador de contactos.',
    det: ['Entre fase y neutro debe dar **127 V**.', 'Todos los contactos deben tener tierra.', 'Cada botón prende lo que dice el diagrama.'],
    rev: ['Toma foto de las placas ya puestas.'],
    mal: ['Si un botón prende otra cosa, corrige antes de cerrar y anótalo.'] }
].map((p, i) => ({ ...p, id: 'cx' + i, e: ['Conectar', 'Revisión'][i] }));
/* Columnas y trabes (grupo de materials): forro de tablaroca, como el castillo. q = m² de forro */
const COLUMNAS = [
  { t: 'Trazo del forro de columnas y trabes', p: 'oficial', f: 1, r: 40, a: 'Descargar y contar material',
    c: 'Marca el forro de cada columna en piso y techo, a escuadra (3-4-5). Trabes: fondo y lados a nivel con láser.',
    que: 'Marcar dónde queda el forro de cada columna y trabe.',
    nec: 'láser, escuadra, cinta y lápiz.',
    det: ['Marca en el piso y en el techo el forro de cada columna, a escuadra con los muros (revisa **3-4-5**).', 'En las trabes, marca el fondo y los dos lados a nivel con el láser.', 'La medida va en el plano.'],
    rev: ['El trazo coincide con el plano.'],
    mal: ['Si la columna está chueca y no cabe la medida, 🆘 avisa a CLC antes de fijar.'] },
  { t: 'Estructura: canal y postes alrededor', p: 'oficial', r: 10,
    c: 'Canal arriba y abajo (pistola en concreto sin loseta; taquete en loseta, block o tabique), postes a plomo en cada esquina de afuera. Trabe: canal a los lados y travesaño cada 61 cm. El concreto queda adentro sin tocarlo.',
    que: 'Armar el esqueleto de metal alrededor de la columna o trabe.',
    nec: 'canal y poste de 4.1, pistola de fulminante o taquetes con rotomartillo, y nivel.',
    det: ['Canal arriba y abajo: **pistola de fulminante** en concreto sin loseta; **taquete** sobre loseta, block o tabique.', 'Postes a plomo en cada esquina de afuera.', 'En la trabe: canal a los lados y travesaño cada **61 cm**.'],
    rev: ['Esquinas a plomo y a escuadra.'],
    mal: ['No perfores la columna para colgar el forro: el forro se fija al piso, al techo y a los muros.'] },
  { t: 'Forro con hojas', p: 'oficial', r: 12,
    c: 'Tornillo cada 20 a 30 cm, esquinas a plomo. Más de 2.44 m: empalme que no quede a la altura de los ojos.',
    que: 'Forrar la estructura con tablaroca.',
    nec: 'hojas, tornillos, atornillador y cúter.',
    det: ['Tornillo cada **20 a 30 cm**.', 'Si mide más de 2.44 m, empalma las hojas lejos de la altura de los ojos.'],
    rev: ['Tornillos hundidos sin romper el papel.'],
    mal: ['Si la hoja queda floja en una orilla, falta un poste: ponlo antes de seguir.'] },
  { t: 'Esquinero, pasta y pintura', p: 'oficial', r: 20, s: 1,
    c: 'Esquinero vinílico asentado en Easy Set. Unión con concreto: sellador acrílico pintable, sin cinta ni pasta. Mismo método de pasta y lija del plafón. Si lleva placa PVC, igual que los muros.',
    que: 'Dejar el forro listo y pintado (o con placa PVC).',
    nec: 'esquinero vinílico, Easy Set, Redimix, sellador acrílico, lija y pintura.',
    det: ['Esquinero vinílico en las esquinas de afuera, asentado en Easy Set, sin clavos.', 'Donde toca el concreto: **sellador acrílico pintable**, sin cinta ni pasta.', 'Sigue el mismo método de pasta y lija del plafón.'],
    rev: ['Con una lámpara de lado no se ven juntas ni tornillos.'],
    mal: ['Si la unión con el concreto ya se rajó, quita la pasta y pon sellador.'] }
].map((p, i) => ({ ...p, id: 'col' + i }));   /* id propio: antes este grupo usaba los 3 pasos de «otro» (p0…p2) */
/* Plafón REGISTRABLE (libGet(S.ceil).sys === 'reg'): en lugar de los pasos de tablaroca. Sin pasta ni pintura. q = m².
   Llevan id propio (reg0…) para no confundirse con el avance guardado de los pasos de tablaroca (p0…) */
const PLAFON_REG = [
  { t: 'Trazo de la altura del plafón en todos los muros', p: 'oficial', f: 1, r: 120, a: 'Descargar placas sin doblar las esquinas',
    c: 'Altura con láser, normalmente 10 a 15 cm abajo de la losa o lo que diga el plano.',
    que: 'Marcar la altura del plafón en todos los muros.',
    nec: 'nivel láser y lápiz.',
    det: ['Marca la altura con el láser: normalmente **10 a 15 cm** abajo de la losa, o lo que diga el plano.'],
    rev: ['La raya cierra en todo el cuarto, sin diferencia al dar la vuelta.'],
    mal: ['Si hay ductos o tubos más abajo de esa altura, 🆘 avisa a CLC antes de seguir.'] },
  { t: 'Ángulo perimetral y colgantes', p: 'todos', r: 30,
    c: 'Ángulo sobre la raya. Colgante de alambre cal. 12 con taquete cada 1.22 m, en línea con las tes principales. Nunca de tubos.',
    que: 'Poner el ángulo del borde y los alambres de donde cuelga el plafón.',
    nec: 'ángulo perimetral, alambre cal. 12, taquetes y rotomartillo.',
    det: ['Ángulo en todo el borde, sobre la raya.', 'Colgante cada **1.22 m**, en línea con las tes principales.'],
    rev: ['Todos los colgantes quedan firmes en la losa.'],
    mal: ['Nunca cuelgues de tubos ni de ductos.'] },
  { t: 'Tes principales a cada 1.22 m y secundarias a cada 61 cm', p: 'todos', r: 25,
    c: 'Principales cada 1.22 m niveladas con los colgantes; secundarias cada 61 cm. Cada cuadro a escuadra (diagonales iguales).',
    que: 'Armar la retícula del plafón.',
    nec: 'tes principales y secundarias, nivel láser y tijera para lámina.',
    det: ['Tes principales cada **1.22 m** (líneas gruesas del dibujo), niveladas con los colgantes.', 'Secundarias cada **61 cm**.'],
    rev: ['Cada cuadro mide igual en las dos diagonales.', 'Todo a nivel con el láser.'],
    mal: ['Si un cuadro no cierra a escuadra, las placas no van a entrar: corrígelo antes.'] },
  { t: 'Placas y paneles LED', p: 'todos', r: 40,
    c: 'Primero paneles LED de 61 × 61 conectados en su lugar; al final las placas con guantes limpios. Cortes del borde con cúter.',
    que: 'Poner los paneles de luz y las placas.',
    nec: 'placas, paneles LED, guantes limpios y cúter.',
    det: ['Primero los paneles LED de **61 × 61**, conectados en su lugar del plano.', 'Al final las placas, con guantes limpios.'],
    rev: ['Ninguna placa queda manchada, rota o levantada.'],
    mal: ['Si una placa no asienta, revisa la escuadra de ese cuadro.'] }
].map((p, i) => ({ ...p, id: 'reg' + i, e: i === 2 ? 'Estructura' : undefined }));
/* CAJILLO (S.cs.type === 'cajillo'): en el plafón de tablaroca, después del canal listón. q = ml de cajillo */
const CAJILLO = { id: 'cajillo', e: 'Estructura', t: 'Armado del cajillo con hueco para la tira LED', p: 'oficial', r: 8,
  c: 'Bajada y ceja con canal y poste, con la caída y el ancho del plano. Hueco para la tira LED de unos 10 cm a lo largo de la ceja.',
  que: 'Armar la ceja del cajillo con su hueco para la luz.',
  nec: 'canal y poste, tornillos, nivel y láser.',
  det: ['Bajada y ceja con canal y poste, con la caída y el ancho del plano.', 'Deja el hueco de la tira LED, de unos **10 cm**, a lo largo de la ceja.', 'Pon refuerzo donde van lámparas o bocinas.'],
  rev: ['La ceja queda a nivel y del mismo ancho en todo el cuarto.'],
  mal: ['Si el hueco es muy chico se ve el punto de luz: no lo hagas de menos de **8 cm**.'] };
/* TIRA LED y FUENTES de 12 V: en 'Iluminación' cuando hay metros de tira o perfil. q = ml */
const LED = [
  { t: 'Tira LED y fuentes de 12 V', p: 'electrico', f: 1, r: 40,
    c: 'Pegar derecha y sin polvo, respetar + y −, máximo 5 m por conexión. Fuente ventilada y registrable, nunca encerrada. Fuente a tira: 2 cables cal. 18.',
    que: 'Poner la tira de luz LED y sus fuentes.',
    nec: 'tira LED, fuentes de 12 V, cable cal. 18, cautín o conectores y trapo limpio.',
    det: ['Limpia el polvo y pega la tira derecha.', 'Respeta el **+** y el **−**.', 'Máximo **5 m** de tira por cada conexión a la fuente.', 'La fuente va en un lugar ventilado y registrable, nunca encerrada en la tablaroca.'],
    rev: ['La tira prende pareja de punta a punta.'],
    mal: ['Si el final de la tira se ve más amarillo o más bajo, aliméntala también por el otro lado.'] },
  { t: 'Prueba de la luz LED', p: 'electrico', f: 0.5,
    c: 'Prende pareja, sin parpadear ni cambiar de color al final. RGB: probar todos los colores.',
    que: 'Revisar que la luz LED quedó bien.',
    nec: 'el control (si es RGB).',
    det: ['Prende pareja, sin parpadear.', 'Si es RGB, prueba todos los colores con el control.'],
    rev: ['Toma foto con la luz prendida.'],
    mal: ['Si parpadea, revisa la fuente y las conexiones antes de cerrar.'] }
].map((p, i) => ({ ...p, id: 'led' + i, e: i ? 'Revisión' : 'Instalar' }));
/* BOCINAS (S.cs.spk = cuántas; materials las trae en 'Plafón'): el cable, antes de cerrar el plafón; el hueco y la bocina, al final
   (como las lámparas: hueco con sierra copa ya con el plafón pintado). q = pzas */
const BOCINAS = [
  { id: 'bocinas-cable', e: 'Cablear', t: 'Cable de bocinas antes de cerrar', p: 'electrico', f: 0.5, r: 10,
    c: 'Cable de bocina desde donde irá el amplificador hasta cada bocina del plano, antes de cerrar y a 30 cm o más del cable de luz. Deja 50 cm de sobra enrollados y marca el lugar en la estructura.',
    que: 'Dejar el cable de cada bocina antes de cerrar el plafón.',
    nec: 'cable de bocina, guía, cinta y plumón.',
    det: ['Lleva el cable desde donde irá el amplificador hasta cada bocina del plano, **antes de cerrar** el plafón.', 'Sepáralo por lo menos **30 cm** del cable de luz.', 'Deja **50 cm** de sobra enrollados en cada bocina y anota en la estructura dónde quedó (para encontrarlo al hacer el hueco).'],
    rev: ['Cada bocina del plano tiene su cable con sobra.', 'Ningún cable de bocina va junto al de luz.'],
    mal: ['Si el cable de bocina va pegado al de luz, va a zumbar: sepáralo antes de cerrar.'] },
  { id: 'bocinas', e: 'Acabado', t: 'Huecos, bocinas puestas y probadas', p: 'electrico', f: 0.5, r: 10,
    c: 'Hueco con sierra copa a la medida de la bocina, donde marca el plano. Conectar respetando + y −, colocar y probar cada una, sin ruido ni zumbido.',
    que: 'Hacer el hueco de cada bocina, ponerla y probarla.',
    nec: 'sierra copa de la medida de la bocina, las bocinas y el amplificador (o el teléfono) para probar.',
    det: ['Haz el hueco con sierra copa donde marca el plano, con la medida de la bocina.', 'Conecta respetando el **+** y el **−**.', 'Coloca cada bocina y prueba el sonido en cada una.'],
    rev: ['Ninguna hace ruido ni zumbido.', 'Limpia el polvo del hueco y las huellas del plafón.'],
    mal: ['Si una no suena, revisa la conexión y el cable antes de cerrar.'] }
];
const TIPO_GRUPO = { 'Plafón': 'Plafón de tablaroca', 'Muros nuevos': 'Muro de tablaroca', 'Pintura': 'Pintura', 'Revestimiento': 'PVC mármol / lambrín' };
const PROPIOS = { 'Piso': PISO, 'Iluminación': LAMPARAS, 'Demolición': DEMOLER, 'Instalación eléctrica': ELEC_ANTES, 'Conexión eléctrica': ELEC_FINAL, 'Columnas y trabes': COLUMNAS };
const FUERA = /^(Muebles a la medida|Proveedor externo|Vanos)$/;            /* los muebles van con su ficha propia; los vanos solo se cuentan */
/* v47 · lo eléctrico va en dos: tubo y cable antes de cerrar muros y plafón; conexión y pruebas al final, antes de la iluminación */
const ORDEN = ['Demolición', 'Instalación eléctrica', 'Muros nuevos', 'Columnas y trabes', '·extras', '·muebles', 'Plafón', 'Piso', 'Pintura', 'Revestimiento', 'Conexión eléctrica', 'Iluminación'];
const sysDe = id => { const m = window.libGet && window.libGet(id); return m ? m.sys || '' : ''; };
const nomDe = id => { const m = window.libGet && window.libGet(id); return m ? m.n : id || ''; };
const esPintura = id => /^pared_/.test(id || '') || sysDe(id) === 'paint';
/* Piezas de placa (1.22 × 2.44) para cubrir un muro de len × h: columnas completas, la última más angosta, y tira arriba si pasa de 2.44 */
function piezasPlaca(nombre, len, h) {
  const P = [];
  for (let x = 0; x < len - 0.005; x += HOJA.w) {
    const w = Math.min(HOJA.w, len - x);
    for (let y = 0; y < h - 0.005; y += HOJA.l) P.push({ a: w, b: Math.min(HOJA.l, h - y), n: nombre, v: Math.min(HOJA.l, h - y) });   /* v49 · veta hacia arriba */
  }
  return P;
}
/* Extras que no vienen en el escaneo (los captura CLC en el panel) */
const EXTRAS = { castillo: 'Forro de castillo en esquina' };
function fichaExtra(x, H) {
  const a = Math.max(0.05, Number(x.a) || 0.25), b = Math.max(0.05, Number(x.b) || 0.25), h = Math.max(0.3, Number(x.h) || H || 2.6);
  const FR = FORROS[x.base] || FORROS.rh, pvc = x.acab !== 'pintura', donde = (x.donde || '').trim();
  const hojas = planoCorte([{ a, b: h, n: 'Cara 1' }, { a: b, b: h, n: 'Cara 2' }]);
  const mat = [
    [FR.hoja, hojas.length, 'hojas', fm((a + b) * h) + ' m² (dos caras de ' + cm(a) + ' y ' + cm(b) + ' cm)'],
    ['Canal de 4.1 cm', Math.ceil(2 * (a + b) * 1.05 / TRAMO), 'tramos de 3.05 m', 'arriba y abajo, en escuadra'],
    ['Poste de 4.1 cm', Math.ceil(3 * h / TRAMO) || 1, 'tramos de 3.05 m', '3 postes de ' + cm(h) + ' cm: esquina y junto a cada muro'],
    ['Taquete con tornillo', Math.ceil((2 * (a + b) + 2 * h) / 0.6), 'pzas', 'a cada 60 cm'],
    [FR.torn, 50, 'pzas', '']
  ];
  if (pvc) mat.push(['Perfil esquinero para placa PVC', Math.ceil(h / 2.9), 'tramos', 'o esquina cortada a 45°'], ['Adhesivo para placa PVC', Math.max(1, Math.ceil((a + b) * h / 1.5)), 'cartuchos', '']);
  else mat.push(['Esquinero vinílico (de PVC)', Math.ceil(h / TRAMO), 'tramos de 3.05 m', ''], [FR.cinta, Math.ceil(h * 3), 'm', ''], [FR.pasta, Math.ceil((a + b) * h * (FR.kg || 0.85) * 1.1), 'kg', '']);
  const pasos = [
    { t: 'Castillo: trazo y estructura en escuadra', p: 'oficial', f: 2,
      c: (donde ? donde + '. ' : '') + 'Marca ' + cm(a) + ' cm sobre un muro y ' + cm(b) + ' cm sobre el otro, desde la esquina, y cierra en escuadra (revisa 3-4-5). Canal arriba y abajo con taquete; 3 postes a plomo (esquina de afuera y junto a cada muro). El castillo redondo queda adentro sin tocarlo.' },
    { t: 'Castillo: forro con ' + FR.n.toLowerCase(), p: 'oficial', f: 1.5, c: 'Dos tiras de ' + cm(a) + ' y ' + cm(b) + ' cm por ' + cm(h) + ' cm de alto' + (h > HOJA.l ? ' (más de 2.44: lleva empalme, que no quede a la altura de los ojos)' : '') + '. Tornillo a cada 20–30 cm; esquina a plomo.' },
    pvc ? { t: 'Castillo: placa PVC igual que los muros', p: 'oficial', f: 2, c: 'Usa la misma placa de los muros del baño, con la veta hacia arriba. Corta las dos caras con la cortadora de tiras, una junto a la otra de la misma placa, y numéralas: así la veta sigue al dar la vuelta a la esquina. Esquina con perfil o corte a 45°; sella con silicón del color de la placa.' }
      : { t: 'Castillo: esquinero, pasta y pintura', p: 'oficial', f: 2, s: 1, c: 'Esquinero vinílico en la esquina de afuera, asentado en Easy Set. Las juntas con el muro NO llevan cinta ni pasta: sellador acrílico pintable, antes de pintar. Dos manos de Easy Set el mismo día (se raspa con espátula, sin lijar), una mano delgada de Redimix, lija cuando esté blanca y pintura.' }
  ];
  return { a, b, h, FR, pvc, hojas, mat, pasos, donde, nombre: EXTRAS[x.t] || 'Trabajo extra', placa: pvc ? [{ a, b: h, n: 'Castillo cara 1', v: h }, { a: b, b: h, n: 'Castillo cara 2', v: h }] : [] };
}
/* Agrupa el material de CLC Studio por trabajo y le pone dónde va, cuánto es y sus pasos */
function trabajosDe(S, aj) {
  const ocultos = new Set(mueblesDe(S, aj, true).filter(m => m.oculto).map(m => m.k));
  const AM = (aj && aj.muebles) || {};                                   /* las cuentas de Studio usan las medidas con el cambio del cliente */
  /* v50 · copia de cada pieza: materials de Studio les pone un uid al azar (furnUid) y eso cambiaría la llave de los muebles guardados */
  const S2 = { ...S, furn: (S.furn || []).filter(f => !(f.k === 'mod' && ocultos.has(llaveMueble(f)))).map(f => ({ ...(f.k === 'mod' ? conDim(S, f, ajLavabo(f, AM[llaveMueble(f)])) : f) })) };
  const filas = window.materials(S2) || [], Q = window.quantities(S2) || {};
  /* v50 · solo las caras que se tocan en la obra (mismas reglas que materials de Studio) */
  const KO = typeof window.obraWorkKeys === 'function' && typeof window.faceEnObra === 'function' ? window.obraWorkKeys(S2, Q) : null;
  const caras = (Q.faces || []).filter(c => !KO || window.faceEnObra(S2, c, KO));
  const extras = ((aj && aj.extras) || []).map(x => ({ x, F: fichaExtra(x, S.H) }));
  const grupos = [];
  filas.forEach(r => { if (FUERA.test(r.g)) return; let G = grupos.find(g => g.g === r.g); if (!G) { G = { g: r.g, filas: [] }; grupos.push(G); } G.filas.push(r); });
  grupos.forEach(G => {
    const m2 = G.filas.reduce((s, r) => { const m = /([\d.]+)\s*m²/.exec(r.n || ''); return s + (m ? Number(m[1]) : 0); }, 0);
    const pzas = G.filas.filter(r => /pzas|piezas/.test(r.u || '')).reduce((s, r) => s + (Number(r.q) || 0), 0);
    G.q = m2 || pzas || 1; G.u = m2 ? 'm²' : pzas ? 'pzas' : '';
    G.donde = [];
    if (G.g === 'Revestimiento') {
      const cs = caras.filter(c => c.mat && !esPintura(c.mat) && !c.off && (c.net || 0) > 0.01);
      G.donde = cs.map(c => c.label + ' · ' + cm(c.len) + ' × ' + cm(c.h) + ' cm' + (c.open > 0.01 ? ' (menos vanos)' : '') + ' = ' + fm(c.net) + ' m² · ' + nomDe(c.mat));
      const tiras = cs.filter(c => sysDe(c.mat) === 'placa').flatMap(c => piezasPlaca(c.label, c.len, c.h));
      extras.forEach(e => e.F.placa.forEach(p => tiras.push(p)));
      if (tiras.length) { G.placas = planoVeta(tiras); G.extraM2 = extras.reduce((s, e) => s + (e.F.pvc ? (e.F.a + e.F.b) * e.F.h : 0), 0); G.q += G.extraM2; }
    } else if (G.g === 'Pintura') {
      const cp = caras.filter(c => esPintura(c.mat) && !c.off && (c.net || 0) > 0.05), pc = cp.map(c => c.label + ' ' + fm(c.net));
      const resto = G.q - cp.reduce((s, c) => s + c.net, 0);              /* plafón, cejas, columnas y boquillas que también se pintan */
      if (resto > 0.05) pc.push((KO && KO.plafon ? 'plafón y otros ' : 'otros ') + fm(resto));
      G.donde = pc.length ? [pc.join(' · ') + ' (m²)'] : [];
    } else if (G.g === 'Piso') G.donde = ['Todo el piso: ' + fm(G.q) + ' m² · ' + nomDe(S.floor)];
    else if (G.g === 'Plafón') G.donde = ['Todo el plafón: ' + fm(G.q) + ' m² · ' + nomDe(S.ceil) + (S.cs && S.cs.type && S.cs.type !== 'liso' ? ' · ' + S.cs.type : ' · liso')];
    else if (G.g === 'Muros nuevos') G.donde = (S.furn || []).filter(f => f.k === 'muro' && !f.auto && !f.demo).map(f => 'Muro nuevo de ' + cm(f.w) + ' cm × ' + cm(f.h || S.H) + ' cm de alto · grueso ' + cm(f.d) + ' cm' + (f.canal ? ' (canal ' + CANALES[f.canal][0] + ')' : ''));
    let base = PROPIOS[G.g] || (PLANTILLAS[TIPO_GRUPO[G.g] || 'otro'] || PLANTILLAS.otro).slice(1, -1);
    /* v47 · pasos según lo que trae el escaneo (cada paso puede traer su propia cantidad q) */
    const spk = (S.cs && Number(S.cs.spk)) || 0, suma = rs => rs.reduce((s, r) => s + (Number(r.q) || 0), 0), bo = i => ({ ...BOCINAS[i], q: spk });
    if (G.g === 'Plafón' && sysDe(S.ceil) === 'reg') base = spk ? [...PLAFON_REG.slice(0, 3), bo(0), PLAFON_REG[3], bo(1)] : PLAFON_REG;
    else if (G.g === 'Plafón') {
      base = base.slice();
      const qc = (Q.cajillo && Q.cajillo.ml) || 0, iL = base.findIndex(p => p.t === 'Canal listón a cada 61 cm, nivelado'), iC = base.findIndex(p => p.t === 'Cableado de lámparas y LED antes de cerrar');
      if (spk) { base.splice(iC + 1, 0, bo(0)); base.push(bo(1)); }
      if (S.cs && S.cs.type === 'cajillo' && qc > 0) base.splice(iL + 1, 0, { ...CAJILLO, q: Math.round(qc * 10) / 10 });
    } else if (G.g === 'Iluminación') {
      const ml = suma(G.filas.filter(r => r.u === 'ml'));
      if (ml > 0) { const lam = suma(G.filas.filter(r => /pzas|piezas/.test(r.u || '') && !/fuente|driver/i.test(r.c || '')));   /* las fuentes de 12 V no son lámparas */
        if (!lam) { G.q = ml; G.u = 'ml'; }
        base = (lam > 0 ? LAMPARAS.map(p => ({ ...p, q: lam })) : []).concat(LED.map(p => ({ ...p, q: ml }))); }
    } else if (G.g === 'Instalación eléctrica') {
      const ch = G.filas.find(r => /chalupa/i.test(r.c || ''));
      if (ch && Number(ch.q) > 0) { G.q = Number(ch.q); G.u = 'salidas'; }
    }
    G.pasos = base.map(p => ({ ...p, q: p.q != null ? p.q : G.q, c: p.c + (G.donde.length && G.donde[0] ? ' Dónde: ' + G.donde.join('; ') + '.' : '') }));
  });
  grupos.sort((a, b) => (ORDEN.indexOf(a.g) < 0 ? 99 : ORDEN.indexOf(a.g)) - (ORDEN.indexOf(b.g) < 0 ? 99 : ORDEN.indexOf(b.g)));
  /* trabajos del escaneo que CLC quitó en el panel (el cliente los vio en el diseño, pero no se hacen en esta obra) */
  const GA = (aj && aj.grupos) || {}, GE = grupos.find(G => G.g === 'Instalación eléctrica');
  if (GE && !(GA[GE.g] && GA[GE.g].oculto)) {
    grupos.push({ g: 'Conexión eléctrica', filas: [], q: GE.q, u: GE.u, donde: GE.donde, pasos: ELEC_FINAL.map(p => ({ ...p, q: GE.q })) });
    grupos.sort((a, b) => (ORDEN.indexOf(a.g) < 0 ? 99 : ORDEN.indexOf(a.g)) - (ORDEN.indexOf(b.g) < 0 ? 99 : ORDEN.indexOf(b.g)));
  }
  const gOcultos = grupos.filter(G => GA[G.g] && GA[G.g].oculto);
  return { grupos: grupos.filter(G => !gOcultos.includes(G)), gOcultos, extras, muebles: mueblesDe(S, aj) };
}

/* ---------- 4c · plan por días ---------- */
/* Pasos de los muebles juntos: todos se trazan, luego se arman… y los secados se esperan una sola vez */
function fasesMuebles(muebles) {
  const fases = [];
  muebles.forEach(m => pasosDe(m).forEach((p, j) => {
    let F = fases.find(x => x.t === p.t);
    if (!F) { F = { t: p.t, p: p.p, s: p.s, a: p.a, h: 0, c: [], ord: j + (m.clc ? 0 : 0.5), k: 'Mueble · ' + p.t, suf: muebles.length === 1 ? ' · ' + muebles[0].nombre : '' }; fases.push(F); }
    F.h += (p.f || 0) + (p.r ? (p.q || 0) / p.r * 8 : 0); F.s = F.s || p.s;
    F.c.push((muebles.length > 1 ? m.nombre + ': ' : '') + p.c);
  }));
  return fases.sort((a, b) => a.ord - b.ord);
}
const horasDe = (p, q) => (p.f || 0) + (p.r ? (q != null ? q : p.q || 0) / p.r * 8 : 0);
/* Reparte las fases en días de 8 h según quién las hace y cuántos son */
function programar(fases, equipo, desde) {
  const hay = p => equipo.some(e => e.puesto === p), out = [], id = () => Math.random().toString(36).slice(2, 10);
  let dia = desde || 1, horas = 0;
  fases.forEach(F => {
    const { p, n } = quienHace(F.p, equipo);
    let falta = Math.max(0.5, Math.round(F.h / n * 2) / 2), parte = 0;
    while (falta > 0 && dia <= 60) {
      if (horas >= 8) { dia++; horas = 0; }
      const ahora = Math.min(falta, 8 - horas);
      out.push({ id: id(), d: dia, p, k: F.k, t: F.t + (F.suf || '') + (parte ? ' (continúa)' : ''), c: [].concat(F.c).join(' · '), m: 1 });
      if (hay('ayudante') && p !== 'ayudante' && p !== 'todos') out.push({ id: id(), d: dia, p: 'ayudante', k: 'Escaneo · apoyo', m: 1,
        t: F.a || 'Apoyar: ' + F.t.toLowerCase(), c: 'Ten a la mano el material y las piezas marcadas; limpia recortes para que nadie pierda tiempo esperando.' });
      horas += ahora; falta -= ahora; parte++;
    }
    if (F.s) { dia++; horas = 0; }
  });
  return out;
}
/* Arma el plan con todo lo del escaneo: llegada y fotos del antes, cada trabajo en orden de obra, limpieza y fotos del después.
   Las tareas que CLC agregó a mano (sin paso de plantilla) se quedan. T = trabajosDe(…) o, por compatibilidad, la lista de muebles. */
function agregarAlPlan(plan, T, equipo) {
  if (Array.isArray(T)) T = { grupos: [], extras: [], muebles: T };
  const amano = (plan || []).filter(x => !x.k), PL = PLANTILLAS.otro, fases = [];
  const fase = (p, q, k, suf) => ({ t: p.t, p: p.p, s: p.s, a: p.a, h: horasDe(p, q), c: p.c, k: k + p.t, suf });
  fases.push(fase(PL[0], 0, ''));
  ORDEN.concat(T.grupos.map(g => g.g).filter(g => !ORDEN.includes(g))).forEach(o => {
    if (o === '·muebles') { fases.push(...fasesMuebles(T.muebles)); return; }
    if (o === '·extras') { T.extras.forEach(e => e.F.pasos.forEach(p => fases.push(fase(p, null, 'Escaneo · ')))); return; }
    const G = T.grupos.find(g => g.g === o); if (!G) return;
    G.pasos.forEach(p => fases.push(fase(p, p.q != null ? p.q : G.q, 'Escaneo · ' + G.g + ' · ', ' · ' + G.g.toLowerCase())));
  });
  fases.push(fase(PL[PL.length - 1], 0, ''));
  return [...programar(fases, equipo, 1), ...amano];
}

/* ---------- 6 · la obra por secciones (mueble por mueble, trabajo por trabajo) ---------- */
/* Cada sección se puede asignar a alguien y, dentro, cada actividad (cortar metal, armar, forrar…), para trabajar en serie.
   Se guarda en obra_trabajo.ajustes.asig = { llaveSección: { '*': correo, idPaso: correo } } */
const PUNTO_SEC = (nombre, que) => nombre + ' · ' + que;
const ETAPA_GRUPO = p => /trazo|medir|revisar|nivel/i.test(p.t) ? 'Medir y trazar' : /canal|poste|colgante|ángulo|estructura/i.test(p.t) ? 'Estructura' : /forr|hoja|placa|pieza|instalaci/i.test(p.t) ? 'Forrar o instalar' : /limpieza|revisión/i.test(p.t) ? 'Revisión' : 'Acabado';
function pesosDe(S) {
  const P = {};
  /* f = fase del plan por días con la que se enlaza (misma clave que usa agregarAlPlan) */
  const fase = (s, p) => s.tipo === 'mueble' ? 'Mueble · ' + p.t : s.tipo === 'grupo' ? 'Escaneo · ' + s.nombre + ' · ' + p.t : 'Escaneo · ' + p.t;
  S.forEach(s => s.pasos.forEach(p => { P['s:' + s.key + ':' + p.id] = { h: Math.max(0.25, Math.round(horasDe(p, p.q) * 100) / 100), k: tareaDePaso(p), f: fase(s, p) }; }));
  return P;
}
function seccionesDe(T) {
  const S = [];
  const deGrupo = G => ({ key: 'g:' + G.g, tipo: 'grupo', nombre: G.g, G,
    resumen: (G.u === 'm²' ? fm(G.q) + ' m²' : G.u ? Math.round(G.q) + ' ' + G.u : '') + (G.donde.length && G.donde[0] ? ' · ' + G.donde[0] : ''),
    pasos: (j => G.pasos.map((p, i) => ({ ...p, id: p.id || 'p' + (j++), e: p.e || ETAPA_GRUPO(p), foto: i === 0 ? 'Trazo' : i === G.pasos.length - 1 ? 'Terminado' : null })))(0) });
  ORDEN.concat(T.grupos.map(g => g.g).filter(g => !ORDEN.includes(g))).forEach(o => {
    if (o === '·muebles') T.muebles.forEach(m => { const F = fichaDe(m.f), G = F.G;
      S.push({ key: 'm:' + m.k, tipo: 'mueble', nombre: m.nombre, m, F,
        resumen: cm(G.W) + ' × ' + cm(G.H) + ' × ' + cm(G.D) + ' cm · ' + (F.clc ? F.FR.n + (F.pvc ? ' con placa PVC' : '') + ' · ' + F.metal.length + ' piezas de metal' : 'proveedor externo') + (m.ub ? ' · muro ' + m.ub.muro : ''),
        pasos: pasosDe(m) }); });
    else if (o === '·extras') T.extras.forEach((e, i) => S.push({ key: 'x:' + (e.x.id || i), tipo: 'extra', nombre: e.F.nombre + (e.F.donde ? ' · ' + e.F.donde : ''), e,
      resumen: cm(e.F.a) + ' + ' + cm(e.F.b) + ' cm × ' + cm(e.F.h) + ' cm · ' + e.F.FR.n,
      pasos: e.F.pasos.map((p, j) => ({ ...p, id: 'p' + j, e: j === 0 ? 'Estructura' : j === 1 ? 'Forrar' : 'Acabado', foto: j === e.F.pasos.length - 1 ? 'Terminado' : j === 0 ? 'Estructura' : null })) }));
    else { const G = T.grupos.find(g => g.g === o); if (G) S.push(deGrupo(G)); }
  });
  return S;
}

const CP = {
  BOCINAS, CAJILLO, COLUMNAS, ELEC_ANTES, ELEC_FINAL, LED, PLAFON_REG,
  ACABADOS, ALA, ALMA, CANALES, CINTA, CORTADOR, DEMOLER, EMPALME,
  ESP, ESP_PVC, ESQ, ETAPA_GRUPO, EXTRAS, FIN, FINAL, FINAL_PASTA,
  FORROS, FUERA, HOJA, HOLG, HOLG_LLAVE, INICIO, LAMPARAS, LAV_STD,
  LED_N, LIJA, META_ESP, META_ESP_ALACENA, MIN_FOTOS_ANTES, MODN, MURO_CHUECO, MURO_TABLAROCA,
  NIVEL, ORDEN, PISO, PLANTILLAS, POR_ETAPA, POR_ID, PROPIOS, PUESTOS,
  PUNTO_ANTES, PUNTO_DESPUES, PUNTO_SEC, QUIEN, SEMAFORO, SEM_IC, SUPLE, TAREAS,
  TIPOS, TIPO_GRUPO, TRAMO, TUBO_BAJO, acabDe, agregarAlPlan, agrupar, ajLavabo,
  alturas, apoyosDe, bastidor, cacheFest, cantidadObra, carasMetal, cm, cm1,
  colorSem, conDim, corteDe, cxdDe, diaDeHoy, esFestivo, esPintura, esTabla,
  escribeMuro, fasesMuebles, fechaDia, festivos, fichaDe, fichaExtra, fm, generarPlan,
  hojaMetal, hojaTabla, horasDe, laborable, lados, lavDe, lavX0, lavaboAjuste,
  lavaboPos, lavabosDe, letras, limpiarDim, llaveMueble, medidasCliente, mmTxt, modsLavaboLado,
  moverLav, muebles, mueblesDe, muroDe, nomDe, nuevoId, objVisita, pasosDe,
  pasosPlantilla, pesosDe, piezasDe, piezasPlaca, planoCorte, planoVeta, cortesPlaca, cadenasVeta, ponerMedidas, programar, quienHace,
  r2, revisarSemaforo, seccionesDe, svgTiras, svgUbicacion, sysDe, tareaDePaso, textoSem,
  tipoPlantilla, trabajosDe, tramosCara, tramosDe, ubicacionDe, usarLav, visitaDe, xsReales,
  get LAV() { return LAV; },
  get CORTE_LAV() { return CORTE_LAV; },
  get MEDIDAS() { return MEDIDAS; },
};
(typeof window !== 'undefined' ? window : globalThis).CLCProcesos = Object.freeze(CP);
})();
