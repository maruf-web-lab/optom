/* ОПТОВИК — модуль 7 (подключается из ext3.js во всех языках). Ядро зовёт его через window.OPT7.
   1) Продаётся только то, что есть на складе: в подборе видны товары с остатком (проверка при сохранении — ext3.js).
      Приход нельзя удалить или уменьшить, если товар из него уже продан.
   2) Приход — только из раздела «Поставщики».
   3) Оплата в двух валютах сразу: поля «сум» и «$».
      Сумма во второй валюте хранится отдельным документом оплаты (pin/pout) с lk = id основного документа,
      поэтому долги, касса и отчёты считаются как обычно. l.x2 — вторая сумма, живёт только в открытой форме.
   Правило остатков — в фирмах без 1С: в фирмах с 1С остатки и приходы ведёт 1С. */
(function () {
  "use strict";
  const O = window.OPT;
  if (!O || window.OPT7) return;
  const T = {
    ru: { pay: "оплата", they: "должен нам", we: "мы должны", uzs: "сум", usd: "$$$$$", sum: "Сумма", got: "Получено денег сразу", two: "Можно заполнить одно поле или оба. Каждая сумма гасит долг в своей валюте.", sep: "Вторая валюта запишется отдельной оплатой и изменит долг в этой валюте.", linked: "Оплата во второй валюте", main: "Основной документ", nost: "Нет на складе: {n}. Сначала оформите приход: Поставщики → «+» → Приход товара.", empty: "На складе нет товаров. Сначала оформите приход: Поставщики → «+» → Приход товара.", used: "Нельзя: товар из этого документа уже продан — «{n}», остаток станет {q}.", right: "В документе есть оплата во второй валюте — изменить его может руководитель или бухгалтер" },
    uz: { pay: "to‘lov", they: "bizdan qarzdor", we: "biz qarzdormiz", uzs: "so‘m", usd: "$$$$$", sum: "Summa", got: "Darhol olingan pul", two: "Bitta yoki ikkala maydonni to‘ldirish mumkin. Har bir summa o‘z valyutasidagi qarzni yopadi.", sep: "Ikkinchi valyuta alohida to‘lov bo‘lib yoziladi va shu valyutadagi qarzni o‘zgartiradi.", linked: "Ikkinchi valyutadagi to‘lov", main: "Asosiy hujjat", nost: "Omborda yo‘q: {n}. Avval kirim qiling: Taʼminotchilar → «+» → Tovar kirimi.", empty: "Omborda tovar yo‘q. Avval kirim qiling: Taʼminotchilar → «+» → Tovar kirimi.", used: "Mumkin emas: bu hujjatdagi tovar sotilgan — «{n}», qoldiq {q} bo‘lib qoladi.", right: "Hujjatda ikkinchi valyutada to‘lov bor — uni rahbar yoki buxgalter o‘zgartira oladi" },
    uzc: { pay: "тўлов", they: "биздан қарздор", we: "биз қарздормиз", uzs: "сўм", usd: "$$$$$", sum: "Сумма", got: "Дарҳол олинган пул", two: "Битта ёки иккала майдонни тўлдириш мумкин. Ҳар бир сумма ўз валютасидаги қарзни ёпади.", sep: "Иккинчи валюта алоҳида тўлов бўлиб ёзилади ва шу валютадаги қарзни ўзгартиради.", linked: "Иккинчи валютадаги тўлов", main: "Асосий ҳужжат", nost: "Омборда йўқ: {n}. Аввал кирим қилинг: Таъминотчилар → «+» → Товар кирими.", empty: "Омборда товар йўқ. Аввал кирим қилинг: Таъминотчилар → «+» → Товар кирими.", used: "Мумкин эмас: бу ҳужжатдаги товар сотилган — «{n}», қолдиқ {q} бўлиб қолади.", right: "Ҳужжатда иккинчи валютада тўлов бор — уни раҳбар ёки бухгалтер ўзгартира олади" },
    tj: { pay: "пардохт", they: "ба мо қарздор", we: "мо қарздорем", uzs: "сӯм", usd: "$$$$$", sum: "Маблағ", got: "Пули фавран гирифташуда", two: "Як ё ҳар ду майдонро пур кардан мумкин. Ҳар маблағ қарзро дар асъори худ мепӯшонад.", sep: "Асъори дуюм ҳамчун пардохти алоҳида сабт мешавад ва қарзро дар ҳамин асъор тағйир медиҳад.", linked: "Пардохт бо асъори дуюм", main: "Ҳуҷҷати асосӣ", nost: "Дар анбор нест: {n}. Аввал воридот кунед: Таъминкунандагон → «+» → Воридоти мол.", empty: "Дар анбор мол нест. Аввал воридот кунед: Таъминкунандагон → «+» → Воридоти мол.", used: "Мумкин нест: моли ин ҳуҷҷат фурӯхта шудааст — «{n}», бақия {q} мешавад.", right: "Дар ҳуҷҷат пардохт бо асъори дуюм ҳаст — онро роҳбар ё муҳосиб тағйир дода метавонад" }
  };
  const t = T[window.OPTOM_PL || "ru"] || T.ru;
  const $ = s => document.querySelector(s);
  const esc = s => O.f(s == null ? "" : String(s));
  const other = c => c === "USD" ? "UZS" : "USD";
  const rnd = (v, c) => c === "USD" ? Math.round(v * 100) / 100 : Math.round(v);
  const cn = c => c === "USD" ? t.usd : t.uzs;
  const role = () => (O.X_rl && O.X_rl()) || "owner";
  const is1c = () => (O.d.prods || []).some(p => p.src === "1c");
  const byId = id => (O.d.docs || []).find(x => x.id === id);
  const kidT = ty => ty === "sale" || ty === "pin" ? "pin" : ty === "purch" || ty === "pout" ? "pout" : "";
  const kid = id => id ? (O.d.docs || []).find(x => x.lk === id) : null;
  const shown = v => +v ? String(+v) : "";
  const isPay = l => !!l && (l.t === "pin" || l.t === "pout");
  // завсклад не может записывать оплаты, поэтому второго поля в накладных у него нет
  const two = l => !!l && !!kidT(l.t) && (isPay(l) || role() !== "wh");

  /* ---------- вторая валюта ---------- */
  const lastCur = new WeakMap();
  function init(l) {
    if (!two(l)) return false;
    if (!lastCur.has(l)) {
      lastCur.set(l, l.cur);
      const k = kid(l.id);
      if (k && k.cur === l.cur) { // обе суммы в одной валюте — складываем
        const f = isPay(l) ? "amt" : "paid";
        l[f] = rnd((+l[f] || 0) + (+k.amt || 0), l.cur); l.x2 = 0;
      } else l.x2 = k ? +k.amt || 0 : 0;
    }
    return true;
  }
  // сменили валюту документа — суммы остаются каждая в своей валюте
  function swap(l) {
    if (!lastCur.has(l) || lastCur.get(l) === l.cur) return false;
    lastCur.set(l, l.cur);
    if (isPay(l)) return false;
    const a = +l.paid || 0; l.paid = +l.x2 || 0; l.x2 = a;
    return true;
  }
  const usd = (v, c, r) => c === "USD" ? v : v / (+r || O.A() || 1);
  window.OPT7 = {
    init, swap,
    // вторая оплата в валюте документа — для проверки блокировки и лимита долга
    x2: l => { const v = +l.x2 || 0; return !v ? 0 : l.cur === "USD" ? v / (+l.rate || O.A()) : v * (+l.rate || O.A()); },
    oldUsd: l => { const k = kid(l.id); return k ? usd(+k.amt || 0, k.cur, k.rate) : 0; },
    also: dc => { const k = kid(dc.id); return k ? " + " + O.C(+k.amt || 0, k.cur) : ""; },
    // долг в разные стороны (в сумах должны нам, в долларах — мы): пишем по каждой валюте отдельно
    mixed: b => b.UZS * b.USD < 0 && Math.abs(b.UZS) >= .5 && Math.abs(b.USD) >= .005
      ? ["UZS", "USD"].map(c => (b[c] > 0 ? t.they : t.we) + " " + O.C(Math.abs(b[c]), c)).join(" · ") : "",
    show: (p, st) => !stockOn(O.l) || (+st[p.id] || 0) + own(O.l, p.id) > 1e-9,
    // документ записан: создаём, обновляем или убираем оплату во второй валюте
    saved(l) {
      if (!("x2" in l)) return;
      const cur = other(l.cur), v = rnd(+l.x2 || 0, cur), ty = kidT(l.t);
      delete l.x2;
      let k = kid(l.id);
      if (!(v > 0) || !ty) { if (k) O.d.docs = O.d.docs.filter(x => x !== k); return; }
      if (!k) {
        O.d.seq[ty] = (O.d.seq[ty] || 0) + 1;
        k = { id: O.jt(), t: ty, lines: undefined, paid: 0, cat: "", ts: Date.now() + 1, no: O.d.seq[ty], lk: l.id };
        delete k.lines;
        O.d.docs.push(k);
      }
      Object.assign(k, { date: l.date, pid: l.pid, cur, rate: +l.rate, amt: v, acc: l.acc || "cash", ag: l.ag || "", note: l.note || "" });
    }
  };

  const css = document.createElement("style");
  css.textContent = ".x7usd{font-weight:800!important;color:var(--ink)!important}.x7h{display:none!important}.x7p .note{margin:4px 0 0}";
  document.head.appendChild(css);
  const lab = el => { const p = el && el.previousElementSibling; return p && p.tagName === "LABEL" ? p : null; };

  // форма оплаты: «Сумма, сум» и «Сумма, $» рядом
  function payForm(l, box) {
    const amt = box.querySelector('[data-f="amt"]'), cur = box.querySelector('[data-f="cur"]');
    if (!amt || !cur || box.querySelector(".x7p")) return;
    init(l);
    for (const e of [amt, lab(amt), cur, lab(cur)]) if (e) e.classList.add("x7h");
    const m = { [l.cur]: +l.amt || 0, [other(l.cur)]: +l.x2 || 0 };
    const w = document.createElement("div");
    w.className = "x7p";
    w.innerHTML = `<div class="g2">${["UZS", "USD"].map(c => `<div><label${c === "USD" ? ' class="x7usd"' : ""}>${esc(t.sum + ", " + cn(c))}</label><input inputmode="decimal" data-x7a="${c}" value="${shown(m[c])}" placeholder="0"></div>`).join("")}</div><p class="note">${esc(t.two)}</p>`;
    cur.after(w);
    O.lt(); total(); // поле суммы очищено — итог внизу тоже
  }
  // продажа: «Получено денег сразу, сум» и «…, $»
  function docForm(l, box) {
    const paid = box.querySelector('[data-f="paid"]');
    if (!paid || box.querySelector(".x7p") || !init(l)) return;
    swap(l);
    const row = paid.closest(".row2") || paid, w = document.createElement("div");
    paid.value = shown(l.paid);
    w.className = "x7p";
    w.innerHTML = `<label data-x7l="1"></label><input inputmode="decimal" data-x7b="1" value="${shown(l.x2)}" placeholder="0"><p class="note">${esc(t.sep)}</p>`;
    row.after(w);
    labels(l, box);
    total();
  }
  function labels(l, box) {
    const paid = box.querySelector('[data-f="paid"]'), row = paid && (paid.closest(".row2") || paid);
    const a = lab(row), b = box.querySelector("[data-x7l]");
    for (const [e, c] of [[a, l.cur], [b, other(l.cur)]]) if (e) { e.textContent = t.got + ", " + cn(c); e.classList.toggle("x7usd", c === "USD"); }
  }
  // итог внизу формы: добавляем вторую валюту
  function total() {
    const f = $("#ftot"), l = O.l;
    if (!f || !l || !kidT(l.t)) return;
    const v = +l.x2 || 0, txt = v > 0 ? (isPay(l) ? " + " : " · " + t.pay + " ") + O.C(v, other(l.cur)) : "";
    let s = f.querySelector(".x7t");
    const apx = isPay(l) && f.querySelector("small"); if (apx) apx.hidden = !!txt; // «≈» относится только к одной валюте
    if (!txt) { if (s) s.remove(); return; }
    if (s && s.textContent === txt) return;
    if (!s) {
      s = document.createElement("span"); s.className = "x7t";
      const sm = f.querySelector("small");
      if (!isPay(l) && sm) sm.appendChild(s); else sm ? sm.before(s) : f.appendChild(s);
    }
    s.textContent = txt;
  }
  document.addEventListener("input", ev => {
    const el = ev.target, l = O.l;
    if (!el || !el.dataset || !l) return;
    if (el.dataset.x7a) {
      const m = {};
      document.querySelectorAll("[data-x7a]").forEach(i => { m[i.dataset.x7a] = O.ot(i.value) || 0; });
      // основная валюта документа не меняется, пока в её поле есть сумма
      const c = m[l.cur] > 0 || !(m[other(l.cur)] > 0) ? l.cur : other(l.cur);
      l.cur = c; l.amt = m[c]; l.x2 = m[other(c)]; lastCur.set(l, c);
      O.lt(); total(); return;
    }
    if (el.dataset.x7b) { l.x2 = O.ot(el.value) || 0; O.lt(); total(); return; }
    if (l.t === "sale" && swap(l)) {
      const box = $("#shC"), p = box.querySelector('[data-f="paid"]'), b = box.querySelector("[data-x7b]");
      if (p) p.value = shown(l.paid);
      if (b) b.value = shown(l.x2);
      labels(l, box); O.lt(); total();
    }
  });

  /* ---------- остатки ---------- */
  const stockOn = l => !!l && ["sale", "ord", "retp", "off"].includes(l.t) && Array.isArray(l.lines) && !is1c();
  const qty = (dc, p) => (dc && dc.lines || []).reduce((a, s) => a + (s.p === p ? +s.q || 0 : 0), 0);
  // правка проведённого документа: его товар уже списан со склада
  function own(l, p) { const o = l.id && l.t !== "ord" ? byId(l.id) : null; return o && o.t === l.t ? qty(o, p) : 0; }
  // подсказка под подбором: товар есть в списке, но на складе его нет
  function noStock() {
    const r = $("#fres"), l = O.l;
    if (!r || !stockOn(l) || r.querySelector(".x7n")) return;
    const q = String(O.p.fq || "").trim().toLowerCase(), st = O.O().st || {};
    let txt = "";
    if (q) {
      const z = O.d.prods.filter(a => (a.n + " " + (a.code || "") + " " + (a.g || "")).toLowerCase().includes(q) && !OPT7.show(a, st));
      if (z.length) txt = t.nost.replace("{n}", z.slice(0, 3).map(a => a.n).join(", ") + (z.length > 3 ? "…" : ""));
    } else if (!r.querySelector('[data-a="addl"]')) txt = t.empty;
    if (!txt) return;
    if (!r.querySelector('[data-a="addl"]')) r.innerHTML = "";
    const n = document.createElement("p");
    n.className = "note x7n"; n.style.cssText = "padding:10px;margin:0;color:var(--bad)"; n.textContent = txt;
    r.appendChild(n);
  }
  // приход/возврат покупателя: после правки или удаления остаток не должен уйти в минус
  function breaks(old, nw) {
    if (!old || (old.t !== "purch" && old.t !== "ret") || is1c()) return null;
    const st = O.O().st || {};
    for (const p of new Set((old.lines || []).map(s => s.p))) {
      const df = qty(nw, p) - qty(old, p), after = (+st[p] || 0) + df;
      if (df < -1e-9 && after < -1e-9) return { n: (O.J(p) || {}).n || "?", q: O.P(+after.toFixed(3)) };
    }
    return null;
  }
  window.addEventListener("click", ev => {
    const b = ev.target && ev.target.closest && ev.target.closest("[data-a]");
    if (!b) return;
    const a = b.dataset.a, stop = m => { ev.preventDefault(); ev.stopImmediatePropagation(); O.U(m); };
    if (a === "savedoc" && O.l && O.l.id) {
      const x = breaks(byId(O.l.id), O.l);
      if (x) stop(t.used.replace("{n}", x.n).replace("{q}", x.q));
      return;
    }
    if (a === "editdoc" || a === "deldoc") {
      const dc = byId(b.dataset.id);
      if (!dc) return;
      if (role() === "wh" && kid(dc.id)) return stop(t.right);
      if (a === "deldoc") { const x = breaks(dc, null); if (x) stop(t.used.replace("{n}", x.n).replace("{q}", x.q)); return; }
      // вторая оплата правится вместе с основным документом
      if (dc.lk && byId(dc.lk)) b.dataset.id = dc.lk;
    }
  }, true);

  /* ---------- просмотр документа: связанные оплаты ---------- */
  if (O.V && O.V.doc) {
    const prev = O.V.doc;
    O.V.doc = function (a) {
      const h = prev.apply(this, arguments), dc = byId(a && a.id);
      if (!dc) return h;
      const row = (x, n) => `<button class="r" data-a="opendoc" data-id="${esc(x.id)}"><span class="m"><div>${esc(n)}</div><small>${esc(O.F[x.t].s)} №${esc(x.no)}</small></span><span class="v">${O.C(O.N(x), x.cur)} ›</span></button>`;
      const k = kid(dc.id), m = dc.lk && byId(dc.lk);
      if (!k && !m) return h;
      const s = `<div class="list">${k ? row(k, t.linked) : ""}${m ? row(m, t.main) : ""}</div>`, i = h.lastIndexOf('<div class="bts">');
      return i >= 0 ? h.slice(0, i) + s + h.slice(i) : h + s;
    };
  }

  function scan() {
    const sh = $("#sh"), box = $("#shC"), l = O.l;
    if (!sh || sh.hidden || !box || !l) return;
    if (isPay(l)) payForm(l, box);
    else if (l.t === "sale") docForm(l, box);
    noStock(); total();
  }
  new MutationObserver(() => { try { scan(); } catch (e) { console.error(e); } }).observe(document.body, { childList: true, subtree: true });
  scan();
})();
