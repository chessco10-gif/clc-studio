import Foundation
import simd

/// Cámara para medir cobertura: matriz mundo→cámara, intrínsecos (imagen horizontal del sensor) y profundidad LiDAR.
struct CovCam {
    var I: simd_float4x4
    var pos: SIMD3<Float>
    var fx: Float, fy: Float, cx: Float, cy: Float, w: Float, h: Float
    var depth: [UInt16]       // milímetros, puede venir vacía
    var dw: Int, dh: Int
}

/// Matemáticas de "qué tan bien se ve cada punto" sin depender de ARKit, para poder probarlas solas.
enum CoverageMath {
    static let need: Float = 1.2      // puntaje para darlo por bien capturado (~5 vistas buenas; antes 1.6 y costaba mucho terminar)
    static let cell: Float = 0.05     // celdas de 5 cm: el avance no se pierde cuando ARKit rehace la malla

    @inline(__always) static func key(_ p: SIMD3<Float>) -> Int64 {
        let m: Int64 = 0x1FFFFF
        let x = Int64((p.x / cell).rounded(.down)) & m, y = Int64((p.y / cell).rounded(.down)) & m, z = Int64((p.z / cell).rounded(.down)) & m
        return (x << 42) | (y << 21) | z
    }

    /// Centro de la celda (para dibujar lo que ya se escaneó en una vuelta anterior).
    static func center(_ k: Int64) -> SIMD3<Float> {
        func s(_ v: Int64) -> Float { let x = v & 0x1FFFFF; return Float(x >= 0x100000 ? x - 0x200000 : x) }
        return SIMD3<Float>((s(k >> 42) + 0.5) * cell, (s(k >> 21) + 0.5) * cell, (s(k) + 0.5) * cell)
    }

    /// Parte del cuarto según la clase de ARKit: 0 muros (muro, ventana, puerta), 1 piso, 2 techo, -1 lo demás (muebles).
    static func part(_ c: UInt8) -> Int {
        switch c { case 1, 6, 7: return 0; case 2: return 1; case 3: return 2; default: return -1 }
    }

    /// Guarda el avance (celda, puntaje y clase) para seguir escaneando otro día sin empezar de cero.
    static func pack(_ v: [Int64: Float], _ c: [Int64: UInt8]) -> Data {
        var d = Data(); d.reserveCapacity(v.count * 13)
        for (k, s) in v {
            var kk = k.littleEndian, ss = s.bitPattern.littleEndian, cc = c[k] ?? 0
            withUnsafeBytes(of: &kk) { d.append(contentsOf: $0) }
            withUnsafeBytes(of: &ss) { d.append(contentsOf: $0) }
            d.append(cc)
        }
        return d
    }
    static func unpack(_ d: Data) -> (v: [Int64: Float], c: [Int64: UInt8]) {
        var v = [Int64: Float](), c = [Int64: UInt8](), i = 0
        let n = d.count / 13
        v.reserveCapacity(n)
        d.withUnsafeBytes { (b: UnsafeRawBufferPointer) in
            while i + 13 <= b.count {
                let k = Int64(littleEndian: b.loadUnaligned(fromByteOffset: i, as: Int64.self))
                let s = Float(bitPattern: UInt32(littleEndian: b.loadUnaligned(fromByteOffset: i + 8, as: UInt32.self)))
                let cc = b[i + 12]
                if s.isFinite { v[k] = s; if cc != 0 { c[k] = cc } }
                i += 13
            }
        }
        return (v, c)
    }

    /// Proyección estilo ARKit: la cámara mira hacia -Z, Y arriba; la imagen crece hacia abajo.
    @inline(__always) static func project(_ w: SIMD3<Float>, _ c: CovCam) -> (u: Float, v: Float, d: Float)? {
        let q = c.I * SIMD4<Float>(w, 1), d = -q.z
        if d < 0.2 || d > 4.0 { return nil }
        let u = c.fx * q.x / d + c.cx, v = -c.fy * q.y / d + c.cy
        if u < 0 || v < 0 || u >= c.w || v >= c.h { return nil }
        return (u, v, d)
    }

    /// Cuánto aporta esta vista a este punto (0…1): de frente, cerca, cerca del centro y sin nada enfrente.
    static func contribution(_ w: SIMD3<Float>, _ n: SIMD3<Float>, _ c: CovCam) -> Float {
        guard let p = project(w, c) else { return 0 }
        if c.dw > 0, c.dh > 0, c.depth.count == c.dw * c.dh {
            let dx = min(c.dw - 1, Int(p.u * Float(c.dw) / c.w)), dy = min(c.dh - 1, Int(p.v * Float(c.dh) / c.h))
            let z = Float(c.depth[dy * c.dw + dx]) / 1000
            if z > 0 && p.d > z + 0.12 { return 0 }       // algo lo tapa
        }
        let toCam = c.pos - w, l = simd_length(toCam)
        if l < 1e-4 { return 0 }
        let cosA = abs(simd_dot(toCam / l, n))
        let fa = max(0, min(1, (cosA - 0.2) / 0.45))
        let fd: Float = p.d <= 2.0 ? 1 : max(0, (3.8 - p.d) / 1.8)
        let r = max(abs(p.u - c.cx) / (c.w * 0.5), abs(p.v - c.cy) / (c.h * 0.5))
        let fc: Float = r < 0.8 ? 1 : max(0, (1 - r) / 0.2)
        return fa * fd * fc
    }

    /// Nivel para dibujar: 0 = falta mucho (turquesa fuerte), 1, 2 = casi, -1 = listo (no se dibuja).
    @inline(__always) static func level(_ s: Float) -> Int {
        let q = min(1, s / need)
        return q < 0.3 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : -1
    }

    /// Lo que más falta, para decirlo en palabras: pcts = [muros, piso, techo] (-1 = casi no se ha visto).
    static func falta(_ pcts: [Int], avance: Int) -> String? {
        let nombres = ["Faltan los muros", "Falta el piso", "Falta el techo"], donde = ["", " (apunta hacia abajo)", " (apunta hacia arriba)"]
        if avance >= 5 { for i in [2, 1] where i < pcts.count && pcts[i] < 0 { return nombres[i] + donde[i] } }
        var peor = -1, pv = 101
        for i in 0..<min(3, pcts.count) where pcts[i] >= 0 && pcts[i] < 85 && pcts[i] < pv { peor = i; pv = pcts[i] }
        return peor >= 0 ? nombres[peor] + " (\(pv)%)" + donde[peor] : nil
    }

    // MARK: guía por partes del cuarto (qué ya quedó, qué falta y qué sigue)
    static let grupos = ["Muro de enfrente", "Muro derecho", "Muro de atrás", "Muro izquierdo", "Piso", "Techo"]
    static let cortos = ["Enfrente", "Derecha", "Atrás", "Izquierda", "Piso", "Techo"]

    /// Grupo de un punto: 0–3 muros según de qué lado del cuarto quedan (respecto a hacia dónde mirabas al empezar),
    /// 4 piso, 5 techo, -1 lo demás. La orientación del muro sale de su normal (sin importar el signo)
    /// y el lado, de dónde queda respecto al centro de lo escaneado. f0 = hacia dónde mirabas al empezar (x, z).
    static func grupo(_ part: Int, _ p: SIMD3<Float>, _ n: SIMD3<Float>, centro: SIMD2<Float>, f0: SIMD2<Float>) -> Int {
        if part == 1 { return 4 }
        if part == 2 { return 5 }
        if part != 0 { return -1 }
        let r0 = SIMD2<Float>(-f0.y, f0.x), h = SIMD2<Float>(n.x, n.z)
        if simd_length(h) < 0.3 { return -1 }
        let d = SIMD2<Float>(p.x, p.z) - centro
        if abs(simd_dot(h, f0)) >= abs(simd_dot(h, r0)) { return simd_dot(d, f0) >= 0 ? 0 : 2 }
        return simd_dot(d, r0) >= 0 ? 1 : 3
    }

    /// Dirección (en el piso) en la que queda cada muro.
    static func dirGrupo(_ g: Int, f0: SIMD2<Float>) -> SIMD2<Float> {
        let r0 = SIMD2<Float>(-f0.y, f0.x)
        switch g { case 0: return f0; case 1: return r0; case 2: return -f0; default: return -r0 }
    }

    /// Hacia dónde voltear para ver la dirección w, según hacia dónde mira la cámara ahora (fwd).
    static func hacia(_ w: SIMD2<Float>, fwd: SIMD2<Float>) -> (texto: String, icono: String) {
        let r = SIMD2<Float>(-fwd.y, fwd.x), a = simd_dot(w, fwd), b = simd_dot(w, r)
        if a >= abs(b) { return ("lo tienes enfrente", "arrow.up") }
        if -a >= abs(b) { return ("voltea hacia atrás", "arrow.uturn.down") }
        return b > 0 ? ("gira a tu derecha", "arrow.turn.up.right") : ("gira a tu izquierda", "arrow.turn.up.left")
    }

    /// Estado de una parte: -1 sin escanear, 0 a medias, 1 lista.
    static func estado(_ pct: Int) -> Int { pct < 0 ? -1 : pct >= 85 ? 1 : 0 }

    /// Qué sigue, en palabras. Orden: muros empezados, muros sin ver, techo, piso.
    /// pcts = 6 partes (como `grupos`), -1 = no se ha visto.
    static func siguiente(_ pcts: [Int], avance: Int, f0: SIMD2<Float>?, fwd: SIMD2<Float>?) -> (texto: String, icono: String) {
        if pcts.count < 6 || avance < 3 { return ("Empieza con el muro que tienes enfrente: recórrelo despacio de un lado a otro", "arrow.left.and.right") }
        func muro(_ g: Int, _ nota: String) -> (texto: String, icono: String) {
            var t = "Sigue con el " + grupos[g].lowercased() + (pcts[g] >= 0 ? " (\(pcts[g])%)" : "")
            var ic = "arrow.left.and.right"
            if let f0 = f0, let fw = fwd { let h = hacia(dirGrupo(g, f0: f0), fwd: fw); t += ": " + h.texto; ic = h.icono }
            return (t + nota, ic)
        }
        var g = -1, pv = 101
        for i in 0..<4 where pcts[i] >= 0 && pcts[i] < 85 && pcts[i] < pv { g = i; pv = pcts[i] }
        if g >= 0 { return muro(g, "") }
        let sinVer = (0..<4).filter { pcts[$0] < 0 }
        if let s = sinVer.first, avance < 60 { return muro(s, "") }
        if pcts[5] < 85 { return ("Ahora el techo" + (pcts[5] >= 0 ? " (\(pcts[5])%)" : "") + ": apunta hacia arriba y recórrelo", "arrow.up.to.line") }
        if pcts[4] < 85 { return ("Ahora el piso" + (pcts[4] >= 0 ? " (\(pcts[4])%)" : "") + ": apunta hacia abajo y recórrelo", "arrow.down.to.line") }
        if let s = sinVer.first { return muro(s, ". Si de ese lado no hay muro, ya puedes tocar Terminar") }
        return ("¡Todo listo! Toca Terminar", "checkmark.circle.fill")
    }

    /// f0 guardado junto al avance (para que "enfrente" sea el mismo lado al seguir escaneando).
    static func packF0(_ f: SIMD2<Float>) -> Data { var a = [f.x, f.y]; return a.withUnsafeMutableBytes { Data($0) } }
    static func unpackF0(_ d: Data) -> SIMD2<Float>? {
        guard d.count == 8 else { return nil }
        let a = d.withUnsafeBytes { (b: UnsafeRawBufferPointer) in [b.loadUnaligned(fromByteOffset: 0, as: Float.self), b.loadUnaligned(fromByteOffset: 4, as: Float.self)] }
        let f = SIMD2<Float>(a[0], a[1]), l = simd_length(f)
        return l > 0.5 && l < 1.5 && l.isFinite ? f / l : nil
    }
}
