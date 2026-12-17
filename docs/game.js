// Emberfall for the web. A port of the SpriteKit game to an HTML5 canvas.
// World coordinates are y-up (like SpriteKit); the renderer flips them.
import { ROOMS, ROOM_LIST, START } from "./rooms.js";

const T = 32;
const VIEW_H = 416;
const FONT = "'Avenir Next', 'Avenir', 'Segoe UI', system-ui, -apple-system, sans-serif";

// ---------------------------------------------------------------- helpers

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hypot = Math.hypot;
const col = (hex, a = 1) =>
  `rgba(${(hex >> 16) & 255},${(hex >> 8) & 255},${hex & 255},${a})`;

function rectsIntersect(a, b) {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}
function rectContains(r, p) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}
function inset(r, dx, dy) {
  return { x: r.x + dx, y: r.y + dy, w: r.w - 2 * dx, h: r.h - 2 * dy };
}

let vibrateOK = typeof navigator !== "undefined" && "vibrate" in navigator;
function haptic(intensity = 1) {
  if (vibrateOK) {
    try { navigator.vibrate(Math.round(8 + 14 * intensity)); } catch { vibrateOK = false; }
  }
}

// ---------------------------------------------------------------- save data

const store = (() => {
  let ls = null;
  try { ls = window.localStorage; ls.setItem("ef.test", "1"); ls.removeItem("ef.test"); } catch { ls = null; }
  const mem = {};
  return {
    get: (k) => (ls ? ls.getItem(k) : mem[k] ?? null),
    set: (k, v) => (ls ? ls.setItem(k, String(v)) : (mem[k] = String(v))),
    del: (k) => (ls ? ls.removeItem(k) : delete mem[k]),
    keys: () => (ls ? Object.keys(ls) : Object.keys(mem)),
  };
})();

const Save = {
  bool: (k) => store.get(k) === "true",
  setBool: (k, v) => store.set(k, v ? "true" : "false"),
  get hasSave() { return this.bool("ef.hasSave"); },
  set hasSave(v) { this.setBool("ef.hasSave", v); },
  get hasUpdraft() { return this.bool("ef.updraft"); },
  set hasUpdraft(v) { this.setBool("ef.updraft", v); },
  get hasDash() { return this.bool("ef.dash"); },
  set hasDash(v) { this.setBool("ef.dash", v); },
  get hasParry() { return this.bool("ef.parry"); },
  set hasParry(v) { this.setBool("ef.parry", v); },
  isDefeated(b) { return this.bool("ef.defeated." + b); },
  setDefeated(b) { this.setBool("ef.defeated." + b, true); },
  isDoorOpen(r) { return this.bool("ef.door." + r); },
  setDoorOpen(r) { this.setBool("ef.door." + r, true); },
  get saveRoom() { return store.get("ef.room") ?? START.room; },
  set saveRoom(v) { store.set("ef.room", v); },
  get saveCol() { const v = store.get("ef.col"); return v == null ? START.col : +v; },
  set saveCol(v) { store.set("ef.col", v); },
  get saveRow() { const v = store.get("ef.row"); return v == null ? START.row : +v; },
  set saveRow(v) { store.set("ef.row", v); },
  get bestTime() { return +(store.get("ef.best") ?? 0); },
  set bestTime(v) { store.set("ef.best", v); },
  resetProgress() {
    for (const k of store.keys()) if (k.startsWith("ef.") && k !== "ef.best") store.del(k);
  },
};

// ---------------------------------------------------------------- physics body

class Body {
  constructor(w, h) {
    this.x = 0; this.y = 0; this.w = w; this.h = h;
    this.vx = 0; this.vy = 0;
    this.onGround = false; this.hitWallLeft = false; this.hitWallRight = false; this.hitCeiling = false;
  }
  get rect() { return { x: this.x - this.w / 2, y: this.y, w: this.w, h: this.h }; }
  get center() { return { x: this.x, y: this.y + this.h / 2 }; }
}

// ---------------------------------------------------------------- canvas drawing helpers (y-up local space)

let ctx; // set at boot
let now = 0; // seconds, for idle animations

function pathRRect(cx, cy, w, h, r) {
  const x = cx - w / 2, y = cy - h / 2;
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
function paint(fill, stroke, lw = 2) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function rrect(cx, cy, w, h, r, fill, stroke, lw) { pathRRect(cx, cy, w, h, r); paint(fill, stroke, lw); }
function circle(x, y, r, fill, stroke, lw) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); paint(fill, stroke, lw);
}
function ellipse(x, y, w, h, fill, stroke, lw) {
  ctx.beginPath(); ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2); paint(fill, stroke, lw);
}
function poly(pts, fill, stroke, lw) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  paint(fill, stroke, lw);
}
/** Cheap glow: a soft halo behind a circle. */
function glowOrb(x, y, r, hex, glow, alpha = 1) {
  if (glow > 0) {
    const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r + glow * 1.6);
    g.addColorStop(0, col(hex, 0.55 * alpha));
    g.addColorStop(1, col(hex, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r + glow * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  circle(x, y, r, col(hex, alpha));
}
const pulse = (period, lo, hi, offset = 0) =>
  lo + (hi - lo) * (0.5 - 0.5 * Math.cos(((now + offset) / period) * Math.PI * 2));

// ---------------------------------------------------------------- player

const P = { dashSpeed: 560, dashTime: 0.17, parryWindow: 0.22, runSpeed: 200, gravity: 1500, jumpSpeed: 600, maxFall: 900 };

class Player {
  constructor() {
    this.body = new Body(18, 28);
    this.facing = 1; this.maxHp = 5; this.hp = 5;
    this.invuln = 0; this.coyote = 0; this.jumpBuffer = 0; this.airJumps = 0;
    this.attackTimer = 0; this.attackCooldown = 0; this.swingId = 0;
    this.lastSafe = { x: 0, y: 0 };
    this.dashTimer = 0; this.dashCooldown = 0; this.airDashUsed = false;
    this.parryTimer = 0; this.parryCooldown = 0;
    this.slashT = 99; this.parryRingT = 99;
    this.alpha = 1; this.yScale = 1;
    this.hidden = false;
  }
  get isDashing() { return this.dashTimer > 0; }
  get attackRect() {
    const reach = 38, b = this.body;
    const x = this.facing > 0 ? b.x + b.w / 2 - 4 : b.x - b.w / 2 - reach + 4;
    return { x, y: b.y - 4, w: reach, h: b.h + 10 };
  }
  updateLook() {
    const b = this.body;
    if (this.isDashing) { this.alpha = 1; this.yScale = 0.8; return; }
    this.alpha = this.invuln > 0 ? (Math.floor(this.invuln * 20) % 2 === 0 ? 0.35 : 1) : 1;
    if (!b.onGround) this.yScale = b.vy > 0 ? 1.08 : 0.96;
    else this.yScale = Math.abs(b.vx) > 10 ? 1 + 0.04 * Math.sin(now * 18) : 1;
  }
  draw(dt) {
    if (this.hidden) return;
    this.slashT += dt; this.parryRingT += dt;
    const b = this.body;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.globalAlpha = this.alpha;
    ctx.save();
    ctx.scale(this.facing, this.yScale);
    rrect(0, 10, 18, 20, 6, col(0x3b2f4a), col(0x1b1424), 1.5);
    rrect(-1, 19, 20, 4, 2, col(0xd9572b));
    circle(0, 24, 8, col(0x4a3b5e), col(0x1b1424), 1.5);
    glowOrb(4, 25, 2.2, 0xffc469, 2);
    glowOrb(-9, 8, 3.5, 0xff9a3c, 5, pulse(1, 1, 0.6));
    // Sword slash
    if (this.slashT < 0.14) {
      const k = this.slashT / 0.14;
      ctx.save();
      ctx.translate(10, 14);
      ctx.scale(1 + 0.25 * k, 1 + 0.25 * k);
      ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(0, 0, 26, -1.1, 1.1, false);
      ctx.strokeStyle = col(0xffb35c, 0.35 * (1 - k)); ctx.lineWidth = 11; ctx.stroke();
      ctx.strokeStyle = col(0xffb35c, 1 - k); ctx.lineWidth = 5; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    // Parry ring
    const pw = P.parryWindow;
    if (this.parryRingT < pw + 0.1) {
      const t = this.parryRingT;
      const s = 0.7 + 0.4 * Math.min(1, t / pw);
      const a = t < pw ? 1 : 1 - (t - pw) / 0.1;
      ctx.globalAlpha = this.alpha * a;
      ctx.beginPath(); ctx.arc(0, 14, 24 * s, 0, Math.PI * 2);
      ctx.fillStyle = col(0x9fe8ff, 0.12); ctx.fill();
      ctx.strokeStyle = col(0x9fe8ff, 0.35); ctx.lineWidth = 9; ctx.stroke();
      ctx.strokeStyle = col(0x9fe8ff); ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- enemies

class Enemy {
  constructor(kind, x, y) {
    this.kind = kind;
    this.body = kind === "crawler" ? new Body(26, 18) : new Body(20, 16);
    this.hp = kind === "crawler" ? 2 : 1;
    this.body.x = x; this.body.y = y;
    this.dir = -1; this.lastSwing = -1; this.dead = false; this.stun = 0;
    this.phase = rand(0, 6.28); this.look = 1; this.flashT = 99;
  }
  update(dt, g) {
    const b = this.body;
    if (this.kind === "crawler") {
      if (this.stun > 0) { this.stun -= dt; b.vx *= 0.9; } else b.vx = this.dir * 55;
      b.vy = Math.max(b.vy - P.gravity * dt, -P.maxFall);
      g.move(b, dt);
      if (b.hitWallLeft) this.dir = 1; else if (b.hitWallRight) this.dir = -1;
      if (b.onGround && this.stun <= 0) {
        const aheadX = b.x + this.dir * (b.w / 2 + 2);
        const c = Math.floor(aheadX / T), r = Math.floor((b.y - 2) / T);
        if (!g.isSolid(c, r) || g.tile(c, r + 1) === "^") this.dir = -this.dir;
      }
      this.look = this.dir;
    } else {
      this.phase += dt * 3;
      const target = g.player.body.center;
      const dx = target.x - b.x, dy = target.y - (b.y + b.h / 2);
      const dist = Math.max(1, hypot(dx, dy));
      if (this.stun > 0) { this.stun -= dt; b.vx *= 0.92; b.vy *= 0.92; }
      else if (dist < 230 && g.state === "playing") {
        b.vx = (dx / dist) * 85; b.vy = (dy / dist) * 85 + Math.sin(this.phase) * 40;
      } else { b.vx = Math.sin(this.phase * 0.5) * 30; b.vy = Math.cos(this.phase) * 30; }
      g.move(b, dt);
      this.look = dx < 0 ? -1 : 1;
    }
  }
  hit(fromX) {
    this.hp -= 1; this.stun = 0.25;
    this.body.vx = (this.body.x < fromX ? -1 : 1) * 200;
    if (this.kind === "bat") this.body.vy = 80;
    this.flashT = 0;
  }
  draw(dt) {
    this.flashT += dt;
    const b = this.body;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(this.look, 1);
    if (this.flashT < 0.13) ctx.globalAlpha = this.flashT < 0.05 ? 1 - 0.7 * (this.flashT / 0.05) : 0.3 + 0.7 * ((this.flashT - 0.05) / 0.08);
    if (this.kind === "crawler") {
      ellipse(0, 9, 28, 18, col(0x6e2a1c), col(0x2a0f0a), 1.5);
      for (let i = 0; i < 3; i++) glowOrb((i - 1) * 7, 13, 2.5, 0xff8a3a, 2);
      circle(10, 8, 2, col(0xfff0a0));
    } else {
      const ws = 0.2 + 0.8 * Math.cos(((now + this.phase) / 0.24) * Math.PI * 2);
      for (const side of [-1, 1]) {
        ctx.save(); ctx.translate(side * 4, 9); ctx.scale(1, ws);
        poly([[0, 0], [side * 16, 6], [side * 12, -4]], col(0x5c4470));
        ctx.restore();
      }
      circle(0, 8, 7, col(0x3a2a44), col(0x9a7ab8), 1);
      glowOrb(3, 9, 1.8, 0x9fffe0, 2);
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------- projectiles & turrets

class Projectile {
  constructor(kind, pos, vel, color = 0xffb14a, radius = 7) {
    this.kind = kind; this.pos = { ...pos }; this.vel = { ...vel }; this.origin = { ...pos };
    this.dead = false; this.reflected = false; this.color = color; this.radius = radius;
    if (kind === "fireball") { this.size = { w: radius * 1.7, h: radius * 1.7 }; this.life = 6; }
    else { this.size = { w: 16, h: 26 }; this.life = 3; }
  }
  reflect(target) {
    this.reflected = true; this.life = 4;
    const dx = target.x - this.pos.x, dy = target.y - this.pos.y;
    const d = Math.max(1, hypot(dx, dy));
    this.vel = { x: (dx / d) * 420, y: (dy / d) * 420 };
  }
  get rect() {
    return { x: this.pos.x - this.size.w / 2, y: this.pos.y - this.size.h / 2, w: this.size.w, h: this.size.h };
  }
  draw() {
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    if (this.kind === "fireball") {
      const fill = this.reflected ? 0x9fe8ff : this.color;
      glowOrb(0, 0, this.radius, fill, 6);
      circle(0, 0, this.radius, null, this.reflected ? "#fff" : col(0xff4a1a), 2);
    } else {
      ctx.scale(1, Math.floor(now / 0.08) % 2 === 0 ? 1.2 : 0.9);
      ctx.beginPath();
      ctx.moveTo(-10, -13); ctx.quadraticCurveTo(0, 26, 10, -13); ctx.closePath();
      ctx.strokeStyle = col(0xff7a2a, 0.3); ctx.lineWidth = 8; ctx.stroke();
      paint(col(0xff7a2a, 0.85), col(0xffd27a), 2);
    }
    ctx.restore();
  }
}

class Turret {
  constructor(pos) { this.pos = pos; this.timer = 1.2; this.alive = true; this.fade = 1; }
  get rect() { return { x: this.pos.x - 13, y: this.pos.y - 13, w: 26, h: 26 }; }
  draw(dt) {
    if (!this.alive) this.fade -= dt / 0.25;
    if (this.fade <= 0) return;
    ctx.save(); ctx.globalAlpha = Math.max(0, this.fade);
    rrect(this.pos.x, this.pos.y, 26, 26, 5, col(0x3a3440), col(0x14101a), 2);
    const a = pulse(1.2, 1, 0.5);
    glowOrb(this.pos.x, this.pos.y, 6, 0xff5a2a, 5, a);
    circle(this.pos.x, this.pos.y, 6, null, col(0xffd27a, a), 2);
    ctx.restore();
  }
}

// ---------------------------------------------------------------- bosses

class BossBase {
  constructor(name, key, w, h, hp, x, y) {
    this.name = name; this.key = key;
    this.body = new Body(w, h); this.body.x = x; this.body.y = y;
    this.maxHp = hp; this.hp = hp;
    this.facing = -1; this.lastSwing = -1; this.awake = false; this.introT = 0;
    this.dying = false; this.deathT = 0; this.stagger = 0; this.flashT = 99; this.yScale = 1;
  }
  get phase2() { return this.hp <= Math.floor(this.maxHp / 2); }
  get vulnerable() { return this.awake && this.introT <= 0 && !this.dying; }
  get contactRect() { return inset(this.body.rect, 6, 4); }
  get core() { return this.body.center; }
  wake() { this.awake = true; this.introT = 1.4; }
  update() {}
  hit(dmg) { this.hp -= dmg; this.flashT = 0; return true; }
  parried() { this.stagger = 0.9; this.body.vx = 0; }
  draw(dt) {
    this.flashT += dt;
    const b = this.body;
    let alpha = 1;
    if (this.flashT < 0.12) alpha = this.flashT < 0.04 ? 1 - 0.65 * (this.flashT / 0.04) : 0.35 + 0.65 * ((this.flashT - 0.04) / 0.08);
    if (this.dying && this.deathT > 1.5) alpha *= Math.max(0, 1 - (this.deathT - 1.5) / 0.4);
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.globalAlpha = alpha;
    ctx.save();
    ctx.rotate(this.stagger > 0 ? 0.12 * Math.sin(now * 30) : 0);
    ctx.scale(this.facing, this.yScale);
    this.drawVisual();
    ctx.restore();
    this.drawExtra?.();
    ctx.restore();
  }
}

const BOX_STROKE = col(0x140a0a);

class Warden extends BossBase {
  constructor(x, y) {
    super("THE MOLTEN WARDEN", "warden", 54, 72, 26, x, y);
    this.state = "idle"; this.t = 0.4; this.enraged = false;
  }
  parried() { super.parried(); this.state = "idle"; this.t = 1.0; }
  update(dt, g) {
    if (!this.awake || this.dying) return;
    const b = this.body, px = g.player.body.x;
    this.stagger = Math.max(0, this.stagger - dt);
    if (this.introT > 0) {
      this.introT -= dt;
      this.facing = px < b.x ? -1 : 1;
    } else {
      switch (this.state) {
        case "idle":
          b.vx = 0; this.facing = px < b.x ? -1 : 1;
          this.t -= dt; if (this.t <= 0) this.chooseNext();
          break;
        case "walk":
          this.facing = px < b.x ? -1 : 1;
          b.vx = this.facing * (this.phase2 ? 150 : 95);
          this.t -= dt;
          if (this.t <= 0 || Math.abs(px - b.x) < 24) { this.state = "idle"; this.t = this.phase2 ? 0.25 : 0.45; }
          break;
        case "leapWindup":
          b.vx = 0; this.t -= dt;
          if (this.t <= 0) {
            this.state = "leaping"; b.vy = 820; b.onGround = false;
            b.vx = clamp((px - b.x) / 1.1, -360, 360);
          }
          break;
        case "leaping":
          if (b.onGround && b.vy <= 0) {
            b.vx = 0; g.bossLanded(this); this.state = "idle"; this.t = this.phase2 ? 0.45 : 0.8;
          }
          break;
        case "volleyWindup":
          b.vx = 0; this.t -= dt;
          if (this.t <= 0) {
            const spreads = this.hp <= Math.floor(this.maxHp / 4) ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.25, 0, 0.25];
            g.fireSpread({ x: b.x + this.facing * 20, y: b.y + 50 }, spreads, 230);
            this.state = "idle"; this.t = this.phase2 ? 0.55 : 0.9;
          }
          break;
      }
    }
    if (this.phase2 && !this.enraged) {
      this.enraged = true;
      g.showBanner("The Warden's core ignites!", 2);
    }
    b.vy = Math.max(b.vy - P.gravity * dt, -1000);
    g.move(b, dt);
    this.yScale = this.state === "leapWindup" || this.state === "volleyWindup" ? 0.86 : this.state === "leaping" ? 1.08 : 1;
  }
  chooseNext() {
    const r = Math.random();
    if (this.phase2 && r < 0.35) { this.state = "volleyWindup"; this.t = 0.5; }
    else if (r < (this.phase2 ? 0.7 : 0.55)) { this.state = "leapWindup"; this.t = this.phase2 ? 0.32 : 0.5; }
    else { this.state = "walk"; this.t = 1.2; }
  }
  drawVisual() {
    rrect(0, 30, 54, 52, 12, col(0x3a2a2a), BOX_STROKE, 2);
    for (const s of [-1, 1]) {
      circle(s * 30, 48, 13, col(0x4c3530), BOX_STROKE, 2);
      rrect(s * 14, 6, 14, 12, 3, col(0x2a1e1e));
      poly([[s * 10, 72], [s * 22, 90], [s * 16, 70]], col(0x1e1414), col(0xff7a2a), 2);
    }
    rrect(0, 66, 34, 22, 6, col(0x4a3530), BOX_STROKE, 2);
    ctx.save(); ctx.shadowColor = col(0xffd27a); ctx.shadowBlur = 8;
    rrect(5, 67, 22, 4, 2, col(0xffd27a));
    ctx.restore();
    ctx.beginPath();
    ctx.moveTo(-20, 14); ctx.lineTo(-8, 26); ctx.lineTo(-14, 40);
    ctx.moveTo(18, 12); ctx.lineTo(10, 28); ctx.lineTo(20, 44);
    ctx.lineJoin = "round";
    ctx.strokeStyle = col(0xff6a1a, 0.35); ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = col(0xff6a1a); ctx.lineWidth = 2; ctx.stroke();
    const s = pulse(0.8, 1, 1.15);
    const fill = this.enraged ? 0xfff0b0 : 0xff6a1a;
    glowOrb(0, 34, 10 * s, fill, this.enraged ? 12 : 6);
    circle(0, 34, 10 * s, null, col(0xffd27a), 2);
  }
}

class Matron extends BossBase {
  constructor(x, y) {
    super("THE GLOOMWING MATRON", "matron", 60, 40, 28, x, y);
    this.homeY = y; this.state = "hover"; this.t = 1.2; this.target = { x: 0, y: 0 }; this.clock = 0; this.flap = 1;
  }
  get contactRect() { return inset(this.body.rect, 8, 6); }
  parried() { super.parried(); this.stagger = 1.6; this.state = "recover"; this.t = 2.0; }
  update(dt, g) {
    if (!this.awake || this.dying) return;
    const b = this.body;
    this.clock += dt;
    const pc = g.player.body.center;
    this.facing = pc.x < b.x ? -1 : 1;
    this.flap = 1 + 0.25 * Math.sin(this.clock * (this.state === "swoop" ? 30 : 12));
    if (this.introT > 0) {
      this.introT -= dt;
      b.y = this.homeY + Math.sin(this.clock * 3) * 10;
      return;
    }
    switch (this.state) {
      case "hover": {
        const tx = pc.x + Math.sin(this.clock * 0.8) * 120;
        const ty = this.homeY + Math.sin(this.clock * 2) * 14;
        b.x += (tx - b.x) * Math.min(1, dt * 1.2);
        b.y += (ty - b.y) * Math.min(1, dt * 2);
        this.t -= dt; if (this.t <= 0) this.chooseNext();
        break;
      }
      case "swoopWindup":
        this.t -= dt; b.y += 40 * dt;
        if (this.t <= 0) { this.state = "swoop"; this.target = { x: pc.x, y: pc.y }; this.t = 1.3; }
        break;
      case "swoop": {
        const c = b.center;
        const dx = this.target.x - c.x, dy = this.target.y - c.y;
        const d = Math.max(1, hypot(dx, dy));
        const step = Math.min(d, (this.phase2 ? 540 : 440) * dt);
        b.x += (dx / d) * step; b.y += (dy / d) * step;
        this.t -= dt;
        if (d < 8 || this.t <= 0) { this.state = "recover"; this.t = 0.9; }
        break;
      }
      case "recover":
        if (this.stagger > 0) {
          this.stagger -= dt;
          b.y = Math.max(b.y - 60 * dt, 70);
        } else {
          b.y += (this.homeY - b.y) * Math.min(1, dt * 2.5);
          this.t -= dt;
          if (this.t <= 0) { this.state = "hover"; this.t = this.phase2 ? 0.9 : 1.4; }
        }
        break;
      case "volley":
        this.t -= dt;
        if (this.t <= 0) {
          g.fireSpread({ x: b.x + this.facing * 16, y: b.y + 16 }, this.phase2 ? [-0.3, -0.1, 0.1, 0.3] : [-0.2, 0, 0.2], 210, 0xc08aff);
          if (this.phase2) g.ashRain(4);
          this.state = "hover"; this.t = this.phase2 ? 1.0 : 1.5;
        }
        break;
    }
    b.x = clamp(b.x, 160, g.roomW - 60);
    b.y = clamp(b.y, 66, g.roomH - 90);
    this.yScale = this.state === "swoopWindup" ? 0.85 : 1;
  }
  chooseNext() {
    if (Math.random() < (this.phase2 ? 0.5 : 0.55)) { this.state = "swoopWindup"; this.t = this.phase2 ? 0.4 : 0.6; }
    else { this.state = "volley"; this.t = 0.45; }
  }
  drawVisual() {
    for (const s of [-1, 1]) {
      ctx.save(); ctx.translate(s * 8, 24); ctx.scale(1, this.flap);
      poly([[0, 0], [s * 58, 26], [s * 50, 4], [s * 62, -8], [s * 30, -12]], col(0x4a2f66), col(0xb48ae0), 2);
      ctx.restore();
    }
    ellipse(0, 20, 46, 36, col(0x2c1e3c), col(0x0c0814), 2);
    poly([[8, 34], [26, 50], [18, 32]], col(0x8a5ab8));
    glowOrb(14, 24, 4, 0x9fffe0, 5);
    glowOrb(5, 25, 3, 0x9fffe0, 4);
    poly([[20, 20], [34, 14], [20, 14]], col(0xd8c3a5));
  }
}

class Forgefather extends BossBase {
  constructor(x, y) {
    super("THE FORGEFATHER", "forgefather", 60, 84, 32, x, y);
    this.state = "idle"; this.t = 0.6; this.shield = true; this.shieldT = 0; this.announced = false;
  }
  get core() { return { x: this.body.x, y: this.body.y + 48 }; }
  hit(dmg, reflected) {
    if (this.shield) {
      if (reflected) { this.breakShield(); this.hp -= 1; this.flashT = 0; return true; }
      return false;
    }
    this.hp -= dmg; this.flashT = 0; return true;
  }
  parried() {
    if (this.state === "charge" || this.state === "chargeWindup") this.breakShield();
    super.parried();
    this.state = "idle"; this.t = 1.1;
  }
  breakShield() {
    if (!this.shield) return;
    this.shield = false; this.shieldT = this.phase2 ? 4.5 : 5.5;
    this.stagger = 1.0; this.state = "idle"; this.t = 1.0; this.body.vx = 0;
  }
  update(dt, g) {
    if (!this.awake || this.dying) return;
    const b = this.body, px = g.player.body.x;
    this.stagger = Math.max(0, this.stagger - dt);
    if (!this.shield) { this.shieldT -= dt; if (this.shieldT <= 0) this.shield = true; }
    if (!this.announced && this.introT <= 0) {
      this.announced = true;
      g.showBanner("His shield turns blades. Turn his own fire back on him.", 3);
    }
    if (this.introT > 0) {
      this.introT -= dt; this.facing = px < b.x ? -1 : 1;
    } else {
      switch (this.state) {
        case "idle":
          b.vx = 0; this.facing = px < b.x ? -1 : 1;
          this.t -= dt; if (this.t <= 0) this.chooseNext();
          break;
        case "walk":
          this.facing = px < b.x ? -1 : 1; b.vx = this.facing * 80;
          this.t -= dt;
          if (this.t <= 0 || Math.abs(px - b.x) < 30) { this.state = "idle"; this.t = 0.4; }
          break;
        case "lobWindup":
          this.t -= dt;
          if (this.t <= 0) {
            g.fireSpread({ x: b.x + this.facing * 30, y: b.y + 62 }, this.phase2 ? [-0.18, 0.18] : [0], 200, 0xffd27a, 11);
            this.state = "idle"; this.t = this.phase2 ? 0.8 : 1.1;
          }
          break;
        case "chargeWindup":
          this.t -= dt; if (this.t <= 0) { this.state = "charge"; this.t = 1.6; }
          break;
        case "charge":
          b.vx = this.facing * (this.phase2 ? 470 : 400);
          this.t -= dt;
          if (b.hitWallLeft || b.hitWallRight || this.t <= 0) {
            if (b.hitWallLeft || b.hitWallRight) g.bossHitWall(this);
            this.state = "idle"; this.t = 0.9; b.vx = 0;
          }
          break;
        case "slamWindup":
          b.vx = 0; this.t -= dt;
          if (this.t <= 0) {
            this.state = "slamming"; b.vy = 760; b.onGround = false;
            b.vx = clamp(px - b.x, -320, 320);
          }
          break;
        case "slamming":
          if (b.onGround && b.vy <= 0) { b.vx = 0; g.bossLanded(this); this.state = "idle"; this.t = 0.7; }
          break;
      }
    }
    b.vy = Math.max(b.vy - P.gravity * dt, -1000);
    g.move(b, dt);
    const s = this.state;
    this.yScale = s === "lobWindup" || s === "chargeWindup" || s === "slamWindup" ? 0.88 : s === "charge" ? 0.95 : s === "slamming" ? 1.06 : 1;
  }
  chooseNext() {
    const r = Math.random();
    const lob = this.shield ? 0.5 : 0.25;
    if (r < lob) { this.state = "lobWindup"; this.t = 0.55; }
    else if (r < lob + 0.25) { this.state = "chargeWindup"; this.t = 0.65; }
    else if (this.phase2 && r < lob + 0.45) { this.state = "slamWindup"; this.t = 0.4; }
    else { this.state = "walk"; this.t = 1.0; }
  }
  drawVisual() {
    rrect(-14, 8, 20, 16, 3, col(0x1a1414));
    rrect(14, 8, 20, 16, 3, col(0x1a1414));
    rrect(0, 42, 62, 56, 10, col(0x2e2a30), BOX_STROKE, 2);
    rrect(0, 30, 44, 10, 3, col(0x5a4a3a));
    poly([[-24, 70], [30, 70], [22, 86], [-18, 86]], col(0x45404a), BOX_STROKE, 2);
    ctx.save(); ctx.shadowColor = col(0xffe08a); ctx.shadowBlur = 8;
    rrect(6, 78, 26, 5, 2, col(0xffe08a));
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const sy = pulse(0.4 + i * 0.05, 1, 1.5);
      ctx.save(); ctx.translate((i - 1) * 14, 92); ctx.scale(1, sy);
      glowOrb(0, 0, 5, 0xff8a2a, 6);
      ctx.restore();
    }
    rrect(36, 40, 10, 34, 3, col(0x3a3238), BOX_STROKE, 2);
    rrect(38, 60, 26, 18, 3, col(0x5a5560), BOX_STROKE, 2);
    glowOrb(0, 48, 8, 0xff6a1a, 8);
  }
  drawExtra() {
    if (!this.shield) return;
    const a = pulse(1, 1, 0.6);
    ctx.save();
    ellipse(0, 44, 96, 110, col(0x6ac0ff, 0.15 * a), null);
    ctx.beginPath(); ctx.ellipse(0, 44, 48, 55, 0, 0, Math.PI * 2);
    ctx.strokeStyle = col(0x9fe8ff, 0.3 * a); ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = col(0x9fe8ff, 0.9 * a); ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
}

// ---------------------------------------------------------------- the game

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.player = new Player();
    this.state = "title";
    this.room = ROOM_LIST[0];
    this.grid = []; this.roomW = 0; this.roomH = 0;
    this.gateClosed = false; this.gateAlpha = 0.12;
    this.doors = []; this.cracks = new Map(); this.shrines = []; this.atShrine = false;
    this.plume = null; this.heals = []; this.pillars = []; this.solidRuns = []; this.lips = [];
    this.spikes = []; this.gates = [];
    this.enemies = []; this.projectiles = []; this.turrets = []; this.boss = null;
    this.particles = []; this.embers = []; this.fx = [];
    this.deadTimer = 0; this.shake = 0; this.hitStop = 0; this.emberTimer = 0;
    this.transitionLock = 0; this.runTime = 0;
    this.cam = { x: 0, y: 0 };
    this.fader = { a: 0, steps: [] };
    this.banner = { text: "", t: 99, dur: 0 };
    this.roomLabel = { text: "", t: 99 };
    this.bossHud = false;
    this.overlay = null;

    // input
    this.input = { moveX: 0, jumpHeld: false, jumpPressed: false, attackPressed: false, dashPressed: false, parryPressed: false };
    this.keys = new Set();
    this.buttonTouches = new Map();
    this.stickTouch = null;
    this.stickOrigin = { x: 0, y: 0 };
    this.stickPos = { base: { x: 0, y: 0 }, knob: { x: 0, y: 0 } };
    this.stickReturning = false;
    this.stickRadius = 46;
    this.usingTouch = false;

    this.insets = { l: 0, r: 0, t: 0, b: 0 };
    this.resize();
    this.loadRoom(Save.saveRoom, Save.saveCol, Save.saveRow);
    this.showTitle();
  }

  // ------------------------------------------------------------ layout

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cw = window.innerWidth, ch = window.innerHeight;
    this.canvas.width = Math.round(cw * dpr);
    this.canvas.height = Math.round(ch * dpr);
    this.canvas.style.width = cw + "px";
    this.canvas.style.height = ch + "px";
    this.dpr = dpr;
    this.scale = ch / VIEW_H;
    this.viewW = Math.round(VIEW_H * cw / ch);
    this.viewH = VIEW_H;
    const probe = document.getElementById("safe");
    if (probe) {
      const cs = getComputedStyle(probe);
      this.insets = {
        l: parseFloat(cs.paddingLeft) / this.scale || 0, r: parseFloat(cs.paddingRight) / this.scale || 0,
        t: parseFloat(cs.paddingTop) / this.scale || 0, b: parseFloat(cs.paddingBottom) / this.scale || 0,
      };
    }
    const halfW = this.viewW / 2, halfH = this.viewH / 2, margin = 60;
    const L = Math.max(0, this.insets.l - 20), R = Math.max(0, this.insets.r - 20);
    this.stickHome = { x: -halfW + margin + 56 + L, y: -halfH + 72 };
    if (!this.stickTouch) this.stickPos = { base: { ...this.stickHome }, knob: { ...this.stickHome } };
    this.buttons = {
      jump: { x: halfW - margin - 14 - R, y: -halfH + 62, r: 36, glyph: "⤒" },
      attack: { x: halfW - margin - 98 - R, y: -halfH + 50, r: 32, glyph: "⚔\uFE0E" },
      dash: { x: halfW - margin - 30 - R, y: -halfH + 146, r: 27, glyph: "➤\uFE0E" },
      parry: { x: halfW - margin - 112 - R, y: -halfH + 128, r: 27, glyph: "◈" },
    };
    if (this.overlay) this.overlay.kind === "title" ? this.showTitle() : this.overlay.kind === "victory" ? this.showVictory(true) : 0;
  }

  // ------------------------------------------------------------ tiles & physics

  tile(c, r) {
    if (r < 0 || r >= this.grid.length || c < 0 || c >= this.grid[r].length) return ".";
    return this.grid[r][c];
  }
  isSolid(c, r) {
    const t = this.tile(c, r);
    if (t === "#" || t === "X" || t === "R") return true;
    if (t === "G") return this.gateClosed;
    return false;
  }
  move(b, dt) {
    b.hitWallLeft = b.hitWallRight = b.hitCeiling = false;
    b.x += b.vx * dt;
    let r = b.rect;
    const r0 = Math.floor(r.y / T), r1 = Math.floor((r.y + r.h - 0.01) / T);
    if (b.vx > 0) {
      const c = Math.floor((r.x + r.w - 0.01) / T);
      for (let row = r0; row <= r1; row++) if (this.isSolid(c, row)) { b.x = c * T - b.w / 2; b.vx = 0; b.hitWallRight = true; break; }
    } else if (b.vx < 0) {
      const c = Math.floor(r.x / T);
      for (let row = r0; row <= r1; row++) if (this.isSolid(c, row)) { b.x = (c + 1) * T + b.w / 2; b.vx = 0; b.hitWallLeft = true; break; }
    }
    b.y += b.vy * dt;
    r = b.rect;
    const c0 = Math.floor(r.x / T), c1 = Math.floor((r.x + r.w - 0.01) / T);
    b.onGround = false;
    if (b.vy <= 0) {
      const row = Math.floor(r.y / T);
      for (let c = c0; c <= c1; c++) if (this.isSolid(c, row)) { b.y = (row + 1) * T; b.vy = 0; b.onGround = true; break; }
    } else {
      const row = Math.floor((r.y + r.h - 0.01) / T);
      for (let c = c0; c <= c1; c++) if (this.isSolid(c, row)) { b.y = row * T - b.h; b.vy = 0; b.hitCeiling = true; break; }
    }
  }
  touchingSpikes(r) {
    const c0 = Math.floor(r.x / T), c1 = Math.floor((r.x + r.w - 0.01) / T);
    const r0 = Math.floor(r.y / T), r1 = Math.floor((r.y + r.h - 0.01) / T);
    for (let row = r0; row <= r1; row++)
      for (let c = c0; c <= c1; c++)
        if (this.tile(c, row) === "^" && rectsIntersect({ x: c * T + 4, y: row * T, w: T - 8, h: T * 0.55 }, r)) return true;
    return false;
  }

  // ------------------------------------------------------------ rooms

  loadRoom(id, colIdx, rowIdx) {
    const def = ROOMS[id];
    if (!def) return;
    this.room = def;
    this.enemies = []; this.projectiles = []; this.turrets = []; this.boss = null;
    this.doors = []; this.cracks = new Map(); this.shrines = []; this.heals = [];
    this.plume = null; this.gateClosed = false; this.gateAlpha = 0.12; this.atShrine = false; this.bossHud = false;
    this.particles = []; this.embers = []; this.fx = [];

    const doorOpen = Save.isDoorOpen(id);
    const rows = def.map, h = rows.length, w = Math.max(...rows.map((s) => s.length));
    this.grid = Array.from({ length: h }, () => Array(w).fill("."));
    this.roomW = w * T; this.roomH = h * T;

    rows.forEach((line, i) => {
      const r = h - 1 - i;
      [...line].forEach((ch, c) => {
        const bx = (c + 0.5) * T, by = r * T;
        switch (ch) {
          case "#": case "^": case "G": case "X":
            this.grid[r][c] = ch; break;
          case "R":
            if (!doorOpen) this.grid[r][c] = ch; break;
          case "e": case "b":
            this.enemies.push(new Enemy(ch === "e" ? "crawler" : "bat", bx, by)); break;
          case "T":
            if (!doorOpen) this.turrets.push(new Turret({ x: bx, y: by + T / 2 })); break;
          case "S":
            this.shrines.push({ pos: { x: bx, y: by }, col: c, row: i }); break;
          case "W":
            if (!Save.hasUpdraft) this.plume = { x: bx, y: by + 12 }; break;
          case "B": case "M": case "K": {
            const b = ch === "M" ? new Matron(bx, by) : ch === "K" ? new Forgefather(bx, by) : new Warden(bx, by);
            if (!Save.isDefeated(b.key)) this.boss = b;
            break;
          }
        }
      });
    });
    this.buildLevelGeometry();

    const p = this.player;
    p.body.x = (colIdx + 0.5) * T;
    p.body.y = (h - 1 - rowIdx) * T;
    p.body.vx = 0; p.body.vy = 0; p.dashTimer = 0;
    p.lastSafe = { x: p.body.x, y: p.body.y };
    p.updateLook();
    this.transitionLock = 0.3;
    this.updateCamera(0, true);
    this.roomLabel = { text: def.name, t: 0 };
  }

  buildLevelGeometry() {
    this.pillars = [];
    for (let x = 40; x < this.roomW; x += rand(160, 260)) this.pillars.push({ x, w: rand(30, 70) });
    this.solidRuns = []; this.lips = []; this.spikes = []; this.gates = [];
    for (let r = 0; r < this.grid.length; r++) {
      const w = this.grid[r].length;
      let c = 0;
      while (c < w) {
        if (this.grid[r][c] === "#") {
          const start = c;
          while (c < w && this.grid[r][c] === "#") c++;
          this.solidRuns.push({ x: start * T, y: r * T, w: (c - start) * T });
          for (let cc = start; cc < c; cc++) if (this.tile(cc, r + 1) !== "#") this.lips.push({ c: cc, r });
        } else {
          const t = this.grid[r][c];
          if (t === "^") this.spikes.push({ c, r });
          else if (t === "G") this.gates.push({ c, r });
          else if (t === "X") this.cracks.set(r * 1000 + c, { c, r });
          else if (t === "R") this.doors.push({ c, r, fade: 1 });
          c++;
        }
      }
    }
  }

  // ------------------------------------------------------------ messages

  showBanner(text, duration = 2.5) { this.banner = { text, t: 0, dur: duration }; }

  // ------------------------------------------------------------ overlays

  showTitle() {
    this.state = "title";
    const hasSave = Save.hasSave;
    const buttons = hasSave
      ? [{ label: "Continue", y: -10, act: () => this.startGame(false) },
         { label: "New Journey", y: -64, act: () => this.startGame(true) }]
      : [{ label: "Begin", y: -20, act: () => this.startGame(true) }];
    this.overlay = { kind: "title", buttons, focus: 0 };
    this.resetTouches();
  }

  startGame(fresh) {
    if (fresh) { Save.resetProgress(); this.runTime = 0; }
    else this.runTime = +(store.get("ef.run") ?? 0);
    Save.hasSave = true;
    this.player.hp = this.player.maxHp;
    this.player.invuln = 0;
    this.player.hidden = false;
    this.loadRoom(Save.saveRoom, Save.saveCol, Save.saveRow);
    this.overlay = null;
    this.state = "playing";
    if (fresh) this.showBanner("Find a way through the forge…", 2);
  }

  showVictory(relayout = false) {
    this.state = "victory";
    if (!relayout && (Save.bestTime === 0 || this.runTime < Save.bestTime)) Save.bestTime = this.runTime;
    this.overlay = {
      kind: "victory", focus: 0,
      buttons: [
        { label: "Keep exploring", y: -4, act: () => { this.overlay = null; this.state = "playing"; } },
        { label: "Title screen", y: -56, act: () => this.showTitle() },
      ],
    };
    this.resetTouches();
  }

  // ------------------------------------------------------------ input

  hudPoint(clientX, clientY) {
    return { x: clientX / this.scale - this.viewW / 2, y: this.viewH / 2 - clientY / this.scale };
  }
  buttonAt(p) {
    let best = null, bestD = 70;
    for (const [k, b] of Object.entries(this.buttons)) {
      if (!this.buttonVisible(k)) continue;
      const d = hypot(b.x - p.x, b.y - p.y);
      if (d < bestD) { bestD = d; best = k; }
    }
    if (!best && p.y < 0) best = "jump";
    return best;
  }
  buttonVisible(k) {
    if (k === "dash") return Save.hasDash;
    if (k === "parry") return Save.hasParry;
    return true;
  }
  press(k) {
    if (k === "jump") this.input.jumpPressed = true;
    else if (k === "attack") this.input.attackPressed = true;
    else if (k === "dash") this.input.dashPressed = true;
    else if (k === "parry") this.input.parryPressed = true;
  }
  overlayTap(p) {
    if (!this.overlay) return false;
    for (const b of this.overlay.buttons) {
      if (Math.abs(p.x) <= 115 && Math.abs(p.y - b.y) <= 22) { b.act(); return true; }
    }
    return true;
  }
  touchStart(e) {
    e.preventDefault();
    this.usingTouch = true;
    unlockAudio();
    if (this.overlay) {
      const t = e.changedTouches[0];
      this.overlayTap(this.hudPoint(t.clientX, t.clientY));
      return;
    }
    for (const t of e.changedTouches) {
      const p = this.hudPoint(t.clientX, t.clientY);
      if (p.x < 0) {
        if (this.stickTouch !== null) continue;
        this.stickTouch = t.identifier;
        this.stickOrigin = { ...p };
        this.stickReturning = false;
        this.updateStick(p);
      } else {
        const b = this.buttonAt(p);
        if (b) { this.buttonTouches.set(t.identifier, b); this.press(b); }
      }
    }
    this.syncButtons();
  }
  touchMove(e) {
    e.preventDefault();
    if (this.overlay) return;
    for (const t of e.changedTouches) if (t.identifier === this.stickTouch) this.updateStick(this.hudPoint(t.clientX, t.clientY));
  }
  touchEnd(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === this.stickTouch) {
        this.stickTouch = null;
        this.input.moveX = 0;
        this.stickReturning = true;
      }
      this.buttonTouches.delete(t.identifier);
    }
    this.syncButtons();
  }
  updateStick(p) {
    const R = this.stickRadius;
    let dx = p.x - this.stickOrigin.x, dy = p.y - this.stickOrigin.y;
    const len = hypot(dx, dy);
    if (len > R) {
      const ex = len - R;
      this.stickOrigin.x += (dx / len) * ex; this.stickOrigin.y += (dy / len) * ex;
      dx = p.x - this.stickOrigin.x; dy = p.y - this.stickOrigin.y;
    }
    this.stickPos = { base: { ...this.stickOrigin }, knob: { x: this.stickOrigin.x + dx, y: this.stickOrigin.y + dy } };
    let ax = dx / R;
    if (Math.abs(ax) < 0.18) ax = 0;
    this.input.moveX = clamp(ax * 1.15, -1, 1);
  }
  resetTouches() {
    this.buttonTouches.clear();
    this.stickTouch = null;
    this.input.moveX = 0;
    this.input.jumpHeld = false;
    this.stickPos = { base: { ...this.stickHome }, knob: { ...this.stickHome } };
  }
  syncButtons() {
    const held = new Set(this.buttonTouches.values());
    this.held = held;
  }
  keyDown(e) {
    const k = e.code;
    const handled = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyA", "KeyD", "KeyW", "KeyZ", "KeyX", "KeyJ", "KeyC", "KeyK", "KeyV", "KeyL", "ShiftLeft", "ShiftRight", "Enter"].includes(k);
    if (handled) e.preventDefault();
    unlockAudio();
    if (e.repeat) return;
    this.usingTouch = false;
    if (this.overlay) {
      const o = this.overlay;
      if (k === "ArrowUp" || k === "KeyW") o.focus = (o.focus + o.buttons.length - 1) % o.buttons.length;
      else if (k === "ArrowDown" || k === "KeyS") o.focus = (o.focus + 1) % o.buttons.length;
      else if (k === "Enter" || k === "Space") o.buttons[o.focus].act();
      return;
    }
    this.keys.add(k);
    if (k === "Space" || k === "ArrowUp" || k === "KeyW" || k === "KeyZ") this.input.jumpPressed = true;
    if (k === "KeyX" || k === "KeyJ") this.input.attackPressed = true;
    if (k === "KeyC" || k === "KeyK" || k === "ShiftLeft" || k === "ShiftRight") this.input.dashPressed = true;
    if (k === "KeyV" || k === "KeyL") this.input.parryPressed = true;
  }
  keyUp(e) { this.keys.delete(e.code); }
  pointerDown(e) {
    if (e.pointerType === "touch") return; // handled by touch events
    if (this.overlay) {
      const r = this.canvas.getBoundingClientRect();
      this.overlayTap(this.hudPoint(e.clientX - r.left, e.clientY - r.top));
    }
  }
  pollKeys() {
    if (this.stickTouch !== null || this.usingTouch) {
      this.input.jumpHeld = this.held?.has("jump") ?? false;
      return;
    }
    const K = this.keys;
    const l = K.has("ArrowLeft") || K.has("KeyA"), r = K.has("ArrowRight") || K.has("KeyD");
    this.input.moveX = (r ? 1 : 0) - (l ? 1 : 0);
    this.input.jumpHeld = K.has("Space") || K.has("ArrowUp") || K.has("KeyW") || K.has("KeyZ");
  }

  // ------------------------------------------------------------ loop

  update(rawDt) {
    let dt = Math.min(rawDt, 1 / 30);
    let d = dt;
    if (this.hitStop > 0) { this.hitStop -= d; d *= 0.08; }
    this.pollKeys();

    switch (this.state) {
      case "playing":
        this.runTime += dt;
        this.stepPlaying(d);
        break;
      case "dead":
        this.deadTimer -= d;
        if (this.deadTimer <= 0) this.respawn();
        break;
      default:
        for (const e of this.enemies) if (!e.dead) e.update(d, this);
    }
    this.tickBossDeath(dt);
    this.updateCamera(dt);
    this.spawnEmbers(dt);
    this.tickEffects(dt);
    this.input.jumpPressed = this.input.attackPressed = this.input.dashPressed = this.input.parryPressed = false;
    if (Math.floor(this.runTime) % 5 === 0 && this.state === "playing") store.set("ef.run", this.runTime.toFixed(1));
  }

  stepPlaying(dt) {
    this.transitionLock -= dt;
    this.updatePlayer(dt);
    if (this.state !== "playing") return;
    const p = this.player, pc = p.body.center;

    // Pickups & shrines
    if (this.plume) {
      const py = this.plume.y + this.plumeBob();
      if (hypot(this.plume.x - pc.x, py - pc.y) < 28) {
        const pos = { x: this.plume.x, y: py };
        this.plume = null;
        Save.hasUpdraft = true;
        haptic(1);
        this.burst(pos, 0x9fe8ff, 24);
        this.showBanner("Updraft Plume: press ⤒ again in mid-air to double jump", 3.5);
      }
    }
    let nearShrine = false;
    for (const s of this.shrines) {
      if (Math.abs(s.pos.x - p.body.x) < 22 && Math.abs(s.pos.y - p.body.y) < 40) {
        nearShrine = true;
        if (!this.atShrine) {
          Save.saveRoom = this.room.id; Save.saveCol = s.col; Save.saveRow = s.row; Save.hasSave = true;
          store.set("ef.run", this.runTime.toFixed(1));
          p.hp = p.maxHp;
          this.burst({ x: s.pos.x, y: s.pos.y + 44 }, 0xffc469, 16);
          this.showBanner("Ember kindled: health restored, progress saved", 2);
        }
      }
    }
    this.atShrine = nearShrine;
    this.heals = this.heals.filter((h) => {
      if (hypot(h.x - pc.x, h.y - pc.y) < 22) { p.hp = Math.min(p.maxHp, p.hp + 1); return false; }
      return true;
    });

    // Boss trigger: every arena is entered from the left.
    const b = this.boss;
    if (b && !b.awake && p.body.x > 7 * T) {
      this.gateClosed = true;
      b.wake();
      this.bossHud = true;
      this.shake = 0.5;
      haptic(1);
      this.showBanner(b.name.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()) + " awakens…", 1.5);
    }

    // Enemies
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.update(dt, this);
      if (p.attackTimer > 0 && e.lastSwing !== p.swingId && rectsIntersect(e.body.rect, p.attackRect)) {
        e.lastSwing = p.swingId;
        e.hit(p.body.x);
        haptic(0.5);
        if (e.hp <= 0) this.killEnemy(e);
      } else if (rectsIntersect(inset(e.body.rect, 3, 3), p.body.rect)) {
        if (this.tryParry()) {
          e.stun = 0.9;
          e.body.vx = (e.body.x < p.body.x ? -1 : 1) * 260;
        } else this.hurtPlayer(e.body.x);
      }
    }
    this.enemies = this.enemies.filter((e) => !e.dead);

    // Sentinel turrets
    for (const t of this.turrets) {
      if (!t.alive) continue;
      const dx = pc.x - t.pos.x, dy = pc.y - t.pos.y, dist = Math.max(1, hypot(dx, dy));
      if (dist < 460) {
        t.timer -= dt;
        if (t.timer <= 0) {
          t.timer = 2.0;
          this.projectiles.push(new Projectile("fireball", t.pos, { x: (dx / dist) * 190, y: (dy / dist) * 190 }, 0xff6a3a, 7));
        }
      }
    }

    // Boss
    if (b) {
      b.update(dt, this);
      if (b.vulnerable) {
        if (p.attackTimer > 0 && b.lastSwing !== p.swingId && rectsIntersect(inset(b.contactRect, -6, -6), p.attackRect)) {
          b.lastSwing = p.swingId;
          if (b.hit(1, false)) {
            haptic(0.6);
            this.burst(b.core, 0xff8a3a, 6);
          } else {
            this.burst({ x: p.body.x + p.facing * 24, y: p.body.y + 16 }, 0x9fe8ff, 6);
            p.body.vx = -p.facing * 220;
          }
          if (b.hp <= 0) this.defeatBoss(b);
        } else if (rectsIntersect(b.contactRect, p.body.rect)) {
          if (this.tryParry()) { b.parried(); this.showBanner("Parried!", 0.6); }
          else this.hurtPlayer(b.body.x);
        }
      }
    }

    this.updateProjectiles(dt);
    this.checkExits();
  }

  updateProjectiles(dt) {
    const p = this.player;
    for (const pr of this.projectiles) {
      pr.life -= dt;
      pr.pos.x += pr.vel.x * dt; pr.pos.y += pr.vel.y * dt;
      const c = Math.floor(pr.pos.x / T), r = Math.floor(pr.pos.y / T);
      if (pr.kind === "fireball") {
        if (this.isSolid(c, r)) {
          pr.dead = true;
          if (pr.reflected && this.tile(c, r) === "R") this.openDoors();
        }
      } else {
        const front = Math.floor((pr.pos.x + (pr.vel.x > 0 ? 9 : -9)) / T);
        const below = Math.floor((pr.pos.y - pr.size.h / 2 - 4) / T);
        if (this.isSolid(front, r) || !this.isSolid(front, below)) pr.dead = true;
      }
      if (pr.life <= 0) pr.dead = true;

      if (!pr.dead && pr.reflected) {
        const b = this.boss;
        if (b && b.vulnerable && rectContains(inset(b.contactRect, -6, -6), pr.pos)) {
          pr.dead = true;
          b.hit(3, true);
          this.shake = 0.25;
          this.burst(pr.pos, 0x9fe8ff, 14);
          if (b.hp <= 0) this.defeatBoss(b);
        }
        for (const t of this.turrets) {
          if (t.alive && rectContains(inset(t.rect, -4, -4), pr.pos)) {
            pr.dead = true; t.alive = false;
            this.burst(t.pos, 0xff6a3a, 18);
            this.openDoors();
          }
        }
        for (const e of this.enemies) if (!e.dead && rectContains(e.body.rect, pr.pos)) { pr.dead = true; this.killEnemy(e); }
      } else if (!pr.dead && rectsIntersect(pr.rect, p.body.rect)) {
        if (this.tryParry()) {
          if (pr.kind === "fireball") {
            const b = this.boss;
            pr.reflect(b && b.awake && !b.dying ? b.core : pr.origin);
          } else pr.dead = true;
        } else if (!p.isDashing) {
          this.hurtPlayer(pr.pos.x);
          if (pr.kind === "fireball") pr.dead = true;
        }
      }
    }
    this.enemies = this.enemies.filter((e) => !e.dead);
    this.projectiles = this.projectiles.filter((pr) => !pr.dead);
  }

  updatePlayer(dt) {
    const p = this.player, inp = this.input, b = p.body;
    p.invuln = Math.max(0, p.invuln - dt);
    p.attackCooldown -= dt; p.attackTimer -= dt; p.dashCooldown -= dt; p.parryCooldown -= dt; p.parryTimer -= dt;

    const axis = inp.moveX;
    if (axis > 0.05) p.facing = 1; else if (axis < -0.05) p.facing = -1;

    if (inp.parryPressed && Save.hasParry && p.parryCooldown <= 0) {
      p.parryTimer = P.parryWindow; p.parryCooldown = 0.5; p.parryRingT = 0;
    }
    if (inp.dashPressed && Save.hasDash && p.dashCooldown <= 0 && !p.isDashing && (b.onGround || !p.airDashUsed)) {
      p.dashTimer = P.dashTime; p.dashCooldown = 0.45;
      if (!b.onGround) p.airDashUsed = true;
      haptic(0.4);
    }

    if (p.isDashing) {
      p.dashTimer -= dt;
      b.vx = p.facing * P.dashSpeed; b.vy = 0;
      this.fx.push({ kind: "ghost", x: b.x, y: b.y + 13, t: 0, dur: 0.2 });
      this.move(b, dt);
      if (b.hitWallLeft || b.hitWallRight) this.breakCracks(b.rect);
      if (p.dashTimer <= 0) b.vx = p.facing * P.runSpeed;
    } else {
      const target = axis * P.runSpeed;
      const accel = b.onGround ? 2400 : 1600;
      if (p.invuln > 0.75) { /* knockback window */ }
      else if (b.vx < target) b.vx = Math.min(target, b.vx + accel * dt);
      else if (b.vx > target) b.vx = Math.max(target, b.vx - accel * dt);

      if (b.onGround) { p.coyote = 0.1; p.airJumps = Save.hasUpdraft ? 1 : 0; p.airDashUsed = false; }
      else p.coyote -= dt;
      if (inp.jumpPressed) p.jumpBuffer = 0.12; else p.jumpBuffer -= dt;
      if (p.jumpBuffer > 0) {
        if (p.coyote > 0) { b.vy = P.jumpSpeed; p.coyote = 0; p.jumpBuffer = 0; }
        else if (p.airJumps > 0) {
          b.vy = P.jumpSpeed; p.airJumps -= 1; p.jumpBuffer = 0;
          this.burst({ x: b.x, y: b.y }, 0x9fe8ff, 8);
        }
      }
      b.vy -= P.gravity * dt;
      if (!inp.jumpHeld && b.vy > 0) b.vy -= 2400 * dt;
      b.vy = Math.max(b.vy, -P.maxFall);
      this.move(b, dt);
    }

    if (inp.attackPressed && p.attackCooldown <= 0) {
      p.attackCooldown = 0.3; p.attackTimer = 0.14; p.swingId += 1; p.slashT = 0;
    }

    if (this.touchingSpikes(inset(b.rect, 2, 0))) {
      this.hurtPlayer(b.x - p.facing, true);
      if (this.state === "playing") {
        b.x = p.lastSafe.x; b.y = p.lastSafe.y; b.vx = 0; b.vy = 0; p.dashTimer = 0;
      }
    } else if (b.onGround) {
      const row = Math.floor((b.y - 1) / T);
      const cl = Math.floor((b.x - b.w / 2) / T), cr = Math.floor((b.x + b.w / 2) / T);
      if (this.isSolid(cl, row) && this.isSolid(cr, row)) p.lastSafe = { x: b.x, y: b.y };
    }
    p.updateLook();
  }

  breakCracks(rect) {
    const p = this.player;
    const probeX = p.facing > 0 ? rect.x + rect.w + 2 : rect.x - 2;
    const c = Math.floor(probeX / T);
    const r0 = Math.floor(rect.y / T), r1 = Math.floor((rect.y + rect.h - 0.01) / T);
    const stack = [];
    for (let r = r0; r <= r1; r++) if (this.tile(c, r) === "X") stack.push([c, r]);
    if (!stack.length) return;
    while (stack.length) {
      const [cc, rr] = stack.pop();
      if (this.tile(cc, rr) !== "X") continue;
      this.grid[rr][cc] = ".";
      if (this.cracks.delete(rr * 1000 + cc)) this.burst({ x: (cc + 0.5) * T, y: (rr + 0.5) * T }, 0xb08a70, 8);
      stack.push([cc + 1, rr], [cc - 1, rr], [cc, rr + 1], [cc, rr - 1]);
    }
    this.shake = 0.3;
    haptic(1);
    p.dashTimer = Math.max(p.dashTimer, 0.08);
  }

  openDoors() {
    if (!this.doors.some((d) => d.fade === 1)) return;
    for (let r = 0; r < this.grid.length; r++)
      for (let c = 0; c < this.grid[r].length; c++) if (this.grid[r][c] === "R") this.grid[r][c] = ".";
    for (const d of this.doors) { this.burst({ x: (d.c + 0.5) * T, y: (d.r + 0.5) * T }, 0x9fe8ff, 8); d.fade = 0.999; }
    for (const t of this.turrets) t.alive = false;
    Save.setDoorOpen(this.room.id);
    this.shake = 0.4;
    this.showBanner("The seal shatters!", 2);
  }

  checkExits() {
    if (this.transitionLock > 0) return;
    const b = this.player.body;
    let dir = null;
    if (b.x > this.roomW) dir = "right";
    else if (b.x < 0) dir = "left";
    else if (b.y + b.h / 2 > this.roomH - 8) dir = "up";
    else if (b.y + b.h < 0) dir = "down";
    if (!dir) return;
    const exit = this.room.exits.find((e) => e.dir === dir);
    if (!exit) {
      b.x = clamp(b.x, 12, this.roomW - 12);
      if (dir === "down") { b.x = this.player.lastSafe.x; b.y = this.player.lastSafe.y; }
      return;
    }
    this.fader = { a: 1, steps: [{ to: 0, dur: 0.3 }] };
    this.loadRoom(exit.to, exit.col, exit.row);
    if (dir === "up") this.player.body.vy = P.jumpSpeed * 0.6;
  }

  updateCamera(dt, snap = false) {
    const halfW = this.viewW / 2, halfH = this.viewH / 2, p = this.player;
    let tx = p.body.x + p.facing * 30, ty = p.body.y + 40;
    tx = this.roomW <= this.viewW ? this.roomW / 2 : clamp(tx, halfW, this.roomW - halfW);
    ty = this.roomH <= this.viewH ? this.roomH / 2 : clamp(ty, halfH, this.roomH - halfH);
    if (snap) { this.cam.x = tx; this.cam.y = ty; }
    else {
      const k = Math.min(1, dt * 7);
      this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
    }
    this.camShake = { x: 0, y: 0 };
    if (this.shake > 0) {
      this.shake -= dt;
      this.camShake = { x: rand(-5, 5), y: rand(-4, 4) };
    }
  }

  // ------------------------------------------------------------ combat

  tryParry() {
    const p = this.player;
    if (p.parryTimer <= 0) return false;
    p.parryTimer = 0; p.parryCooldown = 0;
    p.invuln = Math.max(p.invuln, 0.35);
    this.hitStop = 0.12;
    haptic(1);
    const c = p.body.center;
    this.fx.push({ kind: "ring", x: c.x, y: c.y, t: 0, dur: 0.25 });
    return true;
  }

  hurtPlayer(x, ignoreDash = false) {
    const p = this.player;
    if (p.invuln > 0 || this.state !== "playing") return;
    if (p.isDashing && !ignoreDash) return;
    p.hp -= 1; p.invuln = 1.0; p.dashTimer = 0;
    p.body.vx = (p.body.x < x ? -1 : 1) * 260;
    p.body.vy = 320;
    this.shake = 0.2;
    haptic(1);
    if (p.hp <= 0) this.die();
  }

  die() {
    this.state = "dead";
    this.deadTimer = 1.6;
    this.burst(this.player.body.center, 0xff9a4a, 30);
    this.player.hidden = true;
    this.resetTouches();
    this.showBanner("Your ember gutters out…", 1);
    this.fader = { a: this.fader.a, steps: [{ wait: 0.9 }, { to: 1, dur: 0.6 }] };
  }

  respawn() {
    const p = this.player;
    p.hp = p.maxHp; p.invuln = 0; p.hidden = false;
    this.loadRoom(Save.saveRoom, Save.saveCol, Save.saveRow);
    this.state = "playing";
    this.fader = { a: this.fader.a, steps: [{ to: 0, dur: 0.4 }] };
  }

  killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    const c = e.body.center;
    this.burst(c, 0xff7a3a, 12);
    if (Math.random() < 0.35) this.heals.push({ x: c.x, y: c.y });
  }

  bossLanded(b) {
    this.shake = 0.35;
    haptic(0.8);
    for (const s of [-1, 1]) {
      this.projectiles.push(new Projectile("shockwave", { x: b.body.x + s * (b.body.w / 2 + 6), y: b.body.y + 13 }, { x: s * (b.phase2 ? 300 : 250), y: 0 }));
    }
    this.burst({ x: b.body.x, y: b.body.y + 4 }, 0xb08a70, 14);
  }

  bossHitWall(b) {
    this.shake = 0.4;
    haptic(0.8);
    this.burst({ x: b.body.x + (b.facing * b.body.w) / 2, y: b.body.y + 40 }, 0xb08a70, 16);
    for (let i = 0; i < 3; i++) {
      const x = rand(5 * T, this.roomW - 3 * T);
      this.projectiles.push(new Projectile("fireball", { x, y: this.roomH - 2 * T }, { x: 0, y: -220 }, 0xb08a70, 6));
    }
  }

  fireSpread(origin, spreads, speed, color = 0xffb14a, radius = 7) {
    const tgt = this.player.body.center;
    const base = Math.atan2(tgt.y - origin.y, tgt.x - origin.x);
    for (const s of spreads) {
      const a = base + s;
      this.projectiles.push(new Projectile("fireball", origin, { x: Math.cos(a) * speed, y: Math.sin(a) * speed }, color, radius));
    }
  }

  ashRain(count) {
    for (let i = 0; i < count; i++) {
      const x = this.player.body.x + (i - Math.floor(count / 2)) * 70 + rand(-20, 20);
      this.projectiles.push(new Projectile("fireball", { x, y: this.roomH - 1.5 * T }, { x: 0, y: -200 }, 0xc08aff, 6));
    }
  }

  defeatBoss(b) {
    if (b.dying) return;
    b.dying = true; b.deathT = 0; b.deathBursts = 0;
    b.body.vx = 0;
    this.bossHud = false;
    this.projectiles = [];
    this.shake = 1.2;
    haptic(1);
    b.deathCenter = b.body.center;
  }

  tickBossDeath(dt) {
    const b = this.boss;
    if (!b || !b.dying) return;
    b.deathT += dt;
    while (b.deathBursts < 10 && b.deathT >= b.deathBursts * 0.15) {
      b.deathBursts++;
      this.burst({ x: b.deathCenter.x + rand(-30, 30), y: b.deathCenter.y + rand(-30, 30) }, 0xffb35c, 10);
    }
    if (b.deathT >= 1.9) this.bossDefeated(b);
  }

  bossDefeated(b) {
    Save.setDefeated(b.key);
    this.boss = null;
    this.gateClosed = false;
    this.player.hp = this.player.maxHp;
    if (b.key === "warden") {
      Save.hasDash = true;
      this.showBanner("Cinder Heart absorbed: DASH (➤) unlocked. Dash through cracked walls!", 4);
    } else if (b.key === "matron") {
      Save.hasParry = true;
      this.showBanner("Gloom Mirror absorbed: PARRY (◈) unlocked. Time it to reflect shots!", 4);
    } else {
      store.set("ef.run", this.runTime.toFixed(1));
      this.showVictory();
    }
  }

  // ------------------------------------------------------------ fx

  burst(p, hex, count) {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2), dist = rand(20, 60);
      this.particles.push({ x: p.x, y: p.y, dx: Math.cos(a) * dist, dy: Math.sin(a) * dist, t: 0, hex });
    }
  }

  plumeBob() {
    const ph = (now % 1.6) / 0.8;
    return ph < 1 ? 6 * ph : 6 * (2 - ph);
  }

  spawnEmbers(dt) {
    this.emberTimer -= dt;
    if (this.emberTimer > 0) return;
    this.emberTimer = 0.14;
    const dur = rand(2.5, 4.5);
    this.embers.push({
      x: this.cam.x + rand(-this.viewW / 2, this.viewW / 2),
      y: this.cam.y - this.viewH / 2 + rand(0, 60),
      dx: rand(-40, 40), dy: rand(140, 260), a: rand(0.3, 0.8), t: 0, dur,
    });
  }

  tickEffects(dt) {
    for (const p of this.particles) p.t += dt;
    this.particles = this.particles.filter((p) => p.t < 0.45);
    for (const e of this.embers) e.t += dt;
    this.embers = this.embers.filter((e) => e.t < e.dur);
    for (const f of this.fx) f.t += dt;
    this.fx = this.fx.filter((f) => f.t < f.dur);
    for (const d of this.doors) if (d.fade < 1) d.fade -= dt / 0.3;
    this.doors = this.doors.filter((d) => d.fade > 0);
    this.turrets = this.turrets.filter((t) => t.alive || t.fade > 0);
    const target = this.gateClosed ? 1 : 0.12;
    this.gateAlpha += clamp(target - this.gateAlpha, -dt / 0.25, dt / 0.25);
    this.banner.t += dt;
    this.roomLabel.t += dt;
    // fader
    const f = this.fader;
    if (f.steps.length) {
      const s = f.steps[0];
      if (s.wait !== undefined) { s.wait -= dt; if (s.wait <= 0) f.steps.shift(); }
      else {
        s.from ??= f.a; s.el = (s.el ?? 0) + dt;
        const k = Math.min(1, s.el / s.dur);
        f.a = s.from + (s.to - s.from) * k;
        if (k >= 1) f.steps.shift();
      }
    }
    // joystick returns home
    if (this.stickReturning) {
      const k = Math.min(1, dt / 0.06);
      for (const n of [this.stickPos.base, this.stickPos.knob]) {
        n.x += (this.stickHome.x - n.x) * k; n.y += (this.stickHome.y - n.y) * k;
      }
      if (hypot(this.stickPos.base.x - this.stickHome.x, this.stickPos.base.y - this.stickHome.y) < 0.5) this.stickReturning = false;
    }
  }

  // ------------------------------------------------------------ render

  render(dt) {
    const c = ctx, s = this.scale * this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = col(this.room.sky);
    c.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const cx = this.cam.x + (this.camShake?.x ?? 0), cy = this.cam.y + (this.camShake?.y ?? 0);
    c.setTransform(s, 0, 0, -s, (this.viewW / 2 - cx) * s, (this.viewH / 2 + cy) * s);
    const vx0 = cx - this.viewW / 2 - T, vx1 = cx + this.viewW / 2 + T;
    const vy0 = cy - this.viewH / 2 - T, vy1 = cy + this.viewH / 2 + T;

    // background pillars
    c.fillStyle = col(this.room.rock, 0.35);
    for (const p of this.pillars) c.fillRect(p.x - p.w / 2, 0, p.w, this.roomH);
    // embers
    c.fillStyle = col(0xff9a4a);
    for (const e of this.embers) {
      const k = e.t / e.dur;
      c.globalAlpha = e.a * (1 - k);
      c.fillRect(e.x + e.dx * k - 1.5, e.y + e.dy * k - 1.5, 3, 3);
    }
    c.globalAlpha = 1;
    // solid rock
    c.fillStyle = col(this.room.rock);
    for (const r of this.solidRuns) {
      if (r.y > vy1 || r.y + T < vy0 || r.x > vx1 || r.x + r.w < vx0) continue;
      c.fillRect(r.x - 0.25, r.y - 0.25, r.w + 0.5, T + 0.5);
    }
    c.fillStyle = col(this.room.edge);
    for (const l of this.lips) c.fillRect(l.c * T, (l.r + 1) * T - 4, T, 4);
    // spikes
    for (const sp of this.spikes) {
      c.beginPath();
      for (let i = 0; i < 3; i++) {
        const x0 = sp.c * T + (i * T) / 3, y0 = sp.r * T;
        c.moveTo(x0 + 1, y0); c.lineTo(x0 + T / 6, y0 + T * 0.55); c.lineTo(x0 + T / 3 - 1, y0); c.closePath();
      }
      paint(col(0xd8c3a5), col(0x6a2a1a), 1);
    }
    // cracked walls
    for (const k of this.cracks.values()) {
      const x = (k.c + 0.5) * T, y = (k.r + 0.5) * T;
      c.fillStyle = col(0x5a4438); c.fillRect(x - T / 2, y - T / 2, T, T);
      c.beginPath();
      c.moveTo(x - 10, y + 14); c.lineTo(x + 2, y + 2); c.lineTo(x - 4, y - 6); c.lineTo(x + 8, y - 15);
      c.moveTo(x + 2, y + 2); c.lineTo(x + 13, y + 6);
      c.strokeStyle = col(0xffb35c); c.lineWidth = 2; c.stroke();
    }
    // sealed doors
    for (const d of this.doors) {
      const x = (d.c + 0.5) * T, y = (d.r + 0.5) * T;
      c.globalAlpha = Math.max(0, d.fade);
      c.fillStyle = col(0x1c2a3a); c.fillRect(x - T / 2, y - T / 2, T, T);
      rrect(x, y, 10, 18, 3, null, col(0x9fe8ff, pulse(1.4, 1, 0.4)), 2);
    }
    c.globalAlpha = 1;
    // gates
    c.globalAlpha = this.gateAlpha;
    for (const g of this.gates) {
      const x = (g.c + 0.5) * T, y = (g.r + 0.5) * T;
      c.fillStyle = col(0x8a8090);
      for (let i = 0; i < 3; i++) c.fillRect(x + (i - 1) * 9 - 2, y - T / 2, 4, T);
      c.fillStyle = col(0xff6a1a, 0.25); c.fillRect(x - T / 2, y - T / 2, T, T);
    }
    c.globalAlpha = 1;
    // shrines
    for (const sh of this.shrines) {
      const { x, y } = sh.pos;
      rrect(x, y + 5, 26, 10, 2, col(0x4a3a3a));
      rrect(x, y + 24, 12, 30, 3, col(0x5a4848));
      const fs = pulse(0.7, 0.9, 1.2);
      glowOrb(x, y + 44, 6 * fs, 0xffa64a, 10);
      circle(x, y + 44, 6 * fs, null, col(0xfff0b0), 1);
    }
    // plume
    if (this.plume) {
      c.save();
      c.translate(this.plume.x, this.plume.y + this.plumeBob());
      glowOrb(2, 1, 4, 0x9fe8ff, 10, 0.6);
      c.beginPath();
      c.moveTo(0, -12); c.quadraticCurveTo(12, 0, 0, 14); c.quadraticCurveTo(-8, 2, 0, -12);
      paint(col(0x9fe8ff), "#fff", 1);
      c.restore();
    }
    for (const t of this.turrets) t.draw(dt);
    const hs = pulse(0.6, 1, 1.3);
    for (const h of this.heals) glowOrb(h.x, h.y, 5 * hs, 0xffd27a, 5);
    for (const e of this.enemies) e.draw(dt);
    if (this.boss) this.boss.draw(dt);
    for (const p of this.projectiles) p.draw();
    for (const f of this.fx) {
      const k = f.t / f.dur;
      if (f.kind === "ghost") {
        rrect(f.x, f.y, 18, 26, 6, col(0xff9a4a, 0.45 * (1 - k)));
      } else if (f.kind === "ring") {
        c.globalAlpha = 1 - k;
        circle(f.x, f.y, 20 * (1 + 2 * k), null, "#fff", 3);
        c.globalAlpha = 1;
      }
    }
    this.player.draw(dt);
    for (const p of this.particles) {
      const k = p.t / 0.45, sz = 4 * (1 - 0.7 * k);
      c.globalAlpha = 1 - k;
      c.fillStyle = col(p.hex);
      c.fillRect(p.x + p.dx * k - sz / 2, p.y + p.dy * k - sz / 2, sz, sz);
    }
    c.globalAlpha = 1;

    this.renderHUD();
  }

  hudText(text, x, y, size, color, weight = 600, style = "normal", alpha = 1) {
    const c = ctx;
    c.globalAlpha = alpha;
    c.font = `${style} ${weight} ${size}px ${FONT}`;
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillText(text, x, -y);
    c.globalAlpha = 1;
  }

  renderHUD() {
    const c = ctx, s = this.scale * this.dpr;
    const halfW = this.viewW / 2, halfH = this.viewH / 2;
    // HUD space: origin at screen centre, x right, y DOWN for drawing; we pass -y for text.
    c.setTransform(s, 0, 0, s, halfW * s, halfH * s);
    const Y = (y) => -y; // convert SpriteKit-style y-up HUD coords

    const L = Math.max(0, this.insets.l - 20);
    // hearts
    const p = this.player;
    for (let i = 0; i < p.maxHp; i++) {
      const x = -halfW + 48 + L + i * 26, y = Y(halfH - 30);
      const full = i < p.hp;
      c.save(); c.translate(x, y); c.rotate(Math.PI / 4);
      if (full) { c.shadowColor = col(0xff7a3a); c.shadowBlur = 6 * this.dpr; }
      rrect(0, 0, 14, 14, 2, full ? col(0xff7a3a) : "rgba(0,0,0,0.4)", full ? col(0xffd27a) : "rgba(255,255,255,0.3)", 2);
      c.restore();
    }

    // room name
    const rl = this.roomLabel;
    if (rl.t < 2.6) {
      const a = rl.t < 0.4 ? rl.t / 0.4 : rl.t < 2.0 ? 1 : 1 - (rl.t - 2.0) / 0.6;
      this.hudText(rl.text, 0, halfH - 64, 22, col(0xffd8a8), 600, "normal", a);
    }

    // boss bar
    if (this.bossHud && this.boss) {
      const b = this.boss;
      const by = Y(halfH - 34);
      c.fillStyle = "rgba(0,0,0,0.7)"; c.fillRect(-152, by - 6, 304, 12);
      c.fillStyle = col(0xff6a1a); c.fillRect(-148, by - 3, 296 * Math.max(0, b.hp / b.maxHp), 6);
      this.hudText(b.name, 0, halfH - 34 + 10, 13, col(0xffc08a), 700);
    }

    // controls
    const showControls = !this.overlay && this.usingTouchUI();
    if (showControls) {
      const held = this.held ?? new Set();
      const sp = this.stickPos;
      circle(sp.base.x, Y(sp.base.y), 46, "rgba(255,255,255,0.08)", "rgba(255,255,255,0.3)", 2);
      circle(sp.knob.x, Y(sp.knob.y), 22, col(0xff9a4a, 0.45), col(0xffd27a, 0.8), 2);
      for (const [k, b] of Object.entries(this.buttons)) {
        if (!this.buttonVisible(k)) continue;
        circle(b.x, Y(b.y), b.r, `rgba(255,255,255,${held.has(k) ? 0.28 : 0.1})`, "rgba(255,255,255,0.35)", 2);
        c.font = `700 ${b.r * 0.75}px ${FONT}`;
        c.fillStyle = "rgba(255,255,255,0.8)";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(b.glyph, b.x, Y(b.y) + 1);
      }
    }

    // banner
    const bn = this.banner;
    const btotal = 0.25 + bn.dur + 0.5;
    if (bn.t < btotal) {
      const a = bn.t < 0.25 ? bn.t / 0.25 : bn.t < 0.25 + bn.dur ? 1 : 1 - (bn.t - 0.25 - bn.dur) / 0.5;
      c.save();
      c.shadowColor = "rgba(0,0,0,0.8)"; c.shadowBlur = 4 * this.dpr;
      this.hudText(bn.text, 0, 40, 17, col(0xfff0c8), 700, "normal", a);
      c.restore();
    }

    // overlays
    if (this.overlay) this.renderOverlay();

    // fader
    if (this.fader.a > 0.001) {
      c.fillStyle = `rgba(0,0,0,${this.fader.a})`;
      c.fillRect(-halfW - 2, -halfH - 2, this.viewW + 4, this.viewH + 4);
    }
  }

  usingTouchUI() {
    return this.usingTouch || (matchMedia && matchMedia("(pointer: coarse)").matches);
  }

  renderOverlay() {
    const c = ctx, halfW = this.viewW / 2, halfH = this.viewH / 2, o = this.overlay;
    c.fillStyle = col(0x07040a, o.kind === "title" ? 0.78 : 0.8);
    c.fillRect(-halfW - 2, -halfH - 2, this.viewW + 4, this.viewH + 4);
    if (o.kind === "title") {
      this.hudText("EMBERFALL", 0, 70, 56, col(0xff9a4a), 800);
      this.hudText("Descend the Sunken Forge. Rekindle the last ember.", 0, 40, 16, col(0xe8cdb0), 500, "italic");
      const help = this.usingTouchUI()
        ? "Left thumb: joystick   ⤒ jump   ⚔\uFE0E strike   ➤\uFE0E dash   ◈ parry"
        : "Arrows/A-D move   Space jump   X strike   C dash   V parry   Enter select";
      this.hudText(help, 0, -halfH + 24, 14, "rgba(255,255,255,0.6)", 400);
      if (isIOS() && !isStandalone()) {
        this.hudText("Tip: tap Share, then Add to Home Screen, to play full screen.", 0, -halfH + 46, 12, col(0xffc08a, 0.8), 500, "italic");
      }
    } else {
      const best = Save.bestTime;
      this.hudText("THE FORGE IS REKINDLED", 0, 92, 36, col(0xffb35c), 800);
      this.hudText(`All three guardians have fallen.  Time ${fmt(this.runTime)}  ·  Best ${fmt(best)}`, 0, 62, 15, col(0xeed8c0), 500);
      this.hudText("Deeper halls are still sealed… more of Emberfall is coming.", 0, 38, 14, "rgba(255,255,255,0.65)", 400, "italic");
    }
    o.buttons.forEach((b, i) => {
      const focused = !this.usingTouchUI() && i === o.focus;
      rrect(0, -b.y, 230, 44, 10, col(0x3a2030, 0.9), focused ? col(0xffe2c0) : col(0xff9a4a), focused ? 3 : 2);
      c.font = `700 18px ${FONT}`;
      c.fillStyle = col(0xffe2c0);
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(b.label, 0, -b.y + 1);
    });
  }
}

function fmt(t) {
  const s = Math.floor(t);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function isStandalone() {
  return window.navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches;
}
function unlockAudio() { /* no audio yet; hook kept for future sound */ }

// ---------------------------------------------------------------- boot

function boot() {
  const canvas = document.getElementById("game");
  ctx = canvas.getContext("2d");
  const game = new Game(canvas);
  window.__emberfall = game; // handy for debugging

  canvas.addEventListener("touchstart", (e) => game.touchStart(e), { passive: false });
  canvas.addEventListener("touchmove", (e) => game.touchMove(e), { passive: false });
  canvas.addEventListener("touchend", (e) => game.touchEnd(e), { passive: false });
  canvas.addEventListener("touchcancel", (e) => game.touchEnd(e), { passive: false });
  canvas.addEventListener("pointerdown", (e) => game.pointerDown(e));
  window.addEventListener("keydown", (e) => game.keyDown(e));
  window.addEventListener("keyup", (e) => game.keyUp(e));
  window.addEventListener("blur", () => { game.keys.clear(); game.resetTouches(); });
  document.addEventListener("gesturestart", (e) => e.preventDefault());

  const rotate = document.getElementById("rotate");
  const onResize = () => {
    game.resize();
    const portrait = window.innerHeight > window.innerWidth * 1.05;
    rotate.style.display = portrait ? "flex" : "none";
    game.paused = portrait;
  };
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", () => setTimeout(onResize, 250));
  onResize();

  let last = performance.now();
  function frame(t) {
    const dt = Math.max(0, (t - last) / 1000);
    last = t;
    now = t / 1000;
    if (!game.paused && !document.hidden) game.update(dt);
    game.render(game.paused ? 0 : Math.min(dt, 1 / 30));
    requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => { last = performance.now(); game.keys.clear(); game.resetTouches(); });
  requestAnimationFrame(frame);
}

boot();
