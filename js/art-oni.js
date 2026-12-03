'use strict';
// 鬼の絵
  // ==ONI-ART-START==
  // ===== 鬼の絵(SVG) =====
  // skin=はだの色 horns=角の数 eyes=目の数 angry=こわさ(1〜3) fangs=きばの大きさ club=金棒 aura=ほのお
  const ONI = {
    koni_red:    { name: 'あかこおに',     skin: '#e8503a', horns: 1, angry: 1, cute: true },
    koni_blue:   { name: 'あおこおに',     skin: '#3d7fe0', horns: 1, angry: 1, cute: true },
    koni_yellow: { name: 'きいろこおに',   skin: '#f0c030', horns: 1, angry: 1, cute: true },
    koni_green:  { name: 'みどりこおに',   skin: '#45b85a', horns: 1, angry: 1, cute: true },
    koni_boss:   { name: 'こおにの おやぶん', skin: '#f08a2a', horns: 2, angry: 1, cute: true, club: true, band: true, boss: 2, size: 'm' },
    akaoni:      { name: 'あかおに',       skin: '#d93a2b', horns: 2, angry: 2, club: true },
    aooni:       { name: 'あおおに',       skin: '#2f63c9', horns: 2, angry: 2, club: true },
    midorioni:   { name: 'みどりおに',     skin: '#2e9e55', horns: 2, angry: 2, club: true },
    aka_boss:    { name: 'あかおにの かしら', skin: '#b71c1c', horns: 2, angry: 2, club: true, muscle: true, band: true, fangs: 2, boss: 2, size: 'l' },
    kurooni:     { name: 'くろおに',       skin: '#40404e', horns: 2, angry: 2, club: true, muscle: true, eyeColor: '#ffd400' },
    murasakioni: { name: 'むらさきおに',   skin: '#7b3fb5', horns: 2, angry: 2, club: true, muscle: true },
    hitotsume:   { name: 'ひとつめおに',   skin: '#4f9a9a', horns: 1, eyes: 1, angry: 2, club: true, muscle: true },
    ooni:        { name: 'おおおに',       skin: '#8a5a3c', horns: 2, angry: 3, club: true, muscle: true, fangs: 2, boss: 2, size: 'xl' },
    kinoni:      { name: 'きんおに',       skin: '#d4a017', horns: 2, angry: 3, club: true, muscle: true, fangs: 2, eyeColor: '#ff3020', hair: '#5a2a00' },
    mitsume:     { name: 'みつめおに',     skin: '#5b2a86', horns: 2, eyes: 3, angry: 3, club: true, muscle: true, fangs: 2 },
    honoo:       { name: 'ほのおの おに',   skin: '#ff5a1f', horns: 2, angry: 3, club: true, muscle: true, fangs: 2, aura: true, hair: '#ffcf3a' },
    gozu:        { name: 'ごず(うしの おに)', skin: '#6b3f24', head: 'ox', angry: 3, club: true, muscle: true, aura: true, boss: 2, size: 'l', eyeColor: '#ff3020' },
    mezu:        { name: 'めず(うまの おに)', skin: '#7a7a86', head: 'horse', angry: 3, club: true, muscle: true, aura: true, boss: 2, size: 'l', eyeColor: '#ff3020' },
    enma:        { name: 'えんま だいおう', skin: '#c62828', head: 'enma', angry: 3, aura: true, boss: 3, size: 'xl' },
  };
  const ONI_ORDER = Object.keys(ONI);

  function shade(hex, amt) {
    const v = parseInt(hex.slice(1), 16);
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    const f = (c) => Math.round(c + (t - c) * p);
    const r = f(v >> 16), g = f((v >> 8) & 255), b = f(v & 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  let gid = 0;
  function oniSVG(id, face = 'normal') {
    const o = ONI[id];
    if (o.yokai) return yokaiSVG(id, face);
    if (o.ghost) return ghostSVG3(o.ghost, face);
    const n = ++gid;
    const sk = o.skin, dk = shade(sk, -0.5), lt = shade(sk, 0.35);
    const hair = o.hair || '#1e140e';
    const angry = o.angry || 1, fangs = o.fangs || 1;
    const S = `url(#sk${n})`;
    let svg = `<svg viewBox="0 0 160 180" xmlns="http://www.w3.org/2000/svg"><defs>
      <radialGradient id="sk${n}" cx="40%" cy="32%" r="80%"><stop offset="0" stop-color="${lt}"/><stop offset=".55" stop-color="${sk}"/><stop offset="1" stop-color="${dk}"/></radialGradient>
      <linearGradient id="hn${n}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#bfa978"/><stop offset=".6" stop-color="#f3ead0"/><stop offset="1" stop-color="#fffdf4"/></linearGradient>
      <linearGradient id="cl${n}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22222b"/><stop offset=".45" stop-color="#6d6d7c"/><stop offset="1" stop-color="#18181f"/></linearGradient>
      <linearGradient id="rb${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a51d1d"/><stop offset="1" stop-color="#3e0606"/></linearGradient>
      <radialGradient id="fr${n}" cx="50%" cy="85%" r="85%"><stop offset="0" stop-color="#fff3b0"/><stop offset=".35" stop-color="#ffb020"/><stop offset=".75" stop-color="#e83a10" stop-opacity=".85"/><stop offset="1" stop-color="#8a0a00" stop-opacity="0"/></radialGradient>
      <filter id="bl${n}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="ws${n}" x="-20%" y="-20%" width="140%" height="140%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="${n % 40}">
          <animate attributeName="baseFrequency" values="0.035;0.05;0.035" dur="2s" repeatCount="indefinite"/>
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" scale="14"/>
      </filter></defs>`;

    // ほのおの オーラ
    if (o.aura) {
      svg += `<path d="M80 178 C20 178 4 130 16 96 C22 76 12 58 24 34 C30 56 40 58 42 42 C44 22 58 18 60 0 C66 22 76 26 80 8 C84 26 94 22 100 0 C102 18 116 22 118 42 C120 58 130 56 136 34 C148 58 138 76 144 96 C156 130 140 178 80 178Z"
        fill="url(#fr${n})" filter="url(#ws${n})"/>`;
    }

    if (o.head === 'enma') {
      // ----- 閻魔大王:着物・笏・ひげ・王の かんむり -----
      svg += `
        <path d="M26 110 Q80 88 134 110 L148 180 L12 180 Z" fill="url(#rb${n})" stroke="#2a0404" stroke-width="2.5"/>
        <path d="M26 110 Q4 132 12 164 L40 160 Q34 134 46 114 Z" fill="url(#rb${n})" stroke="#2a0404" stroke-width="2"/>
        <path d="M134 110 Q156 132 148 164 L120 160 Q126 134 114 114 Z" fill="url(#rb${n})" stroke="#2a0404" stroke-width="2"/>
        <path d="M60 98 L80 134 L100 98" stroke="#101010" stroke-width="10" fill="none"/>
        <path d="M60 98 L80 134 L100 98" stroke="#e0b020" stroke-width="2" fill="none"/>
        <path d="M30 150 Q80 140 130 150" stroke="#e0b020" stroke-width="2" fill="none" opacity=".8"/>
        <rect x="74" y="100" width="12" height="54" rx="3" fill="#d9c08a" stroke="#7a5a20" stroke-width="2"/>
        <circle cx="73" cy="140" r="9" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <circle cx="87" cy="143" r="9" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <path d="M44 62 L28 52 L42 78Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <path d="M116 62 L132 52 L118 78Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <ellipse cx="80" cy="66" rx="38" ry="36" fill="${S}" stroke="${dk}" stroke-width="2.5"/>
        <ellipse cx="80" cy="58" rx="28" ry="10" fill="${dk}" opacity=".3" filter="url(#bl${n})"/>`;
      svg += oniEyes(n, [[65, 62], [95, 62]], face, '#ffcc00', 3, dk);
      svg += oniBrows([[65, 62], [95, 62]], face, '#101010', 3, 9);
      svg += `<path d="M73 74 Q80 82 87 74" stroke="${dk}" stroke-width="2.5" fill="none"/>
        <ellipse cx="74" cy="78" rx="3" ry="2" fill="${dk}"/><ellipse cx="86" cy="78" rx="3" ry="2" fill="${dk}"/>
        <path d="M44 72 Q40 104 56 120 Q66 134 80 130 Q94 134 104 120 Q120 104 116 72 Q110 88 98 90 Q80 98 62 90 Q50 88 44 72Z" fill="#141010"/>
        <path d="M46 96 Q44 112 50 118 M114 96 Q116 112 110 118 M70 124 Q74 132 80 132 Q86 132 90 124" stroke="#2c2626" stroke-width="2" fill="none"/>`;
      if (face === 'laugh') {
        svg += `<path d="M64 92 Q80 88 96 92 Q92 114 80 114 Q68 114 64 92Z" fill="#5a0606" stroke="#000" stroke-width="1.5"/>
          <path d="M67 93 l3 5 l3 -5 l3 5 l3 -5 l3 5 l3 -5 l3 5 l3 -5 l3 5" stroke="#f4eedc" stroke-width="2" fill="#f4eedc"/>
          <ellipse cx="80" cy="108" rx="8" ry="4" fill="#d0404a"/>`;
      } else if (face === 'oops') {
        svg += `<ellipse cx="80" cy="100" rx="6" ry="8" fill="#5a0606"/>`;
      } else {
        svg += `<path d="M66 96 Q80 92 94 96 Q80 104 66 96Z" fill="#6a0a0a"/><path d="M68 96 H92" stroke="#f4eedc" stroke-width="2"/>`;
      }
      svg += `<path d="M58 88 Q70 80 80 86 Q90 80 102 88 Q92 94 80 90 Q68 94 58 88Z" fill="#141010"/>
        <path d="M50 36 L54 8 L106 8 L110 36 Z" fill="#1a1a22" stroke="#000" stroke-width="2"/>
        <rect x="36" y="2" width="88" height="8" rx="2" fill="#1a1a22" stroke="#e0b020" stroke-width="2"/>
        <rect x="68" y="13" width="24" height="21" rx="2" fill="#e0b020" stroke="#7a5a00" stroke-width="2"/>
        <text x="80" y="30" font-size="17" font-weight="900" fill="#8a1010" text-anchor="middle" font-family="serif">王</text>`;
      if (face === 'oops') svg += sweat();
      return svg + '</svg>';
    }

    // ----- からだ(足・パンツ・どう・うで) -----
    svg += `
      <rect x="56" y="154" width="18" height="20" rx="6" fill="${S}" stroke="${dk}" stroke-width="2"/>
      <rect x="86" y="154" width="18" height="20" rx="6" fill="${S}" stroke="${dk}" stroke-width="2"/>
      <ellipse cx="64" cy="175" rx="13" ry="5" fill="${dk}"/><ellipse cx="96" cy="175" rx="13" ry="5" fill="${dk}"/>
      <path d="M44 104 Q80 90 116 104 Q122 128 112 150 L48 150 Q38 128 44 104Z" fill="${S}" stroke="${dk}" stroke-width="2.5"/>`;
    if (o.muscle) {
      svg += `<path d="M58 112 Q69 122 80 114 Q91 122 102 112" stroke="${dk}" stroke-width="2.2" fill="none" opacity=".7"/>
        <path d="M80 120 V146 M70 128 Q80 131 90 128 M71 138 Q80 141 89 138" stroke="${dk}" stroke-width="2" fill="none" opacity=".55"/>`;
    }
    svg += `<path d="M46 140 H114 L117 163 L105 158 L97 167 L88 158 L80 167 L72 158 L63 167 L55 158 L43 163 Z" fill="#f5b82e" stroke="#7a4a00" stroke-width="2"/>
      <path d="M54 143 q4 8 0 15 M67 143 q5 7 1 14 M93 143 q-5 7 -1 14 M106 143 q-4 8 0 15 M80 143 v8" stroke="#1a1208" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M46 108 Q28 122 30 142" stroke="${dk}" stroke-width="${o.muscle ? 22 : 18}" stroke-linecap="round" fill="none"/>
      <path d="M46 108 Q28 122 30 142" stroke="${sk}" stroke-width="${o.muscle ? 17 : 13}" stroke-linecap="round" fill="none"/>
      <circle cx="30" cy="146" r="${o.muscle ? 11 : 9}" fill="${S}" stroke="${dk}" stroke-width="2"/>`;
    if (o.club) {
      svg += `<g transform="rotate(14 133 126)">
          <rect x="129" y="104" width="9" height="42" rx="3" fill="#3b2a1e"/>
          <path d="M123 108 L121 40 Q133 26 145 40 L143 108 Z" fill="url(#cl${n})" stroke="#0d0d12" stroke-width="2"/>
          ${[48, 62, 76, 90].map((y, i) => `<circle cx="${i % 2 ? 139 : 127}" cy="${y}" r="2.8" fill="#d0d0d8" stroke="#333" stroke-width="1"/><circle cx="${i % 2 ? 127 : 139}" cy="${y + 7}" r="2.8" fill="#d0d0d8" stroke="#333" stroke-width="1"/>`).join('')}
        </g>
        <path d="M114 108 Q128 112 132 124" stroke="${dk}" stroke-width="${o.muscle ? 22 : 18}" stroke-linecap="round" fill="none"/>
        <path d="M114 108 Q128 112 132 124" stroke="${sk}" stroke-width="${o.muscle ? 17 : 13}" stroke-linecap="round" fill="none"/>
        <circle cx="133" cy="127" r="${o.muscle ? 11 : 9}" fill="${S}" stroke="${dk}" stroke-width="2"/>`;
    } else {
      svg += `<path d="M114 108 Q132 122 130 142" stroke="${dk}" stroke-width="18" stroke-linecap="round" fill="none"/>
        <path d="M114 108 Q132 122 130 142" stroke="${sk}" stroke-width="13" stroke-linecap="round" fill="none"/>
        <circle cx="130" cy="146" r="9" fill="${S}" stroke="${dk}" stroke-width="2"/>`;
    }

    // ----- あたま -----
    let eyes = [[64, 62], [96, 62]];
    if (o.head === 'ox') {
      eyes = [[63, 56], [97, 56]];
      svg += `<path d="M48 42 Q24 38 14 8 Q34 22 58 30Z" fill="url(#hn${n})" stroke="#6a5a3a" stroke-width="2"/>
        <path d="M112 42 Q136 38 146 8 Q126 22 102 30Z" fill="url(#hn${n})" stroke="#6a5a3a" stroke-width="2"/>
        <path d="M40 56 Q22 50 16 60 Q28 66 42 64Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <path d="M120 56 Q138 50 144 60 Q132 66 118 64Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <ellipse cx="80" cy="62" rx="42" ry="36" fill="${S}" stroke="${dk}" stroke-width="2.5"/>
        <path d="M66 32 Q80 24 94 32 Q86 40 80 36 Q74 40 66 32Z" fill="${dk}" opacity=".6"/>
        <ellipse cx="80" cy="86" rx="26" ry="17" fill="${shade(sk, 0.3)}" stroke="${dk}" stroke-width="2"/>
        <ellipse cx="70" cy="84" rx="4.5" ry="3.5" fill="#1a0a04"/><ellipse cx="90" cy="84" rx="4.5" ry="3.5" fill="#1a0a04"/>`;
    } else if (o.head === 'horse') {
      eyes = [[61, 54], [99, 54]];
      svg += `<path d="M60 26 L54 2 L72 20Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <path d="M100 26 L106 2 L88 20Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <ellipse cx="80" cy="58" rx="33" ry="40" fill="${S}" stroke="${dk}" stroke-width="2.5"/>
        <path d="M62 20 Q80 6 98 20 Q112 34 116 64 Q106 46 98 34 Q90 24 80 28 Q70 24 62 34 Q54 46 44 64 Q48 34 62 20Z" fill="#1a1a1a"/>
        <ellipse cx="80" cy="92" rx="25" ry="18" fill="${shade(sk, 0.25)}" stroke="${dk}" stroke-width="2"/>
        <ellipse cx="71" cy="92" rx="3.5" ry="5.5" fill="#101010"/><ellipse cx="89" cy="92" rx="3.5" ry="5.5" fill="#101010"/>`;
    } else {
      if (o.eyes === 1) eyes = [[80, 62]];
      if (o.eyes === 3) eyes = [[64, 64], [96, 64], [80, 44]];
      svg += `<path d="M38 66 Q30 40 46 30 Q44 16 60 18 Q66 6 80 12 Q94 6 100 18 Q116 16 114 30 Q130 40 122 66 Z" fill="${hair}"/>
        <path d="M42 62 L26 50 L40 78Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <path d="M118 62 L134 50 L120 78Z" fill="${S}" stroke="${dk}" stroke-width="2"/>
        <ellipse cx="80" cy="64" rx="40" ry="38" fill="${S}" stroke="${dk}" stroke-width="2.5"/>
        <path d="M48 40 Q56 28 64 37 Q72 26 80 35 Q88 26 96 37 Q104 28 112 40 Q100 34 80 39 Q60 34 48 40Z" fill="${hair}"/>`;
      if (o.horns === 1) {
        svg += `<path d="M72 30 Q77 14 80 2 Q83 14 88 30 Z" fill="url(#hn${n})" stroke="#6a5a3a" stroke-width="2"/>
          <path d="M75 22 H85 M77 14 H83" stroke="#8a7650" stroke-width="1.5"/>`;
      } else {
        svg += `<path d="M56 34 Q48 18 44 0 Q60 10 68 30 Z" fill="url(#hn${n})" stroke="#6a5a3a" stroke-width="2"/>
          <path d="M104 34 Q112 18 116 0 Q100 10 92 30 Z" fill="url(#hn${n})" stroke="#6a5a3a" stroke-width="2"/>
          <path d="M53 24 L62 20 M50 14 L57 11 M107 24 L98 20 M110 14 L103 11" stroke="#8a7650" stroke-width="1.5"/>`;
      }
      if (o.band) {
        svg += `<path d="M41 48 Q80 38 119 48 L119 56 Q80 46 41 56Z" fill="#fafafa" stroke="#c62828" stroke-width="3"/>
          <path d="M119 50 L134 42 L130 54 Z M119 52 L132 60 L124 62Z" fill="#fafafa" stroke="#c62828" stroke-width="2"/>`;
      }
    }

    // ----- かお -----
    if (angry >= 2 && face !== 'oops') {
      svg += `<ellipse cx="80" cy="${eyes[0][1]}" rx="32" ry="12" fill="${dk}" opacity=".35" filter="url(#bl${n})"/>`;
    }
    svg += oniEyes(n, eyes, face, o.eyeColor || (o.cute ? '#3a2010' : '#f4c20d'), angry, dk);
    svg += oniBrows(eyes.slice(0, 2), face, o.head ? '#1a1a1a' : hair, angry, 4 + angry);

    if (!o.head) {
      svg += `<path d="M74 72 Q80 79 86 72" stroke="${dk}" stroke-width="2" fill="none"/>
        <ellipse cx="75" cy="76" rx="2.6" ry="1.7" fill="${dk}"/><ellipse cx="85" cy="76" rx="2.6" ry="1.7" fill="${dk}"/>`;
    }
    const my = o.head === 'ox' ? 100 : o.head === 'horse' ? 106 : 88;
    if (face === 'laugh') {
      svg += `<path d="M58 ${my - 6} Q80 ${my - 10} 102 ${my - 6} Q98 ${my + 18} 80 ${my + 20} Q62 ${my + 18} 58 ${my - 6}Z" fill="#5a0a0a" stroke="${dk}" stroke-width="2"/>
        <path d="M62 ${my - 5} l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6" stroke="#f4eedc" stroke-width="2" fill="#f4eedc" stroke-linejoin="round"/>
        <ellipse cx="80" cy="${my + 12}" rx="10" ry="5" fill="#e0505a"/>
        <path d="M62 ${my + 10} L66 ${my - 2 - 3 * fangs} L71 ${my + 12}Z M89 ${my + 12} L94 ${my - 2 - 3 * fangs} L98 ${my + 10}Z" fill="#fffbea" stroke="#a09070" stroke-width="1.2"/>`;
    } else if (face === 'oops') {
      svg += `<path d="M64 ${my + 2} q4 -4 8 0 q4 4 8 0 q4 -4 8 0 q4 4 8 0" stroke="${dk}" stroke-width="3" fill="none" stroke-linecap="round"/>` + sweat();
    } else if (angry === 1) {
      svg += `<path d="M66 ${my - 2} Q80 ${my + 4} 94 ${my - 2}" stroke="${dk}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M69 ${my} l2.5 -6 l2.5 6Z M86 ${my} l2.5 -6 l2.5 6Z" fill="#fffbea" stroke="#a09070" stroke-width="1"/>`;
    } else {
      svg += `<path d="M60 ${my - 2} Q80 ${my - 8} 100 ${my - 2} Q80 ${my + 6} 60 ${my - 2}Z" fill="#3a0a0a" stroke="${dk}" stroke-width="2"/>
        <path d="M64 ${my} L67 ${my - 4 - 5 * fangs} L71 ${my + 1}Z M89 ${my + 1} L93 ${my - 4 - 5 * fangs} L96 ${my}Z" fill="#fffbea" stroke="#a09070" stroke-width="1.2"/>`;
    }
    if (o.head === 'ox' && face !== 'oops') {
      svg += `<circle cx="80" cy="94" r="7" fill="none" stroke="#e0b020" stroke-width="3"/>`;
    }
    return svg + '</svg>';
  }

  function oniEyes(n, pos, face, iris, angry, dk) {
    return pos.map(([x, y], i) => {
      const third = i === 2;
      const big = pos.length === 1;
      if (face === 'oops') {
        const r = big ? 12 : third ? 6 : 9;
        return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8dc" stroke="${dk}" stroke-width="1.5"/>
          <path d="M${x} ${y} m-1 0 a1 1 0 1 1 2 0 a3 3 0 1 1 -6 0 a5 5 0 1 1 10 0 a7 7 0 1 1 -14 0" stroke="#2a1a1a" stroke-width="1.8" fill="none" transform="scale(${r / 9})" transform-origin="${x} ${y}"/>`;
      }
      let rx = big ? 14 : 9, ry = big ? 12 : (angry === 1 ? 9 : 7);
      if (third) { rx = 5; ry = 9; }
      if (face === 'laugh' && !third) ry = Math.max(4, ry - 3);
      const ir = Math.min(rx, ry) * 0.72;
      const pupil = angry >= 2
        ? `<ellipse cx="${x}" cy="${y}" rx="${ir * 0.25}" ry="${ir * 0.9}" fill="#000"/>`
        : `<circle cx="${x}" cy="${y}" r="${ir * 0.5}" fill="#000"/>`;
      const glow = angry >= 3 ? `<circle cx="${x}" cy="${y}" r="${ir + 3}" fill="${iris}" opacity=".45" filter="url(#bl${n})"/>` : '';
      return `${glow}<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff8dc" stroke="${dk}" stroke-width="1.5"/>
        <circle cx="${x}" cy="${y}" r="${ir}" fill="${iris}"/>${pupil}
        <circle cx="${x - ir * 0.35}" cy="${y - ir * 0.4}" r="${Math.max(1.2, ir * 0.22)}" fill="#fff"/>`;
    }).join('');
  }

  function oniBrows(pos, face, color, angry, w) {
    if (face === 'oops') {
      return pos.map(([x, y]) => `<path d="M${x - 9} ${y - 14} Q${x} ${y - 19} ${x + 9} ${y - 14}" stroke="${color}" stroke-width="${w - 1}" stroke-linecap="round" fill="none"/>`).join('');
    }
    if (pos.length === 1) {
      const [x, y] = pos[0];
      return `<path d="M${x - 20} ${y - 22} L${x} ${y - 13} L${x + 20} ${y - 22}" stroke="${color}" stroke-width="${w + 1}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
    }
    const tilt = angry === 1 ? 3 : angry === 2 ? 7 : 10;
    return pos.map(([x, y], i) => {
      const s = i === 0 ? 1 : -1;
      return `<path d="M${x - 11 * s} ${y - 12 - tilt / 2} Q${x} ${y - 14} ${x + 10 * s} ${y - 12 + tilt / 2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    }).join('');
  }

  function sweat() {
    return `<path d="M124 34 q-7 11 0 15 q7 -4 0 -15Z" fill="#9ad8ff" stroke="#3a7ab0" stroke-width="1.5"/>`;
  }
  // ==ONI-ART-END==
