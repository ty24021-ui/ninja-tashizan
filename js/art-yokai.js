'use strict';
// 妖怪の絵
  // ==YOKAI-ART-START==
  // ===== ようかいの絵(SVG) =====
  Object.assign(ONI, {
    karakasa:   { name: 'からかさおばけ',   yokai: true, lines: ['ベロベロ〜', 'ケケケ!'] },
    chouchin:   { name: 'ちょうちんおばけ', yokai: true, lines: ['ケケケ!', 'うらめしや〜'] },
    ittan:      { name: 'いったんもめん',   yokai: true, size: 'm', lines: ['ひらひら〜', 'つかまえて ごらん'] },
    hitotsume_kozou: { name: 'ひとつめこぞう', yokai: true, lines: ['ベ〜ッ!', 'ハズレ〜'] },
    kappa:      { name: 'かっぱ',           yokai: true, lines: ['キュウリ くれ〜', 'ケケッ!'] },
    nopperabou: { name: 'のっぺらぼう',     yokai: true, lines: ['ばあ〜!', 'ニヤリ…'] },
    nurikabe:   { name: 'ぬりかべ',         yokai: true, size: 'm', lines: ['とおさないぞ〜', 'ぬり〜'] },
    rokurokubi: { name: 'ろくろくび',       yokai: true, size: 'l', lines: ['ケケケ…', 'のびる〜'] },
    daitengu:   { name: 'だいてんぐ',       yokai: true, size: 'l', boss: 2, lines: ['かっかっか!', 'しゅぎょうが たりん!'] },
  });
  ONI_ORDER.length = 0;
  ONI_ORDER.push(...Object.keys(ONI));

  // 目: x,y=いち rx,ry=おおきさ iris=くろめの いろ slit=ほそい ひとみ
  function yEye(n, x, y, rx, ry, iris, face, slit, line) {
    if (face === 'oops') {
      const r = Math.max(rx, ry);
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8dc" stroke="${line}" stroke-width="1.5"/>
        <path d="M${x} ${y} m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0" stroke="#2a1a1a" stroke-width="1.8" fill="none" transform="scale(${r / 9})" transform-origin="${x} ${y}"/>`;
    }
    if (face === 'laugh') ry = Math.max(4, ry * 0.55);
    const ir = Math.min(rx, ry) * 0.72;
    const pupil = slit ? `<ellipse cx="${x}" cy="${y}" rx="${ir * 0.25}" ry="${ir * 0.9}" fill="#000"/>` : `<circle cx="${x}" cy="${y}" r="${ir * 0.5}" fill="#000"/>`;
    return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff8dc" stroke="${line}" stroke-width="1.5"/>
      <circle cx="${x}" cy="${y}" r="${ir}" fill="${iris}"/>${pupil}
      <circle cx="${x - ir * 0.35}" cy="${y - ir * 0.4}" r="${Math.max(1.3, ir * 0.22)}" fill="#fff"/>`;
  }
  function yDefs(n, c1, c2, c3) {
    return `<defs>
      <radialGradient id="g${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient>
      <radialGradient id="sk${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffe8cc"/><stop offset=".6" stop-color="#f0c49a"/><stop offset="1" stop-color="#b8805a"/></radialGradient>
      <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="gw${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
      <filter id="ws${n}" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="${n % 40}">
          <animate attributeName="baseFrequency" values="0.02;0.03;0.02" dur="3s" repeatCount="indefinite"/>
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" scale="9"/>
      </filter></defs>`;
  }
  const TONGUE = '#ff5a6a', TONGUE_LINE = '#a01830';
  function wavyMouth(x, y, w, line) {
    const s = w / 4;
    return `<path d="M${x - w / 2} ${y} q${s / 2} -4 ${s} 0 q${s / 2} 4 ${s} 0 q${s / 2} -4 ${s} 0 q${s / 2} 4 ${s} 0" stroke="${line}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }
  // きもの: [defsに入れる グラデーション, からだの 絵]
  function kimono(n, c1, c2, line) {
    return [`<linearGradient id="km${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`, `
      <path d="M50 112 Q80 100 110 112 L118 166 L42 166 Z" fill="url(#km${n})" stroke="${line}" stroke-width="2"/>
      <path d="M50 112 Q30 124 32 148 L52 146Z" fill="url(#km${n})" stroke="${line}" stroke-width="2"/>
      <path d="M110 112 Q130 124 128 148 L108 146Z" fill="url(#km${n})" stroke="${line}" stroke-width="2"/>
      <path d="M68 108 L80 132 L92 108" stroke="#f4efe2" stroke-width="4" fill="none"/>
      <rect x="46" y="134" width="68" height="10" fill="#c9a227" stroke="#7a5a10" stroke-width="1.5"/>
      <circle cx="36" cy="150" r="7" fill="url(#sk${n})" stroke="#8a5030" stroke-width="1.5"/>
      <circle cx="124" cy="150" r="7" fill="url(#sk${n})" stroke="#8a5030" stroke-width="1.5"/>
      <ellipse cx="66" cy="168" rx="9" ry="4" fill="url(#sk${n})"/><ellipse cx="94" cy="168" rx="9" ry="4" fill="url(#sk${n})"/>
      <rect x="54" y="170" width="24" height="5" rx="2" fill="#7a4a20"/><rect x="82" y="170" width="24" height="5" rx="2" fill="#7a4a20"/>
      <rect x="57" y="175" width="5" height="5" fill="#4a2a10"/><rect x="71" y="175" width="5" height="5" fill="#4a2a10"/>
      <rect x="85" y="175" width="5" height="5" fill="#4a2a10"/><rect x="99" y="175" width="5" height="5" fill="#4a2a10"/>`];
  }

  function yokaiSVG(id, face) {
    const n = ++gid;
    const open = '<svg viewBox="0 0 160 180" xmlns="http://www.w3.org/2000/svg">';
    let s = '';

    if (id === 'karakasa') {
      const line = '#3a0618';
      s += yDefs(n, '#f06a90', '#b0285a', '#5a0c2a');
      s += `<path d="M80 90 V136" stroke="#8a5a2a" stroke-width="9" stroke-linecap="round"/>
        <path d="M80 132 Q80 150 78 162" stroke="#b8805a" stroke-width="12" stroke-linecap="round" fill="none"/>
        <path d="M80 132 Q80 150 78 162" stroke="#f0c49a" stroke-width="9" stroke-linecap="round" fill="none"/>
        <ellipse cx="82" cy="165" rx="12" ry="5" fill="url(#sk${n})" stroke="#8a5030" stroke-width="1.2"/>
        <rect x="66" y="168" width="32" height="6" rx="2" fill="#7a4a20"/><rect x="70" y="174" width="6" height="6" fill="#4a2a10"/><rect x="88" y="174" width="6" height="6" fill="#4a2a10"/>
        <path d="M80 10 C60 20 30 60 18 96 Q29 89 40 98 Q50 89 60 98 Q70 89 80 98 Q90 89 100 98 Q110 89 120 98 Q131 89 142 96 C130 60 100 20 80 10 Z" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
        <path d="M80 12 L40 96 M80 12 L60 97 M80 12 L100 97 M80 12 L120 96" stroke="#f3d9a4" stroke-width="1.3" opacity=".7"/>
        <path d="M34 80 Q80 66 126 80" stroke="#f3d9a4" stroke-width="1.2" fill="none" opacity=".5"/>
        <circle cx="80" cy="10" r="5" fill="#3a2010"/>`;
      s += yEye(n, 80, 52, 14, 13, '#3a2010', face, false, line);
      if (face === 'oops') s += wavyMouth(80, 80, 26, line) + `<path d="M84 82 Q86 96 82 104 Q78 98 80 84Z" fill="${TONGUE}" stroke="${TONGUE_LINE}"/>`;
      else {
        const big = face === 'laugh';
        s += `<path d="M62 74 Q80 ${big ? 94 : 86} 98 74 Q80 ${big ? 82 : 80} 62 74Z" fill="#3a0a14" stroke="${line}" stroke-width="1.5"/>
          <path d="M78 ${big ? 82 : 79} Q${big ? 76 : 82} ${big ? 116 : 104} ${big ? 62 : 96} ${big ? 120 : 108} Q${big ? 70 : 104} ${big ? 102 : 96} 90 ${big ? 82 : 79}Z" fill="${TONGUE}" stroke="${TONGUE_LINE}" stroke-width="1.5"/>`;
      }
      return open + s + '</svg>';
    }

    if (id === 'chouchin') {
      const line = '#5a2a08';
      s += yDefs(n, '#fff6d0', '#ffb347', '#b8581a');
      s += `<ellipse cx="80" cy="90" rx="58" ry="66" fill="#ffae30" opacity=".45" filter="url(#gw${n})"/>
        <path d="M80 26 V6 M74 6 H86" stroke="#2a1a10" stroke-width="3"/>
        <ellipse cx="80" cy="88" rx="46" ry="56" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>`;
      for (let y = 44; y <= 132; y += 11) {
        const w = 46 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 88) / 56, 2)));
        s += `<path d="M${80 - w} ${y} Q80 ${y + 6} ${80 + w} ${y}" stroke="#a0521a" stroke-width="1.3" fill="none" opacity=".55"/>`;
      }
      s += `<rect x="58" y="26" width="44" height="12" rx="3" fill="#2a1a10"/><rect x="60" y="138" width="40" height="12" rx="3" fill="#2a1a10"/>`;
      if (face === 'oops') {
        s += yEye(n, 64, 72, 11, 11, '#3a2010', face, false, line) + yEye(n, 98, 66, 7, 7, '#3a2010', face, false, line) + wavyMouth(80, 104, 34, line);
      } else {
        s += yEye(n, 64, 72, 13, 12, '#8a1a00', face, true, line) + yEye(n, 98, 64, 8, 7, '#8a1a00', face, true, line);
        const big = face === 'laugh';
        s += `<path d="M44 ${big ? 94 : 98} L54 104 L62 98 L70 106 L80 100 L90 108 L100 100 L116 ${big ? 92 : 96} Q84 ${big ? 132 : 116} 44 ${big ? 94 : 98}Z" fill="#3a0a0a" stroke="${line}" stroke-width="1.5"/>
          <path d="M84 ${big ? 112 : 106} Q90 ${big ? 146 : 132} 110 ${big ? 150 : 134} Q116 ${big ? 134 : 122} 100 ${big ? 108 : 104}Z" fill="${TONGUE}" stroke="${TONGUE_LINE}" stroke-width="1.5"/>`;
      }
      return open + s + '</svg>';
    }

    if (id === 'ittan') {
      const line = '#8a90a4';
      s += `<defs><linearGradient id="cl${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e6e9f2"/><stop offset="1" stop-color="#b8bdcc"/></linearGradient>
        <filter id="ws${n}" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="${n % 40}">
        <animate attributeName="baseFrequency" values="0.02;0.032;0.02" dur="2.4s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="10"/></filter></defs>
        <g filter="url(#ws${n})">
          <path d="M56 16 Q80 8 104 16 L106 42 Q98 72 114 100 Q132 130 150 172 Q130 170 118 160 Q98 128 82 104 Q64 76 56 44 Z" fill="url(#cl${n})" stroke="${line}" stroke-width="1.8"/>
          <path d="M58 52 Q38 58 18 74 Q40 70 60 66Z" fill="url(#cl${n})" stroke="${line}" stroke-width="1.5"/>
          <path d="M104 54 Q124 50 142 60 Q122 66 104 68Z" fill="url(#cl${n})" stroke="${line}" stroke-width="1.5"/>
          <path d="M70 48 Q78 78 94 104 Q108 130 124 156" stroke="#c4c8d4" stroke-width="2" fill="none" opacity=".7"/>
        </g>`;
      if (face === 'oops') {
        s += `<path d="M66 28 l8 6 M74 28 l-8 6 M86 28 l8 6 M94 28 l-8 6" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>` + wavyMouth(80, 40, 14, '#222');
      } else if (face === 'laugh') {
        s += `<path d="M65 32 q5 -6 10 0 M85 32 q5 -6 10 0" stroke="#111" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M74 38 Q80 46 86 38Z" fill="#3a0a14"/>`;
      } else {
        s += `<path d="M64 23 L76 27 M96 23 L84 27" stroke="#555" stroke-width="2" stroke-linecap="round"/>
          <ellipse cx="70" cy="31" rx="4.5" ry="3.2" fill="#111"/><ellipse cx="90" cy="31" rx="4.5" ry="3.2" fill="#111"/>
          <circle cx="69" cy="30" r="1.2" fill="#fff"/><circle cx="89" cy="30" r="1.2" fill="#fff"/>`;
      }
      return open + s + '</svg>';
    }

    if (id === 'hitotsume_kozou' || id === 'nopperabou') {
      const line = '#8a5030';
      const [kDef, kBody] = id === 'hitotsume_kozou' ? kimono(n, '#5a7ac0', '#22345a', '#16223a') : kimono(n, '#8a6a4a', '#4a3220', '#2a1a0a');
      s += yDefs(n, '#ffe8cc', '#f0c49a', '#b8805a').replace('</defs>', kDef + '</defs>') + kBody;
      s += `<circle cx="44" cy="66" r="7" fill="url(#sk${n})" stroke="${line}" stroke-width="1.5"/><circle cx="116" cy="66" r="7" fill="url(#sk${n})" stroke="${line}" stroke-width="1.5"/>`;
      if (id === 'hitotsume_kozou') {
        s += `<circle cx="80" cy="66" r="38" fill="url(#sk${n})" stroke="${line}" stroke-width="2.5"/>
          <ellipse cx="66" cy="40" rx="12" ry="6" fill="#fff" opacity=".45"/>`;
        s += yEye(n, 80, 62, 17, 15, '#2a1a10', face, false, line);
        if (face === 'oops') s += wavyMouth(80, 90, 18, line);
        else {
          const big = face === 'laugh';
          s += `<path d="M70 86 Q80 ${big ? 98 : 92} 90 86 Q80 90 70 86Z" fill="#3a0a14" stroke="${line}"/>
            <path d="M76 89 Q78 ${big ? 120 : 110} 88 ${big ? 122 : 112} Q94 ${big ? 112 : 104} 86 89Z" fill="${TONGUE}" stroke="${TONGUE_LINE}" stroke-width="1.5"/>`;
        }
      } else {
        s += `<ellipse cx="80" cy="64" rx="33" ry="40" fill="url(#sk${n})" stroke="${line}" stroke-width="2.5"/>
          <path d="M48 56 Q46 26 80 22 Q114 26 112 56 Q106 34 80 32 Q54 34 48 56Z" fill="#1a1410"/>
          <path d="M74 24 Q78 8 94 10 Q88 16 84 24Z" fill="#1a1410"/>
          <ellipse cx="80" cy="70" rx="5" ry="9" fill="#d8a47a" opacity=".5" filter="url(#bl${n})"/>`;
        if (face === 'laugh') {
          s += `<path d="M58 78 Q80 104 102 78 Q80 90 58 78Z" fill="#2a0a0a" stroke="${line}" stroke-width="1.5"/>
            <path d="M62 80 l4 5 l4 -4 l4 5 l4 -4 l4 5 l4 -4 l4 5 l4 -4 l4 5" stroke="#f4eedc" stroke-width="1.8" fill="none"/>`;
        } else if (face === 'oops') {
          s += yEye(n, 66, 60, 8, 8, '#000', 'oops', false, line) + yEye(n, 94, 60, 8, 8, '#000', 'oops', false, line) + wavyMouth(80, 88, 18, line);
        }
      }
      return open + s + '</svg>';
    }

    if (id === 'kappa') {
      const line = '#1f4a22';
      s += yDefs(n, '#a8e89a', '#4aa858', '#1f5a2a');
      s += `<ellipse cx="80" cy="128" rx="42" ry="40" fill="#6a7a3a" stroke="#2a3010" stroke-width="2.5"/>
        <path d="M44 112 L58 104 L72 112 L72 128 L58 136 L44 128Z M88 112 L102 104 L116 112 L116 128 L102 136 L88 128Z" fill="none" stroke="#3a4a1a" stroke-width="2" opacity=".7"/>
        <ellipse cx="66" cy="166" rx="10" ry="12" fill="url(#g${n})" stroke="${line}" stroke-width="2"/><ellipse cx="94" cy="166" rx="10" ry="12" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
        <path d="M54 176 l4 -6 l4 6 l4 -6 l4 6 l4 -6 Z M86 176 l4 -6 l4 6 l4 -6 l4 6 l4 -6 Z" fill="#3d9a4a" stroke="${line}" stroke-width="1.5"/>
        <ellipse cx="80" cy="132" rx="28" ry="32" fill="#efe6a8" stroke="#8a8030" stroke-width="2"/>
        <path d="M62 124 Q80 128 98 124 M60 136 Q80 140 100 136 M62 148 Q80 152 98 148" stroke="#b8ae60" stroke-width="1.5" fill="none"/>
        <path d="M50 112 Q30 120 26 140" stroke="${line}" stroke-width="15" stroke-linecap="round" fill="none"/>
        <path d="M50 112 Q30 120 26 140" stroke="#4aa858" stroke-width="11" stroke-linecap="round" fill="none"/>
        <path d="M110 112 Q130 120 134 140" stroke="${line}" stroke-width="15" stroke-linecap="round" fill="none"/>
        <path d="M110 112 Q130 120 134 140" stroke="#4aa858" stroke-width="11" stroke-linecap="round" fill="none"/>
        <path d="M18 140 l4 10 l4 -6 l4 8 l4 -6 l4 4 l-6 -12Z M126 138 l6 12 l4 -4 l4 6 l4 -8 l4 6 l-4 -12Z" fill="#4aa858" stroke="${line}" stroke-width="1.5"/>
        <ellipse cx="80" cy="64" rx="38" ry="35" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
        <path d="M42 50 L46 36 L53 46 L58 32 L64 44 L70 30 L76 42 L80 28 L84 42 L90 30 L96 44 L102 32 L107 46 L114 36 L118 50 Q80 40 42 50Z" fill="#14240f"/>
        <ellipse cx="80" cy="34" rx="22" ry="7" fill="#e6eef6" stroke="#7a8a98" stroke-width="2"/>
        <ellipse cx="74" cy="32" rx="8" ry="2" fill="#fff" opacity=".8"/>`;
      s += yEye(n, 63, 60, 9, 10, '#2a1a10', face, false, line) + yEye(n, 97, 60, 9, 10, '#2a1a10', face, false, line);
      if (face === 'laugh') {
        s += `<path d="M64 76 Q80 68 96 76 L90 82 Q80 80 70 82Z" fill="#f2c230" stroke="#8a6a08" stroke-width="2"/>
          <path d="M68 84 Q80 82 92 84 L88 98 Q80 102 72 98Z" fill="#f2c230" stroke="#8a6a08" stroke-width="2"/>
          <path d="M70 82 Q80 80 90 82 L89 85 Q80 83 71 85Z" fill="#5a0a0a"/>`;
      } else {
        s += `<path d="M64 78 Q80 70 96 78 L90 92 Q80 97 70 92Z" fill="#f2c230" stroke="#8a6a08" stroke-width="2"/>`;
        s += face === 'oops' ? wavyMouth(80, 86, 18, '#8a6a08') : `<path d="M68 84 Q80 88 92 84" stroke="#8a6a08" stroke-width="2" fill="none"/>`;
      }
      return open + s + '</svg>';
    }

    if (id === 'nurikabe') {
      const line = '#3e3a30';
      s += yDefs(n, '#dcd8cc', '#a8a496', '#6a665a');
      s += `<ellipse cx="54" cy="170" rx="14" ry="8" fill="#8a867a" stroke="${line}" stroke-width="2"/><ellipse cx="106" cy="170" rx="14" ry="8" fill="#8a867a" stroke="${line}" stroke-width="2"/>
        <ellipse cx="16" cy="104" rx="10" ry="12" fill="#9a968a" stroke="${line}" stroke-width="2"/><ellipse cx="144" cy="104" rx="10" ry="12" fill="#9a968a" stroke="${line}" stroke-width="2"/>
        <path d="M26 30 Q24 18 36 18 H124 Q136 18 134 30 L138 152 Q136 164 124 164 H36 Q24 164 22 152Z" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="48" cy="44" rx="10" ry="6" fill="#5a564a" opacity=".15"/><ellipse cx="114" cy="132" rx="14" ry="8" fill="#5a564a" opacity=".15"/>
        <ellipse cx="44" cy="140" rx="8" ry="5" fill="#5a564a" opacity=".12"/><ellipse cx="118" cy="50" rx="6" ry="9" fill="#5a564a" opacity=".12"/>
        <path d="M40 112 l8 6 l-4 8 l6 7 M116 30 l-6 10 l5 6 M110 140 l8 -6 l4 6" stroke="#4e4a3e" stroke-width="1.6" fill="none"/>`;
      s += yEye(n, 62, 66, 8, 9, '#2a2418', face, false, line) + yEye(n, 98, 66, 8, 9, '#2a2418', face, false, line);
      if (face !== 'oops') s += `<path d="M50 52 L72 56 M110 52 L88 56" stroke="${line}" stroke-width="5" stroke-linecap="round"/>`;
      if (face === 'laugh') s += `<path d="M54 92 H106 Q104 116 80 118 Q56 116 54 92Z" fill="#2a1010" stroke="${line}" stroke-width="2"/><path d="M56 94 H104" stroke="#f0ead8" stroke-width="4"/>`;
      else if (face === 'oops') s += wavyMouth(80, 100, 30, line);
      else s += `<path d="M56 100 Q80 106 104 100" stroke="${line}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      return open + s + '</svg>';
    }

    if (id === 'rokurokubi') {
      const line = '#a07868';
      s += `<defs><radialGradient id="sk${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fffaf6"/><stop offset=".6" stop-color="#f6e0d6"/><stop offset="1" stop-color="#c8a090"/></radialGradient>
        <linearGradient id="km${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c86a9a"/><stop offset="1" stop-color="#5a1a3a"/></linearGradient>
        <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter></defs>
        <path d="M44 128 Q80 114 116 128 L124 176 L36 176 Z" fill="url(#km${n})" stroke="#3a0a20" stroke-width="2"/>
        <path d="M44 128 Q24 140 28 166 L50 162Z M116 128 Q136 140 132 166 L110 162Z" fill="url(#km${n})" stroke="#3a0a20" stroke-width="2"/>
        <rect x="44" y="148" width="72" height="10" fill="#e0c050" stroke="#7a5a10" stroke-width="1.5"/>
        <circle cx="62" cy="134" r="3" fill="#fff" opacity=".6"/><circle cx="98" cy="140" r="3" fill="#fff" opacity=".6"/><circle cx="76" cy="164" r="3" fill="#fff" opacity=".6"/>
        <path d="M80 126 C46 106 122 98 102 78 C86 62 56 72 70 52" stroke="${line}" stroke-width="15" fill="none" stroke-linecap="round"/>
        <path d="M80 126 C46 106 122 98 102 78 C86 62 56 72 70 52" stroke="#f6e0d6" stroke-width="11" fill="none" stroke-linecap="round"/>
        <path d="M68 124 L80 138 L92 124" stroke="#f4efe2" stroke-width="4" fill="none"/>
        <ellipse cx="82" cy="4" rx="16" ry="8" fill="#141014"/><ellipse cx="60" cy="14" rx="9" ry="7" fill="#141014"/><ellipse cx="104" cy="14" rx="9" ry="7" fill="#141014"/>
        <path d="M58 40 Q56 10 82 8 Q108 10 106 40 Q100 22 82 22 Q64 22 58 40Z" fill="#141014"/>
        <path d="M100 6 L118 -2 M100 8 L116 12" stroke="#e0b020" stroke-width="2"/><circle cx="118" cy="-2" r="3" fill="#ff5a8a"/>
        <ellipse cx="82" cy="40" rx="22" ry="24" fill="url(#sk${n})" stroke="${line}" stroke-width="2"/>
        <path d="M60 36 Q66 22 82 24 Q98 22 104 36 Q96 28 82 30 Q68 28 60 36Z" fill="#141014"/>`;
      if (face === 'oops') {
        s += yEye(n, 73, 40, 6, 6, '#000', 'oops', false, line) + yEye(n, 91, 40, 6, 6, '#000', 'oops', false, line) + wavyMouth(82, 54, 12, '#a02040');
      } else if (face === 'laugh') {
        s += `<path d="M67 40 q6 -6 12 0 M85 40 q6 -6 12 0" stroke="#141014" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          <path d="M72 50 Q82 64 92 50 Q82 54 72 50Z" fill="#5a0a14" stroke="#a02040" stroke-width="1.5"/>
          <path d="M80 56 Q80 74 88 76 Q92 68 86 56Z" fill="${TONGUE}" stroke="${TONGUE_LINE}"/>`;
      } else {
        s += `<path d="M67 38 Q73 34 79 39 Q73 42 67 38Z M85 39 Q91 34 97 38 Q91 42 85 39Z" fill="#141014"/>
          <circle cx="74" cy="38.5" r="1.8" fill="#c01020"/><circle cx="90" cy="38.5" r="1.8" fill="#c01020"/>
          <path d="M76 52 Q82 56 88 52 Q82 54 76 52Z" fill="#d0103a" stroke="#a00a2a" stroke-width="1.5"/>`;
      }
      return open + s + '</svg>';
    }

    if (id === 'daitengu') {
      const line = '#5a0a0a';
      s += yDefs(n, '#ff8a70', '#d8322a', '#7a0e0a');
      s += `<linearGradient id="wg${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a4a"/><stop offset="1" stop-color="#0a0a10"/></linearGradient>`.replace(/^/, '');
      s = s.replace('</defs>', '') + '</defs>';
      s += `<path d="M58 104 Q8 78 2 22 Q24 42 28 30 Q38 52 44 38 Q50 62 60 54 Q62 80 70 90Z" fill="url(#wg${n})" stroke="#000" stroke-width="1.5"/>
        <path d="M102 104 Q152 78 158 22 Q136 42 132 30 Q122 52 116 38 Q110 62 100 54 Q98 80 90 90Z" fill="url(#wg${n})" stroke="#000" stroke-width="1.5"/>
        <path d="M14 40 Q34 70 56 92 M30 34 Q42 64 58 84 M146 40 Q126 70 104 92 M130 34 Q118 64 102 84" stroke="#5a5a6a" stroke-width="1.2" fill="none"/>
        <path d="M38 140 H122 L128 176 H32Z" fill="#4a5a82" stroke="#1a2440" stroke-width="2"/>
        <path d="M42 108 Q80 94 118 108 L122 144 L38 144Z" fill="#f4f0e4" stroke="#8a8070" stroke-width="2"/>
        <path d="M66 104 L80 128 L94 104" stroke="#2a3a6a" stroke-width="4" fill="none"/>
        ${[[60, 118], [68, 128], [92, 128], [100, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#f5d060" stroke="#9a7a10" stroke-width="1.2"/>`).join('')}
        <circle cx="36" cy="142" r="9" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
        <path d="M128 112 L139 62" stroke="#6a4a20" stroke-width="5" stroke-linecap="round"/>
        <path d="M140 62 Q124 50 126 30 Q134 44 140 40 Q136 26 146 14 Q150 30 150 40 Q158 32 160 46 Q154 60 140 62Z" fill="#3a8a3a" stroke="#1a4a1a" stroke-width="2"/>
        <path d="M140 60 L134 34 M140 60 L146 20 M140 60 L154 44" stroke="#1a4a1a" stroke-width="1.2"/>
        <circle cx="128" cy="114" r="9" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
        <path d="M40 70 Q30 40 50 26 Q60 10 80 16 Q100 10 110 26 Q130 40 120 70 Q128 90 112 104 Q100 92 96 98 Q80 110 64 98 Q60 92 48 104 Q32 90 40 70Z" fill="#f4f4f0" stroke="#b8b8b0" stroke-width="1.5"/>
        <ellipse cx="80" cy="62" rx="33" ry="33" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
        <path d="M70 30 L80 22 L90 30 L88 40 H72 Z" fill="#111" stroke="#000"/>
        <path d="M60 36 Q80 44 100 36" stroke="#c03030" stroke-width="2" fill="none"/>`;
      s += oniEyes(n, [[64, 54], [96, 54]], face, '#ffcc00', 3, line);
      if (face !== 'oops') s += `<path d="M52 42 Q62 40 74 48 M108 42 Q98 40 86 48" stroke="#fafafa" stroke-width="7" stroke-linecap="round" fill="none"/>`;
      s += `<path d="M56 80 Q60 112 80 120 Q100 112 104 80 Q92 92 80 90 Q68 92 56 80Z" fill="#f8f8f4" stroke="#c0c0b8" stroke-width="1.5"/>`;
      if (face === 'laugh') s += `<path d="M68 90 Q80 88 92 90 Q88 106 80 106 Q72 106 68 90Z" fill="#5a0606"/><path d="M70 91 H90" stroke="#f4eedc" stroke-width="2.5"/>`;
      else if (face === 'oops') s += wavyMouth(80, 98, 18, '#5a0606');
      else s += `<path d="M70 96 Q80 92 90 96" stroke="#5a0606" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      s += `<path d="M78 66 Q86 60 124 72 Q128 80 120 82 Q98 78 80 80Z" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
        <ellipse cx="96" cy="70" rx="10" ry="2.5" fill="#fff" opacity=".35"/>`;
      return open + s + '</svg>';
    }
    return yokaiSVG2(id, face);
  }
  // ==YOKAI-ART-END==
  // ==YOKAI2-ART-START==
  Object.assign(ONI, {
    yukionna:   { name: 'ゆきおんな',   yokai: true, size: 'm', lines: ['ふふふ…', 'こおらせて あげる'] },
    nekomata:   { name: 'ねこまた',     yokai: true, lines: ['ニャハハ!', 'シャーッ!'] },
    nurarihyon: { name: 'ぬらりひょん', yokai: true, lines: ['ほっほっほ', 'おじゃまするよ'] },
    gashadokuro:{ name: 'がしゃどくろ', yokai: true, size: 'xl', boss: 2, lines: ['ガシャガシャ!', 'カタカタカタ…'] },
  });
  ONI_ORDER.length = 0;
  ONI_ORDER.push(...Object.keys(ONI));

  function yokaiSVG2(id, face) {
    const n = ++gid;
    const open = '<svg viewBox="0 0 160 180" xmlns="http://www.w3.org/2000/svg">';
    let s = '';

    if (id === 'yukionna') {
      const line = '#7890b0';
      s += `<defs>
        <radialGradient id="sk${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e4f0fa"/><stop offset="1" stop-color="#a8c0d8"/></radialGradient>
        <linearGradient id="km${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#cfe4f4" stop-opacity=".95"/><stop offset="1" stop-color="#8aaed0" stop-opacity="0"/></linearGradient>
        <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>
        <ellipse cx="80" cy="90" rx="62" ry="80" fill="#bfe4ff" opacity=".25" filter="url(#bl${n})"/>
        ${[[22, 40], [138, 30], [14, 110], [146, 120], [30, 160], [132, 76]].map(([x, y]) =>
          `<path d="M${x - 5} ${y} H${x + 5} M${x} ${y - 5} V${y + 5} M${x - 4} ${y - 4} L${x + 4} ${y + 4} M${x + 4} ${y - 4} L${x - 4} ${y + 4}" stroke="#dff2ff" stroke-width="1.5" stroke-linecap="round"/>`).join('')}
        <path d="M50 40 Q48 8 80 6 Q112 8 110 40 L118 132 Q106 124 100 132 L100 62 Q80 52 60 62 L60 132 Q54 124 42 132Z" fill="#121018"/>
        <path d="M48 100 Q80 88 112 100 L126 178 L34 178Z" fill="url(#km${n})" stroke="#b0c8e0" stroke-width="1.5"/>
        <path d="M48 100 Q22 122 24 166 L44 156 Q42 128 56 110Z M112 100 Q138 122 136 166 L116 156 Q118 128 104 110Z" fill="url(#km${n})" stroke="#b0c8e0" stroke-width="1.5"/>
        <path d="M66 94 L80 120 L94 94" stroke="#8ab4dc" stroke-width="3" fill="none"/>
        <rect x="52" y="122" width="56" height="9" fill="#9cc8ec" opacity=".85"/>
        <ellipse cx="80" cy="50" rx="20" ry="24" fill="url(#sk${n})" stroke="${line}" stroke-width="1.8"/>
        <path d="M58 44 Q60 22 80 22 Q100 22 102 44 Q94 32 80 34 Q66 32 58 44Z" fill="#121018"/>
        <path d="M60 44 Q58 70 62 96 M100 44 Q102 70 98 96" stroke="#121018" stroke-width="5" fill="none"/>`;
      if (face === 'oops') {
        s += yEye(n, 72, 50, 5.5, 5.5, '#000', 'oops', false, line) + yEye(n, 88, 50, 5.5, 5.5, '#000', 'oops', false, line) + wavyMouth(80, 64, 10, '#6a6aa0');
      } else if (face === 'laugh') {
        s += `<path d="M67 51 q5 -5 10 0 M83 51 q5 -5 10 0" stroke="#121018" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <ellipse cx="80" cy="63" rx="3" ry="3.5" fill="#5a4a8a"/>
          <path d="M84 62 Q104 56 114 66 Q126 62 132 72 Q120 84 104 76 Q92 74 84 66Z" fill="#e6f6ff" opacity=".85" stroke="#b8dcf4"/>
          <circle cx="120" cy="70" r="1.6" fill="#fff"/><circle cx="108" cy="68" r="1.4" fill="#fff"/>`;
      } else {
        s += `<path d="M66 50 Q72 45 78 50 Q72 53 66 50Z M82 50 Q88 45 94 50 Q88 53 82 50Z" fill="#fff" stroke="#5a6a8a" stroke-width="1"/>
          <circle cx="72.5" cy="49.5" r="2.2" fill="#3aa8ff"/><circle cx="88.5" cy="49.5" r="2.2" fill="#3aa8ff"/>
          <path d="M65 45 L77 47 M95 45 L83 47" stroke="#121018" stroke-width="1.5"/>
          <path d="M76 63 Q80 65 84 63 Q80 61 76 63Z" fill="#7a6ab0"/>`;
      }
      return open + s + '</svg>';
    }

    if (id === 'nekomata') {
      const line = '#0a0a10';
      s += yDefs(n, '#7a7a8c', '#3a3a4a', '#16161e');
      s += `<path d="M98 150 Q146 140 138 100 Q134 80 148 66" stroke="${line}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <path d="M98 150 Q146 140 138 100 Q134 80 148 66" stroke="#3a3a4a" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M94 152 Q128 120 114 92 Q106 76 120 58" stroke="${line}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <path d="M94 152 Q128 120 114 92 Q106 76 120 58" stroke="#3a3a4a" stroke-width="9" fill="none" stroke-linecap="round"/>
        <ellipse cx="148" cy="58" rx="7" ry="10" fill="#b070ff" opacity=".8" filter="url(#bl${n})"/>
        <ellipse cx="120" cy="50" rx="7" ry="10" fill="#b070ff" opacity=".8" filter="url(#bl${n})"/>
        <ellipse cx="64" cy="166" rx="13" ry="9" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
        <ellipse cx="96" cy="166" rx="13" ry="9" fill="url(#g${n})" stroke="${line}" stroke-width="2"/>
        <ellipse cx="80" cy="128" rx="30" ry="36" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="80" cy="134" rx="17" ry="24" fill="#d8d4e4" opacity=".85"/>
        <path d="M56 110 Q40 104 34 90" stroke="${line}" stroke-width="15" stroke-linecap="round" fill="none"/>
        <path d="M56 110 Q40 104 34 90" stroke="#3a3a4a" stroke-width="11" stroke-linecap="round" fill="none"/>
        <path d="M104 110 Q120 104 126 90" stroke="${line}" stroke-width="15" stroke-linecap="round" fill="none"/>
        <path d="M104 110 Q120 104 126 90" stroke="#3a3a4a" stroke-width="11" stroke-linecap="round" fill="none"/>
        <circle cx="32" cy="88" r="8" fill="#d8d4e4" stroke="${line}" stroke-width="1.5"/><circle cx="128" cy="88" r="8" fill="#d8d4e4" stroke="${line}" stroke-width="1.5"/>
        <path d="M26 92 l-3 5 M31 95 l-1 6 M36 94 l1 5 M134 92 l3 5 M129 95 l1 6 M124 94 l-1 5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M48 54 L42 16 L72 40Z" fill="url(#g${n})" stroke="${line}" stroke-width="2"/><path d="M52 46 L48 26 L64 40Z" fill="#e88aa8"/>
        <path d="M112 54 L118 16 L88 40Z" fill="url(#g${n})" stroke="${line}" stroke-width="2"/><path d="M108 46 L112 26 L96 40Z" fill="#e88aa8"/>
        <ellipse cx="80" cy="66" rx="38" ry="32" fill="url(#g${n})" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="80" cy="80" rx="16" ry="11" fill="#d8d4e4" opacity=".9"/>`;
      s += yEye(n, 63, 62, 10, 9, '#ffd400', face, true, line) + yEye(n, 97, 62, 10, 9, '#ffd400', face, true, line);
      s += `<path d="M77 74 L83 74 L80 78Z" fill="#ff8aa8"/>
        <path d="M46 76 L64 78 M46 84 L64 82 M114 76 L96 78 M114 84 L96 82" stroke="#e8e8f0" stroke-width="1.2"/>`;
      if (face === 'laugh') s += `<path d="M68 81 Q80 100 92 81 Q80 86 68 81Z" fill="#5a0a14" stroke="${line}"/><path d="M71 82 l2 6 l2 -5 M85 82 l2 5 l2 -6" fill="#fff" stroke="#fff"/>`;
      else if (face === 'oops') s += wavyMouth(80, 84, 16, '#e8e8f0');
      else s += `<path d="M72 80 Q76 86 80 80 Q84 86 88 80" stroke="#e8e8f0" stroke-width="2" fill="none"/><path d="M74 82 l1.5 4 l1.5 -3.5 M83 82.5 l1.5 3.5 l1.5 -4" fill="#fff" stroke="#fff" stroke-width=".8"/>`;
      return open + s + '</svg>';
    }

    if (id === 'nurarihyon') {
      const line = '#8a5030';
      const [kDef, kBody] = kimono(n, '#7a5aa0', '#2a1a3a', '#1a0a2a');
      s += yDefs(n, '#ffe8cc', '#f0c49a', '#b8805a').replace('</defs>', kDef + '</defs>') + kBody;
      s += `<path d="M58 104 Q80 96 102 104 L104 116 Q80 108 56 116Z" fill="#1a0a2a"/>
        <circle cx="62" cy="122" r="5" fill="none" stroke="#e0c060" stroke-width="1.5"/><circle cx="98" cy="122" r="5" fill="none" stroke="#e0c060" stroke-width="1.5"/>
        <ellipse cx="50" cy="68" rx="6" ry="8" fill="url(#sk${n})" stroke="${line}" stroke-width="1.5"/>
        <path d="M54 76 Q40 44 58 20 Q80 -4 114 8 Q138 20 128 52 Q122 76 104 86 Q84 96 68 90 Q56 86 54 76Z" fill="url(#sk${n})" stroke="${line}" stroke-width="2.5"/>
        <ellipse cx="96" cy="22" rx="16" ry="8" fill="#fff" opacity=".4" transform="rotate(-15 96 22)"/>
        <path d="M84 30 Q100 22 118 30 M80 40 Q100 32 122 42" stroke="${line}" stroke-width="1.3" fill="none" opacity=".6"/>
        <path d="M56 64 Q60 56 76 58 M86 58 Q98 54 104 62" stroke="#f8f8f4" stroke-width="5" stroke-linecap="round" fill="none"/>
        <ellipse cx="80" cy="74" rx="6" ry="5" fill="#e8aa80" stroke="${line}" stroke-width="1.2"/>`;
      if (face === 'oops') {
        s += yEye(n, 66, 64, 5, 5, '#000', 'oops', false, line) + yEye(n, 94, 64, 5, 5, '#000', 'oops', false, line) + wavyMouth(80, 84, 14, line);
      } else if (face === 'laugh') {
        s += `<path d="M61 65 q5 -5 10 0 M89 65 q5 -5 10 0" stroke="#2a1a10" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M70 81 Q80 94 90 81 Q80 84 70 81Z" fill="#5a0a14"/>`;
      } else {
        s += `<path d="M60 65 Q66 62 72 65 Q66 68 60 65Z M88 65 Q94 62 100 65 Q94 68 88 65Z" fill="#fff" stroke="#5a3a20" stroke-width="1"/>
          <circle cx="67" cy="65" r="2" fill="#2a1a10"/><circle cx="95" cy="65" r="2" fill="#2a1a10"/>
          <path d="M60 63 Q66 60 72 63 M88 63 Q94 60 100 63" stroke="${line}" stroke-width="1.6" fill="none"/>
          <path d="M70 82 Q80 86 90 80" stroke="#5a2a10" stroke-width="2" fill="none" stroke-linecap="round"/>`;
      }
      s += `<path d="M72 88 Q80 104 88 88 Q80 92 72 88Z" fill="#f8f8f4" stroke="#c8c8c0" stroke-width="1"/>`;
      return open + s + '</svg>';
    }

    if (id === 'gashadokuro') {
      const bone = `url(#bn${n})`, line = '#5a5038';
      s += `<defs>
        <radialGradient id="bn${n}" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="#fffdf0"/><stop offset=".6" stop-color="#e6dcc0"/><stop offset="1" stop-color="#9a8e70"/></radialGradient>
        <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
        <filter id="gw${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter></defs>
        <ellipse cx="80" cy="96" rx="76" ry="86" fill="#6a2aa0" opacity=".45" filter="url(#gw${n})"/>
        <path d="M80 116 V180" stroke="${line}" stroke-width="12" stroke-linecap="round"/>
        <path d="M80 116 V180" stroke="#e6dcc0" stroke-width="8" stroke-linecap="round"/>`;
      for (let y = 130; y <= 170; y += 10) {
        s += `<path d="M80 ${y} Q52 ${y - 8} 44 ${y + 6} M80 ${y} Q108 ${y - 8} 116 ${y + 6}" stroke="${line}" stroke-width="7" fill="none" stroke-linecap="round"/>
          <path d="M80 ${y} Q52 ${y - 8} 44 ${y + 6} M80 ${y} Q108 ${y - 8} 116 ${y + 6}" stroke="#ece2c8" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      }
      s += `<path d="M38 124 Q80 114 122 124" stroke="${line}" stroke-width="8" fill="none" stroke-linecap="round"/>
        <path d="M38 124 Q80 114 122 124" stroke="#ece2c8" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${[[38, 124, 18, 92], [122, 124, 142, 92]].map(([x1, y1, x2, y2]) => `
          <path d="M${x1} ${y1} L${x2} ${y2}" stroke="${line}" stroke-width="9" stroke-linecap="round"/>
          <path d="M${x1} ${y1} L${x2} ${y2}" stroke="#ece2c8" stroke-width="6" stroke-linecap="round"/>
          <circle cx="${x1}" cy="${y1}" r="7" fill="${bone}" stroke="${line}" stroke-width="1.5"/>
          ${[-14, -5, 4, 13].map(d => `<path d="M${x2} ${y2} l${d * 0.6} -16" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M${x2} ${y2} l${d * 0.6} -16" stroke="#ece2c8" stroke-width="2.6" stroke-linecap="round"/>`).join('')}
          <circle cx="${x2}" cy="${y2}" r="7" fill="${bone}" stroke="${line}" stroke-width="1.5"/>`).join('')}
        <path d="M30 58 Q28 6 80 4 Q132 6 130 58 Q130 82 114 92 L112 102 H48 L46 92 Q30 82 30 58Z" fill="${bone}" stroke="${line}" stroke-width="2.5"/>
        <path d="M44 34 Q50 20 64 16" stroke="#fff" stroke-width="4" opacity=".6" fill="none" stroke-linecap="round"/>
        <path d="M100 20 l-6 10 l5 6" stroke="${line}" stroke-width="1.5" fill="none"/>`;
      if (face === 'oops') {
        s += `<ellipse cx="60" cy="58" rx="14" ry="15" fill="#1a1010"/><ellipse cx="100" cy="58" rx="14" ry="15" fill="#1a1010"/>
          ${[60, 100].map(x => `<path d="M${x} 58 m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0" stroke="#ffd0d0" stroke-width="1.6" fill="none"/>`).join('')}`;
      } else {
        const ry = face === 'laugh' ? 12 : 16;
        s += `<path d="M46 52 Q60 ${60 - ry} 74 56 Q72 ${58 + ry} 60 ${58 + ry * 0.8} Q46 ${58 + ry * 0.5} 46 52Z" fill="#1a1010"/>
          <path d="M114 52 Q100 ${60 - ry} 86 56 Q88 ${58 + ry} 100 ${58 + ry * 0.8} Q114 ${58 + ry * 0.5} 114 52Z" fill="#1a1010"/>
          <circle cx="62" cy="62" r="6" fill="#ff2020" opacity=".7" filter="url(#bl${n})"/><circle cx="98" cy="62" r="6" fill="#ff2020" opacity=".7" filter="url(#bl${n})"/>
          <circle cx="62" cy="62" r="2.4" fill="#ffd0a0"/><circle cx="98" cy="62" r="2.4" fill="#ffd0a0"/>`;
      }
      s += `<path d="M75 74 L80 86 L85 74 Q80 70 75 74Z" fill="#1a1010"/>`;
      for (let x = 52; x < 108; x += 8) s += `<rect x="${x}" y="92" width="7" height="11" rx="1.5" fill="#fffbea" stroke="${line}" stroke-width="1"/>`;
      const jd = face === 'laugh' ? 12 : face === 'oops' ? 4 : 2;
      if (face === 'laugh') s += `<path d="M52 103 H108 V${103 + jd} H52Z" fill="#1a1010"/>`;
      s += `<path d="M50 ${103 + jd} Q80 ${116 + jd} 110 ${103 + jd} L108 ${116 + jd} Q80 ${130 + jd} 52 ${116 + jd}Z" fill="${bone}" stroke="${line}" stroke-width="2"
        ${face === 'oops' ? 'transform="rotate(6 80 110)"' : ''}/>`;
      for (let x = 56; x < 104; x += 8) s += `<rect x="${x}" y="${104 + jd}" width="7" height="8" rx="1.5" fill="#fffbea" stroke="${line}" stroke-width="1" ${face === 'oops' ? 'transform="rotate(6 80 110)"' : ''}/>`;
      return open + s + '</svg>';
    }
    return yokaiSVG3(id, face);
  }
  // ==YOKAI2-ART-END==
