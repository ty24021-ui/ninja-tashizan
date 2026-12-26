import { WEAPONS, picture, weaponOf } from "./buki.js";
import { el } from "./e.js";
import { showGate, showParent } from "./hogosha.js";
import { MAX_HP, load, save as store, today } from "./kiroku.js";
import { showQuestion as drawQuestion } from "./mondai.js";
import { closeVillage, showVillage } from "./mura.js";
import { play } from "./oto.js";
import * as game from "./shugyo.js";
import { UNITS } from "./tangen.js";
import { IDS, NAMES, STAGES, sprite, stageOf } from "./teki.js";
import { Arena, setSky } from "./waza.js";

const $ = (id) => document.getElementById(id);
let state = load();
let saveOk = true;
let timers = [];
let visit = 0; // 画面を開くたびに増える。前の画面の動きが残っていても、続きをしない
let openedUnit = 0;
let question; // いまの問題(1歩ずつ解く問題は steps が2つ以上)
let step = 0;
let misses = 0; // この問題で間違えた数
let solved = true;
let panel; // 問題を出しているところ(js/mondai.js)
let afterRevive = null;

const arena = new Arena($("stage"));
const dojo = new Arena($("dojo"));

const PRAISE_MS = 1300; // 敵を倒したあと、「できた！」を見せる長さ
const FRIEND_MS = 2300; // 新しい仲間の名前を読む長さ
const MAX_MISS = 3; // 1問で受けるダメージは3まで
const PRAISES = ["できた！", "すごいね！", "やったね！", "いいね！"];

const save = () => {
  saveOk = store(state);
};
const later = (action, ms) => timers.push(setTimeout(action, ms));
const sound = (name) => play(name, state.settings.sound);

function show(name) {
  timers.forEach(clearTimeout);
  timers = [];
  visit += 1;
  closeVillage();
  for (const screen of document.querySelectorAll("[data-screen]")) {
    screen.hidden = screen.dataset.screen !== name;
  }
  document.body.dataset.at = name;
  window.scrollTo(0, 0);
}

function setPlace(stage) {
  document.body.dataset.bg = stage.bg; // 背景の指定は css
  setSky($("sky"), stage.sky);
}

// ---- おうち ----

const isFirst = () => !state.checked && !state.run && !Object.keys(state.mastered).length;

function showHome() {
  const { run } = state;
  const plan = game.suggestion(state);
  const unit = run ? game.unitOf(run) : plan.unit;
  const name = UNITS[unit].name;
  $("home-message").innerHTML = run
    ? "まってたよ。 つづきから できるよ。"
    : isFirst()
      ? "ようこそ！ まず ちからだめしで、 どこから はじめるか きめよう。"
      : plan.mode === "test"
        ? `「${name}」の しれんに いこう！ あたらしい ぶきが まって いるよ。`
        : `つぎは 「${name}」の しゅぎょうだよ。`;
  $("start").textContent = run ? "つづきから" : isFirst() ? "ちからだめし" : plan.mode === "test" ? "しれんに いく" : "しゅぎょうに いく";
  $("skip-check").hidden = !isFirst();
  $("home-weapon").src = picture(state.weapon);
  setPlace(stageOf(unit));
  // 最近なかまになった4人が、にんじゃと並ぶ。
  $("parade").replaceChildren(
    ...state.friends.slice(-4).map((id) => el("img", { src: sprite(id, "laugh"), alt: "" })),
  );
  $("friend-count").textContent = state.friends.length;
  $("wish-mark").hidden = !state.friends.length || state.wishWait;
  $("weapon-count").textContent = game.ownedWeapons(state).length;
  $("sound").textContent = state.settings.sound ? "おと あり" : "おと なし";
  show("home");
}

function start() {
  if (state.run) return resume();
  if (isFirst()) {
    game.startCheck(state);
    return resume();
  }
  const plan = game.suggestion(state);
  return begin(plan.unit, plan.mode);
}

function begin(unit, mode) {
  game.startRun(state, unit, mode);
  resume();
}

// ---- ちず ----

function showMap() {
  const now = game.currentUnit(state);
  $("map").replaceChildren(
    ...STAGES.map((stage) =>
      el(
        "div",
        { className: `area bg${stage.bg}` },
        el("h3", { textContent: stage.name }),
        ...UNITS.map((unit, i) => {
          if (stageOf(i) !== stage) return null;
          const open = game.isOpen(state, i), done = game.isMastered(state, i);
          const spot = el(
            "button",
            { type: "button", className: `spot ${done ? "done" : ""} ${i === now ? "now" : ""}`, disabled: !open },
            el("span", { className: "number", textContent: open ? i + 1 : "🔒" }),
            el("span", { className: "name", innerHTML: unit.name }),
            el("img", { src: picture(WEAPONS[i + 1].id), alt: done ? "ぶきを もらったよ" : "", className: done ? "" : "shadow" }),
          );
          spot.addEventListener("click", () => {
            sound("tap");
            showUnit(i);
          });
          return spot;
        }),
      ),
    ),
  );
  show("map");
  $("map").querySelector(".now")?.scrollIntoView({ block: "center" });
}

function showUnit(i) {
  openedUnit = i;
  const done = game.isMastered(state, i), weapon = WEAPONS[i + 1];
  const last = state.records.some((r) => r.unit === UNITS[i].id);
  $("unit-name").innerHTML = UNITS[i].name;
  $("unit-goal").innerHTML = UNITS[i].goal;
  $("unit-weapon").src = picture(weapon.id);
  $("unit-weapon").classList.toggle("shadow", !done);
  $("unit-note").textContent = done
    ? `${weapon.name}を もらったよ。 また あそんでも いいよ。`
    : `しれんで ${game.PASS}もん 1かいで できたら、 あたらしい ぶきが もらえるよ。`;
  $("unit-test").classList.toggle("quiet", !last && !done);
  setPlace(stageOf(i));
  show("unit");
}

// ---- 問題 ----

function resume() {
  if (state.hp === 0) return showDown(nextQuestion);
  return nextQuestion();
}

function drawLife() {
  $("hearts").replaceChildren(
    ...Array.from({ length: MAX_HP }, (_, i) =>
      el("img", { src: picture(i < state.hp ? "heart" : "heart0"), alt: "" })),
  );
  $("hearts").setAttribute("aria-label", `HP ${state.hp}`);
  $("hearts").classList.toggle("low", state.hp <= 3);
  $("meat-count").textContent = state.meat;
  $("meat").disabled = state.meat === 0 || state.hp >= MAX_HP;
  $("meat").classList.toggle("call", state.hp <= 3 && state.meat > 0);
  $("quiz-blocks").textContent = state.blocks;
}

function nextQuestion() {
  const { run } = state;
  const isCheck = run.mode === "check", isNew = !run.enemy;
  const stage = stageOf(game.unitOf(run));
  const enemy = game.meetEnemy(state);
  const boss = game.isLast(run);
  question = game.makeQuestion(state);
  step = 0;
  misses = 0;
  solved = true;
  save();

  setPlace(stage);
  $("progress").replaceChildren(
    ...Array.from({ length: isCheck ? 0 : game.LENGTH[run.mode] }, (_, i) =>
      el("li", { className: i < run.index ? "done" : i === run.index ? "now" : "" }),
    ),
  );
  $("progress").setAttribute("aria-label", `${run.index + 1}もんめ`);
  $("place").textContent = isCheck ? "ちからだめし" : run.mode === "test" ? `しれん ・ ${stage.name}` : stage.name;
  $("enemy-name").textContent = NAMES[enemy];
  $("stage").classList.toggle("boss", boss);
  $("stage").dataset.idle = IDS.indexOf(enemy) % 3;
  for (const face of ["oops", "laugh"]) new Image().src = sprite(enemy, face); // 先に読んでおく
  drawLife();
  drawStep();
  $("message").textContent = boss
    ? "おやぶんが でたよ！ たおすと おにくが もらえるよ。"
    : isCheck && isNew && run.index === 0
      ? "わからなくても だいじょうぶ。 HPは へらないよ。"
      : "よく かんがえて こうげき！";
  show("quiz");
  arena.reset(enemy, state.weapon);
  arena.enter(boss);
  if (boss) sound("boss");
}

function drawStep() {
  $("next").hidden = true;
  panel = drawQuestion($, question.steps[step], {
    step: question.steps.length > 1 ? `${step + 1} / ${question.steps.length}` : "",
    onAnswer: answered,
    tap: () => sound("tap"),
  });
}

function answered(correct) {
  if (state.run.mode === "check") return answeredCheck(correct);
  if (correct) {
    if (step < question.steps.length - 1) {
      sound("win");
      $("message").textContent = "いいね！ その ちょうし。";
      step += 1;
      return drawStep();
    }
    return finishQuestion();
  }
  misses += 1;
  if (misses <= MAX_MISS) {
    game.damage(state);
    sound("hurt");
    arena.hurt();
    drawLife();
    save();
  }
  if (panel.hint()) {
    $("message").textContent = ["だいじょうぶ。 ヒントを みてみよう。", "もう ひとつ ヒントだよ。"][misses - 1] ?? "ゆっくり かんがえよう。";
  } else {
    solved = false;
    panel.reveal();
    $("message").textContent = "いっしょに こたえを たしかめよう。";
    $("next").hidden = false;
  }
  if (state.hp === 0) {
    const shown = !$("next").hidden;
    $("next").hidden = true; // ふっかつするまで、先へ進めない
    panel.lock(true);
    later(() => showDown(() => {
      panel.lock(false);
      $("next").hidden = !shown;
      drawLife();
      show("quiz");
      arena.reset(state.run.enemy, state.weapon);
    }), 1100);
  }
}

async function answeredCheck(correct) {
  panel.lock(true);
  const start = game.recordCheck(state, correct);
  save();
  if (correct) {
    if (!(await strike())) return;
    arena.loot(1, 0);
    arena.cheer();
    sound("win");
    $("message").textContent = PRAISES[Math.floor(Math.random() * PRAISES.length)];
  } else {
    panel.reveal();
    sound("hint");
    $("message").textContent = "ちょうせんして えらいね！ つぎに いこう。";
  }
  later(() => (start === null ? nextQuestion() : showCheckResult(start)), correct ? 900 : 2200);
}

// 武器で攻撃する。途中で画面が変わったら false
async function strike() {
  const here = visit;
  await arena.attack(sound);
  return here === visit;
}

// 答えた時点で記録して保存する。ここで閉じても、続きから始められる。
async function finishQuestion() {
  const { enemy } = state.run;
  const got = game.recordAnswer(state, question, { solved, misses }, today());
  save();
  panel.lock(true);
  const next = () => (got.finish ? showFinish(got.finish) : nextQuestion());
  if (!solved) return next();

  if (!(await strike())) return;
  arena.loot(got.blocks, got.meat);
  arena.cheer();
  sound("win");
  drawLife();
  const praise = PRAISES[Math.floor(Math.random() * PRAISES.length)];
  $("message").textContent = `${praise} ブロック\u00a0+${got.blocks}${got.meat ? ` おにく\u00a0+${got.meat}` : ""}`;
  $("progress").querySelector(".now").className = "done";
  if (got.friend) {
    later(() => {
      sound("friend");
      arena.join();
      $("message").textContent = `${NAMES[enemy]}が なかまに なったよ！${got.meat ? ` おにくも ${got.meat}こ もらったよ。` : ""}`;
    }, 900);
  }
  later(next, got.friend ? 900 + FRIEND_MS : PRAISE_MS + (got.meat ? 700 : 0));
}

function afterReveal() {
  if (step < question.steps.length - 1) {
    step += 1;
    $("message").textContent = "つづきを やってみよう。";
    drawStep();
  } else finishQuestion();
}

function eat() {
  if (!game.eatMeat(state)) return;
  save();
  sound("eat");
  arena.eat();
  drawLife();
}

function showDown(then) {
  afterRevive = then;
  $("onigiri").className = "";
  $("revive").disabled = false;
  show("down");
}

function revive() {
  game.revive(state);
  save();
  sound("eat");
  $("revive").disabled = true;
  $("onigiri").className = "eaten";
  later(() => afterRevive(), 900);
}

// ---- おわり ----

function finishScreen({ title, message, weapon = null, stamped = false, button, action }) {
  $("finish-title").textContent = title;
  $("finish-message").innerHTML = message;
  $("prize").hidden = !weapon;
  $("finish-hero").hidden = Boolean(weapon);
  if (weapon) $("prize-weapon").src = picture(weapon.id);
  $("finish-stamp").hidden = !stamped;
  $("finish-main").textContent = button;
  $("finish-main").onclick = action;
  sound(weapon ? "weapon" : "clear");
  show("finish");
}

function showFinish(result) {
  const { unit, good, stamped, weapon } = result;
  const again = (mode) => () => begin(unit, mode);
  if (weapon) {
    return finishScreen({
      title: `${weapon.name}を てにいれた！`,
      message: `しれん ごうかく！ ${good}もん 1かいで できたよ。 ブロックも 10こ もらったよ！`,
      weapon, stamped, button: "つかってみる", action: showWeapons,
    });
  }
  if (result.mode === "test") {
    return finishScreen({
      title: result.passed ? "しれん ごうかく！" : "よく がんばったね！",
      message: result.passed
        ? `${good}もん 1かいで できたよ。 さすが にんじゃ！`
        : `${good}もん 1かいで できたよ。 ${game.PASS}もんまで あと ${game.PASS - good}もん！ すこし しゅぎょう して、 また ちょうせん しよう。`,
      stamped,
      button: result.passed ? "つぎへ" : "しゅぎょうする",
      action: result.passed ? showMap : again("practice"),
    });
  }
  return finishScreen({
    title: "しゅぎょう クリア！",
    message: result.ready
      ? "ちからが ついて きたね。 しれんに ちょうせん してみよう！"
      : `${good}もん 1かいで できたよ。 よく がんばったね！`,
    stamped,
    button: result.ready ? "しれんに いく" : "もういちど しゅぎょう",
    action: again(result.ready ? "test" : "practice"),
  });
}

const showCheckResult = (unit) =>
  finishScreen({
    title: "ちからだめし おしまい！",
    message: `「${UNITS[unit].name}」から はじめよう！${unit ? " まえの ところも、 ちずから いつでも いけるよ。" : ""}`,
    button: "しゅぎょうに いく",
    action: () => begin(unit, "practice"),
  });

// ---- ぶき ----

const DOJO_ENEMY = "nurikabe";
function showWeapons() {
  const owned = game.ownedWeapons(state);
  const choose = (weapon) => {
    state.weapon = weapon.id;
    save();
    draw();
    demo();
  };
  const demo = async () => {
    const here = visit;
    dojo.reset(DOJO_ENEMY, state.weapon);
    const finished = await dojo.attack(sound); // 途中で別の武器を選んだら false
    if (!finished || here !== visit) return;
    later(() => dojo.reset(DOJO_ENEMY, state.weapon), 700);
  };
  const draw = () => {
    const now = weaponOf(state.weapon);
    $("weapon-message").textContent = `${now.name}： ${now.note}`;
    $("weapons").replaceChildren(
      ...WEAPONS.map((weapon, i) => {
        const has = owned.includes(weapon);
        const button = el(
          "button",
          { type: "button", className: "weapon", disabled: !has },
          el("img", { src: picture(weapon.id), alt: "", className: has ? "" : "shadow" }),
          el("span", { textContent: has ? weapon.name : `ちずの ${i}ばん` }),
        );
        button.setAttribute("aria-pressed", String(weapon.id === state.weapon));
        button.addEventListener("click", () => choose(weapon));
        return button;
      }),
    );
  };
  draw();
  show("weapons");
  dojo.reset(DOJO_ENEMY, state.weapon);
  later(demo, 500);
}

// ---- スタンプ ----

function showStamps() {
  const { reward } = state.settings;
  const { count } = state.stamps;
  const enough = count >= reward.need;
  $("stamp-message").textContent = enough
    ? "ごほうびと こうかん できるよ！ おうちの ひとに みせてね。"
    : count > 0
      ? "スタンプが たまって きたね！"
      : "しゅぎょうを すると、 1にちに 1こ スタンプが もらえるよ。";
  $("reward").textContent = `ごほうび: ${reward.text || "おうちの ひとと きめてね"}`;
  $("stamp-card").replaceChildren(
    ...Array.from({ length: Math.max(reward.need, count) }, (_, i) =>
      el("li", {}, i < count ? el("img", { src: "images/stamp.png", alt: "" }) : null),
    ),
  );
  $("stamp-card").setAttribute("aria-label", `スタンプ ${count}こ`);
  show("stamps");
}

// ---- なかま ----

function showFriends() {
  $("friends-message").textContent = state.friends.length
    ? `${IDS.length}にんの うち ${state.friends.length}にんが なかまに なったよ！`
    : "おにや ようかいを たおすと、 なかまに なるよ。";
  $("friends").replaceChildren(
    ...STAGES.map((stage) =>
      el(
        "div",
        { className: "friend-stage" },
        el("h3", { textContent: stage.name }),
        el(
          "ul",
          {},
          ...[...stage.mobs, ...stage.bosses].map((id) => {
            const known = state.friends.includes(id);
            return el(
              "li",
              { className: known ? "" : "unknown" },
              el("img", { src: sprite(id, known ? "laugh" : "normal"), alt: "", loading: "lazy" }),
              el("span", { textContent: known ? NAMES[id] : "？" }),
            );
          }),
        ),
      ),
    ),
  );
  show("friends");
}

// ---- はじまり ----

const openVillage = () => {
  show("village");
  showVillage($("village"), state, save, sound);
};
const app = {
  get state() {
    return state;
  },
  save,
  saveFailed: () => !saveOk,
  replaceState(loaded) {
    state = loaded;
    save();
  },
};

const on = (id, action) => $(id).addEventListener("click", action);
on("start", start);
on("skip-check", () => {
  state.checked = true;
  save();
  begin(0, "practice");
});
on("open-map", showMap);
on("open-weapons", showWeapons);
on("open-friends", showFriends);
on("open-stamps", showStamps);
on("unit-practice", () => begin(openedUnit, "practice"));
on("unit-test", () => begin(openedUnit, "test"));
on("next", afterReveal);
on("meat", eat);
on("revive", revive);
on("sound", () => {
  state.settings.sound = !state.settings.sound;
  save();
  sound("tap");
  showHome();
});
on("open-parent", () => {
  showGate($("parent"), () => {
    showParent($("parent"), app);
    window.scrollTo(0, 0);
  });
  show("parent");
});
for (const [name, action] of [["village", openVillage], ["home", showHome], ["map", showMap]]) {
  for (const button of document.querySelectorAll(`.go-${name}`)) button.addEventListener("click", action);
}

save();
showHome();
