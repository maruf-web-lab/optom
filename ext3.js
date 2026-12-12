// test line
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
})();
