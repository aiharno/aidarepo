// 検索・絞り込み・カード表示・コピー
(() => {
  const ALL = "すべて";
  const searchEl = document.getElementById("search");
  const categoriesEl = document.getElementById("categories");
  const listEl = document.getElementById("list");
  const countEl = document.getElementById("count");
  const emptyEl = document.getElementById("empty");
  const toastEl = document.getElementById("toast");

  let currentCategory = ALL;
  let toastTimer;

  // 全角・半角、大文字・小文字の違いをそろえる
  const normalize = (text) => text.normalize("NFKC").toLowerCase();

  // カテゴリが一致し、全ての検索語を含むメモだけを返す
  function filterMemos() {
    const words = normalize(searchEl.value).split(/\s+/).filter(Boolean);
    return MEMOS.filter((memo) => {
      if (currentCategory !== ALL && memo.category !== currentCategory) return false;
      const target = normalize([memo.title, memo.body, ...(memo.tags || [])].join("\n"));
      return words.every((word) => target.includes(word));
    });
  }

  // 要素を作る。文字は textContent で入れ、HTMLとして解釈させない
  function createElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function createCard(memo) {
    const card = createElement("article", "card");
    const button = createElement("button", "copy", "コピー");
    button.type = "button";
    button.addEventListener("click", () => copy(memo.body));
    card.append(
      createElement("span", "label", memo.category),
      createElement("h2", "", memo.title),
      createElement("pre", "", memo.body),
      createElement("p", "tags", (memo.tags || []).map((t) => `#${t}`).join(" ")),
      button
    );
    return card;
  }

  function render() {
    const memos = filterMemos();
    listEl.replaceChildren(...memos.map(createCard));
    countEl.textContent = `${memos.length}件`;
    emptyEl.hidden = memos.length > 0;
  }

  // データにあるカテゴリから絞り込みボタンを作る
  function createCategoryButtons() {
    const names = [ALL, ...new Set(MEMOS.map((memo) => memo.category))];
    for (const name of names) {
      const button = createElement("button", "category", name);
      button.type = "button";
      button.setAttribute("aria-pressed", String(name === currentCategory));
      button.addEventListener("click", () => {
        currentCategory = name;
        for (const b of categoriesEl.children) {
          b.setAttribute("aria-pressed", String(b === button));
        }
        render();
      });
      categoriesEl.append(button);
    }
  }

  // クリップボード機能が使えないブラウザ向けの方式
  function copyByTextarea(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true; // スマホでキーボードが出ないようにする
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }

  async function copy(text) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = copyByTextarea(text);
    }
    showToast(ok ? "コピーしました" : "コピーできませんでした");
  }

  // 画面下に2秒間だけ通知を出す
  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2000);
  }

  searchEl.addEventListener("input", render);
  createCategoryButtons();
  render();
})();
