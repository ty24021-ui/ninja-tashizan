'use strict';
// =====================================================================
// ふえた てきたち(鬼の なかま・お化け・ようかい)
// =====================================================================

// ----- 鬼の なかま(oniSVG の ぶひんで かく) -----
Object.assign(ONI, {
  koni_pink:   { name: 'ももいろこおに', skin: '#f48fb1', horns: 1, angry: 1, cute: true },
  koni_purple: { name: 'むらさきこおに', skin: '#9575cd', horns: 1, angry: 1, cute: true },
  shirooni:    { name: 'しろおに',       skin: '#e8e4dc', horns: 2, angry: 2, club: true, eyeColor: '#e53935', hair: '#5a5a5a' },
  chairooni:   { name: 'ちゃいろおに',   skin: '#8d6e63', horns: 2, angry: 2, club: true },
  yukioni:     { name: 'ゆきおに',       skin: '#9fd3f0', horns: 2, angry: 2, club: true, hair: '#f4fbff', eyeColor: '#1e88e5' },
  kaminarioni: { name: 'かみなりおに',   skin: '#26a69a', horns: 2, angry: 3, club: true, muscle: true, fangs: 2, aura: true, hair: '#ffeb3b' },
  yamioni:     { name: 'やみおに',       skin: '#3b2a5c', horns: 2, eyes: 3, angry: 3, club: true, muscle: true, fangs: 2, aura: true, eyeColor: '#b388ff' },
});

// ----- お化け(さいしょの ころの 絵を ふっかつ) -----
Object.assign(ONI, {
  ghost_wraith:   { name: 'さまよう れい', ghost: 'wraith', size: 'm', lines: ['ひゅ〜…', 'ハズレ〜'] },
  ghost_yurei:    { name: 'ゆうれい',     ghost: 'yurei', size: 'm', lines: ['うらめしや〜', 'ひゅ〜どろどろ'] },
  ghost_hitodama: { name: 'ひとだま',     ghost: 'hitodama', lines: ['ゆらゆら〜', 'ヒッヒッヒ…'] },
});

// ----- ようかい -----
Object.assign(ONI, {
  zashikiwarashi: { name: 'ざしきわらし', yokai: true, lines: ['ふふふ…', 'あそぼ〜'] },
  karasutengu:    { name: 'からすてんぐ', yokai: true, size: 'm', lines: ['カァー!', 'しゅぎょうが たりぬ!'] },
  tanuki:         { name: 'ばけだぬき',   yokai: true, lines: ['ポンポコ!', 'ばかして やる〜'] },
  kitsune:        { name: 'きつね',       yokai: true, size: 'm', lines: ['コンコン!', 'だまされたね〜'] },
  bakezouri:      { name: 'ばけぞうり',   yokai: true, lines: ['カランコロン!', 'ベロベロ〜'] },
  mokumokuren:    { name: 'もくもくれん', yokai: true, size: 'm', lines: ['ジーッ…', 'みてるよ〜'] },
  chibidokuro:    { name: 'ちびどくろ',   yokai: true, lines: ['カタカタ!', 'ホネホネ〜'] },
  umibouzu:       { name: 'うみぼうず',   yokai: true, size: 'xl', boss: 3, lines: ['ザブーン!', 'うみに ひきずりこむぞ〜'] },
});
ONI_ORDER.length = 0;
ONI_ORDER.push(...Object.keys(ONI));

// ===== お化けの 絵 =====
  function hollowEyes(n, lx, rx, y, face, pupil) {
    if (face === 'oops') {
      return `<path d="M${lx-9} ${y-4} L${lx+9} ${y+4} M${lx+9} ${y-4} L${lx-9} ${y+4} M${rx-9} ${y-4} L${rx+9} ${y+4} M${rx+9} ${y-4} L${rx-9} ${y+4}"
        stroke="#14081e" stroke-width="4" stroke-linecap="round"/>`;
    }
    const ry = face === 'laugh' ? 9 : 12;
    return `
      <ellipse cx="${lx}" cy="${y+2}" rx="14" ry="17" fill="#2a1840" opacity=".35" filter="url(#bl${n})"/>
      <ellipse cx="${rx}" cy="${y+2}" rx="14" ry="17" fill="#2a1840" opacity=".35" filter="url(#bl${n})"/>
      <ellipse cx="${lx}" cy="${y}" rx="9" ry="${ry}" fill="url(#eye${n})" transform="rotate(18 ${lx} ${y})"/>
      <ellipse cx="${rx}" cy="${y}" rx="9" ry="${ry}" fill="url(#eye${n})" transform="rotate(-18 ${rx} ${y})"/>
      <circle cx="${lx+1}" cy="${y+2}" r="5" fill="${pupil}" opacity=".55" filter="url(#bl${n})"/>
      <circle cx="${rx-1}" cy="${y+2}" r="5" fill="${pupil}" opacity=".55" filter="url(#bl${n})"/>
      <circle cx="${lx+1}" cy="${y+2}" r="2" fill="#fff6f0"/>
      <circle cx="${rx-1}" cy="${y+2}" r="2" fill="#fff6f0"/>`;
  }
  function scaryMouth(n, cx, cy, face) {
    if (face === 'laugh') {
      return `<path d="M${cx-20} ${cy-6} Q${cx} ${cy+22} ${cx+20} ${cy-6} Q${cx} ${cy+4} ${cx-20} ${cy-6} Z" fill="url(#mo${n})"/>
        <path d="M${cx-13} ${cy-1} l3 5 l3 -4 l3 6 l3 -6 l3 5 l3 -5 l3 4" stroke="#e8e2d0" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`;
    }
    if (face === 'oops') return `<ellipse cx="${cx}" cy="${cy}" rx="5" ry="7" fill="url(#mo${n})"/>`;
    return `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="12" fill="url(#mo${n})"/>`;
  }
  function commonDefs(n) {
    return `
      <radialGradient id="eye${n}"><stop offset="0" stop-color="#000"/><stop offset=".75" stop-color="#14081e"/><stop offset="1" stop-color="#2a1d3c" stop-opacity="0"/></radialGradient>
      <radialGradient id="mo${n}"><stop offset="0" stop-color="#000"/><stop offset=".8" stop-color="#1a0b24"/><stop offset="1" stop-color="#2a1d3c" stop-opacity=".3"/></radialGradient>
      <filter id="bl${n}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2.5"/></filter>
      <filter id="gl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
      <filter id="ws${n}" x="-30%" y="-30%" width="160%" height="160%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="${n % 50}">
          <animate attributeName="baseFrequency" values="0.03;0.045;0.03" dur="3s" repeatCount="indefinite"/>
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" scale="10"/>
      </filter>`;
  }
  function ghostSVG3(kind, face) {
    const n = ++gid;
    if (kind === 'yurei') {
      // 白い着物・長い黒髪・三角の はちまき の ゆうれい
      const eye = face === 'oops'
        ? `<path d="M64 38 L76 42 M76 38 L64 42" stroke="#14081e" stroke-width="3" stroke-linecap="round"/>`
        : `<ellipse cx="70" cy="40" rx="5.5" ry="${face === 'laugh' ? 3 : 4}" fill="#f4f1e8"/>
           <circle cx="70" cy="40" r="5" fill="#ff2d2d" opacity=".5" filter="url(#bl${n})"/>
           <circle cx="70.5" cy="40.5" r="2" fill="#b30000"/>`;
      const mouth = face === 'laugh'
        ? `<path d="M56 54 Q66 66 76 54 Q66 59 56 54 Z" fill="url(#mo${n})"/>`
        : face === 'oops' ? `<ellipse cx="66" cy="56" rx="3.5" ry="4.5" fill="url(#mo${n})"/>`
        : `<path d="M60 56 Q66 58 72 56" stroke="#3a2a3a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><defs>${commonDefs(n)}
        <linearGradient id="ki${n}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f4f6f8"/><stop offset=".55" stop-color="#dfe5ee" stop-opacity=".85"/><stop offset="1" stop-color="#c8d2e8" stop-opacity="0"/></linearGradient>
        <linearGradient id="ha${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16141c"/><stop offset="1" stop-color="#050408" stop-opacity=".9"/></linearGradient>
        <radialGradient id="fa${n}" cx="55%" cy="45%" r="60%"><stop offset="0" stop-color="#e9eef0"/><stop offset="1" stop-color="#a9b6c2"/></radialGradient>
        </defs>
        <ellipse cx="60" cy="70" rx="46" ry="62" fill="#b8c8ff" opacity=".28" filter="url(#gl${n})"/>
        <g filter="url(#ws${n})">
          <path d="M34 70 Q60 58 86 70 L100 136 Q60 128 20 136 Z" fill="url(#ki${n})"/>
          <path d="M60 64 L48 108 M60 64 L74 104" stroke="#b8c0cc" stroke-width="1.5" fill="none" opacity=".8"/>
        </g>
        <path d="M30 26 Q30 2 60 2 Q90 2 90 26 L94 98 Q86 92 82 100 L80 50 Q60 46 40 50 L38 100 Q34 92 26 98 Z" fill="url(#ha${n})"/>
        <ellipse cx="62" cy="42" rx="17" ry="21" fill="url(#fa${n})"/>
        <path d="M50 22 L60 12 L70 22 Z" fill="#f7f7f2" stroke="#c9ccd2" stroke-width="1"/>
        ${eye}${mouth}
        <path d="M42 16 Q38 40 46 70 Q52 40 64 24 Q58 50 52 74 Q62 46 70 22 Z" fill="url(#ha${n})"/>
        <path d="M40 78 Q46 74 54 80 L52 92 Q50 98 46 96 Q48 90 44 88 Q42 94 38 92 Q40 86 38 82 Z" fill="#d6dde4" stroke="#7d8796" stroke-width="1.2"/>
        <path d="M80 78 Q74 74 66 80 L68 92 Q70 98 74 96 Q72 90 76 88 Q78 94 82 92 Q80 86 82 82 Z" fill="#d6dde4" stroke="#7d8796" stroke-width="1.2"/>
      </svg>`;
    }
    if (kind === 'hitodama') {
      // あおじろく もえる ひとだま
      return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><defs>${commonDefs(n)}
        <radialGradient id="fi${n}" cx="50%" cy="68%" r="60%">
          <stop offset="0" stop-color="#f2fffb"/><stop offset=".35" stop-color="#8dffe0"/><stop offset=".75" stop-color="#1fb39a" stop-opacity=".85"/><stop offset="1" stop-color="#0b5b6e" stop-opacity="0"/></radialGradient>
        </defs>
        <ellipse cx="60" cy="88" rx="50" ry="48" fill="#3dffc8" opacity=".35" filter="url(#gl${n})"/>
        <path d="M60 136 C26 136 18 104 30 82 C40 64 34 46 46 28 C46 46 56 50 58 34 C62 18 76 12 80 2 C80 22 92 34 90 56 C100 60 104 74 100 92 C98 120 84 136 60 136 Z"
          fill="url(#fi${n})" filter="url(#ws${n})"/>
        ${hollowEyes(n, 48, 74, 90, face, '#1affd0')}
        ${scaryMouth(n, 61, 116, face)}
      </svg>`;
    }
    // さまよう霊(しっぽの ながい すけた おばけ)
    return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg"><defs>${commonDefs(n)}
      <radialGradient id="bo${n}" cx="50%" cy="28%" r="75%">
        <stop offset="0" stop-color="#ffffff" stop-opacity=".97"/><stop offset=".55" stop-color="#d4dcff" stop-opacity=".8"/><stop offset="1" stop-color="#8a98d0" stop-opacity="0"/></radialGradient>
      </defs>
      <path d="M60 8 C88 8 100 32 100 58 C100 80 96 96 104 112 C92 106 88 118 78 112 C72 126 62 116 56 136 C52 116 42 122 36 110 C28 116 20 108 14 114 C24 96 20 80 20 58 C20 32 32 8 60 8 Z"
        fill="#aebcff" opacity=".45" filter="url(#gl${n})"/>
      <g filter="url(#ws${n})">
        <path d="M60 8 C88 8 100 32 100 58 C100 80 96 96 104 112 C92 106 88 118 78 112 C72 126 62 116 56 136 C52 116 42 122 36 110 C28 116 20 108 14 114 C24 96 20 80 20 58 C20 32 32 8 60 8 Z" fill="url(#bo${n})"/>
        <path d="M24 60 C12 64 6 76 2 92 C10 84 18 80 26 80 Z" fill="url(#bo${n})"/>
        <path d="M96 60 C108 64 114 76 118 92 C110 84 102 80 94 80 Z" fill="url(#bo${n})"/>
      </g>
      ${hollowEyes(n, 46, 74, 50, face, '#ff3030')}
      ${scaryMouth(n, 60, 80, face)}
    </svg>`;
  }

// ===== ふえた ようかいの 絵 =====
function yokaiSVG3(id, face) {
  const n = ++gid;
  const open = '<svg viewBox="0 0 160 180" xmlns="http://www.w3.org/2000/svg">';
  let s = '';

  if (id === 'zashikiwarashi') {
    const line = '#8a5030';
    const [kD, kB] = kimono(n, '#ef5350', '#8e1c2a', '#4a0a14');
    s += yDefs(n, '#ffe8cc', '#f0c49a', '#b8805a').replace('</defs>', kD + '</defs>') + kB;
    s += `<path d="M44 72 Q40 24 80 22 Q120 24 116 72 L118 98 L104 98 L104 56 Q80 48 56 56 L56 98 L42 98Z" fill="#141014"/>
      <ellipse cx="80" cy="70" rx="28" ry="30" fill="url(#sk${n})" stroke="${line}" stroke-width="2"/>
      <path d="M50 60 Q50 32 80 32 Q110 32 110 60Z" fill="#141014"/>
      <ellipse cx="64" cy="82" rx="6" ry="3.5" fill="#ff8a9a" opacity=".7"/><ellipse cx="96" cy="82" rx="6" ry="3.5" fill="#ff8a9a" opacity=".7"/>`;
    if (face === 'oops') s += yEye(n, 69, 72, 5, 5, '#000', 'oops', false, line) + yEye(n, 91, 72, 5, 5, '#000', 'oops', false, line) + wavyMouth(80, 88, 12, line);
    else if (face === 'laugh') s += `<path d="M64 72 q5 -5 10 0 M86 72 q5 -5 10 0" stroke="#141014" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M73 84 Q80 94 87 84Z" fill="#8a1a2a"/>`;
    else s += `<ellipse cx="70" cy="72" rx="3.2" ry="4.2" fill="#141014"/><ellipse cx="90" cy="72" rx="3.2" ry="4.2" fill="#141014"/><circle cx="71" cy="70.5" r="1.1" fill="#fff"/><circle cx="91" cy="70.5" r="1.1" fill="#fff"/>
      <path d="M75 86 Q80 89 85 86" stroke="#8a1a2a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    return open + s + '</svg>';
  }

  if (id === 'karasutengu') {
    const line = '#0a0a10';
    s += `<defs><radialGradient id="g${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#5a5a72"/><stop offset=".6" stop-color="#2a2a3a"/><stop offset="1" stop-color="#0e0e16"/></radialGradient>
      <linearGradient id="wg${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a4a"/><stop offset="1" stop-color="#0a0a10"/></linearGradient>
      <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      <path d="M58 104 Q10 80 4 26 Q26 44 30 32 Q40 54 46 40 Q52 64 62 56 Q64 80 70 90Z" fill="url(#wg${n})" stroke="#000" stroke-width="1.5"/>
      <path d="M102 104 Q150 80 156 26 Q134 44 130 32 Q120 54 114 40 Q108 64 98 56 Q96 80 90 90Z" fill="url(#wg${n})" stroke="#000" stroke-width="1.5"/>
      <path d="M38 140 H122 L128 176 H32Z" fill="#455a64" stroke="#1a2430" stroke-width="2"/>
      <path d="M42 106 Q80 92 118 106 L122 144 L38 144Z" fill="#f4f0e4" stroke="#8a8070" stroke-width="2"/>
      ${[[60, 116], [100, 116]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#f5d060" stroke="#9a7a10" stroke-width="1.2"/>`).join('')}
      <path d="M128 70 L136 176" stroke="#6a4a20" stroke-width="5" stroke-linecap="round"/><circle cx="128" cy="68" r="7" fill="none" stroke="#c0a040" stroke-width="3"/>
      <circle cx="132" cy="112" r="8" fill="#3a3a4a" stroke="${line}" stroke-width="1.5"/><circle cx="34" cy="138" r="8" fill="#3a3a4a" stroke="${line}" stroke-width="1.5"/>
      <path d="M60 30 L66 14 L72 28 L80 10 L88 28 L94 14 L100 30Z" fill="#1a1a24"/>
      <ellipse cx="80" cy="58" rx="30" ry="30" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
      <path d="M71 28 L80 20 L89 28 L87 36 H73Z" fill="#111" stroke="#000"/>`;
    s += yEye(n, 67, 54, 7, 6, '#e53935', face, true, line) + yEye(n, 93, 54, 7, 6, '#e53935', face, true, line);
    if (face !== 'oops') s += `<path d="M58 44 L74 50 M102 44 L86 50" stroke="#fafafa" stroke-width="3" stroke-linecap="round"/>`;
    if (face === 'laugh') s += `<path d="M66 64 Q80 58 94 64 L80 80Z" fill="#f9a825" stroke="#8a5a00" stroke-width="2"/><path d="M68 72 L92 72 L80 96Z" fill="#f9a825" stroke="#8a5a00" stroke-width="2"/><path d="M70 70 Q80 76 90 70" fill="#5a0a0a"/>`;
    else s += `<path d="M66 64 Q80 58 94 64 L80 96Z" fill="#f9a825" stroke="#8a5a00" stroke-width="2"/><path d="M70 74 Q80 78 90 74" stroke="#8a5a00" stroke-width="1.5" fill="none"/>`;
    if (face === 'oops') s += sweat();
    return open + s + '</svg>';
  }

  if (id === 'tanuki') {
    const line = '#3e2412';
    s += yDefs(n, '#c49a6c', '#8d6038', '#4a2e14');
    s += `<g transform="rotate(-30 120 140)"><ellipse cx="120" cy="140" rx="14" ry="30" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
        <path d="M107 128 Q120 132 133 128 M106 146 Q120 150 134 146" stroke="#2a1608" stroke-width="5" fill="none"/></g>
      <ellipse cx="64" cy="168" rx="13" ry="8" fill="#4a2e14"/><ellipse cx="96" cy="168" rx="13" ry="8" fill="#4a2e14"/>
      <ellipse cx="80" cy="128" rx="34" ry="40" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
      <ellipse cx="80" cy="136" rx="22" ry="28" fill="#f0dcc0"/>
      <ellipse cx="46" cy="118" rx="9" ry="14" fill="#4a2e14" transform="rotate(20 46 118)"/><ellipse cx="114" cy="118" rx="9" ry="14" fill="#4a2e14" transform="rotate(-20 114 118)"/>
      <circle cx="52" cy="40" r="11" fill="#4a2e14"/><circle cx="108" cy="40" r="11" fill="#4a2e14"/>
      <ellipse cx="80" cy="64" rx="38" ry="31" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
      <ellipse cx="80" cy="80" rx="18" ry="12" fill="#f0dcc0"/>
      <ellipse cx="63" cy="64" rx="14" ry="10" fill="#2a1608" transform="rotate(-12 63 64)"/><ellipse cx="97" cy="64" rx="14" ry="10" fill="#2a1608" transform="rotate(12 97 64)"/>
      <path d="M80 34 Q66 24 70 10 Q84 16 80 34Z" fill="#43a047" stroke="#1b5e20" stroke-width="1.5"/><path d="M80 34 Q76 22 72 13" stroke="#1b5e20" stroke-width="1.2" fill="none"/>
      <ellipse cx="80" cy="76" rx="6" ry="4.5" fill="#1a0a04"/>`;
    s += yEye(n, 63, 64, 6, 6, '#3a2010', face, false, line) + yEye(n, 97, 64, 6, 6, '#3a2010', face, false, line);
    if (face === 'laugh') s += `<path d="M70 82 Q80 96 90 82Z" fill="#5a0a14"/>`;
    else if (face === 'oops') s += wavyMouth(80, 86, 14, line);
    else s += `<path d="M72 82 Q76 87 80 82 Q84 87 88 82" stroke="${line}" stroke-width="2" fill="none"/>`;
    return open + s + '</svg>';
  }

  if (id === 'kitsune') {
    const line = '#8a7a60';
    s += `<defs><radialGradient id="g${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f3ecdf"/><stop offset="1" stop-color="#c8bca4"/></radialGradient>
      <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
      ${[[-40, 0], [0, 6], [40, 0]].map(([r]) => `<g transform="rotate(${r} 80 140)"><path d="M80 140 Q70 90 80 40 Q96 70 92 140Z" fill="url(#g${n})" stroke="${line}" stroke-width="2"/><path d="M78 52 Q80 40 80 40 Q88 52 88 62 Q82 60 78 52Z" fill="#ff9800"/></g>`).join('')}
      <ellipse cx="26" cy="60" rx="7" ry="10" fill="#4fc3f7" opacity=".85" filter="url(#bl${n})"/><ellipse cx="136" cy="56" rx="7" ry="10" fill="#4fc3f7" opacity=".85" filter="url(#bl${n})"/>
      <ellipse cx="66" cy="168" rx="11" ry="7" fill="url(#g${n})" stroke="${line}"/><ellipse cx="94" cy="168" rx="11" ry="7" fill="url(#g${n})" stroke="${line}"/>
      <path d="M50 108 Q80 96 110 108 L114 164 L46 164Z" fill="#d32f2f" stroke="#7a1010" stroke-width="2"/>
      <path d="M66 104 L80 128 L94 104" stroke="#fafafa" stroke-width="4" fill="none"/><rect x="50" y="134" width="60" height="8" fill="#fbc02d"/>
      <path d="M50 46 L44 10 L72 36Z" fill="url(#g${n})" stroke="${line}" stroke-width="2"/><path d="M52 40 L49 20 L64 36Z" fill="#ef5350"/>
      <path d="M110 46 L116 10 L88 36Z" fill="url(#g${n})" stroke="${line}" stroke-width="2"/><path d="M108 40 L111 20 L96 36Z" fill="#ef5350"/>
      <path d="M42 52 Q80 26 118 52 Q114 84 80 104 Q46 84 42 52Z" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
      <path d="M58 52 Q66 46 72 54 M102 52 Q94 46 88 54" stroke="#e53935" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M80 44 L76 36 M80 44 L84 36" stroke="#e53935" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="80" cy="96" rx="5" ry="3.5" fill="#222"/>`;
    s += yEye(n, 66, 64, 8, 5, '#ffb300', face, true, line) + yEye(n, 94, 64, 8, 5, '#ffb300', face, true, line);
    if (face === 'laugh') s += `<path d="M70 86 Q80 98 90 86Z" fill="#8a1a2a"/>`;
    else if (face === 'oops') s += wavyMouth(80, 88, 14, line);
    else s += `<path d="M72 86 Q76 90 80 86 Q84 90 88 86" stroke="${line}" stroke-width="2" fill="none"/>`;
    return open + s + '</svg>';
  }

  if (id === 'bakezouri') {
    const line = '#6a4a14';
    s += yDefs(n, '#f4e0a8', '#dcb868', '#9a7430');
    s += `<path d="M66 148 L60 172 M94 148 L100 172" stroke="#4a3010" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="56" cy="174" rx="8" ry="3.5" fill="#4a3010"/><ellipse cx="104" cy="174" rx="8" ry="3.5" fill="#4a3010"/>
      <path d="M44 90 L22 74 M116 90 L138 74" stroke="#4a3010" stroke-width="4" stroke-linecap="round"/>
      <rect x="42" y="18" width="76" height="136" rx="38" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
      ${[40, 56, 72, 88, 104, 120, 136].map(y => `<path d="M48 ${y} Q80 ${y + 4} 112 ${y}" stroke="#b8924a" stroke-width="1.4" fill="none" opacity=".7"/>`).join('')}
      <path d="M80 38 L54 104 M80 38 L106 104" stroke="#c62828" stroke-width="7" stroke-linecap="round"/><circle cx="80" cy="38" r="5" fill="#8e1c1c"/>`;
    s += yEye(n, 80, 76, 13, 12, '#3a2010', face, false, line);
    if (face === 'oops') s += wavyMouth(80, 118, 22, line);
    else {
      const big = face === 'laugh';
      s += `<path d="M64 112 Q80 ${big ? 132 : 124} 96 112 Q80 118 64 112Z" fill="#3a0a14" stroke="${line}" stroke-width="1.5"/>
        <path d="M74 ${big ? 122 : 118} Q74 ${big ? 150 : 140} 86 ${big ? 150 : 142} Q92 ${big ? 138 : 132} 86 ${big ? 122 : 118}Z" fill="${TONGUE}" stroke="${TONGUE_LINE}" stroke-width="1.5"/>`;
    }
    return open + s + '</svg>';
  }

  if (id === 'mokumokuren') {
    const line = '#5a3a14';
    s += `<rect x="18" y="12" width="124" height="160" rx="3" fill="#f6f0e0" stroke="#6a4a20" stroke-width="5"/>
      <path d="M59 12 V172 M101 12 V172 M18 52 H142 M18 92 H142 M18 132 H142" stroke="#8a5a2a" stroke-width="4"/>
      <path d="M120 140 l8 -6 l4 10 l-6 8z" fill="#3a2a1a" opacity=".6"/><path d="M30 20 l10 4 l-4 8z" fill="#3a2a1a" opacity=".5"/>`;
    const pos = [[38, 32, 9], [80, 34, 11], [122, 30, 8], [38, 72, 10], [80, 72, 13], [122, 74, 10], [40, 112, 8], [80, 112, 10], [120, 112, 9], [80, 152, 9], [38, 152, 7]];
    for (const [x, y, r] of pos) s += yEye(n, x, y, r, r * 0.75, '#3a2010', face, false, line);
    if (face === 'oops') s += sweat();
    return open + s + '</svg>';
  }

  if (id === 'chibidokuro') {
    const line = '#5a5038', bone = '#f3ecd6';
    s += `<defs><radialGradient id="bn${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fffdf0"/><stop offset=".6" stop-color="#e6dcc0"/><stop offset="1" stop-color="#9a8e70"/></radialGradient>
      <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
    const b = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${line}" stroke-width="8" stroke-linecap="round"/><path d="M${x1} ${y1} L${x2} ${y2}" stroke="${bone}" stroke-width="5" stroke-linecap="round"/>`;
    s += b(80, 100, 80, 146) + b(66, 112, 94, 112) + b(68, 122, 92, 122) + b(70, 132, 90, 132)
      + b(62, 110, 40, 92) + b(98, 110, 120, 92) + b(80, 146, 64, 174) + b(80, 146, 96, 174)
      + `<circle cx="40" cy="90" r="6" fill="${bone}" stroke="${line}" stroke-width="1.5"/><circle cx="120" cy="90" r="6" fill="${bone}" stroke="${line}" stroke-width="1.5"/>
      <path d="M38 58 Q36 16 80 14 Q124 16 122 58 Q122 78 108 88 L106 100 H54 L52 88 Q38 78 38 58Z" fill="url(#bn${n})" stroke="${line}" stroke-width="2.5"/>`;
    if (face === 'oops') s += `<ellipse cx="64" cy="58" rx="12" ry="13" fill="#1a1010"/><ellipse cx="96" cy="58" rx="12" ry="13" fill="#1a1010"/>` +
      [64, 96].map(x => `<path d="M${x} 58 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0" stroke="#ffd0d0" stroke-width="1.6" fill="none"/>`).join('');
    else s += `<ellipse cx="64" cy="58" rx="12" ry="${face === 'laugh' ? 9 : 13}" fill="#1a1010"/><ellipse cx="96" cy="58" rx="12" ry="${face === 'laugh' ? 9 : 13}" fill="#1a1010"/>
      <circle cx="66" cy="60" r="5" fill="#7cffb0" opacity=".6" filter="url(#bl${n})"/><circle cx="94" cy="60" r="5" fill="#7cffb0" opacity=".6" filter="url(#bl${n})"/>
      <circle cx="66" cy="60" r="2" fill="#e0fff0"/><circle cx="94" cy="60" r="2" fill="#e0fff0"/>`;
    s += `<path d="M76 72 L80 80 L84 72 Q80 69 76 72Z" fill="#1a1010"/>`;
    for (let x = 58; x < 102; x += 8) s += `<rect x="${x}" y="${face === 'laugh' ? 84 : 88}" width="7" height="${face === 'laugh' ? 14 : 10}" rx="1.5" fill="#fffbea" stroke="${line}" stroke-width="1"/>`;
    return open + s + '</svg>';
  }

  if (id === 'umibouzu') {
    const line = '#05080f';
    s += `<defs><radialGradient id="g${n}" cx="40%" cy="25%" r="85%"><stop offset="0" stop-color="#4a5a80"/><stop offset=".55" stop-color="#1e2a48"/><stop offset="1" stop-color="#070c18"/></radialGradient>
      <linearGradient id="w${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fc3f7"/><stop offset="1" stop-color="#0d47a1"/></linearGradient>
      <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <ellipse cx="80" cy="96" rx="74" ry="84" fill="#2a4a8a" opacity=".35" filter="url(#bl${n})"/>
      <path d="M18 160 Q14 34 80 22 Q146 34 142 160Z" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
      <path d="M40 60 Q46 40 62 32" stroke="#8aa0d0" stroke-width="5" fill="none" opacity=".5" stroke-linecap="round"/>
      <path d="M30 120 q2 10 0 16 M128 110 q2 12 -1 20" stroke="#4fc3f7" stroke-width="3" fill="none" opacity=".7"/>`;
    if (face === 'oops') s += yEye(n, 58, 82, 16, 16, '#000', 'oops', false, line) + yEye(n, 102, 82, 16, 16, '#000', 'oops', false, line) + wavyMouth(80, 124, 30, '#4fc3f7');
    else {
      const r = face === 'laugh' ? 11 : 16;
      s += `<circle cx="58" cy="82" r="${r + 5}" fill="#ffe066" opacity=".45" filter="url(#bl${n})"/><circle cx="102" cy="82" r="${r + 5}" fill="#ffe066" opacity=".45" filter="url(#bl${n})"/>
        <ellipse cx="58" cy="82" rx="16" ry="${r}" fill="#ffe066" stroke="#5a4a00" stroke-width="2"/><ellipse cx="102" cy="82" rx="16" ry="${r}" fill="#ffe066" stroke="#5a4a00" stroke-width="2"/>
        <ellipse cx="58" cy="82" rx="6" ry="${Math.min(r, 10)}" fill="#000"/><ellipse cx="102" cy="82" rx="6" ry="${Math.min(r, 10)}" fill="#000"/>
        <circle cx="55" cy="77" r="2.4" fill="#fff"/><circle cx="99" cy="77" r="2.4" fill="#fff"/>
        <path d="M40 60 L72 70 M120 60 L88 70" stroke="#05080f" stroke-width="6" stroke-linecap="round"/>`;
      s += face === 'laugh' ? `<path d="M48 112 Q80 106 112 112 Q104 146 80 148 Q56 146 48 112Z" fill="#05080f" stroke="#4fc3f7" stroke-width="1.5"/><path d="M54 114 l5 7 l5 -6 l5 7 l5 -6 l5 7 l5 -6 l5 7 l5 -6 l5 7 l5 -6" stroke="#cfe8ff" stroke-width="2" fill="none"/>`
        : `<path d="M54 122 Q80 114 106 122" stroke="#05080f" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    }
    s += `<path d="M0 180 V150 Q14 138 28 150 T56 150 T84 150 T112 150 T140 150 T168 150 V180Z" fill="url(#w${n})"/>
      <path d="M0 150 Q14 138 28 150 T56 150 T84 150 T112 150 T140 150 T168 150" stroke="#e8f8ff" stroke-width="3" fill="none"/>
      <path d="M0 168 Q20 160 40 168 T80 168 T120 168 T160 168" stroke="#bfe8ff" stroke-width="2" fill="none" opacity=".7"/>`;
    return open + s + '</svg>';
  }
  return open + '</svg>';
}
