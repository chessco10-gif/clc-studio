# CLC Studio — guía para Claude Code

App de iPhone de **CLC · Constructora Ligera de la Costa** (Javier, Lázaro Cárdenas). Escanea cuartos con LiDAR,
arma el levantamiento (planta, medidas, puertas, ventanas, columnas, trabes) y luego el cliente diseña la remodelación
con los servicios de CLC. Javier solo tiene Windows y un iPhone 15 Pro Max: **no hay Mac**, todo se compila en GitHub Actions.

## Reglas de trabajo (pedidas por Javier)
- **Probar todo antes de pedirle que actualice.** Nada de "ya quedó" sin prueba. Él solo instala cuando ya compiló y se probó.
- Hablarle en español sencillo; no preguntarle datos técnicos de construcción que ya se deberían saber.
- **La app lista para instalar (.ipa) va SIEMPRE en `Desktop\CLC\CLC STUDIO\APP para celular`** (nunca en el Escritorio suelto). Las versiones viejas se pasan a una subcarpeta `anteriores (fecha)`.
- Intervención mínima de su parte. Nunca pedirle contraseñas ni la llave de GitHub (él la pega en la app: Plano → Enlace para el cliente).
- Nombres de acabados de CLC: **Lambrín** = panel ranurado de varillas (ids `wpc_*`). **Panel PVC** = duela lisa de PVC, también va en plafones en lugar de tablaroca (ids `lambrin_*`, `plafon_pvc_blanco`, `plafon_roble`, `plafon_nogal`). Placa PVC tipo mármol = 1.22 × 2.44. Porcelanato 60 × 60 y 60 × 120.

## Estructura
- `app para subir a GitHub/` — proyecto de iPhone (SwiftUI + WKWebView), se genera con XcodeGen (`project.yml`).
  - `CLCStudio/*.swift` — los archivos Swift que se compilan (los de `CLCStudio/CLCStudio/*.swift` están excluidos).
  - `CLCStudio/CLCStudio/index.html` — la web empacada dentro de la app (sale de `web/build.sh`).
  - `MeshScan.swift` escaneo LiDAR (malla + fotos + mapa del cuarto para seguir escaneando), red turquesa de cobertura.
  - `CoverageMath.swift` matemáticas de cobertura sin ARKit; se prueban con `Tests/main.swift` en cada compilación.
  - `LinkShare.swift` enlace para el cliente: cifra la propuesta (AES-GCM) y la sube a `chessco10-gif/chessco10-gif.github.io` (`v/<id>.bin`; la llave va después del `#`).
  - `RootView.swift` puente web ↔ nativo (`window.webkit.messageHandlers.clc`: scan, mesh, link, shareText, meshOK…); si la web se cierra por memoria, la recarga y reintenta el escaneo en modo ligero.
- `app para subir a GitHub/web/` — código fuente de la web (una sola página, Three.js r128 desde cdnjs). `bash "app para subir a GitHub/web/build.sh"` arma `index.html` y lo copia a la app.
  - `part1.html` HTML/CSS · `pure.js` datos, materiales, cálculo de material, limpieza de malla, alineación de escaneos (`scanAlign`)
  - `plan.js` planta 2D · `three.js` 3D, textura real con fotos (presupuesto de memoria `TEX_BUDGET`), antes/después, medir
  - `lib.js` cuartos guardados, inicio, archivo y enlace para el cliente · `design.js` etapas, lista de cierre del levantamiento, acabados por muro (`FINISH`), entrevista, servicios, unir escaneos (`alignAndMerge`)
  - `ui.js` paneles, importar escaneo (`applyMeshJSON`), visor del cliente
- `.github/workflows/build.yml` — en cada push a `main` (y en cada PR a `main`): **arma la web desde `web/` con `build.py`** → prueba de cobertura → prueba web → XcodeGen → compila sin firmar → artefacto **CLCStudio-ipa** (Javier lo instala con Sideloadly). El `index.html` que se compila sale SIEMPRE del código fuente; si el subido no coincide, Actions deja un aviso. Basta con subir `web/*.js` (subir también el `index.html` armado no estorba).

## Flujo de la app
1. **Etapa 1 · Levantamiento**: escanear (red turquesa que se apaga al quedar bien vista, % de avance), "Seguir escaneando" une el nuevo escaneo al anterior (mapa del cuarto de ARKit + alineación automática), lista de 5 puntos y **Cerrar levantamiento**.
2. **Etapa 2 · Remodelación**: tocar muro/plafón/piso → elegir acabado CLC → color. Entrevista y estilos automáticos en "Ideas automáticas". Plano con material solo cuando ya hay diseño.

## Cómo probar sin iPhone
- **No usar `confirm()`, `alert()` ni `prompt()` en la web**: la app (WKWebView sin WKUIDelegate) no los muestra y `confirm()` regresa "no" siempre → el botón "no hace nada". Al probar en navegador, poner `window.confirm = () => false` para imitar al iPhone. (Así falló "Rehacer planta" el 6-dic.)
- Web: Chrome/Playwright headless con Three r128 local; importar mallas de prueba con `window.clcImportMesh(json)`. Probar mallas pesadas (≈200 mil caras, 80 fotos) para memoria.
- Swift: la compilación de GitHub Actions es la prueba; agregar pruebas puras a `Tests/main.swift` cuando se pueda.

## Hecho (5-dic-2026, probado en navegador con cuarto sintético y malla de 236 mil caras)
- Modelo fiel: `realColors` y `meshObjects` (pure.js) sacan el color real por muro/piso/plafón/puerta y los objetos del escaneo; `buildObjLayer`, `setLook` (three.js); vista **Fiel** en "Escaneo real"; tarjeta **Objetos del cuarto** (ui.js `objCard`, quitados en `S.objOff`).
- Antes/después: antes = modelo fiel con todos los objetos; después = acabados nuevos sin los objetos quitados.
- Trabes: ya no se confunde un clima colgado con trabe (la trabe debe llegar al techo).
- En Windows sin bash/node: armar con Python (mismo orden de archivos que `build.sh`) y copiar a `CLCStudio/index.html`.

## Hecho (6-dic-2026) — planta de varios cuartos (caso consultorio en L de Javier)
- Antes: `footprintFromPoints` caía al rectángulo envolvente cuando el contorno no cuadraba, y no existían muros divisorios.
- `meshFootprint` (pure.js): cuadrícula de 5 cm girada con los muros (`domYawWalls`), piso+muros+objetos → cierre, relleno, `orthoSimplify` (siempre ortogonal: L, U, T) y `cutBumps` (quita el piso visto por una puerta si no hay muro al fondo).
- `meshPartitions`: muros divisorios (`k:'muro'`, alto = S.H), cejas sobre pasos (`k:'ceja'`, top, h = caída) y vanos sin puerta en el contorno (`vano:1`). Se guardan en `S.furn` con `auto:1`; `STRUCT` marca columna/trabe/muro/ceja.
- Botón **Rehacer planta con el escaneo** (lista del levantamiento, `replanFromMesh` → `applyMeshJSON(J,{replan:true})`): rehace planta con la malla guardada, conserva nombre y muebles.
- **Recuperar un cuarto desde su enlace** (Plano → `importFromLink`): baja y descifra el .bin del enlace y lo guarda como cuarto nuevo con su escaneo.
- Probado con consultorio sintético en L (baño, pasillo, almacén, 2 puertas con ceja, vano a la calle), girado y con ruido, y 310 mil caras (0.3 s). Cuarto sencillo 4×3 sigue igual.

## Hecho (6-dic-2026, tarde) — probado con el escaneo REAL del consultorio
- Enlace de respaldo del consultorio: `?v=7tTbr9BUU0ud` (la llave la tiene Javier en su enlace). 433 mil caras, 80 fotos. Planta real: L de 7.69 × 4.21, baño con puerta y ceja, muro pasillo/almacén con paso y ceja hasta la fachada, muro corto (machón) en el almacén.
- Escaneo real trae basura: muebles, hojas de puerta abiertas y remates cortos que parecían muros. Arreglos en `meshPartitions`: un tramo cuenta como muro solo si ≥60 % de su largo tiene muro alto (> 1.8 m, `HI_MIN`); quita remates cortos (< 0.7 m) atravesados por la punta de otro muro; recorta esquinas en L que se pasan ≤ 30 cm; ceja también entre la punta de un muro y la pared de afuera (no solo entre dos tramos).
- `meshStructure`: trabe chueca (> 5° de los muros) no cuenta. `applyMeshJSON`: sin columna pegada a muro divisorio, sin columna/trabe donde abre una puerta, y ventana encimada en puerta se quita.
- Botón **Rehacer planta con el escaneo** también en Planta → Cuarto, y funciona aunque el 3D no haya cargado la malla (la lee de IndexedDB).
- Sideloadly: la app original del iPhone de Javier va firmada con SU Apple ID (bundle `mx.clcconstructora.studio.DT5RPHG6L8`). Si instala con otro Apple ID sale una segunda app vacía.

## Hecho (6-dic-2026, mañana) — modelo fiel probado con el escaneo real del consultorio
- `meshObjects(…, walls)` recibe `S.furn`: los muros divisorios cuentan como pared (antes un mueble de 1.9 m pegado al muro del pasillo salía como objeto suelto revuelto con el muro).
- Fuera basura: componentes < 80 caras y rayitas (< 4 cm de grueso con < 200 caras). Consultorio: 29 → 22 objetos.
- Nombres nuevos: **Gabinete alto** (colgado, > 1.3 m de largo; antes salía "Clima" de 2 m), **Sillón** (asiento bajo de 1.3–2.5 m).
- Vista Fiel: muros divisorios, cejas, columnas y trabes van del color real de los muros (`realMat` en rebuild3D).
- Probado: consultorio real (Fiel en 3D) y cuarto sintético 4×3 (Mesa, Clima, bote) sin cambios.

## Pendientes (en orden)
1. Javier instala encima con su Apple ID y toca "Rehacer planta con el escaneo" en el consultorio (o lo recupera desde el enlace).
2. Que Javier revise en su iPhone la tarjeta **Objetos del cuarto** del consultorio y diga si algún nombre no cuadra.
3. Diseñador de clóset a la medida (idea de Javier, por perfeccionar): elegir pared, entrevista (personas, colgado/doblado, cajones, zapatera, puertas, acabado, luces), módulos editables, LED por cajón/repisa/cajillo.
4. Después: precios de proveedores en línea para cotizar; cuenta de Apple Developer al final.
