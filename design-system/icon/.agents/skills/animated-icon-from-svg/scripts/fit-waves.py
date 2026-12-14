#!/usr/bin/env python3
"""
Fit a sampled WAVE (a property that goes up and down) with one cubic-bezier per stretch between its peaks.

    python3 fit-waves.py <schema.motion.json> <part> <property>[:component] [--drop T ...] [--extra T ...]

`fit-easing.py` fits one curve to one stretch. A property that oscillates (a wandering lens, a swelling sparkle, a
handle that turns out and back) is a wave: smooth between its peaks and at rest on each peak. This finds the peaks,
makes each stretch from peak to peak one phase, and fits `cubic-bezier(a, 0, b, 1)` to it (zero speed at both ends, so
the joins are smooth). Peak times and values are moved a little (10ms, 0.02) to minimise the largest error, so the
phases start at round times. Pass `--drop T` to ignore a tiny peak near T (a tail that is under 0.05 units) and
`--extra T` to add a boundary where the wave only slows down (a shoulder: speed nearly zero without a turn). Look at the
printed error per stretch: more than about 0.05 viewBox units (or 0.02 of a scale) means a boundary is missing.
Several parts that swell together (sparkle and a clearance mask) should share boundaries: fit one, then pass its
boundaries with `--times t1 t2 ...` for the other.
The error is measured at the schema's samples, so the schema's own straight-line chords between samples count too.
"""
import json
import random
import sys

random.seed(3)


def bez(p, x1, y1, x2, y2):
    if p <= 0:
        return 0.0
    if p >= 1:
        return 1.0
    s = p
    for _ in range(7):
        x = 3 * (1 - s) ** 2 * s * x1 + 3 * (1 - s) * s * s * x2 + s ** 3 - p
        d = 3 * (1 - s) ** 2 * x1 + 6 * (1 - s) * s * (x2 - x1) + 3 * s * s * (1 - x2)
        if abs(d) < 1e-9:
            break
        s = min(1, max(0, s - x / d))
    return 3 * (1 - s) ** 2 * s * y1 + 3 * (1 - s) * s * s * y2 + s ** 3


def peaks(ts, vs):
    out, i = [], 1
    while i < len(vs) - 1:
        j = i
        while j + 1 < len(vs) and vs[j + 1] == vs[i]:
            j += 1
        if j + 1 < len(vs) and ((vs[i] > vs[i - 1] and vs[j] > vs[j + 1]) or (vs[i] < vs[i - 1] and vs[j] < vs[j + 1])):
            out.append((ts[i] + ts[j]) / 2)
        i = j + 1
    return out


def stretch_error(c, pts, t0, t1, v0, v1):
    return max((abs(v0 + (v1 - v0) * bez((t - t0) / (t1 - t0), *c) - v) for t, v in pts), default=0)


def fit_stretch(ts, vs, t0, t1, v0, v1, start=None, iters=300):
    pts = [(t, v) for t, v in zip(ts, vs) if t0 <= t <= t1]
    cur = list(start) if start else [0.42, 0, 0.58, 1]
    best = stretch_error(cur, pts, t0, t1, v0, v1)
    for i in range(iters):
        st = 0.2 * (1 - i / iters) + 0.004
        c = [min(1, max(0, cur[0] + random.gauss(0, st))), 0.0, min(1, max(0, cur[2] + random.gauss(0, st))), 1.0]
        e = stretch_error(c, pts, t0, t1, v0, v1)
        if e < best:
            cur, best = c, e
    return cur, best


def main(path, part, prop, drop, extra, times):
    name, _, comp = prop.partition(':')
    kfs = json.load(open(path))['parts'][part][name]
    ts = [k['at'] for k in kfs]
    vs = [k['value'][int(comp)] if comp != '' else k['value'] for k in kfs]
    val = lambda t: vs[min(range(len(ts)), key=lambda i: abs(ts[i] - t))]
    if times:
        bt = times
    else:
        bt = sorted([ts[0]] + [round(e / 5) * 5 for e in peaks(ts, vs) if not any(abs(e - d) < 60 for d in drop)] + extra + [ts[-1]])
    bv = [val(t) for t in bt]
    n = len(bt)
    res = [fit_stretch(ts, vs, bt[i], bt[i + 1], bv[i], bv[i + 1]) for i in range(n - 1)]
    for _ in range(4):
        for k in range(1, n - 1):
            for dt in ((0,) if times else (0, -10, 10, -5, 5)):
                for dv in (0, 0.01, -0.01, 0.02, -0.02):
                    if dt == 0 and dv == 0:
                        continue
                    nt, nv = list(bt), list(bv)
                    nt[k] += dt
                    nv[k] += dv
                    if nt[k] - nt[k - 1] < 60 or nt[k + 1] - nt[k] < 60:
                        continue
                    new = [fit_stretch(ts, vs, nt[i], nt[i + 1], nv[i], nv[i + 1], res[i][0], 120) for i in (k - 1, k)]
                    if max(new[0][1], new[1][1]) < max(res[k - 1][1], res[k][1]) - 1e-6:
                        bt, bv = nt, nv
                        res[k - 1], res[k] = new
    res = [fit_stretch(ts, vs, bt[i], bt[i + 1], bv[i], bv[i + 1], res[i][0], 1500) for i in range(n - 1)]
    print('%s %s: %d stretches, max error %.3f' % (part, prop, n - 1, max(r[1] for r in res)))
    for i, (c, e) in enumerate(res):
        print('  %5d-%5d  %8.3f -> %8.3f  cubic-bezier(%.3f, 0, %.3f, 1)  error %.3f' % (bt[i], bt[i + 1], bv[i], bv[i + 1], c[0], c[2], e))


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 3:
        sys.exit(__doc__)
    opts = {'--drop': [], '--extra': [], '--times': []}
    cur = None
    for x in a[3:]:
        if x in opts:
            cur = x
        else:
            opts[cur].append(float(x))
    main(a[0], a[1], a[2], opts['--drop'], opts['--extra'], opts['--times'])
