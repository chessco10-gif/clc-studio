import Foundation
import CryptoKit

/// Enlace para el cliente: la propuesta se cifra aquí (AES-GCM) y se sube al sitio de GitHub Pages
/// de CLC. La llave de descifrado solo viaja dentro del enlace (después del #), nunca se sube.
enum LinkShare {
    static let owner = "chessco10-gif"
    static let repo = "chessco10-gif.github.io"
    static let site = "https://chessco10-gif.github.io/"

    enum Fail: Error { case token, http(Int, String) }

    static func b64url(_ d: Data) -> String {
        d.base64EncodedString().replacingOccurrences(of: "+", with: "-").replacingOccurrences(of: "/", with: "_").replacingOccurrences(of: "=", with: "")
    }

    static func request(_ path: String, token: String, method: String = "GET", body: Data? = nil) async throws -> (Data, Int) {
        let enc = path.addingPercentEncoding(withAllowedCharacters: .urlPathAllowed) ?? path
        var r = URLRequest(url: URL(string: "https://api.github.com/repos/\(owner)/\(repo)/contents/\(enc)")!)
        r.httpMethod = method
        r.timeoutInterval = 120
        r.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        r.setValue("application/vnd.github+json", forHTTPHeaderField: "Accept")
        if let b = body { r.httpBody = b; r.setValue("application/json", forHTTPHeaderField: "Content-Type") }
        let (d, resp) = try await URLSession.shared.data(for: r)
        let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
        if code == 401 || code == 403 { throw Fail.token }
        return (d, code)
    }

    static func current(_ path: String, token: String) async throws -> (sha: String?, text: String?) {
        let (d, code) = try await request(path, token: token)
        guard code == 200, let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { return (nil, nil) }
        var text: String? = nil
        if let c = o["content"] as? String, let raw = Data(base64Encoded: c.replacingOccurrences(of: "\n", with: "")) { text = String(data: raw, encoding: .utf8) }
        return (o["sha"] as? String, text)
    }

    static func put(_ path: String, _ content: Data, token: String, message: String) async throws {
        let cur = try await current(path, token: token)
        var body: [String: Any] = ["message": message, "content": content.base64EncodedString()]
        if let s = cur.sha { body["sha"] = s }
        let (d, code) = try await request(path, token: token, method: "PUT", body: try JSONSerialization.data(withJSONObject: body))
        guard code == 200 || code == 201 else { throw Fail.http(code, String(data: d.prefix(300), encoding: .utf8) ?? "") }
    }

    /// Sube el visor (si cambió) y la propuesta cifrada. Devuelve el enlace.
    static func create(payload: String, viewer: String, version: String, token: String) async throws -> String {
        let ver = try await current("ver.txt", token: token)
        if ver.text?.trimmingCharacters(in: .whitespacesAndNewlines) != version {
            try await put("index.html", Data(viewer.utf8), token: token, message: "Visor CLC Studio")
            try await put(".nojekyll", Data(), token: token, message: "Sin Jekyll")
            try await put("ver.txt", Data(version.utf8), token: token, message: "Versión del visor")
        }
        let key = SymmetricKey(size: .bits256)
        let sealed = try AES.GCM.seal(Data(payload.utf8), using: key)
        guard let combined = sealed.combined else { throw Fail.http(0, "cifrado") }   // nonce + texto + etiqueta
        var idBytes = [UInt8](repeating: 0, count: 9)
        _ = SecRandomCopyBytes(kSecRandomDefault, idBytes.count, &idBytes)
        let id = b64url(Data(idBytes))
        try await put("v/\(id).bin", combined, token: token, message: "Propuesta \(id)")
        let k = key.withUnsafeBytes { Data($0) }
        return site + "?v=" + id + "#" + b64url(k)
    }
}
