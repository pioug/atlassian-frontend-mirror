# @atlaskit/a2ui-catalog

Declarative catalog of [A2UI](https://a2ui.org/) **v0.9** components mapped
to Atlassian Design System packages. Pure data — no React, no runtime.

Consumed by:

- `@atlassian/a2ui-renderer-next` — to bind A2UI props to ADS components.
- A2UI Composer — to validate authored documents.
- MCP / Skills codegen — to surface the catalog to 3P agents (GitHub Copilot,
  Claude, etc.).

## Use a catalog in an external agent

Install this public package in the service that calls your model. Pin the resolved npm version
and commit your lockfile so catalog updates are reviewed alongside the host's supported version:

```sh
npm install --save-exact @atlaskit/a2ui-catalog
```

Load a prebuilt catalog; no React or schema-generation step is needed. For a Node.js CommonJS
agent service:

```js
const catalog = require('@atlaskit/a2ui-catalog/catalogs/ads-v0_9/catalog.json');

const systemPrompt = [
  'Produce A2UI v0.9 JSON messages, without Markdown, HTML, or React code.',
  'Use only the catalog and actions supported by this host.',
  catalog.instructions,
  JSON.stringify(catalog),
].join('\n\n');

// Pass systemPrompt to your model API as system/developer instructions.
// Supply the user's request separately; parse and validate the model's response.
```

For an ESM Node.js service, use `createRequire` from `node:module` with
`const require = createRequire(import.meta.url)` before the same `require(...)` call.
Other languages can read the JSON files from the installed package or from a versioned copy
produced by your build. An LLM cannot load an npm package by name: your integration must actually
provide the catalog content through its prompt, a schema-aware tool, or a resource the agent can
read. Merely mentioning the package name or catalog ID is insufficient.

Choose the catalog implemented by your host:

- `@atlaskit/a2ui-catalog/catalogs/ads-v0_9/catalog.json` contains the ADS base catalog.
- `@atlaskit/a2ui-catalog/catalogs/agentic-jira-v0_9-v1/catalog.json` extends ADS with CodeDiff,
  MultipleChoiceQuestions, RepositoryPicker, and ToolApproval. Use it only when the host supports
  those components.

### What the agent should emit

Start a surface with the selected document's `catalogId`, then send components using names and
properties from that catalog. For example, these two messages produce a simple text surface:

```json
[
  {
    "version": "v0.9",
    "createSurface": {
      "surfaceId": "answer",
      "catalogId": "com.atlassian.ads/v0_9"
    }
  },
  {
    "version": "v0.9",
    "updateComponents": {
      "surfaceId": "answer",
      "components": [
        { "id": "root", "component": "Text", "text": "Hello from your agent" }
      ]
    }
  }
]
```

The array above illustrates message order; use your host's framing (for example, individual
streamed JSON messages). Keep `surfaceId` consistent, give every component a unique ID, and
include a component named `root`. Child slots reference component IDs. For editable values, use
`{ "path": "/field" }` bindings and initialize them through `updateDataModel`. Return subsequent
component/data updates to the same surface rather than generating HTML.

### Responsibilities of the integration

The catalog describes component schemas and agent instructions; it is not a complete response
schema or a renderer. Validate the A2UI message envelope separately and validate component payloads
against the selected catalog. Keep the complete document available when resolving schema references:
`$ref` values can point into both `$defs` and `components`, so extracting a component schema alone
loses its context. Pass validated messages to a host that registers matching component
implementations. Installing this package does not install the internal Atlassian renderer or add
components to another renderer automatically.

Have the host declare which catalog IDs and version it supports; choose a compatible pinned package
version. An npm version and a wire catalog ID are different: changing the npm scope does not change
`com.atlassian.ads/v0_9` or `com.atlassian.agentic-jira/v0_9/v1`. Catalog IDs are identifiers, not
URLs to fetch. Handle user actions in the host, validate and authorize them before executing work,
and return resulting surface/data updates. Client-side functions such as `openUrl` are not currently
included in these JSON documents; do not invent function signatures or assume host support.

Use the website JSON preview for inspection and debugging. Loading the npm asset is the recommended
production workflow because it keeps schemas and instructions in sync with the version you install.

### Migrate from the internal package

Replace `@atlassian/a2ui-catalog` with `@atlaskit/a2ui-catalog` in your package manifest and imports,
keeping the existing subpath (for example, `/v0_9/schemas`). Remove the old dependency and refresh
your lockfile. Wire IDs and component contracts are unchanged.

## Published catalog JSON

Every catalog in `CATALOG_DEFINITIONS` (`src/catalog-json/catalog-definitions.ts`) is published as a
standalone, self-contained JSON Schema (draft 2019-09) document so third-party agents can author
surfaces against it:

| Catalog ID                              | File                                             |
| --------------------------------------- | ------------------------------------------------ |
| `com.atlassian.ads/v0_9`                | `catalogs/ads-v0_9/catalog.json`                 |
| `com.atlassian.agentic-jira/v0_9/v1`    | `catalogs/agentic-jira-v0_9-v1/catalog.json`     |

The files are generated from the Zod schemas with `@a2ui/web_core`'s own inline-catalog
conversion. Common types are bundled under `$defs`, so every `$ref` is local. The catalog
package's Atlaskit documentation shows each public catalog with a JSON preview and copy
button. Catalogs marked `isPrivate` are still published here and omitted from that page.

Each document contains `catalogId`, `instructions` for the agent, `components` (one schema per
component name), and `$defs`. Client-side functions (for example `openUrl`) are not included yet,
because the renderer implements them without convertible schemas.

**Do not edit the files by hand.** After changing a schema or catalog membership, regenerate from
`platform/`:

```sh
afm workspace @atlaskit/a2ui-catalog codegen:catalog-json
```

`src/catalog-json/__tests__/catalog-json.test.ts` fails when the checked-in files are out of date.
When registering or removing a renderer adapter, update the matching
`src/<catalog>/catalog-component-apis.ts` list here before regenerating. Catalog membership is
explicit: keep these lists aligned with the renderer catalogs selected by the host.

To add a catalog, add its component API list and an entry to `CATALOG_DEFINITIONS`, then
regenerate. `@atlaskit/a2ui-catalog/catalog-json` exports `buildCatalogJson()` and
`CATALOG_DEFINITIONS` for tooling that needs the documents programmatically.

### Forge catalog validator

`validateForgeCatalog` in `src/catalog-json/validate-forge-catalog.ts` checks every component of the
generated Forge catalog and reports findings by component and property. It runs on every test run,
so a new or changed prop that breaks a rule fails the build.

- **Syntax:** only JSON Schema keywords the Forge compiler supports (see below). `format`, `oneOf`,
  `not`, `if`/`then`/`else`, `patternProperties`, `exclusiveMinimum`/`exclusiveMaximum`,
  `uniqueItems`, `multipleOf`, `minProperties`, type arrays, `type: "null"`, tuple `items`, a nested
  `allOf`, and a validation keyword next to `anyOf` are all rejected. Patterns must avoid `\s`, `\S`
  (except the literal `^\S*$`), `(?`, `\Q`, `[^]`, `[[`, `[]` and `&&`, and may use `$` only as the
  last character. Keywords the compiler ignores at component level are rejected too.
- **Structure:** literal presentation and initial values, a raw `disabled` and at least one
  supported event for interactive components, events only as named top-level props (never inside a
  list item or map value), and a raw Action union that may keep its `functionCall` branch.
- **Bounds:** every string has `maxLength`, every array `maxItems`, every number a minimum and a
  maximum, and every open object `maxProperties`. An event `name` must have an anchored identifier
  pattern. Untyped payloads such as chart rows are not checked.

It does not validate runtime behavior or app business rules. The author workflow is the package unit
tests (`afm test unit packages/design-system-experimentation/a2ui-catalog`); the rule fixtures and
the real-catalog check live in `src/catalog-json/__tests__/validate-forge-catalog.test.ts`.

**How the Forge compiler reads the catalog.** The Forge compiler in ConvoAI
(`ForgeA2UIComponentCompiler.kt`) is a hand-written walker, not a JSON Schema validator. It reads
each component's `properties` and `required`, resolves local `$ref`s, and builds its own schema for
the props a Forge app may send. That schema always has `additionalProperties: false`, so a prop
removed from this catalog is rejected for apps that still send it, even though the catalog JSON
does not close components. It also fails at startup on any prop-level keyword it does not support,
which is why the syntax rules above mirror its list. This comes from the ConvoAI team (2026-12-17);
nothing in this repository verifies it. A follow-up should emit closed components in the catalog so
the JSON states the same rule.

### Forge catalog compatibility

A catalog change must not break messages and apps that already depend on it.
`src/catalog-json/__tests__/forge-catalog-compat.test.ts` compares each Forge catalog with its
previous merged version, which is the catalog at the merge-base with `origin/master`. It resolves `$ref`s on both sides, so a
change to a shared definition, or to an `anyOf` option that another prop points at by index, is
reported on every prop it reaches.

- **Breaks:** a removed or renamed component, prop or nested prop; a narrowed type; an optional prop
  that becomes required, or a new required prop; a removed enum or `const` value; a `const` added or
  removed; a dropped `anyOf` option; a tightened limit (`minLength`, `minItems` and `minimum` raised,
  `maxLength`, `maxItems`, `maximum` and `maxProperties` lowered, or a limit added where there was
  none); a pattern added or changed; an object that stops accepting extra keys; a prop newly declared on an object that accepted any extra key (old messages could already send it with any value); a changed
  `catalogId`; or a catalog that was removed or renamed.
- **Allowed:** a new component, a new optional prop, a new enum value, a looser limit, a removed
  pattern or keyword, and edits to `description`, `title` and `default`.

To make a break on purpose, add a new catalog version (`…-v2`, with its own `catalogId`) and leave
the old one as it is; see `src/agentic-forge-v0_9/catalog-id.ts`.

The check skips locally when `origin/master` is not available (run `git fetch origin master`), and
fails in CI so it cannot pass without comparing anything. Known gaps: it does not cover what the
renderer adapters do with a prop or the catalog `instructions` text; a new enum value or component
can still reach a host that has not been updated; an `anyOf` option rewritten as several covering
options is reported although it is equivalent; and a pull request that only edits a catalog JSON file
does not select these tests on non-merge-queue builds, because nothing imports it (merge-queue builds
run every test).

## Shipped specs (v0.9)

| Component | ADS mapping |
|-----------|-------------|
| `Button` | `@atlaskit/button` (new) |
| `Text` | `@atlaskit/primitives` Text + `@atlaskit/heading` |
| `Icon` | `@atlaskit/icon/core` (names from `@atlaskit/icon/core-icon-names`, which leaves out deprecated icons) |
| `Box` | `@atlaskit/primitives` Box with allowlisted background, padding and radius tokens |
| `Lozenge` | `@atlaskit/lozenge/new/lozenge` with a short label and semantic appearance |
| `Row` | `@atlaskit/primitives` Inline |
| `Column` | `@atlaskit/primitives` Stack |
| `CheckBox` | `@atlaskit/checkbox` (single + group via `group[]`) |
| `Card` | `@atlaskit/card` |
| `TextField` | `@atlaskit/textfield` / `@atlaskit/textarea` (via `variant: longText`) |
| `MultipleChoice` | `@atlaskit/radio-group` / `@atlaskit/dropdown-menu` (via `style: action`) |
| `Form` | `@atlaskit/form` Form |
| `Field` | `@atlaskit/form` Field |
| `FormSection` | `@atlaskit/form` FormSection |
| `FormHeader` | `@atlaskit/form` FormHeader |
| `FormFooter` | `@atlaskit/form` FormFooter |
| `SystemMessage` | `@atlaskit/primitives` status pill with `@atlaskit/icon` check / cross |
| `Image` | `@atlaskit/primitives` Box as `<img>`; `icon` / `avatar` variants render 16px inline |

See [`ADS_CATALOG_COMPONENT_APIS`](./src/v0_9/catalog-component-apis.ts) for current ADS catalog membership and
[the component schemas](./src/v0_9/schemas.ts) for supported props.

## Spec fidelity

The component prop types and Zod schemas in this package mirror the
on-the-wire shapes defined by the v0.9 spec. They are intentionally NOT a
superset — Atlassian-specific styling knobs live in renderer adapters, not
here. No prop is added to a schema unless it exists in the corresponding AK
component.

Notable spec details that often catch authors out:

- `Button.action` is REQUIRED and uses `name` (not `event`); `context` is
  an array of `{ key, value: ValueObject }` (not a `Record<…>`).
- `Text.text` is a `StringValue` (`{ literalString | path | literal }`),
  not a bare string.
- `Row.children` / `Column.children` is a plain `string[]` of component IDs
  in v0.9 (no template references).
- `CheckBox.group` (not `options`) holds the array of choice objects for
  checkbox-group mode.
- `Field` is a pure layout wrapper — label, child slot, help/error/valid
  messages. It does not manage form state.

## Adding a component

Follow the [renderer contribution guide](../a2ui-renderer/CONTRIBUTION.md#add-or-change-a-component)
for schema, API, adapter, and test changes. The catalog and renderer each register their own
entries.

## Agentic Jira v0.9 catalog (`com.atlassian.agentic-jira/v0_9/v1`)

A second catalog shipped from `src/agentic-jira-v0_9/` — high-level
agentic-workflow composites modelled on the Jira agent-session tools:

| Component | Modelled on |
|-----------|-------------|
| `MultipleChoiceQuestions` | `@atlassian/agentic-planning` `MultipleChoiceQuestionsTool` |
| `RepositoryPicker` | `@atlassian/repository-choice` `RepositoryChoiceForm` |
| `ToolApproval` | ai-agent-sessions `DefaultMCPActionPlan` |

Import via the `./agentic-jira-v0_9/*` subpaths (`schemas`, `apis`, `types`,
`catalog-id`). The rendering catalog is assembled by
`@atlassian/a2ui-renderer-next/agentic-jira-v0_9/catalog` →
`createAgenticJiraCatalog()`, which registers a superset of the ADS base
catalog: every ADS base adapter plus the three composites. See each schema's
JSDoc for the wire contracts.

The trailing `/v1` in the ID is the catalog's own major version: breaking
schema changes mint a new ID (`…/v2`) registered alongside `v1`, letting
catalog negotiation migrate surfaces with zero downtime (see the versioning
policy in `catalog-id.ts`).

Body and caption `Text` accept optional ADS `fontWeight` and foreground `color`. Use
`variant: "caption"`, `fontWeight: "medium"` and `color: "color.text.subtle"` for subsection labels.
The numeric `weight` field controls layout.

ADS implements the upstream v0.9 `List` API for fixed child IDs and data-bound templates.
Use `listStyle: "unordered"` for bullets or `"ordered"` for numbers. The outside marker gutter
keeps wrapped lines aligned with the item text. Omit the style for unmarked rows.

Wrap a list in `Box` when the layout needs an extra inset. For example,
`paddingInlineStart: "space.300"` adds 24px on the start edge and overrides that edge of `padding`.
