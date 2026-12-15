# Курс доллара Миллий банка (NBU) для программы ОПТОВИК.
# Берёт курсы для физлиц с nbu.uz и сохраняет в nbu-rates.json:
#   date — последний день, sell — продажа (курс программы), buy — покупка (для информации), cb — курс ЦБ,
#   hist — история по дням: {"ГГГГ-ММ-ДД": [покупка, продажа, ЦБ]}.
import datetime, json, os, re, urllib.parse, urllib.request

API = "https://nbu.uz/api/collections/individuals_exchange_rates/entries?"
HDR = {"User-Agent": "Mozilla/5.0 (OPTOVIK rate bot; +https://maruf-web-lab.github.io/optom/)", "Accept": "application/json"}
PATH = "nbu-rates.json"
TZ = datetime.timezone(datetime.timedelta(hours=5))


def get(params):
    q = urllib.parse.urlencode(params, safe="[]:,")
    with urllib.request.urlopen(urllib.request.Request(API + q, headers=HDR), timeout=90) as r:
        return json.load(r)


def num(s):
    s = str(s or "").replace("\u00a0", "").replace(" ", "").replace(",", ".")
    try:
        return float(s)
    except ValueError:
        return 0.0


db = {}
if os.path.exists(PATH):
    with open(PATH, encoding="utf-8") as f:
        db = json.load(f)
hist = dict(db.get("hist") or {})


def take(e):
    m = re.search(r"(\d{4}-\d{2}-\d{2})", (e.get("slug") or "") + " " + (e.get("title") or ""))
    usd = next((r for r in (e.get("rates") or []) if r.get("rate_code") == "USD"), None)
    if not m or not usd:
        return
    b, s, c = num(usd.get("rate_buy")), num(usd.get("rate_sell")), num(usd.get("rate_sb"))
    if s > 0:
        hist[m.group(1)] = [b, s, round(c, 2)]


today = datetime.datetime.now(TZ).date()
if len(hist) < 30:  # первый запуск — вся история
    for e in get({"filter[site:is]": "ru", "limit": 9999, "fields": "slug,title,rates"}).get("data", []):
        take(e)
for dd in (today - datetime.timedelta(days=1), today):
    for e in get({"filter[site:is]": "ru", "filter[data_sozdaniya:contains]": dd.isoformat(), "fields": "slug,title,rates"}).get("data", []):
        take(e)

keys = sorted(k for k in hist if k <= today.isoformat())[-800:]
if not keys:
    raise SystemExit("Курс не найден")
hist = {k: hist[k] for k in keys}
last = keys[-1]
out = {"bank": "Миллий банк (NBU)", "cur": "USD", "date": last,
       "buy": hist[last][0], "sell": hist[last][1], "cb": hist[last][2], "hist": hist}
if json.dumps(out, sort_keys=True) != json.dumps(db, sort_keys=True):
    with open(PATH, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    print("Обновлено:", last, hist[last])
else:
    print("Без изменений:", last, hist[last])
