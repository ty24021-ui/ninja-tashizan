// しゅぎょう(5問)と しれん(10問)の決まり。画面には触らない。
import { WEAPONS } from "./buki.js";
import { MAX_HP, MAX_MEAT } from "./kiroku.js";
import { UNITS, genFrom } from "./tangen.js";
import { pickEnemy, stageOf } from "./teki.js";

export const LENGTH = { practice: 5, test: 10 };
export const PASS = 8; // しれんは、1回目で正解した数がこれ以上で合格
export const READY = 2; // しゅぎょうをこの回数終えたら、しれんをすすめる
const BOSS_MEAT = 10;
const MASTER_BLOCKS = 10;

export const isMastered = (state, i) => state.mastered[UNITS[i].id] === true;
export const isOpen = (state, i) =>
  i === 0 || i <= state.settings.open || isMastered(state, i) || isMastered(state, i - 1);
export const clearsOf = (state, i) => state.clears[UNITS[i].id] ?? 0;
export const ownedWeapons = (state) => WEAPONS.filter((_, i) => i === 0 || isMastered(state, i - 1));

// いま進めている単元。「ちからだめし」で決めた場所から先へ進み、最後まで行ったら、とばした単元に戻る。
// 全部マスターしたら -1。
export function currentUnit(state) {
  const rest = UNITS.map((_, i) => i).filter((i) => isOpen(state, i) && !isMastered(state, i));
  return rest.find((i) => i >= state.settings.open) ?? rest[0] ?? -1;
}

// 「はじめる」で出すもの。
export function suggestion(state, random = Math.random) {
  const i = currentUnit(state);
  if (i < 0) return { unit: Math.floor(random() * UNITS.length), mode: "practice" };
  return { unit: i, mode: clearsOf(state, i) >= READY ? "test" : "practice" };
}

export function startRun(state, unit, mode) {
  state.run = { mode, unit, index: 0, good: 0, streak: 0, enemy: null, met: [], keys: [] };
}

// ---- ちからだめし ----
// 15単元の真ん中から始めて、3問ともできたら後ろ、できなければ前を見る。多くても12問で決まる。
// HPは減らない。
const CHECK_LENGTH = 3;
export function startCheck(state) {
  state.run = { mode: "check", lo: 0, hi: UNITS.length, index: 0, enemy: null, met: [], keys: [] };
}
export const unitOf = (run) => (run.mode === "check" ? (run.lo + run.hi) >> 1 : run.unit);

// 結果を入れて次へ進める。決まったら、始める単元の番号を返す。
export function recordCheck(state, correct) {
  const { run } = state;
  const unit = unitOf(run);
  state.blocks += 1;
  run.enemy = null;
  run.index += 1;
  if (correct && run.index < CHECK_LENGTH) return null;
  if (correct) run.lo = unit + 1;
  else run.hi = unit;
  run.index = 0;
  if (run.lo < run.hi) return null;
  state.run = null;
  state.checked = true;
  state.settings.open = Math.min(UNITS.length - 1, run.lo);
  return state.settings.open;
}

export const isLast = (run) => run.mode !== "check" &&  run.index === LENGTH[run.mode] - 1;

export function meetEnemy(state, random = Math.random) {
  const { run } = state;
  if (!run.enemy) {
    run.enemy = pickEnemy(stageOf(unitOf(run)), isLast(run), state.friends, run.met, random);
    run.met.push(run.enemy);
  }
  return run.enemy;
}

// まちがいの多い種類の問題を、少し出やすくする。
function weighted(state, gens) {
  return gens.map((g) => {
    const recent = state.records.filter((r) => r.kind === g.id).slice(-5);
    const missed = recent.filter((r) => r.misses > 0).length;
    return { ...g, w: g.w * (1 + missed * 0.4) };
  });
}

// どの単元から出すか。しゅぎょうの最後と、2問続けて間違えたあとは、できる単元に戻す。
function unitFor(state, random) {
  const { run } = state;
  if (run.mode !== "practice") return unitOf(run);
  const known = UNITS.map((_, i) => i).filter((i) => i !== run.unit && isMastered(state, i));
  if ((isLast(run) || run.streak >= 2) && known.length) return known[Math.floor(random() * known.length)];
  return run.unit;
}

// 数字の答えから、近い数をまぜて3択を作る。
export function choicesNear(answer, kind, random = Math.random) {
  const steps =
    kind === "u09:5" ? [5, -5, 10, -10] // 時計の「なんぷん」
      : answer >= 20 && answer % 10 === 0 ? [10, -10, 1, -1]
        : answer > 20 ? [1, -1, 10, -10]
          : [1, -1, 2, -2];
  const near = steps.map((d) => answer + d).filter((n) => n >= 0 && n <= 120);
  const list = [answer];
  while (list.length < 3) list.push(near.splice(Math.floor(random() * Math.min(2, near.length)), 1)[0]);
  return list.sort((a, b) => a - b);
}

// 次の問題を作る。steps は1つずつ順に解く(ふつうの問題は1つだけ)。
export function makeQuestion(state, random = Math.random) {
  const { run } = state;
  const unit = unitFor(state, random);
  const gens = UNITS[unit].gens.filter((g) => run.mode === "practice" || !g.train);
  let p;
  for (let tries = 0; tries < 60; tries++) {
    p = genFrom(weighted(state, gens));
    if (!run.keys.includes(p.key)) break;
  }
  run.keys = [...run.keys, String(p.key)].slice(-10);
  // 数字を打つのは、しれんと、マスターした単元のしゅぎょう。ほかは3択。
  const typed = run.mode === "test" || (run.mode === "practice" && isMastered(state, run.unit));
  const steps = (p.steps ?? [{}]).map((step) => {
    const { steps: _, ...q } = { ...p, ...step };
    if (q.type !== "input" || typed) return q;
    const numbers = choicesNear(q.answer, p.gid, random);
    return {
      ...q,
      type: "choice",
      choices: numbers.map(String),
      choiceCls: "number",
      number: q.answer,
      answer: numbers.indexOf(q.answer),
    };
  });
  return { unit, kind: p.gid, steps };
}

export function damage(state) {
  state.hp = Math.max(0, state.hp - 1);
}
export function eatMeat(state) {
  if (state.meat <= 0 || state.hp >= MAX_HP) return false;
  state.meat -= 1;
  state.hp += 1;
  return true;
}
export function revive(state) {
  state.hp = MAX_HP;
}

// 1問の結果を記録して、次へ進める。もらえた物を返す。
export function recordAnswer(state, question, { solved, misses }, date) {
  const { run } = state;
  const last = isLast(run);
  state.records.push({
    date,
    unit: UNITS[question.unit].id,
    kind: question.kind,
    misses,
    solved,
    ...(run.mode === "test" && { test: true }),
  });
  const got = { blocks: solved ? 2 : 1, meat: 0, friend: null, finish: null };
  if (solved && !state.friends.includes(run.enemy)) {
    got.friend = run.enemy;
    state.friends.push(run.enemy);
  }
  if (solved && last) got.meat = Math.min(BOSS_MEAT, MAX_MEAT - state.meat);
  state.blocks += got.blocks;
  state.meat += got.meat;
  if (misses === 0) run.good += 1;
  run.streak = misses > 0 ? run.streak + 1 : 0;
  run.enemy = null;
  run.index += 1;
  if (last) got.finish = finish(state, date);
  return got;
}

function finish(state, date) {
  const { mode, unit, good } = state.run;
  const { id } = UNITS[unit];
  state.run = null;
  state.wishWait = false; // 次のお願いが来る
  const result = { mode, unit, good, weapon: null, passed: false, ready: false, stamped: false };
  if (mode === "practice") {
    state.clears[id] = (state.clears[id] ?? 0) + 1;
    result.ready = !isMastered(state, unit) && state.clears[id] >= READY;
  } else if (good >= PASS) {
    result.passed = true;
    if (!isMastered(state, unit)) {
      state.mastered[id] = true;
      state.blocks += MASTER_BLOCKS;
      result.weapon = WEAPONS[unit + 1];
      state.weapon = result.weapon.id;
    }
  }
  // しれんは問題が2倍なので、2回分と数える。スタンプは1日に1個。
  if (state.today.date !== date) state.today = { date, points: 0 };
  state.today.points += mode === "test" ? 2 : 1;
  if (state.today.points >= state.settings.goal && state.stamps.last !== date) {
    state.stamps = { count: state.stamps.count + 1, last: date };
    result.stamped = true;
  }
  return result;
}

// 保護者の画面で見る、単元ごとの様子。最近10問のうち、1回目で正解した割合。
export function unitStats(state, i) {
  const all = state.records.filter((r) => r.unit === UNITS[i].id);
  const recent = all.slice(-10);
  const rate = recent.length ? recent.filter((r) => r.misses === 0).length / recent.length : 0;
  let status = "まだ少ない";
  if (all.length >= 3) status = rate >= 0.8 ? "得意" : rate >= 0.6 ? "練習中" : "つまずき";
  return { total: all.length, rate, status };
}
