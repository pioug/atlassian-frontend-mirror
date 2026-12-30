# @atlaskit/adf-utils

## 20.9.93

### Patch Changes

- [`023368d2fd344`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/023368d2fd344) -
  Remove exports that nothing imports from internal modules, and delete the declarations that are
  left with no use. No public entry point, package export or runtime behaviour changes.

## 20.9.92

### Patch Changes

- [`2c09e8775255f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c09e8775255f) -
  Introduce stage-0 blockquote variants for styling, new content and resizing. Ignore invalid quote
  settings when parsing HTML.
- Updated dependencies

## 20.9.91

### Patch Changes

- [`d6b12ff344191`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6b12ff344191) -
  Preserve null entries in ADF attribute arrays and continue scrubbing the other entries.

## 20.9.90

### Patch Changes

- Updated dependencies

## 20.9.89

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 20.9.88

### Patch Changes

- [`f0f4fdbc05e0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0f4fdbc05e0a) -
  [EDITOR-9631] Clean up the rolled-out breakout resizing gate
  `platform_editor_lovability_resize_exts_gracefully`

## 20.9.87

### Patch Changes

- [`cf408b36701f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf408b36701f3) -
  Prevent ADF traversal from rewriting frozen input nodes and frozen visitor replacements while
  preserving mutable visitor-result identity, behind the platform_editor_adf_immutable_traversal
  feature gate.
- Updated dependencies

## 20.9.86

### Patch Changes

- [`2e858888b799a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e858888b799a) -
  Preserve Legacy Content Macro panels whose children are incompatible with panel_c1 behind
  platform_editor_invalid_content_recovery.

## 20.9.85

### Patch Changes

- [`1555ad6af4801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1555ad6af4801) -
  [FFCLEANUP-153645] remove the unused editor resize gate declaration.
- Updated dependencies

## 20.9.84

### Patch Changes

- [`42b36d9ce51d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42b36d9ce51d8) -
  Fix small text being dropped from `blockTaskItem` paragraphs. For tuple-like content, the
  validator only checked a child against the first variant of its type (`paragraph_with_no_marks`).
  When only a later variant (for example `paragraph_with_font_size`) allows the child's marks, it
  now validates against that variant instead. Behind the
  `platform_editor_fix_tuple_content_variants` experiment.
- Updated dependencies

## 20.9.83

### Patch Changes

- [`c77950c797b6c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c77950c797b6c) -
  Cleanup `feature_gate` `platform_editor_adf_validator_empty_marks`. The validator now always
  accepts an explicitly empty `marks` array on a node whose spec only ever declares empty marks,
  dropping the property from the validated entity instead of rejecting the node.

## 20.9.82

### Patch Changes

- [`fc6a743d65633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc6a743d65633) -
  Remove unused @atlaskit/platform-feature-flags and @atlaskit/tmp-editor-statsig dependencies

## 20.9.81

### Patch Changes

- Updated dependencies

## 20.9.80

### Patch Changes

- Updated dependencies

## 20.9.79

### Patch Changes

- Updated dependencies

## 20.9.78

### Patch Changes

- Updated dependencies

## 20.9.77

### Patch Changes

- Updated dependencies

## 20.9.76

### Patch Changes

- Updated dependencies

## 20.9.75

### Patch Changes

- Updated dependencies

## 20.9.74

### Patch Changes

- Updated dependencies

## 20.9.73

### Patch Changes

- Updated dependencies

## 20.9.72

### Patch Changes

- Updated dependencies

## 20.9.71

### Patch Changes

- Updated dependencies

## 20.9.70

### Patch Changes

- Updated dependencies

## 20.9.69

### Patch Changes

- Updated dependencies

## 20.9.68

### Patch Changes

- Updated dependencies

## 20.9.67

### Patch Changes

- Updated dependencies

## 20.9.66

### Patch Changes

- Updated dependencies

## 20.9.65

### Patch Changes

- Updated dependencies

## 20.9.64

### Patch Changes

- Updated dependencies

## 20.9.63

### Patch Changes

- Updated dependencies

## 20.9.62

### Patch Changes

- Updated dependencies

## 20.9.61

### Patch Changes

- Updated dependencies

## 20.9.60

### Patch Changes

- Updated dependencies

## 20.9.59

### Patch Changes

- Updated dependencies

## 20.9.58

### Patch Changes

- Updated dependencies

## 20.9.57

### Patch Changes

- Updated dependencies

## 20.9.56

### Patch Changes

- Updated dependencies

## 20.9.55

### Patch Changes

- Updated dependencies

## 20.9.54

### Patch Changes

- Updated dependencies

## 20.9.53

### Patch Changes

- Updated dependencies

## 20.9.52

### Patch Changes

- Updated dependencies

## 20.9.51

### Patch Changes

- Updated dependencies

## 20.9.50

### Patch Changes

- Updated dependencies

## 20.9.49

### Patch Changes

- Updated dependencies

## 20.9.48

### Patch Changes

- Updated dependencies

## 20.9.47

### Patch Changes

- Updated dependencies

## 20.9.46

### Patch Changes

- Updated dependencies

## 20.9.45

### Patch Changes

- Updated dependencies

## 20.9.44

### Patch Changes

- Updated dependencies

## 20.9.43

### Patch Changes

- Updated dependencies

## 20.9.42

### Patch Changes

- Updated dependencies

## 20.9.41

### Patch Changes

- Updated dependencies

## 20.9.40

### Patch Changes

- [`b181dd94a6756`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b181dd94a6756) -
  Container node transforms can now be told where the content they are transforming is destined for.
  `transformContainerNodes` and `upgradeContainerNodes` accept an optional `parentNodes` ancestor
  chain, and `ADFStreamer.setParentNodes` records it for streamed content. This stops a streamed
  `panel` from being promoted to `panel_c1` when it is bound for a container that allows `panel` but
  not `panel_c1`, such as a table cell. Behind `platform_editor_ai_streaming_panel_fix`.
- Updated dependencies

## 20.9.39

### Patch Changes

- Updated dependencies

## 20.9.38

### Patch Changes

- Updated dependencies

## 20.9.37

### Patch Changes

- Updated dependencies

## 20.9.36

### Patch Changes

- Updated dependencies

## 20.9.35

### Patch Changes

- [`74360ce048e56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74360ce048e56) -
  FFCLEANUP-196833 Cleanup `platform_editor_adf_validator_stage0`

## 20.9.34

### Patch Changes

- Updated dependencies

## 20.9.33

### Patch Changes

- [`8e4fd6774f6ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e4fd6774f6ec) -
  Add Stage-0 ADF schema support for the `annotation` mark on `extension` nodes (ADF Change 111).
  Adds the `with_annotation` and `root_only_with_annotation` Stage-0 variants and wires them into
  the approved root and nested placements (doc root, panel, blockquote, expand, nestedExpand,
  listItem, blockTaskItem, table cells), registers the matching validator specs, and adds
  valid/invalid reference fixtures, with regenerated PM/JSON/validator artifacts. Scoped to
  `extension` only (not `bodiedExtension`/`multiBodiedExtension`); the full schema is unchanged.
  Editor/renderer acceptance of the mark is gated by `cc_maui_annotations_on_extensions`.

  Allowing the `annotation` mark on `extension` requires its container nodes (panel, table cells,
  list items, etc.) to permit the mark too, so they can hold an annotated extension child. This made
  the renderer's `getIndexMatch` double-count text inside those containers, corrupting inline
  text-comment anchoring. Fixed by skipping block containers during serialisation (they are still
  walked through so their inner text is counted once); leaf nodes and media are unaffected.

- Updated dependencies

## 20.9.32

### Patch Changes

- [`23c8ebef4a389`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23c8ebef4a389) -
  FFCLEANUP-197356 Cleanup `platform_editor_adf_validator_no_base_override`

## 20.9.31

### Patch Changes

- Updated dependencies

## 20.9.30

### Patch Changes

- [`dbd54db18d753`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbd54db18d753) -
  Clean up the shipped ADF validator input mutation fix.

## 20.9.29

### Patch Changes

- Updated dependencies

## 20.9.28

### Patch Changes

- Updated dependencies

## 20.9.27

### Patch Changes

- Updated dependencies

## 20.9.26

### Patch Changes

- Updated dependencies

## 20.9.25

### Patch Changes

- [`08cc5b3a5abad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08cc5b3a5abad) -
  EDITOR-8471 Fix the validation override that relaxes INVALID_CONTENT for container children inside
  a panel on load. `processRawValue` passed `allowContainerInPanel` while `validateADFEntity` still
  read `allowExpandInPanel`, so with the `platform_editor_nest_container_in_panel` experiment
  enabled an `expand` inside a `panel` was wrapped as `unsupportedBlock`. The option is now named
  `allowContainerInPanel` on both sides, including `ErrorCallbackOptions` in `@atlaskit/adf-utils`.

## 20.9.24

### Patch Changes

- Updated dependencies

## 20.9.23

### Patch Changes

- Updated dependencies

## 20.9.22

### Patch Changes

- Updated dependencies

## 20.9.21

### Patch Changes

- Updated dependencies

## 20.9.20

### Patch Changes

- Updated dependencies

## 20.9.19

### Patch Changes

- Updated dependencies

## 20.9.18

### Patch Changes

- Updated dependencies

## 20.9.17

### Patch Changes

- Updated dependencies

## 20.9.16

### Patch Changes

- Updated dependencies

## 20.9.15

### Patch Changes

- Updated dependencies

## 20.9.14

### Patch Changes

- Updated dependencies

## 20.9.13

### Patch Changes

- Updated dependencies

## 20.9.12

### Patch Changes

- Updated dependencies

## 20.9.11

### Patch Changes

- [`bbd1404101645`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbd1404101645) -
  Clean up the `platform_editor_adf_validator_perf` experiment, keeping the enabled behaviour: the
  validator caches allowed content per node type, `renderDocument` compares `validationOverrides` by
  value and ProseMirror nodes with `Node.eq`, and `Renderer` passes a stable `validationOverrides`
  reference across re-renders.

## 20.9.10

### Patch Changes

- Updated dependencies

## 20.9.9

### Patch Changes

- Updated dependencies

## 20.9.8

### Patch Changes

- Updated dependencies

## 20.9.7

### Patch Changes

- Updated dependencies

## 20.9.6

### Patch Changes

- Updated dependencies

## 20.9.5

### Patch Changes

- Updated dependencies

## 20.9.4

### Patch Changes

- Updated dependencies

## 20.9.3

### Patch Changes

- Updated dependencies

## 20.9.2

### Patch Changes

- Updated dependencies

## 20.9.1

### Patch Changes

- Updated dependencies

## 20.9.0

### Minor Changes

- [`a282017db3b85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a282017db3b85) -
  [EDITOR-8339] introduce new bodiedRule node and new rule node variants to support styling
  attributes and content

### Patch Changes

- Updated dependencies

## 20.8.6

### Patch Changes

- Updated dependencies

## 20.8.5

### Patch Changes

- Updated dependencies

## 20.8.4

### Patch Changes

- Updated dependencies

## 20.8.3

### Patch Changes

- Updated dependencies

## 20.8.2

### Patch Changes

- Updated dependencies

## 20.8.1

### Patch Changes

- Updated dependencies

## 20.8.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 20.7.23

### Patch Changes

- Updated dependencies

## 20.7.22

### Patch Changes

- Updated dependencies

## 20.7.21

### Patch Changes

- Updated dependencies

## 20.7.20

### Patch Changes

- Updated dependencies

## 20.7.19

### Patch Changes

- Updated dependencies

## 20.7.18

### Patch Changes

- Updated dependencies

## 20.7.17

### Patch Changes

- Updated dependencies

## 20.7.16

### Patch Changes

- Updated dependencies

## 20.7.15

### Patch Changes

- Updated dependencies

## 20.7.14

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 20.7.13

### Patch Changes

- Updated dependencies

## 20.7.12

### Patch Changes

- Updated dependencies

## 20.7.11

### Patch Changes

- Updated dependencies

## 20.7.10

### Patch Changes

- Updated dependencies

## 20.7.9

### Patch Changes

- Updated dependencies

## 20.7.8

### Patch Changes

- Updated dependencies

## 20.7.7

### Patch Changes

- [`6158b151ca320`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6158b151ca320) -
  Retire `platform_editor_table_in_panel_patch_1` and let the stage-0 option decide whether
  table-in-panel is accepted.

  `panel_c1` and `panel_c1_root_only` are `stage0: true` in the schema, so the stage-0 option
  already expresses exactly what the patch flag was gating: a caller validating against stage-0
  accepts table-in-panel at the positions those variants are wired into, `doc`, a layout column and
  a synced block, and a caller validating against full ADF declines them. `validateADFEntity` passes
  `{ stage0: true }` for any caller that does not name `final`, which covers every editor and
  renderer, so table-in-panel keeps working on the paths that need it.

  Removing the second flag also removes what it had to do to `meta.stage0`. `createSpec` no longer
  clears that annotation from the gated variants, which had granted `breakout` on a root panel to
  full-ADF callers as well, because `panel_c1_root_only` carries both capabilities and the
  annotation is per spec rather than per capability. `withoutStage0Meta` is deleted along with it.

  `createSpec` withholds the stage-0 variants entirely while `platform_editor_adf_validator_stage0`
  is off, since nothing could decline them for a full-ADF caller and leaving them in place would
  shadow the base `panel` candidate and reject a panel's own children. Table-in-panel therefore
  rides on the stage-0 gate rather than on its own, and `@atlaskit/editor-common` keeps its blunt
  `allowTableInPanel` suppression for exactly as long as that gate is off.

  `full/invalid/panel-with-nested-table.json` no longer needs an ignore entry: full-ADF validation
  rejects that document and stage-0 validation accepts it, which is what both reference suites say.

## 20.7.6

### Patch Changes

- Updated dependencies

## 20.7.5

### Patch Changes

- [`07c45974a615f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07c45974a615f) -
  Reduce ADF validation cost on large documents, behind the new `platform_editor_adf_validator_perf`
  experiment. The validator resolves the `platform_editor_fix_adf-validator_mutation_bug` gate once
  per validator instead of once per node and per mark, and caches allowed-content lookups per node
  type. The renderer compares `validationOverrides` by value so its validation memo stops missing on
  every render, and compares ProseMirror documents with `Node.eq` rather than stringifying both. Its
  memo comparator now runs the cheap checks before the document comparison. Behaviour is unchanged
  in both cohorts.

## 20.7.4

### Patch Changes

- Updated dependencies

## 20.7.3

### Patch Changes

- Updated dependencies

## 20.7.2

### Patch Changes

- [`249ac5d9191e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/249ac5d9191e0) -
  Behind `platform_editor_adf_validator_empty_marks`, accept an explicitly empty `marks` array on a
  node that ADF gives a `marks` property no mark type may go into.

  ADF spells that property `marks: { type: 'array', maxItems: 0 }`, and the JSON schema accordingly
  accepts `"marks": []` on `paragraph`, `heading`, `extension`, `codeBlock` and `expand`. The
  spec-based validator rejected it: mark validation has nothing to reject in an empty array, so it
  reported the node valid with an empty `marksValidationOutput`, which reads to the parent's
  `validateChildMarks` as every mark on the child having been rejected, and the candidate spec was
  declined. Without an error callback that surfaced as a thrown `undefined`; with one the document
  was silently repaired and no error was reported. The five reference documents that carry
  `marks: []` (`paragraph-with-empty-marks`, `heading-with-empty-marks`,
  `extension-with-empty-marks`, `nestedExpand-with-codeBlock`, `panel-with-codeBlock`) were on an
  ignore list in `src/validator/__tests__/unit/validate.ts` because of it, and are now validated.

  A node with no `marks` property at all keeps rejecting an empty array as `REDUNDANT_MARKS`,
  because `marks` is then a property ADF does not define on it: `rule`, `panel`, `mediaGroup`,
  `hardBreak`, `doc`, `blockquote` and the list nodes all stay invalid, as do `mention` and `emoji`,
  which declare a mark rather than an empty list. The declaration is read off the node's base spec,
  since a variant only widens the mark types — `doc` offers a root `extension` as
  `extension_with_marks`, which adds `dataConsumer` and `fragment`, and that cannot make the empty
  list illegal.

  `codeBlock` and `expand` declare `noMarks` without listing any marks, and `adfToValidatorSpec`
  compared mark lists alone, so the flag was dropped and their validator specs read as taking no
  `marks` property — the same thing `rule` means, which is why an empty array on them was reported
  as redundant. The generator now honours `noMarks` on its own, so both emit
  `marks: { type: 'array', items: [], maxItems: 0, optional: true }`, matching their JSON schema.
  That part is generated data and is not gated: a real mark on a `codeBlock` or an `expand` is still
  rejected, now as an unsupported mark type rather than as a redundant `marks` property, so the
  error code reported for an already-invalid document changes.

  Gate off preserves today's acceptance behaviour. Covered by
  `src/validator/__tests__/unit/empty-marks.ts`.

- Updated dependencies

## 20.7.1

### Patch Changes

- [`29c80a2a4a3fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29c80a2a4a3fa) -
  Behind `platform_editor_adf_validator_no_base_override`, stop replacing base validator specs with
  their `_root_only` variants.

  `getVariantSpecOverrides` mapped `panel`, `rule`, `extension`, `bodiedExtension` and
  `multiBodiedExtension` to their `_root_only` variant, and `applyVariantSpecOverrides` merged the
  variant's `props` into the base spec. That was unnecessary and harmful.

  Unnecessary, because `doc`'s content list already names every `_root_only` variant, so the
  candidate loop offers them exactly where they apply. `codeBlock_root_only` and `expand_root_only`
  were never in the map and get the same breakout-at-root behaviour from the content lists alone. A
  root panel with a `breakout` mark validates whether or not the lovability flags are on, so
  switching them off is not a rollback of that feature.

  Harmful, because variants are supersets of their base, ADF being backward compatible, which makes
  the base the narrowest spec and the thing the candidate loop falls back to when it declines a
  variant. Merging a variant into the base removed that floor and made `breakout` valid on a panel
  at every position, including nested in a layout column, which is the opposite of what `root_only`
  means. The merge also copied `props` without `meta`, so the laundered base spec lost the variant's
  `meta.stage0` and a caller that had not opted into stage-0 silently accepted a stage-0-only mark.

  With the gate on: `breakout` on a nested `panel`, `rule`, `extension`, `bodiedExtension` or
  `multiBodiedExtension` is now rejected, matching the `codeBlock` and `expand` behaviour; a bare
  root panel passed to `processRawValue` is offered `panel_root_only` as a proper candidate rather
  than inheriting the mark from a merged base spec; and with `platform_editor_adf_validator_stage0`
  also on, `breakout` at the root requires the caller to opt into stage-0, because `panel_root_only`
  is `stage0: true` in the schema.

  Gate off preserves today's behaviour exactly. When the gate is fully rolled out,
  `getVariantSpecOverrides`, `applyVariantSpecOverrides` and the `variantOverrides` branch in
  `createSpec` can all be deleted. Covered by
  `src/validator/__tests__/unit/root-only-variant-override.ts`.

## 20.7.0

### Minor Changes

- [`da678c24b2eb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da678c24b2eb7) -
  Add stage-0 awareness to the ADF validator.

  `ValidationOptions`, exported from `@atlaskit/adf-utils/validatorTypes`, gains an opt-in
  `stage0?: boolean`, and `ValidatorSpec` gains `meta?: { stage0?: boolean }`. A caller that does
  not pass `{ stage0: true }` now has any candidate spec carrying `meta.stage0` declined, so the
  candidate loop falls through to the next spec, which is the full-ADF one. The visible effect is
  that a stage-0-only construct is no longer silently accepted as full ADF. A one-column
  `layoutSection`, or one with 4 or 5 columns, is now measured against `layoutSection_full` (2 to 3
  columns) and reported invalid or repaired like any other unsupported content, instead of matching
  the stage-0 `layoutSection_with_single_column` variant. `@atlaskit/editor-common` opts in when it
  validates against the editor and renderer schema, which is the stage-0 superset for the features
  those surfaces enable.

  Gated by `platform_editor_adf_validator_stage0`. With the gate off, behaviour is exactly as
  before: every stage-0 spec stays available to every caller regardless of the `stage0` option.

  The `panel_c1` and `panel_c1_root_only` variants are exempt, because their `meta.stage0` is
  stripped before the check runs. `platform_editor_table_in_panel_patch_1`, not the caller's
  `stage0` option, keeps deciding whether table-in-panel is accepted.

### Patch Changes

- Updated dependencies

## 20.6.4

### Patch Changes

- Updated dependencies

## 20.6.3

### Patch Changes

- [`158de476cd932`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/158de476cd932) -
  Table-in-panel: order the `panel_c1` variant ahead of the base `panel` in `doc`, `layoutColumn`
  and `bodiedSyncBlock` content. The validator's repairing loop returns the first candidate that
  reports valid, so with a repairing callback the less permissive base `panel` "succeeded" by
  wrapping a nested `table` as `unsupportedBlock` and `panel_c1` was never reached. Ordering the
  variant first replaces a candidate-probing workaround in the validator.

  `panel_c1` is placed after `blockGroup` rather than first so that `block` remains the leading
  alternative in the ProseMirror content expression, leaving `defaultType` and fill behaviour
  unchanged; the ProseMirror content expressions for these three nodes do change order
  mid-expression.

  Also adds two stage-0 reference fixtures covering table-in-panel inside a synced block and
  alongside mixed panel content.

  Gated by `platform_editor_table_in_panel_patch_1`.

- Updated dependencies

## 20.6.2

### Patch Changes

- [`5f996f4cd51dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f996f4cd51dc) -
  Behind `platform_adf-utils_validator-no-input-mutation`, stop the ADF validator from mutating the
  document it is given.

  `validateNode` built its output entity as a shallow copy of the input, so it shared `attrs` and
  `marks` with the caller's document. The repair path deletes unsupported keys from `attrs` and
  appends an `unsupportedNodeAttribute` mark, and those writes therefore landed in the input as
  well. The attribute value was destroyed in both the input and the output, and a second
  candidate-spec attempt then re-reported against the already-emptied `attrs` and overwrote the
  repair mark's payload with `{}`. The two mutated containers are now copied, leaving the input
  untouched.

## 20.6.1

### Patch Changes

- Updated dependencies

## 20.6.0

### Minor Changes

- [`710e3d9ec4c65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/710e3d9ec4c65) -
  Add `upgradeContainerNodes` to `@atlaskit/adf-utils/transforms` — a schema-driven, flag-free
  transform that promotes `panel` nodes to their table-allowing `panel_c1` variant wherever the
  schema allows it (document root, layout column, synced block), regardless of the panel's content.

  `JSONTransformer.parse` now applies it so table-in-panel deserialises consistently for all
  `JSONTransformer` consumers. It is a no-op for schemas that do not declare `panel_c1`, and it is
  best-effort (malformed input still surfaces the canonical `nodeFromJSON` validation error).

- [`710e3d9ec4c65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/710e3d9ec4c65) -
  Allow a table nested inside a panel, but only at the document root, inside a synced block, or
  inside a layout column (the `panel_c1` variant).

  `panel_c1` is now marked `stage0` and emitted as a standalone JSON Schema definition (via
  `noExtend`), so table-in-panel validates in the stage-0 schema at those positions only — a plain
  `panel` elsewhere still rejects a table.

  The runtime `@atlaskit/adf-utils` validator can now accept table-in-panel via the `panel_c1` spec
  directly, gated behind the `platform_editor_table_in_panel_patch_1` feature gate. Three validator
  fixes make this work (all gated — when the gate is off, the validator behaves exactly as before):
  1. A variant tuple's overridden content-item names are resolved to their base specs the same way
     base-spec content is (e.g. `paragraph_with_no_marks` → `paragraph`). Previously they stayed
     raw, so `panel_c1` matched only plainly-named children (`table`) and rejected variant-named
     ones (a normal `paragraph`).
  2. `createSpec` retains a variant whose overridden content is a nested `$or` list (e.g.
     `panel_c1`) when the validator is built from an explicit node list (as `validateADFEntity`
     does).
  3. When a stored node matches several candidate specs, the multi-branch matcher prefers a branch
     that validates cleanly over one that only "succeeds" by wrapping otherwise-valid content as
     `unsupportedBlock` — so `panel_c1` is chosen instead of the base `panel` repairing the table
     away.

  The `allowTableInPanel` override in `@atlaskit/editor-common` is retained but gated by the same
  feature gate: when `platform_editor_table_in_panel_patch_1` is on the override is skipped (the
  validator fixes handle table-in-panel); when it is off the override runs as before. So the single
  gate flips between the new validator behaviour (on) and the previous override behaviour (off).

  Also adds `panel-with-nested-table` validation fixtures.

  **BREAKING (`@atlaskit/adf-schema`):** marking `panel_c1` as `stage0` (correcting an earlier
  omission) renames its generated `schema-next` exports: `panelC1` → `panelC1Stage0`, `PanelC1Node`
  → `PanelC1Stage0Node`, `PanelC1Definition` → `PanelC1Stage0Definition`.

  Migration — update imports from `@atlaskit/adf-schema/schema-next`:

  ```ts
  // Before
  import {
  	panelC1,
  	type PanelC1Node,
  	type PanelC1Definition,
  } from '@atlaskit/adf-schema/schema-next';

  // After
  import {
  	panelC1Stage0,
  	type PanelC1Stage0Node,
  	type PanelC1Stage0Definition,
  } from '@atlaskit/adf-schema/schema-next';
  ```

### Patch Changes

- Updated dependencies

## 20.5.12

### Patch Changes

- [`a0261ec7e679f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0261ec7e679f) -
  Internal refactor to support tree shaking. No consumer changes.
- Updated dependencies

## 20.5.11

### Patch Changes

- Updated dependencies

## 20.5.10

### Patch Changes

- Updated dependencies

## 20.5.9

### Patch Changes

- Updated dependencies

## 20.5.8

### Patch Changes

- Updated dependencies

## 20.5.7

### Patch Changes

- Updated dependencies

## 20.5.6

### Patch Changes

- Updated dependencies

## 20.5.5

### Patch Changes

- Updated dependencies

## 20.5.4

### Patch Changes

- Updated dependencies

## 20.5.3

### Patch Changes

- Updated dependencies

## 20.5.2

### Patch Changes

- Updated dependencies

## 20.5.1

### Patch Changes

- Updated dependencies

## 20.5.0

### Minor Changes

- [`3e24bdff68508`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e24bdff68508) -
  Add expand-in-panel nesting helpers (isPanelC1SchemaEnabled, isPanelNestingExpandSupported),
  validation and fallback-transform support for expand children inside panel_c1.

### Patch Changes

- [`bdea706d6a55a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bdea706d6a55a) -
  [EDITOR-8271] Add Stage-0 breakout mark support for root-level extension, bodiedExtension, and
  multiBodiedExtension nodes.
- Updated dependencies

## 20.4.1

### Patch Changes

- Updated dependencies

## 20.4.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 20.3.14

### Patch Changes

- Updated dependencies

## 20.3.13

### Patch Changes

- Updated dependencies

## 20.3.12

### Patch Changes

- Updated dependencies

## 20.3.11

### Patch Changes

- Updated dependencies

## 20.3.10

### Patch Changes

- Updated dependencies

## 20.3.9

### Patch Changes

- Updated dependencies

## 20.3.8

### Patch Changes

- Updated dependencies

## 20.3.7

### Patch Changes

- Updated dependencies

## 20.3.6

### Patch Changes

- Updated dependencies

## 20.3.5

### Patch Changes

- Updated dependencies

## 20.3.4

### Patch Changes

- Updated dependencies

## 20.3.3

### Patch Changes

- Updated dependencies

## 20.3.2

### Patch Changes

- Updated dependencies

## 20.3.1

### Patch Changes

- Updated dependencies

## 20.3.0

### Minor Changes

- [`07f04b52fa5f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07f04b52fa5f6) -
  [EDITOR-7979] add variants to adf-utils validator

### Patch Changes

- Updated dependencies

## 20.2.2

### Patch Changes

- Updated dependencies

## 20.2.1

### Patch Changes

- Updated dependencies

## 20.2.0

### Minor Changes

- [`5fb57a983b89b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5fb57a983b89b) -
  Remove panel_c1 fallback experiment gating

### Patch Changes

- Updated dependencies

## 20.1.2

### Patch Changes

- Updated dependencies

## 20.1.1

### Patch Changes

- Updated dependencies

## 20.1.0

### Minor Changes

- [`ed550a5583074`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed550a5583074) -
  Improve panel container fallback handling.

## 20.0.15

### Patch Changes

- Updated dependencies

## 20.0.14

### Patch Changes

- Updated dependencies

## 20.0.13

### Patch Changes

- Updated dependencies

## 20.0.12

### Patch Changes

- [`24d7483e9519e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24d7483e9519e) -
  Cleans up prefer static regex violations
- Updated dependencies

## 20.0.11

### Patch Changes

- Updated dependencies

## 20.0.10

### Patch Changes

- Updated dependencies

## 20.0.9

### Patch Changes

- Updated dependencies

## 20.0.8

### Patch Changes

- Updated dependencies

## 20.0.7

### Patch Changes

- Updated dependencies

## 20.0.6

### Patch Changes

- Updated dependencies

## 20.0.5

### Patch Changes

- Updated dependencies

## 20.0.4

### Patch Changes

- Updated dependencies

## 20.0.3

### Patch Changes

- Updated dependencies

## 20.0.2

### Patch Changes

- Updated dependencies

## 20.0.1

### Patch Changes

- Updated dependencies

## 20.0.0

### Major Changes

- [`f2dc9097319f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2dc9097319f0) - ###
  Dropped support for _legacy_ Typescript 4 types. **Typescript 5 is now the new minimum**.

  Removes the `typesVersions` property and `dist/types-ts4.5` directory from the dist.

  Types are now exclusively via the `"types": "dist/types/index.d.ts"` property.

  ```diff
  - "typesVersions": {
  -    ">=4.5 <4.9": {
  -        "*": [
  -            "dist/types-ts4.5/*",
  -            "dist/types-ts4.5/index.d.ts"
  -        ]
  -    }
  - },
  ```

### Patch Changes

- Updated dependencies

## 19.33.9

### Patch Changes

- Updated dependencies

## 19.33.8

### Patch Changes

- Updated dependencies

## 19.33.7

### Patch Changes

- Updated dependencies

## 19.33.6

### Patch Changes

- Updated dependencies

## 19.33.5

### Patch Changes

- Updated dependencies

## 19.33.4

### Patch Changes

- Updated dependencies

## 19.33.3

### Patch Changes

- Updated dependencies

## 19.33.2

### Patch Changes

- Updated dependencies

## 19.33.1

### Patch Changes

- Updated dependencies

## 19.33.0

### Minor Changes

- [`38d753a24e9ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38d753a24e9ad) -
  Promote code block wrap and line number attrs to the full ADF schema

### Patch Changes

- [`8f894bdeea3a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f894bdeea3a0) -
  Add analytics event for panel_c1 transformation
- Updated dependencies

## 19.32.10

### Patch Changes

- Updated dependencies

## 19.32.9

### Patch Changes

- Updated dependencies

## 19.32.8

### Patch Changes

- Updated dependencies

## 19.32.7

### Patch Changes

- Updated dependencies

## 19.32.6

### Patch Changes

- Updated dependencies

## 19.32.5

### Patch Changes

- Updated dependencies

## 19.32.4

### Patch Changes

- Updated dependencies

## 19.32.3

### Patch Changes

- Updated dependencies

## 19.32.2

### Patch Changes

- Updated dependencies

## 19.32.1

### Patch Changes

- Updated dependencies

## 19.32.0

### Minor Changes

- [`cd85cdec5ae7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd85cdec5ae7e) -
  EDITOR-7170 add transform for panel -> panel_c1

### Patch Changes

- Updated dependencies

## 19.31.2

### Patch Changes

- Updated dependencies

## 19.31.1

### Patch Changes

- Updated dependencies

## 19.31.0

### Minor Changes

- [`437eba4b32d0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/437eba4b32d0d) -
  Autofix: add explicit package exports (barrel removal)

## 19.30.2

### Patch Changes

- [`2ee094c6df7e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ee094c6df7e1) -
  `nativeEmbedsFallbackTransform` now renders an `embedCard` when the parent context allows it (per
  the supplied ProseMirror schema), and falls back to the existing `paragraph > inlineCard` shape
  only when `embedCard` would not be valid in that position. The function now requires a `Schema`
  argument, which the renderer passes from the schema being used for the current render.

## 19.30.1

### Patch Changes

- Updated dependencies

## 19.30.0

### Minor Changes

- [`4f2e912c65ae3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f2e912c65ae3) -
  Gate table-in-panel ADF validation behind experiment (EDITOR-7168)

### Patch Changes

- Updated dependencies

## 19.29.7

### Patch Changes

- Updated dependencies

## 19.29.6

### Patch Changes

- Updated dependencies

## 19.29.5

### Patch Changes

- Updated dependencies

## 19.29.4

### Patch Changes

- Updated dependencies

## 19.29.3

### Patch Changes

- Updated dependencies

## 19.29.2

### Patch Changes

- Updated dependencies

## 19.29.1

### Patch Changes

- Updated dependencies

## 19.29.0

### Minor Changes

- [`2fb1c8a74a856`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fb1c8a74a856) -
  ADF Change 101: Add wrap and hideLineNumbers attributes to codeBlock stage-0 variants

### Patch Changes

- Updated dependencies

## 19.28.0

### Minor Changes

- [`9ea3b02135766`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ea3b02135766) -
  EDITOR-5613: Remove flexible list variants and consolidate into base list types.

  The `listItem` and `taskList` node specs now natively support the flexible content model (allowing
  lists as first child of listItem, and nested taskLists without requiring taskItem first). The
  separate `listItemWithFlexibleFirstChildStage0` and `taskListWithFlexibleFirstChildStage0`
  variants have been removed from public exports — the flexible behavior is now the default for all
  schema stages. Consumers importing these removed exports should switch to `listItem` / `taskList`.

  This is a schema simplification: the flexible content spec is a strict superset of the old
  restrictive spec, so all previously valid content remains valid.

### Patch Changes

- Updated dependencies

## 19.27.47

### Patch Changes

- Updated dependencies

## 19.27.46

### Patch Changes

- Updated dependencies

## 19.27.45

### Patch Changes

- Updated dependencies

## 19.27.44

### Patch Changes

- Updated dependencies

## 19.27.43

### Patch Changes

- Updated dependencies

## 19.27.42

### Patch Changes

- Updated dependencies

## 19.27.41

### Patch Changes

- Updated dependencies

## 19.27.40

### Patch Changes

- Updated dependencies

## 19.27.39

### Patch Changes

- Updated dependencies

## 19.27.38

### Patch Changes

- Updated dependencies

## 19.27.37

### Patch Changes

- Updated dependencies

## 19.27.36

### Patch Changes

- Updated dependencies

## 19.27.35

### Patch Changes

- Updated dependencies

## 19.27.34

### Patch Changes

- Updated dependencies

## 19.27.33

### Patch Changes

- Updated dependencies

## 19.27.32

### Patch Changes

- Updated dependencies

## 19.27.31

### Patch Changes

- Updated dependencies

## 19.27.30

### Patch Changes

- Updated dependencies

## 19.27.29

### Patch Changes

- Updated dependencies

## 19.27.28

### Patch Changes

- Updated dependencies

## 19.27.27

### Patch Changes

- Updated dependencies

## 19.27.26

### Patch Changes

- Updated dependencies

## 19.27.25

### Patch Changes

- Updated dependencies

## 19.27.24

### Patch Changes

- Updated dependencies

## 19.27.23

### Patch Changes

- Updated dependencies

## 19.27.22

### Patch Changes

- Updated dependencies

## 19.27.21

### Patch Changes

- Updated dependencies

## 19.27.20

### Patch Changes

- Updated dependencies

## 19.27.19

### Patch Changes

- [`a12c91a07773e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a12c91a07773e) -
  Mechanical type-import autofix for ADF utility packages.
- Updated dependencies

## 19.27.18

### Patch Changes

- Updated dependencies

## 19.27.17

### Patch Changes

- [`aa4e1fcb89ca8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa4e1fcb89ca8) -
  Added new `platform_editor_flexible_list_schema` experiment that independently enables ADF schema
  and CSS rendering support for flexible lists, without creation behaviour. Updated schema node
  selection, CSS rendering, ADF validation, and task list schema to use the new gate. Indent/outdent
  behaviour remains on the existing `platform_editor_flexible_list_indentation` gate.
- Updated dependencies

## 19.27.16

### Patch Changes

- Updated dependencies

## 19.27.15

### Patch Changes

- Updated dependencies

## 19.27.14

### Patch Changes

- Updated dependencies

## 19.27.13

### Patch Changes

- Updated dependencies

## 19.27.12

### Patch Changes

- Updated dependencies

## 19.27.11

### Patch Changes

- Updated dependencies

## 19.27.10

### Patch Changes

- Updated dependencies

## 19.27.9

### Patch Changes

- Updated dependencies

## 19.27.8

### Patch Changes

- Updated dependencies

## 19.27.7

### Patch Changes

- [`1fd2b267eb592`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1fd2b267eb592) -
  Cleanup `platform_editor_ai_aifc_patch_ga` flag
- Updated dependencies

## 19.27.6

### Patch Changes

- Updated dependencies

## 19.27.5

### Patch Changes

- Updated dependencies

## 19.27.4

### Patch Changes

- Updated dependencies

## 19.27.3

### Patch Changes

- [`aeb46591ec80a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aeb46591ec80a) -
  [ux] EDITOR-5627 flexible task list indentation adf schema updates
- Updated dependencies

## 19.27.2

### Patch Changes

- Updated dependencies

## 19.27.1

### Patch Changes

- [`19274be1b1972`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19274be1b1972) -
  [ux] EDITOR-5417 Flexible list indentation ADF schema + validator support
- Updated dependencies

## 19.27.0

### Minor Changes

- [`e04e057af7743`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e04e057af7743) -
  Adds scrubbed localId and commands to analytics to help narrow root cause issues.

## 19.26.4

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema

## 19.26.3

### Patch Changes

- [`ca40c603642c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca40c603642c7) -
  If validating individual nodes, by default test validation with all available specs as the default
  spec may not support the configuration

## 19.26.2

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema

## 19.26.1

### Patch Changes

- [`97ab189b05912`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97ab189b05912) -
  Fix bug causing the ADF scrubber to throw an error when document contains very long words

## 19.26.0

### Minor Changes

- [`3ff7946f17075`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ff7946f17075) -
  EDF-2768 add adf width validation transform

## 19.25.4

### Patch Changes

- [`0fc48508d98fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fc48508d98fc) -
  EDITOR-2807 Added syncBlock and bodiedSyncBlock fallback transform

## 19.25.3

### Patch Changes

- [`4660917b9e6b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4660917b9e6b9) -
  Cleaned platform_editor_nested_table_extension_comment_fix FG.

## 19.25.2

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2

## 19.25.1

### Patch Changes

- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1

## 19.25.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

## 19.24.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

## 19.23.1

### Patch Changes

- [`4811d1540db93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4811d1540db93) -
  Exclude afm-\* folders from the adf-utils package
- [`25277ef85f102`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25277ef85f102) -
  EDITOR-1562 update adf-utils to include sync-block

## 19.23.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

## 19.22.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

## 19.21.3

### Patch Changes

- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema

## 19.21.2

### Patch Changes

- [`3d63d4f953f04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d63d4f953f04) -
  EDITOR-1171 Unifying adf-utils behaviours for blockTaskItem and taskItem
- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs

## 19.21.1

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version

## 19.21.0

### Minor Changes

- [`13a1ad07bb39e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13a1ad07bb39e) -
  [ux] EDITOR-1146 | EDITOR-1176 Introduce `blockTaskItem` node to Renderer and Editor
  `editor-plugin-tasks-and-decisions` which adopts the same code and functionality as the regular
  `taskItem` except that it allows block content such as extensions to be inserted. This is to
  facilitate TinyMCE migration which requires usage of the Legacy Content Extension.

## 19.20.3

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0

## 19.20.2

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0

## 19.20.1

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5

## 19.20.0

### Minor Changes

- [#160422](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160422)
  [`83606959c73cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83606959c73cd) -
  EDITOR-719 Overrides adf validation of nested tables for nested renderers inside bodied extensions
  and reverts a previous change to transformNestedTablesIncomingDocument which prevented nested
  tables inside bodied extensions from being transformed by their parent renderer. This was due to a
  bug with comment positions of nested tables inside bodied extensions which meant their positions
  were not being calculated correctly due to not being transformed in the parent renderer.

## 19.19.0

### Minor Changes

- [#120472](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120472)
  [`73c800ab5f2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c800ab5f2fc) -
  ED-26766 update adf-schema from 47.2.1 to 47.6.0 and adf-schema-json from 1.27.0 to 1.31.0

## 19.18.1

### Patch Changes

- [#112186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112186)
  [`9462d8ca2405a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9462d8ca2405a) -
  Bump adf-schema to 47.2.1

## 19.18.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

## 19.17.0

### Minor Changes

- [#102696](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102696)
  [`68e5aef5beb02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/68e5aef5beb02) -
  Validate Forge macro paramters to the rules of Confluence parameter processing

## 19.16.0

### Minor Changes

- [#101826](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101826)
  [`efd5cf5ab0eb2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/efd5cf5ab0eb2) -
  ED-26205 Prevent transform of nested tables inside bodied macros for renderer only

## 19.15.0

### Minor Changes

- [#100845](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100845)
  [`bd4c63b5f9688`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bd4c63b5f9688) -
  [ED-26055] Export a function from adf-utils used to detect the use of the nested-tables extension,
  and add calculation of unexpectedly nested tables to editor-common utils

## 19.14.1

### Patch Changes

- [#180854](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/180854)
  [`542a366d77dd5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/542a366d77dd5) -
  ED-25988 Updating nested table transformers to match new backend storage structure

## 19.14.0

### Minor Changes

- [#169499](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169499)
  [`7d83c833bbcb1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7d83c833bbcb1) -
  Remove v16->v17 codemod, and associated jscodeshift/codemod-utils dependencies.

## 19.13.2

### Patch Changes

- [#165765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165765)
  [`3f441f30e6507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f441f30e6507) -
  Bump adf-schema to 46.0.0

## 19.13.1

### Patch Changes

- [#166957](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166957)
  [`32cc3cebd2ed7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32cc3cebd2ed7) -
  ED-25632 Ensure table nesting transform errors are logged to analytics. This includes an upgrade
  to core-plugin to allow it to receive an anaylytics callback.

## 19.13.0

### Minor Changes

- [#165049](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165049)
  [`febce5463e07f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/febce5463e07f) -
  Enable no-re-export rule for a subset of editor packages

  ### Major

  #### @atlaskit/collab-provider

  @atlaskit/collab-provider doesn't export following types anymore:

  ```
  CollabParticipant,
  CollabEventInitData,
  CollabEventRemoteData,
  CollabEventConnectionData,
  CollabEventConnectingData,
  CollabEventPresenceData,
  ResolvedEditorState,
  CollabConnectedPayload,
  CollabConnectingPayload,
  CollabDisconnectedPayload,
  CollabInitPayload,
  CollabDataPayload,
  CollabTelepointerPayload,
  CollabPresencePayload,
  CollabMetadataPayload,
  CollabLocalStepsPayload,
  CollabCommitStatusEventPayload,
  CollabPermissionEventPayload,
  UserPermitType,
  CollabEvents,
  Metadata,
  StepJson,
  CollabEventTelepointerData,
  CollabSendableSelection,
  CollabEditProvider,
  NewCollabSyncUpErrorAttributes,
  SyncUpErrorFunction,
  CollabEventLocalStepData,
  ```

  Import them from `@atlaskit/editor-common/collab`.

  #### @atlaskit/editor-common

  `@atlaskit/editor-common/provider-factory` doesn't export following types anymore:

  ```
  CardAdf,
  DatasourceAdf,
  ```

  Import them from `@atlaskit/smart-card`.

## 19.12.0

### Minor Changes

- [#156454](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156454)
  [`8dfa896f600a2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8dfa896f600a2) -
  [ED-25499] this change adds a transformer for converting nested tables to extensions in outgoing
  documents

## 19.11.0

### Minor Changes

- [#161679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161679)
  [`27c4a6d9b2fb1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/27c4a6d9b2fb1) -
  ED-25498 Add nested table incoming transform for adf-utils

## 19.10.1

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`8f1d77592a9dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f1d77592a9dc) -
  Bump adf-schema to 44.2.0

## 19.10.0

### Minor Changes

- [#155650](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155650)
  [`b838f14ee7a04`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b838f14ee7a04) -
  ED-25392 Removing validator specs that have been ignored from adf-schema - the following node
  specs have been removed from the `adf-schema` validator spec so are no longer consumed by
  `adf-utils`: `blockquote_without_nested_codeblock_or_media`, `expand_without_nested_expand`,
  `tableCellContent`

## 19.9.2

### Patch Changes

- [#154186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154186)
  [`5c316170d29dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c316170d29dd) -
  Bump @atlaskit/adf-schema to 42.3.1

## 19.9.1

### Patch Changes

- [#152510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152510)
  [`dcf9edde7ac7b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcf9edde7ac7b) -
  bump adf-schema to 42.0.1

## 19.9.0

### Minor Changes

- [#151190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151190)
  [`a3723b1cdede2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3723b1cdede2) -
  [ux] [ED-25037] this change bumps @atlaskit/adf-schema from 40.9.0 to 40.9.4 which makes the
  blockquote selectable, adds missing marks to the PM node spec and fixes a bug that converted
  pasted external images to media groups.

## 19.8.1

### Patch Changes

- [#134213](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134213)
  [`93bd7032842ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93bd7032842ec) -
  [ux] [ED-24636] Bump ADF Schema package

## 19.8.0

### Minor Changes

- [#129049](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129049)
  [`57be9a9345656`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57be9a9345656) -
  [ED-24281] Node nesting v2 - Update validator

## 19.7.0

### Minor Changes

- [#128347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128347)
  [`e33566cebd5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e33566cebd5d1) -
  [ED-24175] bump @atlaskit/adf-schema to 40.8.1 and @atlassian/adf-schema-json to 1.22.0 to
  promotecodeblocks & media in quotes, and nested expands in expands to full schema, and allow
  quotes in panels and decisions in lists in stage0 schema, and a validator spec change

## 19.6.1

### Patch Changes

- [#124673](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124673)
  [`baa5f86d19b52`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/baa5f86d19b52) -
  EDF-939 Export and use empty check from adf-utils

## 19.6.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

## 19.5.0

### Minor Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`49b8c7658f3b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49b8c7658f3b5) -
  [ED-24173] bump @atlaskit/adf-schema to 40.3.0 and @atlassian/adf-schema-json to 1.18.0

## 19.4.1

### Patch Changes

- [#114548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114548)
  [`8b2d47bffb50e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2d47bffb50e) -
  bump adf-schema version

## 19.4.0

### Minor Changes

- [#115247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115247)
  [`251d23ff9e6c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d23ff9e6c8) -
  upgrade adf-schema version to 38.0.0

## 19.3.0

### Minor Changes

- [#114156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114156)
  [`bc6a63af2d1d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc6a63af2d1d0) -
  Bump adf-schema to 37.0.0 and adf-schema-json to 1.16.0

## 19.2.2

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`3378951608b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3378951608b0) -
  [ED-23332] Update adf-schema package to 36.10.1

## 19.2.1

### Patch Changes

- [#101524](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101524)
  [`4821570088e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4821570088e6) -
  ED-23362 Bump ADF schema to version 36.8.1 and add support for adf validation and transformation

## 19.2.0

### Minor Changes

- [#99579](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99579)
  [`f222af5687e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f222af5687e9) -
  Bump adf-schema to 36.3.0 and adf-schema-json to 1.14.0

## 19.1.1

### Patch Changes

- [#97599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97599)
  [`32c3130b08fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c3130b08fe) -
  [ED-22282] Bump adf-schema to 36.1.0

## 19.1.0

### Minor Changes

- [#98035](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98035)
  [`27df90210ecb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/27df90210ecb) -
  Updated ADF validators to allow optional localId attribute on paragraph and heading nodes in
  stage0

## 19.0.32

### Patch Changes

- [#96237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96237)
  [`0401e7b5a88e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0401e7b5a88e) -
  [ED-23102] Bump ADF schema to version 35.12.2

## 19.0.31

### Patch Changes

- [#95605](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95605)
  [`ab6a0e7bac9c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab6a0e7bac9c) -
  [ED-23098] Add support for background color mark to ADF utils and editor common validators

## 19.0.30

### Patch Changes

- [#94901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94901)
  [`da964fcdc828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da964fcdc828) -
  [ED-23097] Bump ADF schema to version 35.12.1

## 19.0.29

### Patch Changes

- [#93689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93689)
  [`5ba5d2b4a9ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ba5d2b4a9ac) -
  Updating adf-schema version to 35.10.0

## 19.0.28

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options

## 19.0.27

### Patch Changes

- [#91106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91106)
  [`b6ffa30186b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6ffa30186b9) -
  Bump ADF-schema package to version 35.0.0

## 19.0.26

### Patch Changes

- [#86724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86724)
  [`718a9aa2424d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/718a9aa2424d) -
  [ED-22607] Remove references to maxFrames for multi bodied extensions and bump adf-schema from
  35.7.0 to 35.8.0

## 19.0.25

### Patch Changes

- [#81777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81777)
  [`c6d7a5378751`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d7a5378751) -
  Bump adf-schema to 35.7.0

## 19.0.24

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 19.0.23

### Patch Changes

- [#80679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80679)
  [`104eb9443b7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/104eb9443b7e) -
  ED-22553 Updating adf-schema version to 35.6.0

## 19.0.22

### Patch Changes

- [#79538](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79538)
  [`d4d91668d3ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d4d91668d3ac) -
  ED-22501 Update validator specs for inline-card based on feature flag

## 19.0.21

### Patch Changes

- [#78224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78224)
  [`6b4c9dd4ad34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b4c9dd4ad34) -
  ED-22219: adf-schema updated to 35.5.2

## 19.0.20

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1

## 19.0.19

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0

## 19.0.18

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 19.0.17

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 19.0.16

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 19.0.15

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).

## 19.0.14

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 19.0.13

### Patch Changes

- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 19.0.12

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0

## 19.0.11

### Patch Changes

- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.

## 19.0.10

### Patch Changes

- [#39749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39749)
  [`e6b69f455c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6b69f455c3) - Connect
  yarn changeset to packages, upgrade adf-schema

## 19.0.9

### Patch Changes

- [#40343](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40343)
  [`f040aac6bd1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f040aac6bd1) -
  ADFEXP-524: unskip consistency.ts in adf-utils

## 19.0.8

### Patch Changes

- [#40119](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40119)
  [`02417310e08`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02417310e08) - Fix
  broken generate:spec in adf-utils

## 19.0.7

### Patch Changes

- [#39481](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39481)
  [`aeb5c9a01e8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aeb5c9a01e8) - Delete
  adf-schema from AFE and rely on npm package for adf-schema
- [`4b4dcfe0bba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4b4dcfe0bba) - Delete
  adf-schema, use published version

## 19.0.6

### Patch Changes

- [#39532](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39532)
  [`818087ca71e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/818087ca71e) -
  ADFEXP-542: fix validate test

## 19.0.5

### Patch Changes

- [#38976](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38976)
  [`33cb07de05f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/33cb07de05f) - change
  adf-schema to fixed versioning

## 19.0.4

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json

## 19.0.3

### Patch Changes

- [#37934](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37934)
  [`106c54b0ce4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/106c54b0ce4) - [ux]
  ED-15896 - Added support for unsupported nodes in listItem
- Updated dependencies

## 19.0.2

### Patch Changes

- [#38316](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38316)
  [`9064e2d0f28`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9064e2d0f28) - [ux]
  HOT-104783 Reverting https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37639
- Updated dependencies

## 19.0.1

### Patch Changes

- [#37639](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37639)
  [`30d82d3462c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/30d82d3462c) -
  [ED-19175] add missing support for the unsupportedBlock in table related nodes
- Updated dependencies

## 19.0.0

### Major Changes

- [#35517](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35517)
  [`68ef7e6146c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/68ef7e6146c) - [ADF
  change] added widthType attribute to mediaSingle node, to support fixed width media node.

### Patch Changes

- Updated dependencies

## 18.4.3

### Patch Changes

- [#34936](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34936)
  [`c630941e8ca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c630941e8ca) - Fix
  validation spec and modify default card node replacement where rest of the attributes are spread
  on top of replaced URL

## 18.4.2

### Patch Changes

- [#35185](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35185)
  [`bf7e8e4968b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bf7e8e4968b) - ED-15895
  add unsupportedinline support to caption

## 18.4.1

### Patch Changes

- [#35085](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35085)
  [`6de13a329d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6de13a329d4) - Move
  `width` and `layout` out from `datasource` into `attr` root (context blockCard node)
- Updated dependencies

## 18.4.0

### Minor Changes

- [#34998](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34998)
  [`55d241a3794`](https://bitbucket.org/atlassian/atlassian-frontend/commits/55d241a3794) - Improve
  ADF validation by making deeper and stricter array checks as well as ability to have deep
  attribute structures.

## 18.3.0

### Minor Changes

- [#34887](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34887)
  [`f3d2c08d61b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3d2c08d61b) - Adds new
  datasource attribute to existing blockCard node

### Patch Changes

- Updated dependencies

## 18.2.3

### Patch Changes

- [#34192](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34192)
  [`94561f309f3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/94561f309f3) - New
  stage-0 change: custom "width" attribute on Tables nodes
- Updated dependencies

## 18.2.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 18.2.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 18.2.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 18.1.2

### Patch Changes

- [#33004](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33004)
  [`ac684305b74`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ac684305b74) -
  [ED-17495] Avoid adding two unsupportedNodeAttribute marks as duplicate marks are invalid ADF

## 18.1.1

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils
- Updated dependencies

## 18.1.0

### Minor Changes

- [#31891](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31891)
  [`bf04c417bfd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bf04c417bfd) - Add
  "border" mark to stage0 ADF schema

### Patch Changes

- Updated dependencies

## 18.0.4

### Patch Changes

- [#31299](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31299)
  [`6b52583b688`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b52583b688) - ED-15974
  Currently nodes are validated against single spec. When a node has multiple specs, like
  mediaSingle, the first spec is used to validate the node. Therefore, the validation fails with an
  error `INVALID_CONTENT_LENGTH` when the correct spec is not selected for validation.

  This fix is to re-arrange the specs so that the less restrictive spec is at the top.

## 18.0.3

### Patch Changes

- [#29470](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29470)
  [`eab04c03dbc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eab04c03dbc) - ED-15641
  Update transfromIndentationMarks() to remove heading indention from tableHeaders.
- Updated dependencies

## 18.0.2

### Patch Changes

- [#28932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28932)
  [`15e6a59ab9b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/15e6a59ab9b) - Dummy
  changeset to trigger product integrator to use latest adf-utils from develop.

## 18.0.1

### Patch Changes

- [#28374](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28374)
  [`070984d00ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/070984d00ea) - Dummy
  changeset to trigger product integrator to use latest adf-utils from develop
- Updated dependencies

## 18.0.0

### Major Changes

- [#28090](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28090)
  [`5d317ed8aa3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5d317ed8aa3) - [ux]
  ED-15882: Implement custom starting numbers for orderedList nodes in adf-schema, editor, renderer,
  transformers behind restartNumberedLists feature flag. Users will be able to set a custom starting
  number when typing to create a numbered list in the Editor and this will be persisted across
  Renderer and other format transformations.

  Note: restartNumberedLists will be off by default. To enable it, consumers will need to set
  <Editor featureFlags={{ restartNumberedLists: true }}> or <Renderer
  featureFlags={{ restartNumberedLists: true }}>

### Patch Changes

- Updated dependencies

## 17.1.5

### Patch Changes

- [#26712](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26712)
  [`17014a9004c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/17014a9004c) - [ux]
  ED-15632 preprocess invalid media adf to avoid empty mediaSingle node and duplicated captions and
  media inside mediaSingle.The document will be transformed for this cases and validation error not
  thrown.When mediaSingle with empty content is encountered - it will be removed.When mediaSingle
  with duplicated captions or media nodes is encountered - duplicate captions or media nodes will be
  removed, prioritising removal of nodes with empty content first.

## 17.1.4

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 17.1.3

### Patch Changes

- Updated dependencies

## 17.1.2

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 17.1.1

### Patch Changes

- [#23381](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23381)
  [`fecd5f5c96c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fecd5f5c96c) - ED-15067
  Added paragraph_with_indentation to block content to allow indented paragraphs inside of layout
  columns. Prior to this change, it was possible to add indentation but it resulted in an
  unsupported mark.
- Updated dependencies

## 17.1.0

### Minor Changes

- [#22875](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22875)
  [`4d8c675bd2a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d8c675bd2a) - EDM-3779
  Hotfix: Extend Media Inline ADF Schema to have type attribute

### Patch Changes

- Updated dependencies

## 17.0.0

### Major Changes

- [#21570](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21570)
  [`844b8278b4d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/844b8278b4d) -
  ED-14608: Migrate adf-utils to modern child entry points, remove default entry point, add codemods
  to enforce migration.

  As we will no longer support the default entry point, imports such as the example below:

  ```
  import { breakout, scrubAdf, map } from '@atlaskit/adf-utils';
  ```

  would need to become:

  ```
  import { breakout } from '@atlaskit/adf-utils/builders';
  import { scrubADF } from '@atlaskit/adf-utils/scrub';
  import { map } from '@atlaskit/adf-utils/traverse';
  ```

  **The new (and only) @atlaskit/adf-utils entry points supported now are listed below:**

  @atlaskit/adf-utils/builders for:
  - breakout, code, em, link, link, strike, strong, strong, subsup, text-color, underline,
    underline, alignment, indentation, data-consumer fragment, blockquote, bodied-extension,
    block-card, bullet-list, bullet-list, code-block, date, decision-item, decision-list, doc,
    emoji, extension, expand, nested-expand, hard-break, hard-break, heading, inline-extension,
    inline-card, layout-column, layout-section, list-item, list-item, media-group, media-single,
    media, mention, ordered-list, ordered-list, panel, paragraph, paragraph, placeholder, rule,
    rule, status, table-cell, table-cell, table-header, table-header, table-row, table-row, table,
    task-item, task-list, text, embed-card,

  @atlaskit/adf-utils/empty-adf for:
  - getEmptyADF

  @atlaskit/adf-utils/scrub for:
  - scrubAdf

  @atlaskit/adf-utils/transforms for:
  - transformMediaLinkMarks, transformTextLinkCodeMarks, transformDedupeMarks,
    transformNodesMissingContent, transformIndentationMarks

  @atlaskit/adf-utils/traverse for:
  - traverse, map, reduce, filter

  @atlaskit/adf-utils/validator for:
  - validateAttrs, validator

  @atlaskit/adf-utils/types for:
  - ADFEntityMark, ADFEntity, Visitor, VisitorCollection, EntityParent

  @atlaskit/adf-utils/validatorTypes for:
  - MarkValidationResult, Output, NodeValidationResult, ValidatorContent, AttributesSpec,
    ValidatorSpec, ValidationErrorMap, RequiredContentLength, Content, ValidationErrorType,
    ValidationError, ErrorCallback, ValidationMode, ValidationOptions, SpecValidatorResult, Err,
    ErrorCallbackOptions, Validate

  **Since there are significant changes (including the breaking change of dropping the default entry
  point to @atlaskit/adf-utils), we will be providing a codemod to help consumers upgrade their
  usage of adf-utils**

  Once you've upgraded `@atlaskit/adf-utils`, use the Atlaskit codemod CLI.

  `npx @atlaskit/codemod-cli /path/to/target/directory`

  See [documentation on DAC](https://hello.atlassian.net/wiki/spaces/AF/pages/2627171992/Codemods)
  for general codemod guidance.

### Patch Changes

- [`8300a668772`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8300a668772) - [ux]
  ED-14488: Extend ADF sanitising coverage to prevent Prosemirror failing validation checks on adf
  that can be repaired
- Updated dependencies

## 16.0.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4

## 16.0.1

### Patch Changes

- Updated dependencies

## 16.0.0

### Major Changes

- [#18526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18526)
  [`304351e4b1e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/304351e4b1e) -
  CETI-241 - Added additional panel ADF attributes (panelIconId, panelIconText) to uniquely identify
  custom panel emojis. The change has been categorised as major since it is a change to the
  full-schema ADF. However, the custom panel feature is behind a feature flag, has not yet been
  released to production, and is only currently planned for release to Confluence. See ADF change
  #61 for further details.

### Patch Changes

- [#16752](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16752)
  [`2f5133aedd7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2f5133aedd7) - ED-13881
  Update existing imports from @atlaskit/adf-schema to use declarative entry points
- [`3b49ff824ec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b49ff824ec) - ED-14043
  update prosemirror schema to only allow link mark on children of paragraph and mediaSingle
- Updated dependencies

## 15.0.0

### Major Changes

- [`5af69bfe9be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5af69bfe9be) -
  CETI-241 - Added additional panel ADF attributes (panelIconId, panelIconText) to uniquely identify
  custom panel emojis. The change has been categorised as major since it is a change to the
  full-schema ADF. However, the custom panel feature is behind a feature flag, has not yet been
  released to production, and is only currently planned for release to Confluence. See ADF change
  #61 for further details.

### Minor Changes

- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - - Allow
  `table` nodes to have `fragment` marks
  - Promote `fragment` mark to "full" ADF schema

### Patch Changes

- Updated dependencies

## 14.4.1

### Patch Changes

- [#18233](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18233)
  [`60a8ae28c1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/60a8ae28c1f) - [ux]
  HOT-97965: Strip code marks from text nodes when code and link marks both exist

## 14.4.0

### Minor Changes

- [#15998](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15998)
  [`83154234335`](https://bitbucket.org/atlassian/atlassian-frontend/commits/83154234335) - ED-13522
  Add safe URL check to ADF validator (smart cards now show as unsupported content if the check
  fails)
- [`8bbb96540ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8bbb96540ea) - Add
  "fragment" mark to stage0 ADF schema

### Patch Changes

- Updated dependencies

## 14.3.0

### Minor Changes

- [#14319](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14319)
  [`cf853e39278`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf853e39278) - Add
  single column support for layouts

### Patch Changes

- Updated dependencies

## 14.2.0

### Minor Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`ad67f6684f1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ad67f6684f1) - Add
  MediaInline to ADF Stage0 schema

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- Updated dependencies

## 14.1.0

### Minor Changes

- [#11649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11649)
  [`9fef23ee77c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9fef23ee77c) - ED-12477
  Add unsupported node capability to Media Group
- [`fc04f067e14`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fc04f067e14) - Fix
  DataConsumer mark builder type

### Patch Changes

- Updated dependencies

## 14.0.0

### Major Changes

- [#11379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11379)
  [`7e6fe5abae9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e6fe5abae9) - revert
  heading with indentation in table cell content

### Patch Changes

- Updated dependencies

## 13.0.0

### Major Changes

- [#11113](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11113)
  [`9d3472d1a17`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d3472d1a17) -
  ED-12889: Remove heading with indentation from table cell content

### Minor Changes

- [`ee1c658ca80`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ee1c658ca80) - ED-12270
  Add unsupported content support for decision lists and task lists

### Patch Changes

- Updated dependencies

## 12.3.0

### Minor Changes

- [#10569](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10569)
  [`1fbe305bf7d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1fbe305bf7d) - ED-12273
  Unsupported content support for Layout

### Patch Changes

- Updated dependencies

## 12.2.0

### Minor Changes

- [#10230](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10230)
  [`8c84c29006b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c84c29006b) - Improve
  data-consumer mark being nested, aAdd basic doc tests for data consumer
- [`621f12ec284`](https://bitbucket.org/atlassian/atlassian-frontend/commits/621f12ec284) - Update
  adf util specs to support unsupported content changes

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [#9756](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9756)
  [`357edf7b4a1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/357edf7b4a1) - ED-12266
  Extend code block to support UnsupportedInline content.

### Patch Changes

- Updated dependencies

## 12.0.0

### Major Changes

- [#9510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9510)
  [`accd87f8116`](https://bitbucket.org/atlassian/atlassian-frontend/commits/accd87f8116) - ED-10216
  Remove sanitizeNode helper function

  BREAKING CHANGE:

  ```javascript
  // Before
  import { sanitizeNode } from '@atlaskit/adf-utils';
  import { sanitizeNode } from '@atlaskit/adf-utils/sanitize';

  // After
  import { sanitizeNode } from '@atlaskit/editor-json-transformer/sanitize';
  ```

### Minor Changes

- [`330c1fce7f9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/330c1fce7f9) - ED-12264
  Add unsupported content capability to panel and blockquote

### Patch Changes

- Updated dependencies

## 11.9.0

### Minor Changes

- [#9083](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9083)
  [`6d748ea5140`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6d748ea5140) - New
  stage-0 data consumer mark in ADF schema

### Patch Changes

- Updated dependencies

## 11.8.1

### Patch Changes

- [#8644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8644)
  [`ffbe78153cf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ffbe78153cf) - New
  stage0 ADF change: localId attribute on Table nodes
- Updated dependencies

## 11.8.0

### Minor Changes

- [#7762](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7762)
  [`586040bf70b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/586040bf70b) - Ensure
  that all children are validated in new error path

## 11.7.1

### Patch Changes

- [#7721](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7721)
  [`7374ce442af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7374ce442af) - Scrub
  content in array attributes

## 11.7.0

### Minor Changes

- [#7425](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7425)
  [`70f47afdee`](https://bitbucket.org/atlassian/atlassian-frontend/commits/70f47afdee) - Added
  unsupportedBlock support for mediaSingle as a child
- [`549740c01d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/549740c01d) - Exported
  the validator errors map Convert nodes that are after an invalid length to be unsupported

### Patch Changes

- Updated dependencies

## 11.6.0

### Minor Changes

- [#7170](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7170)
  [`f523768cdc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f523768cdc) - Fix
  validator and schema for Image Captions

### Patch Changes

- Updated dependencies

## 11.5.0

### Minor Changes

- [#6838](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6838)
  [`9697099745`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9697099745) - NO-ISSUE:
  replace media and smart links with valid nodes

## 11.4.0

### Minor Changes

- [#6833](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6833)
  [`4d9d11c246`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d9d11c246) - Fixes
  nodes with multiple validation specs to return node with most suitable spec.

## 11.3.0

### Minor Changes

- [#6571](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6571)
  [`9b1c48edd1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9b1c48edd1) - Revert
  ED-10820 to resolve broken validator

### Patch Changes

- [`4e64133fdc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4e64133fdc) - Remove
  empty captions on the editor saving
- Updated dependencies

## 11.2.2

### Patch Changes

- [#6437](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6437)
  [`e6f6e57465`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6f6e57465) - NO-ISSUE:
  replace unicode glyphs including emojis

## 11.2.1

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 11.2.0

### Minor Changes

- [#6393](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6393)
  [`24af67e112`](https://bitbucket.org/atlassian/atlassian-frontend/commits/24af67e112) - NO-ISSUE:
  allow consumers to specify per-type node replacements

## 11.1.2

### Patch Changes

- [#6340](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6340)
  [`b0203bf159`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b0203bf159) - NO-ISSUE:
  retain numeric characters

## 11.1.1

### Patch Changes

- [#6308](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6308)
  [`b7e3b9c8f2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b7e3b9c8f2) - retain
  non-word characters and case when scrubbing

## 11.1.0

### Minor Changes

- [#5877](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5877)
  [`988bc9cfc9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/988bc9cfc9) - ED-10676:
  ADF scrub util

## 11.0.0

### Major Changes

- [#5860](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5860)
  [`f2fbde158a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f2fbde158a) -
  getEmptyADF() returns correct DocNode type

### Minor Changes

- [`a929e563b9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a929e563b9) - Text color
  mark changed to be case insensitive
- [`eba787da28`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eba787da28) - Allow link
  marks on media

### Patch Changes

- Updated dependencies

## 10.5.0

### Minor Changes

- [#5516](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5516)
  [`a41378f853`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a41378f853) - Refactor &
  fix few cases of unsupported node attributes:
  - Preseve attributes on nodes which do not support any attributes
  - Add unsupportedNodeAttribute to bulletList, layoutSection etc.

### Patch Changes

- [`be142eec6e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be142eec6e) - Refactor
  attributes validation and add unsupportedNodeAttribute mark in layoutsection
- Updated dependencies

## 10.4.1

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 10.4.0

### Minor Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`6e237a6753`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e237a6753) - Add
  optional caption to mediaSingle in adf schema for stage 0

### Patch Changes

- [`26ff0e5e9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/26ff0e5e9a) - ED-10353
  Added adf schema changes to support emoji panels
- Updated dependencies

## 10.3.0

### Minor Changes

- [#4424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4424)
  [`aa03ba4b0b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aa03ba4b0b) - ED-9733
  Preserve known mark on node which does not support it.
- [`e4114d7053`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e4114d7053) - ED-9607 -
  Preserve Unsupported Node attributes

### Patch Changes

- Updated dependencies

## 10.2.2

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 10.2.1

### Patch Changes

- [#4393](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4393)
  [`76165ad82f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76165ad82f) - Bump
  required because of conflicts on wadmal release

## 10.2.0

### Minor Changes

- [#3823](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3823)
  [`0f5b0a3f5d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0f5b0a3f5d) - CS-2944
  Traversing visitor function provides current node's depth inside document tree
- [`d55f8066fd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d55f8066fd) - ED-9569
  Preserve unsupported mark attribute and value
- [`abce19a6d1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/abce19a6d1) - Remove
  hard coded branching for Tuples Remove `forceContentValidation`
- [`9d278c2387`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d278c2387) - NONE: ADF
  traverse Visitor and VisitorCollection is now exported

### Patch Changes

- [`9fe56e9d64`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9fe56e9d64) - Revert
  TaskList and ItemList type
- [`0cd9a41d67`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0cd9a41d67) - ED-9843
  Refactor spec based validator
- Updated dependencies

## 10.1.0

### Minor Changes

- [#3428](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3428)
  [`b7c4fc3b08`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b7c4fc3b08) - Preseve
  unsupported mark from getting lost

### Patch Changes

- Updated dependencies

## 10.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 9.4.0

### Minor Changes

- [#2443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2443)
  [`0ae829a4ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ae829a4ea) - EDM-648:
  Adds resizing and alignment to embed cards

### Patch Changes

- Updated dependencies

## 9.3.0

### Minor Changes

- [#2137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2137)
  [`50c333ab3a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/50c333ab3a) - EDM-216:
  Adds EmbedCards in the Editor under the flag - allowEmbeds in the UNSAFE_cards prop

### Patch Changes

- [`f7ee96b6c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f7ee96b6c3) - Move
  sanitizeNode from editor-core to adf-utils so that it can be shared easier
- Updated dependencies

## 9.2.0

### Minor Changes

- [minor][1156536403](https://bitbucket.org/atlassian/atlassian-frontend/commits/1156536403):

  Expose missing status node in exports

### Patch Changes

- Updated dependencies
  [92d04b5c28](https://bitbucket.org/atlassian/atlassian-frontend/commits/92d04b5c28):
  - @atlaskit/adf-schema@9.0.1

## 9.1.0

### Minor Changes

- [minor][5d430f7d37](https://bitbucket.org/atlassian/atlassian-frontend/commits/5d430f7d37):

  ED-8517 Add localId support to Extension node

  **BREAKING CHANGE** `ExtensionContent` has been removed.

### Patch Changes

- [patch][04e54bf405](https://bitbucket.org/atlassian/atlassian-frontend/commits/04e54bf405):

  EDM-500: Allow blockCard inside Panel- Updated dependencies
  [04e54bf405](https://bitbucket.org/atlassian/atlassian-frontend/commits/04e54bf405):

- Updated dependencies
  [9f43b9f0ca](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f43b9f0ca):
- Updated dependencies
  [168b5f90e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/168b5f90e5):
- Updated dependencies
  [5d430f7d37](https://bitbucket.org/atlassian/atlassian-frontend/commits/5d430f7d37):
  - @atlaskit/adf-schema@9.0.0
  - @atlaskit/docs@8.5.1

## 9.0.0

### Major Changes

- [major][715572f9e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/715572f9e5):

  Remove indentation from table cell and layout paragraphs

### Patch Changes

- Updated dependencies
  [bc29fbc030](https://bitbucket.org/atlassian/atlassian-frontend/commits/bc29fbc030):
- Updated dependencies
  [1386afaecc](https://bitbucket.org/atlassian/atlassian-frontend/commits/1386afaecc):
- Updated dependencies
  [584279e2ae](https://bitbucket.org/atlassian/atlassian-frontend/commits/584279e2ae):
- Updated dependencies
  [f83b67a761](https://bitbucket.org/atlassian/atlassian-frontend/commits/f83b67a761):
- Updated dependencies
  [6b4fe5d0e0](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b4fe5d0e0):
- Updated dependencies
  [8c9e4f1ec6](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c9e4f1ec6):
- Updated dependencies
  [715572f9e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/715572f9e5):
  - @atlaskit/adf-schema@8.0.0
  - @atlaskit/docs@8.5.0

## 8.0.2

### Patch Changes

- [patch][04a627ee6c](https://bitbucket.org/atlassian/atlassian-frontend/commits/04a627ee6c):

  ED-8974 Remove file option from adf-utils package.json

## 8.0.1

### Patch Changes

- [patch][b3cf2b8a05](https://bitbucket.org/atlassian/atlassian-frontend/commits/b3cf2b8a05):

  Fix expand not allowing marks issue- Updated dependencies
  [b3cf2b8a05](https://bitbucket.org/atlassian/atlassian-frontend/commits/b3cf2b8a05):
  - @atlaskit/adf-schema@7.0.1

## 8.0.0

### Major Changes

- [major][4695ac5697](https://bitbucket.org/atlassian/atlassian-frontend/commits/4695ac5697):

  ED-8751 Change entry points to current Atlaskit standard

  Old

  ```javascript
  import {} from '@atlaskit/adf-utils/validator.es';
  import {} from '@atlaskit/adf-utils/builders.es';
  import {} from '@atlaskit/adf-utils/traverse.es';
  ```

  New

  ```javascript
  import {} from '@atlaskit/adf-utils/validator';
  import {} from '@atlaskit/adf-utils/builders';
  import {} from '@atlaskit/adf-utils/traverse';
  ```

  Now each entry point contain a `package.json` with `main` and `module` properties pointing to the
  right target. There is no need to consume a particular extension-
  [major][7baff84f38](https://bitbucket.org/atlassian/atlassian-frontend/commits/7baff84f38):

  [ED-8521] Fix ADFSchema to invalidate any Expand Node with marks inside of Block nodes other than
  the Doc Node

### Patch Changes

- [patch][7602615cd4](https://bitbucket.org/atlassian/atlassian-frontend/commits/7602615cd4):

  ED-8785 Improve stage-0 & type reference support in JSON Schema Generator-
  [patch][96ee7441fe](https://bitbucket.org/atlassian/atlassian-frontend/commits/96ee7441fe):

  ED-8751 Remove 'export \*' and add lint rule to prevent circular deps on adf-utils- Updated
  dependencies [7602615cd4](https://bitbucket.org/atlassian/atlassian-frontend/commits/7602615cd4):

- Updated dependencies
  [66dcced7a0](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dcced7a0):
- Updated dependencies
  [c171660346](https://bitbucket.org/atlassian/atlassian-frontend/commits/c171660346):
- Updated dependencies
  [27fde59914](https://bitbucket.org/atlassian/atlassian-frontend/commits/27fde59914):
- Updated dependencies
  [b18fc8a1b6](https://bitbucket.org/atlassian/atlassian-frontend/commits/b18fc8a1b6):
- Updated dependencies
  [7baff84f38](https://bitbucket.org/atlassian/atlassian-frontend/commits/7baff84f38):
- Updated dependencies
  [eea5e9bd8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eea5e9bd8c):
- Updated dependencies
  [a5d0019a5e](https://bitbucket.org/atlassian/atlassian-frontend/commits/a5d0019a5e):
  - @atlaskit/json-schema-generator@2.3.0
  - @atlaskit/adf-schema@7.0.0
  - @atlaskit/docs@8.4.0

## 7.4.3

### Patch Changes

- [patch][8183f7c8da](https://bitbucket.org/atlassian/atlassian-frontend/commits/8183f7c8da):

  Remove Karma tests - based on AFP-960- Updated dependencies
  [e8a31c2714](https://bitbucket.org/atlassian/atlassian-frontend/commits/e8a31c2714):

- Updated dependencies
  [8183f7c8da](https://bitbucket.org/atlassian/atlassian-frontend/commits/8183f7c8da):
  - @atlaskit/adf-schema@6.2.0

## 7.4.2

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/adf-schema@6.1.1
  - @atlaskit/json-schema-generator@2.2.1

## 7.4.1

### Patch Changes

- [patch][b01fc0ceef](https://bitbucket.org/atlassian/atlassian-frontend/commits/b01fc0ceef):

  ED-8151 Alt text is promoted to full schema. Feature flag and MediaOptions property
  UNSAFE_allowAltTextOnImages was renamed to allowAltTextOnImages.- Updated dependencies
  [b01fc0ceef](https://bitbucket.org/atlassian/atlassian-frontend/commits/b01fc0ceef):

- Updated dependencies
  [d085ab4419](https://bitbucket.org/atlassian/atlassian-frontend/commits/d085ab4419):
  - @atlaskit/adf-schema@6.1.0
  - @atlaskit/docs@8.3.1

## 7.4.0

### Minor Changes

- [minor][9d8752351f](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d8752351f):

  ED-7783 Expose function that returns empty ADF document

  New function `getEmptyADF()` which returns agreed upon format for empty ADF is now exported from
  `@atlaskit/adf-utils`

### Patch Changes

- Updated dependencies
  [3e87f5596a](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e87f5596a):
- Updated dependencies
  [d2b8166208](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2b8166208):
- Updated dependencies
  [26dbe7be6d](https://bitbucket.org/atlassian/atlassian-frontend/commits/26dbe7be6d):
  - @atlaskit/adf-schema@6.0.0
  - @atlaskit/docs@8.3.0

## 7.3.2

### Patch Changes

- [patch][761dcd6d19](https://bitbucket.org/atlassian/atlassian-frontend/commits/761dcd6d19):

  ED-7675: promote nested taskLists from stage-0 schema to full- Updated dependencies
  [761dcd6d19](https://bitbucket.org/atlassian/atlassian-frontend/commits/761dcd6d19):

- Updated dependencies
  [faccb537d0](https://bitbucket.org/atlassian/atlassian-frontend/commits/faccb537d0):
  - @atlaskit/adf-schema@5.0.0

## 7.3.1

### Patch Changes

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  Relax text color mark validation to allow upper case characters

- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
  - @atlaskit/adf-schema@4.3.2
  - @atlaskit/json-schema-generator@2.2.0

## 7.3.0

### Minor Changes

- [minor][f1a06fc2fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1a06fc2fd):

  ED-7876 Add expand and nestedExpand to stage-0 schema

  Adds two new nodes `expand` and `nestedExpand` to the stage-0 schema.

- [minor][ae42b1ba1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae42b1ba1e):

  Adf schema changes (for stage-0) to support alt text on media nodes. `editor-core` changes are
  wrapped under the editor prop `UNSAFE_allowAltTextOnImages`. There is no alt text implementation
  yet, so the user won't be able to add alt text to images just yet.

## 7.2.0

### Minor Changes

- [minor][1a0fe670f9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1a0fe670f9):

  ED-7674: support nested actions in stage-0 schema; change DOM representation of actions

  ### Nested actions

  This changeset adds support for nesting actions _at the schema level_, currently only within the
  stage-0 ADF schema.

  The editor and renderer currently do nothing special to represent these nested actions. As of this
  release, they appear as as flat list.

  To enable this feature, use the new `allowNestedTasks` prop.

  ### DOM representation of actions in renderer + editor

  This release also changes the DOM representation of actions away from a `ol > li` structure, to a
  `div > div` one. That is, both the `taskList` and `taskItem` are wrapped in `div` elements.

  Because taskLists can now be allowed to nest themselves, this would otherwise have created an
  `ol > ol` structure, which is invalid.-
  [minor][ae4f336a3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae4f336a3a):

**FABDODGEM-13 Editor Damask Release** - [Internal post](http://go.atlassian.com/damask-release)

**BREAKING CHANGES**

- **Media:** Removed deprecated "context" property from media components in favor of
  "mediaClientConfig". This affects all public media UI components.
  - https://product-fabric.atlassian.net/browse/MS-2038
- **Tasks & Decisions:** Removed containerAri for task-decisions components.
  - https://product-fabric.atlassian.net/browse/ED-7631
- **Renderer:** Adapts to task-decision changes.
- **Editor Mobile Bridge:** Adapts to task-decision changes.
- **Util Data Test:** Adapts to task-decision changes.

---

**Affected Editor Components:**

tables, media, mobile, emoji, tasks & decisions, analytics

**Editor**

- Support nested actions in stage-0 schema; Change DOM representation of actions
  - https://product-fabric.atlassian.net/browse/ED-7674
- Updated i18n translations
  - https://product-fabric.atlassian.net/browse/ED-7750
- Improved analytics & crash reporting (via a new error boundary)
  - https://product-fabric.atlassian.net/browse/ED-7766
  - https://product-fabric.atlassian.net/browse/ED-7806
- Improvements to heading anchor links.
  - https://product-fabric.atlassian.net/browse/ED-7849
  - https://product-fabric.atlassian.net/browse/ED-7860
- Copy/Paste improvements
  - https://product-fabric.atlassian.net/browse/ED-7840
  - https://product-fabric.atlassian.net/browse/ED-7849
- Fixes for the selection state of Smart links.
  - https://product-fabric.atlassian.net/browse/ED-7602?src=confmacro
- Improvements for table resizing & column creation.
  - https://product-fabric.atlassian.net/browse/ED-7698
  - https://product-fabric.atlassian.net/browse/ED-7319
  - https://product-fabric.atlassian.net/browse/ED-7799

**Mobile**

- GASv3 Analytics Events are now relayed from the web to the native context, ready for dispatching.
  - https://product-fabric.atlassian.net/browse/FM-2502
- Hybrid Renderer Recycler view now handles invalid ADF nodes gracefully.
  - https://product-fabric.atlassian.net/browse/FM-2370

**Media**

- Improved analytics
  - https://product-fabric.atlassian.net/browse/MS-2036
  - https://product-fabric.atlassian.net/browse/MS-2145
  - https://product-fabric.atlassian.net/browse/MS-2416
  - https://product-fabric.atlassian.net/browse/MS-2487
- Added shouldOpenMediaViewer property to renderer
  - https://product-fabric.atlassian.net/browse/MS-2393
- Implemented analytics for file copy
  - https://product-fabric.atlassian.net/browse/MS-2036
- New `media-viewed` event dispatched when media is interacted with via the media card or viewer.
  - https://product-fabric.atlassian.net/browse/MS-2284
- Support for `alt` text attribute on media image elements.
  - https://product-fabric.atlassian.net/browse/ED-7776

**i18n-tools**

Bumped dependencies.

### Patch Changes

- [patch][cc28419139](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc28419139):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 7.1.1

### Patch Changes

- [patch][a2d0043716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2d0043716):

  Updated version of analytics-next to fix potential incompatibilities with TS 3.6

## 7.1.0

### Minor Changes

- [minor][65ada7f318](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65ada7f318):

  **FABDODGEM-12 Editor Cashmere Release**
  - [Internal post](http://go.atlassian.com/cashmere-release)

  **Affected editor components:**

  tables, media, mobile, text color, emoji, copy/paste, analytics

  **Performance**
  - Async import for code blocks and task items on renderer
    - https://product-fabric.atlassian.net/browse/ED-7155

  **Table**
  - Add support to sort tables that contains smart links
    - https://product-fabric.atlassian.net/browse/ED-7449
  - Scale table when changing to full width mode
    - https://product-fabric.atlassian.net/browse/ED-7724

  **Text color**
  - Update text color toolbar with right color when text is inside a list, panel, etc.
    - https://product-fabric.atlassian.net/browse/FM-1752

**Mobile** - Implement undo/redo interface on Hybrid Editor -
https://product-fabric.atlassian.net/browse/FM-2393

**Copy and Paste**

    - Support copy & paste when missing context-id attr
      - https://product-fabric.atlassian.net/browse/MS-2344
    - Right click + copy image fails the second time that is pasted
      - https://product-fabric.atlassian.net/browse/MS-2324
    - Copying a never touched image for the first time from editor fails to paste
      - https://product-fabric.atlassian.net/browse/MS-2338
    - Implement analytics when a file is copied
      - https://product-fabric.atlassian.net/browse/MS-2036

**Media**

- Add analytics events and error reporting [NEW BIG FEATURE]
  - https://product-fabric.atlassian.net/browse/MS-2275
  - https://product-fabric.atlassian.net/browse/MS-2329
  - https://product-fabric.atlassian.net/browse/MS-2330
  - https://product-fabric.atlassian.net/browse/MS-2331
  - https://product-fabric.atlassian.net/browse/MS-2332
  - https://product-fabric.atlassian.net/browse/MS-2390
- Fixed issue where we can’t insert same file from MediaPicker twice
  - https://product-fabric.atlassian.net/browse/MS-2080
- Disable upload of external files to media
  - https://product-fabric.atlassian.net/browse/MS-2372

**Notable Bug Fixes**

    - Implement consistent behaviour for rule and mediaSingle on insertion
      - Feature Flag:
        - allowNewInsertionBehaviour - [default: true]
      - https://product-fabric.atlassian.net/browse/ED-7503
    - Fixed bug where we were showing table controls on mobile.
      - https://product-fabric.atlassian.net/browse/ED-7690
    - Fixed bug where editor crashes after unmounting react component.
      - https://product-fabric.atlassian.net/browse/ED-7318
    - Fixed bug where custom emojis are not been showed on the editor
      - https://product-fabric.atlassian.net/browse/ED-7726

- [minor][79c69ed5cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/79c69ed5cd):

  ED-7449 Implement sorting inline cards inside tables base on resolved title

## 7.0.0

### Major Changes

- [major][80adfefba2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80adfefba2):

  Remove applicationCard node and action mark

- Updated dependencies
  [1194ad5eb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1194ad5eb3):
  - @atlaskit/adf-schema@4.0.0

## 6.1.7

### Patch Changes

- [patch][48fcfce0a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/48fcfce0a1):

  Export missing definitions from schema to fix types in utils

## 6.1.6

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 6.1.5

### Patch Changes

- [patch][0d7d459f1a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0d7d459f1a):

  Fixes type errors which were incompatible with TS 3.6

## 6.1.4

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 6.1.3

- Updated dependencies
  [6164bc2629](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6164bc2629):
  - @atlaskit/adf-schema@3.0.0

## 6.1.2

### Patch Changes

- [patch][bbff8a7d87](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bbff8a7d87):

  Fixes bug, missing version.json file

## 6.1.1

### Patch Changes

- [patch][18dfac7332](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18dfac7332):

  In this PR, we are:
  - Re-introducing dist build folders
  - Adding back cjs
  - Replacing es5 by cjs and es2015 by esm
  - Creating folders at the root for entry-points
  - Removing the generation of the entry-points at the root Please see this
    [ticket](https://product-fabric.atlassian.net/browse/BUILDTOOLS-118) or this
    [page](https://hello.atlassian.net/wiki/spaces/FED/pages/452325500/Finishing+Atlaskit+multiple+entry+points)
    for further details

## 6.1.0

- [minor][79f0ef0601](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/79f0ef0601):
  - Use strict tsconfig to compile editor packages

## 6.0.5

- Updated dependencies
  [7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - @atlaskit/adf-schema@2.5.5
  - @atlaskit/docs@8.0.0

## 6.0.4

- [patch][0a4ccaafae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a4ccaafae):
  - Bump tslib

- [patch][0ac39bd2dd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0ac39bd2dd):
  - Bump tslib to 1.9

## 6.0.3

- [patch][97e555c168](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97e555c168):
  - Revert "[ED-5259 - ED-6200] adds defaultMarks on tableNode (pull request #5259)"

## 6.0.2

- [patch][b425ea772b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b425ea772b):
  - Revert "ED-5505 add strong as default mark to table header (pull request #5291)"

## 6.0.1

- [patch][499f9783d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/499f9783d8):
  - [ED-5505] Fix forceContentValidation replacing valid entities to empty array

## 6.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - Dropped ES5 distributables from the typescript packages

## 5.8.0

- [minor][a7af8a8865](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a7af8a8865):
  - [ED-6325] Add forceContentValidation to array specs

## 5.7.2

- Updated dependencies
  [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - @atlaskit/docs@7.0.0

## 5.7.1

- [patch][60ea09b0cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/60ea09b0cc):
  - ED-6246 Improves types and adds more metadata to errors

## 5.7.0

- [minor][4d8d759bf9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4d8d759bf9):
  - [ED-6255] Migrate ADFNode type to ADFEntity

## 5.6.3

- [patch][e83a441140](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e83a441140):
  - Revert type change to width/height attributes for media node

## 5.6.2

- [patch][09696170ec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/09696170ec):
  - Bumps prosemirror-utils to 0.7.6

## 5.6.1

- [patch][14fe1381ba](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/14fe1381ba):
  - ED-6118: ensure media dimensions are always integers, preventing invalid ADF

## 5.6.0

- [minor][be706e55f6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/be706e55f6):
  - ED-6154 Adds `array` validation support

## 5.5.0

- [minor][a5b5a5098e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a5b5a5098e):
  - Adds index to visitor

## 5.4.2

- [patch][76ed7f0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76ed7f0):
  - Update Specs

## 5.4.1

- [patch][57cffcb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/57cffcb):
  - Need tslib

## 5.4.0

- [minor][1205725](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1205725):
  - Move schema to its own package

## 5.3.4

- Updated dependencies [80f765b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80f765b):
  - @atlaskit/editor-common@23.0.0

## 5.3.3

- [patch][34df084](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/34df084):
  - Fix layout schema and enable breakout layouts in renderer

## 5.3.2

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/docs@6.0.0

## 5.3.1

- [patch][0a297ba](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a297ba):
  - Packages should not be shown in the navigation, search and overview

## 5.3.0

- [minor][a1b03d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1b03d0):
  - ED-3890 Adds Indentation support on paragraphs and headings

## 5.2.0

- [minor][94094fe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/94094fe):
  - Adds support for links around images

## 5.1.9

- Updated dependencies [7e8b4b9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7e8b4b9):
  - @atlaskit/editor-common@22.0.0

## 5.1.8

- [patch][416fbb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/416fbb3):
  - ED-3298: codeBlocks inside lists

## 5.1.7

- [patch][409e610](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/409e610):
  - Fix schema block marks name inconsistency

## 5.1.6

- [patch][df33a8b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df33a8b):
  - Fix block marks validation

## 5.1.5

- [patch][d3bb11f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d3bb11f):
  - Fixing validator for alignment marks

## 5.1.4

- [patch][4e2a3b1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4e2a3b1):
  - Fixes validating marks with multiple possible branch

## 5.1.3

- [patch][a1fb551](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1fb551):
  - Fixed style attribute ADF error for Fabric Status

## 5.1.2

- [patch][11d4b85](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/11d4b85):
  - ED-5606 Adds union attrs support to validator

## 5.1.1

- [patch][b19b7bb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b19b7bb):
  - ED-5721 Validator now supports optional content

## 5.1.0

- [minor][b440439](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b440439):
  - Add breakout mark to editor, renderer and adf-utils

## 5.0.1

- Updated dependencies [2c21466](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2c21466):
  - @atlaskit/editor-common@21.0.0

## 5.0.0

- [major][e1db106](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e1db106):
  - New validator API

  ### Breaking Change

  **Old API**

  ```
  export type ValidationMode = 'strict' | 'loose';

  validator(
    nodes?: Array<string>,
    marks?: Array<string>,
    validationMode?: ValidationMode,
  )
  ```

  **New API**

  We introduced a new `allowPrivateAttributes` option. It allows attributes starting with `__`
  without validation.

  ```
  export type ValidationMode = 'strict' | 'loose';

  export interface ValidationOptions {
    mode?: ValidationMode;
    allowPrivateAttributes?: boolean;
  }

  validator(
    nodes?: Array<string>,
    marks?: Array<string>,
    options?: ValidationOptions,
  )
  ```

## 4.1.0

- [minor][4f5830f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4f5830f):
  - ED-4200: add page layout support to generator and ADF schema

## 4.0.4

- [patch][e8052e1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e8052e1):
  - Add main field to adf-utils package.json

## 4.0.3

- [patch][653b6a9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/653b6a9):
  - removed optional attributes from adf-builder module for status node

- [patch][cd5471b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cd5471b):
  - added style attribute for Status node in ADF schema

## 4.0.2

- [patch][6201223](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6201223" d):
  - Add examples.

## 4.0.1

- [patch] Fix floating number validation
  [ea027b8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ea027b8)

## 4.0.0

- [major] Wrap invalid node with unsupported node
  [fb60e39](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fb60e39)

## 3.0.1

- [patch] Updated dependencies
  [b1ce691](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b1ce691)
  - @atlaskit/editor-common@20.0.0

## 3.0.0

- [major] New validator API [db2d466](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/db2d466)

## 2.2.6

- [patch] Updated dependencies
  [2afa60d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2afa60d)
  - @atlaskit/editor-common@19.0.0

## 2.2.5

- [patch] Updated dependencies
  [8b2c4d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b2c4d3)
- [patch] Updated dependencies
  [3302d51](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3302d51)
  - @atlaskit/editor-common@18.0.0

## 2.2.4

- [patch] make attris in ADFNode optioanla as not every node have this value
  [df13878](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df13878)

## 2.2.3

- [patch] Updated dependencies
  [927ae63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/927ae63)
  - @atlaskit/editor-common@17.0.0

## 2.2.2

- [patch] Fix .d.ts file names
  [3d6c0fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3d6c0fd)

## 2.2.1

- [patch] .es.js files now reference es2015 builds instead of es5
  [98034c7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/98034c7)

## 2.2.0

- [minor] FS-2961 Introduce status component and status node in editor
  [7fe2b0a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7fe2b0a)

## 2.1.5

- [patch] Updated dependencies
  [6e1d642](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e1d642)
  - @atlaskit/editor-common@16.0.0

## 2.1.4

- [patch] Update TS to 3.0 [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
- [none] Updated dependencies
  [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
  - @atlaskit/editor-common@15.0.7

## 2.1.3

- [patch] Updated dependencies
  [7545979](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7545979)
  - @atlaskit/editor-common@15.0.0

## 2.1.2

- [patch] Updated dependencies
  [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
  - @atlaskit/editor-common@14.0.11

## 2.1.1

- [patch] ED-5178: added card node to default schema
  [51e7446](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/51e7446)
- [none] Updated dependencies
  [51e7446](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/51e7446)
  - @atlaskit/editor-common@14.0.8

## 2.1.0

- [minor] ED-4421 ADF Validator
  [fd7e953](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fd7e953)
- [none] Updated dependencies
  [fd7e953](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fd7e953)
  - @atlaskit/json-schema-generator@1.1.0
  - @atlaskit/editor-common@14.0.4

## 2.0.5

- [patch] Fix es5 exports of some of the newer modules
  [3f0cd7d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f0cd7d)
- [none] Updated dependencies
  [3f0cd7d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f0cd7d)

## 2.0.4

- [none] Updated dependencies
  [597e0bd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/597e0bd)
  - @atlaskit/editor-common@14.0.0
- [none] Updated dependencies
  [61df453](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/61df453)
  - @atlaskit/editor-common@14.0.0
- [none] Updated dependencies
  [812a39c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/812a39c)
  - @atlaskit/editor-common@14.0.0
- [none] Updated dependencies
  [c8eb097](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c8eb097)
  - @atlaskit/editor-common@14.0.0
- [patch] Updated dependencies
  [d02746f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d02746f)
  - @atlaskit/editor-common@14.0.0

## 2.0.3

- [patch] Updated dependencies
  [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
  - @atlaskit/editor-common@13.2.7
  - @atlaskit/docs@5.0.2

## 2.0.2

- [patch] Include type files to release
  [02cae82](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/02cae82)

## 2.0.1

- [patch] Fix types for top level imports
  [61cd06b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/61cd06b)

## 2.0.0

- [major] Updated dependencies
  [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
  - @atlaskit/editor-common@13.0.0
  - @atlaskit/docs@5.0.0
- [major] Updated dependencies
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
  - @atlaskit/editor-common@13.0.0
  - @atlaskit/docs@5.0.0

## 1.0.1

- [patch] Fix failing master build
  [1e2faf4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e2faf4)

- [none] Updated dependencies
  [5f6ec84](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5f6ec84)
  - @atlaskit/editor-common@12.0.0

## 1.0.0

- [major] Add @atlaskit/adf-utils package
  [dd2efd5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd2efd5)
- [none] Updated dependencies
  [dd2efd5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd2efd5)
  - @atlaskit/editor-common@11.4.0
