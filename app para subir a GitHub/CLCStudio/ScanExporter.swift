import Foundation
import RoomPlan
import simd

/// Convierte el resultado de RoomPlan al archivo .clcscan que lee CLC Studio.
/// Todas las medidas van en metros. Plano horizontal = (x, z) del mundo de ARKit.
enum ScanExporter {

    private static func r(_ v: Float) -> Double { (Double(v) * 1000).rounded() / 1000 }

    private static func surface(_ s: CapturedRoom.Surface, kind: String) -> [String: Any] {
        let t = s.transform, d = s.dimensions
        let ax = SIMD3<Float>(t.columns.0.x, t.columns.0.y, t.columns.0.z)   // eje largo de la superficie
        let n = simd_normalize(SIMD2<Float>(ax.x, ax.z))
        return [
            "kind": kind,
            "cx": r(t.columns.3.x), "cy": r(t.columns.3.y), "cz": r(t.columns.3.z),
            "dx": r(n.x), "dz": r(n.y),
            "len": r(d.x), "w": r(d.x), "h": r(d.y)
        ]
    }

    private static func category(_ c: CapturedRoom.Object.Category) -> String {
        switch c {
        case .sofa: return "sofa"
        case .bed: return "bed"
        case .table: return "table"
        case .storage: return "storage"
        case .television: return "television"
        case .chair: return "chair"
        case .refrigerator: return "refrigerator"
        case .stove: return "stove"
        case .oven: return "oven"
        case .sink: return "sink"
        case .toilet: return "toilet"
        case .bathtub: return "bathtub"
        case .washerDryer: return "washerDryer"
        case .dishwasher: return "dishwasher"
        case .fireplace: return "fireplace"
        case .stairs: return "stairs"
        @unknown default: return "other"
        }
    }

    static func json(for room: CapturedRoom) throws -> Data {
        let floorY = room.walls.map { $0.transform.columns.3.y - $0.dimensions.y / 2 }.min() ?? 0
        var walls: [[String: Any]] = []
        for w in room.walls { walls.append(surface(w, kind: "wall")) }
        var doors: [[String: Any]] = []
        for d in room.doors { doors.append(surface(d, kind: "door")) }
        var windows: [[String: Any]] = []
        for w in room.windows { windows.append(surface(w, kind: "window")) }
        var openings: [[String: Any]] = []
        for o in room.openings { openings.append(surface(o, kind: "door")) }
        var objects: [[String: Any]] = []
        for o in room.objects {
            let t = o.transform, f = simd_normalize(SIMD2<Float>(t.columns.2.x, t.columns.2.z))
            objects.append([
                "cat": category(o.category),
                "cx": r(t.columns.3.x), "cz": r(t.columns.3.z),
                "fx": r(f.x), "fz": r(f.y),
                "w": r(o.dimensions.x), "h": r(o.dimensions.y), "d": r(o.dimensions.z)
            ])
        }
        let root: [String: Any] = [
            "format": "clcscan", "version": 1,
            "floorY": r(floorY),
            "walls": walls, "doors": doors, "windows": windows, "openings": openings, "objects": objects
        ]
        return try JSONSerialization.data(withJSONObject: root, options: [.prettyPrinted, .sortedKeys])
    }
}
