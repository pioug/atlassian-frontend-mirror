# @atlassian/a2ui-catalog

## 2.14.0

### Minor Changes

- [`d59517bf0bb5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d59517bf0bb5e) -
  Render semantic v0.9 lists with space for markers and expose inline-start padding on Box and font
  weight and foreground color on Text.

## 2.13.1

### Patch Changes

- [`3be6647020c39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3be6647020c39) -
  Publish only the `catalog.json` files from `catalogs/`. The `compass.yml` that sat next to the
  Forge catalog no longer ships in the package.

## 2.13.0

### Minor Changes

- [`b04786266b049`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b04786266b049) -
  Add `Icon` to the ADS v0.9 catalog (and so the Agentic Jira catalog). It renders an
  `@atlaskit/icon/core` icon by `name`, with optional `label`, `size` (`small` or `medium`) and
  `testId`. `label` is the only way to name an icon: Icon's published schema leaves out the shared
  `accessibility` envelope. The renderer loads each icon in its own chunk through
  `@atlaskit/icon-loader` and shows an icon-sized placeholder meanwhile. The catalog's `name` enum
  leaves out deprecated icons, but deprecated names still render. Icon Lab icons are not offered. An
  unknown `name` renders nothing. Icons use the default ADS colour; `color` is not offered yet.

  The adapter is registered in both ADS adapter sets, whatever `platform_labs_a2ui_form_validation`
  is, so an `Icon` never shows the engine's "Unknown component" error. It is behind the
  `platform-labs-a2ui-icon` feature gate: while that is off, every `Icon` renders nothing and no
  icon chunk is loaded. The catalog schema and `catalog.json` are not gated.

### Patch Changes

- [`e1da8d91a3d79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1da8d91a3d79) -
  Update to agentic forge components

## 2.12.0

### Minor Changes

- [`c4bcd6800d0ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4bcd6800d0ba) -
  Add `Image` (`url`, `description`, `variant`) to the ADS v0.9 catalog, following the A2UI basic
  catalog. `url` and `description` accept a literal string or a `{ path }` data binding. `icon` and
  `avatar` render at 16px beside text in a `Row`, and `avatar` is round. The renderer registers
  `ImageAdapter` behind `platform_labs_a2ui_image`; a non-http(s) URL or an image that fails to load
  renders nothing.

## 2.11.0

### Minor Changes

- [`5a45613270fe1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a45613270fe1) -
  Update forge catalog components

## 2.10.0

### Minor Changes

- [`9b50cc8f48d65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b50cc8f48d65) -
  Add Box with bounded ADS styling tokens and semantic Lozenge support to the ADS A2UI catalog. Both
  form-validation cohorts can render these components; deploy the renderer before producers emit
  them.

## 2.9.1

### Patch Changes

- [`010d742daa488`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/010d742daa488) -
  internal forge agentic catalog changes

## 2.9.0

### Minor Changes

- [`392d1b658005a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/392d1b658005a) -
  Add a declarative A2UI v0.9 Modal to ADS and Agentic Jira behind
  `jira_ai_repo_selection_save_defaults`. The modal supports a title and optional footer. Open it by
  calling `openModal` with a `modalId` from a component action.

## 2.8.0

### Minor Changes

- [`1bfd5257e5a50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bfd5257e5a50) -
  Update the internal Agentic Forge catalog components

## 2.7.1

### Patch Changes

- [`e4a8b75dfc06b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4a8b75dfc06b) -
  Bound the strings, arrays, numbers and open objects that the Agentic Forge catalog declares.
  Untyped payloads (chart rows, event `context` values) stay open. Event names must be identifiers
  (letters, digits and underscore, starting with a letter, up to 128 characters), and option values
  cannot contain whitespace. Event `context` stays open but has a property cap. The Forge catalog
  admission test now fails when a new or changed prop has no limit, an event name has no strict
  pattern, or an event sits inside a list item or a map value. This changes the v1 Forge catalog in
  place. `ConfirmationPanel` takes `confirmLabel` and `onConfirm` and an optional `cancelLabel` and
  `onCancel` instead of an `actions` list. Its actions reuse the shared action schema, which accepts
  an event or a function call.

## 2.7.0

### Minor Changes

- [`ac055d28d08fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac055d28d08fd) -
  A2UI v0.9 building blocks for a repository selection form, behind
  `platform_labs_a2ui_form_validation`. With the gate off, `createADSCatalog` and
  `createAgenticJiraCatalog` register the previous adapters and no new component, so existing
  surfaces render as before. The existing adapter subpaths (e.g. `./v0_9/button-adapter`,
  `./agentic-jira-v0_9/repository-picker-adapter`) keep exporting the previous adapters whatever the
  gate; the new ones are reached through the catalogs with the gate on.

  - Form checks: spec `checks` on TextField, CheckBox and Button, and a server-written
    `errorMessage` that fails a field until its value changes. A `validate: "form"` Button reveals
    and focuses the first failing field, waits for pending checks and dispatches once; other Buttons
    are unchanged.
  - `getData`: a catalog function the host resolves (Rovo Chat through convo-ai's
    `POST /rovo/v1/chat/a2ui/data`), batched, deduped and cached; a fetch slower than 20 s resolves
    to `TIMEOUT`. Without a fetcher it returns its `default` and makes no request.
  - Layout: `Collapsible` (`section` / `tile`), collapsible `Card` with a header icon and footer,
    Text `maxLines` / `expandable`, a trailing `spaceBetween` Row child, and `SystemMessage`.
  - Agentic Jira: `ChoicePicker`, `RepositoryLabel` and the `itemsMatch` function. RepositoryPicker
    gains `getData` search and access checks, Suggested / Recents / Space groups, typed and pasted
    URLs, `multiple`, `customUrlCheck` and `supportedHosts`. `itemsMatch` no longer coerces a
    non-string `pattern`.

## 2.6.0

### Minor Changes

- [`79306ac19a2c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79306ac19a2c3) -
  [ux] Add the optional `keepEnabledInHistory` setting so A2UI cards can stay readable in chat
  history. Explicitly disabled cards stay disabled, and card actions remain blocked in history. This
  setting is available behind `jira_ai_repo_selection_save_defaults`.

## 2.5.0

### Minor Changes

- [`38c1c55c24f53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38c1c55c24f53) -
  Replace PieChart with DonutChart, add StackBarChart, replace ResultPanel with OutcomeCard, and
  replace MultipleChoice with ChoiceList in the Agentic Forge catalog. Charts use the Forge UI Kit
  props. OutcomeCard shows a heading, status, and description. ChoiceList shows numbered option
  buttons in the same card. ConfirmationPanel shows a heading, description, and action buttons in
  the same card.

## 2.4.0

### Minor Changes

- [`c8de284b081ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8de284b081ae) -
  Add BarChart, LineChart, and PieChart to the Agentic Forge catalog. They use the Forge UI Kit
  chart props and show the title, subtitle, and caption on the surrounding card.

## 2.3.1

### Patch Changes

- [`00e87b918181c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00e87b918181c) -
  Minor modification to internal Forge catalog components.

## 2.3.0

### Minor Changes

- [`5f70ea03bb1e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f70ea03bb1e1) -
  Add test component to internally used forge catalog

## 2.2.0

### Minor Changes

- [`1e5fc8054787e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e5fc8054787e) -
  Publish the Agentic Forge v0.9 catalog at catalogs/agentic-forge-v0_9-v1/catalog.json so external
  agents can load ResultPanel schemas and instructions for com.atlassian.agentic-forge/v0_9/v1. The
  catalog is included in the npm package and omitted from the public Atlaskit documentation.

## 2.1.0

### Minor Changes

- [`197d0be200da9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/197d0be200da9) -
  Add an Agentic Forge v0.9 ResultPanel. It shows a completed result from a title and a summary,
  keeps line breaks in the summary, and has no actions. The catalog id is
  com.atlassian.agentic-forge/v0_9/v1.

## 2.0.0

### Major Changes

- [`ec57cc84535db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec57cc84535db) -
  Rename `@atlassian/a2ui-catalog` to the public npm package `@atlaskit/a2ui-catalog` and update the
  renderer to consume the new package. Replace the old dependency and import prefix with
  `@atlaskit/a2ui-catalog`; existing API subpaths and wire catalog IDs remain unchanged.

  Expose the prebuilt ADS and Agentic Jira catalog JSON under `catalogs/<slug>/catalog.json` so
  external agent services can load versioned schemas and instructions without copying website
  content or running schema generation. Add external integration guidance covering model context,
  A2UI message output, host compatibility, validation, and user actions. The package now meets the
  production Atlaskit website's public-package scope filter.

## 1.5.0

### Minor Changes

- [`642eddc358bbc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/642eddc358bbc) -
  Publish a standalone `catalog.json` for every A2UI catalog (`catalogs/ads-v0_9/catalog.json`,
  `catalogs/agentic-jira-v0_9-v1/catalog.json`) so third-party agents can author surfaces against
  them. The files are generated from the Zod schemas via `@a2ui/web_core`'s inline-catalog
  conversion, bundle the A2UI common types under `$defs`, and are kept in sync by a drift test.

  New entry points:

  - `@atlassian/a2ui-catalog/catalog-json` — `buildCatalogJson()`, `CATALOG_DEFINITIONS`, and
    related types.
  - `@atlassian/a2ui-catalog/v0_9/catalog-component-apis` — `ADS_CATALOG_COMPONENT_APIS`.
  - `@atlassian/a2ui-catalog/agentic-jira-v0_9/catalog-component-apis` —
    `AGENTIC_JIRA_CATALOG_COMPONENT_APIS`.

  Adds a runtime dependency on `zod-to-json-schema`.

## 1.4.1

### Patch Changes

- [`f519a7f4f803a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f519a7f4f803a) -
  Internal changes as part of package refactor

## 1.4.0

### Minor Changes

- [`aeb49febdb108`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aeb49febdb108) -
  Add CodeDiff line feedback support for the `jira_ai_rendering_a2ui` rollout, including
  selected-line feedback payloads and renderer affordances for sending selected diff context back to
  the host.

## 1.3.0

### Minor Changes

- [`e79f337d6a8cba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e79f337d6a8cba) -
  Add the gated A2UI CodeDiff schema and renderer for reviewing agent-authored code changes.

## 1.2.1

### Patch Changes

- [`b98bf9602b70d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b98bf9602b70d) -
  Improve generated Platform Labs package documentation

## 1.2.0

### Minor Changes

- [`3501db6bf76f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3501db6bf76f5) -
  Several v0.9 A2UI fixes for the Rovo surface flow:
  - `A2uiSurfaceAdapterRovo` now renders the most recently created surface when `deleteSurface` is
    present and correctly uses new A2UI data
  - Fix the `Column`, `Row`, `Form`, `FormSection`, and `FormFooter` which were running into errors
    when rendering child elements (problem in the `.map`)
  - Make `Text.text` schema now accepts a `{ path }` as previously it rendered `[Object object]` for
    some text

## 1.1.0

### Minor Changes

- [`c4559d7bc329a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4559d7bc329a) -
  Add the Agentic Jira v0.9 catalog (com.atlassian.agentic-jira/v0_9/v1) — a superset of the ADS
  base catalog: every ADS base adapter plus the MultipleChoiceQuestions, RepositoryPicker, and
  ToolApproval composites, with createAgenticJiraCatalog() and interactive playgrounds

## 1.0.0

### Major Changes

- [`6b8a8d9325973`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b8a8d9325973) -
  Publish the A2UI v0.9 packages to the internal registry and restructure their public API.
  - Removed `"private": true` so both packages publish to the internal registry.
  - Replaced the barrel entrypoints with granular, per-file `exports` subpaths backed by
    `src/entry-points/*` shims (mirroring the `@atlaskit/select` pattern), e.g.
    `@atlassian/a2ui-catalog/v0_9/apis`, `@atlassian/a2ui-catalog/v0_9/catalog-id`,
    `@atlassian/a2ui-renderer-next/v0_9/button-adapter`,
    `@atlassian/a2ui-renderer-next/v0_9/surface`.

  BREAKING: the aggregated `@atlassian/a2ui-catalog/v0_9` and `@atlassian/a2ui-renderer-next/v0_9`
  barrel entrypoints have been removed. Import from the specific per-file subpath instead.

## 0.2.0

### Minor Changes

- [`4970442b709e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4970442b709e5) -
  Add the A2UI platform-labs packages: `a2ui-catalog` (component catalog + schemas backed by
  `@a2ui/web_core`) and `a2ui-renderer-next` (the A2UI surface renderer and Rovo surface adapter
  built on `@a2ui/react`). Both consume the v0.10 `@a2ui/*` packages via the platform `root:*`
  anchor.
