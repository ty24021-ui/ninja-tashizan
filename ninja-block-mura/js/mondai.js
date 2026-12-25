// 1つの問題を画面に出し、答え方(えらぶ・数字を打つ・絵をさわる・時計の針を回す)を受け持つ。
import { el } from "./e.js";
import { R, clockSVG } from "./zu.js";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "けす", "こたえる"];

const angles = ({ h, m }) => ({
  h: ((h % 12) * 30 + (m >= 30 ? 15 : 0)) % 360, // 短い針は、数字の上か、数字と数字の間に合わせる
  m: (m * 6) % 360,
  exact: ((h % 12) + m / 60) * 30,
});

// 返すもの: hint()=次のヒントを出す(もう出せなければ false)、reveal()=答えを見せる、lock(on)=答えられなくする
export function showQuestion($, q, { step, onAnswer, tap }) {
  let locked = false;
  let shown = false; // 答えを見せたあとは、もう答えられない
  document.body.classList.remove("locked");
  let hinted = 0;
  const answer = (correct) => {
    if (!locked) onAnswer(correct);
  };
  const [text, picture, equation, hint, choices, keypad, decide] =
    ["text", "picture", "equation", "hint", "choices", "keypad", "decide"].map($);

  text.innerHTML = (step ? `<span class="stepb">${step}</span> ` : "") + (q.text ?? "");
  text.hidden = !text.innerHTML;
  picture.innerHTML = q.visual ?? "";
  hint.replaceChildren();
  choices.hidden = keypad.hidden = decide.hidden = true;
  document.body.dataset.answer = q.type;

  // 式。答えの場所(?)は箱にする。
  const box = el("span", { className: "answer-box", textContent: "?" });
  const typed = q.type === "input";
  equation.replaceChildren(
    ...(q.eq
      ? q.eq.map((t) => (t === "?" ? box : el("span", { className: /^[+−=]$/.test(t) ? "op" : "", textContent: t })))
      : typed
        ? [box, el("span", { className: "suffix", innerHTML: R(q.suffix ?? "") })]
        : []),
  );
  equation.classList.toggle("long", (q.eq?.length ?? 0) > 5);

  const ways = { choice, input, tap1: touch, tapN: touch, clock };
  const revealAnswer = ways[q.type]();

  function choice() {
    choices.hidden = false;
    choices.className = `n${q.choices.length} ${q.choiceCls ?? ""}`;
    const buttons = q.choices.map((html, i) => {
      const button = el("button", { type: "button", className: "choice", innerHTML: html });
      button.addEventListener("click", () => {
        if (locked) return;
        if (i !== q.answer) {
          button.disabled = true;
          button.classList.add("quiet");
        } else {
          for (const b of buttons) b.classList.add(b === button ? "answer" : "quiet");
          if (q.number !== undefined) box.textContent = q.number;
        }
        answer(i === q.answer);
      });
      return button;
    });
    choices.replaceChildren(...buttons);
    return () => {
      buttons.forEach((b, i) => {
        b.disabled = true;
        b.classList.add(i === q.answer ? "answer" : "quiet");
      });
      if (q.number !== undefined) box.textContent = q.number;
    };
  }

  function input() {
    let digits = "";
    keypad.hidden = false;
    const draw = () => {
      box.textContent = digits || "?";
      box.classList.toggle("filled", digits !== "");
      keypad.lastElementChild.disabled = digits === "";
    };
    keypad.replaceChildren(
      ...KEYS.map((key) => {
        const button = el("button", { type: "button", className: key === "こたえる" ? "key go" : "key", textContent: key });
        button.addEventListener("click", () => {
          if (locked) return;
          if (key === "こたえる") {
            const correct = Number(digits) === q.answer;
            if (!correct) {
              digits = "";
              draw();
            }
            answer(correct);
            return;
          }
          tap();
          if (key === "けす") digits = digits.slice(0, -1);
          else if (digits.length < 3) digits = (digits === "0" ? "" : digits) + key;
          draw();
        });
        return button;
      }),
    );
    draw();
    return () => {
      box.textContent = q.answer;
      box.classList.add("filled");
      keypad.hidden = true;
    };
  }

  // ならんだ絵をさわる。tap1 はさわった所が答え、tapN はいくつか選んでから決める。
  function touch() {
    const items = [...picture.querySelectorAll(".lu")];
    const chosen = new Set();
    items.forEach((item, i) => {
      item.setAttribute("aria-label", `${i + 1}`);
      item.addEventListener("click", () => {
        if (locked) return;
        tap();
        if (q.type === "tap1") {
          items.forEach((x) => x.classList.toggle("sel", x === item));
          answer(i === q.answer);
          return;
        }
        if (!chosen.delete(i)) chosen.add(i);
        item.classList.toggle("sel", chosen.has(i));
        decide.disabled = chosen.size === 0;
      });
    });
    if (q.type === "tapN") {
      decide.hidden = false;
      decide.disabled = true;
      decide.onclick = () => answer(chosen.size === q.answer.length && q.answer.every((i) => chosen.has(i)));
    }
    return () => {
      const right = [q.answer].flat();
      items.forEach((x, i) => {
        x.classList.remove("sel");
        x.classList.toggle("ans", right.includes(i));
      });
      decide.hidden = true;
    };
  }

  // 時計の針を指で回す。
  function clock() {
    const goal = angles(q.clock);
    const both = q.clock.mode === "both";
    const now = { h: both ? 0 : goal.exact, m: 0 };
    let hand = both ? "h" : "m";
    const face = el("div", { innerHTML: clockSVG(12, 0) });
    const svg = face.firstElementChild;
    svg.classList.add("interactive");
    const draw = () => {
      for (const [name, cls] of [["h", ".hh"], ["m", ".mh"]]) {
        const line = svg.querySelector(cls);
        line.setAttribute("transform", `rotate(${now[name]} 100 100)`);
        line.classList.toggle("active", hand === name);
      }
    };
    const buttons = [["h", "みじかい はり"], ["m", "ながい はり"]].map(([name, label]) => {
      const button = el("button", { type: "button", className: `hs-${name}`, textContent: label });
      button.addEventListener("click", () => {
        tap();
        pick(name);
      });
      return button;
    });
    const pick = (name) => {
      hand = name;
      buttons[0].classList.toggle("on", name === "h");
      buttons[1].classList.toggle("on", name === "m");
      draw();
    };
    const turn = (event) => {
      if (locked) return;
      const r = svg.getBoundingClientRect();
      const x = event.clientX - r.left - r.width / 2, y = event.clientY - r.top - r.height / 2;
      const angle = ((Math.atan2(x, -y) * 180) / Math.PI + 360) % 360;
      const grid = hand === "m" ? 30 : 15; // 長い針は5分ずつ
      now[hand] = (Math.round(angle / grid) * grid) % 360;
      draw();
    };
    let dragging = false;
    svg.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      dragging = true;
      svg.setPointerCapture?.(event.pointerId);
      turn(event);
    });
    svg.addEventListener("pointermove", (event) => dragging && turn(event));
    for (const end of ["pointerup", "pointercancel"]) svg.addEventListener(end, () => (dragging = false));
    picture.replaceChildren(
      el("div", { className: "clockset" },
        both ? el("div", { className: "handsel" }, ...buttons) : null,
        face,
        el("div", { className: "clk-note", textContent: both ? "はりを えらんで、 ゆびで まわそう" : "ながい はり（あか）を ゆびで まわそう" })),
    );
    pick(hand);
    decide.hidden = false;
    decide.disabled = false;
    decide.onclick = () => answer(now.m === goal.m && (!both || now.h === goal.h));
    return () => {
      Object.assign(now, { h: both ? goal.h : goal.exact, m: goal.m });
      draw();
      decide.hidden = true;
    };
  }

  return {
    hint() {
      // えらぶ問題で、残りが1つになったら答え合わせにする。
      const left = q.type === "choice" ? q.choices.length - hinted - 1 : 9;
      if (hinted >= 2 || left < 2) return false;
      hint.innerHTML = `<div class="hint-box">${q.hints[hinted] ?? q.hints.at(-1)}</div>`;
      hinted += 1;
      hint.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return true;
    },
    reveal() {
      locked = shown = true;
      revealAnswer();
    },
    lock(on) {
      locked = on || shown;
      document.body.classList.toggle("locked", on);
    },
  };
}
