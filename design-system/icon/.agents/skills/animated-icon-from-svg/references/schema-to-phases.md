# From a motion schema to phases and styles

Everything here was learned building `text-review`, `ai-generative-remove-silence`, `ai-search` and
`shapes`.

## Schema shape

```jsonc
{ "version": 1, "duration": 2300, "trigger": ["hover", "focus"],
  "parts": { "<part>": {
    "origin": [x, y],                       // transform origin, becomes inline transform-origin
    "translate" | "scale" | "rotate" | "opacity" | "strokeDasharray" | "strokeDashoffset": [
      { "at": 0, "value": ..., "ease": "cubic-bezier(...)" | "linear" | "step-end" }, ...
    ] } } }
```

A keyframe's `ease` applies to the segment that **starts** at it. No `ease` on a segment whose value
does not change is a hold. `step-end` means the value holds until the next keyframe, then jumps.

## Segment kinds

For each property, each consecutive keyframe pair `(a, b)`:

- **anim**: `value(a) != value(b)` with a real ease. Target `value(b)`, duration `b.at - a.at`, that
  ease.
- **step**: `ease: step-end`. Holds `value(a)`; the jump to `value(b)` happens at the start of the
  next phase.
- **hold**: equal values. Target `value(a)`, duration `0ms`.
- **snap**: a `step-end` shorter than a frame (the schema's `880 -> 881`). It is not a phase: the
  jump happens at its start and the hold after it starts there too, so the jumped-to value arrives
  at `0ms` in the phase that starts at `880`. `generate-motion.py` collapses these; a snap must be
  followed by a hold.

## Algorithm (implemented by `scripts/generate-motion.py`; read it, do not reimplement it)

1. Per part, choose the **changing properties** (a property whose values never change is left out
   entirely).
2. **Phase boundaries** are only where something _changes_: the start of an animation, or a value
   arriving at once (after a step-end or a snap), for any changing property, plus 0 and `duration`.
   The end of an animation is not a boundary: its style stays applied and the part holds at its
   target, so a hold never gets a phase or a style of its own (it would repeat the targets of the
   phase before it, with `0ms`). Each phase is `[t_i, t_{i+1}]`, named `String(t_i)`, with
   `durationMs = t_{i+1} - t_i`; a phase can therefore outlast the animation it starts. Exception:
   an icon with exit tracks needs every track to end with a step at rest (the hook skips the exit
   for a track on its last step), so generate with `--settled-tail`, which adds a boundary where
   each part's last animation finishes.
3. Per phase and per changing property find the own segment containing `t_i`, then emit target /
   duration / ease as above. A `step` target is `value(a)`; the jump value arrives in the next
   phase's target with `0ms` (that phase is a hold whose previous segment was a step). A property
   that is holding in a phase gets its current value with `0ms`.
4. Emit `MOTION` (phase lists) and one `cssMap` per part keyed by phase name:
   ```ts
   '1530': { '& [data-anim="triangle"]': {
     translate: '0px 8px', opacity: '1',
     transitionProperty: 'translate, opacity',
     transitionDuration: '0ms, 180ms',
     transitionTimingFunction: 'linear, cubic-bezier(0.42, 0, 0.58, 1)',
   } },
   ```
   Lists in `transition-*` follow the order of `transition-property`. Base styles hold the rest
   values and `transitionProperty: 'none'`.
5. **Assert** while generating, and stop if any fails (then ask the user, do not approximate):
   - first and last keyframe of every property are at `0` and `duration`, and rest value == end
     value;
   - two animations of one property never share a phase. An animation may span several phases when
     another property starts moving part way through it: the later phases repeat its target, and a
     running transition whose target does not change is not disturbed (checked in Chromium:
     identical to a control to 0.00px);
   - an **anim** segment never directly follows a **step** (the jump and the animation would need
     one start);
   - every track's phase starts equal the keyframe times and the durations sum to `duration`.

   One adjustment is made instead of failing: a phase shorter than a frame (the schema's
   `175 -> 190` between the end of an erase and the start of its redraw) cannot render, so if all it
   holds is a value arriving at once, it is merged into the phase before and the value arrives at
   the next boundary, under a frame late. The script lists every such deferral; it is only invisible
   when the part is invisible meanwhile (a tick with a dash length of 0), so say so in the report.
   It refuses if an animation starts in the short phase or the value would arrive at the very end.

## Choosing properties

- Parts with one transform and one easing: `transform: translate(...)/rotate(...)/scale(...)` like
  the older icons.
- Parts where **translate, scale and opacity ease independently** (hold on one while another moves):
  use the individual CSS properties `translate`, `scale`, `rotate`, `opacity` with per-property
  duration and ease lists. A single `transform` cannot do this.
- Stroke drawing: `stroke-dasharray` and `stroke-dashoffset`; set `pathLength` on the shape.
- Part names with a hyphen (`row-0`, `dot-1`) become `row0`, `dot1` in code (track names, style
  maps, lookups) and keep the schema name in the glyph and selectors. A glyph with several masks
  needs one `useSvgMaskId` each: the script templates them as `${maskId0}`, `${maskId1}`.
- `skewY` has no individual CSS property: it is `transform: skewY(8deg)`, declared and transitioned
  as `transform`. A part with both `skewY` and `scale` uses the `scale` property and `transform`
  side by side.
- A two-value scale (`[1.05, 0.92]`, `[-1, 1]`) is `scale: 1.05 0.92`. Any `cubic-bezier(...)` ease
  is accepted.
- The SVG export sets initial values inline (`style="scale: 0 1"`), which beats the stylesheet. The
  script strips `scale`, `translate` and `rotate` from the parts it animates; the base styles own
  those values.
- Several elements can share a `data-part` (the same shade in three masks): one selector styles all
  of them.
- Sampled motion (dozens of linear keyframes): same algorithm, a phase and a style per sample.
  Generate it.
- A piecewise-linear opacity curve can be one transition with `linear(...)` easing (needs Chrome 113
  / Safari 17.2 / Firefox 112). Say so in the report, or use plain `linear` if the user wants only
  what the schema states.

## Rules that avoid known bugs

| symptom                                                                 | cause                                                                                                                                 | rule                                                                                                                                      |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| a very short (1ms) phase "does nothing"                                 | React batches two timer updates; the browser needs a style recalc between them                                                        | never use phases shorter than a frame (~16ms). Do snaps in CSS                                                                            |
| step-end / snap                                                         | the value must jump, not animate                                                                                                      | leave the property out of the destination style's `transition-property` (or give it `0ms`)                                                |
| phase style does not override the base                                  | selectors differ, equal specificity, order decides                                                                                    | write the **same selector string** in the base and every phase style; the css prop then dedupes by property                               |
| `cssMap` lint error on spread                                           | spreads are not allowed                                                                                                               | write every declaration out                                                                                                               |
| `transition: ...` shorthand                                             | the styling standard replaces shorthands with longhand                                                                                | `transitionProperty` / `Duration` / `Delay` / `TimingFunction`                                                                            |
| parts out of step for one frame                                         | one timer per track                                                                                                                   | not an issue: the hook walks one shared clock and applies same-instant changes in one render                                              |
| value must start from something the transition cannot (jump-start)      | transitions begin at the current value                                                                                                | set the start value during an earlier phase while the part is hidden, or hide the part with `visibility` and let rest equal the end value |
| ring vanishes early, blank, then redraws after an interrupt in the tail | the browser shortens a transition that heads back to a running transition's start value, but not a property that is not transitioning | make the tail of the motion non-interruptible: `interruptible: { untilMs }`                                                               |
| the stroke redraws forward after an interrupt in the undraw             | the offset was excluded from the transition for the snap                                                                              | when interrupted in that phase (`lastMotionPhases`), add the offset back to `transition-property`                                         |
| `phases.<track>` has the wrong type                                     | all tracks share a union                                                                                                              | the hook types each track on its own; do not widen                                                                                        |

## Stroke-drawn parts (undraw / redraw with a dash offset)

A part that is erased with `strokeDasharray` + `strokeDashoffset` and redrawn after a snap
(`whiteboard` `write`, `text-review` ring and check) needs three things, none in the schema:

1. The snap: the offset is left out of the base `transition-property` (the script does this when a
   property snaps) and gets `0ms` in the phase that follows the erase.
2. Reverse on interrupt: interrupted during the erase, the offset must transition back too or the
   stroke redraws forward from its start. Add a style with
   `transition-property: stroke-dasharray, stroke-dashoffset` and the erase duration, applied when
   the part is idle and `lastMotionPhases.<part>` is the erase phase.
3. Interrupt late, hover again: if the redraw can be cancelled, hovering again starts an erase from
   a half-drawn stroke and the dash (whose transition the browser shortens) vanishes before the
   offset (which it does not). End interruptibility before the redraw:
   `interruptible: { untilMs: <start of the settle-back> }`.

## Sampled keyframes (an exporter flattened a curve)

A property with a keyframe every 40ms (about 20), all `linear`, is a smooth curve the exporter
sampled, usually because one CSS property cannot carry it: a `translate` has one easing for x and y.
A phase and a style per sample works but is large and re-renders every 40ms (`ai-search`). Fit it
first: `scripts/fit-easing.py` fits one cubic-bezier and prints its error next to the standard
easings. For `ai-generative-text` the pencil's x path was 19 samples and one curve,
`cubic-bezier(0.535, -0.108, 0.537, 1.019)` over 720ms, 0.06 of 16 units off; standard easings were
0.7 to 1.0 off.

- **Parts that follow each other:** the line's `strokeDasharray` was 12.5 x the pencil's x (within
  0.06 of 100), so both use the same curve and duration. Compare fits across parts.
- **Different easing on x and y:** put the x move on a wrapper group (`<g data-anim="pencil-x">`)
  and y and rotate on the inner element. The order matches the schema (translate, then rotate about
  the element's own origin).
- **End differs from rest:** the line ended at dash `100 100` / offset `-100` and started at `0 100`
  / `0`, both invisible. The generator stops ("rest value must equal the end value"); write such a
  part by hand, keep its dash and offset out of the base transitions so going idle snaps invisibly
  (a glide would redraw the line), and add the glide only for an interrupt (a style applied when
  `lastMotionPhases` says it was interrupted in the draw).
- Verify against the original samples with real transitions: pause each Web Animation
  (`document.getAnimations()`), seek it to exact times and read the computed values; compare with
  the schema's keyframes. Apply a rest class and force a style read before the class that starts the
  motion, or no transitions start.

### Holds and staggers as delays (fewer tracks and phases)

A phase per keyframe is the safe default, but a part that holds at its start value and then moves
does not need its own phase for the hold: put the hold in `transitionDelay` on the transition that
follows. `ai-generative-remove-silence` went from 11 tracks and 25 phases to 1 track and 4 phases
(349 to 272 lines) with the same result, measured in Chromium: the fill draws after 130ms, the
sparkle shrinks after 365ms, the second ring turns in after 785ms, and four dots fade out 70ms apart
(base styles hold the delays, so removing the "out" style at 1220 fades them back in with the same
stagger). Phases are then only the instants where the set of styles changes (0, 825, 870, 1220).
Rules:

- A delayed transition needs its start value to be the rest value (the base), since nothing sets it
  before the delay. If a part rests elsewhere (a second ring that is hidden at rest), make its rest
  value its start value.
- `visibility` flips at the end of a delay with a delayed transition:
  `transition: visibility <dur> linear <delay>`.
- A transition that is not changed by a later phase keeps running, delay included, so later phases
  need not repeat it.
- A sample of 5 linear keyframes per fade (1, .75, .45, .25, 0) is within 0.05 of one `linear`
  transition; use it and say so.
- Interrupt return: do not assume 250ms. When design supplies a recording of an interrupt, measure
  it (frames from the pointer leaving to rest): `ai-search` returns in 0.5s, not 250ms.

### Waves (a property that goes up and down)

`ai-search` (3350ms) has 68 `translate` keyframes for the lens and 34 each for the handle's `rotate`
and the sparkle's and clearance box's `scale`: waves, so no single curve fits. Run
`scripts/fit-waves.py <schema> <part> <property>[:component]`: it finds the peaks and fits one
`cubic-bezier(a, 0, b, 1)` per stretch from peak to peak (zero speed at both ends, so the joins are
smooth), nudging peak times and values to minimise the error. Result: 17 style entries instead of
170, at most 0.045 of 16 units (lens), 0.15 degrees (handle, mostly the schema's own chords), 0.04
of scale.

- **Shoulders:** x of the lens slows to almost nothing at 1975 without turning; one curve over that
  stretch was 0.09 off, a boundary there (`--extra 1975`) made it 0.045. A stretch with a bad error
  is missing a boundary.
- **x and y with different peaks:** use two properties on one element, `translate: Xpx 0px` for x
  and `transform: translateY(Ypx)` for y, so they transition separately; each phase states both
  targets and the one that does not start a stretch keeps running (its target is unchanged). Phases
  are the union of both peak lists (9 for 5 + 5).
- **Parts that swell together** (sparkle and the clearance mask that cuts it out) share boundaries
  (`--times`) and one track styles both elements; each keeps its own curve.
- Verify against the samples in Chromium with transitions placed at their real start times: seek
  every animation to (T minus the time it was created) and seek before each class change, or an
  animation reads as not having started.

## Sharing tracks between parts (when many parts repeat the same motion)

The generator makes one track per part, which repeats the same CSS when many parts move alike
(`book-open`: the same skew on 11 parts, the same flip on a page's shade and leaf; 1144 lines). Two
parts that need the same timing can share a track and be styled through a selector list
(`& [data-anim="shade-0"], & [data-anim="leaf-0"]`). Tracks that drive the same element cannot each
write its transition lists (only one `transition-property` declaration wins), so they set custom
properties on the icon (`--skew`, `--skew-dur`, `--flip0`, `--flip0-dur`, `--flip0-ease`) and the
base styles read them with the rest values as fallbacks (`scale: var(--flip0, 0 1)`,
`transition-duration: var(--skew-dur, 250ms)`). Transitions run when an inherited custom property
changes. Style maps of interrupt styles must use the same selector strings as the base so they
replace its declarations. Worth it from about a dozen parts; `book-open` went from 12 tracks and 74
style entries to 5 and 25, and its stylesheet from 234 rules (15.1kB) to 138 (8.7kB), with the same
behaviour. It does not change how often the hook re-renders (once per distinct boundary: 16 before,
15 after), so it is a size and readability gain, not a speed one. Verify any such rewrite against
the version it replaces in real Chromium (jsdom does not resolve `var()`): dump the wrapper's class
list at every moment and interrupt, with the stylesheet rules, rebuild each on a fresh element, and
compare resolved targets everywhere and transitions for properties whose target changed.

Alternatives measured for `book-open` (all behave identically, checked in Chromium against each
other):

|                                                             | lines | declarations | stylesheet rules | CSS size |
| ----------------------------------------------------------- | ----- | ------------ | ---------------- | -------- |
| one track per part                                          | 1144  | 486          | 234              | 15.1 kB  |
| shared tracks, custom properties                            | 486   | 152          | 138              | 8.7 kB   |
| shared tracks, no custom properties, longhand               | 889   | 359          | 223              | 14.3 kB  |
| shared tracks, no custom properties, `transition` shorthand | 766   | 236          | 156              | 11.1 kB  |

Without custom properties a page's track carries both its skew and its flip (the elements share one
transition list), so every entry repeats the skew. The `transition` shorthand would turn three
declarations into one rule, but the styling standard replaces shorthands with longhand, so use
`transitionProperty`, `transitionDuration`, `transitionDelay` and `transitionTimingFunction`, never
`transition` (the generator already does). `book-open` ships the longhand version: no new technique,
a quarter smaller than before, the same behaviour. Custom properties are the way to go much smaller;
use them only where the extra size is worth the indirection.

## Parts that flip with scale jumps (pages, cards)

A part that hides itself with `scale: 0 1`, jumps to `-1 1` and flips through edge-on (`book-open`
leaves) cannot be cancelled by returning to rest: the base styles do not transition scale (it
jumps), so a page that is interrupted would vanish. To flip it back instead, in a style applied when
the part is idle and `lastMotionPhases` says which phase it was interrupted in:

- `scale: -1 1` with a transition (the whole flip's duration when the page has opened, the first
  half's when it was only part way: the browser shortens a transition back to the value the running
  one started from), so it turns over again and lands on the page it came from;
- `visibility: hidden` in the same style, transitioned with `transition-delay` equal to the
  duration, so it disappears when it lands instead of snapping;
- its overlay (leaf lines) goes to `scale: 0 1` while keeping `opacity: 1`, so it turns edge-on and
  vanishes;
- pages that have not started, or have snapped away, need nothing. Decide interruptibility first:
  `interruptible: { untilMs }` decides which of these variants can ever happen. Write only the
  reachable ones (`book-open`, `untilMs: 970`: page 0 opening and open, page 1 first half; page 2
  needs none). Tell "finished" from "interrupted in the last phase" with a part whose last phase is
  its own snap (a shade at 2060). A part whose final snap was left to going idle (`leaf-2`, 6ms
  before the end) has the same last phase either way.

## Measuring a reference recording

The schema has no exit or reverse timings. If the user has a screen recording of the design, measure
it instead of guessing: `ffprobe -show_entries frame=pts_time` for the frame times (screen
recordings are variable frame rate), then
`ffmpeg -vf "select='between(n,A,B)',crop=...,scale=...,tile=6x4" -fps_mode passthrough -frames:v 1 sheet.png`
for contact sheets, and read them. Find the frame where the cursor leaves and the frame where the
icon is back at rest. To tell which part moves, decode the frames to gray
(`-pix_fmt gray -f rawvideo`) and track the edge of the bright pixels in a region that excludes the
cursor: the bottom edge shows the book's translate, the top edge also shows its squash and the
pages. `book-open` showed the pages flipping back for 0.2s with the book held up, and only then the
book landing (down 1px with a squash, 0.14s, then a 0.05s settle): an exit of its own, the schema's
landing at about 2.5 times the speed. Do not assume an interrupt is only a glide back to rest: check
what each part does. `book-open`'s reverse took about 0.2s from pointer-leave to rest for the pages,
against 0.5s in the first draft. A recording's filename can contain a narrow no-break space: glob it
(`ls Screen\ Recording*...`) instead of typing the path.

## Exit

- Defined as tracks with the same keys as the motion:
  `EXIT = { part: [{ phase: 'exit-0', ... }, ...] }`.
- The hook plays them when the trigger goes inactive mid-motion, then goes idle. A track on its
  **last step** is settled and skips the exit, so every track of an icon with an exit must end with
  a step at rest.
- `lastMotionPhases` keeps the interrupted motion phase while the exit plays; apply that phase's
  style first so a moving part keeps going instead of jumping (see `shapes.tsx`).
- "Return to rest" is not an exit track: generate the base styles with `--base-exit-ms 250` and the
  parts transition back from wherever they are. Use exit tracks only for something the base styles
  cannot do.
- A common exit: `exit-0` scales to 0 where it is, `exit-125` snaps translate/opacity to rest with
  `0ms` and scales to 1. Choose durations with the user. The schema defines none.

## Interruptibility

`interruptible: true` (default) cancels at once or runs the exit; `false` always plays through;
`{ untilMs }` cancels only before that time and lets the rest settle. A trigger that arrives while
the rest plays waits for it.

## Throwaway test template

```tsx
import React from 'react';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { AnimatedIconContext } from '../../../components/animated-icon-context';
import Icon from '../../<name>';

const start = () => ({ done: () => {}, cancel: () => {} });
const tree = (isActive: boolean) => (
	<AnimatedIconContext.Provider value={{ isActive, start }}>
		<Icon label="" />
	</AnimatedIconContext.Provider>
);
// jest.useFakeTimers(); render(tree(true)); act(() => jest.advanceTimersByTime(t));
// read getComputedStyle(el).getPropertyValue('translate' | 'scale' | 'opacity' | 'transform' |
// 'stroke-dasharray' | 'stroke-dashoffset' | 'transition-duration'); view.rerender(tree(false)) to interrupt.
```

It shows targets and durations at each phase, not in-between frames. For those, build a standalone
HTML page that copies the CSS and drives the phase changes with timers, and sample it with
Playwright. Put temporary files in the scratchpad, never in the package, and delete the test when
done.

## Registration checklist

- `src/animated/<name>.tsx` default export, `displayName`, `name="<Static>Icon"` on `Icon`,
  `isAnimatedIcon`.
- `src/metadata-animated.tsx` (and `src/animated-metadata.tsx` if it still exists): `componentName`,
  `package: '@atlaskit/icon/animated/<name>'`, keywords, `categorization: 'single-purpose'`,
  `status: 'published'`.
- `examples/120-animated-icons.tsx`: import and a row in `animatedIcons`.
- One combined changeset for `@atlaskit/icon`.
