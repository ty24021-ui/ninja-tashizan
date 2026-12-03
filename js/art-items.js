'use strict';
// ===== 忍者・手裏剣・巻物など =====
const NINJA_SVG = `<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">
  <rect x="22" y="70" width="56" height="44" rx="14" fill="#2b2f5c" stroke="#120e2c" stroke-width="3"/>
  <rect x="22" y="84" width="56" height="8" fill="#ff6b4a"/>
  <circle cx="50" cy="44" r="34" fill="#2b2f5c" stroke="#120e2c" stroke-width="3"/>
  <rect x="18" y="34" width="64" height="22" rx="11" fill="#ffe0bd"/>
  <ellipse cx="38" cy="45" rx="5" ry="6" fill="#120e2c"/><ellipse cx="62" cy="45" rx="5" ry="6" fill="#120e2c"/>
  <circle cx="40" cy="43" r="1.8" fill="#fff"/><circle cx="64" cy="43" r="1.8" fill="#fff"/>
  <path d="M16 26 Q50 12 84 26" stroke="#ff6b4a" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M82 24 L96 14 M82 26 L98 28" stroke="#ff6b4a" stroke-width="5" stroke-linecap="round"/></svg>`;
const SHURIKEN_SVG = `<svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg">
  <path d="M25 2 L30 20 L48 25 L30 30 L25 48 L20 30 L2 25 L20 20 Z" fill="#cfd6e6" stroke="#4a5070" stroke-width="2"/>
  <circle cx="25" cy="25" r="5" fill="#4a5070"/></svg>`;
function scrollSVG(filled, gold) {
  if (!filled) {
    return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="10" width="28" height="20" rx="4" fill="none" stroke="rgba(255,255,255,0.35)" stroke-width="2.5" stroke-dasharray="4 3"/></svg>`;
  }
  const c = gold ? ['#fff6c8', '#d4a017', '#8a6400', '#ffcc33'] : ['#fff3d1', '#c0392b', '#6e1f17', '#ff6b4a'];
  return `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="10" width="24" height="20" fill="${c[0]}" stroke="#8a5a2b" stroke-width="2"/>
    <rect x="3" y="8" width="7" height="24" rx="3.5" fill="${c[1]}" stroke="${c[2]}" stroke-width="2"/>
    <rect x="30" y="8" width="7" height="24" rx="3.5" fill="${c[1]}" stroke="${c[2]}" stroke-width="2"/>
    <circle cx="20" cy="20" r="5" fill="${c[3]}"/>${gold ? '<path d="M20 15 l1.5 3.5 3.8.3-2.9 2.4.9 3.7-3.3-2-3.3 2 .9-3.7-2.9-2.4 3.8-.3z" fill="#fff"/>' : ''}</svg>`;
}
const PIP_TODO = `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="rgba(255,255,255,0.18)"/></svg>`;
const PIP_DONE = `<svg viewBox="0 0 24 24"><path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#ffcc33"/></svg>`;
const PIP_MISS = `<svg viewBox="0 0 24 24"><path d="M6 6 L18 18 M18 6 L6 18" stroke="#ff7a6a" stroke-width="4" stroke-linecap="round"/></svg>`;

// ===== かぞえる もの =====
const ITEMS = {
  apple: { name: 'りんご', verb: 'たべると', svg: `<svg viewBox="0 0 40 40"><path d="M20 9 Q18 4 15 3" stroke="#6d4c41" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="24" cy="7" rx="6" ry="3" fill="#43a047" transform="rotate(-25 24 7)"/><path d="M20 12 C10 6 3 14 5 24 C7 34 14 38 20 35 C26 38 33 34 35 24 C37 14 30 6 20 12Z" fill="#e53935" stroke="#8e1c1a" stroke-width="1.5"/><ellipse cx="12" cy="19" rx="3" ry="5" fill="#fff" opacity=".35"/></svg>` },
  mikan: { name: 'みかん', verb: 'たべると', svg: `<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="14" fill="#ff9800" stroke="#b35c00" stroke-width="1.5"/><circle cx="14" cy="18" r="1" fill="#e65100"/><circle cx="24" cy="26" r="1" fill="#e65100"/><circle cx="27" cy="17" r="1" fill="#e65100"/><ellipse cx="13" cy="16" rx="3" ry="4" fill="#fff" opacity=".3"/><path d="M17 9 Q20 6 23 9 Q20 11 17 9Z" fill="#43a047"/></svg>` },
  ichigo: { name: 'いちご', verb: 'たべると', svg: `<svg viewBox="0 0 40 40"><path d="M20 37 C7 27 5 15 11 11 Q20 7 29 11 C35 15 33 27 20 37Z" fill="#e53950" stroke="#8e1c2a" stroke-width="1.5"/>${[[14, 17], [20, 15], [26, 17], [16, 24], [24, 24], [20, 30], [12, 21], [28, 21]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.4" fill="#ffe082"/>`).join('')}<path d="M10 11 L15 6 L18 10 L20 4 L22 10 L25 6 L30 11 Q20 14 10 11Z" fill="#43a047"/></svg>` },
  onigiri: { name: 'おにぎり', verb: 'たべると', svg: `<svg viewBox="0 0 40 40"><path d="M20 4 Q24 4 34 25 Q38 35 30 36 H10 Q2 35 6 25 Q16 4 20 4Z" fill="#fff" stroke="#9e9e9e" stroke-width="1.5"/><rect x="13" y="24" width="14" height="12" rx="1" fill="#263238"/></svg>` },
  shuriken: { name: 'しゅりけん', verb: 'なげると', svg: `<svg viewBox="0 0 40 40"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#cfd6e6" stroke="#4a5070" stroke-width="1.5"/><circle cx="20" cy="20" r="4" fill="#4a5070"/></svg>` },
  donguri: { name: 'どんぐり', verb: 'あげると', svg: `<svg viewBox="0 0 40 40"><path d="M10 18 Q10 38 20 38 Q30 38 30 18Z" fill="#b0652b" stroke="#6d3a12" stroke-width="1.5"/><ellipse cx="15" cy="25" rx="2" ry="5" fill="#fff" opacity=".25"/><path d="M8 18 Q8 8 20 8 Q32 8 32 18Z" fill="#8d6e3a" stroke="#5a4420" stroke-width="1.5"/><path d="M12 13 l3 3 l3 -3 l3 3 l3 -3 l3 3" stroke="#5a4420" stroke-width="1" fill="none"/><path d="M20 8 V3" stroke="#5a4420" stroke-width="2.5" stroke-linecap="round"/></svg>` },
};
const ITEM_IDS = Object.keys(ITEMS);
const EAT_IDS = ['apple', 'mikan', 'ichigo', 'onigiri'];
const icon = (id) => ITEMS[id].svg;

// もの を ならべる(per こずつ で おりかえし)。fade: うしろから いくつ うすくするか
function itemsGrid(id, n, opt = {}) {
  const per = opt.per || 5, fade = opt.fade || 0, glowFrom = opt.glowFrom ?? 99;
  let h = '';
  for (let i = 0; i < n; i++) {
    const cls = (i >= n - fade ? ' gone' : '') + (i >= glowFrom ? ' glow' : '');
    h += `<div class="it${cls}">${icon(id)}</div>`;
  }
  const plate = opt.plate ? ' plate' : '';
  return `<div class="items${plate}" style="grid-template-columns:repeat(${Math.max(1, Math.min(n, per))},34px)">${h}</div>`;
}
// 2つの グループを + で ならべる
function groupsPlus(a, na, b, nb) {
  return `<div class="groups">${itemsGrid(a, na)}<span class="gplus">+</span>${itemsGrid(b, nb)}</div>`;
}
// 1つずつ むすんで くらべる(上の れつ と 下の れつ)
function matchRows(a, na, b, nb) {
  const n = Math.max(na, nb);
  let top = '', bot = '';
  for (let i = 0; i < n; i++) {
    top += `<div class="mc${i < na ? '' : ' empty'}${i >= nb && i < na ? ' extra' : ''}">${i < na ? icon(a) : ''}</div>`;
    bot += `<div class="mc${i < nb ? '' : ' empty'}${i >= na && i < nb ? ' extra' : ''}">${i < nb ? icon(b) : ''}</div>`;
  }
  return `<div class="match" style="grid-template-columns:repeat(${n},30px)">${top}${bot}</div>`;
}
// 10マスの はこ(filled こ ぬる。total マス)
function tenFrame(filled, opt = {}) {
  const total = opt.total || 10, colorB = opt.colorBFrom ?? 99;
  let h = '';
  for (let i = 0; i < 10; i++) {
    if (i >= total) { h += '<div class="tf off"></div>'; continue; }
    h += `<div class="tf">${i < filled ? `<div class="tfd${i >= colorB ? ' b' : ''}${opt.cross && i >= filled - opt.cross ? ' x' : ''}"></div>` : ''}</div>`;
  }
  return `<div class="tenframe${opt.small ? ' small' : ''}">${h}</div>`;
}
// さくらんぼの図(top が上、left・right が下)。null は ?
function cherry(top, left, right) {
  const v = (x) => x === null ? '<tspan fill="#ffcc33">?</tspan>' : x;
  const c = (x) => x === null ? 'q' : '';
  return `<svg class="cherry" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg">
    <path d="M80 42 L40 82 M80 42 L120 82" stroke="#8ad06a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="80" cy="30" r="24" class="cc ${c(top)}"/><text x="80" y="40" class="ct">${v(top)}</text>
    <circle cx="40" cy="90" r="24" class="cc ${c(left)}"/><text x="40" y="100" class="ct">${v(left)}</text>
    <circle cx="120" cy="90" r="24" class="cc ${c(right)}"/><text x="120" y="100" class="ct">${v(right)}</text></svg>`;
}
// かずの ならび(blank の ところを ?)
function numBoxes(seq, blank) {
  return `<div class="numboxes">${seq.map((n, i) => `<div class="nb${i === blank ? ' q' : ''}">${i === blank ? '?' : n}</div>`).join('')}</div>`;
}
// 10と バラで あらわす ヒント(10は ぼう、のこりは ●)
function dotsHint(nums) {
  const cls = ['a', 'b', 'c'];
  const g = (n, c) => {
    const tens = Math.floor(n / 10), ones = n % 10;
    let h = '';
    for (let i = 0; i < tens; i++) h += `<div class="ten ${c}">10</div>`;
    if (ones) {
      let d = '';
      for (let i = 0; i < ones; i++) d += `<div class="dot ${c}"></div>`;
      h += `<div class="dot-group" style="grid-template-columns:repeat(${Math.min(ones, 5)},14px)">${d}</div>`;
    }
    if (!n) h = '<div class="zero">0</div>';
    return `<div class="hint-num">${h}</div>`;
  };
  return `<div class="dots">${nums.map((n, i) => g(n, cls[i])).join('<span class="plus">+</span>')}</div>`;
}
// おばけの ならび(なんばんめ)。marks: しるしを つける ばんごう
function lineup(ids, opt = {}) {
  const v = opt.vertical;
  const ends = v ? ['{上|うえ}', '{下|した}'] : opt.fb ? ['まえ', 'うしろ'] : ['{左|ひだり}', '{右|みぎ}'];
  const items = ids.map((id, i) => `<button class="lu${opt.mark === i ? ' mark' : ''}" data-i="${i}">${oniSVG(id, 'normal')}</button>`).join('');
  const flag = opt.fb ? '<span class="flag">🚩</span>' : '';
  return `<div class="lineup${v ? ' vert' : ''}"><div class="lu-end">${flag}${R(ends[0])}</div><div class="lu-row">${items}</div><div class="lu-end">${R(ends[1])}</div></div>`;
}

// ===== かたち(立体と 平面) =====
let sgid = 0;
function box3d(c, opt = {}) {
  const top = shade(c, 0.35), side = shade(c, -0.3);
  const w = opt.cube ? 36 : 46, hgt = opt.cube ? 36 : 30, d = 14;
  const x = 40 - (w + d) / 2, y = 44 - (hgt - d) / 2;
  let extra = '';
  if (opt.dice) {
    const cx = x + w / 2, cy = y + hgt / 2;
    extra = [[-10, -10], [10, -10], [0, 0], [-10, 10], [10, 10]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="3" fill="#c62828"/>`).join('')
      + `<circle cx="${x + w + d / 2}" cy="${y - d / 2 + hgt / 2}" r="2.4" fill="#333" opacity=".7"/>`;
  }
  if (opt.tissue) extra = `<path d="M${x + 14} ${y - 6} Q${x + 26} ${y - 22} ${x + 34} ${y - 7}" fill="#fff" stroke="#bbb"/><path d="M${x + 12} ${y - 6} L${x + 36} ${y - 6}" stroke="#333" stroke-width="2"/>`;
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <path d="M${x} ${y} L${x + d} ${y - d} L${x + w + d} ${y - d} L${x + w} ${y}Z" fill="${top}" stroke="#222" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M${x + w} ${y} L${x + w + d} ${y - d} L${x + w + d} ${y + hgt - d} L${x + w} ${y + hgt}Z" fill="${side}" stroke="#222" stroke-width="1.5" stroke-linejoin="round"/>
    <rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="${c}" stroke="#222" stroke-width="1.5"/>${extra}</svg>`;
}
function cylinder3d(c, opt = {}) {
  const n = ++sgid, lt = shade(c, 0.4), dk = shade(c, -0.35);
  const label = opt.can ? `<rect x="22" y="34" width="36" height="18" fill="#fff" opacity=".85"/><text x="40" y="47" font-size="10" text-anchor="middle" fill="${dk}" font-weight="700">JUICE</text>` : '';
  const hole = opt.roll ? `<ellipse cx="40" cy="20" rx="7" ry="3" fill="#8a7a60"/>` : '';
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cy${n}" x1="0" x2="1"><stop offset="0" stop-color="${dk}"/><stop offset=".35" stop-color="${lt}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs>
    <path d="M22 20 V62 A18 7 0 0 0 58 62 V20" fill="url(#cy${n})" stroke="#222" stroke-width="1.5"/>${label}
    <ellipse cx="40" cy="20" rx="18" ry="7" fill="${lt}" stroke="#222" stroke-width="1.5"/>${hole}</svg>`;
}
function sphere3d(c, opt = {}) {
  const n = ++sgid;
  const stripes = opt.ball ? `<path d="M40 14 Q22 40 40 66" stroke="#1e88e5" stroke-width="8" fill="none" opacity=".85"/><path d="M40 14 Q58 40 40 66" stroke="#fdd835" stroke-width="8" fill="none" opacity=".85"/>` : '';
  const leaf = opt.mikan ? `<path d="M36 15 Q40 10 44 15 Q40 18 36 15Z" fill="#43a047"/>` : '';
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="sp${n}" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="${shade(c, 0.6)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.45)}"/></radialGradient></defs>
    <ellipse cx="40" cy="70" rx="20" ry="4" fill="rgba(0,0,0,.25)"/>
    <circle cx="40" cy="40" r="26" fill="url(#sp${n})" stroke="#222" stroke-width="1.5"/>${stripes}<circle cx="40" cy="40" r="26" fill="none" stroke="#222" stroke-width="1.5"/>${leaf}</svg>`;
}
function prism3d(c) {
  const side = shade(c, -0.3), top = shade(c, 0.3);
  return `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg">
    <path d="M34 22 L48 12 L70 52 L56 62Z" fill="${top}" stroke="#222" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M12 62 L34 22 L56 62Z" fill="${c}" stroke="#222" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M56 62 L70 52" stroke="#222" stroke-width="1.5"/></svg>`;
}
const SOLIDS = {
  box: () => box3d('#e0a050'), cylinder: () => cylinder3d('#6aa8e8'), sphere: () => sphere3d('#e86a6a'),
};
// みのまわりの もの: kind=なかま、face=うつした かたち
const OBJECTS = {
  ball:   { name: 'ボール', kind: 'sphere', svg: () => sphere3d('#ffffff', { ball: true }) },
  mikan:  { name: 'みかん', kind: 'sphere', svg: () => sphere3d('#ff9800', { mikan: true }) },
  can:    { name: 'かんジュース', kind: 'cylinder', face: 'circle', svg: () => cylinder3d('#e53935', { can: true }) },
  roll:   { name: 'トイレットペーパー', kind: 'cylinder', face: 'circle', svg: () => cylinder3d('#f5f5f5', { roll: true }) },
  tissue: { name: 'ティッシュの はこ', kind: 'box', face: 'rect', svg: () => box3d('#64b5f6', { tissue: true }) },
  dice:   { name: 'さいころ', kind: 'box', face: 'square', svg: () => box3d('#fafafa', { cube: true, dice: true }) },
  block:  { name: 'つみき', kind: 'box', face: 'rect', svg: () => box3d('#d7a86e') },
  tri:    { name: 'さんかくの つみき', kind: 'other', face: 'triangle', svg: () => prism3d('#81c784') },
};
const FLATS = {
  circle:   `<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="28" fill="#ffd54f" stroke="#222" stroke-width="2"/></svg>`,
  triangle: `<svg viewBox="0 0 80 80"><path d="M40 10 L70 66 L10 66Z" fill="#81c784" stroke="#222" stroke-width="2" stroke-linejoin="round"/></svg>`,
  square:   `<svg viewBox="0 0 80 80"><rect x="14" y="14" width="52" height="52" fill="#64b5f6" stroke="#222" stroke-width="2"/></svg>`,
  rect:     `<svg viewBox="0 0 80 80"><rect x="8" y="22" width="64" height="36" fill="#64b5f6" stroke="#222" stroke-width="2"/></svg>`,
};
const KIND_NAME = { box: 'はこの かたち', cylinder: 'つつの かたち', sphere: 'たまの かたち' };
const FLAT_NAME = { circle: 'まる', triangle: 'さんかく', square: 'しかく', rect: 'しかく' };

// ===== まき3: えグラフ・ばらばらの え・かずのせん・とけい =====
// えグラフ: rows=[{id, n}](したから つみあげる)
function picGraph(rows) {
  const max = Math.max(...rows.map(r => r.n), 1);
  return `<div class="pgraph">${rows.map(r => {
    let ic = '';
    for (let i = 0; i < r.n; i++) ic += `<div class="pg-it">${icon(r.id)}</div>`;
    return `<div class="pg-col"><div class="pg-stack" style="height:${max * 25}px">${ic}</div><div class="pg-label">${ITEMS[r.id].name}</div></div>`;
  }).join('')}</div>`;
}
// ばらばらに ちらばった え(せいりする まえ)
function scatter(rows) {
  const cells = shuffle(Array.from({ length: 45 }, (_, i) => i));   // 9よこ × 5たて の ばしょ
  let k = 0, h = '';
  for (const r of rows) for (let i = 0; i < r.n; i++) {
    const c = cells[k++], x = (c % 9) * 34 + ri(0, 6), y = Math.floor(c / 9) * 30 + ri(0, 4);
    h += `<div class="sc-it" style="left:${x}px;top:${y}px;transform:rotate(${ri(-20, 20)}deg)">${icon(r.id)}</div>`;
  }
  return `<div class="scatter">${h}</div>`;
}
// 10マスの はこ 2つ(11〜20 を あらわす)
function doubleTen(n) {
  return `<div class="dten">${tenFrame(Math.min(n, 10), { small: true })}${tenFrame(Math.max(0, n - 10), { small: true })}</div>`;
}
// かずの せん(min〜max)。mark の めもりに ↓
function numberLine(min, max, mark) {
  const W = 340, x0 = 14, step = (W - 2 * x0) / (max - min);
  let t = '';
  for (let v = min; v <= max; v++) {
    const x = x0 + (v - min) * step, big = v % 5 === 0;
    t += `<line x1="${x}" y1="${big ? 30 : 36}" x2="${x}" y2="50" stroke="#fff" stroke-width="${big ? 2.5 : 1.5}"/>`;
    if (big) t += `<text x="${x}" y="70" fill="#fff" font-size="15" font-weight="700" text-anchor="middle">${v}</text>`;
  }
  const mx = x0 + (mark - min) * step;
  return `<svg class="numline" viewBox="0 0 ${W} 76" xmlns="http://www.w3.org/2000/svg">
    <line x1="${x0 - 6}" y1="50" x2="${W - x0 + 6}" y2="50" stroke="#fff" stroke-width="3"/>${t}
    <path d="M${mx} 26 l-7 -12 h14z" fill="#ffcc33"/></svg>`;
}
// とけい(h じ m ふん)
function clockSVG(h, m, opt = {}) {
  let ticks = '';
  for (let i = 0; i < 60; i++) {
    const a = i * 6 * Math.PI / 180, big = i % 5 === 0, r1 = big ? 80 : 84;
    ticks += `<line x1="${100 + r1 * Math.sin(a)}" y1="${100 - r1 * Math.cos(a)}" x2="${100 + 89 * Math.sin(a)}" y2="${100 - 89 * Math.cos(a)}" stroke="#333" stroke-width="${big ? 2.6 : 1.2}"/>`;
  }
  let nums = '';
  for (let i = 1; i <= 12; i++) {
    const a = i * 30 * Math.PI / 180;
    nums += `<text x="${100 + 67 * Math.sin(a)}" y="${100 - 67 * Math.cos(a) + 7}" font-size="20" font-weight="800" fill="#222" text-anchor="middle">${i}</text>`;
  }
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  return `<svg class="clock" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="100" r="96" fill="#8a5a2a"/><circle cx="100" cy="100" r="90" fill="#fffdf5"/>${ticks}${nums}
    ${opt.hands === 'none' ? '' : `<line class="hh" x1="100" y1="100" x2="100" y2="48" stroke="#1d2a5a" stroke-width="9" stroke-linecap="round" transform="rotate(${opt.ha ?? ha} 100 100)"/>`}
    ${opt.hands === 'none' || opt.hands === 'hour' ? '' : `<line class="mh" x1="100" y1="100" x2="100" y2="20" stroke="#c62828" stroke-width="5" stroke-linecap="round" transform="rotate(${opt.ma ?? ma} 100 100)"/>`}
    <circle cx="100" cy="100" r="7" fill="#333"/></svg>`;
}

// ===== まき4: さくらんぼけいさんの ず・バス =====
// a op b の しきの した(under=0 は a、1 は b)に さくらんぼ。left/right が null なら ?
function sakuSVG(a, op, b, under, left, right) {
  const x = under === 0 ? 50 : 150;
  const v = (n) => n === null ? '<tspan fill="#ffcc33">?</tspan>' : n;
  const c = (n) => n === null ? 'q' : '';
  return `<svg class="saku" viewBox="0 0 200 136" xmlns="http://www.w3.org/2000/svg">
    <text x="50" y="42" class="st">${a}</text><text x="100" y="42" class="st op">${op}</text><text x="150" y="42" class="st">${b}</text>
    <path d="M${x} 52 L${x - 26} 92 M${x} 52 L${x + 26} 92" stroke="#8ad06a" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${x - 26}" cy="108" r="20" class="cc ${c(left)}"/><text x="${x - 26}" y="117" class="ct">${v(left)}</text>
    <circle cx="${x + 26}" cy="108" r="20" class="cc ${c(right)}"/><text x="${x + 26}" y="117" class="ct">${v(right)}</text></svg>`;
}
const BUS_SVG = `<svg viewBox="0 0 64 40" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="4" width="60" height="28" rx="6" fill="#f4b400" stroke="#6a4a00" stroke-width="2"/>
  <rect x="8" y="9" width="10" height="9" rx="2" fill="#bfe8ff"/><rect x="21" y="9" width="10" height="9" rx="2" fill="#bfe8ff"/><rect x="34" y="9" width="10" height="9" rx="2" fill="#bfe8ff"/><rect x="48" y="9" width="9" height="18" rx="2" fill="#8ab4dc"/>
  <circle cx="16" cy="33" r="5" fill="#333"/><circle cx="48" cy="33" r="5" fill="#333"/></svg>`;
// バスの のりおり: steps=[[+/−, かず], ...]
function busFlow(start, steps) {
  return `<div class="busflow"><div class="bf">${BUS_SVG}<b>${start}${R('{人|にん}')}</b></div>${steps.map(([s, n]) =>
    `<span class="arr">→</span><div class="bf ${s > 0 ? 'on' : 'off'}">${s > 0 ? 'のる' : 'おりる'}<b>${n}${R('{人|にん}')}</b></div>`).join('')}</div>`;
}

// ===== まき5: ながさ・かさ・ひろさ・いろいた・ぼう・100の ひょう =====
// テープ: tapes=[{len, off, color}](1めもり=u px)。grid=true で マスめを かく
function tapesSVG(tapes, grid) {
  const u = 24, W = 330, rowH = 44, H = tapes.length * rowH + 8;
  let g = '';
  if (grid) {
    const maxX = Math.max(...tapes.map(t => t.off + t.len));
    for (let r = 0; r < tapes.length; r++) for (let i = 0; i < maxX; i++)
      g += `<rect x="${10 + i * u}" y="${8 + r * rowH}" width="${u}" height="${u}" fill="none" stroke="rgba(255,255,255,.35)"/>`;
  }
  const t = tapes.map((tp, r) => `<rect x="${10 + tp.off * u}" y="${8 + r * rowH + 3}" width="${tp.len * u}" height="${u - 6}" rx="4" fill="${tp.color}" stroke="#222" stroke-width="1.5"/>
    <text x="4" y="${8 + r * rowH + 17}" fill="#fff" font-size="12" font-weight="700" text-anchor="end"></text>`).join('');
  return `<svg class="tapes" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${g}${t}</svg>`;
}
// おなじ いれものに 入った 水(level: 0〜10)
function glassesSVG(levels, labels) {
  return `<svg class="glasses" viewBox="0 0 ${levels.length * 100} 130" xmlns="http://www.w3.org/2000/svg">${levels.map((lv, i) => {
    const x = i * 100 + 22, top = 14, h = 90, wh = h * lv / 10;
    return `<rect x="${x}" y="${top + h - wh}" width="56" height="${wh}" fill="#64b5f6" opacity=".85"/>
      <path d="M${x} ${top} V${top + h} H${x + 56} V${top}" fill="none" stroke="#e8f4ff" stroke-width="3"/>
      <text x="${x + 28}" y="124" fill="#fff" font-size="15" font-weight="700" text-anchor="middle">${labels[i]}</text>`;
  }).join('')}</svg>`;
}
// コップ n はいぶん
function cupsRow(n) {
  const cup = `<svg viewBox="0 0 30 34"><path d="M4 4 L8 32 H22 L26 4Z" fill="#e8f4ff" stroke="#8ab4dc" stroke-width="1.5"/><path d="M6 12 L9 31 H21 L24 12Z" fill="#64b5f6"/></svg>`;
  return `<div class="cups">${Array.from({ length: n }, () => `<span>${cup}</span>`).join('')}</div>`;
}
// マスで できた かたち(cells=[[x,y]])
function gridShape(cells, color) {
  const u = 22, maxX = Math.max(...cells.map(c => c[0])) + 1, maxY = Math.max(...cells.map(c => c[1])) + 1;
  return `<svg class="gshape" viewBox="-2 -2 ${maxX * u + 4} ${maxY * u + 4}" width="${maxX * u + 4}" height="${maxY * u + 4}" xmlns="http://www.w3.org/2000/svg">${cells.map(([x, y]) =>
    `<rect x="${x * u}" y="${y * u}" width="${u}" height="${u}" fill="${color}" stroke="#222" stroke-width="1.5"/>`).join('')}</svg>`;
}
// つながった マスの かたちを つくる
function polyomino(n, w = 5, h = 4) {
  const set = new Set(['0,0']), cells = [[0, 0]];
  while (cells.length < n) {
    const [x, y] = pick(cells), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= w || ny >= h || set.has(nx + ',' + ny)) continue;
    set.add(nx + ',' + ny); cells.push([nx, ny]);
  }
  return cells;
}
// いろいた(さんかく)で できた かたち。tris=[[[x,y],[x,y],[x,y]], ...]
const TRI_SHAPES = {
  square:  { n: 2, tris: [[[0, 0], [1, 0], [0, 1]], [[1, 0], [1, 1], [0, 1]]] },
  bigtri:  { n: 2, tris: [[[0, 1], [1, 0], [1, 1]], [[1, 0], [2, 1], [1, 1]]] },
  para:    { n: 2, tris: [[[0, 1], [1, 0], [1, 1]], [[1, 0], [2, 0], [1, 1]]] },
  trap:    { n: 3, tris: [[[0, 1], [1, 0], [1, 1]], [[1, 0], [2, 1], [1, 1]], [[1, 0], [2, 0], [2, 1]]] },
  diamond: { n: 4, tris: [[[1, 0], [2, 1], [1, 1]], [[2, 1], [1, 2], [1, 1]], [[1, 2], [0, 1], [1, 1]], [[0, 1], [1, 0], [1, 1]]] },
  bigtri4: { n: 4, tris: [[[0, 0], [0, 1], [1, 1]], [[0, 1], [1, 1], [0, 2]], [[1, 1], [1, 2], [0, 2]], [[1, 1], [2, 2], [1, 2]]] },
  rect:    { n: 4, tris: [[[0, 0], [1, 0], [0, 1]], [[1, 0], [1, 1], [0, 1]], [[1, 0], [2, 0], [1, 1]], [[2, 0], [2, 1], [1, 1]]] },
  house:   { n: 6, tris: [[[0, 1], [1, 0], [1, 1]], [[1, 0], [2, 1], [1, 1]], [[0, 1], [1, 1], [0, 2]], [[1, 1], [1, 2], [0, 2]], [[1, 1], [2, 1], [1, 2]], [[2, 1], [2, 2], [1, 2]]] },
};
function triShapeSVG(key, colorful) {
  const s = TRI_SHAPES[key], u = 46;
  const xs = s.tris.flat().map(p => p[0]), ys = s.tris.flat().map(p => p[1]);
  const W = Math.max(...xs) * u, H = Math.max(...ys) * u;
  const cols = ['#ffb74d', '#4fc3f7', '#aed581', '#f06292', '#ba68c8', '#ffd54f'];
  return `<svg class="trishape" viewBox="-3 -3 ${W + 6} ${H + 6}" width="${W + 6}" height="${H + 6}" xmlns="http://www.w3.org/2000/svg">${s.tris.map((t, i) =>
    `<path d="M${t.map(p => p[0] * u + ' ' + p[1] * u).join(' L')}Z" fill="${colorful ? cols[i % 6] : '#ffb74d'}" stroke="#3a2a10" stroke-width="2.2" stroke-linejoin="round"/>`).join('')}</svg>`;
}
// ぼうで つくった かたち(segs=[[x1,y1,x2,y2]])
const STICK_SHAPES = {
  tri:     [[0, 1, 1, 1], [0, 1, 0.5, 0.13], [0.5, 0.13, 1, 1]],
  square:  [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]],
  two:     [[0, 0, 1, 0], [1, 0, 2, 0], [0, 1, 1, 1], [1, 1, 2, 1], [0, 0, 0, 1], [1, 0, 1, 1], [2, 0, 2, 1]],
  house:   [[0, 1, 1, 1], [1, 1, 1, 2], [1, 2, 0, 2], [0, 2, 0, 1], [0, 1, 0.5, 0.13], [0.5, 0.13, 1, 1]],
  rect:    [[0, 0, 1, 0], [1, 0, 2, 0], [2, 0, 2, 1], [2, 1, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]],
  tri2:    [[0, 1, 1, 1], [1, 1, 2, 1], [0, 1, 0.5, 0.13], [0.5, 0.13, 1, 1], [1, 1, 1.5, 0.13], [1.5, 0.13, 2, 1], [0.5, 0.13, 1.5, 0.13]],
  three:   [[0, 0, 1, 0], [1, 0, 2, 0], [2, 0, 3, 0], [0, 1, 1, 1], [1, 1, 2, 1], [2, 1, 3, 1], [0, 0, 0, 1], [1, 0, 1, 1], [2, 0, 2, 1], [3, 0, 3, 1]],
};
function sticksSVG(key) {
  const segs = STICK_SHAPES[key], u = 60;
  const W = Math.max(...segs.flatMap(s => [s[0], s[2]])) * u, H = Math.max(...segs.flatMap(s => [s[1], s[3]])) * u;
  return `<svg class="sticks" viewBox="-8 -8 ${W + 16} ${H + 16}" width="${W + 16}" height="${H + 16}" xmlns="http://www.w3.org/2000/svg">${segs.map(([a, b, c, d]) => {
    const x1 = a * u, y1 = b * u, x2 = c * u, y2 = d * u, dx = (x2 - x1) * 0.06, dy = (y2 - y1) * 0.06;
    return `<line x1="${x1 + dx}" y1="${y1 + dy}" x2="${x2 - dx}" y2="${y2 - dy}" stroke="#7a4a20" stroke-width="9" stroke-linecap="round"/>
      <line x1="${x1 + dx}" y1="${y1 + dy}" x2="${x2 - dx}" y2="${y2 - dy}" stroke="#e0b070" stroke-width="5" stroke-linecap="round"/>`;
  }).join('')}</svg>`;
}
// まる・さんかく・しかくが まざった え
function shapeMix(counts) {
  const kinds = shuffle(Object.entries(counts).flatMap(([k, n]) => Array(n).fill(k)));
  const cols = ['#ffb74d', '#4fc3f7', '#aed581', '#f06292', '#ffd54f'];
  const sh = (k, c) => k === 'circle' ? `<circle cx="16" cy="16" r="13" fill="${c}" stroke="#222" stroke-width="1.5"/>`
    : k === 'triangle' ? `<path d="M16 3 L29 28 H3Z" fill="${c}" stroke="#222" stroke-width="1.5" stroke-linejoin="round"/>`
    : `<rect x="4" y="4" width="24" height="24" fill="${c}" stroke="#222" stroke-width="1.5"/>`;
  return `<div class="shapemix">${kinds.map((k, i) => `<svg viewBox="0 0 32 32" style="transform:rotate(${ri(-25, 25)}deg)">${sh(k, cols[i % 5])}</svg>`).join('')}</div>`;
}
// 10の たば と バラ
function tensOnes(t, o) {
  const bundle = `<svg viewBox="0 0 22 60"><g stroke="#7a4a20" stroke-width="1">${Array.from({ length: 5 }, (_, i) => `<rect x="${1 + i * 4}" y="2" width="3.4" height="56" fill="#e0b070"/>`).join('')}</g><rect x="0" y="26" width="22" height="7" fill="#c62828"/></svg>`;
  const one = `<svg viewBox="0 0 6 60"><rect x="1" y="2" width="4" height="56" fill="#e0b070" stroke="#7a4a20" stroke-width="1"/></svg>`;
  return `<div class="tensones"><div class="bundles">${Array(t).fill(`<span class="bd">${bundle}</span>`).join('')}</div><div class="ones">${Array(o).fill(`<span class="on">${one}</span>`).join('')}</div></div>`;
}
// 100の ひょうの いちぶ(r0 ぎょうめ から rows ぎょう、c0 れつめ から cols れつ)
function hundredWin(r0, c0, rows, cols, blank) {
  let h = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const v = (r0 + r) * 10 + c0 + c + 1;
    h += `<div class="hc${v === blank ? ' q' : ''}">${v === blank ? '?' : v}</div>`;
  }
  return `<div class="hwin" style="grid-template-columns:repeat(${cols},44px)">${h}</div>`;
}
// ならびの ず(○ と ● わたし)
function lineDots(n, me, label) {
  return `<div class="ldots">${label ? `<span class="lf">${R(label)}</span>` : ''}${Array.from({ length: n }, (_, i) => `<span class="${i === me ? 'me' : ''}">${i === me ? '●' : '○'}</span>`).join('')}</div>`;
}
