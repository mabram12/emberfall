import SpriteKit
import UIKit

enum GameState { case title, playing, dead, victory }

final class GameScene: SKScene {
    static let T: CGFloat = 32
    private var T: CGFloat { GameScene.T }

    // Scene graph
    let world = SKNode()
    let level = SKNode()
    let cam = SKCameraNode()
    let hud = SKNode()
    private var overlay: SKNode?
    private var overlayButtons: [(node: SKNode, action: () -> Void)] = []
    private let fader = SKSpriteNode(color: .black, size: CGSize(width: 4000, height: 4000))

    // Level state
    private(set) var room: RoomDef = Rooms.list[0]
    private var grid: [[Character]] = []
    private var roomW: CGFloat = 0
    private var roomH: CGFloat = 0
    var roomSize: CGSize { CGSize(width: roomW, height: roomH) }
    private var gateClosed = false
    private var gateNodes: [SKNode] = []
    private var doorNodes: [SKNode] = []
    private var crackNodes: [Int: SKNode] = [:]
    private var shrines: [(pos: CGPoint, col: Int, row: Int)] = []
    private var atShrine = false
    private var plume: SKNode?
    private var heals: [(node: SKNode, pos: CGPoint)] = []

    // Actors
    let player = Player()
    private var enemies: [Enemy] = []
    private var projectiles: [Projectile] = []
    private var turrets: [Turret] = []
    private var boss: BossBase?

    // Flow
    var state: GameState = .title
    private var lastTime: TimeInterval = 0
    private var deadTimer: CGFloat = 0
    private var shake: CGFloat = 0
    private var hitStop: CGFloat = 0
    private var emberTimer: CGFloat = 0
    private var transitionLock: CGFloat = 0
    private var runTime: Double = 0

    // Input: floating joystick on the left half, buttons on the right half.
    private var input = InputState()
    private var buttonTouches: [ObjectIdentifier: Btn] = [:]
    private var btnNodes: [Btn: SKShapeNode] = [:]
    private var stickTouch: ObjectIdentifier?
    private var stickOrigin = CGPoint.zero
    private var stickHome = CGPoint.zero
    private let stickRadius: CGFloat = 46
    private let stickBase = SKShapeNode(circleOfRadius: 46)
    private let stickKnob = SKShapeNode(circleOfRadius: 22)

    // HUD
    private var hearts: [SKShapeNode] = []
    private let heartLayer = SKNode()
    private let roomLabel = SKLabelNode(fontNamed: "AvenirNext-DemiBold")
    private let banner = SKLabelNode(fontNamed: "AvenirNext-Bold")
    private let bossLayer = SKNode()
    private let bossName = SKLabelNode(fontNamed: "AvenirNext-Bold")
    private let bossBar = SKSpriteNode(color: SKColor(hex: 0xff6a1a), size: CGSize(width: 296, height: 6))
    private let haptic = UIImpactFeedbackGenerator(style: .medium)

    // MARK: - Setup

    override func didMove(to view: SKView) {
        backgroundColor = SKColor(hex: 0x0d0a12)
        addChild(world)
        world.addChild(level)
        world.addChild(player.node)
        addChild(cam)
        camera = cam
        cam.addChild(hud)
        hud.zPosition = 100
        buildHUD()
        fader.zPosition = 500
        fader.alpha = 0
        cam.addChild(fader)

        let save = SaveData.shared
        loadRoom(save.saveRoom, col: save.saveCol, row: save.saveRow)
        showTitle()
        Task { @MainActor in await StoreService.shared.loadProducts() }
    }

    // MARK: - Tiles & physics

    func tile(_ c: Int, _ r: Int) -> Character {
        guard r >= 0, r < grid.count, c >= 0, c < grid[r].count else { return "." }
        return grid[r][c]
    }

    func isSolid(_ c: Int, _ r: Int) -> Bool {
        switch tile(c, r) {
        case "#", "X", "R": return true
        case "G": return gateClosed
        default: return false
        }
    }

    /// Moves a body through the tile grid, resolving X then Y.
    func move(_ b: inout Body, _ dt: CGFloat) {
        b.hitWallLeft = false
        b.hitWallRight = false
        b.hitCeiling = false

        b.x += b.vx * dt
        var r = b.rect
        let r0 = Int(floor(r.minY / T)), r1 = Int(floor((r.maxY - 0.01) / T))
        if b.vx > 0 {
            let c = Int(floor((r.maxX - 0.01) / T))
            for row in r0...r1 where isSolid(c, row) {
                b.x = CGFloat(c) * T - b.w / 2
                b.vx = 0
                b.hitWallRight = true
                break
            }
        } else if b.vx < 0 {
            let c = Int(floor(r.minX / T))
            for row in r0...r1 where isSolid(c, row) {
                b.x = CGFloat(c + 1) * T + b.w / 2
                b.vx = 0
                b.hitWallLeft = true
                break
            }
        }

        b.y += b.vy * dt
        r = b.rect
        let c0 = Int(floor(r.minX / T)), c1 = Int(floor((r.maxX - 0.01) / T))
        b.onGround = false
        if b.vy <= 0 {
            let row = Int(floor(r.minY / T))
            for col in c0...c1 where isSolid(col, row) {
                b.y = CGFloat(row + 1) * T
                b.vy = 0
                b.onGround = true
                break
            }
        } else {
            let row = Int(floor((r.maxY - 0.01) / T))
            for col in c0...c1 where isSolid(col, row) {
                b.y = CGFloat(row) * T - b.h
                b.vy = 0
                b.hitCeiling = true
                break
            }
        }
    }

    private func touchingSpikes(_ r: CGRect) -> Bool {
        let c0 = Int(floor(r.minX / T)), c1 = Int(floor((r.maxX - 0.01) / T))
        let r0 = Int(floor(r.minY / T)), r1 = Int(floor((r.maxY - 0.01) / T))
        for row in r0...r1 {
            for col in c0...c1 where tile(col, row) == "^" {
                let spike = CGRect(x: CGFloat(col) * T + 4, y: CGFloat(row) * T, width: T - 8, height: T * 0.55)
                if spike.intersects(r) { return true }
            }
        }
        return false
    }

    // MARK: - Rooms

    private func loadRoom(_ id: String, col: Int, row: Int) {
        guard let def = Rooms.all[id] else { return }
        room = def
        level.removeAllChildren()
        enemies.removeAll()
        projectiles.removeAll()
        turrets.removeAll()
        boss = nil
        gateNodes.removeAll()
        doorNodes.removeAll()
        crackNodes.removeAll()
        shrines.removeAll()
        heals.removeAll()
        plume = nil
        gateClosed = false
        atShrine = false
        bossLayer.isHidden = true

        let save = SaveData.shared
        let doorOpen = save.isDoorOpen(id)
        let rows = def.map
        let h = rows.count
        let w = rows.map { $0.count }.max() ?? 0
        grid = Array(repeating: Array(repeating: Character("."), count: w), count: h)
        roomW = CGFloat(w) * T
        roomH = CGFloat(h) * T

        for (i, line) in rows.enumerated() {
            let r = h - 1 - i
            for (c, ch) in Array(line).enumerated() {
                let bx = (CGFloat(c) + 0.5) * T
                let by = CGFloat(r) * T
                switch ch {
                case "#", "^", "G", "X":
                    grid[r][c] = ch
                case "R":
                    if !doorOpen { grid[r][c] = ch }
                case "e", "b":
                    let e = Enemy(kind: ch == "e" ? .crawler : .bat, x: bx, y: by)
                    e.node.position = CGPoint(x: bx, y: by)
                    level.addChild(e.node)
                    enemies.append(e)
                case "T":
                    if !doorOpen {
                        let t = Turret(pos: CGPoint(x: bx, y: by + T / 2))
                        level.addChild(t.node)
                        turrets.append(t)
                    }
                case "S":
                    shrines.append((pos: CGPoint(x: bx, y: by), col: c, row: i))
                    level.addChild(makeShrine(at: CGPoint(x: bx, y: by)))
                case "W":
                    if !save.hasUpdraft {
                        let p = makePlume(at: CGPoint(x: bx, y: by + 12))
                        level.addChild(p)
                        plume = p
                    }
                case "B", "M", "K":
                    let b: BossBase
                    switch ch {
                    case "M": b = Matron(x: bx, y: by)
                    case "K": b = Forgefather(x: bx, y: by)
                    default: b = Warden(x: bx, y: by)
                    }
                    if !save.isDefeated(b.key) {
                        b.render()
                        level.addChild(b.node)
                        boss = b
                    }
                default:
                    break
                }
            }
        }
        drawLevel()

        player.body.x = (CGFloat(col) + 0.5) * T
        player.body.y = CGFloat(h - 1 - row) * T
        player.body.vx = 0
        player.body.vy = 0
        player.dashTimer = 0
        player.lastSafe = CGPoint(x: player.body.x, y: player.body.y)
        player.render()
        transitionLock = 0.3
        updateCamera(0, snap: true)
        showRoomName(def.name)
    }

    private func drawLevel() {
        let rock = SKColor(hex: room.rock)
        let edge = SKColor(hex: room.edge)

        let sky = SKSpriteNode(color: SKColor(hex: room.sky), size: CGSize(width: roomW + 2000, height: roomH + 2000))
        sky.position = CGPoint(x: roomW / 2, y: roomH / 2)
        sky.zPosition = -20
        level.addChild(sky)

        var x: CGFloat = 40
        while x < roomW {
            let pw = CGFloat.random(in: 30...70)
            let pillar = SKSpriteNode(color: SKColor(hex: room.rock, alpha: 0.35), size: CGSize(width: pw, height: roomH))
            pillar.position = CGPoint(x: x, y: roomH / 2)
            pillar.zPosition = -10
            level.addChild(pillar)
            x += CGFloat.random(in: 160...260)
        }

        for r in 0..<grid.count {
            var c = 0
            let w = grid[r].count
            while c < w {
                if grid[r][c] == "#" {
                    let start = c
                    while c < w && grid[r][c] == "#" { c += 1 }
                    let len = c - start
                    let s = SKSpriteNode(color: rock, size: CGSize(width: CGFloat(len) * T, height: T))
                    s.position = CGPoint(x: (CGFloat(start) + CGFloat(len) / 2) * T, y: (CGFloat(r) + 0.5) * T)
                    level.addChild(s)
                    for cc in start..<c where tile(cc, r + 1) != "#" {
                        let lip = SKSpriteNode(color: edge, size: CGSize(width: T, height: 4))
                        lip.position = CGPoint(x: (CGFloat(cc) + 0.5) * T, y: CGFloat(r + 1) * T - 2)
                        lip.zPosition = 1
                        level.addChild(lip)
                    }
                } else {
                    switch grid[r][c] {
                    case "^":
                        level.addChild(makeSpikes(c, r))
                    case "G":
                        let g = makeGate(c, r)
                        level.addChild(g)
                        gateNodes.append(g)
                    case "X":
                        let n = makeCracked(c, r)
                        level.addChild(n)
                        crackNodes[r * 1000 + c] = n
                    case "R":
                        let n = makeDoor(c, r)
                        level.addChild(n)
                        doorNodes.append(n)
                    default:
                        break
                    }
                    c += 1
                }
            }
        }
        refreshGate()
    }

    private func makeSpikes(_ c: Int, _ r: Int) -> SKNode {
        let p = CGMutablePath()
        for i in 0..<3 {
            let x0 = CGFloat(i) * T / 3
            p.move(to: CGPoint(x: x0 + 1, y: 0))
            p.addLine(to: CGPoint(x: x0 + T / 6, y: T * 0.55))
            p.addLine(to: CGPoint(x: x0 + T / 3 - 1, y: 0))
            p.closeSubpath()
        }
        let n = SKShapeNode(path: p)
        n.fillColor = SKColor(hex: 0xd8c3a5)
        n.strokeColor = SKColor(hex: 0x6a2a1a)
        n.position = CGPoint(x: CGFloat(c) * T, y: CGFloat(r) * T)
        n.zPosition = 2
        return n
    }

    private func makeGate(_ c: Int, _ r: Int) -> SKNode {
        let n = SKNode()
        n.position = CGPoint(x: (CGFloat(c) + 0.5) * T, y: (CGFloat(r) + 0.5) * T)
        n.zPosition = 3
        for i in 0..<3 {
            let bar = SKSpriteNode(color: SKColor(hex: 0x8a8090), size: CGSize(width: 4, height: T))
            bar.position = CGPoint(x: CGFloat(i - 1) * 9, y: 0)
            n.addChild(bar)
        }
        n.addChild(SKSpriteNode(color: SKColor(hex: 0xff6a1a, alpha: 0.25), size: CGSize(width: T, height: T)))
        return n
    }

    private func makeCracked(_ c: Int, _ r: Int) -> SKNode {
        let n = SKSpriteNode(color: SKColor(hex: 0x5a4438), size: CGSize(width: T, height: T))
        n.position = CGPoint(x: (CGFloat(c) + 0.5) * T, y: (CGFloat(r) + 0.5) * T)
        n.zPosition = 2
        let p = CGMutablePath()
        p.move(to: CGPoint(x: -10, y: 14))
        p.addLine(to: CGPoint(x: 2, y: 2))
        p.addLine(to: CGPoint(x: -4, y: -6))
        p.addLine(to: CGPoint(x: 8, y: -15))
        p.move(to: CGPoint(x: 2, y: 2))
        p.addLine(to: CGPoint(x: 13, y: 6))
        let crack = SKShapeNode(path: p)
        crack.strokeColor = SKColor(hex: 0xffb35c)
        crack.lineWidth = 2
        crack.glowWidth = 2
        n.addChild(crack)
        return n
    }

    private func makeDoor(_ c: Int, _ r: Int) -> SKNode {
        let n = SKSpriteNode(color: SKColor(hex: 0x1c2a3a), size: CGSize(width: T, height: T))
        n.position = CGPoint(x: (CGFloat(c) + 0.5) * T, y: (CGFloat(r) + 0.5) * T)
        n.zPosition = 2
        let rune = SKShapeNode(rectOf: CGSize(width: 10, height: 18), cornerRadius: 3)
        rune.strokeColor = SKColor(hex: 0x9fe8ff)
        rune.lineWidth = 2
        rune.glowWidth = 3
        rune.run(.repeatForever(.sequence([.fadeAlpha(to: 0.4, duration: 0.7), .fadeAlpha(to: 1, duration: 0.7)])))
        n.addChild(rune)
        return n
    }

    private func refreshGate() {
        for g in gateNodes {
            g.removeAllActions()
            g.run(.fadeAlpha(to: gateClosed ? 1 : 0.12, duration: 0.25))
        }
    }

    private func makeShrine(at p: CGPoint) -> SKNode {
        let n = SKNode()
        n.position = p
        n.zPosition = 5
        let base = SKShapeNode(rectOf: CGSize(width: 26, height: 10), cornerRadius: 2)
        base.fillColor = SKColor(hex: 0x4a3a3a)
        base.strokeColor = .clear
        base.position = CGPoint(x: 0, y: 5)
        n.addChild(base)
        let pillar = SKShapeNode(rectOf: CGSize(width: 12, height: 30), cornerRadius: 3)
        pillar.fillColor = SKColor(hex: 0x5a4848)
        pillar.strokeColor = .clear
        pillar.position = CGPoint(x: 0, y: 24)
        n.addChild(pillar)
        let flame = SKShapeNode(circleOfRadius: 6)
        flame.fillColor = SKColor(hex: 0xffa64a)
        flame.strokeColor = SKColor(hex: 0xfff0b0)
        flame.glowWidth = 10
        flame.position = CGPoint(x: 0, y: 44)
        flame.run(.repeatForever(.sequence([.scale(to: 1.2, duration: 0.35), .scale(to: 0.9, duration: 0.35)])))
        n.addChild(flame)
        return n
    }

    private func makePlume(at p: CGPoint) -> SKNode {
        let n = SKNode()
        n.position = p
        n.zPosition = 8
        let path = CGMutablePath()
        path.move(to: CGPoint(x: 0, y: -12))
        path.addQuadCurve(to: CGPoint(x: 0, y: 14), control: CGPoint(x: 12, y: 0))
        path.addQuadCurve(to: CGPoint(x: 0, y: -12), control: CGPoint(x: -8, y: 2))
        let feather = SKShapeNode(path: path)
        feather.fillColor = SKColor(hex: 0x9fe8ff)
        feather.strokeColor = SKColor(hex: 0xffffff)
        feather.glowWidth = 8
        n.addChild(feather)
        n.run(.repeatForever(.sequence([.moveBy(x: 0, y: 6, duration: 0.8), .moveBy(x: 0, y: -6, duration: 0.8)])))
        return n
    }

    // MARK: - HUD

    private func buildHUD() {
        heartLayer.position = CGPoint(x: -size.width / 2 + 48, y: size.height / 2 - 30)
        hud.addChild(heartLayer)
        rebuildHearts()

        roomLabel.fontSize = 22
        roomLabel.fontColor = SKColor(hex: 0xffd8a8)
        roomLabel.position = CGPoint(x: 0, y: size.height / 2 - 64)
        roomLabel.alpha = 0
        hud.addChild(roomLabel)

        banner.fontSize = 17
        banner.fontColor = SKColor(hex: 0xfff0c8)
        banner.position = CGPoint(x: 0, y: 40)
        banner.alpha = 0
        banner.zPosition = 300
        cam.addChild(banner)

        bossLayer.position = CGPoint(x: 0, y: size.height / 2 - 34)
        bossLayer.addChild(SKSpriteNode(color: SKColor(hex: 0x000000, alpha: 0.7), size: CGSize(width: 304, height: 12)))
        bossBar.anchorPoint = CGPoint(x: 0, y: 0.5)
        bossBar.position = CGPoint(x: -148, y: 0)
        bossLayer.addChild(bossBar)
        bossName.fontSize = 13
        bossName.fontColor = SKColor(hex: 0xffc08a)
        bossName.position = CGPoint(x: 0, y: 10)
        bossLayer.addChild(bossName)
        bossLayer.isHidden = true
        hud.addChild(bossLayer)

        let halfW = size.width / 2, halfH = size.height / 2
        let margin: CGFloat = 60

        // Joystick (floats to wherever the left thumb lands).
        stickHome = CGPoint(x: -halfW + margin + 56, y: -halfH + 72)
        stickBase.fillColor = SKColor(white: 1, alpha: 0.08)
        stickBase.strokeColor = SKColor(white: 1, alpha: 0.3)
        stickBase.lineWidth = 2
        stickBase.position = stickHome
        hud.addChild(stickBase)
        stickKnob.fillColor = SKColor(hex: 0xff9a4a, alpha: 0.45)
        stickKnob.strokeColor = SKColor(hex: 0xffd27a, alpha: 0.8)
        stickKnob.lineWidth = 2
        stickKnob.position = stickHome
        hud.addChild(stickKnob)

        let specs: [(Btn, CGPoint, String, CGFloat)] = [
            (.jump, CGPoint(x: halfW - margin - 14, y: -halfH + 62), "⤒", 36),
            (.attack, CGPoint(x: halfW - margin - 98, y: -halfH + 50), "⚔", 32),
            (.dash, CGPoint(x: halfW - margin - 30, y: -halfH + 146), "➤", 27),
            (.parry, CGPoint(x: halfW - margin - 112, y: -halfH + 128), "◈", 27),
        ]
        for (b, p, glyph, radius) in specs {
            let n = SKShapeNode(circleOfRadius: radius)
            n.fillColor = SKColor(white: 1, alpha: 0.10)
            n.strokeColor = SKColor(white: 1, alpha: 0.35)
            n.lineWidth = 2
            n.position = p
            let l = SKLabelNode(text: glyph)
            l.fontName = "AvenirNext-Bold"
            l.fontSize = radius * 0.75
            l.fontColor = SKColor(white: 1, alpha: 0.8)
            l.verticalAlignmentMode = .center
            n.addChild(l)
            hud.addChild(n)
            btnNodes[b] = n
        }
        refreshAbilityButtons()
    }

    private func refreshAbilityButtons() {
        let save = SaveData.shared
        btnNodes[.dash]?.isHidden = overlay != nil || !save.hasDash
        btnNodes[.parry]?.isHidden = overlay != nil || !save.hasParry
    }

    private func rebuildHearts() {
        heartLayer.removeAllChildren()
        hearts.removeAll()
        for i in 0..<player.maxHp {
            let d = SKShapeNode(rectOf: CGSize(width: 14, height: 14), cornerRadius: 2)
            d.zRotation = .pi / 4
            d.position = CGPoint(x: CGFloat(i) * 26, y: 0)
            d.lineWidth = 2
            heartLayer.addChild(d)
            hearts.append(d)
        }
        refreshHearts()
    }

    private func refreshHearts() {
        for (i, d) in hearts.enumerated() {
            let full = i < player.hp
            d.fillColor = full ? SKColor(hex: 0xff7a3a) : SKColor(white: 0, alpha: 0.4)
            d.strokeColor = full ? SKColor(hex: 0xffd27a) : SKColor(white: 1, alpha: 0.3)
            d.glowWidth = full ? 3 : 0
        }
    }

    private func showRoomName(_ name: String) {
        roomLabel.text = name
        roomLabel.removeAllActions()
        roomLabel.alpha = 0
        roomLabel.run(.sequence([.fadeIn(withDuration: 0.4), .wait(forDuration: 1.6), .fadeOut(withDuration: 0.6)]))
    }

    func showBanner(_ text: String, duration: TimeInterval = 2.5) {
        banner.text = text
        banner.removeAllActions()
        banner.alpha = 0
        banner.run(.sequence([.fadeIn(withDuration: 0.25), .wait(forDuration: duration), .fadeOut(withDuration: 0.5)]))
    }

    private func setControlsVisible(_ v: Bool) {
        for n in btnNodes.values { n.isHidden = !v }
        stickBase.isHidden = !v
        stickKnob.isHidden = !v
        if v { refreshAbilityButtons() }
    }

    // MARK: - Overlays (title / victory)

    private func makeButton(_ text: String, at p: CGPoint, width: CGFloat = 230, action: @escaping () -> Void) -> SKNode {
        let b = SKShapeNode(rectOf: CGSize(width: width, height: 44), cornerRadius: 10)
        b.fillColor = SKColor(hex: 0x3a2030, alpha: 0.9)
        b.strokeColor = SKColor(hex: 0xff9a4a)
        b.lineWidth = 2
        b.position = p
        let l = SKLabelNode(fontNamed: "AvenirNext-Bold")
        l.text = text
        l.fontSize = 18
        l.fontColor = SKColor(hex: 0xffe2c0)
        l.verticalAlignmentMode = .center
        b.addChild(l)
        overlayButtons.append((node: b, action: action))
        return b
    }

    private func presentOverlay(_ n: SKNode) {
        overlay?.removeFromParent()
        overlay = n
        n.zPosition = 200
        cam.addChild(n)
        setControlsVisible(false)
        resetTouches()
    }

    private func dismissOverlay() {
        overlay?.removeFromParent()
        overlay = nil
        overlayButtons.removeAll()
        setControlsVisible(true)
    }

    private func showTitle() {
        state = .title
        overlayButtons.removeAll()
        let n = SKNode()
        n.addChild(SKSpriteNode(color: SKColor(hex: 0x07040a, alpha: 0.78), size: size))

        let title = SKLabelNode(fontNamed: "AvenirNext-Heavy")
        title.text = "EMBERFALL"
        title.fontSize = 56
        title.fontColor = SKColor(hex: 0xff9a4a)
        title.position = CGPoint(x: 0, y: 70)
        n.addChild(title)

        let sub = SKLabelNode(fontNamed: "AvenirNext-MediumItalic")
        sub.text = "Descend the Sunken Forge. Rekindle the last ember."
        sub.fontSize = 16
        sub.fontColor = SKColor(hex: 0xe8cdb0)
        sub.position = CGPoint(x: 0, y: 40)
        n.addChild(sub)

        if SaveData.shared.hasSave {
            n.addChild(makeButton("Continue", at: CGPoint(x: 0, y: -10)) { [weak self] in self?.startGame(fresh: false) })
            n.addChild(makeButton("New Journey", at: CGPoint(x: 0, y: -64)) { [weak self] in self?.startGame(fresh: true) })
        } else {
            n.addChild(makeButton("Begin", at: CGPoint(x: 0, y: -20)) { [weak self] in self?.startGame(fresh: true) })
        }

        let help = SKLabelNode(fontNamed: "AvenirNext-Regular")
        help.text = "Left thumb: joystick   ⤒ jump   ⚔ strike   ➤ dash   ◈ parry"
        help.fontSize = 14
        help.fontColor = SKColor(white: 1, alpha: 0.6)
        help.position = CGPoint(x: 0, y: -size.height / 2 + 24)
        n.addChild(help)
        presentOverlay(n)
    }

    private func startGame(fresh: Bool) {
        let save = SaveData.shared
        if fresh {
            save.resetProgress()
            runTime = 0
        }
        save.hasSave = true
        player.hp = player.maxHp
        refreshHearts()
        loadRoom(save.saveRoom, col: save.saveCol, row: save.saveRow)
        dismissOverlay()
        state = .playing
        if fresh { showBanner("Find a way through the forge…", duration: 2) }
    }

    private func showVictory() {
        state = .victory
        overlayButtons.removeAll()
        let save = SaveData.shared
        if save.bestTime == 0 || runTime < save.bestTime { save.bestTime = runTime }

        let n = SKNode()
        n.addChild(SKSpriteNode(color: SKColor(hex: 0x07040a, alpha: 0.8), size: size))

        let t = SKLabelNode(fontNamed: "AvenirNext-Heavy")
        t.text = "THE FORGE IS REKINDLED"
        t.fontSize = 36
        t.fontColor = SKColor(hex: 0xffb35c)
        t.position = CGPoint(x: 0, y: 92)
        n.addChild(t)

        let s = SKLabelNode(fontNamed: "AvenirNext-Medium")
        s.text = String(format: "All three guardians have fallen.  Time %@  ·  Best %@", fmt(runTime), fmt(save.bestTime))
        s.fontSize = 15
        s.fontColor = SKColor(hex: 0xeed8c0)
        s.position = CGPoint(x: 0, y: 62)
        n.addChild(s)

        let more = SKLabelNode(fontNamed: "AvenirNext-Italic")
        more.text = "Deeper halls are still sealed… more of Emberfall is coming."
        more.fontSize = 14
        more.fontColor = SKColor(white: 1, alpha: 0.65)
        more.position = CGPoint(x: 0, y: 38)
        n.addChild(more)

        n.addChild(makeButton("Keep exploring", at: CGPoint(x: 0, y: -4)) { [weak self] in
            guard let self = self else { return }
            self.dismissOverlay()
            self.state = .playing
        })
        n.addChild(makeButton("Supporter Pack", at: CGPoint(x: 0, y: -56)) { [weak self] in
            guard let scene = self else { return }
            Task { @MainActor in
                let msg = await StoreService.shared.buySupporterPack()
                scene.showBanner(msg)
            }
        })
        n.addChild(makeButton("Title screen", at: CGPoint(x: 0, y: -108)) { [weak self] in
            self?.showTitle()
        })
        presentOverlay(n)
    }

    private func fmt(_ t: Double) -> String {
        let s = Int(t)
        return String(format: "%d:%02d", s / 60, s % 60)
    }

    // MARK: - Touch input

    private func button(at p: CGPoint) -> Btn? {
        var best: Btn?
        var bestD: CGFloat = 70
        for (b, n) in btnNodes where !n.isHidden {
            let d = hypot(n.position.x - p.x, n.position.y - p.y)
            if d < bestD {
                bestD = d
                best = b
            }
        }
        if best == nil && p.y < 0 { best = .jump }   // generous fallback near the bottom-right
        return best
    }

    private func resetTouches() {
        buttonTouches.removeAll()
        stickTouch = nil
        input.moveX = 0
        input.jumpHeld = false
        stickBase.position = stickHome
        stickKnob.position = stickHome
        syncButtons()
    }

    private func syncButtons() {
        let held = Set(buttonTouches.values)
        input.jumpHeld = held.contains(.jump)
        for (b, n) in btnNodes {
            n.fillColor = SKColor(white: 1, alpha: held.contains(b) ? 0.28 : 0.10)
        }
    }

    private func updateStick(_ p: CGPoint) {
        var dx = p.x - stickOrigin.x
        var dy = p.y - stickOrigin.y
        let len = hypot(dx, dy)
        if len > stickRadius {
            // Drag the base along so the stick never "runs out".
            let excess = len - stickRadius
            stickOrigin.x += dx / len * excess
            stickOrigin.y += dy / len * excess
            dx = p.x - stickOrigin.x
            dy = p.y - stickOrigin.y
        }
        stickBase.removeAllActions()
        stickKnob.removeAllActions()
        stickBase.position = stickOrigin
        stickKnob.position = CGPoint(x: stickOrigin.x + dx, y: stickOrigin.y + dy)
        var ax = dx / stickRadius
        if abs(ax) < 0.18 { ax = 0 }
        input.moveX = max(-1, min(1, ax * 1.15))
    }

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        if overlay != nil {
            guard let t = touches.first else { return }
            let p = t.location(in: cam)
            for (node, action) in overlayButtons where node.calculateAccumulatedFrame().contains(p) {
                action()
                return
            }
            return
        }
        for t in touches {
            let p = t.location(in: cam)
            let id = ObjectIdentifier(t)
            if p.x < 0 {
                guard stickTouch == nil else { continue }
                stickTouch = id
                stickOrigin = p
                updateStick(p)
            } else if let b = button(at: p) {
                buttonTouches[id] = b
                switch b {
                case .jump: input.jumpPressed = true
                case .attack: input.attackPressed = true
                case .dash: input.dashPressed = true
                case .parry: input.parryPressed = true
                }
            }
        }
        syncButtons()
    }

    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard overlay == nil else { return }
        for t in touches where ObjectIdentifier(t) == stickTouch {
            updateStick(t.location(in: cam))
        }
    }

    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches {
            let id = ObjectIdentifier(t)
            if id == stickTouch {
                stickTouch = nil
                input.moveX = 0
                stickBase.run(.move(to: stickHome, duration: 0.12))
                stickKnob.run(.move(to: stickHome, duration: 0.12))
            }
            buttonTouches[id] = nil
        }
        syncButtons()
    }

    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {
        touchesEnded(touches, with: event)
    }

    // MARK: - Game loop

    override func update(_ currentTime: TimeInterval) {
        var dt = lastTime == 0 ? 1.0 / 60.0 : currentTime - lastTime
        lastTime = currentTime
        dt = min(dt, 1.0 / 30.0)
        var d = CGFloat(dt)
        if hitStop > 0 {
            hitStop -= d
            d *= 0.08
        }

        switch state {
        case .playing:
            runTime += dt
            stepPlaying(d)
        case .dead:
            deadTimer -= d
            if deadTimer <= 0 { respawn() }
        case .title, .victory:
            for e in enemies where !e.dead { e.update(d, scene: self) }
        }
        updateCamera(CGFloat(dt))
        spawnEmbers(CGFloat(dt))
        input.jumpPressed = false
        input.attackPressed = false
        input.dashPressed = false
        input.parryPressed = false
    }

    private func stepPlaying(_ dt: CGFloat) {
        transitionLock -= dt
        updatePlayer(dt)
        if state != .playing { return }

        // Pickups & shrines
        let pc = player.body.center
        if let p = plume, hypot(p.position.x - pc.x, p.position.y - pc.y) < 28 {
            p.removeFromParent()
            plume = nil
            SaveData.shared.hasUpdraft = true
            haptic.impactOccurred(intensity: 1)
            burst(at: p.position, color: SKColor(hex: 0x9fe8ff), count: 24)
            showBanner("Updraft Plume: press ⤒ again in mid-air to double jump", duration: 3.5)
        }
        var nearShrine = false
        for s in shrines where abs(s.pos.x - player.body.x) < 22 && abs(s.pos.y - player.body.y) < 40 {
            nearShrine = true
            if !atShrine {
                let save = SaveData.shared
                save.saveRoom = room.id
                save.saveCol = s.col
                save.saveRow = s.row
                save.hasSave = true
                player.hp = player.maxHp
                refreshHearts()
                burst(at: CGPoint(x: s.pos.x, y: s.pos.y + 44), color: SKColor(hex: 0xffc469), count: 16)
                showBanner("Ember kindled: health restored, progress saved", duration: 2)
            }
        }
        atShrine = nearShrine
        heals.removeAll { h in
            if hypot(h.pos.x - pc.x, h.pos.y - pc.y) < 22 {
                h.node.removeFromParent()
                player.hp = min(player.maxHp, player.hp + 1)
                refreshHearts()
                return true
            }
            return false
        }

        // Boss trigger: every arena is entered from the left.
        if let b = boss, !b.awake, player.body.x > 7 * T {
            gateClosed = true
            refreshGate()
            b.wake()
            bossName.text = b.name
            bossLayer.isHidden = false
            shake = 0.5
            haptic.impactOccurred(intensity: 1)
            showBanner(b.name.capitalized + " awakens…", duration: 1.5)
        }

        // Enemies
        for e in enemies where !e.dead {
            e.update(dt, scene: self)
            if player.attackTimer > 0, e.lastSwing != player.swingId, e.body.rect.intersects(player.attackRect) {
                e.lastSwing = player.swingId
                e.hit(fromX: player.body.x)
                haptic.impactOccurred(intensity: 0.5)
                if e.hp <= 0 { killEnemy(e) }
            } else if e.body.rect.insetBy(dx: 3, dy: 3).intersects(player.body.rect) {
                if tryParry() {
                    e.stun = 0.9
                    e.body.vx = (e.body.x < player.body.x ? -1 : 1) * 260
                } else {
                    hurtPlayer(fromX: e.body.x)
                }
            }
        }
        enemies.removeAll { $0.dead }

        // Sentinel turrets
        for t in turrets where t.alive {
            let dx = pc.x - t.pos.x, dy = pc.y - t.pos.y
            let dist = max(1, hypot(dx, dy))
            if dist < 460 {
                t.timer -= dt
                if t.timer <= 0 {
                    t.timer = 2.0
                    let p = Projectile(kind: .fireball, pos: t.pos,
                                       vel: CGVector(dx: dx / dist * 190, dy: dy / dist * 190),
                                       color: 0xff6a3a, radius: 7)
                    level.addChild(p.node)
                    projectiles.append(p)
                }
            }
        }

        // Boss
        if let b = boss {
            b.update(dt, scene: self)
            if b.vulnerable {
                if player.attackTimer > 0, b.lastSwing != player.swingId,
                   b.contactRect.insetBy(dx: -6, dy: -6).intersects(player.attackRect) {
                    b.lastSwing = player.swingId
                    if b.hit(1, reflected: false) {
                        haptic.impactOccurred(intensity: 0.6)
                        burst(at: b.core, color: SKColor(hex: 0xff8a3a), count: 6)
                    } else {
                        // Blocked by a shield: clank and bounce off.
                        burst(at: CGPoint(x: player.body.x + player.facing * 24, y: player.body.y + 16),
                              color: SKColor(hex: 0x9fe8ff), count: 6)
                        player.body.vx = -player.facing * 220
                    }
                    if b.hp <= 0 { defeatBoss(b) }
                } else if b.contactRect.intersects(player.body.rect) {
                    if tryParry() {
                        b.parried()
                        showBanner("Parried!", duration: 0.6)
                    } else {
                        hurtPlayer(fromX: b.body.x)
                    }
                }
            }
            bossBar.xScale = max(0, CGFloat(b.hp) / CGFloat(b.maxHp))
        }

        updateProjectiles(dt)
        checkExits()
    }

    private func updateProjectiles(_ dt: CGFloat) {
        for p in projectiles {
            p.life -= dt
            p.pos.x += p.vel.dx * dt
            p.pos.y += p.vel.dy * dt
            p.node.position = p.pos
            let c = Int(floor(p.pos.x / T))
            let r = Int(floor(p.pos.y / T))
            switch p.kind {
            case .fireball:
                if isSolid(c, r) {
                    p.dead = true
                    if p.reflected && tile(c, r) == "R" { openDoors() }
                }
            case .shockwave:
                let front = Int(floor((p.pos.x + (p.vel.dx > 0 ? 9 : -9)) / T))
                let below = Int(floor((p.pos.y - p.size.height / 2 - 4) / T))
                if isSolid(front, r) || !isSolid(front, below) { p.dead = true }
            }
            if p.life <= 0 { p.dead = true }

            if !p.dead && p.reflected {
                if let b = boss, b.vulnerable, b.contactRect.insetBy(dx: -6, dy: -6).contains(p.pos) {
                    p.dead = true
                    _ = b.hit(3, reflected: true)
                    shake = 0.25
                    burst(at: p.pos, color: SKColor(hex: 0x9fe8ff), count: 14)
                    if b.hp <= 0 { defeatBoss(b) }
                }
                for t in turrets where t.alive && t.rect.insetBy(dx: -4, dy: -4).contains(p.pos) {
                    p.dead = true
                    t.alive = false
                    t.node.run(.sequence([.fadeOut(withDuration: 0.2), .removeFromParent()]))
                    burst(at: t.pos, color: SKColor(hex: 0xff6a3a), count: 18)
                    openDoors()
                }
                for e in enemies where !e.dead && e.body.rect.contains(p.pos) {
                    p.dead = true
                    killEnemy(e)
                }
            } else if !p.dead && p.rect.intersects(player.body.rect) {
                if tryParry() {
                    if p.kind == .fireball {
                        let target: CGPoint
                        if let b = boss, b.awake, !b.dying {
                            target = b.core
                        } else {
                            target = p.origin
                        }
                        p.reflect(toward: target)
                    } else {
                        p.dead = true
                    }
                } else if !player.isDashing {
                    hurtPlayer(fromX: p.pos.x)
                    if p.kind == .fireball { p.dead = true }
                }
            }
            if p.dead {
                p.node.run(.sequence([.fadeOut(withDuration: 0.1), .removeFromParent()]))
            }
        }
        enemies.removeAll { $0.dead }
        projectiles.removeAll { $0.dead }
    }

    private func updatePlayer(_ dt: CGFloat) {
        let p = player
        let save = SaveData.shared
        p.invuln = max(0, p.invuln - dt)
        p.attackCooldown -= dt
        p.attackTimer -= dt
        p.dashCooldown -= dt
        p.parryCooldown -= dt
        p.parryTimer -= dt

        let axis = input.moveX
        if axis > 0.05 { p.facing = 1 } else if axis < -0.05 { p.facing = -1 }

        // Parry
        if input.parryPressed && save.hasParry && p.parryCooldown <= 0 {
            p.parryTimer = Player.parryWindow
            p.parryCooldown = 0.5
            p.showParryStance()
        }

        // Dash
        if input.dashPressed && save.hasDash && p.dashCooldown <= 0 && !p.isDashing
            && (p.body.onGround || !p.airDashUsed) {
            p.dashTimer = Player.dashTime
            p.dashCooldown = 0.45
            if !p.body.onGround { p.airDashUsed = true }
            haptic.impactOccurred(intensity: 0.4)
        }

        if p.isDashing {
            p.dashTimer -= dt
            p.body.vx = p.facing * Player.dashSpeed
            p.body.vy = 0
            p.showDashTrail()
            move(&p.body, dt)
            if p.body.hitWallLeft || p.body.hitWallRight { breakCracks(in: p.body.rect) }
            if p.dashTimer <= 0 { p.body.vx = p.facing * Player.runSpeed }
        } else {
            let target = axis * Player.runSpeed
            let accel: CGFloat = p.body.onGround ? 2400 : 1600
            if p.invuln > 0.75 {
                // knockback window: limited control
            } else if p.body.vx < target {
                p.body.vx = min(target, p.body.vx + accel * dt)
            } else if p.body.vx > target {
                p.body.vx = max(target, p.body.vx - accel * dt)
            }

            if p.body.onGround {
                p.coyote = 0.1
                p.airJumps = save.hasUpdraft ? 1 : 0
                p.airDashUsed = false
            } else {
                p.coyote -= dt
            }
            if input.jumpPressed { p.jumpBuffer = 0.12 } else { p.jumpBuffer -= dt }
            if p.jumpBuffer > 0 {
                if p.coyote > 0 {
                    p.body.vy = Player.jumpSpeed
                    p.coyote = 0
                    p.jumpBuffer = 0
                } else if p.airJumps > 0 {
                    p.body.vy = Player.jumpSpeed
                    p.airJumps -= 1
                    p.jumpBuffer = 0
                    burst(at: CGPoint(x: p.body.x, y: p.body.y), color: SKColor(hex: 0x9fe8ff), count: 8)
                }
            }
            p.body.vy -= Player.gravity * dt
            if !input.jumpHeld && p.body.vy > 0 { p.body.vy -= 2400 * dt }
            p.body.vy = max(p.body.vy, -Player.maxFall)
            move(&p.body, dt)
        }

        // Attack
        if input.attackPressed && p.attackCooldown <= 0 {
            p.attackCooldown = 0.3
            p.attackTimer = 0.14
            p.swingId += 1
            p.showSlash()
        }

        if touchingSpikes(p.body.rect.insetBy(dx: 2, dy: 0)) {
            hurtPlayer(fromX: p.body.x - p.facing, ignoreDash: true)
            if state == .playing {
                p.body.x = p.lastSafe.x
                p.body.y = p.lastSafe.y
                p.body.vx = 0
                p.body.vy = 0
                p.dashTimer = 0
            }
        } else if p.body.onGround {
            let row = Int(floor((p.body.y - 1) / T))
            let cl = Int(floor((p.body.x - p.body.w / 2) / T))
            let cr = Int(floor((p.body.x + p.body.w / 2) / T))
            if isSolid(cl, row) && isSolid(cr, row) {
                p.lastSafe = CGPoint(x: p.body.x, y: p.body.y)
            }
        }
        p.render()
    }

    /// Shatters any cracked wall touching the front of the dashing player.
    private func breakCracks(in rect: CGRect) {
        let probeX = player.facing > 0 ? rect.maxX + 2 : rect.minX - 2
        let c = Int(floor(probeX / T))
        let r0 = Int(floor(rect.minY / T)), r1 = Int(floor((rect.maxY - 0.01) / T))
        var stack: [(Int, Int)] = []
        for r in r0...r1 where tile(c, r) == "X" { stack.append((c, r)) }
        guard !stack.isEmpty else { return }
        while let cell = stack.popLast() {
            let (cc, rr) = cell
            guard tile(cc, rr) == "X" else { continue }
            grid[rr][cc] = "."
            if let n = crackNodes.removeValue(forKey: rr * 1000 + cc) {
                burst(at: n.position, color: SKColor(hex: 0xb08a70), count: 8)
                n.removeFromParent()
            }
            stack.append((cc + 1, rr))
            stack.append((cc - 1, rr))
            stack.append((cc, rr + 1))
            stack.append((cc, rr - 1))
        }
        shake = 0.3
        haptic.impactOccurred(intensity: 1)
        player.dashTimer = max(player.dashTimer, 0.08)
    }

    private func openDoors() {
        guard !doorNodes.isEmpty else { return }
        for r in 0..<grid.count {
            for c in 0..<grid[r].count where grid[r][c] == "R" { grid[r][c] = "." }
        }
        for n in doorNodes {
            burst(at: n.position, color: SKColor(hex: 0x9fe8ff), count: 8)
            n.run(.sequence([.fadeOut(withDuration: 0.3), .removeFromParent()]))
        }
        doorNodes.removeAll()
        for t in turrets where t.alive {
            t.alive = false
            t.node.run(.sequence([.fadeOut(withDuration: 0.3), .removeFromParent()]))
        }
        SaveData.shared.setDoorOpen(room.id)
        shake = 0.4
        showBanner("The seal shatters!", duration: 2)
    }

    private func checkExits() {
        guard transitionLock <= 0 else { return }
        let b = player.body
        var dir: Dir?
        if b.x > roomW {
            dir = .right
        } else if b.x < 0 {
            dir = .left
        } else if b.y + b.h / 2 > roomH - 8 {
            dir = .up
        } else if b.y + b.h < 0 {
            dir = .down
        }
        guard let d = dir else { return }
        guard let exit = room.exits.first(where: { $0.dir == d }) else {
            player.body.x = min(max(player.body.x, 12), roomW - 12)
            if d == .down {
                player.body.x = player.lastSafe.x
                player.body.y = player.lastSafe.y
            }
            return
        }
        fader.removeAllActions()
        fader.alpha = 1
        fader.run(.fadeOut(withDuration: 0.3))
        loadRoom(exit.to, col: exit.col, row: exit.row)
        if d == .up { player.body.vy = Player.jumpSpeed * 0.6 }
    }

    private func updateCamera(_ dt: CGFloat, snap: Bool = false) {
        let halfW = size.width / 2, halfH = size.height / 2
        var tx = player.body.x + player.facing * 30
        var ty = player.body.y + 40
        tx = roomW <= size.width ? roomW / 2 : min(max(tx, halfW), roomW - halfW)
        ty = roomH <= size.height ? roomH / 2 : min(max(ty, halfH), roomH - halfH)
        if snap {
            cam.position = CGPoint(x: tx, y: ty)
        } else {
            let k = min(1, dt * 7)
            cam.position.x += (tx - cam.position.x) * k
            cam.position.y += (ty - cam.position.y) * k
        }
        if shake > 0 {
            shake -= dt
            cam.position.x += CGFloat.random(in: -5...5)
            cam.position.y += CGFloat.random(in: -4...4)
        }
    }

    // MARK: - Combat helpers

    /// If the player is in their parry window, consume it and return true.
    private func tryParry() -> Bool {
        guard player.parryTimer > 0 else { return false }
        player.parryTimer = 0
        player.parryCooldown = 0
        player.invuln = max(player.invuln, 0.35)
        hitStop = 0.12
        haptic.impactOccurred(intensity: 1)
        let ring = SKShapeNode(circleOfRadius: 20)
        ring.strokeColor = SKColor(hex: 0xffffff)
        ring.lineWidth = 3
        ring.glowWidth = 6
        ring.position = player.body.center
        ring.zPosition = 40
        level.addChild(ring)
        ring.run(.sequence([.group([.scale(to: 3, duration: 0.25), .fadeOut(withDuration: 0.25)]), .removeFromParent()]))
        return true
    }

    private func hurtPlayer(fromX x: CGFloat, ignoreDash: Bool = false) {
        guard player.invuln <= 0, state == .playing else { return }
        if player.isDashing && !ignoreDash { return }
        player.hp -= 1
        player.invuln = 1.0
        player.dashTimer = 0
        player.body.vx = (player.body.x < x ? -1 : 1) * 260
        player.body.vy = 320
        refreshHearts()
        shake = 0.2
        haptic.impactOccurred(intensity: 1)
        if player.hp <= 0 { die() }
    }

    private func die() {
        state = .dead
        deadTimer = 1.6
        burst(at: player.body.center, color: SKColor(hex: 0xff9a4a), count: 30)
        player.node.alpha = 0
        resetTouches()
        showBanner("Your ember gutters out…", duration: 1)
        fader.removeAllActions()
        fader.run(.sequence([.wait(forDuration: 0.9), .fadeIn(withDuration: 0.6)]))
    }

    private func respawn() {
        let save = SaveData.shared
        player.hp = player.maxHp
        player.invuln = 0
        refreshHearts()
        loadRoom(save.saveRoom, col: save.saveCol, row: save.saveRow)
        state = .playing
        fader.removeAllActions()
        fader.run(.fadeOut(withDuration: 0.4))
    }

    private func killEnemy(_ e: Enemy) {
        guard !e.dead else { return }
        e.dead = true
        burst(at: e.body.center, color: SKColor(hex: 0xff7a3a), count: 12)
        e.node.removeFromParent()
        if Int.random(in: 0..<100) < 35 {
            let orb = SKShapeNode(circleOfRadius: 5)
            orb.fillColor = SKColor(hex: 0xffd27a)
            orb.strokeColor = .clear
            orb.glowWidth = 5
            orb.position = e.body.center
            orb.zPosition = 9
            orb.run(.repeatForever(.sequence([.scale(to: 1.3, duration: 0.3), .scale(to: 1, duration: 0.3)])))
            level.addChild(orb)
            heals.append((node: orb, pos: e.body.center))
        }
    }

    // MARK: - Boss attack helpers (called by bosses)

    func bossLanded(_ b: BossBase) {
        shake = 0.35
        haptic.impactOccurred(intensity: 0.8)
        for s in [-1.0, 1.0] as [CGFloat] {
            let p = Projectile(kind: .shockwave,
                               pos: CGPoint(x: b.body.x + s * (b.body.w / 2 + 6), y: b.body.y + 13),
                               vel: CGVector(dx: s * (b.phase2 ? 300 : 250), dy: 0))
            level.addChild(p.node)
            projectiles.append(p)
        }
        burst(at: CGPoint(x: b.body.x, y: b.body.y + 4), color: SKColor(hex: 0xb08a70), count: 14)
    }

    func bossHitWall(_ b: BossBase) {
        shake = 0.4
        haptic.impactOccurred(intensity: 0.8)
        burst(at: CGPoint(x: b.body.x + b.facing * b.body.w / 2, y: b.body.y + 40),
              color: SKColor(hex: 0xb08a70), count: 16)
        // Debris rains down when he slams into a wall.
        for _ in 0..<3 {
            let x = CGFloat.random(in: (5 * T)...(roomW - 3 * T))
            let p = Projectile(kind: .fireball, pos: CGPoint(x: x, y: roomH - 2 * T),
                               vel: CGVector(dx: 0, dy: -220), color: 0xb08a70, radius: 6)
            level.addChild(p.node)
            projectiles.append(p)
        }
    }

    func fireSpread(from origin: CGPoint, spreads: [CGFloat], speed: CGFloat,
                    color: UInt32 = 0xffb14a, radius: CGFloat = 7) {
        let target = player.body.center
        let base = atan2(target.y - origin.y, target.x - origin.x)
        for s in spreads {
            let a = base + s
            let p = Projectile(kind: .fireball, pos: origin,
                               vel: CGVector(dx: cos(a) * speed, dy: sin(a) * speed), color: color, radius: radius)
            level.addChild(p.node)
            projectiles.append(p)
        }
    }

    func ashRain(count: Int) {
        for i in 0..<count {
            let x = player.body.x + CGFloat(i - count / 2) * 70 + CGFloat.random(in: -20...20)
            let p = Projectile(kind: .fireball, pos: CGPoint(x: x, y: roomH - 1.5 * T),
                               vel: CGVector(dx: 0, dy: -200), color: 0xc08aff, radius: 6)
            level.addChild(p.node)
            projectiles.append(p)
        }
    }

    private func defeatBoss(_ b: BossBase) {
        guard !b.dying else { return }
        b.dying = true
        b.body.vx = 0
        bossLayer.isHidden = true
        projectiles.forEach { $0.node.removeFromParent() }
        projectiles.removeAll()
        shake = 1.2
        haptic.impactOccurred(intensity: 1)
        let center = b.body.center
        b.node.run(.sequence([
            .repeat(.sequence([
                .run { [weak self] in
                    self?.burst(at: CGPoint(x: center.x + CGFloat.random(in: -30...30),
                                            y: center.y + CGFloat.random(in: -30...30)),
                                color: SKColor(hex: 0xffb35c), count: 10)
                },
                .wait(forDuration: 0.15),
            ]), count: 10),
            .fadeOut(withDuration: 0.4),
            .removeFromParent(),
            .run { [weak self] in self?.bossDefeated(b) },
        ]))
    }

    private func bossDefeated(_ b: BossBase) {
        let save = SaveData.shared
        save.setDefeated(b.key)
        boss = nil
        gateClosed = false
        refreshGate()
        player.hp = player.maxHp
        refreshHearts()
        switch b.key {
        case "warden":
            save.hasDash = true
            refreshAbilityButtons()
            showBanner("Cinder Heart absorbed: DASH (➤) unlocked. Dash through cracked walls!", duration: 4)
        case "matron":
            save.hasParry = true
            refreshAbilityButtons()
            showBanner("Gloom Mirror absorbed: PARRY (◈) unlocked. Time it to reflect shots!", duration: 4)
        default:
            showVictory()
        }
    }

    // MARK: - FX

    func burst(at p: CGPoint, color: SKColor, count: Int) {
        for _ in 0..<count {
            let s = SKSpriteNode(color: color, size: CGSize(width: 4, height: 4))
            s.position = p
            s.zPosition = 30
            level.addChild(s)
            let a = CGFloat.random(in: 0...(2 * .pi))
            let dist = CGFloat.random(in: 20...60)
            s.run(.sequence([
                .group([
                    .moveBy(x: cos(a) * dist, y: sin(a) * dist, duration: 0.45),
                    .fadeOut(withDuration: 0.45),
                    .scale(to: 0.3, duration: 0.45),
                ]),
                .removeFromParent(),
            ]))
        }
    }

    private func spawnEmbers(_ dt: CGFloat) {
        emberTimer -= dt
        guard emberTimer <= 0 else { return }
        emberTimer = 0.14
        let x = cam.position.x + CGFloat.random(in: -size.width / 2...size.width / 2)
        let y = cam.position.y - size.height / 2 + CGFloat.random(in: 0...60)
        let s = SKSpriteNode(color: SKColor(hex: 0xff9a4a), size: CGSize(width: 3, height: 3))
        s.position = CGPoint(x: x, y: y)
        s.zPosition = -5
        s.alpha = CGFloat.random(in: 0.3...0.8)
        level.addChild(s)
        let dur = TimeInterval.random(in: 2.5...4.5)
        s.run(.sequence([
            .group([
                .moveBy(x: CGFloat.random(in: -40...40), y: CGFloat.random(in: 140...260), duration: dur),
                .fadeOut(withDuration: dur),
            ]),
            .removeFromParent(),
        ]))
    }
}
