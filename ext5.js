/* ОПТОВИК — модуль 5. Числовые поля без мешающих «0» и «1».
   1) Ноль в числовом поле не показывается: поле пустое, «0» виден серой подсказкой.
   2) При нажатии на поле, где стоит 1 или 0, поле очищается — сразу вводите своё число.
   3) Если ничего не ввели и ушли из поля — возвращается прежнее значение (данные не меняются).
   4) Оформление (Профиль): тема красит не только заголовок, но и фон всей программы.
   Работает во всех языках (ru, uz, uzc, tj): подключается из ext3.js. */
(function () {
  if (window.__x5) return;
  window.__x5 = 1;

  const SKIP_ID = { scin: 1, x4sp: 1 };
  const norm = v => String(v == null ? "" : v).replace(/[\s\u00a0]/g, "").replace(",", ".");
  const isZero = v => /^0(?:\.0+)?$/.test(norm(v));
  const isOne = v => /^1(?:\.0+)?$/.test(norm(v));

  function isNum(el) {
    if (!el || el.tagName !== "INPUT") return false;
    if (SKIP_ID[el.id]) return false;
    const t = (el.getAttribute("type") || "text").toLowerCase();
    if (t !== "text" && t !== "number") return false;
    const m = (el.getAttribute("inputmode") || "").toLowerCase();
    return m === "decimal" || m === "numeric" || t === "number";
  }

  // Ноль показываем пустым полем с подсказкой «0»
  function hideZero(el) {
    if (!isNum(el) || el === document.activeElement) return;
    if (el.value !== "" && isZero(el.value)) {
      el.value = "";
      if (!el.getAttribute("placeholder")) el.setAttribute("placeholder", "0");
    }
  }

  function scan(root) {
    if (!root) return;
    if (root.tagName === "INPUT") { hideZero(root); return; }
    if (!root.querySelectorAll) return;
    const list = root.querySelectorAll("input[inputmode], input[type=number]");
    for (let i = 0; i < list.length; i++) hideZero(list[i]);
  }

  // Нажали на поле: если там 1 или 0 — очищаем, старое значение видно подсказкой
  document.addEventListener("focusin", e => {
    const el = e.target;
    if (!isNum(el)) return;
    const v = el.value;
    if (v === "" || !(isOne(v) || isZero(v))) return;
    el.__x5old = v;
    el.__x5ph = el.getAttribute("placeholder");
    el.__x5typed = false;
    el.value = "";
    el.setAttribute("placeholder", v);
  }, true);

  document.addEventListener("input", e => {
    const el = e.target;
    if (el && el.__x5old != null) el.__x5typed = true;
  }, true);

  // Ушли из поля: ничего не ввели — возвращаем прежнее значение
  document.addEventListener("focusout", e => {
    const el = e.target;
    if (!el || el.__x5old == null) return;
    const old = el.__x5old, ph = el.__x5ph;
    if (!el.__x5typed && el.value === "") el.value = isZero(old) ? "" : old;
    if (ph == null) el.removeAttribute("placeholder"); else el.setAttribute("placeholder", ph);
    if (el.value === "" && !el.getAttribute("placeholder")) el.setAttribute("placeholder", "0");
    el.__x5old = el.__x5ph = null;
    el.__x5typed = false;
    hideZero(el);
  }, true);


  /* ---------- 4. Тема: цветной фон, а не только заголовок ---------- */
  const TH = {
    solid: [["#e83e8c"], ["#2563eb"], ["#16a34a"], ["#7c3aed"], ["#ea580c"], ["#0d9488"], ["#dc2626"], ["#334155"]],
    two: [["#2563eb", "#f97316"], ["#15803d", "#ca8a04"], ["#6d28d9", "#ec4899"], ["#0f766e", "#f43f5e"], ["#1e3a8a", "#d4a017"], ["#b91c1c", "#334155"], ["#e83e8c", "#1f2937"]],
    grad: [["#ff7eb0", "#e0357a"], ["#ff5f6d", "#ffa040"], ["#1fa2ff", "#0f6bd8"], ["#11998e", "#2fbf71"], ["#7f00ff", "#e100ff"], ["#e65c00", "#f0a020"], ["#141e30", "#4b6cb7"]]
  };
  const hex = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v * (1 - k) + y[i] * k).toString(16).padStart(2, "0")).join(""); };
  const isDark = () => { const d = document.documentElement.dataset.theme; if (d === "dark") return true; if (d === "light") return false; try { return matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) { return false; } };
  let lastCss = null;
  function thBg() {
    let v = null;
    try { v = JSON.parse(localStorage.getItem("optom_theme") || "null"); } catch (e) {}
    let st = document.getElementById("x5thcss");
    if (!v || !TH[v.m] || !TH[v.m][v.i]) { if (st) st.remove(); lastCss = null; return; }
    const c = TH[v.m][v.i], A = c[0], B = c[1] || c[0], dk = isDark();
    const base = v.m === "two" ? B : v.m === "grad" ? mix(A, B, .5) : A;
    const to = dk ? "#101010" : "#ffffff", k = dk ? .8 : .82, kl = dk ? .7 : .68;
    let css = `html:root{--bg:${mix(base, to, k)};--line:${mix(base, to, kl)}}`;
    if (v.m === "grad") css += `
html body{background:linear-gradient(160deg,${mix(A, to, k - .03)},${mix(B, to, k - .03)}) fixed!important;min-height:100vh}
html body .top{background-color:transparent}`;
    if (css === lastCss && st) return;
    lastCss = css;
    if (!st) { st = document.createElement("style"); st.id = "x5thcss"; }
    st.textContent = css;
    document.head.appendChild(st); // всегда последним, чтобы перекрывать прежнюю тему
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && v.m === "solid") meta.content = mix(base, to, k);
  }
  thBg();
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", thBg); } catch (e) {}
  try {
    new MutationObserver(() => setTimeout(thBg, 0)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    new MutationObserver(ms => {
      for (const m of ms) {
        const n = m.target && (m.target.nodeType === 1 ? m.target : m.target.parentNode);
        if ((n && n.id === "x4thcss") || [...m.addedNodes, ...m.removedNodes].some(x => x.id === "x4thcss")) { setTimeout(thBg, 0); return; }
      }
    }).observe(document.head, { childList: true, subtree: true, characterData: true });
  } catch (e) {}
  // выбор темы в Профиле: после нажатия перекрашиваем фон
  document.addEventListener("click", e => {
    const b = e.target && e.target.closest && e.target.closest("[data-x4th]");
    if (b) setTimeout(thBg, 50);
  }, true);

  function start() {
    scan(document.body);
    try {
      new MutationObserver(ms => {
        for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) scan(n);
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
