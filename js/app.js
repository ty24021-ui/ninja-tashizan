'use strict';
// =====================================================================
// ゲームの しくみ(画面・たたかい・きろく・せってい)
// =====================================================================
(() => {
  const $ = (id) => document.getElementById(id);

  // ===== きろく(ブラウザの localStorage に ほぞん) =====
  // u: 単元ごとの {s: 巻物の数, p: 免許皆伝に 合格したか}
  // b: 巻の ボスを たおしたか  L: 道場の クリア回数  z: ずかん  m: 音  ul: 設定で 開けた 単元
  const SAVE_KEY = 'ninja-tashizan-v1';
  // d: ひにちごとの クリア回数  g: 1日の めやす(0=なし)  lk: めやすで とめる  bk: さいごに ひかえを とった日
  const freshSave = () => ({ v: 3, u: {}, b: {}, L: {}, z: {}, c: 0, m: true, ul: 1, s: {}, d: {}, g: 3, lk: false, bk: '' });
  function normalize(d) {
    const s = freshSave();
    if (!d || typeof d !== 'object') return s;
    if (typeof d.sound === 'boolean') s.m = d.sound;
    if (typeof d.m === 'boolean') s.m = d.m;
    if (typeof d.m === 'number') s.m = d.m !== 0;
    const z = d.z || d.zukan;
    if (z && typeof z === 'object') for (const id of ONI_ORDER) if (z[id] > 0) s.z[id] = z[id] | 0;
    const c = d.c ?? d.totalClears;
    if (typeof c === 'number') s.c = Math.max(0, c | 0);
    if (d.v === 3) {   // 新しい形の きろくだけ すすみぐあいを つかう(前の形は 巻物リセット)
      for (const u of UNITS) {
        const x = d.u && d.u[u.id];
        if (x) s.u[u.id] = { s: Math.max(0, Math.min(3, x.s | 0)), p: !!x.p };
      }
      for (const b of BOOKS) if (d.b && d.b[b.id]) s.b[b.id] = true;
      for (const l of LEGACY) if (d.L && d.L[l.id] > 0) s.L[l.id] = d.L[l.id] | 0;
      if (typeof d.ul === 'number') s.ul = Math.max(1, Math.min(UNITS.length, d.ul | 0));
      if (d.d && typeof d.d === 'object') {
        const keys = Object.keys(d.d).filter(k => /^\d{4}-\d\d-\d\d$/.test(k)).sort().slice(-400);
        for (const k of keys) s.d[k] = Math.max(0, d.d[k] | 0);
      }
      if ([0, 3, 5, 10].includes(d.g)) s.g = d.g;
      s.lk = !!d.lk;
      if (typeof d.bk === 'string' && /^\d{4}-\d\d-\d\d$/.test(d.bk)) s.bk = d.bk;
      if (d.s && typeof d.s === 'object') for (const [k, r] of Object.entries(d.s)) {
        if (/^u\d\d:\d+$/.test(k) && Array.isArray(r)) s.s[k] = [r[0] | 0, r[1] | 0, String(r[2] || '').replace(/[^01]/g, '').slice(-5)];
      }
    }
    return s;
  }
  let save;
  try { save = normalize(JSON.parse(localStorage.getItem(SAVE_KEY))); } catch (e) { save = freshSave(); }
  const writeSave = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };
  // ===== ひにち =====
  const dayKey = (dt = new Date()) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  const today = () => save.d[dayKey()] || 0;
  const daysSince = (key) => key ? Math.floor((new Date(dayKey()) - new Date(key)) / 86400000) : 9999;
  function streak() {   // れんぞくで しゅぎょうした 日数(きょう まだなら きのうまで)
    let n = 0; const dt = new Date();
    if (!save.d[dayKey(dt)]) dt.setDate(dt.getDate() - 1);
    while (save.d[dayKey(dt)]) { n++; dt.setDate(dt.getDate() - 1); }
    return n;
  }
  const goalDone = () => save.g > 0 && today() >= save.g;

  // ===== きろくを まもる(ブラウザに「けさないで」と おねがい) =====
  let persisted = null;
  try {
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persisted().then(p => p ? true : navigator.storage.persist()).then(p => { persisted = !!p; }).catch(() => { persisted = false; });
    }
  } catch (e) {}

  const uRec = (u) => save.u[u.id] || (save.u[u.id] = { s: 0, p: false });

  const unitOpen = (i) => UNITS[i].built && (i === 0 || i < save.ul || uRec(UNITS[i - 1]).p);
  const bookOpen = (b) => b.units.every(i => UNITS[i].built && uRec(UNITS[i]).p);
  const bookOf = (i) => BOOKS.find(b => b.units.includes(i));

  // ===== にがての きろく =====
  // さいきん 5かいの けっか(1=1かいで せいかい、0=まちがえた)の 0の かずが「にがてど」
  const weakness = (gid) => { const r = save.s[gid]; return r ? (r[2].match(/0/g) || []).length : 0; };
  function record(p, ok) {
    if (!p || !p.gid || !/^u\d\d:/.test(p.gid)) return;
    const r = save.s[p.gid] || (save.s[p.gid] = [0, 0, '']);
    r[0]++; if (ok) r[1]++; r[2] = (r[2] + (ok ? '1' : '0')).slice(-5);
    writeSave();
  }
  function weakGens() {
    const out = [];
    UNITS.forEach((u, ui) => { if (u.built && unitOpen(ui)) u.gens.forEach(g => { const z = weakness(g.id); if (z > 0) out.push({ g, ui, z }); }); });
    return out.sort((a, b) => b.z - a.z);
  }
  const strip = (h) => String(h || '').replace(/<rt>[^<]*<\/rt>/g, '').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  function sampleText(g) {
    const p = g.f(), q = p.steps ? Object.assign({}, p, p.steps[0]) : p;
    const t = strip(q.text) || (q.eq ? q.eq.join(' ') : '');
    return t.length > 34 ? t.slice(0, 33) + '…' : t;
  }

  // 引き継ぎコード: NT3- と きろくを Base64(英数字)に したもの
  const exportCode = () => 'NT3-' + btoa(JSON.stringify(save));
  function importCode(text) {
    const t = (text || '').replace(/\s+/g, '');
    const m = t.match(/^NT([23])-(.+)$/);
    if (!m) throw new Error('prefix');
    const d = JSON.parse(atob(m[2]));
    return normalize(m[1] === '3' ? d : { z: d.z, c: d.c, m: d.m });
  }

  // ===== 効果音(Web Audio で その場で つくる) =====
  let actx = null;
  function audio() {
    if (!save.m) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { return null; }
    return actx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.25, delay = 0, slideTo = null) {
    const ctx = audio(); if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function whoosh(delay = 0, dur = 0.3) {
    const ctx = audio(); if (!ctx) return;
    const t = ctx.currentTime + delay, len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2;
    f.frequency.setValueAtTime(800, t); f.frequency.exponentialRampToValueAtTime(4000, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(ctx.destination); src.start(t);
  }
  const sfx = {
    tap: () => tone(700, 0.06, 'sine', 0.15),
    del: () => tone(400, 0.07, 'sine', 0.12),
    throw: () => whoosh(0, 0.32),
    hit: () => { tone(520, 0.25, 'square', 0.08, 0, 140); tone(1046, 0.12, 'sine', 0.2, 0.05); },
    correct: () => [1046, 1318, 1568].forEach((f, i) => tone(f, 0.18, 'triangle', 0.22, 0.35 + i * 0.08)),
    wrong: () => { tone(330, 0.18, 'triangle', 0.25, 0, 300); tone(247, 0.3, 'triangle', 0.25, 0.18, 200); },
    clear: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i === 3 ? 0.6 : 0.16, 'triangle', 0.25, i * 0.14)),
    scroll: () => [1568, 2093].forEach((f, i) => tone(f, 0.25, 'sine', 0.18, 0.75 + i * 0.1)),
    button: () => tone(880, 0.08, 'triangle', 0.15),
    boss: () => { [0, 0.25, 0.5].forEach(d => tone(90, 0.22, 'square', 0.18, d, 60)); tone(110, 0.7, 'sawtooth', 0.12, 0.8, 70); },
    bossHit: () => { tone(160, 0.3, 'square', 0.15, 0, 60); tone(880, 0.1, 'sine', 0.15, 0.02); },
    bossDown: () => { tone(300, 0.5, 'sawtooth', 0.12, 0, 60); [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.2, 'triangle', 0.22, 0.45 + i * 0.1)); },
    pass: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i === 5 ? 0.8 : 0.15, 'triangle', 0.25, i * 0.12)),
    fail: () => [392, 349, 330].forEach((f, i) => tone(f, 0.25, 'triangle', 0.2, i * 0.2)),
  };

  // ===== 画面の 道具 =====
  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); window.scrollTo(0, 0); }
  const setBg = (n) => { document.body.className = 'bg' + n; };
  function toast(text) {
    const t = $('toast'); t.textContent = text; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1800);
  }
  let modalAction = null;
  function openModal(text, onYes) {
    modalAction = onYes;
    $('modalText').innerHTML = R(text);
    $('modalYes').style.display = onYes ? '' : 'none';
    $('modalNo').textContent = onYes ? 'やめる' : 'わかった';
    $('modal').classList.add('show');
  }
  $('modalNo').addEventListener('click', () => $('modal').classList.remove('show'));
  $('modalYes').addEventListener('click', () => { $('modal').classList.remove('show'); if (modalAction) modalAction(); });

  (function makeSky() {
    const sky = $('sky');
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('div'); s.className = 'star';
      s.style.left = Math.random() * 100 + '%'; s.style.top = Math.random() * 45 + '%';
      s.style.animationDelay = (Math.random() * 3) + 's'; sky.appendChild(s);
    }
    for (let i = 0; i < 30; i++) {
      const f = document.createElement('div'); f.className = 'flake';
      f.style.left = Math.random() * 100 + '%';
      const z = 3 + Math.random() * 5; f.style.width = f.style.height = z + 'px';
      f.style.animationDuration = (5 + Math.random() * 6) + 's'; f.style.animationDelay = (-Math.random() * 10) + 's';
      sky.appendChild(f);
    }
  })();

  // ===== タイトル画面(まき と 単元の いちらん) =====
  $('heroArt').innerHTML = `<div class="ninja">${NINJA_SVG}</div><div class="oni">${oniSVG('akaoni', 'normal')}</div><div class="oni" style="height:84%;animation-delay:.6s">${oniSVG('karakasa', 'normal')}</div>`;
  const BADGE = ['#d4ffe4', '#bfe8ff', '#ffd6e8', '#ffe9a8', '#e4d4ff'];

  function unitStatus(u) {
    const r = uRec(u);
    let h = '<div class="level-scrolls">';
    for (let k = 0; k < 3; k++) h += scrollSVG(k < r.s);
    return h + (r.p ? `<span class="gold">${scrollSVG(true, true)}</span>` : '') + '</div>';
  }
  function renderHome() {
    setBg(0);
    const passed = UNITS.filter(u => uRec(u).p).length;
    $('scrollTotal').innerHTML = `${scrollSVG(true, true)} めんきょ ${passed} / ${UNITS.length}`;
    const seen = ONI_ORDER.filter(id => save.z[id]).length;
    $('zukanBtn').textContent = `👹 ずかん ${seen} / ${ONI_ORDER.length}`;
    $('stampBtn').innerHTML = save.g > 0 ? `📅 きょう ${Math.min(today(), save.g)}/${save.g}${goalDone() ? ' ✨' : ''}` : `📅 きょう ${today()}`;
    const played = Object.keys(save.d).length > 0;
    $('backupNote').style.display = played && daysSince(save.bk) >= 7 ? '' : 'none';
    const wk = weakGens().length;
    $('reviewBtn').textContent = `🔁 にがて ${wk}`;
    $('reviewBtn').classList.toggle('off', !wk);
    let h = '';
    BOOKS.forEach((b, bi) => {
      h += `<div class="book"><div class="book-h"><span>まき${bi + 1}</span> ${R(b.name)} ${save.b[b.id] ? '👑' : ''}</div>`;
      for (const i of b.units) {
        const u = UNITS[i], open = unitOpen(i);
        const right = !u.built ? '<div class="soon">じゅんびちゅう</div>' : open ? unitStatus(u) : '<div class="lock">🔒</div>';
        h += `<button class="level-btn${open ? '' : ' locked'}" data-unit="${i}">
          <div class="level-badge" style="background:${BADGE[bi]}">${u.no}</div>
          <div class="level-info"><div class="level-name">${R(u.name)}</div></div>${right}</button>`;
      }
      const built = b.units.every(i => UNITS[i].built);
      if (built) {
        const open = bookOpen(b);
        h += `<button class="level-btn boss-row${open ? '' : ' locked'}" data-book="${bi}">
          <div class="boss-face">${oniSVG(b.boss, 'normal')}</div>
          <div class="level-info"><div class="level-name">まきの ボス</div><div class="level-desc">${open ? R([b.boss, ...(b.alt || [])].map(x => ONI[x].name).join(' か ')) : 'めんきょかいでんを 3つ とると あらわれる'}</div></div>
          ${save.b[b.id] ? '<div class="lock">👑</div>' : open ? '<div class="lock">⚔️</div>' : '<div class="lock">🔒</div>'}</button>`;
      }
      h += '</div>';
    });
    const legacyRow = (l, i) => `<button class="level-btn" data-legacy="${i}">
      <div class="level-badge" style="background:${l.color}">${l.omake ? '★' : i + 1}</div>
      <div class="level-info"><div class="level-name">${l.name}</div><div class="level-desc">${l.desc}</div></div>
      <div class="cnt">${save.L[l.id] ? `クリア ${save.L[l.id]}` : ''}</div></button>`;
    h += `<div class="book dojo"><div class="book-h">どうじょう(いままでの しゅぎょう)</div>${LEGACY.filter(l => !l.omake).map(legacyRow).join('')}</div>`;
    h += `<div class="book omake"><div class="book-h">おまけ(2ねんせいの ないよう)</div>${LEGACY.map((l, i) => l.omake ? legacyRow(l, i) : '').join('')}</div>`;
    $('levelList').innerHTML = h;
  }
  $('levelList').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    sfx.button();
    if (b.dataset.unit !== undefined) {
      const i = +b.dataset.unit, u = UNITS[i];
      if (!u.built) return toast('この しゅぎょうは じゅんびちゅう だよ');
      if (!unitOpen(i)) return openModal('まえの しゅぎょうで めんきょかいでんを とると ひらくよ!', null);
      openUnit(i);
    } else if (b.dataset.book !== undefined) {
      const bk = BOOKS[+b.dataset.book];
      if (!bookOpen(bk)) return openModal('この まきの めんきょかいでんを 3つ ぜんぶ とると、ボスが あらわれるよ!', null);
      startStage({ mode: 'boss', book: +b.dataset.book });
    } else if (b.dataset.legacy !== undefined) {
      startStage({ mode: 'legacy', level: +b.dataset.legacy });
    }
  });

  // ===== 単元の 画面 =====
  let curUnit = 0;
  function openUnit(i) {
    curUnit = i;
    const u = UNITS[i], r = uRec(u), bk = bookOf(i), bi = BOOKS.indexOf(bk);
    setBg(bk.bg);
    $('unitBook').innerHTML = `まき${bi + 1} ${R(bk.name)}`;
    $('unitArt').innerHTML = u.enemies.slice(0, 3).map((id, k) => `<div class="oni" style="animation-delay:${k * 0.4}s">${oniSVG(id, 'normal')}</div>`).join('');
    $('unitName').innerHTML = `<span class="no">${u.no}</span>${R(u.name)}`;
    $('unitGoal').innerHTML = R(u.goal);
    $('unitScrolls').innerHTML = unitStatus(u) + `<div class="sc-note">しゅぎょうを 3かい クリアすると テストが うけられるよ</div>`;
    const canTest = r.s >= 3 || r.p;
    $('testBtn').classList.toggle('locked', !canTest);
    $('testBtn').innerHTML = r.p ? 'めんきょかいでん ごうかく!(もういちど うける)' : 'めんきょかいでん テスト<small>10もん・ヒントなし</small>';
    show('unit');
  }
  $('trainBtn').addEventListener('click', () => { sfx.button(); startStage({ mode: 'train', unit: curUnit }); });
  $('testBtn').addEventListener('click', () => {
    sfx.button();
    const r = uRec(UNITS[curUnit]);
    if (r.s < 3 && !r.p) return openModal('しゅぎょうを 3かい クリアして まきものを 3つ あつめると、テストが うけられるよ!', null);
    startStage({ mode: 'test', unit: curUnit });
  });
  $('unitBack').addEventListener('click', () => { renderHome(); show('home'); });

  // ===== たたかい(ステージ) =====
  // plan: でてくる てきの じゅんばん [{id, hp}]
  const st = { step: 0, cfg: null, plan: [], ei: 0, hp: 0, probs: [], qi: 0, hintLeft: 2, hintStep: 0, input: '', sel: new Set(), busy: false, miss: 0, results: [], tried: false };

  function pickEnemies(pool, n) {
    const out = [];
    for (let i = 0; i < n; i++) { let id; do { id = pick(pool); } while (i && id === out[i - 1] && pool.length > 1); out.push(id); }
    return out;
  }
  function startStage(cfg) {
    if (save.lk && goalDone()) {
      openModal(`きょうの しゅぎょうは おしまい! また あした あそぼう`, null);
      renderHome(); show('home'); return;
    }
    st.cfg = cfg; st.ei = 0; st.qi = 0; st.miss = 0; st.results = [];
    let label, gens, bg;
    if (cfg.mode === 'train' || cfg.mode === 'test') {
      const u = UNITS[cfg.unit], n = cfg.mode === 'train' ? 5 : 10;
      st.plan = pickEnemies(u.enemies, n).map(id => ({ id, hp: 1 }));
      gens = cfg.mode === 'train' ? u.gens.map(g => Object.assign({}, g, { w: g.w * (1 + weakness(g.id)) })) : u.gens;
      bg = bookOf(cfg.unit).bg;
      label = `${u.no}. ${R(u.name)}` + (cfg.mode === 'test' ? ' <span class="test-tag">テスト</span>' : '');
    } else if (cfg.mode === 'review') {
      const ws = weakGens().slice(0, 6);
      if (!ws.length) { toast('にがては もう ないよ!'); renderHome(); show('home'); return; }
      gens = ws.map(x => Object.assign({}, x.g, { w: x.z }));
      st.plan = pickEnemies([...new Set(ws.flatMap(x => UNITS[x.ui].enemies))], 5).map(id => ({ id, hp: 1 }));
      bg = bookOf(ws[0].ui).bg; label = '🔁 にがて しゅぎょう';
    } else if (cfg.mode === 'boss') {
      const b = BOOKS[cfg.book], pool = b.units.flatMap(i => UNITS[i].enemies);
      const bossId = b.alt && Math.random() < 0.5 ? pick(b.alt) : b.boss;   // ボスが こうたいで でる まき も ある
      st.plan = pickEnemies(pool, 2).map(id => ({ id, hp: 1 })).concat([{ id: bossId, hp: b.bossHp, boss: true }]);
      gens = b.units.flatMap(i => UNITS[i].gens); bg = b.bg;
      label = `まき${cfg.book + 1} ボスせん`;
    } else {
      const l = LEGACY[cfg.level], bid = pick(l.boss);
      st.plan = pickEnemies(l.enemies, 9).map(id => ({ id, hp: 1 })).concat([{ id: bid, hp: ONI[bid].boss, boss: true }]);
      gens = legacyGens(l); bg = l.bg;
      label = `${l.omake ? 'おまけ' : 'どうじょう'} ${l.name}`;
    }
    const total = st.plan.reduce((s, p) => s + p.hp, 0);
    st.probs = makeProblems(cfg.mode === 'test' || cfg.mode === 'boss' ? gens.filter(g => !g.train) : gens, total);
    st.hintLeft = cfg.mode === 'test' ? 0 : 2;
    $('lvLabel').innerHTML = label;
    setBg(bg);
    show('play');
    nextQuestion(true);
  }
  const cur = () => st.plan[st.ei];
  // ステップ問題(1歩ずつ こたえる)は、いまの ステップの ないようを かさねて かえす
  const P = () => { const p = st.probs[st.qi]; return p.steps ? Object.assign({}, p, p.steps[st.step]) : p; };

  function renderProgress() {
    $('progress').innerHTML = st.plan.map((e, i) => {
      if (e.boss) return `<div class="boss-pip${i < st.ei ? ' done' : ''}">👹</div>`;
      const r = st.results[i];
      return `<div class="pip">${r === 'miss' ? PIP_MISS : i < st.ei ? PIP_DONE : PIP_TODO}</div>`;
    }).join('');
  }
  function renderHP() {
    const el = $('hp'), e = cur();
    if (!e.boss) { el.classList.remove('show'); return; }
    let h = 'ボス';
    for (let i = 0; i < e.hp; i++) h += `<div class="seg${i < st.hp ? '' : ' empty'}"></div>`;
    el.innerHTML = h; el.classList.add('show');
  }
  function setOni(face, anim) {
    const o = ONI[cur().id];
    $('oniWrap').innerHTML = `<div class="oni ${o.size || 's'} ${anim || ''}">${oniSVG(cur().id, face)}</div>`;
  }
  function say(text, ms = 1300) {
    const b = $('bubble'); b.textContent = text; b.classList.add('show');
    clearTimeout(say.t); say.t = setTimeout(() => b.classList.remove('show'), ms);
  }

  function nextQuestion(newEnemy) {
    st.input = ''; st.sel = new Set(); st.busy = false; st.hintStep = 0; st.tried = false; st.step = 0; st.wrong = false;
    renderProblem();
    renderProgress();
    renderHint();
    if (newEnemy) {
      const e = cur();
      if (e.boss) {
        st.hp = e.hp; st.busy = true;
        setOni('normal', 'boss-enter');
        const bn = $('banner');
        bn.textContent = e.id === 'enma' ? 'えんまだいおうが あらわれた!' : 'ボスが あらわれた!';
        bn.classList.remove('show'); void bn.offsetWidth; bn.classList.add('show');
        sfx.boss();
        setTimeout(() => { say(e.id === 'enma' ? 'わしに かてるかな?' : 'かかってこい!', 1600); st.busy = false; }, 900);
      } else {
        st.hp = 1;
        setOni('normal', 'enter');
      }
    } else setOni('normal', '');
    renderHP();
  }

  // ----- 問題を 画面に だす -----
  function renderProblem() {
    const p = P();
    const play = $('play');
    play.classList.toggle('compact', !!(p.text || p.visual));
    $('message').textContent = ''; $('message').className = 'message';
    const base = st.probs[st.qi];
    $('qText').innerHTML = (base.steps ? `<span class="stepb">${st.step + 1} / ${base.steps.length}</span> ` : '') + (p.text || '');
    $('qVisual').innerHTML = p.visual || '';
    let eqH = '', ansH = '';
    if (p.eq) {
      eqH = p.eq.map(t => t === '?' ? '<div class="answer-box" id="answerBox"></div>' : /^[+−=]$/.test(t) ? `<span class="op">${t}</span>` : `<span class="num">${t}</span>`).join('');
    } else if (p.type === 'input') {
      ansH = `<span>こたえ</span><div class="answer-box" id="answerBox"></div><span>${R(p.suffix || '')}</span>`;
    }
    const q = $('qEq');
    q.innerHTML = eqH; q.style.display = eqH ? '' : 'none';
    q.classList.toggle('long', !!p.eq && (p.eq.length > 5 || p.answer >= 20));
    $('ansRow').innerHTML = ansH; $('ansRow').style.display = ansH ? '' : 'none';
    $('keypad').style.display = p.type === 'input' ? '' : 'none';
    $('tapGo').style.display = p.type === 'tapN' || p.type === 'clock' ? '' : 'none';
    const ch = $('choices');
    if (p.type === 'choice') {
      ch.className = 'choices ' + (p.choiceCls || '');
      ch.innerHTML = p.choices.map((c, i) => `<button class="choice" data-i="${i}">${c}</button>`).join('');
      ch.style.display = '';
    } else { ch.innerHTML = ''; ch.style.display = 'none'; }
    if (p.type === 'input') renderInput();
    if (p.type === 'clock') setupClock(p);
  }

  // ----- とけいの はりを ゆびで うごかす -----
  const handAngles = (c) => ({ h: ((c.h % 12) * 30 + (c.m >= 30 ? 15 : 0)) % 360, m: (c.m * 6) % 360, hExact: ((c.h % 12) + c.m / 60) * 30 });
  function setupClock(p) {
    const c = p.clock, ok = handAngles(c);
    st.ca = { h: c.mode === 'minute' ? ok.hExact : 0, m: 0, sel: 'm' };
    $('qVisual').innerHTML = `<div class="clockset">${c.mode === 'both' ? `<div class="handsel"><button data-h="h" class="hs-h">みじかい はり</button><button data-h="m" class="hs-m on">ながい はり</button></div>` : ''}
      ${clockSVG(12, 0, { ha: st.ca.h, ma: st.ca.m })}<div class="clk-note">${R(c.mode === 'both' ? 'うごかす はりを えらんで、ゆびで まわそう' : 'ながい はり(あか)を ゆびで まわそう')}</div></div>`;
    const svg = $('qVisual').querySelector('svg.clock');
    svg.classList.add('interactive');
    drawHands();
    let drag = false;
    const angle = (e) => {
      const r = svg.getBoundingClientRect();
      let a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
      return a < 0 ? a + 360 : a;
    };
    const move = (e) => {
      if (st.busy) return;
      const a = angle(e);
      if (st.ca.sel === 'm') st.ca.m = (Math.round(a / 30) * 30) % 360;   // 5ふんずつ
      else st.ca.h = (Math.round(a / 15) * 15) % 360;                       // すうじ と まんなか
      drawHands();
    };
    svg.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; try { svg.setPointerCapture(e.pointerId); } catch (er) {} move(e); });
    svg.addEventListener('pointermove', (e) => { if (drag) move(e); });
    ['pointerup', 'pointercancel'].forEach(ev => svg.addEventListener(ev, () => { if (drag) sfx.tap(); drag = false; }));
    $('qVisual').querySelectorAll('.handsel button').forEach(b => b.addEventListener('click', () => {
      st.ca.sel = b.dataset.h; sfx.button();
      $('qVisual').querySelectorAll('.handsel button').forEach(x => x.classList.toggle('on', x === b));
      drawHands();
    }));
  }
  function drawHands() {
    const svg = $('qVisual').querySelector('svg.clock'); if (!svg) return;
    const hh = svg.querySelector('.hh'), mh = svg.querySelector('.mh');
    hh.setAttribute('transform', `rotate(${st.ca.h} 100 100)`); mh.setAttribute('transform', `rotate(${st.ca.m} 100 100)`);
    hh.classList.toggle('active', st.ca.sel === 'h'); mh.classList.toggle('active', st.ca.sel === 'm');
  }
  function clockCorrect() {
    const c = P().clock, ok = handAngles(c);
    return st.ca.m === ok.m && (c.mode === 'minute' || st.ca.h === ok.h);
  }
  function renderInput() {
    const box = $('answerBox'); if (!box) return;
    box.textContent = st.input || '?';
    box.classList.toggle('filled', st.input !== '');
    $('goKey').disabled = st.input === '';
  }

  // ----- ヒント(1ステージ 2かいまで。テストは なし) -----
  function renderHint(content) {
    const area = $('hintArea');
    if (st.cfg.mode === 'test') { area.innerHTML = '<div class="hint-none">テストは ヒント なし!</div>'; return; }
    const p = P();
    let btn;
    if (st.hintLeft <= 0) btn = '<div class="hint-none">ヒントは もう つかえないよ</div>';
    else if (st.hintStep >= p.hints.length) btn = '';
    else btn = `<button class="hint-btn" id="hintBtn">${st.hintStep ? 'つぎの ヒント' : 'ヒントを みる'}(のこり ${st.hintLeft})</button>`;
    area.innerHTML = (content ? `<div class="hint-box">${content}</div>` : '') + btn;
    const hb = $('hintBtn');
    if (hb) hb.addEventListener('click', () => {
      if (st.busy) return;
      st.hintLeft--; sfx.button();
      const c = p.hints[st.hintStep++];
      renderHint(c);
    });
  }

  // ----- こたえる -----
  function press(k) {
    if (st.busy || P().type !== 'input') return;
    if (k === 'del') { sfx.del(); st.input = st.input.slice(0, -1); }
    else if (k === 'go') { if (st.input !== '') judge(parseInt(st.input, 10) === P().answer); return; }
    else if (st.input.length < 3) { sfx.tap(); st.input = (st.input === '0' ? '' : st.input) + k; }
    const box = $('answerBox'); if (box) box.classList.remove('wrong');
    renderInput();
  }
  (function buildKeypad() {
    const pad = $('keypad');
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'go'].forEach(k => {
      const b = document.createElement('button');
      b.className = 'key' + (k === 'del' ? ' del' : k === 'go' ? ' go' : '');
      b.textContent = k === 'del' ? 'けす' : k === 'go' ? 'こたえる' : k;
      if (k === 'go') b.id = 'goKey';
      b.addEventListener('click', () => press(k));
      pad.appendChild(b);
    });
  })();
  $('choices').addEventListener('click', (e) => {
    const b = e.target.closest('.choice'); if (!b || st.busy || b.disabled) return;
    sfx.tap();
    const ok = +b.dataset.i === P().answer;
    b.classList.add(ok ? 'right' : 'wrongc');
    if (!ok && st.cfg.mode !== 'test') b.disabled = true;
    judge(ok);
  });
  $('qVisual').addEventListener('click', (e) => {
    const b = e.target.closest('.lu'); if (!b || st.busy) return;
    const p = P(), i = +b.dataset.i;
    if (p.type === 'tap1') { sfx.tap(); b.classList.add('sel'); judge(i === p.answer, b); }
    else if (p.type === 'tapN') { sfx.tap(); st.sel.has(i) ? st.sel.delete(i) : st.sel.add(i); b.classList.toggle('sel'); }
  });
  $('tapGo').addEventListener('click', () => {
    const p = P(); if (st.busy) return;
    if (p.type === 'clock') return judge(clockCorrect());
    if (p.type !== 'tapN') return;
    if (!st.sel.size) return toast('おばけを タップしてから おしてね');
    const ok = st.sel.size === p.answer.length && p.answer.every(i => st.sel.has(i));
    judge(ok);
  });

  const LAUGH_LINES = ['ガハハ!', 'よわいのう〜', 'まだまだじゃ!', 'ハズレ〜'];
  const ENMA_LINES = ['ふははは!', 'あまいわ!', 'じごくへ おちろ〜'];
  function showRightAnswer() {
    const p = P();
    if (p.type === 'input') { const box = $('answerBox'); if (box) { box.textContent = p.answer; box.classList.add('shown'); } }
    if (p.type === 'choice') { const b = $('choices').querySelector(`[data-i="${p.answer}"]`); if (b) b.classList.add('right'); }
    if (p.type === 'clock') { const ok = handAngles(p.clock); st.ca.h = p.clock.mode === 'minute' ? st.ca.h : ok.h; st.ca.m = ok.m; drawHands(); }
    if (p.type === 'tap1' || p.type === 'tapN') {
      const ans = Array.isArray(p.answer) ? p.answer : [p.answer];
      $('qVisual').querySelectorAll('.lu').forEach(b => { b.classList.remove('sel'); if (ans.includes(+b.dataset.i)) b.classList.add('ans'); });
    }
  }

  function judge(ok, tapped) {
    const box = $('answerBox');
    const base = st.probs[st.qi];
    if (ok && base.steps && st.step < base.steps.length - 1) {
      st.busy = true;
      if (box) box.classList.add('right');
      $('message').textContent = pick(['いいね! つぎ!', 'そのちょうし!', 'あってる! つぎへ']);
      $('message').className = 'message good';
      tone(880, 0.1, 'triangle', 0.2); tone(1175, 0.15, 'triangle', 0.2, 0.08);
      setTimeout(() => { st.step++; st.input = ''; st.busy = false; st.hintStep = 0; renderProblem(); renderHint(); }, 900);
      return;
    }
    if (ok) {
      st.busy = true;
      record(base, !st.wrong);
      if (box) box.classList.add('right');
      $('message').textContent = pick(['せいかい!', 'すごい!', 'やったね!', 'おみごと!']);
      $('message').className = 'message good';
      const sh = $('shuriken');
      sh.classList.remove('fly'); void sh.offsetWidth; sh.classList.add('fly');
      sfx.throw(); sfx.correct();
      const e = cur(), finalHit = st.hp <= 1;
      setTimeout(() => {
        st.hp--; renderHP();
        if (!finalHit) { sfx.bossHit(); setOni('oops', 'hurt'); say(pick(['いたた!', 'ぐぬぬ…', 'やるな!'])); }
        else {
          e.boss ? sfx.bossDown() : sfx.hit();
          setOni('oops', 'hit');
          say(e.boss ? (e.id === 'enma' ? 'まいった… おぬしの かちじゃ' : 'まいった〜!') : 'まいった〜', e.boss ? 1700 : 1300);
          save.z[e.id] = (save.z[e.id] || 0) + 1; writeSave();
          st.results[st.ei] = 'ok';
        }
      }, 330);
      setTimeout(() => {
        sh.classList.remove('fly');
        st.qi++;
        if (!finalHit) return nextQuestion(false);
        st.ei++;
        if (st.ei >= st.plan.length) finishStage(); else nextQuestion(true);
      }, finalHit && e.boss ? 1800 : 1300);
      return;
    }
    // まちがい
    st.wrong = true;
    if (st.cfg.mode === 'test') record(base, false);
    try { navigator.vibrate && navigator.vibrate(120); } catch (er) {}
    sfx.wrong();
    setOni('laugh', 'laugh');
    const o = ONI[cur().id];
    say(pick(cur().id === 'enma' ? ENMA_LINES : (o.lines || LAUGH_LINES)));
    if (box) { box.classList.remove('wrong'); void box.offsetWidth; box.classList.add('wrong'); }
    if (st.cfg.mode === 'test') {
      // テスト: 1かいで おわり。こたえを みせて つぎへ
      st.busy = true; st.miss++; st.results[st.ei] = 'miss';
      $('message').innerHTML = R('ざんねん! こたえは これだよ'); $('message').className = 'message bad';
      showRightAnswer();
      setTimeout(() => {
        st.qi++; st.ei++;
        if (st.ei >= st.plan.length) finishStage(); else nextQuestion(true);
      }, 2200);
      return;
    }
    $('message').textContent = 'おしい! もういちど'; $('message').className = 'message bad';
    st.input = ''; renderInput();
    if (P().type === 'tapN' || P().type === 'tap1') {
      st.sel = new Set();
      setTimeout(() => $('qVisual').querySelectorAll('.lu.sel').forEach(b => b.classList.remove('sel')), 400);
    }
  }

  // ===== ステージの おわり =====
  function finishStage() {
    const c = st.cfg;
    let title = 'みんな たいじした!', sub = '', note = '', art = scrollSVG(true), good = true;
    save.c++;
    const k = dayKey(), before = save.d[k] || 0;
    save.d[k] = before + 1;
    const justDone = save.g > 0 && before < save.g && save.d[k] >= save.g;
    if (c.mode === 'train') {
      const u = UNITS[c.unit], r = uRec(u);
      if (r.s < 3) { r.s++; sub = `まきものを てにいれた!<br>(${r.s} / 3)`; } else sub = 'まきものは ぜんぶ あつまって いるよ!';
      if (r.s === 3 && !r.p) note = 'めんきょかいでん テストに ちょうせん できるよ!';
    } else if (c.mode === 'test') {
      const u = UNITS[c.unit], r = uRec(u), score = 10 - st.miss;
      if (st.miss === 0) {
        const first = !r.p; r.p = true;
        title = 'めんきょかいでん!'; art = scrollSVG(true, true);
        sub = `10もん ぜんぶ せいかい!<br>${R(u.name)} ごうかく!`;
        const nxt = UNITS[c.unit + 1];
        if (first && nxt) note = nxt.built ? `つぎの しゅぎょう「${R(nxt.name)}」が ひらいた!` : 'つぎの しゅぎょうは じゅんびちゅう だよ';
        const bk = bookOf(c.unit);
        if (first && bookOpen(bk) && !save.b[bk.id]) note += '<br>まきの ボスが あらわれた!';
      } else {
        good = false;
        title = 'あと すこし!'; art = `<div class="score">${score}<small> / 10</small></div>`;
        sub = 'ぜんぶ せいかいで ごうかく だよ。<br>しゅぎょうを して また ちょうせんしよう!';
      }
    } else if (c.mode === 'review') {
      const left = weakGens().length;
      title = 'にがてに ちょうせん!'; art = '<div class="crown">💪</div>';
      sub = left ? `のこりの にがて: ${left}しゅるい<br>また ちょうせん しよう!` : 'にがてが ぜんぶ なくなった!';
    } else if (c.mode === 'boss') {
      const b = BOOKS[c.book];
      title = `まき${c.book + 1} クリア!`; art = '<div class="crown">👑</div>';
      const bossName = ONI[st.plan[st.plan.length - 1].id].name;
      sub = `${R(bossName)}を たおした!`;
      if (BOOKS.every(x => x === b || save.b[x.id])) {
        title = 'でんせつの にんじゃ!'; art = '<div class="crown">👑🥷👑</div>';
        sub = `${R(bossName)}を たおした!<br>1ねんせいの さんすう ぜんぶ クリア!`;
      }
      save.b[b.id] = true;
    } else {
      const l = LEGACY[c.level];
      save.L[l.id] = (save.L[l.id] || 0) + 1;
      sub = `${l.name} クリア!(${save.L[l.id]}かいめ)`;
    }
    if (justDone) note += `${note ? '<br>' : ''}<span class="daily">📅 きょうの しゅぎょう たっせい! スタンプ ゲット!</span>`;
    else if (save.g > 0 && !goalDone()) note += `${note ? '<br>' : ''}<span class="daily-sub">きょうの しゅぎょう ${save.d[k]} / ${save.g}</span>`;
    writeSave();
    $('againBtn').style.display = save.lk && goalDone() ? 'none' : '';
    $('clearTitle').innerHTML = title;
    $('clearScroll').innerHTML = `<div class="big-scroll">${art}</div>`;
    $('clearSub').innerHTML = sub;
    $('unlockNote').innerHTML = note;
    $('clear').classList.toggle('fail', !good);
    show('clear');
    if (justDone) setTimeout(() => [1318, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.2, 'sine', 0.2, i * 0.1)), 1200);
    if (good) { (c.mode === 'test' ? sfx.pass : sfx.clear)(); if (c.mode === 'train') sfx.scroll(); confetti(); } else sfx.fail();
  }
  function confetti() {
    const colors = ['#ffcc33', '#ff6b4a', '#4ad0a8', '#bfe8ff', '#ffd6e8'];
    for (let i = 0; i < 40; i++) {
      const c = document.createElement('div'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = colors[i % colors.length];
      c.style.animationDuration = (1.8 + Math.random() * 1.6) + 's'; c.style.animationDelay = (Math.random() * 0.6) + 's';
      document.body.appendChild(c); setTimeout(() => c.remove(), 4200);
    }
  }
  function backFromStage() {
    const c = st.cfg;
    if (c.mode === 'train' || c.mode === 'test') openUnit(c.unit);
    else { renderHome(); show('home'); }
  }
  $('againBtn').addEventListener('click', () => startStage(st.cfg));
  $('homeBtn').addEventListener('click', backFromStage);
  $('backBtn').addEventListener('click', () => openModal('とちゅうで やめて もどる?', backFromStage));

  // ===== スタンプカレンダー =====
  let calMonth = new Date(); calMonth.setDate(1);
  const STAMP = `<svg viewBox="0 0 40 40"><path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#cfd6e6" stroke="#4a5070" stroke-width="1.5"/><circle cx="20" cy="20" r="4" fill="#4a5070"/></svg>`;
  const STAMP_GOLD = STAMP.replace('#cfd6e6', '#ffcc33').replace('#4a5070', '#8a6400');
  function renderStamp() {
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    $('calTitle').textContent = `${y}ねん ${m + 1}がつ`;
    const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), tk = dayKey();
    let h = ['にち', 'げつ', 'か', 'すい', 'もく', 'きん', 'ど'].map(w => `<div class="cw">${w}</div>`).join('');
    for (let i = 0; i < first; i++) h += '<div class="cd empty"></div>';
    for (let d = 1; d <= days; d++) {
      const k = dayKey(new Date(y, m, d)), n = save.d[k] || 0, full = save.g > 0 ? n >= save.g : n > 0;
      h += `<div class="cd${k === tk ? ' today' : ''}"><span class="dn">${d}</span>${n ? `<span class="st">${full ? STAMP_GOLD : STAMP}</span>` : ''}</div>`;
    }
    $('calGrid').innerHTML = h;
    const total = Object.values(save.d).filter(n => n > 0).length;
    $('calInfo').innerHTML = `<div>れんぞく <b>${streak()}</b>にち</div><div>しゅぎょうした ひ <b>${total}</b>にち</div>
      <div class="cl">${STAMP} しゅぎょうした ひ　${STAMP_GOLD} ${save.g > 0 ? `きょうの しゅぎょう(${save.g}かい) たっせい` : ''}</div>`;
  }
  $('stampBtn').addEventListener('click', () => { sfx.button(); calMonth = new Date(); calMonth.setDate(1); renderStamp(); show('stamp'); });
  $('calPrev').addEventListener('click', () => { calMonth.setMonth(calMonth.getMonth() - 1); renderStamp(); });
  $('calNext').addEventListener('click', () => { calMonth.setMonth(calMonth.getMonth() + 1); renderStamp(); });
  $('stampBack').addEventListener('click', () => { renderHome(); show('home'); });
  $('backupNote').addEventListener('click', () => toast('おうちのひとへ: ⚙を ながおし → 「ファイルに保存」'));

  // ===== ずかん =====
  function renderZukan() {
    const seen = ONI_ORDER.filter(id => save.z[id]).length;
    $('zukanTitle').textContent = `ようかいずかん ${seen} / ${ONI_ORDER.length}`;
    $('zukanGrid').innerHTML = ONI_ORDER.map(id => {
      const o = ONI[id], c = save.z[id] || 0;
      return `<div class="zcard${c ? '' : ' unseen'}${o.boss ? ' boss' : ''}">
        <div class="pic">${oniSVG(id, 'normal')}</div>
        <div class="nm">${c ? o.name : '???'}${o.boss ? '<br>(ボス)' : ''}</div>
        <div class="ct">${c ? `たおした かず ${c}` : 'まだ あっていない'}</div></div>`;
    }).join('');
  }
  $('zukanBtn').addEventListener('click', () => { sfx.button(); renderZukan(); show('zukan'); });
  $('reviewBtn').addEventListener('click', () => {
    sfx.button();
    if (!weakGens().length) return toast('にがては まだ ないよ! すごい!');
    startStage({ mode: 'review' });
  });
  $('zukanBack').addEventListener('click', () => { renderHome(); show('home'); });

  // ===== おうちのひと せってい(ながおしで ひらく) =====
  (function setupHold() {
    const btn = $('parentBtn');
    let timer = null, opened = false;
    const start = (e) => { e.preventDefault(); opened = false; btn.classList.add('holding');
      timer = setTimeout(() => { opened = true; btn.classList.remove('holding'); openSettings(); }, 1200); };
    const cancel = () => {
      if (timer) { clearTimeout(timer); timer = null; }
      if (btn.classList.contains('holding') && !opened) toast('おうちのひとは ボタンを ながおし してね');
      btn.classList.remove('holding');
    };
    btn.addEventListener('pointerdown', start);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, cancel));
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  })();
  const builtUnits = () => UNITS.filter(u => u.built);
  function renderSettings() {
    $('unlockSeg').innerHTML = builtUnits().map(u => `<button data-u="${u.no}" class="${save.ul === u.no ? 'on' : ''}">${u.no}</button>`).join('');
    $('scrollRows').innerHTML = builtUnits().map(u => {
      const r = uRec(u);
      return `<div class="lv-row"><div class="nm">${u.no}. ${R(u.name)}</div>
        <div class="stepper"><button data-l="${u.no - 1}" data-d="-1">−</button><div class="v">${r.s}</div><button data-l="${u.no - 1}" data-d="1">+</button></div>
        <button class="pass${r.p ? ' on' : ''}" data-p="${u.no - 1}">${r.p ? '合格' : '未合格'}</button></div>`;
    }).join('');
    $('exportCode').value = exportCode();
    $('goalSeg').innerHTML = [3, 5, 10, 0].map(g => `<button data-g="${g}" class="${save.g === g ? 'on' : ''}">${g ? g + '回' : 'なし'}</button>`).join('');
    $('lockBtn').textContent = save.lk ? 'する' : 'しない'; $('lockBtn').classList.toggle('on', save.lk);
    $('protectInfo').innerHTML = `記録の保護: ${persisted === true ? '<b class="ok">有効</b>(ブラウザが自動で消さないようにしています)' : persisted === false ? '<b class="ng">未許可</b>(ホーム画面に追加して使うと有効になりやすくなります)' : '確認中'}<br>
      最後に控えを保存した日: ${save.bk ? `${save.bk}(${daysSince(save.bk)}日前)` : 'まだありません'}`;
    renderReport();
  }
  // ----- 成績表 -----
  function renderReport() {
    let tA = 0, tC = 0;
    const rows = builtUnits().map(u => {
      let a = 0, c = 0;
      for (const [k, r] of Object.entries(save.s)) if (k.startsWith(u.id + ':')) { a += r[0]; c += r[1]; }
      tA += a; tC += c;
      const pct = a ? Math.round(c / a * 100) : null;
      const bar = pct === null ? '' : `<div class="rbar"><div style="width:${pct}%;background:${pct >= 90 ? '#4ad0a8' : pct >= 70 ? '#ffcc33' : '#ff7a6a'}"></div></div>`;
      return `<tr><td>${u.no}</td><td class="rn">${R(u.name)}</td><td>${pct === null ? '—' : pct + '%'}${bar}</td><td>${a}</td><td>${uRec(u).p ? '合格' : ''}</td></tr>`;
    }).join('');
    $('report').innerHTML = `<div class="rsum">これまでに答えた問題: ${tA}問 / 1回目で正解: ${tA ? Math.round(tC / tA * 100) : 0}%</div>
      <table class="rtable"><tr><th></th><th>単元</th><th>正解率</th><th>問題数</th><th></th></tr>${rows}</table>`;
    const ws = weakGens().slice(0, 8);
    $('weakList').innerHTML = ws.length ? ws.map(x => `<div class="wk"><span class="wu">${UNITS[x.ui].no}</span><span class="wt">例: ${sampleText(x.g)}</span><span class="wz">${'●'.repeat(x.z)}</span></div>`).join('')
      : '<div class="note">今は苦手な問題はありません。</div>';
    $('printUnit').innerHTML = builtUnits().map(u => `<option value="${u.no - 1}">${u.no}. ${strip(R(u.name))}</option>`).join('');
  }
  $('statsReset').addEventListener('click', () => openModal('成績と苦手の記録だけを消しますか?(巻物・合格・ずかんは残ります)', () => { save.s = {}; writeSave(); renderSettings(); }));

  // ----- 印刷用の 確認テスト -----
  const LETTERS = ['あ', 'い', 'う', 'え'];
  function printItem(p, n) {
    let text = p.text || '';
    if (p.type === 'tap1' || p.type === 'tapN') text = text.replace('タップしよう', '○で かこもう');
    if (p.type === 'clock') text = R(p.clock.mode === 'both' ? `とけいに はりを かきましょう。「${p.answer}」` : `とけいに ながい はりを かきましょう。「${p.answer}」`);
    let h = `<div class="pq"><div class="pn">${n}</div><div class="pb"><div class="ptext">${text || R('けいさん しましょう')}</div>`;
    if (p.eq) h += `<div class="peq">${p.eq.map(t => t === '?' ? '<span class="pbox"></span>' : t).join(' ')}</div>`;
    if (p.type === 'clock') h += `<div class="pvis">${clockSVG(p.clock.h, p.clock.m, { hands: p.clock.mode === 'both' ? 'none' : 'hour' })}</div>`;
    else if (p.visual) h += `<div class="pvis">${p.visual}</div>`;
    if (p.type === 'input' && !p.eq) h += `<div class="pans">こたえ <span class="pbox"></span> ${p.suffix || ''}</div>`;
    if (p.type === 'choice') {
      const plain = p.choices.every(c => LETTERS.includes(strip(c)));   // えらぶ ものが「あ」「い」そのもの
      h += plain ? `<div class="pans">あてはまる ほうに ○を つけよう: ${p.choices.map(c => `<span class="pc">${c}</span>`).join(' ')}</div>`
        : `<div class="pch">${p.choices.map((c, i) => `<div class="pc"><span class="pl">${LETTERS[i]}</span>${c}</div>`).join('')}</div><div class="pans">こたえ <span class="pbox"></span></div>`;
    }
    return h + '</div></div>';
  }
  function answerText(p) {
    if (p.type === 'input') return `${p.answer} ${strip(p.suffix)}`;
    if (p.type === 'choice') {
      const c = p.choices[p.answer];
      if (p.choices.every(x => LETTERS.includes(strip(x)))) return strip(c);
      return LETTERS[p.answer] + (c.includes('<svg') ? '' : `(${strip(c)})`);
    }
    if (p.type === 'clock') return `${p.answer}(${p.clock.mode === 'both' ? 'ながい はりと みじかい はり' : 'ながい はり'}を かけて いれば せいかい)`;
    const from = (p.visual || '').includes('lineup vert') ? 'うえ' : 'ひだり';
    const ans = (Array.isArray(p.answer) ? p.answer : [p.answer]).map(i => i + 1).sort((a, b) => a - b);
    return `${from}から ${ans.join('・')}ばんめ`;
  }
  function printWorksheet(ui) {
    const u = UNITS[ui];
    const probs = makeProblems(u.gens.filter(g => !g.train), 10);
    $('printArea').innerHTML = `<div class="phead"><h1>にんじゃ さんすう かくにんテスト</h1>
        <div class="pinfo"><span>${u.no}. ${R(u.name)}</span><span>なまえ(　　　　　　　)</span><span>　　/ 10</span></div></div>
      <div class="pgrid">${probs.map((p, i) => printItem(p, i + 1)).join('')}</div>
      <div class="pbreak"></div><h2>こたえ(おうちの ひと よう)</h2>
      <ol class="pkey">${probs.map(p => `<li>${R(answerText(p))}</li>`).join('')}</ol>`;
    setTimeout(() => window.print(), 200);
  }
  $('printBtn').addEventListener('click', () => printWorksheet(+$('printUnit').value));
  window.addEventListener('afterprint', () => { $('printArea').innerHTML = ''; });
  function openSettings() {
    renderSettings();
    $('copyResult').textContent = ''; $('importResult').textContent = ''; $('importCode').value = '';
    show('settings');
  }
  $('unlockSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    save.ul = +b.dataset.u; writeSave(); renderSettings();
  });
  $('scrollRows').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p !== undefined) { const r = uRec(UNITS[+b.dataset.p]); r.p = !r.p; }
    else { const r = uRec(UNITS[+b.dataset.l]); r.s = Math.max(0, Math.min(3, r.s + (+b.dataset.d))); }
    writeSave(); renderSettings();
  });
  $('goalSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; save.g = +b.dataset.g; writeSave(); renderSettings(); });
  $('lockBtn').addEventListener('click', () => { save.lk = !save.lk; writeSave(); renderSettings(); });
  const markBackup = () => { save.bk = dayKey(); writeSave(); };
  $('fileSaveBtn').addEventListener('click', () => {
    markBackup();
    const blob = new Blob([`にんじゃ さんすう 引き継ぎコード (${dayKey()})\n${exportCode()}\n`], { type: 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `ninja-sansu-${dayKey()}.txt`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    renderSettings();
    const r = $('copyResult'); r.textContent = 'ファイルを保存しました(ダウンロードフォルダ)。'; r.className = 'result ok';
  });
  $('fileLoad').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f) return;
    f.text().then(t => { const m = t.match(/NT[23]-[A-Za-z0-9+/=]+/); $('importCode').value = m ? m[0] : t; $('importBtn').click(); });
    e.target.value = '';
  });
  $('copyBtn').addEventListener('click', () => {
    markBackup();
    const ta = $('exportCode');
    const done = (ok) => { const r = $('copyResult'); r.textContent = ok ? 'コピーしました。メモ帳などに貼り付けて保存してください。' : 'コピーできませんでした。上のコードを長押しして選択・コピーしてください。'; r.className = 'result ' + (ok ? 'ok' : 'ng'); };
    const fallback = () => { try { ta.select(); done(document.execCommand('copy')); } catch (e) { done(false); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(() => done(true), fallback);
    else fallback();
  });
  // ----- 2だいの きろくを あわせる -----
  //   すすみ(巻物・合格・ボス)は すすんでいる ほう、かず(ずかん・クリア回数・1日の回数)は 大きい ほう。
  //   なんども あわせても かずが ふえすぎない ように「たし算」ではなく「大きい ほう」に している。
  //   音・1日の目安などの せっていは この たんまつの ものを のこす。
  function mergeSaves(a, b) {
    const s = normalize(JSON.parse(JSON.stringify(a)));
    const max = (x, y) => Math.max(x || 0, y || 0);
    for (const [k, r] of Object.entries(b.u)) { const x = s.u[k] || { s: 0, p: false }; s.u[k] = { s: max(x.s, r.s), p: x.p || r.p }; }
    for (const k of Object.keys(b.b)) s.b[k] = true;
    for (const [k, n] of Object.entries(b.L)) s.L[k] = max(s.L[k], n);
    for (const [k, n] of Object.entries(b.z)) s.z[k] = max(s.z[k], n);
    for (const [k, n] of Object.entries(b.d)) s.d[k] = max(s.d[k], n);
    for (const [k, r] of Object.entries(b.s)) if (!s.s[k] || r[0] > s.s[k][0]) s.s[k] = r.slice();
    s.c = max(s.c, b.c); s.ul = max(s.ul, b.ul);
    if (b.bk > s.bk) s.bk = b.bk;
    return s;
  }
  let importMode = 'merge';
  $('importMode').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    importMode = b.dataset.m;
    $('importMode').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  });
  $('importBtn').addEventListener('click', () => {
    const r = $('importResult');
    let data;
    try { data = importCode($('importCode').value); }
    catch (e) { r.textContent = 'コードが正しくありません。「NT3-」から最後までコピーできているか確認してください。'; r.className = 'result ng'; return; }
    const merge = importMode === 'merge';
    openModal(merge ? 'いまの記録と、このコードの記録を あわせますか?(進んでいるほうが残ります)' : 'いまの記録を、このコードの記録に 置きかえますか?(いまの記録は消えます)', () => {
      save = merge ? mergeSaves(save, data) : data;
      writeSave(); renderSoundBtns(); renderSettings();
      r.textContent = merge ? 'あわせました!' : '読み込みました!'; r.className = 'result ok';
    });
  });
  $('resetBtn').addEventListener('click', () => {
    openModal('巻物・合格・ボス・道場・ずかんの記録を すべて消しますか?(元に戻せません)', () => {
      const m = save.m; save = freshSave(); save.m = m; writeSave(); renderSettings();
    });
  });
  $('settingsBack').addEventListener('click', () => { renderHome(); show('home'); });

  // ===== おと ON/OFF =====
  function renderSoundBtns() {
    ['soundBtnHome', 'soundBtnPlay'].forEach(id => { const b = $(id); b.textContent = save.m ? '🔊' : '🔇'; b.classList.toggle('off', !save.m); });
  }
  ['soundBtnHome', 'soundBtnPlay'].forEach(id => $(id).addEventListener('click', () => {
    save.m = !save.m; writeSave(); renderSoundBtns(); if (save.m) sfx.button();
  }));
  // オフライン用の しくみを とうろく(https で ひらいた ときだけ)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  window.__NT = { mergeSaves, normalize,  st, P, solveClock() { const ok = handAngles(P().clock); st.ca.m = ok.m; if (P().clock.mode !== 'minute') st.ca.h = ok.h; drawHands(); }, weakGens };   // 動作確認(テスト)用
  $('shuriken').innerHTML = SHURIKEN_SVG;
  renderSoundBtns();
  writeSave();
  renderHome();
})();
