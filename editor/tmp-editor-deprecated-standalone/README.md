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

### Migrating a folder

In the Atlassian Frontend Monorepo, two commands make this change for a folder. Run both from the
repository root.

First, the codemod rewrites the five paths above:

```bash
node_modules/.bin/jscodeshift --parser tsx --extensions ts,tsx,js,jsx,mts,cts --ignore-pattern '**/node_modules/**' --fail-on-error -t platform/packages/editor/tmp-editor-deprecated-standalone/codemods/0.2.0-migrate-editor-core-legacy-imports.ts jira/src
```

Then the script adds this package as a dependency of each package the codemod changed:

```bash
node --require tsx/cjs platform/packages/editor/tmp-editor-deprecated-standalone/scripts/add-standalone-dependency.ts jira/src
```

Pass `--dry-run` to the script to list what it would do without changing anything. Each package
it adds the dependency to takes about 25 seconds.

#### What happens

The codemod, `codemods/0.2.0-migrate-editor-core-legacy-imports.ts`, runs on each file:

1. Skip the file if it does not mention `@atlaskit/editor-core`, or if it belongs to this package
   or to `@atlaskit/editor-core`. Both keep importing the originals.
2. Parse the file and collect every module specifier: `import` and `export ... from` statements,
   `import()`, `require()`, `require.*()` and `jest.*()` calls, and `typeof import()` types.
3. Keep the lines that hold a moved specifier. With none, the file is unchanged.
4. Replace the quoted path on those lines. The rest of the file is untouched.

The script, `scripts/add-standalone-dependency.ts`, then runs once on the same folder:

5. Find the source files that import this package.
6. Group them by package, which is the nearest `package.json` above each file.
7. Decide where the dependency goes in each package:
   - **7a.** The package already declares this package: nothing to do.
   - **7b.** It declares `@atlaskit/editor-core` in `dependencies` or `devDependencies`: use the
     same section.
   - **7c.** It peer-depends on `@atlaskit/editor-core`, or does not declare it: the right section
     is a judgement call, so go to step 9.
8. Add the dependency with `afm deps add`, which picks the version range and updates the lockfiles.
   - **8a.** It succeeds: the package is migrated.
   - **8b.** It fails: put the package's `package.json` back and go to step 9.
9. Point the package's imports back at `@atlaskit/editor-core`. The package is not migrated, and is
   never left importing a package it does not declare.
10. If a dependency was added, update each product's workspace list and validate the dependency
    ranges. A failure here is reported and does not stop step 11.
11. List the packages that were not migrated. Exit with an error if there are any, or if step 10
    failed.

You then finish the run:

12. Run the formatter on the changed files, for example `afm format <paths>`. The new package name
    sorts later in the import block and some lines now wrap.
13. Migrate the packages from step 11 by hand, and search for any `@atlaskit/editor-core/editor`,
    `/preset-default` or `/preset-universal` paths that are left.

```mermaid
flowchart TD
    subgraph codemod["Codemod: for each file"]
        s1{"1. Mentions editor-core, and is outside<br/>this package and editor-core?"}
        s2["2. Parse the file and collect<br/>every module specifier"]
        s3{"3. Any line with a<br/>moved specifier?"}
        s4["4. Replace the path on those lines"]
        unchanged(["File unchanged"])
        s1 -- Yes --> s2 --> s3
        s1 -- No --> unchanged
        s3 -- No --> unchanged
        s3 -- Yes --> s4
    end

    subgraph script["Script: once for the folder"]
        s5["5. Find files that import this package"]
        s6["6. Group the files by package"]
        s7{"7. How does the package<br/>declare editor-core?"}
        s8{"8. Does afm deps add succeed?"}
        s9["9. Point the package's imports<br/>back at editor-core"]
        s10["10. Update workspace lists and<br/>validate dependency ranges"]
        s11["11. List packages not migrated"]
        nothing(["Nothing to do"])
        migrated(["Package migrated"])
        notMigrated(["Package not migrated"])
        s5 --> s6 --> s7
        s7 -- "7a. Already declares this package" --> nothing
        s7 -- "7b. dependencies or devDependencies" --> s8
        s7 -- "7c. peerDependencies, or not declared" --> s9
        s8 -- "8a. Yes" --> migrated --> s10 --> s11
        s8 -- "8b. No: put package.json back" --> s9
        s9 --> notMigrated --> s11
    end

    subgraph manual["By hand"]
        s12["12. Run the formatter"]
        s13["13. Migrate reported packages and<br/>leftover paths by hand"]
        s12 --> s13
    end

    s4 --> s5
    s11 --> s12
```

#### Limits

- The codemod skips a `typeof import()` nested in a call's type arguments, such as
  `jest.requireActual<typeof import('...')>()`, when it spans several lines.
- The codemod skips strings that are not module specifiers, such as code samples in docs.
- `--fail-on-error` makes the codemod exit with an error if a file can't be parsed. Such a file is
  left unchanged.
- If `afm deps add` fails after it has changed the lockfiles, the script does not undo the lockfile
  change. Check `yarn.lock` and `yarn.ap.lock` before you commit.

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
