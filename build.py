#!/usr/bin/env python3
"""Render index.html from works.json.

Run from anywhere:  python3 tools/build.py
The page opens on the KLYP gate (assets/gate.css, assets/gate.js): the KLYP
Partners logo, drawn from tools/klyp_logo.json, on a dark wall. The code
WORKS opens the hall: the wall of works and the wall texts below it. A work
with a "slot" (1 to 11) hangs on the wall in that place (p1 to p11 in
assets/hub.css: p1 to p5 are the top row from left to right, p6 to p11 the
bottom row); a work without one appears only in the wall texts. Codes and
numbers in works.json are the words the hall answers to.
"""
import hashlib
import html
import json
import os
from datetime import date
from urllib.parse import quote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
         'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen',
         'nineteen', 'twenty']
FONTS = ('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Newsreader:wght@500;600'
         '&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap')
# Korean titles are set in Noto Serif KR, loaded only for the syllables they use.
KO_FONTS = 'https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;500;600&display=swap&text='
ARROW = ('<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
         'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
         '<path d="M7 17L17 7"></path><path d="M8 7h9v9"></path></svg>')
DOWN = ('<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        '<path d="M12 5v14"></path><path d="M6 13l6 6 6-6"></path></svg>')
LOCK = ('<svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        '<rect x="4" y="11" width="16" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>')
HANG_SLOTS = 11
# The KLYP Partners logo as outlines (K in gold; LYP and PARTNERS, Inc. in white).
LOGO = json.load(open(os.path.join(ROOT, 'tools', 'klyp_logo.json'), encoding='utf-8'))
# Lock 14 from the lock sheet: a gold shackle over a white body. The shackle stands
# open in the hall and shuts when it is pressed.
LOCK14 = ('<span class="lk"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">'
          '<g class="sh"><path class="st gold" d="M11.5 18.5V9.5A4.5 4.5 0 0 1 20.5 9.5V14.8"></path></g>'
          '<g class="bd"><rect class="bf st" x="7.5" y="14" width="17" height="13.5" rx="3"></rect>'
          '<circle class="fi" cx="16" cy="19.6" r="1.6"></circle><path class="st kh" d="M16 20.6v3"></path></g></svg></span>')
# Side bearings of Instrument Serif Italic, in em: how far the ink of a glyph
# sits inside (positive) or past (negative) its own box. The plate pads its
# first figure and its last letter by these, so the gap between the border and
# the ink is the same 4px on the left and right as above and below.
LEFT_BEARING = {'0': 0.048, '1': -0.05, '2': -0.036, '3': -0.022, '4': 0.003, '5': -0.032, '6': 0.032, '7': 0.031,
                '8': 0.011, '9': -0.005}
RIGHT_BEARING = {'A': 0.039, 'B': -0.006, 'C': -0.042, 'D': 0.005, 'E': -0.045, 'F': -0.075, 'G': -0.018, 'H': -0.085,
                 'I': -0.085, 'J': -0.084, 'K': -0.105, 'L': 0.029, 'M': -0.071, 'N': -0.088, 'O': 0.005, 'P': -0.04,
                 'Q': 0.006, 'R': 0.003, 'S': -0.022, 'T': -0.085, 'U': -0.093, 'V': -0.122, 'W': -0.122, 'X': -0.074,
                 'Y': -0.123, 'Z': -0.074, '0': -0.001, '1': -0.015, '2': -0.035, '3': -0.011, '4': -0.019,
                 '5': -0.074, '6': -0.057, '7': -0.1, '8': -0.026, '9': -0.017}


def stamp(rel):
    """Add a short content hash to an asset path, so a fresh page never pairs with a stale cached file."""
    with open(os.path.join(ROOT, rel), 'rb') as f:
        return '%s?v=%s' % (rel, hashlib.sha1(f.read()).hexdigest()[:8])


def E(s):
    return html.escape(str(s), quote=True)


def word(n):
    return WORDS[n] if 0 <= n < len(WORDS) else str(n)


def nice_date(iso):
    d = date.fromisoformat(iso)
    return '%d %s %d' % (d.day, d.strftime('%b'), d.year)


def meta(w):
    return '%s · %s · %s' % (E(w['platform']), E(' + '.join(w['tools'])), nice_date(w['date']))


def plate_word(code):
    """The plate's word. An underscore is lifted onto the baseline (see .us in hub.css), so a word
    like 365_SMA keeps the same 4px between its ink and the plate's lower border as one without."""
    return E(code).replace('_', '<span class="us">_</span>')


def hang(w):
    """One frame on the wall, with its brass plate (number and word; the short title joins on hover)."""
    return ('<a class="hang p%d" id="hang-%s" data-id="%s" href="%s" target="_blank" rel="noopener" '
            'aria-label="%02d %s, opens in a new tab">'
            '<img src="%s" alt="" width="800" height="600" decoding="async"%s>'
            '<span class="tag" aria-hidden="true" style="--lsb: %sem; --rsb: %sem"><span class="tno">%02d</span><span class="tcode">%s</span>'
            '<span class="ttitle">%s</span>%s</span></a>'
            % (w['slot'], E(w['id']), E(w['id']), E(w['url']), w['no'], E(w['title']), E(w['shot']),
               ' fetchpriority="high"' if w['slot'] == 1 else '',
               LEFT_BEARING.get(('%02d' % w['no'])[0], 0), RIGHT_BEARING.get(w['code'][-1:].upper(), 0),
               w['no'], plate_word(w['code']), E(w['short']), ARROW))


def wall_text(w):
    """The work's entry in the wall texts below the wall."""
    return '\n'.join([
        '<li class="text" id="text-%s">' % E(w['id']),
        '<span class="tno">%02d</span>' % w['no'],
        '<h3>%s</h3>' % E(w['title']),
        '<p class="meta">%s</p>' % meta(w),
        '<p class="desc">%s</p>' % E(w['desc']),
        '<p class="links"><a class="open" href="%s" target="_blank" rel="noopener">Open the work%s</a>'
        '<span class="word">%s</span></p>' % (E(w['url']), ARROW, E(w['code'])),
        '</li>'])


def logo_svg(cls, k, rest, split=True):
    """The logo as one inline SVG: K, then LYP and PARTNERS, Inc. (split, for the gate's
    entrance) or both together."""
    paths = (('<path class="%s" d="%s"></path><path class="lyp" d="%s"></path><path class="ptn" d="%s"></path>'
              % (k, LOGO['k'], LOGO['lyp'], LOGO['ptn'])) if split else
             ('<path class="%s" d="%s"></path><path class="%s" d="%s"></path>'
              % (k, LOGO['k'], rest, LOGO['lyp'] + LOGO['ptn'])))
    c = (' class="%s"' % cls) if cls else ''
    return '<svg%s viewBox="%s" aria-hidden="true" focusable="false">%s</svg>' % (c, LOGO['viewBox'], paths)


# The gate goes up before the first paint, with this browser's next entrance (see gate.js).
GATE_SCRIPT = ('(function(){var r=document.documentElement,i=0;'
               'try{i=parseInt(localStorage.getItem("klyp-entry"),10)||0;}catch(e){}'
               'if(i<0||i>5)i=0;var n=[3,22,18,19,27,28][i];'
               'r.classList.add("gate-open","g-rest","gate-first","gv"+(n<10?"0":"")+n);})();')


def gate(brand):
    """The KLYP gate: wall, logo, the field for the code, and the layers the entrances use."""
    slots = ''.join('<span class="s s%d"><span class="ch"></span></span>' % i for i in range(5))
    clone = '<div class="clone %%s"><div class="cbg"></div><div class="cl-main"><div class="cl-center">%s</div></div></div>' % \
        logo_svg('', 'pk', 'pi', split=False)
    return '\n'.join([
        '<div class="gate" id="gate">',
        '<div class="g-page">',
        '<div class="g-bg"></div>',
        '<div class="g-main"><div class="g-center">',
        '<div class="mark-x"><div class="mark-y">',
        '<button type="button" class="logo" id="gate-logo" aria-label="%s" aria-controls="gate-field" aria-expanded="false">' % E(brand),
        logo_svg('', 'k', 'lyp'),
        '<span class="sheen" aria-hidden="true"><span class="band"></span></span>',
        '</button>',
        '</div></div>',
        '<div class="field" id="gate-field">',
        '<input class="code" id="gate-code" type="text" tabindex="-1" autocomplete="off" autocapitalize="characters" '
        'autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Code">',
        '<span class="deco" aria-hidden="true"></span>',
        '<span class="slots" aria-hidden="true">%s</span>' % slots,
        '</div>',
        '</div></div>',
        '</div>',
        '<div class="g-fx" aria-hidden="true">',
        '<span class="lidline"></span>',
        clone % 'lt',
        clone % 'lb',
        '<span class="dip"></span>',
        '<div class="dust"></div>',
        '</div>',
        '</div>'])


def build():
    data = json.load(open(os.path.join(ROOT, 'works.json'), encoding='utf-8'))
    site, works, storage = data['site'], data['works'], data.get('storage', [])
    n, s = len(works), len(storage)
    brand, lede = site['brand'], site['lede']
    js_data = json.dumps({'works': [{k: w[k] for k in ('id', 'no', 'code', 'title', 'url')} for w in works]},
                         ensure_ascii=False).replace('</', '<\\/')
    stored = '\n'.join('<li>%s%s</li>' % (LOCK, E(x['title'])) for x in storage)
    hung = sorted((w for w in works if w.get('slot')), key=lambda w: w['slot'])
    slots = [w['slot'] for w in hung]
    assert len(set(slots)) == len(slots) and all(1 <= v <= HANG_SLOTS for v in slots), \
        'each slot from 1 to %d holds at most one work: %s' % (HANG_SLOTS, slots)
    hangs = '\n'.join(hang(w) for w in hung)
    hangul = ''.join(sorted({c for w in works for c in w['title'] + w['short'] if '가' <= c <= '힣'}))
    texts = '\n'.join(wall_text(w) for w in works)

    page = '\n'.join([
        '<!doctype html>',
        '<html lang="en">',
        '<head>',
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<title>%s</title>' % E(brand),
        # Not for search engines yet.
        '<meta name="robots" content="noindex, nofollow">',
        '<meta name="description" content="%s">' % E(lede),
        '<meta name="theme-color" content="#121110">',
        '<meta property="og:type" content="website">',
        '<meta property="og:title" content="%s">' % E(brand),
        '<meta property="og:description" content="%s">' % E(lede),
        '<meta property="og:url" content="%s">' % E(site['url']),
        '<meta property="og:image" content="%s%s">' % (E(site['url']), stamp('assets/og.jpg')),
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<link rel="icon" href="%s" type="image/svg+xml">' % stamp('assets/favicon.svg'),
        '<link rel="preconnect" href="https://fonts.googleapis.com">',
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
        '<link rel="stylesheet" href="%s">' % E(FONTS),
    ] + (['<link rel="stylesheet" href="%s">' % E(KO_FONTS + quote(hangul))] if hangul else []) + [
        '<link rel="stylesheet" href="%s">' % stamp('assets/hub.css'),
        '<link rel="stylesheet" href="%s">' % stamp('assets/gate.css'),
        '<script>%s</script>' % GATE_SCRIPT,
        '<script src="%s" defer></script>' % stamp('assets/gate.js'),
        '<script src="%s" defer></script>' % stamp('assets/hub.js'),
        '</head>',
        '<body>',
        '<div class="hall" id="hall">',
        '<section class="wall" id="wall" aria-labelledby="wall-title">',
        '<div class="wall-bg" aria-hidden="true"></div>',
        '<header class="wall-edge wall-top mast">',
        '<span class="corner" role="img" aria-label="%s">%s</span>' % (E(brand), logo_svg('', 'ck', 'ci', split=False)),
        '<span class="mast-mid">NOW ON VIEW</span>',
        '<nav aria-label="Site">',
        '<button type="button" class="lockbtn" id="to-gate" aria-label="Lock the hall and return to the entrance" '
        'title="Lock the hall and return to the entrance">%s</button>' % LOCK14,
        '</nav>',
        '</header>',
        '<div class="wall-title">',
        '<h1 id="wall-title">%s</h1>' % E(site['title']),
        '<p class="lede">%s</p>' % E(lede),
        '</div>',
        '<div class="hangs">',
        hangs,
        '</div>',
        '<div class="wall-fx" id="wall-fx" aria-hidden="true"></div>',
        '<div class="wall-pool" aria-hidden="true"></div>',
        '<footer class="wall-edge wall-bottom">',
        '<a href="#texts">WALL TEXTS%s</a>' % DOWN,
        '</footer>',
        '</section>',
        '<div class="wrap">',
        '<section class="texts" id="texts" aria-labelledby="texts-title">',
        '<header class="texts-head">',
        '<p class="eyebrow">WALL TEXTS</p>',
        '<h2 id="texts-title">As they hang</h2>',
        '<p class="texts-note">The number and the word on each label match the wall. Type a work’s word, such as RRG, anywhere in the hall to find it.</p>',
        '</header>',
        '<ol class="text-list">',
        texts,
        '</ol>',
        '</section>',
        '<footer class="storage">',
        '<div class="storage-row">',
        '<div class="storage-head">',
        '<h2>In storage</h2>',
        '<p>%s %s not yet on view.</p>' % (word(s).capitalize(), 'work' if s == 1 else 'works'),
        '</div>',
        '<ul>',
        stored,
        '</ul>',
        '</div>',
        '<p class="hint">A word such as RRG, or a number such as 05, typed anywhere in the hall finds its piece. The lock at the top right of the wall returns to the entrance.</p>',
        '</footer>',
        '</div>',
        '</div>',
        gate(brand),
        '<script type="application/json" id="works-data">%s</script>' % js_data,
        '</body>',
        '</html>',
        ''])
    open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(page)
    print('index.html: %d works, %d hung, %d in storage' % (n, len(hung), s))


if __name__ == '__main__':
    build()
