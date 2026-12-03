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
const LINE_POOL = ['koni_red', 'kappa', 'karakasa', 'chouchin', 'nekomata', 'ittan', 'hitotsume_kozou', 'koni_blue', 'nopperabou', 'koni_yellow', 'koni_pink', 'bakezouri', 'tanuki', 'zashikiwarashi', 'ghost_hitodama'];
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


// ---------- 単元7: かずを せいりしよう(えグラフ) ----------
// 4しゅるいの かずを つくる(いちばん おおい・すくないが 1つに きまるように)
function graphRows() {
  const ids = shuffle(ITEM_IDS).slice(0, 4);
  let ns; do { ns = ids.map(() => ri(1, 8)); } while (new Set(ns).size < 4);
  return ids.map((id, i) => ({ id, n: ns[i] }));
}
const U07 = [
  { w: 2, f() {
    const rows = graphRows(), most = Math.random() < .6;
    const t = rows.reduce((a, b) => (most ? b.n > a.n : b.n < a.n) ? b : a);
    return choiceP({ text: R(most ? 'いちばん おおいのは どれ?' : 'いちばん すくないのは どれ?'), visual: picGraph(rows), key: 'm' + rows.map(r => r.n).join(),
      hints: [R(most ? 'いちばん たかく つみあがって いるのは どれかな?' : 'いちばん ひくいのは どれかな?'), R('えの たかさを くらべよう')] },
      NM(t.id), rows.filter(r => r !== t).map(r => NM(r.id)), 'txt4');
  } },
  { w: 2, f() {
    const rows = graphRows(), t = pick(rows);
    return inputP({ text: R(`${NM(t.id)}は いくつ?`), visual: picGraph(rows), answer: t.n, suffix: 'こ', key: 'c' + t.id + t.n,
      hints: [R(`${NM(t.id)}の れつを {下|した}から かぞえよう`), R('ゆびで おさえながら かぞえると まちがえないよ')] });
  } },
  { w: 2, f() {
    const rows = graphRows(); let [a, b] = shuffle(rows); if (a.n < b.n) [a, b] = [b, a];
    return inputP({ text: R(`${NM(a.id)}は ${NM(b.id)}より いくつ おおい?`), visual: picGraph(rows), answer: a.n - b.n, suffix: 'こ', key: 'd' + a.id + b.id + a.n + b.n,
      hints: [R(`${NM(b.id)}の たかさに よこせんを ひいて、はみでた ぶんを かぞえよう`), R(`${a.n} − ${b.n} を かんがえよう`)] });
  } },
  { w: 1, f() {
    const rows = graphRows(); const [a, b] = shuffle(rows);
    return inputP({ text: R(`${NM(a.id)}と ${NM(b.id)}を あわせると いくつ?`), visual: picGraph(rows), answer: a.n + b.n, suffix: 'こ', key: 's' + a.id + b.id + a.n + b.n,
      hints: [R(`${NM(a.id)}は ${a.n}こ、${NM(b.id)}は ${b.n}こ`), R(`${a.n} + ${b.n} を かんがえよう`)] });
  } },
  { w: 2, f() {
    const rows = graphRows().slice(0, 3), t = pick(rows);
    return inputP({ text: R(`ばらばらだね。${NM(t.id)}は いくつ あるかな?`), visual: scatter(rows), answer: t.n, suffix: 'こ', key: 'x' + t.id + t.n,
      hints: [picGraph(rows) + R('<div>しゅるいごとに ならべると わかりやすいね</div>'), R(`${NM(t.id)}だけ ゆびで おさえて かぞえよう`)] });
  } },
];

// ---------- 単元8: 20までの かず ----------
const U08 = [
  { w: 2, f() {
    const n = ri(11, 20);
    return inputP({ text: R('●は いくつ?'), visual: doubleTen(n), answer: n, key: 'f' + n,
      hints: [R('{上|うえ}の はこは ぜんぶで 10こ だよ'), R(`10と ${n - 10}で いくつ?`)] });
  } },
  { w: 2, f() {
    const n = ri(11, 19), r = Math.random() < .5;
    return r
      ? inputP({ text: R(`10と ${n - 10}で いくつ?`), visual: doubleTen(n), answer: n, key: 'a' + n, hints: [R('10の まとまり 1つと バラが いくつかな'), R(`じゅう と ${n - 10} で …`)] })
      : inputP({ text: R(`${n}は 10と いくつ?`), answer: n - 10, key: 'b' + n, hints: [doubleTen(n), R(`${n}の {右|みぎ}がわの すうじを みてみよう`)] });
  } },
  { w: 2, f() {
    const v = ri(1, 19);
    return inputP({ text: R('↓の めもりの かずは いくつ?'), visual: numberLine(0, 20, v), answer: v, key: 'l' + v,
      hints: [R('ながい めもりは 0、5、10、15、20 だよ'), R('ちかくの ながい めもりから 1つずつ かぞえよう')] });
  } },
  { w: 2, f() {
    const step = pick([1, 1, 2, 2, 5]), len = 5;
    const start = step === 5 ? 0 : step === 2 ? pick([0, 2, 4, 6, 8, 10]) : ri(9, 16);
    const down = step === 1 && Math.random() < .4;
    const seq = Array.from({ length: len }, (_, i) => down ? start + len - 1 - i : start + step * (i + (step === 5 ? 0 : 0)));
    const bi = ri(1, len - 1);
    return inputP({ text: R(step === 1 ? '?に はいる かずは?' : `${step}ずつ ふえて いるよ。?に はいる かずは?`), visual: numBoxes(seq, bi), answer: seq[bi], key: 'q' + seq.join() + bi,
      hints: [R(step === 1 ? (down ? '1つずつ へって いるよ' : '1つずつ ふえて いるよ') : `${step}とびで かぞえよう`), R(`${seq[bi - 1]}の つぎは?`)] });
  } },
  { w: 1, f() {
    const n = ri(10, 18), d = ri(1, 3), up = Math.random() < .5 || n - d < 10;
    return inputP({ text: R(up ? `${n}より ${d} {大|おお}きい かずは?` : `${n}より ${d} {小|ちい}さい かずは?`), visual: numberLine(0, 20, n), answer: up ? n + d : n - d, key: 'u' + n + d + up,
      hints: [R(up ? `かずの せんで ${n}から {右|みぎ}へ ${d}つ すすもう` : `かずの せんで ${n}から {左|ひだり}へ ${d}つ もどろう`), R(up ? `${n} + ${d}` : `${n} − ${d}`)] });
  } },
  { w: 1, f() {
    const a = ri(10, 20); let b; do { b = ri(10, 20); } while (b === a);
    const big = Math.random() < .6, ok = big ? Math.max(a, b) : Math.min(a, b);
    return choiceP({ text: R(big ? '{大|おお}きい ほうの かずを えらぼう' : '{小|ちい}さい ほうの かずを えらぼう'), key: `g${a}-${b}${big}`,
      hints: [R('まず 10の くらいを くらべよう'), R('10の くらいが おなじなら、{右|みぎ}の すうじを くらべよう')] }, String(ok), [String(ok === a ? b : a)], 'big');
  } },
  { w: 3, f() {
    const r = Math.random();
    if (r < 0.3) { const n = ri(1, 9); return eqP(Math.random() < .5 ? [10, n] : [n, 10], '+', { answer: 10 + n, key: 'p10' + n, hints: [doubleTen(10 + n), R(`10と ${n}で …`)] }); }
    if (r < 0.6) { const t = ri(11, 17), o = ri(1, 19 - t); return eqP([t, o], '+', { answer: t + o, key: `p${t}+${o}`, hints: [doubleTen(t), R(`バラの ${t - 10} + ${o} を さきに しよう`)] }); }
    if (r < 0.85) { const t = ri(12, 19), o = ri(1, t - 10); return eqP([t, o], '−', { answer: t - o, key: `m${t}-${o}`, hints: [doubleTen(t), R(`バラの ${t - 10} − ${o} を さきに しよう`)] }); }
    const t = ri(11, 19); return eqP([t, 10], '−', { answer: t - 10, key: 'm10' + t, hints: [doubleTen(t), R('10の まとまりを とると のこりは?')] });
  } },
];

// ---------- 単元9: とけい ----------
const FUN = (m) => m + ([1, 3, 4, 6, 8, 0].includes(m % 10) ? 'ぷん' : 'ふん');   // 15ふん・20ぷん
const jiStr = (h, m) => m === 0 ? `${h}じ` : m === 30 ? `${h}じはん` : `${h}じ${FUN(m)}`;
const nextH = (h) => h % 12 + 1;
const U09 = [
  { w: 2, f() {
    const h = ri(1, 12), m = pick([0, 30]);
    return { type: 'clock', clock: { h, m, mode: 'both' }, text: R(`はりを うごかして「${jiStr(h, m)}」に しよう`), answer: jiStr(h, m), key: 'set' + h + m,
      hints: [R(m ? 'ながい はり(あか)は 6、はんの ときは みじかい はり(あお)が すうじと すうじの まんなか' : 'ながい はり(あか)は 12 だよ'),
        R(m ? `みじかい はりは ${h}と ${nextH(h)}の まんなか` : `みじかい はりは ${h}を さすよ`)] };
  } },
  { w: 2, f() {
    const h = ri(1, 11), m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
    return { type: 'clock', clock: { h, m, mode: 'minute' }, text: R(`ながい はりを うごかして「${jiStr(h, m)}」に しよう`), answer: jiStr(h, m), key: 'mset' + h + m,
      hints: [R('ながい はりは すうじ 1つぶんで 5ふん'), R(`5、10、15…と かぞえると ${m}ふんは すうじの ${m / 5}`)] };
  } },
  { w: 3, f() {
    const h = ri(1, 12);
    return choiceP({ text: R('この とけいは なんじ?'), visual: clockSVG(h, 0), key: 'h' + h,
      hints: [R('みじかい はり(あお)が さして いる すうじを よもう'), R('ながい はり(あか)が 12の ときは「〇じ」')] },
      `${h}じ`, [`${h}じはん`, `12じ`].filter(x => x !== `${h}じ`).concat(h === 12 ? [`${nextH(h)}じ`] : []).slice(0, 2), 'txt');
  } },
  { w: 3, f() {
    const h = ri(1, 12);
    return choiceP({ text: R('この とけいは なんじはん?'), visual: clockSVG(h, 30), key: 'k' + h,
      hints: [R('ながい はり(あか)が 6の ときは「〇じはん」'), R(`みじかい はりは ${h}と ${nextH(h)}の あいだ。まだ ${nextH(h)}じに なって いないね`)] },
      `${h}じはん`, [`${nextH(h)}じはん`, `${h}じ`], 'txt');
  } },
  { w: 2, f() {
    const h = ri(1, 12), half = Math.random() < .4, m = half ? 30 : 0;
    const wr = [jiStr(nextH(h), m), jiStr(h, half ? 0 : 30)];
    const opts = [h, nextH(h), h].map((x, i) => i === 0 ? clockSVG(h, m) : i === 1 ? clockSVG(nextH(h), m) : clockSVG(h, half ? 0 : 30));
    return choiceP({ text: R(`「${jiStr(h, m)}」の とけいは どれ?`), key: 'w' + h + m,
      hints: [R(half ? 'はんは ながい はり(あか)が 6' : 'ちょうどは ながい はり(あか)が 12'), R('みじかい はり(あお)の ばしょも たしかめよう')] },
      `<div class="pic">${opts[0]}</div>`, [`<div class="pic">${opts[1]}</div>`, `<div class="pic">${opts[2]}</div>`], 'pics clocks');
  } },
  { w: 2, f() {
    const h = ri(1, 12), m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
    return inputP({ text: R(`${h}じ なんぷん?`), visual: clockSVG(h, m), answer: m, suffix: 'ふん(ぷん)', key: 'n' + h + m,
      hints: [R('ながい はり(あか)は 1の ところで 5ふん、2で 10ぷん…'), R(`5、10、15…と 5とびで かぞえよう`)] });
  } },
  { w: 2, f() {
    const h = ri(1, 11), m = pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55]);
    const ok = jiStr(h, m), w1 = jiStr(h, m / 5), w2 = jiStr(nextH(h), m);
    return choiceP({ text: R('この とけいは なんじ なんぷん?'), visual: clockSVG(h, m), key: 'p' + h + m,
      hints: [R('みじかい はり(あお)で「なんじ」、ながい はり(あか)で「なんぷん」'), R(`ながい はりが さす すうじ × 5 が なんぷん だよ`)] },
      ok, [w1, w2], 'txt');
  } },
  { w: 1, f() {
    const h = ri(1, 11), m = pick([3, 8, 12, 17, 23, 28, 33, 38, 41, 47, 52, 56]);
    const ok = jiStr(h, m), w1 = jiStr(h, m + (m % 5 < 3 ? 2 : -2)), w2 = jiStr(nextH(h), m);
    return choiceP({ text: R('この とけいは なんじ なんぷん?(むずかしいよ)'), visual: clockSVG(h, m), key: 'q' + h + m,
      hints: [R('ちかくの 5とびの めもりを みつけよう'), R('そこから ちいさい めもりを 1つずつ かぞえよう')] },
      ok, [w1, w2], 'txt');
  } },
];


// ---------- 単元10: 3つの かずの けいさん ----------
// 1かいずつの けいさんが くりあがり・くりさがり なしで できるか
function easyStep(x, op, y) {
  if (op === '+') { const r = x + y; return r <= 10 || (x >= 10 && (x % 10) + y <= 9); }
  const r = x - y; return r >= 0 && (x <= 10 || y <= x % 10 || y === x);
}
function three() {
  for (;;) {
    const ops = pick([['+', '+'], ['+', '+'], ['−', '−'], ['+', '−'], ['−', '+']]);
    const n = [ri(1, 18), ri(1, 9), ri(1, 9)];
    if (Math.random() < .4) { if (ops[0] === '+') n[1] = 10 - (n[0] % 10 || 10); else if (n[0] > 10) n[1] = n[0] % 10; }
    if (n[1] < 1) continue;
    const r1 = ops[0] === '+' ? n[0] + n[1] : n[0] - n[1];
    const r2 = ops[1] === '+' ? r1 + n[2] : r1 - n[2];
    if (r1 > 20 || r2 > 20 || r2 < 0 || !easyStep(n[0], ops[0], n[1]) || !easyStep(r1, ops[1], n[2])) continue;
    return { n, ops, r1, r2 };
  }
}
const U10 = [
  { w: 4, f() {
    const { n, ops, r1, r2 } = three();
    return inputP({ eq: [String(n[0]), ops[0], String(n[1]), ops[1], String(n[2]), '=', '?'], answer: r2, key: 'e' + n.join(ops.join('')),
      hints: [R('まず {左|ひだり}の 2つを けいさん しよう'), R(`${n[0]} ${ops[0]} ${n[1]} = ${r1}。つぎは ${r1} ${ops[1]} ${n[2]}`)] });
  } },
  { w: 3, f() {
    let s0, a, b, k1, k2, r1, r2;
    do {
      s0 = ri(2, 9); k1 = pick([1, -1]); k2 = pick([1, -1]); a = ri(1, 6); b = ri(1, 6);
      r1 = s0 + k1 * a; r2 = r1 + k2 * b;
    } while (r1 < 0 || r2 < 0 || r1 > 10 || r2 > 10);
    const w = (k, x) => k > 0 ? `${x}{人|にん} のって` : `${x}{人|にん} おりて`;
    return inputP({ text: R(`バスに ${s0}{人|にん} のって いるよ。${w(k1, a)}、つぎに ${w(k2, b).replace(/て$/, 'たよ')}。いま なんにん?`),
      visual: busFlow(s0, [[k1, a], [k2, b]]), answer: r2, suffix: R('{人|にん}'), key: `b${s0}${k1}${a}${k2}${b}`,
      hints: [R(`しきは ${s0} ${k1 > 0 ? '+' : '−'} ${a} ${k2 > 0 ? '+' : '−'} ${b}`), R(`まず ${s0} ${k1 > 0 ? '+' : '−'} ${a} = ${r1}`)] });
  } },
  { w: 2, f() {
    let s0, a, b, r1, r2; const kind = pick(['−+', '++', '−−']);
    do { s0 = ri(4, 9); a = ri(1, 4); b = ri(1, 4);
      r1 = kind[0] === '+' ? s0 + a : s0 - a; r2 = kind[1] === '+' ? r1 + b : r1 - b; } while (r1 < 0 || r2 < 0 || r1 > 10 || r2 > 10);
    const ok = `${s0} ${kind[0]} ${a} ${kind[1]} ${b}`;
    const all = ['+ +', '− −', '− +', '+ −'].map(k => `${s0} ${k[0]} ${a} ${k[2]} ${b}`).filter(x => x !== ok);
    const w = (c, x) => c === '+' ? `${x}{人|にん} のって` : `${x}{人|にん} おりて`;
    return choiceP({ text: R(`バスに ${s0}{人|にん}。${w(kind[0], a)}、${w(kind[1], b).replace(/て$/, 'たよ')}。<br>しきは どれ?`), key: 'w' + ok,
      hints: [R('のると ふえる(+)、おりると へる(−)'), R('おはなしの じゅんばんに しきを つくろう')] }, ok, shuffle(all).slice(0, 2), 'eqs');
  } },
];

// ---------- 単元11: くりあがりの ある たしざん ----------
function carryPair() { let a, b; do { a = ri(2, 9); b = ri(2, 9); } while (a + b <= 10); return [a, b]; }
const U11 = [
  { w: 3, f() {
    const [a, b] = carryPair(), k = 10 - a, r = b - k;
    return eqP([a, b], '+', { answer: a + b, key: `c${a}+${b}`,
      hints: [sakuSVG(a, '+', b, 1, k, r) + R(`<div>${a}は あと ${k}で 10。${b}を ${k}と ${r}に わけよう</div>`), R(`${a}と ${k}で 10。10と ${r}で …`)] });
  } },
  { w: 3, train: true, f() {   // さくらんぼを 1ぽずつ(しゅぎょう だけ)
    const a = ri(6, 9), b = ri(11 - a, 9), k = 10 - a, r = b - k;
    return { type: 'input', key: `s${a}+${b}`, answer: a + b, hints: [tenFrame(a) + R('<div>あいている マスが 10に たりない かず</div>'), R(`${a} + ${k} = 10 だね`)],
      steps: [
        { type: 'input', text: R(`${a} + ${b}を さくらんぼで けいさん しよう。<br>${a}は あと いくつで 10?`), visual: tenFrame(a), answer: k, suffix: '' },
        { type: 'input', text: R(`${b}を ${k}と いくつに わける?`), visual: sakuSVG(a, '+', b, 1, k, null), answer: r,
          hints: [R(`${b}から ${k}を とると のこりは?`), R(`${k}と ? で ${b}`)] },
        { type: 'input', text: R(`${a}と ${k}で 10。10と ${r}で いくつ?`), visual: sakuSVG(a, '+', b, 1, k, r), eq: [String(a), '+', String(b), '=', '?'], answer: a + b,
          hints: [R(`10と ${r}で …`), R('じゅう と いくつ かな?')] },
      ] };
  } },
  { w: 2, f() {
    const [a, b] = carryPair(), A = pick(ITEM_IDS), story = Math.random() < .5;
    return inputP({ text: R(story ? `${NM(A)}が ${a}こ あるよ。${b}こ もらうと、ぜんぶで いくつ?` : `${NM(A)}が ${a}こと ${b}こ。あわせて いくつ?`),
      answer: a + b, suffix: 'こ', key: `w${a}+${b}`,
      hints: [R(`しきは ${a} + ${b}`), sakuSVG(a, '+', b, 1, 10 - a, b - (10 - a))] });
  } },
];

// ---------- 単元12: くりさがりの ある ひきざん ----------
function borrowPair() { let t, b; do { t = ri(11, 18); b = ri(2, 9); } while ((t % 10) >= b); return [t, b]; }
const U12 = [
  { w: 3, f() {
    const [t, b] = borrowPair(), o = t - 10;
    return eqP([t, b], '−', { answer: t - b, key: `c${t}-${b}`,
      hints: [sakuSVG(t, '−', b, 0, 10, o) + R(`<div>${t}を 10と ${o}に わけて、10から ${b}を ひこう</div>`), R(`10 − ${b} = ${10 - b}。${10 - b}と ${o}で …`)] });
  } },
  { w: 3, train: true, f() {
    const [t, b] = borrowPair(), o = t - 10, d = 10 - b;
    return { type: 'input', key: `s${t}-${b}`, answer: t - b, hints: [R(`${o}から ${b}は ひけないね。だから 10から ひくよ`), R(`${t}の {右|みぎ}の すうじを みてみよう`)],
      steps: [
        { type: 'input', text: R(`${t} − ${b}を さくらんぼで けいさん しよう。<br>${t}を 10と いくつに わける?`), visual: sakuSVG(t, '−', b, 0, 10, null), answer: o },
        { type: 'input', text: R(`10から ${b}を ひくと?`), visual: sakuSVG(t, '−', b, 0, 10, o), eq: ['10', '−', String(b), '=', '?'], answer: d,
          hints: [tenFrame(10, { cross: b }) + R(`<div>10の マスから ${b}こ とると のこりは?</div>`), R(`${b}と ? で 10`)] },
        { type: 'input', text: R(`のこった ${d}と、わけた ${o}を あわせると?`), visual: sakuSVG(t, '−', b, 0, 10, o), eq: [String(t), '−', String(b), '=', '?'], answer: t - b,
          hints: [R(`${d} + ${o} を かんがえよう`), R(`${d}の つぎから ${o}こ かぞえよう`)] },
      ] };
  } },
  { w: 2, f() {
    const [t, b] = borrowPair(), A = pick(ITEM_IDS);
    return inputP({ text: R(`${NM(A)}が ${t}こ あるよ。${b}こ ${ITEMS[A].verb}、のこりは いくつ?`), answer: t - b, suffix: 'こ', key: `n${t}-${b}`,
      hints: [R(`しきは ${t} − ${b}`), sakuSVG(t, '−', b, 0, 10, t - 10)] });
  } },
  { w: 1, f() {
    const [t, b] = borrowPair(); const [A, B] = twoItems();
    return inputP({ text: R(`${NM(A)}が ${t}こ、${NM(B)}が ${b}こ あるよ。ちがいは いくつ?`), answer: t - b, suffix: 'こ', key: `d${t}-${b}`,
      hints: [R(`「ちがい」は ひきざん。しきは ${t} − ${b}`), sakuSVG(t, '−', b, 0, 10, t - 10)] });
  } },
];


// ---------- 単元13: 大きさくらべ(ながさ・かさ・ひろさ) ----------
const RED = '{赤|あか}い', BLUE = '{青|あお}い';
const U13 = [
  { w: 2, f() {   // はしを そろえて くらべる / そろって いない
    const a = ri(4, 11); let b; do { b = ri(4, 11); } while (Math.abs(a - b) < 2);
    const aligned = Math.random() < .5, offA = aligned ? 0 : ri(0, 2), offB = aligned ? 0 : ri(0, 2);
    const ok = a > b ? R(RED + ' テープ') : R(BLUE + ' テープ');
    return choiceP({ text: R('どちらの テープが ながい?'), visual: tapesSVG([{ len: a, off: offA, color: '#e53935' }, { len: b, off: offB, color: '#1e88e5' }], false), key: `l${a}${b}${offA}${offB}`,
      hints: [R(aligned ? 'はしが そろって いるね。はみでた ほうが ながい' : 'はしが そろって いないよ! りょうはしを よく みよう'), R('ゆびで はしから はしまで なぞって くらべよう')] },
      ok, [a > b ? R(BLUE + ' テープ') : R(RED + ' テープ')], 'txt');
  } },
  { w: 2, f() {   // マス いくつぶん
    const a = ri(3, 12), off = ri(0, 1);
    return inputP({ text: R(`${RED} テープは マス いくつぶん?`), visual: tapesSVG([{ len: a, off, color: '#e53935' }], true), answer: a, suffix: 'つぶん', key: 'g' + a + off,
      hints: [R('テープの {上|うえ}の マスを 1つずつ かぞえよう'), R('5つ かぞえたら しるしを つけると わかりやすいよ')] });
  } },
  { w: 2, f() {   // マスで ちがいを もとめる
    const a = ri(4, 12); let b; do { b = ri(3, 12); } while (b === a);
    const longA = a > b;
    return inputP({ text: R(`${longA ? RED : BLUE} テープは ${longA ? BLUE : RED} テープより マス いくつぶん ながい?`),
      visual: tapesSVG([{ len: a, off: 0, color: '#e53935' }, { len: b, off: 0, color: '#1e88e5' }], true), answer: Math.abs(a - b), suffix: 'つぶん', key: `d${a}-${b}`,
      hints: [R('ながい ほうの はみでた マスを かぞえよう'), R(`${Math.max(a, b)} − ${Math.min(a, b)} を かんがえよう`)] });
  } },
  { w: 2, f() {   // おなじ いれものの 水
    const a = ri(2, 9); let b; do { b = ri(2, 9); } while (Math.abs(a - b) < 2);
    return choiceP({ text: R('おなじ コップだよ。{水|みず}が おおく 入って いるのは どっち?'), visual: glassesSVG([a, b], ['あ', 'い']), key: `w${a}${b}`,
      hints: [R('おなじ いれもの だから、{水|みず}の たかさで くらべられるよ'), R('{水|みず}の いちばん {上|うえ}を くらべよう')] },
      a > b ? 'あ' : 'い', [a > b ? 'い' : 'あ'], 'big');
  } },
  { w: 2, f() {   // コップ なんばいぶん
    const a = ri(3, 9); let b; do { b = ri(3, 9); } while (b === a);
    const ask = Math.random() < .5;
    const vis = `<div class="cmp2"><div class="lab">やかん: コップ ${a}はいぶん</div>${cupsRow(a)}<div class="lab">すいとう: コップ ${b}はいぶん</div>${cupsRow(b)}</div>`;
    if (ask) return choiceP({ text: R('{水|みず}が おおく 入るのは どっち?'), visual: vis, key: `c${a}${b}`,
      hints: [R('おなじ コップで はかって いるから、かずで くらべられるよ'), R(`${a}はいと ${b}はい、どちらが おおい?`)] }, a > b ? 'やかん' : 'すいとう', [a > b ? 'すいとう' : 'やかん'], 'txt');
    return inputP({ text: R(`${a > b ? 'やかん' : 'すいとう'}の ほうが コップ なんばいぶん おおい?`), visual: vis, answer: Math.abs(a - b), suffix: 'はいぶん', key: `e${a}${b}`,
      hints: [R('おおい ほうから すくない ほうを ひこう'), R(`${Math.max(a, b)} − ${Math.min(a, b)}`)] });
  } },
  { w: 2, f() {   // マスの かずで ひろさ
    const a = ri(5, 10); let b; do { b = ri(5, 10); } while (b === a);
    const vis = `<div class="shapes2"><div>${gridShape(polyomino(a), '#ffb74d')}<div class="lab">あ</div></div><div>${gridShape(polyomino(b), '#81c784')}<div class="lab">い</div></div></div>`;
    if (Math.random() < .5) return choiceP({ text: R('ひろいのは どっち?'), visual: vis, key: `s${a}${b}`,
      hints: [R('おなじ おおきさの マスが いくつ あるか かぞえよう'), R('マスが おおい ほうが ひろいよ')] }, a > b ? 'あ' : 'い', [a > b ? 'い' : 'あ'], 'big');
    return inputP({ text: R('「あ」は マス いくつぶん?'), visual: vis, answer: a, suffix: 'つぶん', key: `t${a}${b}`,
      hints: [R('マスを 1つずつ ゆびで おさえて かぞえよう'), R('かぞえた マスに しるしを つける つもりで')] });
  } },
];

// ---------- 単元14: かたちづくり ----------
const U14 = [
  { w: 3, f() {
    const key = pick(Object.keys(TRI_SHAPES));
    return inputP({ text: R('さんかくの いろいたが なんまいで できて いる?'), visual: triShapeSVG(key, false), answer: TRI_SHAPES[key].n, suffix: 'まい', key: 'n' + key,
      hints: [R('せんで くぎられた さんかくを かぞえよう'), triShapeSVG(key, true) + R('<div>いろを わけて みたよ</div>')] });
  } },
  { w: 2, f() {
    const k = pick([2, 3, 4]);
    const keys = Object.keys(TRI_SHAPES);
    const ok = pick(keys.filter(x => TRI_SHAPES[x].n === k));
    const wr = shuffle(keys.filter(x => TRI_SHAPES[x].n !== k)).slice(0, 2);
    return choiceP({ text: R(`さんかくの いろいた ${k}まいで できる かたちは どれ?`), key: 'm' + ok + wr.join(),
      hints: [R('それぞれ さんかくが なんまい あるか かぞえよう'), R(`ちょうど ${k}まいの ものを えらぼう`)] },
      `<div class="pic">${triShapeSVG(ok, false)}</div>`, wr.map(x => `<div class="pic">${triShapeSVG(x, false)}</div>`), 'pics');
  } },
  { w: 3, f() {
    const key = pick(Object.keys(STICK_SHAPES)), n = STICK_SHAPES[key].length;
    return inputP({ text: R('ぼうを なんぼん つかって いる?'), visual: sticksSVG(key), answer: n, suffix: 'ほん', key: 'k' + key,
      hints: [R('1ぽんずつ ゆびで おさえて かぞえよう'), R('となりの かたちと いっしょに つかって いる ぼうも 1ぽん だよ')] });
  } },
  { w: 2, f() {
    const kind = pick(['circle', 'triangle', 'square']), name = { circle: 'まる', triangle: 'さんかく', square: 'しかく' }[kind];
    const counts = { circle: ri(1, 5), triangle: ri(1, 5), square: ri(1, 5) };
    return inputP({ text: R(`${name}は いくつ ある?`), visual: shapeMix(counts), answer: counts[kind], suffix: 'こ', key: kind + Object.values(counts).join(),
      hints: [R(kind === 'triangle' ? 'かどが 3つの かたち だよ' : kind === 'square' ? 'かどが 4つの かたち だよ' : 'かどが ない かたち だよ'), R(`${name}だけ ゆびで おさえて かぞえよう`)] });
  } },
];

// ---------- 単元15: 100(120)までの かず・ずを つかって かんがえよう ----------
const U15 = [
  { w: 2, f() {
    const t = ri(2, 9), o = ri(0, 9);
    return inputP({ text: R(`10の たばが ${t}つと、バラが ${o}{本|ほん}。ぜんぶで なんぼん?`), visual: tensOnes(t, o), answer: t * 10 + o, suffix: 'ほん', key: `b${t}${o}`,
      hints: [R(`10が ${t}つで ${t * 10}`), R(`${t * 10}と ${o}で …`)] });
  } },
  { w: 2, f() {
    const n = ri(21, 99), tens = Math.random() < .5;
    return inputP({ text: R(`${n}の ${tens ? '10の くらい' : '1の くらい'}の すうじは?`), answer: tens ? Math.floor(n / 10) : n % 10, key: `p${n}${tens}`,
      hints: [R('{左|ひだり}が 10の くらい、{右|みぎ}が 1の くらい'), tensOnes(Math.floor(n / 10), n % 10)] });
  } },
  { w: 2, f() {
    const r0 = ri(0, 7), c0 = ri(0, 5), rows = 3, cols = 5;
    const blank = (r0 + ri(0, rows - 1)) * 10 + c0 + ri(0, cols - 1) + 1;
    return inputP({ text: R('100の ひょうの いちぶ だよ。?に はいる かずは?'), visual: hundredWin(r0, c0, rows, cols, blank), answer: blank, key: 'h' + blank + r0 + c0,
      hints: [R('{右|みぎ}へ いくと 1 ふえる、{下|した}へ いくと 10 ふえる'), R('{左|ひだり}どなりの かずの つぎは?')] });
  } },
  { w: 2, f() {
    const r = Math.random();
    if (r < 0.4) { const s = ri(95, 112), seq = [s, s + 1, s + 2, s + 3, s + 4], bi = ri(1, 4);
      return inputP({ text: R('?に はいる かずは?'), visual: numBoxes(seq, bi), answer: seq[bi], key: 'q' + s + bi, hints: [R('1つずつ ふえて いるよ'), R('99の つぎは 100、100の つぎは 101')] }); }
    const n = ri(60, 110), d = pick([1, 2, 5, 10]), up = Math.random() < .6 || n - d < 50;
    return inputP({ text: R(up ? `${n}より ${d} {大|おお}きい かずは?` : `${n}より ${d} {小|ちい}さい かずは?`), answer: up ? n + d : n - d, key: 'u' + n + d + up,
      hints: [R(d === 10 ? '10の くらいが 1 かわるよ' : '1の くらいを みよう'), R(up ? `${n} + ${d}` : `${n} − ${d}`)] });
  } },
  { w: 1, f() {
    const a = ri(40, 120); let b; do { b = ri(40, 120); } while (b === a || Math.abs(a - b) > 30);
    const big = Math.random() < .6, ok = big ? Math.max(a, b) : Math.min(a, b);
    return choiceP({ text: R(big ? '{大|おお}きい ほうの かずを えらぼう' : '{小|ちい}さい ほうの かずを えらぼう'), key: `g${a}-${b}${big}`,
      hints: [R('まず けたの かずと、いちばん {左|ひだり}の すうじを くらべよう'), R('おなじなら つぎの すうじを くらべよう')] }, String(ok), [String(ok === a ? b : a)], 'big');
  } },
  { w: 3, f() {
    const r = Math.random();
    if (r < 0.3) { const a = ri(1, 8), b = ri(1, 9 - a); return eqP([a * 10, b * 10], '+', { answer: (a + b) * 10, key: `t${a}+${b}`, hints: [R('10の たばで かんがえよう'), R(`${a} + ${b} = ${a + b} だから 10が ${a + b}こ`)] }); }
    if (r < 0.5) { const a = ri(3, 10), b = ri(1, a - 1); return eqP([a * 10, b * 10], '−', { answer: (a - b) * 10, key: `u${a}-${b}`, hints: [R('10の たばで かんがえよう'), R(`${a} − ${b} = ${a - b} だから 10が ${a - b}こ`)] }); }
    if (r < 0.65) { const t = ri(2, 9) * 10, o = ri(1, 9); return eqP([t, o], '+', { answer: t + o, key: `v${t}+${o}`, hints: [R(`${t}と ${o}で …`), tensOnes(t / 10, o)] }); }
    if (r < 0.85) { const a = ri(2, 9) * 10 + ri(1, 8), o = ri(1, 9 - a % 10); return eqP([a, o], '+', { answer: a + o, key: `w${a}+${o}`, hints: [R(`1の くらいだけ たそう: ${a % 10} + ${o}`), tensOnes(Math.floor(a / 10), a % 10)] }); }
    const a = ri(2, 9) * 10 + ri(2, 9), o = ri(1, a % 10); return eqP([a, o], '−', { answer: a - o, key: `x${a}-${o}`, hints: [R(`1の くらいだけ ひこう: ${a % 10} − ${o}`), tensOnes(Math.floor(a / 10), a % 10)] });
  } },
  { w: 3, f() {   // ずを つかって かんがえよう
    const k = pick(['before', 'total', 'after', 'more', 'less', 'other']);
    if (k === 'before') { const n = ri(3, 8);
      return inputP({ text: R(`{人|ひと}が ならんで いるよ。わたしの まえに ${n}{人|にん} いるよ。わたしは まえから なんばんめ?`), answer: n + 1, suffix: 'ばんめ', key: 'a' + n,
        hints: [lineDots(n + 1, n, 'まえ→'), R('まえの {人|ひと}と、わたし(●)を かぞえよう')] }); }
    if (k === 'total') { const a = ri(2, 7), b = ri(2, 6);
      return inputP({ text: R(`わたしは まえから ${a}ばんめ。わたしの うしろに ${b}{人|にん} いるよ。みんなで なんにん?`), answer: a + b, suffix: R('{人|にん}'), key: 'b' + a + b,
        hints: [lineDots(a + b, a - 1, 'まえ→'), R(`${a}ばんめまでで ${a}{人|にん}。それと うしろの ${b}{人|にん}`)] }); }
    if (k === 'after') { const n = ri(6, 10), a = ri(2, n - 2);
      return inputP({ text: R(`${n}{人|にん} ならんで いるよ。わたしは まえから ${a}ばんめ。わたしの うしろには なんにん?`), answer: n - a, suffix: R('{人|にん}'), key: 'c' + n + a,
        hints: [lineDots(n, a - 1, 'まえ→'), R(`まえから ${a}{人|にん}を のぞくと のこりは?`)] }); }
    const [A, B] = twoItems(), a = ri(4, 9), d = ri(2, 4);
    if (k === 'more') return inputP({ text: R(`${NM(A)}が ${a}こ。${NM(B)}は ${NM(A)}より ${d}こ おおいよ。${NM(B)}は いくつ?`), answer: a + d, suffix: 'こ', key: 'd' + a + d,
      hints: [R(`<div class="ldots">${'○'.repeat(a)}</div><div class="ldots">${'○'.repeat(a)}<span class="me">${'●'.repeat(d)}</span></div>`), R(`「おおい」から たしざん: ${a} + ${d}`)] });
    if (k === 'less') return inputP({ text: R(`${NM(A)}が ${a}こ。${NM(B)}は ${NM(A)}より ${d}こ すくないよ。${NM(B)}は いくつ?`), answer: a - d, suffix: 'こ', key: 'e' + a + d,
      hints: [R(`<div class="ldots">${'○'.repeat(a)}</div><div class="ldots">${'○'.repeat(a - d)}</div>`), R(`「すくない」から ひきざん: ${a} − ${d}`)] });
    const kids = ri(5, 9), got = ri(2, kids - 1);
    return inputP({ text: R(`こどもが ${kids}{人|にん} いるよ。おにぎりを 1{人|ひとり} 1こずつ くばるよ。おにぎりは ${got}こ。もらえない こどもは なんにん?`), answer: kids - got, suffix: R('{人|にん}'), key: 'f' + kids + got,
      hints: [R(`<div class="ldots">${'○'.repeat(kids)}</div><div class="ldots">${'●'.repeat(got)}</div>`), R(`${kids} − ${got} を かんがえよう`)] });
  } },
];

// ---------- 単元の いちらん(15こ。built=false は じゅんびちゅう) ----------
const UNITS = [
  { id: 'u01', name: 'なかまづくりと 10までの かず', goal: 'かずを かぞえたり、どちらが おおいか くらべたり しよう', enemies: ['koni_red', 'koni_blue', 'koni_yellow', 'koni_green', 'koni_pink', 'koni_purple'], gens: U01 },
  { id: 'u02', name: 'なんばんめ', goal: '「なんばんめ」と「いくつ」の ちがいを みきわめよう', enemies: ['karakasa', 'chouchin', 'ittan', 'bakezouri', 'zashikiwarashi'], gens: U02 },
  { id: 'u03', name: 'いくつと いくつ', goal: '10を つくる あいぼうを おぼえよう', enemies: ['kappa', 'hitotsume_kozou', 'nopperabou', 'tanuki', 'koni_pink'], gens: U03 },
  { id: 'u04', name: 'いろいろな かたち', goal: 'はこ・つつ・たまの かたちを みわけよう', enemies: ['nurikabe', 'aooni', 'midorioni', 'mokumokuren', 'chairooni'], gens: U04 },
  { id: 'u05', name: 'たしざん(1)', goal: '「あわせて」「ふえると」の たしざんを しよう', enemies: ['akaoni', 'kappa', 'karakasa', 'chairooni', 'koni_purple'], gens: U05 },
  { id: 'u06', name: 'ひきざん(1)', goal: '「のこりは」「ちがいは」の ひきざんを しよう', enemies: ['aooni', 'nekomata', 'nopperabou', 'shirooni', 'kitsune'], gens: U06 },
  { id: 'u07', name: 'かずを せいりしよう', goal: 'えグラフを よんで、おおい・すくないを くらべよう', enemies: ['yukionna', 'kappa', 'chouchin', 'ghost_hitodama', 'zashikiwarashi'], gens: U07 },
  { id: 'u08', name: '20までの かず', goal: '「10と いくつ」で 20までの かずを かんがえよう', enemies: ['nekomata', 'aooni', 'hitotsume_kozou', 'yukioni', 'karasutengu'], gens: U08 },
  { id: 'u09', name: 'とけい', goal: 'なんじ・なんじはん・なんじ なんぷんを よもう', enemies: ['nurarihyon', 'nopperabou', 'yukionna', 'ghost_yurei', 'chibidokuro'], gens: U09 },
  { id: 'u10', name: '3つの かずの けいさん', goal: '{左|ひだり}から じゅんに けいさん しよう', enemies: ['rokurokubi', 'chouchin', 'nopperabou', 'ghost_wraith', 'chibidokuro'], gens: U10 },
  { id: 'u11', name: 'くりあがりの ある たしざん', goal: 'さくらんぼで 10を つくって けいさん しよう', enemies: ['kurooni', 'murasakioni', 'hitotsume', 'kaminarioni', 'karasutengu'], gens: U11 },
  { id: 'u12', name: 'くりさがりの ある ひきざん', goal: '10から ひいて、のこりと あわせよう', enemies: ['nurarihyon', 'nekomata', 'kinoni', 'ghost_hitodama', 'yamioni'], gens: U12 },
  { id: 'u13', name: '{大|おお}きさくらべ', goal: 'ながさ・かさ・ひろさを くらべよう', enemies: ['kinoni', 'mitsume', 'honoo', 'kaminarioni', 'tanuki'], gens: U13 },
  { id: 'u14', name: 'かたちづくり', goal: 'いろいたや ぼうで かたちを つくろう', enemies: ['nurikabe', 'rokurokubi', 'honoo', 'kitsune', 'mokumokuren'], gens: U14 },
  { id: 'u15', name: '100までの かず', goal: '120までの かずと、ずを つかった おはなしの もんだい', enemies: ['mitsume', 'kinoni', 'nurarihyon', 'yamioni', 'shirooni', 'ghost_yurei'], gens: U15 },
];
UNITS.forEach((u, i) => { u.no = i + 1; u.built = !!u.gens; (u.gens || []).forEach((g, k) => { g.id = u.id + ':' + k; }); });

const BOOKS = [
  { id: 'b1', name: 'かずの しゅぎょう', units: [0, 1, 2], boss: 'koni_boss', bossHp: 3, bg: 1 },
  { id: 'b2', name: 'けいさんの しゅぎょう', units: [3, 4, 5], boss: 'aka_boss', bossHp: 3, bg: 2 },
  { id: 'b3', name: 'とけいと 20までの かず', units: [6, 7, 8], boss: 'daitengu', alt: ['umibouzu'], bossHp: 3, bg: 3 },
  { id: 'b4', name: 'さくらんぼ けいさん', units: [9, 10, 11], boss: 'gashadokuro', bossHp: 4, bg: 5 },
  { id: 'b5', name: 'さいごの しゅぎょう', units: [12, 13, 14], boss: 'enma', bossHp: 5, bg: 7 },
];

// おもみ(w)を みて 問題を 1つ つくる
function genFrom(gens) {
  const total = gens.reduce((s, g) => s + g.w, 0);
  let r = Math.random() * total;
  let pickG = gens[gens.length - 1];
  for (const g of gens) { if ((r -= g.w) < 0) { pickG = g; break; } }
  const p = pickG.f();
  p.gid = pickG.id;   // どの しゅるいの 問題か(にがての きろく用)
  return p;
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
