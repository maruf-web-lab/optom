/* ОПТОВИК — модуль 6. Склад (Омбор) переносится из нижнего меню в «Подробные отчёты».
   1) Кнопка «Склад» в нижнем меню скрыта: в меню остаются Покупатели, Поставщики, Отчёты.
   2) В «Отчёты → Подробные отчёты» сразу после «Заявок» появляется строка «Склад».
      Она открывает тот же экран склада; стрелка «назад» возвращает в Отчёты.
   Строка показывается только тем, у кого раньше была кнопка «Склад» (роль это решает, как и прежде).
   Работает во всех языках (ru, uz, uzc, tj): подключается из ext3.js. */
(function () {
  "use strict";
  if (window.__x6) return;
  window.__x6 = 1;
  const O = window.OPT;
  if (!O) return;
  const LANG = window.OPTOM_PL || "ru";
  const T = {
    ru: { n: "Склад", s: "Остатки товаров, что заканчивается, чего нет в наличии" },
    uz: { n: "Ombor", s: "Tovar qoldiqlari, tugayotganlari, mavjud emaslari" },
    uzc: { n: "Омбор", s: "Товар қолдиқлари, тугаётганлари, мавжуд эмаслари" },
    tj: { n: "Анбор", s: "Бақияи мол, тамомшаванда, мавҷуд нест" },
  };
  const t = T[LANG] || T.ru;

  // 1) прячем кнопку «Склад» в нижнем меню (CSS, чтобы не мигала при перерисовке)
  const st = document.createElement("style");
  st.textContent = 'nav.tb button[data-tab="stock"]{display:none!important}'
    // крупные кнопки: оставшиеся пункты делят всю ширину нижней панели
    + 'nav.tb{display:flex!important;align-items:stretch}'
    + 'nav.tb button{flex:1 1 0;min-height:78px!important;padding:10px 2px 9px!important;gap:5px!important;font-size:14px!important;font-weight:600}'
    + 'nav.tb svg{width:34px!important;height:34px!important;stroke-width:1.8!important}'
    + 'nav.tb button.on:before{left:20%!important;right:20%!important;height:4px!important}'
    + 'body{padding-bottom:calc(88px + env(safe-area-inset-bottom))}'
    + '.fab{bottom:calc(94px + env(safe-area-inset-bottom))!important}';
  (document.head || document.documentElement).appendChild(st);

  // склад был доступен этой роли, если в меню есть кнопка «Склад»
  const hasStock = () => !!document.querySelector('nav.tb button[data-tab="stock"]') && typeof O.V.stock === "function";

  const row = `<button class="r" data-a="x6stock"><span class="m"><div>${t.n}</div><small>${t.s}</small></span><span class="v mut">›</span></button>`;

  function inject(html) {
    if (typeof html !== "string" || html.indexOf('data-a="x6stock"') >= 0 || !hasStock()) return html;
    const i = html.indexOf('data-a="ordrep"');
    if (i < 0) return html;
    const j = html.indexOf("</button>", i);
    if (j < 0) return html;
    return html.slice(0, j + 9) + row + html.slice(j + 9);
  }

  // оборачиваем экран «Отчёты» (поверх обёрток других модулей; повторно — если кто-то заменил)
  function wrap() {
    if (!O.V || typeof O.V.stats !== "function") return;
    if (O.V.stats.__x6) return;
    const prev = O.V.stats;
    const fn = function () { return inject(prev.apply(this, arguments)); };
    fn.__x6 = true;
    fn.__g = prev.__g; // модуль 3 проверяет свою метку, чтобы не оборачивать дважды
    O.V.stats = fn;
    O.V.reports = fn;
    try { const top = O.p.stack[O.p.stack.length - 1]; if (top && (top.v === "stats" || top.v === "reports")) O.L(); } catch (e) {}
  }
  wrap();
  setInterval(wrap, 1000);

  // 2) открыть склад из «Подробных отчётов»: Отчёты остаются выделенными внизу, «назад» — в Отчёты
  document.addEventListener("click", e => {
    const b = e.target && e.target.closest && e.target.closest('[data-a="x6stock"]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    try {
      const p = O.p;
      p.tab = "stats";
      p.stack = [{ v: "stats" }, { v: "stock" }];
      p.q = "";
      O.L();
      scrollTo(0, 0);
    } catch (er) { console.error(er); }
  }, true);
})();
