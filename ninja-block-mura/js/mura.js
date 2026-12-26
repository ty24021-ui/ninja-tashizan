// 村の画面。「みる」では仲間が歩き、「つくる」では1マスずつ置く。決まりは js/mura-kimari.js
import { el } from "./e.js";
import { friendIn } from "./kiroku.js";
import { BLOCKS, BUILDINGS, COLUMNS, GIFTS, LAND, SHOP, typeName, typePicture } from "./mura-data.js";
import * as rule from "./mura-kimari.js";
import { choicesNear } from "./shugyo.js";
import { NAMES as FRIENDS, STAGES, sprite } from "./teki.js";
import { Particles } from "./waza.js";

const MODOSU = "modosu";
const BONUS = 2; // 村の算数に1回で答えると、もらえるブロック
const NEED_MORE = "もんだいに ちょうせん すると、 ブロックが もらえるよ。";
const HELLO = ["いい むらだね！", "おさんぽ たのしいな。", "きょうも いい てんき！", "ここ、 すきだな。", "いっしょに あそぼう！", "にんじゃさん、 ありがとう！"];
const HANABI = ["#ff5a7a", "#ffd84a", "#7ad0f0", "#9ae070", "#ffffff"];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

let mode = "see";
let tool = "ki";
let tab = "block";
let stop = null; // 前に開いたときの動きを止める

export function closeVillage() {
  stop?.();
  stop = null;
}

export function showVillage(root, state, save, sound) {
  closeVillage();
  if (friendIn(tool) && !state.friends.includes(friendIn(tool))) tool = "ki";
  const timers = new Set();
  const later = (action, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      action();
    }, ms);
    timers.add(id);
  };
  const keep = (action, ms) => { // くり返す
    later(function again() {
      action();
      later(again, ms * (0.7 + Math.random() * 0.6));
    }, ms * Math.random());
  };
  stop = () => {
    timers.forEach(clearTimeout);
    fx.source = null;
  };

  const stock = el("p", { className: "stock" });
  const message = el("p", { className: "bubble" });
  message.setAttribute("aria-live", "polite");
  const modes = el("div", { className: "modes" });
  const wishBox = el("div", { className: "wish" });
  const strip = el("div", { className: "strip" });
  const scroller = el("div", { className: "world" }, strip);
  const canvas = el("canvas", { className: "fx" });
  const world = el("div", { className: "world-box" }, scroller, canvas);
  const extra = el("div", { className: "row" });
  const tabs = el("div", { className: "tabs" });
  const tools = el("div", { className: "tools" });
  const toolbox = el("div", { className: "toolbox" }, tabs, tools);
  const fx = new Particles(canvas);
  let cells = [];
  let walkers = new Map();

  const say = (text) => (message.textContent = text);
  const lands = () => rule.landsOf(state);
  const landNow = () => Math.min(strip.children.length - walkers.size - 1, Math.round(scroller.scrollLeft / Math.max(1, scroller.clientWidth)));
  const goTo = (land) => scroller.scrollTo({ left: land * scroller.clientWidth, behavior: calm() ? "auto" : "smooth" });
  const spot = (node, x = 0.5, y = 0.5) => {
    const a = canvas.getBoundingClientRect(), b = node.getBoundingClientRect();
    return [b.left - a.left + b.width * x, b.top - a.top + b.height * y];
  };
  const inView = (node) => {
    const a = canvas.getBoundingClientRect(), b = node.getBoundingClientRect();
    return b.right > a.left && b.left < a.right;
  };
  const burst = (node, colors, options = {}, x, y) => inView(node) && fx.burst(...spot(node, x, y), options.n ?? 16, colors, options);
  const nameOf = (type) => (friendIn(type) ? FRIENDS[friendIn(type)] : type ? typeName(type) : "なにも ない");

  function count() {
    stock.replaceChildren(
      el("img", { src: "images/block.png", alt: "" }),
      el("span", { textContent: `${state.blocks}こ` }),
    );
  }

  // ---- 村の算数。間違えても何も減らない ----
  function ask({ text, picture, hint, answer, then }) {
    let tries = 0;
    const help = el("p", { className: "note" });
    const drawing = el("div", { className: "ask-blocks" }, ...picture);
    const buttons = choicesNear(answer, "").map((n) => {
      const button = el("button", { type: "button", className: "choice", textContent: n });
      button.addEventListener("click", () => {
        if (n === answer) return finish(tries === 0);
        tries += 1;
        button.disabled = true;
        button.classList.add("quiet");
        help.textContent = hint;
        drawing.classList.add("hinting");
        sound("hint");
      });
      return button;
    });
    const sheet = el("div", { className: "ask", role: "dialog" },
      el("div", { className: "ask-card" }, el("p", { textContent: text }), drawing, help, el("div", { className: "ask-choices" }, ...buttons)));
    sheet.setAttribute("aria-label", "さんすう");
    root.append(sheet);
    buttons[0].focus({ preventScroll: true });
    const finish = (first) => {
      buttons.forEach((b) => (b.disabled = true));
      buttons.find((b) => b.textContent === String(answer)).classList.add("answer");
      if (first) state.blocks += BONUS;
      save();
      sound("win");
      help.textContent = first ? `せいかい！ ブロック +${BONUS}` : "せいかい！";
      later(() => {
        sheet.remove();
        count();
        then();
      }, 900);
    };
  }
  const dots = (n, gone = 0, src = "images/block.png") =>
    Array.from({ length: n }, (_, i) => el("img", { src, alt: "", className: i >= n - gone ? "gone" : "" }));

  // ---- 土地 ----
  function drawWorld() {
    cells = [];
    strip.style.width = `${(lands() + (rule.landCost(state) === null ? 0 : 1)) * 100}%`;
    strip.style.setProperty("--lands", lands() + (rule.landCost(state) === null ? 0 : 1));
    strip.replaceChildren(
      ...Array.from({ length: lands() }, (_, land) => {
        const grid = el("div", { className: "village" });
        grid.style.backgroundImage = `url("images/bg/bg${STAGES[state.views[land]].bg}.png")`;
        for (let i = land * LAND; i < (land + 1) * LAND; i++) {
          const cell = el("button", { type: "button", className: "cell" });
          cell.addEventListener("click", () => tapCell(i));
          cells.push(cell);
          grid.append(cell);
          drawCell(i);
        }
        for (const b of BUILDINGS) {
          const at = state.buildings[b.id]?.at;
          if (at != null && Math.floor(at / LAND) === land) grid.append(buildingNode(b, at % LAND));
        }
        return grid;
      }),
      ...(rule.landCost(state) === null ? [] : [landCard()]),
    );
    drawWalkers();
  }

  function drawCell(index) {
    const type = state.village[index], cell = cells[index];
    const shown = type && !(friendIn(type) && mode === "see"); // 「みる」では、仲間は歩いている
    cell.replaceChildren(...(shown ? [picture(type)] : []));
    cell.className = `cell ${type && !friendIn(type) ? `k-${type}` : ""}`;
    cell.setAttribute("aria-label", `${Math.floor((index % LAND) / COLUMNS) + 1}だんめ ${(index % COLUMNS) + 1}ばんめ ${nameOf(type)}`);
  }
  const picture = (type) =>
    el("img", { src: friendIn(type) ? sprite(friendIn(type), "laugh") : typePicture(type), alt: "", draggable: false, className: friendIn(type) ? "friend" : "" });

  function landCard() {
    const cost = rule.landCost(state);
    const button = el("button", { type: "button", className: "big", textContent: `ブロック ${cost}こで ひろげる` });
    button.disabled = state.blocks < cost;
    button.addEventListener("click", () => {
      if (!rule.buyLand(state)) return;
      save();
      count();
      const land = lands() - 1;
      drawWorld();
      drawTools();
      goTo(land);
      sound("weapon");
      say(`${STAGES[state.views[land]].name}の とちが ふえたよ！`);
      later(() => celebrate(strip.children[land]), 500);
    });
    const card = el("div", { className: "village new-land" },
      el("p", { className: "bubble", textContent: "となりの とちに むらを ひろげよう！" }), button,
      el("p", { className: "bubble small-text", textContent: state.blocks < cost ? `あと ${cost - state.blocks}こ ためよう` : "ひろげられるよ！" }));
    card.style.backgroundImage = `url("images/bg/bg${STAGES[state.views[lands()]].bg}.png")`;
    return card;
  }

  // ---- 大きな建物 ----
  function buildingNode(b, at) {
    const { paid } = state.buildings[b.id];
    const done = rule.isDone(state, b), part = paid / b.cost;
    const node = el("button", { type: "button", className: `building b-${b.id} ${done ? "done" : ""}` },
      el("img", { src: `images/tatemono/${b.id}.png`, alt: "", className: "plan" }),
      el("img", { src: `images/tatemono/${b.id}.png`, alt: "", className: "made" }));
    node.lastChild.style.clipPath = `inset(${(1 - part) * 100}% 0 0 0)`;
    node.style.cssText = `left:${((at % COLUMNS) / COLUMNS) * 100}%;top:${(Math.floor(at / COLUMNS) / COLUMNS) * 100}%;width:${(b.w / COLUMNS) * 100}%;height:${(b.h / COLUMNS) * 100}%`;
    node.setAttribute("aria-label", `${b.name}${done ? "" : ` ${paid}/${b.cost}`}`);
    if (!done) node.append(el("span", { className: "tag", textContent: `あと ${b.cost - paid}こ` }));
    if (done && b.id === "onsen") node.append(el("img", { src: "images/tatemono/suisha.png", alt: "", className: "wheel" }));
    if (done && b.id === "dojo") {
      node.append(el("span", { className: "gate" },
        el("img", { src: sprite("ninja", "cheer"), alt: "", className: "hidden-ninja" }),
        el("img", { src: "images/tatemono/tobira.png", alt: "", className: "door" })));
    }
    node.addEventListener("click", () => tapBuilding(b, node));
    return node;
  }

  function tapBuilding(b, node) {
    if (mode === "make") {
      if (tool === MODOSU) {
        rule.storeBuilding(state, b.id);
        save();
        sound("back");
        say(`${b.name}を しまったよ。 また おけるよ。`);
        drawWorld();
        if (tab === "building") drawTools();
        return;
      }
      tab = "building";
      drawTools();
      return say(rule.isDone(state, b) ? `${b.name}は できあがって いるよ。` : "したの ボタンで ブロックを いれよう。");
    }
    if (!rule.isDone(state, b)) return say(`${b.name}まで、 あと ${b.cost - state.buildings[b.id].paid}こ！ 「つくる」で いれよう。`);
    play[b.id](node);
  }

  const swing = (node) => {
    node.classList.remove("swing");
    void node.offsetWidth; // 続けてさわっても、動きを最初から見せる
    node.classList.add("swing");
  };
  const near = (node) => {
    const land = [...strip.children].indexOf(node.closest(".village"));
    return [...walkers.values()].filter((w) => Math.floor(w.x / COLUMNS) === land);
  };
  const play = {
    onsen(node) {
      sound("ice");
      swing(node);
      burst(node, ["#ffffff", "#c8f0ff"], { n: 30, g: -80, speed: 70, life: 1.4, size: 5 }, 0.42, 0.75);
      const guest = near(node)[0]?.id ?? state.friends[0];
      node.querySelector(".bather")?.remove();
      if (guest) node.append(el("img", { src: sprite(guest, "laugh"), alt: "", className: "bather" }));
      say(guest ? `${FRIENDS[guest]}「ごくらく ごくらく〜」` : "いい おゆだね〜");
      later(() => node.querySelector(".bather")?.remove(), 4000);
    },
    dojo(node) {
      sound("boom");
      node.classList.toggle("open");
      say(node.classList.contains("open") ? "とびらが くるっ！ にんじゃが いたよ。" : "とびらが しまったよ。 シーッ！");
      burst(node, ["#cbb8ff", "#8a7ab8", "#ffffff"], { n: 22, g: -30, speed: 90, size: 5 }, 0.5, 0.7);
    },
    matsuri(node) {
      say("ドドンが ドン！ みんなで おどろう！");
      swing(node);
      for (let i = 0; i < 4; i++) later(() => sound("taiko"), i * 260);
      for (const w of walkers.values()) dance(w);
      for (let i = 0; i < 4; i++) later(() => firework(node), 300 + i * 450);
    },
    oshiro(node) {
      say("わっしょい！ おしろの とのさまだ！");
      sound("clear");
      swing(node);
      burst(node, ["#ffd84a", "#fff6b0"], { n: 40, speed: 160 }, 0.5, 0.05);
      for (let i = 0; i < 3; i++) later(() => firework(node), 400 + i * 500);
    },
  };
  function firework(node) {
    if (!inView(node)) return;
    const [x, y] = spot(node, 0.1 + Math.random() * 0.8, 0.15 + Math.random() * 0.2);
    sound("hanabi");
    fx.burst(x, y - 10, 34, [pick(HANABI), pick(HANABI)], { speed: 170, g: 70, life: 1.1, size: 3 });
  }
  function celebrate(node) {
    for (let i = 0; i < 4; i++) later(() => firework(node), i * 300);
  }

  // ---- 歩く仲間 ----
  const free = (index) => index >= 0 && !rule.buildingAt(state, index) && (!state.village[index] || Boolean(friendIn(state.village[index])));
  const cellAt = (x, y) => (y < 0 || y >= COLUMNS || x < 0 || x >= lands() * COLUMNS ? -1 : Math.floor(x / COLUMNS) * LAND + y * COLUMNS + (x % COLUMNS));
  const floor = (x, y) => y === COLUMNS - 1 || !free(cellAt(x, y + 1));

  function drawWalkers() {
    walkers = new Map();
    for (const x of strip.querySelectorAll(".walker")) x.remove();
    if (mode !== "see") return;
    state.village.forEach((type, index) => {
      const id = friendIn(type);
      if (!id) return;
      const node = el("button", { type: "button", className: "walker" }, el("img", { src: sprite(id, "laugh"), alt: FRIENDS[id] }));
      const w = { id, node, x: Math.floor(index / LAND) * COLUMNS + (index % COLUMNS), y: Math.floor((index % LAND) / COLUMNS) };
      node.addEventListener("click", () => greet(w));
      walkers.set(id, w);
      strip.append(node);
      move(w);
    });
  }
  function move(w) {
    const total = strip.children.length - walkers.size; // 土地の枚数(買える土地も入れる)
    w.node.style.left = `${(w.x / (COLUMNS * Math.max(total, lands()))) * 100}%`;
    w.node.style.top = `${(w.y / COLUMNS) * 100}%`;
  }
  // 1歩あるく。1段なら登り、2段までなら降りる。空中に置いた仲間は、その高さをとぶ
  function walk(w) {
    if (w.busy || Math.random() < 0.3) return;
    const flying = !floor(w.x, w.y);
    let way = Math.random() < 0.8 ? (w.way ?? 1) : -(w.way ?? 1);
    for (let i = 0; i < 2; i++, way = -way) {
      const x = w.x + way;
      const y = (flying ? [w.y] : [w.y, w.y - 1, w.y + 1, w.y + 2]).find(
        (to) => free(cellAt(x, to)) && (flying || (floor(x, to) && (to >= w.y ? free(cellAt(x, w.y)) : free(cellAt(w.x, to))))));
      if (y === undefined) continue;
      Object.assign(w, { x, y, way });
      w.node.style.setProperty("--way", way < 0 ? 1 : -1);
      return move(w);
    }
  }
  function speak(w, text) {
    w.node.querySelector(".talk")?.remove();
    const talk = el("span", { className: `talk ${w.x % COLUMNS > 4 ? "left" : ""} ${w.y < 1 ? "below" : ""}`, textContent: text });
    w.node.append(talk);
    later(() => talk.remove(), 2600);
  }
  function dance(w) {
    if (w.busy) return;
    w.busy = true;
    w.node.classList.add("dance");
    burst(w.node, ["#ff8a9a", "#ffd84a", "#ffffff"], { n: 10, g: -40, speed: 80 }, 0.5, 0.1);
    later(() => {
      w.busy = false;
      w.node.classList.remove("dance");
    }, 1900);
  }
  function greet(w) {
    if (state.wish && !state.wish.accepted && state.wish.friend === w.id) return askWish();
    if (state.tricks.includes(w.id)) {
      sound("friend");
      dance(w);
      return speak(w, "みてみて、 とくいわざ！");
    }
    sound("tap");
    w.node.classList.add("jump");
    later(() => w.node.classList.remove("jump"), 500);
    speak(w, pick(HELLO));
  }

  // ---- 仲間のお願い ----
  const ofParts = (wish) => wish.parts.map((p) => `${typeName(p.type)}を ${p.n}こ`).join("と、 ");
  function askWish() {
    const { wish } = state;
    ask({
      text: `${FRIENDS[wish.friend]}「${ofParts(wish)} おいて ほしいな！」 ぜんぶで なんこ？`,
      picture: wish.parts.map((p) => el("span", { className: "group" }, ...dots(p.n, 0, typePicture(p.type)))),
      hint: "えを 1つずつ ゆびで かぞえてみよう。",
      answer: rule.wishTotal(wish),
      then() {
        rule.acceptWish(state);
        save();
        say("「つくる」で おいてあげよう！");
        drawWish();
      },
    });
  }
  function drawWish() {
    const wish = rule.meetWish(state);
    save();
    wishBox.hidden = false;
    if (!wish) {
      wishBox.hidden = !state.friends.length;
      wishBox.replaceChildren(el("p", { textContent: "しゅぎょうを 1かい すると、 つぎの おねがいが くるよ。" }));
      return;
    }
    const face = el("img", { src: sprite(wish.friend, "laugh"), alt: "" });
    if (!wish.accepted) {
      const button = el("button", { type: "button", className: "small", textContent: "きいてみる" });
      button.addEventListener("click", askWish);
      wishBox.replaceChildren(face, el("p", { textContent: `${FRIENDS[wish.friend]}が おねがいが あるみたい。` }), button);
      return;
    }
    const now = rule.wishProgress(state);
    wishBox.replaceChildren(face, el("p", { textContent: "おねがい：" }),
      ...wish.parts.map((p, i) => el("span", { className: `part ${now[i] >= p.n ? "ok" : ""}` },
        el("img", { src: typePicture(p.type), alt: typeName(p.type) }), `${now[i]} / ${p.n}`)));
  }
  function checkWish() {
    if (!rule.wishDone(state)) return drawWish();
    const got = rule.finishWish(state);
    save();
    count();
    drawWish();
    drawTools();
    sound("weapon");
    celebrate(world);
    showGift(got);
  }
  function showGift({ friend, gift, blocks, trick }) {
    const close = el("button", { type: "button", className: "big", textContent: "やったー！" });
    const sheet = el("div", { className: "ask", role: "dialog" }, el("div", { className: "ask-card" },
      el("p", { textContent: `${FRIENDS[friend]}「ありがとう！ おれいだよ。」` }),
      gift ? el("img", { src: typePicture(gift.id), alt: "", className: "gift" }) : el("img", { src: sprite(friend, "laugh"), alt: "", className: "gift" }),
      el("p", { textContent: `${gift ? `${gift.name}と、 ` : ""}ブロック ${blocks}こを もらったよ！` }),
      trick ? el("p", { className: "note", textContent: `${FRIENDS[friend]}が とくいわざを おぼえたよ。 むらに おいて、 さわってみよう！` }) : null,
      close));
    close.addEventListener("click", () => sheet.remove());
    root.append(sheet);
    close.focus({ preventScroll: true });
  }

  // ---- マスをさわる ----
  function tapCell(index) {
    if (mode === "see") return touch(index);
    if (tool.startsWith("#")) return placeBuilding(tool.slice(1), index);
    const old = state.village[index], type = tool === MODOSU ? null : tool;
    const before = friendIn(type) ? state.village.indexOf(type) : -1;
    const result = rule.put(state, index, type);
    if (result === "same") return;
    if (result === "short") return say(NEED_MORE);
    if (before >= 0) drawCell(before);
    drawCell(index);
    if (type) {
      cells[index].firstChild.classList.add("pop");
      burst(cells[index], ["#ffe9a0", "#ffffff"], { n: 6, speed: 70, life: 0.4, size: 2 });
    }
    say(type
      ? friendIn(type) ? `${nameOf(type)}が むらに きたよ！` : "いいね！ すてきな むらだね。"
      : friendIn(old) ? `${nameOf(old)}は おやすみ。` : "ブロックが もどったよ。");
    sound(type ? "put" : "back");
    count();
    save();
    if (state.wish?.accepted) checkWish();
  }
  function touch(index) {
    const type = state.village[index], cell = cells[index];
    if (!type || friendIn(type)) return;
    swing(cell);
    if (type === "hanabi") for (let i = 0; i < 3; i++) later(() => firework(cell), i * 350);
    else if (type === "taiko") sound("taiko");
    else if (type === "ike" || type === "mizu") {
      sound("back");
      burst(cell, ["#ffffff", "#7cc4f0"], { up: 80 });
    } else if (type === "hikari" || type === "tourou" || type === "hoshi" || type === "tsuki" || type === "kin" || type === "houseki" || type === "niji") {
      sound("ice");
      burst(cell, ["#fff6b0", "#ffffff", "#ffd84a"], { g: -30, speed: 110 });
    } else if (type === "hana" || type === "momiji") {
      sound("tap");
      burst(cell, type === "hana" ? ["#ffc4da", "#f58fb8"] : ["#ff8a3a", "#d8481f"], { g: 40, speed: 70, life: 1.4 });
    } else sound("tap");
  }
  function placeBuilding(id, index) {
    const b = BUILDINGS.find((x) => x.id === id);
    const result = rule.placeBuilding(state, id, index);
    if (!result) return say("ほかの たてものと かさなるよ。 べつの ばしょを えらんでね。");
    save();
    sound("put");
    drawWorld();
    count();
    tool = MODOSU === tool ? tool : "ki";
    drawTools();
    say(`${b.name}の ばしょが きまったよ！${result.back ? ` したの ブロック ${result.back}こは もどって きたよ。` : ""}`);
    if (state.wish?.accepted) drawWish();
  }
  function pay(b) {
    const { paid } = state.buildings[b.id];
    const left = (b.cost - paid) / 10;
    const go = () => {
      if (!rule.payBuilding(state, b.id)) return;
      save();
      count();
      const at = state.buildings[b.id].at;
      drawWorld();
      drawTools();
      goTo(Math.floor(at / LAND));
      const node = strip.querySelector(`.b-${b.id}`);
      swing(node);
      later(() => burst(node, ["#e8c080", "#ffffff", "#c89a5a"], { n: 24, up: 60 }), 350);
      if (!rule.isDone(state, b)) {
        sound("boom");
        return say(`トン カン！ あと ${b.cost - paid - 10}こで できあがり。`);
      }
      sound("weapon");
      say(`${b.name}が かんせい！ 「みる」で さわってみてね。`);
      later(() => celebrate(node), 500);
    };
    // ときどき、10こずつ何回で完成するかを考える
    if (left > 1 && left <= 10 && left % 3 === 0) {
      ask({
        text: `あと ${b.cost - paid}こ。 10こずつ いれると、 あと なんかいで できる？`,
        picture: Array.from({ length: left }, () => el("span", { className: "ten-pack" }, ...dots(10))),
        hint: "10こを 1つの まとまりに して かぞえよう。",
        answer: left,
        then: go,
      });
    } else go();
  }

  // ---- 道具箱 ----
  function toolButton(type, image, text) {
    const button = el("button", { type: "button", className: "tool" }, image, el("span", { textContent: text }));
    button.setAttribute("aria-pressed", String(type === tool));
    button.addEventListener("click", () => {
      tool = type;
      sound("tap");
      for (const other of tools.children) other.setAttribute?.("aria-pressed", String(other === button));
    });
    return button;
  }
  const undo = () => toolButton(MODOSU, el("span", { className: "undo", textContent: "↩" }), "もどす");

  function shopButton(item) {
    if (state.items.includes(item.id)) return toolButton(item.id, picture(item.id), item.name);
    const button = el("button", { type: "button", className: "tool locked-item" }, picture(item.id), el("span", { textContent: item.name }),
      el("span", { className: "price", textContent: `${item.cost}こ` }));
    button.addEventListener("click", () => {
      if (state.blocks < item.cost) return say(`${item.name}は ブロック ${item.cost}こ。 あと ${item.cost - state.blocks}こ ためよう！`);
      const pack = item.cost < 10 ? 10 : 20;
      sound("tap");
      ask({
        text: `${item.name}は ${item.cost}こ。 ${pack}こ だすと、 おつりは なんこ？`,
        picture: dots(pack, item.cost),
        hint: `うすく なった ${item.cost}こを ひいて、 のこりを かぞえよう。`,
        answer: pack - item.cost,
        then() {
          if (!rule.buyItem(state, item.id)) return;
          tool = item.id;
          save();
          count();
          drawTools();
          drawWorldCard();
          sound("friend");
          say(`${item.name}を てにいれた！ ブロック 1こで、 なんどでも おけるよ。`);
        },
      });
    });
    return button;
  }
  function buildingCard(b) {
    const saved = state.buildings[b.id], paid = saved?.paid ?? 0, done = rule.isDone(state, b), placed = saved?.at != null;
    const bar = el("span", { className: "bar" }, el("span"));
    bar.firstChild.style.width = `${(paid / b.cost) * 100}%`;
    const put = el("button", { type: "button", className: "small", textContent: placed ? "うごかす" : "ばしょを えらぶ" });
    put.setAttribute("aria-pressed", String(tool === `#${b.id}`));
    put.addEventListener("click", () => {
      tool = `#${b.id}`;
      sound("tap");
      drawTools();
      say(`${b.name}を おく ばしょを さわってね。`);
    });
    const add = el("button", { type: "button", className: "small add", textContent: "10こ いれる" });
    add.disabled = state.blocks < 10;
    add.addEventListener("click", () => pay(b));
    return el("div", { className: "plan-card" },
      el("img", { src: `images/tatemono/${b.id}.png`, alt: "" }),
      el("div", {}, el("strong", { textContent: b.name }), el("span", { textContent: done ? "かんせい！" : `${paid} / ${b.cost}こ` }), bar,
        el("div", { className: "row" }, placed && !done ? add : null, put)));
  }
  function drawTools() {
    if (tool !== MODOSU && !tool.startsWith("#") && !friendIn(tool) && !rule.canPlace(state, tool)) tool = "ki";
    const lists = {
      block: () => [undo(), ...Object.keys(BLOCKS).map((type) => toolButton(type, picture(type), BLOCKS[type]))],
      item: () => [undo(), ...SHOP.map(shopButton), ...GIFTS.map((g) =>
        state.items.includes(g.id)
          ? toolButton(g.id, picture(g.id), g.name)
          : el("span", { className: "tool locked-item unknown-item" }, picture(g.id), el("span", { textContent: "おねがいの おれい" })))],
      building: () => BUILDINGS.map(buildingCard),
      friend: () => [undo(), ...state.friends.map((id) => toolButton(`@${id}`, picture(`@${id}`), FRIENDS[id])),
        ...(state.friends.length ? [] : [el("p", { className: "empty", textContent: "おにや ようかいを たおすと、 なかまに なるよ。" })])],
    };
    tools.className = `tools ${tab}`;
    tools.replaceChildren(...lists[tab]());
    tabs.replaceChildren(
      ...[["block", "ブロック"], ["item", "かざり"], ["building", "たてもの"], ["friend", "なかま"]].map(([id, text]) => {
        const button = el("button", { type: "button", className: "tab", textContent: text });
        button.setAttribute("aria-pressed", String(id === tab));
        button.addEventListener("click", () => {
          tab = id;
          sound("tap");
          drawTools();
        });
        return button;
      }),
    );
  }
  function drawWorldCard() {
    strip.querySelector(".new-land")?.replaceWith(landCard());
  }

  function drawMode() {
    world.dataset.mode = mode;
    toolbox.hidden = mode === "see";
    modes.replaceChildren(
      ...[["see", "みる"], ["make", "つくる"]].map(([id, text]) => {
        const button = el("button", { type: "button", className: "tab", textContent: text });
        button.setAttribute("aria-pressed", String(id === mode));
        button.addEventListener("click", () => {
          if (mode === id) return;
          mode = id;
          sound("tap");
          drawMode();
          const land = landNow();
          drawWorld();
          scroller.scrollLeft = land * scroller.clientWidth;
          drawTools();
          greeting();
        });
        return button;
      }),
    );
  }
  function greeting() {
    say(mode === "see"
      ? state.village.some(friendIn) ? "なかまや かざりを さわってみよう！" : "「つくる」で なかまを むらに よんでみよう！"
      : state.blocks > 0 ? "すきな ものを えらんで、 おいてみよう！" : NEED_MORE);
  }

  const view = el("button", { type: "button", className: "link", textContent: "けしきを かえる" });
  view.addEventListener("click", () => {
    const land = Math.min(lands() - 1, landNow());
    state.views[land] = (state.views[land] + 1) % STAGES.length;
    strip.children[land].style.backgroundImage = `url("images/bg/bg${STAGES[state.views[land]].bg}.png")`;
    say(`${STAGES[state.views[land]].name}に ひっこし！`);
    sound("tap");
    save();
  });
  const wider = el("button", { type: "button", className: "link", textContent: "とちを ひろげる" });
  wider.hidden = rule.landCost(state) === null;
  wider.addEventListener("click", () => goTo(lands()));
  const arrow = (text, label, way) => {
    const button = el("button", { type: "button", className: "link", textContent: text });
    button.setAttribute("aria-label", label);
    button.addEventListener("click", () => goTo(landNow() + way));
    return button;
  };
  extra.append(arrow("◀", "ひだりへ", -1), view, wider, arrow("▶", "みぎへ", 1));

  count();
  greeting();
  drawMode();
  drawTools();
  root.replaceChildren(el("div", { className: "row top" }, modes), el("div", { className: "stage" }, el("div", { className: "say-row" }, message, stock), world), wishBox, extra, toolbox);
  drawWorld();
  drawWish();
  // 仲間の散歩と、おしゃべり、温泉の湯気、花火
  keep(() => {
    for (const w of walkers.values()) later(() => walk(w), Math.random() * 900);
  }, 1100);
  keep(() => {
    if (mode !== "see" || !walkers.size) return;
    const w = pick([...walkers.values()]);
    if (inView(w.node) && !w.busy) speak(w, state.wish && !state.wish.accepted && state.wish.friend === w.id ? "おねがいが あるんだ！" : pick(HELLO));
  }, 5000);
  keep(() => {
    const bath = strip.querySelector(".b-onsen.done");
    if (bath) burst(bath, ["#ffffff", "#d8f4ff"], { n: 3, g: -40, speed: 18, life: 1.6, size: 4 }, 0.3 + Math.random() * 0.3, 0.75);
  }, 500);
}
