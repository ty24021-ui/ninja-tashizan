// 出てくる鬼や妖怪と、旅の場所。絵は images/sprites/<id>-<顔>.png
// 顔: normal=ふつう / laugh=にこにこ(なかまの顔) / oops=目を回す

export const NAMES = {
  koni_red: "あかこおに", koni_blue: "あおこおに", koni_yellow: "きいろこおに", koni_green: "みどりこおに",
  koni_pink: "ももいろこおに", koni_purple: "むらさきこおに", koni_boss: "こおにの おやぶん",
  akaoni: "あかおに", aooni: "あおおに", midorioni: "みどりおに", aka_boss: "あかおにの かしら",
  kurooni: "くろおに", murasakioni: "むらさきおに", shirooni: "しろおに", chairooni: "ちゃいろおに",
  yukioni: "ゆきおに", kinoni: "きんおに", yamioni: "やみおに", ooni: "おおおに",
  hitotsume: "ひとつめおに", mitsume: "みつめおに", honoo: "ほのおの おに", kaminarioni: "かみなりおに",
  gozu: "ごず", mezu: "めず", enma: "えんま だいおう",
  karakasa: "からかさおばけ", chouchin: "ちょうちんおばけ", ittan: "いったんもめん",
  hitotsume_kozou: "ひとつめこぞう", kappa: "かっぱ", nopperabou: "のっぺらぼう", nurikabe: "ぬりかべ",
  rokurokubi: "ろくろくび", daitengu: "だいてんぐ", karasutengu: "からすてんぐ", yukionna: "ゆきおんな",
  nekomata: "ねこまた", nurarihyon: "ぬらりひょん", gashadokuro: "がしゃどくろ", chibidokuro: "ちびどくろ",
  ghost_wraith: "さまよう れい", ghost_yurei: "ゆうれい", ghost_hitodama: "ひとだま",
  zashikiwarashi: "ざしきわらし", tanuki: "ばけだぬき", kitsune: "きつね", bakezouri: "ばけぞうり",
  mokumokuren: "もくもくれん", umibouzu: "うみぼうず",
};

// sky は画面に舞うもの(js/waza.js)。bg は背景の番号。最後の問題では bosses の中から出る。
export const STAGES = [
  { bg: 1, sky: "hotaru", name: "よるの やま", mobs: ["koni_red", "koni_blue", "koni_yellow", "koni_green", "tanuki", "karakasa"], bosses: ["koni_boss"] },
  { bg: 2, sky: "sakura", name: "おにの むら", mobs: ["akaoni", "aooni", "midorioni", "chouchin", "zashikiwarashi", "bakezouri", "hitotsume_kozou"], bosses: ["aka_boss"] },
  { bg: 3, sky: "yuki", name: "ゆきやま", mobs: ["yukioni", "yukionna", "shirooni", "nekomata", "kitsune", "koni_pink"], bosses: ["daitengu"] },
  { bg: 4, sky: "shibuki", name: "おにがしま", mobs: ["kappa", "chairooni", "koni_purple", "hitotsume", "karasutengu", "nurikabe"], bosses: ["umibouzu"] },
  { bg: 5, sky: "onibi", name: "おばけの みち", mobs: ["ghost_wraith", "ghost_yurei", "ghost_hitodama", "chibidokuro", "nopperabou", "mokumokuren", "ittan"], bosses: ["gashadokuro"] },
  { bg: 6, sky: "hai", name: "じごくの もん", mobs: ["kurooni", "murasakioni", "mitsume", "rokurokubi", "nurarihyon"], bosses: ["gozu", "mezu"] },
  { bg: 7, sky: "hinoko", name: "じごくの しろ", mobs: ["honoo", "kinoni", "kaminarioni", "yamioni"], bosses: ["ooni", "enma"] },
];
export const IDS = STAGES.flatMap((s) => [...s.mobs, ...s.bosses]);

export const sprite = (id, face = "normal") => `images/sprites/${id}-${face}.png`;

// 15単元を、7つの場所に順番に割り当てる。
const PLACE_OF_UNIT = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 6];
export const stageOf = (unit) => STAGES[PLACE_OF_UNIT[unit]];

// まだ仲間になっていない敵を先に出す。同じ区切りの中では、同じ敵をなるべく出さない。
export function pickEnemy(stage, isLast, friends, met, random = Math.random) {
  const all = isLast ? stage.bosses : stage.mobs;
  const fresh = all.filter((id) => !met.includes(id));
  const pool = fresh.length ? fresh : all;
  const strangers = pool.filter((id) => !friends.includes(id));
  const list = strangers.length ? strangers : pool;
  return list[Math.floor(random() * list.length)];
}
