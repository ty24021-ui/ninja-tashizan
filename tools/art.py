#!/usr/bin/env python3
"""にんじゃ さんすう — Gemini(Nano Banana 3)で作った絵をゲームに取り込む道具。

使い方(リポジトリのいちばん上のフォルダで実行):
  python3 tools/art.py order
      art/characters.json から「何枚目のシートに誰を描くか」(art/sheets.json)と
      Gemini に渡すプロンプト集(docs/ART_PROMPTS.md)を作る。

  python3 tools/art.py import 画像 シート名 [画像 シート名 ...] [--bump]
      例: python3 tools/art.py import ~/Downloads/a.png sheet01 ~/Downloads/b.png ninja --bump
      シート名: sheet01〜sheet17 / ninja / bg1〜bg7
      ・背景色を消して(クロマキー)、1体ずつ切り出し、本物のドット絵(小さな画像)に変換して
        assets/ に保存する。
      ・js/sprites.js(どの絵があるかの一覧)と css/sprites.css(背景画像)を作り直す。
      ・--bump を付けると index.html と sw.js のバージョン番号を1つ上げる(オフライン更新のため)。
      ・art/preview/<シート名>.png に「切り出し結果の確認画像」を作る。

  python3 tools/art.py import-dir フォルダ [--bump]
      フォルダの中の sheet01.png / ninja.jpg / bg3.webp などをまとめて取り込む。

  python3 tools/art.py build [--bump]
      assets/ の中身から js/sprites.js と css/sprites.css だけ作り直す。

  python3 tools/art.py remove シート名|敵id [--bump]
      取り込んだ絵を消して、元のSVGの絵に戻す。
"""
import json, os, re, sys, glob
import numpy as np
import cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
FACES = ['normal', 'laugh', 'oops']
NINJA_POSES = ['normal', 'throw', 'cheer']
BG_CANDIDATES = [('#FF00FF', 'magenta'), ('#00FF00', 'green'), ('#00FFFF', 'cyan'), ('#0000FF', 'blue')]

SPRITE_MAX = 128          # 敵1体を、いちばん長い辺 128 ドットのドット絵にする
NINJA_MAX = 112
BG_SIZE = (216, 384)      # 背景は 216x384 ドット(縦長 9:16)
PALETTE_SPRITE = 32       # 1体あたりの色数(ドット絵らしさ)
PALETTE_BG = 48


def hex2rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


# ---------------------------------------------------------------- order
def cmd_order():
    ch = json.load(open(P('art', 'characters.json'), encoding='utf-8'))
    en = ch['enemies']
    sheets = []
    for i in range(0, len(en), 3):
        group = en[i:i + 3]
        best = max(BG_CANDIDATES, key=lambda c: min(np.linalg.norm(hex2rgb(c[0]) - hex2rgb(g[2])) for g in group))
        sheets.append({'name': 'sheet%02d' % (len(sheets) + 1), 'bg': best[0], 'rows': [g[0] for g in group],
                       'desc': [g[1] for g in group]})
    json.dump({'faces': FACES, 'sheets': sheets, 'ninja_poses': NINJA_POSES,
               'backgrounds': [b[0] for b in ch['backgrounds']]},
              open(P('art', 'sheets.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    names = {}
    for f in ['art-oni.js', 'art-more.js']:
        for m in re.finditer(r"(\w+):\s*\{[^{}]*?name:\s*'([^']+)'", open(P('js', f), encoding='utf-8').read()):
            names[m.group(1)] = m.group(2)
    write_prompts(ch, sheets, names)
    print('art/sheets.json と docs/ART_PROMPTS.md を作りました(シート %d 枚)' % len(sheets))


STYLE = ("16-bit retro arcade game pixel art (SNES era), chunky clearly visible square pixels, "
         "bold dark 1-pixel outlines, vivid saturated colors, limited palette, simple 2-3 step shading, "
         "chibi proportions (big head, small body), spooky-but-cute Japanese yokai theme for a 5-year-old, "
         "no blood, no gore")
STYLE_TAG = '@ninjapixel'
RULES = ("STRICT LAYOUT RULES: no text, no letters, no numbers, no labels, no captions, no grid lines, no borders, "
         "no frames, no UI, no ground, no cast shadows, no glow or particles around the characters. "
         "Each character is fully inside its own cell, centered, full body visible, with an empty margin of at least "
         "10% on every side so characters never touch or overlap each other. Make the background transparent.")
FALLBACK = ("Background: one perfectly flat solid color {bg} filling the whole canvas (no gradient, no checkerboard). "
            "Do not use the color {bg} anywhere on the characters.")


def write_prompts(ch, sheets, names):
    L = []
    a = L.append
    a('# Gemini(Nano Banana 3)用 プロンプト集 — にんじゃ さんすう\n')
    a('自動生成: `python3 tools/art.py order`。キャラの説明を変えたいときは `art/characters.json` を直してから作り直します。\n')
    a('Nano Banana 3(2026年12月8日公開)の「透明背景」「1回で複数枚」「カスタムスタイル(@スタイル名)」を使う手順です。\n')
    a('## 手順のまとめ\n')
    a('1. **にんじゃの見本**(下の 0)を作る。1回で何枚か出るので、いちばん良いものを選ぶ。気に入るまで作り直す。')
    a('2. **スタイルを登録**: 選んだにんじゃ画像(と、採用した「案08」の画像)を参考画像にして、カスタムスタイルを作り、名前を `ninjapixel` にする。以後はプロンプトの `%s` でこの絵柄が呼び出される。' % STYLE_TAG)
    a('3. **sheet01〜sheet17** を1つずつ作る。プロンプトを貼るだけ(見本の添付は不要)。何枚か出たら一番良いものを選ぶ。')
    a('4. **確認**: 3×3にきっちり並んでいるか / 文字が入っていないか / 背景が透明か(市松模様が「絵として」描かれていないか)/ キャラが重なっていないか。')
    a('5. **PNGでダウンロード**(透明はPNGだけ)。名前は `sheet01.png` などに変えるか、Claude に「これは sheet01」と伝える。')
    a('6. Claude に渡す → 切り出し・ドット絵化・組み込み・動作確認・プッシュ。足りないシートは今の絵のまま動くので、少しずつでOK。\n')
    a('**透明にならなかったとき**: プロンプト最後の「Make the background transparent.」を、各シートに書いてある「予備の1文」に置きかえる(単色背景になり、Claude 側で背景を消せます)。\n')
    a('---\n')
    a('## 0. にんじゃの見本(最初に1回・横長)\n')
    a('**「案08」が入っているデザイン案の画像を添付して**から貼る。\n')
    a('```')
    a('Use the attached image only as the ART STYLE reference: the bottom-right panel "Idea 08" neon pixel arcade style. Do not copy its characters, text or any symbols.')
    a('Create a pixel art sprite sheet for a kids\' math game called "Ninja Math". Wide landscape image.')
    a('Art style: ' + STYLE + '.')
    a('Layout: 1 row x 3 columns, three equal cells side by side.')
    a('Character: ' + ch['ninja'] + '. Facing right.')
    a('Cells from left to right: (1) ready stance, (2) throwing a shuriken, (3) cheering with a fist raised, happy.')
    a('Same character, same size, same colors in all three cells.')
    a(RULES)
    a('```\n')
    a('→ 名前: `ninja`(予備の1文: `%s`)\n' % FALLBACK.format(bg='#FF00FF'))
    a('---\n')
    a('## 1〜%d. 敵シート(1枚 = 3体 × 3つの顔・正方形)\n' % len(sheets))
    a('よこ1列 = 1体。左から「ふつう」「笑う(ばかにする)」「やられた(目がぐるぐる)」。\n')
    for s in sheets:
        jp = ' / '.join('%s(%s)' % (names.get(r, r), r) for r in s['rows'])
        a('### %s — %s\n' % (s['name'], jp))
        a('```')
        a('Using %s, create a pixel art sprite sheet. Square image.' % STYLE_TAG)
        a('Art style: ' + STYLE + '.')
        a('Layout: exactly %d rows x 3 columns grid, all cells the same size.' % len(s['rows']))
        a('Each row is ONE character shown 3 times. Columns from left to right: (1) normal idle pose, menacing; '
          '(2) laughing and taunting, mouth wide open; (3) defeated: dizzy swirl eyes, sweat drops, flinching.')
        a('All characters face slightly to the LEFT. Keep each character the same size, design and colors across its row.')
        for k, d in enumerate(s['desc']):
            a('Row %d: %s.' % (k + 1, d))
        a(RULES)
        a('```\n')
        a('→ 名前: `%s`(予備の1文: `%s`)\n' % (s['name'], FALLBACK.format(bg=s['bg'])))
    a('---\n')
    a('## 背景(7枚・縦長・あとからでOK)\n')
    a('背景は透明にしません。\n')
    for b in ch['backgrounds']:
        a('### %s\n' % b[0])
        a('```')
        a('Using %s, create a vertical portrait pixel art game background. Art style: 16-bit retro arcade pixel art, '
          'chunky visible pixels, limited palette, dark night colors so white text is readable.' % STYLE_TAG)
        a('Scene: %s.' % b[1])
        a('No characters, no people, no monsters, no text, no UI. The bottom 35%% is a simple, fairly plain ground area '
          '(characters will stand there). Keep the middle area calm and not busy.')
        a('```\n')
        a('→ 名前: `%s`\n' % b[0])
    open(P('docs', 'ART_PROMPTS.md'), 'w', encoding='utf-8').write('\n'.join(L))


# ---------------------------------------------------------------- image processing
def load(path):
    img = cv2.imread(path, cv2.IMREAD_UNCHANGED)
    if img is None:
        raise SystemExit('画像が読めません: ' + path)
    if img.ndim == 2:
        img = cv2.cvtColor(img, cv2.COLOR_GRAY2BGR)
    alpha = None
    if img.shape[2] == 4:
        alpha = img[:, :, 3]
        img = img[:, :, :3].copy()
        if alpha.min() > 250:      # 4チャンネルでも中身が不透明なら、ふつうの画像として扱う
            alpha = None
    return img, alpha


def alpha_mask(alpha):
    """本物の透明PNG(Nano Banana 3)の場合: 透明度をそのまま使う"""
    fg = np.where(alpha >= 128, 255, 0).astype(np.uint8)
    return cv2.morphologyEx(fg, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))


def check_flat_background(img):
    """透明でない画像の背景が1色か調べる(市松模様=透明の「絵」が描かれていることがある)"""
    h, w = img.shape[:2]
    b = max(4, min(h, w) // 60)
    border = np.concatenate([img[:b].reshape(-1, 3), img[-b:].reshape(-1, 3),
                             img[:, :b].reshape(-1, 3), img[:, -b:].reshape(-1, 3)]).astype(np.float32)
    return float(np.median(np.linalg.norm(border - np.median(border, axis=0), axis=1))) < 20


def foreground_mask(img):
    """背景色を見つけて消す。戻り値: 前景マスク(uint8 0/255)と背景色(BGR)"""
    h, w = img.shape[:2]
    b = max(4, min(h, w) // 60)
    border = np.concatenate([img[:b].reshape(-1, 3), img[-b:].reshape(-1, 3),
                             img[:, :b].reshape(-1, 3), img[:, -b:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d = np.linalg.norm(img.astype(np.float32) - bg, axis=2)
    tight = d < 45                      # 背景色そのもの → どこにあっても背景(腕のすき間なども)
    loose = (d < 110).astype(np.uint8)  # 背景に近い色 → 外側からつながっている所だけ背景
    n, lab = cv2.connectedComponents(loose, connectivity=4)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    outside = np.isin(lab, list(edge)) & (loose > 0)
    fg = ~(tight | outside)
    fg = cv2.morphologyEx(fg.astype(np.uint8) * 255, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return fg, bg


def split_cells(img, fg, rows, cols):
    """前景を島ごとに分け、重心で R×C のマスに振り分ける(グリッドが多少ずれていても大丈夫)"""
    h, w = fg.shape
    n, lab, st, cen = cv2.connectedComponentsWithStats(fg, connectivity=8)
    min_area = h * w * 0.0012
    cells = {(r, c): [] for r in range(rows) for c in range(cols)}
    dropped = 0
    for i in range(1, n):
        x, y, bw, bh, area = st[i]
        cx, cy = cen[i]
        if area < min_area:
            dropped += 1
            continue
        if x > w * 0.9 and y > h * 0.9:  # 右下すみ(Geminiの透かしマーク)
            dropped += 1
            continue
        r, c = min(rows - 1, int(cy / h * rows)), min(cols - 1, int(cx / w * cols))
        cells[(r, c)].append(i)
    out = {}
    for k, ids in cells.items():
        if not ids:
            out[k] = None
            continue
        m = np.isin(lab, ids)
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        out[k] = (img[y0:y1, x0:x1], (m[y0:y1, x0:x1] * 255).astype(np.uint8))
    return out, dropped


def quantize(bgr, mask, k):
    px = bgr[mask > 0].reshape(-1, 3).astype(np.float32)
    if len(px) < k:
        return bgr
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, lab, cen = cv2.kmeans(px, k, None, crit, 2, cv2.KMEANS_PP_CENTERS)
    out = bgr.copy()
    out[mask > 0] = cen[lab.flatten()].astype(np.uint8)
    return out


def pixelize(bgr, mask, maxdim, k, bg):
    """大きなAI画像 → 本物のドット絵(1ドット=1画素、色数を少なく、ふちはくっきり)"""
    h, w = mask.shape
    s = maxdim / max(h, w)
    nw, nh = max(1, round(w * s)), max(1, round(h * s))
    small = cv2.resize(bgr, (nw, nh), interpolation=cv2.INTER_AREA)
    a = cv2.resize(mask, (nw, nh), interpolation=cv2.INTER_AREA)
    a = np.where(a >= 128, 255, 0).astype(np.uint8)
    small = quantize(small, a, k)
    # ふちに残った背景色のにじみ(色かぶり)を消す
    if bg is None:  # 透明PNG: 色かぶりの心配なし
        return np.dstack([small, a])
    dist = np.linalg.norm(small.astype(np.float32) - bg, axis=2)
    a[dist < 90] = 0
    # いちばん外側 2ドットは、背景色に少しでも近ければ消す(光やぼかしの部分に残る色かぶり)
    for _ in range(2):
        inner = cv2.erode(a, np.ones((3, 3), np.uint8))
        edge = (a > 0) & (inner == 0)
        a[edge & (dist < 170)] = 0
    return np.dstack([small, a])


# ---------------------------------------------------------------- import
def sheet_info(name):
    meta = json.load(open(P('art', 'sheets.json'), encoding='utf-8'))
    if name == 'ninja':
        return 'ninja', 1, 3, None
    if re.fullmatch(r'bg[1-7]', name):
        return 'bg', 0, 0, None
    for s in meta['sheets']:
        if s['name'] == name:
            return 'sheet', len(s['rows']), 3, s
    raise SystemExit('シート名がちがいます: %s(sheet01〜sheet%02d / ninja / bg1〜bg7)' % (name, len(meta['sheets'])))


def preview(name, tiles):
    """切り出し結果を、チェック柄の上に拡大して並べた確認画像"""
    if not tiles:
        return
    sz = 160
    canvas = np.zeros((sz * len(tiles), sz * 3 + 4, 3), np.uint8)
    for r, row in enumerate(tiles):
        for c, t in enumerate(row):
            yy, xx = np.mgrid[0:sz, 0:sz]
            cell = np.where(((yy // 10 + xx // 10) % 2)[..., None] == 0, 200, 150).astype(np.uint8).repeat(3, 2)
            if t is not None:
                h, w = t.shape[:2]
                s = (sz - 8) / max(h, w)
                big = cv2.resize(t, (max(1, int(w * s)), max(1, int(h * s))), interpolation=cv2.INTER_NEAREST)
                bh, bw = big.shape[:2]
                y0, x0 = sz - 4 - bh, (sz - bw) // 2
                al = big[:, :, 3:4] / 255.0
                reg = cell[y0:y0 + bh, x0:x0 + bw]
                cell[y0:y0 + bh, x0:x0 + bw] = (big[:, :, :3] * al + reg * (1 - al)).astype(np.uint8)
            else:
                cv2.line(cell, (0, 0), (sz, sz), (0, 0, 255), 3)
            canvas[r * sz:(r + 1) * sz, c * (sz + 2):c * (sz + 2) + sz] = cell
    os.makedirs(P('art', 'preview'), exist_ok=True)
    cv2.imwrite(P('art', 'preview', name + '.png'), canvas)


def import_one(path, name):
    kind, rows, cols, meta = sheet_info(name)
    img, alpha = load(path)
    if kind == 'bg':
        h, w = img.shape[:2]
        tw, th = BG_SIZE
        s = max(tw / w, th / h)
        r = cv2.resize(img, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
        y0, x0 = (r.shape[0] - th) // 2, (r.shape[1] - tw) // 2
        r = r[y0:y0 + th, x0:x0 + tw]
        r = quantize(r, np.full(r.shape[:2], 255, np.uint8), PALETTE_BG)
        os.makedirs(P('assets', 'bg'), exist_ok=True)
        cv2.imwrite(P('assets', 'bg', name + '.png'), r)
        print('  %s: 背景 %dx%d' % (name, tw, th))
        return []
    if alpha is not None:
        fg, bg = alpha_mask(alpha), None
        print('  %s: 透明PNG を検出(背景の色消しは不要)' % name)
    else:
        if not check_flat_background(img):
            print('  ⚠ %s: 背景が1色ではありません。透明の「市松模様」が絵として描かれている可能性があります。'
                  'Gemini で作り直すか、プロンプトの「予備の1文」で背景を単色にしてください。→ このシートは取り込みません' % name)
            return ['%s: 背景が1色でない' % name]
        fg, bg = foreground_mask(img)
    cells, dropped = split_cells(img, fg, rows, cols)
    os.makedirs(P('assets', 'sprites'), exist_ok=True)
    tiles, warn = [], []
    for r in range(rows):
        row = []
        for c in range(cols):
            cell = cells[(r, c)]
            if cell is None:
                row.append(None)
                who = 'ninja' if kind == 'ninja' else meta['rows'][r]
                warn.append('%s の %d 列目が見つかりません' % (who, c + 1))
                continue
            if kind == 'ninja':
                t = pixelize(cell[0], cell[1], NINJA_MAX, PALETTE_SPRITE, bg)
                fn = P('assets', 'sprites', 'ninja-%s.png' % NINJA_POSES[c])
            else:
                t = pixelize(cell[0], cell[1], SPRITE_MAX, PALETTE_SPRITE, bg)
                fn = P('assets', 'sprites', '%s-%s.png' % (meta['rows'][r], FACES[c]))
            cv2.imwrite(fn, t)
            row.append(t)
        tiles.append(row)
    preview(name, tiles)
    print('  %s: %d 体 × %d、取り除いた小さなゴミ %d 個 → art/preview/%s.png' % (name, rows, cols, dropped, name))
    for w_ in warn:
        print('  ⚠ ' + w_)
    return warn


def cmd_import(args):
    bump = '--bump' in args
    args = [a for a in args if a != '--bump']
    if len(args) % 2:
        raise SystemExit('「画像 シート名」の組で指定してください')
    warns = []
    for i in range(0, len(args), 2):
        warns += import_one(os.path.expanduser(args[i]), args[i + 1])
    build(bump)
    return warns


def cmd_import_dir(args):
    bump = '--bump' in args
    d = os.path.expanduser([a for a in args if a != '--bump'][0])
    pairs = []
    for f in sorted(glob.glob(os.path.join(d, '*'))):
        stem = os.path.splitext(os.path.basename(f))[0].lower()
        if re.fullmatch(r'sheet\d\d|ninja|bg[1-7]', stem) and f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
            pairs += [f, stem]
    if not pairs:
        raise SystemExit('sheet01.png などの名前の画像が見つかりません')
    cmd_import(pairs + (['--bump'] if bump else []))


def cmd_remove(args):
    bump = '--bump' in args
    for name in [a for a in args if a != '--bump']:
        pats = []
        if name == 'ninja':
            pats = ['ninja-*.png']
        elif re.fullmatch(r'bg[1-7]', name):
            pats = ['../bg/%s.png' % name]
        elif name.startswith('sheet'):
            pats = ['%s-*.png' % r for r in sheet_info(name)[3]['rows']]
        else:
            pats = ['%s-*.png' % name]
        for pt in pats:
            for f in glob.glob(P('assets', 'sprites', pt)):
                os.remove(f)
                print('  消しました: ' + os.path.relpath(f, ROOT))
    build(bump)


# ---------------------------------------------------------------- build
def build(bump=False):
    e, n, bgs = {}, [], []
    for f in sorted(glob.glob(P('assets', 'sprites', '*.png'))):
        m = re.fullmatch(r'(.+)-(\w+)\.png', os.path.basename(f))
        if not m:
            continue
        if m.group(1) == 'ninja':
            n.append(m.group(2))
        else:
            e.setdefault(m.group(1), []).append(m.group(2))
    for f in sorted(glob.glob(P('assets', 'bg', 'bg*.png'))):
        bgs.append(int(re.findall(r'\d+', os.path.basename(f))[0]))
    data = {'e': e, 'n': n, 'bg': bgs}
    open(P('js', 'sprites.js'), 'w', encoding='utf-8').write(
        '// 自動生成: python3 tools/art.py build(手で直さない)\n'
        '// どのドット絵があるかの一覧。ここに無いものは今までのSVGの絵で表示される。\n'
        'var SPRITES = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    css = ['/* 自動生成: python3 tools/art.py build(手で直さない) */']
    for b in bgs:
        css.append('body.bg%d .sky { background: #000 url(../assets/bg/bg%d.png) center bottom / cover no-repeat; image-rendering: pixelated; }' % (b, b))
        css.append('body.bg%d .scenery, body.bg%d .moon, body.bg%d .star { display: none !important; }' % (b, b, b))
    open(P('css', 'sprites.css'), 'w', encoding='utf-8').write('\n'.join(css) + '\n')
    total = sum(len(v) for v in e.values())
    print('一覧を更新: 敵 %d 体(%d 枚)/ にんじゃ %d 枚 / 背景 %d 枚' % (len(e), total, len(n), len(bgs)))
    if bump:
        bump_version()


def bump_version():
    html = open(P('index.html'), encoding='utf-8').read()
    cur = int(re.search(r'\?v=(\d+)', html).group(1))
    new = cur + 1
    open(P('index.html'), 'w', encoding='utf-8').write(html.replace('?v=%d"' % cur, '?v=%d"' % new))
    sw = open(P('sw.js'), encoding='utf-8').read()
    sw = sw.replace("VERSION = 'v%d'" % cur, "VERSION = 'v%d'" % new).replace('?v=%d' % cur, '?v=%d' % new)
    open(P('sw.js'), 'w', encoding='utf-8').write(sw)
    print('バージョン番号: %d → %d' % (cur, new))


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__)
    elif a[0] == 'order':
        cmd_order()
    elif a[0] == 'import':
        cmd_import(a[1:])
    elif a[0] == 'import-dir':
        cmd_import_dir(a[1:])
    elif a[0] == 'build':
        build('--bump' in a)
    elif a[0] == 'remove':
        cmd_remove(a[1:])
    else:
        print(__doc__)
