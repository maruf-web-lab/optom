# -*- coding: utf-8 -*-
# Узбекская латиница -> узбекская кириллица (для версии uzc/).
import re

KEEP = {'Excel', 'Telegram', 'Gemini', 'Google', 'Android', 'Chrome', 'WhatsApp', 'Play', 'GitHub',
        'USD', 'UZS', 'PIN', 'SMS', 'CSV', 'XLSX', 'APK', 'AI', 'QR', 'PDF', 'JSON', 'OK', 'Wi', 'Fi',
        'Optom', 'xlsx', 'xls', 'csv', 'json', 'pdf', 'apk', 'Enter', 'Console', 'Studio', 'API', 'Key',
        'AQ', 'AIza', 'Flash', 'Lite', 'Pro', 'iPhone', 'Safari', 'Samsung', 'Internet', 'Yandex', 'Bluetooth'}

BRANDS = ['Excel', 'Telegram', 'Gemini', 'Google', 'Android', 'Chrome', 'WhatsApp', 'GitHub']
V = 'aeiouAEIOU'
SIMPLE = {'a': 'а', 'b': 'б', 'd': 'д', 'e': 'е', 'f': 'ф', 'g': 'г', 'h': 'ҳ', 'i': 'и', 'j': 'ж', 'k': 'к',
          'l': 'л', 'm': 'м', 'n': 'н', 'o': 'о', 'p': 'п', 'q': 'қ', 'r': 'р', 's': 'с', 't': 'т', 'u': 'у',
          'v': 'в', 'x': 'х', 'y': 'й', 'z': 'з', 'c': 'с', 'w': 'в'}
APOS = '‘ʻ’'  # o‘ g‘
TUT = 'ʼ'      # tutuq belgisi -> ъ


def _cap(src, dst, whole_upper):
    if whole_upper:
        return dst.upper()
    if src[:1].isupper():
        return dst[:1].upper() + dst[1:]
    return dst


def word(w):
    if w in KEEP or not re.search(r'[A-Za-z]', w):
        return w
    for k in BRANDS:
        if len(k) > 2 and w.startswith(k) and w[len(k):].islower():
            return k + word(w[len(k):]).replace('э', 'е', 1) if w[len(k):][:1] in 'eE' else k + word(w[len(k):])
    letters = re.sub(r'[^A-Za-z]', '', w)
    up = len(letters) > 1 and letters.isupper()
    out = []
    i = 0
    n = len(w)
    while i < n:
        c = w[i]
        lc = c.lower()
        nx = w[i + 1] if i + 1 < n else ''
        nx2 = w[i + 2] if i + 2 < n else ''
        prev = w[i - 1] if i > 0 else ''
        start = i == 0 or not prev.isalpha()
        if lc == 'y' and nx.lower() == 'o' and nx2 and nx2 in APOS:
            out.append(_cap(c, 'йў', up)); i += 3; continue
        if lc == 'y' and nx.lower() in 'oaue' and nx:
            m = {'o': 'ё', 'a': 'я', 'u': 'ю', 'e': 'е'}[nx.lower()]
            out.append(_cap(c, m, up)); i += 2; continue
        if lc in 'og' and nx and nx in APOS:
            out.append(_cap(c, 'ў' if lc == 'o' else 'ғ', up)); i += 2; continue
        if lc == 's' and nx.lower() == 'h':
            out.append(_cap(c, 'ш', up)); i += 2; continue
        if lc == 'c' and nx.lower() == 'h':
            out.append(_cap(c, 'ч', up)); i += 2; continue
        if c == TUT:
            out.append('ъ'); i += 1; continue
        if lc == 'e' and (start or prev in V):
            out.append(_cap(c, 'э', up)); i += 1; continue
        if lc in SIMPLE:
            out.append(_cap(c, SIMPLE[lc], up)); i += 1; continue
        out.append(c); i += 1
    return ''.join(out)


TOK = re.compile(r"[A-Za-z][A-Za-z‘ʻ’ʼ]*")


def text(s):
    """Транслитерировать обычный текст (значения словаря)."""
    # плейсхолдеры {ism} и т.п. не трогаем
    parts = re.split(r'(\{[a-z_]+\})', s)
    return ''.join(p if re.fullmatch(r'\{[a-z_]+\}', p) else TOK.sub(lambda m: word(m.group()), p) for p in parts)


CODE_WORDS = {'class', 'note', 'lang', 'uz', 'h3', 'p', 'b', 'n', 't', 'c', 'r', 'a', 'd', 'f', 'g', 'y', 'R', 'W', 'B',
              'set', 'ana', 'min', 'target', 'length', 'prods', 'docs', 'wp', 'nw', 'up', 'L2', 'X_bk', 'term', 'Math',
              'max', 'round', 'ex', 'wo', 'co', 'na', 'over', 'due', 'USD', 'i', 'e', 's'}


def code(s):
    """Транслитерировать текст внутри фрагмента кода (PRE): только слова, которые не похожи на код."""
    def sub(m):
        w = m.group()
        st, en = m.start(), m.end()
        before = s[st - 1] if st > 0 else ''
        after = s[en] if en < len(s) else ''
        if w in CODE_WORDS or (before and before in '.$_') or (after and after in '(_=') or (after == '.' and en + 1 < len(s) and s[en + 1].isalnum()) or before == '<' or (before == '/' and after == '>'):
            return w
        # внутри тега <...>
        lt = s.rfind('<', 0, st); gt = s.rfind('>', 0, st)
        if lt > gt:
            return w
        # имена вида X_bk
        if '_' in w:
            return w
        return word(w)
    parts = re.split(r'(\{[a-z_]+\})', s)
    return ''.join(p if re.fullmatch(r'\{[a-z_]+\}', p) else re.sub(r"[A-Za-z][A-Za-z0-9‘ʻ’ʼ_]*", sub, p) for p in parts)
