/* ОПТОВИК — модуль 3.
   1) Несколько фирм у одного руководителя.
   2) «Отчёты» руководителя: итоговая статистика сверху, инструменты сотрудников —
      в «Подробных отчётах», по группам: агенты, доставщики, супервайзер, бухгалтер, завсклад.

   Несколько фирм у одного руководителя.
   Список фирм руководителя хранится в users/{uid}.firms = { cid: "Название" }.
   Переключение: локальные данные текущей фирмы очищаются (они есть в облаке),
   программа перезапускается и загружает выбранную фирму из облака.
   Новую фирму может создать администратор программы (admins/{uid}) — с лицензией. */
(function () {
  "use strict";
  const O = window.OPT;
  if (!O) return;
  const LANG = window.OPTOM_PL || "ru";
  const T = {
    ru: { my: "Мои фирмы", cur: "сейчас открыта", go: "Перейти", add: "+ Новая фирма", ph: "Название новой фирмы", make: "Создать", wait: "Переключаю на фирму…", busy: "Подождите: ещё отправляются изменения в облако", deny: "Нет доступа к этой фирме", made: "Фирма создана", err: "Ошибка: ", note: "Один вход — все ваши фирмы. У каждой фирмы свои сотрудники и свой код приглашения." },
    uz: { my: "Mening firmalarim", cur: "hozir ochiq", go: "O'tish", add: "+ Yangi firma", ph: "Yangi firma nomi", make: "Yaratish", wait: "Firmaga o'tilmoqda…", busy: "Kuting: o'zgarishlar hali bulutga yuborilmoqda", deny: "Bu firmaga ruxsat yo'q", made: "Firma yaratildi", err: "Xato: ", note: "Bitta kirish — barcha firmalaringiz. Har bir firmaning o'z xodimlari va taklif kodi bor." },
    uzc: { my: "Менинг фирмаларим", cur: "ҳозир очиқ", go: "Ўтиш", add: "+ Янги фирма", ph: "Янги фирма номи", make: "Яратиш", wait: "Фирмага ўтилмоқда…", busy: "Кутинг: ўзгаришлар ҳали булутга юборилмоқда", deny: "Бу фирмага рухсат йўқ", made: "Фирма яратилди", err: "Хато: ", note: "Битта кириш — барча фирмаларингиз. Ҳар бир фирманинг ўз ходимлари ва таклиф коди бор." },
    tj: { my: "Ширкатҳои ман", cur: "ҳозир кушода", go: "Гузаштан", add: "+ Ширкати нав", ph: "Номи ширкати нав", make: "Сохтан", wait: "Ба ширкат гузашта истодааст…", busy: "Интизор шавед: тағйирот ҳоло ба абр фиристода мешавад", deny: "Ба ин ширкат дастрасӣ нест", made: "Ширкат сохта шуд", err: "Хато: ", note: "Як воридшавӣ — ҳамаи ширкатҳои шумо. Ҳар ширкат кормандон ва рамзи даъвати худро дорад." },
  };
  const t = T[LANG] || T.ru;
  const GT = {
    ru: { sales: "Для агентов", agent: "Для доставщиков", sv: "Для супервайзера", acc: "Для бухгалтера", wh: "Для завсклада", owner: "Руководителю" },
    uz: { sales: "Agentlar uchun", agent: "Yetkazib beruvchilar uchun", sv: "Supervayzer uchun", acc: "Buxgalter uchun", wh: "Omborchi uchun", owner: "Rahbar uchun" },
    uzc: { sales: "Агентлар учун", agent: "Етказиб берувчилар учун", sv: "Супервайзер учун", acc: "Бухгалтер учун", wh: "Омборчи учун", owner: "Раҳбар учун" },
    tj: { sales: "Барои агентҳо", agent: "Барои расонандагон", sv: "Барои супервайзер", acc: "Барои муҳосиб", wh: "Барои анбордор", owner: "Барои роҳбар" },
  };
  const gt = GT[LANG] || GT.ru;
  const DAY = 864e5;
  const LOC = ["pin", "backup", "demo", "demov", "obfix"];
  const esc = s => O.f(s);
  const toast = s => { try { O.U(s); } catch (e) {} };
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0; return s.length + ":" + h; };
  const rnd = (n, a) => { let s = ""; const c = crypto.getRandomValues(new Uint32Array(n)); for (const x of c) s += a[x % a.length]; return s; };
  const cs = () => O.X_cl && O.X_cl.cs;
  let firms = null, isAdmin = false, loading = false;

  async function load() {
    const c = cs();
    if (!c || !window.OFB || loading) return;
    loading = true;
    try {
      const u = (await OFB.get("users/" + c.uid)) || {};
      firms = Object.assign({}, u.firms || {});
      if (!firms[c.cid] && c.role === "owner") {
        firms[c.cid] = c.co || c.cid;
        await OFB.set("users/" + c.uid, { firms: { [c.cid]: firms[c.cid] } }, true);
      }
      try { isAdmin = !!(await OFB.get("admins/" + c.uid)); } catch (e) { isAdmin = false; }
    } catch (e) { firms = firms || {}; }
    loading = false;
    draw();
  }

  function draw() {
    const st = document.getElementById("clst");
    const c = cs();
    if (!st || !c || !firms) return;
    const box = st.closest(".box");
    if (!box) return;
    let w = document.getElementById("firmsbox");
    const ids = Object.keys(firms);
    if (ids.length < 2 && !isAdmin) { if (w) w.remove(); return; }
    if (!w) { w = document.createElement("div"); w.id = "firmsbox"; w.className = "box"; box.after(w); }
    const rows = ids.sort((a, b) => String(firms[a]).localeCompare(String(firms[b]))).map(id =>
      `<div class="r"><span class="m"><div><b>${esc(firms[id])}</b></div>${id === c.cid ? `<small>${t.cur}</small>` : ""}</span>` +
      (id === c.cid ? "" : `<button class="btn sm p" data-firm="${esc(id)}">${t.go}</button>`) + `</div>`).join("");
    w.innerHTML = `<p><b>${t.my}</b></p><div class="list">${rows}</div>` +
      (isAdmin ? `<div class="bts"><input id="firmnew" placeholder="${t.ph}" style="flex:1;min-width:150px"><button class="btn sm" data-firmadd="1">${t.make}</button></div>` : "") +
      `<p class="note">${t.note}</p>`;
  }

  async function go(cid) {
    const c = cs();
    if (!c || cid === c.cid) return;
    if (O.X_cl.pend) { toast(t.busy); return; }
    toast(t.wait);
    try {
      const mb = await OFB.get("companies/" + cid + "/members/" + c.uid);
      if (!mb) { toast(t.deny); return; }
      const co = (await OFB.get("companies/" + cid)) || {};
      const d = O.d;
      d.prods.length = 0; d.parts.length = 0; d.docs.length = 0; d.ord.length = 0;
      d.rh = []; d.rem = []; d.seq = {};
      d.set.co = co.name || firms[cid] || "";
      // настройки и счётчики не отправляем в новую фирму, пока их не изменят
      const s = Object.assign({}, d.set); for (const k of LOC) delete s[k];
      const map = { set: hash(JSON.stringify(s)), seq: hash(JSON.stringify(d.seq)), rh: hash(JSON.stringify(d.rh)), rem: hash(JSON.stringify(d.rem)) };
      await O.ye();
      ls("optom_cloud", { cid, uid: c.uid, phone: c.phone, name: c.name, role: mb.role, co: co.name || "", since: 0 });
      ls("optom_cloud_map", map);
      ls("optom_lic", null);
      try { await OFB.set("users/" + c.uid, { cid }, true); } catch (e) {}
      location.reload();
    } catch (e) { toast(t.err + (e && (e.message || e.code) || e)); }
  }

  async function add() {
    const c = cs();
    const inp = document.getElementById("firmnew");
    const name = inp && inp.value.trim();
    if (!c || !name) return;
    try {
      const cid = rnd(10, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789");
      const code = rnd(6, "0123456789");
      await OFB.set("companies/" + cid, { name, owner: c.uid, code, created: OFB.ts() });
      await OFB.set("companies/" + cid + "/members/" + c.uid, { name: c.name || "", phone: c.phone || "", role: "owner", code, at: OFB.ts() });
      await OFB.set("lic/" + cid, { until: Date.now() + 3650 * DAY, created: OFB.ts(), name, phone: c.phone || "" });
      await OFB.set("users/" + c.uid, { firms: { [cid]: name } }, true);
      firms[cid] = name;
      toast(t.made);
      go(cid);
    } catch (e) { toast(t.err + (e && (e.message || e.code) || e)); }
  }

  document.addEventListener("click", e => {
    const b = e.target && e.target.closest && e.target.closest("[data-firm],[data-firmadd]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.dataset.firm) go(b.dataset.firm); else add();
  }, true);

  // блок «Мои фирмы» появляется в Профиль → Облачная база
  new MutationObserver(() => {
    if (document.getElementById("clst") && !document.getElementById("firmsbox")) {
      if (firms) draw(); else load();
    }
  }).observe(document.body, { childList: true, subtree: true });
  const tick = setInterval(() => { if (cs() && window.OFB) { clearInterval(tick); load(); } }, 2000);
  window.OPTFIRMS = { load, go, list: () => firms };

  /* ---------- «Отчёты» руководителя ---------- */
  // в какую группу «Подробных отчётов» идёт каждый инструмент
  const GROUP = {
    x_route: "sales", x_routes: "sales", x_plans: "sales", x_map: "sales", x_photos: "sales", x_pay: "sales",
    x_whs: "agent", x_whst: "agent", x_mv: "agent", x_pick: "agent",
    x_team: "sv", x_appr: "sv", x_shops: "sv",
    x_close: "acc", x_cash: "acc", x_aging: "acc",
    x_po: "wh", x_inv: "wh", x_recon: "wh",
  };
  const ORDER = ["sales", "agent", "sv", "acc", "wh", "owner"];
  function regroup(html) {
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    const root = tpl.content;
    const h = root.firstElementChild;
    // блок «Инструменты: …» модуль ролей ставит в самое начало
    if (!h || h.tagName !== "H3" || !h.nextElementSibling || !h.nextElementSibling.classList.contains("list")) return html;
    const list = h.nextElementSibling;
    const groups = {};
    for (const b of [...list.querySelectorAll("[data-x]")]) {
      const key = (b.dataset.x || "").replace(/^go:/, "");
      const g = GROUP[key] || "owner";
      (groups[g] = groups[g] || []).push(b);
    }
    h.remove(); list.remove();
    const frag = document.createDocumentFragment();
    for (const g of ORDER) {
      if (!groups[g]) continue;
      const hh = document.createElement("h3"); hh.textContent = gt[g];
      const ll = document.createElement("div"); ll.className = "list";
      groups[g].forEach(b => ll.appendChild(b));
      frag.appendChild(hh); frag.appendChild(ll);
    }
    const xl = root.querySelector(".box.vi");
    if (xl) xl.before(frag); else root.appendChild(frag);
    const w = document.createElement("div"); w.appendChild(root);
    return w.innerHTML;
  }
  const wrapStats = () => {
    if (!O.V || !O.V.stats || O.V.stats.__g) return !!(O.V && O.V.stats && O.V.stats.__g);
    const prev = O.V.stats;
    const fn = function () {
      const out = prev.apply(this, arguments);
      try { return O.X_rl() === "owner" ? regroup(out) : out; } catch (e) { console.error(e); return out; }
    };
    fn.__g = true;
    O.V.stats = fn;
    O.V.reports = fn;
    try { const top = O.p.stack[O.p.stack.length - 1]; if (top && (top.v === "stats" || top.v === "reports")) O.L(); } catch (e) {}
    return true;
  };
  if (!wrapStats()) { const w2 = setInterval(() => { if (wrapStats()) clearInterval(w2); }, 300); setTimeout(() => clearInterval(w2), 20000); }
  /* ---------- Курс Миллий банка ---------- */
  // Курс берёт GitHub с nbu.uz (физлица) в nbu-rates.json: продажа — курс программы, покупка — для информации.
  // В фирмах, связанных с 1С, курс и его история приходят из 1С.
  const RTT = {
    ru: { t: "Курс Миллий банка", on: "на", sell: "Продажа", buy: "Покупка", cb: "ЦБ", used: "используется как курс программы", info: "для информации", c1: "Курс программы берётся из 1С. Курс Миллий банка — для сравнения.", auto: "Ставить курс Миллий банка автоматически", yes: "Вкл", no: "Выкл", hist: "Миллий банк по дням", date: "Дата", ch: "Изм.", wait: "Загружаю курс Миллий банка…", none: "Курс Миллий банка пока недоступен", set: "Курс Миллий банка: 1$ = " },
    uz: { t: "Milliy bank kursi", on: "", sell: "Sotish", buy: "Sotib olish", cb: "MB", used: "dastur kursi sifatida ishlatiladi", info: "ma'lumot uchun", c1: "Dastur kursi 1C dan olinadi. Milliy bank kursi — taqqoslash uchun.", auto: "Milliy bank kursini avtomatik qo'yish", yes: "Yoq.", no: "O'ch.", hist: "Milliy bank kunlar bo'yicha", date: "Sana", ch: "O'zg.", wait: "Milliy bank kursi yuklanmoqda…", none: "Milliy bank kursi hozircha mavjud emas", set: "Milliy bank kursi: 1$ = " },
    uzc: { t: "Миллий банк курси", on: "", sell: "Сотиш", buy: "Сотиб олиш", cb: "МБ", used: "дастур курси сифатида ишлатилади", info: "маълумот учун", c1: "Дастур курси 1С дан олинади. Миллий банк курси — таққослаш учун.", auto: "Миллий банк курсини автоматик қўйиш", yes: "Ёқ.", no: "Ўч.", hist: "Миллий банк кунлар бўйича", date: "Сана", ch: "Ўзг.", wait: "Миллий банк курси юкланмоқда…", none: "Миллий банк курси ҳозирча мавжуд эмас", set: "Миллий банк курси: 1$ = " },
    tj: { t: "Қурби Миллий банк", on: "", sell: "Фурӯш", buy: "Харид", cb: "БМ", used: "ҳамчун қурби барнома истифода мешавад", info: "барои маълумот", c1: "Қурби барнома аз 1С гирифта мешавад. Қурби Миллий банк — барои муқоиса.", auto: "Қурби Миллий банкро худкор гузоштан", yes: "Фаъол", no: "Хомӯш", hist: "Миллий банк аз рӯи рӯзҳо", date: "Сана", ch: "Тағй.", wait: "Қурби Миллий банк бор мешавад…", none: "Қурби Миллий банк ҳоло дастрас нест", set: "Қурби Миллий банк: 1$ = " },
  };
  const rt = RTT[LANG] || RTT.ru;
  const BASE = LANG === "ru" ? "./" : "../";
  let nbu = null, nbuBusy = false;
  const n0 = v => (Math.round(+v || 0)).toLocaleString("ru-RU");
  const n2 = v => (+v || 0).toLocaleString("ru-RU", { maximumFractionDigits: 2 });
  const dmy = s => String(s || "").split("-").reverse().join(".");
  const is1c = () => { try { return O.d.prods.some(p => p.src === "1c"); } catch (e) { return false; } };
  const canSet = () => { const r = O.X_rl(); return r === "owner" || r === "acc"; };
  const cloudReady = () => { const c = cs(); return !c || (+c.since || 0) > 0; };

  async function nbuLoad() {
    if (nbuBusy) return;
    nbuBusy = true;
    try {
      const r = await fetch(BASE + "nbu-rates.json?h=" + Math.floor(Date.now() / 36e5), { cache: "no-store" });
      if (r.ok) { nbu = await r.json(); nbuApply(); }
    } catch (e) {}
    nbuBusy = false;
  }
  function nbuApply() {
    const d = O.d;
    if (!nbu || !d || !d.set || !(+nbu.sell > 0)) return;
    if (is1c() || d.set.nbuOff || !canSet() || !cloudReady()) return;
    if (d.set.nbuDate === nbu.date) return;
    d.set.nbuDate = nbu.date;
    const s = +nbu.sell;
    if ((+d.set.rate || 0) !== s) {
      d.set.rate = s;
      if (!Array.isArray(d.rh)) d.rh = [];
      d.rh.push({ ts: Date.now(), r: s, b: +nbu.buy || 0, src: "nbu" });
      toast(rt.set + n0(s));
    }
    try { O.z(); O.L(); } catch (e) {}
  }
  function nbuBox() {
    if (!nbu) { nbuLoad().then(() => { try { if (nbu) O.L(); } catch (e) {} }); return `<div class="box sm"><p class="note">${rt.wait}</p></div>`; }
    const c1 = is1c(), d = O.d;
    const days = Object.keys(nbu.hist || {}).sort().reverse().slice(0, 120);
    const rows = days.map((k, i) => {
      const v = nbu.hist[k], pv = days[i + 1] ? nbu.hist[days[i + 1]] : null, df = pv ? v[1] - pv[1] : 0;
      return `<tr><td>${dmy(k)}</td><td class="n"><b>${n0(v[1])}</b></td><td class="n">${n0(v[0])}</td><td class="n mut">${n2(v[2])}</td><td class="n ${df > 0 ? "pos" : df < 0 ? "neg" : ""}">${df ? (df > 0 ? "+" : "−") + n0(Math.abs(df)) : ""}</td></tr>`;
    }).join("");
    const tog = !c1 && canSet() ? `<div class="bts"><span style="flex:1;align-self:center">${rt.auto}</span><button class="btn sm ${d.set.nbuOff ? "" : "p"}" data-nbuauto="1">${d.set.nbuOff ? rt.no : rt.yes}</button></div>` : "";
    return `<div class="box"><p class="note">${rt.t} ${rt.on} ${dmy(nbu.date)}</p>
      <p><b style="font-size:22px">${rt.sell}: ${n0(nbu.sell)} сум</b><br><span class="note">${c1 ? rt.info : rt.used}</span></p>
      <p><b>${rt.buy}: ${n0(nbu.buy)} сум</b> <span class="note">— ${rt.info}</span>${+nbu.cb > 0 ? ` · <span class="note">${rt.cb}: ${n2(nbu.cb)}</span>` : ""}</p>
      ${c1 ? `<p class="note">${rt.c1}</p>` : ""}${tog}</div>` +
      (rows ? `<h3>${rt.hist}</h3><div class="scroll"><table><tr><th>${rt.date}</th><th class="n">${rt.sell}</th><th class="n">${rt.buy}</th><th class="n">${rt.cb}</th><th class="n">${rt.ch}</th></tr>${rows}</table></div>` : "");
  }
  document.addEventListener("click", e => {
    const b = e.target && e.target.closest && e.target.closest("[data-nbuauto]");
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const d = O.d;
    if (d.set.nbuOff) { delete d.set.nbuOff; delete d.set.nbuDate; } else d.set.nbuOff = 1;
    try { O.z(); } catch (er) {}
    nbuApply();
    try { O.L(); } catch (er) {}
  }, true);
  const wrapRep = () => {
    if (!O.V || !O.V.rep) return false;
    if (O.V.rep.__nbu) return true;
    const prev = O.V.rep;
    const fn = function (st) {
      const out = prev.apply(this, arguments);
      if (st && st.k === "rateh") { try { return nbuBox() + out; } catch (e) { console.error(e); } }
      return out;
    };
    fn.__nbu = true;
    O.V.rep = fn;
    return true;
  };
  if (!wrapRep()) { const w3 = setInterval(() => { if (wrapRep()) clearInterval(w3); }, 300); setTimeout(() => clearInterval(w3), 20000); }
  setTimeout(nbuLoad, 15000);
  setInterval(nbuLoad, 2 * 36e5);
  setInterval(nbuApply, 6e4);
  window.OPTNBU = { load: nbuLoad, apply: nbuApply, get: () => nbu };
  /* ---------- Форма оплаты: порядок полей ---------- */
  // Оплата от покупателя / поставщику: Дата, Курс → Покупатель (долг) → Сумма → Валюта → Касса (наличные/банк) → остальное.
  // Сумма в новой оплате не подставляется автоматически.
  const payNew = new WeakSet();
  function payOrder() {
    const l = O.l;
    if (!l || (l.t !== "pin" && l.t !== "pout")) return;
    const box = document.getElementById("shC");
    if (!box) return;
    const q = k => box.querySelector('[data-f="' + k + '"]');
    const pid = q("pid"), amt = q("amt"), cur = q("cur"), acc = q("acc");
    if (!pid || !amt || !cur || !acc) return;
    // новая оплата: программа сама подставляет сумму долга — поле «Сумма» оставляем пустым (долг виден под покупателем)
    if (!l.id && !payNew.has(l)) {
      payNew.add(l);
      try {
        const b = l.pid ? O.ct(l.pid) : null, k = l.cur === "USD" ? 100 : 1;
        const debt = b ? Math.round(Math.max(l.t === "pin" ? +b[l.cur] || 0 : -(+b[l.cur] || 0), 0) * k) / k : 0;
        if (+l.amt > 0 && Math.abs(+l.amt - debt) < 1e-9) { l.amt = 0; amt.value = ""; }
      } catch (e) {}
    }
    const lab = el => { const p = el.previousElementSibling; return p && p.tagName === "LABEL" ? p : null; };
    const after = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const debt = box.querySelector("#fdebt");
    const anchor = debt && after(pid, debt) ? debt : pid;
    if (after(anchor, amt) && after(amt, cur) && after(cur, acc) && anchor.nextElementSibling === lab(amt)) return; // уже по порядку
    const la = lab(amt), lc = lab(cur), lk = lab(acc);
    anchor.after(...[la, amt].filter(Boolean));
    amt.after(...[lc, cur].filter(Boolean));
    cur.after(...[lk, acc].filter(Boolean));
  }
  new MutationObserver(() => { try { payOrder(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true });

  /* ---------- Заявка / продажа без остатка ---------- */
  // Товара на складе меньше, чем в заявке или продаже: строка красная, сотрудник сохранить не может, руководитель — после подтверждения.
  const STT = {
    ru: { short: "не хватает", none: "нет на складе", deny: "Товара не хватает на складе — сохранить нельзя. Строки выделены красным. Сохранить может только руководитель.", ask: "Товара не хватает на складе (выделено красным). Всё равно сохранить?", yes: "Сохранить" },
    uz: { short: "yetmaydi", none: "omborda yo'q", deny: "Omborda tovar yetmaydi — saqlab bo'lmaydi. Qatorlar qizil bilan belgilangan. Faqat rahbar saqlay oladi.", ask: "Omborda tovar yetmaydi (qizil bilan belgilangan). Baribir saqlansinmi?", yes: "Saqlash" },
    uzc: { short: "етмайди", none: "омборда йўқ", deny: "Омборда товар етмайди — сақлаб бўлмайди. Қаторлар қизил билан белгиланган. Фақат раҳбар сақлай олади.", ask: "Омборда товар етмайди (қизил билан белгиланган). Барибир сақлансинми?", yes: "Сақлаш" },
    tj: { short: "намерасад", none: "дар анбор нест", deny: "Мол дар анбор намерасад — сабт кардан мумкин нест. Сатрҳо бо сурх ишора шудаанд. Танҳо роҳбар сабт карда метавонад.", ask: "Мол дар анбор намерасад (бо сурх ишора шудааст). Бо вуҷуди ин сабт шавад?", yes: "Сабт" }
  };
  const st = STT[LANG] || STT.ru;
  // только фирмы без 1С: в фирмах, связанных с 1С (Город и др.), ничего не меняется
  const stkOn = () => { const l = O.l; return !!(l && (l.t === "ord" || l.t === "sale") && Array.isArray(l.lines)) && !is1c(); };
  // недостача по товарам документа: { товар: сколько не хватает }
  function stkShort() {
    const l = O.l, res = {};
    if (!stkOn()) return res;
    const stock = (O.O().st) || {}, need = {}, own = {};
    for (const s of l.lines) if (s && s.p) need[s.p] = (need[s.p] || 0) + (+s.q || 0);
    if (l.t === "sale" && l.id) { // правка проведённой продажи: её товар уже списан
      const old = (O.d.docs || []).find(x => x.id === l.id);
      if (old && old.t === "sale") for (const s of old.lines || []) own[s.p] = (own[s.p] || 0) + (+s.q || 0);
    }
    for (const p in need) {
      const have = (+stock[p] || 0) + (own[p] || 0);
      if (need[p] > have + 1e-9) res[p] = { have, lack: need[p] - Math.max(have, 0) };
    }
    return res;
  }
  function stkMark() {
    const fl = document.getElementById("fl");
    if (!fl || !stkOn()) return;
    const l = O.l, sh = stkShort(), rows = fl.querySelectorAll(".ln");
    rows.forEach((row, a) => {
      const s = l.lines[a], note = row.querySelector(".nm .note");
      if (!s || !note) return;
      const x = sh[s.p];
      if (note.classList.contains("neg") !== !!x) note.classList.toggle("neg", !!x);
      let tag = row.querySelector(".stk-lack");
      const txt = x ? " · " + (x.have <= 0 ? st.none : st.short + " " + O.P(+x.lack.toFixed(3))) : "";
      if (!tag && x) { tag = document.createElement("span"); tag.className = "note stk-lack"; tag.style.cssText = "color:var(--bad);font-weight:700"; note.after(tag); }
      if (tag && tag.textContent !== txt) tag.textContent = txt;
      if (row.classList.contains("stk-bad") !== !!x) row.classList.toggle("stk-bad", !!x);
    });
  }
  new MutationObserver(() => { try { stkMark(); } catch (e) {} }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("input", ev => { const t = ev.target; if (t && t.dataset && (t.dataset.lq !== undefined || t.dataset.lb !== undefined)) setTimeout(() => { try { stkMark(); } catch (e) {} }, 0); }, true);
  let stkOk = null;
  window.addEventListener("click", async ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-a="savedoc"]');
    if (!b || !stkOn()) return;
    if (stkOk === O.l) { stkOk = null; return; } // руководитель уже подтвердил
    if (!Object.keys(stkShort()).length) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    stkMark();
    const role = (O.X_rl && O.X_rl()) || "owner";
    if (role !== "owner") { O.U(st.deny); return; }
    if (await O.ut(st.ask, st.yes)) { stkOk = O.l; b.click(); }
  }, true);

  /* ---------- Заявка: цена из прошлых отгрузок покупателю ---------- */
  // Новая строка заявки получает цену последней продажи этого товара этому покупателю.
  // Нет истории — поле «Цена» пустое, серым подсказан прайс. Во всех фирмах (с 1С и без).
  const PRT = {
    ru: { hint: "прайс", need: "укажите цену", deny: "В заявке есть товары без цены. Укажите цену (поле выделено красным).", last: "последняя цена" },
    uz: { hint: "prays", need: "narxni kiriting", deny: "Buyurtmada narxsiz tovarlar bor. Narxni kiriting (qizil bilan belgilangan).", last: "oxirgi narx" },
    uzc: { hint: "прайс", need: "нархни киритинг", deny: "Буюртмада нархсиз товарлар бор. Нархни киритинг (қизил билан белгиланган).", last: "охирги нарх" },
    tj: { hint: "нархнома", need: "нархро ворид кунед", deny: "Дар фармоиш моли бе нарх ҳаст. Нархро ворид кунед (бо сурх ишора шудааст).", last: "нархи охирин" }
  };
  const pt = PRT[LANG] || PRT.ru;
  const prOn = () => { const l = O.l; return !!(l && l.t === "ord" && Array.isArray(l.lines)); };
  const prSeen = new WeakMap();   // строка → "auto" | "man"
  const prForms = new WeakSet();  // формы, где уже отмечены исходные строки
  const prRound = (v, cur) => cur === "USD" ? Math.round(v * 100) / 100 : Math.round(v);
  // последняя цена продажи товара покупателю в валюте заявки (0 — истории нет)
  function lastPrice(pid, prod, cur, rate) {
    if (!pid || !prod) return 0;
    const l = O.l;
    let same = null, any = null; // сначала — последняя продажа в той же валюте
    for (const dc of O.d.docs || []) {
      if (dc.t !== "sale" || dc.pid !== pid || (l && dc.id && dc.id === l.id)) continue;
      const ln = (dc.lines || []).find(x => x.p === prod && +x.pr > 0);
      if (!ln) continue;
      const key = String(dc.date || "") + "|" + String(dc.ts || 0).padStart(15, "0");
      const it = { key, pr: +ln.pr, cur: dc.cur || "UZS" };
      if (!any || key > any.key) any = it;
      if (it.cur === cur && (!same || key > same.key)) same = it;
    }
    const best = same || any;
    if (!best) return 0;
    const r = +rate || O.A() || 1;
    let v = best.pr;
    if (best.cur !== cur) v = cur === "USD" ? v / r : v * r;
    return prRound(v, cur);
  }
  function prApply(all) {
    if (!prOn()) return false;
    const l = O.l;
    if (!prForms.has(l)) { // строки, которые уже были при открытии (правка, копия), не трогаем
      prForms.add(l);
      for (const s of l.lines) if (s && !prSeen.has(s)) prSeen.set(s, "man");
    }
    let ch = false;
    for (const s of l.lines) {
      if (!s) continue;
      const st = prSeen.get(s);
      if (st === "man" || (st === "auto" && !all)) continue;
      const v = lastPrice(l.pid, s.p, l.cur, l.rate);
      prSeen.set(s, "auto");
      if (+s.pr !== v) { s.pr = v; ch = true; }
    }
    return ch;
  }
  function prMark() {
    const fl = document.getElementById("fl");
    if (!fl || !prOn()) return;
    const l = O.l;
    fl.querySelectorAll("[data-lp]").forEach(inp => {
      const a = +inp.dataset.lp, s = l.lines[a];
      if (!s) return;
      const empty = !(+s.pr > 0);
      if (empty && inp.value !== "" && document.activeElement !== inp) inp.value = "";
      let ph = "";
      try { const b = +O.Bt(O.J(s.p), "ord", l.cur, +l.rate || O.A()); if (b > 0) ph = pt.hint + " " + O.P(prRound(b, l.cur)); } catch (e) {}
      if (inp.placeholder !== ph) inp.placeholder = ph;
      if (inp.classList.contains("bc") !== empty && empty) inp.classList.add("bc");
      const bc = document.getElementById("bc" + a);
      if (bc && empty && bc.textContent !== " · " + pt.need) bc.textContent = " · " + pt.need;
    });
  }
  function prRun(all) {
    if (!prOn()) return;
    if (prApply(all)) { O.qt(); O.lt(); }
    prMark();
  }
  new MutationObserver(() => { try { prRun(false); } catch (e) {} }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener("input", ev => {
    const t = ev.target;
    if (!t || !t.dataset || !prOn()) return;
    if (t.dataset.lp !== undefined) { const s = O.l.lines[+t.dataset.lp]; if (s) prSeen.set(s, "man"); return; }
    const f = t.dataset.f;
    if (f === "pid" || f === "cur" || f === "rate") setTimeout(() => { try { prRun(true); } catch (e) {} }, 0);
  });
  window.addEventListener("click", ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-a="savedoc"]');
    if (!b || !prOn()) return;
    if (!O.l.lines.some(s => s && !(+s.pr > 0))) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    prMark();
    O.U(pt.deny);
  }, true);

  /* ---------- Отчёт по покупателю/поставщику: Дата, Реализация, Оплата ---------- */
  // Колонку «Долг» в таблице не показываем (долг виден наверху).
  // Строку «Начало — начальный долг» показываем внизу таблицы, сумма на всю ширину.
  // Реализация (поступление) — оранжевым, оплата — зелёным, между ними чёрная линия.
  (function () {
    const css = document.createElement("style");
    css.textContent =
      ".dtab .dhd,.dtab .drw{grid-template-columns:76px repeat(2,minmax(0,1fr))}" +
      ".dtab .dhd>span:nth-child(4),.dtab .drw>span:nth-child(4){display:none}" +
      ".dtab .drw.ob>span:nth-child(2),.dtab .drw.ob>span:nth-child(3){display:none}" +
      ".dtab .drw.ob>span:nth-child(4){display:block;grid-column:2/4;text-align:center;font-weight:650;color:var(--ink)}" +
      ".dtab .dhd>span:nth-child(2),.dtab .drw>span:nth-child(2),.dtab .drw>span:nth-child(2) span{color:#ef7d00}" +
      ".dtab .dhd>span:nth-child(3),.dtab .drw>span:nth-child(3),.dtab .drw>span:nth-child(3) span{color:var(--ok)}" +
      ".dtab .drw>span:nth-child(n) span.mut{color:var(--mut)}" +
      ".dtab .drw>span:nth-child(2),.dtab .drw>span:nth-child(3){font-weight:600}" +
      // чёрная линия между «Реализация» и «Оплата», через всю таблицу
      ".dtab .dhd>span:nth-child(3){align-self:stretch;margin:-8px 0;padding:8px 0 8px 6px;border-left:1.5px solid var(--ink)}" +
      ".dtab .drw>span:nth-child(3){align-self:stretch;margin:-10px 0;padding:10px 0 10px 6px;border-left:1.5px solid var(--ink)}" +
      ".dtab .dhd>span:nth-child(2),.dtab .drw>span:nth-child(2){padding-right:6px}";
    document.head.appendChild(css);
  })();
})();
;(function(){try{var s=document.createElement("script");s.src=(window.OPTOM_PL==="ru"?"./":"../")+"ext4.js?v=1";document.head.appendChild(s)}catch(e){}})();
;(function(){try{var s=document.createElement("script");s.src=(window.OPTOM_PL==="ru"?"./":"../")+"ext5.js?v=1";document.head.appendChild(s)}catch(e){}})();
;(function(){try{var s=document.createElement("script");s.src=(window.OPTOM_PL==="ru"?"./":"../")+"ext6.js?v=2";document.head.appendChild(s)}catch(e){}})();
