'use strict';
// ===== ドット絵(Geminiで作った絵)への差しかえ =====
// js/sprites.js(tools/art.py が自動で作る一覧)に絵があれば <img> を、なければ今までのSVGを返す。
// 表情の絵が1枚しかない敵は「ふつう」の絵を使う(笑う・逃げるはCSSの動きで表す)。
(function () {
  const S = (typeof SPRITES !== 'undefined') ? SPRITES : { e: {}, n: [], bg: [] };
  const svgOni = oniSVG;
  oniSVG = function (id, face = 'normal') {
    const faces = S.e[id];
    if (faces && faces.length) {
      const f = faces.includes(face) ? face : (faces.includes('normal') ? 'normal' : faces[0]);
      return `<img class="px" src="assets/sprites/${id}-${f}.png" alt="" draggable="false">`;
    }
    return svgOni(id, face);
  };
  if (S.n && S.n.includes('normal')) {
    NINJA_SVG = `<img class="px" src="assets/sprites/ninja-normal.png" alt="" draggable="false">`;
  }
})();
