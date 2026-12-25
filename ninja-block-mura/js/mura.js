// 村づくり。ブロックと、仲間になった鬼や妖怪を置く。
import { el } from "./e.js";
import { BLOCK_TYPES, friendIn } from "./kiroku.js";
import { NAMES as FRIENDS, STAGES, sprite } from "./teki.js";

const NAMES = {
  kusa: "くさ", tsuchi: "つち", ki: "き", ishi: "いし", kabe: "かべ", yane: "かわら",
  mado: "しょうじ", hana: "さくら", hikari: "ちょうちん", mizu: "みず", maguma: "マグマ", modosu: "もどす",
};
const COLUMNS = 8;
const NEED_MORE = "もんだいに ちょうせん すると、 ブロックが もらえるよ。";
let tool = "ki";
let tab = "block";

const nameOf = (cell) => (cell ? (FRIENDS[friendIn(cell)] ?? NAMES[cell]) : "なにも ない");
const picture = (cell) => {
  const id = friendIn(cell);
  return el("img", {
    src: id ? sprite(id, "laugh") : `images/mura/${cell}.png`,
    alt: "",
    draggable: false,
    className: id ? "friend" : "",
  });
};

export function showVillage(root, state, save, sound) {
  if (friendIn(tool) && !state.friends.includes(friendIn(tool))) tool = "ki";
  const stock = el("p", { className: "stock" });
  const message = el("p", { className: "bubble" });
  message.setAttribute("aria-live", "polite");
  const grid = el("div", { className: "village" });
  const tabs = el("div", { className: "tabs" });
  const tools = el("div", { className: "tools" });
  const cells = [];

  const setView = () => {
    grid.style.backgroundImage = `url("images/bg/bg${STAGES[state.settings.view].bg}.png")`;
  };
  const view = el("button", { type: "button", className: "small", textContent: "けしきを かえる" });
  view.addEventListener("click", () => {
    state.settings.view = (state.settings.view + 1) % STAGES.length;
    message.textContent = `${STAGES[state.settings.view].name}に ひっこし！`;
    setView();
    sound("tap");
    save();
  });

  function draw(index) {
    const cell = state.village[index];
    cells[index].replaceChildren(...(cell ? [picture(cell)] : []));
    const place = `${Math.floor(index / COLUMNS) + 1}だんめ ${(index % COLUMNS) + 1}ばんめ`;
    cells[index].setAttribute("aria-label", `${place} ${nameOf(cell)}`);
  }
  const count = () =>
    stock.replaceChildren(
      el("img", { src: "images/block.png", alt: "" }),
      el("span", { textContent: `ブロック ${state.blocks}こ` }),
    );

  function put(index) {
    const old = state.village[index];
    if (old === tool || (!old && tool === "modosu")) return;
    const oldIsBlock = Boolean(old) && !friendIn(old);
    const costs = tool !== "modosu" && !friendIn(tool);
    if (costs && !oldIsBlock && state.blocks === 0) {
      message.textContent = NEED_MORE;
      return;
    }
    // 仲間は1人ずつ。もう村にいるときは、そこから引っこす。
    const before = friendIn(tool) ? state.village.indexOf(tool) : -1;
    if (before >= 0) {
      state.village[before] = null;
      draw(before);
    }
    state.blocks += Number(oldIsBlock) - Number(costs);
    state.village[index] = tool === "modosu" ? null : tool;
    message.textContent =
      tool === "modosu"
        ? friendIn(old) ? `${nameOf(old)}は おやすみ。` : "ブロックが もどったよ。"
        : friendIn(tool) ? `${nameOf(tool)}が むらに きたよ！` : "いいね！ すてきな むらだね。";
    sound(tool === "modosu" ? "back" : "put");
    draw(index);
    count();
    save();
  }

  function drawTools() {
    const list = tab === "block" ? BLOCK_TYPES : state.friends.map((id) => `@${id}`);
    tools.replaceChildren(
      ...["modosu", ...list].map((type) => {
        const button = el(
          "button",
          { type: "button", className: "tool" },
          type === "modosu" ? el("span", { className: "undo", textContent: "↩" }) : picture(type),
          el("span", { textContent: nameOf(type) }),
        );
        button.setAttribute("aria-pressed", String(type === tool));
        button.addEventListener("click", () => {
          tool = type;
          sound("tap");
          for (const other of tools.children) other.setAttribute("aria-pressed", String(other === button));
        });
        return button;
      }),
    );
    if (tab === "friend" && list.length === 0) {
      tools.append(el("p", { className: "empty", textContent: "おにや ようかいを たおすと、 なかまに なるよ。" }));
    }
    tabs.replaceChildren(
      ...[["block", "ブロック"], ["friend", `なかま ${state.friends.length}`]].map(([id, text]) => {
        const button = el("button", { type: "button", className: "tab", textContent: text });
        button.setAttribute("aria-pressed", String(id === tab));
        button.addEventListener("click", () => {
          tab = id;
          sound("tap");
          drawTools();
        });
        return button;
      }),
    );
  }

  state.village.forEach((_, index) => {
    const cell = el("button", { type: "button", className: "cell" });
    cell.addEventListener("click", () => put(index));
    cells.push(cell);
    grid.append(cell);
    draw(index);
  });

  message.textContent = state.blocks > 0 ? "すきな ブロックを えらんで、 おいてみよう！" : NEED_MORE;
  setView();
  count();
  drawTools();
  root.replaceChildren(
    message,
    grid,
    el("div", { className: "row" }, stock, view),
    el("div", { className: "toolbox" }, tabs, tools),
  );
}
