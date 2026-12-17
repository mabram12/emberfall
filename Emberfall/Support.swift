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

    init() {
        // v0.1 saves stored a single boss flag: that was the Warden, which now grants Dash.
        if d.bool(forKey: "ef.boss") {
            d.set(true, forKey: "ef.defeated.warden")
            d.set(true, forKey: "ef.dash")
            d.removeObject(forKey: "ef.boss")
        }
    }

    var hasSave: Bool {
        get { d.bool(forKey: "ef.hasSave") }
        set { d.set(newValue, forKey: "ef.hasSave") }
    }
    var hasUpdraft: Bool {
        get { d.bool(forKey: "ef.updraft") }
        set { d.set(newValue, forKey: "ef.updraft") }
    }
    var hasDash: Bool {
        get { d.bool(forKey: "ef.dash") }
        set { d.set(newValue, forKey: "ef.dash") }
    }
    var hasParry: Bool {
        get { d.bool(forKey: "ef.parry") }
        set { d.set(newValue, forKey: "ef.parry") }
    }
    func isDefeated(_ boss: String) -> Bool { d.bool(forKey: "ef.defeated." + boss) }
    func setDefeated(_ boss: String) { d.set(true, forKey: "ef.defeated." + boss) }
    func isDoorOpen(_ room: String) -> Bool { d.bool(forKey: "ef.door." + room) }
    func setDoorOpen(_ room: String) { d.set(true, forKey: "ef.door." + room) }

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

    /// Clears the run but keeps best time and purchases.
    func resetProgress() {
        let keep: Set<String> = ["ef.best", "ef.supporter"]
        for k in d.dictionaryRepresentation().keys where k.hasPrefix("ef.") && !keep.contains(k) {
            d.removeObject(forKey: k)
        }
    }
}

/// Touch-button identifiers (movement is the joystick).
enum Btn: Hashable { case jump, attack, dash, parry }

struct InputState {
    var moveX: CGFloat = 0
    var jumpHeld = false
    var jumpPressed = false
    var attackPressed = false
    var dashPressed = false
    var parryPressed = false
}
