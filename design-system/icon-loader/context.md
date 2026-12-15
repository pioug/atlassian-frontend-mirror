# Icon loader context

This package follows the same design as `@atlassian/logo-loader`. See its `context.md` and the
[Dynamic logo component spec](https://hello.atlassian.net/wiki/spaces/DST/pages/7406406069/Component+Spec+DynamicLogo).

## Why this package exists

Apps sometimes receive an icon name at runtime, for example from a back-end response or from an
agent rendering an A2UI surface. Before this package, they had to either import every icon up front
or write their own loading map. Both approaches make the app bundle larger or duplicate the same
logic.

`@atlaskit/icon-loader` lets an app load only the icon it needs. It keeps each icon in its own
chunk.

## What it provides

- `LoadableIcon` renders an `@atlaskit/icon` or `@atlaskit/icon-lab` icon from a runtime name.
- `getIcon` returns the same icon component when a consumer needs a component reference instead of
  rendered output.
- `IconSkeleton` is an optional visible loading state. By default, the component uses a fixed-size
  placeholder so the layout does not move.
- `set` (`core`, `lab` or `both`, default `both`) limits which package a name resolves in.
- `LoadableCoreIcon` behaves like `LoadableIcon` with `set="core"`, but only references the
  `@atlaskit/icon` registry.

`@atlaskit/icon` and `@atlaskit/icon-lab` each provide a generated map of approved imports
(`core-icon-loaders`). The loader looks up a name in those maps before importing anything, so
runtime input never becomes an import path. Calls to `getIcon()` for the same icon share a load and
cache successful results. A later call can retry a failed import.

`LoadableIcon` uses `react-loosely-lazy` for its internal literal dynamic-import registry. In
products that enable RLL's client and server transform, the client keeps each icon as a separate
lazy chunk while the server rewrites the same loader to a synchronous module load. This lets
`renderToString()` include an icon whose name is known during SSR without first emitting a loading
placeholder. Without that transform, streaming SSR waits for the icon chunk; `renderToString()`
renders the loading fallback. When RLL reports a load error to React, an error boundary renders the
terminal fallback and calls `onError`.

## When to use it

| Situation                                      | API                       |
| ---------------------------------------------- | ------------------------- |
| The icon is known at build time                | A static icon entry point |
| The icon comes from runtime data               | `LoadableIcon`            |
| The runtime icon is always an `@atlaskit/icon` | `LoadableCoreIcon`        |
| A rendering system needs the component itself  | `getIcon`                 |

Static imports are the usual choice: they are easier to track and have no runtime loading state.
Animated icons and preloading are not part of this first release.

## Decisions

1. This package owns loading, caching, error handling, SSR, and React rendering. `@atlaskit/icon`
   and `@atlaskit/icon-lab` each expose a generated async loader map, while this package generates
   its RLL registry from those maps so its literal imports can be transformed for SSR. The icon-lab
   map lives in icon-lab because icon-lab already depends on icon.
2. One API covers both packages, because most consumers don't distinguish them. `set` lets consumers
   that need stable names, such as A2UI agents, use core icons only.
3. Names are unique across both packages. The registry generator fails on a clash and a test checks
   the committed maps, so `set: 'both'` never has to choose between two icons.
4. Names are canonical kebab-case slugs. Products normalize their own aliases before calling this
   package.
5. Deprecated icons stay loadable until ADS deletes them, so deprecation has no runtime effect and
   icons can be phased out safely. The `core-icon-names` lists, meant for choosing names for new
   usage, leave deprecated icons out.
6. The package is public (`@atlaskit/`) so other `@atlaskit/` packages can use it, and depends on
   the public `react-loosely-lazy`.
7. The skeleton is optional. The default placeholder reserves the icon's space without adding visual
   noise, and carries the icon's label so assistive technology still announces it.
8. Each runtime export has its own entry point to meet barrel-file ratcheting requirements.
9. Each set's RLL registry is generated into its own module. `LoadableIcon` picks a set at runtime,
   so it has to reference both; `LoadableCoreIcon` references the core module only. Core-only
   consumers then don't bundle the Icon Lab registry or add its modules to their test dependency
   graphs, which Jira's unmocked-dependency limit checks.

## Compatibility and migration

This package is additive. Existing static imports are unchanged and remain preferred. Replace an
eager icon map with `LoadableIcon`, normalize back-end aliases at the data boundary, and provide a
product-specific fallback where appropriate.

## Tests and validation

- The generated registry uses literal imports, the source packages' chunk names, and retains
  separate chunks.
- The registry lists every core and Icon Lab icon exactly once, including deprecated ones, and the
  generator fails when a name exists in both packages.
- `LoadableCoreIcon` doesn't load the Icon Lab registry or loaders.
- `set` filtering, unsupported names, failed imports, caching, concurrent loads, stale results,
  retries, streaming SSR, and hydration are covered.
- Labelled placeholders and skeletons are announced; unlabelled ones are hidden.
- Default placeholders and the optional skeleton have matching dimensions at every supported size.
- Props pass through to resolved icons.
