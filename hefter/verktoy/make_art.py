# -*- coding: utf-8 -*-
"""Henter Robo og bildene ut av heftene som SVG, tegner resten, og skriver art.js."""
import sys, math, json, re
import pymupdf
U = sys.argv[1].rstrip('/') + '/'
docs = {k: pymupdf.open(U+f) for k, f in dict(t1='Tallreisen.pdf', t2='Tallreisen_2.pdf', b1='Bokstavreisen.pdf', b2='Bokstavreisen_2.pdf').items()}
_dr = {}
def drawings(k, p):
    if (k, p) not in _dr:
        _dr[(k, p)] = docs[k][p-1].get_drawings()
    return _dr[(k, p)]
hexc = lambda c: '#%02x%02x%02x' % tuple(round(x*255) for x in c)
n1 = lambda v: ('%.1f' % v).rstrip('0').rstrip('.').replace('-0', '0') if abs(v) < 0.05 else ('%.1f' % v).rstrip('0').rstrip('.')

def to_svg(ds, pad=1.2, square=True):
    """Liste av tegninger -> SVG-innhold flyttet til origo."""
    x0 = min(d['rect'].x0 for d in ds); y0 = min(d['rect'].y0 for d in ds)
    x1 = max(d['rect'].x1 for d in ds); y1 = max(d['rect'].y1 for d in ds)
    w, h = x1-x0, y1-y0
    S = 40/max(w, h)                                   # felles størrelse
    out = []
    P = lambda p: n1((p.x-x0)*S)+' '+n1((p.y-y0)*S)
    for d in ds:
        s = ''; cur = None
        for it in d['items']:
            if it[0] == 'l':
                if cur is None or abs(cur.x-it[1].x)+abs(cur.y-it[1].y) > .01:
                    s += 'M'+P(it[1])
                s += 'L'+P(it[2]); cur = it[2]
            elif it[0] == 'c':
                if cur is None or abs(cur.x-it[1].x)+abs(cur.y-it[1].y) > .01:
                    s += 'M'+P(it[1])
                s += 'C'+P(it[2])+' '+P(it[3])+' '+P(it[4]); cur = it[4]
            elif it[0] == 're':
                r = it[1]; s += 'M'+P(r.tl)+'L'+P(r.tr)+'L'+P(r.br)+'L'+P(r.bl)+'Z'; cur = None
            elif it[0] == 'qu':
                q = it[1]; s += 'M'+P(q.ul)+'L'+P(q.ur)+'L'+P(q.lr)+'L'+P(q.ll)+'Z'; cur = None
        if 'f' in d['type'] or d.get('closePath'):
            s += 'Z' if not s.endswith('Z') else ''
        a = ' fill="%s"' % (hexc(d['fill']) if 'f' in d['type'] and d.get('fill') else 'none')
        if 's' in d['type'] and d.get('color'):
            a += ' stroke="%s" stroke-width="%s"' % (hexc(d['color']), n1((d['width'] or 1)*S))
        out.append('<path d="%s"%s/>' % (s, a))
    W, H = w*S, h*S
    if square:
        m = max(W, H)+2*pad
        vb = '%s %s %s %s' % (n1(W/2-m/2), n1(H/2-m/2), n1(m), n1(m))
    else:
        vb = '%s %s %s %s' % (n1(-pad), n1(-pad), n1(W+2*pad), n1(H+2*pad))
    return [vb, ''.join(out)]

def inside(k, p, box, skip=lambda d: False):
    X0, Y0, X1, Y1 = box
    return [d for d in drawings(k, p) if d['rect'].x0 >= X0 and d['rect'].y0 >= Y0 and d['rect'].x1 <= X1 and d['rect'].y1 <= Y1 and not skip(d)]

def cards(k, p, stroke, minw=50, minh=38, maxw=160):
    """Kort (avrundede bokser) på en side, sortert rad for rad."""
    r = [d['rect'] for d in drawings(k, p) if d['type'] == 'fs' and hexc(d['color']) == stroke and minw < d['rect'].width < maxw and d['rect'].height > minh]
    return sorted(r, key=lambda q: (round(q.y0), q.x0))

ART = {}
def grab(names, k, p, stroke, pick=lambda r: r, frac=(0.02, 0.98), **kw):
    rs = [r for r in cards(k, p, stroke, **kw) if pick(r)]
    assert len(rs) == len(names), (k, p, len(rs), names)
    for nm, r in zip(names, rs):
        if nm is None: continue
        ds = inside(k, p, (r.x0+r.width*frac[0], r.y0+.5, r.x0+r.width*frac[1], r.y1-.5))
        assert ds, nm
        ART[nm] = to_svg(ds)

SKY, CORAL, TEAL, PURPLE = '#46beea', '#ff6f5e', '#13a89b', '#8c7be6'
grab('sol mus hus ball tre fisk kake dor nokkel is eple ost'.split(), 'b1', 7, SKY)
grab(['baat', 'blomst', None, None, 'katt', None], 'b1', 11, CORAL, pick=lambda r: r.x0 > 350, frac=(.06, .98))
grab([None, 'gris', 'hatt'], 'b1', 4, TEAL, pick=lambda r: r.x0 > 330, frac=(.06, .5))
grab('frosk stol brod sno klokke fly'.split(), 'b2', 6, PURPLE, pick=lambda r: r.x0 > 330, frac=(.06, .98))


def take(nm, k, p, box, square=True, **kw):
    ds = inside(k, p, box); assert ds, nm
    ART[nm] = to_svg(ds, square=square, **kw)
take('maane', 'b1', 5, (312, 392, 372, 472))
take('bil', 'b1', 5, (48, 482, 122, 566))
take('kopp', 'b2', 7, (462, 402, 534, 456))
take('glass', 'b2', 7, (362, 402, 434, 456))
take('eple1', 't1', 5, (50, 229, 75, 256))
take('fisk1', 't1', 5, (50, 315, 79, 333))
take('stjerne', 't1', 5, (54, 390, 75, 412))
take('ballong', 't1', 5, (54, 469, 74, 504))
take('blomst1', 't1', 5, (52, 546, 76, 570))
take('robo', 'b1', 1, (185, 320, 412, 606), square=False)
take('robohode', 'b1', 1, (240, 320, 355, 462), square=False)
ART['rodball'] = [ART['ball'][0], ART['ball'][1].replace('#46beea', '#ff6f5e')]

# ------------------------------------------------------------------ tegnebrett
INK, WHITE = '#2c2c46', '#ffffff'
YELLOW, GREEN, ORANGE, PINK = '#ffc02e', '#4fbc67', '#ff9a3d', '#ff93a6'
BROWN, BROWNL, GREY, GOLD, RED, CREAM = '#a9744f', '#c99a6a', '#8a8f99', '#eab73c', '#e8533f', '#f2e6ce'
class C:
    """Lite tegnebrett med y oppover, som i heftene."""
    def __init__(s): s.o = []; s.k = 1
    def path(s, d, fill=None, stroke=INK, lw=2):
        a = ' fill="%s"' % (fill or 'none')
        if stroke: a += ' stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round"' % (stroke, n1(lw))
        s.o.append('<path d="%s"%s/>' % (d, a))
    def poly(s, pts, fill=WHITE, lw=2, stroke=INK):
        s.path('M'+'L'.join(n1(x)+' '+n1(-y) for x, y in pts)+'Z', fill, stroke, lw)
    def curve(s, start, segs, fill=None, lw=2, close=False, stroke=INK):
        d = 'M%s %s' % (n1(start[0]), n1(-start[1]))
        for seg in segs:
            d += ('C' if len(seg) == 3 else 'L')+' '.join(n1(x)+' '+n1(-y) for x, y in seg)
        s.path(d+('Z' if close else ''), fill, stroke, lw)
    def line(s, x1, y1, x2, y2, color=INK, lw=2):
        s.path('M%s %sL%s %s' % (n1(x1), n1(-y1), n1(x2), n1(-y2)), None, color, lw)
    def oval(s, x, y, rx, ry, ang=0, fill=WHITE, stroke=INK, lw=2):
        a = ' fill="%s"' % (fill or 'none')
        if stroke: a += ' stroke="%s" stroke-width="%s"' % (stroke, n1(lw))
        if ang: a += ' transform="rotate(%s %s %s)"' % (n1(-ang), n1(x), n1(-y))
        s.o.append('<ellipse cx="%s" cy="%s" rx="%s" ry="%s"%s/>' % (n1(x), n1(-y), n1(rx), n1(ry), a))
    def circle(s, x, y, r, fill=WHITE, stroke=None, lw=2): s.oval(x, y, r, r, 0, fill, stroke, lw)
    def rrect(s, x, y, w, h, r, fill=WHITE, stroke=INK, lw=2):
        a = ' fill="%s"' % (fill or 'none')
        if stroke: a += ' stroke="%s" stroke-width="%s"' % (stroke, n1(lw))
        s.o.append('<rect x="%s" y="%s" width="%s" height="%s" rx="%s"%s/>' % (n1(x), n1(-y-h), n1(w), n1(h), n1(r), a))
    def smile(s, x, y, w, h, lw=2): s.curve((x-w, y), [((x-w*.5, y-h*1.3), (x+w*.5, y-h*1.3), (x+w, y))], lw=lw)
    def sun(s, x, y, r, lw):
        for i in range(8):
            a = i*math.pi/4
            s.line(x+math.cos(a)*r*1.2, y+math.sin(a)*r*1.2, x+math.cos(a)*r*1.75, y+math.sin(a)*r*1.75, lw=lw*.8)
        s.circle(x, y, r, WHITE, INK, lw)
    def cloud(s, x, y, r, lw):
        s.curve((x-r, y-r*.35), [((x+r, y-r*.35),), ((x+r*1.4, y-r*.3), (x+r*1.35, y+r*.35), (x+r*.75, y+r*.35)),
                 ((x+r*.75, y+r*1.0), (x-r*.1, y+r*1.0), (x-r*.2, y+r*.5)), ((x-r*.6, y+r*.9), (x-r*1.0, y+r*.5), (x-r*.8, y+r*.25)),
                 ((x-r*1.4, y+r*.25), (x-r*1.4, y-r*.35), (x-r, y-r*.35))], WHITE, lw, True)
    def tree(s, x, y, r, lw, apples=3):
        s.rrect(x-r*.16, y-r*1.5, r*.32, r*1.0, 3, WHITE, INK, lw)
        s.circle(x, y, r, WHITE, INK, lw)
        for i in range(apples):
            a = i*2*math.pi/apples+.5; s.circle(x+math.cos(a)*r*.5, y+math.sin(a)*r*.5, r*.16, WHITE, INK, lw*.8)
    def flower(s, x, y, r, lw):
        s.line(x, y-r*1.2, x, y-r*3.2, lw=lw)
        for i in range(6):
            a = i*math.pi/3; s.circle(x+math.cos(a)*r*1.05, y+math.sin(a)*r*1.05, r*.62, WHITE, INK, lw)
        s.circle(x, y, r*.62, WHITE, INK, lw)
    def svg(s, vb): return [vb, ''.join(s.o)]

def pic(nm, fn):
    c = C(); s = 20; fn(c, s); ART[nm] = c.svg('-22 -22 44 44')

pic('egg', lambda c, s: c.oval(0, s*.03, s*.6, s*.8, lw=2))
def _banan(c, s):
    c.curve((-s*.78, s*.42), [((-s*.2, s*.78), (s*.55, s*.35), (s*.82, -s*.55)), ((s*.86, -s*.62), (s*.7, -s*.66), (s*.66, -s*.5)),
            ((s*.45, -s*.05), (-s*.1, s*.32), (-s*.7, s*.18)), ((-s*.82, s*.16), (-s*.86, s*.34), (-s*.78, s*.42))], YELLOW, 2, True)
    c.line(s*.74, -s*.58, s*.78, -s*.76, BROWN, 2.6)
pic('banan', _banan)
pic('sky', lambda c, s: c.curve((-s*.8, -s*.28), [((s*.8, -s*.28),), ((s*1.02, -s*.28), (s*1.02, s*.28), (s*.58, s*.34)), ((s*.74, s*.82), (s*.16, s*.8), (s*.18, s*.42)),
            ((-s*.08, s*.9), (-s*.7, s*.78), (-s*.56, s*.28)), ((-s*1.0, s*.26), (-s*1.0, -s*.28), (-s*.8, -s*.28))], '#dff3fc', 2, True))
def _fjell(c, s):
    c.poly([(-s*.92, -s*.62), (0, s*.88), (s*.92, -s*.62)], GREY)
    c.poly([(-s*.36, s*.3), (-s*.18, s*.16), (-s*.05, s*.32), (s*.08, s*.14), (s*.2, s*.3), (s*.36, s*.3), (0, s*.88)], WHITE)
pic('fjell', _fjell)
def _sopp(c, s):
    c.rrect(-s*.24, -s*.7, s*.48, s*.72, 5, CREAM, lw=1.8)
    c.curve((-s*.78, 0), [((-s*.78, s*.86), (s*.78, s*.86), (s*.78, 0))], RED, 2, True)
    for x, y, r in ((-.32, .28, .12), (.28, .36, .1), (.02, .14, .08)): c.circle(x*s, y*s, r*s)
pic('sopp', _sopp)
def _paere(c, s):
    c.line(0, s*.6, s*.12, s*.95, BROWN, 2.6)
    c.curve((0, s*.72), [((s*.42, s*.72), (s*.3, s*.2), (s*.5, -s*.02)), ((s*.85, -s*.5), (s*.4, -s*.86), (0, -s*.86)), ((-s*.4, -s*.86), (-s*.85, -s*.5), (-s*.5, -s*.02)), ((-s*.3, s*.2), (-s*.42, s*.72), (0, s*.72))], '#a5cf4c', 2, True)
    c.curve((s*.08, s*.84), [((s*.3, s*1.05), (s*.55, s*.95), (s*.6, s*.8)), ((s*.4, s*.68), (s*.2, s*.7), (s*.08, s*.84))], GREEN, 1.4, True)
pic('paere', _paere)
def _bok(c, s):
    c.rrect(-s*.58, -s*.78, s*1.16, s*1.56, 4, PURPLE); c.rrect(s*.4, -s*.72, s*.2, s*1.44, 2, WHITE, lw=1.3)
    c.line(-s*.42, -s*.72, -s*.42, s*.72, WHITE, 1.6)
    for dy in (.32, .08, -.16): c.line(-s*.22, s*dy, s*.18, s*dy, WHITE, 1.5)
pic('bok', _bok)
def _ring(c, s):
    c.circle(0, -s*.22, s*.465, None, GOLD, s*.26); c.circle(0, -s*.22, s*.6, None, INK, 1.5); c.circle(0, -s*.22, s*.33, None, INK, 1.5)
    c.poly([(0, s*.95), (s*.32, s*.62), (0, s*.28), (-s*.32, s*.62)], SKY, 1.8)
pic('ring', _ring)
def _krone(c, s):
    c.poly([(-s*.82, -s*.45), (s*.82, -s*.45), (s*.82, s*.3), (s*.45, -s*.02), (0, s*.6), (-s*.45, -s*.02), (-s*.82, s*.3)], GOLD)
    for x, y in ((-.82, .34), (0, .64), (.82, .34)): c.circle(x*s, y*s, s*.11, RED, INK, 1.2)
    c.rrect(-s*.82, -s*.52, s*1.64, s*.2, 2, GOLD, lw=1.6)
pic('krone', _krone)
def _and(c, s):
    c.poly([(-s*.5, s*.05), (-s*1.0, s*.12), (-s*.55, -s*.4)], '#e8a92e')
    c.oval(-s*.12, -s*.2, s*.64, s*.48, 0, YELLOW); c.circle(s*.42, s*.36, s*.33, YELLOW, INK, 2)
    c.poly([(s*.68, s*.48), (s*1.04, s*.36), (s*.68, s*.2)], ORANGE); c.circle(s*.48, s*.46, s*.065, INK)
    c.curve((-s*.5, -s*.1), [((-s*.4, -s*.5), (s*.1, -s*.5), (s*.15, -s*.12))], '#e8a92e', 1.5)
    for x in (-.25, .1): c.line(x*s, -s*.66, x*s, -s*.86, ORANGE, 2.4)
pic('and', _and)
def _hund(c, s):
    c.circle(0, 0, s*.62, BROWNL, INK, 2)
    c.oval(-s*.66, -s*.02, s*.2, s*.46, 12, BROWN, lw=1.8); c.oval(s*.66, -s*.02, s*.2, s*.46, -12, BROWN, lw=1.8)
    c.oval(0, -s*.28, s*.32, s*.25, 0, CREAM, lw=1.6); c.oval(0, -s*.18, s*.13, s*.09, 0, INK, None)
    c.circle(-s*.24, s*.16, s*.085, INK); c.circle(s*.24, s*.16, s*.085, INK); c.smile(0, -s*.34, s*.12, s*.08, 1.3)
pic('hund', _hund)
def _drue(c, s):
    for x, y in ((-.42, .28), (0, .34), (.42, .28), (-.22, -.06), (.22, -.06), (0, -.42)): c.circle(x*s, y*s, s*.27, PURPLE, INK, 1.6)
    c.line(0, s*.52, -s*.05, s*.86, BROWN, 2.4); c.curve((-s*.05, s*.7), [((s*.1, s*1.0), (s*.4, s*1.0), (s*.45, s*.84)), ((s*.3, s*.6), (s*.1, s*.6), (-s*.05, s*.7))], GREEN, 1.4, True)
pic('drue', _drue)
def _buss(c, s):
    c.rrect(-s*.96, -s*.4, s*1.92, s*.95, 5, CORAL)
    for i in range(3): c.rrect(-s*.78+i*s*.54, s*.05, s*.42, s*.32, 2, '#daf0fb', lw=1.4)
    c.line(-s*.96, -s*.1, s*.96, -s*.1, INK, 1.2)
    for x in (-.52, .52): c.circle(x*s, -s*.4, s*.22, INK); c.circle(x*s, -s*.4, s*.09, WHITE)
pic('buss', _buss)
HJ = lambda c, x, y, r, fill, lw: c.curve((x, y-r*.85), [((x-r*1.5, y+r*.1), (x-r*.75, y+r*1.15), (x, y+r*.4)), ((x+r*.75, y+r*1.15), (x+r*1.5, y+r*.1), (x, y-r*.85))], fill, lw, True)
pic('hjerte', lambda c, s: HJ(c, 0, 0, s*.95, CORAL, 2))
pic('sirkel', lambda c, s: c.circle(0, 0, s*.8, CORAL, INK, 2))
pic('firkant', lambda c, s: c.rrect(-s*.76, -s*.76, s*1.52, s*1.52, 1, SKY))
pic('trekant', lambda c, s: c.poly([(0, s*.8), (s*.88, -s*.72), (-s*.88, -s*.72)], YELLOW))
for nm, col in (('f1', TEAL), ('f2', CORAL), ('f3', YELLOW), ('f4', PURPLE)): pass
pic('f1', lambda c, s: c.circle(0, 0, s*.78, TEAL, INK, 2)); pic('f2', lambda c, s: c.rrect(-s*.72, -s*.72, s*1.44, s*1.44, 1, CORAL))
pic('f3', lambda c, s: c.poly([(0, s*.8), (s*.86, -s*.7), (-s*.86, -s*.7)], YELLOW)); pic('f4', lambda c, s: HJ(c, 0, 0, s*.92, PURPLE, 2))
pic('klinkekule', lambda c, s: (c.circle(0, 0, s*.8, ORANGE, INK, 2), c.curve((-s*.5, s*.2), [((-s*.2, s*.75), (s*.35, s*.5), (s*.5, -s*.1))], lw=2, stroke=WHITE)))

# ------------------------------------------------------------------ bilder å fargelegge (300 x 300)
COL = []
def col(key, navn, hefte, fn, S=1.0, dx=0, dy=0):
    c = C(); fn(c, 3.4/S); COL.append([key, navn, hefte, '%s %s %s %s' % (n1(-150/S+dx), n1(-150/S+dy), n1(300/S), n1(300/S)), ''.join(c.o)])
eyes = lambda c, x, y, r=4.5: [c.circle(q*x, y, r, INK) for q in (-1, 1)]
def katt(c, w):
    c.curve((48, -58), [((118, -64), (120, 46), (74, 34)), ((98, 8), (92, -40), (48, -36))], WHITE, w, True)
    c.oval(0, -30, 64, 80, lw=w)
    for q in (-1, 1):
        c.poly([(q*46, 88), (q*10, 96), (q*28, 142)], WHITE, w)
    c.circle(0, 64, 50, WHITE, INK, w)
    for q in (-1, 1):
        c.poly([(q*40, 96), (q*16, 108), (q*28, 132)], WHITE, w*.7)
        c.oval(q*20, 68, 11, 15, lw=w*.9); c.circle(q*20, 66, 4.5, INK)
        for dy in (52, 42): c.line(q*26, dy, q*76, dy+6*(1 if dy > 45 else -1), lw=w*.55)
        c.oval(q*26, -108, 22, 13, lw=w)
    c.poly([(-8, 50), (8, 50), (0, 40)], WHITE, w*.8); c.smile(-9, 40, 9, 6, w*.75); c.smile(9, 40, 9, 6, w*.75)
def hund(c, w):
    c.curve((52, -56), [((106, -50), (110, 30), (84, 34)), ((74, 30), (78, -10), (52, -20))], WHITE, w, True)
    c.oval(0, -34, 66, 74, lw=w); c.circle(0, 58, 52, WHITE, INK, w)
    for q in (-1, 1): c.oval(q*50, 60, 19, 42, q*-16, lw=w); c.circle(q*20, 74, 6, INK); c.oval(q*28, -106, 22, 13, lw=w)
    c.oval(0, 40, 30, 22, lw=w*.9); c.oval(0, 50, 9, 6, 0, INK, None); c.smile(0, 38, 12, 8, w*.8)
    c.circle(26, -20, 18, WHITE, INK, w*.8); c.oval(-24, -52, 14, 18, lw=w*.8)
def fisk(c, w):
    c.curve((-14, 50), [((4, 100), (40, 98), (44, 46))], WHITE, w); c.curve((-14, -50), [((4, -96), (40, -94), (44, -46))], WHITE, w)
    c.poly([(70, 0), (128, 50), (112, 0), (128, -50)], WHITE, w); c.oval(0, 0, 92, 62, lw=w)
    c.curve((-40, 54), [((-22, 24), (-22, -24), (-40, -54))], lw=w*.8)
    for x in (-4, 26, 56):
        for y in ((30, 4, -22) if x < 50 else (8, -14)): c.smile(x, y, 13, 10, w*.6)
    c.circle(-62, 14, 12, WHITE, INK, w*.9); c.circle(-62, 14, 5, INK); c.smile(-74, -16, 10, 6, w*.8)
    for x, y, r in ((-108, 52, 9), (-124, 78, 6), (-96, 84, 12)): c.circle(x, y, r, WHITE, INK, w*.7)
def ugle(c, w):
    for q in (-1, 1): c.poly([(q*54, 72), (q*14, 92), (q*40, 122)], WHITE, w)
    c.oval(0, -6, 76, 98, lw=w)
    for q in (-1, 1):
        c.curve((q*70, 32), [((q*98, -20), (q*84, -80), (q*48, -78)), ((q*40, -40), (q*46, 0), (q*70, 32))], WHITE, w, True)
        c.circle(q*31, 44, 30, WHITE, INK, w); c.circle(q*29, 44, 13, INK); c.circle(q*25, 50, 4, WHITE)
        c.curve((q*8, -102), [((q*8, -124), (q*42, -124), (q*42, -102))], WHITE, w, True)
    c.poly([(-10, 34), (10, 34), (0, 14)], WHITE, w*.8)
    for i in range(3): c.smile(0, -14-i*24, 30-i*4, 14, w*.7)
def kanin(c, w):
    for q in (-1, 1): c.oval(q*24, 112, 16, 46, q*-8, lw=w); c.oval(q*24, 110, 7, 32, q*-8, lw=w*.7)
    c.circle(54, -46, 18, WHITE, INK, w); c.oval(0, -36, 56, 70, lw=w); c.oval(0, -44, 30, 40, lw=w*.8); c.circle(0, 50, 46, WHITE, INK, w)
    eyes(c, 18, 56, 6)
    for q in (-1, 1):
        c.oval(q*30, -100, 28, 16, lw=w)
        for dy in (42, 34): c.line(q*18, dy, q*60, dy+4*(1 if dy > 38 else -1), lw=w*.55)
        c.smile(q*7, 28, 7, 6, w*.7)
    c.poly([(-7, 44), (7, 44), (0, 35)], WHITE, w*.7); c.line(0, 35, 0, 28, lw=w*.7)
def snegle(c, w):
    for q in (-1, 1): c.line(-96+q*8, 4, -100+q*16, 42, lw=w*.9); c.circle(-100+q*16, 48, 7, WHITE, INK, w*.8)
    c.curve((-70, -20), [((-60, -40), (-40, -44), (-20, -44)), ((100, -44),), ((118, -44), (128, -56), (134, -70)), ((-84, -70),), ((-130, -70), (-130, -20), (-118, 4)), ((-108, 22), (-76, 22), (-70, -20))], WHITE, w, True)
    c.circle(22, 10, 66, WHITE, INK, w)
    pts = []
    for i in range(0, 78):
        t = i/77*4.2*math.pi; r = 62-14.2*t/math.pi; pts.append((22+math.cos(t-math.pi/2)*r, 10+math.sin(t-math.pi/2)*r))
    c.path('M'+'L'.join(n1(x)+' '+n1(-y) for x, y in pts), None, INK, w*.8)
    c.circle(-102, -8, 4, INK); c.smile(-106, -26, 9, 6, w*.7)
def skilpadde(c, w):
    for x in (-54, 52): c.curve((x-20, -14), [((x-24, -62), (x+24, -62), (x+20, -14))], WHITE, w, True)
    c.poly([(-80, 0), (-122, -18), (-80, -20)], WHITE, w)
    c.curve((70, -20), [((80, -20), (86, 10), (88, 22)), ((92, 54), (138, 50), (136, 16)), ((134, -10), (104, -20), (70, -20))], WHITE, w, True)
    c.curve((-92, -8), [((-92, 108), (92, 108), (92, -8))], WHITE, w, True); c.rrect(-96, -24, 192, 20, 10, WHITE, INK, w)
    c.circle(116, 24, 4.5, INK); c.smile(122, 8, 8, 5, w*.7)
    c.poly([(0, 62), (26, 46), (26, 18), (0, 4), (-26, 18), (-26, 46)], WHITE, w*.8)
    for q in (-1, 1): c.line(q*26, 46, q*48, 60, lw=w*.8); c.line(q*26, 18, q*56, -4, lw=w*.8)
    c.line(0, 62, 0, 78, lw=w*.8)
def frosk(c, w):
    for q in (-1, 1):
        c.oval(q*78, -44, 34, 44, q*18, lw=w)
        c.curve((q*52, -76), [((q*40, -96), (q*70, -100), (q*76, -90)), ((q*86, -104), (q*104, -100), (q*104, -88)), ((q*124, -94), (q*128, -74), (q*110, -68))], WHITE, w, True)
    c.oval(0, -10, 82, 70, lw=w)
    for q in (-1, 1): c.circle(q*40, 58, 27, WHITE, INK, w); c.circle(q*40, 60, 11, INK); c.circle(q*37, 64, 3.5, WHITE)
    c.smile(0, 6, 52, 30, w); c.oval(0, -48, 38, 24, lw=w*.8); eyes(c, 8, 22, 2.5)
def blomst(c, w):
    c.curve((-5, -20), [((-5, -134),), ((5, -134),), ((5, -20),)], WHITE, w, True)
    for q in (-1, 1): c.curve((q*5, -92), [((q*20, -50), (q*62, -44), (q*76, -56)), ((q*64, -92), (q*30, -104), (q*5, -92))], WHITE, w, True); c.line(q*5, -92, q*52, -66, lw=w*.6)
    for i in range(8):
        a = i*math.pi/4; c.oval(math.cos(a)*56, 44+math.sin(a)*56, 34, 20, math.degrees(a), lw=w)
    c.circle(0, 44, 32, WHITE, INK, w); eyes(c, 11, 50, 4); c.smile(0, 40, 12, 9, w*.8)
def regnbue(c, w):
    for r in (118, 98, 78, 58, 38):
        k = .5523*r; c.curve((-r, -40), [((-r, -40+k), (-k, -40+r), (0, -40+r)), ((k, -40+r), (r, -40+k), (r, -40))], WHITE, w, True)
    c.cloud(-82, -46, 34, w); c.cloud(82, -46, 34, w); c.sun(96, 100, 20, w)
    HJ(c, -100, 96, 18, WHITE, w)
def sopp(c, w):
    c.curve((-30, 0), [((-36, -40), (-46, -80), (-40, -104)), ((40, -104),), ((46, -80), (36, -40), (30, 0))], WHITE, w, True)
    c.curve((-96, -8), [((-96, 110), (96, 110), (96, -8)), ((60, -24), (-60, -24), (-96, -8))], WHITE, w, True)
    for x, y, r in ((-46, 34, 17), (34, 52, 14), (58, 14, 11), (-4, 14, 12), (-10, 62, 10)): c.circle(x, y, r, WHITE, INK, w*.8)
    eyes(c, 14, -50, 4.5); c.smile(0, -62, 14, 10, w*.8)
    for x in (-84, -66, 62, 80, 96): c.curve((x-8, -104), [((x-6, -90), (x-2, -84), (x, -78)), ((x+2, -84), (x+6, -90), (x+8, -104))], WHITE, w*.8, True)
def bil(c, w):
    c.curve((-70, 26), [((-52, 90), (40, 96), (66, 26))], WHITE, w, True); c.curve((-54, 30), [((-42, 74), (-20, 78), (-6, 78)), ((-6, 30),)], WHITE, w*.8, True); c.curve((8, 30), [((8, 78),), ((30, 76), (44, 60), (52, 30))], WHITE, w*.8, True)
    c.rrect(-112, -36, 224, 66, 22, WHITE, INK, w); c.line(0, 28, 0, -34, lw=w*.7); c.rrect(12, 4, 18, 8, 4, WHITE, INK, w*.7)
    for x in (-60, 60): c.circle(x, -36, 30, WHITE, INK, w); c.circle(x, -36, 13, WHITE, INK, w)
    c.rrect(94, -8, 20, 18, 6, WHITE, INK, w*.8); c.rrect(-114, -8, 14, 18, 4, WHITE, INK, w*.8)
    c.line(-140, -67, 140, -67, lw=w); c.sun(-104, 104, 16, w*.8); c.cloud(90, 108, 22, w*.8)
def baat(c, w):
    c.rrect(-3, -20, 6, 134, 2, WHITE, INK, w); c.poly([(3, 114), (44, 100), (3, 86)], WHITE, w*.8)
    c.poly([(-10, -10), (-82, -10), (-10, 100)], WHITE, w); c.poly([(10, -10), (68, -10), (10, 82)], WHITE, w)
    c.poly([(-100, -24), (100, -24), (68, -72), (-68, -72)], WHITE, w); c.circle(-30, -46, 9, WHITE, INK, w*.8); c.circle(0, -46, 9, WHITE, INK, w*.8); c.circle(30, -46, 9, WHITE, INK, w*.8)
    c.curve((-146, -70), [((-120, -50), (-110, -90), (-74, -70)), ((-50, -52), (-36, -92), (0, -72)), ((30, -52), (46, -92), (74, -70)), ((104, -50), (116, -90), (146, -70)), ((146, -120),), ((-146, -120),)], WHITE, w, True)
    c.sun(-100, 96, 18, w)
def hus(c, w):
    c.rrect(34, 60, 24, 56, 2, WHITE, INK, w); c.rrect(-80, -90, 160, 126, 3, WHITE, INK, w); c.poly([(-98, 32), (0, 112), (98, 32)], WHITE, w); c.circle(0, 62, 14, WHITE, INK, w*.8)
    c.rrect(-24, -90, 48, 78, 4, WHITE, INK, w); c.circle(14, -52, 4, INK)
    for x in (-52, 52): c.rrect(x-19, -30, 38, 40, 3, WHITE, INK, w); c.line(x, -30, x, 10, lw=w*.7); c.line(x-19, -10, x+19, -10, lw=w*.7)
    c.line(-146, -90, 146, -90, lw=w); c.tree(-116, -30, 26, w*.9); c.flower(112, -46, 10, w*.8); c.sun(112, 100, 18, w)
def isk(c, w):
    c.poly([(-46, 6), (46, 6), (0, -122)], WHITE, w)
    for a, b, d, e in ((-30, 6, 8, -100), (-6, 6, 18, -72), (20, 6, 30, -38), (30, 6, -8, -100), (6, 6, -18, -72), (-20, 6, -30, -38)): c.line(a, b, d, e, lw=w*.6)
    c.circle(0, 84, 40, WHITE, INK, w); c.circle(-30, 34, 38, WHITE, INK, w); c.circle(30, 34, 38, WHITE, INK, w)
    c.rrect(-54, -6, 108, 18, 9, WHITE, INK, w); c.circle(0, 130, 12, WHITE, INK, w*.9)
    for x, y in ((-40, 44), (-20, 28), (36, 48), (24, 26), (-12, 96), (14, 82), (-4, 72)): c.line(x-4, y, x+4, y+4, lw=w)
def ballonger(c, w):
    D = ((-56, 64, 42, 50, 8), (54, 76, 42, 50, -8), (0, 34, 40, 48, 0))
    for x, y, rx, ry, t in D: c.curve((x, y-ry-6), [((x-18, -40), (x+14, -76), (0, -118))], lw=w*.7)
    for x, y, rx, ry, t in D: c.oval(x, y, rx, ry, t, lw=w); c.poly([(x-7, y-ry-9), (x+7, y-ry-9), (x, y-ry+2)], WHITE, w*.7); c.curve((x-rx*.55, y+ry*.2), [((x-rx*.5, y+ry*.55), (x-rx*.3, y+ry*.7), (x-rx*.1, y+ry*.7))], lw=w*.7)
    HJ(c, 0, -120, 12, WHITE, w*.8)
def sommerfugl(c, w):
    for q in (-1, 1):
        c.curve((0, 20), [((q*40, 130), (q*140, 120), (q*126, 40)), ((q*118, 0), (q*50, -6), (0, 0))], WHITE, w, True)
        c.curve((0, 0), [((q*60, -2), (q*112, -30), (q*96, -80)), ((q*80, -120), (q*20, -90), (0, -30))], WHITE, w, True)
        c.circle(q*84, 66, 20, WHITE, INK, w*.8); c.circle(q*44, 42, 12, WHITE, INK, w*.8); c.circle(q*62, -58, 15, WHITE, INK, w*.8); c.circle(q*104, 34, 8, WHITE, INK, w*.8)
        c.curve((q*4, 60), [((q*10, 90), (q*24, 104), (q*34, 104))], lw=w*.8); c.circle(q*36, 106, 5, WHITE, INK, w*.8)
    c.oval(0, -8, 11, 58, lw=w); c.circle(0, 56, 15, WHITE, INK, w); eyes(c, 5, 60, 2.2); c.smile(0, 53, 6, 4, w*.6)
    for y in (18, -4, -26, -46): c.line(-10, y, 10, y, lw=w*.7)
def rakett(c, w):
    for q in (-1, 1): c.curve((q*38, -10), [((q*80, -30), (q*84, -70), (q*76, -92)), ((q*64, -76), (q*50, -66), (q*34, -62))], WHITE, w, True)
    c.curve((-22, -74), [((-40, -100), (-18, -120), (0, -140)), ((18, -120), (40, -100), (22, -74))], WHITE, w, True); c.curve((-10, -74), [((-18, -94), (-6, -108), (0, -116)), ((6, -108), (18, -94), (10, -74))], WHITE, w*.8, True)
    c.curve((0, 132), [((56, 90), (58, -20), (36, -70)), ((-36, -70),), ((-58, -20), (-56, 90), (0, 132))], WHITE, w, True); c.curve((-33, 84), [((-10, 76), (10, 76), (33, 84))], lw=w)
    c.circle(0, 38, 22, WHITE, INK, w); c.circle(0, 38, 14, WHITE, INK, w*.8); c.line(-46, -22, 46, -22, lw=w*.8); c.line(-42, -46, 42, -46, lw=w*.8)
    for x, y, r in ((-108, 92, 13), (104, 60, 10), (-96, -10, 8), (112, -40, 12)):
        c.poly([(x+math.cos(math.pi/2+i*math.pi/5)*(r if i % 2 == 0 else r*.45)*1.3, y+math.sin(math.pi/2+i*math.pi/5)*(r if i % 2 == 0 else r*.45)*1.3) for i in range(10)], WHITE, w*.8)
def mandala(c, w):
    c.circle(0, 0, 134, WHITE, INK, w)
    for n, R, a, b, off in ((12, 112, 20, 13, 0), (12, 84, 24, 14, .5), (8, 54, 24, 14, 0), (8, 30, 12, 9, .5)):
        for i in range(n):
            t = (i+off)*2*math.pi/n; c.oval(math.cos(t)*R, math.sin(t)*R, a, b, math.degrees(t), lw=w*.8)
        if n == 12 and off: c.circle(0, 0, 66, None, INK, w*.7)
    c.circle(0, 0, 17, WHITE, INK, w); c.circle(0, 0, 7, WHITE, INK, w*.8)
def kake(c, w):
    c.oval(0, -92, 122, 16, lw=w)
    for y, rx, h in ((-84, 96, 60), (-24, 70, 52)):
        c.rrect(-rx, y, rx*2, h, 8, WHITE, INK, w)
        n = int(rx/16); st = rx*2/n; seg = []
        for i in range(n): x = rx-i*st; seg.append(((x, y+h-34), (x-st, y+h-34), (x-st, y+h-12)))
        c.curve((rx, y+h-12), seg+[((-rx, y+h),), ((rx, y+h),)], WHITE, w*.9, True)
    for x in (-36, 0, 36): c.rrect(x-6, 28, 12, 44, 3, WHITE, INK, w*.9); c.line(x-6, 42, x+6, 50, lw=w*.6); c.line(x-6, 56, x+6, 64, lw=w*.6); c.curve((x, 76), [((x-12, 90), (x-2, 98), (x, 110)), ((x+2, 98), (x+12, 90), (x, 76))], WHITE, w*.8, True)
    for x in (-66, -22, 22, 66): c.circle(x, -66, 8, WHITE, INK, w*.8)
    for x in (-40, 0, 40): HJ(c, x, -10, 9, WHITE, w*.8)
def undervann(c, w):
    c.curve((-148, -92), [((-60, -70), (60, -112), (148, -88)), ((148, -148),), ((-148, -148),)], WHITE, w, True)
    def mini(x, y, s, q=1):
        c.poly([(x+q*34*s, y), (x+q*62*s, y+22*s), (x+q*62*s, y-22*s)], WHITE, w*.9); c.oval(x, y, 42*s, 27*s, lw=w*.9); c.curve((x-q*16*s, y+24*s), [((x-q*8*s, y+8*s), (x-q*8*s, y-8*s), (x-q*16*s, y-24*s))], lw=w*.7); c.circle(x-q*27*s, y+6*s, 4*s, INK)
        for a in (4, 20): c.smile(x+q*a*s, y+4*s, 8*s, 7*s, w*.6)
    mini(-30, 30, 1.5); mini(88, 98, .8, -1); mini(84, -26, .75)
    for x, h in ((-124, 110), (-104, 70), (126, 80)): c.curve((x-6, -96), [((x-24, -96+h*.4), (x+10, -96+h*.6), (x, -96+h)), ((x+20, -96+h*.6), (x-8, -96+h*.35), (x+8, -96))], WHITE, w*.9, True)
    c.poly([(-40+math.cos(math.pi/2+i*math.pi/5)*(26 if i % 2 == 0 else 12), -110+math.sin(math.pi/2+i*math.pi/5)*(26 if i % 2 == 0 else 12)) for i in range(10)], WHITE, w*.9)
    c.curve((50, -114), [((50, -80), (94, -80), (94, -114))], WHITE, w*.9, True)
    for x in (61, 72, 83): c.line(x, -113, 72+(x-72)*.6, -92, lw=w*.6)
    for x, y, r in ((-126, 70, 9), (-116, 96, 6), (-128, 120, 11), (10, 122, 8), (28, 136, 5)): c.circle(x, y, r, WHITE, INK, w*.7)
def hage(c, w):
    c.curve((-148, -60), [((-60, -44), (60, -72), (148, -52)), ((148, -148),), ((-148, -148),)], WHITE, w, True)
    c.rrect(56, 46, 14, 34, 1, WHITE, INK, w*.9); c.rrect(-8, -62, 100, 84, 2, WHITE, INK, w*.9); c.poly([(-22, 20), (42, 76), (106, 20)], WHITE, w*.9); c.rrect(28, -62, 28, 48, 3, WHITE, INK, w*.9); c.circle(50, -40, 2.5, INK)
    for x in (11, 74): c.rrect(x-11, -18, 22, 24, 2, WHITE, INK, w*.8); c.line(x, -18, x, 6, lw=w*.6)
    c.curve((30, -62), [((20, -90), (40, -120), (24, -148)), ((62, -148),), ((72, -120), (50, -90), (54, -62))], WHITE, w*.9, True)
    c.tree(-92, 10, 34, w*.9, 4); c.sun(112, 112, 17, w*.9); c.cloud(-30, 116, 22, w*.9); c.cloud(-108, 92, 18, w*.9)
    for x, y in ((-118, -88), (-76, -98), (-34, -86), (94, -90), (126, -98)): c.flower(x, y, 8, w*.8)
def robo(c, w):
    vb, inner = ART['robo']; x, y, ww, hh = map(float, vb.split())
    inner = re.sub(r'fill="(#(?!2c2c46)[0-9a-f]{6})"', 'fill="#ffffff"', inner); k = 276/hh
    c.o.append('<g transform="scale(%s) translate(%s %s)">%s</g>' % (n1(k*10)+'e-1', n1(-x-ww/2), n1(-y-hh/2), inner))
for a in (('robo', 'ROBO', 1, robo), ('sommerfugl', 'SOMMERFUGL', 1, sommerfugl), ('rakett', 'RAKETT', 1, rakett), ('kake', 'KAKE', 1, kake), ('mandala', 'MANDALA', 1, mandala),
          ('katt', 'KATT', 2, katt, 1, 10, -16), ('hund', 'HUND', 2, hund), ('fisk', 'FISK', 2, fisk), ('ugle', 'UGLE', 2, ugle), ('kanin', 'KANIN', 2, kanin, .95, 0, -22), ('snegle', 'SNEGLE', 2, snegle), ('skilpadde', 'SKILPADDE', 2, skilpadde),
          ('frosk', 'FROSK', 2, frosk), ('blomst', 'BLOMST', 2, blomst), ('regnbue', 'REGNBUE', 2, regnbue), ('sopp', 'SOPP', 2, sopp), ('bil', 'BIL', 2, bil), ('baat', 'SEILBÅT', 2, baat), ('hus', 'HUS', 2, hus), ('is', 'IS', 2, isk, 1, 0, -10), ('ballonger', 'BALLONGER', 2, ballonger),
          ('undervann', 'UNDER VANN', 2, undervann), ('hage', 'HAGEN', 2, hage)):
    col(*a)

if __name__ == '__main__':
    js = 'window.ART='+json.dumps(ART, separators=(',', ':'))+';\nwindow.COL='+json.dumps(COL, ensure_ascii=False, separators=(',', ':'))+';\n'
    open(sys.argv[2], 'w').write(js); print(len(ART), 'bilder', len(COL), 'fargebilder', len(js)//1024, 'kB')
    h = '<body style="margin:8px;font:12px sans-serif;background:#fff"><div style="display:grid;grid-template-columns:repeat(12,86px);gap:6px">'
    for k, (vb, i) in sorted(ART.items()): h += '<div style="text-align:center;border:1px solid #ddd"><svg viewBox="%s" width="74" height="74">%s</svg><br>%s</div>' % (vb, i, k)
    h += '</div><div style="display:grid;grid-template-columns:repeat(6,180px);gap:6px;margin-top:10px">'
    for k, nm, b, vb, i in COL: h += '<div style="text-align:center;border:1px solid #ddd"><svg viewBox="%s" width="170" height="170">%s</svg><br>%s</div>' % (vb, i, nm)
    open('/tmp/art.html', 'w').write(h)
