(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };

  // rooms.js
  var START = { room: "A", col: 5, row: 11 };
  var ROOM_LIST = [
    {
      id: "A",
      name: "The Ashen Gate",
      map: [
        "########################################",
        "#......................................#",
        "#......................................#",
        "#......................................#",
        "#......................................#",
        "#.........................b............#",
        "#......................................#",
        "#.................#####................#",
        "#......................................#",
        "#..........####...................####.#",
        "#.......................................",
        "#.S..P.........e........................",
        "#####################...################",
        "#####################^^^################"
      ],
      exits: [{ dir: "right", to: "B", col: 1, row: 17 }],
      rock: 2826803,
      edge: 9063210,
      sky: 1183e3
    },
    {
      id: "B",
      name: "Cinder Halls",
      map: [
        "#####################...########################",
        "#..............................................#",
        "#..............................................#",
        "#..............................................#",
        "#..............................................#",
        "#.............................b................#",
        "#..............................................#",
        "#.................#########....................#",
        "#..............................................#",
        "#............................b.................#",
        "#..............................................#",
        "#..............................................#",
        "#...........#####.....................#####....#",
        "#..............................................#",
        "#..............................................#",
        "#.....#####.....................#####..........#",
        "................................................",
        "...............e..............e.................",
        "########################^^^#####################",
        "################################################"
      ],
      exits: [
        { dir: "left", to: "A", col: 38, row: 11 },
        { dir: "right", to: "C", col: 1, row: 11 },
        { dir: "up", to: "D", col: 8, row: 11 }
      ],
      rock: 3022628,
      edge: 10506797,
      sky: 1379344
    },
    {
      id: "C",
      name: "Shrine of Updraft",
      map: [
        "############################",
        "#..........................#",
        "#..........................#",
        "#...........b..............#",
        "#...................b......#",
        "#.....................W....#",
        "#.............###########..#",
        "#..........................#",
        "#..........................#",
        "#.......####...............#",
        "...........................#",
        "...........................#",
        "##############^^^^^^########",
        "############################"
      ],
      exits: [{ dir: "left", to: "B", col: 46, row: 17 }],
      rock: 2040371,
      edge: 5929904,
      sky: 790042
    },
    {
      id: "D",
      name: "Warden's Threshold",
      map: [
        "##############################",
        "#............................#",
        "#............................#",
        "#............................#",
        "#............................#",
        "#............................#",
        "#..................###.......#",
        "#............................#",
        "#..............###...........#",
        "#.............................",
        "#.............................",
        "#...........S.................",
        "###...########################",
        "###...########################"
      ],
      exits: [
        { dir: "down", to: "B", col: 24, row: 6 },
        { dir: "right", to: "E", col: 1, row: 11 }
      ],
      rock: 3350556,
      edge: 13132842,
      sky: 1575688
    },
    {
      id: "E",
      name: "Crucible of the Warden",
      map: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "###G........................G###",
        "...G.....###.........###....G...",
        "...G........................G...",
        "...G........................G...",
        "...G....................B...G...",
        "################################",
        "################################"
      ],
      exits: [
        { dir: "left", to: "D", col: 28, row: 11 },
        { dir: "right", to: "F", col: 1, row: 15 }
      ],
      rock: 3808276,
      edge: 16742954,
      sky: 1837060
    },
    {
      id: "F",
      name: "Scorched Span",
      map: [
        "###################################################...##",
        "#....###........................................R......#",
        "#....###........................................R......#",
        "#....###........................................R......#",
        "#....###......................................T.R......#",
        "#....###....................############################",
        "#....###...............................................#",
        "#....###...............................................#",
        "#....###...............................................#",
        "#....###................................b..............#",
        "#....###...............####............................#",
        "#....###......b........................................#",
        "#.....X................................................#",
        "#.....X...........####.................................#",
        "......X.................................................",
        "......X...S.................e...............e...........",
        "##################################^^^^##################",
        "########################################################"
      ],
      exits: [
        { dir: "left", to: "E", col: 30, row: 11 },
        { dir: "right", to: "G", col: 1, row: 13 },
        { dir: "up", to: "H", col: 8, row: 11 }
      ],
      rock: 2761760,
      edge: 13666874,
      sky: 1051658
    },
    {
      id: "G",
      name: "Gloomwing Roost",
      map: [
        "##################################",
        "####.............................#",
        "####.............................#",
        "####.............................#",
        "####.............................#",
        "####......................M......#",
        "####...........####..............#",
        "####.............................#",
        "####.............................#",
        "...G.............................#",
        "...G.....####........####........#",
        "...G.............................#",
        "...G.............................#",
        "...G.............................#",
        "##################################",
        "##################################"
      ],
      exits: [{ dir: "left", to: "F", col: 54, row: 15 }],
      rock: 2300462,
      edge: 9067192,
      sky: 788500
    },
    {
      id: "H",
      name: "Sealed Forge",
      map: [
        "##############################",
        "#............................#",
        "#............................#",
        "#............................#",
        "#.......................b....#",
        "#........b...................#",
        "#...................###......#",
        "#............................#",
        "#..............###...........#",
        "#.............................",
        "#.............................",
        "#...........S.................",
        "###...########################",
        "###...########################"
      ],
      exits: [
        { dir: "down", to: "F", col: 52, row: 4 },
        { dir: "right", to: "I", col: 1, row: 11 }
      ],
      rock: 2763312,
      edge: 6996176,
      sky: 658448
    },
    {
      id: "I",
      name: "Forgefather's Throne",
      map: [
        "####################################",
        "#..................................#",
        "#..................................#",
        "#..................................#",
        "#..................................#",
        "#..................................#",
        "#..................................#",
        "###G...............................#",
        "...G......###..........###.........Q",
        "...G...............................Q",
        "...G...............................Q",
        "...G........................K......Q",
        "####################################",
        "####################################"
      ],
      exits: [
        { dir: "left", to: "H", col: 28, row: 11 },
        { dir: "right", to: "J", col: 1, row: 11 }
      ],
      rock: 3151884,
      edge: 16756800,
      sky: 1706498
    },
    {
      id: "J",
      name: "Ember Depths",
      map: [
        "########################################",
        "#......................................#",
        "#......................................#",
        "#...............b......................#",
        "#......................................#",
        "#..........#####...........b...........#",
        "#......................................#",
        "#..................#####...............#",
        "#......................................#",
        "#...........................#####.......",
        "........................................",
        "....S........e..............e...........",
        "##########.....#########################",
        "##########^^^^^#########################"
      ],
      exits: [
        { dir: "left", to: "I", col: 34, row: 11 },
        { dir: "right", to: "K", col: 1, row: 11 }
      ],
      rock: 2890260,
      edge: 14704698,
      sky: 1312774
    },
    {
      id: "K",
      name: "Seer's Sanctum",
      map: [
        "################################",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "#..............................#",
        "###G...........................#",
        "...G......###.........###......Q",
        "...G...................A.......Q",
        "...G...........................Q",
        ".S.G...........................Q",
        "################################",
        "################################"
      ],
      exits: [
        { dir: "left", to: "J", col: 38, row: 11 },
        { dir: "right", to: "L", col: 1, row: 11 }
      ],
      rock: 1972782,
      edge: 10517216,
      sky: 657428
    },
    {
      id: "L",
      name: "Molten Causeway",
      map: [
        "##################################################",
        "#................................................#",
        "#................................................#",
        "#..........b.....................b...............#",
        "#................................................#",
        "#..............######.........######.............#",
        "#................................................#",
        "#.......#####.......................#####........#",
        "#................................................#",
        "#.........................................b.......",
        "..................................................",
        "..S.......e............e...................S......",
        "#######......######......######......#############",
        "#######^^^^^^######^^^^^^######^^^^^^#############"
      ],
      exits: [
        { dir: "left", to: "K", col: 30, row: 11 },
        { dir: "right", to: "M", col: 1, row: 11 }
      ],
      rock: 3021840,
      edge: 16747050,
      sky: 1444356
    },
    {
      id: "M",
      name: "The Slag Pit",
      map: [
        "##################################",
        "#................................#",
        "#................................#",
        "#................................#",
        "#................................#",
        "#................................#",
        "#................................#",
        "###G.............................#",
        "...G.......####.......####.......Q",
        "...G.............................Q",
        "...G.............................Q",
        ".S.G...................O.........Q",
        "##################################",
        "##################################"
      ],
      exits: [
        { dir: "left", to: "L", col: 48, row: 11 },
        { dir: "right", to: "N", col: 1, row: 11 }
      ],
      rock: 3347468,
      edge: 16734746,
      sky: 1836546
    },
    {
      id: "N",
      name: "Heart of the Forge",
      map: [
        "####################################",
        "#..................................#",
        "#..................................#",
        "#..................................#",
        "#..................................#",
        "#..................................#",
        "#..................Y...............#",
        "###G...............................#",
        "...G......###..........###.........#",
        "...G...............................#",
        "...G...............................#",
        ".S.G...............................#",
        "####################################",
        "####################################"
      ],
      exits: [
        { dir: "left", to: "M", col: 32, row: 11 }
      ],
      rock: 2756616,
      edge: 16765034,
      sky: 2099714
    }
  ];
  var ROOMS = Object.fromEntries(ROOM_LIST.map((r) => [r.id, r]));

  // pad.js
  var ON_PS4 = /PlayStation/i.test(navigator.userAgent) || /[?&]ps4\b/.test(location.search);
  var PAD_STANDARD = { cross: 0, circle: 1, square: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, share: 8, options: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15, touchpad: 17 };
  var PAD_RAW_DS4 = { square: 0, cross: 1, circle: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, share: 8, options: 9, l3: 10, r3: 11, touchpad: 13 };
  var Pad = {
    connected: false,
    id: "",
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
    // sticks: y is up-positive on the left stick, raw on the right
    held: {},
    was: {},
    navAt: 0,
    navDir: "",
    lastPress: -1e9,
    lastRaw: "",
    poll() {
      this.was = this.held;
      this.held = {};
      this.x = this.y = this.rx = this.ry = 0;
      let list = [];
      try {
        list = navigator.getGamepads ? navigator.getGamepads() : navigator.webkitGetGamepads ? navigator.webkitGetGamepads() : [];
      } catch (e) {
      }
      let gp = null;
      for (let i = 0; i < (list ? list.length : 0); i++) if (list[i] && list[i].connected !== false) {
        gp = list[i];
        break;
      }
      this.connected = !!gp;
      if (!gp) return;
      this.id = gp.id || "";
      const raw = gp.mapping !== "standard" && !ON_PS4 && /054c|sony|wireless controller|dualshock/i.test(this.id);
      const map = raw ? PAD_RAW_DS4 : PAD_STANDARD;
      const down = (i) => {
        const b = gp.buttons[i];
        return !!b && (typeof b === "object" ? b.pressed || b.value > 0.5 : b > 0.5);
      };
      for (const k in map) if (down(map[k])) this.held[k] = true;
      for (let i = 0; i < gp.buttons.length; i++) if (down(i)) this.lastRaw = "button " + i;
      const ax = (i) => {
        const v = gp.axes[i] || 0, a = Math.abs(v);
        return a < 0.18 ? 0 : Math.sign(v) * Math.min(1, (a - 0.18) / 0.72);
      };
      this.x = ax(0);
      this.y = -ax(1);
      this.rx = ax(2);
      this.ry = ax(raw ? 5 : 3);
      if (raw && gp.axes.length > 9 && Math.abs(gp.axes[9]) <= 1.01) {
        const h = Math.round((gp.axes[9] + 1) * 3.5);
        if (h === 7 || h <= 1) this.held.up = true;
        if (h >= 1 && h <= 3) this.held.right = true;
        if (h >= 3 && h <= 5) this.held.down = true;
        if (h >= 5 && h <= 7) this.held.left = true;
      }
      for (const k in this.held) if (!this.was[k]) this.lastPress = performance.now();
    },
    hit(...names) {
      return names.some((n) => this.held[n] && !this.was[n]);
    },
    down(...names) {
      return names.some((n) => this.held[n]);
    },
    get active() {
      return !!(this.x || this.y || this.rx || this.ry || Object.keys(this.held).length);
    },
    get dx() {
      return (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0) || this.x;
    },
    get dy() {
      return (this.held.up ? 1 : 0) - (this.held.down ? 1 : 0) || this.y;
    },
    /** Direction for menus: fires once on a push, then repeats while held. */
    nav(t) {
      const x = this.dx, y = this.dy;
      const d = Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? "" : Math.abs(x) > Math.abs(y) ? x > 0 ? "right" : "left" : y > 0 ? "up" : "down";
      if (!d) {
        this.navDir = "";
        return "";
      }
      if (d !== this.navDir) {
        this.navDir = d;
        this.navAt = t + 380;
        return d;
      }
      if (t >= this.navAt) {
        this.navAt = t + 130;
        return d;
      }
      return "";
    }
  };
  var Menu = {
    el: null,
    root: null,
    index: -1,
    items(root) {
      return [...root.querySelectorAll("button, input[type=range]")].filter((e) => !e.disabled && e.getClientRects().length);
    },
    focus(e) {
      if (this.el && this.el !== e) this.el.classList.remove("padfocus");
      this.el = e;
      if (!e) return;
      e.classList.add("padfocus");
      try {
        e.focus();
      } catch (err) {
      }
      if (e.scrollIntoView) {
        try {
          e.scrollIntoView({ block: "nearest", inline: "nearest" });
        } catch (err) {
        }
      }
    },
    clear() {
      this.focus(null);
      this.root = null;
      this.index = -1;
    },
    ensure(root) {
      const list = this.items(root);
      const at = this.root === root && this.el ? list.indexOf(this.el) : -1;
      if (at >= 0) {
        this.index = at;
        return list;
      }
      if (this.root === root && this.index >= 0 && list.length) {
        this.focus(list[Math.min(this.index, list.length - 1)]);
        return list;
      }
      this.root = root;
      this.focus(list.find((e) => /\b(primary|hot)\b/.test(e.className)) || list[0] || null);
      return list;
    },
    move(root, dir) {
      const list = this.ensure(root), cur = this.el;
      if (!cur) return;
      if (cur.type === "range" && (dir === "left" || dir === "right")) {
        cur.value = +cur.value + (dir === "right" ? 1 : -1) * (+cur.step || 1);
        const ev = document.createEvent("Event");
        ev.initEvent("input", true, false);
        cur.dispatchEvent(ev);
        return;
      }
      const mid = (e) => {
        const r = e.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, r };
      };
      const a = mid(cur), horiz = dir === "left" || dir === "right", sign = dir === "right" || dir === "down" ? 1 : -1;
      let best = null, bestD = Infinity;
      for (const e of list) {
        if (e === cur) continue;
        const b = mid(e), along = (horiz ? b.x - a.x : b.y - a.y) * sign;
        const across = horiz ? Math.max(0, b.r.top - a.r.bottom, a.r.top - b.r.bottom) : Math.max(0, b.r.left - a.r.right, a.r.left - b.r.right);
        const off = Math.abs(horiz ? b.y - a.y : b.x - a.x);
        if (along < 4) continue;
        const d = along + across * 3 + off * 0.3 + (horiz && across > 0 ? 2e3 : 0);
        if (d < bestD) {
          bestD = d;
          best = e;
        }
      }
      if (best) this.focus(best);
    },
    /** One frame of controller input for a menu. Returns true if ✕ pressed something. */
    update(root, t) {
      this.ensure(root);
      const d = Pad.nav(t);
      if (d) this.move(root, d);
      if (Pad.hit("cross") && this.el && this.el.type !== "range") {
        this.el.click();
        return true;
      }
      return false;
    }
  };
  ["click", "mousedown", "keydown"].forEach((type) => addEventListener(type, (e) => {
    if (ON_PS4 && e.isTrusted && performance.now() - Pad.lastPress < 350) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true));
  var KEYCODES = { 13: "Enter", 27: "Escape", 32: "Space", 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown" };
  var codeOf = (e) => e.code || KEYCODES[e.keyCode] || "";

  // game.js
  var T = 32;
  var VIEW_H = 416;
  var FONT = "'Avenir Next', 'Avenir', 'Segoe UI', system-ui, -apple-system, sans-serif";
  var rand = (a, b) => a + Math.random() * (b - a);
  var clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  var hypot = Math.hypot;
  var col = (hex, a = 1) => `rgba(${hex >> 16 & 255},${hex >> 8 & 255},${hex & 255},${a})`;
  function rectsIntersect(a, b) {
    return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  }
  function rectContains(r, p) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }
  function inset(r, dx, dy) {
    return { x: r.x + dx, y: r.y + dy, w: r.w - 2 * dx, h: r.h - 2 * dy };
  }
  var vibrateOK = typeof navigator !== "undefined" && "vibrate" in navigator;
  function haptic(intensity = 1) {
    if (vibrateOK) {
      try {
        navigator.vibrate(Math.round(8 + 14 * intensity));
      } catch (e) {
        vibrateOK = false;
      }
    }
  }
  var store = (() => {
    let ls = null;
    try {
      ls = window.localStorage;
      ls.setItem("ef.test", "1");
      ls.removeItem("ef.test");
    } catch (e) {
      ls = null;
    }
    const mem = {};
    return {
      get: (k) => {
        var _a;
        return ls ? ls.getItem(k) : (_a = mem[k]) != null ? _a : null;
      },
      set: (k, v) => ls ? ls.setItem(k, String(v)) : mem[k] = String(v),
      del: (k) => ls ? ls.removeItem(k) : delete mem[k],
      keys: () => ls ? Object.keys(ls) : Object.keys(mem)
    };
  })();
  var BOSS_KEYS = ["warden", "matron", "forgefather", "seer", "slagmaw", "tyrant"];
  var Save = {
    bool: (k) => store.get(k) === "true",
    setBool: (k, v) => store.set(k, v ? "true" : "false"),
    get hasSave() {
      return this.bool("ef.hasSave");
    },
    set hasSave(v) {
      this.setBool("ef.hasSave", v);
    },
    get hasUpdraft() {
      return this.bool("ef.updraft");
    },
    set hasUpdraft(v) {
      this.setBool("ef.updraft", v);
    },
    get hasDash() {
      return this.bool("ef.dash");
    },
    set hasDash(v) {
      this.setBool("ef.dash", v);
    },
    get hasParry() {
      return this.bool("ef.parry");
    },
    set hasParry(v) {
      this.setBool("ef.parry", v);
    },
    isDefeated(b) {
      return this.bool("ef.defeated." + b);
    },
    setDefeated(b) {
      this.setBool("ef.defeated." + b, true);
    },
    isDoorOpen(r) {
      return this.bool("ef.door." + r);
    },
    setDoorOpen(r) {
      this.setBool("ef.door." + r, true);
    },
    get saveRoom() {
      var _a;
      return (_a = store.get("ef.room")) != null ? _a : START.room;
    },
    set saveRoom(v) {
      store.set("ef.room", v);
    },
    get saveCol() {
      const v = store.get("ef.col");
      return v == null ? START.col : +v;
    },
    set saveCol(v) {
      store.set("ef.col", v);
    },
    get saveRow() {
      const v = store.get("ef.row");
      return v == null ? START.row : +v;
    },
    set saveRow(v) {
      store.set("ef.row", v);
    },
    get hasTriple() {
      return this.bool("ef.triple");
    },
    set hasTriple(v) {
      this.setBool("ef.triple", v);
    },
    get maxHp() {
      const v = store.get("ef.maxhp");
      return v == null ? 5 : +v;
    },
    set maxHp(v) {
      store.set("ef.maxhp", v);
    },
    /** Damage multiplier from the settings slider (0.5x to 10x). Kept across new journeys. */
    get damage() {
      var _a;
      const v = +((_a = store.get("ef.damage")) != null ? _a : 1);
      return v > 0 ? v : 1;
    },
    set damage(v) {
      store.set("ef.damage", v);
    },
    get bestTime() {
      var _a;
      return +((_a = store.get("ef.best")) != null ? _a : 0);
    },
    set bestTime(v) {
      store.set("ef.best", v);
    },
    bossesDefeated() {
      return BOSS_KEYS.filter((k) => this.isDefeated(k)).length;
    },
    resetProgress() {
      for (const k of store.keys()) if (k.startsWith("ef.") && k !== "ef.best" && k !== "ef.damage") store.del(k);
    }
  };
  var Body = class {
    constructor(w, h) {
      this.x = 0;
      this.y = 0;
      this.w = w;
      this.h = h;
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.hitWallLeft = false;
      this.hitWallRight = false;
      this.hitCeiling = false;
    }
    get rect() {
      return { x: this.x - this.w / 2, y: this.y, w: this.w, h: this.h };
    }
    get center() {
      return { x: this.x, y: this.y + this.h / 2 };
    }
  };
  var ctx;
  var now = 0;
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
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
  }
  function rrect(cx, cy, w, h, r, fill, stroke, lw) {
    pathRRect(cx, cy, w, h, r);
    paint(fill, stroke, lw);
  }
  function circle(x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    paint(fill, stroke, lw);
  }
  function ellipse(x, y, w, h, fill, stroke, lw) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
    paint(fill, stroke, lw);
  }
  function poly(pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    paint(fill, stroke, lw);
  }
  function glowOrb(x, y, r, hex, glow, alpha = 1) {
    if (glow > 0) {
      const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r + glow * 1.6);
      g.addColorStop(0, col(hex, 0.55 * alpha));
      g.addColorStop(1, col(hex, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r + glow * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    circle(x, y, r, col(hex, alpha));
  }
  var pulse = (period, lo, hi, offset = 0) => lo + (hi - lo) * (0.5 - 0.5 * Math.cos((now + offset) / period * Math.PI * 2));
  var P = { dashSpeed: 560, dashTime: 0.17, parryWindow: 0.22, runSpeed: 200, gravity: 1500, jumpSpeed: 600, maxFall: 900 };
  var Player = class {
    constructor() {
      this.body = new Body(18, 28);
      this.facing = 1;
      this.maxHp = 5;
      this.hp = 5;
      this.invuln = 0;
      this.coyote = 0;
      this.jumpBuffer = 0;
      this.airJumps = 0;
      this.attackTimer = 0;
      this.attackCooldown = 0;
      this.swingId = 0;
      this.lastSafe = { x: 0, y: 0 };
      this.dashTimer = 0;
      this.dashCooldown = 0;
      this.airDashUsed = false;
      this.parryTimer = 0;
      this.parryCooldown = 0;
      this.slashT = 99;
      this.parryRingT = 99;
      this.alpha = 1;
      this.yScale = 1;
      this.hidden = false;
    }
    get isDashing() {
      return this.dashTimer > 0;
    }
    get attackRect() {
      const reach = 38, b = this.body;
      const x = this.facing > 0 ? b.x + b.w / 2 - 4 : b.x - b.w / 2 - reach + 4;
      return { x, y: b.y - 4, w: reach, h: b.h + 10 };
    }
    updateLook() {
      const b = this.body;
      if (this.isDashing) {
        this.alpha = 1;
        this.yScale = 0.8;
        return;
      }
      this.alpha = this.invuln > 0 ? Math.floor(this.invuln * 20) % 2 === 0 ? 0.35 : 1 : 1;
      if (!b.onGround) this.yScale = b.vy > 0 ? 1.08 : 0.96;
      else this.yScale = Math.abs(b.vx) > 10 ? 1 + 0.04 * Math.sin(now * 18) : 1;
    }
    draw(dt) {
      if (this.hidden) return;
      this.slashT += dt;
      this.parryRingT += dt;
      const b = this.body;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.globalAlpha = this.alpha;
      ctx.save();
      ctx.scale(this.facing, this.yScale);
      rrect(0, 10, 18, 20, 6, col(3878730), col(1774628), 1.5);
      rrect(-1, 19, 20, 4, 2, col(14243627));
      circle(0, 24, 8, col(4864862), col(1774628), 1.5);
      glowOrb(4, 25, 2.2, 16761961, 2);
      glowOrb(-9, 8, 3.5, 16751164, 5, pulse(1, 1, 0.6));
      if (this.slashT < 0.14) {
        const k = this.slashT / 0.14;
        ctx.save();
        ctx.translate(10, 14);
        ctx.scale(1 + 0.25 * k, 1 + 0.25 * k);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(0, 0, 26, -1.1, 1.1, false);
        ctx.strokeStyle = col(16757596, 0.35 * (1 - k));
        ctx.lineWidth = 11;
        ctx.stroke();
        ctx.strokeStyle = col(16757596, 1 - k);
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      const pw = P.parryWindow;
      if (this.parryRingT < pw + 0.1) {
        const t = this.parryRingT;
        const s = 0.7 + 0.4 * Math.min(1, t / pw);
        const a = t < pw ? 1 : 1 - (t - pw) / 0.1;
        ctx.globalAlpha = this.alpha * a;
        ctx.beginPath();
        ctx.arc(0, 14, 24 * s, 0, Math.PI * 2);
        ctx.fillStyle = col(10479871, 0.12);
        ctx.fill();
        ctx.strokeStyle = col(10479871, 0.35);
        ctx.lineWidth = 9;
        ctx.stroke();
        ctx.strokeStyle = col(10479871);
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
    }
  };
  var Enemy = class {
    constructor(kind, x, y) {
      this.kind = kind;
      this.body = kind === "crawler" ? new Body(26, 18) : new Body(20, 16);
      this.hp = kind === "crawler" ? 2 : 1;
      this.body.x = x;
      this.body.y = y;
      this.dir = -1;
      this.lastSwing = -1;
      this.dead = false;
      this.stun = 0;
      this.phase = rand(0, 6.28);
      this.look = 1;
      this.flashT = 99;
    }
    update(dt, g) {
      const b = this.body;
      if (this.kind === "crawler") {
        if (this.stun > 0) {
          this.stun -= dt;
          b.vx *= 0.9;
        } else b.vx = this.dir * 55;
        b.vy = Math.max(b.vy - P.gravity * dt, -P.maxFall);
        g.move(b, dt);
        if (b.hitWallLeft) this.dir = 1;
        else if (b.hitWallRight) this.dir = -1;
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
        if (this.stun > 0) {
          this.stun -= dt;
          b.vx *= 0.92;
          b.vy *= 0.92;
        } else if (dist < 230 && g.state === "playing") {
          b.vx = dx / dist * 85;
          b.vy = dy / dist * 85 + Math.sin(this.phase) * 40;
        } else {
          b.vx = Math.sin(this.phase * 0.5) * 30;
          b.vy = Math.cos(this.phase) * 30;
        }
        g.move(b, dt);
        this.look = dx < 0 ? -1 : 1;
      }
    }
    hit(fromX, dmg = 1) {
      this.hp -= dmg;
      this.stun = 0.25;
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
        ellipse(0, 9, 28, 18, col(7219740), col(2756362), 1.5);
        for (let i = 0; i < 3; i++) glowOrb((i - 1) * 7, 13, 2.5, 16747066, 2);
        circle(10, 8, 2, col(16773280));
      } else {
        const ws = 0.2 + 0.8 * Math.cos((now + this.phase) / 0.24 * Math.PI * 2);
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * 4, 9);
          ctx.scale(1, ws);
          poly([[0, 0], [side * 16, 6], [side * 12, -4]], col(6046832));
          ctx.restore();
        }
        circle(0, 8, 7, col(3811908), col(10123960), 1);
        glowOrb(3, 9, 1.8, 10485728, 2);
      }
      ctx.restore();
    }
  };
  var Projectile = class {
    constructor(kind, pos, vel, color = 16757066, radius = 7) {
      this.kind = kind;
      this.pos = __spreadValues({}, pos);
      this.vel = __spreadValues({}, vel);
      this.origin = __spreadValues({}, pos);
      this.dead = false;
      this.reflected = false;
      this.color = color;
      this.radius = radius;
      if (kind === "fireball") {
        this.size = { w: radius * 1.7, h: radius * 1.7 };
        this.life = 6;
      } else {
        this.size = { w: 16, h: 26 };
        this.life = 3;
      }
    }
    reflect(target) {
      this.reflected = true;
      this.life = 4;
      const dx = target.x - this.pos.x, dy = target.y - this.pos.y;
      const d = Math.max(1, hypot(dx, dy));
      this.vel = { x: dx / d * 420, y: dy / d * 420 };
    }
    get rect() {
      return { x: this.pos.x - this.size.w / 2, y: this.pos.y - this.size.h / 2, w: this.size.w, h: this.size.h };
    }
    draw() {
      ctx.save();
      ctx.translate(this.pos.x, this.pos.y);
      if (this.friendly) {
        const a = Math.atan2(this.vel.y, this.vel.x);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(-8, 0, 12, 3.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = col(16765562, 0.35);
        ctx.fill();
        glowOrb(0, 0, this.radius, 16773296, 5);
        circle(0, 0, this.radius, null, col(16751178), 1.5);
      } else if (this.kind === "fireball") {
        const fill = this.reflected ? 10479871 : this.color;
        glowOrb(0, 0, this.radius, fill, 6);
        circle(0, 0, this.radius, null, this.reflected ? "#fff" : col(16730650), 2);
      } else {
        ctx.scale(1, Math.floor(now / 0.08) % 2 === 0 ? 1.2 : 0.9);
        ctx.beginPath();
        ctx.moveTo(-10, -13);
        ctx.quadraticCurveTo(0, 26, 10, -13);
        ctx.closePath();
        ctx.strokeStyle = col(16742954, 0.3);
        ctx.lineWidth = 8;
        ctx.stroke();
        paint(col(16742954, 0.85), col(16765562), 2);
      }
      ctx.restore();
    }
  };
  var Turret = class {
    constructor(pos) {
      this.pos = pos;
      this.timer = 1.2;
      this.alive = true;
      this.fade = 1;
    }
    get rect() {
      return { x: this.pos.x - 13, y: this.pos.y - 13, w: 26, h: 26 };
    }
    draw(dt) {
      if (!this.alive) this.fade -= dt / 0.25;
      if (this.fade <= 0) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.fade);
      rrect(this.pos.x, this.pos.y, 26, 26, 5, col(3814464), col(1314842), 2);
      const a = pulse(1.2, 1, 0.5);
      glowOrb(this.pos.x, this.pos.y, 6, 16734762, 5, a);
      circle(this.pos.x, this.pos.y, 6, null, col(16765562, a), 2);
      ctx.restore();
    }
  };
  var BossBase = class {
    constructor(name, key, w, h, hp, x, y) {
      this.name = name;
      this.key = key;
      this.body = new Body(w, h);
      this.body.x = x;
      this.body.y = y;
      this.maxHp = hp;
      this.hp = hp;
      this.facing = -1;
      this.lastSwing = -1;
      this.awake = false;
      this.introT = 0;
      this.dying = false;
      this.deathT = 0;
      this.stagger = 0;
      this.flashT = 99;
      this.yScale = 1;
    }
    get phase2() {
      return this.hp <= this.maxHp / 2;
    }
    get vulnerable() {
      return this.awake && this.introT <= 0 && !this.dying;
    }
    get contactRect() {
      return inset(this.body.rect, 6, 4);
    }
    get core() {
      return this.body.center;
    }
    wake() {
      this.awake = true;
      this.introT = 1.4;
    }
    update() {
    }
    hit(dmg) {
      this.hp -= dmg;
      this.flashT = 0;
      return true;
    }
    parried() {
      this.stagger = 0.9;
      this.body.vx = 0;
    }
    draw(dt) {
      var _a;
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
      (_a = this.drawExtra) == null ? void 0 : _a.call(this);
      ctx.restore();
    }
  };
  var BOX_STROKE = col(1313290);
  var Warden = class extends BossBase {
    constructor(x, y) {
      super("THE MOLTEN WARDEN", "warden", 54, 72, 26, x, y);
      this.state = "idle";
      this.t = 0.4;
      this.enraged = false;
    }
    parried() {
      super.parried();
      this.state = "idle";
      this.t = 1;
    }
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
            b.vx = 0;
            this.facing = px < b.x ? -1 : 1;
            this.t -= dt;
            if (this.t <= 0) this.chooseNext();
            break;
          case "walk":
            this.facing = px < b.x ? -1 : 1;
            b.vx = this.facing * (this.phase2 ? 150 : 95);
            this.t -= dt;
            if (this.t <= 0 || Math.abs(px - b.x) < 24) {
              this.state = "idle";
              this.t = this.phase2 ? 0.25 : 0.45;
            }
            break;
          case "leapWindup":
            b.vx = 0;
            this.t -= dt;
            if (this.t <= 0) {
              this.state = "leaping";
              b.vy = 820;
              b.onGround = false;
              b.vx = clamp((px - b.x) / 1.1, -360, 360);
            }
            break;
          case "leaping":
            if (b.onGround && b.vy <= 0) {
              b.vx = 0;
              g.bossLanded(this);
              this.state = "idle";
              this.t = this.phase2 ? 0.45 : 0.8;
              if (this.phase2) {
                const px2 = g.player.body.x;
                for (const off of [-56, 56]) g.addHazard({ kind: "column", x: clamp(px2 + off, 2 * T, g.roomW - 2 * T), w: 40, warn: 0.7, active: 0.4, color: 16742954 });
              }
            }
            break;
          case "volleyWindup":
            b.vx = 0;
            this.t -= dt;
            if (this.t <= 0) {
              const spreads = this.hp <= this.maxHp / 4 ? [-0.4, -0.2, 0, 0.2, 0.4] : [-0.25, 0, 0.25];
              g.fireSpread({ x: b.x + this.facing * 20, y: b.y + 50 }, spreads, 230);
              this.state = "idle";
              this.t = this.phase2 ? 0.55 : 0.9;
            }
            break;
        }
      }
      if (this.phase2 && !this.enraged) {
        this.enraged = true;
        g.showBanner("The Warden's core ignites!", 2);
      }
      b.vy = Math.max(b.vy - P.gravity * dt, -1e3);
      g.move(b, dt);
      this.yScale = this.state === "leapWindup" || this.state === "volleyWindup" ? 0.86 : this.state === "leaping" ? 1.08 : 1;
    }
    chooseNext() {
      const r = Math.random();
      if (this.phase2 && r < 0.35) {
        this.state = "volleyWindup";
        this.t = 0.5;
      } else if (r < (this.phase2 ? 0.7 : 0.55)) {
        this.state = "leapWindup";
        this.t = this.phase2 ? 0.32 : 0.5;
      } else {
        this.state = "walk";
        this.t = 1.2;
      }
    }
    drawVisual() {
      rrect(0, 30, 54, 52, 12, col(3811882), BOX_STROKE, 2);
      for (const s2 of [-1, 1]) {
        circle(s2 * 30, 48, 13, col(4994352), BOX_STROKE, 2);
        rrect(s2 * 14, 6, 14, 12, 3, col(2760222));
        poly([[s2 * 10, 72], [s2 * 22, 90], [s2 * 16, 70]], col(1971220), col(16742954), 2);
      }
      rrect(0, 66, 34, 22, 6, col(4863280), BOX_STROKE, 2);
      ctx.save();
      ctx.shadowColor = col(16765562);
      ctx.shadowBlur = ON_PS4 ? 0 : 8;
      rrect(5, 67, 22, 4, 2, col(16765562));
      ctx.restore();
      ctx.beginPath();
      ctx.moveTo(-20, 14);
      ctx.lineTo(-8, 26);
      ctx.lineTo(-14, 40);
      ctx.moveTo(18, 12);
      ctx.lineTo(10, 28);
      ctx.lineTo(20, 44);
      ctx.lineJoin = "round";
      ctx.strokeStyle = col(16738842, 0.35);
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = col(16738842);
      ctx.lineWidth = 2;
      ctx.stroke();
      const s = pulse(0.8, 1, 1.15);
      const fill = this.enraged ? 16773296 : 16738842;
      glowOrb(0, 34, 10 * s, fill, this.enraged ? 12 : 6);
      circle(0, 34, 10 * s, null, col(16765562), 2);
    }
  };
  var Matron = class extends BossBase {
    constructor(x, y) {
      super("THE GLOOMWING MATRON", "matron", 60, 40, 28, x, y);
      this.homeY = y;
      this.state = "hover";
      this.t = 1.2;
      this.target = { x: 0, y: 0 };
      this.clock = 0;
      this.flap = 1;
    }
    get contactRect() {
      return inset(this.body.rect, 8, 6);
    }
    parried() {
      super.parried();
      this.stagger = 1.6;
      this.state = "recover";
      this.t = 2;
    }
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
          this.t -= dt;
          if (this.t <= 0) this.chooseNext();
          break;
        }
        case "swoopWindup":
          this.t -= dt;
          b.y += 40 * dt;
          if (this.t <= 0) {
            this.state = "swoop";
            this.target = { x: pc.x, y: pc.y };
            this.t = 1.3;
          }
          break;
        case "swoop": {
          const c = b.center;
          const dx = this.target.x - c.x, dy = this.target.y - c.y;
          const d = Math.max(1, hypot(dx, dy));
          const step = Math.min(d, (this.phase2 ? 540 : 440) * dt);
          b.x += dx / d * step;
          b.y += dy / d * step;
          this.t -= dt;
          if (d < 8 || this.t <= 0) {
            this.state = "recover";
            this.t = 0.9;
          }
          break;
        }
        case "recover":
          if (this.stagger > 0) {
            this.stagger -= dt;
            b.y = Math.max(b.y - 60 * dt, 70);
          } else {
            b.y += (this.homeY - b.y) * Math.min(1, dt * 2.5);
            this.t -= dt;
            if (this.t <= 0) {
              this.state = "hover";
              this.t = this.phase2 ? 0.9 : 1.4;
            }
          }
          break;
        case "volley":
          this.t -= dt;
          if (this.t <= 0) {
            g.fireSpread({ x: b.x + this.facing * 16, y: b.y + 16 }, this.phase2 ? [-0.3, -0.1, 0.1, 0.3] : [-0.2, 0, 0.2], 210, 12618495);
            if (this.phase2) {
              g.ashRain(4);
              const c = b.center;
              g.addRing({ x: c.x, y: c.y, speed: 210, maxR: 560, w: 10, color: 12618495 });
            }
            this.state = "hover";
            this.t = this.phase2 ? 1 : 1.5;
          }
          break;
      }
      b.x = clamp(b.x, 160, g.roomW - 60);
      b.y = clamp(b.y, 66, g.roomH - 90);
      this.yScale = this.state === "swoopWindup" ? 0.85 : 1;
    }
    chooseNext() {
      if (Math.random() < (this.phase2 ? 0.5 : 0.55)) {
        this.state = "swoopWindup";
        this.t = this.phase2 ? 0.4 : 0.6;
      } else {
        this.state = "volley";
        this.t = 0.45;
      }
    }
    drawVisual() {
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(s * 8, 24);
        ctx.scale(1, this.flap);
        poly([[0, 0], [s * 58, 26], [s * 50, 4], [s * 62, -8], [s * 30, -12]], col(4861798), col(11832032), 2);
        ctx.restore();
      }
      ellipse(0, 20, 46, 36, col(2891324), col(788500), 2);
      poly([[8, 34], [26, 50], [18, 32]], col(9067192));
      glowOrb(14, 24, 4, 10485728, 5);
      glowOrb(5, 25, 3, 10485728, 4);
      poly([[20, 20], [34, 14], [20, 14]], col(14205861));
    }
  };
  var Forgefather = class extends BossBase {
    constructor(x, y) {
      super("THE FORGEFATHER", "forgefather", 60, 84, 32, x, y);
      this.state = "idle";
      this.t = 0.6;
      this.shield = true;
      this.shieldT = 0;
      this.announced = false;
    }
    get core() {
      return { x: this.body.x, y: this.body.y + 48 };
    }
    hit(dmg, reflected) {
      if (this.shield) {
        if (reflected) {
          this.breakShield();
          this.hp -= dmg / 3;
          this.flashT = 0;
          return true;
        }
        return false;
      }
      this.hp -= dmg;
      this.flashT = 0;
      return true;
    }
    parried() {
      if (this.state === "charge" || this.state === "chargeWindup") this.breakShield();
      super.parried();
      this.state = "idle";
      this.t = 1.1;
    }
    breakShield() {
      if (!this.shield) return;
      this.shield = false;
      this.shieldT = this.phase2 ? 4.5 : 5.5;
      this.stagger = 1;
      this.state = "idle";
      this.t = 1;
      this.body.vx = 0;
    }
    update(dt, g) {
      if (!this.awake || this.dying) return;
      const b = this.body, px = g.player.body.x;
      this.stagger = Math.max(0, this.stagger - dt);
      if (!this.shield) {
        this.shieldT -= dt;
        if (this.shieldT <= 0) this.shield = true;
      }
      if (!this.announced && this.introT <= 0) {
        this.announced = true;
        g.showBanner("His shield turns blades. Turn his own fire back on him.", 3);
      }
      if (this.introT > 0) {
        this.introT -= dt;
        this.facing = px < b.x ? -1 : 1;
      } else {
        switch (this.state) {
          case "idle":
            b.vx = 0;
            this.facing = px < b.x ? -1 : 1;
            this.t -= dt;
            if (this.t <= 0) this.chooseNext();
            break;
          case "walk":
            this.facing = px < b.x ? -1 : 1;
            b.vx = this.facing * 80;
            this.t -= dt;
            if (this.t <= 0 || Math.abs(px - b.x) < 30) {
              this.state = "idle";
              this.t = 0.4;
            }
            break;
          case "lobWindup":
            this.t -= dt;
            if (this.t <= 0) {
              g.fireSpread({ x: b.x + this.facing * 30, y: b.y + 62 }, this.phase2 ? [-0.18, 0.18] : [0], 200, 16765562, 11);
              this.state = "idle";
              this.t = this.phase2 ? 0.8 : 1.1;
            }
            break;
          case "chargeWindup":
            this.t -= dt;
            if (this.t <= 0) {
              this.state = "charge";
              this.t = 1.6;
            }
            break;
          case "charge":
            b.vx = this.facing * (this.phase2 ? 470 : 400);
            this.t -= dt;
            if (b.hitWallLeft || b.hitWallRight || this.t <= 0) {
              if (b.hitWallLeft || b.hitWallRight) g.bossHitWall(this);
              this.state = "idle";
              this.t = 0.9;
              b.vx = 0;
            }
            break;
          case "slamWindup":
            b.vx = 0;
            this.t -= dt;
            if (this.t <= 0) {
              this.state = "slamming";
              b.vy = 760;
              b.onGround = false;
              b.vx = clamp(px - b.x, -320, 320);
            }
            break;
          case "slamming":
            if (b.onGround && b.vy <= 0) {
              b.vx = 0;
              g.bossLanded(this);
              this.state = "idle";
              this.t = 0.7;
              g.addRing({ x: b.x, y: b.y + 10, speed: 260, maxR: 620, w: 12, color: 16765562 });
            }
            break;
        }
      }
      b.vy = Math.max(b.vy - P.gravity * dt, -1e3);
      g.move(b, dt);
      const s = this.state;
      this.yScale = s === "lobWindup" || s === "chargeWindup" || s === "slamWindup" ? 0.88 : s === "charge" ? 0.95 : s === "slamming" ? 1.06 : 1;
    }
    chooseNext() {
      const r = Math.random();
      const lob = this.shield ? 0.5 : 0.25;
      if (r < lob) {
        this.state = "lobWindup";
        this.t = 0.55;
      } else if (r < lob + 0.25) {
        this.state = "chargeWindup";
        this.t = 0.65;
      } else if (this.phase2 && r < lob + 0.45) {
        this.state = "slamWindup";
        this.t = 0.4;
      } else {
        this.state = "walk";
        this.t = 1;
      }
    }
    drawVisual() {
      rrect(-14, 8, 20, 16, 3, col(1709076));
      rrect(14, 8, 20, 16, 3, col(1709076));
      rrect(0, 42, 62, 56, 10, col(3025456), BOX_STROKE, 2);
      rrect(0, 30, 44, 10, 3, col(5917242));
      poly([[-24, 70], [30, 70], [22, 86], [-18, 86]], col(4538442), BOX_STROKE, 2);
      ctx.save();
      ctx.shadowColor = col(16769162);
      ctx.shadowBlur = ON_PS4 ? 0 : 8;
      rrect(6, 78, 26, 5, 2, col(16769162));
      ctx.restore();
      for (let i = 0; i < 3; i++) {
        const sy = pulse(0.4 + i * 0.05, 1, 1.5);
        ctx.save();
        ctx.translate((i - 1) * 14, 92);
        ctx.scale(1, sy);
        glowOrb(0, 0, 5, 16747050, 6);
        ctx.restore();
      }
      rrect(36, 40, 10, 34, 3, col(3813944), BOX_STROKE, 2);
      rrect(38, 60, 26, 18, 3, col(5920096), BOX_STROKE, 2);
      glowOrb(0, 48, 8, 16738842, 8);
    }
    drawExtra() {
      if (!this.shield) return;
      const a = pulse(1, 1, 0.6);
      ctx.save();
      ellipse(0, 44, 96, 110, col(6996223, 0.15 * a), null);
      ctx.beginPath();
      ctx.ellipse(0, 44, 48, 55, 0, 0, Math.PI * 2);
      ctx.strokeStyle = col(10479871, 0.3 * a);
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = col(10479871, 0.9 * a);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  };
  var Seer = class extends BossBase {
    constructor(x, y) {
      super("THE ASHEN SEER", "seer", 44, 56, 30, x, y);
      this.homeY = y;
      this.state = "hover";
      this.t = 1;
      this.clock = 0;
      this.fade = 1;
      this.tx = x;
    }
    get contactRect() {
      return inset(this.body.rect, 6, 6);
    }
    get vulnerable() {
      return this.awake && this.introT <= 0 && !this.dying && this.fade > 0.5;
    }
    parried() {
      super.parried();
      this.stagger = 1.2;
      this.state = "hover";
      this.t = 1.4;
    }
    update(dt, g) {
      if (!this.awake || this.dying) return;
      const b = this.body, pc = g.player.body.center;
      this.clock += dt;
      this.facing = pc.x < b.x ? -1 : 1;
      this.stagger = Math.max(0, this.stagger - dt);
      if (this.introT > 0) {
        this.introT -= dt;
        b.y = this.homeY + Math.sin(this.clock * 3) * 8;
        return;
      }
      switch (this.state) {
        case "hover":
          b.x += (this.tx - b.x) * Math.min(1, dt * 1.5);
          b.y += (this.homeY + Math.sin(this.clock * 2) * 12 - b.y) * Math.min(1, dt * 2);
          this.t -= dt;
          if (this.t <= 0 && this.stagger <= 0) this.chooseNext();
          break;
        case "vanish":
          this.fade = Math.max(0, this.fade - dt / 0.3);
          this.t -= dt;
          if (this.t <= 0) {
            b.x = clamp(pc.x + (Math.random() < 0.5 ? -1 : 1) * rand(140, 240), 5 * T, g.roomW - 3 * T);
            this.tx = b.x;
            this.state = "appear";
            this.t = 0.3;
          }
          break;
        case "appear":
          this.fade = Math.min(1, this.fade + dt / 0.3);
          this.t -= dt;
          if (this.t <= 0) {
            this.state = "hover";
            this.t = this.phase2 ? 0.5 : 0.8;
          }
          break;
        case "erupt":
          this.t -= dt;
          if (this.t <= 0) {
            const n = this.phase2 ? 5 : 3;
            for (let i = 0; i < n; i++) {
              const x = clamp(pc.x + (i - (n - 1) / 2) * 72 + rand(-14, 14), 2 * T, g.roomW - 2 * T);
              g.addHazard({ kind: "circle", x, y: g.floorBelow(x, pc.y + T) + 14, r: 42, warn: 0.85, active: 0.35, color: 16742954 });
            }
            this.state = "hover";
            this.t = this.phase2 ? 1 : 1.4;
          }
          break;
        case "nova":
          this.t -= dt;
          if (this.t <= 0) {
            const n = this.phase2 ? 16 : 10, off = rand(0, 6.28), c = b.center;
            for (let i = 0; i < n; i++) {
              const a = off + i * Math.PI * 2 / n;
              g.projectiles.push(new Projectile("fireball", c, { x: Math.cos(a) * 170, y: Math.sin(a) * 170 }, 12618495, 6));
            }
            if (this.phase2) g.addRing({ x: c.x, y: c.y, speed: 230, maxR: 560, w: 10, color: 12618495 });
            this.state = "hover";
            this.t = 1.2;
          }
          break;
      }
      b.x = clamp(b.x, 4 * T, g.roomW - 2 * T);
      b.y = clamp(b.y, 70, g.roomH - 90);
    }
    chooseNext() {
      const r = Math.random();
      if (r < 0.3) {
        this.state = "vanish";
        this.t = 0.35;
      } else if (r < 0.68) {
        this.state = "erupt";
        this.t = 0.5;
      } else {
        this.state = "nova";
        this.t = 0.6;
      }
    }
    drawVisual() {
      ctx.globalAlpha *= this.fade;
      const casting = this.state === "erupt" || this.state === "nova";
      for (let i = 0; i < 3; i++) {
        const a = now * 2 + i * Math.PI * 2 / 3;
        glowOrb(Math.cos(a) * 30, 30 + Math.sin(a) * 12, 3, 12618495, 4);
      }
      poly([[-20, 0], [20, 0], [12, 40], [-12, 40]], col(2761272), col(788500), 2);
      poly([[-20, 0], [-8, 0], [-14, 18]], col(3944274));
      poly([[20, 0], [8, 0], [14, 18]], col(3944274));
      circle(0, 46, 12, col(3813198), col(788500), 2);
      ellipse(3, 45, 14, 10, col(14205861));
      glowOrb(0, 46, 2, 12618495, 3);
      glowOrb(6, 46, 2, 12618495, 3);
      const hand = casting ? 7 : 4;
      glowOrb(-18, 26, hand, 16751178, casting ? 10 : 4);
      glowOrb(18, 26, hand, 16751178, casting ? 10 : 4);
    }
  };
  var Slagmaw = class extends BossBase {
    constructor(x, y) {
      super("SLAGMAW", "slagmaw", 84, 74, 40, x, y);
      this.state = "idle";
      this.t = 0.8;
    }
    parried() {
      super.parried();
      this.state = "idle";
      this.t = 1;
    }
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
            b.vx = 0;
            this.facing = px < b.x ? -1 : 1;
            this.t -= dt;
            if (this.t <= 0) this.chooseNext();
            break;
          case "walk":
            this.facing = px < b.x ? -1 : 1;
            b.vx = this.facing * (this.phase2 ? 110 : 70);
            this.t -= dt;
            if (this.t <= 0 || Math.abs(px - b.x) < 40) {
              this.state = "idle";
              this.t = 0.4;
            }
            break;
          case "poundWindup":
            b.vx = 0;
            this.t -= dt;
            if (this.t <= 0) {
              this.state = "pounding";
              b.vy = 700;
              b.onGround = false;
              b.vx = clamp((px - b.x) / 1, -260, 260);
            }
            break;
          case "pounding":
            if (b.onGround && b.vy <= 0) {
              b.vx = 0;
              g.bossLanded(this);
              g.addRing({ x: b.x, y: b.y + 10, speed: 270, maxR: 640, w: 14, color: 16742954 });
              this.state = "idle";
              this.t = this.phase2 ? 0.5 : 0.8;
            }
            break;
          case "geyser":
            b.vx = 0;
            this.t -= dt;
            if (this.t <= 0) {
              const waves = this.phase2 ? 2 : 1;
              for (let w = 0; w < waves; w++) {
                const n = 5, span = g.roomW - 7 * T, off = rand(0, span / n) + w * (span / n / 2);
                for (let i = 0; i < n; i++) {
                  const x = 5 * T + (off + i * span / n) % span;
                  g.addHazard({ kind: "column", x, w: 46, warn: 1 + w * 0.8, active: 0.5, color: 16734746 });
                }
              }
              this.state = "idle";
              this.t = this.phase2 ? 1.2 : 1.6;
            }
            break;
          case "meteor":
            b.vx = 0;
            this.t -= dt;
            if (this.t <= 0) {
              const n = this.phase2 ? 8 : 6;
              for (let i = 0; i < n; i++) {
                const x = clamp(px + rand(-300, 300), 4 * T, g.roomW - 2 * T);
                g.addHazard({ kind: "circle", meteor: true, x, y: g.floorBelow(x, g.roomH - 2 * T) + 12, r: 38, warn: 1.1 + i * 0.12, active: 0.3, color: 16752704 });
              }
              this.state = "idle";
              this.t = 1.3;
            }
            break;
          case "spit":
            b.vx = 0;
            this.t -= dt;
            if (this.t <= 0) {
              g.fireSpread({ x: b.x + this.facing * 36, y: b.y + 56 }, this.phase2 ? [-0.35, -0.12, 0.12, 0.35] : [-0.2, 0, 0.2], 240, 16747066, 9);
              this.state = "idle";
              this.t = 0.8;
            }
            break;
        }
      }
      b.vy = Math.max(b.vy - P.gravity * dt, -1e3);
      g.move(b, dt);
      const s = this.state;
      this.yScale = s === "poundWindup" || s === "geyser" || s === "meteor" ? 0.88 : s === "pounding" ? 1.08 : 1;
    }
    chooseNext() {
      const r = Math.random();
      if (r < 0.3) {
        this.state = "poundWindup";
        this.t = this.phase2 ? 0.4 : 0.55;
      } else if (r < 0.5) {
        this.state = "geyser";
        this.t = 0.5;
      } else if (r < (this.phase2 ? 0.72 : 0.62)) {
        this.state = "meteor";
        this.t = 0.6;
      } else if (r < 0.82) {
        this.state = "spit";
        this.t = 0.45;
      } else {
        this.state = "walk";
        this.t = 1.4;
      }
    }
    drawVisual() {
      for (const s of [-1, 1]) rrect(s * 24, 8, 26, 16, 5, col(2757648));
      ellipse(0, 40, 88, 66, col(4858390), BOX_STROKE, 2);
      ctx.beginPath();
      ctx.moveTo(-30, 30);
      ctx.lineTo(-14, 44);
      ctx.lineTo(-22, 58);
      ctx.moveTo(26, 24);
      ctx.lineTo(12, 40);
      ctx.lineTo(28, 56);
      ctx.moveTo(-4, 14);
      ctx.lineTo(4, 28);
      ctx.strokeStyle = col(16738842, 0.35);
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = col(16752704);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const open = this.state === "spit" || this.state === "poundWindup" ? 10 : 4;
      rrect(22, 50, 30, 8 + open, 4, col(1705988), BOX_STROKE, 2);
      glowOrb(22, 50, 4 + open * 0.3, 16747050, 8);
      glowOrb(10, 64, 3, 16769162, 4);
      glowOrb(30, 66, 3, 16769162, 4);
      for (const s of [-1, 1]) {
        rrect(s * 46, 30, 16, 36, 6, col(3807760), BOX_STROKE, 2);
        circle(s * 48, 12, 11, col(5909016), BOX_STROKE, 2);
      }
    }
  };
  var Tyrant = class extends BossBase {
    constructor(x, y) {
      super("THE EMBER TYRANT", "tyrant", 56, 72, 50, x, y);
      this.homeY = y;
      this.state = "hover";
      this.t = 1.2;
      this.clock = 0;
      this.spin = 0;
      this.fireT = 0;
      this.target = { x: 0, y: 0 };
    }
    get contactRect() {
      return inset(this.body.rect, 6, 6);
    }
    parried() {
      super.parried();
      this.stagger = 1.2;
      this.state = "recover";
      this.t = 1.2;
    }
    update(dt, g) {
      if (!this.awake || this.dying) return;
      const b = this.body, pc = g.player.body.center;
      this.clock += dt;
      if (this.state !== "dive") this.facing = pc.x < b.x ? -1 : 1;
      if (this.introT > 0) {
        this.introT -= dt;
        b.y = this.homeY + Math.sin(this.clock * 3) * 10;
        return;
      }
      switch (this.state) {
        case "hover": {
          const tx = pc.x + Math.sin(this.clock * 0.7) * 170;
          b.x += (tx - b.x) * Math.min(1, dt * 1);
          b.y += (this.homeY + Math.sin(this.clock * 2) * 12 - b.y) * Math.min(1, dt * 2);
          this.t -= dt;
          if (this.t <= 0) this.chooseNext(g);
          break;
        }
        case "pillars":
          this.t -= dt;
          if (this.t <= 0) {
            const n = this.phase2 ? 11 : 8;
            const dir = b.x < g.roomW / 2 ? 1 : -1;
            const start = dir > 0 ? 5 * T : g.roomW - 2 * T, step = (g.roomW - 7 * T) / (n - 1);
            for (let i = 0; i < n; i++) {
              g.addHazard({ kind: "column", x: start + dir * i * step, w: 48, warn: 0.6 + i * 0.16, active: 0.35, color: 16756800 });
            }
            if (this.phase2) {
              for (let i = 0; i < n; i += 2) g.addHazard({ kind: "column", x: start + dir * (n - 1 - i) * step, w: 40, warn: 2.4 + i * 0.12, active: 0.35, color: 16738842 });
            }
            this.state = "hover";
            this.t = this.phase2 ? 1.4 : 2;
          }
          break;
        case "spiral":
          this.t -= dt;
          this.fireT -= dt;
          if (this.fireT <= 0) {
            this.fireT = this.phase2 ? 0.075 : 0.1;
            const arms = this.phase2 ? 3 : 2, c = b.center;
            for (let k = 0; k < arms; k++) {
              const a = this.spin + k * Math.PI * 2 / arms;
              g.projectiles.push(new Projectile("fireball", c, { x: Math.cos(a) * 170, y: Math.sin(a) * 170 }, 16757066, 5));
            }
            this.spin += 0.33;
          }
          if (this.t <= 0) {
            this.state = "hover";
            this.t = 1;
          }
          break;
        case "nova":
          this.t -= dt;
          if (this.t <= 0) {
            const c = b.center;
            g.addHazard({ kind: "circle", x: c.x, y: c.y, r: 150, warn: 1, active: 0.4, color: 16738842 });
            if (this.phase2) g.addRing({ x: c.x, y: c.y, speed: 240, maxR: 640, w: 12, color: 16765562, delay: 1 });
            this.state = "hover";
            this.t = 1.8;
          }
          break;
        case "diveWindup":
          this.t -= dt;
          b.y += 50 * dt;
          if (this.t <= 0) {
            this.state = "dive";
            this.target = { x: clamp(pc.x, 5 * T, g.roomW - 2 * T), y: g.floorBelow(pc.x, pc.y + T) };
            this.facing = this.target.x < b.x ? -1 : 1;
          }
          break;
        case "dive": {
          const dx = this.target.x - b.x, dy = this.target.y - b.y;
          const d = Math.max(1, hypot(dx, dy)), step = Math.min(d, (this.phase2 ? 720 : 600) * dt);
          b.x += dx / d * step;
          b.y += dy / d * step;
          if (d < 4) {
            g.bossLanded(this);
            g.addRing({ x: b.x, y: b.y + 10, speed: 280, maxR: 640, w: 12, color: 16742954 });
            this.state = "recover";
            this.t = 0.9;
          }
          break;
        }
        case "recover":
          if (this.stagger > 0) {
            this.stagger -= dt;
            b.y = Math.max(b.y - 60 * dt, g.floorBelow(b.x, b.y + T));
          } else {
            b.y += (this.homeY - b.y) * Math.min(1, dt * 2.5);
            this.t -= dt;
            if (this.t <= 0) {
              this.state = "hover";
              this.t = this.phase2 ? 0.7 : 1.1;
            }
          }
          break;
      }
      b.x = clamp(b.x, 5 * T, g.roomW - 2 * T);
      b.y = clamp(b.y, 64, g.roomH - 100);
      this.yScale = this.state === "diveWindup" || this.state === "nova" ? 0.88 : 1;
    }
    chooseNext() {
      const r = Math.random();
      if (r < 0.26) {
        this.state = "pillars";
        this.t = 0.5;
      } else if (r < 0.48) {
        this.state = "spiral";
        this.t = this.phase2 ? 2.6 : 2;
        this.fireT = 0.3;
      } else if (r < 0.68) {
        this.state = "nova";
        this.t = 0.4;
      } else {
        this.state = "diveWindup";
        this.t = this.phase2 ? 0.4 : 0.6;
      }
    }
    drawVisual() {
      const casting = this.state !== "hover" && this.state !== "recover";
      for (const s of [-1, 1]) {
        const flap = 1 + 0.15 * Math.sin(now * 8);
        ctx.save();
        ctx.translate(s * 14, 44);
        ctx.scale(1, flap);
        poly([[0, 0], [s * 50, 30], [s * 40, 10], [s * 56, -4], [s * 24, -14]], col(16738842, 0.55), col(16756800), 2);
        ctx.restore();
      }
      poly([[-18, 0], [18, 0], [24, 50], [-24, 50]], col(3807756), BOX_STROKE, 2);
      rrect(0, 28, 34, 10, 3, col(6959128));
      glowOrb(0, 38, casting ? 10 : 7, 16773296, casting ? 14 : 8);
      circle(0, 60, 13, col(4858900), BOX_STROKE, 2);
      poly([[-14, 68], [-10, 84], [-4, 72], [0, 88], [4, 72], [10, 84], [14, 68]], col(16756800), col(6959128), 1.5);
      glowOrb(5, 61, 2.5, 16773296, 4);
      glowOrb(-3, 61, 2.5, 16773296, 4);
    }
  };
  var Game = class {
    constructor(canvas) {
      this.canvas = canvas;
      this.player = new Player();
      this.state = "title";
      this.room = ROOM_LIST[0];
      this.grid = [];
      this.roomW = 0;
      this.roomH = 0;
      this.gateClosed = false;
      this.gateAlpha = 0.12;
      this.doors = [];
      this.cracks = /* @__PURE__ */ new Map();
      this.shrines = [];
      this.atShrine = false;
      this.plume = null;
      this.heals = [];
      this.pillars = [];
      this.solidRuns = [];
      this.lips = [];
      this.spikes = [];
      this.gates = [];
      this.seals = [];
      this.enemies = [];
      this.projectiles = [];
      this.turrets = [];
      this.boss = null;
      this.particles = [];
      this.embers = [];
      this.fx = [];
      this.hazards = [];
      this.rings = [];
      this.seals = [];
      this.sealClosed = false;
      this.menuPaused = false;
      this.deadTimer = 0;
      this.shake = 0;
      this.hitStop = 0;
      this.emberTimer = 0;
      this.transitionLock = 0;
      this.runTime = 0;
      this.cam = { x: 0, y: 0 };
      this.fader = { a: 0, steps: [] };
      this.banner = { text: "", t: 99, dur: 0 };
      this.roomLabel = { text: "", t: 99 };
      this.bossHud = false;
      this.overlay = null;
      this.input = { moveX: 0, jumpHeld: false, jumpPressed: false, attackPressed: false, dashPressed: false, parryPressed: false, shootPressed: false };
      this.keys = /* @__PURE__ */ new Set();
      this.buttonTouches = /* @__PURE__ */ new Map();
      this.stickTouch = null;
      this.stickOrigin = { x: 0, y: 0 };
      this.stickPos = { base: { x: 0, y: 0 }, knob: { x: 0, y: 0 } };
      this.stickReturning = false;
      this.stickRadius = 46;
      this.usingTouch = false;
      this.usingPad = false;
      this.cursor = null;
      this.quality = 1;
      this.insets = { l: 0, r: 0, t: 0, b: 0 };
      this.resize();
      this.player.maxHp = Save.maxHp;
      this.player.hp = this.player.maxHp;
      this.loadRoom(Save.saveRoom, Save.saveCol, Save.saveRow);
    }
    // ------------------------------------------------------------ layout
    resize() {
      const cw = window.innerWidth, ch = window.innerHeight;
      const dpr = ON_PS4 ? Math.min(1, 720 * this.quality / ch) : Math.min(window.devicePixelRatio || 1, 3);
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
          l: parseFloat(cs.paddingLeft) / this.scale || 0,
          r: parseFloat(cs.paddingRight) / this.scale || 0,
          t: parseFloat(cs.paddingTop) / this.scale || 0,
          b: parseFloat(cs.paddingBottom) / this.scale || 0
        };
      }
      const halfW = this.viewW / 2, halfH = this.viewH / 2, margin = 60;
      const L = Math.max(0, this.insets.l - 20), R = Math.max(0, this.insets.r - 20);
      this.stickHome = { x: -halfW + margin + 56 + L, y: -halfH + 72 };
      if (!this.stickTouch) this.stickPos = { base: __spreadValues({}, this.stickHome), knob: __spreadValues({}, this.stickHome) };
      this.buttons = {
        jump: { x: halfW - margin - 14 - R, y: -halfH + 62, r: 36, glyph: "⤒" },
        attack: { x: halfW - margin - 98 - R, y: -halfH + 50, r: 32, glyph: "⚔︎" },
        dash: { x: halfW - margin - 30 - R, y: -halfH + 146, r: 27, glyph: "➤︎" },
        parry: { x: halfW - margin - 112 - R, y: -halfH + 128, r: 27, glyph: "◈" },
        shoot: { x: halfW - margin - 176 - R, y: -halfH + 56, r: 27, glyph: "✦" }
      };
      this.pauseBtn = { x: halfW - 34 - R, y: halfH - 30, r: 18 };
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
      if (t === "Q") return this.sealClosed;
      return false;
    }
    move(b, dt) {
      b.hitWallLeft = b.hitWallRight = b.hitCeiling = false;
      b.x += b.vx * dt;
      let r = b.rect;
      const r0 = Math.floor(r.y / T), r1 = Math.floor((r.y + r.h - 0.01) / T);
      if (b.vx > 0) {
        const c = Math.floor((r.x + r.w - 0.01) / T);
        for (let row = r0; row <= r1; row++) if (this.isSolid(c, row)) {
          b.x = c * T - b.w / 2;
          b.vx = 0;
          b.hitWallRight = true;
          break;
        }
      } else if (b.vx < 0) {
        const c = Math.floor(r.x / T);
        for (let row = r0; row <= r1; row++) if (this.isSolid(c, row)) {
          b.x = (c + 1) * T + b.w / 2;
          b.vx = 0;
          b.hitWallLeft = true;
          break;
        }
      }
      b.y += b.vy * dt;
      r = b.rect;
      const c0 = Math.floor(r.x / T), c1 = Math.floor((r.x + r.w - 0.01) / T);
      b.onGround = false;
      if (b.vy <= 0) {
        const row = Math.floor(r.y / T);
        for (let c = c0; c <= c1; c++) if (this.isSolid(c, row)) {
          b.y = (row + 1) * T;
          b.vy = 0;
          b.onGround = true;
          break;
        }
      } else {
        const row = Math.floor((r.y + r.h - 0.01) / T);
        for (let c = c0; c <= c1; c++) if (this.isSolid(c, row)) {
          b.y = row * T - b.h;
          b.vy = 0;
          b.hitCeiling = true;
          break;
        }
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
      this.enemies = [];
      this.projectiles = [];
      this.turrets = [];
      this.boss = null;
      this.doors = [];
      this.cracks = /* @__PURE__ */ new Map();
      this.shrines = [];
      this.heals = [];
      this.plume = null;
      this.gateClosed = false;
      this.gateAlpha = 0.12;
      this.atShrine = false;
      this.bossHud = false;
      this.particles = [];
      this.embers = [];
      this.fx = [];
      this.hazards = [];
      this.rings = [];
      const doorOpen = Save.isDoorOpen(id);
      const rows = def.map, h = rows.length, w = Math.max(...rows.map((s) => s.length));
      this.grid = Array.from({ length: h }, () => Array(w).fill("."));
      this.roomW = w * T;
      this.roomH = h * T;
      rows.forEach((line, i) => {
        const r = h - 1 - i;
        [...line].forEach((ch, c) => {
          const bx = (c + 0.5) * T, by = r * T;
          switch (ch) {
            case "#":
            case "^":
            case "G":
            case "X":
            case "Q":
              this.grid[r][c] = ch;
              break;
            case "R":
              if (!doorOpen) this.grid[r][c] = ch;
              break;
            case "e":
            case "b":
              this.enemies.push(new Enemy(ch === "e" ? "crawler" : "bat", bx, by));
              break;
            case "T":
              if (!doorOpen) this.turrets.push(new Turret({ x: bx, y: by + T / 2 }));
              break;
            case "S":
              this.shrines.push({ pos: { x: bx, y: by }, col: c, row: i });
              break;
            case "W":
              if (!Save.hasUpdraft) this.plume = { x: bx, y: by + 12 };
              break;
            case "B":
            case "M":
            case "K":
            case "A":
            case "O":
            case "Y": {
              const b = ch === "M" ? new Matron(bx, by) : ch === "K" ? new Forgefather(bx, by) : ch === "A" ? new Seer(bx, by) : ch === "O" ? new Slagmaw(bx, by) : ch === "Y" ? new Tyrant(bx, by) : new Warden(bx, by);
              if (!Save.isDefeated(b.key)) this.boss = b;
              break;
            }
          }
        });
      });
      this.sealClosed = !!this.boss;
      this.buildLevelGeometry();
      const p = this.player;
      p.body.x = (colIdx + 0.5) * T;
      p.body.y = (h - 1 - rowIdx) * T;
      p.body.vx = 0;
      p.body.vy = 0;
      p.dashTimer = 0;
      p.lastSafe = { x: p.body.x, y: p.body.y };
      p.updateLook();
      this.transitionLock = 0.3;
      this.updateCamera(0, true);
      this.roomLabel = { text: def.name, t: 0 };
    }
    buildLevelGeometry() {
      this.pillars = [];
      for (let x = 40; x < this.roomW; x += rand(160, 260)) this.pillars.push({ x, w: rand(30, 70) });
      this.solidRuns = [];
      this.lips = [];
      this.spikes = [];
      this.gates = [];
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
            else if (t === "Q") this.seals.push({ c, r });
            else if (t === "X") this.cracks.set(r * 1e3 + c, { c, r });
            else if (t === "R") this.doors.push({ c, r, fade: 1 });
            c++;
          }
        }
      }
    }
    // ------------------------------------------------------------ messages
    showBanner(text, duration = 2.5) {
      this.banner = { text, t: 0, dur: duration };
    }
    // ------------------------------------------------------------ overlays
    showTitle() {
      var _a;
      this.state = "title";
      this.menuPaused = false;
      this.overlay = { kind: "home" };
      this.resetTouches();
      (_a = this.ui) == null ? void 0 : _a.home();
    }
    pause() {
      var _a;
      if (this.state !== "playing" || this.overlay) return;
      this.menuPaused = true;
      this.overlay = { kind: "pause" };
      this.resetTouches();
      this.keys.clear();
      (_a = this.ui) == null ? void 0 : _a.pause();
    }
    resume() {
      var _a;
      this.overlay = null;
      this.menuPaused = false;
      (_a = this.ui) == null ? void 0 : _a.hide();
    }
    respawnAtShrine() {
      this.resume();
      this.player.hp = this.player.maxHp;
      this.player.invuln = 0;
      this.loadRoom(Save.saveRoom, Save.saveCol, Save.saveRow);
    }
    startGame(fresh) {
      var _a, _b;
      if (fresh) {
        Save.resetProgress();
        this.runTime = 0;
      } else this.runTime = +((_a = store.get("ef.run")) != null ? _a : 0);
      Save.hasSave = true;
      this.player.maxHp = Save.maxHp;
      this.player.hp = this.player.maxHp;
      this.player.invuln = 0;
      this.player.hidden = false;
      this.loadRoom(Save.saveRoom, Save.saveCol, Save.saveRow);
      this.overlay = null;
      this.menuPaused = false;
      (_b = this.ui) == null ? void 0 : _b.hide();
      this.state = "playing";
      if (fresh) this.showBanner("Find a way through the forge…", 2);
    }
    showVictory(relayout = false) {
      var _a;
      this.state = "victory";
      if (!relayout && (Save.bestTime === 0 || this.runTime < Save.bestTime)) Save.bestTime = this.runTime;
      this.overlay = { kind: "victory" };
      this.resetTouches();
      (_a = this.ui) == null ? void 0 : _a.victory(this.runTime, Save.bestTime);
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
        if (d < bestD) {
          bestD = d;
          best = k;
        }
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
      else if (k === "shoot") this.input.shootPressed = true;
    }
    touchStart(e) {
      e.preventDefault();
      this.usingTouch = true;
      this.setPad(false);
      unlockAudio();
      if (this.overlay) return;
      for (const t of e.changedTouches) {
        const p = this.hudPoint(t.clientX, t.clientY);
        if (hypot(p.x - this.pauseBtn.x, p.y - this.pauseBtn.y) < 32) {
          this.pause();
          return;
        }
        if (p.x < 0) {
          if (this.stickTouch !== null) continue;
          this.stickTouch = t.identifier;
          this.stickOrigin = __spreadValues({}, p);
          this.stickReturning = false;
          this.updateStick(p);
        } else {
          const b = this.buttonAt(p);
          if (b) {
            this.buttonTouches.set(t.identifier, b);
            this.press(b);
          }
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
        this.stickOrigin.x += dx / len * ex;
        this.stickOrigin.y += dy / len * ex;
        dx = p.x - this.stickOrigin.x;
        dy = p.y - this.stickOrigin.y;
      }
      this.stickPos = { base: __spreadValues({}, this.stickOrigin), knob: { x: this.stickOrigin.x + dx, y: this.stickOrigin.y + dy } };
      let ax = dx / R;
      if (Math.abs(ax) < 0.18) ax = 0;
      this.input.moveX = clamp(ax * 1.15, -1, 1);
    }
    resetTouches() {
      this.buttonTouches.clear();
      this.stickTouch = null;
      this.input.moveX = 0;
      this.input.jumpHeld = false;
      this.stickPos = { base: __spreadValues({}, this.stickHome), knob: __spreadValues({}, this.stickHome) };
    }
    syncButtons() {
      const held = new Set(this.buttonTouches.values());
      this.held = held;
    }
    keyDown(e) {
      const k = codeOf(e);
      const handled = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyA", "KeyD", "KeyW", "KeyZ", "KeyX", "KeyJ", "KeyC", "KeyK", "KeyV", "KeyL", "ShiftLeft", "ShiftRight", "Enter"].includes(k);
      if (handled && !this.overlay) e.preventDefault();
      unlockAudio();
      if (this.overlay && ON_PS4 && k.startsWith("Arrow")) {
        Menu.move(this.ui.el, k.slice(5).toLowerCase());
        e.preventDefault();
        return;
      }
      if (e.repeat) return;
      this.usingTouch = false;
      this.setPad(false);
      if (this.overlay) {
        if ((k === "Escape" || k === "KeyP") && this.overlay.kind === "pause") this.resume();
        return;
      }
      if (k === "Escape" || k === "KeyP") {
        this.pause();
        return;
      }
      this.keys.add(k);
      if (k === "Space" || k === "ArrowUp" || k === "KeyW" || k === "KeyZ" || ON_PS4 && k === "Enter") this.input.jumpPressed = true;
      if (k === "KeyX" || k === "KeyJ") this.input.attackPressed = true;
      if (k === "KeyC" || k === "KeyK" || k === "ShiftLeft" || k === "ShiftRight") this.input.dashPressed = true;
      if (k === "KeyV" || k === "KeyL") this.input.parryPressed = true;
      if (k === "KeyF" || k === "KeyI") this.input.shootPressed = true;
    }
    keyUp(e) {
      this.keys.delete(codeOf(e));
    }
    setPad(on) {
      if (this.usingPad === on) return;
      this.usingPad = on;
      document.body.classList.toggle("pad", on);
      if (on) {
        this.usingTouch = false;
        this.resetTouches();
        this.keys.clear();
        this.cursor = null;
      } else Menu.clear();
    }
    /** Controller input, once per frame before update(). */
    padFrame(t) {
      Pad.poll();
      if (Pad.active) this.setPad(true);
      if (!this.usingPad) return;
      if (!Pad.connected) {
        this.setPad(false);
        this.input.moveX = 0;
        this.input.jumpHeld = false;
        this.pause();
        return;
      }
      if (this.overlay) {
        if (this.overlay.kind === "pause" && (Pad.hit("options", "touchpad") || Pad.hit("circle") && this.ui.screen === "pause")) {
          this.resume();
          return;
        }
        if (Pad.hit("circle") && this.ui.el.querySelector('[data-act="back"]')) {
          this.ui.act("back");
          return;
        }
        Menu.update(this.ui.el, t);
        return;
      }
      if (Pad.hit("options", "touchpad")) {
        this.pause();
        return;
      }
      if (Pad.hit("cross")) this.press("jump");
      if (Pad.hit("square")) this.press("attack");
      if (Pad.hit("triangle")) this.press("shoot");
      if (Pad.hit("circle", "r1", "r2")) this.press("dash");
      if (Pad.hit("l1", "l2")) this.press("parry");
    }
    /** What to call an action on screen, for the input being used. */
    label(k) {
      if (this.usingPad) return { jump: "✕", dash: "○", parry: "L1", shoot: "△" }[k];
      if (this.cursor) return { jump: "✕", dash: "✕ after a double jump", parry: "✕ with the pointer below you", shoot: "automatic" }[k];
      return { jump: "⤒", dash: "➤", parry: "◈", shoot: "✦" }[k];
    }
    // The PS4 browser may keep the controller to itself and only move its pointer. Then the hero runs
    // towards the pointer, ✕ (a click) jumps, and strikes and bolts happen on their own.
    cursorMove(e) {
      if (!ON_PS4 || this.usingPad) return;
      const r = this.canvas.getBoundingClientRect();
      this.cursor = this.hudPoint(e.clientX - r.left, e.clientY - r.top);
    }
    heroHud() {
      const c = this.player.body.center;
      return { x: c.x - this.cam.x, y: c.y - this.cam.y };
    }
    cursorDown() {
      const p = this.player, b = p.body;
      this.cursorHeld = true;
      if (Save.hasParry && this.cursor.y < this.heroHud().y - 45) this.press("parry");
      else if (b.onGround || p.coyote > 0 || p.airJumps > 0) this.press("jump");
      else if (Save.hasDash) this.press("dash");
    }
    autoFight() {
      const p = this.player, near = inset(p.attackRect, -8, -8), c = p.body.center;
      const foes = this.enemies.filter((e) => !e.dead).map((e) => e.body);
      if (this.boss && this.boss.vulnerable) foes.push(this.boss.body);
      for (const f of foes) {
        if (rectsIntersect(near, f.rect)) this.input.attackPressed = true;
        const dx = (f.center.x - c.x) * p.facing;
        if (dx > 0 && dx < 320 && Math.abs(f.center.y - c.y) < 160) this.input.shootPressed = true;
      }
    }
    pointerDown(e) {
      if (e.pointerType === "touch") return;
      if (this.overlay) return;
      const r = this.canvas.getBoundingClientRect();
      const p = this.hudPoint(e.clientX - r.left, e.clientY - r.top);
      if (hypot(p.x - this.pauseBtn.x, p.y - this.pauseBtn.y) < 32) {
        this.pause();
        return;
      }
      if (ON_PS4 && !this.usingPad) {
        this.cursor = p;
        this.cursorDown();
      }
    }
    pollKeys() {
      var _a, _b;
      if (this.usingPad) {
        this.input.moveX = Pad.dx;
        this.input.jumpHeld = Pad.down("cross");
        return;
      }
      if (ON_PS4 && this.state === "playing") {
        this.autoFight();
        if (this.cursor && !this.keys.size) {
          const dx = this.cursor.x - this.heroHud().x;
          this.input.moveX = Math.abs(dx) < 22 ? 0 : clamp(dx / 60, -1, 1);
          this.input.jumpHeld = !!this.cursorHeld;
          return;
        }
      }
      if (this.stickTouch !== null || this.usingTouch) {
        this.input.jumpHeld = (_b = (_a = this.held) == null ? void 0 : _a.has("jump")) != null ? _b : false;
        return;
      }
      const K = this.keys;
      const l = K.has("ArrowLeft") || K.has("KeyA"), r = K.has("ArrowRight") || K.has("KeyD");
      this.input.moveX = (r ? 1 : 0) - (l ? 1 : 0);
      this.input.jumpHeld = K.has("Space") || K.has("ArrowUp") || K.has("KeyW") || K.has("KeyZ");
    }
    // ------------------------------------------------------------ loop
    update(rawDt) {
      if (this.menuPaused) {
        this.input.jumpPressed = this.input.attackPressed = this.input.dashPressed = this.input.parryPressed = this.input.shootPressed = false;
        return;
      }
      let dt = Math.min(rawDt, 1 / 30);
      let d = dt;
      if (this.hitStop > 0) {
        this.hitStop -= d;
        d *= 0.08;
      }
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
      this.input.jumpPressed = this.input.attackPressed = this.input.dashPressed = this.input.parryPressed = this.input.shootPressed = false;
      if (Math.floor(this.runTime) % 5 === 0 && this.state === "playing") store.set("ef.run", this.runTime.toFixed(1));
    }
    stepPlaying(dt) {
      this.transitionLock -= dt;
      this.updatePlayer(dt);
      if (this.state !== "playing") return;
      const p = this.player, pc = p.body.center;
      if (this.plume) {
        const py = this.plume.y + this.plumeBob();
        if (hypot(this.plume.x - pc.x, py - pc.y) < 28) {
          const pos = { x: this.plume.x, y: py };
          this.plume = null;
          Save.hasUpdraft = true;
          haptic(1);
          this.burst(pos, 10479871, 24);
          this.showBanner(`Updraft Plume: press ${this.label("jump")} again in mid-air to double jump`, 3.5);
        }
      }
      let nearShrine = false;
      for (const s of this.shrines) {
        if (Math.abs(s.pos.x - p.body.x) < 22 && Math.abs(s.pos.y - p.body.y) < 40) {
          nearShrine = true;
          if (!this.atShrine) {
            Save.saveRoom = this.room.id;
            Save.saveCol = s.col;
            Save.saveRow = s.row;
            Save.hasSave = true;
            store.set("ef.run", this.runTime.toFixed(1));
            p.hp = p.maxHp;
            this.burst({ x: s.pos.x, y: s.pos.y + 44 }, 16761961, 16);
            this.showBanner("Ember kindled: health restored, progress saved", 2);
          }
        }
      }
      this.atShrine = nearShrine;
      this.heals = this.heals.filter((h) => {
        if (hypot(h.x - pc.x, h.y - pc.y) < 22) {
          p.hp = Math.min(p.maxHp, p.hp + 1);
          return false;
        }
        return true;
      });
      const b = this.boss;
      if (b && !b.awake && p.body.x > 7 * T) {
        this.gateClosed = true;
        b.wake();
        this.bossHud = true;
        this.shake = 0.5;
        haptic(1);
        this.showBanner(b.name.toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase()) + " awakens…", 1.5);
      }
      for (const e of this.enemies) {
        if (e.dead) continue;
        e.update(dt, this);
        if (p.attackTimer > 0 && e.lastSwing !== p.swingId && rectsIntersect(e.body.rect, p.attackRect)) {
          e.lastSwing = p.swingId;
          e.hit(p.body.x, Save.damage);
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
      for (const t of this.turrets) {
        if (!t.alive) continue;
        const dx = pc.x - t.pos.x, dy = pc.y - t.pos.y, dist = Math.max(1, hypot(dx, dy));
        if (dist < 460) {
          t.timer -= dt;
          if (t.timer <= 0) {
            t.timer = 2;
            this.projectiles.push(new Projectile("fireball", t.pos, { x: dx / dist * 190, y: dy / dist * 190 }, 16738874, 7));
          }
        }
      }
      if (b) {
        b.update(dt, this);
        if (b.vulnerable) {
          if (p.attackTimer > 0 && b.lastSwing !== p.swingId && rectsIntersect(inset(b.contactRect, -6, -6), p.attackRect)) {
            b.lastSwing = p.swingId;
            if (b.hit(Save.damage, false)) {
              haptic(0.6);
              this.burst(b.core, 16747066, 6);
            } else {
              this.burst({ x: p.body.x + p.facing * 24, y: p.body.y + 16 }, 10479871, 6);
              p.body.vx = -p.facing * 220;
            }
            if (b.hp <= 0) this.defeatBoss(b);
          } else if (rectsIntersect(b.contactRect, p.body.rect)) {
            if (this.tryParry()) {
              b.parried();
              this.showBanner("Parried!", 0.6);
            } else this.hurtPlayer(b.body.x);
          }
        }
      }
      this.updateProjectiles(dt);
      this.updateHazards(dt);
      this.checkExits();
    }
    updateProjectiles(dt) {
      const p = this.player;
      for (const pr of this.projectiles) {
        pr.life -= dt;
        pr.pos.x += pr.vel.x * dt;
        pr.pos.y += pr.vel.y * dt;
        const c = Math.floor(pr.pos.x / T), r = Math.floor(pr.pos.y / T);
        if (pr.friendly) {
          if (this.isSolid(c, r) || pr.life <= 0) {
            pr.dead = true;
            this.burst(pr.pos, 16765562, 4);
            continue;
          }
          const dmg = 0.5 * Save.damage;
          for (const e of this.enemies) {
            if (!e.dead && rectContains(inset(e.body.rect, -4, -4), pr.pos)) {
              pr.dead = true;
              e.hit(pr.pos.x - Math.sign(pr.vel.x), dmg);
              this.burst(pr.pos, 16765562, 6);
              if (e.hp <= 0) this.killEnemy(e);
              break;
            }
          }
          const b = this.boss;
          if (!pr.dead && b && b.vulnerable && rectContains(inset(b.contactRect, -4, -4), pr.pos)) {
            pr.dead = true;
            if (b.hit(dmg, false)) this.burst(pr.pos, 16765562, 6);
            else this.burst(pr.pos, 10479871, 6);
            if (b.hp <= 0) this.defeatBoss(b);
          }
          continue;
        }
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
            b.hit(3 * Save.damage, true);
            this.shake = 0.25;
            this.burst(pr.pos, 10479871, 14);
            if (b.hp <= 0) this.defeatBoss(b);
          }
          for (const t of this.turrets) {
            if (t.alive && rectContains(inset(t.rect, -4, -4), pr.pos)) {
              pr.dead = true;
              t.alive = false;
              this.burst(t.pos, 16738874, 18);
              this.openDoors();
            }
          }
          for (const e of this.enemies) if (!e.dead && rectContains(e.body.rect, pr.pos)) {
            pr.dead = true;
            this.killEnemy(e);
          }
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
      var _a;
      const p = this.player, inp = this.input, b = p.body;
      p.invuln = Math.max(0, p.invuln - dt);
      p.attackCooldown -= dt;
      p.attackTimer -= dt;
      p.dashCooldown -= dt;
      p.parryCooldown -= dt;
      p.parryTimer -= dt;
      const axis = inp.moveX;
      if (axis > 0.05) p.facing = 1;
      else if (axis < -0.05) p.facing = -1;
      if (inp.parryPressed && Save.hasParry && p.parryCooldown <= 0) {
        p.parryTimer = P.parryWindow;
        p.parryCooldown = 0.5;
        p.parryRingT = 0;
      }
      if (inp.dashPressed && Save.hasDash && p.dashCooldown <= 0 && !p.isDashing && (b.onGround || !p.airDashUsed)) {
        p.dashTimer = P.dashTime;
        p.dashCooldown = 0.45;
        if (!b.onGround) p.airDashUsed = true;
        haptic(0.4);
      }
      if (p.isDashing) {
        p.dashTimer -= dt;
        b.vx = p.facing * P.dashSpeed;
        b.vy = 0;
        this.fx.push({ kind: "ghost", x: b.x, y: b.y + 13, t: 0, dur: 0.2 });
        this.move(b, dt);
        if (b.hitWallLeft || b.hitWallRight) this.breakCracks(b.rect);
        if (p.dashTimer <= 0) b.vx = p.facing * P.runSpeed;
      } else {
        const target = axis * P.runSpeed;
        const accel = b.onGround ? 2400 : 1600;
        if (p.invuln > 0.75) {
        } else if (b.vx < target) b.vx = Math.min(target, b.vx + accel * dt);
        else if (b.vx > target) b.vx = Math.max(target, b.vx - accel * dt);
        if (b.onGround) {
          p.coyote = 0.1;
          p.airJumps = Save.hasUpdraft ? 1 : 0;
          p.airDashUsed = false;
        } else p.coyote -= dt;
        if (inp.jumpPressed) p.jumpBuffer = 0.12;
        else p.jumpBuffer -= dt;
        if (p.jumpBuffer > 0) {
          if (p.coyote > 0) {
            b.vy = P.jumpSpeed;
            p.coyote = 0;
            p.jumpBuffer = 0;
          } else if (p.airJumps > 0) {
            b.vy = P.jumpSpeed;
            p.airJumps -= 1;
            p.jumpBuffer = 0;
            this.burst({ x: b.x, y: b.y }, 10479871, 8);
          }
        }
        b.vy -= P.gravity * dt;
        if (!inp.jumpHeld && b.vy > 0) b.vy -= 2400 * dt;
        b.vy = Math.max(b.vy, -P.maxFall);
        this.move(b, dt);
      }
      if (inp.attackPressed && p.attackCooldown <= 0) {
        p.attackCooldown = 0.3;
        p.attackTimer = 0.14;
        p.swingId += 1;
        p.slashT = 0;
      }
      p.shootCooldown = ((_a = p.shootCooldown) != null ? _a : 0) - dt;
      if (inp.shootPressed && p.shootCooldown <= 0) {
        p.shootCooldown = 0.38;
        this.fireBolt();
      }
      if (this.touchingSpikes(inset(b.rect, 2, 0))) {
        this.hurtPlayer(b.x - p.facing, true);
        if (this.state === "playing") {
          b.x = p.lastSafe.x;
          b.y = p.lastSafe.y;
          b.vx = 0;
          b.vy = 0;
          p.dashTimer = 0;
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
        if (this.cracks.delete(rr * 1e3 + cc)) this.burst({ x: (cc + 0.5) * T, y: (rr + 0.5) * T }, 11569776, 8);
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
      for (const d of this.doors) {
        this.burst({ x: (d.c + 0.5) * T, y: (d.r + 0.5) * T }, 10479871, 8);
        d.fade = 0.999;
      }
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
        if (dir === "down") {
          b.x = this.player.lastSafe.x;
          b.y = this.player.lastSafe.y;
        }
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
      if (snap) {
        this.cam.x = tx;
        this.cam.y = ty;
      } else {
        const k = Math.min(1, dt * 7);
        this.cam.x += (tx - this.cam.x) * k;
        this.cam.y += (ty - this.cam.y) * k;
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
      p.parryTimer = 0;
      p.parryCooldown = 0;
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
      p.hp -= 1;
      p.invuln = 1;
      p.dashTimer = 0;
      p.body.vx = (p.body.x < x ? -1 : 1) * 260;
      p.body.vy = 320;
      this.shake = 0.2;
      haptic(1);
      if (p.hp <= 0) this.die();
    }
    die() {
      this.state = "dead";
      this.deadTimer = 1.6;
      this.burst(this.player.body.center, 16751178, 30);
      this.player.hidden = true;
      this.resetTouches();
      this.showBanner("Your ember gutters out…", 1);
      this.fader = { a: this.fader.a, steps: [{ wait: 0.9 }, { to: 1, dur: 0.6 }] };
    }
    respawn() {
      const p = this.player;
      p.hp = p.maxHp;
      p.invuln = 0;
      p.hidden = false;
      this.loadRoom(Save.saveRoom, Save.saveCol, Save.saveRow);
      this.state = "playing";
      this.fader = { a: this.fader.a, steps: [{ to: 0, dur: 0.4 }] };
    }
    killEnemy(e) {
      if (e.dead) return;
      e.dead = true;
      const c = e.body.center;
      this.burst(c, 16742970, 12);
      if (Math.random() < 0.35) this.heals.push({ x: c.x, y: c.y });
    }
    bossLanded(b) {
      this.shake = 0.35;
      haptic(0.8);
      for (const s of [-1, 1]) {
        this.projectiles.push(new Projectile("shockwave", { x: b.body.x + s * (b.body.w / 2 + 6), y: b.body.y + 13 }, { x: s * (b.phase2 ? 300 : 250), y: 0 }));
      }
      this.burst({ x: b.body.x, y: b.body.y + 4 }, 11569776, 14);
    }
    bossHitWall(b) {
      this.shake = 0.4;
      haptic(0.8);
      this.burst({ x: b.body.x + b.facing * b.body.w / 2, y: b.body.y + 40 }, 11569776, 16);
      for (let i = 0; i < 3; i++) {
        const x = rand(5 * T, this.roomW - 3 * T);
        this.projectiles.push(new Projectile("fireball", { x, y: this.roomH - 2 * T }, { x: 0, y: -220 }, 11569776, 6));
      }
    }
    fireSpread(origin, spreads, speed, color = 16757066, radius = 7) {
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
        this.projectiles.push(new Projectile("fireball", { x, y: this.roomH - 1.5 * T }, { x: 0, y: -200 }, 12618495, 6));
      }
    }
    defeatBoss(b) {
      if (b.dying) return;
      b.dying = true;
      b.deathT = 0;
      b.deathBursts = 0;
      b.body.vx = 0;
      this.bossHud = false;
      this.projectiles = [];
      this.hazards = [];
      this.rings = [];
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
        this.burst({ x: b.deathCenter.x + rand(-30, 30), y: b.deathCenter.y + rand(-30, 30) }, 16757596, 10);
      }
      if (b.deathT >= 1.9) this.bossDefeated(b);
    }
    bossDefeated(b) {
      Save.setDefeated(b.key);
      this.boss = null;
      this.gateClosed = false;
      this.sealClosed = false;
      this.player.hp = this.player.maxHp;
      if (b.key === "forgefather") {
        Save.hasTriple = true;
        this.showBanner(`Forge Heart absorbed: Ember Bolt (${this.label("shoot")}) now fires three shots. The seal to the east breaks!`, 4);
      } else if (b.key === "seer" || b.key === "slagmaw") {
        Save.maxHp = Save.maxHp + 1;
        this.player.maxHp = Save.maxHp;
        this.player.hp = this.player.maxHp;
        this.showBanner("Ember Vessel absorbed: +1 heart. The seal ahead breaks!", 3.5);
      } else if (b.key === "warden") {
        Save.hasDash = true;
        this.showBanner(`Cinder Heart absorbed: DASH (${this.label("dash")}) unlocked. Dash through cracked walls!`, 4);
      } else if (b.key === "matron") {
        Save.hasParry = true;
        this.showBanner(`Gloom Mirror absorbed: PARRY (${this.label("parry")}) unlocked. Time it to reflect shots!`, 4);
      } else {
        store.set("ef.run", this.runTime.toFixed(1));
        this.showVictory();
      }
    }
    // ------------------------------------------------------------ ranged attack & area attacks
    fireBolt() {
      const p = this.player, b = p.body;
      const origin = { x: b.x + p.facing * 14, y: b.y + 16 };
      let aim = p.facing > 0 ? 0 : Math.PI, best = 520;
      const targets = this.enemies.filter((e) => !e.dead).map((e) => e.body.center);
      if (this.boss && this.boss.vulnerable) targets.push(this.boss.core);
      for (const t of targets) {
        const dx = t.x - origin.x, dy = t.y - origin.y, d = hypot(dx, dy);
        if (d < best && dx * p.facing > 0 && Math.abs(dy) < Math.abs(dx) * 1.73) {
          best = d;
          aim = Math.atan2(dy, dx);
        }
      }
      const spreads = Save.hasTriple ? [-0.14, 0, 0.14] : [0];
      for (const s of spreads) {
        const pr = new Projectile("fireball", origin, { x: Math.cos(aim + s) * 540, y: Math.sin(aim + s) * 540 }, 16765562, 4.5);
        pr.friendly = true;
        pr.life = 1.1;
        this.projectiles.push(pr);
      }
      p.slashT = 0.1;
      haptic(0.3);
    }
    floorBelow(x, y) {
      const c = Math.floor(x / T);
      for (let r = Math.floor(y / T); r >= 0; r--) if (this.isSolid(c, r)) return (r + 1) * T;
      return 0;
    }
    /** A telegraphed area attack. kind "circle" {x,y,r} or "column" {x,w}. */
    addHazard(h) {
      this.hazards.push(__spreadValues({ t: 0 }, h));
    }
    /** An expanding ring of fire. Jump through it, dash through it, or parry it. */
    addRing(r) {
      this.rings.push(__spreadValues({ r: 0, delay: 0 }, r));
    }
    updateHazards(dt) {
      const p = this.player, pr = p.body.rect, pc = p.body.center;
      for (const h of this.hazards) {
        const was = h.t;
        h.t += dt;
        const live = h.t >= h.warn && h.t < h.warn + h.active;
        if (was < h.warn && h.t >= h.warn) {
          this.shake = Math.max(this.shake, 0.15);
          if (h.kind === "circle") this.burst({ x: h.x, y: h.y }, h.color, 10);
        }
        if (!live || this.state !== "playing") continue;
        const hit = h.kind === "circle" ? hypot(pc.x - h.x, pc.y - h.y) < h.r + 8 : pr.x < h.x + h.w / 2 && pr.x + pr.w > h.x - h.w / 2;
        if (hit) this.hurtPlayer(h.x);
      }
      this.hazards = this.hazards.filter((h) => h.t < h.warn + h.active + 0.25);
      for (const r of this.rings) {
        if (r.delay > 0) {
          r.delay -= dt;
          continue;
        }
        r.r += r.speed * dt;
        if (r.hit || this.state !== "playing") continue;
        const d = hypot(pc.x - r.x, pc.y - r.y);
        if (Math.abs(d - r.r) < r.w / 2 + 9) {
          if (this.tryParry()) r.hit = true;
          else if (!p.isDashing && p.invuln <= 0) {
            r.hit = true;
            this.hurtPlayer(r.x);
          }
        }
      }
      this.rings = this.rings.filter((r) => r.r < r.maxR);
    }
    drawHazards() {
      const c = ctx;
      for (const h of this.hazards) {
        const warn = h.t < h.warn;
        const k = warn ? h.t / h.warn : (h.t - h.warn) / h.active;
        if (h.kind === "circle") {
          if (warn) {
            c.globalAlpha = 0.5 + 0.3 * Math.sin(now * 20);
            circle(h.x, h.y, h.r, col(h.color, 0.14), col(h.color, 0.8), 2);
            circle(h.x, h.y, h.r * k, col(h.color, 0.25));
            if (h.meteor) {
              const top = this.roomH, y = top - (top - h.y) * k;
              c.globalAlpha = 1;
              glowOrb(h.x + (1 - k) * 60, y, 10, 16752704, 10);
              circle(h.x + (1 - k) * 60, y, 10, col(5909016), null);
            }
          } else {
            c.globalAlpha = (h.t < h.warn + h.active ? 1 - 0.5 * k : 0.3) * (h.r > 80 ? 0.6 : 1);
            glowOrb(h.x, h.y, h.r, h.color, 16);
            circle(h.x, h.y, h.r * 0.6, col(16773296, 0.6));
          }
        } else {
          const fy = this.floorBelow(h.x, this.roomH - T);
          const top = this.roomH;
          if (warn) {
            c.globalAlpha = 0.35 + 0.25 * Math.sin(now * 20);
            c.fillStyle = col(h.color, 0.18);
            c.fillRect(h.x - h.w / 2, fy, h.w, top - fy);
            c.fillStyle = col(h.color, 0.9);
            c.fillRect(h.x - h.w / 2, fy, h.w, 4);
            c.fillRect(h.x - h.w / 2 * k, fy, h.w * k, 8);
          } else {
            c.globalAlpha = h.t < h.warn + h.active ? 1 - 0.4 * k : 0.25;
            const g = c.createLinearGradient(h.x - h.w / 2, 0, h.x + h.w / 2, 0);
            g.addColorStop(0, col(h.color, 0.1));
            g.addColorStop(0.5, col(16773296, 0.95));
            g.addColorStop(1, col(h.color, 0.1));
            c.fillStyle = g;
            c.fillRect(h.x - h.w / 2 - 6, fy, h.w + 12, top - fy);
          }
        }
        c.globalAlpha = 1;
      }
      for (const r of this.rings) {
        if (r.delay > 0 || r.r <= 0) continue;
        c.globalAlpha = Math.max(0.2, 1 - r.r / r.maxR);
        c.beginPath();
        c.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        c.strokeStyle = col(r.color, 0.3);
        c.lineWidth = r.w + 10;
        c.stroke();
        c.strokeStyle = col(r.color, 0.95);
        c.lineWidth = r.w;
        c.stroke();
        c.strokeStyle = col(16773296, 0.9);
        c.lineWidth = 2;
        c.stroke();
        c.globalAlpha = 1;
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
      const ph = now % 1.6 / 0.8;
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
        dx: rand(-40, 40),
        dy: rand(140, 260),
        a: rand(0.3, 0.8),
        t: 0,
        dur
      });
    }
    tickEffects(dt) {
      var _a, _b;
      for (const p of this.particles) p.t += dt;
      this.particles = this.particles.filter((p) => p.t < 0.45);
      for (const e of this.embers) e.t += dt;
      this.embers = this.embers.filter((e) => e.t < e.dur);
      for (const f2 of this.fx) f2.t += dt;
      this.fx = this.fx.filter((f2) => f2.t < f2.dur);
      for (const d of this.doors) if (d.fade < 1) d.fade -= dt / 0.3;
      this.doors = this.doors.filter((d) => d.fade > 0);
      this.turrets = this.turrets.filter((t) => t.alive || t.fade > 0);
      const target = this.gateClosed ? 1 : 0.12;
      this.gateAlpha += clamp(target - this.gateAlpha, -dt / 0.25, dt / 0.25);
      this.banner.t += dt;
      this.roomLabel.t += dt;
      const f = this.fader;
      if (f.steps.length) {
        const s = f.steps[0];
        if (s.wait !== void 0) {
          s.wait -= dt;
          if (s.wait <= 0) f.steps.shift();
        } else {
          (_a = s.from) != null ? _a : s.from = f.a;
          s.el = ((_b = s.el) != null ? _b : 0) + dt;
          const k = Math.min(1, s.el / s.dur);
          f.a = s.from + (s.to - s.from) * k;
          if (k >= 1) f.steps.shift();
        }
      }
      if (this.stickReturning) {
        const k = Math.min(1, dt / 0.06);
        for (const n of [this.stickPos.base, this.stickPos.knob]) {
          n.x += (this.stickHome.x - n.x) * k;
          n.y += (this.stickHome.y - n.y) * k;
        }
        if (hypot(this.stickPos.base.x - this.stickHome.x, this.stickPos.base.y - this.stickHome.y) < 0.5) this.stickReturning = false;
      }
    }
    // ------------------------------------------------------------ render
    render(dt) {
      var _a, _b, _c, _d;
      const c = ctx, s = this.scale * this.dpr;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = col(this.room.sky);
      c.fillRect(0, 0, this.canvas.width, this.canvas.height);
      const cx = this.cam.x + ((_b = (_a = this.camShake) == null ? void 0 : _a.x) != null ? _b : 0), cy = this.cam.y + ((_d = (_c = this.camShake) == null ? void 0 : _c.y) != null ? _d : 0);
      c.setTransform(s, 0, 0, -s, (this.viewW / 2 - cx) * s, (this.viewH / 2 + cy) * s);
      const vx0 = cx - this.viewW / 2 - T, vx1 = cx + this.viewW / 2 + T;
      const vy0 = cy - this.viewH / 2 - T, vy1 = cy + this.viewH / 2 + T;
      c.fillStyle = col(this.room.rock, 0.35);
      for (const p of this.pillars) c.fillRect(p.x - p.w / 2, 0, p.w, this.roomH);
      c.fillStyle = col(16751178);
      for (const e of this.embers) {
        const k = e.t / e.dur;
        c.globalAlpha = e.a * (1 - k);
        c.fillRect(e.x + e.dx * k - 1.5, e.y + e.dy * k - 1.5, 3, 3);
      }
      c.globalAlpha = 1;
      c.fillStyle = col(this.room.rock);
      for (const r of this.solidRuns) {
        if (r.y > vy1 || r.y + T < vy0 || r.x > vx1 || r.x + r.w < vx0) continue;
        c.fillRect(r.x - 0.25, r.y - 0.25, r.w + 0.5, T + 0.5);
      }
      c.fillStyle = col(this.room.edge);
      for (const l of this.lips) c.fillRect(l.c * T, (l.r + 1) * T - 4, T, 4);
      for (const sp of this.spikes) {
        c.beginPath();
        for (let i = 0; i < 3; i++) {
          const x0 = sp.c * T + i * T / 3, y0 = sp.r * T;
          c.moveTo(x0 + 1, y0);
          c.lineTo(x0 + T / 6, y0 + T * 0.55);
          c.lineTo(x0 + T / 3 - 1, y0);
          c.closePath();
        }
        paint(col(14205861), col(6957594), 1);
      }
      for (const k of this.cracks.values()) {
        const x = (k.c + 0.5) * T, y = (k.r + 0.5) * T;
        c.fillStyle = col(5915704);
        c.fillRect(x - T / 2, y - T / 2, T, T);
        c.beginPath();
        c.moveTo(x - 10, y + 14);
        c.lineTo(x + 2, y + 2);
        c.lineTo(x - 4, y - 6);
        c.lineTo(x + 8, y - 15);
        c.moveTo(x + 2, y + 2);
        c.lineTo(x + 13, y + 6);
        c.strokeStyle = col(16757596);
        c.lineWidth = 2;
        c.stroke();
      }
      for (const d of this.doors) {
        const x = (d.c + 0.5) * T, y = (d.r + 0.5) * T;
        c.globalAlpha = Math.max(0, d.fade);
        c.fillStyle = col(1845818);
        c.fillRect(x - T / 2, y - T / 2, T, T);
        rrect(x, y, 10, 18, 3, null, col(10479871, pulse(1.4, 1, 0.4)), 2);
      }
      c.globalAlpha = 1;
      c.globalAlpha = this.gateAlpha;
      for (const g of this.gates) {
        const x = (g.c + 0.5) * T, y = (g.r + 0.5) * T;
        c.fillStyle = col(9076880);
        for (let i = 0; i < 3; i++) c.fillRect(x + (i - 1) * 9 - 2, y - T / 2, 4, T);
        c.fillStyle = col(16738842, 0.25);
        c.fillRect(x - T / 2, y - T / 2, T, T);
      }
      c.globalAlpha = 1;
      if (this.sealClosed) {
        for (const q of this.seals) {
          const x = (q.c + 0.5) * T, y = (q.r + 0.5) * T;
          c.fillStyle = col(2757644);
          c.fillRect(x - T / 2, y - T / 2, T, T);
          poly([[x, y + 11], [x + 7, y], [x, y - 11], [x - 7, y]], null, col(16751178, pulse(1.2, 1, 0.4)), 2);
        }
      }
      for (const sh of this.shrines) {
        const { x, y } = sh.pos;
        rrect(x, y + 5, 26, 10, 2, col(4864570));
        rrect(x, y + 24, 12, 30, 3, col(5916744));
        const fs = pulse(0.7, 0.9, 1.2);
        glowOrb(x, y + 44, 6 * fs, 16754250, 10);
        circle(x, y + 44, 6 * fs, null, col(16773296), 1);
      }
      if (this.plume) {
        c.save();
        c.translate(this.plume.x, this.plume.y + this.plumeBob());
        glowOrb(2, 1, 4, 10479871, 10, 0.6);
        c.beginPath();
        c.moveTo(0, -12);
        c.quadraticCurveTo(12, 0, 0, 14);
        c.quadraticCurveTo(-8, 2, 0, -12);
        paint(col(10479871), "#fff", 1);
        c.restore();
      }
      for (const t of this.turrets) t.draw(dt);
      const hs = pulse(0.6, 1, 1.3);
      for (const h of this.heals) glowOrb(h.x, h.y, 5 * hs, 16765562, 5);
      for (const e of this.enemies) e.draw(dt);
      if (this.boss) this.boss.draw(dt);
      this.drawHazards();
      for (const p of this.projectiles) p.draw();
      for (const f of this.fx) {
        const k = f.t / f.dur;
        if (f.kind === "ghost") {
          rrect(f.x, f.y, 18, 26, 6, col(16751178, 0.45 * (1 - k)));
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
      var _a;
      const c = ctx, s = this.scale * this.dpr;
      const halfW = this.viewW / 2, halfH = this.viewH / 2;
      c.setTransform(s, 0, 0, s, halfW * s, halfH * s);
      const Y = (y) => -y;
      const L = Math.max(0, this.insets.l - 20);
      const p = this.player;
      for (let i = 0; i < p.maxHp; i++) {
        const x = -halfW + 48 + L + i * 26, y = Y(halfH - 30);
        const full = i < p.hp;
        c.save();
        c.translate(x, y);
        c.rotate(Math.PI / 4);
        if (full) {
          c.shadowColor = col(16742970);
          c.shadowBlur = ON_PS4 ? 0 : 6 * this.dpr;
        }
        rrect(0, 0, 14, 14, 2, full ? col(16742970) : "rgba(0,0,0,0.4)", full ? col(16765562) : "rgba(255,255,255,0.3)", 2);
        c.restore();
      }
      if (Save.damage !== 1) this.hudText(`DMG ×${Save.damage}`, -halfW + 70 + L, halfH - 58, 12, col(16760970, 0.85), 700);
      if (!this.overlay) {
        const pb = this.pauseBtn;
        circle(pb.x, Y(pb.y), pb.r, "rgba(255,255,255,0.1)", "rgba(255,255,255,0.35)", 2);
        c.fillStyle = "rgba(255,255,255,0.8)";
        c.fillRect(pb.x - 6, Y(pb.y) - 7, 4, 14);
        c.fillRect(pb.x + 2, Y(pb.y) - 7, 4, 14);
      }
      const rl = this.roomLabel;
      if (rl.t < 2.6) {
        const a = rl.t < 0.4 ? rl.t / 0.4 : rl.t < 2 ? 1 : 1 - (rl.t - 2) / 0.6;
        this.hudText(rl.text, 0, halfH - 64, 22, col(16767144), 600, "normal", a);
      }
      if (this.bossHud && this.boss) {
        const b = this.boss;
        const by = Y(halfH - 34);
        c.fillStyle = "rgba(0,0,0,0.7)";
        c.fillRect(-152, by - 6, 304, 12);
        c.fillStyle = col(16738842);
        c.fillRect(-148, by - 3, 296 * Math.max(0, b.hp / b.maxHp), 6);
        this.hudText(b.name, 0, halfH - 34 + 10, 13, col(16760970), 700);
      }
      const showControls = !this.overlay && this.usingTouchUI();
      if (showControls) {
        const held = (_a = this.held) != null ? _a : /* @__PURE__ */ new Set();
        const sp = this.stickPos;
        circle(sp.base.x, Y(sp.base.y), 46, "rgba(255,255,255,0.08)", "rgba(255,255,255,0.3)", 2);
        circle(sp.knob.x, Y(sp.knob.y), 22, col(16751178, 0.45), col(16765562, 0.8), 2);
        for (const [k, b] of Object.entries(this.buttons)) {
          if (!this.buttonVisible(k)) continue;
          circle(b.x, Y(b.y), b.r, `rgba(255,255,255,${held.has(k) ? 0.28 : 0.1})`, "rgba(255,255,255,0.35)", 2);
          c.font = `700 ${b.r * 0.75}px ${FONT}`;
          c.fillStyle = "rgba(255,255,255,0.8)";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText(b.glyph, b.x, Y(b.y) + 1);
        }
      }
      const bn = this.banner;
      const btotal = 0.25 + bn.dur + 0.5;
      if (bn.t < btotal) {
        const a = bn.t < 0.25 ? bn.t / 0.25 : bn.t < 0.25 + bn.dur ? 1 : 1 - (bn.t - 0.25 - bn.dur) / 0.5;
        c.save();
        c.shadowColor = "rgba(0,0,0,0.8)";
        c.shadowBlur = ON_PS4 ? 0 : 4 * this.dpr;
        this.hudText(bn.text, 0, 40, 17, col(16773320), 700, "normal", a);
        c.restore();
      }
      if (this.overlay) this.renderOverlay();
      if (this.fader.a > 1e-3) {
        c.fillStyle = `rgba(0,0,0,${this.fader.a})`;
        c.fillRect(-halfW - 2, -halfH - 2, this.viewW + 4, this.viewH + 4);
      }
    }
    usingTouchUI() {
      if (this.usingPad || ON_PS4) return false;
      return this.usingTouch || matchMedia && matchMedia("(pointer: coarse)").matches;
    }
    renderOverlay() {
      const c = ctx, halfW = this.viewW / 2, halfH = this.viewH / 2;
      c.fillStyle = col(459786, this.overlay.kind === "pause" ? 0.55 : 0.7);
      c.fillRect(-halfW - 2, -halfH - 2, this.viewW + 4, this.viewH + 4);
    }
  };
  function fmt(t) {
    const s = Math.floor(t);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }
  function isIOS() {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  }
  function isStandalone() {
    return window.navigator.standalone === true || matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches;
  }
  function unlockAudio() {
  }
  var UI = class {
    constructor(game) {
      this.g = game;
      this.el = document.getElementById("menu");
      this.el.addEventListener("click", (e) => {
        const b = e.target.closest("[data-act]");
        if (b) this.act(b.dataset.act, b);
      });
      this.el.addEventListener("input", (e) => {
        if (e.target.id === "dmg") this.setDamage(+e.target.value);
      });
      this.screen = null;
      this.back = null;
    }
    show(html, screen) {
      this.screen = screen;
      this.el.innerHTML = html;
      this.el.hidden = false;
      this.el.scrollTop = 0;
      const first = this.el.querySelector("button");
      Menu.clear();
      if (this.g.usingPad || ON_PS4) Menu.ensure(this.el);
      else if (first && !this.g.usingTouchUI()) first.focus({ preventScroll: true });
    }
    hide() {
      this.el.hidden = true;
      this.el.innerHTML = "";
      this.screen = null;
    }
    home() {
      const has = Save.hasSave;
      const n = Save.bossesDefeated(), best = Save.bestTime;
      const stats = [`Bosses felled <b>${n}/6</b>`];
      if (best > 0) stats.push(`Best clear <b>${fmt(best)}</b>`);
      if (Save.damage !== 1) stats.push(`Damage <b>×${Save.damage}</b>`);
      const tip = isIOS() && !isStandalone() ? `<p class="tip">Tip: tap Share, then <b>Add to Home Screen</b>, to play full screen.</p>` : "";
      const input = ON_PS4 ? `<p class="tip" id="padline"></p>` : "";
      this.show(`
      <div class="home">
        <div class="brand">
          <div class="flame"></div>
          <h1>EMBERFALL</h1>
          <p class="sub">Descend the Sunken Forge. Rekindle the last ember.</p>
          <p class="stats">${stats.join(" · ")}</p>
          ${tip}
          ${input}
        </div>
        <div class="actions">
          ${has ? `<button class="primary" data-act="continue">Continue</button>` : ""}
          <button class="${has ? "" : "primary"}" data-act="new">${has ? "New Journey" : "Begin"}</button>
          <div class="row">
            <button data-act="controls">Controls</button>
            <button data-act="settings">Settings</button>
          </div>
        </div>
      </div>`, "home");
      this.back = () => this.home();
    }
    pause() {
      this.show(`
      <div class="panel cols">
        <div class="col">
          <h2>Paused</h2>
          <p class="sub">${this.g.room.name}</p>
          ${this.damageControl()}
        </div>
        <div class="col">
          <button class="primary" data-act="resume">Resume</button>
          <button data-act="controls">Controls</button>
          <button data-act="respawn">Back to shrine</button>
          <button data-act="quit">Home page</button>
        </div>
      </div>`, "pause");
      this.back = () => this.pause();
    }
    victory(time, best) {
      this.show(`
      <div class="panel">
        <h2>THE FORGE IS REKINDLED</h2>
        <p class="sub">The Ember Tyrant has fallen and all six guardians are at rest.</p>
        <p class="stats">Time <b>${fmt(time)}</b> · Best <b>${fmt(best)}</b></p>
        <button class="primary" data-act="explore">Keep exploring</button>
        <button data-act="quit">Home page</button>
      </div>`, "victory");
      this.back = () => this.victory(time, best);
    }
    settings() {
      this.show(`
      <div class="panel">
        <h2>Settings</h2>
        ${this.damageControl()}
        <button class="primary" data-act="back">Done</button>
      </div>`, "settings");
    }
    controls() {
      this.show(`
      <div class="panel wide">
        <h2>Controls</h2>
        <table>
          <tr><th></th><th>PS4 controller</th><th>Touch</th><th>Keyboard</th></tr>
          <tr><td>Move</td><td>Left stick / D-pad</td><td>Left thumb (joystick)</td><td>Arrows / A D</td></tr>
          <tr><td>Jump</td><td>✕</td><td>⤒ (tap again in mid-air)</td><td>Space / W / Z</td></tr>
          <tr><td>Strike</td><td>□</td><td>⚔&#xFE0E;</td><td>X / J</td></tr>
          <tr><td>Ember Bolt</td><td>△</td><td>✦ (aims at nearby foes)</td><td>F / I</td></tr>
          <tr><td>Dash</td><td>○ / R1 / R2</td><td>➤&#xFE0E; (after boss 1)</td><td>C / Shift</td></tr>
          <tr><td>Parry</td><td>L1 / L2</td><td>◈ (after boss 2)</td><td>V / L</td></tr>
          <tr><td>Pause</td><td>OPTIONS</td><td>❚❚ top right</td><td>Esc / P</td></tr>
        </table>
        ${ON_PS4 ? `<p class="sub">If the PS4 only moves its pointer: point where you want to run and press ✕ to jump. Strikes and bolts are automatic. Press ✕ again after a double jump to dash, or with the pointer below you to parry.</p>` : ""}
        <p class="sub">Glowing circles and pillars on the floor are about to erupt: get clear, or dash through. Jump over expanding fire rings, or parry them.</p>
        <button class="primary" data-act="back">Back</button>
      </div>`, "controls");
    }
    damageControl() {
      const v = Save.damage;
      return `
      <div class="slider">
        <label for="dmg">Your damage <output id="dmgv">×${v}</output></label>
        <input id="dmg" type="range" min="0.5" max="10" step="0.5" value="${v}">
        <div class="ticks"><span>×0.5</span><button class="mini" data-act="dmg1">Reset to ×1</button><span>×10</span></div>
      </div>`;
    }
    setDamage(v) {
      Save.damage = v;
      const o = this.el.querySelector("#dmgv");
      if (o) o.textContent = `×${v}`;
      const r = this.el.querySelector("#dmg");
      if (r && +r.value !== v) r.value = v;
    }
    act(a, btn) {
      var _a;
      const g = this.g;
      switch (a) {
        case "continue":
          g.startGame(false);
          break;
        case "new":
          if (Save.hasSave && btn.dataset.armed !== "1") {
            btn.dataset.armed = "1";
            btn.textContent = g.usingPad ? "Press ✕ again to erase progress" : "Tap again to erase progress";
            btn.classList.add("danger");
            setTimeout(() => {
              if (this.el.contains(btn)) {
                btn.dataset.armed = "";
                btn.textContent = "New Journey";
                btn.classList.remove("danger");
              }
            }, 3e3);
            return;
          }
          g.startGame(true);
          break;
        case "controls":
          this.controls();
          break;
        case "settings":
          this.settings();
          break;
        case "back":
          (_a = this.back) == null ? void 0 : _a.call(this);
          break;
        case "resume":
          g.resume();
          break;
        case "respawn":
          g.respawnAtShrine();
          break;
        case "quit":
          g.showTitle();
          break;
        case "explore":
          g.overlay = null;
          g.state = "playing";
          this.hide();
          break;
        case "dmg1":
          this.setDamage(1);
          break;
      }
    }
  };
  function boot() {
    const canvas = document.getElementById("game");
    ctx = canvas.getContext("2d");
    const game = new Game(canvas);
    game.ui = new UI(game);
    game.showTitle();
    window.__emberfall = game;
    window.__pad = Pad;
    canvas.addEventListener("touchstart", (e) => game.touchStart(e), { passive: false });
    canvas.addEventListener("touchmove", (e) => game.touchMove(e), { passive: false });
    canvas.addEventListener("touchend", (e) => game.touchEnd(e), { passive: false });
    canvas.addEventListener("touchcancel", (e) => game.touchEnd(e), { passive: false });
    canvas.addEventListener(ON_PS4 ? "mousedown" : "pointerdown", (e) => game.pointerDown(e));
    if (!ON_PS4) window.addEventListener("mousemove", (e) => {
      if (Math.abs(e.movementX) + Math.abs(e.movementY) > 4) game.setPad(false);
    });
    if (ON_PS4) {
      window.addEventListener("mousemove", (e) => game.cursorMove(e));
      window.addEventListener("mouseup", () => {
        game.cursorHeld = false;
      });
      let last2 = "none";
      for (const type of ["keydown", "mousemove", "mousedown", "wheel"])
        window.addEventListener(type, (e) => {
          last2 = type === "keydown" ? `key ${e.keyCode}` : type;
        }, true);
      setInterval(() => {
        const el = document.getElementById("padline");
        if (el) el.textContent = `Controller detected: ${Pad.connected ? "yes" : "no"} · Last input: ${Pad.connected && Pad.lastRaw ? Pad.lastRaw : last2}`;
      }, 300);
    }
    window.addEventListener("keydown", (e) => game.keyDown(e));
    window.addEventListener("keyup", (e) => game.keyUp(e));
    window.addEventListener("blur", () => {
      game.keys.clear();
      game.resetTouches();
    });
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
    let last = performance.now(), slow = 1 / 60, tuned = last;
    function frame(t) {
      const dt = Math.max(0, (t - last) / 1e3);
      last = t;
      now = t / 1e3;
      game.padFrame(t);
      if (!game.paused && !document.hidden) {
        if (ON_PS4) {
          for (let left = Math.min(dt, 0.1); left > 5e-4; left -= 1 / 30) game.update(Math.min(left, 1 / 30));
          slow = slow * 0.97 + Math.min(dt, 0.2) * 0.03;
          if (slow > 0.03 && game.quality > 0.5 && t - tuned > 3e3) {
            game.quality -= 0.25;
            game.resize();
            tuned = t;
          }
        } else game.update(dt);
      }
      game.render(game.paused ? 0 : Math.min(dt, 1 / 30));
      requestAnimationFrame(frame);
    }
    document.addEventListener("visibilitychange", () => {
      last = performance.now();
      game.keys.clear();
      game.resetTouches();
      if (document.hidden) game.pause();
    });
    requestAnimationFrame(frame);
  }
  boot();
})();
