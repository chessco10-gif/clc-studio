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
    var resumeId: String?
    private var frames: [KeyFrame] = []
    struct CamSnap { let I: simd_float4x4; let fx: Float, fy: Float, cx: Float, cy: Float, w: Float, h: Float }
    private let camLock = NSLock()
    private var cams: [CamSnap] = []
    private var cover: [UUID: (Int, Int)] = [:]
    private let q = DispatchQueue(label: "clc.frames", qos: .userInitiated)
    private let ci = CIContext(options: [.cacheIntermediates: false])
    private var busy = false
    private var lastT: simd_float4x4?
    private var lastTime: TimeInterval = 0
    static let maxFrames = 60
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
        camLock.lock(); cams = []; cover = [:]; camLock.unlock()
        // continuar un escaneo: se carga el mapa del cuarto para quedar en las mismas coordenadas
        if let id = resumeId, let data = try? Data(contentsOf: Self.mapURL(id)),
           let map = try? NSKeyedUnarchiver.unarchivedObject(ofClass: ARWorldMap.self, from: data) {
            cfg.initialWorldMap = map; located = false
        }
        view.session.delegate = self
        view.session.run(cfg, options: [.resetTracking, .removeExistingAnchors])
    }

    func stop() { view.session.pause() }

    static var mapDir: URL { FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0].appendingPathComponent("escaneos", isDirectory: true) }
    static func mapURL(_ id: String) -> URL { mapDir.appendingPathComponent(id + ".worldmap") }

    func session(_ session: ARSession, cameraDidChangeTrackingState camera: ARCamera) {
        if case .normal = camera.trackingState, !located { DispatchQueue.main.async { self.located = true } }
    }

    /// Guarda el mapa del cuarto (para poder seguir escaneando después) y entrega el JSON.
    func finish(_ done: @escaping (String?) -> Void) {
        let id = resumeId ?? UUID().uuidString
        view.session.getCurrentWorldMap { map, _ in
            if let map = map, let data = try? NSKeyedArchiver.archivedData(withRootObject: map, requiringSecureCoding: true) {
                try? FileManager.default.createDirectory(at: Self.mapDir, withIntermediateDirectories: true)
                try? data.write(to: Self.mapURL(id))
            }
            DispatchQueue.main.async {
                let j = self.exportJSON(scanId: id, resumed: self.resumeId != nil)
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
        guard steady, located, !busy, frames.count < Self.maxFrames else { return }
        if case .normal = frame.camera.trackingState {} else { return }
        if frame.timestamp - lastTime < 0.4 { return }
        let t = frame.camera.transform
        if let l = lastT {
            let dp = simd_distance(t.columns.3, l.columns.3)
            let dz = simd_dot(simd_make_float3(t.columns.2), simd_make_float3(l.columns.2))
            if dp < 0.2 && dz > 0.96 { return }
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
                    self.camLock.lock()
                    self.cams.append(CamSnap(I: simd_inverse(t), fx: K[0][0], fy: K[1][1], cx: K[2][0], cy: K[2][1], w: Float(res.width), h: Float(res.height)))
                    self.camLock.unlock()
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
        return "{\"format\":\"clcmesh\",\"version\":2,\"scanId\":\"\(scanId)\",\"resumed\":\(resumed),\"nv\":\(pos.count / 3),\"nf\":\(cls.count),\"pos\":\"\(b64(pos))\",\"idx\":\"\(b64(idx))\",\"cls\":\"\(b64(cls))\",\"frames\":[\(fs.joined(separator: ","))]}"
    }
}

/// Malla en vivo: turquesa fuerte = aún sin foto; tenue = una foto; desaparece cuando ya quedó bien capturada.
extension MeshScanModel: ARSCNViewDelegate {
    func renderer(_ renderer: SCNSceneRenderer, nodeFor anchor: ARAnchor) -> SCNNode? {
        guard let m = anchor as? ARMeshAnchor else { return nil }
        return SCNNode(geometry: wire(m))
    }
    func renderer(_ renderer: SCNSceneRenderer, didUpdate node: SCNNode, for anchor: ARAnchor) {
        guard let m = anchor as? ARMeshAnchor else { return }
        node.geometry = wire(m)
    }
    func wire(_ a: ARMeshAnchor) -> SCNGeometry {
        let g = a.geometry, v = g.vertices, f = g.faces, t = a.transform
        camLock.lock(); let cs = cams; camLock.unlock()
        var seenBy = [UInt8](repeating: 0, count: v.count)
        var seen = 0
        for i in 0..<v.count {
            let p = v.buffer.contents().advanced(by: v.offset + v.stride * i).assumingMemoryBound(to: Float.self)
            let w = t * SIMD4<Float>(p[0], p[1], p[2], 1)
            var n: UInt8 = 0
            for c in cs {
                let q = c.I * w
                if q.z > -0.15 || q.z < -4.5 { continue }
                let u = c.fx * q.x / -q.z + c.cx, vv = c.fy * q.y / q.z + c.cy
                if u < 0 || vv < 0 || u > c.w || vv > c.h { continue }
                n += 1; if n >= 2 { break }
            }
            seenBy[i] = n; if n > 0 { seen += 1 }
        }
        report(a.identifier, seen, v.count)
        var strong = [UInt32](), soft = [UInt32]()
        let base = f.buffer.contents()
        for fi in 0..<f.count {
            var idx = [UInt32](repeating: 0, count: 3), mn: UInt8 = 9
            for k in 0..<3 {
                let off = (fi * f.indexCountPerPrimitive + k) * f.bytesPerIndex
                let ix: UInt32 = f.bytesPerIndex == 2 ? UInt32(base.advanced(by: off).loadUnaligned(as: UInt16.self)) : base.advanced(by: off).loadUnaligned(as: UInt32.self)
                idx[k] = ix; mn = min(mn, seenBy[Int(ix)])
            }
            if mn == 0 { strong.append(contentsOf: idx) } else if mn == 1 { soft.append(contentsOf: idx) }
        }
        let src = SCNGeometrySource(buffer: v.buffer, vertexFormat: v.format, semantic: .vertex, vertexCount: v.count, dataOffset: v.offset, dataStride: v.stride)
        let e1 = SCNGeometryElement(data: strong.withUnsafeBytes { Data($0) }, primitiveType: .triangles, primitiveCount: strong.count / 3, bytesPerIndex: 4)
        let e2 = SCNGeometryElement(data: soft.withUnsafeBytes { Data($0) }, primitiveType: .triangles, primitiveCount: soft.count / 3, bytesPerIndex: 4)
        let geo = SCNGeometry(sources: [src], elements: [e1, e2])
        geo.materials = [Self.lineMat(UIColor(red: 0.18, green: 0.95, blue: 0.85, alpha: 1), 1), Self.lineMat(UIColor.white, 0.3)]
        return geo
    }
    static func lineMat(_ c: UIColor, _ alpha: CGFloat) -> SCNMaterial {
        let mat = SCNMaterial()
        mat.fillMode = .lines
        mat.diffuse.contents = c
        mat.lightingModel = .constant
        mat.isDoubleSided = true
        mat.transparency = alpha
        return mat
    }
    func report(_ id: UUID, _ s: Int, _ n: Int) {
        camLock.lock(); cover[id] = (s, n)
        var a = 0, b = 0; for (x, y) in cover.values { a += x; b += y }
        camLock.unlock()
        let pct = b > 0 ? min(100, Int(Double(a) * 100 / Double(b))) : 0
        DispatchQueue.main.async { if self.coverage != pct { self.coverage = pct } }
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

    var body: some View {
        ZStack {
            if MeshScanModel.supported {
                MeshARView(model: model).ignoresSafeArea()
                VStack(spacing: 8) {
                    if !model.located {
                        HStack(spacing: 10) { ProgressView().tint(.white); Text("Apunta a una parte que ya escaneaste para ubicarte…").font(.footnote.weight(.semibold)) }
                            .padding(12).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14)).padding(.horizontal).padding(.top, 12)
                    } else {
                        Text(resumeId == nil ? "Camina despacio. La red turquesa es lo que falta: desaparece cuando esa zona ya quedó bien capturada." : "Escanea las zonas que faltaban. Lo nuevo se une al escaneo anterior.")
                            .font(.footnote.weight(.semibold)).multilineTextAlignment(.center)
                            .padding(10).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14)).padding(.horizontal).padding(.top, 12)
                    }
                    HStack(spacing: 10) {
                        Text("Avance \(model.coverage)%").font(.caption.weight(.heavy))
                        ProgressView(value: Double(model.coverage), total: 100).tint(.teal).frame(width: 110)
                        Text("Fotos \(model.nFrames)/\(MeshScanModel.maxFrames)").font(.caption.weight(.bold))
                    }
                    .padding(.horizontal, 14).padding(.vertical, 8)
                    .background(.ultraThinMaterial, in: Capsule())
                    Spacer()
                    HStack(spacing: 12) {
                        Button("Cancelar") { model.stop(); done(nil) }.buttonStyle(.bordered).tint(.white)
                        Button(exporting ? "Guardando…" : "Terminar") {
                            exporting = true
                            model.finish { j in done(j) }
                        }
                        .buttonStyle(.borderedProminent).tint(.teal).disabled(exporting || !model.located)
                    }.padding(.bottom, 30)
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
