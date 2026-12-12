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
  const WD = ["", "Du", "Se", "Cho", "Pa", "Ju", "Sh", "Ya"];
  const REASONS = ["Do‘kon yopiq", "Pul yo‘q", "Tovar hali bor", "Masʼul odam yo‘q", "Boshqa"];
  const item = (x, title, sub, right) =>
    `<button class="r" data-x="${x}"><span class="m"><div>${title}</div>${sub ? `<small>${sub}</small>` : ""}</span><span class="v ${right ? "" : "mut"}">${right || "›"}</span></button>`;
  const btn = (x, t, cls, extra) => `<button class="btn ${cls || ""}" data-x="${x}" ${extra || ""}>${t}</button>`;
  const bar = (fact, plan) => {
    const pc = plan > 0 ? Math.round((fact / plan) * 100) : 0;
    const w = Math.max(0, Math.min(100, pc));
    return `<div style="height:8px;border-radius:6px;background:#f1e6ed;overflow:hidden;margin:6px 0 2px"><div style="height:100%;width:${w}%;background:${pc >= 100 ? "#14894a" : "#e0357a"}"></div></div><small class="mut">${plan > 0 ? pc + "%" : "reja berilmagan"}</small>`;
  };
  const toast = t => O.U(t);
  const need = () => { if (!cs()) { toast("Bulutli baza kerak: Profil → Bulutli baza"); return false; } return true; };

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
    if (pt.blk) return "mijoz bloklangan";
    const lim = +pt.lim || 0;
    const debt = O.tt(O.ct(pid));
    const add = o ? toUsd(O.N(o), o.cur, o.rate) : 0;
    if (lim > 0 && debt + add > lim + 0.004) return "qarz limiti oshdi (" + usd(debt + add) + " bo‘ladi, limit " + usd(lim) + ")";
    const a = O.Et(pid, 1);
    if (a && a.over > 0) return "to‘lov muddati o‘tgan " + a.over + " kun";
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
    x_route: "Mening marshrutim", x_visit: "Tashrif", x_plan: "Mening rejam", x_hand: "Qo‘ldagi pul",
    x_team: "Bugungi jamoa", x_plans: "Rejalar va reyting", x_routes: "Agentlar marshruti", x_map: "Tashriflar xaritasi", x_appr: "Buyurtmalarni tasdiqlash",
    x_close: "Davrni yopish", x_cash: "Pul topshirish", x_aging: "Qarzlar muddati",
    x_photos: "Javon rasmlari",
    x_pick: "Yig‘ish varaqasi", x_inv: "Inventarizatsiya", x_po: "Taʼminotchilarga buyurtmalar", x_poe: "Taʼminotchiga buyurtma", x_recon: "Omborni kunlik solishtirish",
  };
  const RV = {};
  const TOOLH = [];

  const tools = () => {
    const c = cs();
    if (!c) return "";
    const r = role();
    const hold = O.d.ord.filter(o => o.st === "new" && o.hold).length;
    const L = [];
    if (r === "sales" || r === "owner") L.push(item("go:x_route", "Mening marshrutim", "Bugungi do‘konlar, tashrif belgisi, buyurtma"));
    if (r === "sales") L.push(item("go:x_plan", "Mening rejam", "Oylik reja va natija"));
    if (r === "sales" || r === "agent") L.push(item("go:x_hand", "Qo‘ldagi pul", "Yig‘ilgan va kassaga topshirilgan"));
    if (r === "sv" || r === "owner") {
      L.push(item("go:x_team", "Bugungi jamoa", "Har bir agent bo‘yicha tashriflar, buyurtmalar va to‘lovlar"));
      L.push(item("go:x_plans", "Rejalar va reyting", "Agentlarning oylik rejasi va bajarilishi"));
      L.push(item("go:x_routes", "Agentlar marshruti", "Qaysi do‘kon haftaning qaysi kunida"));
      L.push(item("go:x_map", "Tashriflar xaritasi", "Agentlar qayerda belgilangan"));
      L.push(item("go:x_photos", "Javon rasmlari", "Agentlar olgan javon rasmlari"));
    }
    if (r === "sv" || r === "acc" || r === "owner") L.push(item("go:x_appr", "Buyurtmalarni tasdiqlash", "Limitdan oshgan yoki muddati o‘tgan buyurtmalar", hold ? `<span class="db r">${hold}</span>` : ""));
    if (r === "acc" || r === "owner") {
      L.push(item("go:x_close", "Davrni yopish", closeDate() ? "Yopilgan sana: " + fmtD(closeDate()) : "O‘tgan sana bilan o‘zgartirishni taqiqlash"));
      L.push(item("go:x_cash", "Pul topshirish", "Agentlar yig‘gan va kassaga topshirgan"));
      L.push(item("go:x_aging", "Qarzlar muddati", "Xaridorlar qarzi muddatlar bo‘yicha"));
    }
    if (r === "wh" || r === "owner" || r === "acc") {
      L.push(item("go:x_pick", "Yig‘ish varaqasi", "Mashinaga yuklash uchun buyurtmadagi tovarlar"));
      L.push(item("go:x_po", "Taʼminotchilarga buyurtmalar", "Tovar buyurtmasi va qabuli"));
    }
    if (r === "wh" || r === "owner") {
      L.push(item("go:x_inv", "Inventarizatsiya", "Skaner bilan tovarni qayta sanash"));
      L.push(item("go:x_recon", "Omborni kunlik solishtirish", "Har bir tovar bo‘yicha sotuv va qoldiq"));
    }
    for (const h of TOOLH) { try { const x = h(r); if (x) L.push(...[].concat(x)); } catch (e) { console.error(e); } }
    if (!L.length) return "";
    let low = "";
    if (r === "wh") {
      const need = O.Rt().filter(x => x.need);
      if (need.length) low = `<div class="box sm"><p class="warn"><b>Tugayotgan tovarlar: ${need.length}</b></p><p class="note">${need.slice(0, 5).map(x => esc(x.p.n) + " — " + O.P(x.s)).join("; ")}${need.length > 5 ? "…" : ""}</p><div class="bts"><button class="btn sm" data-a="rep" data-k="ana">Ombor tahlili</button>${btn("go:x_po", "Buyurtma", "sm p")}</div></div>`;
    }
    return `${low}<h3>Asboblar: ${esc(O.X_RL[r] || "")}</h3><div class="list">${L.join("")}</div>`;
  };

  RV.x_route = () => {
    if (!cs()) return '<p class="empty">Bulutli baza kerak: Profil → Bulutli baza</p>';
    const c = cs(), d = O.p.xd || today(), w = weekday(d);
    const rt = routeOf(c.uid), plan = (rt.days && rt.days[w]) || [];
    const vs = visitsOn(d, c.uid);
    const vOf = pid => vs.filter(v => v.pid === pid).sort((a, b) => b.ts - a.ts)[0];
    const extra = [...new Set(vs.map(v => v.pid))].filter(pid => !plan.includes(pid));
    const row = pid => {
      const pt = O.E(pid);
      if (!pt) return "";
      const v = vOf(pid);
      const st = !v ? '<span class="mut">bormagan</span>' : v.res === "order" ? '<span class="db g">buyurtma</span>' : v.res === "no" ? `<span class="db o">${esc(v.reason || "buyurtmasiz")}</span>` : '<span class="db p">do‘konda</span>';
      const debt = O.tt(O.ct(pid));
      return `<button class="r" data-x="visit:${esc(pid)}"><span class="m"><div>${esc(pt.n)}</div><small>${esc(pt.adr || pt.ph || "")}${debt > 0.004 ? " · qarz " + usd(debt) : ""}</small></span><span class="v">${st}</span></button>`;
    };
    const done = plan.filter(pid => vOf(pid)).length;
    const q = (O.p.xq || "").trim().toLowerCase();
    const others = q ? O.d.parts.filter(pt => (pt.t === "c" || pt.t === "cs") && !plan.includes(pt.id) && (pt.n + " " + (pt.adr || "") + " " + (pt.ph || "")).toLowerCase().includes(q)).slice(0, 30) : [];
    return `<div class="bts">${btn("rday:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${WD[w]}, ${fmtD(d)}</b>${btn("rday:1", "›")}</div>
      <section class="hc vio"><small>Marshrut bo‘yicha tashriflar</small><div class="bigv">${done} / ${plan.length}</div><div class="bigv2">buyurtmalar: ${vs.filter(v => v.res === "order").length}</div></section>
      <div class="list">${plan.map(row).join("") || '<p class="empty">Bu kunga do‘konlar belgilanmagan. Marshrutni supervayzer yoki rahbar beradi.</p>'}</div>
      ${extra.length ? `<h3>Marshrutdan tashqari</h3><div class="list">${extra.map(row).join("")}</div>` : ""}
      <h3>Boshqa do‘konga tashrif</h3><div class="srch"><input id="xq" type="search" placeholder="Xaridorni qidirish" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${others.map(row).join("")}</div>`;
  };

  RV.x_visit = st => {
    const pid = st.pid, pt = O.E(pid), c = cs();
    if (!pt || !c) return '<p class="empty">Xaridor topilmadi</p>';
    const d = today();
    const v = visitsOn(d, c.uid).filter(x => x.pid === pid).sort((a, b) => b.ts - a.ts)[0];
    const bal = O.ct(pid), age = O.Et(pid, 1);
    const hist = O.d.ord.filter(o => o.pid === pid && o.st !== "cancel").sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 3);
    const sales = O.d.docs.filter(r => r.t === "sale" && r.pid === pid).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 3);
    const hr = holdReason(pid);
    const phs = live().filter(([k, x]) => k.startsWith("v_") && x.pid === pid && x.date === d).reduce((s, [, x]) => s + (x.ph || 0), 0);
    return `<div class="box"><p><b>${esc(pt.n)}</b><br><span class="note">${esc(pt.adr || "")}${pt.ph ? " · " + esc(pt.ph) : ""}</span></p>
      <p>Qarz: <b>${two({ UZS: Math.max(bal.UZS, 0), USD: Math.max(bal.USD, 0) })}</b>${age ? `<br><span class="note">eng eski qarz ${age.days} kun${age.over ? ", muddati o‘tgan " + age.over + " kun" : ""}</span>` : ""}${+pt.lim ? `<br><span class="note">limit ${usd(+pt.lim)}</span>` : ""}</p>
      ${hr ? `<p class="warn">Yangi buyurtma tasdiqlashga yuboriladi: ${esc(hr)}</p>` : ""}</div>
      <div class="box">${!v ? `<p>Bugun bu do‘konda hali belgilanmagansiz.</p>${btn("checkin:" + esc(pid), "📍 Men do‘kondaman", "p")}` :
        `<p>Belgi: <b>${new Date(v.ts).toTimeString().slice(0, 5)}</b>${v.lat ? ` · GPS ±${Math.round(v.acc || 0)} m` : " · GPSsiz"}${v.res === "order" ? " · <b>buyurtma</b>" : v.res === "no" ? " · buyurtmasiz: " + esc(v.reason || "") : ""}</p>`}
      <div class="bts" style="flex-wrap:wrap">${btn("neword:" + esc(pid), "+ Buyurtma", "p")}${hist.length ? btn("repeat:" + esc(pid), "Oldingi buyurtmani takrorlash") : ""}${btn("pay:" + esc(pid), "+ To‘lov")}${btn("noorder:" + esc(pid), "Buyurtmasiz")}${btn("photo:" + esc(pid), "📷 Javon rasmi" + (phs ? " (" + phs + ")" : ""))}</div></div>
      <h3>Oxirgi buyurtmalar</h3><div class="list">${hist.map(o => `<button class="r" data-a="openord" data-id="${esc(o.id)}"><span class="m"><div>№${o.no} · ${fmtD(o.date)}</div><small>${o.lines.length} pozitsiya</small></span><span class="v">${money(O.N(o), o.cur)}</span></button>`).join("") || '<p class="empty">Hali buyurtma bo‘lmagan</p>'}</div>
      <h3>Oxirgi yuklab berishlar</h3><div class="list">${sales.map(r => `<button class="r" data-a="opendoc" data-id="${esc(r.id)}"><span class="m"><div>№${r.no} · ${fmtD(r.date)}</div><small>${r.lines.length} pozitsiya</small></span><span class="v">${money(O.N(r), r.cur)}</span></button>`).join("") || '<p class="empty">Hali yuklab berilmagan</p>'}</div>`;
  };

  const planCard = (name, uid, m) => {
    const pl = planOf(uid, m), f = factOf(name, m);
    return `<div class="box"><p><b>Buyurtmalar summasi</b> · ${usd(f.sum)} dan ${usd(+pl.sum || 0)}</p>${bar(f.sum, +pl.sum || 0)}
      <p style="margin-top:10px"><b>Buyurtma bergan do‘konlar</b> · ${f.outlets} dan ${+pl.outlets || 0}</p>${bar(f.outlets, +pl.outlets || 0)}
      <p style="margin-top:10px"><b>Yig‘ilgan pul</b> · ${usd(f.cash)} dan ${usd(+pl.cash || 0)}</p>${bar(f.cash, +pl.cash || 0)}</div>`;
  };
  RV.x_plan = () => {
    const c = cs();
    if (!c) return "";
    const m = monthKey(today());
    return `<p class="note">Oy: ${m}. Summalar hujjat kursi bo‘yicha dollarda.</p>${planCard(c.name, c.uid, m)}`;
  };
  RV.x_hand = () => {
    const c = cs();
    if (!c) return "";
    const col = collected(c.name), hd = handed(c.name), on = { UZS: col.UZS - hd.UZS, USD: col.USD - hd.USD };
    return `<section class="hc vio"><small>Hozir qo‘lda</small><div class="bigv">${money(on.UZS, "UZS")}</div><div class="bigv2">${money(on.USD, "USD")}</div></section>
      <div class="box"><p>Jami yig‘ilgan: <b>${two(col)}</b></p><p>Kassaga topshirilgan: <b>${two(hd)}</b></p><p class="note">Pul topshirishni buxgalter yoki rahbar belgilaydi.</p></div>`;
  };

  const needMembers = () => { if (!X.mem) { members().then(() => redraw()); return true; } return false; };
  RV.x_team = () => {
    if (needMembers()) return '<p class="empty">Xodimlar yuklanmoqda…</p>';
    const d = today(), w = weekday(d), ags = agentsSync();
    if (!ags.length) return '<p class="empty">Hozircha agentlar yo‘q. «agent» rolini bering: Profil → Bulutli baza.</p>';
    return `<p class="note">${WD[w]}, ${fmtD(d)}</p><div class="list">${ags.map(a => {
      const plan = ((routeOf(a.uid).days || {})[w] || []).length;
      const vs = visitsOn(d, a.uid).sort((x, y) => y.ts - x.ts);
      const ords = O.d.ord.filter(o => o.ag === a.name && o.st !== "cancel" && new Date(o.ts || 0).toISOString().slice(0, 10) === d);
      const pay = O.d.docs.filter(r => r.t === "pin" && r.ag === a.name && r.date === d);
      const last = vs[0];
      const ps = O.E(last && last.pid);
      return `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(a.name)}</b><span class="note">${esc(O.X_RL[a.role] || "")}</span></div>
        <small>Tashriflar: <b>${new Set(vs.map(v => v.pid)).size}</b> dan ${plan} · buyurtma ${ords.length} sana: ${usd(ords.reduce((s, o) => s + toUsd(O.N(o), o.cur, o.rate), 0))} · to‘lov ${pay.length} sana: ${usd(pay.reduce((s, r) => s + toUsd(+r.amt || 0, r.cur, r.rate), 0))}</small><br>
        <small class="mut">${last ? "Oxirgi belgi " + new Date(last.ts).toTimeString().slice(0, 5) + (ps ? " · " + esc(ps.n) : "") : "Bugun belgilanmagan"}</small></div>`;
    }).join("")}</div><div class="bts">${btn("go:x_map", "Tashriflar xaritasi")}</div>`;
  };
  RV.x_plans = () => {
    if (needMembers()) return '<p class="empty">Xodimlar yuklanmoqda…</p>';
    const m = O.p.xm || monthKey(today()), ags = agentsSync();
    const rows = ags.map(a => { const pl = planOf(a.uid, m), f = factOf(a.name, m); return { a, pl, f, pc: +pl.sum > 0 ? f.sum / +pl.sum : 0 }; }).sort((x, y) => y.pc - x.pc || y.f.sum - x.f.sum);
    return `<div class="bts">${btn("pmon:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${m}</b>${btn("pmon:1", "›")}</div>
      <div class="list">${rows.map((x, i) => `<button class="r" style="display:block;text-align:left" data-x="planedit:${esc(x.a.uid)}"><div style="display:flex;justify-content:space-between"><b>${i + 1}. ${esc(x.a.name)}</b><span>${usd(x.f.sum)} / ${usd(+x.pl.sum || 0)}</span></div>${bar(x.f.sum, +x.pl.sum || 0)}
        <small class="mut"> · do‘konlar ${x.f.outlets}/${+x.pl.outlets || 0} · yig‘ildi ${usd(x.f.cash)}/${usd(+x.pl.cash || 0)}</small></button>`).join("") || '<p class="empty">Hozircha agentlar yo‘q</p>'}</div>
      <p class="note">Reja berish uchun agentni bosing. Summalar dollarda.</p>`;
  };
  RV.x_routes = () => {
    if (needMembers()) return '<p class="empty">Xodimlar yuklanmoqda…</p>';
    const ags = agentsSync();
    if (!ags.length) return '<p class="empty">Hozircha agentlar yo‘q</p>';
    const uid = O.p.xa && ags.some(a => a.uid === O.p.xa) ? O.p.xa : ags[0].uid;
    const w = O.p.xw || weekday(today());
    const rt = routeOf(uid), sel = new Set((rt.days && rt.days[w]) || []);
    const q = (O.p.xq || "").trim().toLowerCase();
    const cust = O.d.parts.filter(pt => (pt.t === "c" || pt.t === "cs") && (!q || (pt.n + " " + (pt.adr || "")).toLowerCase().includes(q))).sort((a, b) => (sel.has(b.id) - sel.has(a.id)) || a.n.localeCompare(b.n));
    return `<label>Agent</label><select id="xag">${ags.map(a => `<option value="${esc(a.uid)}"${a.uid === uid ? " selected" : ""}>${esc(a.name)}</option>`).join("")}</select>
      <div class="tabs" style="margin-top:8px">${[1, 2, 3, 4, 5, 6, 7].map(i => `<button class="${i === w ? "on" : ""}" data-x="rw:${i}">${WD[i]} (${((rt.days || {})[i] || []).length})</button>`).join("")}</div>
      <div class="srch"><input id="xq" type="search" placeholder="Xaridorni qidirish" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${cust.slice(0, 300).map(pt => `<label class="r" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-xr="${esc(pt.id)}"${sel.has(pt.id) ? " checked" : ""} style="width:auto"><span class="m"><div>${esc(pt.n)}</div><small>${esc(pt.adr || "")}</small></span></label>`).join("")}</div>
      <p class="note">Agent shu kuni boradigan do‘konlarni belgilang. Darhol saqlanadi.</p>`;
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
    if (lst) lst.innerHTML = names.map((n, i) => `<div class="r"><span class="m"><div><span style="color:${COLORS[i % COLORS.length]}">●</span> ${esc(n)}</div><small>belgilar: ${vs.filter(v => v.name === n).length}</small></span></div>`).join("") || '<p class="empty">Bu kuni GPS belgilari yo‘q</p>';
    try { await loadLeaflet(); } catch (e) { el.innerHTML = '<p class="empty">Xarita yuklanmadi. Internetni tekshiring.</p>'; return; }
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
          .bindPopup(`<b>${esc(n)}</b> · ${j + 1}<br>${esc(pt ? pt.n : "")}<br>${new Date(v.ts).toTimeString().slice(0, 5)} · ${v.res === "order" ? "buyurtma" : v.res === "no" ? esc(v.reason || "buyurtmasiz") : "do‘konda"}`);
        pts.push([v.lat, v.lng]);
      });
    });
    if (pts.length) map.fitBounds(pts, { padding: [30, 30], maxZoom: 16 }); else map.setView([41.31, 69.28], 11);
  };
  RV.x_appr = () => {
    const L2 = O.d.ord.filter(o => o.st === "new" && o.hold).sort((a, b) => (a.ts || 0) - (b.ts || 0));
    return `<div class="list">${L2.map(o => { const pt = O.E(o.pid); return `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(pt ? pt.n : "")}</b><span>${money(O.N(o), o.cur)}</span></div>
      <small>Buyurtma №${o.no} · ${fmtD(o.date)}${o.ag ? " · " + esc(o.ag) : ""}</small><br><small class="warn">${esc(o.hold || holdReason(o.pid, o) || "")}</small>
      <div class="bts" style="margin-top:6px"><button class="btn sm" data-a="openord" data-id="${esc(o.id)}">Ochish</button>${btn("appr:" + esc(o.id), "Tasdiqlash", "sm p")}${btn("deny:" + esc(o.id), "Rad etish", "sm d")}</div></div>`; }).join("") || '<p class="empty">Tasdiqlashni kutayotgan buyurtma yo‘q</p>'}</div>
      <p class="note">Mijoz bloklangan, qarz limiti oshgan yoki to‘lov muddati o‘tgan bo‘lsa, agent buyurtmasi tasdiqlashga yuboriladi. Tasdiqlanmaguncha uni yuklab berib bo‘lmaydi.</p>`;
  };

  const PH = { date: "", list: null, busy: false };
  RV.x_photos = () => {
    const d = O.p.xd || today();
    if (PH.date !== d) { PH.date = d; PH.list = null; }
    if (!PH.list && !PH.busy) ACT.phload();
    const L2 = PH.list || [];
    return `<div class="bts">${btn("rday:-1", "‹")}<b style="flex:1;text-align:center;align-self:center">${fmtD(d)}</b>${btn("rday:1", "›")}</div>
      ${!PH.list ? '<p class="empty">Rasmlar yuklanmoqda…</p>' : L2.length ? L2.map(x => { const pt = O.E(x.pid); return `<div class="box sm"><p><b>${esc(pt ? pt.n : "")}</b><br><span class="note">${esc(x.name || "")} · ${new Date(x.ts).toTimeString().slice(0, 5)}</span></p><img src="${x.b}" alt="" style="width:100%;border-radius:10px;margin-top:6px"></div>`; }).join("") : '<p class="empty">Bu kuni rasm olinmagan</p>'}`;
  };

  RV.x_close = () => {
    const c = xget("close");
    return `<div class="box"><p>${c && c.date ? `Davr yopilgan sana: <b>${fmtD(c.date)}</b> (shu kun ham).` : "Davr yopilmagan: istalgan sanadagi hujjatni o‘zgartirish mumkin."}</p>
      <p class="note">Shu kungacha (shu kun ham) sanali hujjatlarni yaratish, o‘zgartirish yoki o‘chirish mumkin emas — dasturda ham, bulutda ham. Eski hujjatni tuzatish uchun yopish sanasini orqaga suring.</p>
      <label>Davrni shu sanagacha yopish</label><input id="xcd" type="date" value="${c && c.date ? c.date : O.Y(today(), -1)}">
      <div class="bts">${btn("closeset", "Davrni yopish", "p")}${c && c.date ? btn("closeoff", "Hammasini ochish", "d") : ""}</div></div>`;
  };
  RV.x_cash = () => {
    if (needMembers()) return '<p class="empty">Xodimlar yuklanmoqda…</p>';
    const names = [...new Set([...agentsSync().map(a => a.name), ...O.d.docs.filter(r => r.ag && (r.t === "pin" || r.t === "sale")).map(r => r.ag)])].filter(Boolean).sort();
    const hist = live().filter(([k]) => k.startsWith("h_")).map(([, v]) => v).sort((a, b) => (b.ts || 0) - (a.ts || 0)).slice(0, 30);
    return `<div class="list">${names.map(n => { const c = collected(n), h = handed(n), on = { UZS: c.UZS - h.UZS, USD: c.USD - h.USD }; return `<div class="r" style="display:block"><div style="display:flex;justify-content:space-between"><b>${esc(n)}</b><span class="${on.UZS > 0.5 || on.USD > 0.005 ? "warn" : ""}">qo‘lda: ${two(on)}</span></div>
      <small class="mut">yig‘ildi ${two(c)} · topshirilgan ${two(h)}</small><div class="bts" style="margin-top:6px">${btn("handin:" + esc(n), "Pulni qabul qilish", "sm p")}</div></div>`; }).join("") || '<p class="empty">Hozircha agent va yetkazib beruvchilar yo‘q</p>'}</div>
      <h3>Oxirgi topshirishlar</h3><div class="list">${hist.map(v => `<div class="r"><span class="m"><div>${esc(v.name)}</div><small>${fmtD(v.date)}${v.note ? " · " + esc(v.note) : ""}</small></span><span class="v">${two({ UZS: +v.UZS || 0, USD: +v.USD || 0 })}</span></div>`).join("") || '<p class="empty">Hozircha hech narsa topshirilmagan</p>'}</div>`;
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
    const L2 = agingOf(), H = ["7 kungacha", "8–14", "15–30", "30 dan ko‘p"];
    const tot = { UZS: [0, 0, 0, 0], USD: [0, 0, 0, 0] };
    for (const x of L2) for (const c of ["UZS", "USD"]) x[c].forEach((v, i) => (tot[c][i] += v));
    const cell = (x, i) => `${x.UZS[i] > 0.5 ? money(x.UZS[i], "UZS") : ""}${x.UZS[i] > 0.5 && x.USD[i] > 0.005 ? "<br>" : ""}${x.USD[i] > 0.005 ? money(x.USD[i], "USD") : ""}${x.UZS[i] <= 0.5 && x.USD[i] <= 0.005 ? '<span class="mut">—</span>' : ""}`;
    return `<p class="note">Har bir xaridor qarzi muddati bo‘yicha bo‘lingan: to‘lovlar eng eski yuklab berishlarni yopadi.</p>
      <div style="overflow-x:auto"><table class="rt"><tr><th>Xaridor</th>${H.map(h => `<th>${h}</th>`).join("")}</tr>
      <tr><td><b>Jami</b></td>${H.map((_, i) => `<td><b>${cell(tot, i)}</b></td>`).join("")}</tr>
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
      <p class="note">Yuklab berishga buyurtmalar: ${ords.length}${hold ? ` · yana ${hold} tasdiqlashni kutmoqda` : ""}. Yig‘ildi: ${ords.filter(o => done[o.id]).length}.</p>
      <div style="overflow-x:auto"><table class="rt"><tr><th>Tovar</th><th>Yig‘ish</th><th>Omborda</th></tr>${prods.map(x => `<tr class="${x.q > x.s ? "neg" : ""}"><td>${esc(x.p.n)}</td><td><b>${O.P(x.q)}</b> ${esc(x.p.u || "")}</td><td>${O.P(x.s)}</td></tr>`).join("") || '<tr><td colspan="3" class="mut">Bu sanaga buyurtma yo‘q</td></tr>'}</table></div>
      ${prods.some(x => x.q > x.s) ? '<p class="warn">Qizil — omborda tovar buyurtmalardagidan kam.</p>' : ""}
      <h3>Buyurtmalar</h3><div class="list">${ords.map(o => { const pt = O.E(o.pid); return `<label class="r" style="display:flex;gap:10px;align-items:center"><input type="checkbox" data-xp="${esc(o.id)}"${done[o.id] ? " checked" : ""} style="width:auto"><span class="m"><div>№${o.no} · ${esc(pt ? pt.n : "")}</div><small>${o.lines.length} pozitsiya${o.ag ? " · " + esc(o.ag) : ""}</small></span><span class="v">${money(O.N(o), o.cur)}</span></label>`; }).join("")}</div>
      <div class="bts">${btn("pickprint", "Yig‘ish varaqasini chop etish")}</div>`;
  };
  const INV = "optom_inv";
  const invGet = () => { try { return JSON.parse(localStorage.getItem(INV) || "null"); } catch (e) { return null; } };
  const invPut = v => { try { v ? localStorage.setItem(INV, JSON.stringify(v)) : localStorage.removeItem(INV); } catch (e) {} };
  RV.x_inv = () => {
    const iv = invGet();
    if (iv && iv.sur) return `<div class="box"><p>Kamomad rasmiylashtirildi. Ortiqchani kirim qilish qoldi: <b>${iv.sur.length}</b> pozitsiya</p><p class="note">${iv.sur.slice(0, 8).map(x => esc((O.J(x.p) || {}).n || "") + " +" + O.P(x.q)).join("; ")}</p><div class="bts">${btn("invsur", "Ortiqchani kirim qilish", "p")}${btn("invcancel", "Rasmiylashtirmaslik", "d")}</div></div>`;
    if (!iv) return `<div class="box"><p>Inventarizatsiya: ombordagi tovarni qayta sanang. Har bir dona shtrixkodini skanerlang yoki sonini qo‘lda kiriting. Oxirida dastur kamomadni hisobdan chiqaradi va ortiqchani kirim qiladi.</p><div class="bts">${btn("invstart", "Inventarizatsiyani boshlash", "p")}</div></div>`;
    const stc = O.O().st, q = (O.p.xq || "").trim().toLowerCase();
    const L2 = O.d.prods.filter(p => !q || (p.n + " " + (p.code || "") + " " + (p.g || "")).toLowerCase().includes(q)).sort((a, b) => (iv.c[b.id] != null) - (iv.c[a.id] != null) || (a.g || "").localeCompare(b.g || "") || a.n.localeCompare(b.n));
    const counted = Object.keys(iv.c).length, diff = Object.keys(iv.c).filter(id => Math.abs((iv.c[id] || 0) - (stc[id] || 0)) > 1e-9).length;
    return `<div class="box sm"><p>Boshlangan ${fmtD(iv.date)} · sanalgan pozitsiyalar: <b>${counted}</b> · farqlar: <b>${diff}</b></p><div class="bts">${btn("invscan", "▥ Skanerlash", "p")}${btn("invdone", "Yakunlash")}${btn("invcancel", "Bekor qilish", "d")}</div></div>
      <div class="srch"><input id="xq" type="search" placeholder="Tovarni qidirish" value="${esc(O.p.xq || "")}"></div>
      <div class="list">${L2.slice(0, 300).map(p => { const s = stc[p.id] || 0, c = iv.c[p.id]; const df = c == null ? 0 : c - s; return `<div class="r"><span class="m"><div>${esc(p.n)}</div><small>hisob bo‘yicha ${O.P(s)} ${esc(p.u || "")}${c != null && Math.abs(df) > 1e-9 ? ` · <b class="${df < 0 ? "neg" : "pos"}">${df > 0 ? "+" : ""}${O.P(df)}</b>` : ""}</small></span><span class="v"><input data-xi="${esc(p.id)}" inputmode="decimal" placeholder="amalda" value="${c == null ? "" : c}" style="width:80px;text-align:right"></span></div>`; }).join("")}</div>`;
  };
  RV.x_po = () => {
    const pos = live().filter(([k]) => k.startsWith("po_")).map(([k, v]) => Object.assign({ key: k }, v)).sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const need = O.Rt().filter(x => x.need && x.sup);
    const bySup = {};
    for (const x of need) (bySup[x.sup] = bySup[x.sup] || []).push(x);
    return `${Object.keys(bySup).length ? `<h3>Buyurtma taklifi</h3><div class="list">${Object.entries(bySup).map(([sid, L2]) => { const s = O.E(sid); return item("pocreate:" + sid, esc(s ? s.n : "Taʼminotchi"), L2.length + " tovar tugayapti", "+ Buyurtma"); }).join("")}</div>` : ""}
      <div class="bts">${btn("pocreate:", "+ Taʼminotchiga yangi buyurtma", "p")}</div>
      <h3>Buyurtmalar</h3><div class="list">${pos.map(o => { const s = O.E(o.sid); return item("poopen:" + o.key, `${esc(s ? s.n : "")} · ${fmtD(o.date)}`, `${(o.lines || []).length} pozitsiya · ${o.st === "done" ? "qabul qilindi" : "yetkazib berishni kutyapmiz"}`, o.st === "done" ? '<span class="db g">qabul qilindi</span>' : '<span class="db o">ochiq</span>'); }).join("") || '<p class="empty">Hozircha buyurtma yo‘q</p>'}</div>`;
  };
  RV.x_poe = st => {
    const o = st.key ? xget(st.key) : null;
    if (!o) return '<p class="empty">Buyurtma topilmadi</p>';
    const s = O.E(o.sid), rec = o.rec || {};
    const open = o.st !== "done";
    return `<div class="box"><p><b>${esc(s ? s.n : "")}</b> · buyurtma sanasi ${fmtD(o.date)}</p><p class="note">${open ? "Tovar kelganda, olingan sonini yozing (yoki skanerlang) va «Kirim qilish» tugmasini bosing." : "Buyurtma qabul qilindi " + fmtD(o.done || "")}</p></div>
      <div class="list">${(o.lines || []).map((ln, i) => { const p = O.J(ln.p); const r = rec[ln.p]; const df = r == null ? 0 : r - ln.q; return `<div class="r"><span class="m"><div>${esc(p ? p.n : "—")}</div><small>buyurtma qilingan ${O.P(ln.q)} ${esc(p && p.u || "")}${r != null && Math.abs(df) > 1e-9 ? ` · <b class="${df < 0 ? "neg" : "pos"}">${df > 0 ? "+" : ""}${O.P(df)}</b>` : ""}</small></span><span class="v">${open ? `<input data-xo="${esc(ln.p)}" inputmode="decimal" placeholder="keldi" value="${r == null ? "" : r}" style="width:80px;text-align:right">` : O.P(r == null ? 0 : r)}</span></div>`; }).join("")}</div>
      ${open ? `<div class="bts">${btn("poscan", "▥ Skanerlash")}${btn("poall", "Hammasi keldi")}${btn("porecv", "Kirim qilish", "p")}${btn("podel", "Buyurtmani o‘chirish", "d")}</div>` : ""}
      ${open ? "" : `<p class="note">${(o.lines || []).filter(ln => Math.abs((rec[ln.p] || 0) - ln.q) > 1e-9).length} poz. farq bilan.</p>`}`;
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
      <div class="box sm"><p>Harakatdagi tovarlar: <b>${rows.length}</b> · minusga ketgan: <b class="${neg ? "neg" : ""}">${neg}</b> · buyurtmadan kam yuklangan: <b>${short}</b></p><p class="note">Oxiridagi qoldiq = boshi + kirim + qaytarish − sotuv − hisobdan chiqarish. Minus — hisobdagidan ko‘p sotilgan degani: kirimni tekshiring yoki tovarni qayta sanang.</p></div>
      <div style="overflow-x:auto"><table class="rt"><tr><th>Tovar</th><th>Boshi</th><th>Kirim</th><th>Sotildi</th><th>Buyurtmalar</th><th>Hisobdan chiqarilgan</th><th>Oxiri</th></tr>
      ${rows.map(x => `<tr class="${x.e < -1e-9 ? "neg" : ""}"><td>${esc(x.p.n)}</td><td>${O.P(x.b)}</td><td>${O.P(x.m.in + x.m.ret)}</td><td>${O.P(x.m.sale)}</td><td class="${x.o - x.m.sale > 1e-9 ? "warn" : ""}">${O.P(x.o)}</td><td>${O.P(x.m.off)}</td><td><b>${O.P(x.e)}</b></td></tr>`).join("") || '<tr><td colspan="7" class="mut">Bu kuni tovar harakati bo‘lmagan</td></tr>'}</table></div>
      <div class="bts">${btn("go:x_inv", "Tovarni qayta sanash")}</div>`;
  };

  for (const k in VIEWS) O.V[k] = st => { try { return RV[k](st || {}); } catch (e) { console.error(e); return '<p class="empty">Xato: ' + esc(e.message) + "</p>"; } };
  O.X_agWrap();
  const prevStats = O.V.stats;
  O.V.stats = function () { let t = ""; try { t = tools(); } catch (e) { console.error(e); } return t + prevStats.apply(this, arguments); };
  const prevOrdv = O.V.ordv;
  if (prevOrdv) O.V.ordv = function (st) {
    const o = O.d.ord.find(x => x.id === st.id);
    let top = "";
    if (o && o.st === "new" && o.hold) top = `<div class="box sm"><p class="warn"><b>Tasdiqlashni kutmoqda:</b> ${esc(o.hold)}</p>${is("sv", "acc", "owner") ? `<div class="bts">${btn("appr:" + esc(o.id), "Tasdiqlash", "sm p")}${btn("deny:" + esc(o.id), "Rad etish", "sm d")}</div>` : '<p class="note">Rahbar, supervayzer yoki buxgalter tasdiqlagandan keyin yuklab berish mumkin.</p>'}</div>`;
    else if (o && o.ok) top = `<p class="note">Tasdiqladi: ${esc(o.ok)}</p>`;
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
  const form = (title, html, cb) => { FORM = cb; O.Mt(title, html, `<button class="btn" data-a="close">Bekor qilish</button><button class="btn p" data-x="formok">Saqlash</button>`); };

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
  const printHtml = html => { const p = $("#prt"); if (!p) return; p.innerHTML = html; try { window.print(); } catch (e) { toast("Bu yerda chop etib bo‘lmaydi"); } };

  const ACT = {
    go: v => { if (!need()) return; O.p.xd = ""; O.p.xq = ""; O.et(v, {}); },
    visit: pid => { curVisit = pid; O.et("x_visit", { pid }); },
    rday: n => shiftDay(+n),
    pmon: n => shiftMonth(+n),
    rw: n => { O.p.xw = +n; O.L(); },
    checkin: async pid => {
      toast("Joylashuv aniqlanmoqda…");
      const g = await geo();
      await markVisit(pid, Object.assign({ res: "" }, g || {}));
      toast(g ? "Belgilandi: siz do‘kondasiz" : "GPSsiz belgilandi: joylashuvga ruxsat bering");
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
      toast("Oldingi buyurtma nusxalandi — sonini tekshiring");
    },
    pay: pid => O.ga("pin", { pid }),
    noorder: pid => {
      form("Buyurtmasiz", `<label>Sabab</label><select id="xrs">${REASONS.map(r => `<option>${r}</option>`).join("")}</select><label>Izoh</label><input id="xrc">`, async () => {
        const rs = $("#xrs").value, cm = $("#xrc").value.trim();
        await markVisit(pid, { res: "no", reason: rs + (cm ? ": " + cm : "") });
        O.at(); toast("Buyurtmasiz tashrif belgilandi"); O.L();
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
          toast("Rasm saqlandi"); O.L();
        } catch (e) { toast("Rasmni saqlab bo‘lmadi: " + (e && (e.code || e.message) || e)); }
      };
      inp.click();
    },
    planedit: uid => {
      const m = O.p.xm || monthKey(today()), pl = planOf(uid, m), a = agentsSync().find(x => x.uid === uid);
      form("Reja: " + (a ? a.name : "") + " · " + m, `<label>Buyurtmalar summasi, $</label><input id="xp1" inputmode="decimal" value="${+pl.sum || ""}"><label>Buyurtma bergan do‘konlar</label><input id="xp2" inputmode="numeric" value="${+pl.outlets || ""}"><label>Yig‘iladigan pul, $</label><input id="xp3" inputmode="decimal" value="${+pl.cash || ""}">`, async () => {
        await xset("pl_" + m + "_" + uid, { agent: uid, month: m, sum: num($("#xp1").value), outlets: Math.round(num($("#xp2").value)), cash: num($("#xp3").value) });
        O.at(); toast("Reja saqlandi"); O.L();
      });
    },
    appr: async id => { const o = O.d.ord.find(x => x.id === id); if (!o) return; delete o.hold; o.ok = (cs() && cs().name) || ""; O.z(); toast("Buyurtma tasdiqlandi"); O.L(); },
    deny: async id => { const o = O.d.ord.find(x => x.id === id); if (!o) return; if (!(await O.ut("Buyurtmani rad etasizmi? U bekor qilinadi.", "Rad etish"))) return; o.st = "cancel"; delete o.hold; O.z(); toast("Buyurtma rad etildi"); O.L(); },
    closeset: async () => {
      const v = $("#xcd").value;
      if (!v) return toast("Sanani tanlang");
      if (v >= today() && !(await O.ut("Davr bugun yoki keyingi sanagacha yopilsinmi? Bugungi hujjatlarni ham o‘zgartirib bo‘lmaydi.", "Yopish"))) return;
      await xset("close", { date: v, dn: dn(v) }); toast("Davr yopilgan sana: " + fmtD(v)); O.L();
    },
    closeoff: async () => { if (!(await O.ut("Barcha davrlar ochilsinmi? Eski hujjatlarni yana o‘zgartirish mumkin bo‘ladi.", "Ochish"))) return; await xset("close", { date: "", dn: -1 }); toast("Davr ochildi"); O.L(); },
    handin: name => {
      const c = collected(name), h = handed(name);
      form("Pulni qabul qilish: " + name, `<p class="note">Qo‘lda: ${two({ UZS: c.UZS - h.UZS, USD: c.USD - h.USD })}</p><label>So‘m</label><input id="xh1" inputmode="decimal" value="${Math.max(0, Math.round(c.UZS - h.UZS)) || ""}"><label>$</label><input id="xh2" inputmode="decimal" value="${Math.max(0, Math.round((c.USD - h.USD) * 100) / 100) || ""}"><label>Izoh</label><input id="xh3">`, async () => {
        const a = num($("#xh1").value), b = num($("#xh2").value);
        if (!(a > 0 || b > 0)) return toast("Summani kiriting");
        const id = "h_" + Date.now().toString(36);
        await xset(id, { name, UZS: a, USD: b, date: today(), ts: Date.now(), note: $("#xh3").value.trim() });
        O.at(); toast("Qabul qilindi"); O.L();
      });
    },
    pickprint: () => {
      const d = O.p.xd || today(), ords = O.d.ord.filter(o => o.st === "new" && !o.hold && o.date === d), sum = {};
      for (const o of ords) for (const ln of o.lines) sum[ln.p] = (sum[ln.p] || 0) + (+ln.q || 0);
      printHtml(`<h2>Yig‘ish varaqasi, sana: ${fmtD(d)}</h2><p>Buyurtmalar: ${ords.length}</p><table><tr><th>№</th><th>Tovar</th><th>Soni</th><th>Yig‘ildi</th></tr>${Object.keys(sum).map((id, i) => { const p = O.J(id); return `<tr><td>${i + 1}</td><td>${esc(p ? p.n : "")}</td><td>${O.P(sum[id])} ${esc(p && p.u || "")}</td><td></td></tr>`; }).join("")}</table><h3>Buyurtmalar</h3><table>${ords.map(o => { const pt = O.E(o.pid); return `<tr><td>№${o.no}</td><td>${esc(pt ? pt.n : "")}</td><td>${o.lines.length} pozitsiya</td><td>${money(O.N(o), o.cur)}</td></tr>`; }).join("")}</table>`);
    },
    invstart: () => { invPut({ date: today(), c: {} }); O.L(); },
    invcancel: async () => { if (await O.ut("Inventarizatsiya bekor qilinsinmi? Sanoq o‘chiriladi.", "Bekor qilish")) { invPut(null); O.L(); } },
    invscan: () => {
      O.pe("Inventarizatsiya", code => {
        const p = O.$t(code);
        if (!p) return { ok: false, msg: "tovarlar ro‘yxatida yo‘q" };
        const iv = invGet(); iv.c[p.id] = (iv.c[p.id] || 0) + 1; invPut(iv);
        return { ok: true, msg: p.n + " · sanaldi " + O.P(iv.c[p.id]) };
      });
    },
    invdone: async () => {
      const iv = invGet(), stc = O.O().st;
      const diff = Object.keys(iv.c).filter(id => O.J(id)).map(id => ({ p: id, q: Math.round(((stc[id] || 0) - iv.c[id]) * 1000) / 1000 })).filter(x => Math.abs(x.q) > 1e-9);
      const sh = diff.filter(x => x.q > 0), ex = diff.filter(x => x.q < 0).map(x => ({ p: x.p, q: -x.q }));
      if (!diff.length) { if (await O.ut("Farq yo‘q. Inventarizatsiya yakunlansinmi?", "Yakunlash")) { invPut(null); toast("Inventarizatsiya yakunlandi"); O.L(); } return; }
      if (!(await O.ut(`Kamomad: ${sh.length} poz., ortiqcha: ${ex.length} poz. Hujjatlar rasmiylashtirilsinmi?`, "Rasmiylashtirish"))) return;
      const c = cs();
      if (c) xset("inv_" + Date.now().toString(36), { date: iv.date, n: Object.keys(iv.c).length, short: sh.length, extra: ex.length, ts: Date.now() });
      if (ex.length) invPut({ date: iv.date, c: {}, sur: ex }); else invPut(null);
      if (sh.length) {
        O.ga("off", { note: "Inventarizatsiya bo‘yicha kamomad " + fmtD(iv.date) });
        O.l.lines = sh.map(x => ({ p: x.p, q: x.q, pr: 0 }));
        O.Re(false);
        toast(ex.length ? "Hisobdan chiqarishni saqlang, keyin ortiqchani rasmiylashtiring" : "Hisobdan chiqarishni tekshiring va saqlang");
      } else ACT.invsur();
    },
    invsur: () => {
      const iv = invGet();
      if (!iv || !iv.sur) return;
      O.ga("purch", { note: "Inventarizatsiya bo‘yicha ortiqcha " + fmtD(iv.date) });
      O.l.lines = iv.sur.map(x => ({ p: x.p, q: x.q, pr: O.Bt(O.J(x.p), "purch", O.l.cur, +O.l.rate || O.A()) }));
      O.Re(false);
      invPut(null);
      toast("Taʼminotchini (yoki o‘z firmangizni) tanlang va ortiqcha kirimini saqlang");
    },
    pocreate: sid => {
      const sup = O.d.parts.filter(pt => pt.t === "s" || pt.t === "cs").sort((a, b) => a.n.localeCompare(b.n));
      if (!sup.length) return toast("Avval taʼminotchi qo‘shing");
      form("Taʼminotchiga buyurtma", `<label>Taʼminotchi</label><select id="xps">${sup.map(s => `<option value="${esc(s.id)}"${s.id === sid ? " selected" : ""}>${esc(s.n)}</option>`).join("")}</select><p class="note">Bu taʼminotchidagi tugayotgan tovarlar o‘zi qo‘shiladi. Sonini buyurtmada o‘zgartirish mumkin.</p>`, async () => {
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
      O.pe("Tovar qabuli", code => {
        const p = O.$t(code), o = xget(st.key);
        if (!p) return { ok: false, msg: "tovarlar ro‘yxatida yo‘q" };
        const rec = Object.assign({}, o.rec || {}); rec[p.id] = (rec[p.id] || 0) + 1;
        if (!o.lines.some(ln => ln.p === p.id)) o.lines.push({ p: p.id, q: 0 });
        xset(st.key, { rec, lines: o.lines });
        return { ok: true, msg: p.n + " · keldi " + O.P(rec[p.id]) };
      });
    },
    porecv: async () => {
      const st = O.p.stack[O.p.stack.length - 1], o = xget(st.key), rec = o.rec || {};
      const lines = o.lines.filter(ln => (rec[ln.p] || 0) > 0 && O.J(ln.p)).map(ln => ({ p: ln.p, q: rec[ln.p] }));
      if (!lines.length) return toast("Qancha kelganini yozing");
      O.ga("purch", { pid: o.sid });
      const l = O.l;
      l.lines = lines.map(ln => ({ p: ln.p, q: ln.q, pr: O.Bt(O.J(ln.p), "purch", l.cur, +l.rate || O.A()) }));
      l.note = "Buyurtma bo‘yicha, sana: " + fmtD(o.date);
      O.Re(false);
      await xset(st.key, { st: "done", done: today() });
      toast("Narxlarni tekshiring va kirimni saqlang");
    },
    podel: async () => { const st = O.p.stack[O.p.stack.length - 1]; if (!(await O.ut("Taʼminotchiga buyurtma o‘chirilsinmi?", "O‘chirish"))) return; await xset(st.key, { del: true }); O.Ut(); },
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
    if (v && ROLEOK[v] && !ROLEOK[v].includes(role())) return toast("Sizning rolingiz uchun bu mavjud emas");
    const fn = ACT[k];
    if (fn) Promise.resolve(fn(arg)).catch(err => { console.error(err); toast("Xato: " + (err && err.message || err)); });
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
  const blockMsg = d => toast("Davr " + fmtD(d) + " gacha yopilgan. Hujjatni o‘zgartirib bo‘lmaydi.");
  document.addEventListener("click", e => {
    const a = e.target.closest("[data-a]");
    if (!a) return;
    const o = a.dataset.a, n = a.dataset.id, cd = closeDate();
    const stop = () => { e.stopImmediatePropagation(); e.preventDefault(); };
    if (cd) {
      if (o === "editdoc" || o === "deldoc") { const r = O.d.docs.find(x => x.id === n); if (r && r.date <= cd) { stop(); return blockMsg(cd); } }
      if (o === "savedoc" && O.l && O.l.t !== "ord" && O.l.date && O.l.date <= cd) { stop(); return blockMsg(cd); }
    }
    if (o === "ordship") { const r = O.d.ord.find(x => x.id === n); if (r && r.hold) { stop(); return toast("Buyurtma tasdiqlashni kutmoqda — yuklab berib bo‘lmaydi"); } }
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
        if (why && o.st === "new" && !o.hold) { o.hold = why; O.z(); toast("Buyurtma tasdiqlashni kutmoqda: " + why); O.L(); }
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
