# @atlaskit/feedback-collector

## 16.28.0

### Minor Changes

- [`b893135b9e623`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b893135b9e623) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.27.0

### Minor Changes

- [`023e96bab77f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/023e96bab77f1) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.26.1

### Patch Changes

- [`1829efb9dcb91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1829efb9dcb91) -
  Behind `platform_feedback_collector_async_identity_fix`, show the contact and research opt-in
  checkboxes after identity lookup succeeds. Preserve explicit anonymity, unchecked consent
  defaults, and the feedback draft without requesting identity during render.

## 16.26.0

### Minor Changes

- [`b21e59912c492`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b21e59912c492) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.25.0

### Minor Changes

- [`50d1dacac278a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50d1dacac278a) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.24.0

### Minor Changes

- [`a37bb2c588b08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a37bb2c588b08) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.23.1

### Patch Changes

- [`13da9699a93d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13da9699a93d5) -
  Use the wording shipped by the terminology refresh.

## 16.23.0

### Minor Changes

- [`d41a48c876cc8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d41a48c876cc8) -
  Add an optional `entrypointUiVersion` prop to override the component version recorded with
  feedback. Existing consumers retain the package-version default. MCP settings supplies Admin Hub
  feedback source attribution behind `mcp-settings-give-feedback-button`.

## 16.22.0

### Minor Changes

- [`b7b72d2682bad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7b72d2682bad) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.21.0

### Minor Changes

- [`3b1e9ad967f78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b1e9ad967f78) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.20.0

### Minor Changes

- [`0ce7e72a60b84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ce7e72a60b84) -
  Add an optional `customOptInContent` prop, rendered with the opt-in checkboxes once a feedback
  type is selected.

## 16.19.1

### Patch Changes

- Updated dependencies

## 16.19.0

### Minor Changes

- [`baf6a917db0d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baf6a917db0d1) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.18.0

### Minor Changes

- [`02f6d024ef4fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02f6d024ef4fa) -
  Add an optional `width` prop to `FeedbackCollector` and `FeedbackForm`. It accepts the named sizes
  of `@atlaskit/modal-dialog` (`small`, `medium`, `large` or `x-large`) and is passed to the modal
  dialog. When it is not set the dialog keeps its current default width.

## 16.17.0

### Minor Changes

- [`3b59615eac12f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b59615eac12f) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.16.1

### Patch Changes

- [`8ad73ab706752`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ad73ab706752) -
  Remove the `ak_feedback_collector_hide_required_summary` feature gate. The feedback form now
  always honors `showRequiredFieldsSummary`, showing the required-fields summary by default and
  hiding it when the prop is false.

## 16.16.0

### Minor Changes

- [`8debc8c04f14c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8debc8c04f14c) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.15.0

### Minor Changes

- [`6f0e3e4fc7830`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f0e3e4fc7830) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.14.0

### Minor Changes

- [`b979dce3f53a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b979dce3f53a4) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.13.0

### Minor Changes

- [`099da3237853e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/099da3237853e) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.12.3

### Patch Changes

- [`a246ea38c543c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a246ea38c543c) -
  Cleanup `feature_gate` `platform-design_system_team-form_conversion`. The simplified
  `@atlaskit/form` markup is now the only code path, and the `migrate-to-simplified-form` codemod no
  longer wraps its output in a feature gate.
- Updated dependencies

## 16.12.2

### Patch Changes

- Updated dependencies

## 16.12.1

### Patch Changes

- Updated dependencies

## 16.12.0

### Minor Changes

- [`3f092027a5956`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f092027a5956) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.11.2

### Patch Changes

- Updated dependencies

## 16.11.1

### Patch Changes

- Updated dependencies

## 16.11.0

### Minor Changes

- [`243f107ca4fc8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/243f107ca4fc8) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.10.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 16.9.2

### Patch Changes

- [`6f66af09bd361`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f66af09bd361) -
  Cleanup feature gate `ak_feedback_collector_select_escape`. The feedback type select now always
  prevents Escape key propagation when its menu is open.

## 16.9.1

### Patch Changes

- [`2543c8b0416d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2543c8b0416d7) -
  Cleanup feature gate `fun-2435_improve_feedback_collector_copy`. The contact opt-in checkbox
  always uses the copy explaining that consent is required to receive a reply.

## 16.9.0

### Minor Changes

- [`d6496db5d242e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6496db5d242e) -
  [ux] Behind the `fun-2435_improve_feedback_collector_copy` feature gate, the contact opt-in
  checkbox copy now explains that consent is required to receive a reply, and that Atlassian teams
  may ask for more details about the reported experience.

## 16.8.1

### Patch Changes

- Updated dependencies

## 16.8.0

### Minor Changes

- [`d82e5d7f2fe7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d82e5d7f2fe7c) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.7.3

### Patch Changes

- Updated dependencies

## 16.7.2

### Patch Changes

- Updated dependencies

## 16.7.1

### Patch Changes

- Updated dependencies

## 16.7.0

### Minor Changes

- [`6ec59d952d937`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ec59d952d937) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.6.2

### Patch Changes

- [`38d753092aa79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38d753092aa79) -
  Fix feedback collector translations failing to load. The locale messages loader now resolves
  bundles through an explicit per-locale loader map instead of a free-form dynamic import that
  generated non-existent async chunk URLs in some builds (causing the dialog to silently fall back
  to English). The fix is behind the `fun-2388_fix_feedback_collector_i18n` gate; when the gate is
  off the previous loading behaviour is preserved.
- Updated dependencies

## 16.6.1

### Patch Changes

- [`a3bf20a2ec9f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3bf20a2ec9f1) -
  Stop Escape from closing the feedback dialog when dismissing the feedback type dropdown.

## 16.6.0

### Minor Changes

- [`e8b3f04d788a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8b3f04d788a2) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.5.0

### Minor Changes

- [`b9a7b3350402b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9a7b3350402b) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 16.4.2

### Patch Changes

- Updated dependencies

## 16.4.1

### Patch Changes

- Updated dependencies

## 16.4.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 16.3.0

### Minor Changes

- [`c01a4725bff2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c01a4725bff2a) -
  Wrap atlaskit form ErrorMessage components with MessageWrapper so validation messages are
  accessible to assistive technology (ENGHEALTH-58254)

## 16.2.0

### Minor Changes

- [`84e6b9695a7ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84e6b9695a7ca) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 16.1.2

### Patch Changes

- [`309a7bd882781`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/309a7bd882781) -
  Add a dialogRef prop for accessing the rendered feedback dialog container.

## 16.1.1

### Patch Changes

- Updated dependencies

## 16.1.0

### Minor Changes

- [`fa57ab7543ad8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa57ab7543ad8) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

### Patch Changes

- Updated dependencies

## 16.0.0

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

## 15.6.0

### Minor Changes

- [`fcbbf3c80f95a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcbbf3c80f95a) -
  [ux] AX-2068 — Announce feedback collector validation errors to screen readers and move focus to
  the first invalid field on failed submit by delegating validation to @atlaskit/form's built-in
  Field validate API.

### Patch Changes

- Updated dependencies

## 15.5.0

### Minor Changes

- [`7bbde375a3b30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bbde375a3b30) -
  Add onCancel callback to FeedbackCollector and FeedbackForm

## 15.4.0

### Minor Changes

- [`4cffc70fa1cfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cffc70fa1cfe) -
  Add onCancel callback to FeedbackCollector and FeedbackForm

## 15.3.0

### Minor Changes

- [`ffa7b21ccc11b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffa7b21ccc11b) -
  A11Y fix (A11Y-31065): Remove inappropriate `aria-hidden={false}` and `hidden` attributes from
  `<legend>` elements inside the opt-in options `<fieldset>` in FeedbackForm. The `hidden` HTML
  attribute removes elements from the accessibility tree regardless of `aria-hidden`, causing screen
  readers to miss the fieldset group label "Atlassian opt-in options". Replaced with a standard
  visually-hidden CSS pattern so the legend is accessible to screen readers but not visible on
  screen.

## 15.2.1

### Patch Changes

- Updated dependencies

## 15.2.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

## 15.1.1

### Patch Changes

- Updated dependencies

## 15.1.0

### Minor Changes

- [`a8e9bef6d418f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8e9bef6d418f) -
  Remove flag to increase accessibility in links.

### Patch Changes

- Updated dependencies

## 15.0.0

### Major Changes

- [`d2e14ba5ae9fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2e14ba5ae9fc) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

## 14.7.0

### Minor Changes

- [`e52fd53a473c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e52fd53a473c5) -
  Update i18n NPM package versions for discovery,navigation,web-platform,bitbucket,policy-platform
  (Group 14)

## 14.6.23

### Patch Changes

- Updated dependencies

## 14.6.22

### Patch Changes

- Updated dependencies

## 14.6.21

### Patch Changes

- [`8f1a80e10b1d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f1a80e10b1d7) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 14.6.20

### Patch Changes

- Updated dependencies

## 14.6.19

### Patch Changes

- [`b35eb5f6a4e6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b35eb5f6a4e6a) -
  Remove now inert `autoFocus` prop from modal dialog components.

## 14.6.18

### Patch Changes

- Updated dependencies

## 14.6.17

### Patch Changes

- Updated dependencies

## 14.6.16

### Patch Changes

- Updated dependencies

## 14.6.15

### Patch Changes

- Updated dependencies

## 14.6.14

### Patch Changes

- Updated dependencies

## 14.6.13

### Patch Changes

- Updated dependencies

## 14.6.12

### Patch Changes

- [`9123fad528082`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9123fad528082) -
  Icon entry point migration update

## 14.6.11

### Patch Changes

- [`6a82d7964a37b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a82d7964a37b) -
  Icon entrypoint migration
- Updated dependencies

## 14.6.10

### Patch Changes

- Updated dependencies

## 14.6.9

### Patch Changes

- [`8ebe198b3a2a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ebe198b3a2a1) -
  [ux] Add an optional prop to show / hide the required fields summary

## 14.6.8

### Patch Changes

- [`8f64685a7b727`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f64685a7b727) -
  Remove duplicated inert `aria-required` attribute from Field components.

## 14.6.7

### Patch Changes

- [`402214c8af293`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/402214c8af293) -
  Suppress i18n errors

## 14.6.6

### Patch Changes

- Updated dependencies

## 14.6.5

### Patch Changes

- Updated dependencies

## 14.6.4

### Patch Changes

- [`22069f5ef5d73`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22069f5ef5d73) -
  We are testing a refactor of internal components behind a feature flag. If this is successful, it
  will be landed in a future release.

## 14.6.3

### Patch Changes

- Updated dependencies

## 14.6.2

### Patch Changes

- Updated dependencies

## 14.6.1

### Patch Changes

- [`411addc8f1770`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/411addc8f1770) -
  Migrate elements, search, smart-experiences, web-platform, forge, jql and bitbucket pkgs to use
  i18n NPM pkgs from Traduki
- Updated dependencies

## 14.6.0

### Minor Changes

- [`49f87eed70de3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49f87eed70de3) -
  Move the links out of the label for feedback collector checkbox

### Patch Changes

- Updated dependencies

## 14.5.0

### Minor Changes

- [`69d2f5eec10d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69d2f5eec10d0) -
  Revert the changes on moving the link outside label

## 14.4.1

### Patch Changes

- Updated dependencies

## 14.4.0

### Minor Changes

- [`2b6afea21ef37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b6afea21ef37) -
  Move the privacy policy link out of the label element
- [`fe108a4620163`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe108a4620163) -
  Product/App term refresh

## 14.3.4

### Patch Changes

- [`94ba8d27dba35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ba8d27dba35) -
  [ux] enable the submit button by default for a11y, validate and prevent submission if required
  fields are not complete

## 14.3.3

### Patch Changes

- Updated dependencies

## 14.3.2

### Patch Changes

- Updated dependencies

## 14.3.1

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 14.3.0

### Minor Changes

- [#177991](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177991)
  [`309e093d70774`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/309e093d70774) -
  [ux] [ED-28358] add disableSubmitButton prop to feedback collector

## 14.2.1

### Patch Changes

- Updated dependencies

## 14.2.0

### Minor Changes

- [#181068](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181068)
  [`4ad5dbe6ad18e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ad5dbe6ad18e) -
  added props update in Feedback Collector

## 14.1.4

### Patch Changes

- Updated dependencies

## 14.1.3

### Patch Changes

- Updated dependencies

## 14.1.2

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- Updated dependencies

## 14.1.0

### Minor Changes

- [#135478](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135478)
  [`f339dd107b10d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f339dd107b10d) -
  [ux] Add hasCloseButton prop to ModalHeader

## 14.0.9

### Patch Changes

- Updated dependencies

## 14.0.8

### Patch Changes

- Updated dependencies

## 14.0.7

### Patch Changes

- Updated dependencies

## 14.0.6

### Patch Changes

- Updated dependencies

## 14.0.5

### Patch Changes

- Updated dependencies

## 14.0.4

### Patch Changes

- Updated dependencies

## 14.0.3

### Patch Changes

- [#118604](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118604)
  [`7c7d655f4449b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c7d655f4449b) -
  [ux] Fixes experience with feedback collector where it cuts off in viewport by passing
  shouldScrollInViewport to Modal component

## 14.0.2

### Patch Changes

- Updated dependencies

## 14.0.1

### Patch Changes

- Updated dependencies

## 14.0.0

### Major Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

### Patch Changes

- Updated dependencies

## 13.15.6

### Patch Changes

- Updated dependencies

## 13.15.5

### Patch Changes

- Updated dependencies

## 13.15.4

### Patch Changes

- Updated dependencies

## 13.15.3

### Patch Changes

- Updated dependencies

## 13.15.2

### Patch Changes

- Updated dependencies

## 13.15.1

### Patch Changes

- Updated dependencies

## 13.15.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 13.14.5

### Patch Changes

- Updated dependencies

## 13.14.4

### Patch Changes

- Updated dependencies

## 13.14.3

### Patch Changes

- Updated dependencies

## 13.14.2

### Patch Changes

- Updated dependencies

## 13.14.1

### Patch Changes

- [#156593](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156593)
  [`99eefc50549ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/99eefc50549ec) -
  ff cleanup for accound id adding on feedback tickets

## 13.14.0

### Minor Changes

- [#153430](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153430)
  [`13a089a999dac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/13a089a999dac) -
  [ux] can now close the modal with escape key, autofocus removed

## 13.13.4

### Patch Changes

- Updated dependencies

## 13.13.3

### Patch Changes

- [#152189](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152189)
  [`331137e350753`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/331137e350753) -
  Cleaning up platform.custom-select-feedback-options_c61l9 FF

## 13.13.2

### Patch Changes

- [#143559](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143559)
  [`56dfbfe361f96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56dfbfe361f96) -
  Upgrade react-select from 5.4 to 5.8 and replace it with internal atlaskit/react-select
- [#143559](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143559)
  [`56dfbfe361f96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56dfbfe361f96) -
  Upgrade react-select from 5.4 to 5.8 and replace it with internal atlaskit/react-select
- Updated dependencies

## 13.13.1

### Patch Changes

- Updated dependencies

## 13.13.0

### Minor Changes

- [#144606](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144606)
  [`92e041153fa2e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/92e041153fa2e) -
  [ux] Enable new icons behind a feature flag.

## 13.12.1

### Patch Changes

- [#142062](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142062)
  [`3e38da9d60e87`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3e38da9d60e87) -
  Add user account id onto feedback ticket for jira

## 13.12.0

### Minor Changes

- [#141944](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141944)
  [`b8add80d52126`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b8add80d52126) -
  [ux] locale parameter is now required

## 13.11.0

### Minor Changes

- [`a5f64e450ae8c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a5f64e450ae8c) -
  Added an underline to in-product help links in the feedback collector for accessibility, behind a
  feature flag. Now the links will always be underlined, instead of only on hover. If this fix is
  successful it will be available in a later release.

## 13.10.2

### Patch Changes

- [#138125](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138125)
  [`e7e571e227493`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e7e571e227493) -
  bump react-dom version

## 13.10.1

### Patch Changes

- Updated dependencies

## 13.10.0

### Minor Changes

- [#135500](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135500)
  [`4bba3585bfc68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4bba3585bfc68) -
  updates type for shouldReturnFocus ref to match atlaskit

## 13.9.0

### Minor Changes

- [#135270](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135270)
  [`3a67dc3f9fd01`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3a67dc3f9fd01) -
  [ux] Accessibility fixes for opt-in checkboxes

## 13.8.0

### Minor Changes

- [#134833](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134833)
  [`4f83c556a5b97`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f83c556a5b97) -
  Add support for React 18

## 13.7.0

### Minor Changes

- [#132488](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132488)
  [`64f768ca3e89f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64f768ca3e89f) -
  [ux] return focus to calling element on modal close

### Patch Changes

- [#132488](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132488)
  [`64f768ca3e89f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64f768ca3e89f) -
  [ux] update a11y fix to accept ref instead of boolean

## 13.6.0

### Minor Changes

- [#132935](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132935)
  [`17c7225688fa0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/17c7225688fa0) -
  [ux] return focus to calling element on modal close

## 13.5.2

### Patch Changes

- Updated dependencies

## 13.5.1

### Patch Changes

- Updated dependencies

## 13.5.0

### Minor Changes

- [#126900](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126900)
  [`b2642337ea44b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b2642337ea44b) -
  update owner team

### Patch Changes

- Updated dependencies

## 13.4.2

### Patch Changes

- Updated dependencies

## 13.4.1

### Patch Changes

- [#119140](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119140)
  [`dbda45aec4c30`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dbda45aec4c30) -
  Migrated usages of deprecated button `UNSAFE` icon size props to new render prop.

## 13.4.0

### Minor Changes

- [#115204](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115204)
  [`5e05d478b8261`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e05d478b8261) -
  Add customFeedbackoptions to feedback collector as a prop

## 13.3.8

### Patch Changes

- Updated dependencies

## 13.3.7

### Patch Changes

- [#115437](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115437)
  [`58a645bff2002`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/58a645bff2002) -
  [ux] Update feedback type select input to include aria-required attribute

## 13.3.6

### Patch Changes

- Updated dependencies

## 13.3.5

### Patch Changes

- Updated dependencies

## 13.3.4

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component

## 13.3.3

### Patch Changes

- [#90546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90546)
  [`e3e2542b4963`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e3e2542b4963) -
  Update TypeScript type parameters when using `FormattedMessage` from `react-intl` to improve
  compatibility with React 18

## 13.3.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 13.3.1

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 13.3.0

### Minor Changes

- [#73940](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73940)
  [`4fcb78ece80f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4fcb78ece80f) -
  [ux] add aria-required prop to select dropdown; remove conflicting aria-describedby from checkbox

## 13.2.7

### Patch Changes

- [#68561](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68561)
  [`6a1919bf8400`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a1919bf8400) -
  Migrate packages to use declarative entry points

## 13.2.6

### Patch Changes

- Updated dependencies

## 13.2.5

### Patch Changes

- [#60029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60029)
  [`b9826ea49c47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9826ea49c47) -
  Update dependencies that were impacted by HOT-106483 to latest.

## 13.2.4

### Patch Changes

- [#56606](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56606)
  [`9a14ce6e5fe6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a14ce6e5fe6) - [ux]
  Add \* on the label of select field, and remove placeholder of textarea

## 13.2.3

### Patch Changes

- [#43918](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43918)
  [`d100ca42f46`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d100ca42f46) - Push
  model consumption configuration done for these packages

## 13.2.2

### Patch Changes

- Updated dependencies

## 13.2.1

### Patch Changes

- Updated dependencies

## 13.2.0

### Minor Changes

- [#43003](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43003)
  [`84ce39f5f04`](https://bitbucket.org/atlassian/atlassian-frontend/commits/84ce39f5f04) - Fix
  shouldShowOptInCheckboxes to not always return undefined

### Patch Changes

- Updated dependencies

## 13.1.3

### Patch Changes

- Updated dependencies

## 13.1.2

### Patch Changes

- [#42610](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42610)
  [`7170f800fda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7170f800fda) - [ux]
  A11y fix, add visual instruction for mandatory field in feedback collector for learning impaired
  users.

## 13.1.1

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [#42497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42497)
  [`3b2f9a50f1e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b2f9a50f1e) - [ux]
  Enable non anonymous feedback

### Patch Changes

- Updated dependencies

## 13.0.11

### Patch Changes

- [#41951](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41951)
  [`9a51206e182`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a51206e182) - Updates
  references to api-gateway Trello URLs to use trello.com or trellis.coffee.

## 13.0.10

### Patch Changes

- [#41653](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41653)
  [`eb1181aec97`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb1181aec97) - Fix
  label explicitly associated with select field, and add custom label name.

## 13.0.9

### Patch Changes

- [#41615](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41615)
  [`3ebd474ee6e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3ebd474ee6e) - bumping
  form dependency

## 13.0.8

### Patch Changes

- [#40820](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40820)
  [`92525eab97e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/92525eab97e) - Removed
  spread operator in react intl formatMessage() so babel-plugin-formatjs can extract corresponding
  messages

## 13.0.7

### Patch Changes

- [#40842](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40842)
  [`f80998d1dea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f80998d1dea) - Fix type
  issues for feedback-collectors

## 13.0.6

### Patch Changes

- [#39764](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39764)
  [`9ab9f14f503`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9ab9f14f503) - [ux]
  Adding linked label to the feedback topics select dropdown

## 13.0.5

### Patch Changes

- [#39163](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39163)
  [`8f7a65cea77`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8f7a65cea77) - [ux]
  Opens privacy policy link in new tab

## 13.0.4

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 13.0.3

### Patch Changes

- [#38252](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38252)
  [`026e8c5ae33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/026e8c5ae33) - [ux]
  Remove visible label

## 13.0.2

### Patch Changes

- [#38141](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38141)
  [`758e7d99631`](https://bitbucket.org/atlassian/atlassian-frontend/commits/758e7d99631) - Fixed
  submit button locking mechanism when the description field is hidden and a default description
  value has been provided

## 13.0.1

### Patch Changes

- [#35554](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35554)
  [`2441f8995ee`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2441f8995ee) - [ux]
  Allow close icon to be tab-selected. Issue type select still retains initial focus

## 13.0.0

### Major Changes

- [#34955](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34955)
  [`a823baa34dc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a823baa34dc) - Only
  send Atlassian Account ID, never use hashed email The `email` property has been removed, only an
  Atlassian Account ID will ever be sent in `aaidOrHash` to avoid interception and submitting
  feedback as another user.

## 12.2.3

### Patch Changes

- [#34959](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34959)
  [`db4b539c969`](https://bitbucket.org/atlassian/atlassian-frontend/commits/db4b539c969) - update
  internationalization formatting

## 12.2.2

### Patch Changes

- [#34951](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34951)
  [`a6e64a7df16`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a6e64a7df16) - [ux] fix
  opt-in messages

## 12.2.1

### Patch Changes

- [#34871](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34871)
  [`44d70ecadb6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/44d70ecadb6) - [ux] Fix
  enroll message

## 12.2.0

### Minor Changes

- [#34252](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34252)
  [`32649ca71ad`](https://bitbucket.org/atlassian/atlassian-frontend/commits/32649ca71ad) - [ux]
  Update the 'can be contacted' opt-in language

## 12.1.3

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies

## 12.1.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 12.1.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 12.1.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 12.0.0

### Major Changes

- [#32479](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32479)
  [`278c2413bf4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/278c2413bf4) - Adding
  and renaming properties to the component. This was introduced to support teams defining and using
  their own values for the checkboxes.

  If you overwrite the `canBeContactedDefaultValue` or `enrollInResearchDefaultValue`, you'll need
  to update the property name in use

  A recap of the changes to properties:

  `canBeContactedDefaultValue` -> `canBeContactedAgreeValue` `enrollInResearchDefaultValue` ->
  `enrollInResearchAgreeValue` (new) -> `canBeContactedDeclineValue` (new) ->
  `enrollInResearchDeclineValue`

## 11.0.0

### Major Changes

- [#29949](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29949)
  [`2753f3d9acc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2753f3d9acc) - Use
  entrypointId instead of embeddedKey and requestTypeId; use API v2

## 10.10.0

### Minor Changes

- [#29877](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29877)
  [`854cc74fad4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/854cc74fad4) - [ux] Fix
  padding around modal close icon

## 10.9.0

### Minor Changes

- [#29873](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29873)
  [`add53eec671`](https://bitbucket.org/atlassian/atlassian-frontend/commits/add53eec671) - [ux]
  Disabling the submit button while feedback is being submitted

## 10.8.3

### Patch Changes

- Updated dependencies

## 10.8.2

### Patch Changes

- [#29251](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29251)
  [`5c0a3df1927`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c0a3df1927) - [ux]
  Don't close feedback modal if escape key is pressed

## 10.8.1

### Patch Changes

- [#29129](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29129)
  [`89da7b835e1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/89da7b835e1) - [ux]
  Don't close if clicked outside modal, add 'x' button to header

## 10.8.0

### Minor Changes

- [#29096](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29096)
  [`9fcfa8846e9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9fcfa8846e9) - Add
  properties to allow custom feedback models

## 10.7.1

### Patch Changes

- [#28849](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28849)
  [`3b897f937e4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b897f937e4) - add
  option to exclude entitlement detail and email

## 10.7.0

### Minor Changes

- [#28756](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28756)
  [`27bfb6f0bb1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27bfb6f0bb1) - allow
  separate entries for gateway and feedback urls

## 10.6.10

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 10.6.9

### Patch Changes

- Updated dependencies

## 10.6.8

### Patch Changes

- Updated dependencies

## 10.6.7

### Patch Changes

- Updated dependencies

## 10.6.6

### Patch Changes

- Updated dependencies

## 10.6.5

### Patch Changes

- [#26424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26424)
  [`0c19f354255`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c19f354255) -
  Consolidate In Product Help & Self-Help Experiences ownership

## 10.6.4

### Patch Changes

- [#26473](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26473)
  [`086761a9ac0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/086761a9ac0) - always
  send credentials in fetch

## 10.6.3

### Patch Changes

- [#25502](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25502)
  [`9ecee5db726`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9ecee5db726) - Add
  support for Trello.

## 10.6.2

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 10.6.1

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 10.6.0

### Minor Changes

- [#22901](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22901)
  [`346e6dfc562`](https://bitbucket.org/atlassian/atlassian-frontend/commits/346e6dfc562) - Add
  imported Buffer as webpack workaround

## 10.5.3

### Patch Changes

- [#22401](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22401)
  [`92ec4fcb6f9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/92ec4fcb6f9) - [ux] Fix
  message translations not being displayed for the user's language.

## 10.5.2

### Patch Changes

- [#22022](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22022)
  [`8e34fbcfb52`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8e34fbcfb52) - Prevent
  unnecessary duplicate http call in feedback collector

## 10.5.1

### Patch Changes

- Updated dependencies

## 10.5.0

### Minor Changes

- [#21587](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21587)
  [`11dd69e5a0f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/11dd69e5a0f) - Fix
  details for Bitbucket Cloud feedback

## 10.4.1

### Patch Changes

- [#21216](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21216)
  [`55b7d39a841`](https://bitbucket.org/atlassian/atlassian-frontend/commits/55b7d39a841) - Send
  Cloud Tenant ID with feedback (if available)

## 10.4.0

### Minor Changes

- [#20901](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20901)
  [`271e4374f58`](https://bitbucket.org/atlassian/atlassian-frontend/commits/271e4374f58) - [ux] Add
  support for i18n

## 10.3.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 10.3.1

### Patch Changes

- Updated dependencies

## 10.3.0

### Minor Changes

- [#20102](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20102)
  [`7891017f3f9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7891017f3f9) - use hash
  of userid or email instead of sending PII

## 10.2.0

### Minor Changes

- [#20100](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20100)
  [`1781fc857bd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1781fc857bd) - add
  email from logged in user

## 10.1.0

### Minor Changes

- [#19962](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19962)
  [`b35b73e9670`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b35b73e9670) - Use
  correct requestTypeId for feedback collector

## 10.0.1

### Patch Changes

- Updated dependencies

## 10.0.0

### Major Changes

- [#19806](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19806)
  [`2f210d2f476`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2f210d2f476) - [ux] Add
  feedback button and place it above proforma form builder

## 9.0.2

### Patch Changes

- Updated dependencies

## 9.0.1

### Patch Changes

- [#19035](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19035)
  [`90a4afb3339`](https://bitbucket.org/atlassian/atlassian-frontend/commits/90a4afb3339) - Updating
  only a comment

## 9.0.0

### Major Changes

- [#18526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18526)
  [`de5ad5f78ba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de5ad5f78ba) - Use
  Stargate proxy instead of Cookie

### Patch Changes

- Updated dependencies

## 8.0.2

### Patch Changes

- [#16752](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16752)
  [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Updates
  usage of deprecated token names so they're aligned with the latest naming conventions. No UI or
  visual changes
- Updated dependencies

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

### Major Changes

- [#17576](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17576)
  [`286af9264f7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/286af9264f7) -
  **Note**: It is a re-release of the wrongly `patched` version `7.1.2` that should have been a
  `major` release.

  ## Breaking Changes

  The new `cookie` property is **required**. This is property is a simple string of the user's cloud
  session token. Please pass in the entire key/value pair of the cookie. Like:

  ```html
  <FeedbackCollector cookie={"cloud.session.token=...."} >
  ```

  This is used for getting Entitlement information about the user (used in feedback analysis) and
  for validating identities (see
  [VULN229258](https://asecurityteam.atlassian.net/browse/VULN-229258))

  ## Other changes
  - Uses new Feedback Collector API for data analysis
  - Data encoding

### Patch Changes

- Updated dependencies

## 7.1.3

### Patch Changes

- [#17475](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17475)
  [`c55c736ecea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c55c736ecea) - Patch
  VULN AFP-3486 AFP-3487 AFP-3488 AFP-3489

## 7.1.2

### Major Changes

_WRONG RELEASE TYPE - DON'T USE_

- [#15998](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15998)
  [`be25f4abde4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be25f4abde4) - ##
  Breaking Changes

  The new `cookie` property is **required**. This is property is a simple string of the user's cloud
  session token. Please pass in the entire key/value pair of the cookie. Like:

  ```html
  <FeedbackCollector cookie={"cloud.session.token=...."} >
  ```

  This is used for getting Entitlement information about the user (used in feedback analysis) and
  for validating identities (see
  [VULN-229258](https://asecurityteam.atlassian.net/browse/VULN-229258))

  ## Other changes
  - Uses new Feedback Collector API for data analysis
  - Data encoding

### Patch Changes

- [`f460cc7c411`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f460cc7c411) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving bundle size.
- Updated dependencies

## 7.1.1

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [#14319](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14319)
  [`dc5c87fae7d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc5c87fae7d) -
  Instrumented feedback-collector with the new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

### Patch Changes

- [`9e89e2d2731`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9e89e2d2731) -
  atlaskit/button has been moved from devDependency to dependency since it is require by runtime
  code
- [`cf853e39278`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf853e39278) - Internal
  changes to remove `@atlaskit/theme/math` usage.
- Updated dependencies

## 7.0.0

### Major Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`b000daa6f08`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b000daa6f08) - [ux]
  Refactor to use new modal dialog API. This includes button order being reversed so that the
  primary button is on the right.

### Patch Changes

- [`5fe6e21a9a0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5fe6e21a9a0) - [ux]
  Upgrade to the latest version of @atlaskit/modal-dialog. This change includes shifting the primary
  button in the footer of the modal to be on the right instead of the left.
- [`b90c0237824`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b90c0237824) - Update
  package.jsons to remove unused dependencies.
- Updated dependencies

## 6.2.0

### Minor Changes

- [#13302](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13302)
  [`d8083af448f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d8083af448f) - Updated
  flexibility for localisation and copy custimisation through additional optional props:
  description, title, submitButtonLabel, cancelButtonLabel, selectOptionDetails

### Patch Changes

- Updated dependencies

## 6.1.12

### Patch Changes

- Updated dependencies

## 6.1.11

### Patch Changes

- [#12880](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12880)
  [`378d1cef00f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/378d1cef00f) - Bump
  `@atlaskit/theme` to version `^11.3.0`.

## 6.1.10

### Patch Changes

- Updated dependencies

## 6.1.9

### Patch Changes

- [#12205](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12205)
  [`76f16d562bc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76f16d562bc) - Removed
  styled-components as a peerDependency

## 6.1.8

### Patch Changes

- [#11113](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11113)
  [`b71e86a459f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b71e86a459f) - [ux]
  fixes bug in feedback collector examples where flag would not autodismiss
- Updated dependencies

## 6.1.7

### Patch Changes

- [#9414](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9414)
  [`82f5dd62177`](https://bitbucket.org/atlassian/atlassian-frontend/commits/82f5dd62177) - Removed
  axios as a dev dependency since it's no longer used

## 6.1.6

### Patch Changes

- Updated dependencies

## 6.1.5

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 6.1.4

### Patch Changes

- Updated dependencies

## 6.1.3

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 6.1.2

### Patch Changes

- Updated dependencies

## 6.1.1

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [#4424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4424)
  [`ae57065429`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae57065429) - Updated
  flexibility for localisation and copy custimisation through additional optional props:
  showTypeField, feedbackTitle, feedbackTitleDetails, enrolInResearchLabel, canBeContactedLabel,
  summaryPlaceholder

### Patch Changes

- Updated dependencies

## 6.0.3

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 6.0.2

### Patch Changes

- [#3823](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3823)
  [`6262f382de`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6262f382de) - Use the
  'lodash' package instead of single-function 'lodash.\*' packages
- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 5.0.2

### Patch Changes

- [#2866](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2866)
  [`54a9514fcf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/54a9514fcf) - Build and
  supporting files will no longer be published to npm

## 5.0.1

### Patch Changes

- [patch][4a06a49210](https://bitbucket.org/atlassian/atlassian-frontend/commits/4a06a49210):

  Change imports to comply with Atlassian conventions- Updated dependencies
  [bf7a09790f](https://bitbucket.org/atlassian/atlassian-frontend/commits/bf7a09790f):

- Updated dependencies
  [6b8e60827e](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b8e60827e):
- Updated dependencies
  [449ef134b3](https://bitbucket.org/atlassian/atlassian-frontend/commits/449ef134b3):
- Updated dependencies
  [f6667f2909](https://bitbucket.org/atlassian/atlassian-frontend/commits/f6667f2909):
- Updated dependencies
  [9a534d6a74](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a534d6a74):
- Updated dependencies
  [2e52d035cd](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e52d035cd):
- Updated dependencies
  [57c0487a02](https://bitbucket.org/atlassian/atlassian-frontend/commits/57c0487a02):
- Updated dependencies
  [68ff159118](https://bitbucket.org/atlassian/atlassian-frontend/commits/68ff159118):
- Updated dependencies
  [6efb12e06d](https://bitbucket.org/atlassian/atlassian-frontend/commits/6efb12e06d):
- Updated dependencies
  [0059d26429](https://bitbucket.org/atlassian/atlassian-frontend/commits/0059d26429):
  - @atlaskit/flag@12.3.11
  - @atlaskit/button@13.3.11
  - @atlaskit/icon@20.1.1
  - @atlaskit/select@11.0.10
  - @atlaskit/logo@12.3.4
  - @atlaskit/modal-dialog@10.5.7
  - @atlaskit/navigation-next@8.0.4
  - @atlaskit/checkbox@10.1.11
  - @atlaskit/form@7.2.1

## 5.0.0

### Major Changes

- [major][5399d36ca2](https://bitbucket.org/atlassian/atlassian-frontend/commits/5399d36ca2):

  Feedback-collector has been converted to Typescript. TypeScript consumers will now get static type
  safety. Flow types are no longer provided. No API changes.

### Patch Changes

- Updated dependencies
  [4c6b8024c8](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c6b8024c8):
- Updated dependencies
  [eaad41d56c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eaad41d56c):
- Updated dependencies
  [a1bc1e6637](https://bitbucket.org/atlassian/atlassian-frontend/commits/a1bc1e6637):
- Updated dependencies
  [5ecbbaadb3](https://bitbucket.org/atlassian/atlassian-frontend/commits/5ecbbaadb3):
- Updated dependencies
  [c12ba5eb3e](https://bitbucket.org/atlassian/atlassian-frontend/commits/c12ba5eb3e):
- Updated dependencies
  [0603860c07](https://bitbucket.org/atlassian/atlassian-frontend/commits/0603860c07):
- Updated dependencies
  [c1992227dc](https://bitbucket.org/atlassian/atlassian-frontend/commits/c1992227dc):
  - @atlaskit/global-navigation@9.0.0
  - @atlaskit/navigation-next@8.0.0
  - @atlaskit/form@7.1.3
  - @atlaskit/flag@12.3.8
  - @atlaskit/icon@20.0.2
  - @atlaskit/checkbox@10.1.8

## 4.0.24

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/button@13.3.7
  - @atlaskit/checkbox@10.1.7
  - @atlaskit/flag@12.3.7
  - @atlaskit/form@7.1.2
  - @atlaskit/global-navigation@8.0.7
  - @atlaskit/icon@20.0.1
  - @atlaskit/logo@12.3.2
  - @atlaskit/modal-dialog@10.5.2
  - @atlaskit/navigation-next@7.3.7
  - @atlaskit/select@11.0.7
  - @atlaskit/textarea@2.2.4
  - @atlaskit/theme@9.5.1

## 4.0.23

### Patch Changes

- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
- Updated dependencies
  [91149b1e92](https://bitbucket.org/atlassian/atlassian-frontend/commits/91149b1e92):
  - @atlaskit/icon@20.0.0
  - @atlaskit/global-navigation@8.0.6
  - @atlaskit/form@7.1.1
  - @atlaskit/navigation-next@7.3.5
  - @atlaskit/flag@12.3.6
  - @atlaskit/logo@12.3.1
  - @atlaskit/modal-dialog@10.5.1
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6
  - @atlaskit/checkbox@10.1.6
  - @atlaskit/select@11.0.6

## 4.0.22

### Patch Changes

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  Pull in update to form to fix a bug which could cause the internal fieldId to be incorrectly set-
  Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
  - @atlaskit/select@11.0.3
  - @atlaskit/form@7.0.0
  - @atlaskit/checkbox@10.1.4
  - @atlaskit/modal-dialog@10.5.0
  - @atlaskit/navigation-next@7.3.0
  - @atlaskit/textarea@2.2.3

## 4.0.21

### Patch Changes

- [patch][3a20e9a596](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3a20e9a596):

  Make PopupSelect correctly pass props. Forcing update of @atlaskit/select for all other packages-
  Updated dependencies
  [3a20e9a596](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3a20e9a596):
  - @atlaskit/select@11.0.2
  - @atlaskit/navigation-next@7.1.3

## 4.0.20

- Updated dependencies
  [30acc30979](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/30acc30979):
  - @atlaskit/form@6.3.2
  - @atlaskit/modal-dialog@10.3.6
  - @atlaskit/navigation-next@7.1.1
  - @atlaskit/select@11.0.0
  - @atlaskit/button@13.3.4
  - @atlaskit/logo@12.2.2

## 4.0.19

- Updated dependencies
  [4778521db3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4778521db3):
  - @atlaskit/global-navigation@8.0.4
  - @atlaskit/navigation-next@7.0.0

## 4.0.18

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 4.0.17

- Updated dependencies
  [97bab7fd28](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97bab7fd28):
  - @atlaskit/button@13.3.1
  - @atlaskit/form@6.2.3
  - @atlaskit/global-navigation@8.0.1
  - @atlaskit/modal-dialog@10.3.1
  - @atlaskit/select@10.1.1
  - @atlaskit/checkbox@10.0.0
  - @atlaskit/docs@8.1.7

## 4.0.16

### Patch Changes

- [patch][738e9f87ff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/738e9f87ff):

  FeedbackCollector: Fix regression to ensure the network request fires. Ignore linting rule instead
  of clearing timeout on unmount.

## 4.0.15

### Patch Changes

- [patch][2b158873d1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2b158873d1):

  Add linting rule to prevent unsafe usage of setTimeout within React components.

## 4.0.14

- Updated dependencies
  [f0305e1b06](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f0305e1b06):
  - @atlaskit/navigation-next@6.6.3
  - @atlaskit/global-navigation@8.0.0

## 4.0.13

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 4.0.12

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 4.0.11

### Patch Changes

- [patch][708028db86](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/708028db86):

  Change all the imports to theme in Core to use multi entry points

## 4.0.10

### Patch Changes

- [patch][de35ce8c67](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/de35ce8c67):

  Updates component maintainers

## 4.0.9

- Updated dependencies
  [790e66bece](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/790e66bece):
  - @atlaskit/button@13.0.11
  - @atlaskit/form@6.1.4
  - @atlaskit/logo@12.1.1
  - @atlaskit/modal-dialog@10.0.10
  - @atlaskit/navigation-next@6.3.4
  - @atlaskit/select@10.0.0

## 4.0.8

- Updated dependencies
  [87a2638655](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/87a2638655):
  - @atlaskit/button@13.0.10
  - @atlaskit/form@6.1.2
  - @atlaskit/modal-dialog@10.0.8
  - @atlaskit/select@9.1.10
  - @atlaskit/checkbox@9.0.0

## 4.0.7

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/docs@8.1.3
  - @atlaskit/button@13.0.9
  - @atlaskit/checkbox@8.0.5
  - @atlaskit/form@6.1.1
  - @atlaskit/flag@12.0.10
  - @atlaskit/global-navigation@7.3.1
  - @atlaskit/modal-dialog@10.0.7
  - @atlaskit/navigation-next@6.3.2
  - @atlaskit/select@9.1.8
  - @atlaskit/icon@19.0.0

## 4.0.6

### Patch Changes

- [patch][4615439434](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4615439434):

  index.ts will now be ignored when publishing to npm

## 4.0.5

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/docs@8.1.2
  - @atlaskit/button@13.0.8
  - @atlaskit/checkbox@8.0.2
  - @atlaskit/flag@12.0.4
  - @atlaskit/form@6.0.5
  - @atlaskit/global-navigation@7.2.4
  - @atlaskit/modal-dialog@10.0.4
  - @atlaskit/navigation-next@6.0.8
  - @atlaskit/select@9.1.5
  - @atlaskit/icon@18.0.0

## 4.0.4

- Updated dependencies
  [70862830d6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/70862830d6):
  - @atlaskit/button@13.0.6
  - @atlaskit/form@6.0.4
  - @atlaskit/modal-dialog@10.0.2
  - @atlaskit/select@9.1.4
  - @atlaskit/checkbox@8.0.0
  - @atlaskit/icon@17.2.0
  - @atlaskit/theme@9.1.0

## 4.0.3

- Updated dependencies
  [06c5cccf9d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06c5cccf9d):
  - @atlaskit/form@6.0.3
  - @atlaskit/global-navigation@7.2.2
  - @atlaskit/icon@17.1.2
  - @atlaskit/navigation-next@6.0.5
  - @atlaskit/select@9.1.2
  - @atlaskit/modal-dialog@10.0.0

## 4.0.2

- Updated dependencies
  [238b65171f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/238b65171f):
  - @atlaskit/flag@12.0.0

## 4.0.1

- Updated dependencies
  [4b07b57640](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4b07b57640):
  - @atlaskit/button@13.0.2
  - @atlaskit/global-navigation@7.1.1
  - @atlaskit/icon@17.0.2
  - @atlaskit/navigation-next@6.0.2
  - @atlaskit/select@9.1.1
  - @atlaskit/logo@12.0.0

## 4.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

## 3.0.6

- Updated dependencies
  [dd95622388](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd95622388):
  - @atlaskit/form@5.2.10
  - @atlaskit/textarea@1.0.0

## 3.0.5

- Updated dependencies
  [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
  - @atlaskit/docs@7.0.3
  - @atlaskit/button@12.0.3
  - @atlaskit/checkbox@6.0.4
  - @atlaskit/flag@10.0.6
  - @atlaskit/form@5.2.7
  - @atlaskit/global-navigation@6.2.9
  - @atlaskit/icon@16.0.9
  - @atlaskit/logo@10.0.4
  - @atlaskit/modal-dialog@8.0.7
  - @atlaskit/navigation-next@5.1.5
  - @atlaskit/section-message@2.0.3
  - @atlaskit/select@8.1.1
  - @atlaskit/textarea@0.4.4
  - @atlaskit/theme@8.1.7

## 3.0.4

- Updated dependencies
  [1e826b2966](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e826b2966):
  - @atlaskit/docs@7.0.2
  - @atlaskit/checkbox@6.0.3
  - @atlaskit/flag@10.0.5
  - @atlaskit/form@5.2.5
  - @atlaskit/global-navigation@6.2.8
  - @atlaskit/icon@16.0.8
  - @atlaskit/logo@10.0.3
  - @atlaskit/modal-dialog@8.0.6
  - @atlaskit/navigation-next@5.1.4
  - @atlaskit/section-message@2.0.2
  - @atlaskit/select@8.0.5
  - @atlaskit/textarea@0.4.1
  - @atlaskit/theme@8.1.6
  - @atlaskit/button@12.0.0

## 3.0.3

- [patch][4c6816d81b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4c6816d81b):
  - Fix type from typeFiedlId to typeFieldId

## 3.0.2

- Updated dependencies
  [f504850fe2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f504850fe2):
  - @atlaskit/form@5.2.4
  - @atlaskit/textarea@0.4.0

## 3.0.1

- Updated dependencies
  [9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - @atlaskit/docs@7.0.1
  - @atlaskit/checkbox@6.0.1
  - @atlaskit/flag@10.0.1
  - @atlaskit/form@5.2.1
  - @atlaskit/global-navigation@6.1.1
  - @atlaskit/icon@16.0.5
  - @atlaskit/logo@10.0.1
  - @atlaskit/modal-dialog@8.0.2
  - @atlaskit/navigation-next@5.0.1
  - @atlaskit/section-message@2.0.1
  - @atlaskit/select@8.0.3
  - @atlaskit/theme@8.0.1
  - @atlaskit/button@11.0.0
  - @atlaskit/textarea@0.3.0

## 3.0.0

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

## 2.0.5

- Updated dependencies
  [06713e0a0c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06713e0a0c):
  - @atlaskit/form@5.1.5
  - @atlaskit/logo@9.2.7
  - @atlaskit/navigation-next@4.2.3
  - @atlaskit/modal-dialog@7.2.3
  - @atlaskit/select@7.0.0

## 2.0.4

- [patch][2a8536a220](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2a8536a220):
  - Button is no longer a peer dependency of this module

## 2.0.3

- Updated dependencies
  [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
  - @atlaskit/docs@6.0.1
  - @atlaskit/button@10.1.2
  - @atlaskit/checkbox@5.0.11
  - @atlaskit/flag@9.1.9
  - @atlaskit/form@5.1.2
  - @atlaskit/global-navigation@5.5.2
  - @atlaskit/modal-dialog@7.2.1
  - @atlaskit/navigation-next@4.1.2
  - @atlaskit/section-message@1.0.16
  - @atlaskit/select@6.1.19
  - @atlaskit/icon@16.0.0

## 2.0.2

- [patch][a048a85](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a048a85):
  - Updated to be compatible with new Forms API

- Updated dependencies [647a46f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/647a46f):
  - @atlaskit/select@6.1.14
  - @atlaskit/form@5.0.0

## 2.0.1

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/button@10.1.1
  - @atlaskit/checkbox@5.0.9
  - @atlaskit/field-text-area@4.0.14
  - @atlaskit/flag@9.1.8
  - @atlaskit/form@4.0.21
  - @atlaskit/global-navigation@5.3.8
  - @atlaskit/icon@15.0.2
  - @atlaskit/logo@9.2.6
  - @atlaskit/modal-dialog@7.1.1
  - @atlaskit/navigation-next@4.0.9
  - @atlaskit/section-message@1.0.14
  - @atlaskit/select@6.1.13
  - @atlaskit/theme@7.0.1
  - @atlaskit/docs@6.0.0

## 2.0.0

- Updated dependencies [36929ef](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36929ef):
  - @atlaskit/button@10.1.0

## 1.0.2

- Updated dependencies [d13242d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13242d):
  - @atlaskit/docs@5.2.3
  - @atlaskit/button@10.0.4
  - @atlaskit/checkbox@5.0.8
  - @atlaskit/field-text-area@4.0.13
  - @atlaskit/flag@9.1.7
  - @atlaskit/form@4.0.20
  - @atlaskit/global-navigation@5.3.6
  - @atlaskit/icon@15.0.1
  - @atlaskit/logo@9.2.5
  - @atlaskit/modal-dialog@7.0.14
  - @atlaskit/navigation-next@4.0.8
  - @atlaskit/section-message@1.0.13
  - @atlaskit/select@6.1.10
  - @atlaskit/theme@7.0.0

## 1.0.1

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
  - @atlaskit/docs@5.2.2
  - @atlaskit/button@10.0.1
  - @atlaskit/checkbox@5.0.7
  - @atlaskit/flag@9.1.6
  - @atlaskit/form@4.0.19
  - @atlaskit/global-navigation@5.3.5
  - @atlaskit/modal-dialog@7.0.13
  - @atlaskit/navigation-next@4.0.7
  - @atlaskit/section-message@1.0.12
  - @atlaskit/select@6.1.9
  - @atlaskit/icon@15.0.0

## 1.0.0

- Updated dependencies [6998f11](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6998f11):
  - @atlaskit/docs@5.2.1
  - @atlaskit/checkbox@5.0.6
  - @atlaskit/field-text-area@4.0.12
  - @atlaskit/flag@9.1.5
  - @atlaskit/form@4.0.18
  - @atlaskit/global-navigation@5.3.4
  - @atlaskit/icon@14.6.1
  - @atlaskit/logo@9.2.4
  - @atlaskit/modal-dialog@7.0.12
  - @atlaskit/navigation-next@4.0.6
  - @atlaskit/section-message@1.0.11
  - @atlaskit/select@6.1.8
  - @atlaskit/theme@6.2.1
  - @atlaskit/button@10.0.0

## 0.2.5

- Updated dependencies [8e753fc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8e753fc):
  - @atlaskit/global-navigation@5.3.2
  - @atlaskit/navigation-next@4.0.0

## 0.2.4

- [patch][a637f5e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a637f5e):
  - Refine and fix some flow type errors found by fixing @atlaskit/analytics-next HOCs to allow flow
    to type check properly

## 0.2.3

- [patch] Adds missing implicit @babel/runtime dependency
  [b71751b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b71751b)

## 0.2.2

- [patch] Updated dependencies
  [65c6514](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65c6514)
  - @atlaskit/docs@5.0.8
  - @atlaskit/button@9.0.13
  - @atlaskit/checkbox@5.0.2
  - @atlaskit/flag@9.0.11
  - @atlaskit/form@4.0.10
  - @atlaskit/global-navigation@5.0.1
  - @atlaskit/modal-dialog@7.0.2
  - @atlaskit/navigation-next@3.15.5
  - @atlaskit/section-message@1.0.8
  - @atlaskit/select@6.0.2
  - @atlaskit/icon@14.0.0

## 0.2.1

- [patch] Updated dependencies
  [ac88888](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ac88888)
  - @atlaskit/navigation-next@3.15.4
  - @atlaskit/global-navigation@5.0.0

## 0.2.0

- [patch] Fix bug with flag being not auto-dismissable
  [51fbd9b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/51fbd9b)
- [minor] New set of properties to the Feedback Collector that provide improved mapping between JSD
  and the form. Export feedback form primitive. Removed export of the flag group, export only flag
  instead. [fca309f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fca309f)

## 0.1.6

- [patch] Fixed a bug that crashes dialog when something is selected; fixed a bug that caused
  textarea to show error state even if not empty
  [3a6ac76](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3a6ac76)

## 0.1.5

- [patch] Updated dependencies
  [4194aa4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4194aa4)
  - @atlaskit/form@4.0.9
  - @atlaskit/logo@9.2.2
  - @atlaskit/navigation-next@3.13.2
  - @atlaskit/select@6.0.0

## 0.1.4

- [patch] Updated dependencies
  [80e1925](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80e1925)
  - @atlaskit/button@9.0.9
  - @atlaskit/form@4.0.5
  - @atlaskit/modal-dialog@7.0.1
  - @atlaskit/select@5.0.18
  - @atlaskit/checkbox@5.0.0

## 0.1.3

- [patch] Updated dependencies
  [d5a043a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d5a043a)
  - @atlaskit/form@4.0.3
  - @atlaskit/global-navigation@4.3.2
  - @atlaskit/icon@13.8.1
  - @atlaskit/select@5.0.17
  - @atlaskit/flag@9.0.10
  - @atlaskit/modal-dialog@7.0.0

## 0.1.2

- [patch] Adds sideEffects: false to allow proper tree shaking
  [b5d6d04](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b5d6d04)

## 0.1.1

- [patch] Updated dependencies
  [d8d8107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d8d8107)
  - @atlaskit/select@5.0.14
  - @atlaskit/form@4.0.0
