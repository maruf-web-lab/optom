(function () {
  "use strict";
  const O = window.OPT;
  if (!O) return;
  const DAY = 864e5;
  const esc = s => O.f(s);
  const $ = s => document.querySelector(s);
  const cs = () => O.X_cl && O.X_cl.cs;
  const role = () => O.X_rl();
  const is = (...r) => r.includes(role());
  const today = () => O.B();
  const fmtD = s => O.R(s);
  const num = s => O.ot(s);
  const money = (v, cur) => O.C(v, cur);
  const usd = v => O.y(v);
  const toUsd = (v, cur, rate) => (cur === "USD" ? v : v / (+rate || O.A()));
  const weekday = s => { const [a, b, c] = s.split("-").map(Number); return ((new Date(a, b - 1, c).getDay() + 6) % 7) + 1; };
  const dn = s => O.X_dnD(s);
  const WD = ["", "Дш", "Сш", "Чш", "Пш", "Ҷм", "Шб", "Яш"];
  const REASONS = ["Мағоза баста аст", "Пул нест", "Мол ҳоло ҳаст", "Шахси масъул нест", "Дигар"];
  const item = (x, title, sub, right) =>
    `<button class="r" data-x="${x}"><span class="m"><div>${title}</div>${sub ? `<small>${sub}</small>` : ""}</span><span class="v ${right ? "" : "mut"}">${right || "›"}</span></button>`;
  const btn = (x, t, cls, extra) => `<button class="btn ${cls || ""}" data-x="${x}" ${extra || ""}>${t}</button>`;
  const bar = (fact, plan) => {
    const pc = plan > 0 ? Math.round((fact / plan) * 100) : 0;
    const w = Math.max(0, Math.min(100, pc));
    return `<div style="height:8px;border-radius:6px;background:#f1e6ed;overflow:hidden;margin:6px 0 2px"><div style="height:100%;width:${w}%;background:${pc >= 100 ? "#14894a" : "#e0357a"}"></div></div><small class="mut">${plan > 0 ? pc + "%" : "нақша дода нашудааст"}</small>`;
  };
  const toast = t => O.U(t);
  const need = () => { if (!cs()) { toast("Пойгоҳи абрӣ лозим: Профил → Пойгоҳи абрӣ"); return false; } return true; };

  const X = { map: {}, since: 0, unsub: null, cid: null, mem: null, memT: 0 };
  const xLoad = () => {
    const c = cs();
    if (!c) return;
    if (X.cid === c.cid) return;
    X.cid = c.cid; X.map = {}; X.since = 0; X.mem = null;
    try { const s = JSON.parse(localStorage.getItem("optom_x_" + c.cid) || "null"); if (s) { X.map = s.map || {}; X.since = s.since || 0; } } catch (e) {}
  };
  const xSave = () => { try { localStorage.setItem("optom_x_" + X.cid, JSON.stringify({ map: X.map, since: X.since })); } catch (e) {} };
  const live = () => Object.entries(X.map).filter(([, v]) => v && !v.del);
  const xget = k => { const v = X.map[k]; return v && !v.del ? v : null; };
  const xset = (k, data) => {
    const c = cs();
    if (!c) return Promise.resolve();
    X.map[k] = Object.assign({}, X.map[k] || {}, data, { u: Date.now(), del: !!data.del });
    xSave();
    return window.OFB.set("companies/" + c.cid + "/x/" + k, Object.assign({}, data, { u: window.OFB.ts(), by: c.uid, del: !!data.del }), true)
      .catch(e => toast(O.X_aerr(e)));
  };
  let redrawT = 0;
  const redraw = () => {
    clearTimeout(redrawT);
    redrawT = setTimeout(() => {
      const top = O.p.stack[O.p.stack.length - 1];
      if ($("#sh") && !$("#sh").hidden) return;
      if (top && (VIEWS[top.v] || top.v === "stats")) O.L();
    }, 300);
  };
  const xStart = async () => {
    const c = cs();
    if (!c) { if (X.unsub) { X.unsub(); X.unsub = null; } X.cid = null; return; }
    if (X.unsub && X.cid === c.cid) return;
    if (X.unsub) { X.unsub(); X.unsub = null; }
    xLoad();
    try { await O.X_clInit(); } catch (e) { return; }
    X.unsub = window.OFB.listen("companies/" + c.cid + "/x", X.since, ch => {
      for (const q of ch) {
        const x = q.data || {};
        if (x.u) X.since = Math.max(X.since, x.u);
        X.map[q.id] = x;
      }
      if (ch.length) { xSave(); redraw(); }
    }, () => { X.unsub = null; });
  };
  const members = async () => {
    const c = cs();
    if (!c) return [];
    if (X.mem && Date.now() - X.memT < 3e5) return X.mem;
    try {
      const ms = await window.OFB.getAll("companies/" + c.cid + "/members");
      X.mem = ms.map(m => ({ uid: m.id, name: m.data.name || "", phone: m.data.phone || "", role: m.data.role }));
      X.memT = Date.now();
    } catch (e) { X.mem = X.mem || []; }
    return X.mem;
  };
  const agentsSync = () => (X.mem || []).filter(m => m.role === "sales" || m.role === "agent");

  const visitsOn = (date, uid) => live().filter(([k, v]) => k.startsWith("v_") && v.date === date && (!uid || v.uid === uid)).map(([k, v]) => Object.assign({ key: k }, v));
  const routeOf = uid => xget("r_" + uid) || { days: {} };
  const monthKey = s => s.slice(0, 7);
  const planOf = (uid, m) => xget("pl_" + m + "_" + uid) || {};
  const factOf = (name, m) => {
    const ords = O.d.ord.filter(o => o.ag === name && o.st !== "cancel" && monthKey(o.date) === m);
    const sum = ords.reduce((s, o) => s + toUsd(O.N(o), o.cur, o.rate), 0);
    const outlets = new Set(ords.map(o => o.pid)).size;
    const cash = O.d.docs.filter(r => r.t === "pin" && r.ag === name && monthKey(r.date) === m).reduce((s, r) => s + toUsd(+r.amt || 0, r.cur, r.rate), 0);
    return { sum, outlets, cash, n: ords.length };
  };
  const closeDate = () => { const c = xget("close"); return c && c.date ? c.date : ""; };
  const holdReason = (pid, o) => {
    const pt = O.E(pid);
    if (!pt) return "";
    if (pt.blk) return "мизоҷ баста шудааст";
    const lim = +pt.lim || 0;
    const debt = O.tt(O.ct(pid));
    const add = o ? toUsd(O.N(o), o.cur, o.rate) : 0;
    if (lim > 0 && debt + add > lim + 0.004) return "ҳадди қарз гузашт (" + usd(debt + add) + " бо ҳадди " + usd(lim) + ")";
    const a = O.Et(pid, 1);
    if (a && a.over > 0) return "мӯҳлати пардохт гузаштааст " + a.over + " рӯз";
    return "";
  };
  const collected = name => {
    const s = { UZS: 0, USD: 0 };
    for (const r of O.d.docs) if (r.t === "pin" && r.ag === name) s[r.cur] += +r.amt || 0;
    for (const r of O.d.docs) if (r.t === "sale" && r.ag === name) s[r.cur] += +r.paid || 0;
    return s;
  };
  const handed = name => {
    const s = { UZS: 0, USD: 0 };
    for (const [k, v] of live()) if (k.startsWith("h_") && v.name === name) { s.UZS += +v.UZS || 0; s.USD += +v.USD || 0; }
    return s;
  };
  const two = s => `${money(s.UZS, "UZS")}${Math.abs(s.USD) >= 0.005 ? "<br>" + money(s.USD, "USD") : ""}`;
  const SIGN = { purch: 1, ret: 1, sale: -1, retp: -1, off: -1 };
  const stockAt = date => {
    const st = Object.assign({}, O.O().st);
    for (const r of O.d.docs) {
      const sg = SIGN[r.t];
      if (!sg || !r.lines || r.date <= date) continue;
      for (const ln of r.lines) st[ln.p] = (st[ln.p] || 0) - sg * (+ln.q || 0);
    }
    return st;
  };

  const VIEWS = {
    x_route: "Хатсайри ман", x_visit: "Боздид", x_plan: "Нақшаи ман", x_hand: "Пули дар даст",
    x_team: "Даста имрӯз", x_plans: "Нақшаҳо ва рейтинг", x_routes: "Хатсайри агентҳо", x_map: "Харитаи боздидҳо", x_appr: "Тасдиқи дархостҳо",
    x_close: "Бастани давра", x_cash: "Супоридани пул", x_aging: "Синну соли қарзҳо",
    x_photos: "Акси рафҳо",
    x_pick: "Варақаи ҷамъоварӣ", x_inv: "Барӯйхатгирӣ", x_po: "Фармоишҳо ба таъминкунандагон", x_poe: "Фармоиш ба таъминкунанда", x_recon: "Муқоисаи рӯзонаи анбор",
  };
  const RV = {};
  const TOOLH = [];

  const tools = () => {
    const c = cs();
    if (!c) return "";
    const r = role();
    const hold = O.d.ord.filter(o => o.st === "new" && o.hold).length;
    const L = [];
    if (r === "sales" || r === "owner") L.push(item("go:x_route", "Хатсайри ман", "Мағозаҳои имрӯза, қайди боздид, дархост"));
    if (r === "sales") L.push(item("go:x_plan", "Нақшаи ман", "Нақша ва иҷро барои моҳ"));
    if (r === "sales" || r === "agent") L.push(item("go:x_hand", "Пули дар даст", "Ҷамъшуда ва ба касса супоридашуда"));
    if (r === "sv" || r === "owner") {
      L.push(item("go:x_team", "Даста имрӯз", "Боздидҳо, дархостҳо ва пардохтҳо аз рӯи ҳар агент"));
      L.push(item("go:x_plans", "Нақшаҳо ва рейтинг", "Нақшаи моҳонаи агентҳо ва иҷрои он"));
      L.push(item("go:x_routes", "Хатсайри агентҳо", "Кадом мағоза дар кадом рӯзи ҳафта"));
      L.push(item("go:x_map", "Харитаи боздидҳо", "Агентҳо дар куҷо қайд шуданд"));
      L.push(item("go:x_photos", "Акси рафҳо", "Аксҳои рафҳо, ки агентҳо гирифтанд"));
    }
    if (r === "sv" || r === "acc" || r === "owner") L.push(item("go:x_appr", "Тасдиқи дархостҳо", "Дархостҳои аз ҳад зиёд ё бо мӯҳлати гузашта", hold ? `<span class="db r">${hold}</span>` : ""));
    if (r === "acc" || r === "owner") {
      L.push(item("go:x_close", "Бастани давра", closeDate() ? "Баста то " + fmtD(closeDate()) : "Манъи тағйир бо санаи гузашта"));
      L.push(item("go:x_cash", "Супоридани пул", "Агентҳо ҷамъ карданд ва ба касса супориданд"));
      L.push(item("go:x_aging", "Синну соли қарзҳо", "Қарзи харидорон аз рӯи мӯҳлат"));
    }
    if (r === "wh" || r === "owner" || r === "acc") {
      L.push(item("go:x_pick", "Варақаи ҷамъоварӣ", "Мол аз рӯи дархостҳо барои бор кардани мошин"));
      L.push(item("go:x_po", "Фармоишҳо ба таъминкунандагон", "Фармоиш ва қабули мол"));
    }
    if (r === "wh" || r === "owner") {
      L.push(item("go:x_inv", "Барӯйхатгирӣ", "Аз нав ҳисоб кардани мол бо сканер"));
      L.push(item("go:x_recon", "Муқоисаи рӯзонаи анбор", "Фурӯш ва бақия аз рӯи ҳар мол"));
    }
    for (const h of TOOLH) { try { const x = h(r); if (x) L.push(...[].concat(x)); } catch (e) { console.error(e); } }
    if (!L.length) return "";
    let low = "";
    if (r === "wh") {
      const need = O.Rt().filter(x => x.need);
      if (need.length) low = `<div class="box sm"><p class="warn"><b>Моли тамомшаванда: ${need.length}</b></p><p class="note">${need.slice(0, 5).map(x => esc(x.p.n) + " — " + O.P(x.s)).join("; ")}${need.length > 5 ? "…" : ""}</p><div class="bts"><button class="btn sm" data-a="rep" data-k="ana">Таҳлили анбор</button>${btn("go:x_po", "Фармоиш додан", "sm p")}</div></div>`;
    }
    return `${low}<h3>Асбобҳо: ${esc(O.X_RL[r] || "")}</h3><div class="list">${L.join("")}</div>`;
  };

  RV.x_route = () => {
    if (!cs()) return '<p class="empty">Пойгоҳи абрӣ лозим: Профил → Пойгоҳи абрӣ</p>';
    const c = cs(), d = O.p.xd || today(), w = weekday(d);
    const rt = routeOf(c.uid), plan = (rt.days && rt.days[w]) || [];
    const vs = visitsOn(d, c.uid);
    const vOf = pid => vs.filter(v => v.pid === pid).sort((a, b) => b.ts - a.ts)[0];
    const extra = [...new Set(vs.map(v => v.pid))].filter(pid => !plan.includes(pid));
    const row = pid => {
      const pt = O.E(pid);
      if (!pt) return "";
      const v = vOf(pid);
      const st = !v ? '<span class="mut">нарафтааст</span>' : v.res === "order" ? '<span class="db g">дархост</span>' : v.res === "no" ? `<span class="db o">${esc(v.reason || "бе дархост")}</span>` : '<span class="db p">дар мағоза</span>';
      const debt = O.tt(O.ct(pid));
      return `<button class="r" data-x="visit:${esc(pid)}"><span class="m"><div>${esc(pt.n)}</div><small>${esc(pt.adr || pt.ph || "")}${debt > 0.004 ? " · қарз " + usd(debt) : ""}</small></span><span class="v">${st}</span></button>`;
    };
    const done = plan.filter(pid => vOf(pid)).length;
    const q = (O.p.xq || "").trim().toLowerCase();
    const others = q ? O.d.parts.filter(pt => (pt.t === "c" || pt.t === "cs") && !plan.includes(pt.id) && (pt.n + " " + (pt.adr || "") + " " + (pt.ph || "")).toLowerCase().includes(q)).slice(0, 30) : [];
    return `<div class="bts">${btn("rday:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${WD[w]}, ${fmtD(d)}</b>${btn("rday:1", "›")}</div>
      <section class="hc vio"><small>Боздидҳо аз рӯи хатсайр</small><div class="bigv">${done} / ${plan.length}</div><div class="bigv2">дархостҳо: ${vs.filter(v => v.res === "order").length}</div></section>
      <div class="list">${plan.map(row).join("") || '<p class="empty">Барои ин рӯз мағоза таъин нашудааст. Хатсайрро супервайзер ё роҳбар медиҳад.</p>'}</div>
      ${extra.length ? `<h3>Берун аз хатсайр</h3><div class="list">${extra.map(row).join("")}</div>` : ""}
      <h3>Боздид ба мағозаи дигар</h3><div class="srch"><input id="xq" type="search" placeholder="Ҷустуҷӯи харидор" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${others.map(row).join("")}</div>`;
  };

  RV.x_visit = st => {
    const pid = st.pid, pt = O.E(pid), c = cs();
    if (!pt || !c) return '<p class="empty">Харидор ёфт нашуд</p>';
    const d = today();
    const v = visitsOn(d, c.uid).filter(x => x.pid === pid).sort((a, b) => b.ts - a.ts)[0];
    const bal = O.ct(pid), age = O.Et(pid, 1);
    const hist = O.d.ord.filter(o => o.pid === pid && o.st !== "cancel").sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 3);
    const sales = O.d.docs.filter(r => r.t === "sale" && r.pid === pid).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
    const hr = holdReason(pid);
    const phs = live().filter(([k, x]) => k.startsWith("v_") && x.pid === pid && x.date === d).reduce((s, [, x]) => s + (x.ph || 0), 0);
    return `<div class="box"><p><b>${esc(pt.n)}</b><br><span class="note">${esc(pt.adr || "")}${pt.ph ? " · " + esc(pt.ph) : ""}</span></p>
      <p>Қарз: <b>${two({ UZS: Math.max(bal.UZS, 0), USD: Math.max(bal.USD, 0) })}</b>${age ? `<br><span class="note">қарзи аз ҳама кӯҳна ${age.days} рӯз${age.over ? ", мӯҳлат гузашт " + age.over + " рӯз" : ""}</span>` : ""}${+pt.lim ? `<br><span class="note">ҳад ${usd(+pt.lim)}</span>` : ""}</p>
      ${hr ? `<p class="warn">Дархости нав ба тасдиқ меравад: ${esc(hr)}</p>` : ""}</div>
      <div class="box">${!v ? `<p>Шумо имрӯз дар ин мағоза ҳоло қайд нашудаед.</p>${btn("checkin:" + esc(pid), "📍 Ман дар мағозаам", "p")}` :
        `<p>Қайд: <b>${new Date(v.ts).toTimeString().slice(0, 5)}</b>${v.lat ? ` · GPS ±${Math.round(v.acc || 0)} м` : " · бе GPS"}${v.res === "order" ? " · <b>дархост</b>" : v.res === "no" ? " · бе дархост: " + esc(v.reason || "") : ""}</p>`}
      <div class="bts" style="flex-wrap:wrap">${btn("neword:" + esc(pid), "+ Дархост", "p")}${hist.length ? btn("repeat:" + esc(pid), "Такрори дархости гузашта") : ""}${btn("pay:" + esc(pid), "+ Пардохт")}${btn("noorder:" + esc(pid), "Бе дархост")}${btn("photo:" + esc(pid), "📷 Акси раф" + (phs ? " (" + phs + ")" : ""))}</div></div>
      <h3>Дархостҳои охирин</h3><div class="list">${hist.map(o => `<button class="r" data-a="openord" data-id="${esc(o.id)}"><span class="m"><div>№${o.no} · ${fmtD(o.date)}</div><small>${o.lines.length} мавқ.</small></span><span class="v">${money(O.N(o), o.cur)}</span></button>`).join("") || '<p class="empty">Ҳоло дархост набуд</p>'}</div>
      <h3>Боркуниҳои охирин</h3><div class="list">${sales.map(r => `<button class="r" data-a="opendoc" data-id="${esc(r.id)}"><span class="m"><div>№${r.no} · ${fmtD(r.date)}</div><small>${r.lines.length} мавқ.</small></span><span class="v">${money(O.N(r), r.cur)}</span></button>`).join("") || '<p class="empty">Ҳоло бор карда нашудааст</p>'}</div>`;
  };

  const planCard = (name, uid, m) => {
    const pl = planOf(uid, m), f = factOf(name, m);
    return `<div class="box"><p><b>Маблағи дархостҳо</b> · ${usd(f.sum)} аз ${usd(+pl.sum || 0)}</p>${bar(f.sum, +pl.sum || 0)}
      <p style="margin-top:10px"><b>Мағозаҳои бо дархост</b> · ${f.outlets} аз ${+pl.outlets || 0}</p>${bar(f.outlets, +pl.outlets || 0)}
      <p style="margin-top:10px"><b>Пул ҷамъ шуд</b> · ${usd(f.cash)} аз ${usd(+pl.cash || 0)}</p>${bar(f.cash, +pl.cash || 0)}</div>`;
  };
  RV.x_plan = () => {
    const c = cs();
    if (!c) return "";
    const m = monthKey(today());
    return `<p class="note">Моҳ: ${m}. Маблағҳо бо доллар аз рӯи қурби ҳуҷҷат.</p>${planCard(c.name, c.uid, m)}`;
  };
  RV.x_hand = () => {
    const c = cs();
    if (!c) return "";
    const col = collected(c.name), hd = handed(c.name), on = { UZS: col.UZS - hd.UZS, USD: col.USD - hd.USD };
    return `<section class="hc vio"><small>Ҳоло дар даст</small><div class="bigv">${money(on.UZS, "UZS")}</div><div class="bigv2">${money(on.USD, "USD")}</div></section>
      <div class="box"><p>Ҳамагӣ ҷамъ шуд: <b>${two(col)}</b></p><p>Ба касса супорида шуд: <b>${two(hd)}</b></p><p class="note">Супоридани пулро муҳосиб ё роҳбар қайд мекунад.</p></div>`;
  };

  const needMembers = () => { if (!X.mem) { members().then(() => redraw()); return true; } return false; };
  RV.x_team = () => {
    if (needMembers()) return '<p class="empty">Боркунии кормандон…</p>';
    const d = today(), w = weekday(d), ags = agentsSync();
    if (!ags.length) return '<p class="empty">Ҳоло агент нест. Нақши «агент»-ро таъин кунед: Профил → Пойгоҳи абрӣ.</p>';
    return `<p class="note">${WD[w]}, ${fmtD(d)}</p><div class="list">${ags.map(a => {
      const plan = ((routeOf(a.uid).days || {})[w] || []).length;
      const vs = visitsOn(d, a.uid).sort((x, y) => y.ts - x.ts);
      const ords = O.d.ord.filter(o => o.ag === a.name && o.st !== "cancel" && new Date(o.ts || 0).toISOString().slice(0, 10) === d);
      const pay = O.d.docs.filter(r => r.t === "pin" && r.ag === a.name && r.date === d);
      const last = vs[0];
      const ps = O.E(last && last.pid);
      return `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(a.name)}</b><span class="note">${esc(O.X_RL[a.role] || "")}</span></div>
        <small>Боздидҳо: <b>${new Set(vs.map(v => v.pid)).size}</b> аз ${plan} · дархост ${ords.length} ба ${usd(ords.reduce((s, o) => s + toUsd(O.N(o), o.cur, o.rate), 0))} · пардохт ${pay.length} ба ${usd(pay.reduce((s, r) => s + toUsd(+r.amt || 0, r.cur, r.rate), 0))}</small><br>
        <small class="mut">${last ? "Қайди охирин " + new Date(last.ts).toTimeString().slice(0, 5) + (ps ? " · " + esc(ps.n) : "") : "Имрӯз қайд нашудааст"}</small></div>`;
    }).join("")}</div><div class="bts">${btn("go:x_map", "Харитаи боздидҳо")}</div>`;
  };
  RV.x_plans = () => {
    if (needMembers()) return '<p class="empty">Боркунии кормандон…</p>';
    const m = O.p.xm || monthKey(today()), ags = agentsSync();
    const rows = ags.map(a => { const pl = planOf(a.uid, m), f = factOf(a.name, m); return { a, pl, f, pc: +pl.sum > 0 ? f.sum / +pl.sum : 0 }; }).sort((x, y) => y.pc - x.pc || y.f.sum - x.f.sum);
    return `<div class="bts">${btn("pmon:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${m}</b>${btn("pmon:1", "›")}</div>
      <div class="list">${rows.map((x, i) => `<button class="r" style="display:block;text-align:left" data-x="planedit:${esc(x.a.uid)}"><div style="display:flex;justify-content:space-between"><b>${i + 1}. ${esc(x.a.name)}</b><span>${usd(x.f.sum)} / ${usd(+x.pl.sum || 0)}</span></div>${bar(x.f.sum, +x.pl.sum || 0)}
        <small class="mut"> · мағозаҳо ${x.f.outlets}/${+x.pl.outlets || 0} · ҷамъ шуд ${usd(x.f.cash)}/${usd(+x.pl.cash || 0)}</small></button>`).join("") || '<p class="empty">Ҳоло агент нест</p>'}</div>
      <p class="note">Барои додани нақша агентро пахш кунед. Маблағҳо бо доллар.</p>`;
  };
  RV.x_routes = () => {
    if (needMembers()) return '<p class="empty">Боркунии кормандон…</p>';
    const ags = agentsSync();
    if (!ags.length) return '<p class="empty">Ҳоло агент нест</p>';
    const uid = O.p.xa && ags.some(a => a.uid === O.p.xa) ? O.p.xa : ags[0].uid;
    const w = O.p.xw || weekday(today());
    const rt = routeOf(uid), sel = new Set((rt.days && rt.days[w]) || []);
    const q = (O.p.xq || "").trim().toLowerCase();
    const cust = O.d.parts.filter(pt => (pt.t === "c" || pt.t === "cs") && (!q || (pt.n + " " + (pt.adr || "")).toLowerCase().includes(q))).sort((a, b) => (sel.has(b.id) - sel.has(a.id)) || a.n.localeCompare(b.n));
    return `<label>Агент</label><select id="xag">${ags.map(a => `<option value="${esc(a.uid)}"${a.uid === uid ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select>
      <div class="tabs" style="margin-top:8px">${[1, 2, 3, 4, 5, 6, 7].map(i => `<button class="${i === w ? "on" : ""}" data-x="rw:${i}">${WD[i]} (${((rt.days || {})[i] || []).length})</button>`).join("")}</div>
      <div class="srch"><input id="xq" type="search" placeholder="Ҷустуҷӯи харидор" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${cust.slice(0, 300).map(pt => `<label class="r" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-xr="${esc(pt.id)}"${sel.has(pt.id) ? " checked" : ""} style="width:auto"><span class="m"><div>${esc(pt.n)}</div><small>${esc(pt.adr || "")}</small></span></label>`).join("")}</div>
      <p class="note">Мағозаҳоеро, ки агент дар ин рӯз меравад, қайд кунед. Фавран сабт мешавад.</p>`;
  };
  RV.x_map = () => {
    const d = O.p.xd || today();
    setTimeout(drawMap, 50);
    return `<div class="bts">${btn("rday:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${fmtD(d)}</b>${btn("rday:1", "›")}</div><div id="xmap" style="height:60vh;border-radius:14px;overflow:hidden;background:#eee"></div><div id="xmapl" class="list"></div>`;
  };
  const loadLeaflet = () => window.L && window.L.map ? Promise.resolve() : new Promise((res, rej) => {
    const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"; document.head.appendChild(css);
    const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
  const COLORS = ["#e0357a", "#2563eb", "#14894a", "#b26a00", "#7c3aed", "#0891b2", "#c62f3c", "#4b5563"];
  const drawMap = async () => {
    const el = $("#xmap");
    if (!el) return;
    const d = O.p.xd || today();
    const vs = visitsOn(d).filter(v => v.lat && v.lng).sort((a, b) => a.ts - b.ts);
    const names = [...new Set(vs.map(v => v.name || ""))];
    const lst = $("#xmapl");
    if (lst) lst.innerHTML = names.map((n, i) => `<div class="r"><span class="m"><div><span style="color:${COLORS[i % COLORS.length]}">●</span> ${esc(n)}</div><small>қайдҳо: ${vs.filter(v => v.name === n).length}</small></span></div>`).join("") || '<p class="empty">Дар ин рӯз қайдҳои GPS нест</p>';
    try { await loadLeaflet(); } catch (e) { el.innerHTML = '<p class="empty">Харита бор нашуд. Интернетро санҷед.</p>'; return; }
    if (!$("#xmap")) return;
    if (el._map) { el._map.remove(); el._map = null; }
    const map = window.L.map(el);
    el._map = map;
    window.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
    const pts = [];
    names.forEach((n, i) => {
      const own = vs.filter(v => v.name === n), col = COLORS[i % COLORS.length], ll = own.map(v => [v.lat, v.lng]);
      if (ll.length > 1) window.L.polyline(ll, { color: col, weight: 3, opacity: 0.6 }).addTo(map);
      own.forEach((v, j) => {
        const pt = O.E(v.pid);
        window.L.circleMarker([v.lat, v.lng], { radius: 8, color: col, fillColor: col, fillOpacity: 0.85 }).addTo(map)
          .bindPopup(`<b>${esc(n)}</b> · ${j + 1}<br>${esc(pt ? pt.n : "")}<br>${new Date(v.ts).toTimeString().slice(0, 5)} · ${v.res === "order" ? "дархост" : v.res === "no" ? esc(v.reason || "бе дархост") : "дар мағоза"}`);
        pts.push([v.lat, v.lng]);
      });
    });
    if (pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 16 }); else map.setView([41.31, 69.28], 11);
  };
  RV.x_appr = () => {
    const L2 = O.d.ord.filter(o => o.st === "new" && o.hold).sort((a, b) => (a.ts || 0) - (b.ts || 0));
    return `<div class="list">${L2.map(o => { const pt = O.E(o.pid); return `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(pt ? pt.n : "")}</b><span>${money(O.N(o), o.cur)}</span></div>
      <small>Дархост №${o.no} · ${fmtD(o.date)}${o.ag ? " · " + esc(o.ag) : ""}</small><br><small class="warn">${esc(o.hold || holdReason(o.pid, o) || "")}</small>
      <div class="bts" style="margin-top:6px"><button class="btn sm" data-a="openord" data-id="${esc(o.id)}">Кушодан</button>${btn("appr:" + esc(o.id), "Тасдиқ кардан", "sm p")}${btn("deny:" + esc(o.id), "Рад кардан", "sm d")}</div></div>`; }).join("") || '<p class="empty">Дархости интизори тасдиқ нест</p>'}</div>
      <p class="note">Агар мизоҷ баста бошад, ҳадди қарз гузашта бошад ё мӯҳлати пардохт гузашта бошад, дархости агент ба тасдиқ меравад. То тасдиқ онро бор кардан мумкин нест.</p>`;
  };

  const PH = { date: "", list: null, busy: false };
  RV.x_photos = () => {
    const d = O.p.xd || today();
    if (PH.date !== d) { PH.date = d; PH.list = null; }
    if (!PH.list && !PH.busy) ACT.phload();
    const L2 = PH.list || [];
    return `<div class="bts">${btn("rday:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${fmtD(d)}</b>${btn("rday:1", "›")}</div>
      ${!PH.list ? '<p class="empty">Боркунии аксҳо…</p>' : L2.length ? L2.map(x => { const pt = O.E(x.pid); return `<div class="box sm"><p><b>${esc(pt ? pt.n : "")}</b><br><span class="note">${esc(x.name || "")} · ${new Date(x.ts).toTimeString().slice(0, 5)}</span></p><img src="${x.b}" alt="" style="width:100%;border-radius:10px;margin-top:6px"></div>`; }).join("") : '<p class="empty">Дар ин рӯз акс нагирифтаанд</p>'}`;
  };

  RV.x_close = () => {
    const c = xget("close");
    return `<div class="box"><p>${c && c.date ? `Давра баста шуд то <b>${fmtD(c.date)}</b> (бо ин рӯз).` : "Давра баста нашудааст: ҳуҷҷатҳои ҳар санаро тағйир додан мумкин аст."}</p>
      <p class="note">Ҳуҷҷатҳои то ин рӯз (бо ин рӯз)-ро сохтан, тағйир додан ё нест кардан мумкин нест — на дар барнома, на дар абр. Барои ислоҳи ҳуҷҷати кӯҳна санаи бастанро ба қафо гузаронед.</p>
      <label>Бастани давра то сана</label><input id="xcd" type="date" value="${c && c.date ? c.date : O.Y(today(), -1)}">
      <div class="bts">${btn("closeset", "Бастани давра", "p")}${c && c.date ? btn("closeoff", "Ҳамаашро кушодан", "d") : ""}</div></div>`;
  };
  RV.x_cash = () => {
    if (needMembers()) return '<p class="empty">Боркунии кормандон…</p>';
    const names = [...new Set([...agentsSync().map(a => a.name), ...O.d.docs.filter(r => r.ag && (r.t === "pin" || r.t === "sale")).map(r => r.ag)])].filter(Boolean).sort();
    const hist = live().filter(([k]) => k.startsWith("h_")).map(([, v]) => v).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 30);
    return `<div class="list">${names.map(n => { const c = collected(n), h = handed(n), on = { UZS: c.UZS - h.UZS, USD: c.USD - h.USD }; return `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(n)}</b><span class="${on.UZS > 0.5 || on.USD > 0.005 ? "warn" : ""}">дар даст: ${two(on)}</span></div>
      <small class="mut">ҷамъ шуд ${two(c)} · супорида шуд ${two(h)}</small><div class="bts" style="margin-top:6px">${btn("handin:" + esc(n), "Қабули пул", "sm p")}</div></div>`; }).join("") || '<p class="empty">Ҳоло агент ва расонанда нест</p>'}</div>
      <h3>Супоридани охирин</h3><div class="list">${hist.map(v => `<div class="r"><span class="m"><div>${esc(v.name)}</div><small>${fmtD(v.date)}${v.note ? " · " + esc(v.note) : ""}</small></span><span class="v">${two({ UZS: +v.UZS || 0, USD: +v.USD || 0 })}</span></div>`).join("") || '<p class="empty">Ҳоло чизе насупоридаанд</p>'}</div>`;
  };
  const agingOf = () => {
    const today0 = today(), B = [7, 14, 30, Infinity], res = [];
    for (const pt of O.d.parts) {
      if (pt.t !== "c" && pt.t !== "cs") continue;
      const out = { pt, UZS: [0, 0, 0, 0], USD: [0, 0, 0, 0] };
      for (const cur of ["UZS", "USD"]) {
        const deb = [], ob = +(pt.ob && pt.ob[cur]) || 0;
        let cred = 0;
        if (ob > 0) deb.push({ a: ob, d: "0000-00-00" }); else cred += -ob;
        const docs = O.d.docs.filter(r => r.pid === pt.id && r.cur === cur).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
        for (const r of docs) {
          const tot = O.N(r), paid = +r.paid || 0;
          if (r.t === "sale") { if (tot - paid > 0) deb.push({ a: tot - paid, d: r.date }); else cred += paid - tot; }
          else if (r.t === "ret") cred += tot - paid;
          else if (r.t === "pin") cred += +r.amt || 0;
        }
        for (const x of deb) { const u = Math.min(x.a, cred); x.a -= u; cred -= u; }
        for (const x of deb) {
          if (x.a <= (cur === "USD" ? 0.005 : 0.5)) continue;
          const days = x.d === "0000-00-00" ? 999 : O.Me(x.d, today0);
          out[cur][B.findIndex(b => days <= b)] += x.a;
        }
      }
      if (out.UZS.some(v => v > 0.5) || out.USD.some(v => v > 0.005)) res.push(out);
    }
    return res.sort((a, b) => (b.USD[3] + b.UZS[3] / O.A()) - (a.USD[3] + a.UZS[3] / O.A()) || (b.USD[2] + b.UZS[2] / O.A()) - (a.USD[2] + a.UZS[2] / O.A()));
  };
  RV.x_aging = () => {
    const L2 = agingOf(), H = ["то 7 рӯз", "8–14", "15–30", "зиёда аз 30"];
    const tot = { UZS: [0, 0, 0, 0], USD: [0, 0, 0, 0] };
    for (const x of L2) for (const c of ["UZS", "USD"]) x[c].forEach((v, i) => (tot[c][i] += v));
    const cell = (x, i) => `${x.UZS[i] > 0.5 ? money(x.UZS[i], "UZS") : ""}${x.UZS[i] > 0.5 && x.USD[i] > 0.005 ? "<br>" : ""}${x.USD[i] > 0.005 ? money(x.USD[i], "USD") : ""}${x.UZS[i] <= 0.5 && x.USD[i] <= 0.005 ? '<span class="mut">—</span>' : ""}`;
    return `<p class="note">Қарзи ҳар харидор аз рӯи синну сол тақсим шудааст: пардохтҳо боркуниҳои аз ҳама кӯҳнаро пӯшонанд.</p>
      <div style="overflow-x:auto"><table class="rt"><tr><th>Харидор</th>${H.map(h => `<th>${h}</th>`).join("")}</tr>
      <tr><td><b>Ҳамагӣ</b></td>${H.map((_, i) => `<td><b>${cell(tot, i)}</b></td>`).join("")}</tr>
      ${L2.map(x => `<tr><td>${esc(x.pt.n)}</td>${H.map((_, i) => `<td class="${i === 3 ? "neg" : ""}">${cell(x, i)}</td>`).join("")}</tr>`).join("")}</table></div>`;
  };

  RV.x_pick = () => {
    const d = O.p.xd || today();
    const ords = O.d.ord.filter(o => o.st === "new" && !o.hold && o.date === d);
    const hold = O.d.ord.filter(o => o.st === "new" && o.hold && o.date === d).length;
    const pk = xget("pk_" + d) || { done: {} }, done = pk.done || {};
    const sum = {};
    for (const o of ords) for (const ln of o.lines) sum[ln.p] = (sum[ln.p] || 0) + (+ln.q || 0);
    const stc = O.O().st;
    const prods = Object.keys(sum).map(id => ({ p: O.J(id), q: sum[id], s: stc[id] || 0 })).filter(x => x.p).sort((a, b) => (a.p.g || "").localeCompare(b.p.g || "") || a.p.n.localeCompare(b.p.n));
    return `<div class="bts">${btn("rday:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${fmtD(d)}</b>${btn("rday:1", "›")}</div>
      <p class="note">Дархостҳо барои боркунӣ: ${ords.length}${hold ? ` · боз ${hold} интизори тасдиқ` : ""}. Ҷамъ шуд: ${ords.filter(o => done[o.id]).length}.</p>
      <div style="overflow-x:auto"><table class="rt"><tr><th>Мол</th><th>Ҷамъ кардан</th><th>Дар анбор</th></tr>${prods.map(x => `<tr class="${x.q > x.s ? "neg" : ""}"><td>${esc(x.p.n)}</td><td><b>${O.P(x.q)}</b> ${esc(x.p.u || "")}</td><td>${O.P(x.s)}</td></tr>`).join("") || '<tr><td colspan="3" class="mut">Барои ин сана дархост нест</td></tr>'}</table></div>
      ${prods.some(x => x.q > x.s) ? '<p class="warn">Сурх — моли анбор аз дархостҳо камтар аст.</p>' : ""}
      <h3>Дархостҳо</h3><div class="list">${ords.map(o => { const pt = O.E(o.pid); return `<label class="r" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-xp="${esc(o.id)}"${done[o.id] ? " checked" : ""} style="width:auto"><span class="m"><div>№${o.no} · ${esc(pt ? pt.n : "")}</div><small>${o.lines.length} мавқ.${o.ag ? " · " + esc(o.ag) : ""}</small></span><span class="v">${money(O.N(o), o.cur)}</span></label>`; }).join("")}</div>
      <div class="bts">${btn("pickprint", "Чопи варақаи ҷамъоварӣ")}</div>`;
  };
  const INV = "optom_inv";
  const invGet = () => { try { return JSON.parse(localStorage.getItem(INV) || "null"); } catch (e) { return null; } };
  const invPut = v => { try { v ? localStorage.setItem(INV, JSON.stringify(v)) : localStorage.removeItem(INV); } catch (e) {} };
  RV.x_inv = () => {
    const iv = invGet();
    if (iv && iv.sur) return `<div class="box"><p>Камбуд расмӣ шуд. Зиёдатиро ба даромад гузаронидан монд: <b>${iv.sur.length}</b> мавқ.</p><p class="note">${iv.sur.slice(0, 8).map(x => esc((O.J(x.p) || {}).n || "") + " +" + O.P(x.q)).join("; ")}</p><div class="bts">${btn("invsur", "Зиёдатиро ба даромад гузаронидан", "p")}${btn("invcancel", "Расмӣ накардан", "d")}</div></div>`;
    if (!iv) return `<div class="box"><p>Барӯйхатгирӣ: моли анборро аз нав ҳисоб кунед. Штрихкоди ҳар донаро скан кунед ё миқдорро дастӣ ворид кунед. Дар охир барнома камбудро аз ҳисоб хориҷ мекунад ва зиёдатиро ба даромад мегузаронад.</p><div class="bts">${btn("invstart", "Оғози барӯйхатгирӣ", "p")}</div></div>`;
    const stc = O.O().st, q = (O.p.xq || "").trim().toLowerCase();
    const L2 = O.d.prods.filter(p => !q || (p.n + " " + (p.code || "") + " " + (p.g || "")).toLowerCase().includes(q)).sort((a, b) => (iv.c[b.id] != null) - (iv.c[a.id] != null) || (a.g || "").localeCompare(b.g || "") || a.n.localeCompare(b.n));
    const counted = Object.keys(iv.c).length, diff = Object.keys(iv.c).filter(id => Math.abs((iv.c[id] || 0) - (stc[id] || 0)) > 1e-9).length;
    return `<div class="box sm"><p>Оғоз шуд ${fmtD(iv.date)} · мавқеъҳои ҳисобшуда: <b>${counted}</b> · фарқиятҳо: <b>${diff}</b></p><div class="bts">${btn("invscan", "▥ Скан кардан", "p")}${btn("invdone", "Анҷом додан")}${btn("invcancel", "Бекор кардан", "d")}</div></div>
      <div class="srch"><input id="xq" type="search" placeholder="Ҷустуҷӯи мол" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${L2.slice(0, 300).map(p => { const s = stc[p.id] || 0, c = iv.c[p.id]; const df = c == null ? 0 : c - s; return `<div class="r"><span class="m"><div>${esc(p.n)}</div><small>аз рӯи ҳисоб ${O.P(s)} ${esc(p.u || "")}${c != null && Math.abs(df) > 1e-9 ? ` · <b class="${df < 0 ? "neg" : "pos"}">${df > 0 ? "+" : ""}${O.P(df)}</b>` : ""}</small></span><span class="v"><input data-xi="${esc(p.id)}" inputmode="decimal" placeholder="воқеӣ" value="${c == null ? "" : c}" style="width:80px;text-align:right"></span></div>`; }).join("")}</div>`;
  };
  RV.x_po = () => {
    const pos = live().filter(([k]) => k.startsWith("po_")).map(([k, v]) => Object.assign({ key: k }, v)).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const need = O.Rt().filter(x => x.need && x.sup);
    const bySup = {};
    for (const x of need) (bySup[x.sup] = bySup[x.sup] || []).push(x);
    return `${Object.keys(bySup).length ? `<h3>Пешниҳоди фармоиш</h3><div class="list">${Object.entries(bySup).map(([sid, L2]) => { const s = O.E(sid); return item("pocreate:" + sid, esc(s ? s.n : "Таъминкунанда"), L2.length + " мол тамом мешавад", "+ Фармоиш"); }).join("")}</div>` : ""}
      <div class="bts">${btn("pocreate:", "+ Фармоиши нав ба таъминкунанда", "p")}</div>
      <h3>Фармоишҳо</h3><div class="list">${pos.map(o => { const s = O.E(o.sid); return item("poopen:" + o.key, `${esc(s ? s.n : "")} · ${fmtD(o.date)}`, `${(o.lines || []).length} мавқ. · ${o.st === "done" ? "қабул шуд" : "интизори расонидан"}`, o.st === "done" ? '<span class="db g">қабул шуд</span>' : '<span class="db o">кушода</span>'); }).join("") || '<p class="empty">Ҳоло фармоиш нест</p>'}</div>`;
  };
  RV.x_poe = st => {
    const o = st.key ? xget(st.key) : null;
    if (!o) return '<p class="empty">Фармоиш ёфт нашуд</p>';
    const s = O.E(o.sid), rec = o.rec || {};
    const open = o.st !== "done";
    return `<div class="box"><p><b>${esc(s ? s.n : "")}</b> · фармоиш аз ${fmtD(o.date)}</p><p class="note">${open ? "Вақте мол омад, миқдори гирифташударо нависед (ё скан кунед) ва «Ба даромад гузаронидан»-ро пахш кунед." : "Фармоиш қабул шуд " + fmtD(o.done || "")}</p></div>
      <div class="list">${(o.lines || []).map((ln, i) => { const p = O.J(ln.p); const r = rec[ln.p]; const df = r == null ? 0 : r - ln.q; return `<div class="r"><span class="m"><div>${esc(p ? p.n : "—")}</div><small>фармоиш дода шуд ${O.P(ln.q)} ${esc(p && p.u || "")}${r != null && Math.abs(df) > 1e-9 ? ` · <b class="${df < 0 ? "neg" : "pos"}">${df > 0 ? "+" : ""}${O.P(df)}</b>` : ""}</small></span><span class="v">${open ? `<input data-xo="${esc(ln.p)}" inputmode="decimal" placeholder="омад" value="${r == null ? "" : r}" style="width:80px;text-align:right">` : O.P(r == null ? 0 : r)}</span></div>`; }).join("")}</div>
      ${open ? `<div class="bts">${btn("poscan", "▥ Скан кардан")}${btn("poall", "Ҳама омад")}${btn("porecv", "Ба даромад гузаронидан", "p")}${btn("podel", "Нест кардани фармоиш", "d")}</div>` : ""}
      ${open ? "" : `<p class="note">${(o.lines || []).filter(ln => Math.abs((rec[ln.p] || 0) - ln.q) > 1e-9).length} мавқеъ бо фарқият.</p>`}`;
  };
  RV.x_recon = () => {
    const d = O.p.xd || today(), prev = O.Y(d, -1);
    const s0 = stockAt(prev), mv = {};
    const add = (p, k, q) => { (mv[p] = mv[p] || { in: 0, sale: 0, off: 0, ret: 0 })[k] += q; };
    for (const r of O.d.docs) {
      if (r.date !== d || !r.lines) continue;
      for (const ln of r.lines) {
        const q = +ln.q || 0;
        if (r.t === "purch") add(ln.p, "in", q);
        else if (r.t === "ret") add(ln.p, "ret", q);
        else if (r.t === "sale") add(ln.p, "sale", q);
        else if (r.t === "retp" || r.t === "off") add(ln.p, "off", q);
      }
    }
    const ords = {};
    for (const o of O.d.ord) if (o.date === d && o.st !== "cancel") for (const ln of o.lines) ords[ln.p] = (ords[ln.p] || 0) + (+ln.q || 0);
    const ids = [...new Set([...Object.keys(mv), ...Object.keys(ords)])];
    const rows = ids.map(id => { const m = mv[id] || { in: 0, sale: 0, off: 0, ret: 0 }, b = s0[id] || 0; return { p: O.J(id), b, m, e: b + m.in + m.ret - m.sale - m.off, o: ords[id] || 0 }; }).filter(x => x.p).sort((a, b) => (a.e < 0) - (b.e < 0) ? (b.e < 0) - (a.e < 0) : a.p.n.localeCompare(b.p.n));
    const neg = rows.filter(x => x.e < -1e-9).length, short = rows.filter(x => x.o - x.m.sale > 1e-9).length;
    return `<div class="bts">${btn("rday:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${fmtD(d)}</b>${btn("rday:1", "›")}</div>
      <div class="box sm"><p>Моли дорои ҳаракат: <b>${rows.length}</b> · ба минус рафт: <b class="${neg ? "neg" : ""}">${neg}</b> · аз дархост камтар бор шуд: <b>${short}</b></p><p class="note">Бақия дар охир = аввал + даромад + баргардонидан − фурӯш − хориҷкунӣ. Минус маънои онро дорад, ки аз ҳисоб зиёдтар фурӯхта шуд — даромадро санҷед ё молро аз нав ҳисоб кунед.</p></div>
      <div style="overflow-x:auto"><table class="rt"><tr><th>Мол</th><th>Оғоз</th><th>Воридот</th><th>Фурӯхта шуд</th><th>Дархостҳо</th><th>Хориҷ шуд</th><th>Охир</th></tr>
      ${rows.map(x => `<tr class="${x.e < -1e-9 ? "neg" : ""}"><td>${esc(x.p.n)}</td><td>${O.P(x.b)}</td><td>${O.P(x.m.in + x.m.ret)}</td><td>${O.P(x.m.sale)}</td><td class="${x.o - x.m.sale > 1e-9 ? "warn" : ""}">${O.P(x.o)}</td><td>${O.P(x.m.off)}</td><td><b>${O.P(x.e)}</b></td></tr>`).join("") || '<tr><td colspan="7" class="mut">Дар ин рӯз ҳаракати мол набуд</td></tr>'}</table></div>
      <div class="bts">${btn("go:x_inv", "Аз нав ҳисоб кардани мол")}</div>`;
  };

  for (const k in VIEWS) O.V[k] = st => { try { return RV[k](st || {}); } catch (e) { console.error(e); return '<p class="empty">Хато: ' + esc(e.message) + "</p>"; } };
  O.X_agWrap();
  const prevStats = O.V.stats;
  O.V.stats = function () { let t = ""; try { t = tools(); } catch (e) { console.error(e); } return t + prevStats.apply(this, arguments); };
  const prevOrdv = O.V.ordv;
  if (prevOrdv) O.V.ordv = function (st) {
    const o = O.d.ord.find(x => x.id === st.id);
    let top = "";
    if (o && o.st === "new" && o.hold) top = `<div class="box sm"><p class="warn"><b>Интизори тасдиқ:</b> ${esc(o.hold)}</p>${is("sv", "acc", "owner") ? `<div class="bts">${btn("appr:" + esc(o.id), "Тасдиқ кардан", "sm p")}${btn("deny:" + esc(o.id), "Рад кардан", "sm d")}</div>` : '<p class="note">Пас аз тасдиқи роҳбар, супервайзер ё муҳосиб бор кардан мумкин аст.</p>'}</div>`;
    else if (o && o.ok) top = `<p class="note">Тасдиқ кард: ${esc(o.ok)}</p>`;
    return top + prevOrdv.apply(this, arguments);
  };
  new MutationObserver(() => {
    const top = O.p.stack[O.p.stack.length - 1];
    if (top && VIEWS[top.v]) {
      const t = $("#ttl");
      const want = top.v === "x_visit" && O.E(top.pid) ? O.E(top.pid).n : VIEWS[top.v];
      if (t && t.textContent !== want) t.textContent = want;
    }
  }).observe(document.getElementById("main") || document.body, { childList: true });

  let FORM = null;
  const form = (title, html, cb) => { FORM = cb; O.Mt(title, html, `<button class="btn" data-a="close">Бекор кардан</button><button class="btn p" data-x="formok">Сабт кардан</button>`); };

  let curVisit = null;
  const geo = () => new Promise(res => {
    if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }), () => res(null), { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
  });
  const visitKey = pid => "v_" + today() + "_" + cs().uid + "_" + pid;
  const markVisit = (pid, data) => {
    const k = visitKey(pid), c = cs(), old = xget(k) || {};
    return xset(k, Object.assign({ uid: c.uid, name: c.name || "", pid, date: today(), ts: old.ts || Date.now() }, data));
  };
  const shrink = file => new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 1024 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      res(cv.toDataURL("image/jpeg", 0.6));
    };
    img.onerror = rej; img.src = url;
  });
  const shiftDay = n => { O.p.xd = O.Y(O.p.xd || today(), n); O.L(); };
  const shiftMonth = n => { const [y, m] = (O.p.xm || monthKey(today())).split("-").map(Number); const t = new Date(y, m - 1 + n, 1); O.p.xm = t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0"); O.L(); };
  const printHtml = html => { const p = $("#prt"); if (!p) return; p.innerHTML = html; try { window.print(); } catch (e) { toast("Дар ин ҷо чоп кардан мумкин нест"); } };

  const ACT = {
    go: v => { if (!need()) return; O.p.xd = ""; O.p.xq = ""; O.et(v, {}); },
    visit: pid => { curVisit = pid; O.et("x_visit", { pid }); },
    rday: n => shiftDay(+n),
    pmon: n => shiftMonth(+n),
    rw: n => { O.p.xw = +n; O.L(); },
    checkin: async pid => {
      toast("Муайян кардани ҷойгиршавӣ…");
      const g = await geo();
      await markVisit(pid, Object.assign({ res: "" }, g || {}));
      toast(g ? "Қайд шуд: шумо дар мағоза ҳастед" : "Бе GPS қайд шуд: ба ҷойгиршавӣ иҷозат диҳед");
      O.L();
    },
    neword: pid => { curVisit = pid; O.ga("ord", { pid }); },
    repeat: pid => {
      curVisit = pid;
      const last = O.d.ord.filter(o => o.pid === pid && o.st !== "cancel").sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
      if (!last) return;
      O.ga("ord", { pid });
      const l = O.l;
      l.cur = last.cur; l.rate = O.A();
      l.lines = last.lines.filter(ln => O.J(ln.p)).map(ln => ({ p: ln.p, q: ln.q, pr: ln.pr }));
      O.Re(false);
      toast("Дархости гузашта нусха шуд — миқдорро санҷед");
    },
    pay: pid => O.ga("pin", { pid }),
    noorder: pid => {
      form("Бе дархост", `<label>Сабаб</label><select id="xrs">${REASONS.map(r => `<option>${r}</option>`).join("")}</select><label>Шарҳ</label><input id="xrc">`, async () => {
        const rs = $("#xrs").value, cm = $("#xrc").value.trim();
        await markVisit(pid, { res: "no", reason: rs + (cm ? ": " + cm : "") });
        O.at(); toast("Боздиди бе дархост қайд шуд"); O.L();
      });
    },
    photo: pid => {
      const inp = document.createElement("input");
      inp.type = "file"; inp.accept = "image/*"; inp.setAttribute("capture", "environment");
      inp.onchange = async () => {
        const fl = inp.files && inp.files[0];
        if (!fl) return;
        try {
          const b = await shrink(fl), c = cs(), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          await window.OFB.set("companies/" + c.cid + "/ph/" + today() + "/p/" + id, { uid: c.uid, name: c.name || "", pid, date: today(), ts: Date.now(), b });
          const k = visitKey(pid), old = xget(k) || {};
          await markVisit(pid, { ph: (old.ph || 0) + 1 });
          toast("Акс сабт шуд"); O.L();
        } catch (e) { toast("Аксро сабт кардан нашуд: " + (e && (e.code || e.message) || e)); }
      };
      inp.click();
    },
    planedit: uid => {
      const m = O.p.xm || monthKey(today()), pl = planOf(uid, m), a = agentsSync().find(x => x.uid === uid);
      form("Нақша: " + (a ? a.name : "") + " · " + m, `<label>Маблағи дархостҳо, $</label><input id="xp1" inputmode="decimal" value="${+pl.sum || ""}"><label>Мағозаҳои бо дархост</label><input id="xp2" inputmode="numeric" value="${+pl.outlets || ""}"><label>Ҷамъ кардани пул, $</label><input id="xp3" inputmode="decimal" value="${+pl.cash || ""}">`, async () => {
        await xset("pl_" + m + "_" + uid, { agent: uid, month: m, sum: num($("#xp1").value), outlets: Math.round(num($("#xp2").value)), cash: num($("#xp3").value) });
        O.at(); toast("Нақша сабт шуд"); O.L();
      });
    },
    appr: async id => { const o = O.d.ord.find(x => x.id === id); if (!o) return; delete o.hold; o.ok = (cs() && cs().name) || ""; O.z(); toast("Дархост тасдиқ шуд"); O.L(); },
    deny: async id => { const o = O.d.ord.find(x => x.id === id); if (!o) return; if (!(await O.ut("Дархостро рад мекунед? Он бекор мешавад.", "Рад кардан"))) return; o.st = "cancel"; delete o.hold; O.z(); toast("Дархост рад шуд"); O.L(); },
    closeset: async () => {
      const v = $("#xcd").value;
      if (!v) return toast("Санаро интихоб кунед");
      if (v >= today() && !(await O.ut("Давра то имрӯз ё дертар баста шавад? Ҳуҷҷатҳои имрӯзаро ҳам тағйир додан мумкин намешавад.", "Пӯшидан"))) return;
      await xset("close", { date: v, dn: dn(v) }); toast("Давра баста шуд то " + fmtD(v)); O.L();
    },
    closeoff: async () => { if (!(await O.ut("Ҳамаи давраҳо кушода шаванд? Ҳуҷҷатҳои кӯҳнаро боз тағйир додан мумкин мешавад.", "Кушодан"))) return; await xset("close", { date: "", dn: -1 }); toast("Давра кушода шуд"); O.L(); },
    handin: name => {
      const c = collected(name), h = handed(name);
      form("Қабули пул: " + name, `<p class="note">Дар даст: ${two({ UZS: c.UZS - h.UZS, USD: c.USD - h.USD })}</p><label>Сӯм</label><input id="xh1" inputmode="decimal" value="${Math.max(0, Math.round(c.UZS - h.UZS)) || ""}"><label>$</label><input id="xh2" inputmode="decimal" value="${Math.max(0, Math.round((c.USD - h.USD) * 100) / 100) || ""}"><label>Шарҳ</label><input id="xh3">`, async () => {
        const a = num($("#xh1").value), b = num($("#xh2").value);
        if (!(a > 0 || b > 0)) return toast("Маблағро нишон диҳед");
        const id = "h_" + Date.now().toString(36);
        await xset(id, { name, UZS: a, USD: b, date: today(), ts: Date.now(), note: $("#xh3").value.trim() });
        O.at(); toast("Қабул шуд"); O.L();
      });
    },
    pickprint: () => {
      const d = O.p.xd || today(), ords = O.d.ord.filter(o => o.st === "new" && !o.hold && o.date === d), sum = {};
      for (const o of ords) for (const ln of o.lines) sum[ln.p] = (sum[ln.p] || 0) + (+ln.q || 0);
      printHtml(`<h2>Варақаи ҷамъоварӣ барои ${fmtD(d)}</h2><p>Дархостҳо: ${ords.length}</p><table><tr><th>№</th><th>Мол</th><th>Миқдор</th><th>Ҷамъ шуд</th></tr>${Object.keys(sum).map((id, i) => { const p = O.J(id); return `<tr><td>${i + 1}</td><td>${esc(p ? p.n : "")}</td><td>${O.P(sum[id])} ${esc(p && p.u || "")}</td><td></td></tr>`; }).join("")}</table><h3>Дархостҳо</h3><table>${ords.map(o => { const pt = O.E(o.pid); return `<tr><td>№${o.no}</td><td>${esc(pt ? pt.n : "")}</td><td>${o.lines.length} мавқ.</td><td>${money(O.N(o), o.cur)}</td></tr>`; }).join("")}</table>`);
    },
    invstart: () => { invPut({ date: today(), c: {} }); O.L(); },
    invcancel: async () => { if (await O.ut("Барӯйхатгирӣ бекор шавад? Ҳисоб нест мешавад.", "Бекор кардан")) { invPut(null); O.L(); } },
    invscan: () => {
      O.pe("Барӯйхатгирӣ", code => {
        const p = O.$t(code);
        if (!p) return { ok: false, msg: "дар молҳо ёфт нашуд" };
        const iv = invGet(); iv.c[p.id] = (iv.c[p.id] || 0) + 1; invPut(iv);
        return { ok: true, msg: p.n + " · ҳисоб шуд " + O.P(iv.c[p.id]) };
      });
    },
    invdone: async () => {
      const iv = invGet(), stc = O.O().st;
      const diff = Object.keys(iv.c).filter(id => O.J(id)).map(id => ({ p: id, q: Math.round(((stc[id] || 0) - iv.c[id]) * 1000) / 1000 })).filter(x => Math.abs(x.q) > 1e-9);
      const sh = diff.filter(x => x.q > 0), ex = diff.filter(x => x.q < 0).map(x => ({ p: x.p, q: -x.q }));
      if (!diff.length) { if (await O.ut("Фарқият нест. Барӯйхатгирӣ анҷом ёбад?", "Анҷом додан")) { invPut(null); toast("Барӯйхатгирӣ анҷом ёфт"); O.L(); } return; }
      if (!(await O.ut(`Камбуд: ${sh.length} мавқеъ, зиёдатӣ: ${ex.length} мавқеъ. Ҳуҷҷатҳо расмӣ шаванд?`, "Расмӣ кардан"))) return;
      const c = cs();
      if (c) xset("inv_" + Date.now().toString(36), { date: iv.date, n: Object.keys(iv.c).length, short: sh.length, extra: ex.length, ts: Date.now() });
      if (ex.length) invPut({ date: iv.date, c: {}, sur: ex }); else invPut(null);
      if (sh.length) {
        O.ga("off", { note: "Камбуд аз рӯи барӯйхатгирӣ " + fmtD(iv.date) });
        O.l.lines = sh.map(x => ({ p: x.p, q: x.q, pr: 0 }));
        O.Re(false);
        toast(ex.length ? "Хориҷкуниро сабт кунед, баъд зиёдатиро расмӣ кунед" : "Хориҷкуниро санҷед ва сабт кунед");
      } else ACT.invsur();
    },
    invsur: () => {
      const iv = invGet();
      if (!iv || !iv.sur) return;
      O.ga("purch", { note: "Зиёдатӣ аз рӯи барӯйхатгирӣ " + fmtD(iv.date) });
      O.l.lines = iv.sur.map(x => ({ p: x.p, q: x.q, pr: O.Bt(O.J(x.p), "purch", O.l.cur, +O.l.rate || O.A()) }));
      O.Re(false);
      invPut(null);
      toast("Таъминкунанда (ё фирмаи худ)-ро интихоб кунед ва воридоти зиёдатиро сабт кунед");
    },
    pocreate: sid => {
      const sup = O.d.parts.filter(pt => pt.t === "s" || pt.t === "cs").sort((a, b) => a.n.localeCompare(b.n));
      if (!sup.length) return toast("Аввал таъминкунанда илова кунед");
      form("Фармоиш ба таъминкунанда", `<label>Таъминкунанда</label><select id="xps">${sup.map(s => `<option value="${esc(s.id)}"${s.id === sid ? " selected" : ""}>${esc(s.n)}</option>`).join("")}</select><p class="note">Моли тамомшавандаи ин таъминкунанда худ илова мешавад. Миқдорро дар фармоиш тағйир додан мумкин аст.</p>`, async () => {
        const s = $("#xps").value;
        const lines = O.Rt().filter(x => x.need && x.sup === s).map(x => ({ p: x.p.id, q: x.order }));
        const key = "po_" + Date.now().toString(36);
        await xset(key, { sid: s, date: today(), ts: Date.now(), st: "open", lines, rec: {} });
        O.at(); O.et("x_poe", { key });
      });
    },
    poopen: key => O.et("x_poe", { key }),
    poall: () => { const st = O.p.stack[O.p.stack.length - 1], o = xget(st.key); const rec = {}; for (const ln of o.lines) rec[ln.p] = ln.q; xset(st.key, { rec }); O.L(); },
    poscan: () => {
      const st = O.p.stack[O.p.stack.length - 1];
      O.pe("Қабули мол", code => {
        const p = O.$t(code), o = xget(st.key);
        if (!p) return { ok: false, msg: "дар молҳо ёфт нашуд" };
        const rec = Object.assign({}, o.rec || {}); rec[p.id] = (rec[p.id] || 0) + 1;
        if (!o.lines.some(ln => ln.p === p.id)) o.lines.push({ p: p.id, q: 0 });
        xset(st.key, { rec, lines: o.lines });
        return { ok: true, msg: p.n + " · омад " + O.P(rec[p.id]) };
      });
    },
    porecv: async () => {
      const st = O.p.stack[O.p.stack.length - 1], o = xget(st.key), rec = o.rec || {};
      const lines = o.lines.filter(ln => (rec[ln.p] || 0) > 0 && O.J(ln.p)).map(ln => ({ p: ln.p, q: rec[ln.p] }));
      if (!lines.length) return toast("Нависед, ки чӣ қадар омад");
      O.ga("purch", { pid: o.sid });
      const l = O.l;
      l.lines = lines.map(ln => ({ p: ln.p, q: ln.q, pr: O.Bt(O.J(ln.p), "purch", l.cur, +l.rate || O.A()) }));
      l.note = "Аз рӯи фармоиш аз " + fmtD(o.date);
      O.Re(false);
      await xset(st.key, { st: "done", done: today() });
      toast("Нархҳоро санҷед ва воридотро сабт кунед");
    },
    podel: async () => { const st = O.p.stack[O.p.stack.length - 1]; if (!(await O.ut("Фармоиш ба таъминкунанда нест карда шавад?", "Нест кардан"))) return; await xset(st.key, { del: true }); O.Ut(); },
    phload: async () => {
      const c = cs(), d = O.p.xd || today();
      if (!c) return;
      PH.busy = true;
      try {
        const all = await window.OFB.getAll("companies/" + c.cid + "/ph/" + d + "/p");
        if (PH.date === d) PH.list = all.map(x => x.data).sort((a, b) => b.ts - a.ts);
      } catch (e) { PH.list = []; toast(O.X_aerr(e)); }
      PH.busy = false;
      redraw();
    },
    formok: () => FORM && FORM(),
  };
  const ROLEOK = {
    x_route: ["sales", "owner"], x_visit: ["sales", "owner"], x_plan: ["sales"], x_hand: ["sales", "agent"],
    x_team: ["sv", "owner"], x_plans: ["sv", "owner"], x_routes: ["sv", "owner"], x_map: ["sv", "owner"], x_appr: ["sv", "acc", "owner"],
    x_photos: ["sv", "owner"],
    x_close: ["acc", "owner"], x_cash: ["acc", "owner"], x_aging: ["acc", "owner"],
    x_pick: ["wh", "acc", "owner"], x_po: ["wh", "acc", "owner"], x_poe: ["wh", "acc", "owner"], x_inv: ["wh", "owner"], x_recon: ["wh", "owner"],
  };
  const ACTROLE = {
    checkin: "x_visit", neword: "x_visit", repeat: "x_visit", noorder: "x_visit", photo: "x_visit", pay: "x_visit",
    planedit: "x_plans", appr: "x_appr", deny: "x_appr", closeset: "x_close", closeoff: "x_close", handin: "x_cash",
    invstart: "x_inv", invscan: "x_inv", invdone: "x_inv", invcancel: "x_inv", invsur: "x_inv", phload: "x_photos", pocreate: "x_po", poall: "x_poe", poscan: "x_poe", porecv: "x_poe", podel: "x_poe",
  };
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-x]");
    if (!a) return;
    const [k, ...rest] = a.dataset.x.split(":"), arg = rest.join(":");
    const v = k === "go" ? arg : ACTROLE[k];
    if (v && ROLEOK[v] && !ROLEOK[v].includes(role())) return toast("Барои нақши шумо ин дастрас нест");
    const fn = ACT[k];
    if (fn) Promise.resolve(fn(arg)).catch(err => { console.error(err); toast("Хато: " + (err && err.message || err)); });
  });
  let qT = 0;
  document.addEventListener("input", e => {
    const t = e.target;
    if (t.id === "xq") { clearTimeout(qT); const pos = t.selectionStart; qT = setTimeout(() => { O.p.xq = t.value; O.L(); const n = $("#xq"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} } }, 250); }
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "xag") { O.p.xa = t.value; O.L(); return; }
    if (t.dataset && t.dataset.xr != null) {
      const uid = O.p.xa && agentsSync().some(a => a.uid === O.p.xa) ? O.p.xa : (agentsSync()[0] || {}).uid;
      if (!uid) return;
      const w = O.p.xw || weekday(today()), rt = routeOf(uid), days = Object.assign({}, rt.days || {});
      const set = new Set(days[w] || []);
      t.checked ? set.add(t.dataset.xr) : set.delete(t.dataset.xr);
      days[w] = [...set];
      xset("r_" + uid, { agent: uid, days });
      return;
    }
    if (t.dataset && t.dataset.xp != null) {
      const d = O.p.xd || today(), pk = xget("pk_" + d) || {}, done = Object.assign({}, pk.done || {});
      t.checked ? (done[t.dataset.xp] = 1) : delete done[t.dataset.xp];
      xset("pk_" + d, { date: d, done });
      return;
    }
    if (t.dataset && t.dataset.xi != null) {
      const iv = invGet(); if (!iv) return;
      t.value.trim() === "" ? delete iv.c[t.dataset.xi] : (iv.c[t.dataset.xi] = num(t.value));
      invPut(iv); O.L(); return;
    }
    if (t.dataset && t.dataset.xo != null) {
      const st = O.p.stack[O.p.stack.length - 1], o = xget(st.key); if (!o) return;
      const rec = Object.assign({}, o.rec || {});
      t.value.trim() === "" ? delete rec[t.dataset.xo] : (rec[t.dataset.xo] = num(t.value));
      xset(st.key, { rec }); O.L();
    }
  });

  let pendOrd = null;
  const blockMsg = d => toast("Давра то " + fmtD(d) + " баста шудааст. Ҳуҷҷатро тағйир додан мумкин нест.");
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-a]");
    if (!a) return;
    const o = a.dataset.a, n = a.dataset.id, cd = closeDate();
    const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); };
    if (cd) {
      if (o === "editdoc" || o === "deldoc") { const r = O.d.docs.find(x => x.id === n); if (r && r.date <= cd) { stop(); return blockMsg(cd); } }
      if (o === "savedoc" && O.l && O.l.t !== "ord" && O.l.date && O.l.date <= cd) { stop(); return blockMsg(cd); }
    }
    if (o === "ordship") { const r = O.d.ord.find(x => x.id === n); if (r && r.hold) { stop(); return toast("Дархост интизори тасдиқ аст — бор кардан мумкин нест"); } }
    if (o === "savedoc" && O.l && O.l.t === "ord" && !O.l.id) pendOrd = { pid: O.l.pid, t: Date.now() };
  }, true);
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-a]");
    if (!a || a.dataset.a !== "savedoc" || !pendOrd) return;
    const pe = pendOrd; pendOrd = null;
    setTimeout(() => {
      const o = O.d.ord.filter(x => x.pid === pe.pid && (x.ts || 0) >= pe.t - 2000).sort((x, y) => (y.ts || 0) - (x.ts || 0))[0];
      if (!o) return;
      if (is("sales", "agent", "sv")) {
        const why = holdReason(o.pid, o);
        if (why && o.st === "new" && !o.hold) { o.hold = why; O.z(); toast("Дархост интизори тасдиқ аст: " + why); O.L(); }
      }
      if (cs() && is("sales", "owner") && (curVisit === o.pid)) markVisit(o.pid, { res: "order", ord: o.id });
    }, 0);
  });

  const tick = () => { try { xStart(); } catch (e) {} };
  const wait = () => { if (!O.d) return setTimeout(wait, 200); tick(); setInterval(tick, 5000); };
  wait();
  window.OPTX = { X, RV, ACT, VIEWS, ROLEOK, ACTROLE, TOOLH, holdReason, agingOf, stockAt, xget, xset, live, members, agentsSync, item, btn, form, bar, two, cs, role, is, today, fmtD, num, money, usd, toUsd, planOf, factOf, monthKey, collected, redraw, esc, WD, weekday };
  const s2 = document.createElement("script"); s2.src = "ext2.js?v=1"; document.head.appendChild(s2);
})();
