// 村に置けるもの・建てられるものの一覧。

// 最初から置ける。どれもブロック1こ
export const BLOCKS = {
  kusa: "くさ", tsuchi: "つち", ki: "き", ishi: "いし", kabe: "かべ", yane: "かわら",
  mado: "しょうじ", hana: "さくら", hikari: "ちょうちん", mizu: "みず", maguma: "マグマ",
};
// お店の飾り。1回かうと、あとはブロック1こで何こでも置ける
export const SHOP = [
  { id: "take", name: "たけ", cost: 6 },
  { id: "momiji", name: "もみじ", cost: 7 },
  { id: "yukidaruma", name: "ゆきだるま", cost: 8 },
  { id: "tourou", name: "いしどうろう", cost: 9 },
  { id: "torii", name: "とりい", cost: 12 },
  { id: "ike", name: "こいの いけ", cost: 13 },
  { id: "koinobori", name: "こいのぼり", cost: 14 },
  { id: "taiko", name: "たいこ", cost: 15 },
  { id: "neko", name: "まねきねこ", cost: 16 },
  { id: "houseki", name: "ほうせき", cost: 17 },
  { id: "hanabi", name: "はなび", cost: 18 },
  { id: "kin", name: "きんの ブロック", cost: 19 },
];
// 仲間のお願いをかなえると、この順にもらえる
export const GIFTS = [
  { id: "hoshi", name: "ほしの かざり" }, { id: "koma", name: "こま" }, { id: "tako", name: "たこ" },
  { id: "mochi", name: "かがみもち" }, { id: "omen", name: "きつねの おめん" }, { id: "takara", name: "たからばこ" },
  { id: "tsuki", name: "つきの かざり" }, { id: "niji", name: "にじ" },
];
// 大きな建物。w×h マス。cost は10の倍数で、10こずつ入れて育てる
export const BUILDINGS = [
  { id: "onsen", name: "おんせんと すいしゃ", w: 5, h: 3, cost: 60 },
  { id: "dojo", name: "からくり どうじょう", w: 5, h: 3, cost: 80 },
  { id: "matsuri", name: "おまつり ひろば", w: 5, h: 4, cost: 100 },
  { id: "oshiro", name: "おしろ", w: 6, h: 6, cost: 200 },
];
// 2枚目からの土地の値段
export const LAND_COSTS = [30, 40, 50, 60, 70, 80];

export const COLUMNS = 8;
export const LAND = 64; // 土地1枚のマス数(8×8)。村の番号は 土地×64 + 段×8 + 列
export const MAX_LANDS = LAND_COSTS.length + 1;

const EXTRA = [...SHOP, ...GIFTS];
export const TYPES = [...Object.keys(BLOCKS), ...EXTRA.map((x) => x.id)];
export const EXTRA_IDS = EXTRA.map((x) => x.id);
export const typeName = (id) => BLOCKS[id] ?? EXTRA.find((x) => x.id === id)?.name;
export const typePicture = (id) => `images/${BLOCKS[id] ? "mura" : "kazari"}/${id}.png`;

// 建物が使うマスの番号。at は左上のマス
export function cellsOf({ w, h }, at) {
  return Array.from({ length: w * h }, (_, i) => at + Math.floor(i / w) * COLUMNS + (i % w));
}
export const fits = ({ w, h }, at) => (at % COLUMNS) + w <= COLUMNS && Math.floor((at % LAND) / COLUMNS) + h <= COLUMNS;
