import re, sys, json, os, shutil
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(__file__))
import dict as UZ
import dict_tj as TJ
import translit as TR

SRC = '.'
pat = re.compile(r"[А-Яа-яЁё][А-Яа-яЁёA-Za-z0-9 ,.:;!?«»()%№—–\-/+…’'‑]*")

# Узбекская кириллица — из узбекской латиницы
UZC_D = {k: TR.text(v) for k, v in UZ.D.items()}
UZC_PRE = [(a, 'lang="uz-Cyrl"' if b == 'lang="uz"' else TR.code(b)) for a, b in UZ.PRE]

LANGS = [
    dict(code='uz', out='uz', PRE=UZ.PRE, D=UZ.D,
         name='OPTOVIK — distribyutsiya', desc='Ulgurji savdogarning ombori, savdosi, qarzlari va kassasi — internetsiz ishlaydi',
         lang='uz', off='Aloqa yo‘q'),
    dict(code='uzc', out='uzc', PRE=UZC_PRE, D=UZC_D,
         name='ОПТОВИК — дистрибуция', desc='Улгуржи савдогарнинг омбори, савдоси, қарзлари ва кассаси — интернетсиз ишлайди',
         lang='uz-Cyrl', off='Алоқа йўқ'),
    dict(code='tj', out='tj', PRE=TJ.PRE, D=TJ.D,
         name='ОПТОВИК — дистрибутсия', desc='Анбор, фурӯш, қарзҳо ва кассаи савдогари якдафъа — бе интернет кор мекунад',
         lang='tg', off='Алоқа нест'),
]

src = open(f'{SRC}/index.html', encoding='utf-8').read()
for L in LANGS:
    OUT = L['out']
    os.makedirs(OUT, exist_ok=True)
    s = src.replace('"ru"/*pl*/', '"%s"/*pl*/' % L['code'])
    # готовые фрагменты прячем, чтобы словарь их не трогал повторно
    keep = []
    for a, b in L['PRE']:
        n = s.count(a)
        if n == 0: print(L['code'], 'PRE not found:', a[:70])
        keep.append(b)
        s = s.replace(a, '\x00%d\x00' % (len(keep) - 1))
    miss = {}
    D = L['D']
    def rep(m):
        t = m.group(); core = t.strip()
        lead = t[:len(t)-len(t.lstrip())]; trail = t[len(t.rstrip()):]
        if core in D: return lead + D[core] + trail
        miss[core] = miss.get(core, 0) + 1
        return t
    s = pat.sub(rep, s)
    s = re.sub('\x00(\\d+)\x00', lambda m: keep[int(m.group(1))], s)
    print(L['code'], 'missing:', miss)
    if miss: print('::warning::%s untranslated: ' % L['code'] + ' | '.join(miss))
    open(f'{OUT}/index.html', 'w', encoding='utf-8').write(s)
    m = json.load(open(f'{SRC}/manifest.webmanifest', encoding='utf-8'))
    m.update(name=L['name'], short_name='OPTOVIK' if L['code']=='uz' else 'ОПТОВИК', lang=L['lang'], description=L['desc'])
    json.dump(m, open(f'{OUT}/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sw = open(f'{SRC}/sw.js', encoding='utf-8').read().replace('Нет связи', L['off'])
    sw = re.sub(r'/\*uz\*/[^\n]*\n', '', sw)
    open(f'{OUT}/sw.js', 'w', encoding='utf-8').write(sw)
    for f in ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']:
        shutil.copy(f'{SRC}/{f}', f'{OUT}/{f}')
    # модуль сотрудников ext.js: без комментариев, строки — по тому же словарю
    for EXT in ['ext.js', 'ext2.js']:
      if os.path.exists(f'{SRC}/{EXT}'):
        e = open(f'{SRC}/{EXT}', encoding='utf-8').read()
        e = re.sub(r'(?m)^[ \t]*/\*[\s\S]*?\*/[ \t]*\n', '', e)
        e = re.sub(r'(?m)^[ \t]*//[^\n]*\n', '', e)
        miss.clear()
        e = pat.sub(rep, e)
        print(L['code'], EXT, 'missing:', miss)
        if miss: print('::warning::%s %s untranslated: ' % (L['code'], EXT) + ' | '.join(miss))
        open(f'{OUT}/{EXT}', 'w', encoding='utf-8').write(e)
