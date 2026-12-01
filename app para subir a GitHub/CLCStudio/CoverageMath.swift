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
    static let need: Float = 1.6      // puntaje para darlo por bien capturado (~8 vistas buenas)
    static let cell: Float = 0.05     // celdas de 5 cm: el avance no se pierde cuando ARKit rehace la malla

    @inline(__always) static func key(_ p: SIMD3<Float>) -> Int64 {
        let m: Int64 = 0x1FFFFF
        let x = Int64((p.x / cell).rounded(.down)) & m, y = Int64((p.y / cell).rounded(.down)) & m, z = Int64((p.z / cell).rounded(.down)) & m
        return (x << 42) | (y << 21) | z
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
}
