// 保護者の画面。大人向けなので、ふつうの漢字を使う。
import { el } from "./e.js";
import { fromFile, toFile, today } from "./kiroku.js";
import { clearsOf, isMastered, startCheck, unitStats } from "./shugyo.js";
import { UNITS } from "./tangen.js";

const option = (value, text, selected) => el("option", { value, textContent: text, selected });
function select(label, options, onChange) {
  const box = el("select", {}, ...options);
  box.setAttribute("aria-label", label);
  box.addEventListener("change", () => onChange(box.value));
  return box;
}
function button(text, onClick, className = "adult-button") {
  const b = el("button", { type: "button", className, textContent: text });
  b.addEventListener("click", onClick);
  return b;
}
const panel = (title, ...children) =>
  el("div", { className: "panel" }, el("h3", { textContent: title }), ...children);
const note = (text) => el("p", { className: "note", textContent: text });

// 計算に答えると開く、かんたんな入口。
export function showGate(root, onOpen) {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  const input = el("input", { id: "gate-answer", inputMode: "numeric", autocomplete: "off" });
  const message = note("");
  message.setAttribute("aria-live", "polite");
  const form = el(
    "form",
    { className: "panel gate" },
    el("h3", { textContent: "保護者の方の確認" }),
    el("label", { htmlFor: "gate-answer", textContent: `${a} × ${b} の答えを入れてください` }),
    input,
    el("button", { type: "submit", className: "adult-button", textContent: "開く" }),
    message,
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const typed = Number(input.value.normalize("NFKC").trim());
    if (typed === a * b) onOpen();
    else message.textContent = "もう一度確かめてください。";
  });
  root.replaceChildren(form);
}

export function showParent(root, app) {
  const { save } = app;
  const state = app.state;
  const redraw = () => showParent(root, app);
  const change = (action) => () => {
    action();
    save();
    redraw();
  };
  // ふりがな(HTML)を取って、ふつうの漢字にする
  const nameOf = (i) => `${i + 1}. ${UNITS[i].name.replace(/<rt>.*?<\/rt>|<[^>]+>/g, "")}`;

  // --- ようす ---
  const order = { つまずき: 0, 練習中: 1, 得意: 2, まだ少ない: 3 };
  const status = panel(
    "単元ごとの様子",
    note("最近10問のうち、1回目で正解した割合です。80%以上は「得意」、60%未満は「つまずき」です。どちらも経験的な目安です。"),
    ...UNITS.map((_, i) => {
      const s = unitStats(state, i);
      const percent = Math.round(s.rate * 100);
      const bar = el("span", { className: "bar" }, el("span"));
      bar.firstChild.style.width = `${percent}%`;
      return el(
        "div",
        { className: "stat" },
        el("span", { className: "name", textContent: `${nameOf(i)}${isMastered(state, i) ? " ★合格" : ""}` }),
        el("span", { className: `status s${order[s.status]}`, textContent: s.status }),
        bar,
        el("span", {
          textContent: s.total ? `${percent}%(全${s.total}問・しゅぎょう${clearsOf(state, i)}回)` : "まだ出ていません",
        }),
      );
    }),
  );

  // --- 進め方 ---
  const pace = panel(
    "進め方",
    el(
      "div",
      { className: "setting" },
      el("span", { textContent: "始める単元" }),
      select("始める単元", UNITS.map((_, i) => option(i, nameOf(i), i === state.settings.open)), (value) => {
        state.settings.open = Number(value);
        state.checked = true;
        save();
      }),
    ),
    note("ここまでの単元は、地図でいつでも選べるようになります。学校で習ったところに合わせて変えられます。"),
    el(
      "div",
      { className: "setting" },
      el("span", { textContent: "スタンプ1個までの量(1日)" }),
      select("スタンプ1個までの量", [1, 2, 3, 4, 5].map((n) => option(n, `${n * 5}問`, n === state.settings.goal)), (value) => {
        state.settings.goal = Number(value);
        save();
      }),
    ),
    note("「しゅぎょう」は5問で、主に3つから選びます。「しれん」は10問で、数字を打って答えます。1回目で8問できると合格で、新しい武器をもらえます。"),
    button("「ちからだめし」をやり直す", change(() => {
      state.checked = false;
      state.run = null;
      startCheck(state);
    }), "adult-button plain"),
    note("やり直すと、おうちの画面の「つづきから」で始まります。できなくてもHPは減りません。記録・武器・ブロックは変わりません。"),
  );

  // --- ごほうび ---
  const { reward } = state.settings;
  const text = el("input", {
    id: "reward-text", value: reward.text, maxLength: 40, placeholder: "例: こうえんで あそぶ",
  });
  const need = select("必要なスタンプの数", Array.from({ length: 30 }, (_, i) =>
    option(i + 1, `${i + 1}個`, i + 1 === reward.need)), (value) => {
    reward.need = Number(value);
    save();
    redraw();
  });
  text.addEventListener("input", () => {
    reward.text = text.value;
    save();
  });
  const enough = state.stamps.count >= reward.need;
  const exchange = button(`${reward.need}個を使って交換する`, change(() => {
    state.stamps.count -= reward.need;
  }));
  exchange.disabled = !enough;
  const rewardPanel = panel(
    "ごほうび",
    el("div", { className: "setting" }, el("label", { htmlFor: "reward-text", textContent: "内容(ひらがながおすすめ)" }), text),
    el("div", { className: "setting" }, el("span", { textContent: "必要なスタンプ" }), need),
    el("p", { textContent: `今のスタンプ: ${state.stamps.count}個` }),
    exchange,
    note("実際にごほうびを渡すときに押してください。"),
  );

  // --- 記録のファイル ---
  const result = note("");
  result.setAttribute("aria-live", "polite");
  const file = el("input", { type: "file", id: "load-file", accept: ".json,application/json" });
  const confirmArea = el("div");
  file.addEventListener("change", async () => {
    const chosen = file.files[0];
    if (!chosen) return;
    confirmArea.replaceChildren();
    try {
      const loaded = fromFile(await chosen.text());
      result.textContent = `${loaded.records.length}問分の記録が入っています。読み込むと、この端末の今の記録(${state.records.length}問分)と入れ替わります。`;
      confirmArea.replaceChildren(
        el("div", { className: "row" },
          button("入れ替える", () => {
            app.replaceState(loaded);
            redraw();
          }),
          button("やめる", redraw, "adult-button plain")),
      );
    } catch {
      result.textContent = "このアプリの記録ファイルではないようです。今の記録は変わっていません。";
    }
  });
  const filePanel = panel(
    "記録の保存と読み込み",
    note("記録はこの端末の中だけにあります。ブラウザのデータを消すと失われるので、ときどき保存してください。学習の記録が入るので、人に渡したりGitHubに置いたりしないでください。"),
    note("「ブロック おべんきょう」で保存したファイルも読み込めます。算数の記録・ブロック・村・スタンプを引き継げます。"),
    button("記録をファイルに保存", async () => {
      result.textContent = await saveFile(`ninja-block-mura-${today()}.json`, toFile(state));
    }),
    el("label", { htmlFor: "load-file", textContent: "保存したファイルを読み込む" }),
    file,
    result,
    confirmArea,
  );

  root.replaceChildren(
    ...(app.saveFailed() ? [note("この端末では記録を保存できない設定になっています。閉じると記録が消えます。")] : []),
    status, pace, rewardPanel, filePanel,
  );
}

async function saveFile(filename, data) {
  try {
    if (window.claude?.use) {
      // お試しページ(claude.ai)では、専用の方法で保存する。
      const downloads = await window.claude.use("downloads");
      if (!downloads) return "この画面ではファイルに保存できません。";
      await downloads.save({ filename, data });
    } else {
      const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      el("a", { href: url, download: filename }).click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    }
    return "保存の操作をしました。端末の「ダウンロード」を確かめてください。";
  } catch {
    return "保存できませんでした。もう一度お試しください。";
  }
}
