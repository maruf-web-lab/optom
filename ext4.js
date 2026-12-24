/* ОПТОВИК — модуль 4 (подключается из ext3.js во всех языках).
   1) Приход товара — таблицей, как в 1С: № · Товар · Кол-во · Цена · Сумма.
      Поставщика и товар можно создать прямо в приходе.
      Расходы (шофёр, рабочий, почта за перевод денег, другие) — делятся на товары по сумме
      и входят в себестоимость; в долг поставщику не идут; уменьшают кассу.
      Хранение: doc.exps = [{k?, c, a, cur, acc}] (k — шофёр/рабочий/почта). Ядро: X_pe, X_qx в index.html.
   2) Товар: сумовой или валютный (prod.cur = "UZS" | "USD"), без наценки.
      Новый товар создаётся только в приходе от поставщика.
   3) Оформление (Профиль): однотонная тема, два цвета или градиент — на этом телефоне. */
(function () {
  "use strict";
  const O = window.OPT;
  if (!O || window.X4_ON) return;
  window.X4_ON = 1;
  const LANG = window.OPTOM_PL || "ru";
  const TT = {
"ru": {
"paidC": "Отдано поставщику сразу, {c}",
"uzsS": "сум",
"fAll": "Все",
"fS": "Сумовые",
"fU": "Валютные",
"needKind": "Укажите вид товара «{n}»: сумовой или валютный",
"sep2": "Вторая валюта запишется отдельной оплатой и изменит долг в этой валюте.",
"goSup": "Приход оформляется здесь: «+» → Приход товара",
"goods": "Товары",
"no": "№",
"prod": "Товар",
"qty": "Кол-во",
"price": "Цена",
"sum": "Сумма",
"total": "Итого",
"add": "Добавить товар",
"find": "Название или штрихкод",
"scan": "Скан",
"createQ": "＋ Создать новый товар «{q}»",
"createN": "＋ Создать новый товар",
"empty": "Товаров пока нет — найдите или создайте товар ниже.",
"stock": "ост.",
"cost": "себест.",
"perU": "за ед.",
"sup": "Поставщик",
"choose": "— выберите поставщика —",
"newSup": "＋ Новый",
"cur": "Валюта документа",
"uzs": "Сум",
"usd": "Доллар $",
"date": "Дата",
"rate": "Курс $",
"exps": "Расходы на себестоимость",
"expNote": "Шофёр, рабочий, почта за перевод денег и другие расходы делятся на товары пропорционально сумме и входят в их себестоимость. В долг поставщику не идут.",
"drv": "Шофёр",
"wrk": "Рабочий",
"post": "Почта (перевод денег)",
"other": "Другой расход",
"expName": "Вид расхода",
"expAcc": "Расходы оплачены из кассы",
"expNone": "Расходов нет",
"expTot": "Всего расходов",
"batch": "Себестоимость прихода (товары + расходы)",
"paid": "Отдано поставщику сразу",
"all": "Всё",
"acc": "Касса",
"due": "Срок оплаты долга",
"dueNote": "Если не указать — {n} дн. от даты документа.",
"note": "Комментарий",
"now": "Сейчас:",
"weOwe": "мы должны",
"owesUs": "должен нам",
"settled": "расчёты закрыты",
"nsT": "Новый поставщик",
"name": "Название *",
"phone": "Телефон",
"supCur": "Валюта расчётов",
"save": "Сохранить",
"cancel": "Отмена",
"needName": "Укажите название",
"npT": "Новый товар",
"pcur": "Товар сумовой или валютный? *",
"pS": "Сумовой (сум)",
"pU": "Валютный ($)",
"needCur": "Выберите: товар сумовой или валютный",
"unit": "Единица",
"grp": "Группа",
"box": "Штук в коробке",
"code": "Штрихкод",
"sellS": "Цена продажи, сум",
"sellU": "Цена продажи, $",
"buyS": "Цена закупки, сум",
"buyU": "Цена закупки, $",
"dup": "Товар «{n}» уже есть. Добавить его в приход?",
"add2": "Добавить",
"dupCode": "Этот штрихкод уже у товара «{n}»",
"created": "Товар создан — укажите количество и цену",
"supMade": "Поставщик создан",
"added": "Добавлено: ",
"onlyPurch": "Новый товар создаётся только в приходе от поставщика: Поставщики → «+» → Приход товара",
"noRight": "Нет прав на это действие",
"kindS": "Сумовой товар",
"kindU": "Валютный товар",
"docCost": "Себестоимость с расходами",
"plusExp": "+ расход",
"lines": "Добавьте товары",
"expNoName": "Укажите вид расхода",
"scanT": "Сканирование в приход",
"notFound": "не найден — создайте товар",
"newExpPh": "Например: Таможня",
"theme": "Оформление",
"thSolid": "Однотонная",
"thTwo": "Два цвета",
"thGrad": "Градиент",
"thStd": "Стандартная",
"thNote": "Тема сохраняется на этом телефоне."
},
"uz": {
"paidC": "Taʼminotchiga darhol berilgan, {c}",
"uzsS": "so‘m",
"fAll": "Hammasi",
"fS": "So‘mlik",
"fU": "Valyutalik",
"needKind": "«{n}» tovari turini tanlang: so‘mlik yoki valyutalik",
"sep2": "Ikkinchi valyuta alohida to‘lov bo‘lib yoziladi va shu valyutadagi qarzni o‘zgartiradi.",
"goSup": "Kirim shu yerda qilinadi: «+» → Tovar kirimi",
"goods": "Tovarlar",
"no": "№",
"prod": "Tovar",
"qty": "Soni",
"price": "Narx",
"sum": "Summa",
"total": "Jami",
"add": "Tovar qo‘shish",
"find": "Nomi yoki shtrix-kod",
"scan": "Skan",
"createQ": "＋ Yangi tovar yaratish «{q}»",
"createN": "＋ Yangi tovar yaratish",
"empty": "Hozircha tovar yo‘q — quyida tovarni toping yoki yarating.",
"stock": "qoldiq",
"cost": "tannarx",
"perU": "birligi",
"sup": "Taʼminotchi",
"choose": "— taʼminotchini tanlang —",
"newSup": "＋ Yangi",
"cur": "Hujjat valyutasi",
"uzs": "So‘m",
"usd": "Dollar $",
"date": "Sana",
"rate": "Kurs $",
"exps": "Tannarxga kiruvchi xarajatlar",
"expNote": "Haydovchi, ishchi, pul o‘tkazish uchun pochta va boshqa xarajatlar tovarlarga summaga mutanosib bo‘linadi va ularning tannarxiga kiradi. Taʼminotchiga qarz bo‘lib yozilmaydi.",
"drv": "Haydovchi",
"wrk": "Ishchi",
"post": "Pochta (pul o‘tkazish)",
"other": "Boshqa xarajat",
"expName": "Xarajat turi",
"expAcc": "Xarajatlar qaysi kassadan to‘langan",
"expNone": "Xarajat yo‘q",
"expTot": "Jami xarajatlar",
"batch": "Kirim tannarxi (tovarlar + xarajatlar)",
"paid": "Taʼminotchiga darhol berilgan",
"all": "Hammasi",
"acc": "Kassa",
"due": "Qarzni to‘lash muddati",
"dueNote": "Ko‘rsatilmasa — hujjat sanasidan {n} kun.",
"note": "Izoh",
"now": "Hozir:",
"weOwe": "biz qarzdormiz",
"owesUs": "bizdan qarzdor",
"settled": "hisob-kitob yopilgan",
"nsT": "Yangi taʼminotchi",
"name": "Nomi *",
"phone": "Telefon",
"supCur": "Hisob-kitob valyutasi",
"save": "Saqlash",
"cancel": "Bekor qilish",
"needName": "Nomini kiriting",
"npT": "Yangi tovar",
"pcur": "Tovar so‘mlikmi yoki valyutalikmi? *",
"pS": "So‘mlik (so‘m)",
"pU": "Valyutalik ($)",
"needCur": "Tanlang: tovar so‘mlik yoki valyutalik",
"unit": "O‘lchov birligi",
"grp": "Guruh",
"box": "Qutidagi dona soni",
"code": "Shtrix-kod",
"sellS": "Sotish narxi, so‘m",
"sellU": "Sotish narxi, $",
"buyS": "Xarid narxi, so‘m",
"buyU": "Xarid narxi, $",
"dup": "«{n}» tovari allaqachon bor. Uni kirimga qo‘shaymi?",
"add2": "Qo‘shish",
"dupCode": "Bu shtrix-kod «{n}» tovarida bor",
"created": "Tovar yaratildi — sonini va narxini kiriting",
"supMade": "Taʼminotchi yaratildi",
"added": "Qo‘shildi: ",
"onlyPurch": "Yangi tovar faqat taʼminotchidan kirimda yaratiladi: Taʼminotchilar → «+» → Tovar kirimi",
"noRight": "Bu amalga huquq yo‘q",
"kindS": "So‘mlik tovar",
"kindU": "Valyutalik tovar",
"docCost": "Xarajatlar bilan tannarx",
"plusExp": "+ xarajat",
"lines": "Tovar qo‘shing",
"expNoName": "Xarajat turini kiriting",
"scanT": "Kirimga skanerlash",
"notFound": "topilmadi — tovar yarating",
"newExpPh": "Masalan: Bojxona",
"theme": "Ko‘rinish",
"thSolid": "Bir rangli",
"thTwo": "Ikki rangli",
"thGrad": "Gradiyent",
"thStd": "Standart",
"thNote": "Mavzu shu telefonda saqlanadi."
},
"uzc": {
"paidC": "Таъминотчига дарҳол берилган, {c}",
"uzsS": "сўм",
"fAll": "Ҳаммаси",
"fS": "Сўмлик",
"fU": "Валюталик",
"needKind": "«{n}» товари турини танланг: сўмлик ёки валюталик",
"sep2": "Иккинчи валюта алоҳида тўлов бўлиб ёзилади ва шу валютадаги қарзни ўзгартиради.",
"goSup": "Кирим шу ерда қилинади: «+» → Товар кирими",
"goods": "Товарлар",
"no": "№",
"prod": "Товар",
"qty": "Сони",
"price": "Нарх",
"sum": "Сумма",
"total": "Жами",
"add": "Товар қўшиш",
"find": "Номи ёки штрих-код",
"scan": "Скан",
"createQ": "＋ Янги товар яратиш «{q}»",
"createN": "＋ Янги товар яратиш",
"empty": "Ҳозирча товар йўқ — қуйида товарни топинг ёки яратинг.",
"stock": "қолдиқ",
"cost": "таннарх",
"perU": "бирлиги",
"sup": "Таъминотчи",
"choose": "— таъминотчини танланг —",
"newSup": "＋ Янги",
"cur": "Ҳужжат валютаси",
"uzs": "Сўм",
"usd": "Доллар $",
"date": "Сана",
"rate": "Курс $",
"exps": "Таннархга кирувчи харажатлар",
"expNote": "Ҳайдовчи, ишчи, пул ўтказиш учун почта ва бошқа харажатлар товарларга суммага мутаносиб бўлинади ва уларнинг таннархига киради. Таъминотчига қарз бўлиб ёзилмайди.",
"drv": "Ҳайдовчи",
"wrk": "Ишчи",
"post": "Почта (пул ўтказиш)",
"other": "Бошқа харажат",
"expName": "Харажат тури",
"expAcc": "Харажатлар қайси кассадан тўланган",
"expNone": "Харажат йўқ",
"expTot": "Жами харажатлар",
"batch": "Кирим таннархи (товарлар + харажатлар)",
"paid": "Таъминотчига дарҳол берилган",
"all": "Ҳаммаси",
"acc": "Касса",
"due": "Қарзни тўлаш муддати",
"dueNote": "Кўрсатилмаса — ҳужжат санасидан {n} кун.",
"note": "Изоҳ",
"now": "Ҳозир:",
"weOwe": "биз қарздормиз",
"owesUs": "биздан қарздор",
"settled": "ҳисоб-китоб ёпилган",
"nsT": "Янги таъминотчи",
"name": "Номи *",
"phone": "Телефон",
"supCur": "Ҳисоб-китоб валютаси",
"save": "Сақлаш",
"cancel": "Бекор қилиш",
"needName": "Номини киритинг",
"npT": "Янги товар",
"pcur": "Товар сўмликми ёки валюталикми? *",
"pS": "Сўмлик (сўм)",
"pU": "Валюталик ($)",
"needCur": "Танланг: товар сўмлик ёки валюталик",
"unit": "Ўлчов бирлиги",
"grp": "Гуруҳ",
"box": "Қутидаги дона сони",
"code": "Штрих-код",
"sellS": "Сотиш нархи, сўм",
"sellU": "Сотиш нархи, $",
"buyS": "Харид нархи, сўм",
"buyU": "Харид нархи, $",
"dup": "«{n}» товари аллақачон бор. Уни киримга қўшайми?",
"add2": "Қўшиш",
"dupCode": "Бу штрих-код «{n}» товарида бор",
"created": "Товар яратилди — сонини ва нархини киритинг",
"supMade": "Таъминотчи яратилди",
"added": "Қўшилди: ",
"onlyPurch": "Янги товар фақат таъминотчидан киримда яратилади: Таъминотчилар → «+» → Товар кирими",
"noRight": "Бу амалга ҳуқуқ йўқ",
"kindS": "Сўмлик товар",
"kindU": "Валюталик товар",
"docCost": "Харажатлар билан таннарх",
"plusExp": "+ харажат",
"lines": "Товар қўшинг",
"expNoName": "Харажат турини киритинг",
"scanT": "Киримга сканерлаш",
"notFound": "топилмади — товар яратинг",
"newExpPh": "Масалан: Божхона",
"theme": "Кўриниш",
"thSolid": "Бир рангли",
"thTwo": "Икки рангли",
"thGrad": "Градиент",
"thStd": "Стандарт",
"thNote": "Мавзу шу телефонда сақланади."
},
"tj": {
"paidC": "Ба таъминкунанда фавран дода шуд, {c}",
"uzsS": "сӯм",
"fAll": "Ҳама",
"fS": "Сӯмӣ",
"fU": "Асъорӣ",
"needKind": "Навъи моли «{n}»-ро интихоб кунед: сӯмӣ ё асъорӣ",
"sep2": "Асъори дуюм ҳамчун пардохти алоҳида сабт мешавад ва қарзро дар ҳамин асъор тағйир медиҳад.",
"goSup": "Воридот дар ин ҷо сабт мешавад: «+» → Воридоти мол",
"goods": "Молҳо",
"no": "№",
"prod": "Мол",
"qty": "Миқдор",
"price": "Нарх",
"sum": "Маблағ",
"total": "Ҳамагӣ",
"add": "Илова кардани мол",
"find": "Ном ё штрих-код",
"scan": "Скан",
"createQ": "＋ Сохтани моли нав «{q}»",
"createN": "＋ Сохтани моли нав",
"empty": "Ҳоло мол нест — молро дар поён ёбед ё созед.",
"stock": "бақ.",
"cost": "арзиши аслӣ",
"perU": "барои воҳид",
"sup": "Таъминкунанда",
"choose": "— таъминкунандаро интихоб кунед —",
"newSup": "＋ Нав",
"cur": "Асъори ҳуҷҷат",
"uzs": "Сӯм",
"usd": "Доллар $",
"date": "Сана",
"rate": "Қурби $",
"exps": "Хароҷот ба арзиши аслӣ",
"expNote": "Ронанда, коргар, почта барои интиқоли пул ва дигар хароҷот ба молҳо мутаносибан ба маблағ тақсим шуда, ба арзиши аслии онҳо медароянд. Ба қарзи таъминкунанда илова намешаванд.",
"drv": "Ронанда",
"wrk": "Коргар",
"post": "Почта (интиқоли пул)",
"other": "Хароҷоти дигар",
"expName": "Навъи хароҷот",
"expAcc": "Хароҷот аз кадом касса пардохт шуд",
"expNone": "Хароҷот нест",
"expTot": "Ҳамагӣ хароҷот",
"batch": "Арзиши аслии воридот (мол + хароҷот)",
"paid": "Ба таъминкунанда фавран дода шуд",
"all": "Ҳама",
"acc": "Касса",
"due": "Мӯҳлати пардохти қарз",
"dueNote": "Агар нишон надиҳед — {n} рӯз аз санаи ҳуҷҷат.",
"note": "Шарҳ",
"now": "Ҳозир:",
"weOwe": "мо қарздорем",
"owesUs": "ба мо қарздор",
"settled": "ҳисоббаробаркунӣ баста",
"nsT": "Таъминкунандаи нав",
"name": "Ном *",
"phone": "Телефон",
"supCur": "Асъори ҳисоббаробаркунӣ",
"save": "Сабт кардан",
"cancel": "Бекор кардан",
"needName": "Номро нишон диҳед",
"npT": "Моли нав",
"pcur": "Мол бо сӯм аст ё бо асъор? *",
"pS": "Бо сӯм (сӯм)",
"pU": "Бо асъор ($)",
"needCur": "Интихоб кунед: мол бо сӯм ё бо асъор",
"unit": "Воҳид",
"grp": "Гурӯҳ",
"box": "Шумораи дона дар қуттӣ",
"code": "Штрих-код",
"sellS": "Нархи фурӯш, сӯм",
"sellU": "Нархи фурӯш, $",
"buyS": "Нархи харид, сӯм",
"buyU": "Нархи харид, $",
"dup": "Моли «{n}» аллакай ҳаст. Онро ба воридот илова кунем?",
"add2": "Илова кардан",
"dupCode": "Ин штрих-код дар моли «{n}» ҳаст",
"created": "Мол сохта шуд — миқдор ва нархро нишон диҳед",
"supMade": "Таъминкунанда сохта шуд",
"added": "Илова шуд: ",
"onlyPurch": "Моли нав танҳо дар воридот аз таъминкунанда сохта мешавад: Таъминкунандагон → «+» → Воридоти мол",
"noRight": "Барои ин амал ҳуқуқ нест",
"kindS": "Моли сӯмӣ",
"kindU": "Моли асъорӣ",
"docCost": "Арзиши аслӣ бо хароҷот",
"plusExp": "+ хароҷот",
"lines": "Мол илова кунед",
"expNoName": "Навъи хароҷотро нишон диҳед",
"scanT": "Сканкунӣ ба воридот",
"notFound": "ёфт нашуд — мол созед",
"newExpPh": "Масалан: Гумрук",
"theme": "Намуди зоҳирӣ",
"thSolid": "Якранга",
"thTwo": "Дуранга",
"thGrad": "Градиент",
"thStd": "Стандартӣ",
"thNote": "Мавзӯъ дар ҳамин телефон нигоҳ дошта мешавад."
}
};
  const t = TT[LANG] || TT.ru;
  const esc = s => O.f(s == null ? "" : String(s));
  const $ = s => document.querySelector(s);
  const toast = s => { try { O.U(s); } catch (e) {} };
  const num = v => O.ot(v);
  const role = () => { try { return (O.X_rl && O.X_rl()) || "owner"; } catch (e) { return "owner"; } };
  const canProd = () => ["owner", "wh", "acc"].includes(role());
  const canSup = () => ["owner", "acc"].includes(role());
  const rnd = (v, cur) => cur === "USD" ? Math.round(v * 100) / 100 : Math.round(v);
  const rate = () => +O.l.rate || O.A() || 1;
  const conv = (v, from, to, r) => from === to ? v : to === "USD" ? v / r : v * r;
  const fmtIn = v => (v === "" || v == null || !(+v)) ? "" : String(+(+v).toFixed(4));
  const KIND = { drv: "drv", wrk: "wrk", post: "post" };
  const expName = e => (e && e.k && t[e.k]) || (e && e.c) || "";

  /* ---------- стили ---------- */
  const css = document.createElement("style");
  css.textContent = `
.x4 h3{margin:16px 0 6px}
.x4seg{display:flex;gap:6px}.x4seg button{flex:1;min-height:38px;border-radius:10px;border:1px solid var(--line);background:var(--card);font:600 14px Inter,system-ui,sans-serif;color:var(--ink)}
.x4seg button.on{background:var(--pri);border-color:var(--pri);color:#fff}
.x4row{display:flex;gap:6px;align-items:stretch}.x4row>select,.x4row>input{flex:1}.x4row>.btn{flex:none;white-space:nowrap}
.x4tb{border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card)}
.x4r{display:grid;grid-template-columns:26px minmax(0,1fr) minmax(0,1fr) minmax(0,1.25fr) 30px;grid-template-areas:"no nm nm nm x" ". q p s .";gap:4px 6px;padding:7px 6px;border-top:1px solid var(--line);align-items:center}
.x4r.h{border-top:0;background:var(--pri2);color:var(--prit);font:700 12px Inter,system-ui,sans-serif;padding:6px}
.x4r.f{background:var(--pri2);font-weight:700}
.x4r>.no{grid-area:no;text-align:center;color:var(--mut);font-size:12px}.x4r>.nm{grid-area:nm}.x4r>.q{grid-area:q}.x4r>.p{grid-area:p}.x4r>.s{grid-area:s}.x4r>.x{grid-area:x}
.x4r.h>.q,.x4r.h>.p,.x4r.h>.s,.x4r.f>.s,.x4r.f>.q{text-align:right}
.x4r .nm b{display:block;font-weight:600;font-size:14px;line-height:1.25}.x4r .nm small{display:block;color:var(--mut);font-size:11.5px}
.x4r input{width:100%;min-height:36px;padding:5px 7px;text-align:right;font-size:14px;border-radius:8px}
.x4r .x{border:0;background:none;color:var(--bad);font-size:20px;line-height:1;padding:0}
.x4r:nth-child(even):not(.h):not(.f){background:color-mix(in srgb,var(--pri2) 35%,transparent)}
@media(min-width:560px){.x4r{grid-template-columns:30px minmax(0,1fr) 82px 104px 120px 30px;grid-template-areas:"no nm q p s x"}}
.x4bd{display:inline-block;font:700 10px/1 Inter,system-ui,sans-serif;padding:2px 5px;border-radius:6px;margin-left:4px;vertical-align:1px;background:var(--okbg);color:var(--ok)}
.x4bd.u{background:var(--warnbg);color:var(--warn)}
.x4res{margin-top:6px;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--card)}
.x4res:empty{display:none}
.x4res button{display:flex;width:100%;gap:8px;align-items:center;border:0;border-top:1px solid var(--line);background:none;padding:9px 10px;text-align:left;font:14px Inter,system-ui,sans-serif;color:var(--ink)}
.x4res button:first-child{border-top:0}.x4res button .m{flex:1}.x4res button small{display:block;color:var(--mut);font-size:12px}
.x4res button.cr{color:var(--pri);font-weight:700}
.x4e{display:grid;grid-template-columns:minmax(0,1.9fr) minmax(0,1fr) 68px 26px;gap:6px;padding:7px 6px;border-top:1px solid var(--line);align-items:center}
.x4e.h{border-top:0;background:var(--pri2);color:var(--prit);font:700 12px Inter,system-ui,sans-serif;padding:6px}
.x4e input,.x4e select{width:100%;min-height:36px;padding:5px 7px;font-size:14px;border-radius:8px}.x4e input.a{text-align:right}
.x4e .x{border:0;background:none;color:var(--bad);font-size:20px;line-height:1;padding:0}
.x4chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 0}.x4chips button{border:1px dashed var(--pri);background:var(--card);color:var(--pri);border-radius:99px;padding:7px 11px;font:600 13px Inter,system-ui,sans-serif}
.x4kp{display:flex;gap:6px;margin-top:4px}.x4kp button{border:1px solid var(--warn);background:var(--warnbg);color:var(--warn);border-radius:8px;padding:6px 9px;font:700 12px Inter,system-ui,sans-serif}
.x4sum{margin-top:8px;padding:10px 12px;border-radius:12px;background:var(--pri2);color:var(--prit);font-size:13.5px}
.x4sum b{color:var(--ink)}
.x4dlg{position:fixed;inset:0;z-index:44;background:#00000066;display:flex;align-items:flex-end;justify-content:center}
.x4dlg>div{background:var(--card);color:var(--ink);width:100%;max-width:560px;max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}
.x4dlg h2{margin:0 0 6px;font-size:18px}.x4dlg .bts{display:flex;gap:8px;margin-top:14px}.x4dlg .bts .btn{flex:1}
.x4cur{display:flex;gap:8px}.x4cur button{flex:1;min-height:52px;border-radius:12px;border:2px solid var(--line);background:var(--card);font:700 15px Inter,system-ui,sans-serif;color:var(--ink)}
.x4cur button.on{border-color:var(--pri);background:var(--pri2);color:var(--prit)}.x4cur.bad button{border-color:var(--bad)}
.x4th .x4seg{margin-bottom:10px}.x4sw{display:flex;flex-wrap:wrap;gap:10px}
.x4sw button{width:46px;height:46px;border-radius:50%;border:3px solid var(--card);box-shadow:0 0 0 1px var(--line);padding:0}
.x4sw button.on{box-shadow:0 0 0 3px var(--ink)}
`;
  document.head.appendChild(css);

  /* =====================================================================
     1. ОФОРМЛЕНИЕ
     ===================================================================== */
  const TH = {
    solid: [["#e83e8c"], ["#2563eb"], ["#16a34a"], ["#7c3aed"], ["#ea580c"], ["#0d9488"], ["#dc2626"], ["#334155"]],
    two: [["#2563eb", "#f97316"], ["#15803d", "#ca8a04"], ["#6d28d9", "#ec4899"], ["#0f766e", "#f43f5e"], ["#1e3a8a", "#d4a017"], ["#b91c1c", "#334155"], ["#e83e8c", "#1f2937"]],
    grad: [["#ff7eb0", "#e0357a"], ["#ff5f6d", "#ffa040"], ["#1fa2ff", "#0f6bd8"], ["#11998e", "#2fbf71"], ["#7f00ff", "#e100ff"], ["#e65c00", "#f0a020"], ["#141e30", "#4b6cb7"]]
  };
  const TK = "optom_theme";
  const thGet = () => { try { return JSON.parse(localStorage.getItem(TK) || "null"); } catch (e) { return null; } };
  const thSet = v => { try { v ? localStorage.setItem(TK, JSON.stringify(v)) : localStorage.removeItem(TK); } catch (e) {} };
  const hex = h => { h = h.replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const mix = (a, b, k) => { const x = hex(a), y = hex(b); return "#" + x.map((v, i) => Math.round(v * (1 - k) + y[i] * k).toString(16).padStart(2, "0")).join(""); };
  const alpha = (a, k) => "rgba(" + hex(a).join(",") + "," + k + ")";
  const isDark = () => { const d = document.documentElement.dataset.theme; if (d === "dark") return true; if (d === "light") return false; try { return matchMedia("(prefers-color-scheme: dark)").matches; } catch (e) { return false; } };
  function thApply() {
    const v = thGet();
    let st = document.getElementById("x4thcss");
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!v || !TH[v.m] || !TH[v.m][v.i]) { if (st) st.remove(); if (meta) meta.content = isDark() ? "#170f14" : "#fff6f9"; return; }
    const c = TH[v.m][v.i], A = c[0], B = c[1] || c[0], dk = isDark();
    const pri = dk ? mix(A, "#ffffff", .25) : A;
    const vars = dk
      ? `--pri:${pri};--pri2:${mix(A, "#121212", .72)};--prit:${mix(A, "#ffffff", .55)};--band:${mix(A, "#000000", .25)};--bg:${mix(A, "#101010", .9)};--card:${mix(A, "#1b1b1b", .88)};--line:${mix(A, "#2a2a2a", .8)}`
      : `--pri:${A};--pri2:${mix(A, "#ffffff", .86)};--prit:${mix(A, "#000000", .25)};--band:${A};--bg:${mix(A, "#ffffff", .955)};--line:${mix(A, "#ffffff", .85)};--ink:${mix(A, "#1a1a1a", .88)};--mut:${mix(A, "#7a7a7a", .8)}`;
    const big = v.m === "grad" ? `linear-gradient(135deg,${A},${B})` : v.m === "two" ? B : A;
    let s = `:root{${vars}}
.hero,.hc.vio,.coav,.lockscreen{background:${big}!important}
.hc.vio{box-shadow:0 8px 22px ${alpha(B, .3)}!important}
.fab,.vbig{background:${v.m === "solid" ? A : big}!important;box-shadow:0 6px 18px ${alpha(B, .4)}!important}
.seg button.on{background:${v.m === "grad" ? big : A}!important;border-color:${A}!important;box-shadow:0 3px 10px ${alpha(A, .3)}!important}
.btn.p{background:${v.m === "grad" ? big : A};border-color:${A}}`;
    if (v.m !== "solid") s += `
.top{background:${big}!important;color:#fff}.top h1{color:#fff}.top .rt{background:rgba(255,255,255,.22);color:#fff}
nav.tb button.on{color:${v.m === "two" ? B : A}}nav.tb button.on:before{background:${big}}`;
    if (!st) { st = document.createElement("style"); st.id = "x4thcss"; document.head.appendChild(st); }
    st.textContent = s;
    if (meta) meta.content = v.m === "solid" ? (dk ? mix(A, "#101010", .9) : mix(A, "#ffffff", .955)) : (v.m === "two" ? B : A);
  }
  thApply();
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", thApply); } catch (e) {}
  new MutationObserver(thApply).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  let thTab = null;
  function thHTML() {
    const v = thGet(), m = thTab || (v && v.m) || "solid";
    const sw = (c, i) => {
      const bg = m === "grad" ? `linear-gradient(135deg,${c[0]},${c[1]})` : m === "two" ? `linear-gradient(135deg,${c[0]} 50%,${c[1]} 50%)` : c[0];
      return `<button data-x4th="${m}" data-i="${i}" class="${v && v.m === m && v.i === i ? "on" : ""}" style="background:${bg}" aria-label="${i + 1}"></button>`;
    };
    return `<h3>${esc(t.theme)}</h3><div class="box x4th" id="x4th"><div class="x4seg">${[["solid", t.thSolid], ["two", t.thTwo], ["grad", t.thGrad]].map(([k, n]) => `<button data-x4tt="${k}" class="${m === k ? "on" : ""}">${esc(n)}</button>`).join("")}</div>
<div class="x4sw">${TH[m].map(sw).join("")}</div><div class="bts" style="margin-top:10px"><button class="btn sm ${v ? "" : "p"}" data-x4th="std">${esc(t.thStd)}</button></div><p class="note">${esc(t.thNote)}</p></div>`;
  }
  function thRedraw() { const b = document.getElementById("x4th"); if (b) b.outerHTML = thHTML().replace(/^<h3>[^<]*<\/h3>/, ""); }

  // Профиль: блок «Оформление» после выбора языка; наценку по умолчанию убираем
  if (O.V && O.V.more && !O.V.more.x4) {
    const orig = O.V.more;
    O.V.more = function () {
      let h = orig.apply(this, arguments);
      h = h.replace(/<div><label>[^<]*<\/label><input data-s="mk"[^>]*><\/div>/, "");
      const i = h.indexOf('data-a="lang"');
      const j = i >= 0 ? h.indexOf("<h3>", i) : -1;
      return j >= 0 ? h.slice(0, j) + thHTML() + h.slice(j) : h + thHTML();
    };
    O.V.more.x4 = 1;
  }

  /* =====================================================================
     2. ТОВАР: сумовой / валютный, без наценки, создание только в приходе
     ===================================================================== */
  const kindBadge = p => p && p.cur ? `<span class="x4bd ${p.cur === "USD" ? "u" : ""}">${p.cur === "USD" ? "$" : esc(t.uzs)}</span>` : "";

  // карточка товара (Склад → товар → Изменить)
  function prodCard() {
    const box = $("#shC"), k = O.k;
    if (!box || !k || $("#sh").hidden) return;
    const buy = box.querySelector('[data-pf="buy"]');
    if (!buy || box.querySelector("#x4pcur")) return;
    if (!k.id) { // новый товар — только в приходе
      O.at(); toast(t.onlyPurch); return;
    }
    const mk = box.querySelector("#mk"); if (mk) { const r = mk.closest(".row2"); r ? r.remove() : mk.remove(); }
    const lab = el => { const p = el && el.previousElementSibling; return p && p.tagName === "LABEL" ? p : null; };
    const p1 = box.querySelector('[data-pf="p1"]'), p2 = box.querySelector('[data-pf="p2"]');
    const lb = lab(buy);
    const w = document.createElement("div");
    w.innerHTML = `<label>${esc(t.pcur)}</label><div class="x4cur" id="x4pcur"><button type="button" data-x4pc="UZS">${esc(t.pS)}</button><button type="button" data-x4pc="USD">${esc(t.pU)}</button></div>
<label id="x4buyl"></label><input id="x4buy" inputmode="decimal">`;
    (lb || buy).before(...w.childNodes);
    buy.hidden = true; if (lb) lb.hidden = true;
    const note = p1 && p1.closest(".g2") && p1.closest(".g2").nextElementSibling;
    if (note && note.classList.contains("note")) note.remove();
    pcSync();
  }
  function pcSync() {
    const box = $("#shC"), k = O.k;
    if (!box || !k) return;
    const p1 = box.querySelector('[data-pf="p1"]'), p2 = box.querySelector('[data-pf="p2"]');
    const c = k.cur;
    box.querySelectorAll("[data-x4pc]").forEach(b => b.classList.toggle("on", b.dataset.x4pc === c));
    const d1 = p1 && p1.parentElement, d2 = p2 && p2.parentElement;
    if (d1) d1.hidden = c === "USD";
    if (d2) d2.hidden = c === "UZS";
    const bl = $("#x4buyl"), bi = $("#x4buy");
    if (bl && bi) {
      const uz = c === "UZS";
      bl.textContent = uz ? t.buyS : t.buyU;
      const v = uz ? (+k.bs || Math.round((+k.buy || 0) * O.A())) : (+k.buy || 0);
      if (document.activeElement !== bi) bi.value = v ? String(v) : "";
    }
  }
  document.addEventListener("input", ev => {
    const el = ev.target;
    if (el && el.id === "x4buy" && O.k) {
      const v = num(el.value), k = O.k;
      if (k.cur === "UZS") { k.bs = v; k.buy = Math.round(v / O.A() * 1e4) / 1e4; } else { k.buy = v; delete k.bs; }
    }
  });
  // сохранение карточки: у сумового товара нет валютного прайса и наоборот
  window.addEventListener("click", ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-a="saveprod"]');
    if (!b || !O.k) return;
    const k = O.k;
    if (!k.id) { ev.preventDefault(); ev.stopImmediatePropagation(); O.at(); toast(t.onlyPurch); return; }
    if (k.cur === "UZS") k.p2 = 0; else if (k.cur === "USD") { k.p1 = 0; delete k.bs; }
  }, true);
  // «Новый товар» вне прихода: из меню «+», кнопка «+» на складе, создание при сканировании
  window.addEventListener("click", ev => {
    const b = ev.target && ev.target.closest && ev.target.closest("[data-a]");
    if (!b) return;
    const a = b.dataset.a;
    const stockFab = a === "fab" && O.p.tab === "stock";
    if (a === "newprod" || stockFab) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      if (stockFab && canProd()) { // приход — только в разделе «Поставщики»
        const p = O.p; p.tab = "sup"; p.seg = "s"; p.cf = "all"; p.stack = [{ v: "sup" }]; p.q = "";
        O.L(); scrollTo(0, 0); toast(t.goSup);
      } else toast(t.onlyPurch);
      return;
    }
    if (a === "scnew") {
      ev.preventDefault(); ev.stopImmediatePropagation();
      const nm = ($("#scnn") && $("#scnn").value.trim()) || "";
      if (isP() && canProd()) { try { O.Lt(); } catch (e) {} newProd(nm, ""); }
      else toast(t.onlyPurch);
    }
  }, true);
  const css2 = document.createElement("style");
  css2.textContent = '.qm [data-a="newprod"]{display:none!important}';
  document.head.appendChild(css2);

  // вид товара: «Сумовой товар» / «Валютный товар»
  if (O.V && O.V.prod && !O.V.prod.x4) {
    const orig = O.V.prod;
    O.V.prod = function (a) {
      let h = orig.apply(this, arguments);
      const p = O.J(a && a.id);
      if (p && p.cur) h = h.replace('<section class="hero"><small>', `<section class="hero"><small>${esc(p.cur === "USD" ? t.kindU : t.kindS)} · `);
      return h;
    };
    O.V.prod.x4 = 1;
  }

  /* =====================================================================
     3. ПРИХОД ТОВАРА — ТАБЛИЦЕЙ, КАК В 1С
     ===================================================================== */
  const isP = () => { const l = O.l; return !!(l && l.t === "purch" && Array.isArray(l.lines)); };
  let fq = "", fk = "";
  const is1c = () => (O.d.prods || []).some(p => p.src === "1c");
  // у товара ещё не указан вид — выбираем прямо в строке прихода
  const kindPick = p => p && !p.cur && !is1c() ? `<span class="x4kp"><button data-x4k="UZS" data-id="${esc(p.id)}">${esc(t.pS)}</button><button data-x4k="USD" data-id="${esc(p.id)}">${esc(t.pU)}</button></span>` : "";
  // смена валюты документа: цены пересчитываются, оплаты остаются каждая в своей валюте
  function setCur(to) {
    const l = O.l, from = l.cur;
    if (to === from) return;
    for (const s of l.lines) s.pr = rnd(conv(+s.pr || 0, from, to, rate()), to);
    l.cur = to;
    if (!(window.OPT7 && OPT7.swap(l)) && +l.paid) l.paid = rnd(conv(+l.paid, from, to, rate()), to);
  }

  // распределение расходов: на единицу товара строки, в валюте документа (как X_pe в ядре)
  function expTotal(l) {
    const r = +l.rate || O.A() || 1; let x = 0;
    for (const e of l.exps || []) x += conv(+e.a || 0, e.cur || l.cur, l.cur, r);
    return x;
  }
  function perUnit(l, s) {
    const x = expTotal(l); if (!x) return 0;
    const T = O.N(l);
    if (T > 0) return x * (+s.pr || 0) / T;
    const q = l.lines.reduce((a, b) => a + (+b.q || 0), 0);
    return q > 0 ? x / q : 0;
  }

  function sups() {
    return (O.d.parts || []).filter(c => c.t === "s" || c.t === "cs").sort((a, b) => String(a.n).localeCompare(String(b.n)));
  }
  function debtHTML() {
    const l = O.l; if (!l.pid) return "";
    const b = O.ct(l.pid), s = O.tt(b), mx = window.OPT7 && OPT7.mixed(b);
    if (mx) return esc(t.now + " " + mx);
    const parts = [];
    if (Math.abs(b.UZS) >= .5) parts.push(O.Z(Math.abs(b.UZS)));
    if (Math.abs(b.USD) >= .005) parts.push(O.y(Math.abs(b.USD)));
    return esc(t.now) + " " + (s < -.004 ? esc(t.weOwe) + " " : s > .004 ? esc(t.owesUs) + " " : "") + (parts.join(" · ") || esc(t.settled));
  }

  function rowHTML(s, i) {
    const l = O.l, p = O.J(s.p), st = (O.O().st || {})[s.p] || 0, cu = l.cur;
    const pu = perUnit(l, s);
    const info = [`${esc(t.stock)} ${O.P(st)} ${esc((p && p.u) || "")}`];
    if (pu > 0) info.push(`${esc(t.cost)} <b style="display:inline;font-size:inherit;color:var(--ink)">${O.C(rnd((+s.pr || 0) + pu, cu === "USD" ? "USD" : "UZS") , cu)}</b> ${esc(t.perU)}`);
    return `<div class="x4r" data-row="${i}"><span class="no">${i + 1}</span><div class="nm"><b>${esc((p && p.n) || "?")}${kindBadge(p)}</b><small id="x4i${i}">${info.join(" · ")}</small>${kindPick(p)}</div>
<input class="q" inputmode="decimal" data-x4q="${i}" value="${esc(fmtIn(s.q))}" placeholder="0" aria-label="${esc(t.qty)}">
<input class="p" inputmode="decimal" data-x4p="${i}" value="${esc(fmtIn(s.pr))}" placeholder="0" aria-label="${esc(t.price)}">
<input class="s" inputmode="decimal" data-x4s="${i}" value="${esc(fmtIn(rnd((+s.q || 0) * (+s.pr || 0), cu)))}" placeholder="0" aria-label="${esc(t.sum)}">
<button class="x" data-x4rm="${i}" aria-label="×">×</button></div>`;
  }
  function tableHTML() {
    const l = O.l;
    const head = `<div class="x4r h"><span class="no">${esc(t.no)}</span><span class="nm">${esc(t.prod)}</span><span class="q">${esc(t.qty)}</span><span class="p">${esc(t.price)}</span><span class="s">${esc(t.sum)}</span><span class="x"></span></div>`;
    if (!l.lines.length) return `<div class="x4tb">${head}<p class="note" style="padding:10px;margin:0">${esc(t.empty)}</p></div>`;
    const tq = l.lines.reduce((a, s) => a + (+s.q || 0), 0);
    return `<div class="x4tb">${head}${l.lines.map(rowHTML).join("")}<div class="x4r f"><span class="no"></span><span class="nm">${esc(t.total)}</span><span class="q" id="x4tq">${O.P(+tq.toFixed(3))}</span><span class="p"></span><span class="s" id="x4ts">${O.C(O.N(l), l.cur)}</span><span class="x"></span></div></div>`;
  }
  function expHTML() {
    const l = O.l, ex = l.exps || [];
    const names = [...new Set([...(O.d.set.pexp || []), ...(O.d.docs || []).flatMap(d => (d.exps || []).filter(e => !e.k).map(e => e.c))].filter(Boolean))];
    let h = `<div class="x4tb">`;
    if (ex.length) {
      h += `<div class="x4e h"><span>${esc(t.expName)}</span><span style="text-align:right">${esc(t.sum)}</span><span></span><span></span></div>`;
      h += ex.map((e, i) => `<div class="x4e"><input data-x4en="${i}" value="${esc(expName(e))}" list="x4exl" placeholder="${esc(t.newExpPh)}"${e.k ? " readonly" : ""}>
<input class="a" inputmode="decimal" data-x4ea="${i}" value="${esc(fmtIn(e.a))}" placeholder="0">
<select data-x4ec="${i}"><option value="UZS" ${(e.cur || l.cur) === "UZS" ? "selected" : ""}>${esc(t.uzs)}</option><option value="USD" ${(e.cur || l.cur) === "USD" ? "selected" : ""}>$</option></select>
<button class="x" data-x4erm="${i}" aria-label="×">×</button></div>`).join("");
    } else h += `<p class="note" style="padding:10px;margin:0">${esc(t.expNone)}</p>`;
    h += `</div><datalist id="x4exl">${names.map(n => `<option value="${esc(n)}">`).join("")}</datalist>`;
    h += `<div class="x4chips"><button data-x4ea2="drv">＋ ${esc(t.drv)}</button><button data-x4ea2="wrk">＋ ${esc(t.wrk)}</button><button data-x4ea2="post">＋ ${esc(t.post)}</button><button data-x4ea2="">＋ ${esc(t.other)}</button></div>`;
    if (ex.length) {
      const xacc = (ex[0] && ex[0].acc) || l.xacc || "cash";
      h += `<label>${esc(t.expAcc)}</label><select data-x4xacc="1">${Object.entries(O.ht).map(([c, n]) => `<option value="${c}" ${xacc === c ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>`;
    }
    return h;
  }
  function sumHTML() {
    const l = O.l, ex = l.exps || [];
    const by = { UZS: 0, USD: 0 };
    for (const e of ex) by[e.cur || l.cur] += +e.a || 0;
    const xt = expTotal(l), g = O.N(l);
    const parts = []; if (by.UZS) parts.push(O.Z(by.UZS)); if (by.USD) parts.push(O.y(by.USD));
    return `<div class="x4sum">${esc(t.goods)}: <b>${O.C(g, l.cur)}</b><br>${esc(t.expTot)}: <b>${parts.join(" + ") || "0"}</b>${parts.length && (by.UZS && l.cur === "USD" || by.USD && l.cur === "UZS") ? ` ≈ ${O.C(xt, l.cur)}` : ""}<br>${esc(t.batch)}: <b>${O.C(g + xt, l.cur)}</b></div>`;
  }
  function resHTML() {
    const q = fq.trim().toLowerCase(), st = O.O().st || {}, l = O.l;
    const L = (O.d.prods || []).filter(a => !fk || a.cur === fk).filter(a => !q || (a.n + " " + (a.code || "") + " " + (a.g || "")).toLowerCase().includes(q)).sort((a, b) => a.n.localeCompare(b.n)).slice(0, q ? 30 : 6);
    let h = L.map(a => `<button data-x4add="${esc(a.id)}"><span class="m">${esc(a.n)}${kindBadge(a)}<small>${esc(t.stock)} ${O.P(st[a.id] || 0)} ${esc(a.u || "")}</small></span><span class="mut">${(+O.Bt(a, "purch", l.cur, rate())) ? O.C(+O.Bt(a, "purch", l.cur, rate()), l.cur) : ""}</span><b style="color:var(--pri)">＋</b></button>`).join("");
    if (canProd()) h += `<button class="cr" data-x4new="1">${esc(q ? t.createQ.replace("{q}", fq.trim()) : t.createN)}</button>`;
    return h;
  }

  function draw() {
    const box = $("#shC"), l = O.l;
    if (!box || !isP()) return;
    if (!Array.isArray(l.exps)) l.exps = [];
    const two = window.OPT7 && OPT7.init(l), lb = c => `<label${c === "USD" ? ' class="x7usd"' : ""}>${esc(t.paidC.split("{c}").join(c === "USD" ? "$$$$$" : t.uzsS))}</label>`;
    const S = sups();
    const ae = document.activeElement, keep = ae && ae.id === "x4fq";
    box.innerHTML = `<div class="x4" id="x4p">
<div class="g2"><div><label>${esc(t.date)}</label><input type="date" data-x4f="date" value="${esc(l.date)}"></div><div><label>${esc(t.rate)}</label><input inputmode="decimal" data-x4f="rate" value="${esc(l.rate)}"></div></div>
<label>${esc(t.sup)}</label><div class="x4row"><select data-x4f="pid"><option value="">${esc(t.choose)}</option>${S.map(c => `<option value="${esc(c.id)}" ${c.id === l.pid ? "selected" : ""}>${esc(c.n)}</option>`).join("")}</select>${canSup() ? `<button class="btn" data-x4ns="1">${esc(t.newSup)}</button>` : ""}</div>
<div class="note" id="x4debt">${debtHTML()}</div>
<label>${esc(t.cur)}</label><div class="x4seg"><button data-x4cur="UZS" class="${l.cur === "UZS" ? "on" : ""}">${esc(t.uzs)}</button><button data-x4cur="USD" class="${l.cur === "USD" ? "on" : ""}">${esc(t.usd)}</button></div>
<h3>${esc(t.goods)}</h3><div id="x4tbl">${tableHTML()}</div>
<label>${esc(t.add)}</label><div class="x4row"><input id="x4fq" type="search" autocomplete="off" enterkeyhint="go" placeholder="${esc(t.find)}" value="${esc(fq)}"><button class="btn" data-x4scan="1">${esc(t.scan)}</button></div>
<div class="x4seg" id="x4fk" style="margin-top:6px">${[["", t.fAll], ["UZS", t.fS], ["USD", t.fU]].map(([k, n]) => `<button data-x4fk="${k}" class="${fk === k ? "on" : ""}">${esc(n)}</button>`).join("")}</div>
<div class="x4res" id="x4res">${resHTML()}</div>
<h3>${esc(t.exps)}</h3><p class="note" style="margin:0 0 6px">${esc(t.expNote)}</p><div id="x4exp">${expHTML()}</div><div id="x4sum">${sumHTML()}</div>
<h3>${esc((O.F && O.F.pout && O.F.pout.n) || t.acc)}</h3>
${lb(l.cur)}<div class="x4row"><input inputmode="decimal" data-x4f="paid" value="${esc(fmtIn(l.paid))}" placeholder="0"><button class="btn" data-x4all="1">${esc(t.all)}</button></div>${two ? `${lb(l.cur === "USD" ? "UZS" : "USD")}<input inputmode="decimal" data-x4f="x2" value="${esc(fmtIn(l.x2))}" placeholder="0"><p class="note" style="margin:4px 0 0">${esc(t.sep2)}</p>` : ""}
<label>${esc(t.acc)}</label><select data-x4f="acc">${Object.entries(O.ht).map(([c, n]) => `<option value="${c}" ${(l.acc || "cash") === c ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
<label>${esc(t.due)}</label><input type="date" data-x4f="due" value="${esc(l.due || "")}"><p class="note" style="margin:4px 0 0">${esc(t.dueNote.replace("{n}", O.d.set.term || 14))}</p>
<label>${esc(t.note)}</label><input data-x4f="note" value="${esc(l.note || "")}">
<div id="fl" hidden></div><div id="fres" hidden></div><div id="fdebt" hidden></div></div>`;
    if (keep) { const q = $("#x4fq"); if (q) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (e) {} } }
    watchFl();
    try { O.lt(); } catch (e) {}
  }
  const F = () => (O.F && O.F.purch) || { n: "" };
  function redrawTable() { const w = $("#x4tbl"); if (w) w.innerHTML = tableHTML(); redrawSum(); }
  function redrawSum() { const w = $("#x4sum"); if (w) w.innerHTML = sumHTML(); try { O.lt(); } catch (e) {} }
  function redrawExp() { const w = $("#x4exp"); if (w) w.innerHTML = expHTML(); redrawSum(); }
  function redrawRes() { const w = $("#x4res"); if (w) w.innerHTML = resHTML(); }
  // обновить только расчётные клетки (не трогая поле, в которое пишут)
  function refreshCells(skip) {
    const l = O.l;
    l.lines.forEach((s, i) => {
      const si = document.querySelector(`[data-x4s="${i}"]`);
      if (si && si !== skip) si.value = fmtIn(rnd((+s.q || 0) * (+s.pr || 0), l.cur));
      const inf = document.getElementById("x4i" + i);
      if (inf) {
        const p = O.J(s.p), st = (O.O().st || {})[s.p] || 0, pu = perUnit(l, s);
        const info = [`${esc(t.stock)} ${O.P(st)} ${esc((p && p.u) || "")}`];
        if (pu > 0) info.push(`${esc(t.cost)} <b style="display:inline;font-size:inherit;color:var(--ink)">${O.C(rnd((+s.pr || 0) + pu, l.cur), l.cur)}</b> ${esc(t.perU)}`);
        inf.innerHTML = info.join(" · ");
      }
    });
    const tq = $("#x4tq"), ts = $("#x4ts");
    if (tq) tq.textContent = O.P(+l.lines.reduce((a, s) => a + (+s.q || 0), 0).toFixed(3));
    if (ts) ts.textContent = O.C(O.N(l), l.cur);
    redrawSum();
  }
  // встроенные функции программы иногда пишут строки в #fl (сканер, голос) — перерисовываем таблицу
  let flObs = null;
  function watchFl() {
    const fl = $("#fl");
    if (!fl) return;
    if (flObs) flObs.disconnect();
    flObs = new MutationObserver(() => { if (isP()) { redrawTable(); redrawRes(); } });
    flObs.observe(fl, { childList: true, subtree: true });
  }

  function addLine(id, focus) {
    const l = O.l, p = O.J(id);
    if (!p) return;
    let i = l.lines.findIndex(s => s.p === id);
    if (i >= 0) l.lines[i].q = (+l.lines[i].q || 0) + 1;
    else { l.lines.push({ p: id, q: 1, pr: +rnd(+O.Bt(p, "purch", l.cur, rate()) || 0, l.cur) }); i = l.lines.length - 1; }
    redrawTable();
    setTimeout(() => {
      const el = document.querySelector(`[data-x4${focus || "q"}="${i}"]`);
      if (el) { el.focus(); try { el.select(); } catch (e) {} el.scrollIntoView({ block: "center", behavior: "smooth" }); }
    }, 30);
  }

  // кнопки формы прихода
  window.addEventListener("click", async ev => {
    const el = ev.target && ev.target.closest && ev.target.closest("[data-x4pc],[data-x4cur],[data-x4k],[data-x4fk],[data-x4ns],[data-x4add],[data-x4new],[data-x4rm],[data-x4ea2],[data-x4erm],[data-x4all],[data-x4scan],[data-x4th],[data-x4tt]");
    if (!el) return;
    const D = el.dataset;
    if (D.x4pc && O.k) { O.k.cur = D.x4pc; pcSync(); return; }
    // оформление
    if (D.x4tt) { thTab = D.x4tt; thRedraw(); return; }
    if (D.x4th) {
      if (D.x4th === "std") { thSet(null); thTab = null; } else thSet({ m: D.x4th, i: +D.i });
      thApply(); thRedraw(); return;
    }
    if (!isP()) return;
    const l = O.l;
    if (D.x4cur) {
      if (D.x4cur === l.cur) return;
      setCur(D.x4cur); draw(); return;
    }
    if (D.x4fk !== undefined) {
      fk = D.x4fk;
      document.querySelectorAll("[data-x4fk]").forEach(b => b.classList.toggle("on", b.dataset.x4fk === fk));
      redrawRes(); return;
    }
    if (D.x4k) {
      const p = O.J(D.id);
      if (!canProd()) { toast(t.noRight); return; }
      if (p) { p.cur = D.x4k; O.z(); redrawTable(); redrawRes(); }
      return;
    }
    if (D.x4ns !== undefined) { newSup(); return; }
    if (D.x4add) { addLine(D.x4add); toast(t.added + ((O.J(D.x4add) || {}).n || "")); return; }
    if (D.x4new !== undefined) { const q = fq.trim(); const code = /^\d{6,}$/.test(q) ? q : ""; newProd(code ? "" : q, code); return; }
    if (D.x4rm !== undefined) { l.lines.splice(+D.x4rm, 1); redrawTable(); redrawRes(); return; }
    if (D.x4ea2 !== undefined) {
      const k = D.x4ea2, xacc = (l.exps[0] && l.exps[0].acc) || "cash";
      l.exps.push(k ? { k, c: t[k], a: 0, cur: "UZS", acc: xacc } : { c: "", a: 0, cur: "UZS", acc: xacc });
      redrawExp();
      setTimeout(() => { const i = l.exps.length - 1, e = document.querySelector(k ? `[data-x4ea="${i}"]` : `[data-x4en="${i}"]`); if (e) e.focus(); }, 30);
      return;
    }
    if (D.x4erm !== undefined) { l.exps.splice(+D.x4erm, 1); redrawExp(); refreshCells(); return; }
    if (D.x4all !== undefined) { l.paid = rnd(O.N(l), l.cur); const i = document.querySelector('[data-x4f="paid"]'); if (i) i.value = fmtIn(l.paid); try { O.lt(); } catch (e) {} return; }
    if (D.x4scan !== undefined) {
      O.pe(t.scanT, code => {
        const p = O.$t(code);
        if (p) { addLine(p.id); return { ok: true, msg: t.added + p.n }; }
        if (!canProd()) return { ok: false, msg: code + " — " + t.notFound };
        setTimeout(() => newProd("", code), 50);
        return { ok: false, close: true };
      }, true);
    }
  }, true);

  // поля формы прихода
  document.addEventListener("input", ev => {
    const el = ev.target;
    if (!el || !el.dataset || !isP()) return;
    const l = O.l, D = el.dataset;
    if (el.id === "x4fq") { fq = el.value; redrawRes(); return; }
    if (D.x4f) {
      const f = D.x4f;
      l[f] = f === "x2" || f === "paid" ? num(el.value) : el.value;
      if (f === "pid") {
        const s = O.E(l.pid);
        if (s && s.cur && s.cur !== l.cur && !l.lines.length) { setCur(s.cur); draw(); return; }
        const d = $("#x4debt"); if (d) d.innerHTML = debtHTML();
      }
      if (f === "rate") { refreshCells(); redrawRes(); }
      try { O.lt(); } catch (e) {}
      return;
    }
    if (D.x4q !== undefined) { const s = l.lines[+D.x4q]; if (s) { s.q = num(el.value); refreshCells(el); } return; }
    if (D.x4p !== undefined) { const s = l.lines[+D.x4p]; if (s) { s.pr = num(el.value); refreshCells(el); } return; }
    if (D.x4s !== undefined) { // сумма → цена = сумма / количество (как в 1С)
      const s = l.lines[+D.x4s];
      if (s) {
        const sm = num(el.value), q = +s.q || 0;
        if (q > 0) s.pr = Math.round(sm / q * 1e4) / 1e4;
        refreshCells(el);
        const pi = document.querySelector(`[data-x4p="${D.x4s}"]`); if (pi) pi.value = fmtIn(s.pr);
      }
      return;
    }
    if (D.x4en !== undefined) { const e = l.exps[+D.x4en]; if (e) { e.c = el.value; delete e.k; } return; }
    if (D.x4ea !== undefined) { const e = l.exps[+D.x4ea]; if (e) { e.a = num(el.value); refreshCells(); } return; }
    if (D.x4ec !== undefined) { const e = l.exps[+D.x4ec]; if (e) { e.cur = el.value; refreshCells(); } return; }
    if (D.x4xacc) { for (const e of l.exps) e.acc = el.value; l.xacc = el.value; return; }
  });
  document.addEventListener("change", ev => { // select в некоторых WebView шлёт только change
    const el = ev.target;
    if (el && el.tagName === "SELECT" && el.dataset && (el.dataset.x4f || el.dataset.x4ec !== undefined || el.dataset.x4xacc)) el.dispatchEvent(new Event("input", { bubbles: true }));
  });
  document.addEventListener("keydown", ev => {
    const el = ev.target;
    if (ev.key === "Enter" && el && el.id === "x4fq" && isP()) {
      ev.preventDefault();
      const q = fq.trim(); if (!q) return;
      const p = O.$t(q) || (O.d.prods || []).find(a => a.n.toLowerCase() === q.toLowerCase());
      if (p) { addLine(p.id); fq = ""; el.value = ""; redrawRes(); }
      else if (canProd()) newProd(/^\d{6,}$/.test(q) ? "" : q, /^\d{6,}$/.test(q) ? q : "");
    }
  });

  // сохранение прихода: чистим расходы, запоминаем новые виды расходов
  window.addEventListener("click", ev => {
    const b = ev.target && ev.target.closest && ev.target.closest('[data-a="savedoc"]');
    if (!b || !isP()) return;
    const l = O.l;
    if (!l.lines.some(s => +s.q > 0)) { ev.preventDefault(); ev.stopImmediatePropagation(); toast(t.lines); return; }
    if (!is1c()) {
      const nk = l.lines.filter(s => +s.q > 0).map(s => O.J(s.p)).find(p => p && !p.cur);
      if (nk) { ev.preventDefault(); ev.stopImmediatePropagation(); toast(t.needKind.replace("{n}", nk.n)); return; }
    }
    const ex = (l.exps || []).filter(e => +e.a > 0);
    if (ex.some(e => !String(e.c || "").trim() && !e.k)) { ev.preventDefault(); ev.stopImmediatePropagation(); toast(t.expNoName); return; }
    const acc = l.xacc || (ex[0] && ex[0].acc) || "cash";
    l.exps = ex.map(e => { const o = { c: String(e.c || t[e.k] || "").trim(), a: rnd(+e.a, e.cur || l.cur), cur: e.cur || l.cur, acc: e.acc || acc }; if (e.k) o.k = e.k; return o; });
    if (!l.exps.length) delete l.exps;
    delete l.xacc;
    const nw = (l.exps || []).filter(e => !e.k).map(e => e.c);
    if (nw.length) {
      const cur = O.d.set.pexp || [];
      const add = nw.filter(n => !cur.includes(n));
      if (add.length) O.d.set.pexp = [...cur, ...add].slice(-40);
    }
  }, true);

  // форма прихода появилась (новый, изменить, из голоса) — рисуем таблицу
  function hook() {
    const sh = $("#sh"), box = $("#shC");
    if (!sh || sh.hidden || !box) return;
    if (isP()) { if (!box.querySelector("#x4p")) { fq = ""; fk = ""; draw(); } }
    else prodCard();
  }
  new MutationObserver(() => { try { hook(); } catch (e) { console.error(e); } }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });

  /* ---------- мини-окна: новый поставщик, новый товар ---------- */
  function dlg(html) {
    close();
    const w = document.createElement("div");
    w.className = "x4dlg"; w.id = "x4dlg";
    w.innerHTML = `<div>${html}</div>`;
    w.addEventListener("click", e => { if (e.target === w) close(); });
    document.body.appendChild(w);
    const f = w.querySelector("input"); if (f) setTimeout(() => f.focus(), 50);
    return w;
  }
  function close() { const w = $("#x4dlg"); if (w) w.remove(); }

  function newSup() {
    if (!canSup()) return toast(t.noRight);
    const l = O.l;
    let cur = l.cur || "UZS";
    const w = dlg(`<h2>${esc(t.nsT)}</h2><label>${esc(t.name)}</label><input id="x4sn"><label>${esc(t.phone)}</label><input id="x4sp" inputmode="tel" placeholder="+998 …">
<label>${esc(t.supCur)}</label><div class="x4cur"><button data-c="UZS">${esc(t.uzs)}</button><button data-c="USD">${esc(t.usd)}</button></div>
<div class="bts"><button class="btn" data-x4cl="1">${esc(t.cancel)}</button><button class="btn p" data-x4ok="1">${esc(t.save)}</button></div>`);
    const sync = () => w.querySelectorAll("[data-c]").forEach(b => b.classList.toggle("on", b.dataset.c === cur));
    sync();
    w.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c) { cur = b.dataset.c; sync(); return; }
      if (b.dataset.x4cl) { close(); return; }
      if (b.dataset.x4ok) {
        const n = w.querySelector("#x4sn").value.trim();
        if (!n) return toast(t.needName);
        const s = { id: O.jt(), n, t: "s", ph: w.querySelector("#x4sp").value.trim(), adr: "", cur, ob: { UZS: 0, USD: 0 }, note: "", lim: 0, blk: false, cr: Date.now() };
        O.d.parts.push(s); O.z();
        close();
        if (isP()) {
          O.l.pid = s.id;
          if (!O.l.lines.length && cur !== O.l.cur) setCur(cur);
          draw();
        }
        toast(t.supMade);
      }
    });
  }

  function newProd(name, code) {
    if (!canProd()) return toast(t.noRight);
    let cur = fk;
    const groups = [...new Set((O.d.prods || []).map(p => p.g).filter(Boolean))];
    const wh = role() === "wh";
    const w = dlg(`<h2>${esc(t.npT)}</h2><label>${esc(t.name)}</label><input id="x4pn" value="${esc(name || "")}">
<label>${esc(t.pcur)}</label><div class="x4cur" id="x4pk"><button data-c="UZS">${esc(t.pS)}</button><button data-c="USD">${esc(t.pU)}</button></div>
<div class="g2"><div><label>${esc(t.unit)}</label><input id="x4pu" value="шт"></div><div><label>${esc(t.grp)}</label><input id="x4pg" list="x4gl"><datalist id="x4gl">${groups.map(g => `<option value="${esc(g)}">`).join("")}</datalist></div></div>
<div class="g2"><div><label>${esc(t.box)}</label><input id="x4pb" inputmode="numeric" placeholder="1"></div><div><label>${esc(t.code)}</label><input id="x4pc" inputmode="numeric" value="${esc(code || "")}"></div></div>
${wh ? "" : `<label id="x4psl">${esc(t.sellS)}</label><input id="x4ps" inputmode="decimal" placeholder="0">`}
<div class="bts"><button class="btn" data-x4cl="1">${esc(t.cancel)}</button><button class="btn p" data-x4ok="1">${esc(t.save)}</button></div>`);
    const sync = () => {
      w.querySelectorAll("[data-c]").forEach(b => b.classList.toggle("on", b.dataset.c === cur));
      const sl = w.querySelector("#x4psl"); if (sl) sl.textContent = cur === "USD" ? t.sellU : t.sellS;
    };
    sync();
    w.addEventListener("click", async e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.c) { cur = b.dataset.c; w.querySelector("#x4pk").classList.remove("bad"); sync(); return; }
      if (b.dataset.x4cl) { close(); return; }
      if (!b.dataset.x4ok) return;
      const n = w.querySelector("#x4pn").value.trim();
      if (!n) return toast(t.needName);
      if (!cur) { w.querySelector("#x4pk").classList.add("bad"); return toast(t.needCur); }
      const cd = w.querySelector("#x4pc").value.trim();
      if (cd) { const ex = O.$t(cd); if (ex) return toast(t.dupCode.replace("{n}", ex.n)); }
      const same = (O.d.prods || []).find(p => p.n.trim().toLowerCase() === n.toLowerCase());
      if (same) {
        close();
        if (await O.ut(t.dup.replace("{n}", same.n), t.add2)) addLine(same.id);
        return;
      }
      const ps = w.querySelector("#x4ps"), sell = ps ? num(ps.value) : 0;
      const p = { id: O.jt(), n, g: w.querySelector("#x4pg").value.trim(), u: w.querySelector("#x4pu").value.trim() || "шт", box: num(w.querySelector("#x4pb").value) || "", code: cd, buy: 0, p1: cur === "UZS" ? sell : 0, p2: cur === "USD" ? sell : 0, cur };
      O.d.prods.push(p); O.z();
      close();
      fq = "";
      const q = $("#x4fq"); if (q) q.value = "";
      if (isP()) { addLine(p.id, "p"); redrawRes(); }
      toast(t.created);
    });
  }

  /* ---------- документ «Поступление товара»: расходы и себестоимость ---------- */
  if (O.V && O.V.doc && !O.V.doc.x4) {
    const orig = O.V.doc;
    O.V.doc = function (a) {
      let h = orig.apply(this, arguments);
      const dc = (O.d.docs || []).find(x => x.id === (a && a.id));
      if (!dc || dc.t !== "purch" || !Array.isArray(dc.exps) || !dc.exps.length) return h;
      const by = { UZS: 0, USD: 0 }; for (const e of dc.exps) by[e.cur || dc.cur] += +e.a || 0;
      const xt = expTotal(dc), g = O.N(dc);
      let b = `<h3>${esc(t.exps)}</h3><div class="scroll"><table><tr><th>${esc(t.expName)}</th><th class="n">${esc(t.sum)}</th><th>${esc(t.acc)}</th></tr>` +
        dc.exps.map(e => `<tr><td>${esc(expName(e))}</td><td class="n">${O.C(+e.a || 0, e.cur || dc.cur)}</td><td>${esc(O.ht[e.acc || dc.acc || "cash"] || "")}</td></tr>`).join("") +
        `<tr class="tt"><td>${esc(t.expTot)}</td><td class="n" colspan="2">${[by.UZS ? O.Z(by.UZS) : "", by.USD ? O.y(by.USD) : ""].filter(Boolean).join(" + ")}</td></tr></table></div>`;
      b += `<h3>${esc(t.docCost)}</h3><div class="scroll"><table><tr><th>${esc(t.prod)}</th><th class="n">${esc(t.price)}</th><th class="n">${esc(t.plusExp)}</th><th class="n">${esc(t.cost)}</th></tr>` +
        dc.lines.map(s => { const p = O.J(s.p), pu = perUnit(dc, s); return `<tr><td>${esc((p && p.n) || "?")}</td><td class="n">${O.C(+s.pr || 0, dc.cur)}</td><td class="n">${O.C(rnd(pu, dc.cur), dc.cur)}</td><td class="n"><b>${O.C(rnd((+s.pr || 0) + pu, dc.cur), dc.cur)}</b></td></tr>`; }).join("") +
        `</table></div><p class="note">${esc(t.batch)}: <b>${O.C(g + xt, dc.cur)}</b></p>`;
      const k = h.lastIndexOf('<div class="bts">');
      return k >= 0 ? h.slice(0, k) + b + h.slice(k) : h + b;
    };
    O.V.doc.x4 = 1;
  }

  try { O.L(); } catch (e) {}
})();
