// 村の決まり(買い物・置く・建物・お願い)。画面には触らない。
import { friendIn } from "./kiroku.js";
import {
  BLOCKS, BUILDINGS, COLUMNS, GIFTS, LAND, LAND_COSTS, MAX_LANDS, SHOP, cellsOf, fits,
} from "./mura-data.js";

export const landsOf = (state) => state.village.length / LAND;
export const canPlace = (state, type) => type in BLOCKS || state.items.includes(type);
export const buildingAt = (state, index) =>
  BUILDINGS.find((b) => state.buildings[b.id]?.at != null && cellsOf(b, state.buildings[b.id].at).includes(index));

// ---- 買い物 ----
export const landCost = (state) => (landsOf(state) < MAX_LANDS ? LAND_COSTS[landsOf(state) - 1] : null);
export function buyLand(state) {
  const cost = landCost(state);
  if (cost === null || state.blocks < cost) return false;
  state.blocks -= cost;
  state.village.push(...Array(LAND).fill(null));
  return true;
}
export function buyItem(state, id) {
  const item = SHOP.find((x) => x.id === id);
  if (!item || state.items.includes(id) || state.blocks < item.cost) return false;
  state.blocks -= item.cost;
  state.items.push(id);
  return true;
}

// ---- 1マスずつ置く ----
// tool はブロックの名前か "@仲間"、もどすときは null。結果: "same" "short" "building" "put" "removed"
export function put(state, index, tool) {
  if (buildingAt(state, index)) return "building";
  const old = state.village[index];
  if (old === tool) return "same";
  const oldIsBlock = Boolean(old) && !friendIn(old);
  const costs = Boolean(tool) && !friendIn(tool);
  if (costs && !oldIsBlock && state.blocks === 0) return "short";
  if (friendIn(tool)) {
    // 仲間は1人ずつ。もう村にいるときは、そこから引っこす
    const before = state.village.indexOf(tool);
    if (before >= 0) state.village[before] = null;
  }
  state.blocks += Number(oldIsBlock) - Number(costs);
  state.village[index] = tool;
  return tool ? "put" : "removed";
}

// ---- 大きな建物 ----
export const isDone = (state, b) => (state.buildings[b.id]?.paid ?? 0) >= b.cost;

// index のマスが、建物の下の段の真ん中になるように置く。下にあったブロックは戻ってくる
export function placeBuilding(state, id, index) {
  const b = BUILDINGS.find((x) => x.id === id);
  const land = Math.floor(index / LAND) * LAND, row = Math.floor((index % LAND) / COLUMNS), column = index % COLUMNS;
  const left = Math.min(COLUMNS - b.w, Math.max(0, column - Math.floor(b.w / 2)));
  const at = land + Math.max(0, row - b.h + 1) * COLUMNS + left;
  if (!fits(b, at)) return null;
  const cells = cellsOf(b, at);
  if (cells.some((c) => ![undefined, b].includes(buildingAt(state, c)))) return null;
  let back = 0;
  for (const c of cells) {
    if (state.village[c] && !friendIn(state.village[c])) back += 1;
    state.village[c] = null;
  }
  state.blocks += back;
  state.buildings[id] = { paid: state.buildings[id]?.paid ?? 0, at };
  return { back };
}
export function storeBuilding(state, id) {
  state.buildings[id].at = null; // 入れたブロックは、そのまま覚えておく
}
export function payBuilding(state, id) {
  const b = BUILDINGS.find((x) => x.id === id), saved = state.buildings[id];
  if (!saved || saved.at == null || saved.paid >= b.cost || state.blocks < 10) return false;
  state.blocks -= 10;
  saved.paid += 10;
  return true;
}

// ---- 仲間のお願い ----
const countOf = (state, type) => state.village.filter((x) => x === type).length;

// お願いがなければ、新しく考える。かなえたあとは、しゅぎょうを1回するまで次は来ない
export function meetWish(state, random = Math.random) {
  if (state.wish || state.wishWait || !state.friends.length) return state.wish;
  const pick = (list) => list[Math.floor(random() * list.length)];
  const fresh = state.friends.filter((id) => !state.tricks.includes(id));
  const types = [...Object.keys(BLOCKS), ...state.items];
  const first = pick(types), second = pick(types.filter((t) => t !== first));
  state.wish = {
    friend: pick(fresh.length ? fresh : state.friends),
    accepted: false,
    parts: [first, second].map((type) => ({ type, n: 1 + Math.floor(random() * 4), base: 0 })),
  };
  return state.wish;
}
export function acceptWish(state) {
  state.wish.accepted = true;
  for (const part of state.wish.parts) part.base = countOf(state, part.type);
}
export const wishTotal = (wish) => wish.parts.reduce((sum, p) => sum + p.n, 0);
// 引き受けてから、いくつ増えたか
export function wishProgress(state) {
  return state.wish.parts.map((part) => {
    const now = countOf(state, part.type);
    part.base = Math.min(part.base, now); // へらしたあとに置いた分も数える
    return Math.min(part.n, now - part.base);
  });
}
export const wishDone = (state) =>
  Boolean(state.wish?.accepted) && wishProgress(state).every((n, i) => n >= state.wish.parts[i].n);
export function finishWish(state) {
  const { friend } = state.wish;
  const gift = GIFTS.find((g) => !state.items.includes(g.id)) ?? null;
  const blocks = wishTotal(state.wish) + (gift ? 3 : 10);
  const trick = !state.tricks.includes(friend);
  if (gift) state.items.push(gift.id);
  if (trick) state.tricks.push(friend);
  state.blocks += blocks;
  state.wish = null;
  state.wishWait = true;
  return { friend, gift, blocks, trick };
}
