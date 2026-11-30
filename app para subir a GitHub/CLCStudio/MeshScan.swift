import SwiftUI
import ARKit
import SceneKit

/// Escaneo detallado: malla completa del LiDAR (ARKit) con clasificación por cara
/// (muro, piso, techo, puerta, ventana, mesa, asiento). Captura columnas, trabes y detalles.
final class MeshScanModel: NSObject, ObservableObject {
    let view = ARSCNView(frame: .zero)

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
        view.session.run(cfg, options: [.resetTracking, .removeExistingAnchors])
    }

    func stop() { view.session.pause() }

    /// JSON con tres arreglos en base64: posiciones (Float32 x,y,z en metros, mundo), índices (UInt32) y clase por cara (UInt8).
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
        return "{\"format\":\"clcmesh\",\"version\":1,\"nv\":\(pos.count / 3),\"nf\":\(cls.count),\"pos\":\"\(b64(pos))\",\"idx\":\"\(b64(idx))\",\"cls\":\"\(b64(cls))\"}"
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

    var body: some View {
        ZStack {
            if MeshScanModel.supported {
                MeshARView(model: model).ignoresSafeArea()
                VStack {
                    Text("Recorre el cuarto despacio. Apunta a muros, techo, piso, columnas y trabes hasta ver toda la malla.")
                        .font(.footnote.weight(.semibold)).multilineTextAlignment(.center)
                        .padding(10).background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14)).padding(.horizontal).padding(.top, 12)
                    Spacer()
                    HStack(spacing: 12) {
                        Button("Cancelar") { model.stop(); done(nil) }.buttonStyle(.bordered).tint(.white)
                        Button("Terminar") { let j = model.exportJSON(); model.stop(); done(j) }
                            .buttonStyle(.borderedProminent).tint(.teal)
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
