// 戦いの動き。武器ごとの攻撃と、画面に舞う粒(桜・雪・火の粉など)。
import { picture, weaponOf } from "./buki.js";
import { sprite } from "./teki.js";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const DOT = 3; // 粒の1ドットの大きさ(px)

// ---- 粒を描くところ。小さく描いて、くっきり拡大する ----
export class Particles {
  constructor(canvas) {
    this.canvas = canvas;
    this.pen = canvas.getContext("2d");
    this.list = [];
    this.source = null; // 毎回よばれ、舞う粒を足す
    this.running = false;
  }
  start() {
    if (this.running || calm()) return;
    this.running = true;
    let before = performance.now();
    const frame = (now) => {
      const { clientWidth: w, clientHeight: h } = this.canvas;
      if (!w || document.hidden || (!this.list.length && !this.source)) {
        this.pen.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.running = false;
        return;
      }
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - before) / 1000);
      if (dt < 0.024) return; // 1秒に40回くらいで十分
      before = now;
      this.draw(w, h, dt);
    };
    requestAnimationFrame(frame);
  }
  draw(w, h, dt) {
    const [cw, ch] = [Math.ceil(w / DOT), Math.ceil(h / DOT)];
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.pen.clearRect(0, 0, cw, ch);
    this.source?.(this, w, h, dt);
    this.list = this.list.filter((p) => (p.life -= dt) > 0);
    for (const p of this.list) {
      p.vy += (p.g ?? 0) * dt;
      p.x += (p.vx + (p.sway ? Math.sin(p.life * 3 + p.sway) * 22 : 0)) * dt;
      p.y += p.vy * dt;
      this.pen.fillStyle = p.color;
      this.pen.globalAlpha = Math.min(1, (p.life / p.max) * 2) * (p.alpha ?? 1);
      if (p.line) this.lines(p.line);
      else this.pen.fillRect(Math.round(p.x / DOT), Math.round(p.y / DOT), p.size, p.size);
    }
    this.pen.globalAlpha = 1;
  }
  lines(points) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / DOT));
      const thick = b[2] ?? 2;
      for (let k = 0; k <= n; k++) {
        this.pen.fillRect(
          Math.round((a[0] + ((b[0] - a[0]) * k) / n) / DOT - thick / 2),
          Math.round((a[1] + ((b[1] - a[1]) * k) / n) / DOT - thick / 2), thick, thick);
      }
    }
  }
  add(p) {
    if (calm()) return;
    this.list.push({ vx: 0, vy: 0, size: 2, max: p.life, ...p });
    if (this.list.length > 400) this.list.splice(0, this.list.length - 400);
    this.start();
  }
  burst(x, y, n, colors, { speed = 180, g = 380, life = 0.7, size = 3, up = 0 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(0.3, 1) * speed;
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, g, life: rand(0.5, 1) * life, size: Math.ceil(rand(0.4, 1) * size), color: pick(colors) });
    }
  }
  // 刀の軌跡(三日月の形)
  arc(x, y, r, from, to, color, life = 0.22) {
    const line = Array.from({ length: 13 }, (_, i) => {
      const a = from + ((to - from) * i) / 12;
      return [x + Math.cos(a) * r, y + Math.sin(a) * r, 1 + Math.round(Math.sin((i / 12) * Math.PI) * 4)];
    });
    this.add({ line, life, color });
  }
}

// ---- 空に舞うもの ----
const every = (rate, dt) => Math.random() < rate * dt;
const SKY = {
  hotaru: (s, w, h, dt) => every(3, dt) && s.add({ x: rand(0, w), y: rand(h * 0.4, h), vy: -10, sway: rand(1, 6), life: 4, color: pick(["#d8ff7a", "#fff3a0"]) }),
  sakura: (s, w, h, dt) => every(4, dt) && s.add({ x: rand(-40, w), y: -6, vx: 26, vy: rand(34, 60), sway: rand(1, 6), life: h / 40, color: pick(["#ffc4da", "#f58fb8"]) }),
  yuki: (s, w, h, dt) => every(12, dt) && s.add({ x: rand(-20, w), y: -6, vx: 8, vy: rand(40, 80), sway: rand(1, 6), life: h / 45, size: pick([1, 2, 2]), color: "#ffffff" }),
  shibuki: (s, w, h, dt) => every(5, dt) && s.add({ x: rand(0, w), y: rand(h * 0.45, h * 0.7), vx: rand(-20, 20), vy: -30, g: 40, life: 1.6, color: pick(["#bfeaff", "#7cc8f5"]) }),
  onibi: (s, w, h, dt) => every(4, dt) && s.add({ x: rand(0, w), y: rand(h * 0.5, h), vy: -24, sway: rand(1, 6), life: 3, size: pick([2, 3]), color: pick(["#7affc4", "#48c8a0"]) }),
  hai: (s, w, h, dt) => every(6, dt) && s.add({ x: rand(0, w), y: -6, vx: -14, vy: rand(24, 44), sway: rand(1, 6), life: h / 34, color: pick(["#8a7a80", "#ff7a5a"]) }),
  hinoko: (s, w, h, dt) => every(9, dt) && s.add({ x: rand(0, w), y: h + 4, vx: rand(-12, 12), vy: rand(-90, -50), sway: rand(1, 6), life: 4, color: pick(["#ff7a1f", "#ffd84a", "#ff4a2a"]) }),
};
let sky;
export function setSky(canvas, name) {
  sky ??= new Particles(canvas);
  if (sky.name !== name) sky.list = [];
  sky.name = name;
  sky.source = SKY[name];
  sky.start();
}
document.addEventListener("visibilitychange", () => sky?.start());

// ---- 戦いの舞台 ----
// root の中身: .actor.ninja > img、.actor.enemy > img、canvas.fx
export class Arena {
  constructor(root) {
    this.root = root;
    this.ninja = root.querySelector(".ninja");
    this.enemy = root.querySelector(".enemy");
    this.fx = new Particles(root.querySelector(".fx"));
    this.turn = 0;
  }
  // 途中の動きを止めて、立っている状態に戻す
  reset(enemyId, weapon) {
    this.turn += 1;
    this.id = enemyId;
    this.weapon = weaponOf(weapon);
    for (const x of this.root.querySelectorAll(".prop")) x.remove();
    for (const actor of [this.ninja, this.enemy]) for (const a of actor.getAnimations()) a.cancel();
    this.fx.list = [];
    this.pose("normal");
    this.face("normal");
  }
  pose(name) { this.ninja.firstElementChild.src = sprite("ninja", name); }
  face(name) { this.enemy.firstElementChild.src = sprite(this.id, name); }
  at(actor, dx = 0.5, dy = 0.5) {
    const a = this.root.getBoundingClientRect(), b = actor.firstElementChild.getBoundingClientRect();
    return [b.left - a.left + b.width * dx, b.top - a.top + b.height * dy];
  }
  move(node, frames, duration, easing = "ease-out", more = {}) {
    if (calm()) return Promise.resolve();
    return node.animate(frames, { duration, easing, ...more }).finished.catch(() => {});
  }
  prop(id, size, [x, y], cls = "") {
    const img = document.createElement("img");
    img.src = picture(id);
    img.alt = "";
    img.className = `prop ${cls}`;
    img.style.cssText = `width:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`;
    this.root.append(img);
    return img;
  }
  // 物を投げる。lift は山なりの高さ
  async throwProp(id, { size = 44, turn = 0, tilt = 0, time = 320, lift = 0, dy = 0, delay = 0 } = {}) {
    if (delay) await wait(delay);
    const from = this.at(this.ninja, 0.9, 0.5), to = this.at(this.enemy, 0.45, 0.5 + dy);
    const img = this.prop(id, size, from);
    const [x, y] = [to[0] - from[0], to[1] - from[1]];
    const spot = (t) => `translate(${x * t}px, ${y * t - Math.sin(t * Math.PI) * lift}px) rotate(${tilt + turn * t}deg)`;
    await this.move(img, [0, 0.25, 0.5, 0.75, 1].map((t) => ({ transform: spot(t) })), time, "linear");
    img.remove();
    return to;
  }
  shake(power = 6) {
    this.move(this.root, [0, 1, -1, 0.6, -0.4, 0].map((k) => ({ transform: `translate(${k * power}px, ${-k * power * 0.5}px)` })), 260, "linear");
  }
  hit(colors = ["#ffffff", "#ffd84a"], power = 5) {
    const [x, y] = this.at(this.enemy);
    this.fx.burst(x, y, 16, colors, { speed: 220, life: 0.5 });
    this.face("oops");
    this.shake(power);
    // 目に強い点滅にならないように、白く光るのは0.5秒に1回まで
    const flash = performance.now() - (this.flashed ?? -1000) > 500;
    if (flash) this.flashed = performance.now();
    this.move(this.enemy, [{ filter: flash ? "brightness(2.4)" : "none" }, { transform: "translate(10px,-12px) rotate(8deg)" }, { transform: "none" }], 240);
  }
  // 武器を手に持って近づく。strike は振る動き
  async dash(id, strike) {
    const gap = this.at(this.enemy, 0)[0] - this.at(this.ninja, 1)[0] + 14;
    const go = `translateX(${Math.max(20, gap)}px)`;
    this.pose("attack");
    const weapon = document.createElement("img");
    weapon.src = picture(id);
    weapon.alt = "";
    weapon.className = "prop held";
    this.ninja.append(weapon);
    await this.move(this.ninja, [{ transform: "none" }, { transform: `${go} translateY(-10px)` }, { transform: go }], 220, "ease-in", { fill: "forwards" });
    await strike(weapon, go);
    weapon.remove();
    this.move(this.ninja, [{ transform: go }, { transform: "none" }], 260, "ease-out", { fill: "forwards" });
  }
  async cut(weapon, colors, up = false) {
    const [x, y] = this.at(this.enemy);
    const angles = up ? [80, -80] : [-80, 80];
    this.move(weapon, angles.map((a) => ({ transform: `rotate(${a}deg)` })), 150, "ease-in");
    this.fx.arc(x - 14, y, 62, up ? 1.3 : -1.6, up ? -1.6 : 1.3, colors[0]);
    await wait(90);
    this.hit(colors, 6);
    await wait(110);
  }

  // 武器ごとの攻撃。当たるまで待つ
  async attack(sound) {
    const turn = this.turn;
    if (calm()) {
      this.face("oops");
      return true;
    }
    await WAZA[this.weapon.kind](this, this.weapon.id, sound);
    return turn === this.turn;
  }
  // まちがえたとき。敵が軽くぶつかってくる
  async hurt() {
    if (calm()) return;
    const gap = this.at(this.enemy, 0)[0] - this.at(this.ninja, 1)[0];
    const go = `translateX(${-Math.max(20, gap)}px)`;
    this.move(this.enemy, [{ transform: "none" }, { transform: "translateX(12px)" }, { transform: `${go} translateY(-14px)` }, { transform: "none" }], 520);
    await wait(250);
    const [x, y] = this.at(this.ninja);
    this.fx.burst(x, y, 10, ["#ff5a6a", "#ffc0c8"], { up: 60 });
    const heart = this.prop("heart", 34, [x, y - 40]);
    this.move(heart, [{ opacity: 1 }, { transform: "translateY(-46px) rotate(20deg)", opacity: 0 }], 700).then(() => heart.remove());
    if (calm()) heart.remove();
    await this.move(this.ninja, [{ filter: "brightness(2.2)" }, { transform: "translateX(-14px) rotate(-6deg)" }, { transform: "none" }], 300);
  }
  async eat(id = "niku") {
    const [x, y] = this.at(this.ninja, 0.5, 0.3);
    const food = this.prop(id, 40, [x + 50, y - 34]);
    if (!calm()) {
      await this.move(food, [{ transform: "scale(.4)" }, { transform: "scale(1.2)", offset: 0.4 }, { transform: "translate(-50px,34px) scale(.3)" }], 380);
      this.fx.burst(x, y, 12, ["#ff8a9a", "#ffffff", "#8fe070"], { g: -60, speed: 90 });
      this.move(this.ninja, [{ transform: "none" }, { transform: "translateY(-12px) scale(1.05)" }, { transform: "none" }], 240);
    }
    food.remove();
  }
  enter(boss) {
    const frames = boss
      ? [{ transform: "translateY(-260px)" }, { transform: "translateY(0) scale(1.12,.86)", offset: 0.7 }, { transform: "none" }]
      : [{ transform: "translateX(160px)", opacity: 0 }, { transform: "translateX(-8px)", opacity: 1, offset: 0.8 }, { transform: "none" }];
    this.move(this.enemy, frames, boss ? 620 : 380);
    if (boss && !calm()) {
      setTimeout(() => {
        const [x, y] = this.at(this.enemy, 0.5, 1);
        this.fx.burst(x, y, 20, ["#c8b090", "#8a7a68"], { up: 40 });
        this.shake(8);
      }, 430);
    }
  }
  // 倒した敵がブロックとお肉を落とす
  loot(blocks, meat) {
    const start = this.at(this.enemy, 0.35, 0.6);
    const items = [...Array(blocks).fill("../block"), ...(meat ? ["niku"] : [])];
    items.forEach((id, i) => {
      const img = this.prop(id, 36, start, "loot");
      const dx = -34 - i * 40, ground = this.root.clientHeight - start[1] - 18;
      img.style.transform = `translate(${dx}px, ${ground}px)`;
      this.move(img, [{ transform: "none" }, { transform: `translate(${dx * 0.6}px,-46px)`, offset: 0.4 }, { transform: `translate(${dx}px,${ground}px)`, offset: 0.75 }, { transform: `translate(${dx}px,${ground - 12}px)`, offset: 0.87 }, { transform: `translate(${dx}px,${ground}px)` }], 620 + i * 80, "linear");
    });
  }
  cheer() {
    this.pose("cheer");
    this.move(this.ninja, [{ transform: "none" }, { transform: "translateY(-26px)" }, { transform: "none" }], 320, "ease-in-out", { iterations: 2 });
  }
  join() {
    this.face("laugh");
    const [x, y] = this.at(this.enemy, 0.5, 0.2);
    this.fx.burst(x, y, 18, ["#ff8a9a", "#ffd84a", "#ffffff"], { g: -30, speed: 120, life: 1 });
    this.move(this.enemy, [{ transform: "none" }, { transform: "translateY(-24px)" }, { transform: "none" }], 340, "ease-in-out", { iterations: 2 });
  }
}

const FIRE = ["#ff4a1f", "#ff8a2b", "#ffd84a"];
const ICE = ["#ffffff", "#bfeaff", "#48b4ec"];
const SPARK = ["#ffffff", "#ffd84a"];
const BOLT = ["#fffbd0", "#8ff0ff", "#ffd84a"];

function bolt(a, x, y) {
  const line = [[x + rand(-40, 40), -40]];
  for (let i = 1; i < 7; i++) line.push([x + rand(-26, 26) * (1 - i / 7), -40 + ((y + 40) * i) / 6, 2]);
  a.fx.add({ line, life: 0.25, color: pick(BOLT) });
}

const WAZA = {
  async spin(a, id, sound) {
    a.pose("attack"); sound("throw");
    await a.throwProp(id, { turn: 900, size: 40 });
    a.hit(SPARK);
  },
  async dart(a, id, sound) {
    a.pose("attack"); sound("throw");
    for (let i = 0; i < 2; i++) a.throwProp(id, { tilt: 45, time: 220, dy: i ? 0.15 : -0.1, delay: i * 110 });
    await wait(220); a.hit(SPARK, 3); await wait(120); a.hit(SPARK, 4);
  },
  async slash(a, id, sound) {
    await a.dash(id, async (w) => { sound("slash"); await a.cut(w, ["#ffffff", "#aab8d0"]); });
  },
  async scatter(a, id, sound) {
    a.pose("attack"); sound("throw");
    await Promise.all([0, 1, 2, 3, 4].map((i) => a.throwProp(id, { size: 30, turn: 400, lift: 50 + i * 14, dy: 0.35 - i * 0.12, time: 380, delay: i * 50 })));
    a.hit(["#e8eef8", "#8b95aa"], 6);
  },
  async chain(a, id, sound) {
    a.pose("attack"); sound("throw");
    const from = a.at(a.ninja, 0.95, 0.45), to = a.at(a.enemy, 0.4);
    const w = a.prop(id, 52, from);
    await a.move(w, [{ transform: "rotate(0deg)" }, { transform: "rotate(-720deg)" }], 320, "linear");
    a.fx.add({ line: Array.from({ length: 9 }, (_, i) => [from[0] + ((to[0] - from[0]) * i) / 8, from[1] + ((to[1] - from[1]) * i) / 8 - Math.sin((i / 8) * Math.PI) * 16, 2]), life: 0.35, color: "#d8deea" });
    a.move(w, [{ transform: "none" }, { transform: `translate(${to[0] - from[0]}px,${to[1] - from[1]}px) rotate(120deg)` }, { transform: "none" }], 380);
    await wait(180); sound("slash"); a.hit(SPARK, 6); await wait(200); w.remove();
  },
  async bomb(a, id, sound) {
    a.pose("attack"); sound("throw");
    const [x, y] = await a.throwProp(id, { size: 46, turn: 360, lift: 90, time: 480, dy: 0.2 });
    sound("boom");
    a.fx.burst(x, y, 46, [...FIRE, "#5a5068"], { speed: 320, life: 0.9, size: 5 });
    a.hit(FIRE, 14);
  },
  async arrow(a, id, sound) {
    a.pose("attack");
    const bow = a.prop(id, 58, a.at(a.ninja, 0.95, 0.5));
    bow.style.transform = "rotate(45deg)";
    for (let i = 0; i < 3; i++) {
      sound("throw");
      const from = a.at(a.ninja, 1, 0.5), to = a.at(a.enemy, 0.4, 0.35 + i * 0.15);
      for (let k = 0; k < 4; k++) {
        const t = k / 4, at = (u) => [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, 2];
        setTimeout(() => a.fx.add({ line: [at(t), at(t + 0.28)], life: 0.07, color: k % 2 ? "#ffffff" : "#ffe9a0" }), k * 32);
      }
      await wait(130); a.hit(SPARK, 3); await wait(90);
    }
    bow.remove();
  },
  async thrust(a, id, sound) {
    await a.dash(id, async (w) => {
      for (let i = 0; i < 3; i++) {
        sound("slash");
        a.move(w, [{ transform: "rotate(45deg)" }, { transform: "translateX(34px) rotate(45deg)" }, { transform: "rotate(45deg)" }], 120);
        await wait(60); a.hit(SPARK, 4); await wait(80);
      }
    });
  },
  async smash(a, id, sound) {
    await a.dash(id, async (w, go) => {
      a.move(w, [{ transform: "rotate(-90deg)" }, { transform: "rotate(-90deg)", offset: 0.6 }, { transform: "rotate(70deg)" }], 420, "ease-in");
      await a.move(a.ninja, [{ transform: go }, { transform: `${go} translateY(-70px)`, offset: 0.55 }, { transform: go }], 420, "ease-in");
      sound("boom"); a.hit(["#ffffff", "#c8b090"], 14);
      a.move(a.enemy, [{ transform: "scale(1.3,.5)" }, { transform: "scale(.9,1.1)" }, { transform: "none" }], 320);
      await wait(160);
    });
  },
  async double(a, id, sound) {
    await a.dash("katana", async (w) => {
      const w2 = w.cloneNode();
      w2.style.cssText = "left:52%;bottom:24%";
      a.ninja.append(w2);
      for (let i = 0; i < 4; i++) { sound("slash"); await a.cut(i % 2 ? w2 : w, [i % 2 ? "#8fb4ff" : "#ffffff", "#ffd84a"], i % 2 === 1); }
      w2.remove();
    });
  },
  async smoke(a, id, sound) {
    const [x, y] = a.at(a.ninja), puff = (px, py) => a.fx.burst(px, py, 34, ["#cbb8ff", "#8a7ab8", "#e8e4f4"], { speed: 120, g: -40, life: 0.9, size: 6 });
    sound("boom"); puff(x, y);
    const width = a.at(a.enemy, 1)[0] - x + 10;
    const behind = `translateX(${Math.min(width, a.root.clientWidth - x - 30)}px) scaleX(-1)`;
    a.move(a.ninja, [{ opacity: 1 }, { opacity: 0 }], 120, "linear", { fill: "forwards" });
    await wait(300);
    a.pose("attack");
    a.move(a.ninja, [{ opacity: 1, transform: behind }, { opacity: 1, transform: behind }], 360, "linear");
    const e = a.at(a.enemy); puff(e[0] + 40, e[1]);
    await wait(80); sound("slash"); a.fx.arc(e[0], e[1], 58, 0.4, -3.4, "#ffffff"); a.hit(["#cbb8ff", "#ffffff"], 7);
    await wait(280);
    for (const x2 of a.ninja.getAnimations()) x2.cancel();
    puff(x, y);
  },
  async fire(a, id, sound) {
    a.pose("attack"); sound("fire");
    const w = a.prop(id, 46, a.at(a.ninja, 0.95, 0.4));
    const from = a.at(a.ninja, 1, 0.5), to = a.at(a.enemy, 0.5, 0.7);
    for (let i = 0; i < 26; i++) {
      a.fx.add({ x: from[0], y: from[1], vx: (to[0] - from[0]) * rand(1.5, 2.3), vy: rand(-60, 60), g: -60, life: rand(0.4, 0.65), size: Math.ceil(rand(2, 6)), color: pick(FIRE) });
      await wait(16);
    }
    for (let i = 0; i < 30; i++) a.fx.add({ x: to[0] + rand(-44, 44), y: to[1] + 30, vy: rand(-260, -120), life: rand(0.4, 0.8), size: Math.ceil(rand(2, 6)), color: pick(FIRE) });
    a.hit(FIRE, 8); await wait(200); w.remove();
  },
  async ice(a, id, sound) {
    a.pose("attack"); sound("ice");
    const w = a.prop(id, 46, a.at(a.ninja, 0.95, 0.4)), [x, y] = a.at(a.enemy, 0.5, 0.9);
    for (let i = 0; i < 24; i++) a.fx.add({ x: x + rand(-90, 90), y: rand(-60, 0), vx: 30, vy: rand(260, 420), life: 0.6, color: pick(ICE) });
    await wait(280);
    for (let i = -3; i <= 3; i++) a.fx.add({ line: [[x + i * 17, y + 14, 5], [x + i * 22, y - 100 + Math.abs(i) * 20, 1]], life: 0.6, color: ICE[(i + 3) % 3] });
    a.move(a.enemy, [{ filter: "hue-rotate(160deg) brightness(1.8)" }, { filter: "hue-rotate(160deg) brightness(1.8)" }], 380);
    await wait(380); a.fx.burst(x, y - 50, 34, ICE, { speed: 260, size: 4 }); a.hit(ICE, 8); w.remove();
  },
  async giant(a, id, sound) {
    a.pose("attack"); sound("throw");
    await a.throwProp(id, { size: 92, turn: 720, time: 380 });
    a.hit(["#ffd84a", "#ffffff"], 8);
    const to = a.at(a.enemy), w = a.prop(id, 92, to), out = a.root.clientWidth - to[0] + 80;
    const back = a.at(a.ninja, 0.9)[0] - to[0];
    a.move(w, [{ transform: "none" }, { transform: `translateX(${out}px) rotate(500deg)`, offset: 0.35 }, { transform: "rotate(1000deg)", offset: 0.6 }, { transform: `translateX(${back}px) rotate(1500deg) scale(.4)` }], 760, "linear").then(() => w.remove());
    await wait(450); a.hit(["#ffd84a", "#ffffff"], 10); await wait(310);
  },
  async thunder(a, id, sound) {
    a.pose("attack");
    const w = a.prop(id, 56, a.at(a.ninja, 0.9, 0.05));
    const [x, y] = a.at(a.enemy);
    a.root.classList.add("dim");
    await wait(260);
    for (let i = 0; i < 3; i++) { sound("boom"); bolt(a, x, y); bolt(a, x, y); a.hit(BOLT, 10); await wait(150); }
    a.root.classList.remove("dim"); w.remove();
  },
  async light(a, id, sound) {
    a.root.classList.add("dim");
    const [nx, ny] = a.at(a.ninja);
    sound("ice");
    for (let i = 0; i < 26; i++) { const t = rand(0, 6.3); a.fx.add({ x: nx + Math.cos(t) * 90, y: ny + Math.sin(t) * 90, vx: -Math.cos(t) * 190, vy: -Math.sin(t) * 190, life: 0.45, size: 3, color: pick(["#8ff0ff", "#fff3a0", "#ffffff"]) }); }
    await wait(420);
    await a.dash(id, async (w) => {
      const [x, y] = a.at(a.enemy);
      for (let i = 0; i < 6; i++) {
        const t = (i * Math.PI) / 3 + 0.3;
        sound("slash");
        a.fx.add({ line: [[x - Math.cos(t) * 110, y - Math.sin(t) * 110, 1], [x, y, 5], [x + Math.cos(t) * 110, y + Math.sin(t) * 110, 1]], life: 0.35, color: i % 2 ? "#fff3a0" : "#8ff0ff" });
        a.move(w, [{ transform: "rotate(-80deg)" }, { transform: "rotate(80deg)" }], 70);
        await wait(75);
      }
      sound("boom"); a.fx.burst(x, y, 60, ["#ffffff", "#8ff0ff", "#fff3a0"], { speed: 340, size: 5, life: 1 }); a.hit(["#ffffff"], 14);
      await wait(200);
    });
    a.root.classList.remove("dim");
  },
};
