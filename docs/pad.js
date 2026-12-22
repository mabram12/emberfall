// ---------------------------------------------------------------- game controller
// Reads a DualShock 4 (or any pad) through the Gamepad API and moves around menus with it.

/** True in the PS4's own browser. Add ?ps4 to the address to try the same behaviour elsewhere. */
const ON_PS4 = /PlayStation/i.test(navigator.userAgent) || /[?&]ps4\b/.test(location.search);

const PAD_STANDARD = { cross: 0, circle: 1, square: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, share: 8, options: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15, touchpad: 17 };
// Browsers without a mapping for the DualShock report its raw button order.
const PAD_RAW_DS4 = { square: 0, cross: 1, circle: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, share: 8, options: 9, l3: 10, r3: 11, touchpad: 13 };

const Pad = {
  connected: false, id: "", x: 0, y: 0, rx: 0, ry: 0, // sticks: y is up-positive on the left stick, raw on the right
  held: {}, was: {}, navAt: 0, navDir: "", lastPress: -1e9, lastRaw: "",

  poll() {
    this.was = this.held; this.held = {};
    this.x = this.y = this.rx = this.ry = 0;
    let list = [];
    try { list = navigator.getGamepads ? navigator.getGamepads() : navigator.webkitGetGamepads ? navigator.webkitGetGamepads() : []; } catch (e) { /* blocked */ }
    let gp = null;
    for (let i = 0; i < (list ? list.length : 0); i++) if (list[i] && list[i].connected !== false) { gp = list[i]; break; }
    this.connected = !!gp;
    if (!gp) return;
    this.id = gp.id || "";
    const raw = gp.mapping !== "standard" && !ON_PS4 && /054c|sony|wireless controller|dualshock/i.test(this.id);
    const map = raw ? PAD_RAW_DS4 : PAD_STANDARD;
    const down = (i) => { const b = gp.buttons[i]; return !!b && (typeof b === "object" ? b.pressed || b.value > 0.5 : b > 0.5); };
    for (const k in map) if (down(map[k])) this.held[k] = true;
    for (let i = 0; i < gp.buttons.length; i++) if (down(i)) this.lastRaw = "button " + i;
    const ax = (i) => { const v = gp.axes[i] || 0, a = Math.abs(v); return a < 0.18 ? 0 : Math.sign(v) * Math.min(1, (a - 0.18) / 0.72); };
    this.x = ax(0); this.y = -ax(1);
    this.rx = ax(2); this.ry = ax(raw ? 5 : 3);
    if (raw && gp.axes.length > 9 && Math.abs(gp.axes[9]) <= 1.01) { // d-pad as a hat switch: eight steps clockwise from up
      const h = Math.round((gp.axes[9] + 1) * 3.5);
      if (h === 7 || h <= 1) this.held.up = true;
      if (h >= 1 && h <= 3) this.held.right = true;
      if (h >= 3 && h <= 5) this.held.down = true;
      if (h >= 5 && h <= 7) this.held.left = true;
    }
    for (const k in this.held) if (!this.was[k]) this.lastPress = performance.now();
  },
  hit(...names) { return names.some((n) => this.held[n] && !this.was[n]); },
  down(...names) { return names.some((n) => this.held[n]); },
  get active() { return !!(this.x || this.y || this.rx || this.ry || Object.keys(this.held).length); },
  get dx() { return (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0) || this.x; },
  get dy() { return (this.held.up ? 1 : 0) - (this.held.down ? 1 : 0) || this.y; },

  /** Direction for menus: fires once on a push, then repeats while held. */
  nav(t) {
    const x = this.dx, y = this.dy;
    const d = Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? "" : Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "up" : "down";
    if (!d) { this.navDir = ""; return ""; }
    if (d !== this.navDir) { this.navDir = d; this.navAt = t + 380; return d; }
    if (t >= this.navAt) { this.navAt = t + 130; return d; }
    return "";
  },
};

/** Moves the highlight inside a menu. Sliders use left and right to change value. */
const Menu = {
  el: null, root: null, index: -1,
  items(root) { return [...root.querySelectorAll("button, input[type=range]")].filter((e) => !e.disabled && e.getClientRects().length); },
  focus(e) {
    if (this.el && this.el !== e) this.el.classList.remove("padfocus");
    this.el = e;
    if (!e) return;
    e.classList.add("padfocus");
    try { e.focus(); } catch (err) { /* old browsers */ }
    if (e.scrollIntoView) { try { e.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (err) { /* old browsers */ } }
  },
  clear() { this.focus(null); this.root = null; this.index = -1; },
  ensure(root) {
    const list = this.items(root);
    const at = this.root === root && this.el ? list.indexOf(this.el) : -1;
    if (at >= 0) { this.index = at; return list; }
    // The menu was redrawn (for example after buying something): stay at the same place in it.
    if (this.root === root && this.index >= 0 && list.length) { this.focus(list[Math.min(this.index, list.length - 1)]); return list; }
    this.root = root;
    this.focus(list.find((e) => /\b(primary|hot)\b/.test(e.className)) || list[0] || null);
    return list;
  },
  move(root, dir) {
    const list = this.ensure(root), cur = this.el;
    if (!cur) return;
    if (cur.type === "range" && (dir === "left" || dir === "right")) {
      cur.value = +cur.value + (dir === "right" ? 1 : -1) * (+cur.step || 1);
      const ev = document.createEvent("Event"); ev.initEvent("input", true, false); cur.dispatchEvent(ev);
      return;
    }
    const mid = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
    const a = mid(cur), horiz = dir === "left" || dir === "right", sign = dir === "right" || dir === "down" ? 1 : -1;
    let best = null, bestD = Infinity;
    for (const e of list) {
      if (e === cur) continue;
      const b = mid(e), along = (horiz ? b.x - a.x : b.y - a.y) * sign;
      // sideways distance only counts when the two don't line up
      const across = horiz ? Math.max(0, b.r.top - a.r.bottom, a.r.top - b.r.bottom) : Math.max(0, b.r.left - a.r.right, a.r.left - b.r.right);
      const off = Math.abs(horiz ? b.y - a.y : b.x - a.x);
      if (along < 4) continue;
      const d = along + across * 3 + off * 0.3 + (horiz && across > 0 ? 2000 : 0); // same row first
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best) this.focus(best);
  },
  /** One frame of controller input for a menu. Returns true if ✕ pressed something. */
  update(root, t) {
    this.ensure(root);
    const d = Pad.nav(t);
    if (d) this.move(root, d);
    if (Pad.hit("cross") && this.el && this.el.type !== "range") { this.el.click(); return true; }
    return false;
  },
};

// If a console sends ✕ both as a controller button and as a click or Enter, the second one is dropped.
["click", "mousedown", "keydown"].forEach((type) => addEventListener(type, (e) => {
  if (ON_PS4 && e.isTrusted && performance.now() - Pad.lastPress < 350) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true));

// Old browsers send only keyCode.
const KEYCODES = { 13: "Enter", 27: "Escape", 32: "Space", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown" };
const codeOf = (e) => e.code || KEYCODES[e.keyCode] || "";

export { ON_PS4, Pad, Menu, codeOf };
