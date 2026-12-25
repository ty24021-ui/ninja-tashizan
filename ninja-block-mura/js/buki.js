// 武器。単元を1つマスターするたびに、同じ番号の武器が手に入る(手裏剣だけは最初から持っている)。
// kind は攻撃の動き(js/waza.js)。強さはどれも同じ。
export const WEAPONS = [
  { id: "shuriken", name: "しゅりけん", kind: "spin", note: "くるくる とんでいく" },
  { id: "kunai", name: "クナイ", kind: "dart", note: "まっすぐ とんでいく" },
  { id: "katana", name: "かたな", kind: "slash", note: "とびこんで きる" },
  { id: "makibishi", name: "まきびし", kind: "scatter", note: "ばらばらと なげる" },
  { id: "kusarigama", name: "くさりがま", kind: "chain", note: "ふりまわして とどく" },
  { id: "bakudan", name: "ばくだん", kind: "bomb", note: "どかんと ばくはつ" },
  { id: "yumiya", name: "ゆみや", kind: "arrow", note: "3ぼんの やを はなつ" },
  { id: "yari", name: "やり", kind: "thrust", note: "すばやく 3かい つく" },
  { id: "kanazuchi", name: "おおかなづち", kind: "smash", note: "ジャンプして たたく" },
  { id: "nitou", name: "にとうりゅう", kind: "double", note: "2ほんで れんぞくぎり" },
  { id: "kemuri", name: "けむりだま", kind: "smoke", note: "きえて うしろから" },
  { id: "hi", name: "ひの まきもの", kind: "fire", note: "ほのおの じゅつ" },
  { id: "koori", name: "こおりの まきもの", kind: "ice", note: "こおりの じゅつ" },
  { id: "ooshuriken", name: "おおしゅりけん", kind: "giant", note: "もどって きて 2かい あたる" },
  { id: "kaminari", name: "かみなりの かたな", kind: "thunder", note: "そらから かみなり" },
  { id: "hikari", name: "ひかりの かたな", kind: "light", note: "さいごの ひっさつわざ" },
];
export const weaponOf = (id) => WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
export const picture = (id) => `images/buki/${id}.png`;
