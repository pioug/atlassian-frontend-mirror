#!/usr/bin/env python3
"""
Generate the motion data for an animated icon from a motion schema and its exported SVG.

    python3 generate-motion.py <schema.motion.json> <icon.svg> <out.json> [--base-exit-ms 250] [--lead-in 20]

Writes <out.json> with these strings, ready to paste into src/animated/<name>.tsx:
  tl     the entries of the `MOTION` constant (one track per part, one phase per segment boundary)
  maps   one `cssMap` per part, keyed by phase name
  base   the per-part declarations of the base (rest) style
  glyph  the SVG body: `data-part` -> `data-anim`, ids removed, the mask id templated as ${maskId}

It never edits the repository. Parts named with a hyphen (`row-0`) get a camelCase track name (`row0`) in the code and
keep their schema name in the glyph and the selectors. A glyph with several masks gets `${maskId0}`, `${maskId1}`, ... It stops with an assertion error, naming the part and property, when the schema
breaks an assumption the mechanism relies on (see references/schema-to-phases.md). Do not work around those by
approximating: ask the user.

  --settled-tail    End every part with a phase at rest: a boundary where its last animation finishes. Needed for an
                    icon with exit tracks, whose hook treats the last step of a track as "settled".
  --lead-in N       A step-end that jumps to an animation's start value at the very instant the animation starts
                    cannot be one transition. With this flag the jump arrives N ms (at least a frame) earlier, in a phase
                    of its own, as the schema's own leaf parts do. Without it the script stops and asks.
  --base-exit-ms N  Give the base style transitions of N ms so an interrupted icon returns to rest. A property that
                    snaps (step-end) is left out of them so the snap stays instant. Default 0: base does not transition.
"""
import json
import re
import sys

EASE = 'cubic-bezier(0.42, 0, 0.58, 1)'
FRAME = 16  # ms. A step-end shorter than this is a snap, not a phase. No phase may be shorter either.
ORDER = ['translate', 'scale', 'rotate', 'skewY', 'opacity', 'strokeDasharray', 'strokeDashoffset']
CSS_NAME = {
    'translate': 'translate',
    'scale': 'scale',
    'rotate': 'rotate',
    'skewY': 'transform',  # CSS has no individual skew property
    'opacity': 'opacity',
    'strokeDasharray': 'stroke-dasharray',
    'strokeDashoffset': 'stroke-dashoffset',
}

JS_KEY = {'skewY': 'transform'}  # the declaration key for a schema property, when it differs
INLINE_PROPS = ('scale', 'translate', 'rotate')  # exported as inline styles on the glyph, which would beat our CSS


def camel(name):
    """`row-0` -> `row0`: the track name in code. The glyph and the selectors keep the schema's name."""
    return re.sub(r'-(\w)', lambda m: m.group(1).upper(), name)


def fmt(prop, v):
    if prop == 'translate':
        return '%gpx %gpx' % (v[0], v[1])
    if prop == 'strokeDasharray':
        return '%g %g' % (v[0], v[1])
    if prop == 'rotate':
        return '%gdeg' % v
    if prop == 'skewY':
        return 'skewY(%gdeg)' % v
    if prop == 'scale' and isinstance(v, list):
        return '%g %g' % (v[0], v[1])
    return '%g' % v


def num(v):
    return tuple(v) if isinstance(v, list) else v


def segments(total, part, prop, kfs, lead_in=0, notes=None):
    """Consecutive keyframe pairs as segments of kind anim | step | hold, with short step-ends collapsed."""
    assert kfs[0]['at'] == 0 and kfs[-1]['at'] == total, (part, prop, 'keyframes must span 0..duration')
    segs = []
    for a, b in zip(kfs, kfs[1:]):
        va, vb, ease = num(a['value']), num(b['value']), a.get('ease')
        if va != vb:
            assert ease == 'step-end' or ease in ('linear', 'ease', 'ease-in', 'ease-out', 'ease-in-out') or (
                ease or '').startswith('cubic-bezier('), (part, prop, a, 'unsupported ease')
            kind = 'step' if ease == 'step-end' else 'anim'
        else:
            kind = 'hold'
        segs.append(dict(a=a['at'], b=b['at'], va=a['value'], vb=b['value'], kind=kind, ease=ease))
    assert segs[0]['va'] == segs[-1]['vb'], (part, prop, 'rest value must equal the end value')
    snapped, out, i = False, [], 0
    while i < len(segs):
        s = segs[i]
        if s['kind'] == 'step' and s['b'] - s['a'] < FRAME:
            # A step-end of a frame or less is a snap: the jump happens at its start and the hold that follows
            # starts there, so no phase is as short as a frame.
            nxt = segs[i + 1]
            assert nxt['kind'] == 'hold', (part, prop, 'a snap must be followed by a hold')
            nxt['a'] = s['a']
            snapped = True
            i += 1
            continue
        out.append(s)
        i += 1
    if lead_in:
        # A jump that lands at the instant an animation starts cannot be one transition. Make the jump arrive
        # `lead_in` ms earlier, in a phase of its own, as the schema's own parts do.
        fixed = []
        for s in out:
            prev = fixed[-1] if fixed else None
            if s['kind'] == 'anim' and prev and prev['kind'] == 'step':
                assert lead_in >= FRAME and prev['b'] - prev['a'] > lead_in, (part, prop, 'no room for the lead-in')
                arrives = prev['b'] - lead_in
                if notes is not None:
                    notes.append('%s %s: the jump at %dms arrives at %dms, %dms before the animation starts' % (
                        part, prop, prev['b'], arrives, lead_in))
                fixed.append(dict(a=arrives, b=prev['b'], va=prev['vb'], vb=prev['vb'], kind='hold', ease=None))
                prev['b'] = arrives
            fixed.append(s)
        out = fixed
    for i, s in enumerate(out):
        if s['kind'] == 'anim' and i > 0:
            assert out[i - 1]['kind'] != 'step', (
                part, prop, 'an animation cannot directly follow a step-end: pass --lead-in N to jump N ms earlier')
    return out, snapped or any(s['kind'] == 'step' for s in out)


def main(schema_path, svg_path, out_path, base_exit_ms, settled_tail, lead_in):
    schema = json.load(open(schema_path))
    svg = open(svg_path).read()
    total = schema['duration']
    tl, maps, base, table, notes = '', '', '', [], []

    for part, spec in schema['parts'].items():
        props = [p for p in ORDER if p in spec]
        own, snaps = {}, {}
        for p in props:
            own[p], snaps[p] = segments(total, part, p, spec[p], lead_in, notes)
        changing = [p for p in props if any(s['kind'] != 'hold' for s in own[p])]
        assert changing, (part, 'has no changing property')
        # A phase boundary is only needed where something changes: an animation starts, or a value arrives at once
        # (after a step-end or a snap). The end of an animation is not one: its style just stays applied and the
        # part holds at its target, so a hold never gets a phase or a style of its own.
        times = {0, total}
        for p in changing:
            segs = own[p]
            for i, seg in enumerate(segs):
                arrives = i > 0 and (segs[i - 1]['kind'] == 'step' or segs[i - 1]['vb'] != seg['va'])
                if seg['kind'] == 'anim' or arrives:
                    times.add(seg['a'])
        if settled_tail:  # once per part: where its last animation, on any property, finishes
            ends = [x['b'] for p in changing for x in own[p] if x['kind'] == 'anim']
            if ends and max(ends) < total:
                times.add(max(ends))
        times = sorted(times)
        # A phase shorter than a frame cannot render. If all it holds is a value that arrives at once (a snap just
        # before a redraw), it is merged into the phase before: the value arrives at the next boundary, less than a
        # frame late. Every deferral is reported, because it is only invisible if the part is invisible meanwhile.
        deferred = set()
        while True:
            short = next((i for i in range(1, len(times) - 1) if times[i + 1] - times[i] < FRAME), None)
            if short is None:
                break
            t = times[short]
            if times[short + 1] == total:
                # Nothing can follow it, but if every value arriving here is the rest value, going idle does it.
                arriving = [(p, x) for p in changing for x in own[p] if x['a'] == t and x['kind'] != 'anim']
                assert arriving and all(x['va'] == own[p][0]['va'] for p, x in arriving), (
                    part, t, 'a value arrives less than a frame before the end and is not the rest value')
                notes.append('%s: the snap at %dms to the rest value is left to the end of the motion (%dms later)' % (
                    part, t, total - t))
                deferred.add(t)
                del times[short]
                continue
            assert not any(x['kind'] == 'anim' and x['a'] == t for p in changing for x in own[p]), (
                part, t, 'an animation starts in a phase shorter than a frame')
            deferred.add(t)
            notes.append('%s: the change at %dms is applied at %dms (a phase of %dms is shorter than a frame)' % (
                part, t, times[short + 1], times[short + 1] - t))
            del times[short]

        key = camel(part)
        tl += '\t%s: [\n' % key
        maps += 'const %sStyles = cssMap({\n' % key
        for t, t2 in zip(times, times[1:]):
            assert t2 - t >= FRAME, (part, t, t2, 'phase shorter than a frame')
            tl += "\t\t{ phase: '%d', durationMs: %d },\n" % (t, t2 - t)
            decls, durs, tims = '', [], []
            for p in changing:
                ov = [x for x in own[p] if x['a'] < t2 and x['b'] > t]
                first = ov[0]
                if first['kind'] == 'anim':
                    # Starting here, or already running from an earlier phase because another property started moving
                    # part way through. Either way the target and timing are the animation's: a running transition
                    # whose target does not change is not disturbed by the new style.
                    target, dur, ease, held = fmt(p, first['vb']), '%dms' % (first['b'] - first['a']), first['ease'], first['vb']
                else:  # a hold, or the hold of a step-end: the value arrives at once
                    target, dur, ease, held = fmt(p, first['va']), '0ms', 'linear', first['va']
                for prev, x in zip(ov, ov[1:]):
                    assert x['kind'] != 'anim', (part, p, t, 'two animations in one phase')
                    if prev['kind'] == 'step' or x['va'] != held:
                        assert x['a'] in deferred, (part, p, t, 'a value changes inside a phase')
                        break
                decls += "\t\t\t%s: '%s',\n" % (JS_KEY.get(p, p), target)
                durs.append(dur)
                tims.append(ease)
            decls += "\t\t\ttransitionProperty: '%s',\n\t\t\ttransitionDuration: '%s',\n\t\t\ttransitionTimingFunction: '%s',\n" % (
                ', '.join(CSS_NAME[p] for p in changing), ', '.join(durs), ', '.join(tims))
            maps += "\t'%d': {\n\t\t'& [data-anim=\"%s\"]': {\n%s\t\t},\n\t},\n" % (t, part, decls)
        tl += '\t],\n'
        maps += '});\n\n'

        rest = ''.join("\t\t\t%s: '%s',\n" % (JS_KEY.get(p, p), fmt(p, own[p][0]['va'])) for p in changing)
        if base_exit_ms:
            moving = [p for p in changing if not snaps[p]]
            assert moving, (part, 'every property snaps: nothing to transition back')
            transition = "\t\t\ttransitionProperty: '%s',\n\t\t\ttransitionDuration: '%dms',\n\t\t\ttransitionTimingFunction: '%s',\n" % (
                ', '.join(CSS_NAME[p] for p in moving), base_exit_ms, EASE)
        else:
            transition = "\t\t\ttransitionProperty: 'none',\n"
        base += '\t\t\'& [data-anim="%s"]\': {\n%s%s\t\t},\n' % (part, rest, transition)
        table.append((part, changing, [p for p in changing if snaps[p]], times))

    # The glyph: everything after the style block.
    body = svg[svg.index('</style>') + len('</style>'):svg.rindex('</svg>')]
    mask_ids = re.findall(r'<mask id="([^"]+)"', body)
    for n, mask_id in enumerate(mask_ids):
        name = '${maskId}' if len(mask_ids) == 1 else '${maskId%d}' % n
        body = body.replace('url(#%s)' % mask_id, 'url(#%s)' % name).replace('<mask id="%s"' % mask_id, '<mask id="%s"' % name)
    body = body.replace('data-part=', 'data-anim=')
    body = re.sub(r' id="(?!\$\{maskId)[^"]*"', '', body)
    glyph = '\n'.join(l.strip() for l in body.strip().splitlines() if l.strip())
    # A stroke property the motion animates is owned by the styles; drop its presentation attribute from that part.
    for part, _changing, _snaps, _times in table:
        for prop in ('strokeDasharray', 'strokeDashoffset'):
            if prop in _changing:
                attr = CSS_NAME[prop]
                glyph = re.sub(
                    r'<[^>]*data-anim="%s"[^>]*>' % re.escape(part),
                    lambda tag, attr=attr: re.sub(r' %s="[^"]*"' % attr, '', tag.group(0)),
                    glyph,
                )
    # The export sets initial values inline (`scale: 0 1`), which beats the stylesheet: the base styles own them now.
    for part, _changing, _snaps, _times in table:
        for prop in INLINE_PROPS:
            if prop in _changing:
                glyph = re.sub(
                    r'<[^>]*data-anim="%s"[^>]*>' % re.escape(part),
                    lambda tag, prop=prop: re.sub(r'\s*%s:[^;"]*;' % prop, '', tag.group(0)),
                    glyph,
                )
    assert '`' not in glyph

    json.dump(dict(tl=tl, maps=maps, base=base, glyph=glyph, masks=len(mask_ids), keys=[camel(t[0]) for t in table]), open(out_path, 'w'))
    for part, changing, snapping, times in table:
        print('%-10s %-35s phases at %s%s' % (
            camel(part), ', '.join(changing), times[:-1], '   snaps: ' + ', '.join(snapping) if snapping else ''))
    if len(mask_ids) > 1:
        print('note: %d masks: call useSvgMaskId once for each, as maskId0, maskId1, ...' % len(mask_ids))
    for note in notes:
        print('note:', note)


if __name__ == '__main__':
    import argparse

    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('schema')
    parser.add_argument('svg')
    parser.add_argument('out')
    parser.add_argument('--base-exit-ms', type=int, default=0)
    parser.add_argument('--settled-tail', action='store_true')
    parser.add_argument('--lead-in', type=int, default=0)
    args = parser.parse_args()
    main(args.schema, args.svg, args.out, args.base_exit_ms, args.settled_tail, args.lead_in)
