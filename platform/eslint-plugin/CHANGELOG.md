# @atlaskit/eslint-plugin-platform

## 6.5.1

### Patch Changes

- [`85f5f56ec5d2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85f5f56ec5d2d) -
  Recognize Platform feature gate and experiment subpath imports in lint checks, and migrate
  getBooleanFF subpath imports to the fg subpath when applying the prefer-fg autofix. Reuse existing
  fg imports when migrating getBooleanFF to avoid duplicate bindings.

  Evaluate enable-ssr-for-hubs when the home route path is read instead of during module
  initialization.

  Add inline suppressions for existing feature-gate lint violations exposed by subpath import
  recognition. Runtime behavior is unchanged by the suppressions.

  Exclude test files and test-only packages from feature-gate usage lint checks.

  Build Quick Find recent-activity queries and read default user-preference gates at runtime instead
  of module initialization. Guard missing module scopes in the prefer-fg autofix.

- Updated dependencies

## 6.5.0

### Minor Changes

- [`4f8d0892366f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f8d0892366f2) -
  Add the opt-in no-subprocess-in-tests rule to detect tests that launch commands through
  child_process or execa.

## 6.4.0

### Minor Changes

- [`2f8b034adc0c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f8b034adc0c2) -
  Add the no-export-object-bag rule to prevent bundling multiple runtime exports or React hooks into
  wrapper object literals, relative-import object barrels, non-compound static attachments,
  static-only classes, or runtime TypeScript namespaces.

## 6.3.3

### Patch Changes

- [`0a1e17d2901f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a1e17d2901f3) -
  Add sound source-text fast paths and bounded resolution caching to no-barrel-entry-imports and
  no-external-network-in-tests to improve Oxlint and ESLint performance.
- Updated dependencies

## 6.3.2

### Patch Changes

- [`b148780908923`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b148780908923) -
  Remove unused lint disable directives.
- Updated dependencies

## 6.3.1

### Patch Changes

- [`c7912e208d81b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7912e208d81b) -
  Enable noUncheckedIndexedAccess and suppress newly reported TypeScript errors.

## 6.3.0

### Minor Changes

- [`5f3fb3447b0a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f3fb3447b0a2) -
  Add `no-external-network-in-tests`, which reports real requests to external hosts (fetch, axios,
  Node http/https, WebSocket and EventSource) in unit and integration test files that do not mock
  that API.

## 6.2.0

### Minor Changes

- [`cca9abe6b494f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cca9abe6b494f) -
  Add no-unsafe-react-apis and an opt-in react19-migration preset to block React migration
  incompatibilities. Existing violations can be suppressed inline.

## 6.1.1

### Patch Changes

- [`cb575e60bb1d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb575e60bb1d6) -
  Make no-barrel-entry-imports faster under oxlint by creating it once per run and caching parsed
  source files, file stats and package scope checks.
- Updated dependencies

## 6.1.0

### Minor Changes

- [`76e649c769af5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76e649c769af5) -
  Add the opt-in `require-skip-chat-ui-with-overriding-children` rule. It requires recognized
  Conversation Assistant components to pass `skipChatUI` explicitly after the last prop spread
  whenever `overridingChildren` is used, including in inline object spreads, while leaving unrelated
  components unchanged. Configure `componentNames` to check additional aliases or wrappers. The same
  implementation supports ESLint and Oxlint's JavaScript-plugin API.

## 6.0.0

### Major Changes

- [`883e16fe5a5e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/883e16fe5a5e0) -
  Remove the lint rules for the retired feature gate test runner. Remove
  `@atlaskit/platform/ensure-test-runner-arguments` and
  `@atlaskit/platform/ensure-test-runner-nested-count` from custom lint configurations before
  upgrading.

### Patch Changes

- Updated dependencies

## 5.0.4

### Patch Changes

- [`c82c5c44c7f70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c82c5c44c7f70) -
  Remove the deleted `@atlaskit/conversation` package from the `no-barrel-entry-imports` package
  list.

## 5.0.3

### Patch Changes

- [`c332e81b035ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c332e81b035ab) -
  Give package, import and feature-gate diagnostics concrete recovery instructions. Identify the
  critical dependency that needs a resolution, preserve compact manifests when fixing duplicate
  dependencies, avoid crashes on incomplete feature-flag test calls, and distinguish global DOM
  access from caller-supplied document values.

## 5.0.2

### Patch Changes

- [`324dda9c5be4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/324dda9c5be4d) -
  Clarify that CommonJS UUID imports require manual migration instead of promising an unavailable
  autofix.

## 5.0.1

### Patch Changes

- [`d3ad0b46019b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3ad0b46019b9) -
  Recognize @jira/platform\_\_feature-gating alongside the legacy package name in feature-gate
  detection.

## 5.0.0

### Major Changes

- [`dbc7ca7314c16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbc7ca7314c16) -
  Remove the `ensure-feature-flag-registration` rule. Platform feature flags no longer need package
  metadata registration.

## 4.5.1

### Patch Changes

- [`7d0e2b88c17cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d0e2b88c17cb) -
  Use current public entrypoints in example guidance and generated Link imports.
- Updated dependencies

## 4.5.0

### Minor Changes

- [`815de5e445bad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/815de5e445bad) -
  Add the `@atlaskit/platform/no-inline-images` rule. It reports images inlined into source as an
  image `data:` URI, in both string and template literals, including inside a CSS `url(...)` string
  and as a JSX attribute value. Non-image `data:` URIs are not reported, and neither is SVG in any
  other form — shipping an icon as a JSX element or as an SVG markup string is legitimate; only the
  data-URI encoding defeats caching and inflates the bundle. The rule self-skips non-shipping code
  (tests, mocks, fixtures, examples, stories, VR entry points) and codegen artifacts, which cannot
  carry a disable comment without invalidating their signature.

### Patch Changes

- Updated dependencies

## 4.4.8

### Patch Changes

- [`10a65c0011171`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10a65c0011171) -
  Require package `*.docs.tsx` files to default-export a `StructuredContentSource`-typed constant.

## 4.4.7

### Patch Changes

- Updated dependencies

## 4.4.6

### Patch Changes

- Updated dependencies

## 4.4.5

### Patch Changes

- [`c4bdf98d5a6c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4bdf98d5a6c2) -
  Reject Node built-ins in structured content by default
- Updated dependencies

## 4.4.4

### Patch Changes

- [`98d68443fc958`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98d68443fc958) -
  Handle TypeScript satisfies and assertion wrappers without rejecting safe inline style values or
  imported type references. Update the Platform ESLint plugin's Compiled ESLint dependency to
  ^0.20.2 to fix shorthand-property sorting crashes on inline satisfies expressions.
- Updated dependencies

## 4.4.3

### Patch Changes

- Updated dependencies

## 4.4.2

### Patch Changes

- [`3b78768eefc81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b78768eefc81) -
  Only enforce specific entry-point imports for Volt packages after their consumers have been
  migrated in Stage 2.
- Updated dependencies

## 4.4.1

### Patch Changes

- Updated dependencies

## 4.4.0

### Minor Changes

- [`213dfa8ef5b57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/213dfa8ef5b57) -
  Add an opt-in migratePendingConsumers option for scoped consumer codemods while preserving normal
  lint behavior for Stage 1 packages.

### Patch Changes

- Updated dependencies

## 4.3.0

### Minor Changes

- [`18a2f04aa88ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18a2f04aa88ec) -
  Add `ensure-product-collection-name-prefix`, an optionless rule requiring packages inside
  `packages/product-collection` to be named with the `@atlassian/product-collection__` prefix.
  Enable it with `'@atlaskit/platform/ensure-product-collection-name-prefix': 'error'`.

### Patch Changes

- Updated dependencies

## 4.2.0

### Minor Changes

- [`8b652a46c3ead`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b652a46c3ead) -
  Add `ensure-static-structured-content`, an optionless rule requiring `*.docs.tsx` default exports
  to be composed from statically declared const objects and arrays. Enable it with
  `'@atlaskit/platform/ensure-static-structured-content': 'error'`.

## 4.1.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 4.0.0

### Major Changes

- [`6836f34d90b0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6836f34d90b0e) -
  Default `preferImportedPackageSubpath` to `true` on `@atlaskit/platform/no-barrel-entry-imports`
  and `@atlaskit/platform/no-barrel-entry-jest-mock`.

  Configs that omit the option now keep consumers on the imported package's bridge subpath (or leave
  the import/mock unchanged when no bridge exists) instead of rewriting to the dependency package.

  **Migration:** pass `{ preferImportedPackageSubpath: false }` to restore the previous
  rewrite-to-dependency behaviour.

## 3.5.0

### Minor Changes

- [`74954113d3c2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74954113d3c2d) -
  Add a Native Embeds-owned lint rule preventing new packages from copying its private bridge query
  parameter protocol, and enable it through the Platform ESLint configuration.

### Patch Changes

- Updated dependencies

## 3.4.2

### Patch Changes

- Updated dependencies

## 3.4.1

### Patch Changes

- [`b1cf9e336f0f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1cf9e336f0f0) -
  Migrate consumers of @atlaskit/atlassian-context from barrel imports to direct subpath imports,
  and remove the deprecated `./domain-lookup`, `./generalized-domain-lookup`, and `./perimeter`
  entry-point exports (all symbols remain available via their per-export subpaths).

  Also extends the `no-restricted-fedramp-imports` ESLint rule to cover the new
  `@atlaskit/atlassian-context/is-fedramp` and `@atlaskit/atlassian-context/is-isolated-cloud`
  subpaths, so the FedRamp/IsolatedCloud deprecation guardrail keeps firing after the migration.

- Updated dependencies

## 3.4.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [`ee831ea250a74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee831ea250a74) -
  Adds new `no-direct-web-storage-usage` rule that disallows direct `window.localStorage` /
  `window.sessionStorage` usage, supporting the CSM EG CM-04 compliance work. The rule fires on
  every linted source file (test and example files are skipped). It is registered by
  `@atlaskit/eslint-plugin-platform` but intentionally left out of the shared `recommended` /
  `recommended/flat` / Jira preset configs, and is enabled at severity `'error'` only for the
  platform product via `platform/eslint.config.cjs`. Use `AtlBrowserStorageLocal` /
  `AtlBrowserStorageSession` from `@atlassian/browser-storage-controls` instead.

## 3.2.0

### Minor Changes

- [`14f03d61ed044`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14f03d61ed044) -
  Created new rule `@atlaskit/platform/no-internal-dependencies-in-public-packages` which ensures
  that internal dependencies are not used in public packages

## 3.1.2

### Patch Changes

- [`0af52c9020b98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0af52c9020b98) -
  Add `expand-motion-shorthand` rule to `@atlaskit/eslint-plugin-design-system` so it is documented
  on the design system website. Expands `transition` and `animation` CSS shorthand properties into
  their individual sub-properties so values can be replaced with motion tokens.

  Deprecate the `compiled/expand-motion-shorthand` rule in `@atlaskit/eslint-plugin-platform` in
  favour of `@atlaskit/design-system/expand-motion-shorthand`.

- Updated dependencies

## 3.1.1

### Patch Changes

- [`b268bb62fa803`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b268bb62fa803) -
  Update ownership metadata for Loop Experiences reviewer routing.

## 3.1.0

### Minor Changes

- [`2795e10c04333`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2795e10c04333) -
  `no-module-level-eval` now flags module-level `FeatureGates.checkGate` and
  `FeatureGates.getExperimentValue` calls imported from `@atlaskit/feature-gate-js-client`.
  Evaluating these statsig client APIs at module load time can spam logs in tests and cause
  production incidents, so they must be called inside a function/component body.

## 3.0.4

### Patch Changes

- [`c1ed4b4f82735`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1ed4b4f82735) -
  Tighten barrel-file linting and update affected packages.

  The lint rule now catches local re-export patterns that previously looked safe. This changeset
  covers the rule update plus the package import cleanup required by the stricter detection:
  - avoid relative imports through local barrel files
  - avoid Jest mocks that target barrel modules
  - use concrete module paths for skeleton, dialog, no-results, product filter, and AI Mate type
    imports

## 3.0.3

### Patch Changes

- Updated dependencies

## 3.0.2

### Patch Changes

- [`c0033c3fe63b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0033c3fe63b3) -
  Raise AI Mate double type assertion linting to error for new violations. Keep the current AI Mate
  double assertion baseline explicit with targeted inline ESLint disable comments.

## 3.0.1

### Patch Changes

- [`c6fce4a43355c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6fce4a43355c) -
  Deprecate `compiled/use-motion-token-values` rule. Use `@atlaskit/design-system/use-tokens-motion`
  instead.

## 3.0.0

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

### Minor Changes

- [`db434cbb579d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db434cbb579d2) -
  Add a Platform ESLint rule that warns on double type assertions through `unknown` or `any` in AI
  Mate production code.

### Patch Changes

- Updated dependencies

## 2.11.1

### Patch Changes

- [`a4f97c853dccf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4f97c853dccf) -
  Extend `no-module-level-eval` lint rule to cover editor experiment APIs (`expValEquals`, `expVal`,
  `editorExperiment`, `expValEqualsNoExposure`) imported from `@atlaskit/tmp-editor-statsig`
  subpaths. Module-level evaluation of these functions causes flakiness because experiment values
  may not be resolved yet at import time.

  Fix existing violations in `editor-plugin-block-controls` (`global-styles.tsx`) and
  `editor-plugin-table` (`ContextualMenu.tsx`) by converting module-level experiment evaluations to
  lazy function calls.

  Clean up fully-launched experiment `platform_editor_unify_native_dnd_selectors` — replace
  conditional selector logic with the winning `dragHandlerAnchorSelectorWithTaskExclusion` value and
  remove the experiment from `experiments-config.ts`.

## 2.11.0

### Minor Changes

- [`6118ee73944d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6118ee73944d2) -
  Adds new `no-direct-web-storage-usage` rule that disallows direct `window.localStorage` /
  `window.sessionStorage` usage in CSM (Customer Service Management) packages, supporting the CSM EG
  CM-04 compliance work. The rule is **team-scoped** — it only fires when the nearest
  `package.json`'s `atlassian.team` value is one of `Boysenberry`, `Dropbears`, `CSM AI`, or
  `CSM AI Exp` (together covering ~196 packages across `platform/`, `jira/`, and `help-center/`). It
  is wired into the `commonConfig` shared by the `recommended`, `recommended/flat`, and Jira preset
  configs of `@atlaskit/eslint-plugin-platform` at severity `'warn'`, mirroring the analogous
  `no-direct-document-usage` rule. Use `AtlBrowserStorageLocal` / `AtlBrowserStorageSession` from
  `@atlassian/browser-storage-controls` instead.

## 2.10.7

### Patch Changes

- [`f1a0e418f9f72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1a0e418f9f72) -
  Fix `no-barrel-entry-imports` and `no-relative-barrel-file-imports` autofixes emitting invalid
  TypeScript when a type-only import resolves to both a default export and a named export from the
  same subpath. Previously the rules produced `import type Default, { Named } from '...';` which TS
  rejects with TS1363. The default is now rebound as `{ default as <local> }` so the resulting
  type-only import is legal.

## 2.10.6

### Patch Changes

- [`e5fbe8f03cdbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5fbe8f03cdbf) -
  Fix `no-barrel-entry-imports` and `no-barrel-entry-jest-mock` rules under
  `preferImportedPackageSubpath`: when a barrel bridge subpath re-exports a cross-package symbol
  whose deepest source is a `default` export (e.g. `export { panelPlugin } from '@pkg/dep'` where
  `@pkg/dep` does `export { default as panelPlugin } from './panelPlugin'`), the autofix no longer
  carries the deep `originalName: 'default'` across the bridge and corrupts the consumer's named
  import into a default import. Also short-circuit when the bridge resolves back to the exact
  subpath already in use so the rule no longer rewrites an already-optimal import in place.

## 2.10.5

### Patch Changes

- [`2ba922a9037cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ba922a9037cc) -
  Fix `no-barrel-entry-imports` autofix silently dropping an aliased default re-export when the file
  already imports the same subpath default under a different local name. The aliased binding is now
  preserved by emitting it as `{ default as <alias> }` on the merged subpath import statement.

## 2.10.4

### Patch Changes

- [`c2aa6b2ec9080`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2aa6b2ec9080) -
  adds eslint isGCP rule
- Updated dependencies

## 2.10.3

### Patch Changes

- [`7affa87ae5857`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7affa87ae5857) -
  Add ESLint v9/v10 RuleContext compatibility for platform ESLint packages consumed by Jira.
- Updated dependencies

## 2.10.2

### Patch Changes

- [`7925fe6968153`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7925fe6968153) -
  Add `@adminhub/feature-gating` and `@adminhub/feature-experimenting` to the shared
  `FEATURE_API_IMPORT_SOURCES` constant consumed by `isAPIimport()`.

  This extends every `feature-gating/*` lint rule that resolves call sites via the import-tracking
  helper to Admin Hub usages of `fg()`, `expVal()`, `expValEquals()`, `UNSAFE_noExposureExp()` and
  related functions imported from `@adminhub/feature-gating` / `@adminhub/feature-experimenting`.
  Affected rules include (non-exhaustive):
  - `no-preconditioning`
  - `inline-usage`
  - `prefer-fg`
  - `no-alias`
  - `valid-gate-name`
  - `no-module-level-eval`
  - `static-feature-flags`
  - `use-recommended-utils`

  Any future rule that uses `isAPIimport()` will automatically apply to Admin Hub call sites without
  further changes.

## 2.10.1

### Patch Changes

- [`503354c8d7fd7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/503354c8d7fd7) -
  add `use-motion-token-values` and `expand-motion-shorthand` eslint rules to the plugin without
  enabling them in the recommended config. the `use-motion-token-values` rule is suggestion-only (no
  autofix) — values with an exact token match offer an IDE quick-fix suggestion, and values with no
  exact match warn without any fix.

## 2.10.0

### Minor Changes

- [`ed426d1a0955c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed426d1a0955c) -
  Add `one-value-export-per-file` ESLint rule for reporting files with multiple local value exports.

## 2.9.3

### Patch Changes

- [`a1196120ab924`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1196120ab924) -
  Add `use-motion-token-values` and `expand-motion-shorthand` lint rules to enforce motion token
  usage.

## 2.9.2

### Patch Changes

- [`48fa19b8ba41a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48fa19b8ba41a) -
  Add `no-xcss-in-cx` ESLint rule to prevent `xcss()` from `@atlaskit/primitives` being called
  inline inside `cx()` in an `xcss` prop. Calling `xcss()` inline produces a StyleRule opaque object
  rather than a Compiled atomic class string, which causes runtime errors. The rule is import-aware
  and recurses into logical (`&&`) and conditional (`?:`) expressions.

## 2.9.1

### Patch Changes

- [`5fed54075f1b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5fed54075f1b8) -
  add eslint rule for restricting isFedramp and isIsolatedCloud imports

## 2.9.0

### Minor Changes

- [`50be0b9fcf83d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50be0b9fcf83d) -
  Added new ESLint rule `ensure-use-sync-external-store-server-snapshot` that enforces all
  `useSyncExternalStore` calls include the third argument (`getServerSnapshot`) for SSR
  compatibility. The rule is enabled as an error in all platform, jira, and confluence configs.

## 2.8.0

### Minor Changes

- [`390e72480c2f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/390e72480c2f2) -
  Updated references to de-barreling eslint rules to point to new @atlaskit/platform rule prefix.

## 2.7.2

### Patch Changes

- [`e64156876a79c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e64156876a79c) -
  Update documentation from Stash to Bitbucket

## 2.7.1

### Patch Changes

- [`098cfbb01dc36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/098cfbb01dc36) -
  Add missing npmignore files to remove unnecessary files from published package

## 2.7.0

### Minor Changes

- [#157255](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157255)
  [`334db48ef3650`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/334db48ef3650) -
  Linting rule to forbid use of non standard setImediate

## 2.6.0

### Minor Changes

- [#168806](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168806)
  [`e4f94f422b9f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4f94f422b9f1) -
  New linting rule to prevent direct "document" usage. This prevents failed tests when document is
  not defined in the testing environment

## 2.5.0

### Minor Changes

- [#127293](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127293)
  [`3ee2e5b640591`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ee2e5b640591) -
  Created new rule `@atlaskit/platform/ensure-no-private-dependencies` which ensures that private
  dependencies are not used in published packages

## 2.4.2

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 2.4.1

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [#113173](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113173)
  [`46aad36c62f2f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/46aad36c62f2f) -
  Cuts a new changeset to land ESLint v9 changes to NPM fully (shipped internally Feb 5th:
  https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/109855)

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#108485](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108485)
  [`0c642edaebbbb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c642edaebbbb) -
  AFB-822 Modifying expand-spacing-shorthand ESLint rule to not throw error for non-token
  expressions in template strings

## 2.2.1

### Patch Changes

- [#103444](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103444)
  [`5d5006fe81146`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d5006fe81146) -
  AFB-822 Refactor ESLint rule and added an extra case for when ESLint rule should throw error but
  not provide a fix

## 2.2.0

### Minor Changes

- [#103661](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103661)
  [`976a915b13fc2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/976a915b13fc2) -
  add flat config support

## 2.1.2

### Patch Changes

- [#102248](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102248)
  [`05acb13c43541`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/05acb13c43541) -
  AFB-825 Fixing edge case of expand-spacing-shorthand rule

## 2.1.1

### Patch Changes

- [#101753](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101753)
  [`ab8a4d93399e8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab8a4d93399e8) -
  AFB-822 Turn of expand-spacing-shorthand rule until all of Jira and Platform rollout is complete

## 2.1.0

### Minor Changes

- [#98759](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98759)
  [`e6f89962ceaba`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e6f89962ceaba) -
  ESLint rule for expand-spacing-shorthand (i.e. padding and margin)

## 2.0.2

### Patch Changes

- [#182128](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/182128)
  [`c00cde6230838`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c00cde6230838) -
  fix v9 support regression
- Updated dependencies

## 2.0.1

### Patch Changes

- [`2034d96c50c40`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2034d96c50c40) -
  fixed backwards compatibility with older versions of eslint

## 2.0.0

### Major Changes

- [#176646](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176646)
  [`9612cd921a885`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9612cd921a885) -
  ESlint rule for expand background shorthand with color token

## 1.1.0

### Minor Changes

- [#176809](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176809)
  [`ec53bfbf3e476`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ec53bfbf3e476) -
  support eslint v9

### Patch Changes

- [#176809](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176809)
  [`d03658b0cfd2e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d03658b0cfd2e) -
  remove compiled plugin from peer dependencies

## 1.0.0

### Major Changes

- [#168864](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168864)
  [`49e4510bd86d3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49e4510bd86d3) -
  update eslint rule 'expand-border-properties' from warn to error

## 0.14.0

### Minor Changes

- [#173404](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/173404)
  [`7818ef3312ccd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7818ef3312ccd) -
  Eslint rule for expand-background-shorthand with token

## 0.13.1

### Patch Changes

- [#171997](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171997)
  [`4a7b02da0e9f0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4a7b02da0e9f0) -
  Added missing dependency

## 0.13.0

### Minor Changes

- [#169492](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169492)
  [`31cbda90535ea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/31cbda90535ea) -
  New eslint rule to expand css shorthand property 'border' into 'borderWidth',
  'borderStyle','borderColor'

## 0.12.0

### Minor Changes

- [#157394](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157394)
  [`aba8228458905`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aba8228458905) -
  Renamed `ensure-valid-yarn-protocol-usage` to `ensure-valid-plaform-yarn-protocol-usage`

## 0.11.0

### Minor Changes

- [#157006](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157006)
  [`cfd78f9ae1e67`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cfd78f9ae1e67) -
  Renamed `ensure-valid-workspace-protocol-usage` to `ensure-valid-yarn-protocol-usage` and updated
  the rule to error if the root custom yarn protocol is used in any platform package.

## 0.10.1

### Patch Changes

- [#156370](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156370)
  [`b8def46d59747`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b8def46d59747) -
  Improved error message in ensure-valid-workspace-protocol-usage rule to provide information about
  how to resolve the error.

## 0.10.0

### Minor Changes

- [#151601](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151601)
  [`d619298dc0279`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d619298dc0279) -
  Adds `use-entrypoints-in-examples` rule which prevents the use of relative imports from `src` in
  examples. Instead they should use public entrypoints to ensure they reflect public API.

## 0.9.0

### Minor Changes

- [#146603](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146603)
  [`73a0361be46a2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73a0361be46a2) -
  Created new rule `@atlaskit/platform/ensure-valid-bin-values` which validates bin values in
  package.json files are valid point to files, not directories.

## 0.8.0

### Minor Changes

- [#143784](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143784)
  [`dd1180ff23e22`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dd1180ff23e22) -
  Created new rule `@atlaskit/platform/ensure-valid-workspace-protocol-usage` which validates the
  yarn workspace protocol is only used in private packages.

## 0.7.5

### Patch Changes

- [#131612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131612)
  [`898640d108441`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/898640d108441) -
  Add other nav4 functions to the lint rule for no-module-level-eval-nav4

## 0.7.4

### Patch Changes

- [#141306](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141306)
  [`afce5e7baf293`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/afce5e7baf293) -
  Addition of feature-flags/no-module-level-eval-nav4 eslint rule

## 0.7.3

### Patch Changes

- [#122050](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122050)
  [`db22dc84c34c3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db22dc84c34c3) -
  Moves away from the use of ts-node to esbuild-register for local consumption

## 0.7.2

### Patch Changes

- [#116772](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116772)
  [`46167815c5528`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/46167815c5528) -
  Update feature flag prefix rule to be warn and recommend prefix only for deprecated launch darkly
  flags.

## 0.7.1

### Patch Changes

- [#116062](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116062)
  [`c965047f03c61`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c965047f03c61) -
  Update rule docs link.

## 0.7.0

### Minor Changes

- [#115707](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115707)
  [`a5cce078e311b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a5cce078e311b) -
  Add new feature flag rules and add them to the recommended preset as error violations.

## 0.6.2

### Patch Changes

- [#104090](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104090)
  [`3f7cadbe8c81`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f7cadbe8c81) -
  Fixed an issue with the package.json processor in FlatConfig

## 0.6.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 0.6.0

### Minor Changes

- [#82550](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82550)
  [`f0948af9e586`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f0948af9e586) -
  Allow typescript upgrade to 5.x

## 0.5.0

### Minor Changes

- [#81166](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81166)
  [`a249a1bd29a6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a249a1bd29a6) -
  Upgrade ESLint to version 8

## 0.4.1

### Patch Changes

- [#78702](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78702)
  [`6b76dabb8255`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b76dabb8255) -
  Add rule to check for invalid flag usages in exports

## 0.4.0

### Minor Changes

- [#43563](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43563)
  [`51f9f6e2f10`](https://bitbucket.org/atlassian/atlassian-frontend/commits/51f9f6e2f10) - Add
  @types/react v18.2 to critical deps whitelist

## 0.3.0

### Minor Changes

- [#41190](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41190)
  [`a5047d254d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a5047d254d4) - Add
  no-duplicate-dependencies rule and enable package-json-processor autofix

## 0.2.6

### Patch Changes

- [#39249](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39249)
  [`7efeb93141c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7efeb93141c) - Add a
  rule to ensure critical packages are resolved to the correct versions

## 0.2.5

### Patch Changes

- [#39049](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39049)
  [`e5f52093b2a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e5f52093b2a) - Add a
  rule to ensure that publish config is correct for packages

## 0.2.4

### Patch Changes

- [#38261](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38261)
  [`eb64cbdd681`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb64cbdd681) - Add a
  new rule to verify that the atlassian team is defined if the relevant section exists in the
  package.json

## 0.2.3

### Patch Changes

- [#33879](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33879)
  [`0bf64fb3dd0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0bf64fb3dd0) - Update
  to support unary expressions like negation

## 0.2.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 0.2.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 0.2.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

## 0.1.8

### Patch Changes

- [#32441](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32441)
  [`cb0e94d2ce4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb0e94d2ce4) - Fix
  prefixes for all flags being checked at any callsite, only the current flag will be checked from
  now on

## 0.1.7

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils

## 0.1.6

### Patch Changes

- [#31962](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31962)
  [`e8a8808f299`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e8a8808f299) - Add a
  new eslint rule that enforces prefixes on platform feature flags. Ignore existing usages.

## 0.1.5

### Patch Changes

- [#31956](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31956)
  [`b47e48ad163`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b47e48ad163) - Adds an
  eslint rule to confirm that storybooks only get passed an object - to ensure that codemods work
  correctly.

## 0.1.4

### Patch Changes

- [#31631](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31631)
  [`971489f4ff4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/971489f4ff4) - Add test
  runner to identified calls that require registration of platform feature flags

## 0.1.3

### Patch Changes

- [#31581](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31581)
  [`7facf919a4e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7facf919a4e) - Remove
  product specific rules and make it so the recommended set is used everywhere instead

## 0.1.2

### Patch Changes

- [#31440](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31440)
  [`166815fbd8f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/166815fbd8f) - Add
  recommended set of flags for use in products

## 0.1.1

### Patch Changes

- [#30710](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30710)
  [`7edd9e8b4b1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7edd9e8b4b1) - Add
  suggestion to change feature flag to the closest matching feature flag using fuzzy search

## 0.1.0

### Minor Changes

- [#30401](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30401)
  [`6339334e3ac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6339334e3ac) - Adds new
  rule to disallow pre/post install scripts in package.json.

## 0.0.7

### Patch Changes

- [#30777](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30777)
  [`0cab60b90c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0cab60b90c3) - Add fix
  to eslint rule on the arguments of nested test runner

## 0.0.6

### Patch Changes

- [#30491](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30491)
  [`99449cce7f5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/99449cce7f5) - Eslint
  rules around test runner arguments and limit on nested test runners

## 0.0.5

### Patch Changes

- [#30484](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30484)
  [`aeb52cac34c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aeb52cac34c) - Split
  feature flag registration rule into two to more easily use it in products

## 0.0.4

### Patch Changes

- [#30432](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30432)
  [`cd5b194f403`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd5b194f403) - Add
  check to ensure that there is only one feature flag call per expression

## 0.0.3

### Patch Changes

- [#30320](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30320)
  [`11706c3e7c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/11706c3e7c5) - Publish
  platform eslint rules to npm to be consumed in other products

## 0.0.2

### Patch Changes

- [#28303](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28303)
  [`85dc0230439`](https://bitbucket.org/atlassian/atlassian-frontend/commits/85dc0230439) - Add
  eslint rule to allow for platform feature flag usage
