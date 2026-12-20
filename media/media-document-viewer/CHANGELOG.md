# @atlaskit/media-document-viewer

## 2.2.5

### Patch Changes

- [`d137497cb91f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d137497cb91f6) -
  Enable noUncheckedIndexedAccess in 72 Platform follow-up workspaces.

## 2.2.4

### Patch Changes

- Updated dependencies

## 2.2.3

### Patch Changes

- [`5c099e23ea6c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c099e23ea6c3) -
  Clean up feature gate platform_media_doc_viewer_smooth_render. Document page images no longer set
  `image-rendering: pixelated`, which fixes blurry, misaligned sub-pixel rendering at non-integer
  browser/OS zoom levels (HOT-306523). The gate rolled out to 100% on Confluence; smooth rendering
  is now the permanent behaviour for every consumer of this package.

## 2.2.2

### Patch Changes

- Updated dependencies

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [`616b68e686452`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/616b68e686452) -
  Put `image-rendering: pixelated` on document page images behind the
  `platform_media_doc_viewer_smooth_render` feature gate.

  Pixelated rendering keeps pages crisp at 100% browser zoom, but it disables sub-pixel
  interpolation, so pages render blurry and misaligned at non-integer browser or OS zoom levels.
  When the gate is enabled the image falls back to the browser's default (smooth) scaling.

### Patch Changes

- Updated dependencies

## 2.1.2

### Patch Changes

- Updated dependencies

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [`d82e6f76528ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d82e6f76528ab) -
  Add direct subpath package exports as part of the linking-platform, search, media, and
  design-system barrel-removal (de-barrel) migration.

  These packages now expose their individual modules via explicit `package.json` `exports` subpaths
  so that consumers can import directly from the leaf module (e.g. `@atlaskit/pkg/thing`) instead of
  the package barrel/index. This adds new public entry points without changing or removing any
  existing exports, so it is a backwards-compatible additive change.

  No runtime behaviour changes; this is an API-surface (entry-point) addition to support
  tree-shaking and to unblock removal of the barrel index files.

### Patch Changes

- Updated dependencies

## 2.0.0

### Major Changes

- [`f0bf5f838abd5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0bf5f838abd5) -
  Apply Volt entry-point and barrel-removal standards across these packages. Public `exports` now
  resolve **directly** to `./src/*` implementations instead of intermediate `./src/entry-points/*`
  re-exports.

  ### Migration

  Prefer published subpaths over the package root or internal entry-point paths:

  ```ts
  import Calendar from '@atlaskit/calendar/calendar';
  import Drawer from '@atlaskit/drawer/drawer';
  import { WidthObserver } from '@atlaskit/width-detector/width-observer';
  import { DocumentViewer } from '@atlaskit/media-document-viewer/document-viewer';
  ```

  If you imported through internal entry-point modules, switch to the public subpath:

  ```diff
  -import Calendar from '@atlaskit/calendar/entry-points/calendar';
  +import Calendar from '@atlaskit/calendar/calendar';

  -import WidthObserver from '@atlaskit/width-detector/src/WidthObserver';
  +import { WidthObserver } from '@atlaskit/width-detector/width-observer';
  ```

### Patch Changes

- Updated dependencies

## 1.2.3

### Patch Changes

- Updated dependencies

## 1.2.2

### Patch Changes

- Updated dependencies

## 1.2.1

### Patch Changes

- Updated dependencies

## 1.2.0

### Minor Changes

- [`c98e0cf5cc4f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c98e0cf5cc4f6) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [`cd097a2111788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd097a2111788) -
  Republish packages depending on `@atlaskit/react-compiler-gating` so their published dependency
  reference is updated to the renamed `@atlaskit/react-compiler-gating` scope.

  The earlier rename of `@atlassian/react-compiler-gating` to `@atlaskit/react-compiler-gating` only
  bumped the renamed package itself, so dependent packages were never republished and their
  published versions still referenced the old `@atlassian/react-compiler-gating` name, which is not
  available in the public npm registry. This minor bump republishes all affected packages with the
  corrected dependency.

### Patch Changes

- Updated dependencies

## 1.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 1.0.0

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

## 0.7.2

### Patch Changes

- Updated dependencies

## 0.7.1

### Patch Changes

- [`2fe9a9909d2ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fe9a9909d2ac) -
  Enrol media packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform
- Updated dependencies

## 0.7.0

### Minor Changes

- [`34c40eb233aa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34c40eb233aa4) -
  isUxChange: true

  Lazy-append document pages for MS Excel previews behind platform_media_excel_lazy_load gate to fix
  initial-render freeze on very large documents

### Patch Changes

- Updated dependencies

## 0.6.11

### Patch Changes

- Updated dependencies

## 0.6.10

### Patch Changes

- Updated dependencies

## 0.6.9

### Patch Changes

- [`715629fc18fc8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/715629fc18fc8) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`

## 0.6.8

### Patch Changes

- Updated dependencies

## 0.6.7

### Patch Changes

- Updated dependencies

## 0.6.6

### Patch Changes

- [`64f80db3e663a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64f80db3e663a) -
  Add @atlassian/a11y-jest-testing to devDependencies.
- Updated dependencies

## 0.6.5

### Patch Changes

- Updated dependencies

## 0.6.4

### Patch Changes

- Updated dependencies

## 0.6.3

### Patch Changes

- Updated dependencies

## 0.6.2

### Patch Changes

- Updated dependencies

## 0.6.1

### Patch Changes

- Updated dependencies

## 0.6.0

### Minor Changes

- [`48549f737bfcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48549f737bfcf) -
  Added support for touch scrolling in PDF viewer

## 0.5.3

### Patch Changes

- Updated dependencies

## 0.5.2

### Patch Changes

- Updated dependencies

## 0.5.1

### Patch Changes

- Updated dependencies

## 0.5.0

### Minor Changes

- [`3a4089c3a27b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a4089c3a27b3) -
  Improve handling of zoom to take into account device DPI to prevent blurry images. Also update
  form handling to show default pdfium rendered forms, and only show HTML input elements on focus.

## 0.4.4

### Patch Changes

- Updated dependencies

## 0.4.3

### Patch Changes

- Updated dependencies

## 0.4.2

### Patch Changes

- Updated dependencies

## 0.4.1

### Patch Changes

- [`5837970f7f5af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5837970f7f5af) -
  Fixed fontsize annotations for Media Document Viewer

## 0.4.0

### Minor Changes

- [`a3ad3feab3758`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3ad3feab3758) -
  Add support for mulitline form fields for PDF forms

## 0.3.8

### Patch Changes

- [`407e1dc11eeed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/407e1dc11eeed) -
  Minor changes to border radius values.

## 0.3.7

### Patch Changes

- Updated dependencies

## 0.3.6

### Patch Changes

- Updated dependencies

## 0.3.5

### Patch Changes

- Updated dependencies

## 0.3.4

### Patch Changes

- Updated dependencies

## 0.3.3

### Patch Changes

- Updated dependencies

## 0.3.2

### Patch Changes

- [#183808](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183808)
  [`4436100210ca9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4436100210ca9) -
  Added spinner to document viewer

## 0.3.1

### Patch Changes

- [#180383](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180383)
  [`ff93dcfae3aa1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff93dcfae3aa1) -
  Fixed zoom centering correctly, zooming on mixed page size pdfs no longer cutting off PDFs and
  pressing arrow keys on PDF inputs no longer causing media viewer to scroll

## 0.3.0

### Minor Changes

- [#179532](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179532)
  [`3102656e971a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3102656e971a4) -
  Fixed form view by removing unnecessary div and replacing with fragment and added a new
  `onSuccess` callback to enable success analytics

## 0.2.3

### Patch Changes

- Updated dependencies

## 0.2.2

### Patch Changes

- [#177492](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177492)
  [`d3012b2a16b3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3012b2a16b3c) -
  Changed from local version of useStaticCallback to a remote version and updated Cache image to
  release object urls on unmount
- Updated dependencies

## 0.2.1

### Patch Changes

- Updated dependencies

## 0.2.0

### Minor Changes

- [#172332](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172332)
  [`29b26fc9964d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29b26fc9964d8) -
  Added support for forms and links in documents
