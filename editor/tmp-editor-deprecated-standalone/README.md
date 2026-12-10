# @atlaskit/tmp-editor-deprecated-standalone

> **⚠️ Temporary and deprecated.** This package will be deleted. It exists only so the legacy
> `Editor` and its presets can move out of `@atlaskit/editor-core`. Do not add new usages. New code
> should use `ComposableEditor` from `@atlaskit/editor-core` with a preset that imports only the
> plugins it needs.

## Why this package exists

`@atlaskit/editor-core` used to contain the legacy `Editor` component, the default preset and the
universal preset. Between them, those import over 80 editor plugins. Because of that, every project
that installs `editor-core` also installs every plugin, and any import that reaches the legacy
`Editor` bundles every plugin.

The legacy code is moving here so that `editor-core` can drop those dependencies. This package is a
holding area on the way to deleting the legacy code, not its new long-term home.

The plan, from the RFC "Move the legacy Editor and its presets out of editor-core":

1. **Now:** this package re-exposes the legacy `Editor` and presets. Consumers change their import
   paths to point here.
2. **Next:** the legacy exports are removed from `@atlaskit/editor-core` in a major version.
3. **Finally:** every consumer moves to `ComposableEditor` with its own preset, and this package is
   deleted.

## Moving to this package

The entry points mirror the ones in `@atlaskit/editor-core`, and their exports are the same, so
moving over only changes the import path:

| Before                                                      | After                                                                            |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `@atlaskit/editor-core/editor`                              | `@atlaskit/tmp-editor-deprecated-standalone/editor`                              |
| `@atlaskit/editor-core/preset-default`                      | `@atlaskit/tmp-editor-deprecated-standalone/preset-default`                      |
| `@atlaskit/editor-core/preset-universal`                    | `@atlaskit/tmp-editor-deprecated-standalone/preset-universal`                    |
| `@atlaskit/editor-core/preset-universal/universal`          | `@atlaskit/tmp-editor-deprecated-standalone/preset-universal/universal`          |
| `@atlaskit/editor-core/preset-universal/useUniversalPreset` | `@atlaskit/tmp-editor-deprecated-standalone/preset-universal/useUniversalPreset` |

```tsx
// Before
import Editor from '@atlaskit/editor-core/editor';

// After
import Editor from '@atlaskit/tmp-editor-deprecated-standalone/editor';
```

This package peer-depends on `@atlaskit/editor-core` and `@atlaskit/editor-common`. Keep them on
the versions released alongside this package; otherwise you can load two copies of every plugin.

## Moving off this package

The long-term replacement is `ComposableEditor` with a preset you own. Import each plugin from its
own package, not from `@atlaskit/editor-plugins`, so you only install and bundle what you use:

```tsx
import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
import { usePreset } from '@atlaskit/editor-core/use-preset';
import { basePlugin } from '@atlaskit/editor-plugin-base/basePlugin';

const MyEditor = () => {
	const { preset } = usePreset((builder) => builder.add(basePlugin));
	return <ComposableEditor preset={preset} />;
};
```

If you need the universal preset's behaviour while you migrate, `useUniversalPreset` from this
package builds it from the legacy `Editor` props.

## For maintainers

- `src/legacy/` holds byte-for-byte copies of files in `@atlaskit/editor-core/src`, at the same
  relative paths. The other files in `src/legacy/` are shims that only re-export public
  `@atlaskit/editor-core` entry points, so that the copies' relative imports resolve.
- The `platform_editor_standalone_use_copy` gate chooses between the copy (gate on) and the
  original in `@atlaskit/editor-core` (gate off). It is a kill switch: both are identical.
- The `@atlaskit/editor/tmp-editor-deprecated-standalone-copy-in-sync` Oxlint rule fails when a copy
  and its original differ, whichever one changed. Change the editor-core original first, then run
  `afm lint oxlint --fix packages/editor/tmp-editor-deprecated-standalone` from `platform/` to copy
  it over in the same PR.
- `src/__tests__/unit/copies.test.ts` lists every copy and every shim. It fails when a file is
  added to or removed from `src/legacy/`, when a copy differs from its original or the original no
  longer exists, and when a shim re-exports from anything but the public entry point listed for it.
  The lint rule only sees the files a change touches; this test checks all of them on each run.
- Once the originals are deleted from `@atlaskit/editor-core`, the gate, the shims, the lint rule and
  `copies.test.ts` are removed, and this package keeps only its copy until it is deleted.
