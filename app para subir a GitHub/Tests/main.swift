import simd
import Foundation

var fails = 0
func check(_ ok: Bool, _ msg: String) { print((ok ? "OK " : "FALLA ") + msg); if !ok { fails += 1 } }

func cam(_ t: simd_float4x4, depth: [UInt16] = [], dw: Int = 0, dh: Int = 0) -> CovCam {
    CovCam(I: simd_inverse(t), pos: SIMD3<Float>(t.columns.3.x, t.columns.3.y, t.columns.3.z),
           fx: 1430, fy: 1430, cx: 960, cy: 720, w: 1920, h: 1440, depth: depth, dw: dw, dh: dh)
}
func yaw(_ deg: Float, at p: SIMD3<Float>) -> simd_float4x4 {
    var m = simd_float4x4(simd_quatf(angle: deg * .pi / 180, axis: SIMD3<Float>(0, 1, 0)))
    m.columns.3 = SIMD4<Float>(p, 1); return m
}

let c0 = cam(matrix_identity_float4x4)
let wallN = SIMD3<Float>(0, 0, 1)
check(CoverageMath.contribution(SIMD3<Float>(0, 0, -2), wallN, c0) > 0.99, "muro de frente a 2 m cuenta completo")
check(CoverageMath.contribution(SIMD3<Float>(0, 0, 2), wallN, c0) == 0, "lo que está detrás de la cámara no cuenta")
check(CoverageMath.contribution(SIMD3<Float>(0, 0, -6), wallN, c0) == 0, "lo que está a más de 4 m no cuenta")
if let p = CoverageMath.project(SIMD3<Float>(0, 0.5, -2), c0) { check(p.v < 720, "un punto arriba sale en la parte de arriba de la imagen (v=\(p.v))") } else { check(false, "proyección arriba") }
if let p = CoverageMath.project(SIMD3<Float>(0.5, 0, -2), c0) { check(p.u > 960, "un punto a la derecha sale a la derecha (u=\(p.u))") } else { check(false, "proyección derecha") }
let side = CoverageMath.contribution(SIMD3<Float>(0, 0, -2), SIMD3<Float>(1, 0, 0), c0)
check(side == 0, "un muro visto totalmente de canto no cuenta (\(side))")
let edge = CoverageMath.contribution(SIMD3<Float>(1.25, 0, -2), wallN, c0)
check(edge > 0 && edge < 0.9, "cerca del borde de la imagen cuenta menos (\(edge))")
// algo enfrente: la profundidad dice 1 m en todo
let dw = 128, dh = 96
let near = [UInt16](repeating: 1000, count: dw * dh)
check(CoverageMath.contribution(SIMD3<Float>(0, 0, -2), wallN, cam(matrix_identity_float4x4, depth: near, dw: dw, dh: dh)) == 0, "si algo lo tapa (profundidad 1 m) no cuenta")
let far = [UInt16](repeating: 2000, count: dw * dh)
check(CoverageMath.contribution(SIMD3<Float>(0, 0, -2), wallN, cam(matrix_identity_float4x4, depth: far, dw: dw, dh: dh)) > 0.99, "si la profundidad coincide sí cuenta")
// cámara girada 90°: mira hacia -X
let c90 = cam(yaw(90, at: SIMD3<Float>(1, 1.4, 0)))
check(CoverageMath.contribution(SIMD3<Float>(-1, 1.4, 0), SIMD3<Float>(1, 0, 0), c90) > 0.99, "cámara girada ve el muro que tiene enfrente")
check(CoverageMath.contribution(SIMD3<Float>(1, 1.4, -2), wallN, c90) == 0, "cámara girada no ve lo que quedó a su lado")
// celdas: puntos a 1 cm comparten celda, a 10 cm no; negativos no chocan con positivos
check(CoverageMath.key(SIMD3<Float>(0.01, 1.01, -1.99)) == CoverageMath.key(SIMD3<Float>(0.02, 1.02, -1.98)), "puntos muy cercanos comparten celda")
check(CoverageMath.key(SIMD3<Float>(0.01, 1.0, -2.0)) != CoverageMath.key(SIMD3<Float>(0.11, 1.0, -2.0)), "puntos a 10 cm son celdas distintas")
check(CoverageMath.key(SIMD3<Float>(-0.03, 0, 0)) != CoverageMath.key(SIMD3<Float>(0.03, 0, 0)), "negativo y positivo no chocan")
// simulación: caminar frente a un muro de 4 × 2.5 m y ver que el avance llega a casi 100 %
var pts: [SIMD3<Float>] = []
for x in stride(from: Float(-2), through: 2, by: 0.1) { for y in stride(from: Float(0), through: 2.5, by: 0.1) { pts.append(SIMD3<Float>(x, y, -3)) } }
var score = [Float](repeating: 0, count: pts.count)
func pct() -> Int { Int((score.reduce(0) { $0 + min(1, $1 / CoverageMath.need) } / Float(score.count)) * 100) }
var hist: [Int] = []
// barrido como lo hace una persona: de lado a lado a tres alturas (abajo, en medio, arriba)
for step in 0..<60 {
    let x = -1.8 + Float(step % 20) * 0.19, y: Float = [0.5, 1.3, 2.1][step / 20], c = cam(yaw(0, at: SIMD3<Float>(x, y, -1)))
    for i in 0..<pts.count { score[i] = min(CoverageMath.need * 1.5, score[i] + CoverageMath.contribution(pts[i], wallN, c) * 0.25) }
    hist.append(pct())
}
print("avance simulado: \(hist.map(String.init).joined(separator: " "))")
check(hist.first! < 30, "al inicio el avance es bajo (\(hist.first!)%)")
check(hist.last! >= 90, "después de recorrer el muro el avance llega a 90 % o más (\(hist.last!)%)")
check(zip(hist, hist.dropFirst()).allSatisfy { $0 <= $1 }, "el avance nunca baja")

// --- seguir escaneando sin perder el avance (11-dic-2026) ---
// el centro de la celda vuelve a dar la misma celda (también con negativos)
var centerOK = true
for p in [SIMD3<Float>(0.01, 1.2, -1.99), SIMD3<Float>(-3.27, -0.4, 5.81), SIMD3<Float>(12.3, 2.6, -40.02)] {
    let k = CoverageMath.key(p), c = CoverageMath.center(k)
    if CoverageMath.key(c) != k || simd_distance(c, p) > 0.05 { centerOK = false; print("  centro mal: \(p) -> \(c)") }
}
check(centerOK, "el centro de cada celda cae dentro de la misma celda")
// guardar y cargar el avance da lo mismo
var v0: [Int64: Float] = [:], cl0: [Int64: UInt8] = [:]
for (i, p) in pts.enumerated() { let k = CoverageMath.key(p); v0[k] = score[i]; cl0[k] = 1 }
v0[CoverageMath.key(SIMD3<Float>(-1, 0, -1))] = 0.5
let packed = CoverageMath.pack(v0, cl0), back = CoverageMath.unpack(packed)
check(back.v == v0 && back.c == cl0, "guardar y volver a cargar el avance no pierde nada (\(v0.count) celdas, \(packed.count) bytes)")
check(CoverageMath.unpack(Data([1, 2, 3])).v.isEmpty, "un archivo de avance roto no truena la app")
// con el avance cargado, el muro ya escaneado no vuelve a salir turquesa
let quedan = pts.filter { CoverageMath.level(back.v[CoverageMath.key($0)] ?? 0) >= 0 }.count
check(quedan * 10 < pts.count, "al seguir escaneando, lo ya escaneado no sale turquesa otra vez (\(quedan) de \(pts.count) puntos)")
// partes del cuarto por clase de ARKit
check(CoverageMath.part(1) == 0 && CoverageMath.part(7) == 0 && CoverageMath.part(2) == 1 && CoverageMath.part(3) == 2 && CoverageMath.part(4) == -1, "muro, piso, techo y muebles se separan bien")
// qué falta, en palabras
check(CoverageMath.falta([90, 80, -1], avance: 60) == "Falta el techo (apunta hacia arriba)", "si no se ha visto el techo lo dice")
check(CoverageMath.falta([40, 95, 92], avance: 50) == "Faltan los muros (40%)", "dice la parte que más falta")
check(CoverageMath.falta([95, 90, 88], avance: 92) == nil, "si todo está bien no dice que falte nada")
check(CoverageMath.falta([-1, -1, -1], avance: 0) == nil, "al empezar no regaña")

print(fails == 0 ? "TODAS LAS PRUEBAS PASARON" : "\(fails) PRUEBAS FALLARON")
exit(fails == 0 ? 0 : 1)
