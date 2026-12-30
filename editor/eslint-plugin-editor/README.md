# ESLint Plugin Editor

This is a plugin for creating custom ESLint rules relevant to the Editor packages.

## Rules

### Forced Layout APIs

`@atlaskit/editor/no-forced-layout-in-hot-path` reports a catalog of [browser APIs that can force style or layout](https://gist.github.com/paulirish/5d52fb081b3570c81e3a)
and ProseMirror `EditorView` methods (`coordsAtPos`, `posAtCoords`, `endOfTextblock`) when they
are used directly in a hot path. Each recognized use is reported once. Use it as an error.

#### Hot paths

The rule reports a use that is directly inside code that runs on every
keystroke, pointer move, scroll, transaction or render:

- **ProseMirror plugins** (`new Plugin({...})` or `new SafePlugin({...})`):
  - `view()` -> `update`
  - `appendTransaction` and `filterTransaction`
  - `state.apply`
  - `props.decorations`, `props.handleKeyDown`, `props.handleKeyPress`, `props.handleTextInput`
  - `props.handleClick`, `handleClickOn`, `handleDoubleClick`, `handleDoubleClickOn`,
    `handleTripleClick`, `handleTripleClickOn`, `handlePaste`, `handleDrop`,
    `handleScrollToSelection` and `transformPasted`
  - `props.handleDOMEvents` handlers for a hot event
  - `props.nodeViews`: the `update`, `stopEvent`, `ignoreMutation`, `selectNode` and
    `setSelection` methods of the object a node view factory returns
  - the same methods on a class that `implements NodeView`
  - the factory passed to `Decoration.widget(pos, factory)`. It is also reported for synchronous
    React mounts (`render`, `hydrate`, `createRoot`, `hydrateRoot` and `flushSync` from `react-dom`),
    unless the mount is in a deferred callback inside the factory
- **React:**
  - component bodies and class `render`
  - `useLayoutEffect`, `useInsertionEffect` and their cleanup functions
  - `useMemo` callbacks (a function returned from `useMemo` is not an effect cleanup)
  - JSX `ref={...}` callbacks
  - JSX handlers for a hot event, and `onChange` on text-like inputs (an input with spread props
    is not treated as text-like)
- **DOM:** `addEventListener` callbacks for a hot event.
- **Hot events:** `keydown`, `keypress`, `keyup`, `beforeinput`, `input`, `compositionstart`,
  `compositionupdate`, `compositionend`, `mousemove`, `mouseover`, `mouseout`, `pointermove`,
  `pointerover`, `pointerout`, `touchmove`, `drag`, `dragenter`, `dragleave`, `dragover`, `scroll`,
  `wheel`, `resize` and `selectionchange`.
- Callbacks of synchronous array iterators (`map`, `forEach`, `filter` and so on) count as part of
  the function that contains them.

The same list is documented next to the code in `rules/forced-layout-apis.ts`.

#### Guards

A guard that can skip the use (an `if` branch, short-circuit expression, optional chain, or earlier
conditional return) means the use is not reported. Using a layout API to evaluate the guard itself
is still reported if that use is unconditional. Code outside the hot paths above, such as ordinary
functions, `useEffect` callbacks and deferred callbacks (timers, animation frames, promises), is
not reported either, and neither are `MutationObserver` and `PerformanceObserver` callbacks.

#### Not reported

- `ResizeObserver` and `IntersectionObserver` callbacks. They run after layout has finished, so
  reads inside them are settled, even when the observer is created in a layout effect.
- Reading a measurement already supplied by an observer, such as `entry.contentRect.width`.
- A ProseMirror transaction's `scrollIntoView()` with no arguments. It only sets a flag on the
  transaction. A typed DOM element named `tr`, or a call with options, is still reported.
- `this.props` and `this.state` reads.

#### Limits

This rule detects direct syntax and some local bindings. It does not follow function calls, so a
helper called from a hot path, or a function defined inside a hot callback, is not hot unless it is
itself passed to one of the registrations above. It also cannot tell whether the browser actually runs layout.
Prefer CSS, observer measurements, or cached measurements.

If a synchronous call is necessary, document why at the call site. To suppress an existing hot-path
error until it is fixed, add a tracked comment:

```
// TODO: EDITOR-10785 - Fix forced layout read
// oxlint-disable-next-line @atlaskit/editor/no-forced-layout-in-hot-path
```

The rule is enabled for `packages/editor/*/src/**` in
`build/linting/oxlint/oxlint.custom.config.mts` as an error.

### Warn No Restricted Imports

This rule is simply a clone of ESLint's `no-restricted-imports` rule. This is a workaround because
ESLint does not support using the same rule with multiple severity levels. We currently use
`no-restricted-imports` repo-wide with severity level `error`. This clone allows us to enforce the
rule with severity level `warn`.

```
  '@atlaskit/editor/warn-no-restricted-imports': [
    'warn',
    {...},
  ],
  'no-restricted-imports': [
    'error',
    {...},
  ]
```

### Enforce Compiled Migration Gate

Enforces that components returned from `withCompiledMigration()` (from
`@atlaskit/editor-common/compiled-migration`) have their compiled `css` prop gated behind the
`platform_editor_renderer_static_css` experiment.

Reports:

- **`missingGate`** — a `css` prop exists but isn't wrapped with
  `isExperimentEnabled('platform_editor_renderer_static_css')`.
- **`missingCssProp`** — a migration-wrapped component is used without a `css` prop at all (likely
  forgot to apply compiled styles).

```
  '@atlaskit/editor/enforce-compiled-migration-gate': 'error',
```

See the
[Emotion → Compiled Feature Gating Strategy](https://hello.atlassian.net/wiki/spaces/~712020e6f24689f2da470b80ba6873df7b44a2/pages/6788274038/Emotion+-+Compiled+Feature+Gating+Strategy)
for details on the migration pattern.

### Apply Engine Vocabulary Conflicts

For `@atlassian/editor-ai-apply-engine` only. The engine's rules share facts about node types (the
container chain of a bare `tableCell`, the item of each list, schema variants, …), declared as
`VocabularyPart`s in `src/rules/vocabulary.ts` and merged when the engine loads. This rule
checks that file as it is written and reports:

- **`conflict`** — two parts give different `containerFor` or `itemFor` values for the same node
  type;
- **`variantConflict`** — a node type is in two different `variants` groups;
- **`notLiteral`** — a part uses a spread, a computed key or a non-literal value, which would hide a
  conflict from the check.

The same fact given twice is allowed.

```
  '@atlaskit/editor/apply-engine-vocabulary-conflicts': 'error',
```
