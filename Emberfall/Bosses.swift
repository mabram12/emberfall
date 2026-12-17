import SpriteKit

// MARK: - Shared boss behaviour

class BossBase {
    let name: String
    let key: String
    var body: Body
    let maxHp: Int
    var hp: Int
    var facing: CGFloat = -1
    var lastSwing = -1
    var awake = false
    var introT: CGFloat = 0
    var dying = false
    var stagger: CGFloat = 0
    let node = SKNode()
    let visual = SKNode()

    var phase2: Bool { hp <= maxHp / 2 }
    var vulnerable: Bool { awake && introT <= 0 && !dying }
    var contactRect: CGRect { body.rect.insetBy(dx: 6, dy: 4) }
    /// Where parried shots fly back to.
    var core: CGPoint { body.center }

    init(name: String, key: String, w: CGFloat, h: CGFloat, hp: Int, x: CGFloat, y: CGFloat) {
        self.name = name
        self.key = key
        body = Body(w: w, h: h)
        body.x = x
        body.y = y
        maxHp = hp
        self.hp = hp
        node.zPosition = 12
        node.addChild(visual)
    }

    func wake() {
        awake = true
        introT = 1.4
    }

    func update(_ dt: CGFloat, scene s: GameScene) {}

    /// Applies a hit. Returns false if it was blocked.
    func hit(_ dmg: Int, reflected: Bool) -> Bool {
        hp -= dmg
        flashHit()
        return true
    }

    /// The player parried this boss's body attack.
    func parried() {
        stagger = 0.9
        body.vx = 0
    }

    func flashHit() {
        visual.run(.sequence([.fadeAlpha(to: 0.35, duration: 0.04), .fadeAlpha(to: 1, duration: 0.08)]))
    }

    func render() {
        node.position = CGPoint(x: body.x, y: body.y)
        visual.xScale = facing
        visual.zRotation = stagger > 0 ? 0.12 * sin(CGFloat(CACurrentMediaTime()) * 30) : 0
    }

    static func shape(_ path: CGPath, fill: UInt32, stroke: UInt32? = nil, glow: CGFloat = 0) -> SKShapeNode {
        let n = SKShapeNode(path: path)
        n.fillColor = SKColor(hex: fill)
        n.strokeColor = stroke.map { SKColor(hex: $0) } ?? .clear
        n.lineWidth = 2
        n.glowWidth = glow
        return n
    }

    static func box(_ w: CGFloat, _ h: CGFloat, at p: CGPoint, fill: UInt32, stroke: UInt32? = 0x140a0a, r: CGFloat = 6) -> SKShapeNode {
        let n = SKShapeNode(rectOf: CGSize(width: w, height: h), cornerRadius: r)
        n.fillColor = SKColor(hex: fill)
        n.strokeColor = stroke.map { SKColor(hex: $0) } ?? .clear
        n.lineWidth = 2
        n.position = p
        return n
    }

    static func orb(_ r: CGFloat, at p: CGPoint, fill: UInt32, glow: CGFloat) -> SKShapeNode {
        let n = SKShapeNode(circleOfRadius: r)
        n.fillColor = SKColor(hex: fill)
        n.strokeColor = .clear
        n.glowWidth = glow
        n.position = p
        return n
    }
}

// MARK: - Boss 1: the Molten Warden (ground brawler, leaps + shockwaves)

final class Warden: BossBase {
    enum State { case idle, walk, leapWindup, leaping, volleyWindup }
    private var state: State = .idle
    private var t: CGFloat = 0.4
    private let coreNode = SKShapeNode(circleOfRadius: 10)
    private var enraged = false

    init(x: CGFloat, y: CGFloat) {
        super.init(name: "THE MOLTEN WARDEN", key: "warden", w: 54, h: 72, hp: 26, x: x, y: y)
        visual.addChild(BossBase.box(54, 52, at: CGPoint(x: 0, y: 30), fill: 0x3a2a2a, r: 12))
        for side in [-1.0, 1.0] as [CGFloat] {
            let shoulder = SKShapeNode(circleOfRadius: 13)
            shoulder.fillColor = SKColor(hex: 0x4c3530)
            shoulder.strokeColor = SKColor(hex: 0x140a0a)
            shoulder.lineWidth = 2
            shoulder.position = CGPoint(x: side * 30, y: 48)
            visual.addChild(shoulder)
            visual.addChild(BossBase.box(14, 12, at: CGPoint(x: side * 14, y: 6), fill: 0x2a1e1e, stroke: nil, r: 3))
            let horn = CGMutablePath()
            horn.move(to: CGPoint(x: side * 10, y: 72))
            horn.addLine(to: CGPoint(x: side * 22, y: 90))
            horn.addLine(to: CGPoint(x: side * 16, y: 70))
            horn.closeSubpath()
            visual.addChild(BossBase.shape(horn, fill: 0x1e1414, stroke: 0xff7a2a))
        }
        visual.addChild(BossBase.box(34, 22, at: CGPoint(x: 0, y: 66), fill: 0x4a3530))
        let visor = BossBase.box(22, 4, at: CGPoint(x: 5, y: 67), fill: 0xffd27a, stroke: nil, r: 2)
        visor.glowWidth = 4
        visual.addChild(visor)
        let cracks = CGMutablePath()
        cracks.move(to: CGPoint(x: -20, y: 14))
        cracks.addLine(to: CGPoint(x: -8, y: 26))
        cracks.addLine(to: CGPoint(x: -14, y: 40))
        cracks.move(to: CGPoint(x: 18, y: 12))
        cracks.addLine(to: CGPoint(x: 10, y: 28))
        cracks.addLine(to: CGPoint(x: 20, y: 44))
        let c = SKShapeNode(path: cracks)
        c.strokeColor = SKColor(hex: 0xff6a1a)
        c.lineWidth = 2
        c.glowWidth = 2
        visual.addChild(c)
        coreNode.fillColor = SKColor(hex: 0xff6a1a)
        coreNode.strokeColor = SKColor(hex: 0xffd27a)
        coreNode.lineWidth = 2
        coreNode.glowWidth = 6
        coreNode.position = CGPoint(x: 0, y: 34)
        visual.addChild(coreNode)
        coreNode.run(.repeatForever(.sequence([.scale(to: 1.15, duration: 0.4), .scale(to: 1, duration: 0.4)])))
    }

    override func parried() {
        super.parried()
        state = .idle
        t = 1.0
    }

    override func update(_ dt: CGFloat, scene s: GameScene) {
        guard awake, !dying else { render(); return }
        let px = s.player.body.x
        stagger = max(0, stagger - dt)
        if introT > 0 {
            introT -= dt
            facing = px < body.x ? -1 : 1
        } else {
            switch state {
            case .idle:
                body.vx = 0
                facing = px < body.x ? -1 : 1
                t -= dt
                if t <= 0 { chooseNext() }
            case .walk:
                facing = px < body.x ? -1 : 1
                body.vx = facing * (phase2 ? 150 : 95)
                t -= dt
                if t <= 0 || abs(px - body.x) < 24 { state = .idle; t = phase2 ? 0.25 : 0.45 }
            case .leapWindup:
                body.vx = 0
                t -= dt
                if t <= 0 {
                    state = .leaping
                    body.vy = 820
                    body.onGround = false
                    body.vx = max(-360, min(360, (px - body.x) / 1.1))
                }
            case .leaping:
                if body.onGround && body.vy <= 0 {
                    body.vx = 0
                    s.bossLanded(self)
                    state = .idle
                    t = phase2 ? 0.45 : 0.8
                }
            case .volleyWindup:
                body.vx = 0
                t -= dt
                if t <= 0 {
                    let spreads: [CGFloat] = hp <= maxHp / 4 ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.25, 0, 0.25]
                    s.fireSpread(from: CGPoint(x: body.x + facing * 20, y: body.y + 50), spreads: spreads, speed: 230)
                    state = .idle
                    t = phase2 ? 0.55 : 0.9
                }
            }
        }
        if phase2 && !enraged {
            enraged = true
            coreNode.fillColor = SKColor(hex: 0xfff0b0)
            coreNode.glowWidth = 12
            s.showBanner("The Warden's core ignites!", duration: 2)
        }
        body.vy = max(body.vy - Player.gravity * dt, -1000)
        s.move(&body, dt)
        render()
        switch state {
        case .leapWindup, .volleyWindup: visual.yScale = 0.86
        case .leaping: visual.yScale = 1.08
        default: visual.yScale = 1
        }
    }

    private func chooseNext() {
        let r = CGFloat.random(in: 0...1)
        if phase2 && r < 0.35 {
            state = .volleyWindup
            t = 0.5
        } else if r < (phase2 ? 0.7 : 0.55) {
            state = .leapWindup
            t = phase2 ? 0.32 : 0.5
        } else {
            state = .walk
            t = 1.2
        }
    }
}

// MARK: - Boss 2: the Gloomwing Matron (flyer, swoops + ash bolts)

final class Matron: BossBase {
    enum State { case hover, swoopWindup, swoop, recover, volley }
    private var state: State = .hover
    private var t: CGFloat = 1.2
    private var target = CGPoint.zero
    private let homeY: CGFloat
    private var clock: CGFloat = 0
    private var wings: [SKShapeNode] = []

    init(x: CGFloat, y: CGFloat) {
        homeY = y
        super.init(name: "THE GLOOMWING MATRON", key: "matron", w: 60, h: 40, hp: 28, x: x, y: y)
        for side in [-1.0, 1.0] as [CGFloat] {
            let p = CGMutablePath()
            p.move(to: .zero)
            p.addLine(to: CGPoint(x: side * 58, y: 26))
            p.addLine(to: CGPoint(x: side * 50, y: 4))
            p.addLine(to: CGPoint(x: side * 62, y: -8))
            p.addLine(to: CGPoint(x: side * 30, y: -12))
            p.closeSubpath()
            let wing = BossBase.shape(p, fill: 0x4a2f66, stroke: 0xb48ae0)
            wing.position = CGPoint(x: side * 8, y: 24)
            wing.zPosition = -1
            visual.addChild(wing)
            wings.append(wing)
        }
        let bodyShape = SKShapeNode(ellipseOf: CGSize(width: 46, height: 36))
        bodyShape.fillColor = SKColor(hex: 0x2c1e3c)
        bodyShape.strokeColor = SKColor(hex: 0x0c0814)
        bodyShape.lineWidth = 2
        bodyShape.position = CGPoint(x: 0, y: 20)
        visual.addChild(bodyShape)
        let crest = CGMutablePath()
        crest.move(to: CGPoint(x: 8, y: 34))
        crest.addLine(to: CGPoint(x: 26, y: 50))
        crest.addLine(to: CGPoint(x: 18, y: 32))
        crest.closeSubpath()
        visual.addChild(BossBase.shape(crest, fill: 0x8a5ab8))
        visual.addChild(BossBase.orb(4, at: CGPoint(x: 14, y: 24), fill: 0x9fffe0, glow: 5))
        visual.addChild(BossBase.orb(3, at: CGPoint(x: 5, y: 25), fill: 0x9fffe0, glow: 4))
        let beak = CGMutablePath()
        beak.move(to: CGPoint(x: 20, y: 20))
        beak.addLine(to: CGPoint(x: 34, y: 14))
        beak.addLine(to: CGPoint(x: 20, y: 14))
        beak.closeSubpath()
        visual.addChild(BossBase.shape(beak, fill: 0xd8c3a5))
    }

    override var contactRect: CGRect { body.rect.insetBy(dx: 8, dy: 6) }

    override func parried() {
        super.parried()
        stagger = 1.6
        state = .recover
        t = 2.0
    }

    override func update(_ dt: CGFloat, scene s: GameScene) {
        guard awake, !dying else { render(); return }
        clock += dt
        let pc = s.player.body.center
        facing = pc.x < body.x ? -1 : 1
        let flap = 1 + 0.25 * sin(clock * (state == .swoop ? 30 : 12))
        for w in wings { w.yScale = flap }

        if introT > 0 {
            introT -= dt
            body.y = homeY + sin(clock * 3) * 10
            render()
            return
        }
        switch state {
        case .hover:
            let tx = pc.x + sin(clock * 0.8) * 120
            let ty = homeY + sin(clock * 2) * 14
            body.x += (tx - body.x) * min(1, dt * 1.2)
            body.y += (ty - body.y) * min(1, dt * 2)
            t -= dt
            if t <= 0 { chooseNext() }
        case .swoopWindup:
            t -= dt
            body.y += 40 * dt
            if t <= 0 {
                state = .swoop
                target = CGPoint(x: pc.x, y: pc.y)
                t = 1.3
            }
        case .swoop:
            let c = body.center
            let dx = target.x - c.x, dy = target.y - c.y
            let d = max(1, hypot(dx, dy))
            let step = min(d, (phase2 ? 540 : 440) * dt)
            body.x += dx / d * step
            body.y += dy / d * step
            t -= dt
            if d < 8 || t <= 0 { state = .recover; t = 0.9 }
        case .recover:
            if stagger > 0 {
                stagger -= dt
                body.y = max(body.y - 60 * dt, 70)
            } else {
                body.y += (homeY - body.y) * min(1, dt * 2.5)
                t -= dt
                if t <= 0 { state = .hover; t = phase2 ? 0.9 : 1.4 }
            }
        case .volley:
            t -= dt
            if t <= 0 {
                let origin = CGPoint(x: body.x + facing * 16, y: body.y + 16)
                s.fireSpread(from: origin, spreads: phase2 ? [-0.3, -0.1, 0.1, 0.3] : [-0.2, 0, 0.2],
                             speed: 210, color: 0xc08aff)
                if phase2 { s.ashRain(count: 4) }
                state = .hover
                t = phase2 ? 1.0 : 1.5
            }
        }
        body.x = min(max(body.x, 160), s.roomSize.width - 60)
        body.y = min(max(body.y, 66), s.roomSize.height - 90)
        render()
        visual.yScale = state == .swoopWindup ? 0.85 : 1
    }

    private func chooseNext() {
        let r = CGFloat.random(in: 0...1)
        if r < (phase2 ? 0.5 : 0.55) {
            state = .swoopWindup
            t = phase2 ? 0.4 : 0.6
        } else {
            state = .volley
            t = 0.45
        }
    }
}

// MARK: - Boss 3: the Forgefather (shielded; parry his shots or his charge to break the shield)

final class Forgefather: BossBase {
    enum State { case idle, walk, lobWindup, chargeWindup, charge, slamWindup, slamming }
    private var state: State = .idle
    private var t: CGFloat = 0.6
    private(set) var shield = true
    private var shieldT: CGFloat = 0
    private let shieldNode = SKShapeNode(ellipseOf: CGSize(width: 96, height: 110))
    private var announced = false

    init(x: CGFloat, y: CGFloat) {
        super.init(name: "THE FORGEFATHER", key: "forgefather", w: 60, h: 84, hp: 32, x: x, y: y)
        visual.addChild(BossBase.box(20, 16, at: CGPoint(x: -14, y: 8), fill: 0x1a1414, stroke: nil, r: 3))
        visual.addChild(BossBase.box(20, 16, at: CGPoint(x: 14, y: 8), fill: 0x1a1414, stroke: nil, r: 3))
        visual.addChild(BossBase.box(62, 56, at: CGPoint(x: 0, y: 42), fill: 0x2e2a30, r: 10))
        visual.addChild(BossBase.box(44, 10, at: CGPoint(x: 0, y: 30), fill: 0x5a4a3a, stroke: nil, r: 3))
        // Anvil head
        let head = CGMutablePath()
        head.move(to: CGPoint(x: -24, y: 70))
        head.addLine(to: CGPoint(x: 30, y: 70))
        head.addLine(to: CGPoint(x: 22, y: 86))
        head.addLine(to: CGPoint(x: -18, y: 86))
        head.closeSubpath()
        visual.addChild(BossBase.shape(head, fill: 0x45404a, stroke: 0x140a0a))
        let eye = BossBase.box(26, 5, at: CGPoint(x: 6, y: 78), fill: 0xffe08a, stroke: nil, r: 2)
        eye.glowWidth = 5
        visual.addChild(eye)
        // Flame crown
        for i in 0..<3 {
            let f = BossBase.orb(5, at: CGPoint(x: CGFloat(i - 1) * 14, y: 92), fill: 0xff8a2a, glow: 6)
            f.run(.repeatForever(.sequence([.scaleY(to: 1.5, duration: 0.2 + Double(i) * 0.05),
                                            .scaleY(to: 1, duration: 0.2)])))
            visual.addChild(f)
        }
        // Hammer arm
        visual.addChild(BossBase.box(10, 34, at: CGPoint(x: 36, y: 40), fill: 0x3a3238, r: 3))
        visual.addChild(BossBase.box(26, 18, at: CGPoint(x: 38, y: 60), fill: 0x5a5560, r: 3))
        visual.addChild(BossBase.orb(8, at: CGPoint(x: 0, y: 48), fill: 0xff6a1a, glow: 8))

        shieldNode.fillColor = SKColor(hex: 0x6ac0ff, alpha: 0.15)
        shieldNode.strokeColor = SKColor(hex: 0x9fe8ff, alpha: 0.9)
        shieldNode.lineWidth = 3
        shieldNode.glowWidth = 6
        shieldNode.position = CGPoint(x: 0, y: 44)
        shieldNode.run(.repeatForever(.sequence([.fadeAlpha(to: 0.6, duration: 0.5), .fadeAlpha(to: 1, duration: 0.5)])))
        node.addChild(shieldNode)
    }

    override var core: CGPoint { CGPoint(x: body.x, y: body.y + 48) }

    override func hit(_ dmg: Int, reflected: Bool) -> Bool {
        if shield {
            if reflected {
                breakShield()
                hp -= 1
                flashHit()
                return true
            }
            return false
        }
        hp -= dmg
        flashHit()
        return true
    }

    override func parried() {
        if state == .charge || state == .chargeWindup {
            breakShield()
        }
        super.parried()
        state = .idle
        t = 1.1
    }

    private func breakShield() {
        guard shield else { return }
        shield = false
        shieldT = phase2 ? 4.5 : 5.5
        shieldNode.isHidden = true
        stagger = 1.0
        state = .idle
        t = 1.0
        body.vx = 0
    }

    override func update(_ dt: CGFloat, scene s: GameScene) {
        guard awake, !dying else { render(); return }
        let px = s.player.body.x
        stagger = max(0, stagger - dt)
        if !shield {
            shieldT -= dt
            if shieldT <= 0 {
                shield = true
                shieldNode.isHidden = false
            }
        }
        if !announced && introT <= 0 {
            announced = true
            s.showBanner("His shield turns blades. Turn his own fire back on him.", duration: 3)
        }
        if introT > 0 {
            introT -= dt
            facing = px < body.x ? -1 : 1
        } else {
            switch state {
            case .idle:
                body.vx = 0
                facing = px < body.x ? -1 : 1
                t -= dt
                if t <= 0 { chooseNext() }
            case .walk:
                facing = px < body.x ? -1 : 1
                body.vx = facing * 80
                t -= dt
                if t <= 0 || abs(px - body.x) < 30 { state = .idle; t = 0.4 }
            case .lobWindup:
                t -= dt
                if t <= 0 {
                    let origin = CGPoint(x: body.x + facing * 30, y: body.y + 62)
                    s.fireSpread(from: origin, spreads: phase2 ? [-0.18, 0.18] : [0], speed: 200,
                                 color: 0xffd27a, radius: 11)
                    state = .idle
                    t = phase2 ? 0.8 : 1.1
                }
            case .chargeWindup:
                t -= dt
                if t <= 0 { state = .charge; t = 1.6 }
            case .charge:
                body.vx = facing * (phase2 ? 470 : 400)
                t -= dt
                if body.hitWallLeft || body.hitWallRight || t <= 0 {
                    if body.hitWallLeft || body.hitWallRight { s.bossHitWall(self) }
                    state = .idle
                    t = 0.9
                    body.vx = 0
                }
            case .slamWindup:
                body.vx = 0
                t -= dt
                if t <= 0 {
                    state = .slamming
                    body.vy = 760
                    body.onGround = false
                    body.vx = max(-320, min(320, (px - body.x) / 1.0))
                }
            case .slamming:
                if body.onGround && body.vy <= 0 {
                    body.vx = 0
                    s.bossLanded(self)
                    state = .idle
                    t = 0.7
                }
            }
        }
        body.vy = max(body.vy - Player.gravity * dt, -1000)
        s.move(&body, dt)
        render()
        switch state {
        case .lobWindup, .chargeWindup, .slamWindup: visual.yScale = 0.88
        case .charge: visual.yScale = 0.95
        case .slamming: visual.yScale = 1.06
        default: visual.yScale = 1
        }
    }

    private func chooseNext() {
        let r = CGFloat.random(in: 0...1)
        let lob: CGFloat = shield ? 0.5 : 0.25
        if r < lob {
            state = .lobWindup
            t = 0.55
        } else if r < lob + 0.25 {
            state = .chargeWindup
            t = 0.65
        } else if phase2 && r < lob + 0.45 {
            state = .slamWindup
            t = 0.4
        } else {
            state = .walk
            t = 1.0
        }
    }
}
