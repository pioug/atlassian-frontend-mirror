# @atlaskit/docs

## 12.3.2

### Patch Changes

- Updated dependencies

## 12.3.1

### Patch Changes

- [`457c77d8f6992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/457c77d8f6992) -
  Behind `platform-dst-top-layer-tooltip`: tooltips whose content changes on press (for example
  "Copy" to "Copied!") stay open to show the new content. `@atlaskit/editor-common` floating toolbar
  buttons and `@atlaskit/smart-card` stack-item actions add an optional
  `hasNewContentOnTriggerClick` prop.
- Updated dependencies

## 12.3.0

### Minor Changes

- [`457fc2e97733a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/457fc2e97733a) -
  Add a dedicated entry point for configuring website documentation tabs.

### Patch Changes

- Updated dependencies

## 12.2.6

### Patch Changes

- Updated dependencies

## 12.2.5

### Patch Changes

- Updated dependencies

## 12.2.4

### Patch Changes

- Updated dependencies

## 12.2.3

### Patch Changes

- Updated dependencies

## 12.2.2

### Patch Changes

- [`e9c21095ccaa0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9c21095ccaa0) -
  Experimental React 19 peer dependency support. Test coverage is partial.

## 12.2.1

### Patch Changes

- Updated dependencies

## 12.2.0

### Minor Changes

- [`086bcd895b8f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/086bcd895b8f0) -
  Improve the structured package documentation display. Add an optional `id` prop to
  `HeadingWithSectionLink` so repeated headings can use stable, unique anchors. `TSProps` also
  accepts `withoutMarginBlockStart` for layouts that provide their own section spacing.

  ```tsx
  <HeadingWithSectionLink id="card-usage" level={3}>
  	Usage
  </HeadingWithSectionLink>
  ```

## 12.1.9

### Patch Changes

- Updated dependencies

## 12.1.8

### Patch Changes

- [`b98bf9602b70d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b98bf9602b70d) -
  Improve generated Platform Labs package documentation

## 12.1.7

### Patch Changes

- Updated dependencies

## 12.1.6

### Patch Changes

- Updated dependencies

## 12.1.5

### Patch Changes

- Updated dependencies

## 12.1.4

### Patch Changes

- Updated dependencies

## 12.1.3

### Patch Changes

- Updated dependencies

## 12.1.2

### Patch Changes

- Updated dependencies

## 12.1.1

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`93f0f8b94a0fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93f0f8b94a0fe) -
  Export `HeadingWithSectionLink` from `@atlaskit/docs/heading-with-section-link` for headings with
  copyable section links.

### Patch Changes

- Updated dependencies

## 12.0.2

### Patch Changes

- Updated dependencies

## 12.0.1

### Patch Changes

- Updated dependencies

## 12.0.0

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

## 11.8.4

### Patch Changes

- Updated dependencies

## 11.8.3

### Patch Changes

- Updated dependencies

## 11.8.2

### Patch Changes

- Updated dependencies

## 11.8.1

### Patch Changes

- Updated dependencies

## 11.8.0

### Minor Changes

- [`23bd4ba0e8249`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23bd4ba0e8249) - -
  The hash router has been removed from the Atlaskit website. All environments now use the browser
  router.
  - The Atlaskit website now uses SPA mode on Bifrost (isMultiHtml: false), with the `/example`
    route handled client-side via lazy-loaded components.
  - Added `--isolatedExamples` CLI flag for builds that require a standalone example iframe entry
    point (used automatically by integration tests).

### Patch Changes

- Updated dependencies

## 11.7.6

### Patch Changes

- Updated dependencies

## 11.7.5

### Patch Changes

- Updated dependencies

## 11.7.4

### Patch Changes

- Updated dependencies

## 11.7.3

### Patch Changes

- Updated dependencies

## 11.7.2

### Patch Changes

- Updated dependencies

## 11.7.1

### Patch Changes

- Updated dependencies

## 11.7.0

### Minor Changes

- [`b55e7f8d210cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b55e7f8d210cb) -
  Remove usage of styled-components and @emotion/styled

### Patch Changes

- Updated dependencies

## 11.6.1

### Patch Changes

- [`e2fa5a5892a7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2fa5a5892a7f) -
  Visual adjustments to the Disclosure element.

## 11.6.0

### Minor Changes

- [`f5c396ee51274`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5c396ee51274) -
  Removes the `string-raw` ponyfill and uses `String.raw` directly.

## 11.5.1

### Patch Changes

- Updated dependencies

## 11.5.0

### Minor Changes

- [`a87a82e668a46`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a87a82e668a46) - -
  `@atlaskit/docs` has been updated to support types.
  - The method for defining tabs in a docs page has been updated to use the new `DocsTab` and
    `DocsTabs` types. This has been done to improve the type safety and remove ambiguity on how tabs
    are defined. It also enables custom tab names to be specified which aren't necessarily the same
    as the file name.

  Example:

  ```tsx
  import type { DocsTabs } from '@atlaskit/docs';

  import { ExamplesTab } from './tabs/examples';
  import { UsageTab } from './tabs/usage';
  import { DragAndDropTab } from './tabs/drag-and-drop';

  export const _DocsTabs: DocsTabs = [
  	{
  		content: ExamplesTab,
  		name: 'Examples',
  	},
  	{
  		content: DragAndDropTab,
  		name: 'Drag and Drop',
  	},
  	{
  		content: UsageTab,
  		name: 'Usage',
  	},
  ];
  ```

## 11.4.2

### Patch Changes

- [`42b2a9cd2af92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42b2a9cd2af92) -
  Remove legacy icon glyphs and oldName prop support from metadata core.

## 11.4.1

### Patch Changes

- [`f3af0f1353dd5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3af0f1353dd5) -
  Remove legacy icon glyphs and oldName prop support from metadata core.
- Updated dependencies

## 11.4.0

### Minor Changes

- [`dfe619011bc14`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dfe619011bc14) -
  Changes to bring the Atlaskit website closer to the Atlassian Design System website:
  - Increased spacing between elements within package docs (headings, code blocks, examples,
    paragraphs, lists, section messages)
  - Updated relative links to no longer cause a full page reload
  - Refactored some components to use Compiled instead of styled-components, and function components
    instead of class components

## 11.3.5

### Patch Changes

- Updated dependencies

## 11.3.4

### Patch Changes

- Updated dependencies

## 11.3.3

### Patch Changes

- Updated dependencies

## 11.3.2

### Patch Changes

- [`db16d1751c5ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db16d1751c5ad) -
  Internal changes to typography.

## 11.3.1

### Patch Changes

- Updated dependencies

## 11.3.0

### Minor Changes

- [`92073c29a77de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92073c29a77de) -
  Adds the ability to link to sections within docs, based on headings.

## 11.2.8

### Patch Changes

- Updated dependencies

## 11.2.7

### Patch Changes

- Updated dependencies

## 11.2.6

### Patch Changes

- Updated dependencies

## 11.2.5

### Patch Changes

- Updated dependencies

## 11.2.4

### Patch Changes

- Updated dependencies

## 11.2.3

### Patch Changes

- Updated dependencies

## 11.2.2

### Patch Changes

- Updated dependencies

## 11.2.1

### Patch Changes

- Updated dependencies

## 11.2.0

### Minor Changes

- [`96f88aee5c5c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96f88aee5c5c1) -
  Improved docs by removing references to extract-react-types-loader and adding Disclosure component

### Patch Changes

- [`96f88aee5c5c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96f88aee5c5c1) -
  Added better component-prop generator for Atlaskit website

## 11.1.3

### Patch Changes

- Updated dependencies

## 11.1.2

### Patch Changes

- [`606e513732393`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/606e513732393) -
  Added better component-prop generator for Atlaskit website

## 11.1.1

### Patch Changes

- [`407e1dc11eeed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/407e1dc11eeed) -
  Minor changes to border radius values.

## 11.1.0

### Minor Changes

- [`6c63bce566a85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c63bce566a85) -
  Update GlobalSideNav documentation, and tweak Atlaskit styling for code blocks and headings

### Patch Changes

- Updated dependencies

## 11.0.13

### Patch Changes

- Updated dependencies

## 11.0.12

### Patch Changes

- Updated dependencies

## 11.0.11

### Patch Changes

- [`74c2f420ee49b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74c2f420ee49b) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 11.0.10

### Patch Changes

- Updated dependencies

## 11.0.9

### Patch Changes

- [`23bcc5bbc9cee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23bcc5bbc9cee) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 11.0.8

### Patch Changes

- Updated dependencies

## 11.0.7

### Patch Changes

- Updated dependencies

## 11.0.6

### Patch Changes

- Updated dependencies

## 11.0.5

### Patch Changes

- [#193214](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193214)
  [`c661806a65543`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c661806a65543) -
  Internal changes to how border radius and border width values are applied. No visual change.
- Updated dependencies

## 11.0.4

### Patch Changes

- Updated dependencies

## 11.0.3

### Patch Changes

- Updated dependencies

## 11.0.2

### Patch Changes

- Updated dependencies

## 11.0.1

### Patch Changes

- Updated dependencies

## 11.0.0

### Major Changes

- [#168438](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168438)
  [`d1a0f382215a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1a0f382215a7) -
  Multiple updates have been made to the `Example` component:
  - An `appearance` prop has been added, which can be used to make the example only show the source
    code, and not render the component preview. This is useful for components that could cause
    problems when rendered inside the atlaskit site (e.g. causing nested react contexts).
  - The `sourceVisible` prop has been removed. This prop allowed the visibility of the source code
    to be controlled by the consumer. Now that we are introducing the `appearance` prop, this prop
    is being removed to prevent invalid states. If you need to control the default visibilty of the
    source code, see the `isDefaultSourceVisible` prop.
  - The `isDefaultSourceVisible` prop has been added, which can be used to control the default
    visibility of the source code.

  Internal refactors:
  - It has been refactored to be a functional component
  - It now uses `Compiled CSS` for styling
  - It now uses `TypeScript`
  - It now uses a `button` element for the element used to toggle showing the source code. This also
    required some minor design changes
  - The various `AKExample*` class names have been removed from the internal elements (e.g.
    `AKExampleShowcase`, `AKExampleCodeWrapper`). This means any custom style overrides will no
    longer work`.

  The `replaceSrc` function has also been refactored to use `TypeScript`.

### Patch Changes

- Updated dependencies

## 10.0.18

### Patch Changes

- Updated dependencies

## 10.0.17

### Patch Changes

- Updated dependencies

## 10.0.16

### Patch Changes

- Updated dependencies

## 10.0.15

### Patch Changes

- Updated dependencies

## 10.0.14

### Patch Changes

- Updated dependencies

## 10.0.13

### Patch Changes

- Updated dependencies

## 10.0.12

### Patch Changes

- Updated dependencies

## 10.0.11

### Patch Changes

- Updated dependencies

## 10.0.10

### Patch Changes

- Updated dependencies

## 10.0.9

### Patch Changes

- Updated dependencies

## 10.0.8

### Patch Changes

- Updated dependencies

## 10.0.7

### Patch Changes

- Updated dependencies

## 10.0.6

### Patch Changes

- Updated dependencies

## 10.0.5

### Patch Changes

- Updated dependencies

## 10.0.4

### Patch Changes

- Updated dependencies

## 10.0.3

### Patch Changes

- Updated dependencies

## 10.0.2

### Patch Changes

- Updated dependencies

## 10.0.1

### Patch Changes

- Updated dependencies

## 10.0.0

### Major Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 9.1.31

### Patch Changes

- Updated dependencies

## 9.1.30

### Patch Changes

- Updated dependencies

## 9.1.29

### Patch Changes

- Updated dependencies

## 9.1.28

### Patch Changes

- Updated dependencies

## 9.1.27

### Patch Changes

- Updated dependencies

## 9.1.26

### Patch Changes

- Updated dependencies

## 9.1.25

### Patch Changes

- Updated dependencies

## 9.1.24

### Patch Changes

- Updated dependencies

## 9.1.23

### Patch Changes

- Updated dependencies

## 9.1.22

### Patch Changes

- Updated dependencies

## 9.1.21

### Patch Changes

- Updated dependencies

## 9.1.20

### Patch Changes

- Updated dependencies

## 9.1.19

### Patch Changes

- Updated dependencies

## 9.1.18

### Patch Changes

- Updated dependencies

## 9.1.17

### Patch Changes

- Updated dependencies

## 9.1.16

### Patch Changes

- Updated dependencies

## 9.1.15

### Patch Changes

- Updated dependencies

## 9.1.14

### Patch Changes

- Updated dependencies

## 9.1.13

### Patch Changes

- Updated dependencies

## 9.1.12

### Patch Changes

- Updated dependencies

## 9.1.11

### Patch Changes

- Updated dependencies

## 9.1.10

### Patch Changes

- Updated dependencies

## 9.1.9

### Patch Changes

- Updated dependencies

## 9.1.8

### Patch Changes

- Updated dependencies

## 9.1.7

### Patch Changes

- [#129902](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129902)
  [`36d615f5dc79c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/36d615f5dc79c) -
  switched text color to use tokens due to warnings
- Updated dependencies

## 9.1.6

### Patch Changes

- [#129411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129411)
  [`300b0a472d9ce`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/300b0a472d9ce) -
  Removes deprecated usage of ak/theme mixin functions and replaces them with their direct outputs
- Updated dependencies

## 9.1.5

### Patch Changes

- Updated dependencies

## 9.1.4

### Patch Changes

- Updated dependencies

## 9.1.3

### Patch Changes

- Updated dependencies

## 9.1.2

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- Updated dependencies

## 9.1.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 9.0.13

### Patch Changes

- [#25547](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25547)
  [`93118b676a8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/93118b676a8) - This
  changeset exists because a PR touches these packages in a way that doesn't require a release

## 9.0.12

### Patch Changes

- [#21613](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21613)
  [`7f083c2c69d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7f083c2c69d) - Bump
  version of pretty-proptypes to 1.7.0

## 9.0.11

### Patch Changes

- [#21172](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21172)
  [`88612fc2020`](https://bitbucket.org/atlassian/atlassian-frontend/commits/88612fc2020) - patch
  bumps Pretty-proptypes to fix null check regression

## 9.0.10

### Patch Changes

- Updated dependencies

## 9.0.9

### Patch Changes

- Updated dependencies

## 9.0.8

### Patch Changes

- [#12557](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12557)
  [`b665929e8b7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b665929e8b7) - Bumps
  pretty proptypes.

## 9.0.7

### Patch Changes

- Updated dependencies

## 9.0.6

### Patch Changes

- [#10230](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10230)
  [`7ba7af04db8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ba7af04db8) - Type
  fixes related to consumption of `@atlaskit/code`
- Updated dependencies

## 9.0.5

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 9.0.4

### Patch Changes

- Updated dependencies

## 9.0.3

### Patch Changes

- Updated dependencies

## 9.0.2

### Patch Changes

- [#4424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4424)
  [`7315203b80`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7315203b80) - Rename
  `AkCode` and `AkCodeBlock` exports to `Code` and `CodeBlock` for `@atlaskit/code`.
- Updated dependencies

## 9.0.1

### Patch Changes

- [#4573](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4573)
  [`30853172ff`](https://bitbucket.org/atlassian/atlassian-frontend/commits/30853172ff) - Reset
  babel config back to ie11 to prevent runtime issues in Jira and to unbreak the Confluence
  es5-check

## 9.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 8.5.4

### Patch Changes

- [#2800](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2800)
  [`64e8f48490`](https://bitbucket.org/atlassian/atlassian-frontend/commits/64e8f48490) - upgrade
  pretty-proptypes from ^1.1.2 to ^1.1.3

## 8.5.3

### Patch Changes

- [#2731](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2731)
  [`a5815adf37`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a5815adf37) - Fixed
  es2019 distributable missing a version.json file

## 8.5.2

### Patch Changes

- [#2557](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2557)
  [`b245e72191`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b245e72191) - upgrade
  pretty-proptypes from ^1.1.1 to ^1.1.2

## 8.5.1

### Patch Changes

- [patch][168b5f90e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/168b5f90e5):

  Update pretty-proptypes dep, fix visual bug- Updated dependencies
  [0c270847cb](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c270847cb):

- Updated dependencies
  [109004a98e](https://bitbucket.org/atlassian/atlassian-frontend/commits/109004a98e):
- Updated dependencies
  [b9903e773a](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9903e773a):
  - @atlaskit/theme@9.5.3
  - @atlaskit/button@13.3.10

## 8.5.0

### Minor Changes

- [minor][8c9e4f1ec6](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c9e4f1ec6):

  Minor – The `example` component can now have the visibility of the source view controlled via a
  `sourceVisible` prop. If completely controlled source toggle behavior is required, the optional
  `onToggleSource` callback prop will replace internal source toggle behavior.

### Patch Changes

- Updated dependencies
  [5f5b93071f](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f5b93071f):
  - @atlaskit/code@11.1.4

## 8.4.0

### Minor Changes

- [minor][66dcced7a0](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dcced7a0):

  Update pretty-proptypes dependency in @atlaskit/docs added a PropTable component to render
  prop-types in a table Added automatic prop-resolution behaviour to @atlaskit/gatsby-theme-brisk

### Patch Changes

- [patch][eea5e9bd8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eea5e9bd8c):

  Follow-up on AFP-1401 when removing types to component. Some left over types and small issues-
  Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):

- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
  - @atlaskit/icon@20.1.0
  - @atlaskit/button@13.3.9
  - @atlaskit/section-message@4.1.7

## 8.3.2

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/button@13.3.7
  - @atlaskit/code@11.1.3
  - @atlaskit/icon@20.0.1
  - @atlaskit/section-message@4.1.5
  - @atlaskit/theme@9.5.1

## 8.3.1

### Patch Changes

- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
  - @atlaskit/icon@20.0.0
  - @atlaskit/section-message@4.1.4
  - @atlaskit/button@13.3.6

## 8.3.0

### Minor Changes

- [minor][d2b8166208](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2b8166208):

  As part of AFP-1404, we are dropping flow support. It means that those packages are not typed.
  Consumer will need to manually add their types to the component.Background ticket:
  https://product-fabric.atlassian.net/browse/AFP-1397Plan:
  https://product-fabric.atlassian.net/wiki/spaces/AFP/pages/1052870901/Drop+Flow+Support+Plan

### Patch Changes

- Updated dependencies
  [b52f2be5d9](https://bitbucket.org/atlassian/atlassian-frontend/commits/b52f2be5d9):
  - @atlaskit/code@11.1.2

## 8.2.0

### Minor Changes

- [minor][9648afc5be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9648afc5be):

  Adds `highlight` prop to `AkCodeBlock`, `Example`, and the `code` template literal. Use this to
  emphasize which lines of code you would like people to look at!

  The `highlight` prop can be used as follows:
  - To highlight one line: `highlight="3"`
  - To highlight sequential lines: `highlight="1-5"`
  - To highlight sequential and multiple single lines: `highlight="1-5,7,10,15-20"`

  ## `AkCodeBlock` component

  Use the `highlight` prop.

  ```js
  import { AkCodeBlock } from '@atlaskit/code';

  <AkCodeBlock
  	highlight="1-2"
  	text={`
  <div>
    hello there
    <span>buds</span>
  </div>
    `}
  />;
  ```

  ## `Example` component

  Use the `highlight` prop.

  ```js
  import { Example } from '@atlaskit/docs';

  <Example
  	packageName="@atlaskit/code"
  	Component={require('../examples/00-inline-code-basic').default}
  	title="Basic"
  	highlight="19,24,30,36"
  	source={require('!!raw-loader!../examples/00-inline-code-basic')}
  />;
  ```

  ## `code` template literal

  Add `highlight=` to the top of your code snippet. It takes the same values as the `highlight`
  prop.

  ```js
  import { code } from '@atlaskit/docs';

  code`highlight=5-7
    import React from 'react';
  
    () => (
      <div>
        hello there
        <span>buds</span>
      </div>
  )`;
  ```

## 8.1.9

### Patch Changes

- [patch][5f044ec4d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5f044ec4d0):

  Update pretty-proptype dep fro 1.0.1 to 1.0.2

## 8.1.8

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 8.1.7

### Patch Changes

- [patch][97bab7fd28](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97bab7fd28):

  `@atlaskit/checkbox` **10.x** includes the following changes:
  - Replaced previous theme implementation with new `@atlaskit/theme` v2 implementation
    - Please read more about this implementation in the
      [theming guide](https://atlaskit.atlassian.com/packages/core/theme/docs/theming-guide)
  - Added `overrides` prop which enables targeted customisations of key components in the
    @atlaskit/checkbox package.
    - Please read more about this implementation in the
      [overrides guide](https://atlaskit.atlassian.com/packages/core/theme/docs/overrides-guide)

  ### Breaking Changes

  **HiddenCheckbox and spread props**

  Passing props to the `<Checkbox/>` component for them to be spread onto the underlying
  `<HiddenCheckbox/>` component is now **no longer possible**. `@atlaskit/checkbox` still supports
  passing props down to the `<HiddenCheckbox/>` component, however we've opted to make this
  behaviour more explicit.

  Whereas previously you would do this:

  ```js
  <Checkbox
    ...supportedCheckboxProps
    'data-testid'='test-checkbox'
  />
  ```

  Now you would leverage the overrides prop to pass these props down to the `<HiddenCheckbox/>`
  component like so:

  ```js
  <Checkbox
    ...supportedCheckboxProps
    overrides={{
      HiddenCheckbox:{
        attributesFn: () => ({ 'data-testid': 'test-checkbox' })
      }
    }}
  />
  ```

## 8.1.6

### Patch Changes

- [patch][556c413643](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/556c413643):

  Fixes the title size of the Atlaskit documentation messages.

## 8.1.5

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 8.1.4

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 8.1.3

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/button@13.0.9
  - @atlaskit/section-message@4.0.5
  - @atlaskit/icon@19.0.0

## 8.1.2

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/button@13.0.8
  - @atlaskit/icon@18.0.0

## 8.1.1

- [patch][b0ef06c685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0ef06c685):
  - This is just a safety release in case anything strange happened in in the previous one. See Pull
    Request #5942 for details

## 8.1.0

- [minor][35405c3362](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35405c3362):

  Currently on the Atlaskit website, we are using section messages for developer preview at several
  places. In addition, as we recently removed couple of components from the Atlaskit service desk,
  we need to indicate if the component is intended for Atlassian first. Hence, We added another
  section message that will warn about the usage.

  Now, in your docs, you can directly import those section messages to inform your customers.

  ## Usage:
  - <AtlassianInternalWarning /> is the section message that warns about Atlassian usage.
  - <DevPreviewWarning> is the section message that warns about the componenent readiness.

  - If you add the two section messages, meaning the component is Atlassian only and in dev preview:
    `import { AtlassianInternalWarning, DevPreviewWarning } from '@atlaskit/docs/src/SectionMessages';`

  ````${(
      <>
      <div style={{ marginBottom: '0.5rem'}}>
      <AtlassianInternalWarning />
      </div>
      <div style={{ marginTop: '0.5rem'}}>
        <DevPreviewWarning />
      </div>
      </>
    )}```

  - If you need one component, just import the requested one: `${( <AtlassianInternalWarning />)}`

  ````

- Updated dependencies
  [97bfe81ec8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97bfe81ec8):
  - @atlaskit/code@11.0.0

## 8.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

## 7.0.4

- [patch][d3cad2622e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d3cad2622e):
  - Removes babel-runtime in favour of @babel/runtime

## 7.0.3

- Updated dependencies
  [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
  - @atlaskit/button@12.0.3
  - @atlaskit/code@9.0.1
  - @atlaskit/icon@16.0.9
  - @atlaskit/theme@8.1.7

## 7.0.2

- Updated dependencies
  [1e826b2966](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e826b2966):
  - @atlaskit/icon@16.0.8
  - @atlaskit/theme@8.1.6
  - @atlaskit/button@12.0.0

## 7.0.1

- Updated dependencies
  [9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - @atlaskit/icon@16.0.5
  - @atlaskit/theme@8.0.1
  - @atlaskit/button@11.0.0

## 7.0.0

- [major][76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - Drop ES5 from all the flow modules

  ### Dropping CJS support in all @atlaskit packages

  As a breaking change, all @atlaskit packages will be dropping cjs distributions and will only
  distribute esm. This means all distributed code will be transpiled, but will still contain
  `import` and `export` declarations.

  The major reason for doing this is to allow us to support multiple entry points in packages, e.g:

  ```js
  import colors from `@atlaskit/theme/colors`;
  ```

  Previously this was sort of possible for consumers by doing something like:

  ```js
  import colors from `@atlaskit/theme/dist/esm/colors`;
  ```

  This has a couple of issues. 1, it treats the file system as API making internal refactors harder,
  we have to worry about how consumers might be using things that aren't _actually_ supposed to be
  used. 2. We are unable to do this _internally_ in @atlaskit packages. This leads to lots of
  packages bundling all of theme, just to use a single color, especially in situations where tree
  shaking fails.

  To support being able to use multiple entrypoints internally, we unfortunately cannot have
  multiple distributions as they would need to have very different imports from of their own
  internal dependencies.

  ES Modules are widely supported by all modern bundlers and can be worked around in node
  environments.

  We may choose to revisit this solution in the future if we find any unintended condequences, but
  we see this as a pretty sane path forward which should lead to some major bundle size decreases,
  saner API's and simpler package architecture.

  Please reach out to #fabric-build (if in Atlassian) or create an issue in
  [Design System Support](https://ecosystem.atlassian.net/secure/CreateIssue.jspa?pid=24670) (for
  external) if you have any questions or queries about this.

## 6.0.2

- [patch][050e08173f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/050e08173f):
  - Add missing import for codesandboxer

## 6.0.1

- Updated dependencies
  [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
  - @atlaskit/button@10.1.2
  - @atlaskit/icon@16.0.0

## 6.0.0

- [major][58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - Use latest version of pretty-proptypes - this is incompatible with `extract-react-types`
    versions under `0.15.0`

## 5.2.3

- Updated dependencies [d13242d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13242d):
  - @atlaskit/button@10.0.4
  - @atlaskit/code@8.2.1
  - @atlaskit/icon@15.0.1
  - @atlaskit/theme@7.0.0

## 5.2.2

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
  - @atlaskit/button@10.0.1
  - @atlaskit/icon@15.0.0

## 5.2.1

- Updated dependencies [6998f11](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6998f11):
  - @atlaskit/icon@14.6.1
  - @atlaskit/theme@6.2.1
  - @atlaskit/button@10.0.0

## 5.2.0

- [minor] Add ErrorBoundary to Examples so that errors in Example components don't leak out onto the
  containing page when embedding examples within docs.
  [5131102](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5131102)

## 5.1.0

- [minor] Example component now accepts a packageName. This prop is now required
  [7a8278d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7a8278d)

## 5.0.8

- [patch] Updated dependencies
  [65c6514](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65c6514)
  - @atlaskit/button@9.0.13
  - @atlaskit/icon@14.0.0

## 5.0.7

- [patch] Upgrade extract-react-types to add TypeScript support.
  [c742e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c742e5a)

## 5.0.6

- [patch] Updated dependencies
  [df22ad8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df22ad8)
  - @atlaskit/theme@6.0.0
  - @atlaskit/icon@13.2.5
  - @atlaskit/code@8.0.1
  - @atlaskit/button@9.0.6

## 5.0.5

- [patch] Updated dependencies
  [f9c0cdb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c0cdb)
  - @atlaskit/code@8.0.0

## 5.0.4

- [patch] Export a modified replaceImport function
  [18f2701](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18f2701)
- [none] Updated dependencies
  [18f2701](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18f2701)

## 5.0.3

- [patch] Update pretty-proptypes
  [c7e484c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c7e484c)
- [none] Updated dependencies
  [c7e484c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c7e484c)

## 5.0.2

- [patch] Updated dependencies
  [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
  - @atlaskit/icon@13.2.2
  - @atlaskit/button@9.0.4
  - @atlaskit/theme@5.1.2
  - @atlaskit/code@7.0.2

## 5.0.1

- [patch] Move analytics tests and replace elements to core
  [49d4ab4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49d4ab4)
- [none] Updated dependencies
  [49d4ab4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49d4ab4)
  - @atlaskit/button@9.0.2

## 5.0.0

- [major] Updates to React ^16.4.0
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- [major] Updated dependencies
  [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
  - @atlaskit/button@9.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/code@7.0.0
  - @atlaskit/icon@13.0.0
- [major] Updated dependencies
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
  - @atlaskit/button@9.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/code@7.0.0
  - @atlaskit/icon@13.0.0

## 4.2.2

- [patch] Add missing dependencies to packages to get the website to build
  [99446e3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/99446e3)

- [none] Updated dependencies
  [99446e3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/99446e3)
- [none] Updated dependencies
  [9bac948](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9bac948)

## 4.2.1

- [patch] Updated dependencies
  [eee2d45](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/eee2d45)
  - @atlaskit/code@6.0.0

## 4.2.0

- [minor] Added upgrade guide, updated atlaskit/docs dep on react-markings to expose md parser
  customisations [aef4aea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/aef4aea)
- [none] Updated dependencies
  [aef4aea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/aef4aea)

## 4.1.1

- [patch] Update changelogs to remove duplicate
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
- [none] Updated dependencies
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
  - @atlaskit/theme@4.0.3
  - @atlaskit/icon@12.1.1
  - @atlaskit/code@5.0.3

## 4.1.0

- [none] Updated dependencies
  [9d20f54](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d20f54)
  - @atlaskit/icon@12.1.0
  - @atlaskit/theme@4.0.2
  - @atlaskit/code@5.0.2

## 4.0.1

- [patch] Updated dependencies
  [223cd67](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/223cd67)
  - @atlaskit/icon@12.0.1
  - @atlaskit/theme@4.0.1
  - @atlaskit/code@5.0.1

## 4.0.0

- [major] makes styled-components a peer dependency and upgrades version range from 1.4.6 - 3 to
  ^3.2.6 [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
- [patch] Updated dependencies
  [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
  - @atlaskit/icon@12.0.0
  - @atlaskit/theme@4.0.0
  - @atlaskit/code@5.0.0

## 3.0.4

- [patch] Updated dependencies
  [d662caa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d662caa)
  - @atlaskit/icon@11.3.0
  - @atlaskit/theme@3.2.2
  - @atlaskit/code@4.0.4

## 3.0.3

## 3.0.2

- [patch] Upgrade pretty proptypes
  [0ad9962](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0ad9962)

## 3.0.1

- [patch] Switch to using pretty-proptypes
  [2b08b6b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2b08b6b)

## 3.0.0

- [major] Bump to React 16.3.
  [4251858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4251858)

## 2.6.2

- [patch] Update look and feel of collapsed props
  [e42d92e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e42d92e)

## 2.6.1

- [patch] Props with default values are not marked as required
  [d00499f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d00499f)

## 2.6.0

- [minor] Add prop to allow proptype shape to be hidden
  [3150228](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3150228)

## 2.5.5

- [patch] Docs now handle props of nested intersections, and remove console errors
  [fd2d099](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fd2d099)

## 2.5.4

- [patch] Make header not display when passed a string
  [cff04f2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cff04f2)

## 2.5.3

- [patch] Add converter for intersection in prettyPropType
  [0d6b5fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0d6b5fa)

## 2.5.2

- [patch] Re-releasing due to potentially broken babel release
  [9ed0bba](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9ed0bba)

## 2.5.1

- [patch] Update kind2string dependency to 0.3.1
  [2c432fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2c432fd)

## 2.5.0

- [minor] Update styled-components dependency to support versions 1.4.6 - 3
  [ceccf30](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ceccf30)

## 2.4.3

- [patch] updated the repository url to https://bitbucket.org/atlassian/atlaskit-mk-2
  [1e57e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e57e5a)

## 2.4.2

- [patch] Refactor code helper function to fix React re-render bug.
  [8dcb772](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8dcb772)

## 2.4.1

## 2.4.0

- [minor] Add React 16 support.
  [12ea6e4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/12ea6e4)

## 2.3.0

- [minor] Added support for JSX Elements in default prop declarations
  [8030309](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8030309)

## 2.2.0

- [minor] Props component now understands how to parse members of the Array type
  [3eebe75](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3eebe75)

## 2.1.1

- [patch] Convert function parameters
  [f6c5a21](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f6c5a21)
- [patch] Convert function parameters
  [f6c5a21](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f6c5a21)

## 2.1.0

- [minor] corrected types and added heading option to props
  [bdf39b3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bdf39b3)
- [minor] corrected types and added heading option to props
  [bdf39b3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bdf39b3)

## 2.0.0

- [major] Now renders default props, consumes breaking change from extract-react-types
  [df9fa94](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df9fa94)
- [major] Now renders default props, consumes breaking change from extract-react-types
  [df9fa94](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df9fa94)

## 1.0.1

- [patch] Releasing 1.x as this is now stable
  [0b87d5c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0b87d5c)
- [patch] Releasing 1.x as this is now stable
  [0b87d5c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0b87d5c)

## 0.0.7

- [patch] Bump version of @atlaskit/docs everywhere
  [9a0ea18](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9a0ea18)
- [patch] Bump version of @atlaskit/docs everywhere
  [9a0ea18](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9a0ea18)
- [patch] Update react-markings dependency
  [71d0703](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/71d0703)
- [patch] Update react-markings dependency
  [71d0703](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/71d0703)

## 0.0.6

- [patch] bump icon dependency
  [da14956](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da14956)
- [patch] bump icon dependency
  [da14956](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da14956)

## 0.0.5

- [patch] bump consumer versions for release
  [c730a1c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c730a1c)
- [patch] bump consumer versions for release
  [c730a1c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c730a1c)
- [patch] Add documentation to editor core; introduce code formatting method to docs
  [a1c7e56](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1c7e56)
- [patch] Add documentation to editor core; introduce code formatting method to docs
  [a1c7e56](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1c7e56)

## 0.0.4

- [patch] Use correct dependencies [7b178b1](7b178b1)
- [patch] Use correct dependencies [7b178b1](7b178b1)
- [patch] Adding responsive behavior to the editor. [e0d9867](e0d9867)
- [patch] Adding responsive behavior to the editor. [e0d9867](e0d9867)
