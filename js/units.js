'use strict';
// =====================================================================
// 単元(たんげん)と 問題を つくる しくみ
//   問題の かたち:
//   { type: 'input' | 'choice' | 'tap1' | 'tapN',
//     text: 問題文(ルビつき), eq: 大きな式 ['3','+','?','=','10'], visual: 絵,
//     answer: こたえ, suffix: こたえの あとの ことば(こ・ばんめ など),
//     choices: えらぶ ボタン, hints: [ヒント1, ヒント2], key: おなじ問題を さける しるし }
// =====================================================================

const NM = (id) => ITEMS[id].name;
function twoItems() { const a = pick(ITEM_IDS); let b; do { b = pick(ITEM_IDS); } while (b === a); return [a, b]; }
function inputP(o) { return Object.assign({ type: 'input', suffix: '' }, o); }
// えらぶ問題: correct=正解の 表示、wrongs=まちがいの 表示(毎回 ならびを まぜる)
function choiceP(o, correct, wrongs, cls) {
  const all = shuffle([{ h: correct, ok: true }, ...wrongs.map(h => ({ h }))]);
  return Object.assign({ type: 'choice', choices: all.map(c => c.h), answer: all.findIndex(c => c.ok), choiceCls: cls || '' }, o);
}
const eqP = (nums, op, o) => inputP(Object.assign({ eq: nums.flatMap((n, i) => i ? [op, String(n)] : [String(n)]).concat(['=', '?']) }, o));
const countUp = (a, b) => Array.from({ length: b }, (_, i) => a + i + 1).join('、');

// ---------- 単元1: なかまづくりと 10までの かず ----------
const U01 = [
  { w: 3, f() {
    const n = ri(1, 10), it = pick(ITEM_IDS);
    return inputP({ text: R(`${NM(it)}は いくつ あるかな?`), visual: itemsGrid(it, n), answer: n, suffix: 'こ', key: 'c' + n,
      hints: [R('ゆびで さしながら 1つずつ かぞえよう'), R(n > 5 ? `{上|うえ}の れつは 5こ。5の つぎから かぞえよう` : 'さいごに いった かずが こたえだよ')] });
  } },
  { w: 1, f() {
    const n = ri(2, 5), it = pick(EAT_IDS);
    return inputP({ text: R(`おさらに ${NM(it)}が ${n}こ あったよ。ぜんぶ たべると、のこりは いくつ?`), visual: itemsGrid(it, n, { fade: n, plate: true }),
      answer: 0, suffix: 'こ', key: 'z' + n, hints: [R('ひとつも のこって いないね'), R('「ない」ことを あらわす かずは 0 だよ')] });
  } },
  { w: 2, f() {
    const [A, B] = twoItems(); const a = ri(2, 9); const b = Math.random() < 0.15 ? a : (() => { let x; do { x = ri(2, 9); } while (x === a); return x; })();
    const opts = [NM(A), NM(B), 'おなじ'];
    const ok = a > b ? 0 : a < b ? 1 : 2;
    return choiceP({ text: R('どちらが おおいかな?'), visual: matchRows(A, a, B, b), key: `m${a}-${b}`,
      hints: [R('{上|うえ}と {下|した}を 1つずつ くらべよう'), R('あまった ほうが おおいよ。あまりが なければ おなじ')] },
      opts[ok], opts.filter((_, i) => i !== ok), 'txt');
  } },
  { w: 2, f() {
    const a = ri(0, 10); let b; do { b = ri(0, 10); } while (b === a);
    const big = Math.random() < 0.6;
    const ok = big ? Math.max(a, b) : Math.min(a, b);
    return choiceP({ text: R(big ? '{大|おお}きい ほうの かずを えらぼう' : '{小|ちい}さい ほうの かずを えらぼう'), key: `b${a}-${b}${big}`,
      hints: [R('0、1、2、3…と じゅんに いってみよう'), R(big ? 'あとから でてくる ほうが {大|おお}きいよ' : 'さきに でてくる ほうが {小|ちい}さいよ')] },
      String(ok), [String(ok === a ? b : a)], 'big');
  } },
  { w: 2, f() {
    const up = Math.random() < 0.65, len = 5;
    const start = up ? ri(0, 10 - len + 1) : ri(len - 1, 10);
    const seq = Array.from({ length: len }, (_, i) => up ? start + i : start - i);
    const bi = ri(1, len - 1);
    return inputP({ text: R('?に はいる かずは なにかな?'), visual: numBoxes(seq, bi), answer: seq[bi], key: `s${seq.join()}${bi}`,
      hints: [R(up ? '1つずつ ふえて いるよ' : '1つずつ へって いるよ'), R(`${seq[bi - 1]}の つぎは?`)] });
  } },
];

// ---------- 単元2: なんばんめ ----------
const LINE_POOL = ['koni_red', 'kappa', 'karakasa', 'chouchin', 'nekomata', 'ittan', 'hitotsume_kozou', 'koni_blue', 'nopperabou', 'koni_yellow'];
const FROM = { L: '{左|ひだり}から', R: '{右|みぎ}から', F: 'まえから', B: 'うしろから', U: '{上|うえ}から', D: '{下|した}から' };
const idxOf = (dir, k, n) => (dir === 'L' || dir === 'F' || dir === 'U') ? k - 1 : n - k;
const U02 = [
  { w: 3, f() {
    const n = ri(5, 7), ids = shuffle(LINE_POOL).slice(0, n), dir = pick(['L', 'R', 'F', 'B']), k = ri(1, n);
    return { type: 'tap1', text: R(`${FROM[dir]} ${k}ばんめの おばけを タップしよう`), visual: lineup(ids, { fb: 'FB'.includes(dir) }),
      answer: idxOf(dir, k, n), key: `o${dir}${k}${n}`, hints: [R(`${FROM[dir]} 1、2、3…と かぞえよう`), R(`${k}ばんめは 1ぴき だけ だよ`)] };
  } },
  { w: 3, f() {
    const n = ri(5, 7), ids = shuffle(LINE_POOL).slice(0, n), dir = pick(['L', 'R', 'F', 'B']), k = ri(2, 4);
    const ans = Array.from({ length: k }, (_, i) => idxOf(dir, i + 1, n));
    return { type: 'tapN', text: R(`${FROM[dir]} ${k}ひきを タップしよう`), visual: lineup(ids, { fb: 'FB'.includes(dir) }),
      answer: ans, key: `c${dir}${k}${n}`, hints: [R(`「${k}ばんめ」では なくて、ぜんぶで ${k}ひき だよ`), R(`${FROM[dir]} ${k}ひき えらんだら「こたえる」を おそう`)] };
  } },
  { w: 2, f() {
    const n = ri(5, 7), ids = shuffle(LINE_POOL).slice(0, n), dir = pick(['L', 'R', 'F', 'B']), t = ri(0, n - 1);
    const ans = (dir === 'L' || dir === 'F') ? t + 1 : n - t;
    return inputP({ text: R(`↓の ${ONI[ids[t]].name}は ${FROM[dir]} なんばんめ?`), visual: lineup(ids, { fb: 'FB'.includes(dir), mark: t }),
      answer: ans, suffix: 'ばんめ', key: `i${dir}${t}${n}`, hints: [R(`${FROM[dir]} ゆびで 1、2、3…と かぞえよう`), R(`${ONI[ids[t]].name}の ところで とまった かずが こたえ`)] });
  } },
  { w: 2, f() {
    const n = 4, ids = shuffle(LINE_POOL).slice(0, n), dir = pick(['U', 'D']), k = ri(1, n);
    return { type: 'tap1', text: R(`${FROM[dir]} ${k}ばんめの おばけを タップしよう`), visual: lineup(ids, { vertical: true }),
      answer: idxOf(dir, k, n), key: `v${dir}${k}`, hints: [R(`${FROM[dir]} じゅんに かぞえよう`), R(`${k}ばんめは 1ぴき だけ だよ`)] };
  } },
];

// ---------- 単元3: いくつと いくつ ----------
const U03 = [
  { w: 3, f() {
    const a = ri(1, 9);
    return inputP({ text: R(`10は ${a}と いくつ?`), visual: tenFrame(a), answer: 10 - a, key: 't' + a,
      hints: [R('あいている マスを かぞえよう'), R(`${a}から 10まで かぞえると? ${countUp(a, 10 - a)}`)] });
  } },
  { w: 3, f() {
    const t = ri(5, 9), a = ri(1, t - 1);
    return inputP({ text: R(`${t}は ${a}と いくつ?`), visual: cherry(t, a, null), answer: t - a, key: `d${t}-${a}`,
      hints: [tenFrame(t, { total: t, colorBFrom: a }) + R(`<div>${t}この うち ${a}こは べつの いろ。のこりは?</div>`), R(`${a}から ${t}まで かぞえよう: ${countUp(a, t - a)}`)] });
  } },
  { w: 1, f() {
    let a, b; do { a = ri(1, 8); b = ri(1, 8); } while (a + b > 10);
    return inputP({ text: R(`${a}と ${b}で いくつ?`), visual: cherry(null, a, b), answer: a + b, key: `j${a}-${b}`,
      hints: [dotsHint([a, b]), R(`${a}の つぎから ${b}こ かぞえよう`)] });
  } },
  { w: 2, f() {
    const t = ri(5, 10), b = ri(1, t - 1);
    return inputP({ text: R(`? と ${b}で ${t}。?は いくつ?`), visual: cherry(t, null, b), answer: t - b, key: `k${t}-${b}`,
      hints: [R(`${b}に いくつ たすと ${t}に なるかな?`), R(`${b}から ${t}まで かぞえよう: ${countUp(b, t - b)}`)] });
  } },
];

// ---------- 単元4: いろいろな かたち ----------
const pic = (svg, label) => `<div class="pic">${svg}</div>${label ? `<div class="plabel">${R(label)}</div>` : ''}`;
const solidChoices = (ok) => {
  const all = ['box', 'cylinder', 'sphere'];
  return [pic(SOLIDS[ok]()), all.filter(k => k !== ok).map(k => pic(SOLIDS[k]()))];
};
const U04 = [
  { w: 1, f() { const [c, w] = solidChoices('sphere');
    return choiceP({ text: R('どの むきに おいても、ころころ ころがる かたちは どれ?'), key: 'r1', hints: [R('ボールみたいな かたちだよ'), R('たいらな ところが ひとつも ないね')] }, c, w, 'pics'); } },
  { w: 1, f() { const [c, w] = solidChoices('box');
    return choiceP({ text: R('ころがらないで、うえに つみやすい かたちは どれ?'), key: 'r2', hints: [R('たいらな ところ ばかりの かたちだよ'), R('つみきや はこの かたち')] }, c, w, 'pics'); } },
  { w: 1, f() { const [c, w] = solidChoices('cylinder');
    return choiceP({ text: R('たてると つめて、よこに すると ころがる かたちは どれ?'), key: 'r3', hints: [R('かんジュースの かたちだよ'), R('うえと したは まるくて たいら')] }, c, w, 'pics'); } },
  { w: 3, f() {
    const oid = pick(['ball', 'mikan', 'can', 'roll', 'tissue', 'dice', 'block']), o = OBJECTS[oid];
    const ok = KIND_NAME[o.kind];
    return choiceP({ text: R(`${o.name}は どの かたちの なかま?`), visual: `<div class="obj">${o.svg()}</div>`, key: 'k' + oid,
      hints: [R('ころがるかな? つめるかな? かんがえて みよう'), R('どの むきでも ころがる→たま、よこだけ ころがる→つつ、ころがらない→はこ')] },
      R(ok), Object.values(KIND_NAME).filter(k => k !== ok).map(R), 'txt');
  } },
  { w: 3, f() {
    const oid = pick(['can', 'roll', 'tissue', 'dice', 'block', 'tri']), o = OBJECTS[oid];
    const okFlat = o.face === 'rect' ? 'rect' : o.face;
    const others = ['circle', 'triangle', o.face === 'rect' || o.face === 'square' ? null : 'square'].filter(k => k && k !== okFlat);
    while (others.length < 2) others.push(['circle', 'triangle', 'square'].find(k => k !== okFlat && !others.includes(k)));
    return choiceP({ text: R(`${o.name}を かみに おいて、まわりを なぞると どんな かたちが かける?`), visual: `<div class="obj">${o.svg()}</div>`, key: 'p' + oid,
      hints: [R('したに なる ところ(たいらな ところ)の かたちを かんがえよう'), R('かどは あるかな? いくつ あるかな?')] },
      pic(FLATS[okFlat], FLAT_NAME[okFlat]), others.map(k => pic(FLATS[k], FLAT_NAME[k])), 'pics');
  } },
];

// ---------- 単元5: たしざん(1) ----------
const U05 = [
  { w: 3, f() {
    let a, b;
    if (Math.random() < 0.2) { a = ri(0, 9); b = 0; if (Math.random() < .5) [a, b] = [b, a]; }
    else do { a = ri(1, 9); b = ri(1, 9); } while (a + b > 10);
    return eqP([a, b], '+', { answer: a + b, key: `a${a}+${b}`, hints: [dotsHint([a, b]), R(b ? `${a}の つぎから ${b}こ かぞえよう: ${countUp(a, b)}` : '0を たしても かずは かわらないよ')] });
  } },
  { w: 2, f() {
    const [A, B] = twoItems(); let a, b; do { a = ri(1, 7); b = ri(1, 7); } while (a + b > 10);
    return inputP({ text: R(`${NM(A)}が ${a}こ、${NM(B)}が ${b}こ あるよ。あわせて いくつ?`), visual: groupsPlus(A, a, B, b), answer: a + b, suffix: 'こ', key: `g${a}+${b}`,
      hints: [R(`「あわせて」は たしざん。しきは ${a} + ${b}`), R(`${a}の つぎから ${b}こ かぞえよう: ${countUp(a, b)}`)] });
  } },
  { w: 2, f() {
    const A = pick(ITEM_IDS); let a, b; do { a = ri(1, 7); b = ri(1, 6); } while (a + b > 10);
    return inputP({ text: R(`${NM(A)}が ${a}こ あるよ。${b}こ もらうと、ぜんぶで いくつに なる?`), visual: itemsGrid(A, a + b, { glowFrom: a }), answer: a + b, suffix: 'こ', key: `f${a}+${b}`,
      hints: [R(`「ふえる」ときも たしざん。しきは ${a} + ${b}`), R(`${a}の つぎから ${b}こ かぞえよう: ${countUp(a, b)}`)] });
  } },
  { w: 2, f() {
    const [A, B] = twoItems(); let a, b; do { a = ri(2, 8); b = ri(1, 6); } while (a + b > 10 || b >= a);
    const story = Math.random() < .5 ? `${NM(A)}が ${a}こ、${NM(B)}が ${b}こ。あわせて いくつ?` : `${NM(A)}が ${a}こ。${b}こ もらうと ぜんぶで いくつ?`;
    return choiceP({ text: R(`${story}<br>しきは どれ?`), key: `q${a}+${b}`, hints: [R('「あわせて」「ふえると」は たしざん(+)'), R(`${a}と ${b}を たすよ`)] },
      `${a} + ${b}`, [`${a} − ${b}`, `${a} + ${a}`], 'eqs');
  } },
  { w: 1, f() {
    const t = ri(5, 10), a = ri(1, t - 1);
    return inputP({ eq: [String(a), '+', '?', '=', String(t)], answer: t - a, key: `x${a}-${t}`,
      hints: [tenFrame(a, { total: t }) + R('<div>あいている マスは いくつ?</div>'), R(`${a}から ${t}まで かぞえよう: ${countUp(a, t - a)}`)] });
  } },
];

// ---------- 単元6: ひきざん(1) ----------
const U06 = [
  { w: 3, f() {
    const a = ri(1, 10); const r = Math.random(); const b = r < 0.15 ? 0 : r < 0.3 ? a : ri(1, a);
    return eqP([a, b], '−', { answer: a - b, key: `s${a}-${b}`, hints: [itemsGrid('shuriken', a, { fade: b }) + R(b ? `<div>${b}こ とった のこりを かぞえよう</div>` : '<div>ひとつも とらないと?</div>'), R(b === 0 ? '0を ひいても かずは かわらないよ' : b === a ? 'ぜんぶ とったら のこりは?' : `${a}から ${b}こ もどって かぞえよう`)] });
  } },
  { w: 2, f() {
    const A = pick(ITEM_IDS), a = ri(3, 10), b = ri(1, a - 1);
    return inputP({ text: R(`${NM(A)}が ${a}こ あるよ。${b}こ ${ITEMS[A].verb}、のこりは いくつ?`), visual: itemsGrid(A, a, { fade: b }), answer: a - b, suffix: 'こ', key: `n${a}-${b}`,
      hints: [R(`「のこりは」は ひきざん。しきは ${a} − ${b}`), R('うすく なって いない ものを かぞえよう')] });
  } },
  { w: 2, f() {
    const [A, B] = twoItems(); const a = ri(3, 10); const b = ri(1, a - 1);
    return inputP({ text: R(`${NM(A)}は ${NM(B)}より いくつ おおい?`), visual: matchRows(A, a, B, b), answer: a - b, suffix: 'こ', key: `c${a}-${b}`,
      hints: [R('1つずつ くらべて、あまった ものを かぞえよう'), R(`「ちがい」も ひきざん。しきは ${a} − ${b}`)] });
  } },
  { w: 1, f() {
    const t = ri(3, 10), a = ri(1, t - 1);
    return inputP({ text: R(`どんぐりが ぜんぶで ${t}こ。{右手|みぎて}に ${a}こ もっているよ。{左手|ひだりて}には いくつ?`), visual: cherry(t, a, null), answer: t - a, suffix: 'こ', key: `h${t}-${a}`,
      hints: [R(`ぜんぶの ${t}こから {右手|みぎて}の ${a}こを ひこう`), R(`しきは ${t} − ${a}`)] });
  } },
  { w: 2, f() {
    const [A, B] = twoItems(); let a, b; do { a = ri(4, 10); b = ri(1, a - 1); } while (a + b === a - b);
    const story = Math.random() < .5 ? `${NM(A)}が ${a}こ。${b}こ ${ITEMS[A].verb} のこりは いくつ?` : `${NM(A)}が ${a}こ、${NM(B)}が ${b}こ。ちがいは いくつ?`;
    return choiceP({ text: R(`${story}<br>しきは どれ?`), key: `w${a}-${b}`, hints: [R('「のこりは」「ちがいは」は ひきざん(−)'), R('{大|おお}きい かずから {小|ちい}さい かずを ひくよ')] },
      `${a} − ${b}`, [`${a} + ${b}`, `${b} + ${b}`], 'eqs');
  } },
];

// ---------- 単元の いちらん(15こ。built=false は じゅんびちゅう) ----------
const UNITS = [
  { id: 'u01', name: 'なかまづくりと 10までの かず', goal: 'かずを かぞえたり、どちらが おおいか くらべたり しよう', enemies: ['koni_red', 'koni_blue', 'koni_yellow', 'koni_green'], gens: U01 },
  { id: 'u02', name: 'なんばんめ', goal: '「なんばんめ」と「いくつ」の ちがいを みきわめよう', enemies: ['karakasa', 'chouchin', 'ittan'], gens: U02 },
  { id: 'u03', name: 'いくつと いくつ', goal: '10を つくる あいぼうを おぼえよう', enemies: ['kappa', 'hitotsume_kozou', 'nopperabou'], gens: U03 },
  { id: 'u04', name: 'いろいろな かたち', goal: 'はこ・つつ・たまの かたちを みわけよう', enemies: ['nurikabe', 'aooni', 'midorioni'], gens: U04 },
  { id: 'u05', name: 'たしざん(1)', goal: '「あわせて」「ふえると」の たしざんを しよう', enemies: ['akaoni', 'kappa', 'karakasa'], gens: U05 },
  { id: 'u06', name: 'ひきざん(1)', goal: '「のこりは」「ちがいは」の ひきざんを しよう', enemies: ['aooni', 'nekomata', 'nopperabou'], gens: U06 },
  { id: 'u07', name: 'かずを せいりしよう' }, { id: 'u08', name: '20までの かず' }, { id: 'u09', name: 'とけい' },
  { id: 'u10', name: '3つの かずの けいさん' }, { id: 'u11', name: 'くりあがりの ある たしざん' }, { id: 'u12', name: 'くりさがりの ある ひきざん' },
  { id: 'u13', name: '{大|おお}きさくらべ' }, { id: 'u14', name: 'かたちづくり' }, { id: 'u15', name: '100までの かず' },
];
UNITS.forEach((u, i) => { u.no = i + 1; u.built = !!u.gens; });

const BOOKS = [
  { id: 'b1', name: 'かずの しゅぎょう', units: [0, 1, 2], boss: 'koni_boss', bossHp: 3, bg: 1 },
  { id: 'b2', name: 'けいさんの しゅぎょう', units: [3, 4, 5], boss: 'aka_boss', bossHp: 3, bg: 2 },
  { id: 'b3', name: 'とけいと 20までの かず', units: [6, 7, 8], boss: 'daitengu', bossHp: 3, bg: 3 },
  { id: 'b4', name: 'さくらんぼ けいさん', units: [9, 10, 11], boss: 'gashadokuro', bossHp: 4, bg: 5 },
  { id: 'b5', name: 'さいごの しゅぎょう', units: [12, 13, 14], boss: 'enma', bossHp: 5, bg: 7 },
];

// おもみ(w)を みて 問題を 1つ つくる
function genFrom(gens) {
  const total = gens.reduce((s, g) => s + g.w, 0);
  let r = Math.random() * total;
  for (const g of gens) { if ((r -= g.w) < 0) return g.f(); }
  return gens[gens.length - 1].f();
}
// count もんの 問題を つくる(おなじ問題が つづかないように)
function makeProblems(gens, count) {
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 400) {
    const p = genFrom(gens);
    if (seen.has(p.key) && guard < 200) continue;
    seen.add(p.key); out.push(p);
  }
  return out;
}

// ---------- 道場(いままでの ステージ)と おまけ ----------
const LEGACY = [
  { name: 'みならい', desc: 'こたえが 10まで ・ よるの やま', color: '#d4ffe4',
    enemies: ['koni_red', 'koni_blue', 'koni_yellow', 'koni_green', 'karakasa', 'chouchin', 'ittan'], boss: ['koni_boss'],
    gen: () => { const s = ri(5, 10); const a = ri(1, s - 1); return [a, s - a]; } },
  { name: 'げにん', desc: '10と いくつ ・ おにの むら', color: '#bfe8ff',
    enemies: ['akaoni', 'aooni', 'midorioni', 'hitotsume_kozou', 'kappa', 'nopperabou'], boss: ['aka_boss'],
    gen: () => {
      const r = Math.random();
      if (r < 0.2) { const a = ri(1, 9); return [a, 10 - a]; }                 // あわせて 10
      if (r < 0.5) { const n = ri(1, 9); return Math.random() < .5 ? [10, n] : [n, 10]; } // 10+3
      const t = ri(11, 17), o = ri(1, 19 - t);                                  // 13+4(くりあがりなし)
      return Math.random() < .5 ? [t, o] : [o, t];
    } },
  { name: 'ちゅうにん', desc: 'くりあがり(9と8) ・ ゆきやま', color: '#e4f2ff',
    enemies: ['yukionna', 'nekomata', 'aooni', 'hitotsume_kozou', 'ittan'], boss: ['daitengu'],
    gen: () => { const a = Math.random() < .6 ? 9 : 8; const b = ri(11 - a, 9); return Math.random() < .5 ? [a, b] : [b, a]; } },
  { name: 'じょうにん', desc: 'くりあがり ・ おにがしま', color: '#ffd6e8',
    enemies: ['kurooni', 'murasakioni', 'hitotsume', 'nurikabe', 'kappa'], boss: ['ooni'],
    gen: () => { let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (a + b <= 10); return [a, b]; } },
  { name: 'かしら', desc: '3つの かず ・ はかば', color: '#d8f0c8',
    enemies: ['rokurokubi', 'nurarihyon', 'nopperabou', 'chouchin', 'nekomata', 'yukionna'], boss: ['gashadokuro'],
    gen: () => {
      if (Math.random() < 0.4) { const a = ri(1, 9); const c = ri(1, 9); return [a, 10 - a, c]; } // 7+3+5
      let n; do { n = [ri(1, 9), ri(1, 9), ri(1, 9)]; } while (n[0] + n[1] + n[2] > 20);
      return n;
    } },
  { name: 'とうりょう', desc: 'おおきな かず ・ じごくの もん', color: '#ffe9a8',
    enemies: ['kinoni', 'mitsume', 'honoo', 'rokurokubi'], boss: ['gozu', 'mezu'],
    gen: () => {
      const r = Math.random();
      if (r < 0.3) { const a = ri(1, 8); return [a * 10, ri(1, 9 - a) * 10]; }   // 30+40
      if (r < 0.65) { const t = ri(2, 8) * 10 + ri(1, 8), o = ri(1, 9 - (t % 10)); return [t, o]; } // 23+5
      const t = ri(1, 8) * 10 + ri(2, 9); let o; do { o = ri(2, 9); } while ((t % 10) + o <= 10); return [t, o]; // 27+5(くりあがり)
    } },
  { name: 'でんせつ', desc: 'ぜんぶ まぜて ・ じごく', color: '#ffb199',
    enemies: ['akaoni', 'aooni', 'midorioni', 'kurooni', 'murasakioni', 'hitotsume', 'kinoni', 'mitsume', 'honoo',
      'karakasa', 'chouchin', 'ittan', 'hitotsume_kozou', 'kappa', 'nopperabou', 'nurikabe', 'rokurokubi',
      'yukionna', 'nekomata', 'nurarihyon'], boss: ['enma'],
    gen: () => {
      const r = Math.random();
      if (r < 0.3) {                                                             // 23+45(くりあがりなし)
        const a = ri(1, 7) * 10 + ri(1, 8), b = ri(1, 8 - Math.floor(a / 10)) * 10 + ri(1, 9 - (a % 10));
        return [a, b];
      }
      if (r < 0.55) return LEGACY[5].gen();
      if (r < 0.8) return LEGACY[4].gen();
      return LEGACY[3].gen();
    } },
];
LEGACY.forEach((l, i) => { l.id = 'L' + (i + 1); l.bg = i + 1; l.omake = i >= 5; });
// 道場の 問題(たしざんの 式)
function legacyGens(lv) {
  return [{ w: 1, f() {
    const nums = lv.gen();
    return eqP(nums, '+', { answer: nums.reduce((a, b) => a + b, 0), key: nums.join('+'),
      hints: [dotsHint(nums), R(nums.length > 2 ? 'まず {左|ひだり}の 2つを たそう' : '10の まとまりを つくると かんたんだよ')] });
  } }];
}
