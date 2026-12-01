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
    private var frames: [KeyFrame] = []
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
        frames = []; nFrames = 0; lastT = nil
        view.session.delegate = self
        view.session.run(cfg, options: [.resetTracking, .removeExistingAnchors])
    }

    func stop() { view.session.pause() }

    // Toma una foto cada vez que la cámara se movió lo suficiente (25 cm o ~20°).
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
        guard steady, !busy, frames.count < Self.maxFrames else { return }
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
    func exportJSON() -> String? {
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
        return "{\"format\":\"clcmesh\",\"version\":2,\"nv\":\(pos.count / 3),\"nf\":\(cls.count),\"pos\":\"\(b64(pos))\",\"idx\":\"\(b64(idx))\",\"cls\":\"\(b64(cls))\",\"frames\":[\(fs.joined(separator: ","))]}"
    }
}

/// La malla se dibuja en vivo (líneas turquesa) mientras escaneas, para ver qué falta.
extension MeshScanModel: ARSCNViewDelegate {
    func renderer(_ renderer: SCNSceneRenderer, nodeFor anchor: ARAnchor) -> SCNNode? {
        guard let m = anchor as? ARMeshAnchor else { return nil }
        return SCNNode(geometry: Self.wire(m.geometry))
    }
    func renderer(_ renderer: SCNSceneRenderer, didUpdate node: SCNNode, for anchor: ARAnchor) {
        guard let m = anchor as? ARMeshAnchor else { return }
        node.geometry = Self.wire(m.geometry)
    }
    static func wire(_ g: ARMeshGeometry) -> SCNGeometry {
        let v = g.vertices, f = g.faces
        let src = SCNGeometrySource(buffer: v.buffer, vertexFormat: v.format, semantic: .vertex, vertexCount: v.count, dataOffset: v.offset, dataStride: v.stride)
        let data = Data(bytes: f.buffer.contents(), count: f.count * f.indexCountPerPrimitive * f.bytesPerIndex)
        let el = SCNGeometryElement(data: data, primitiveType: .triangles, primitiveCount: f.count, bytesPerIndex: f.bytesPerIndex)
        let geo = SCNGeometry(sources: [src], elements: [el])
        let mat = SCNMaterial()
        mat.fillMode = .lines
        mat.diffuse.contents = UIColor(red: 0.15, green: 0.85, blue: 0.8, alpha: 0.9)
        mat.lightingModel = .constant
        mat.isDoubleSided = true
        geo.materials = [mat]
        return geo
    }
}

struct MeshARView: UIViewRepresentable {
    let model: MeshScanModel
    func makeUIView(context: Context) -> ARSCNView { model.view }
    func updateUIView(_ uiView: ARSCNView, context: Context) {}
}

struct MeshScanScreen: View {
    let done: (String?) -> Void
    @StateObject private var model = MeshScanModel()
    @State private var exporting = false

    var body: some View {
        ZStack {
            if MeshScanModel.supported {
                MeshARView(model: model).ignoresSafeArea()
                VStack(spacing: 8) {
                    Text("Camina despacio y sin prisa. Apunta a muros, techo, piso, columnas y trabes hasta ver toda la malla.")
                        .font(.footnote.weight(.semibold)).multilineTextAlignment(.center)
                        .padding(10).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14)).padding(.horizontal).padding(.top, 12)
                    Text(model.nFrames >= MeshScanModel.maxFrames ? "Fotos completas (\(model.nFrames))" : "Fotos para la textura: \(model.nFrames) de \(MeshScanModel.maxFrames)")
                        .font(.caption.weight(.bold)).padding(.horizontal, 12).padding(.vertical, 6)
                        .background(.ultraThinMaterial, in: Capsule())
                    Spacer()
                    HStack(spacing: 12) {
                        Button("Cancelar") { model.stop(); done(nil) }.buttonStyle(.bordered).tint(.white)
                        Button(exporting ? "Guardando…" : "Terminar") {
                            exporting = true
                            DispatchQueue.main.async { let j = model.exportJSON(); model.stop(); done(j) }
                        }
                        .buttonStyle(.borderedProminent).tint(.teal).disabled(exporting)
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
        .onAppear { model.start() }
    }
}
