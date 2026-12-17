# Gemini(Nano Banana)用 プロンプト集 — にんじゃ さんすう

自動生成: `python3 tools/art.py order`。説明を変えたいときは `art/characters.json` を直してから作り直します。

## 使い方(まとめ)

1. Gemini のモデルは「思考モード(Pro)」など、画像がきれいなものを選ぶ。設定 → メディアの透かし をオフにできるならオフにする。
2. **最初に「0. 見本づくり」**をして、絵柄が気に入るまで作り直す。気に入った画像を「見本」として保存。
3. 1〜17 のシートは、**毎回その見本画像を添付して**プロンプトを貼る(絵柄がそろいます)。チャットは同じでも新しくてもよい。崩れてきたら新しいチャットで見本を添付。
4. できた画像はダウンロード(PNGが理想、JPEGでも可)。ファイル名は `sheet01.png` のように変えるか、そのまま Claude に渡して「これは sheet01」と伝える。
5. Claude に渡すと、切り出し → ドット絵に変換 → ゲームに組み込み → 動作確認 → プッシュ まで行います。足りないシートは今の絵のまま動きます。

**チェックポイント**: 3×3にきっちり並んでいるか / 文字が入っていないか / 背景が1色か / キャラが重なっていないか。だめなら「文字を消して」「背景を完全に単色 #FF00FF に」などと追加で頼む。

---

## 0. 見本づくり(にんじゃ)— 最初に1回

縦横比は 16:9(横長)。この画像がほかのすべての見本になります。

```
Create a pixel art sprite sheet for a kids' math game called "Ninja Math".
Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: 1 row x 3 columns, wide 16:9 canvas, three equal cells side by side.
Character: the player: a small brave kid ninja in a dark navy outfit with a red scarf, face mask, headband with a plain steel plate engraved with a simple shuriken mark (NOT any anime village symbol), holding shurikens. Facing right.
Cells from left to right: (1) ready stance, (2) throwing a shuriken, (3) cheering with a fist raised, happy.
Same character, same size, same colors in all three cells.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #FF00FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #FF00FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `ninja`

---

## 1〜17. 敵シート(3体 × 3つの顔)

どのシートも: **見本画像を添付** → 下のプロンプトを貼る。縦横比は 1:1(正方形)。

行(よこ1列)= 1体。列(たて)= 左から「ふつう」「笑う(ばかにする)」「やられた(目がぐるぐる)」。

### sheet01 — あかこおに(koni_red) / あおこおに(koni_blue) / きいろこおに(koni_yellow)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: small chibi red oni imp, one short horn, tiger-striped loincloth, mischievous.
Row 2: small chibi blue oni imp, one short horn, tiger-striped loincloth, cheeky grin.
Row 3: small chibi yellow oni imp, one short horn, tiger-striped loincloth, spiky hair.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FF00 filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FF00 anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet01`

### sheet02 — みどりこおに(koni_green) / こおにの おやぶん(koni_boss) / あかおに(akaoni)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: small chibi green oni imp, one short horn, tiger-striped loincloth, sly eyes.
Row 2: chubby orange oni gang leader, two horns, small iron club, tiger loincloth, bossy look.
Row 3: red oni, two horns, curly black hair, fangs, spiked iron club (kanabo), tiger loincloth.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #0000FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #0000FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet02`

### sheet03 — あおおに(aooni) / みどりおに(midorioni) / あかおにの かしら(aka_boss)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: blue oni, two horns, fangs, spiked iron club, tiger loincloth, angry eyebrows.
Row 2: green oni, two horns, fangs, spiked iron club, tiger loincloth, wild hair.
Row 3: big muscular crimson oni chief, large curved horns, scar, huge spiked iron club, rope belt.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #FF00FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #FF00FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet03`

### sheet04 — くろおに(kurooni) / むらさきおに(murasakioni) / ひとつめおに(hitotsume)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: dark gray-black oni, two horns, glowing yellow eyes, spiked iron club.
Row 2: purple oni, two horns, long fangs, spiked iron club, tiger loincloth.
Row 3: teal one-eyed oni (single big eye), one horn, spiked iron club.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FF00 filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FF00 anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet04`

### sheet05 — おおおに(ooni) / きんおに(kinoni) / みつめおに(mitsume)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: giant brown oni brute, two huge horns, wild mane, enormous spiked iron club, very scary.
Row 2: golden oni, two horns, gold armbands, spiked iron club, proud pose.
Row 3: dark purple three-eyed oni (third eye on forehead), two horns, spiked iron club.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FFFF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FFFF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet05`

### sheet06 — ほのおの おに(honoo) / ごず(うしの おに)(gozu) / めず(うまの おに)(mezu)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: orange-red fire oni with small flames on hair and shoulders, two horns, iron club.
Row 2: Gozu: hell guardian with an ox head and horns, muscular human body, holding a spear.
Row 3: Mezu: hell guardian with a gray horse head, muscular human body, holding a spear.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FF00 filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FF00 anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet06`

### sheet07 — えんま だいおう(enma) / karakasa(karakasa) / chouchin(chouchin)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Enma the great king of hell (final boss): huge, red face, fierce bearded judge, black judge crown hat with the kanji 王, red and gold robe, holding a wooden judge's tablet.
Row 2: Karakasa-obake: old yellow paper umbrella yokai with one big eye, long tongue, one wooden leg hopping.
Row 3: Chouchin-obake: torn red-white paper lantern yokai with one eye and a big mouth and tongue.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #0000FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #0000FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet07`

### sheet08 — ittan(ittan) / hitotsume_kozou(hitotsume_kozou) / kappa(kappa)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Ittan-momen: long flying strip of white cloth yokai with small eyes and arms.
Row 2: Hitotsume-kozou: little bald monk boy with one huge eye, gray kimono, long tongue.
Row 3: Kappa: green turtle-like river yokai, water dish on head, beak, shell on back, holding a cucumber.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #0000FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #0000FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet08`

### sheet09 — nopperabou(nopperabou) / nurikabe(nurikabe) / rokurokubi(rokurokubi)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Nopperabou: faceless ghost in a dark blue kimono, smooth blank face with no eyes, nose or mouth.
Row 2: Nurikabe: big gray plaster wall yokai with small eyes, stubby arms and legs.
Row 3: Rokurokubi: woman in purple kimono whose very long neck stretches and coils, creepy smile.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FF00 filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FF00 anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet09`

### sheet10 — daitengu(daitengu) / yukionna(yukionna) / nekomata(nekomata)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Daitengu: big red-faced tengu with a very long nose, black wings, white beard, feather fan, yamabushi clothes.
Row 2: Yuki-onna: pale snow woman with long black hair, white kimono, icy breath and snowflakes.
Row 3: Nekomata: two-tailed black and white cat yokai standing upright, glowing eyes, ghost flames.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FFFF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FFFF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet10`

### sheet11 — nurarihyon(nurarihyon) / gashadokuro(gashadokuro) / ももいろこおに(koni_pink)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Nurarihyon: sly old yokai boss with a very large bald head, fancy dark kimono, holding a pipe.
Row 2: Gashadokuro: gigantic skeleton yokai, huge grinning skull and bony arms, blue ghost flames.
Row 3: small chibi pink oni imp, one short horn, tiger-striped loincloth, playful.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #0000FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #0000FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet11`

### sheet12 — むらさきこおに(koni_purple) / しろおに(shirooni) / ちゃいろおに(chairooni)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: small chibi lavender oni imp, one short horn, tiger-striped loincloth, sneaky.
Row 2: white-skinned oni, two horns, red eyes, spiked iron club.
Row 3: brown oni, two horns, bushy hair, spiked iron club.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FF00 filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FF00 anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet12`

### sheet13 — ゆきおに(yukioni) / かみなりおに(kaminarioni) / やみおに(yamioni)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: ice-blue snow oni with icicles on horns and shoulders, frosty breath, iron club.
Row 2: teal thunder oni with a ring of taiko drums on its back and small lightning bolts, two horns.
Row 3: shadow oni, very dark purple, three glowing eyes, dark purple flames, two horns, iron club.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #FF00FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #FF00FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet13`

### sheet14 — さまよう れい(ghost_wraith) / ゆうれい(ghost_yurei) / ひとだま(ghost_hitodama)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: wandering hooded wraith ghost, ragged dark cloak, glowing eyes, wispy tail.
Row 2: Japanese yurei ghost woman, white burial kimono, long black hair over face, white triangle headband, no feet.
Row 3: Hitodama: floating blue-white will-o-wisp fireball spirit with a face and a long tail.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #FF00FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #FF00FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet14`

### sheet15 — ざしきわらし(zashikiwarashi) / からすてんぐ(karasutengu) / ばけだぬき(tanuki)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Zashiki-warashi: spooky child yokai with bob haircut, red kimono, playing with a temari ball.
Row 2: Karasu-tengu: crow-headed tengu warrior, black feathers, beak, wings, holding a sword.
Row 3: Bake-danuki: shape-shifting raccoon dog with a leaf on its head and a straw hat, sake bottle.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FFFF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FFFF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet15`

### sheet16 — きつね(kitsune) / ばけぞうり(bakezouri) / もくもくれん(mokumokuren)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 3 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Kitsune: white fox yokai with three tails, red markings, blue fox fire.
Row 2: Bake-zouri: old straw sandal yokai with one eye, mouth, and two little legs.
Row 3: Mokumokuren: torn paper sliding door (shoji) with many eyes in the holes.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #0000FF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #0000FF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet16`

### sheet17 — ちびどくろ(chibidokuro) / うみぼうず(umibouzu)

```
Use the attached image only as the ART STYLE reference (same pixel size, outline, shading and color feel). Do not copy its characters.
Create a pixel art sprite sheet. Art style: 16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, no blood, no gore.
Layout: exactly 2 rows x 3 columns grid on a square 1:1 canvas, all cells the same size.
Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; (2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.
All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.
Row 1: Chibi-dokuro: small cute-but-creepy walking skeleton with a big skull.
Row 2: Umibouzu: gigantic black sea monk rising from dark waves, huge round head, glowing white eyes.
STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, no frames, no UI. The background must be ONE perfectly flat solid color #00FFFF filling the whole canvas (no gradient, no texture, no ground, no cast shadow, no glow, no sparkles, no particles, no smoke around the characters). Do not use the color #00FFFF anywhere on the characters. Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least 10% on every side so characters never touch or overlap each other.
```

→ できた画像の名前: `sheet17`

---

## 背景(7枚・あとからでOK)

縦横比は 9:16(縦長)。見本画像を添付。

### bg1

```
Use the attached image only as the ART STYLE reference. Create a vertical 9:16 pixel art game background. Art style: 16-bit retro arcade pixel art, chunky visible pixels, limited palette, dark night colors so white text is readable.
Scene: night mountain path in Japan, full moon, pine trees, stone lanterns.
No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area (characters will stand there). Keep the middle area calm and not busy.
```

→ できた画像の名前: `bg1`

### bg2

```
Use the attached image only as the ART STYLE reference. Create a vertical 9:16 pixel art game background. Art style: 16-bit retro arcade pixel art, chunky visible pixels, limited palette, dark night colors so white text is readable.
Scene: spooky oni village at night, thatched huts, red paper lanterns.
No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area (characters will stand there). Keep the middle area calm and not busy.
```

→ できた画像の名前: `bg2`

### bg3

```
Use the attached image only as the ART STYLE reference. Create a vertical 9:16 pixel art game background. Art style: 16-bit retro arcade pixel art, chunky visible pixels, limited palette, dark night colors so white text is readable.
Scene: snowy mountain at night, falling snow, frozen trees.
No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area (characters will stand there). Keep the middle area calm and not busy.
```

→ できた画像の名前: `bg3`

### bg4

```
Use the attached image only as the ART STYLE reference. Create a vertical 9:16 pixel art game background. Art style: 16-bit retro arcade pixel art, chunky visible pixels, limited palette, dark night colors so white text is readable.
Scene: Onigashima demon island, rocky shore, dark sea, skull-shaped rock.
No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area (characters will stand there). Keep the middle area calm and not busy.
```

→ できた画像の名前: `bg4`

### bg5

```
Use the attached image only as the ART STYLE reference. Create a vertical 9:16 pixel art game background. Art style: 16-bit retro arcade pixel art, chunky visible pixels, limited palette, dark night colors so white text is readable.
Scene: haunted graveyard at night, wooden grave markers, green ghost lights, mist.
No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area (characters will stand there). Keep the middle area calm and not busy.
```

→ できた画像の名前: `bg5`

### bg6

```
Use the attached image only as the ART STYLE reference. Create a vertical 9:16 pixel art game background. Art style: 16-bit retro arcade pixel art, chunky visible pixels, limited palette, dark night colors so white text is readable.
Scene: gate of the underworld, huge red torii-like hell gate, dark red sky.
No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area (characters will stand there). Keep the middle area calm and not busy.
```

→ できた画像の名前: `bg6`

### bg7

```
Use the attached image only as the ART STYLE reference. Create a vertical 9:16 pixel art game background. Art style: 16-bit retro arcade pixel art, chunky visible pixels, limited palette, dark night colors so white text is readable.
Scene: inside hell, lava rivers, fire, rocky cliffs, Enma's palace far away.
No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area (characters will stand there). Keep the middle area calm and not busy.
```

→ できた画像の名前: `bg7`
