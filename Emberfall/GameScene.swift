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
    private var gateClosed = false
    private var gateNodes: [SKNode] = []
    private var shrines: [(pos: CGPoint, col: Int, row: Int)] = []
    private var atShrine = false
    private var plume: SKNode?
    private var heals: [(node: SKNode, pos: CGPoint)] = []

    // Actors
    let player = Player()
    private var enemies: [Enemy] = []
    private var projectiles: [Projectile] = []
    private var boss: Boss?

    // Flow
    var state: GameState = .title
    private var lastTime: TimeInterval = 0
    private var deadTimer: CGFloat = 0
    private var shake: CGFloat = 0
    private var emberTimer: CGFloat = 0
    private var transitionLock: CGFloat = 0
    private var runTime: Double = 0

    // Input
    private var touchMap: [ObjectIdentifier: Btn] = [:]
    private var input = InputState()
    private var btnNodes: [Btn: SKShapeNode] = [:]

    // HUD
    private var hearts: [SKShapeNode] = []
    private let heartLayer = SKNode()
    private let roomLabel = SKLabelNode(fontNamed: "AvenirNext-DemiBold")
    private let banner = SKLabelNode(fontNamed: "AvenirNext-Bold")
    private let bossLayer = SKNode()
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
        let ch = tile(c, r)
        return ch == "#" || (ch == "G" && gateClosed)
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
        projectiles.forEach { $0.node.removeFromParent() }
        projectiles.removeAll()
        boss?.node.removeFromParent()
        boss = nil
        gateNodes.removeAll()
        shrines.removeAll()
        heals.removeAll()
        plume = nil
        gateClosed = false
        atShrine = false
        bossLayer.isHidden = true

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
                case "#", "^", "G":
                    grid[r][c] = ch
                case "e", "b":
                    let e = Enemy(kind: ch == "e" ? .crawler : .bat, x: bx, y: by)
                    e.node.position = CGPoint(x: bx, y: by)
                    level.addChild(e.node)
                    enemies.append(e)
                case "S":
                    shrines.append((pos: CGPoint(x: bx, y: by), col: c, row: i))
                    level.addChild(makeShrine(at: CGPoint(x: bx, y: by)))
                case "W":
                    if !SaveData.shared.hasUpdraft {
                        let p = makePlume(at: CGPoint(x: bx, y: by + 12))
                        level.addChild(p)
                        plume = p
                    }
                case "B":
                    if !SaveData.shared.bossDefeated {
                        let b = Boss(x: bx, y: by)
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

        // Background pillars for depth.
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
                    let ch = grid[r][c]
                    if ch == "^" { level.addChild(makeSpikes(c, r)) }
                    if ch == "G" {
                        let g = makeGate(c, r)
                        level.addChild(g)
                        gateNodes.append(g)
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
        let glow = SKSpriteNode(color: SKColor(hex: 0xff6a1a, alpha: 0.25), size: CGSize(width: T, height: T))
        n.addChild(glow)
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
        roomLabel.position = CGPoint(x: 0, y: size.height / 2 - 60)
        roomLabel.alpha = 0
        hud.addChild(roomLabel)

        banner.fontSize = 18
        banner.fontColor = SKColor(hex: 0xfff0c8)
        banner.position = CGPoint(x: 0, y: 40)
        banner.alpha = 0
        banner.zPosition = 300
        cam.addChild(banner)

        bossLayer.position = CGPoint(x: 0, y: size.height / 2 - 34)
        let back = SKSpriteNode(color: SKColor(hex: 0x000000, alpha: 0.7), size: CGSize(width: 304, height: 12))
        bossLayer.addChild(back)
        bossBar.anchorPoint = CGPoint(x: 0, y: 0.5)
        bossBar.position = CGPoint(x: -148, y: 0)
        bossLayer.addChild(bossBar)
        let name = SKLabelNode(fontNamed: "AvenirNext-Bold")
        name.text = "THE MOLTEN WARDEN"
        name.fontSize = 13
        name.fontColor = SKColor(hex: 0xffc08a)
        name.position = CGPoint(x: 0, y: 10)
        bossLayer.addChild(name)
        bossLayer.isHidden = true
        hud.addChild(bossLayer)

        // Touch controls. Margins leave room for the notch / rounded corners.
        let halfW = size.width / 2, halfH = size.height / 2
        let margin: CGFloat = 64
        let specs: [(Btn, CGPoint, String)] = [
            (.left, CGPoint(x: -halfW + margin + 10, y: -halfH + 60), "◀"),
            (.right, CGPoint(x: -halfW + margin + 100, y: -halfH + 60), "▶"),
            (.attack, CGPoint(x: halfW - margin - 100, y: -halfH + 56), "⚔"),
            (.jump, CGPoint(x: halfW - margin - 10, y: -halfH + 84), "⤒"),
        ]
        for (b, p, glyph) in specs {
            let n = SKShapeNode(circleOfRadius: 34)
            n.fillColor = SKColor(white: 1, alpha: 0.10)
            n.strokeColor = SKColor(white: 1, alpha: 0.35)
            n.lineWidth = 2
            n.position = p
            let l = SKLabelNode(text: glyph)
            l.fontName = "AvenirNext-Bold"
            l.fontSize = 26
            l.fontColor = SKColor(white: 1, alpha: 0.75)
            l.verticalAlignmentMode = .center
            n.addChild(l)
            hud.addChild(n)
            btnNodes[b] = n
        }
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
        overlayButtons = overlayButtons.filter { $0.node.inParentHierarchy(n) }
        overlay = n
        n.zPosition = 200
        cam.addChild(n)
        setControlsVisible(false)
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
        let dim = SKSpriteNode(color: SKColor(hex: 0x07040a, alpha: 0.78), size: size)
        n.addChild(dim)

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

        let save = SaveData.shared
        if save.hasSave {
            n.addChild(makeButton("Continue", at: CGPoint(x: 0, y: -10)) { [weak self] in self?.startGame(fresh: false) })
            n.addChild(makeButton("New Journey", at: CGPoint(x: 0, y: -64)) { [weak self] in self?.startGame(fresh: true) })
        } else {
            n.addChild(makeButton("Begin", at: CGPoint(x: 0, y: -20)) { [weak self] in self?.startGame(fresh: true) })
        }

        let help = SKLabelNode(fontNamed: "AvenirNext-Regular")
        help.text = "◀ ▶ move   ⤒ jump   ⚔ strike"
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
        let dim = SKSpriteNode(color: SKColor(hex: 0x07040a, alpha: 0.8), size: size)
        n.addChild(dim)

        let t = SKLabelNode(fontNamed: "AvenirNext-Heavy")
        t.text = "THE FORGE IS QUIET"
        t.fontSize = 38
        t.fontColor = SKColor(hex: 0xffb35c)
        t.position = CGPoint(x: 0, y: 92)
        n.addChild(t)

        let s = SKLabelNode(fontNamed: "AvenirNext-Medium")
        s.text = String(format: "The Molten Warden has fallen.  Time %@  ·  Best %@", fmt(runTime), fmt(save.bestTime))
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

    private func button(at p: CGPoint) -> Btn {
        if p.x < 0 {
            let l = btnNodes[.left]?.position.x ?? 0
            let r = btnNodes[.right]?.position.x ?? 0
            return p.x < (l + r) / 2 ? .left : .right
        } else {
            let a = btnNodes[.attack]?.position.x ?? 0
            let j = btnNodes[.jump]?.position.x ?? 0
            return p.x < (a + j) / 2 ? .attack : .jump
        }
    }

    private func syncInput() {
        let held = Set(touchMap.values)
        input.left = held.contains(.left)
        input.right = held.contains(.right)
        input.jumpHeld = held.contains(.jump)
        input.attackHeld = held.contains(.attack)
        for (b, n) in btnNodes {
            n.fillColor = SKColor(white: 1, alpha: held.contains(b) ? 0.28 : 0.10)
        }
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
            let b = button(at: t.location(in: cam))
            touchMap[ObjectIdentifier(t)] = b
            if b == .jump { input.jumpPressed = true }
            if b == .attack { input.attackPressed = true }
        }
        syncInput()
    }

    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard overlay == nil else { return }
        for t in touches {
            let id = ObjectIdentifier(t)
            guard let old = touchMap[id] else { continue }
            // Let the thumb slide between left/right without lifting.
            if old == .left || old == .right {
                let b = button(at: t.location(in: cam))
                if b == .left || b == .right { touchMap[id] = b }
            }
        }
        syncInput()
    }

    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches { touchMap[ObjectIdentifier(t)] = nil }
        syncInput()
    }

    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {
        touchesEnded(touches, with: event)
    }

    // MARK: - Game loop

    override func update(_ currentTime: TimeInterval) {
        var dt = lastTime == 0 ? 1.0 / 60.0 : currentTime - lastTime
        lastTime = currentTime
        dt = min(dt, 1.0 / 30.0)
        let d = CGFloat(dt)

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
        updateCamera(d)
        spawnEmbers(d)
        input.jumpPressed = false
        input.attackPressed = false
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
            showBanner("Updraft Plume — press ⤒ again in mid-air to double jump", duration: 3.5)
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
                showBanner("Ember kindled — health restored, progress saved", duration: 2)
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

        // Boss trigger
        if let b = boss, b.state == .dormant, player.body.x > 7 * T {
            gateClosed = true
            refreshGate()
            b.wake()
            bossLayer.isHidden = false
            shake = 0.5
            haptic.impactOccurred(intensity: 1)
            showBanner("The Molten Warden stirs…", duration: 1.5)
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
                hurtPlayer(fromX: e.body.x)
            }
        }
        enemies.removeAll { $0.dead }

        // Boss
        if let b = boss {
            b.update(dt, scene: self)
            if b.vulnerable {
                if player.attackTimer > 0, b.lastSwing != player.swingId, b.body.rect.intersects(player.attackRect) {
                    b.lastSwing = player.swingId
                    b.hit()
                    haptic.impactOccurred(intensity: 0.6)
                    burst(at: CGPoint(x: b.body.x, y: b.body.y + 40), color: SKColor(hex: 0xff8a3a), count: 6)
                    if b.hp <= 0 { defeatBoss(b) }
                } else if b.body.rect.insetBy(dx: 6, dy: 4).intersects(player.body.rect) {
                    hurtPlayer(fromX: b.body.x)
                }
            }
            bossBar.xScale = max(0, CGFloat(b.hp) / CGFloat(b.maxHp))
        }

        // Projectiles
        for p in projectiles {
            p.life -= dt
            p.pos.x += p.vel.dx * dt
            p.pos.y += p.vel.dy * dt
            p.node.position = p.pos
            let c = Int(floor(p.pos.x / T))
            let r = Int(floor(p.pos.y / T))
            switch p.kind {
            case .fireball:
                if isSolid(c, r) { p.dead = true }
            case .shockwave:
                let front = Int(floor((p.pos.x + (p.vel.dx > 0 ? 9 : -9)) / T))
                let below = Int(floor((p.pos.y - p.size.height / 2 - 4) / T))
                if isSolid(front, r) || !isSolid(front, below) { p.dead = true }
            }
            if p.life <= 0 { p.dead = true }
            if !p.dead && p.rect.intersects(player.body.rect) {
                hurtPlayer(fromX: p.pos.x)
                if p.kind == .fireball { p.dead = true }
            }
            if p.dead {
                p.node.run(.sequence([.fadeOut(withDuration: 0.1), .removeFromParent()]))
            }
        }
        projectiles.removeAll { $0.dead }

        checkExits()
    }

    private func updatePlayer(_ dt: CGFloat) {
        let p = player
        p.invuln = max(0, p.invuln - dt)
        p.attackCooldown -= dt
        p.attackTimer -= dt

        let dir: CGFloat = (input.right ? 1 : 0) - (input.left ? 1 : 0)
        let target = dir * Player.runSpeed
        let accel: CGFloat = p.body.onGround ? 2200 : 1500
        if p.invuln > 0.75 {
            // knockback window: limited control
        } else if p.body.vx < target {
            p.body.vx = min(target, p.body.vx + accel * dt)
        } else if p.body.vx > target {
            p.body.vx = max(target, p.body.vx - accel * dt)
        }
        if dir != 0 { p.facing = dir }

        // Jumping (with coyote time + buffer + optional double jump)
        if p.body.onGround {
            p.coyote = 0.1
            p.airJumps = SaveData.shared.hasUpdraft ? 1 : 0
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

        // Attack
        if input.attackPressed && p.attackCooldown <= 0 {
            p.attackCooldown = 0.3
            p.attackTimer = 0.14
            p.swingId += 1
            p.showSlash()
        }

        move(&p.body, dt)

        if touchingSpikes(p.body.rect.insetBy(dx: 2, dy: 0)) {
            hurtPlayer(fromX: p.body.x - p.facing)
            if state == .playing {
                p.body.x = p.lastSafe.x
                p.body.y = p.lastSafe.y
                p.body.vx = 0
                p.body.vy = 0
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

    private func checkExits() {
        guard transitionLock <= 0 else { return }
        let b = player.body
        var dir: Dir?
        if b.x > roomW { dir = .right }
        else if b.x < 0 { dir = .left }
        else if b.y + b.h / 2 > roomH - 8 { dir = .up }
        else if b.y + b.h < 0 { dir = .down }
        guard let d = dir else { return }
        guard let exit = room.exits.first(where: { $0.dir == d }) else {
            // No exit that way: keep the player inside.
            player.body.x = min(max(player.body.x, 12), roomW - 12)
            if d == .down { player.body.x = player.lastSafe.x; player.body.y = player.lastSafe.y }
            return
        }
        fader.removeAllActions()
        fader.alpha = 1
        fader.run(.fadeOut(withDuration: 0.3))
        let keepVy = d == .up ? Player.jumpSpeed * 0.6 : 0
        loadRoom(exit.to, col: exit.col, row: exit.row)
        if d == .up { player.body.vy = keepVy }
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

    private func hurtPlayer(fromX x: CGFloat) {
        guard player.invuln <= 0, state == .playing else { return }
        player.hp -= 1
        player.invuln = 1.0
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
        touchMap.removeAll()
        syncInput()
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

    func bossLanded(_ b: Boss) {
        shake = 0.35
        haptic.impactOccurred(intensity: 0.8)
        for s in [-1.0, 1.0] as [CGFloat] {
            let p = Projectile(kind: .shockwave,
                               pos: CGPoint(x: b.body.x + s * 34, y: b.body.y + 13),
                               vel: CGVector(dx: s * (b.phase2 ? 300 : 250), dy: 0))
            level.addChild(p.node)
            projectiles.append(p)
        }
        burst(at: CGPoint(x: b.body.x, y: b.body.y + 4), color: SKColor(hex: 0xb08a70), count: 14)
    }

    func bossVolley(_ b: Boss) {
        let origin = CGPoint(x: b.body.x + b.facing * 20, y: b.body.y + 50)
        let target = player.body.center
        let base = atan2(target.y - origin.y, target.x - origin.x)
        let spreads: [CGFloat] = b.hp <= b.maxHp / 4 ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.25, 0, 0.25]
        for s in spreads {
            let a = base + s
            let p = Projectile(kind: .fireball, pos: origin, vel: CGVector(dx: cos(a) * 230, dy: sin(a) * 230))
            level.addChild(p.node)
            projectiles.append(p)
        }
    }

    private func defeatBoss(_ b: Boss) {
        b.state = .dying
        b.t = 2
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
            .run { [weak self] in
                guard let self = self else { return }
                self.boss = nil
                SaveData.shared.bossDefeated = true
                self.gateClosed = false
                self.refreshGate()
                self.showVictory()
            },
        ]))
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
