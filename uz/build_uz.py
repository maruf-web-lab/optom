import re, sys, json, os, shutil
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(__file__))
from dict import PRE, D
SRC = '.'
OUT = 'uz'
os.makedirs(OUT, exist_ok=True)
s = open(f'{SRC}/index.html', encoding='utf-8').read()
for a, b in PRE:
    n = s.count(a)
    if n == 0: print('PRE not found:', a[:70])
    s = s.replace(a, b)
pat = re.compile(r"[А-Яа-яЁё][А-Яа-яЁёA-Za-z0-9 ,.:;!?«»()%№—–\-/+…’'‑]*")
miss = {}
def rep(m):
    t = m.group(); core = t.strip()
    lead = t[:len(t)-len(t.lstrip())]; trail = t[len(t.rstrip()):]
    if core in D: return lead + D[core] + trail
    miss[core] = miss.get(core, 0) + 1
    return t
s = pat.sub(rep, s)
print('missing:', miss)
if miss: print('::warning::Untranslated phrases: ' + ' | '.join(miss))
left = re.findall(r'[А-Яа-яЁё]+', s)
print('cyrillic left:', len(left), sorted(set(left))[:40])
open(f'{OUT}/index.html', 'w', encoding='utf-8').write(s)
m = json.load(open(f'{SRC}/manifest.webmanifest', encoding='utf-8'))
m.update(name='Optom — distribyutsiya', short_name='Optom', lang='uz',
         description='Ulgurji savdogarning ombori, savdosi, qarzlari va kassasi — internetsiz ishlaydi')
json.dump(m, open(f'{OUT}/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
sw = open(f'{SRC}/sw.js', encoding='utf-8').read().replace('Нет связи', 'Aloqa yo‘q')
sw = re.sub(r'/\*uz\*/[^\n]*\n', '', sw)
open(f'{OUT}/sw.js', 'w', encoding='utf-8').write(sw)
for f in ['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']:
    shutil.copy(f'{SRC}/{f}', f'{OUT}/{f}')
