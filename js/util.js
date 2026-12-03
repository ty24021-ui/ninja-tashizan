'use strict';
// ===== どのファイルからも つかう 小さな道具 =====
const ri = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;  // min〜max の でたらめな整数
const pick = (arr) => arr[ri(0, arr.length - 1)];                            // 配列から1つ えらぶ
function shuffle(arr) {                                                     // 配列を まぜる
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// ルビ: 「{左|ひだり}」と書くと 漢字の上に ふりがなが つく
const R = (s) => String(s).replace(/\{([^|}]+)\|([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
