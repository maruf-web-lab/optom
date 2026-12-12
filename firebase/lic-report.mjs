// Ежедневная сводка владельцу ОПТОВИК в Telegram: у кого кончается и закончился срок, новые фирмы.
// Запускается из GitHub Actions (.github/workflows/lic-telegram.yml). Нужны секреты:
// TG_TOKEN — токен бота, TG_CHAT — ваш chat id, OPT_PHONE и OPT_PASS — номер и пароль владельца программы.
const API_KEY = 'AIzaSyD8JGj9mSZstWmRJAQL8j7cBq8V4lmAerI';
const PROJECT = 'optom-e07a9';
const DAY = 864e5;
const env = k => (process.env[k] || '').trim();
const { TG_TOKEN, TG_CHAT, OPT_PHONE, OPT_PASS } = Object.fromEntries(['TG_TOKEN', 'TG_CHAT', 'OPT_PHONE', 'OPT_PASS'].map(k => [k, env(k)]));

if (!TG_TOKEN || !TG_CHAT || !OPT_PHONE || !OPT_PASS) {
  console.log('::notice::Сводка не отправлена: не заданы секреты TG_TOKEN, TG_CHAT, OPT_PHONE, OPT_PASS');
  process.exit(0);
}

const val = v => {
  if (!v) return null;
  if ('integerValue' in v) return +v.integerValue;
  if ('doubleValue' in v) return +v.doubleValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('stringValue' in v) return v.stringValue;
  if ('booleanValue' in v) return v.booleanValue;
  return null;
};
const obj = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, val(v)]));
const id = d => d.name.split('/').pop();
const dt = ms => { const d = new Date(ms + 5 * 36e5); return d.toISOString().slice(0, 10).split('-').reverse().join('.'); };
const ph = s => (s ? ' · +' + String(s).replace(/\D/g, '') : '');

async function main() {
  let phone = OPT_PHONE.replace(/\D/g, '');
  if (phone.length === 9) phone = '998' + phone;
  const a = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: phone + '@optom.app', password: OPT_PASS, returnSecureToken: true }),
  }).then(r => r.json());
  if (!a.idToken) throw new Error('Вход владельца не удался: ' + (a.error && a.error.message));
  const H = { Authorization: 'Bearer ' + a.idToken };
  const list = async c => {
    const out = [];
    let tok = '';
    do {
      const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/${c}?pageSize=300${tok ? '&pageToken=' + tok : ''}`, { headers: H }).then(r => r.json());
      if (r.error) throw new Error(c + ': ' + r.error.message);
      out.push(...(r.documents || []));
      tok = r.nextPageToken || '';
    } while (tok);
    return out;
  };
  const [cos, lic] = await Promise.all([list('companies'), list('lic')]);
  const L = Object.fromEntries(lic.map(d => [id(d), obj(d)]));
  const now = Date.now();
  const exp = [], soon = [], fresh = [], none = [];
  let ok = 0;
  for (const d of cos) {
    const c = obj(d), cid = id(d), l = L[cid];
    const created = Date.parse(d.createTime);
    const name = c.name || '(без названия)';
    const phn = l && l.phone;
    if (now - created < DAY) fresh.push(`• ${name}${ph(phn)}`);
    if (!l || !l.until) { none.push(`• ${name}${ph(phn)}`); continue; }
    if (l.until <= now) { if (now - l.until < 30 * DAY) exp.push([l.until, `• ${name}${ph(phn)} — с ${dt(l.until)}`]); }
    else if (l.until - now <= 3 * DAY) soon.push([l.until, `• ${name}${ph(phn)} — до ${dt(l.until)} (${Math.ceil((l.until - now) / DAY)} дн.)`]);
    else ok++;
  }
  const sect = (t, a) => (a.length ? `\n\n${t} (${a.length}):\n` + a.map(x => (Array.isArray(x) ? x[1] : x)).join('\n') : '');
  exp.sort((x, y) => y[0] - x[0]); soon.sort((x, y) => x[0] - y[0]);
  const text = `ОПТОВИК — сводка на ${dt(now)}\nОплачено и работает: ${ok}` +
    sect('🔴 Срок закончился', exp) + sect('🟡 Заканчивается за 3 дня', soon) +
    sect('🆕 Новые фирмы за сутки', fresh) + sect('⚪ Без лицензии', none) +
    '\n\nПанель: https://maruf-web-lab.github.io/optom/admin/';
  const t = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TG_CHAT, text, disable_web_page_preview: true }),
  }).then(r => r.json());
  if (!t.ok) throw new Error('Telegram: ' + t.description);
  console.log('Отправлено:\n' + text);
}
main().catch(e => { console.error('::error::' + e.message); process.exit(1); });
