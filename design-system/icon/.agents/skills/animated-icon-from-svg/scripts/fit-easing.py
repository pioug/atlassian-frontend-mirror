#!/usr/bin/env python3
"""
Fit one cubic-bezier to a sampled property of a motion schema.

    python3 fit-easing.py <schema.motion.json> <part> <property>[:component] [t0 t1]

Exporters sample a curve into many linear keyframes (every 40ms, ~20 per property) when one CSS transition cannot
express it, for example a `translate` whose x and y ease differently. Before building one phase per sample, run this:
it fits a single `cubic-bezier` to the property's samples over [t0, t1] (default: from the first keyframe to the first
one that reaches the property's final value) and prints the curve and how far it is from the samples, in the
property's own units, next to a few standard easings. Use the curve if the error is small against the icon (the
viewBox is usually 16 units); keep the samples if no curve fits.

`component` picks one number of a list value (`translate:0` is x, `translate:1` is y, `strokeDasharray:0` is the dash).
Parts that follow each other show up as a scale factor: fit both and compare the curves (`line` dash = 12.5 x `pencil` x).
"""
import json
import math
import random
import sys

random.seed(7)


def bez(p, x1, y1, x2, y2):
    if p <= 0:
        return 0.0
    if p >= 1:
        return 1.0
    lo, hi = 0.0, 1.0
    for _ in range(40):
        s = (lo + hi) / 2
        if 3 * (1 - s) ** 2 * s * x1 + 3 * (1 - s) * s * s * x2 + s ** 3 < p:
            lo = s
        else:
            hi = s
    s = (lo + hi) / 2
    return 3 * (1 - s) ** 2 * s * y1 + 3 * (1 - s) * s * s * y2 + s ** 3


def errors(curve, ts, vs, v0, v1, t0, t1):
    worst = sse = 0.0
    for t, v in zip(ts, vs):
        e = abs(v0 + (v1 - v0) * bez((t - t0) / (t1 - t0), *curve) - v)
        worst = max(worst, e)
        sse += e * e
    return worst, math.sqrt(sse / len(ts))


def fit(ts, vs, v0, v1, t0, t1, iters=4000):
    def score(c):
        w, r = errors(c, ts, vs, v0, v1, t0, t1)
        return w + 0.5 * r
    cur = [0.42, 0.0, 0.58, 1.0]
    best = score(cur)
    for i in range(iters):
        step = 0.25 * (1 - i / iters) + 0.005
        cand = [min(1, max(0, cur[0] + random.gauss(0, step))), cur[1] + random.gauss(0, step),
                min(1, max(0, cur[2] + random.gauss(0, step))), cur[3] + random.gauss(0, step)]
        s = score(cand)
        if s < best:
            cur, best = cand, s
    return cur


def main(path, part, prop, t0=None, t1=None):
    name, _, comp = prop.partition(':')
    kfs = json.load(open(path))['parts'][part][name]
    ts = [k['at'] for k in kfs]
    vs = [k['value'][int(comp)] if comp != '' else k['value'] for k in kfs]
    v0, vend = vs[0], vs[-1]
    v0_at = lambda t: vs[ts.index(t)] if t in ts else v0
    if t1 is None:
        t1 = next(t for t, v in zip(ts, vs) if abs(v - vend) < 1e-9 and t > ts[0]) if v0 != vend else ts[-1]
        t1 = next((t for t, v in zip(ts, vs) if abs(v - max(vs, key=lambda x: abs(x - v0))) < 1e-9), t1)
    v1 = vs[ts.index(t1)] if t1 in ts else vend
    t0 = ts[0] if t0 is None else t0
    v0 = v0_at(t0)
    pairs = [(t, v) for t, v in zip(ts, vs) if t0 <= t <= t1]
    pts, pvs = [p[0] for p in pairs], [p[1] for p in pairs]
    print('%s %s over %d-%dms: %g -> %g, %d samples' % (part, prop, t0, t1, v0, v1, len(pairs)))
    c = fit(pts, pvs, v0, v1, t0, t1)
    w, r = errors(c, pts, pvs, v0, v1, t0, t1)
    print('  best fit  cubic-bezier(%.3f, %.3f, %.3f, %.3f)   max error %.3f   rms %.3f' % (c[0], c[1], c[2], c[3], w, r))
    for label, std in (('ease-in-out', (0.42, 0, 0.58, 1)), ('ease-in', (0.42, 0, 1, 1)), ('ease-out', (0, 0, 0.58, 1)), ('linear', (0.33, 0.33, 0.67, 0.67))):
        w, r = errors(std, pts, pvs, v0, v1, t0, t1)
        print('  %-11s cubic-bezier%s   max error %.3f   rms %.3f' % (label, std, w, r))


if __name__ == '__main__':
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3], *(float(a) for a in sys.argv[4:6]))
