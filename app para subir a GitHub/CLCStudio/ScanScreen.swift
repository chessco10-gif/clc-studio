import SwiftUI
import RoomPlan

struct ScanScreen: View {
    let done: (String?) -> Void
    @StateObject private var model = ScanModel()

    var body: some View {
        ZStack {
            if RoomCaptureSession.isSupported {
                CaptureView(model: model).ignoresSafeArea()
                VStack {
                    Text("Camina por el cuarto apuntando a paredes, puertas y ventanas")
                        .font(.footnote.weight(.semibold)).padding(10)
                        .background(.ultraThinMaterial, in: Capsule()).padding(.top, 12)
                    Spacer()
                    HStack(spacing: 12) {
                        Button("Cancelar") { model.stop(); done(nil) }.buttonStyle(.bordered).tint(.white)
                        Button("Terminar") { model.finish(done: done) }.buttonStyle(.borderedProminent).tint(.teal)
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
        .onAppear { if RoomCaptureSession.isSupported { model.start() } }
    }
}

final class ScanModel: NSObject, ObservableObject, RoomCaptureViewDelegate {
    let view = RoomCaptureView(frame: .zero)
    private var pending: ((String?) -> Void)?

    override init() { super.init(); view.delegate = self }
    required init?(coder: NSCoder) { super.init(); view.delegate = self }
    func encode(with coder: NSCoder) {}

    func start() { view.captureSession.run(configuration: RoomCaptureSession.Configuration()) }
    func stop() { view.captureSession.stop() }
    func finish(done: @escaping (String?) -> Void) { pending = done; view.captureSession.stop() }

    func captureView(shouldPresent roomDataForProcessing: CapturedRoomData, error: Error?) -> Bool { true }
    func captureView(didPresent processedResult: CapturedRoom, error: Error?) {
        guard let done = pending else { return }
        pending = nil
        let json = (try? ScanExporter.json(for: processedResult)).flatMap { String(data: $0, encoding: .utf8) }
        DispatchQueue.main.async { done(json) }
    }
}

struct CaptureView: UIViewRepresentable {
    let model: ScanModel
    func makeUIView(context: Context) -> RoomCaptureView { model.view }
    func updateUIView(_ uiView: RoomCaptureView, context: Context) {}
}
