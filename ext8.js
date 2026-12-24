/* ОПТОВИК — модуль 8 (подключается из ext3.js во всех языках).
   1) Кнопки «Изменить» и «Удалить» убраны в свёрнутый раздел «Подробные настройки».
   2) Изменить или удалить можно только после ввода пароля — каждый раз.
      Пароль один на фирму, задаёт руководитель; хранится хешем в настройках фирмы: d.set.edp = {s, h}.
      Пока пароль не задан, руководителю предлагается его придумать, сотрудники работают как раньше.
      Забыли — руководитель подтверждает себя паролем от входа в облако и задаёт новый. */
(function () {
  "use strict";
  const O = window.OPT;
  if (!O || window.OPT8) return;
  window.OPT8 = 1;
  const T = {
    ru: { more: "Подробные настройки", ask: "Введите пароль", why: "Без пароля изменить или удалить нельзя.", bad: "Неверный пароль", wait: "Слишком много попыток. Подождите {n} сек.", ok: "Продолжить", no: "Отмена", mk: "Придумайте пароль на изменение и удаление", mkn: "Программа будет спрашивать его у всех сотрудников фирмы. Не короче 4 знаков.", p1: "Новый пароль", p2: "Повторите пароль", short: "Не короче 4 знаков", diff: "Пароли не совпадают", saved: "Пароль сохранён", save: "Сохранить", forgot: "Забыли пароль?", cl: "Введите пароль, с которым вы входите в программу", net: "Не получилось проверить. Проверьте интернет и пароль.", t: "Пароль на изменение и удаление", on: "Установлен. Спрашивается при каждом изменении и удалении.", off: "Не задан — изменять и удалять можно без пароля.", set: "Установить", ch: "Сменить", old: "Введите старый пароль" },
    uz: { more: "Batafsil sozlamalar", ask: "Parolni kiriting", why: "Parolsiz o‘zgartirib yoki o‘chirib bo‘lmaydi.", bad: "Parol noto‘g‘ri", wait: "Urinishlar juda ko‘p. {n} soniya kuting.", ok: "Davom etish", no: "Bekor qilish", mk: "O‘zgartirish va o‘chirish uchun parol o‘ylab toping", mkn: "Dastur uni firmaning barcha xodimlaridan so‘raydi. Kamida 4 belgi.", p1: "Yangi parol", p2: "Parolni takrorlang", short: "Kamida 4 belgi", diff: "Parollar mos emas", saved: "Parol saqlandi", save: "Saqlash", forgot: "Parolni unutdingizmi?", cl: "Dasturga kirish parolingizni kiriting", net: "Tekshirib bo‘lmadi. Internet va parolni tekshiring.", t: "O‘zgartirish va o‘chirish paroli", on: "O‘rnatilgan. Har bir o‘zgartirish va o‘chirishda so‘raladi.", off: "O‘rnatilmagan — parolsiz o‘zgartirish va o‘chirish mumkin.", set: "O‘rnatish", ch: "Almashtirish", old: "Eski parolni kiriting" },
    uzc: { more: "Батафсил созламалар", ask: "Паролни киритинг", why: "Паролсиз ўзгартириб ёки ўчириб бўлмайди.", bad: "Парол нотўғри", wait: "Уринишлар жуда кўп. {n} сония кутинг.", ok: "Давом этиш", no: "Бекор қилиш", mk: "Ўзгартириш ва ўчириш учун парол ўйлаб топинг", mkn: "Дастур уни фирманинг барча ходимларидан сўрайди. Камида 4 белги.", p1: "Янги парол", p2: "Паролни такрорланг", short: "Камида 4 белги", diff: "Пароллар мос эмас", saved: "Парол сақланди", save: "Сақлаш", forgot: "Паролни унутдингизми?", cl: "Дастурга кириш паролингизни киритинг", net: "Текшириб бўлмади. Интернет ва паролни текширинг.", t: "Ўзгартириш ва ўчириш пароли", on: "Ўрнатилган. Ҳар бир ўзгартириш ва ўчиришда сўралади.", off: "Ўрнатилмаган — паролсиз ўзгартириш ва ўчириш мумкин.", set: "Ўрнатиш", ch: "Алмаштириш", old: "Эски паролни киритинг" },
    tj: { more: "Танзимоти муфассал", ask: "Паролро ворид кунед", why: "Бе парол тағйир додан ё нест кардан мумкин нест.", bad: "Парол нодуруст аст", wait: "Кӯшишҳо аз ҳад зиёд. {n} сония интизор шавед.", ok: "Давом додан", no: "Бекор кардан", mk: "Барои тағйир ва несткунӣ парол фикр кунед", mkn: "Барнома онро аз ҳамаи кормандони ширкат мепурсад. На кам аз 4 аломат.", p1: "Пароли нав", p2: "Паролро такрор кунед", short: "На кам аз 4 аломат", diff: "Паролҳо мувофиқ нестанд", saved: "Парол сабт шуд", save: "Сабт кардан", forgot: "Паролро фаромӯш кардед?", cl: "Пароли воридшавии худро ба барнома нависед", net: "Санҷида нашуд. Интернет ва паролро санҷед.", t: "Парол барои тағйир ва несткунӣ", on: "Гузошта шудааст. Ҳангоми ҳар тағйир ва несткунӣ пурсида мешавад.", off: "Гузошта нашудааст — бе парол тағйир ва нест кардан мумкин аст.", set: "Гузоштан", ch: "Иваз кардан", old: "Пароли кӯҳнаро ворид кунед" }
  };
  const t = T[window.OPTOM_PL || "ru"] || T.ru;
  const esc = s => O.f(String(s == null ? "" : s));
  const owner = () => ((O.X_rl && O.X_rl()) || "owner") === "owner";
  const MOVE = ["editdoc", "deldoc", "editprod", "delprod", "editpart", "delpart", "ordedit", "orddel"];
  const GATE = [...MOVE, "clrm", "wipe"];
  const isX = x => /^(podel|(whdel|whedit|mvdel):.+)$/.test(x || "");

  /* ---------- хеш ---------- */
  const hx = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  async function hash(pw, salt) {
    const e = new TextEncoder(), k = await crypto.subtle.importKey("raw", e.encode(pw), "PBKDF2", false, ["deriveBits"]);
    return hx(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: e.encode(salt), iterations: 100000 }, k, 256));
  }
  const cfg = () => { const p = O.d && O.d.set && O.d.set.edp; return p && p.h ? p : null; };

  /* ---------- окно ---------- */
  // check(values) → текст ошибки или "" ; окно закрывается только при верном вводе
  function box(title, note, fields, okText, check, link) {
    return new Promise(res => {
      const old = document.getElementById("x8dlg"); if (old) old.remove();
      const w = document.createElement("div");
      w.className = "x4dlg x8dlg"; w.id = "x8dlg";
      w.innerHTML = `<div><h2>${esc(title)}</h2>${note ? `<p class="note">${esc(note)}</p>` : ""}${fields.map(f => `<label>${esc(f)}</label><input type="password" autocomplete="off">`).join("")}<p class="x8er" role="alert"></p>${link ? `<button class="x8ln" data-k="ln">${esc(link)}</button>` : ""}<div class="bts"><button class="btn" data-k="no">${esc(t.no)}</button><button class="btn p" data-k="ok">${esc(okText)}</button></div></div>`;
      const end = v => { w.remove(); res(v); };
      let busy = false;
      const go = async () => {
        if (busy) return;
        busy = true;
        const ins = [...w.querySelectorAll("input")];
        let er; try { er = await check(ins.map(i => i.value)); } catch (e) { console.error(e); er = t.net; }
        busy = false;
        if (!er) return end("ok");
        w.querySelector(".x8er").textContent = er;
        const l = ins[ins.length - 1]; l.value = ""; l.focus();
      };
      w.addEventListener("click", e => {
        const b = e.target.closest("[data-k]");
        if (e.target === w || (b && b.dataset.k === "no")) end("");
        else if (b && b.dataset.k === "ln") end("link");
        else if (b) go();
      });
      w.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); go(); } });
      document.body.appendChild(w);
      setTimeout(() => { const i = w.querySelector("input"); if (i) i.focus(); }, 50);
    });
  }
  let bad = 0, until = 0;
  async function verify(pw) {
    const c = cfg(); if (!c) return "";
    const left = Math.ceil((until - Date.now()) / 1000);
    if (left > 0) return t.wait.replace("{n}", left);
    if (await hash(pw, c.s) === c.h) { bad = 0; return ""; }
    if (++bad >= 5) { bad = 0; until = Date.now() + 30000; }
    return t.bad;
  }
  const create = async () => await box(t.mk, t.mkn, [t.p1, t.p2], t.save, async ([a, b]) => {
    if (a.length < 4) return t.short;
    if (a !== b) return t.diff;
    const s = hx(crypto.getRandomValues(new Uint8Array(12)));
    O.d.set.edp = { s, h: await hash(a, s) };
    O.z(); O.U(t.saved);
    return "";
  }) === "ok";
  // руководитель забыл пароль: подтверждает себя паролем от входа в облако
  const cs = () => O.X_cl && O.X_cl.cs;
  async function forgot() {
    const c = cs();
    const r = await box(t.forgot, t.cl, [t.ask], t.ok, async ([pw]) => {
      try { const u = await window.OFB.signIn(String(c.phone).replace(/\D/g, "") + "@optom.app", pw); return u && u.uid === c.uid ? "" : t.bad; } catch (e) { return t.net; }
    });
    return r === "ok" && create();
  }
  async function pass(title) {
    if (!cfg()) return owner() ? create() : true;
    const r = await box(title || t.ask, t.why, [t.ask], t.ok, ([p]) => verify(p), owner() && cs() && window.OFB ? t.forgot : "");
    return r === "link" ? forgot() : r === "ok";
  }

  /* ---------- пароль перед действием ---------- */
  let allow = null;
  window.addEventListener("click", async ev => {
    const el = ev.target && ev.target.closest && ev.target.closest("[data-a],[data-x]");
    if (!el || !(GATE.includes(el.dataset.a) || isX(el.dataset.x))) return;
    if (allow === el) { allow = null; return; }
    if (!cfg() && !owner()) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    if (!(await pass())) return;
    let b = el;
    if (!b.isConnected) { // экран перерисовался, пока вводили пароль
      b = el.cloneNode(true); b.style.display = "none"; document.body.appendChild(b);
      setTimeout(() => b.remove(), 0);
    }
    allow = b; b.click(); allow = null;
  }, true);

  /* ---------- «Подробные настройки» ---------- */
  const css = document.createElement("style");
  css.textContent = `.x8{margin:10px 0;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.x8>summary{list-style:none;cursor:pointer;padding:12px 14px;font-weight:600;font-size:14px;color:var(--mut);display:flex;justify-content:space-between}
.x8>summary::-webkit-details-marker{display:none}.x8>summary:after{content:"›";transition:transform .15s}.x8[open]>summary:after{transform:rotate(90deg)}
.x8>.bts{margin:0;padding:0 12px 12px}.x8off{display:none!important}
.x8dlg{z-index:120!important;align-items:center!important;padding:16px}.x8dlg>div{border-radius:18px!important;max-width:420px!important}
.x8set .btn{flex:none;width:auto;max-width:none;margin-left:10px}
.x8er{color:var(--bad);font-weight:600;font-size:13.5px;min-height:18px;margin:8px 0 0}.x8ln{border:0;background:none;color:var(--pri);padding:8px 0;font:600 14px Inter,system-ui,sans-serif}`;
  document.head.appendChild(css);
  function tidy() {
    const m = document.getElementById("main"); if (!m) return;
    const rows = new Map();
    for (const b of m.querySelectorAll("button[data-a],button[data-x]")) {
      if (!(MOVE.includes(b.dataset.a) || isX(b.dataset.x)) || b.closest(".x8") || getComputedStyle(b).display === "none") continue;
      const p = b.parentElement;
      rows.has(p) ? rows.get(p).push(b) : rows.set(p, [b]);
    }
    for (const [p, L] of rows) {
      const d = document.createElement("details");
      d.className = "x8";
      d.innerHTML = `<summary>${esc(t.more)}</summary><div class="bts"></div>`;
      p.after(d);
      L.forEach(b => { b.classList.remove("p"); d.lastChild.appendChild(b); });
      if (!p.children.length) p.classList.add("x8off");
    }
    prof(m);
  }
  // Профиль → «Защита»: установить или сменить пароль (только руководитель)
  function prof(m) {
    const top = O.p.stack[O.p.stack.length - 1];
    if (!owner() || !top || top.v !== "more" || m.querySelector(".x8set")) return;
    const pin = m.querySelector('[data-a^="pin"]'), at = pin && pin.closest(".box");
    const c = cfg(), w = document.createElement("div");
    w.className = "box x8set";
    w.innerHTML = `<div class="sw"><span><b>${esc(t.t)}</b><br><span class="note">${esc(c ? t.on : t.off)}</span></span><button class="btn sm ${c ? "" : "p"}" data-x8="1">${esc(c ? t.ch : t.set)}</button></div>`;
    at ? at.after(w) : m.appendChild(w);
  }
  document.addEventListener("click", async ev => {
    if (!(ev.target.closest && ev.target.closest("[data-x8]"))) return;
    const had = cfg();
    const r = had ? await box(t.old, "", [t.old], t.ok, ([p]) => verify(p), cs() && window.OFB ? t.forgot : "") : "ok";
    if (r === "link" ? await forgot() : r === "ok" && await create()) O.L();
  });
  new MutationObserver(() => { try { tidy(); } catch (e) { console.error(e); } }).observe(document.body, { childList: true, subtree: true });
  tidy();
})();
