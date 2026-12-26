// 記録を、この端末のブラウザの中だけに保存する。外へは送らない。

import { WEAPONS } from "./buki.js";
import { BUILDINGS, EXTRA_IDS, LAND, MAX_LANDS, TYPES, cellsOf, fits } from "./mura-data.js";
import { IDS, STAGES } from "./teki.js";

const KEY = "ninja-block-mura-v1";
const APP = "ninja-block-mura";
const OLD_APP = "ninja-gakushu"; // 「ブロック おべんきょう」の記録も読み込める
export const MAX_HP = 10;
export const MAX_MEAT = 100;
export const UNIT_COUNT = 15;

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const count = (v, fallback = 0) => (Number.isInteger(v) && v >= 0 && v < 1e6 ? v : fallback);
const flags = (v) =>
  Object.fromEntries(Object.entries(isObject(v) ? v : {}).filter(([, on]) => on === true));

// 村のマスには、ブロックの名前か、"@" + 仲間の名前が入る。
export const friendIn = (cell) => (cell?.startsWith("@") ? cell.slice(1) : null);

// 村は、土地の枚数×64マス。前の版の村(64マス)は、1枚目の土地になる。
function normaliseVillage(saved, friends, items) {
  const placed = new Set();
  const lands = Math.min(MAX_LANDS, Math.max(1, Math.ceil((Array.isArray(saved) ? saved.length : 0) / LAND)));
  return Array.from({ length: lands * LAND }, (_, i) => {
    const cell = saved?.[i];
    if (TYPES.includes(cell)) return EXTRA_IDS.includes(cell) && !items.includes(cell) ? null : cell;
    if (typeof cell !== "string" || placed.has(cell) || !friends.includes(friendIn(cell))) return null;
    placed.add(cell);
    return cell;
  });
}
// 建物の場所は、村からはみ出すときや、ほかの建物と重なるときは「しまってある」に直す。
function normaliseBuildings(saved, village) {
  const used = new Set(), result = {};
  for (const b of BUILDINGS) {
    const one = isObject(saved) ? saved[b.id] : null;
    if (!isObject(one)) continue;
    const paid = Math.min(b.cost, Math.floor(count(one.paid) / 10) * 10);
    const free = Number.isInteger(one.at) && one.at >= 0 && one.at < village.length && fits(b, one.at) &&
      cellsOf(b, one.at).every((c) => !used.has(c) && !village[c]);
    if (free) cellsOf(b, one.at).forEach((c) => used.add(c));
    result[b.id] = { paid, at: free ? one.at : null };
  }
  return result;
}
function normaliseWish(wish, friends, items) {
  if (!isObject(wish) || !friends.includes(wish.friend) || !Array.isArray(wish.parts) || wish.parts.length !== 2) return null;
  const good = wish.parts.every((p) => isObject(p) && TYPES.includes(p.type) && p.n >= 1 && p.n <= 4 && Number.isInteger(p.n) &&
    (!EXTRA_IDS.includes(p.type) || items.includes(p.type)));
  if (!good) return null;
  return { friend: wish.friend, accepted: wish.accepted === true, parts: wish.parts.map(({ type, n, base }) => ({ type, n, base: count(base) })) };
}

// 前の版の単元は、同じ内容の新しい単元に読みかえる(国語 K01〜K03 は、記録だけ残す)。
const RENAMED = { M01: "u06", M02: "u11", M03: "u12" };
const UNIT_ID = /^u(0[1-9]|1[0-5])$/;

function normaliseRun(run) {
  if (!isObject(run)) return null;
  if (run.mode === "check") {
    const [lo, hi] = [count(run.lo), count(run.hi)];
    if (lo >= hi || hi > UNIT_COUNT) return null;
    return { mode: "check", lo, hi, index: Math.min(2, count(run.index)), enemy: null, met: [], keys: [] };
  }
  if (!["practice", "test"].includes(run.mode)) return null;
  if (!(Number.isInteger(run.unit) && run.unit >= 0 && run.unit < UNIT_COUNT)) return null;
  const length = run.mode === "test" ? 10 : 5;
  if (count(run.index) >= length) return null;
  return {
    mode: run.mode,
    unit: run.unit,
    index: count(run.index),
    good: Math.min(count(run.good), count(run.index)),
    streak: count(run.streak),
    enemy: IDS.includes(run.enemy) ? run.enemy : null,
    met: (Array.isArray(run.met) ? run.met : []).filter((id) => IDS.includes(id)),
    keys: (Array.isArray(run.keys) ? run.keys : []).map(String).slice(-10),
  };
}

// 保存した内容の形をそろえる。古い記録や、読み込んだファイルにも使う。
export function normalise(saved) {
  const s = isObject(saved) ? saved : {};
  const settings = isObject(s.settings) ? s.settings : {};
  const reward = isObject(settings.reward) ? settings.reward : {};
  const stamps = isObject(s.stamps) ? s.stamps : {};
  const friends = Array.isArray(s.friends) ? IDS.filter((id) => s.friends.includes(id)) : [];
  const items = EXTRA_IDS.filter((id) => Array.isArray(s.items) && s.items.includes(id));
  const village = normaliseVillage(s.village, friends, items);
  const mastered = Object.fromEntries(Object.entries(flags(s.mastered)).filter(([id]) => UNIT_ID.test(id)));
  const clears = {};
  for (const [id, n] of Object.entries(isObject(s.clears) ? s.clears : {})) {
    if (UNIT_ID.test(id)) clears[id] = count(n);
  }
  const owned = WEAPONS.filter((_, i) => i === 0 || mastered[`u${String(i).padStart(2, "0")}`]);

  return {
    run: normaliseRun(s.run),
    checked: s.checked === true, // 最初の「ちからだめし」を終えたか、やらないと決めた
    records: (Array.isArray(s.records) ? s.records : [])
      .filter((r) => isObject(r) && typeof r.unit === "string")
      .slice(-4000)
      .map((r) => ({
        date: String(r.date),
        unit: RENAMED[r.unit] ?? r.unit,
        kind: typeof r.kind === "string" ? r.kind : "", // 問題の種類(苦手をさがすのに使う)
        misses: count(r.misses),
        solved: r.solved === true,
        ...(r.test === true && { test: true }),
      })),
    clears, // 単元ごとの、しゅぎょうを終えた回数
    mastered,
    hp: Math.min(MAX_HP, count(s.hp, MAX_HP)),
    meat: Math.min(MAX_MEAT, count(s.meat, 10)),
    weapon: owned.some((w) => w.id === s.weapon) ? s.weapon : "shuriken",
    blocks: count(s.blocks),
    village,
    views: Array.from({ length: MAX_LANDS }, (_, i) => { // 土地ごとの景色
      const first = Math.min(STAGES.length - 1, count(settings.view)); // 前の版では、景色は1つだけだった
      return Math.min(STAGES.length - 1, count(s.views?.[i], (first + i) % STAGES.length));
    }),
    items, // 手に入れた飾り
    buildings: normaliseBuildings(s.buildings, village),
    wish: normaliseWish(s.wish, friends, items),
    wishWait: s.wishWait === true,
    tricks: friends.filter((id) => Array.isArray(s.tricks) && s.tricks.includes(id)), // 技をおぼえた仲間
    friends,
    today: {
      date: typeof s.today?.date === "string" ? s.today.date : "",
      points: count(s.today?.points),
    },
    stamps: {
      count: count(stamps.count),
      last: typeof stamps.last === "string" ? stamps.last : "",
    },
    settings: {
      open: Math.min(UNIT_COUNT - 1, count(settings.open)), // ここまでの単元を開いておく(ちからだめしか、保護者が決める)
      goal: [1, 2, 3, 4, 5].includes(settings.goal) ? settings.goal : 2,
      sound: settings.sound !== false,
      reward: {
        text: typeof reward.text === "string" ? reward.text.slice(0, 40) : "",
        need: Math.min(30, Math.max(1, count(reward.need, 5))),
      },
    },
  };
}

export function load() {
  try {
    return normalise(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return normalise(null); // 保存を使えない設定でも、遊べるようにする。
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false; // 保存できなくても、遊びは止めない。
  }
}

export function today() {
  const d = new Date();
  const two = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

export const toFile = (state) =>
  JSON.stringify({ app: APP, version: 2, state }, null, 1);

export function fromFile(text) {
  const file = JSON.parse(text);
  if (![APP, OLD_APP].includes(file?.app) || !isObject(file.state)) {
    throw new Error("このアプリの記録ではありません");
  }
  return normalise(file.state);
}
