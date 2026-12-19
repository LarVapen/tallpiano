# -*- coding: utf-8 -*-
"""Gjenskaper oppgavene fra heftene (samme generatorer og frø) og skriver data.js.

Sudoku 1 (build11), Sudoku 2-4 (build16), Mattenøtter 1-3 (build17),
Kryssord (build9) og Store kryssord (build10). Alt kontrolleres før det skrives.
"""
import random, json, hashlib, sys
from copy import deepcopy

BOX = {4: (2, 2), 6: (2, 3), 9: (3, 3)}

# ---------------------------------------------------------------- sudoku
def _ok(g, r, c, v, N, br, bc):
    for i in range(N):
        if g[r][i] == v or g[i][c] == v:
            return False
    r0, c0 = (r//br)*br, (c//bc)*bc
    return all(g[r0+i][c0+j] != v for i in range(br) for j in range(bc))

def count_solutions(g, N, br, bc, cap=2):
    """Trangeste rute først; stopper ved cap."""
    best = None
    for r in range(N):
        for c in range(N):
            if g[r][c] == 0:
                cand = [v for v in range(1, N+1) if _ok(g, r, c, v, N, br, bc)]
                if not cand:
                    return 0
                if best is None or len(cand) < len(best[2]):
                    best = (r, c, cand)
    if best is None:
        return 1
    r, c, cand = best
    tot = 0
    for v in cand:
        g[r][c] = v
        tot += count_solutions(g, N, br, bc, cap)
        g[r][c] = 0
        if tot >= cap:
            break
    return tot

def full_grid(N, br, bc, rng):
    g = [[0]*N for _ in range(N)]
    cells = [(r, c) for r in range(N) for c in range(N)]
    def fill(i):
        if i == len(cells):
            return True
        r, c = cells[i]
        vals = list(range(1, N+1)); rng.shuffle(vals)
        for v in vals:
            if _ok(g, r, c, v, N, br, bc):
                g[r][c] = v
                if fill(i+1):
                    return True
                g[r][c] = 0
        return False
    assert fill(0)
    return g

def make_unique(N, givens, rng):                       # build11
    br, bc = BOX[N]
    full = full_grid(N, br, bc, rng)
    pz = deepcopy(full)
    cells = [(r, c) for r in range(N) for c in range(N)]
    rng.shuffle(cells)
    n = N*N
    for r, c in cells:
        if n <= givens:
            break
        s = pz[r][c]; pz[r][c] = 0
        if count_solutions(deepcopy(pz), N, br, bc) != 1:
            pz[r][c] = s
        else:
            n -= 1
    return pz, full

_U = {}
def units(N):
    if N not in _U:
        br, bc = BOX[N]
        U = ([[(r, q) for q in range(N)] for r in range(N)] +
             [[(r, q) for r in range(N)] for q in range(N)] +
             [[(r0+i, c0+j) for i in range(br) for j in range(bc)]
              for r0 in range(0, N, br) for c0 in range(0, N, bc)])
        P = {}
        for u in U:
            for p in u:
                P.setdefault(p, set()).update(u)
        for p in P:
            P[p].discard(p)
        _U[N] = (U, P)
    return _U[N]

def singles_solve(pz):                                  # build16
    N = len(pz); U, P = units(N)
    g = [row[:] for row in pz]
    cand = {(r, q): set(range(1, N+1)) - {g[a][b] for a, b in P[(r, q)]}
            for r in range(N) for q in range(N) if not g[r][q]}
    def place(p, v):
        g[p[0]][p[1]] = v; del cand[p]
        for o in P[p]:
            if o in cand:
                cand[o].discard(v)
    progress = True
    while cand and progress:
        progress = False
        for p in list(cand):
            if p in cand:
                if not cand[p]:
                    return None
                if len(cand[p]) == 1:
                    place(p, next(iter(cand[p]))); progress = True
        for u in U:
            for v in range(1, N+1):
                if any(g[r][q] == v for r, q in u):
                    continue
                spots = [p for p in u if p in cand and v in cand[p]]
                if not spots:
                    return None
                if len(spots) == 1:
                    place(spots[0], v); progress = True
    return g if not cand else None

def make_logic(N, target, rng, tries=40):               # build16
    br, bc = BOX[N]; best = None
    for _ in range(tries):
        sol = full_grid(N, br, bc, rng)
        pz = [row[:] for row in sol]
        cells = [(r, q) for r in range(N) for q in range(N)]
        rng.shuffle(cells)
        n = N*N
        for r, q in cells:
            if n <= target:
                break
            v = pz[r][q]; pz[r][q] = 0
            if singles_solve(pz) is not None:
                n -= 1
            else:
                pz[r][q] = v
        if n == target:
            return pz, sol
        if best is None or n < best[0]:
            best = (n, pz, sol)
    return best[1], best[2]

def flat(g):
    return ''.join(str(v) for row in g for v in row)

def check_sudoku(N, pz, sol):
    br, bc = BOX[N]
    assert count_solutions(deepcopy(pz), N, br, bc) == 1
    assert all(p in (0, s) for a, b in zip(pz, sol) for p, s in zip(a, b))

def sudoku_books():
    out = {}
    rng = random.Random(20250629); L = []
    for N, givens, shape in ([(4, g, 1) for g in (11, 11, 10, 10)] +
                             [(4, g, 0) for g in (9, 9, 8, 8, 8, 8, 7, 7, 7, 7, 6, 6, 6, 6)] +
                             [(6, g, 0) for g in (28, 27, 26, 24, 22, 20)]):
        pz, sol = make_unique(N, givens, rng); check_sudoku(N, pz, sol)
        L.append([N, flat(pz), flat(sol), shape])
    out['s1'] = L
    plans = {
        's2': (20261014, [(4, [7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 5, 5, 5, 5, 5]),
                          (6, [24, 24, 23, 23, 22, 22, 22, 21, 21, 21, 20, 20, 20, 19, 19, 19,
                               18, 18, 18, 18, 17, 17, 17, 17])]),
        's3': (20261015, [(6, [19, 19, 18, 18, 18, 18, 17, 17, 17, 17, 16, 16, 16, 16, 15, 15, 15, 15, 14, 14]),
                          (9, [64, 62, 61, 60, 59, 58])]),
        's4': (20261016, [(9, [57, 56, 55, 54, 53, 52, 51, 50, 49, 48, 47, 46, 45, 44, 42, 40])]),
    }
    for k, (seed, plan) in plans.items():
        rng = random.Random(seed); L = []
        for N, gs in plan:
            for g in gs:
                pz, sol = make_logic(N, g, rng)
                check_sudoku(N, pz, sol); assert singles_solve(pz) == sol
                L.append([N, flat(pz), flat(sol), 0])
        out[k] = L
    return out

# ---------------------------------------------------------------- mattenøtter (build17)
POOL = ['sol', 'stjerne', 'hjerte', 'eple', 'paere', 'fisk', 'ball', 'bil', 'baat', 'blomst',
        'drue', 'is', 'kake', 'katt', 'mus', 'gris', 'krone', 'sopp', 'tre', 'hus', 'kopp',
        'nokkel', 'maane', 'ost']
MINUS = '−'

def gen(rng, k, maxsum, p_minus=0.0, q_minus=0.0, min_minus=0, shuffle=False):
    for _ in range(5000):
        syms = rng.sample(POOL, k)
        vals = rng.sample(range(1, maxsum), k)
        if 2*vals[0] > maxsum:
            continue
        rows = [(0, '+', 0, 2*vals[0])]
        ok = True
        for i in range(1, k):
            j = i-1 if rng.random() < 0.6 else rng.randrange(i)
            if rng.random() < p_minus:
                a, b = (i, j) if vals[i] > vals[j] else (j, i)
                rows.append((a, MINUS, b, vals[a]-vals[b]))
            else:
                if vals[i]+vals[j] > maxsum:
                    ok = False; break
                a, b = (i, j) if rng.random() < 0.5 else (j, i)
                rows.append((a, '+', b, vals[a]+vals[b]))
        if not ok or sum(r[1] == MINUS for r in rows) < min_minus:
            continue
        used = {frozenset((r[0], r[2])) for r in rows}
        pairs = [(x, y) for x in range(k) for y in range(x, k)
                 if frozenset((x, y)) not in used and (x, y) != (0, 0)]
        last = [p for p in pairs if k-1 in p]
        pool = last or pairs
        rng.shuffle(pool)
        q = None
        for x, y in pool:
            if x != y and rng.random() < q_minus:
                a, b = (x, y) if vals[x] > vals[y] else (y, x)
                q = (a, MINUS, b, vals[a]-vals[b]); break
            if vals[x]+vals[y] <= maxsum:
                a, b = (x, y) if rng.random() < 0.5 else (y, x)
                q = (a, '+', b, vals[a]+vals[b]); break
        if q is None:
            continue
        if shuffle:
            order = rows[:]
            while order[0] == rows[0]:
                rng.shuffle(order)
            rows = order
        return {'syms': syms, 'vals': vals, 'rows': rows, 'q': q}
    raise RuntimeError('no puzzle')

def solve(p):
    known = {}; changed = True
    while changed:
        changed = False
        for a, op, b, res in p['rows']:
            if a == b and op == '+' and a not in known and res % 2 == 0:
                known[a] = res//2; changed = True
            elif a in known and b not in known:
                known[b] = res-known[a] if op == '+' else known[a]-res; changed = True
            elif b in known and a not in known:
                known[a] = res-known[b] if op == '+' else res+known[b]; changed = True
    if [known.get(i) for i in range(len(p['vals']))] != p['vals']:
        return None
    a, op, b, _ = p['q']
    return known[a]+known[b] if op == '+' else known[a]-known[b]

def nut_books():
    plans = {
        'm1': (20261219, [(5, dict(k=2, maxsum=10)), (11, dict(k=3, maxsum=10))]),
        'm2': (20261220, [(4, dict(k=3, maxsum=20)), (6, dict(k=3, maxsum=20, shuffle=True)),
                          (6, dict(k=4, maxsum=20, shuffle=True))]),
        'm3': (20261221, [(4, dict(k=3, maxsum=20, p_minus=0.5, min_minus=1)),
                          (8, dict(k=3, maxsum=20, p_minus=0.5, min_minus=1, q_minus=0.4, shuffle=True)),
                          (4, dict(k=4, maxsum=20, p_minus=0.5, min_minus=1, q_minus=0.4, shuffle=True))]),
    }
    out = {}
    for k, (seed, plan) in plans.items():
        rng = random.Random(seed); L = []
        for pages, kw in plan:
            for _ in range(pages*4):
                p = gen(rng, **kw)
                assert solve(p) == p['q'][3]
                L.append([p['syms'], p['vals'],
                          [[a, 1 if op == '+' else -1, b, r] for a, op, b, r in p['rows']],
                          [p['q'][0], 1 if p['q'][1] == '+' else -1, p['q'][2], p['q'][3]]])
        assert len(L) == 64
        out[k] = L
    return out

# ---------------------------------------------------------------- kryssord (build9/10)
WORDS = {
    'sol': 'SOL', 'maane': 'MÅNE', 'hus': 'HUS', 'tre': 'TRE', 'bil': 'BIL', 'baat': 'BÅT', 'is': 'IS',
    'kake': 'KAKE', 'ball': 'BALL', 'fisk': 'FISK', 'katt': 'KATT', 'mus': 'MUS', 'hatt': 'HATT',
    'nokkel': 'NØKKEL', 'eple': 'EPLE', 'blomst': 'BLOMST', 'stjerne': 'STJERNE', 'hjerte': 'HJERTE',
    'dor': 'DØR', 'ost': 'OST', 'gris': 'GRIS', 'egg': 'EGG', 'banan': 'BANAN', 'sky': 'SKY',
    'fjell': 'FJELL', 'sopp': 'SOPP', 'paere': 'PÆRE', 'bok': 'BOK', 'kopp': 'KOPP', 'ring': 'RING',
    'krone': 'KRONE', 'brod': 'BRØD', 'and': 'AND', 'hund': 'HUND', 'drue': 'DRUE', 'buss': 'BUSS', 'fly': 'FLY',
}
KEY = {v: k for k, v in WORDS.items()}

def _cells(word, r, c, d):
    return [((r, c+i) if d == 'H' else (r+i, c)) for i in range(len(word))]

def _valid(word, r0, c0, d, grid):
    ov = 0
    for k, (r, c) in enumerate(_cells(word, r0, c0, d)):
        if (r, c) in grid:
            if grid[(r, c)] != word[k]:
                return False
            ov += 1
        else:
            for nb in ([(r-1, c), (r+1, c)] if d == 'H' else [(r, c-1), (r, c+1)]):
                if nb in grid:
                    return False
    if ov < 1:
        return False
    before = (r0, c0-1) if d == 'H' else (r0-1, c0)
    after = (r0, c0+len(word)) if d == 'H' else (r0+len(word), c0)
    return before not in grid and after not in grid

def _find_spot(word, grid):
    cand = []
    for i, ch in enumerate(word):
        for (r, c), g in list(grid.items()):
            if g != ch:
                continue
            for d in ('H', 'V'):
                r0, c0 = (r, c-i) if d == 'H' else (r-i, c)
                if _valid(word, r0, c0, d, grid):
                    cand.append((sum(1 for x in _cells(word, r0, c0, d) if x in grid), r0, c0, d))
    if not cand:
        return None
    cand.sort(reverse=True)
    return cand[0][1:]

def make_crossword(words):
    seen = []
    for w in words:
        if w not in seen:
            seen.append(w)
    words = sorted(seen, key=lambda w: (-len(w), w))
    grid = {}; placed = []
    for i, ch in enumerate(words[0]):
        grid[(0, i)] = ch
    placed.append((words[0], 0, 0, 'H'))
    rem = words[1:]
    for _ in range(5):
        for w in list(rem):
            spot = _find_spot(w, grid)
            if spot:
                r, c, d = spot
                for k, cell in enumerate(_cells(w, r, c, d)):
                    grid[cell] = w[k]
                placed.append((w, r, c, d)); rem.remove(w)
    dr, dc = -min(r for r, _ in grid), -min(c for _, c in grid)
    return ({(r+dr, c+dc): v for (r, c), v in grid.items()},
            [(w, r+dr, c+dc, d) for w, r, c, d in placed], rem)

CW = [
    ('KRYSSORD 1', ['sol', 'is', 'katt', 'ball', 'hatt']), ('KRYSSORD 2', ['sol', 'bil', 'baat', 'tre', 'katt']),
    ('KRYSSORD 3', ['sol', 'is', 'tre', 'kake', 'ball']), ('DYREKRYSS', ['tre', 'mus', 'katt', 'fisk', 'maane', 'gris']),
    ('KRYSSORD 4', ['sol', 'is', 'ost', 'katt', 'fisk']), ('KRYSSORD 5', ['sol', 'bil', 'tre', 'mus', 'ost']),
    ('KRYSSORD 6', ['hus', 'is', 'kake', 'fisk', 'eple']), ('STORKRYSS', ['sol', 'is', 'mus', 'kake', 'fisk', 'maane']),
]
SETS = [s.split() for s in '''katt drue fly tre sky paere kake
hatt dor ost kopp hund gris ball buss sol
maane bok banan krone nokkel mus brod
blomst stjerne bil fisk fjell hjerte and
fjell egg stjerne blomst eple dor ring
eple is bil baat egg fisk gris
sopp bok nokkel paere baat krone banan and hatt
kake hund is tre sky ring hjerte
brod ball katt drue kopp ost sol
bil buss nokkel sopp kopp maane hus mus
kake banan hatt baat buss krone ring hus
hus blomst mus sky eple is brod hjerte
drue fjell sol tre ost gris fly egg
ball maane nokkel stjerne hund bok and paere
sky baat drue paere mus katt kake tre bok
ball is hjerte buss sol fly fjell dor'''.split('\n')]
WS = [('ORDSØK 1', ['sol', 'katt', 'fisk', 'hus', 'is'], 9, 4, False),
      ('ORDSØK 2', ['bil', 'maane', 'ost', 'tre', 'eple', 'baat'], 10, 7, False),
      ('ORDSØK 3', ['kake', 'ball', 'gris', 'mus', 'dor'], 9, 11, False),
      ('ORDSØK 4', ['sol', 'tre', 'hus', 'baat', 'blomst'], 11, 5, True)]
NOR = 'ABDEFGHIKLMNOPRSTUVÆØÅ'

def make_wordsearch(words, size, seed, diagonal):
    rng = random.Random(seed)
    grid = [[None]*size for _ in range(size)]
    dirs = [(0, 1), (1, 0)] + ([(1, 1)] if diagonal else [])
    pl = []
    for w in sorted(words, key=len, reverse=True):
        for _ in range(300):
            d = rng.choice(dirs)
            r = rng.randrange(0, size-(len(w)-1)*d[0]); c = rng.randrange(0, size-(len(w)-1)*d[1])
            if all(grid[r+i*d[0]][c+i*d[1]] in (None, ch) for i, ch in enumerate(w)):
                for i, ch in enumerate(w):
                    grid[r+i*d[0]][c+i*d[1]] = ch
                pl.append((w, r, c, d)); break
    for r in range(size):
        for c in range(size):
            if grid[r][c] is None:
                grid[r][c] = rng.choice(NOR)
    return grid, pl

def cross(keys):
    grid, placed, rem = make_crossword([WORDS[k] for k in keys])
    assert not rem, rem
    return [[KEY[w], w, r, c, 1 if d == 'V' else 0] for w, r, c, d in placed]

def word_books():
    sig = [tuple(sorted(make_crossword([WORDS[k] for k in s])[1])) for s in SETS]
    h = hashlib.md5(str(sig).encode()).hexdigest()[:12]
    print('store kryssord, layout:', h, '(heftet: 9abeed1ed786)')
    assert h == '9abeed1ed786'
    ws = []
    for t, keys, size, seed, diag in WS:
        g, pl = make_wordsearch([WORDS[k] for k in keys], size, seed, diag)
        assert len(pl) == len(keys)
        ws.append([t, keys, [''.join(r) for r in g], [[KEY[w], r, c, d[0], d[1], len(w)] for w, r, c, d in pl]])
    return {'k1': [[t, cross(s)] for t, s in CW], 'ws': ws,
            'k2': [['KRYSSORD %d' % (i+1), cross(s)] for i, s in enumerate(SETS)]}

if __name__ == '__main__':
    D = {}
    D.update(sudoku_books()); print('sudoku', {k: len(v) for k, v in D.items()})
    n = nut_books(); D.update(n); print('mattenøtter', {k: len(v) for k, v in n.items()})
    print('eksempel m1 nr 1:', n['m1'][0])
    D.update(word_books())
    D['W'] = WORDS
    s = 'window.DATA=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(sys.argv[1], 'w').write(s); print(len(s), 'tegn')
