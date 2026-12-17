import UIKit
import SpriteKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = GameViewController()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

final class GameViewController: UIViewController {
    private var presented = false

    override func loadView() {
        let v = SKView(frame: UIScreen.main.bounds)
        v.isMultipleTouchEnabled = true
        v.ignoresSiblingOrder = true
        view = v
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        guard !presented, let skView = view as? SKView, view.bounds.width > 0 else { return }
        presented = true
        let b = view.bounds.size
        let w = max(b.width, b.height)
        let h = min(b.width, b.height)
        let sceneH: CGFloat = 416
        let scene = GameScene(size: CGSize(width: (sceneH * w / h).rounded(), height: sceneH))
        scene.scaleMode = .aspectFill
        skView.presentScene(scene)
    }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }
}
