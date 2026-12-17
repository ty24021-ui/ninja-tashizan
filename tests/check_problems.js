// =====================================================================
// 問題の 自動チェック(node tests/check_problems.js で うごく)
//   すべての 単元の 問題を たくさん つくって、こたえや えらぶボタンに
//   おかしな ところが ないかを しらべる。GitHub でも プッシュの たびに うごく。
// =====================================================================
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// 1) 問題の プログラムを よみこむ(画面は つかわない)
const ctx = vm.createContext({ console, Math, JSON, Object, Array, String, Number, Set, Map });
for (const f of ['util', 'art-oni', 'art-yokai', 'art-more', 'art-items', 'units']) vm.runInContext(read(`js/${f}.js`), ctx, { filename: f });
const R = (code) => vm.runInContext(code, ctx);

let errors = 0;
const fail = (msg) => { errors++; if (errors <= 20) console.log('NG:', msg); };

// 2) 問題の チェック
const units = R('UNITS'), N = 500;
for (const u of units) {
  if (!u.built) { fail(`${u.id} が じゅんびちゅう`); continue; }
  for (let k = 0; k < N; k++) {
    const p = R(`genFrom(UNITS[${u.no - 1}].gens)`);
    const views = p.steps ? p.steps.map(s => Object.assign({}, p, s)) : [p];
    for (const v of views) {
      const where = `${u.id} ${v.key}`;
      const txt = JSON.stringify(v);
      if (/undefined|NaN/.test(txt)) fail(`${where}: undefined/NaN が ある`);
      if (!v.key) fail(`${where}: key が ない`);
      if (!Array.isArray(v.hints) || v.hints.length < 2) fail(`${where}: ヒントが 2つ ない`);
      if (v.type === 'input' && !(Number.isInteger(v.answer) && v.answer >= 0 && v.answer <= 120)) fail(`${where}: こたえが 0〜120 の せいすう でない (${v.answer})`);
      if (v.type === 'choice') {
        if (!(v.answer >= 0 && v.answer < v.choices.length)) fail(`${where}: せいかいの ばんごうが おかしい`);
        if (new Set(v.choices).size !== v.choices.length) fail(`${where}: おなじ えらぶボタンが ある`);
      }
      if (v.type === 'tap1' && !Number.isInteger(v.answer)) fail(`${where}: tap1 の こたえ`);
      if (v.type === 'tapN' && !Array.isArray(v.answer)) fail(`${where}: tapN の こたえ`);
      if (v.type === 'clock' && !(v.clock && v.clock.h >= 1 && v.clock.h <= 12 && v.clock.m % 5 === 0)) fail(`${where}: とけいの もんだい`);
    }
    if (p.steps && p.steps[p.steps.length - 1].answer !== p.answer) fail(`${u.id} ${p.key}: ステップの さいごの こたえが ちがう`);
  }
}
// テストと ボスせんで つかう 問題(しゅぎょう専用を のぞく)が ある
for (const u of units) if (!u.gens.some(g => !g.train)) fail(`${u.id}: テスト用の 問題が ない`);
// 道場・おまけ
for (let i = 0; i < R('LEGACY.length'); i++) for (let k = 0; k < 200; k++) {
  const a = R(`genFrom(legacyGens(LEGACY[${i}])).answer`);
  if (!(a >= 0 && a <= 99)) fail(`L${i + 1}: こたえ ${a}`);
}
// 3) ファイルの つじつま: index.html と sw.js の バージョンが あっているか
const html = read('index.html'), sw = read('sw.js');
const vers = [...html.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
const swv = [...sw.matchAll(/\?v=(\d+)/g)].map(m => m[1]);
if (new Set(vers).size !== 1) fail(`index.html の ?v= が そろって いない (${[...new Set(vers)]})`);
if (new Set(swv).size !== 1 || swv[0] !== vers[0]) fail(`sw.js の ?v=${swv[0]} と index.html の ?v=${vers[0]} が ちがう`);
for (const m of html.matchAll(/(?:src|href)="([^"?#:]+)(?:\?[^"]*)?"/g)) if (!fs.existsSync(path.join(root, m[1]))) fail(`index.html が よむ ${m[1]} が ない`);
// 5) ドット絵の一覧(js/sprites.js)と ファイルが あっているか
vm.runInContext(read('js/sprites.js'), ctx, { filename: 'sprites' });
vm.runInContext(read('js/art-sprites.js'), ctx, { filename: 'art-sprites' });
{
  const S = R('SPRITES'), ids = R('ONI_ORDER');
  for (const id in S.e) {
    if (!ids.includes(id)) fail(`sprites.js に しらない敵 ${id}`);
    for (const f of S.e[id]) if (!fs.existsSync(path.join(root, `assets/sprites/${id}-${f}.png`))) fail(`assets/sprites/${id}-${f}.png が ない`);
  }
  for (const f of S.n) if (!fs.existsSync(path.join(root, `assets/sprites/ninja-${f}.png`))) fail(`ninja-${f}.png が ない`);
  for (const b of S.bg) if (!fs.existsSync(path.join(root, `assets/bg/bg${b}.png`))) fail(`bg${b}.png が ない`);
  for (const id of ids) for (const f of ['normal', 'laugh', 'oops']) { const h = R(`oniSVG(${JSON.stringify(id)}, ${JSON.stringify(f)})`); if (!/^<(svg|img)/.test(h)) fail(`oniSVG(${id}) が 絵を かえさない`); }
}

// 4) どの ファイルも 文法エラーが ない
for (const f of ['js/app.js', 'sw.js', 'js/sprites.js', 'js/art-sprites.js']) { try { new vm.Script(read(f)); } catch (e) { fail(`${f}: ${e.message}`); } }

console.log(errors ? `\n× ${errors}こ もんだいが ありました` : `○ すべて OK(${units.length}単元 × ${N}もん などを チェック)`);
process.exit(errors ? 1 : 0);
