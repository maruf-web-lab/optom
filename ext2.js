/* ОПТОВИК — модуль 2: склады и машины, зарплата агентов от плана, заказы магазинов через Telegram.
   Данные: companies/{фирма}/x — whs (склады), mv_ (перемещения), sal_ (условия зарплаты), shops (ссылки магазинов);
   shop/{ключ} и pubcat/{ключ} — то, что видит магазин; companies/{фирма}/inbox — заказы от магазинов. */
(function () {
  "use strict";
  const O = window.OPT, Q = window.OPTX;
  if (!O || !Q) return;
  const { X, RV, ACT, VIEWS, ROLEOK, ACTROLE, TOOLH, xget, xset, live, members, agentsSync, item, btn, form, bar, cs, role, is, today, fmtD, num, money, usd, monthKey, redraw, esc } = Q;
  const $ = s => document.querySelector(s);
  const toast = t => O.U(t);
  const reg = (k, title, roles, fn) => {
    VIEWS[k] = title; ROLEOK[k] = roles; RV[k] = fn;
    O.V[k] = st => { try { return fn(st || {}); } catch (e) { console.error(e); return '<p class="empty">Ошибка: ' + esc(e.message) + "</p>"; } };
  };
  const top = () => O.p.stack[O.p.stack.length - 1];
  const rid = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return btoa(String.fromCharCode(...a)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const P = v => O.P(v);
  const GOODS = ["sale", "ret", "purch", "retp", "off"];
  const SIGN = { purch: 1, ret: 1, sale: -1, retp: -1, off: -1 };

  /* ================= СКЛАДЫ И МАШИНЫ ================= */
  const whCfg = () => xget("whs") || { main: "", list: [] };
  const whList = () => { const c = whCfg(); return [{ id: "main", n: c.main || "Основной склад" }].concat((c.list || []).filter(w => !w.del)); };
  const whName = id => (whList().find(w => w.id === id) || { n: "Основной склад" }).n;
  const multi = () => whList().length > 1;
  const myWh = () => { const c = cs(); if (!c) return ""; const w = whList().find(x => x.uid && x.uid === c.uid); return w ? w.id : ""; };
  const whOfName = name => { if (!name) return ""; const m = (X.mem || []).find(x => x.name === name); if (!m) return ""; const w = whList().find(x => x.uid === m.uid); return w ? w.id : ""; };
  const moves = () => live().filter(([k]) => k.startsWith("mv_")).map(([k, v]) => Object.assign({ key: k }, v));
  // остатки по складам: остальные склады считаем по документам и перемещениям, основной = общий остаток − остальные
  const stockWh = () => {
    const ids = whList().map(w => w.id), res = {};
    for (const id of ids) res[id] = {};
    for (const r of O.d.docs) {
      const sg = SIGN[r.t], w = r.wh;
      if (!sg || !r.lines || !w || w === "main" || !res[w]) continue;
      for (const ln of r.lines) res[w][ln.p] = (res[w][ln.p] || 0) + sg * (+ln.q || 0);
    }
    for (const m of moves()) for (const ln of m.lines || []) {
      const q = +ln.q || 0;
      if (m.from !== "main" && res[m.from]) res[m.from][ln.p] = (res[m.from][ln.p] || 0) - q;
      if (m.to !== "main" && res[m.to]) res[m.to][ln.p] = (res[m.to][ln.p] || 0) + q;
    }
    const tot = O.O().st;
    for (const pid of Object.keys(tot)) { let o = 0; for (const id of ids) if (id !== "main") o += res[id][pid] || 0; res.main[pid] = (tot[pid] || 0) - o; }
    return res;
  };
  const whSelect = (id, val, all) => `<select id="${id}">${whList().map(w => `<option value="${esc(w.id)}"${w.id === val ? " selected" : ""}>${esc(w.n)}</option>`).join("")}${all ? "" : ""}</select>`;

  reg("x_whs", "Склады и машины", ["owner"], () => {
    if (!X.mem) { members().then(redraw); return '<p class="empty">Загрузка сотрудников…</p>'; }
    const c = whCfg(), st = stockWh();
    const cnt = id => Object.values(st[id] || {}).filter(q => Math.abs(q) > 1e-9).length;
    const mem = X.mem || [];
    return `<p class="note">Добавьте машины (или другие склады) и закрепите за каждой доставщика или агента. Документы и отгрузки этого сотрудника будут списывать товар с его машины.</p>
      <div class="list">${whList().map(w => `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(w.n)}</b><span class="note">${cnt(w.id)} поз.</span></div>
        ${w.id === "main" ? '<small class="mut">Основной склад: приход от поставщиков и всё, что не на машинах</small>' : `<small class="mut">${w.uid ? "Закреплён: " + esc((mem.find(m => m.uid === w.uid) || {}).name || "—") : "Никто не закреплён"}</small>`}
        <div class="bts" style="margin-top:6px">${btn("whedit:" + esc(w.id), "Изменить", "sm")}${w.id !== "main" ? btn("whdel:" + esc(w.id), "Удалить", "sm d") : ""}</div></div>`).join("")}</div>
      <div class="bts">${btn("whadd", "+ Машина или склад", "p")}</div>`;
  });
  const whForm = (w) => {
    const mem = (X.mem || []).filter(m => m.role !== "owner" || true);
    form(w ? "Склад: " + w.n : "Новая машина или склад", `<label>Название</label><input id="xwn" value="${esc(w ? w.n : "Машина " + whList().length)}">${w && w.id === "main" ? "" : `<label>За кем закреплён</label><select id="xwu"><option value="">— никто —</option>${mem.map(m => `<option value="${esc(m.uid)}"${w && w.uid === m.uid ? " selected" : ""}>${esc(m.name)} · ${esc(O.X_RL[m.role] || "")}</option>`).join("")}</select>`}`, async () => {
      const n = $("#xwn").value.trim();
      if (!n) return toast("Введите название");
      const c = whCfg(), list = (c.list || []).slice();
      const u = $("#xwu") ? $("#xwu").value : "";
      if (u && list.some(x => !x.del && x.uid === u && (!w || x.id !== w.id))) return toast("Этот сотрудник уже закреплён за другой машиной");
      if (w && w.id === "main") await xset("whs", { main: n, list });
      else if (w) await xset("whs", { main: c.main || "", list: list.map(x => x.id === w.id ? Object.assign({}, x, { n, uid: u }) : x) });
      else await xset("whs", { main: c.main || "", list: list.concat([{ id: "w" + Date.now().toString(36), n, uid: u }]) });
      O.at(); toast("Сохранено"); O.L();
    });
  };
  Object.assign(ACT, {
    whadd: () => whForm(null),
    whedit: id => whForm(whList().find(w => w.id === id)),
    whdel: async id => {
      const st = stockWh()[id] || {};
      if (Object.values(st).some(q => Math.abs(q) > 1e-9)) return toast("На складе есть товар — сначала выгрузите его на основной склад");
      if (!(await O.ut("Удалить склад «" + whName(id) + "»?", "Удалить"))) return;
      const c = whCfg();
      await xset("whs", { main: c.main || "", list: (c.list || []).map(x => x.id === id ? Object.assign({}, x, { del: true }) : x) });
      O.L();
    },
  });

  // остатки по складам
  reg("x_whst", "Остатки по складам", ["owner", "acc", "wh", "sv"], () => {
    const st = stockWh(), sel = O.p.xw2 && st[O.p.xw2] ? O.p.xw2 : (myWh() && !is("owner", "acc", "wh") ? myWh() : "main");
    const q = (O.p.xq || "").trim().toLowerCase(), avg = O.O().avg;
    const rows = O.d.prods.filter(p => Math.abs(st[sel][p.id] || 0) > 1e-9 && (!q || (p.n + " " + (p.g || "")).toLowerCase().includes(q))).sort((a, b) => (a.g || "").localeCompare(b.g || "") || a.n.localeCompare(b.n));
    const val = rows.reduce((s, p) => s + Math.max(st[sel][p.id], 0) * (avg[p.id] || 0), 0);
    return `<div class="chips">${whList().map(w => `<button class="chip ${w.id === sel ? "on" : ""}" data-x="whpick:${esc(w.id)}">${esc(w.n)}</button>`).join("")}</div>
      <p class="note">Позиций: ${rows.length} · по себестоимости ${usd(val)}</p>
      <div class="srch"><input id="xq" type="search" placeholder="Поиск товара" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${rows.map(p => `<div class="r"><span class="m"><div>${esc(p.n)}</div><small>${esc(p.g || "")}</small></span><span class="v ${st[sel][p.id] < 0 ? "neg" : ""}">${P(st[sel][p.id])} ${esc(p.u || "")}</span></div>`).join("") || '<p class="empty">На этом складе товара нет</p>'}</div>
      ${is("owner", "acc", "wh") ? `<div class="bts">${btn("go:x_mv", "Перемещения")}</div>` : ""}`;
  });
  ACT.whpick = id => { O.p.xw2 = id; O.L(); };

  // моя машина (для агента и доставщика)
  reg("x_van", "Моя машина", ["agent", "sales"], () => {
    const w = myWh();
    if (!w) return '<p class="empty">За вами не закреплена машина. Руководитель закрепляет её в разделе «Склады и машины».</p>';
    const st = stockWh()[w] || {};
    const rows = O.d.prods.filter(p => Math.abs(st[p.id] || 0) > 1e-9).sort((a, b) => a.n.localeCompare(b.n));
    return `<p class="note">${esc(whName(w))} · позиций: ${rows.length}</p><div class="list">${rows.map(p => `<div class="r"><span class="m"><div>${esc(p.n)}</div></span><span class="v ${st[p.id] < 0 ? "neg" : ""}">${P(st[p.id])} ${esc(p.u || "")}</span></div>`).join("") || '<p class="empty">Машина пустая</p>'}</div>`;
  });

  // перемещения
  reg("x_mv", "Перемещения", ["owner", "acc", "wh"], () => {
    const L2 = moves().sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 60);
    return `<div class="bts">${btn("mvnew", "+ Загрузить машину", "p")}${btn("mvback", "Выгрузить машину")}</div>
      <div class="list">${L2.map(m => `<div class="r"><span class="m"><div>${esc(whName(m.from))} → ${esc(whName(m.to))}</div><small>${fmtD(m.date)} · ${(m.lines || []).length} поз.${m.by ? " · " + esc(m.by) : ""}${m.note ? " · " + esc(m.note) : ""}</small></span>${btn("mvdel:" + esc(m.key), "✕", "sm")}</div>`).join("") || '<p class="empty">Перемещений ещё не было</p>'}</div>`;
  });
  // редактор перемещения
  const MV = { from: "main", to: "", date: "", lines: {}, note: "" };
  reg("x_mve", "Перемещение товара", ["owner", "acc", "wh"], () => {
    const st = stockWh(), list = whList();
    if (!MV.to) MV.to = (list.find(w => w.id !== MV.from) || {}).id || "";
    const src = st[MV.from] || {}, q = (O.p.xq || "").trim().toLowerCase();
    const prods = O.d.prods.filter(p => (MV.lines[p.id] || (src[p.id] || 0) > 1e-9) && (!q || (p.n + " " + (p.code || "")).toLowerCase().includes(q))).sort((a, b) => (MV.lines[b.id] ? 1 : 0) - (MV.lines[a.id] ? 1 : 0) || a.n.localeCompare(b.n));
    const n = Object.keys(MV.lines).length;
    return `<div class="g2"><div><label>Откуда</label>${whSelect("xmf", MV.from)}</div><div><label>Куда</label>${whSelect("xmt", MV.to)}</div></div>
      <label>Дата</label><input id="xmd" type="date" value="${MV.date || today()}">
      <div class="bts" style="flex-wrap:wrap">${MV.from === "main" ? btn("mvfill", "Заполнить по заявкам на дату") : btn("mvall", "Всё, что есть на складе")}${btn("mvclear", "Очистить")}</div>
      <div class="srch"><input id="xq" type="search" placeholder="Поиск товара" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${prods.slice(0, 300).map(p => { const have = src[p.id] || 0, v = MV.lines[p.id]; return `<div class="r"><span class="m"><div>${esc(p.n)}</div><small>есть ${P(have)} ${esc(p.u || "")}${v > have + 1e-9 ? ' · <b class="neg">больше, чем есть</b>' : ""}</small></span><span class="v"><input data-xm="${esc(p.id)}" inputmode="decimal" placeholder="0" value="${v || ""}" style="width:80px;text-align:right"></span></div>`; }).join("") || '<p class="empty">На складе-источнике нет товара</p>'}</div>
      <div class="bts">${btn("mvsave", "Сохранить (" + n + " поз.)", "p")}</div>`;
  });
  const mvOpen = (from, to) => { MV.from = from; MV.to = to; MV.date = today(); MV.lines = {}; O.p.xq = ""; O.et("x_mve", {}); };
  Object.assign(ACT, {
    mvnew: () => { const v = whList().find(w => w.id !== "main"); if (!v) return toast("Сначала добавьте машину: «Склады и машины»"); mvOpen("main", v.id); },
    mvback: () => { const v = whList().find(w => w.id !== "main"); if (!v) return toast("Сначала добавьте машину: «Склады и машины»"); mvOpen(v.id, "main"); const st = stockWh()[v.id] || {}; for (const [p, q] of Object.entries(st)) if (q > 1e-9) MV.lines[p] = Math.round(q * 1000) / 1000; O.L(); },
    mvall: () => { const st = stockWh()[MV.from] || {}; MV.lines = {}; for (const [p, q] of Object.entries(st)) if (q > 1e-9) MV.lines[p] = Math.round(q * 1000) / 1000; O.L(); },
    mvclear: () => { MV.lines = {}; O.L(); },
    mvfill: () => {
      const d = ($("#xmd") && $("#xmd").value) || today();
      const ords = O.d.ord.filter(o => o.st === "new" && !o.hold && o.date === d);
      const mine = ords.filter(o => whOfName(o.ag) === MV.to);
      const use = mine.length ? mine : ords;
      MV.lines = {};
      for (const o of use) for (const ln of o.lines) MV.lines[ln.p] = (MV.lines[ln.p] || 0) + (+ln.q || 0);
      toast(use.length ? "Заявок: " + use.length + (mine.length ? " (этой машины)" : " (все на дату)") : "На эту дату заявок нет");
      O.L();
    },
    mvsave: async () => {
      if (MV.from === MV.to) return toast("Склады «откуда» и «куда» совпадают");
      const lines = Object.entries(MV.lines).filter(([p, q]) => q > 0 && O.J(p)).map(([p, q]) => ({ p, q }));
      if (!lines.length) return toast("Укажите количество товара");
      const have = stockWh()[MV.from] || {};
      const over = lines.filter(l => l.q > (have[l.p] || 0) + 1e-9).length;
      if (over && !(await O.ut("У " + over + " поз. количество больше, чем есть на складе. Всё равно сохранить?", "Сохранить"))) return;
      const c = cs();
      await xset("mv_" + Date.now().toString(36), { from: MV.from, to: MV.to, date: ($("#xmd") && $("#xmd").value) || today(), lines, ts: Date.now(), by: c ? c.name || "" : "" });
      toast("Перемещение сохранено"); O.Ut();
    },
    mvdel: async key => { if (!(await O.ut("Отменить это перемещение?", "Отменить"))) return; await xset(key, { del: true }); O.L(); },
  });
  Object.assign(ACTROLE, { whadd: "x_whs", whedit: "x_whs", whdel: "x_whs", mvnew: "x_mv", mvback: "x_mv", mvdel: "x_mv", mvall: "x_mve", mvclear: "x_mve", mvfill: "x_mve", mvsave: "x_mve" });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "xmf") { MV.from = t.value; if (MV.to === MV.from) MV.to = (whList().find(w => w.id !== MV.from) || {}).id || ""; MV.lines = {}; O.L(); }
    else if (t.id === "xmt") { MV.to = t.value; O.L(); }
    else if (t.id === "xmd") MV.date = t.value;
    else if (t.dataset && t.dataset.xm != null) { const v = num(t.value); v > 0 ? (MV.lines[t.dataset.xm] = v) : delete MV.lines[t.dataset.xm]; }
    else if (t.id === "xwh" && O.l) O.l.wh = t.value;
  });

  // склад в документе (продажа, возврат, приход, возврат поставщику, списание)
  const injectWh = () => {
    const l = O.l, box = $("#shC");
    if (!l || !box || $("#sh").hidden || !GOODS.includes(l.t) || !multi()) return;
    if (!l.wh) {
      const ord = l.fromOrd ? O.d.ord.find(o => o.id === l.fromOrd) : null;
      l.wh = (!is("owner", "acc", "wh") && myWh()) || (ord && whOfName(ord.ag)) || (l.ag && whOfName(l.ag)) || "main";
    }
    if ($("#xwh")) return;
    const lock = !is("owner", "acc", "wh");
    box.insertAdjacentHTML("afterbegin", `<div id="xwhb"><label>Склад</label><select id="xwh"${lock ? " disabled" : ""}>${whList().map(w => `<option value="${esc(w.id)}"${w.id === l.wh ? " selected" : ""}>${esc(w.n)}</option>`).join("")}</select></div>`);
  };
  const shc = document.getElementById("shC");
  if (shc) new MutationObserver(injectWh).observe(shc, { childList: true });

  /* ================= ЗАРПЛАТА ОТ ПЛАНА ================= */
  const salOf = uid => xget("sal_" + uid) || null;
  // отгружено сотрудником за месяц (продажи минус возвраты), в сумах по курсу документа
  const shipped = (name, m) => {
    let s = 0;
    for (const r of O.d.docs) {
      if (r.ag !== name || monthKey(r.date) !== m || (r.t !== "sale" && r.t !== "ret")) continue;
      const v = O.N(r) * (r.cur === "USD" ? (+r.rate || O.A()) : 1);
      s += r.t === "sale" ? v : -v;
    }
    return s;
  };
  const salCalc = (a, m) => {
    const sc = salOf(a.uid);
    if (!sc) return null;
    const pl = Q.planOf(a.uid, m), f = Q.factOf(a.name, m);
    const pc = +pl.sum > 0 ? (f.sum / +pl.sum) * 100 : 0;
    const sh = shipped(a.name, m);
    const base = +sc.base || 0, pctAmt = Math.round(sh * (+sc.pct || 0) / 100), thr = +sc.thr || 100;
    const bonus = +pl.sum > 0 && pc >= thr ? +sc.bonus || 0 : 0;
    return { sc, pc, sh, base, pctAmt, bonus, thr, total: base + pctAmt + bonus };
  };
  const salCard = (a, m, own) => {
    const r = salCalc(a, m);
    if (!r) return own ? "" : '<small class="mut">Условия зарплаты не заданы</small>';
    return `<div style="display:grid;grid-template-columns:1fr auto;gap:2px 10px;margin-top:4px">
      <small>Оклад</small><small>${money(r.base, "UZS")}</small>
      <small>${+r.sc.pct || 0}% от отгрузок (${money(r.sh, "UZS")})</small><small>${money(r.pctAmt, "UZS")}</small>
      <small>Бонус за план ${r.thr}%+ (выполнено ${Math.round(r.pc)}%)</small><small>${money(r.bonus, "UZS")}</small>
      <b>Итого</b><b>${money(r.total, "UZS")}</b></div>`;
  };
  reg("x_pay", "Зарплата агентов", ["owner", "acc"], () => {
    if (!X.mem) { members().then(redraw); return '<p class="empty">Загрузка сотрудников…</p>'; }
    const m = O.p.xm || monthKey(today()), ags = agentsSync();
    let tot = 0;
    const rows = ags.map(a => { const r = salCalc(a, m); if (r) tot += r.total; return `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(a.name)}</b><span class="note">${esc(O.X_RL[a.role] || "")}</span></div>${salCard(a, m)}<div class="bts" style="margin-top:6px">${btn("saledit:" + esc(a.uid), "Условия", "sm")}</div></div>`; }).join("");
    return `<div class="bts">${btn("pmon:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${m}</b>${btn("pmon:1", "›")}</div>
      <section class="hc vio"><small>Начислено за месяц</small><div class="bigv">${money(tot, "UZS")}</div></section>
      <div class="list">${rows || '<p class="empty">Агентов пока нет</p>'}</div>
      <p class="note">Зарплата = оклад + процент от отгрузок сотрудника (продажи минус возвраты) + бонус, если план по сумме заявок выполнен на заданный процент. План задаётся в «Планы и рейтинг». Это расчёт для начисления, сама выплата оформляется расходом «Зарплата».</p>`;
  });
  ACT.saledit = uid => {
    const a = agentsSync().find(x => x.uid === uid), sc = salOf(uid) || {};
    form("Условия зарплаты: " + (a ? a.name : ""), `<label>Оклад в месяц, сум</label><input id="xs1" inputmode="decimal" value="${+sc.base || ""}"><label>Процент от отгрузок, %</label><input id="xs2" inputmode="decimal" value="${+sc.pct || ""}"><div class="g2"><div><label>Бонус за план, сум</label><input id="xs3" inputmode="decimal" value="${+sc.bonus || ""}"></div><div><label>Если план выполнен на, %</label><input id="xs4" inputmode="decimal" value="${+sc.thr || 100}"></div></div>`, async () => {
      await xset("sal_" + uid, { agent: uid, base: num($("#xs1").value), pct: num($("#xs2").value), bonus: num($("#xs3").value), thr: num($("#xs4").value) || 100 });
      O.at(); toast("Условия сохранены"); O.L();
    });
  };
  ACTROLE.saledit = "x_pay";
  // «Мой план» агента: показать предварительную зарплату
  const prevPlan = RV.x_plan;
  RV.x_plan = st => {
    let h = prevPlan(st);
    const c = cs();
    if (c) { const m = monthKey(today()), card = salCard({ uid: c.uid, name: c.name }, m, true); if (card) h += `<h3>Моя зарплата за месяц (предварительно)</h3><div class="box">${card}</div>`; }
    return h;
  };
  O.V.x_plan = st => { try { return RV.x_plan(st || {}); } catch (e) { return '<p class="empty">Ошибка: ' + esc(e.message) + "</p>"; } };

  /* ================= ЗАКАЗЫ МАГАЗИНОВ ЧЕРЕЗ TELEGRAM ================= */
  const shopCfg = () => xget("shops") || { cat: "", map: {} };
  const canShop = () => is("owner", "acc", "sv") && !!cs();
  const shopLink = token => {
    const pl = window.OPTOM_PL || "ru";
    const base = new URL((pl === "ru" ? "" : "../") + "shop/", location.href).href;
    return base + (pl === "ru" ? "" : "?l=" + pl) + "#" + token;
  };
  // акт сверки для магазина: последние операции с нарастающим долгом (по каждой валюте)
  const actOf = pid => {
    const pt = O.E(pid), out = [];
    for (const cur of ["UZS", "USD"]) {
      const docs = O.d.docs.filter(r => r.pid === pid && r.cur === cur && ["sale", "ret", "pin"].includes(r.t)).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : (a.ts || 0) - (b.ts || 0)));
      let bal = +(pt.ob && pt.ob[cur]) || 0;
      const rows = [];
      for (const r of docs) {
        const tot = O.N(r), paid = +r.paid || 0;
        let dt = 0, kt = 0;
        if (r.t === "sale") { dt = tot; kt = paid; } else if (r.t === "ret") { kt = tot; dt = paid; } else kt = +r.amt || 0;
        bal += dt - kt;
        rows.push({ d: r.date, t: r.t, no: r.no || "", dt, kt, b: Math.round(bal * 100) / 100 });
      }
      if (rows.length || Math.abs(bal) > 0.004) out.push({ cur, rows: rows.slice(-40), bal: Math.round(bal * 100) / 100 });
    }
    return out;
  };
  const shopPayload = (pid, cat) => {
    const pt = O.E(pid);
    const ords = O.d.ord.filter(o => o.pid === pid).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 15)
      .map(o => ({ no: o.no, date: o.date, sum: Math.round(O.N(o) * 100) / 100, cur: o.cur, st: o.hold && o.st === "new" ? "hold" : o.st, w: o.id && o.id.startsWith("w") ? o.id.slice(1) : "" }));
    const bal = O.ct(pid);
    return { cid: cs().cid, pid, name: pt.n, cur: pt.cur || "UZS", cat, co: O.d.set.co || "", ph: O.d.set.sig || "", debt: { UZS: Math.round(bal.UZS), USD: Math.round(bal.USD * 100) / 100 }, act: actOf(pid), ords, lim: +pt.lim || 0, blk: !!pt.blk };
  };
  const catPayload = () => {
    const st = O.O().st;
    return { cid: cs().cid, co: O.d.set.co || "", items: O.d.prods.map(p => ({ id: p.id, n: p.n, g: p.g || "", u: p.u || "", p1: +p.p1 || 0, p2: +p.p2 || 0, ok: (st[p.id] || 0) > 1e-9 ? 1 : 0 })) };
  };
  const hsh = s => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  let pubBusy = false;
  const publish = async force => {
    if (!canShop() || pubBusy || !window.OFB) return;
    const c = cs(), sc = shopCfg(), map = sc.map || {};
    if (!sc.cat || !Object.keys(map).length) return;
    pubBusy = true;
    try {
      const key = "optom_pub_" + c.cid;
      let mem = {};
      try { mem = JSON.parse(localStorage.getItem(key) || "{}"); } catch (e) {}
      const todo = [["pubcat/" + sc.cat, catPayload()]];
      for (const [pid, tok] of Object.entries(map)) if (tok && O.E(pid)) todo.push(["shop/" + tok, shopPayload(pid, sc.cat)]);
      for (const [path, data] of todo) {
        const h = hsh(JSON.stringify(data));
        if (!force && mem[path] === h) continue;
        await window.OFB.set(path, Object.assign(data, { u: window.OFB.ts() }));
        mem[path] = h;
      }
      localStorage.setItem(key, JSON.stringify(mem));
    } catch (e) { console.error(e); } finally { pubBusy = false; }
  };
  // приём заказов от магазинов: из inbox в обычные заявки
  const IN = { unsub: null, cid: "", busy: {} };
  const takeOrder = async (id, x) => {
    const c = cs();
    if (!c || x.done || IN.busy[id]) return;
    IN.busy[id] = 1;
    const path = "companies/" + c.cid + "/inbox/" + id, oid = "w" + id;
    try {
      if (!O.d.ord.some(o => o.id === oid)) {
        const pt = O.E(x.pid);
        if (!pt) { await window.OFB.set(path, { done: true, err: "client" }, true); return; }
        const cur = pt.cur || "UZS", rate = O.A();
        const lines = (x.lines || []).filter(l => O.J(l.p) && +l.q > 0).slice(0, 300).map(l => ({ p: l.p, q: +l.q, pr: O.Bt(O.J(l.p), "sale", cur, rate) }));
        if (!lines.length) { await window.OFB.set(path, { done: true, err: "empty" }, true); return; }
        O.d.seq.ord = (O.d.seq.ord || 0) + 1;
        const o = { id: oid, t: "ord", ts: Date.now(), no: O.d.seq.ord, st: "new", date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") && x.date >= today() ? x.date : today(), pid: x.pid, cur, rate, lines, paid: 0, amt: 0, cat: "", ag: "", note: ("Telegram" + (x.note ? ": " + String(x.note).slice(0, 300) : "")), src: "tg" };
        const why = Q.holdReason(x.pid, o);
        if (why) o.hold = why;
        O.d.ord.push(o);
        O.z();
        toast("Новая заявка из Telegram №" + o.no + ": " + pt.n);
        const tp = top();
        if (tp && (tp.v === "ord" || tp.v === "stats")) O.L();
      }
      await window.OFB.set(path, { done: true, ord: oid }, true);
      publish();
    } catch (e) { console.error(e); } finally { delete IN.busy[id]; }
  };
  const inboxStart = () => {
    const c = cs();
    if (!canShop() || !window.OFB) { if (IN.unsub) { IN.unsub(); IN.unsub = null; } return; }
    if (IN.unsub && IN.cid === c.cid) return;
    if (IN.unsub) IN.unsub();
    IN.cid = c.cid;
    const key = "optom_inbox_" + c.cid;
    let since = +localStorage.getItem(key) || 0;
    IN.unsub = window.OFB.listen("companies/" + c.cid + "/inbox", since, ch => {
      for (const q of ch) {
        const x = q.data || {};
        if (x.u && x.u > since) { since = x.u; try { localStorage.setItem(key, String(since)); } catch (e) {} }
        if (!x.done && !q.pending) takeOrder(q.id, x);
      }
    }, () => { IN.unsub = null; });
  };
  // карточка покупателя: блок «Заказы через Telegram»
  const prevPart = O.V.part;
  O.V.part = function (st) {
    const h = prevPart.apply(this, arguments);
    const pt = O.E(st.id);
    if (!pt || (pt.t !== "c" && pt.t !== "cs") || !canShop()) return h;
    const tok = (shopCfg().map || {})[pt.id];
    return h + `<h3>Заказы через Telegram</h3><div class="box"><p>${tok ? "<b>Включено.</b> Магазин открывает свою ссылку в Telegram: видит каталог с ценами, свой долг и акт сверки, отправляет заявку. Заявка сразу появляется в «Заявках»." : "Дайте магазину личную ссылку: он сам будет смотреть каталог, свой долг и акт сверки и отправлять заявки в любое время."}</p>
      <div class="bts" style="flex-wrap:wrap">${tok ? btn("shopsend:" + esc(pt.id), "Отправить в Telegram", "p") + btn("shopcopy:" + esc(pt.id), "Скопировать ссылку") + btn("shopoff:" + esc(pt.id), "Отключить", "d") : btn("shopon:" + esc(pt.id), "Включить заказы через Telegram", "p")}</div></div>`;
  };
  const copyText = async t => { try { await navigator.clipboard.writeText(t); toast("Ссылка скопирована"); } catch (e) { window.prompt("Скопируйте ссылку:", t); } };
  Object.assign(ACT, {
    shopon: async pid => {
      const sc = shopCfg(), map = Object.assign({}, sc.map || {});
      map[pid] = rid(18);
      await xset("shops", { cat: sc.cat || rid(18), map });
      await publish(true);
      toast("Ссылка для магазина готова"); O.L();
    },
    shopsend: pid => {
      const tok = (shopCfg().map || {})[pid], pt = O.E(pid);
      if (!tok || !pt) return;
      const link = shopLink(tok);
      const txt = (O.d.set.co || "") + " — " + pt.n + ". " + "Заказ товара онлайн: откройте ссылку, там каталог, ваш долг и акт сверки.";
      const a = document.createElement("a");
      a.href = "https://t.me/share/url?url=" + encodeURIComponent(link) + "&text=" + encodeURIComponent(txt);
      a.target = "_blank"; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove();
    },
    shopcopy: pid => { const tok = (shopCfg().map || {})[pid]; if (tok) copyText(shopLink(tok)); },
    shopoff: async pid => {
      if (!(await O.ut("Отключить ссылку? Магазин больше не сможет по ней заказывать.", "Отключить"))) return;
      const sc = shopCfg(), map = Object.assign({}, sc.map || {}), tok = map[pid];
      delete map[pid];
      await xset("shops", { cat: sc.cat || "", map });
      if (tok) { try { await window.OFB.del("shop/" + tok); } catch (e) {} }
      toast("Ссылка отключена"); O.L();
    },
  });
  ROLEOK.x_shop = ["owner", "acc", "sv"];
  Object.assign(ACTROLE, { shopon: "x_shop", shopsend: "x_shop", shopcopy: "x_shop", shopoff: "x_shop" });
  // список магазинов с онлайн-заказами
  reg("x_shops", "Заказы через Telegram", ["owner", "acc", "sv"], () => {
    const map = shopCfg().map || {}, ids = Object.keys(map).filter(id => O.E(id));
    const tg = O.d.ord.filter(o => o.src === "tg").sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 20);
    return `<p class="note">Ссылку магазину включают в карточке покупателя: «Покупатели» → магазин → «Заказы через Telegram».</p>
      <h3>Магазины с доступом (${ids.length})</h3><div class="list">${ids.map(id => item("shopgo:" + esc(id), esc(O.E(id).n), "", "›")).join("") || '<p class="empty">Пока ни у одного магазина нет ссылки</p>'}</div>
      <h3>Последние заявки из Telegram</h3><div class="list">${tg.map(o => `<button class="r" data-a="openord" data-id="${esc(o.id)}"><span class="m"><div>№${o.no} · ${esc((O.E(o.pid) || {}).n || "")}</div><small>${fmtD(o.date)}${o.hold ? " · ждёт одобрения" : ""}</small></span><span class="v">${money(O.N(o), o.cur)}</span></button>`).join("") || '<p class="empty">Заявок из Telegram ещё не было</p>'}</div>`;
  });
  ACT.shopgo = id => O.et("part", { id });

  /* ================= ИНСТРУМЕНТЫ В «ОТЧЁТАХ» ================= */
  TOOLH.push(r => {
    const L = [];
    if (r === "owner") L.push(item("go:x_whs", "Склады и машины", "Машины доставщиков и агентов, кто за какой закреплён"));
    if (["owner", "acc", "wh", "sv"].includes(r) && multi()) L.push(item("go:x_whst", "Остатки по складам", "Сколько товара на складе и в каждой машине"));
    if (["owner", "acc", "wh"].includes(r) && multi()) L.push(item("go:x_mv", "Перемещения", "Загрузка и выгрузка машин"));
    if ((r === "agent" || r === "sales") && myWh()) L.push(item("go:x_van", "Моя машина", "Остаток товара в машине"));
    if (r === "owner" || r === "acc") L.push(item("go:x_pay", "Зарплата агентов", "Оклад, процент от отгрузок и бонус за план"));
    if (["owner", "acc", "sv"].includes(r)) { const n = Object.keys(shopCfg().map || {}).length; L.push(item("go:x_shops", "Заказы через Telegram", n ? "Магазинов с доступом: " + n : "Магазины сами заказывают по ссылке")); }
    return L;
  });

  /* ================= ЗАПУСК ================= */
  const tick = () => { try { inboxStart(); if (!X.mem && cs()) members(); } catch (e) {} };
  let lastSig = "";
  setInterval(() => {
    if (!canShop() || !O.d) return;
    const sig = O.d.docs.length + "|" + O.d.ord.length + "|" + O.d.prods.length + "|" + (O.d.seq.ord || 0) + "|" + JSON.stringify(O.d.seq) + "|" + O.d.parts.length;
    if (sig !== lastSig) { lastSig = sig; publish(); }
  }, 20000);
  setInterval(() => publish(), 600000);
  setTimeout(() => { tick(); publish(); }, 3000);
  setInterval(tick, 10000);
  window.OPTX2 = { stockWh, whList, myWh, salCalc, shopPayload, catPayload, publish, takeOrder, actOf, shipped };
})();
;(function(){try{var s=document.createElement("script");s.src=(window.OPTOM_PL==="ru"?"./":"../")+"ext3.js?v=1";document.head.appendChild(s)}catch(e){}})();
