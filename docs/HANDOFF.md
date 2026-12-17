# 引き継ぎ書(HANDOFF)— にんじゃ さんすう

最終更新: 2026-12-10(Claude と依頼主で作成)。Antigravity などでリテイク・リライトするための資料です。
ルールの要約は `AGENTS.md`。この文書は「なぜそうなっているか」と「くわしい仕様」です。

---

## 1. 背景と目標

- 利用者: 5歳の男の子(忍者・鬼・おばけが好き)。父親がスマホ(Pixel 8 Pro)にPWAとして入れて使う。
- 目標: 小学1年生の算数をすべて網羅し、**アプリを完全クリア=1年生の算数テストで満点**。
- 方針として決まっていること(依頼主と合意済み):
  - 音声読み上げはしない(本人が声に出して読む=国語の練習)。
  - 漢字は1年生で習うものだけ、必ずルビ。単元の順番は一般的な教科書の順。
  - 2年生の内容(27+5 など)は「おまけ」として残す。
  - 子どもの記録は端末の中だけ(外部送信なし)。

## 2. ゲームの流れ

```
タイトル(巻と単元の一覧)
 ├─ 単元 → 「しゅぎょう」(5問・ヒント2回)… クリアで巻物+1(最大3)
 │        └─ 巻物3つ → 「めんきょかいでん テスト」(10問・ヒントなし・1回勝負)… 全問正解で合格・次の単元が開く
 ├─ 巻のボス(その巻の3単元すべて合格で出現。ザコ2体+ボス。ボスはHP制)
 ├─ 🔁 にがて(最近まちがえた種類の問題だけ5問)
 ├─ 📅 スタンプカレンダー(1日の目安回数・連続日数)
 ├─ 👹 ずかん(50体)
 ├─ どうじょう(旧版のたし算レベル1〜5)・おまけ(2年生の内容 レベル6〜7)
 └─ ⚙ おうちのひと(長押しで開く): 成績表・1日の目安・印刷用テスト・開放単元・巻物/合格の調整・引き継ぎコード・リセット
```

- たたかい: 問題に正解すると手裏剣が飛び、敵が「目を回して」逃げる。まちがえると敵が笑ってセリフを言う。
- 5巻目の閻魔大王をたおして全巻クリアすると「でんせつの にんじゃ!」画面。
- 効果音は Web Audio で生成(音声ファイルなし)。🔊/🔇で切りかえ。

## 3. 問題のしくみ(`js/units.js`)

問題オブジェクト:

```js
{ type: 'input' | 'choice' | 'tap1' | 'tapN' | 'clock',
  text: R('ルビ付きの 問題文'),        // {漢字|よみ}
  eq: ['3', '+', '?', '=', '10'],      // 大きな式(? が答えの枠)。input で使う
  visual: '<svg…>',                    // 図
  answer: 7,                           // input=数(0〜120) / choice=正解の番号 / tap1=番号 / tapN=番号の配列 / clock=表示用文字
  suffix: 'こ',                        // 答えの後ろの言葉
  choices: ['…'], choiceCls: 'txt',    // choice のボタン(txt/big/eqs/pics/txt4)
  clock: { h, m, mode: 'both'|'minute' },  // 時計の針を指で動かす問題
  steps: [ {…}, {…}, {…} ],            // ステップ問題(さくらんぼ計算を1歩ずつ)。しゅぎょう専用
  hints: ['ヒント1', 'ヒント2'],
  key: '重複よけの印', gid: 'u05:2' }  // gid = 単元id:生成関数の番号(にがての記録に使う)
```

- 単元ごとに `[{ w: 出やすさ, train?: true, f() { return 問題 } }]`。`genFrom()` が重みで選び `gid` を付ける。
- `makeProblems()` は同じ `key` が続かないように作る。テスト・ボス戦では `train: true` を除く。
- しゅぎょうでは「にがて度」(最近5回のまちがい数)が高い種類ほど出やすい。

## 4. 記録(localStorage `ninja-tashizan-v1`, `v: 3`)

| 項目 | 中身 |
|---|---|
| `u` | 単元ごと `{ s: 巻物0〜3, p: 合格 }` |
| `b` | 巻のボスをたおしたか `{ b1: true }` |
| `L` | 道場・おまけのクリア回数 |
| `z` | ずかん(敵id: たおした数) |
| `s` | 成績(問題の種類 gid: `[答えた数, 1回目で正解, 最近5回 '10110']`) |
| `d` | 日ごとのクリア回数 `{ '2026-12-10': 3 }` |
| `g`, `lk` | 1日の目安回数(0=なし)、目安で止めるか |
| `ul` | 設定で開放した単元番号 |
| `m`, `bk`, `c` | 音のON/OFF、最後に控えを保存した日、総クリア回数 |

- 引き継ぎコード: `NT3-` + Base64(JSON)。`NT2-`(旧形式)も読める。「あわせる」= 進みは進んでいる方、数は大きい方(何度あわせても増えすぎない)。
- `navigator.storage.persist()` で消えにくくしている。7日以上控えがないとタイトルにお知らせ。

## 5. 絵のしくみ

- 元の絵はSVGをコードで描画。ドット絵がある敵は `assets/sprites/` の画像を使う(第6章)。表情は `oniSVG(id, face)` の `face` = `'normal' | 'laugh' | 'oops'`(ふつう・笑う・目を回す)。
- 鬼はパラメータ(肌の色・角・目の数・こわさ・金棒・炎…)で描き分け。妖怪・お化けは個別の関数。
- 大きさ `size`: s / m / l / xl(ボスは大きめ)。CSS 変数 `--sh` に対する比率で表示。
- 背景は7種類(夜の山・鬼の村・雪山・鬼ヶ島・墓場・地獄の門・地獄)を `body.bgN` で切りかえ。

## 6. リテイク・リライトの方針(依頼主の希望)

- **絵はドット絵(Idea 08「ネオ・ピクセル&レトロゲーム風」)に決定(2026-12-17)**。Gemini(Nano Banana)で作り、`tools/art.py` で取り込む。
  - 手順とプロンプト: `docs/ART_PROMPTS.md`(`python3 tools/art.py order` で `art/characters.json` から自動生成)。
  - 1枚の画像 = 3体 × 3つの顔(ふつう・笑う・やられた)の「スプライトシート」。17枚で50体。にんじゃは1×3、背景は縦長7枚。
  - 取り込み: `python3 tools/art.py import-dir フォルダ --bump` → 背景色を消す → 1体ずつ切り出し → 128ドットの本物のドット絵(32色)に変換 → `assets/sprites/<id>-<face>.png`、一覧 `js/sprites.js`、背景 `css/sprites.css` を自動生成、バージョン番号も上げる。`art/preview/` に確認画像。
  - 表示: `js/art-sprites.js` が `oniSVG()` と `NINJA_SVG` を差しかえる。絵がない敵は今までのSVGのまま(少しずつ入れてよい)。`image-rendering: pixelated` でくっきり拡大。
  - `sw.js` が `js/sprites.js` を読み、絵も最初にオフライン保存する。
- そのほかの改善は、子どもが遊んだ感想をもとに依頼主と相談して決める。
- **変えてはいけないもの**: 第1章の方針、`AGENTS.md` の「必ず守ること」、記録の互換性。

## 7. 既知の課題・メモ

- 実機での確認が必要: 時計の針のドラッグ操作感、音量、スマホからの印刷/PDF保存。
- 端末間の記録は自動同期しない(手動の「あわせる」読み込みで対応)。
- 単元の順番は一般的な教科書順。入学する学校の教科書が分かれば合わせる。
- テスト用フック `window.__NT`(現在の問題・時計の正解セットなど)は自動テストで使っている。

---

## 単元一覧(自動生成)

| No | id | 単元 | 問題の種類(gens) | 出る敵 |
|---|---|---|---|---|
| 1 | u01 | なかまづくりと 10までの かず | input:りんごは いくつ あるかな? / input:おさらに みかんが 2こ あったよ。 / choice:どちらが おおいかな? / choice:大きい ほうの かずを えらぼう / input:?に はいる かずは なにかな? | koni_red, koni_blue, koni_yellow, koni_green, koni_pink, koni_purple |
| 2 | u02 | なんばんめ | tap1:右から 2ばんめの おばけを タップ / tapN:うしろから 3ひきを タップしよう / input:↓の ひとだまは まえから なんばん / tap1:下から 1ばんめの おばけを タップ | karakasa, chouchin, ittan, bakezouri, zashikiwarashi |
| 3 | u03 | いくつと いくつ | input:10は 1と いくつ? / input:8は 4と いくつ? / input:3と 3で いくつ? / input:? と 1で 6。?は いくつ? | kappa, hitotsume_kozou, nopperabou, tanuki, koni_pink |
| 4 | u04 | いろいろな かたち | choice:どの むきに おいても、ころころ こ / choice:ころがらないで、うえに つみやすい  / choice:たてると つめて、よこに すると こ / choice:ティッシュの はこは どの かたちの / choice:ティッシュの はこを かみに おいて | nurikabe, aooni, midorioni, mokumokuren, chairooni |
| 5 | u05 | たしざん(1) | input:1 + 7 = ? / input:どんぐりが 3こ、しゅりけんが 3こ / input:おにぎりが 6こ あるよ。2こ もら / choice:おにぎりが 8こ。2こ もらうと ぜ / input:3 + ? = 5 | akaoni, kappa, karakasa, chairooni, koni_purple |
| 6 | u06 | ひきざん(1) | input:3 − 3 = ? / input:いちごが 9こ あるよ。2こ たべる / input:りんごは おにぎりより いくつ おお / input:どんぐりが ぜんぶで 5こ。右手に  / choice:どんぐりが 8こ。6こ あげると の | aooni, nekomata, nopperabou, shirooni, kitsune |
| 7 | u07 | かずを せいりしよう | choice:いちばん すくないのは どれ? / input:みかんは いくつ? / input:りんごは おにぎりより いくつ おお / input:いちごと しゅりけんを あわせると  / input:ばらばらだね。しゅりけんは いくつ  | yukionna, kappa, chouchin, ghost_hitodama, zashikiwarashi |
| 8 | u08 | 20までの かず | input:●は いくつ? / input:11は 10と いくつ? / input:↓の めもりの かずは いくつ? / input:5ずつ ふえて いるよ。?に はいる / input:18より 1 小さい かずは? / choice:小さい ほうの かずを えらぼう / input:12 − 2 = ? | nekomata, aooni, hitotsume_kozou, yukioni, karasutengu |
| 9 | u09 | とけい | clock:はりを うごかして「6じ」に しよう / clock:ながい はりを うごかして「11じ5 / choice:この とけいは なんじ? / choice:この とけいは なんじはん? / choice:「6じ」の とけいは どれ? / input:2じ なんぷん? / choice:この とけいは なんじ なんぷん? / choice:この とけいは なんじ なんぷん?( | nurarihyon, nopperabou, yukionna, ghost_yurei, chibidokuro |
| 10 | u10 | 3つの かずの けいさん | input:11 + 2 + 1 = ? / input:バスに 5人 のって いるよ。4人  / choice:バスに 6人。1人 おりて、4人 の | rokurokubi, chouchin, nopperabou, ghost_wraith, chibidokuro |
| 11 | u11 | くりあがりの ある たしざん | input:7 + 5 = ? / [しゅぎょう専用]input:6 + 6を さくらんぼで けいさん / input:おにぎりが 9こと 4こ。あわせて  | kurooni, murasakioni, hitotsume, kaminarioni, karasutengu |
| 12 | u12 | くりさがりの ある ひきざん | input:12 − 8 = ? / [しゅぎょう専用]input:14 − 6を さくらんぼで けいさ / input:いちごが 12こ あるよ。6こ たべ / input:おにぎりが 12こ、りんごが 8こ  | nurarihyon, nekomata, kinoni, ghost_hitodama, yamioni |
| 13 | u13 | 大きさくらべ | choice:どちらの テープが ながい? / input:赤い テープは マス いくつぶん? / input:青い テープは 赤い テープより マ / choice:おなじ コップだよ。水が おおく 入 / input:すいとうの ほうが コップ なんばい / input:「あ」は マス いくつぶん? | kinoni, mitsume, honoo, kaminarioni, tanuki |
| 14 | u14 | かたちづくり | input:さんかくの いろいたが なんまいで  / choice:さんかくの いろいた 2まいで でき / input:ぼうを なんぼん つかって いる? / input:さんかくは いくつ ある? | nurikabe, rokurokubi, honoo, kitsune, mokumokuren |
| 15 | u15 | 100までの かず | input:10の たばが 9つと、バラが 1本 / input:30の 10の くらいの すうじは? / input:100の ひょうの いちぶ だよ。? / input:83より 10 大きい かずは? / choice:小さい ほうの かずを えらぼう / input:30 − 10 = ? / input:こどもが 6人 いるよ。おにぎりを  | mitsume, kinoni, nurarihyon, yamioni, shirooni, ghost_yurei |

## 巻とボス

| 巻 | 名前 | 単元 | ボス | 背景 |
|---|---|---|---|---|
| 1 | かずの しゅぎょう | 1,2,3 | koni_boss (HP3) | bg1 |
| 2 | けいさんの しゅぎょう | 4,5,6 | aka_boss (HP3) | bg2 |
| 3 | とけいと 20までの かず | 7,8,9 | daitengu / umibouzu (HP3) | bg3 |
| 4 | さくらんぼ けいさん | 10,11,12 | gashadokuro (HP4) | bg5 |
| 5 | さいごの しゅぎょう | 13,14,15 | enma (HP5) | bg7 |

## 敵キャラクター一覧(全50体・自動生成)

| id | 名前 | 描き方 | 大きさ | ボス |
|---|---|---|---|---|
| koni_red | あかこおに | oniSVG(パラメータ: 肌#e8503a, 角1, 目2, こわさ1) | s |  |
| koni_blue | あおこおに | oniSVG(パラメータ: 肌#3d7fe0, 角1, 目2, こわさ1) | s |  |
| koni_yellow | きいろこおに | oniSVG(パラメータ: 肌#f0c030, 角1, 目2, こわさ1) | s |  |
| koni_green | みどりこおに | oniSVG(パラメータ: 肌#45b85a, 角1, 目2, こわさ1) | s |  |
| koni_boss | こおにの おやぶん | oniSVG(パラメータ: 肌#f08a2a, 角2, 目2, こわさ1, 金棒) | m | HP2 |
| akaoni | あかおに | oniSVG(パラメータ: 肌#d93a2b, 角2, 目2, こわさ2, 金棒) | s |  |
| aooni | あおおに | oniSVG(パラメータ: 肌#2f63c9, 角2, 目2, こわさ2, 金棒) | s |  |
| midorioni | みどりおに | oniSVG(パラメータ: 肌#2e9e55, 角2, 目2, こわさ2, 金棒) | s |  |
| aka_boss | あかおにの かしら | oniSVG(パラメータ: 肌#b71c1c, 角2, 目2, こわさ2, 金棒) | l | HP2 |
| kurooni | くろおに | oniSVG(パラメータ: 肌#40404e, 角2, 目2, こわさ2, 金棒) | s |  |
| murasakioni | むらさきおに | oniSVG(パラメータ: 肌#7b3fb5, 角2, 目2, こわさ2, 金棒) | s |  |
| hitotsume | ひとつめおに | oniSVG(パラメータ: 肌#4f9a9a, 角1, 目1, こわさ2, 金棒) | s |  |
| ooni | おおおに | oniSVG(パラメータ: 肌#8a5a3c, 角2, 目2, こわさ3, 金棒) | xl | HP2 |
| kinoni | きんおに | oniSVG(パラメータ: 肌#d4a017, 角2, 目2, こわさ3, 金棒) | s |  |
| mitsume | みつめおに | oniSVG(パラメータ: 肌#5b2a86, 角2, 目3, こわさ3, 金棒) | s |  |
| honoo | ほのおの おに | oniSVG(パラメータ: 肌#ff5a1f, 角2, 目2, こわさ3, 金棒, 炎) | s |  |
| gozu | ごず(うしの おに) | oniSVG(head=ox) | l | HP2 |
| mezu | めず(うまの おに) | oniSVG(head=horse) | l | HP2 |
| enma | えんま だいおう | oniSVG(head=enma) | xl | HP3 |
| karakasa | からかさおばけ | yokaiSVG系(個別に描画) | s |  |
| chouchin | ちょうちんおばけ | yokaiSVG系(個別に描画) | s |  |
| ittan | いったんもめん | yokaiSVG系(個別に描画) | m |  |
| hitotsume_kozou | ひとつめこぞう | yokaiSVG系(個別に描画) | s |  |
| kappa | かっぱ | yokaiSVG系(個別に描画) | s |  |
| nopperabou | のっぺらぼう | yokaiSVG系(個別に描画) | s |  |
| nurikabe | ぬりかべ | yokaiSVG系(個別に描画) | m |  |
| rokurokubi | ろくろくび | yokaiSVG系(個別に描画) | l |  |
| daitengu | だいてんぐ | yokaiSVG系(個別に描画) | l | HP2 |
| yukionna | ゆきおんな | yokaiSVG系(個別に描画) | m |  |
| nekomata | ねこまた | yokaiSVG系(個別に描画) | s |  |
| nurarihyon | ぬらりひょん | yokaiSVG系(個別に描画) | s |  |
| gashadokuro | がしゃどくろ | yokaiSVG系(個別に描画) | xl | HP2 |
| koni_pink | ももいろこおに | oniSVG(パラメータ: 肌#f48fb1, 角1, 目2, こわさ1) | s |  |
| koni_purple | むらさきこおに | oniSVG(パラメータ: 肌#9575cd, 角1, 目2, こわさ1) | s |  |
| shirooni | しろおに | oniSVG(パラメータ: 肌#e8e4dc, 角2, 目2, こわさ2, 金棒) | s |  |
| chairooni | ちゃいろおに | oniSVG(パラメータ: 肌#8d6e63, 角2, 目2, こわさ2, 金棒) | s |  |
| yukioni | ゆきおに | oniSVG(パラメータ: 肌#9fd3f0, 角2, 目2, こわさ2, 金棒) | s |  |
| kaminarioni | かみなりおに | oniSVG(パラメータ: 肌#26a69a, 角2, 目2, こわさ3, 金棒, 炎) | s |  |
| yamioni | やみおに | oniSVG(パラメータ: 肌#3b2a5c, 角2, 目3, こわさ3, 金棒, 炎) | s |  |
| ghost_wraith | さまよう れい | ghostSVG3(wraith) | m |  |
| ghost_yurei | ゆうれい | ghostSVG3(yurei) | m |  |
| ghost_hitodama | ひとだま | ghostSVG3(hitodama) | s |  |
| zashikiwarashi | ざしきわらし | yokaiSVG系(個別に描画) | s |  |
| karasutengu | からすてんぐ | yokaiSVG系(個別に描画) | m |  |
| tanuki | ばけだぬき | yokaiSVG系(個別に描画) | s |  |
| kitsune | きつね | yokaiSVG系(個別に描画) | m |  |
| bakezouri | ばけぞうり | yokaiSVG系(個別に描画) | s |  |
| mokumokuren | もくもくれん | yokaiSVG系(個別に描画) | m |  |
| chibidokuro | ちびどくろ | yokaiSVG系(個別に描画) | s |  |
| umibouzu | うみぼうず | yokaiSVG系(個別に描画) | xl | HP3 |

