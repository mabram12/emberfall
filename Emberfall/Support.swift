import SpriteKit

extension SKColor {
    convenience init(hex: UInt32, alpha: CGFloat = 1) {
        self.init(red: CGFloat((hex >> 16) & 0xff) / 255,
                  green: CGFloat((hex >> 8) & 0xff) / 255,
                  blue: CGFloat(hex & 0xff) / 255,
                  alpha: alpha)
    }
}

/// Axis-aligned physics body. (x, y) is the bottom-centre point.
struct Body {
    var x: CGFloat = 0
    var y: CGFloat = 0
    var w: CGFloat
    var h: CGFloat
    var vx: CGFloat = 0
    var vy: CGFloat = 0
    var onGround = false
    var hitWallLeft = false
    var hitWallRight = false
    var hitCeiling = false

    init(w: CGFloat, h: CGFloat) {
        self.w = w
        self.h = h
    }

    var rect: CGRect { CGRect(x: x - w / 2, y: y, width: w, height: h) }
    var center: CGPoint { CGPoint(x: x, y: y + h / 2) }
}

/// Persistent progress, stored in UserDefaults.
final class SaveData {
    static let shared = SaveData()
    private let d = UserDefaults.standard

    var hasSave: Bool {
        get { d.bool(forKey: "ef.hasSave") }
        set { d.set(newValue, forKey: "ef.hasSave") }
    }
    var hasUpdraft: Bool {
        get { d.bool(forKey: "ef.updraft") }
        set { d.set(newValue, forKey: "ef.updraft") }
    }
    var bossDefeated: Bool {
        get { d.bool(forKey: "ef.boss") }
        set { d.set(newValue, forKey: "ef.boss") }
    }
    var saveRoom: String {
        get { d.string(forKey: "ef.room") ?? Rooms.start.room }
        set { d.set(newValue, forKey: "ef.room") }
    }
    var saveCol: Int {
        get { (d.object(forKey: "ef.col") as? Int) ?? Rooms.start.col }
        set { d.set(newValue, forKey: "ef.col") }
    }
    var saveRow: Int {
        get { (d.object(forKey: "ef.row") as? Int) ?? Rooms.start.row }
        set { d.set(newValue, forKey: "ef.row") }
    }
    var bestTime: Double {
        get { d.double(forKey: "ef.best") }
        set { d.set(newValue, forKey: "ef.best") }
    }

    func resetProgress() {
        for k in ["ef.hasSave", "ef.updraft", "ef.boss", "ef.room", "ef.col", "ef.row"] {
            d.removeObject(forKey: k)
        }
    }
}

/// Touch-button identifiers.
enum Btn: Hashable { case left, right, jump, attack }

struct InputState {
    var left = false
    var right = false
    var jumpHeld = false
    var attackHeld = false
    var jumpPressed = false
    var attackPressed = false
}
