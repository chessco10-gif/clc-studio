import SwiftUI
import WebKit
import RoomPlan

/// CLC Studio dentro de la app: la interfaz (index.html) corre en un WKWebView y
/// el escaneo LiDAR es nativo. El resultado entra directo al cuarto abierto.
final class Bridge: NSObject, ObservableObject, WKScriptMessageHandler, WKNavigationDelegate {
    weak var web: WKWebView?
    var html = ""
    var pendingMesh: String?      // escaneo entregado que la web aún no confirma (por si se cierra por memoria)
    var retried = false
    enum Mode: String, Identifiable { case rooms, mesh; var id: String { rawValue } }
    @Published var mode: Mode?
    var resumeId: String?

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage) {
        guard let d = m.body as? [String: Any], let type = d["type"] as? String else { return }
        switch type {
        case "scan":
            DispatchQueue.main.async { self.mode = .rooms }
        case "mesh":
            let rid = d["resume"] as? String
            DispatchQueue.main.async { self.resumeId = rid; self.mode = .mesh }
        case "link":
            guard let payload = d["payload"] as? String, let viewer = d["viewer"] as? String,
                  let ver = d["ver"] as? String, let token = d["token"] as? String else { return }
            Task {
                var res: [String: Any]
                do { let link = try await LinkShare.create(payload: payload, viewer: viewer, version: ver, token: token); res = ["ok": true, "link": link] }
                catch LinkShare.Fail.token { res = ["ok": false, "error": "llave"] }
                catch LinkShare.Fail.http(let c, let m) { res = ["ok": false, "error": "github \(c) \(m)"] }
                catch { res = ["ok": false, "error": "red: " + error.localizedDescription] }
                let js = (try? JSONSerialization.data(withJSONObject: res)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
                await MainActor.run { self.web?.evaluateJavaScript("window.clcLinkDone(" + js + ");", completionHandler: nil) }
            }
        case "save":
            guard let name = d["filename"] as? String, let b64 = d["b64"] as? String,
                  let data = Data(base64Encoded: b64) else { return }
            let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
            try? data.write(to: url)
            DispatchQueue.main.async { Bridge.share(url) }
        case "meshOK":
            pendingMesh = nil; retried = false
        case "shareText":
            guard let text = d["text"] as? String else { return }
            DispatchQueue.main.async { Bridge.shareItems([text]) }
        default: break
        }
    }

    func deliverMesh(json: String) {
        // el JSON ya es JavaScript válido: se pasa directo (son varios MB con las fotos)
        pendingMesh = json; retried = false
        web?.evaluateJavaScript("window.clcImportMesh(" + json + ");", completionHandler: nil)
    }

    func loadPage() { web?.loadHTMLString(html, baseURL: URL(string: "https://studio.clcconstructora.app/")) }

    // Si el visor se cierra (falta de memoria) se vuelve a abrir solo y se reintenta el escaneo en modo ligero.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { loadPage() }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        guard let json = pendingMesh else { return }
        if retried { pendingMesh = nil; return }
        retried = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.8) {
            webView.evaluateJavaScript("window.clcImportMesh(" + json + ", {lite: true});", completionHandler: nil)
        }
    }

    static func literal(_ s: String) -> String {
        guard let d = try? JSONSerialization.data(withJSONObject: [s], options: []), var t = String(data: d, encoding: .utf8) else { return "\"\"" }
        t.removeFirst(); t.removeLast()      // quita los corchetes: queda el literal de texto
        return t
    }

    func deliver(json: String) {
        // json -> literal JS seguro
        if let lit = try? JSONSerialization.data(withJSONObject: [json], options: []),
           let s = String(data: lit, encoding: .utf8) {
            let arr = s                                  // ["...."]
            web?.evaluateJavaScript("window.clcImportScan(\(arr)[0]);", completionHandler: nil)
        }
    }

    static func share(_ url: URL) { shareItems([url]) }

    static func shareItems(_ items: [Any]) {
        guard let scene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
              let root = scene.windows.first?.rootViewController else { return }
        var top = root; while let p = top.presentedViewController { top = p }
        let vc = UIActivityViewController(activityItems: items, applicationActivities: nil)
        vc.popoverPresentationController?.sourceView = top.view
        top.present(vc, animated: true)
    }
}

struct StudioWebView: UIViewRepresentable {
    let bridge: Bridge
    func makeUIView(context: Context) -> WKWebView {
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(bridge, name: "clc")
        // Sin zoom por doble toque ni pellizco: la app se maneja como app, no como página web.
        let noZoom = "var m=document.querySelector('meta[name=viewport]');if(m){m.content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';}var s=document.createElement('style');s.textContent='*{touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input,textarea,select,[contenteditable]{-webkit-user-select:text;user-select:text}';document.head.appendChild(s);"
        cfg.userContentController.addUserScript(WKUserScript(source: noZoom, injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        let web = WKWebView(frame: .zero, configuration: cfg)
        web.scrollView.bounces = false
        web.scrollView.minimumZoomScale = 1
        web.scrollView.maximumZoomScale = 1
        web.scrollView.bouncesZoom = false
        web.isOpaque = false
        bridge.web = web
        web.navigationDelegate = bridge
        if let url = Bundle.main.url(forResource: "index", withExtension: "html"),
           let html = try? String(contentsOf: url, encoding: .utf8) {
            // Origen https para que localStorage guarde los proyectos entre sesiones.
            bridge.html = html
            bridge.loadPage()
        }
        return web
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

struct RootView: View {
    @StateObject private var bridge = Bridge()
    var body: some View {
        StudioWebView(bridge: bridge)
            .background(Color(red: 0.06, green: 0.13, blue: 0.19))
            .fullScreenCover(item: $bridge.mode) { mode in
                if mode == .mesh {
                    MeshScanScreen(resumeId: bridge.resumeId) { json in
                        bridge.mode = nil
                        if let json = json { bridge.deliverMesh(json: json) }
                    }
                } else {
                    ScanScreen { json in
                        bridge.mode = nil
                        if let json = json { bridge.deliver(json: json) }
                    }
                }
            }
    }
}
