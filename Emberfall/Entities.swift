import SpriteKit

// MARK: - Player

final class Player {
    var body = Body(w: 18, h: 28)
    let node = SKNode()
    let visual = SKNode()
    var facing: CGFloat = 1
    var maxHp = 5
    var hp = 5
    var invuln: CGFloat = 0
    var coyote: CGFloat = 0
    var jumpBuffer: CGFloat = 0
    var airJumps = 0
    var attackTimer: CGFloat = 0
    var attackCooldown: CGFloat = 0
    var swingId = 0
    var lastSafe = CGPoint.zero

    static let runSpeed: CGFloat = 200
    static let gravity: CGFloat = 1500
    static let jumpSpeed: CGFloat = 600
    static let maxFall: CGFloat = 900

    init() {
        node.zPosition = 20
        node.addChild(visual)

        let cloak = SKShapeNode(rectOf: CGSize(width: 18, height: 20), cornerRadius: 6)
        cloak.fillColor = SKColor(hex: 0x3b2f4a)
        cloak.strokeColor = SKColor(hex: 0x1b1424)
        cloak.lineWidth = 1.5
        cloak.position = CGPoint(x: 0, y: 10)
        visual.addChild(cloak)

        let scarf = SKShapeNode(rectOf: CGSize(width: 20, height: 4), cornerRadius: 2)
        scarf.fillColor = SKColor(hex: 0xd9572b)
        scarf.strokeColor = .clear
        scarf.position = CGPoint(x: -1, y: 19)
        visual.addChild(scarf)

        let hood = SKShapeNode(circleOfRadius: 8)
        hood.fillColor = SKColor(hex: 0x4a3b5e)
        hood.strokeColor = SKColor(hex: 0x1b1424)
        hood.lineWidth = 1.5
        hood.position = CGPoint(x: 0, y: 24)
        visual.addChild(hood)

        let eye = SKShapeNode(circleOfRadius: 2.2)
        eye.fillColor = SKColor(hex: 0xffc469)
        eye.strokeColor = .clear
        eye.glowWidth = 2
        eye.position = CGPoint(x: 4, y: 25)
        visual.addChild(eye)

        let lantern = SKShapeNode(circleOfRadius: 3.5)
        lantern.fillColor = SKColor(hex: 0xff9a3c)
        lantern.strokeColor = .clear
        lantern.glowWidth = 5
        lantern.position = CGPoint(x: -9, y: 8)
        lantern.run(.repeatForever(.sequence([
            .fadeAlpha(to: 0.6, duration: 0.5),
            .fadeAlpha(to: 1.0, duration: 0.5),
        ])))
        visual.addChild(lantern)
    }

    /// Hitbox of the current sword swing.
    var attackRect: CGRect {
        let reach: CGFloat = 38
        let x = facing > 0 ? body.x + body.w / 2 - 4 : body.x - body.w / 2 - reach + 4
        return CGRect(x: x, y: body.y - 4, width: reach, height: body.h + 10)
    }

    func render() {
        node.position = CGPoint(x: body.x, y: body.y)
        visual.xScale = facing
        if invuln > 0 {
            node.alpha = (Int(invuln * 20) % 2 == 0) ? 0.35 : 1
        } else {
            node.alpha = 1
        }
        // A little squash/stretch for life.
        if !body.onGround {
            visual.yScale = body.vy > 0 ? 1.08 : 0.96
        } else {
            visual.yScale = abs(body.vx) > 10 ? 1 + 0.04 * sin(CGFloat(CACurrentMediaTime()) * 18) : 1
        }
    }

    func showSlash() {
        let path = CGMutablePath()
        path.addArc(center: .zero, radius: 26, startAngle: -1.1, endAngle: 1.1, clockwise: false)
        let arc = SKShapeNode(path: path)
        arc.strokeColor = SKColor(hex: 0xffb35c)
        arc.lineWidth = 5
        arc.glowWidth = 3
        arc.lineCap = .round
        arc.position = CGPoint(x: 10, y: 14)
        arc.zPosition = 2
        visual.addChild(arc)
        arc.run(.sequence([
            .group([.fadeOut(withDuration: 0.14), .scale(to: 1.25, duration: 0.14)]),
            .removeFromParent(),
        ]))
    }
}

// MARK: - Enemies

final class Enemy {
    enum Kind { case crawler, bat }

    let kind: Kind
    var body: Body
    var hp: Int
    var dir: CGFloat = -1
    var lastSwing = -1
    var dead = false
    var stun: CGFloat = 0
    var phase = CGFloat.random(in: 0...6.28)
    let node = SKNode()
    let visual = SKNode()

    init(kind: Kind, x: CGFloat, y: CGFloat) {
        self.kind = kind
        switch kind {
        case .crawler:
            body = Body(w: 26, h: 18)
            hp = 2
        case .bat:
            body = Body(w: 20, h: 16)
            hp = 1
        }
        body.x = x
        body.y = y
        node.zPosition = 10
        node.addChild(visual)
        buildVisual()
    }

    private func buildVisual() {
        switch kind {
        case .crawler:
            let shell = SKShapeNode(ellipseOf: CGSize(width: 28, height: 18))
            shell.fillColor = SKColor(hex: 0x6e2a1c)
            shell.strokeColor = SKColor(hex: 0x2a0f0a)
            shell.lineWidth = 1.5
            shell.position = CGPoint(x: 0, y: 9)
            visual.addChild(shell)
            for i in 0..<3 {
                let spot = SKShapeNode(circleOfRadius: 2.5)
                spot.fillColor = SKColor(hex: 0xff8a3a)
                spot.strokeColor = .clear
                spot.glowWidth = 2
                spot.position = CGPoint(x: CGFloat(i - 1) * 7, y: 13)
                visual.addChild(spot)
            }
            let eye = SKShapeNode(circleOfRadius: 2)
            eye.fillColor = SKColor(hex: 0xfff0a0)
            eye.strokeColor = .clear
            eye.position = CGPoint(x: 10, y: 8)
            visual.addChild(eye)
        case .bat:
            let core = SKShapeNode(circleOfRadius: 7)
            core.fillColor = SKColor(hex: 0x3a2a44)
            core.strokeColor = SKColor(hex: 0x9a7ab8)
            core.lineWidth = 1
            core.position = CGPoint(x: 0, y: 8)
            visual.addChild(core)
            for side in [-1.0, 1.0] as [CGFloat] {
                let p = CGMutablePath()
                p.move(to: .zero)
                p.addLine(to: CGPoint(x: side * 16, y: 6))
                p.addLine(to: CGPoint(x: side * 12, y: -4))
                p.closeSubpath()
                let wing = SKShapeNode(path: p)
                wing.fillColor = SKColor(hex: 0x5c4470)
                wing.strokeColor = .clear
                wing.position = CGPoint(x: side * 4, y: 9)
                wing.run(.repeatForever(.sequence([
                    .scaleY(to: -0.6, duration: 0.12),
                    .scaleY(to: 1, duration: 0.12),
                ])))
                visual.addChild(wing)
            }
            let eye = SKShapeNode(circleOfRadius: 1.8)
            eye.fillColor = SKColor(hex: 0x9fffe0)
            eye.strokeColor = .clear
            eye.glowWidth = 2
            eye.position = CGPoint(x: 3, y: 9)
            visual.addChild(eye)
        }
    }

    func update(_ dt: CGFloat, scene s: GameScene) {
        let T = GameScene.T
        switch kind {
        case .crawler:
            if stun > 0 {
                stun -= dt
                body.vx *= 0.9
            } else {
                body.vx = dir * 55
            }
            body.vy = max(body.vy - Player.gravity * dt, -Player.maxFall)
            s.move(&body, dt)
            if body.hitWallLeft { dir = 1 } else if body.hitWallRight { dir = -1 }
            if body.onGround && stun <= 0 {
                let aheadX = body.x + dir * (body.w / 2 + 2)
                let col = Int(floor(aheadX / T))
                let row = Int(floor((body.y - 2) / T))
                if !s.isSolid(col, row) || s.tile(col, row + 1) == "^" { dir = -dir }
            }
            visual.xScale = dir
        case .bat:
            phase += dt * 3
            let target = s.player.body.center
            let dx = target.x - body.x
            let dy = target.y - (body.y + body.h / 2)
            let dist = max(1, hypot(dx, dy))
            if stun > 0 {
                stun -= dt
                body.vx *= 0.92
                body.vy *= 0.92
            } else if dist < 230 && s.state == .playing {
                body.vx = dx / dist * 85
                body.vy = dy / dist * 85 + sin(phase) * 40
            } else {
                body.vx = sin(phase * 0.5) * 30
                body.vy = cos(phase) * 30
            }
            s.move(&body, dt)
            visual.xScale = dx < 0 ? -1 : 1
        }
        node.position = CGPoint(x: body.x, y: body.y)
    }

    func hit(fromX: CGFloat) {
        hp -= 1
        stun = 0.25
        body.vx = (body.x < fromX ? -1 : 1) * 200
        if kind == .bat { body.vy = 80 }
        visual.run(.sequence([.fadeAlpha(to: 0.3, duration: 0.05), .fadeAlpha(to: 1, duration: 0.08)]))
    }
}

// MARK: - Projectiles

final class Projectile {
    enum Kind { case fireball, shockwave }

    let kind: Kind
    var pos: CGPoint
    var vel: CGVector
    var size: CGSize
    var life: CGFloat
    var dead = false
    let node = SKNode()

    init(kind: Kind, pos: CGPoint, vel: CGVector) {
        self.kind = kind
        self.pos = pos
        self.vel = vel
        node.zPosition = 15
        switch kind {
        case .fireball:
            size = CGSize(width: 12, height: 12)
            life = 5
            let f = SKShapeNode(circleOfRadius: 7)
            f.fillColor = SKColor(hex: 0xffb14a)
            f.strokeColor = SKColor(hex: 0xff4a1a)
            f.lineWidth = 2
            f.glowWidth = 6
            node.addChild(f)
        case .shockwave:
            size = CGSize(width: 16, height: 26)
            life = 3
            let p = CGMutablePath()
            p.move(to: CGPoint(x: -10, y: -13))
            p.addQuadCurve(to: CGPoint(x: 10, y: -13), control: CGPoint(x: 0, y: 26))
            p.closeSubpath()
            let w = SKShapeNode(path: p)
            w.fillColor = SKColor(hex: 0xff7a2a, alpha: 0.85)
            w.strokeColor = SKColor(hex: 0xffd27a)
            w.lineWidth = 2
            w.glowWidth = 4
            node.addChild(w)
            node.run(.repeatForever(.sequence([
                .scaleY(to: 1.2, duration: 0.08),
                .scaleY(to: 0.9, duration: 0.08),
            ])))
        }
        node.position = pos
    }

    var rect: CGRect {
        CGRect(x: pos.x - size.width / 2, y: pos.y - size.height / 2, width: size.width, height: size.height)
    }
}

// MARK: - Boss: the Molten Warden

final class Boss {
    enum State { case dormant, intro, idle, walk, leapWindup, leaping, volleyWindup, dying }

    var body = Body(w: 54, h: 72)
    var state: State = .dormant
    var t: CGFloat = 0
    let maxHp = 26
    var hp = 26
    var facing: CGFloat = -1
    var lastSwing = -1
    let node = SKNode()
    let visual = SKNode()
    let core = SKShapeNode(circleOfRadius: 10)
    private var enraged = false

    var phase2: Bool { hp <= maxHp / 2 }
    var vulnerable: Bool { state != .dormant && state != .intro && state != .dying }

    init(x: CGFloat, y: CGFloat) {
        body.x = x
        body.y = y
        node.zPosition = 12
        node.addChild(visual)

        let torso = SKShapeNode(rectOf: CGSize(width: 54, height: 52), cornerRadius: 12)
        torso.fillColor = SKColor(hex: 0x3a2a2a)
        torso.strokeColor = SKColor(hex: 0x140a0a)
        torso.lineWidth = 2
        torso.position = CGPoint(x: 0, y: 30)
        visual.addChild(torso)

        for side in [-1.0, 1.0] as [CGFloat] {
            let shoulder = SKShapeNode(circleOfRadius: 13)
            shoulder.fillColor = SKColor(hex: 0x4c3530)
            shoulder.strokeColor = SKColor(hex: 0x140a0a)
            shoulder.lineWidth = 2
            shoulder.position = CGPoint(x: side * 30, y: 48)
            visual.addChild(shoulder)

            let leg = SKShapeNode(rectOf: CGSize(width: 14, height: 12), cornerRadius: 3)
            leg.fillColor = SKColor(hex: 0x2a1e1e)
            leg.strokeColor = .clear
            leg.position = CGPoint(x: side * 14, y: 6)
            visual.addChild(leg)

            let horn = CGMutablePath()
            horn.move(to: CGPoint(x: side * 10, y: 72))
            horn.addLine(to: CGPoint(x: side * 22, y: 90))
            horn.addLine(to: CGPoint(x: side * 16, y: 70))
            horn.closeSubpath()
            let h = SKShapeNode(path: horn)
            h.fillColor = SKColor(hex: 0x1e1414)
            h.strokeColor = SKColor(hex: 0xff7a2a, alpha: 0.6)
            visual.addChild(h)
        }

        let head = SKShapeNode(rectOf: CGSize(width: 34, height: 22), cornerRadius: 6)
        head.fillColor = SKColor(hex: 0x4a3530)
        head.strokeColor = SKColor(hex: 0x140a0a)
        head.lineWidth = 2
        head.position = CGPoint(x: 0, y: 66)
        visual.addChild(head)

        let visor = SKShapeNode(rectOf: CGSize(width: 22, height: 4), cornerRadius: 2)
        visor.fillColor = SKColor(hex: 0xffd27a)
        visor.strokeColor = .clear
        visor.glowWidth = 4
        visor.position = CGPoint(x: 5, y: 67)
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

        core.fillColor = SKColor(hex: 0xff6a1a)
        core.strokeColor = SKColor(hex: 0xffd27a)
        core.lineWidth = 2
        core.glowWidth = 6
        core.position = CGPoint(x: 0, y: 34)
        visual.addChild(core)
        core.run(.repeatForever(.sequence([.scale(to: 1.15, duration: 0.4), .scale(to: 1, duration: 0.4)])))
    }

    func wake() {
        state = .intro
        t = 1.4
    }

    func update(_ dt: CGFloat, scene s: GameScene) {
        let px = s.player.body.x
        switch state {
        case .dormant:
            render()
            return
        case .dying:
            t -= dt
            render()
            return
        case .intro:
            t -= dt
            facing = px < body.x ? -1 : 1
            if t <= 0 { state = .idle; t = 0.4 }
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
                let air: CGFloat = 1.1
                body.vx = max(-360, min(360, (px - body.x) / air))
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
                s.bossVolley(self)
                state = .idle
                t = phase2 ? 0.55 : 0.9
            }
        }

        if phase2 && !enraged {
            enraged = true
            core.fillColor = SKColor(hex: 0xfff0b0)
            core.glowWidth = 12
            s.showBanner("The Warden's core ignites!", duration: 2)
        }

        body.vy = max(body.vy - Player.gravity * dt, -1000)
        s.move(&body, dt)
        render()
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

    func render() {
        node.position = CGPoint(x: body.x, y: body.y)
        visual.xScale = facing
        switch state {
        case .leapWindup, .volleyWindup:
            visual.yScale = 0.86
        case .leaping:
            visual.yScale = 1.08
        default:
            visual.yScale = 1
        }
    }

    func hit() {
        hp -= 1
        visual.run(.sequence([.fadeAlpha(to: 0.35, duration: 0.04), .fadeAlpha(to: 1, duration: 0.08)]))
    }
}
