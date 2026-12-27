import UIKit
import WebKit

// Mostra o jogo que vem dentro do app. O endereço próprio (eldaria://) mantém os salvamentos entre aberturas; nada é buscado na internet.
final class Jogo: NSObject, WKURLSchemeHandler {
    let raiz = Bundle.main.bundleURL.appendingPathComponent("jogo").standardizedFileURL
    let tipos = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png", "jpg": "image/jpeg", "webp": "image/webp", "woff2": "font/woff2", "webmanifest": "application/manifest+json"]
    func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
        guard let u = t.request.url else { return }
        let p = u.path.isEmpty || u.path == "/" ? "/index.html" : u.path
        let f = raiz.appendingPathComponent(p).standardizedFileURL
        guard f.path.hasPrefix(raiz.path + "/"), let d = try? Data(contentsOf: f, options: .mappedIfSafe) else {
            t.didFailWithError(URLError(.fileDoesNotExist)); return
        }
        let h = ["Content-Type": tipos[f.pathExtension] ?? "application/octet-stream", "Content-Length": String(d.count)]
        t.didReceive(HTTPURLResponse(url: u, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: h)!)
        t.didReceive(d); t.didFinish()
    }
    func webView(_ w: WKWebView, stop t: WKURLSchemeTask) {}
}

final class Tela: UIViewController, WKNavigationDelegate {
    var web: WKWebView!
    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }
    override func viewDidLoad() {
        super.viewDidLoad()
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(Jogo(), forURLScheme: "eldaria")
        c.allowsInlineMediaPlayback = true
        c.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: view.bounds, configuration: c)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.scrollView.isScrollEnabled = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.isOpaque = false
        web.backgroundColor = .black
        web.navigationDelegate = self
        view.backgroundColor = .black
        view.addSubview(web)
        abre()
    }
    func abre() { web.load(URLRequest(url: URL(string: "eldaria://app/index.html?app=1")!)) }
    // se o iPhone encerrar a página por falta de memória, reabre em vez de ficar preto
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { abre() }
}

@main
final class App: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        a.isIdleTimerDisabled = true
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = Tela()
        window?.makeKeyAndVisible()
        return true
    }
}
