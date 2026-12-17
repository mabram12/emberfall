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
    var dashTimer: CGFloat = 0
    var dashCooldown: CGFloat = 0
    var airDashUsed = false
    var parryTimer: CGFloat = 0
    var parryCooldown: CGFloat = 0
    let parryRing = SKShapeNode(circleOfRadius: 24)

    var isDashing: Bool { dashTimer > 0 }
    static let dashSpeed: CGFloat = 560
    static let dashTime: CGFloat = 0.17
    static let parryWindow: CGFloat = 0.22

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

        parryRing.strokeColor = SKColor(hex: 0x9fe8ff)
        parryRing.fillColor = SKColor(hex: 0x9fe8ff, alpha: 0.12)
        parryRing.lineWidth = 3
        parryRing.glowWidth = 4
        parryRing.position = CGPoint(x: 0, y: 14)
        parryRing.alpha = 0
        node.addChild(parryRing)
    }

    func showParryStance() {
        parryRing.removeAllActions()
        parryRing.setScale(0.7)
        parryRing.alpha = 1
        parryRing.run(.group([.scale(to: 1.1, duration: Double(Player.parryWindow)),
                              .sequence([.wait(forDuration: Double(Player.parryWindow)), .fadeOut(withDuration: 0.1)])]))
    }

    func showDashTrail() {
        guard let parent = node.parent else { return }
        let ghost = SKShapeNode(rectOf: CGSize(width: 18, height: 26), cornerRadius: 6)
        ghost.fillColor = SKColor(hex: 0xff9a4a, alpha: 0.45)
        ghost.strokeColor = .clear
        ghost.position = CGPoint(x: body.x, y: body.y + 13)
        ghost.zPosition = 19
        parent.addChild(ghost)
        ghost.run(.sequence([.fadeOut(withDuration: 0.2), .removeFromParent()]))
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
        if isDashing {
            node.alpha = 1
            visual.yScale = 0.8
            return
        }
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
    var reflected = false
    let origin: CGPoint
    let node = SKNode()
    private var ball: SKShapeNode?

    init(kind: Kind, pos: CGPoint, vel: CGVector, color: UInt32 = 0xffb14a, radius: CGFloat = 7) {
        self.kind = kind
        self.pos = pos
        self.vel = vel
        self.origin = pos
        node.zPosition = 15
        switch kind {
        case .fireball:
            size = CGSize(width: radius * 1.7, height: radius * 1.7)
            life = 6
            let f = SKShapeNode(circleOfRadius: radius)
            f.fillColor = SKColor(hex: color)
            f.strokeColor = SKColor(hex: 0xff4a1a)
            f.lineWidth = 2
            f.glowWidth = 6
            node.addChild(f)
            ball = f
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

    /// Sends the shot back toward `target`, now harmful to enemies instead of the player.
    func reflect(toward target: CGPoint) {
        reflected = true
        life = 4
        let dx = target.x - pos.x, dy = target.y - pos.y
        let d = max(1, hypot(dx, dy))
        vel = CGVector(dx: dx / d * 420, dy: dy / d * 420)
        ball?.fillColor = SKColor(hex: 0x9fe8ff)
        ball?.strokeColor = SKColor(hex: 0xffffff)
    }

    var rect: CGRect {
        CGRect(x: pos.x - size.width / 2, y: pos.y - size.height / 2, width: size.width, height: size.height)
    }
}

// MARK: - Sentinel turret

final class Turret {
    let pos: CGPoint
    let node = SKNode()
    var timer: CGFloat = 1.2
    var alive = true

    init(pos: CGPoint) {
        self.pos = pos
        node.position = pos
        node.zPosition = 9
        let housing = SKShapeNode(rectOf: CGSize(width: 26, height: 26), cornerRadius: 5)
        housing.fillColor = SKColor(hex: 0x3a3440)
        housing.strokeColor = SKColor(hex: 0x14101a)
        housing.lineWidth = 2
        node.addChild(housing)
        let eye = SKShapeNode(circleOfRadius: 6)
        eye.fillColor = SKColor(hex: 0xff5a2a)
        eye.strokeColor = SKColor(hex: 0xffd27a)
        eye.glowWidth = 5
        eye.run(.repeatForever(.sequence([.fadeAlpha(to: 0.5, duration: 0.6), .fadeAlpha(to: 1, duration: 0.6)])))
        node.addChild(eye)
    }

    var rect: CGRect { CGRect(x: pos.x - 13, y: pos.y - 13, width: 26, height: 26) }
}
