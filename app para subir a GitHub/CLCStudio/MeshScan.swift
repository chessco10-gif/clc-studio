import SwiftUI
import ARKit
import SceneKit
import CoreImage
import ImageIO

/// Foto tomada durante el escaneo: imagen de la cámara + profundidad del LiDAR + posición exacta.
/// Con esto la web pega las fotos sobre la malla (textura real del cuarto).
struct KeyFrame {
    let jpg: Data
    let depth: Data?      // UInt16 en milímetros
    let dw: Int, dh: Int
    let t: simd_float4x4  // cámara -> mundo
    let K: simd_float3x3  // intrínsecos a resolución completa
    let w: Int, h: Int    // tamaño del JPG
    let scale: Float
}

/// Escaneo detallado: malla completa del LiDAR (ARKit) con clasificación por cara
/// y fotos de la cámara para darle textura real. Captura columnas, trabes y detalles.
final class MeshScanModel: NSObject, ObservableObject, ARSessionDelegate {
    let view = ARSCNView(frame: .zero)
    @Published var nFrames = 0
    @Published var coverage = 0          // % de la malla que ya quedó fotografiada
    @Published var located = true        // al continuar un escaneo: ya se ubicó en el cuarto
    @Published var noMap = false         // se pidió continuar pero no había mapa guardado del escaneo anterior
    @Published var zones = 0             // pedazos de malla que ARKit ya armó (para saber que sí está escaneando)
    @Published var aviso: String? = nil  // muy rápido, poca luz… (lo que hace que la malla "se mueva")
    @Published var prevCov = false       // se cargó el avance del escaneo anterior
    @Published var partes: [Int] = [-1, -1, -1, -1, -1, -1]   // % de cada parte (CoverageMath.grupos), -1 = sin escanear
    @Published var sigueTxt = "Empieza con el muro que tienes enfrente: recórrelo despacio de un lado a otro"
    @Published var sigueIco = "arrow.left.and.right"
    private var f0: SIMD2<Float>? = nil        // hacia dónde mirabas al empezar (define enfrente/derecha/atrás/izquierda)
    private var savedF0: SIMD2<Float>? = nil
    private var centro: SIMD2<Float>? = nil    // centro de los muros escaneados (solo en covQ)
    private var unsteadySince: TimeInterval = 0
    var resumeId: String?
    private var scanId = ""
    private var mapLoaded = false
    private var lastMapSave: TimeInterval = 0
    private var frames: [KeyFrame] = []
    /// Pedazo de malla de ARKit con sus puntos en el mundo (para medir qué tan bien se ve cada uno).
    final class Cover { var local: [SIMD3<Float>] = []; var world: [SIMD3<Float>] = []; var nrm: [SIMD3<Float>] = []; var faces: [UInt32] = []; var keys: [Int64] = []; var part: [Int8] = []; var center = SIMD3<Float>(0, 0, 0); var radius: Float = 0; var dirty = true; weak var node: SCNNode? }
    private let stLock = NSLock()
    private var states: [UUID: Cover] = [:]
    // puntaje por celda de 5 cm: así el avance se conserva aunque ARKit rehaga la malla
    private let vLock = NSLock()
    private var vox: [Int64: Float] = [:]
    private var vcls: [Int64: UInt8] = [:]   // parte de cada celda (1 muro, 2 piso, 3 techo) para guardarla con el avance
    private let covQ = DispatchQueue(label: "clc.cover", qos: .userInitiated)
    private var covBusy = false
    private var lastSample: TimeInterval = 0
    private let q = DispatchQueue(label: "clc.frames", qos: .userInitiated)
    private let ci = CIContext(options: [.cacheIntermediates: false])
    private var busy = false
    private var lastT: simd_float4x4?
    private var lastTime: TimeInterval = 0
    static let maxFrames = 80
    private var prevT: simd_float4x4?
    private var prevTime: TimeInterval = 0
    static let scale: Float = 0.6

    override init() {
        super.init()
        view.automaticallyUpdatesLighting = true
        view.delegate = self
    }

    static var supported: Bool { ARWorldTrackingConfiguration.supportsSceneReconstruction(.meshWithClassification) }

    func start() {
        guard Self.supported else { return }
        let cfg = ARWorldTrackingConfiguration()
        cfg.sceneReconstruction = .meshWithClassification
        cfg.environmentTexturing = .none
        if ARWorldTrackingConfiguration.supportsFrameSemantics(.sceneDepth) { cfg.frameSemantics.insert(.sceneDepth) }
        frames = []; nFrames = 0; lastT = nil; coverage = 0
        stLock.lock(); states = [:]; stLock.unlock()
        vLock.lock(); vox = [:]; vcls = [:]; vLock.unlock()
        scanId = resumeId ?? UUID().uuidString
        // continuar un escaneo: se carga el mapa del cuarto para quedar en las mismas coordenadas
        if let id = resumeId {
            // y el avance de la vez anterior: lo que ya quedó bien no vuelve a salir turquesa ni baja el %
            if let d = try? Data(contentsOf: Self.covURL(id)) {
                let u = CoverageMath.unpack(d)
                vLock.lock(); vox = u.v; vcls = u.c; vLock.unlock()
                prevCov = !u.v.isEmpty
            }
            if let d = try? Data(contentsOf: Self.f0URL(id)) { savedF0 = CoverageMath.unpackF0(d) }
            if let data = try? Data(contentsOf: Self.mapURL(id)),
               let map = try? NSKeyedUnarchiver.unarchivedObject(ofClass: ARWorldMap.self, from: data) {
                cfg.initialWorldMap = map; located = false; mapLoaded = true
            } else { noMap = true }
        }
        view.session.delegate = self
        view.session.run(cfg, options: [.resetTracking, .removeExistingAnchors])
    }

    func stop() { view.session.pause() }

    static var mapDir: URL { FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("escaneos", isDirectory: true) }
    static func mapURL(_ id: String) -> URL { mapDir.appendingPathComponent(id + ".worldmap") }
    static func covURL(_ id: String) -> URL { mapDir.appendingPathComponent(id + ".cov") }
    static func f0URL(_ id: String) -> URL { mapDir.appendingPathComponent(id + ".f0") }

    func session(_ session: ARSession, cameraDidChangeTrackingState camera: ARCamera) {
        if case .normal = camera.trackingState, !located { DispatchQueue.main.async { self.located = true } }
    }

    /// Guarda el avance (puntaje por celda) junto al mapa, solo si ya se ubicó (si no, las celdas no cuadran).
    func saveCov() {
        guard located else { return }
        let id = scanId
        vLock.lock(); let v = vox, c = vcls; vLock.unlock()
        if v.isEmpty { return }
        let f = f0
        covQ.async {
            let d = CoverageMath.pack(v, c)
            try? FileManager.default.createDirectory(at: Self.mapDir, withIntermediateDirectories: true)
            try? d.write(to: Self.covURL(id), options: .atomic)
            if let f = f { try? CoverageMath.packF0(f).write(to: Self.f0URL(id), options: .atomic) }
        }
    }

    /// Guarda el mapa del cuarto (para poder seguir escaneando después).
    func saveMap(_ then: (() -> Void)? = nil) {
        saveCov()
        let id = scanId
        view.session.getCurrentWorldMap { map, _ in
            if let map = map, let data = try? NSKeyedArchiver.archivedData(withRootObject: map, requiringSecureCoding: true) {
                try? FileManager.default.createDirectory(at: Self.mapDir, withIntermediateDirectories: true)
                try? data.write(to: Self.mapURL(id), options: .atomic)
            }
            then?()
        }
    }

    /// Guarda el mapa (si no se puede, queda el último que se guardó durante el escaneo) y entrega el JSON.
    func finish(_ done: @escaping (String?) -> Void) {
        saveMap {
            DispatchQueue.main.async {
                let j = self.exportJSON(scanId: self.scanId, resumed: self.resumeId != nil)
                self.stop(); done(j)
            }
        }
    }

    // Toma una foto cada vez que la cámara se movió lo suficiente (20 cm o ~16°).
    func session(_ session: ARSession, didUpdate frame: ARFrame) {
        // descarta fotos movidas: si la cámara va rápido la foto sale borrosa y mancha la textura
        var steady = true
        if let p = prevT, frame.timestamp > prevTime {
            let dt = Float(frame.timestamp - prevTime)
            let v = simd_distance(frame.camera.transform.columns.3, p.columns.3) / dt
            let c = max(-1, min(1, simd_dot(simd_make_float3(frame.camera.transform.columns.2), simd_make_float3(p.columns.2))))
            let w = acos(c) / dt
            steady = v < 0.45 && w < 0.7
        }
        prevT = frame.camera.transform; prevTime = frame.timestamp
        // aviso en palabras de lo que hace que la malla salga movida o chueca
        if steady { unsteadySince = 0 } else if unsteadySince == 0 { unsteadySince = frame.timestamp }
        var av: String? = nil
        switch frame.camera.trackingState {
        case .limited(.excessiveMotion): av = "Más despacio: te estás moviendo muy rápido"
        case .limited(.insufficientFeatures): av = "Hay poca luz o poco detalle: prende la luz o apunta a otra parte"
        case .limited(.initializing): av = "Mueve el iPhone despacio de lado a lado para empezar"
        default: if located && unsteadySince > 0 && frame.timestamp - unsteadySince > 0.6 { av = "Más despacio para que las fotos salgan nítidas" }
        }
        if av != aviso { aviso = av }
        if located, case .normal = frame.camera.trackingState {
            // "enfrente" = hacia donde mirabas al empezar (al seguir escaneando, el mismo lado que la vez anterior)
            if f0 == nil {
                if let s = savedF0, mapLoaded { f0 = s } else {
                    let c = frame.camera.transform.columns.2, f = SIMD2<Float>(-c.x, -c.z), l = simd_length(f)
                    if l > 0.3 { f0 = f / l }
                }
            }
            // cada 6 s se guarda el mapa del cuarto, por si al final no se puede
            if frame.timestamp - lastMapSave > 6, frame.worldMappingStatus == .mapped || frame.worldMappingStatus == .extending {
                lastMapSave = frame.timestamp; saveMap()
            }
            // cada 0.2 s se mide qué ve la cámara: la red se va apagando donde ya se vio bien
            if steady, !covBusy, frame.timestamp - lastSample > 0.2 { lastSample = frame.timestamp; sample(frame) }
        }
        guard steady, located, !busy, frames.count < Self.maxFrames else { return }
        if case .normal = frame.camera.trackingState {} else { return }
        if frame.timestamp - lastTime < 0.4 { return }
        let t = frame.camera.transform
        if let l = lastT {
            let dp = simd_distance(t.columns.3, l.columns.3)
            let dz = simd_dot(simd_make_float3(t.columns.2), simd_make_float3(l.columns.2))
            if dp < 0.15 && dz > 0.975 { return }
        }
        busy = true; lastT = t; lastTime = frame.timestamp
        let img = frame.capturedImage, K = frame.camera.intrinsics, res = frame.camera.imageResolution
        let depth = frame.sceneDepth?.depthMap
        let s = Self.scale
        q.async { [weak self] in
            guard let self = self else { return }
            let ciImg = CIImage(cvPixelBuffer: img).transformed(by: CGAffineTransform(scaleX: CGFloat(s), y: CGFloat(s)))
            let opts = [CIImageRepresentationOption(rawValue: kCGImageDestinationLossyCompressionQuality as String): 0.74]
            let jpg = self.ci.jpegRepresentation(of: ciImg, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!, options: opts)
            var dd: Data? = nil, dw = 0, dh = 0
            if let d = depth { let r = Self.depthMM(d); dd = r.0; dw = r.1; dh = r.2 }
            DispatchQueue.main.async {
                if let jpg = jpg {
                    self.frames.append(KeyFrame(jpg: jpg, depth: dd, dw: dw, dh: dh, t: t, K: K,
                                                w: Int(Float(res.width) * s), h: Int(Float(res.height) * s), scale: s))
                    self.nFrames = self.frames.count
                }
                self.busy = false
            }
        }
    }

    static func depthMM(_ pb: CVPixelBuffer) -> (Data, Int, Int) {
        CVPixelBufferLockBaseAddress(pb, .readOnly); defer { CVPixelBufferUnlockBaseAddress(pb, .readOnly) }
        let w = CVPixelBufferGetWidth(pb), h = CVPixelBufferGetHeight(pb), rb = CVPixelBufferGetBytesPerRow(pb)
        guard let base = CVPixelBufferGetBaseAddress(pb) else { return (Data(), 0, 0) }
        // a la mitad (128 × 96): suficiente para saber qué tapa a qué y pesa 4 veces menos
        let ow = w / 2, oh = h / 2
        var out = [UInt16](repeating: 0, count: ow * oh)
        for y in 0..<oh {
            let row = base.advanced(by: (y * 2) * rb).assumingMemoryBound(to: Float32.self)
            for x in 0..<ow { let v = row[x * 2]; out[y * ow + x] = v.isFinite ? UInt16(max(0, min(65535, v * 1000))) : 0 }
        }
        return (out.withUnsafeBytes { Data($0) }, ow, oh)
    }

    /// JSON: malla (posiciones, índices, clase por cara en base64) + fotos con su cámara.
    func exportJSON(scanId: String, resumed: Bool) -> String? {
        guard let frame = view.session.currentFrame else { return nil }
        var pos = [Float](), idx = [UInt32](), cls = [UInt8]()
        for case let anchor as ARMeshAnchor in frame.anchors {
            let g = anchor.geometry, t = anchor.transform
            let base = UInt32(pos.count / 3)
            let vb = g.vertices
            for i in 0..<vb.count {
                let p = vb.buffer.contents().advanced(by: vb.offset + vb.stride * i).assumingMemoryBound(to: Float.self)
                let w = t * SIMD4<Float>(p[0], p[1], p[2], 1)
                pos.append(w.x); pos.append(w.y); pos.append(w.z)
            }
            let fb = g.faces
            for f in 0..<fb.count {
                for k in 0..<3 {
                    let off = (f * fb.indexCountPerPrimitive + k) * fb.bytesPerIndex
                    let v = fb.buffer.contents().advanced(by: off).loadUnaligned(as: UInt32.self)
                    idx.append(base + v)
                }
                if let cb = g.classification {
                    cls.append(cb.buffer.contents().advanced(by: cb.offset + cb.stride * f).assumingMemoryBound(to: UInt8.self).pointee)
                } else { cls.append(0) }
            }
        }
        guard !cls.isEmpty else { return nil }
        func b64<T>(_ a: [T]) -> String { a.withUnsafeBytes { Data($0).base64EncodedString() } }
        var fs = [String]()
        for k in frames {
            let c = k.t.columns
            let tt = [c.0, c.1, c.2, c.3].flatMap { [$0.x, $0.y, $0.z, $0.w] }.map { String($0) }.joined(separator: ",")
            let K = [k.K[0][0] * k.scale, k.K[1][1] * k.scale, k.K[2][0] * k.scale, k.K[2][1] * k.scale].map { String($0) }.joined(separator: ",")
            var s = "{\"w\":\(k.w),\"h\":\(k.h),\"K\":[\(K)],\"t\":[\(tt)],\"jpg\":\"\(k.jpg.base64EncodedString())\""
            if let d = k.depth { s += ",\"dw\":\(k.dw),\"dh\":\(k.dh),\"depth\":\"\(d.base64EncodedString())\"" }
            fs.append(s + "}")
        }
        return "{\"format\":\"clcmesh\",\"version\":2,\"scanId\":\"\(scanId)\",\"resumed\":\(resumed),\"relocalized\":\(mapLoaded && located),\"nv\":\(pos.count / 3),\"nf\":\(cls.count),\"pos\":\"\(b64(pos))\",\"idx\":\"\(b64(idx))\",\"cls\":\"\(b64(cls))\",\"frames\":[\(fs.joined(separator: ","))]}"
    }
}

/// La malla se dibuja en vivo (líneas turquesa) mientras escaneas, para ver qué falta.
/// Malla en vivo: turquesa fuerte donde falta; se va desvaneciendo conforme la cámara ve bien esa zona
/// (de frente, cerca, sin nada enfrente) y desaparece cuando ya quedó bien capturada.
extension MeshScanModel: ARSCNViewDelegate {
    static let lineMats: [SCNMaterial] = [0.95, 0.6, 0.3].map { mat($0, lines: true) }
    static let fillMats: [SCNMaterial] = [0.35, 0.18, 0.07].map { mat($0, lines: false) }
    static func mat(_ a: CGFloat, lines: Bool) -> SCNMaterial {
        let m = SCNMaterial()
        m.diffuse.contents = UIColor(red: 0.15, green: 0.92, blue: 1.0, alpha: 1)
        m.lightingModel = .constant
        m.isDoubleSided = true
        m.transparency = a
        m.fillMode = lines ? .lines : .fill
        m.writesToDepthBuffer = false
        return m
    }

    func renderer(_ renderer: SCNSceneRenderer, nodeFor anchor: ARAnchor) -> SCNNode? {
        guard let m = anchor as? ARMeshAnchor else { return nil }
        let n = SCNNode(); load(m, n); return n
    }
    func renderer(_ renderer: SCNSceneRenderer, didUpdate node: SCNNode, for anchor: ARAnchor) {
        guard let m = anchor as? ARMeshAnchor else { return }
        load(m, node)
    }
    func renderer(_ renderer: SCNSceneRenderer, didRemove node: SCNNode, for anchor: ARAnchor) {
        stLock.lock(); states[anchor.identifier] = nil; stLock.unlock()
    }
    // Redibuja poco a poco (máximo ~6 ms por cuadro) para que el video no se trabe.
    func renderer(_ renderer: SCNSceneRenderer, updateAtTime time: TimeInterval) {
        stLock.lock(); let list = Array(states.values); stLock.unlock()
        let t0 = CACurrentMediaTime()
        for s in list where s.dirty {
            s.dirty = false; build(s)
            if CACurrentMediaTime() - t0 > 0.006 { break }
        }
    }

    func load(_ m: ARMeshAnchor, _ node: SCNNode) {
        let g = m.geometry, t = m.transform, v = g.vertices, nb = g.normals, f = g.faces
        let s = Cover(); s.node = node
        s.local.reserveCapacity(v.count); s.world.reserveCapacity(v.count); s.nrm.reserveCapacity(v.count); s.keys.reserveCapacity(v.count)
        var lo = SIMD3<Float>(repeating: .greatestFiniteMagnitude), hi = SIMD3<Float>(repeating: -.greatestFiniteMagnitude)
        for i in 0..<v.count {
            let p = v.buffer.contents().advanced(by: v.offset + v.stride * i).assumingMemoryBound(to: Float.self)
            let l = SIMD3<Float>(p[0], p[1], p[2]); s.local.append(l)
            let w4 = t * SIMD4<Float>(l, 1), w = SIMD3<Float>(w4.x, w4.y, w4.z)
            s.world.append(w); s.keys.append(CoverageMath.key(w)); lo = simd_min(lo, w); hi = simd_max(hi, w)
            let q = nb.buffer.contents().advanced(by: nb.offset + nb.stride * i).assumingMemoryBound(to: Float.self)
            let nw = t * SIMD4<Float>(q[0], q[1], q[2], 0), n3 = SIMD3<Float>(nw.x, nw.y, nw.z), ln = simd_length(n3)
            s.nrm.append(ln > 1e-5 ? n3 / ln : SIMD3<Float>(0, 1, 0))
        }
        if v.count > 0 { s.center = (lo + hi) * 0.5; s.radius = simd_length(hi - lo) * 0.5 }
        let base = f.buffer.contents()
        s.faces.reserveCapacity(f.count * 3)
        s.part = [Int8](repeating: -1, count: v.count)
        let cb = g.classification
        for fi in 0..<f.count {
            var p = -1
            if let cb = cb { p = CoverageMath.part(cb.buffer.contents().advanced(by: cb.offset + cb.stride * fi).assumingMemoryBound(to: UInt8.self).pointee) }
            for k in 0..<3 {
                let off = (fi * f.indexCountPerPrimitive + k) * f.bytesPerIndex
                let vi = f.bytesPerIndex == 2 ? UInt32(base.advanced(by: off).loadUnaligned(as: UInt16.self)) : base.advanced(by: off).loadUnaligned(as: UInt32.self)
                s.faces.append(vi)
                if p >= 0, Int(vi) < s.part.count, s.part[Int(vi)] != 0 { s.part[Int(vi)] = Int8(p) }   // muro manda sobre piso/techo
            }
        }
        stLock.lock(); states[m.identifier] = s; let n = states.count; stLock.unlock()
        DispatchQueue.main.async { if self.zones != n { self.zones = n } }
    }

    /// Toma la vista actual de la cámara y suma puntaje a cada punto que se ve bien.
    func sample(_ frame: ARFrame) {
        let t = frame.camera.transform, K = frame.camera.intrinsics, res = frame.camera.imageResolution
        var dep: [UInt16] = [], dw = 0, dh = 0
        if let d = frame.sceneDepth?.depthMap { let r = Self.depthMM(d); dep = r.0.withUnsafeBytes { Array($0.bindMemory(to: UInt16.self)) }; dw = r.1; dh = r.2 }
        let c = CovCam(I: simd_inverse(t), pos: SIMD3<Float>(t.columns.3.x, t.columns.3.y, t.columns.3.z), fx: K[0][0], fy: K[1][1], cx: K[2][0], cy: K[2][1],
                       w: Float(res.width), h: Float(res.height), depth: dep, dw: dw, dh: dh)
        covBusy = true
        let f0 = self.f0, cf = SIMD2<Float>(-t.columns.2.x, -t.columns.2.z), cfl = simd_length(cf)
        let fwd: SIMD2<Float>? = cfl > 0.2 ? cf / cfl : nil
        covQ.async { [weak self] in
            guard let self = self else { return }
            self.stLock.lock(); let list = Array(self.states.values); self.stLock.unlock()
            var add: [Int64: Float] = [:]
            for s in list {
                // pedazos que de plano no están enfrente de la cámara se saltan
                let q = c.I * SIMD4<Float>(s.center, 1)
                if -q.z < -s.radius || -q.z > 4.0 + s.radius { continue }
                var touched = false
                for i in 0..<s.world.count {
                    let a = CoverageMath.contribution(s.world[i], s.nrm[i], c)
                    if a > 0 { add[s.keys[i]] = max(add[s.keys[i]] ?? 0, a * 0.25); touched = true }
                }
                if touched { s.dirty = true }
            }
            self.vLock.lock()
            for (k, a) in add { self.vox[k] = min(CoverageMath.need * 1.5, (self.vox[k] ?? 0) + a) }
            var sum: Float = 0, n = 0
            var ps = [Float](repeating: 0, count: 6), pn = [Int](repeating: 0, count: 6)
            var cs = SIMD2<Float>(0, 0), cn: Float = 0
            let cen = self.centro ?? SIMD2<Float>(c.pos.x, c.pos.z)
            for s in list {
                for (i, k) in s.keys.enumerated() {
                    let q = min(1, (self.vox[k] ?? 0) / CoverageMath.need); sum += q
                    let p = i < s.part.count ? Int(s.part[i]) : -1
                    if p >= 0 {
                        if self.vox[k] != nil { self.vcls[k] = UInt8(p + 1) }
                        if p == 0 { cs += SIMD2<Float>(s.world[i].x, s.world[i].z); cn += 1 }
                        if let f = f0 {
                            let g = CoverageMath.grupo(p, s.world[i], s.nrm[i], centro: cen, f0: f)
                            if g >= 0 { ps[g] += q; pn[g] += 1 }
                        }
                    }
                }
                n += s.keys.count
            }
            self.vLock.unlock()
            if cn > 200 { self.centro = cs / cn }
            let pct = n > 0 ? min(100, Int(sum * 100 / Float(n))) : 0
            // menos de ~300 puntos de una parte = casi no se ha visto
            let pcts = (0..<6).map { pn[$0] < 300 ? -1 : min(100, Int(ps[$0] * 100 / Float(pn[$0]))) }
            let sg = CoverageMath.siguiente(pcts, avance: pct, f0: f0, fwd: fwd)
            DispatchQueue.main.async {
                self.covBusy = false
                if self.coverage != pct { self.coverage = pct }
                if self.partes != pcts { self.partes = pcts }
                if self.sigueTxt != sg.texto { self.sigueTxt = sg.texto; self.sigueIco = sg.icono }
            }
        }
    }

    func build(_ s: Cover) {
        guard let node = s.node else { return }
        var lv: [[UInt32]] = [[], [], []]
        vLock.lock()
        let sc = s.keys.map { vox[$0] ?? 0 }
        vLock.unlock()
        var i = 0
        while i + 2 < s.faces.count {
            let a = Int(s.faces[i]), b = Int(s.faces[i + 1]), c = Int(s.faces[i + 2])
            if a < sc.count && b < sc.count && c < sc.count {
                let k = CoverageMath.level((sc[a] + sc[b] + sc[c]) / 3)
                if k >= 0 { lv[k].append(s.faces[i]); lv[k].append(s.faces[i + 1]); lv[k].append(s.faces[i + 2]) }
            }
            i += 3
        }
        let vdata = s.local.withUnsafeBytes { Data($0) }
        let src = SCNGeometrySource(data: vdata, semantic: .vertex, vectorCount: s.local.count, usesFloatComponents: true,
                                    componentsPerVector: 3, bytesPerComponent: 4, dataOffset: 0, dataStride: MemoryLayout<SIMD3<Float>>.stride)
        var els = [SCNGeometryElement](), mats = [SCNMaterial]()
        for k in 0..<3 where !lv[k].isEmpty {
            let d = lv[k].withUnsafeBytes { Data($0) }
            els.append(SCNGeometryElement(data: d, primitiveType: .triangles, primitiveCount: lv[k].count / 3, bytesPerIndex: 4)); mats.append(Self.fillMats[k])
            els.append(SCNGeometryElement(data: d, primitiveType: .triangles, primitiveCount: lv[k].count / 3, bytesPerIndex: 4)); mats.append(Self.lineMats[k])
        }
        if els.isEmpty { node.geometry = nil; return }
        let geo = SCNGeometry(sources: [src], elements: els)
        geo.materials = mats
        node.geometry = geo
    }
}

struct MeshARView: UIViewRepresentable {
    let model: MeshScanModel
    func makeUIView(context: Context) -> ARSCNView { model.view }
    func updateUIView(_ uiView: ARSCNView, context: Context) {}
}

struct MeshScanScreen: View {
    var resumeId: String? = nil
    let done: (String?) -> Void
    @StateObject private var model = MeshScanModel()
    @State private var exporting = false
    @State private var guia = true          // instrucciones de 4 pasos al empezar (se vuelven a abrir con "?")
    static let turq = Color(red: 0.15, green: 0.92, blue: 1.0)

    /// Arriba: qué hacer ahora, con flecha.
    private var sigueCard: some View {
        HStack(alignment: .center, spacing: 12) {
            Image(systemName: model.located ? model.sigueIco : "location.magnifyingglass")
                .font(.system(size: 30, weight: .bold)).foregroundStyle(.black)
                .frame(width: 48, height: 48).background(Self.turq, in: Circle())
            VStack(alignment: .leading, spacing: 2) {
                Text(model.located ? "QUÉ SIGUE" : "UBICÁNDOTE…").font(.caption2.weight(.heavy)).foregroundStyle(Self.turq)
                Text(model.located ? model.sigueTxt : "Apunta a una parte que ya escaneaste para que se ubique en el cuarto")
                    .font(.subheadline.weight(.bold)).fixedSize(horizontal: false, vertical: true)
                if model.located && model.prevCov {
                    Text("Lo que ya escaneaste no sale turquesa. Nada de lo anterior se pierde.").font(.caption2.weight(.semibold)).foregroundStyle(.white.opacity(0.85))
                }
            }
            Spacer(minLength: 0)
        }
        .padding(12).background(Color.black.opacity(0.62), in: RoundedRectangle(cornerRadius: 16)).foregroundStyle(.white)
        .padding(.horizontal).padding(.top, 10)
    }

    /// Abajo: las 6 partes con ✓ lista, ◐ a medias, ○ sin escanear.
    private var lista: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("Lo que va quedando").font(.caption.weight(.heavy))
                Spacer()
                Text("Avance \(model.coverage)% · Fotos \(model.nFrames)/\(MeshScanModel.maxFrames)").font(.caption2.weight(.bold))
            }
            ProgressView(value: Double(model.coverage), total: 100).tint(model.coverage >= 85 ? .green : Self.turq)
            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: 6) {
                ForEach(0..<6, id: \.self) { i in chip(i) }
            }
            Text("Muros según hacia dónde mirabas al empezar · ✓ ya quedó · ◐ a medias · ○ sin escanear")
                .font(.system(size: 10, weight: .semibold)).foregroundStyle(.white.opacity(0.75))
        }
        .padding(10).background(Color.black.opacity(0.62), in: RoundedRectangle(cornerRadius: 16)).foregroundStyle(.white)
        .padding(.horizontal)
    }

    private func chip(_ i: Int) -> some View {
        let p = i < model.partes.count ? model.partes[i] : -1, e = CoverageMath.estado(p)
        let ic = e == 1 ? "checkmark.circle.fill" : e == 0 ? "circle.lefthalf.filled" : "circle"
        let col: Color = e == 1 ? .green : e == 0 ? Self.turq : .gray
        return HStack(spacing: 4) {
            Image(systemName: ic).foregroundStyle(col).font(.system(size: 14, weight: .bold))
            VStack(alignment: .leading, spacing: 0) {
                Text(CoverageMath.cortos[i]).font(.system(size: 12, weight: .bold)).lineLimit(1)
                Text(e == 1 ? "Listo" : e == 0 ? "\(p)%" : "Falta").font(.system(size: 10, weight: .semibold)).foregroundStyle(col)
            }
            Spacer(minLength: 0)
        }
        .padding(.horizontal, 6).padding(.vertical, 4)
        .background(Color.white.opacity(0.08), in: RoundedRectangle(cornerRadius: 8))
    }

    /// Instrucciones claras de cómo escanear (al empezar, o con el botón "?").
    private var guiaCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(resumeId == nil ? "Cómo escanear el cuarto" : "Cómo seguir escaneando").font(.title3.weight(.heavy))
            ForEach(Array(pasos.enumerated()), id: \.offset) { k, t in
                HStack(alignment: .top, spacing: 10) {
                    Text("\(k + 1)").font(.headline.weight(.heavy)).foregroundStyle(.black).frame(width: 26, height: 26).background(Self.turq, in: Circle())
                    Text(t).font(.subheadline.weight(.semibold)).fixedSize(horizontal: false, vertical: true)
                }
            }
            Button { guia = false } label: { Text("Empezar").font(.headline.weight(.heavy)).frame(maxWidth: .infinity) }
                .buttonStyle(.borderedProminent).tint(.teal).padding(.top, 4)
        }
        .padding(18).background(Color.black.opacity(0.85), in: RoundedRectangle(cornerRadius: 20)).foregroundStyle(.white)
        .padding(.horizontal, 22)
    }
    private var pasos: [String] {
        var p = [String]()
        if resumeId != nil { p.append("Primero apunta a algo que ya escaneaste: así se ubica y lo nuevo se une a lo de antes.") }
        else { p.append("Párate en medio del cuarto, con la luz prendida.") }
        p.append("Lo turquesa es lo que falta. Recorre cada muro despacio, a 1 o 2 metros, de un lado a otro, hasta que se apague.")
        p.append("Arriba dice «Qué sigue» y hacia dónde voltear. Abajo ves cada parte: ✓ ya quedó, ◐ a medias, ○ sin escanear.")
        p.append("Al final apunta al techo y al piso. Cuando todo tenga ✓, toca Terminar.")
        return p
    }

    var body: some View {
        ZStack {
            if MeshScanModel.supported {
                MeshARView(model: model).ignoresSafeArea()
                VStack(spacing: 8) {
                    if model.noMap {
                        Text("No encontré el mapa del escaneo anterior. Empieza parado donde empezaste la primera vez y mirando hacia el mismo lado: así se acomoda solo.")
                            .font(.footnote.weight(.semibold)).multilineTextAlignment(.center)
                            .padding(10).background(Color.orange.opacity(0.85), in: RoundedRectangle(cornerRadius: 14)).padding(.horizontal).padding(.top, 12)
                    }
                    sigueCard
                    if let a = model.aviso {
                        Label(a, systemImage: "exclamationmark.triangle.fill").font(.footnote.weight(.heavy)).multilineTextAlignment(.center)
                            .padding(.horizontal, 12).padding(.vertical, 6).background(Color.orange.opacity(0.92), in: Capsule()).padding(.horizontal)
                    }
                    Spacer()
                    lista
                    HStack(spacing: 12) {
                        Button { guia = true } label: { Image(systemName: "questionmark.circle.fill").font(.title2) }.tint(.white)
                        Button("Cancelar") { model.stop(); done(nil) }.buttonStyle(.bordered).tint(.white)
                        Button(exporting ? "Guardando…" : "Terminar") {
                            exporting = true
                            model.finish { j in done(j) }
                        }
                        .buttonStyle(.borderedProminent).tint(.teal).disabled(exporting || !model.located)
                    }.padding(.bottom, 24)
                }
                if guia {
                    Color.black.opacity(0.35).ignoresSafeArea().onTapGesture { guia = false }
                    guiaCard
                }
            } else {
                VStack(spacing: 16) {
                    Text("Este iPhone no tiene LiDAR").font(.title3.bold())
                    Text("Se necesita un iPhone Pro (12 Pro o posterior).").foregroundStyle(.secondary)
                    Button("Cerrar") { done(nil) }.buttonStyle(.borderedProminent)
                }.padding()
            }
        }
        .onAppear { model.resumeId = resumeId; model.start() }
    }
}
