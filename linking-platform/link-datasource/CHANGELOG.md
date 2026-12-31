# @atlaskit/link-datasource

## 8.7.3

### Patch Changes

- [`2163b918226d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2163b918226d2) -
  Fit the Assets macro preview to short tables and scroll at 420px behind
  `asset_macro_ui_uplift_bugfix`.

## 8.7.2

### Patch Changes

- Updated dependencies

## 8.7.1

### Patch Changes

- [`81a30f201c1f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81a30f201c1f5) -
  Explain which Jira sites can be linked and link to units documentation when the Jira work items
  dialog has no available sites and `linking_platform_jwi_site_access_message` is enabled.
- Updated dependencies

## 8.7.0

### Minor Changes

- [`cda07edc794d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cda07edc794d9) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- [`84e6ea9ed587d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84e6ea9ed587d) -
  Adopt dedicated drag-and-drop tokens for table insertion indicators and timeline combine targets
  behind the migration gate.
- Updated dependencies

## 8.6.0

### Minor Changes

- [`4f54da81ec3ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f54da81ec3ee) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 8.5.4

### Patch Changes

- [`b36ba3bb8d33c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b36ba3bb8d33c) -
  Remove unused lint disable directives.
- Updated dependencies

## 8.5.3

### Patch Changes

- [`6e6ab5b8d1edd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e6ab5b8d1edd) -
  Enable noUncheckedIndexedAccess and suppress newly reported TypeScript errors.
- Updated dependencies

## 8.5.2

### Patch Changes

- [`60010cdc5daa8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60010cdc5daa8) -
  Cleanup `feature_gate` `platform_sllv_custom_field_sort`. Jira custom field columns in Smart Link
  List View now always sort using `cf[N]` in the generated JQL `ORDER BY` clause.
- [`a523b23d8f870`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a523b23d8f870) -
  Added a lint disable comment. No runtime change.
- Updated dependencies

## 8.5.1

### Patch Changes

- [`a4d83b2deb4de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4d83b2deb4de) -
  Make the rolled-out page size of 100 the default for Assets datasources.
- Updated dependencies

## 8.5.0

### Minor Changes

- [`3bb3e1b9980f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bb3e1b9980f3) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 8.4.2

### Patch Changes

- [`a038d19319913`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a038d19319913) -
  Cleanup `feature_gate` `electric_issue_like_table_xpc_url_wrapping`. Issue-like table links and
  the Jira issues modal JQL link keep using raw, unwrapped URLs; the cross-product (XPC) URL
  wrapping path has been removed.
- Updated dependencies

## 8.4.1

### Patch Changes

- [`7c6c2e2222af4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c6c2e2222af4) -
  Read `document.body` for the Assets modal select portal target when the select renders instead of
  at module evaluation, so a pre-evaluated (snapshot) module graph without `document` can load these
  modules.
- Updated dependencies

## 8.4.0

### Minor Changes

- [`4d7845929cdb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d7845929cdb8) -
  Export `isAssetsReferenceAttributeFeatureEnabled` from
  `@atlaskit/link-datasource/assets-modal/is-reference-attribute-enabled`. It returns true when both
  `astral_assets_macro_table_ui_uplift` and `platform_lp_sllv_assets_reference_attribute_headers`
  are enabled. Turning either gate off hides nested columns and preserves saved selections for
  rollback. Direct attribute tooltips continue to use their own gate.

### Patch Changes

- Updated dependencies

## 8.3.1

### Patch Changes

- [`97d73c69f5011`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97d73c69f5011) -
  Add move commands to selected drag handles in the Assets column picker when
  `astral_assets_macro_table_ui_coloumn_reorder` is enabled.

  Keep nested Assets columns selected during a table UI rollback visible when the feature is
  re-enabled.

- Updated dependencies

## 8.3.0

### Minor Changes

- [`e5d12747964b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5d12747964b6) -
  Remember nested attribute selection per Assets macro under
  `platform_lp_sllv_assets_reference_attribute_headers` and `astral_assets_macro_table_ui_uplift`.
  New tables start with nesting off. Existing tables with nested columns keep them enabled.

### Patch Changes

- Updated dependencies

## 8.2.0

### Minor Changes

- [`2e6f662ed3b72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e6f662ed3b72) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`0d5f172e94422`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d5f172e94422) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 8.0.2

### Patch Changes

- [`dea3e8f2f82f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dea3e8f2f82f9) -
  Improve translator guidance for Assets attribute labels.
- Updated dependencies

## 8.0.1

### Patch Changes

- [`c9c35e7b57859`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9c35e7b57859) -
  Keep matching nested Assets attributes grouped under their reference when searching the column
  picker. Keep the query when toggling a result, focus the matching child for keyboard selection,
  and restore the previous expansion state when the query is cleared. These fixes apply when
  `platform_lp_sllv_assets_reference_attribute_headers` is enabled.

  Keep the nested column header’s info icon in place on hover when
  `astral_assets_macro_attribute_tooltips` is also enabled.

## 8.0.0

### Major Changes

- [`5534a626b2e1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5534a626b2e1b) -
  Remove the inline Jira search entry point and the `enableRequestSettled` prop. Use
  `jira-issues-config-modal-with-wrappers` for Jira Basic and JQL search. Pass `onRequestSettled`
  directly to receive completion callbacks.

  `JiraSearchState` now renders the loading skeleton without props. Update loading calls to
  `<JiraSearchState />` and use your own empty state for resolved searches.

## 7.22.1

### Patch Changes

- [`b2963c5c70dd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2963c5c70dd3) -
  Preserve saved Assets reference columns while
  `platform_lp_sllv_assets_reference_attribute_headers` is disabled. Preserve the edited selection
  when switching back to the original schema or toggling the gate in Configure.
- [`b2963c5c70dd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2963c5c70dd3) -
  Apply the nested attribute checkbox to the Assets macro preview and saved columns when
  `platform_lp_sllv_assets_reference_attribute_headers` and `astral_assets_macro_table_ui_uplift`
  are enabled.
- Updated dependencies

## 7.22.0

### Minor Changes

- [`15d498b25b8bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15d498b25b8bf) -
  Show source locations and types for Assets attributes in the column picker when the
  `astral_assets_macro_attribute_tooltips` feature gate is enabled.

  Use the configured Assets attribute type and show details only for fields with source object
  types.

- [`64276ad5c1900`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64276ad5c1900) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- [`15d498b25b8bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15d498b25b8bf) -
  Group selected nested Assets attributes under their reference in the column picker when
  `platform_lp_sllv_assets_reference_attribute_headers` and
  `astral_assets_macro_table_ui_coloumn_reorder` are enabled. Dragging a reference moves its
  selected columns together. Keep keyboard focus and scroll position while fetching attributes.
- [`15d498b25b8bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15d498b25b8bf) -
  Show nested attribute header tooltips above the Assets macro configuration dialog.
- Updated dependencies

## 7.21.2

### Patch Changes

- [`d915f551a652e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d915f551a652e) -
  ORION-12107: Collapse more than 20 Assets People named chips into a count lozenge that opens a
  searchable list modal.

## 7.21.1

### Patch Changes

- [`13da9699a93d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13da9699a93d5) -
  Use the wording shipped by the terminology refresh.
- Updated dependencies

## 7.21.0

### Minor Changes

- [`8e39c74efced6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e39c74efced6) -
  Add `itemAris` to the `onRequestSettled` result of `DatasourceTableView`. Under
  `kd_jira_card_result_analytics`, add the item ARI to the analytics context of each table row, and
  add `resultCount`, `resultsShown`, `resultClicked` and `resultIndex` to the smart link Jira card
  loaded and work item click events.

### Patch Changes

- Updated dependencies

## 7.20.2

### Patch Changes

- [`596f98c90a4fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/596f98c90a4fc) -
  Remove the confluence-issue-terminology-refresh gate and retain the shipped work item terminology.
- Updated dependencies

## 7.20.1

### Patch Changes

- [`cf6aa5b74595f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf6aa5b74595f) -
  Remove the `project-terminology-refresh` experiment and keep its enabled terminology behavior.
- Updated dependencies

## 7.20.0

### Minor Changes

- [`d8caea813f3c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8caea813f3c5) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.19.2

### Patch Changes

- [`945877629c1bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/945877629c1bf) -
  Remove the `lp_enable_datasource-table-view_height_override` gate. Datasource tables honor the
  supplied scroll height and default to 590 px when it is omitted. PDF exports retain an
  unconstrained height.
- Updated dependencies

## 7.19.1

### Patch Changes

- [`8972b5edc5357`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8972b5edc5357) -
  Sort Jira custom field columns using cf[N] in the generated ORDER BY (behind feature gate
  platform_sllv_custom_field_sort), fixing incorrect ordering for Paragraph custom fields.
- Updated dependencies

## 7.19.0

### Minor Changes

- [`6f29cab48562b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f29cab48562b) -
  Show reference paths in nested Assets table column headers when
  `astral_assets_macro_attribute_tooltips` is enabled.

### Patch Changes

- [`83d3359a673f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83d3359a673f3) -
  ORION-12107: Render Assets People named chips as lozenges behind `assets_tempeh_lol_people_user`.
- Updated dependencies

## 7.18.0

### Minor Changes

- [`ca188f49f43cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca188f49f43cd) -
  Add clearer headers for nested Assets reference attributes behind the
  `platform_lp_sllv_assets_reference_attribute_headers` feature gate. Reference attributes can be
  expanded with the mouse or arrow keys in the column picker. Selected nested attributes can be
  reordered alongside other Assets columns and remain checked under their references. The column
  picker keeps its scroll position when nested attributes load.
- [`2ed346f73d4c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ed346f73d4c5) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.17.0

### Minor Changes

- [`bbaf4606a0e96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbaf4606a0e96) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.16.2

### Patch Changes

- [`d2d28a9303775`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2d28a9303775) -
  Behind `platform-dst-top-layer`, Escape cancels a table cell edit again, and the inline edit keeps
  a modal around it open.
- Updated dependencies

## 7.16.1

### Patch Changes

- [`30e83f55f031f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30e83f55f031f) -
  Remove the platform_datasource_missing_columns_error feature gate. Datasource tables always show
  the column recovery error when results resolve without any available columns.
- Updated dependencies

## 7.16.0

### Minor Changes

- [`2586e93a16712`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2586e93a16712) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.15.6

### Patch Changes

- [`c6380b3001ef7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6380b3001ef7) -
  Make the optional datasource request completion callback available to all hosts and remove the
  obsolete rollout gate.
- Updated dependencies

## 7.15.5

### Patch Changes

- [`c87c250b16958`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c87c250b16958) -
  Behind `platform-dst-top-layer`, the column picker no longer stops Escape.
- Updated dependencies

## 7.15.4

### Patch Changes

- [`ea7e7f4318152`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea7e7f4318152) -
  Render Assets People `/data` cells as user chips for both ARI strings and hydrated
  `{displayName, avatarSource}` payloads.
- Updated dependencies

## 7.15.3

### Patch Changes

- [`56d52680429c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56d52680429c7) -
  Allow reordering selected columns in the column picker by dragging their handle, and unselecting a
  column by dragging it below the separator, behind astral_assets_macro_table_ui_coloumn_reorder.
- Updated dependencies

## 7.15.2

### Patch Changes

- Updated dependencies

## 7.15.1

### Patch Changes

- Updated dependencies

## 7.15.0

### Minor Changes

- [`01ffb8c2ec30f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01ffb8c2ec30f) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.14.0

### Minor Changes

- [`b246dad7a0032`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b246dad7a0032) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.13.3

### Patch Changes

- [`214ee2dfe58d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/214ee2dfe58d3) -
  Column picker shows a drag handle on selected options and a dashed separator between selected and
  unselected options behind the astral_assets_macro_table_ui_coloumn_reorder feature gate

## 7.13.2

### Patch Changes

- Updated dependencies

## 7.13.1

### Patch Changes

- [`e0fb460e4c662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0fb460e4c662) -
  Use named dropdown menu component imports from their dedicated export paths.
- Updated dependencies

## 7.13.0

### Minor Changes

- [`d72c778a8a606`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d72c778a8a606) -
  Keep inline Basic filter dropdowns within the visible viewport, including the search control and
  pagination footer, and resize their scrollable option lists on window or viewport changes.

  Reuse the work-item picker's search and no-results illustrations in a stable in-card search area.
  Use its native table skeleton for every retry, hold the measured card height and keep loading
  perceptible for fast unchanged-query requests, preserve the existing result table, and remove the
  explanatory Basic/JQL helper copy.

  Ease the loading-to-no-results content change with a short opacity entrance using ADS motion
  tokens, disabled when reduced motion is requested.

  Use a smaller illustrated area for the recovery card, remove the duplicate visible no-results
  message above the toolbar while retaining accessible status announcements, and preserve the
  measured area during retries. The compact illustrated layout is optional and leaves the shared
  default intact.

  Expose the existing Jira Basic/JQL search controls through a supported, localized subpath with an
  optional inline layout, keyword prefill, and preserved drafts when complex JQL needs a separate
  Basic search. Add an optional full empty-table renderer that keeps datasource requests active.

  Implement in-card Jira no-result recovery for `JiraCardNoResultsVariant: jql-search` in the
  existing SAIN UX Hello/customer layers. Reuse `kd_sain_jira_card_no_results_rollout` and preserve
  its collapse override. Keyword intent starts in Basic; natural-language intent starts with the
  generated JQL. Keep the card frame, feedback, hide/reveal, and result expansion, and attribute
  retries and a deduplicated recovery interaction to the original FPS search.

  Keep existing modal search behavior on its original component path. Mount draft preservation and
  viewport-aware popup hooks only for explicitly opted-in embedded consumers, preserve the default
  JQL focus lifecycle, and separate optional completion reporting from empty-state rendering through
  `enableRequestSettled`. Match the configured Arm 2 experiment value, `jql-search`.

  Preserve the original gate-controlled Jira result interaction reporting after recovery. Keep
  Basic/JQL toolbar clicks and retries separate from the existing answer-click and SAIN usage
  signals, and include the retry attempt in submission activity events. Experiment metric
  definitions remain downstream.

  Share the existing Jira search default query and allowed sort keys between modal and embedded
  controls without changing their values or the existing exported entry points.

  Add optional `noResultsVariant: jql-search` metadata to the existing Search AI work-item click and
  edit-start events after a recovery retry returns results. Preserve normal result payloads, event
  names/counts and existing usage gates; toolbar, retry and table-refresh activity are not tagged as
  recovered work-item interactions.

  Keep embedded debounced Basic filter search metadata aligned with the submitted JQL by using the
  scheduled filter selection snapshot, even when pending hydration updates the displayed selections.

  Use compact Basic/JQL inputs in the opt-in inline recovery toolbar to align with the mode toggle
  and filter buttons, and omit the keyword helper line in this layout. Keep the standard input size
  and helper text for existing modal consumers.

  Add an optional Basic submit-button visibility setting. Search AI recovery opts out of the button
  and retains Enter-to-search; other consumers keep the existing button and submission behavior.

## 7.12.3

### Patch Changes

- [`8ec7e4654ec86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ec7e4654ec86) -
  Update the Assets modal loading skeleton header alignment to match the new UI behind the
  `astral_assets_macro_table_ui_uplift` feature gate
- Updated dependencies

## 7.12.2

### Patch Changes

- [`6c40bad082f67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c40bad082f67) -
  Clean up feature gate `platform_sllv_duplicated_row`: datasource rows that share an ARI are now
  always deduplicated.
- Updated dependencies

## 7.12.1

### Patch Changes

- [`4d0e8142c81f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d0e8142c81f3) -
  Request 100 items per page for Assets datasource tables behind
  `astral_assets_default_page_size_100`.
- Updated dependencies

## 7.12.0

### Minor Changes

- [`90cd00b7b6bc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90cd00b7b6bc2) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.11.0

### Minor Changes

- [`c25a07d9c8207`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c25a07d9c8207) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.10.1

### Patch Changes

- Updated dependencies

## 7.10.0

### Minor Changes

- [`4b0ec5ed92261`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b0ec5ed92261) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.9.0

### Minor Changes

- [`cdcc836eb6f91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdcc836eb6f91) -
  Add support for the new `objectReference` datasource type (`{ url, text?, avatarUrl? }`). Behind
  `astral_assets_macro_table_ui_uplift` it renders as an `AvatarTag` with a Smart Link hover card
  that opens in a new tab; when the gate is off it falls back to the existing link render type.

### Patch Changes

- Updated dependencies

## 7.8.2

### Patch Changes

- [`1a4bf8ba80113`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a4bf8ba80113) -
  Remove the `platform_lp_sllv_preserve_assets_columns` feature gate and permanently preserve
  selected Assets columns when editing AQL within the same object schema.

## 7.8.1

### Patch Changes

- Updated dependencies

## 7.8.0

### Minor Changes

- [`a43d1f580386a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a43d1f580386a) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.7.0

### Minor Changes

- [`1a4294033a762`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a4294033a762) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.6.1

### Patch Changes

- [`a0cff3f424826`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0cff3f424826) -
  Remove the released platform_lp_jira_searchbar_wrap_a11y gate and always allow the basic search
  input and filters to wrap with row spacing.
- Updated dependencies

## 7.6.0

### Minor Changes

- [`366c86f823ba6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/366c86f823ba6) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.5.4

### Patch Changes

- [`007cec4e0b312`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/007cec4e0b312) -
  Assets config modal: selecting an object schema now populates the AQL input with objectSchema =
  "<schema name>" and runs the search immediately, so the schema's objects are shown without the
  user having to type a query first. Any existing AQL is replaced when the schema changes. Behind
  platform_lp_sllv_assets_default_schema_aql.

## 7.5.3

### Patch Changes

- [`0cc2e73141eea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc2e73141eea) -
  Behind the `platform-dst-top-layer` feature gate, no longer uses `@atlaskit/layering`. Open
  overlays are found with the `@atlaskit/top-layer/page-surface` entry points instead
  (`platform-dst-top-layer-tooltip` for tooltip). Behaviour with the gate off is unchanged.
- Updated dependencies

## 7.5.2

### Patch Changes

- [`9b0d8af629b68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b0d8af629b68) -
  Clean up feature gate `platform_lp_sllv_table_settings_menu`. The table settings menu and bulk
  text wrapping remain permanently enabled, including the column-picker icon button and editor
  wrapping updates. No public API changes.
- Updated dependencies

## 7.5.1

### Patch Changes

- Updated dependencies

## 7.5.0

### Minor Changes

- [`4b09602a4596a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b09602a4596a) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.4.0

### Minor Changes

- [`fe866ef62df9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe866ef62df9b) -
  Add optional `onRequestSettled` callback to `DatasourceTableView` that reports each settled data
  request's status, loaded item count and total count, so hosts can react to outcomes such as empty
  results without relying on analytics events. Gated by `platform_lp_sllv_on_request_settled`.

## 7.3.5

### Patch Changes

- [`cb9f9a0085ea8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb9f9a0085ea8) -
  Cleanup `feature_gate` `platform_navx_3298_message_wrapper`. Form helper and error messages are
  now always rendered inside a `MessageWrapper` live region, and the Rovo link picker's display-text
  helper is permanently associated with its input via `aria-describedby`.
- Updated dependencies

## 7.3.4

### Patch Changes

- [`11bc578982514`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11bc578982514) -
  Gate deduplication of datasource rows that share an ARI behind `platform_sllv_duplicated_row`.
- Updated dependencies

## 7.3.3

### Patch Changes

- [`481f10d4007ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/481f10d4007ce) -
  Column header styles no longer leak into the column dropdown menu.
- Updated dependencies

## 7.3.2

### Patch Changes

- [`44b6d3bdeba9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44b6d3bdeba9d) -
  Assets modal now resolves the primary Unit workspace only when `/assets/is-multi-site` reports
  Units enabled for Assets, otherwise it uses the legacy current-site workspace lookup (behind
  `astral_units_workspace_host_resolver`).
- Updated dependencies

## 7.3.1

### Patch Changes

- [`de0d7314fd206`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de0d7314fd206) -
  Clean up feature gate `platform_lp_sllv_ux_improvements`. Smart Link list views retain table
  headers and show empty results within the table, and view-mode dropdowns size to their content. No
  public API changes.

## 7.3.0

### Minor Changes

- [`725211e3dd6b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/725211e3dd6b0) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.2.2

### Patch Changes

- [`e2b29ef6280bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2b29ef6280bc) -
  Clean up feature gate `platform_lp_jira_sllv_renderer_column_sorting`. Read-only Jira list views
  permanently support session-local column sorting without persisting the sort direction.
- Updated dependencies

## 7.2.1

### Patch Changes

- [`3b17b7d2bfdf9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b17b7d2bfdf9) -
  Cleanup `feature_gate` `platform_lp_sllv_richtext_margin_reset`. Rich text cells in the issue-like
  table (SLLV) now always align to the top of the cell.

## 7.2.0

### Minor Changes

- [`a30367ae14f98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a30367ae14f98) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.1.1

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [`48ee35bbf1e1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48ee35bbf1e1b) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 7.0.8

### Patch Changes

- [`be25f647e8e7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be25f647e8e7b) -
  Cleanup experiment `platform_datasource_hydration_stability`. The datasource table view now always
  preserves its Suspense boundary across equivalent renderer props, so an unchanged parent render no
  longer updates a boundary that is still hydrating.
- Updated dependencies

## 7.0.7

### Patch Changes

- Updated dependencies

## 7.0.6

### Patch Changes

- Updated dependencies

## 7.0.5

### Patch Changes

- [`7f8048d956848`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f8048d956848) -
  [ux] Behind the `platform_lp_jira_searchbar_wrap_a11y` feature gate, the Jira search container now
  wraps the basic search input above the basic filters when space is limited (e.g. at 200% zoom with
  a long project name selected), so the search input remains visible. Adds a long project name to
  the basic filter test mocks.
- Updated dependencies

## 7.0.4

### Patch Changes

- Updated dependencies

## 7.0.3

### Patch Changes

- [`ffe3187520151`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffe3187520151) -
  Remove the redundant `linking_platform_site_picker_api_unit_compliant_cloud_id` and
  `linking_platform_link_datasource_unit_compliant_cloud_id` feature gates. Both duplicated the
  targeting of the existing `linking_platform_site_picker_api_unit_compliant` and
  `linking_platform_link_datasource_unit_compliant` gates, which now solely drive the units
  isolation rollout for the site picker and link datasource. No behaviour change.
- Updated dependencies

## 7.0.2

### Patch Changes

- [`9f02259ff4f80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f02259ff4f80) -
  Cleanup `feature_gate` `platform_datasource_sync_info_boundary_updates`. The datasource table
  footer sync label now always schedules its refresh on the next minute, hour or day boundary and
  stops scheduling once the label becomes a fixed date after eight days, instead of re-rendering
  every second.

## 7.0.1

### Patch Changes

- Updated dependencies

## 7.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 6.14.2

### Patch Changes

- [`3f172371c9b66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f172371c9b66) -
  Preserve the selected Assets columns when only the AQL query changes, and persist datasource
  updates that only change parameters. Both behind feature gate
  `platform_lp_sllv_preserve_assets_columns`.
- Updated dependencies

## 6.14.1

### Patch Changes

- Updated dependencies

## 6.14.0

### Minor Changes

- [`69cbbe9ee0f63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69cbbe9ee0f63) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 6.13.10

### Patch Changes

- Updated dependencies

## 6.13.9

### Patch Changes

- Updated dependencies

## 6.13.8

### Patch Changes

- [`2bbc1c84de468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bbc1c84de468) -
  Migrate Volt consumer imports to existing definitions and align affected test mocks without
  changing runtime behavior.
- Updated dependencies

## 6.13.7

### Patch Changes

- Updated dependencies

## 6.13.6

### Patch Changes

- [`808ffc3b50fc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/808ffc3b50fc9) -
  Show an error with column recovery instructions instead of indefinite loading when results have no
  available columns, behind platform_datasource_missing_columns_error.
- Updated dependencies

## 6.13.5

### Patch Changes

- [`d096b1c221885`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d096b1c221885) -
  Reduce datasource sync timestamp updates by scheduling the next minute, hour, or day boundary
  behind a feature gate.
- Updated dependencies

## 6.13.4

### Patch Changes

- [`2474922a7a598`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2474922a7a598) -
  Internal change only. The units rollout check now uses the shared
  `@atlaskit/linking-common/units-rollout` helper instead of a local copy. Behaviour is unchanged.
- Updated dependencies

## 6.13.3

### Patch Changes

- [`cf6a13a455065`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf6a13a455065) -
  Redirect modal imports to their existing definitions.
- Updated dependencies

## 6.13.2

### Patch Changes

- [`830f0495777fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/830f0495777fd) -
  Gate the unit-compliant `accessible-products` endpoint on the org's units rollout settings.
  `getAccessibleProducts` now reads `boundaryEnforced` and `endUsersLaunched` from AGG's
  `Query.unitsRolloutSettings` and only switches to the unit-compliant endpoint when the units GA
  master gate `cc-units-ga` is on (killswitch), the org has launched units with boundary
  enforcement, and either the existing `linking_platform_link_datasource_unit_compliant` gate (org
  id) or the new `linking_platform_link_datasource_unit_compliant_cloud_id` gate (cloud id) passes.

  The settings are read from `Query.admin_unitSettings`, which is keyed by org id, so the org id is
  first resolved from the current host with `Query.tenantContexts`. Both calls are made once per
  page load and only when a rollout gate passes, and any failure falls back to the current,
  non-isolated behaviour.

## 6.13.1

### Patch Changes

- Updated dependencies

## 6.13.0

### Minor Changes

- [`b2b9a6ccc8b79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2b9a6ccc8b79) -
  Preserve datasource Suspense boundaries across equivalent renderer props behind
  platform_datasource_hydration_stability. Add the platform experiment runtime dependency.

### Patch Changes

- Updated dependencies

## 6.12.1

### Patch Changes

- [`b94131fcee276`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b94131fcee276) -
  Removes the `platform_smartlink_xpc_url_wrapping` feature gate and makes cross-product URL
  wrapping for Smart Links permanent, on for all consumers.

  What this behavior does: when a resolved Smart Link points to a first-party Atlassian destination
  (e.g. a Jira issue, Confluence page), the URL used for navigation — via click, "Open link", or any
  other destination-URL usage — now has a short-lived interaction-session query parameter (`xpis`)
  appended automatically. This lets the destination product attribute the visit back to the product
  and surface the link was opened from, powering cross-product usage analytics. It has no effect on:
  - third-party (non-Atlassian) links,
  - links that are not yet resolved,
  - URLs that already contain the parameter.

  No API shape changes: this only affects the resolved value returned by existing Smart Link
  URL/navigation behavior (e.g. `Card`, `useSmartLinkDestinationUrl`, inline/block/embed card
  click-through, and datasource table link cells). No new props, exports, or configuration are
  introduced, and no action is required from consumers.

- Updated dependencies

## 6.12.0

### Minor Changes

- [`942e8a15cbdf1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/942e8a15cbdf1) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 6.11.2

### Patch Changes

- [`d52a5b1c67047`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d52a5b1c67047) -
  Remove the navx-5509-sllv-link-new-tab-hint gate and permanently announce new-tab links to
  assistive technologies.
- Updated dependencies

## 6.11.1

### Patch Changes

- [`0927c3666c010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0927c3666c010) -
  Upgrade `uuid` from `3.x` to `11.1.1` to remediate GHSA-w5hq-g745-h8pq / SNYK-JS-UUID-16133035.

  `uuid@11` removed the deep subpath exports (`uuid/v4`, `uuid/v1`, `uuid/v5`) and the default
  export, so all internal call sites were migrated to named imports:

  ```diff
  -import uuid from 'uuid/v4';
  +import { v4 as uuid } from 'uuid';

  -import uuid from 'uuid';
  +import { v4 as uuid } from 'uuid';
  ```

  With the exception of `@atlassian/integrations` (below), this is an internal implementation change
  only - no public API, export, or entrypoint changed. UUID generation behaviour is unchanged
  (`uuid@3`'s default export was already `v4`).

  `@atlassian/integrations` declares `uuid` as a peer dependency, so its declared range moved from
  `^3.1.0` to `^11.1.1`. That is a peer dependency declaration change, hence `minor` rather than
  `patch` for that package.

  The following `platform/packages/ai-mate` packages were also touched, but are all `private: true`
  and so are intentionally not listed in the frontmatter above:
  - `@atlassian/csm-assistance-service` - bumped its explicit `uuid` dependency from `npm:^9.0.0` to
    `npm:^11.1.1` (`9.0.1` is also within the advisory's affected range).
  - `@atlassian/csm-guidance-config` - example helper only, migrated to the named `uuid` import.
  - `@atlassian/csm-ui-components` - example helper only, migrated to the named `uuid` import.

- Updated dependencies

## 6.11.0

### Minor Changes

- [`0a39ae0f69a25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a39ae0f69a25) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 6.10.1

### Patch Changes

- [`3516c9fac5ea8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3516c9fac5ea8) -
  Migrates internal 16px Avatar usage from `xsmall` to `xxsmall`.
- Updated dependencies

## 6.10.0

### Minor Changes

- [`63d9eb9c7a7bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63d9eb9c7a7bd) -
  [ux] Behind `platform-dst-top-layer-tooltip`, merge the ref from `@atlaskit/tooltip`'s render prop
  with the trigger's own ref instead of letting the later spread replace it, so the tooltip resolves
  an anchor element. With the gate off the trigger keeps the ref it had before. Adds
  `use-callback-ref` as a runtime dependency.

### Patch Changes

- Updated dependencies

## 6.9.0

### Minor Changes

- [`99286191a1786`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99286191a1786) -
  Add dedicated public entrypoint imports for @atlaskit/link-datasource. Root and deprecated
  compatibility imports remain supported for existing consumers.

### Patch Changes

- Updated dependencies

## 6.8.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 6.7.0

### Minor Changes

- [`a8fb048ddba1a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8fb048ddba1a) -
  Add a gated table settings menu next to the column picker. When
  `platform_lp_sllv_table_settings_menu` is on, the menu includes a wrap-text toggle that turns
  wrapping on for every visible column, or off for every visible column. Gate off keeps the previous
  column-picker-only header, and the editor does not pass `onWrappedColumnsChange`.

  `DatasourceTableView` now accepts an optional `onWrappedColumnsChange` callback that updates the
  wrapped state of multiple columns at once.

### Patch Changes

- Updated dependencies

## 6.6.0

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

- [`7e9c520560753`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e9c520560753) -
  Updated AI documentation for Post Office headless API. Other changes are from code generation and
  are triggered by minor formatting changes.

### Patch Changes

- [`41b55f01fb4e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41b55f01fb4e1) -
  Cleanup feature gate platform_lp_sllv_jira_type_as_link and keep linked Jira issue-type rendering.
- Updated dependencies

## 6.5.0

### Minor Changes

- [`f0073f4c89113`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0073f4c89113) -
  Adds cross-product (XPC) MAU analytics to the datasource modals and the shared issue-like table
  renderer, behind the `electric_issue_like_table_xpc_url_wrapping` feature gate. When the gate is
  on, outbound issue/link URLs are enriched with XPC attribution query params; when it is off (or
  when no host product context is present) the URL is returned untouched, so behaviour matches
  `master`.

  Attribution is host-driven and follows the same pattern as Smart Links: the host product identity
  (`xpcProduct`, `xpcSubProduct`, `bridgeProduct`) is read from the surrounding `SmartCardProvider`
  (`@atlaskit/link-provider`) — which datasource consumers already render — via the gated
  `useDatasourceCrossProductAttribution` hook. There is no dedicated XPC provider to wire up;
  consumers that already set `xpcProduct` on their `SmartCardProvider` get attribution
  automatically.

### Patch Changes

- Updated dependencies

## 6.4.13

### Patch Changes

- Updated dependencies

## 6.4.12

### Patch Changes

- Updated dependencies

## 6.4.11

### Patch Changes

- [`24e05fa81e0c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24e05fa81e0c7) -
  [ux] When a search resolves with no items but the response still describes its columns, the
  datasource table now keeps its column headers and footer and renders the "no results" message in
  place of the rows, instead of replacing the entire view. Behind the
  platform_lp_sllv_ux_improvements feature gate.

## 6.4.10

### Patch Changes

- [`83f61c8f828c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83f61c8f828c6) -
  Cleaning up navx-5290-sllv-modal-a11y-updates
- Updated dependencies

## 6.4.9

### Patch Changes

- Updated dependencies

## 6.4.8

### Patch Changes

- Updated dependencies

## 6.4.7

### Patch Changes

- Updated dependencies

## 6.4.6

### Patch Changes

- [`e0edc05cd52d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0edc05cd52d7) -
  Migrates internal 16px Avatar usage from `xsmall` to `xxsmall` as a 1:1 size rename with no visual
  change.
- [`0972600d28868`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0972600d28868) -
  Add visually-hidden 'opens in a new tab' hint to Jira issue key links in Datasources tables
- Updated dependencies

## 6.4.5

### Patch Changes

- Updated dependencies

## 6.4.4

### Patch Changes

- Updated dependencies

## 6.4.3

### Patch Changes

- Updated dependencies

## 6.4.2

### Patch Changes

- Updated dependencies

## 6.4.1

### Patch Changes

- Updated dependencies

## 6.4.0

### Minor Changes

- [`4fd26afe1912d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fd26afe1912d) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 6.3.1

### Patch Changes

- [`fb07a43bd5ca0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb07a43bd5ca0) -
  Cleanup platform_sllv_a11y_modal_options_focus
- [`87d3a5aafece6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87d3a5aafece6) -
  Cleanup navx-1895-new-logo-design
- Updated dependencies

## 6.3.0

### Minor Changes

- [`7f2eb99bad9b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f2eb99bad9b3) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 6.2.0

### Minor Changes

- [`fea8ee4d97d15`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fea8ee4d97d15) -
  Assets macro in Confluence now resolves the primary Unit workspace on non-primary sites via an
  in-package unit-aware resolver, behind the astral_units_workspace_host_resolver gate (default
  off). Gate-off and single-site behaviour is unchanged.

## 6.1.12

### Patch Changes

- Updated dependencies

## 6.1.11

### Patch Changes

- [`f02f8c37640f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f02f8c37640f3) -
  Migrate deprecated Badge appearance values to the new semantic appearances.

## 6.1.10

### Patch Changes

- Updated dependencies

## 6.1.9

### Patch Changes

- Updated dependencies

## 6.1.8

### Patch Changes

- Updated dependencies

## 6.1.7

### Patch Changes

- [`332865f80eb91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/332865f80eb91) -
  Migrate deprecated Lozenge appearance values to the new semantic appearances, and migrate
  deprecated `SimpleTag`/`RemovableTag` to the default `Tag` export (SimpleTag with
  `isRemovable={false}`).
- Updated dependencies

## 6.1.6

### Patch Changes

- [`b1cf9e336f0f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1cf9e336f0f0) -
  Migrate consumers of @atlaskit/atlassian-context from barrel imports to direct subpath imports,
  and remove the deprecated `./domain-lookup`, `./generalized-domain-lookup`, and `./perimeter`
  entry-point exports (all symbols remain available via their per-export subpaths).

  Also extends the `no-restricted-fedramp-imports` ESLint rule to cover the new
  `@atlaskit/atlassian-context/is-fedramp` and `@atlaskit/atlassian-context/is-isolated-cloud`
  subpaths, so the FedRamp/IsolatedCloud deprecation guardrail keeps firing after the migration.

- Updated dependencies

## 6.1.5

### Patch Changes

- Updated dependencies

## 6.1.4

### Patch Changes

- [`5a653f46eff1d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a653f46eff1d) -
  Partially Reverting a change made in 368271 PR

## 6.1.3

### Patch Changes

- [`f4538424dda2e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4538424dda2e) -
  NAVX-5052 Cleaning up SLLV keyboard focus feature flag
- Updated dependencies

## 6.1.2

### Patch Changes

- [`3723d5e9201e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3723d5e9201e3) -
  NAVX-5290 Updating aria label for site selector

## 6.1.1

### Patch Changes

- [`d28fdfa9eac28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d28fdfa9eac28) -
  [ux] NAVX-5290 Adding keyboard focus for mode switcher and aria-label for site selector
- Updated dependencies

## 6.1.0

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

## 6.0.7

### Patch Changes

- Updated dependencies

## 6.0.6

### Patch Changes

- [`312cd0649a120`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/312cd0649a120) -
  Fix keyboard focus stealing in ColumnPicker: focus no longer jumps back to the search input when
  allOptions re-sorts after the popup is already open, resolving an a11y issue for keyboard and
  screen reader users. Fix is behind feature gate platform_sllv_a11y_modal_options_focus.

## 6.0.5

### Patch Changes

- [`0cc616f1c23b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc616f1c23b6) -
  Clean up feature gate `platform_navx_sllv_j2ws_dropdown_for_single_row`. Single-row inline edit
  dropdown menus now always render in a portal.
- Updated dependencies

## 6.0.4

### Patch Changes

- [`c10405c7e4695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c10405c7e4695) -
  Internal changes to use tokens for skeleton component border radius.
- [`c10405c7e4695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c10405c7e4695) -
  Internal changes to use tokens for skeleton component border radius.
- Updated dependencies

## 6.0.3

### Patch Changes

- [`5960cad1ecc81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5960cad1ecc81) -
  Remove unused platform feature flag declarations (no runtime impact)
- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- [`6600d9566a565`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6600d9566a565) -
  Internal changes to use tokens for skeleton component border radius.
- [`9a892d8dc000e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a892d8dc000e) -
  Clean up feature gate `platform_navx_sllv_dropdown_escape_and_focus_fix`.

  Popup select dropdowns now consistently stop Escape keydown propagation when configured to do so,
  keeping parent dialogs open while closing the dropdown and preserving focus on the trigger.

- Updated dependencies

## 6.0.2

### Patch Changes

- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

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

## 5.6.7

### Patch Changes

- Updated dependencies

## 5.6.6

### Patch Changes

- [`0da2911694dd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0da2911694dd8) -
  Cleanup the temporary SLLV column fallback workaround that was previously gated behind the
  `fallback_to_default_columns_to_display_in_sllv` feature gate.
- Updated dependencies

## 5.6.5

### Patch Changes

- Updated dependencies

## 5.6.4

### Patch Changes

- Updated dependencies

## 5.6.3

### Patch Changes

- [`c949c4c098a1a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c949c4c098a1a) -
  Fix vertical alignment gap in SLLV for rich textfields
- Updated dependencies

## 5.6.2

### Patch Changes

- Updated dependencies

## 5.6.1

### Patch Changes

- [`c7fb26d1c5d03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7fb26d1c5d03) -
  Fixing read-only SLLV sorting problems with default type losing the label visually and introducing
  third state of sorting - going back to default

## 5.6.0

### Minor Changes

- [`5700d1a0bb7b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5700d1a0bb7b0) -
  [ux] Add sortable columns to read only (Renderer) view without persistance

## 5.5.1

### Patch Changes

- Updated dependencies

## 5.5.0

### Minor Changes

- [`fbb51c73ed426`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fbb51c73ed426) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 5.4.4

### Patch Changes

- [`c7fb2b6201353`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7fb2b6201353) -
  Wrap ErrorMessage/HelperMessage with MessageWrapper in linking-platform packages to improve
  assistive technology support. Production code changes (link-datasource, link-picker, smart-card
  source files) are gated behind feature flag `platform_navx_3298_message_wrapper`. The example file
  `load-link-form.tsx` applies MessageWrapper unconditionally, as example files do not ship to
  production and are not subject to feature-gating requirements.
- Updated dependencies

## 5.4.3

### Patch Changes

- Updated dependencies

## 5.4.2

### Patch Changes

- Updated dependencies

## 5.4.1

### Patch Changes

- Updated dependencies

## 5.4.0

### Minor Changes

- [`2827c7d2d2023`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2827c7d2d2023) -
  changed arguments & return values for assets-workspace-host package updated assets units changes
  for link datasource
- [`f7d0c8f644e16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7d0c8f644e16) -
  [ux] Fix Smartlink List View getting stuck on the loading skeleton when stored `visibleColumnKeys`
  don't match the response schema by falling back to `schema.defaultProperties`, behind feature gate
  `fallback_to_default_columns_to_display_in_sllv`.

### Patch Changes

- Updated dependencies

## 5.3.0

### Minor Changes

- [`9fc64416c119f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9fc64416c119f) -
  Mark barrel exports as deprecated and add new entry points:
  - @atlaskit/link-datasource/analytics/render-failed
  - @atlaskit/link-datasource/assets-modal
  - @atlaskit/link-datasource/assets-modal/types
  - @atlaskit/link-datasource/confluence-search-modal
  - @atlaskit/link-datasource/confluence-search-modal/types
  - @atlaskit/link-datasource/datasource-table-view
  - @atlaskit/link-datasource/elements/render-type
  - @atlaskit/link-datasource/jira-issues-modal
  - @atlaskit/link-datasource/jira-issues-modal/types
  - @atlaskit/link-datasource/types
  - @atlaskit/link-datasource/utils/schema

### Patch Changes

- [`cf8cd6e12c000`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf8cd6e12c000) -
  [ux] NAVX-4869 Adding keyboard focus support for SLLV column picker
- Updated dependencies

## 5.2.6

### Patch Changes

- Updated dependencies

## 5.2.5

### Patch Changes

- [`b6c31533f2cd2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6c31533f2cd2) -
  Render Jira issue type icons as links to their issue URLs.

  All changes behind feature gate: platform_lp_sllv_jira_type_as_link.

- Updated dependencies

## 5.2.4

### Patch Changes

- Updated dependencies

## 5.2.3

### Patch Changes

- Updated dependencies

## 5.2.2

### Patch Changes

- Updated dependencies

## 5.2.1

### Patch Changes

- [`01bfb2823034b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01bfb2823034b) -
  Expands automatic accessibility (a11y) Playwright test coverage for Platform
- Updated dependencies

## 5.2.0

### Minor Changes

- [`5e63427d4e3b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e63427d4e3b8) -
  Align the jira datasource mock with production behaviour and improve test fixture a11y.
  - `mockDatasourceFetchRequests` for `type: 'jira'` now mirrors production: when no
    `initialVisibleColumnKeys` option is passed, `/data` returns only the default visible columns
    (`defaultInitialVisibleColumnKeys`) for `items`, `schema.defaultProperties`, and
    `schema.properties`. Previously the mock returned a wider superset.
  - `/data` now honours the `fields` field on the request body. When `fields` is non-empty, the mock
    filters its response to only those keys (matching how the production datasource API behaves).
    This is what allows the dedicated rich-text VR test to opt into the `description-richtext`
    column via `visibleColumnKeys`.
  - Add a `description-richtext` column to jira mocks for the dedicated rich-text VR test, while
    keeping the `description` column as plain ADF (no HTML) so non-rich-text VR tests render
    unchanged.
  - Fix a11y violations in mock HTML: replace deprecated `<font>` and `<tt>` elements with
    `<span style>` and `<code>`; remove empty anchor tags and duplicate `rel` attributes; correct
    heading-order so headings progress h1 → h2 → h3 → h4 (was previously h1 → h2 → h4 → h4).
  - Remove the `allAvailableColumnKeys` export. The rich-text column is reachable via the schema's
    full property catalog (column picker) and via explicit `fields` requests, never as a default.

### Patch Changes

- [`5e63427d4e3b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e63427d4e3b8) -
  NAVX-4680: Remove platform_navx_jira_sllv_rich_text_gate feature flag (cleanup state: true)
- Updated dependencies

## 5.1.0

### Minor Changes

- [`c4f985702c3d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4f985702c3d5) -
  Remove flag to increase accessibility in links.

### Patch Changes

- Updated dependencies

## 5.0.1

### Patch Changes

- Updated dependencies

## 5.0.0

### Major Changes

- [`9f6bcd21611f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f6bcd21611f3) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 4.34.12

### Patch Changes

- Updated dependencies

## 4.34.11

### Patch Changes

- Updated dependencies

## 4.34.10

### Patch Changes

- Updated dependencies

## 4.34.9

### Patch Changes

- [`3b4f9743f0c18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b4f9743f0c18) -
  Enrol navigation and linking-platform packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.
- Updated dependencies

## 4.34.8

### Patch Changes

- [`7f6cbe29c21d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f6cbe29c21d8) -
  Switch /gateway/api/v2/accessible-products endpoints to unit-compliant path
  /gateway/api/experimental/v2/accessible-products behind the
  `linking_platform_link_datasource_unit_compliant` feature gate
- Updated dependencies

## 4.34.7

### Patch Changes

- Updated dependencies

## 4.34.6

### Patch Changes

- Updated dependencies

## 4.34.5

### Patch Changes

- Updated dependencies

## 4.34.4

### Patch Changes

- [`93a66599141af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93a66599141af) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 4.34.3

### Patch Changes

- Updated dependencies

## 4.34.2

### Patch Changes

- Updated dependencies

## 4.34.1

### Patch Changes

- [`236ae1160f1a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236ae1160f1a0) -
  Clean up platform-button-icon-spacing-cleanup FG
- Updated dependencies

## 4.34.0

### Minor Changes

- [`b41bc78e107d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b41bc78e107d1) -
  Make support for daterange data type in link-datasource stable to better represents data ranges
  like day, month or quarter

### Patch Changes

- Updated dependencies

## 4.33.12

### Patch Changes

- [`8a319950932e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a319950932e8) -
  Remove platform-component-visual-refresh-true feature flag from lozenges.
- Updated dependencies

## 4.33.11

### Patch Changes

- [`92fc3a4a68be6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92fc3a4a68be6) -
  Cleaning up navx-1345-issues-modal-jql-submit-fix in Jira issues modal component

## 4.33.10

### Patch Changes

- Updated dependencies

## 4.33.9

### Patch Changes

- [`6d87d08be8526`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d87d08be8526) -
  Add dependency for a11y testing.
- Updated dependencies

## 4.33.8

### Patch Changes

- Updated dependencies

## 4.33.7

### Patch Changes

- Updated dependencies

## 4.33.6

### Patch Changes

- [`c085330e0dde8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c085330e0dde8) -
  Remove new icon button styling hack
- Updated dependencies

## 4.33.5

### Patch Changes

- Updated dependencies

## 4.33.4

### Patch Changes

- Updated dependencies

## 4.33.3

### Patch Changes

- [`5f7b94aaccfec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f7b94aaccfec) -
  [ux] Cleaned up the platform_inline_smartcard_connect_button_exp experiment gate, enabling the
  blue unauthorised connect button by default. Updated VR tests across multiple packages relying on
  the inline smart card
- Updated dependencies

## 4.33.2

### Patch Changes

- Updated dependencies

## 4.33.1

### Patch Changes

- [`ea409a683cd48`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea409a683cd48) -
  fg cleanup: lp_disable_datasource_table_max_height_restriction

## 4.33.0

### Minor Changes

- [`52e8d22762662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52e8d22762662) -
  Adding functionality to update JQL search with latest JQL query input (if valid) before inserting
  using Jira Work Items Modal in confluence - Insert button remains disabled until search input is
  valid/well-formed. Gated behind navx-1345-issues-modal-jql-submit-fix

### Patch Changes

- Updated dependencies

## 4.32.5

### Patch Changes

- Updated dependencies

## 4.32.4

### Patch Changes

- Updated dependencies

## 4.32.3

### Patch Changes

- [`08c554687a400`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08c554687a400) -
  FG cleanup navx-sllv-fix-inline-edit-error
- Updated dependencies

## 4.32.2

### Patch Changes

- [`ebd1d53e42731`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebd1d53e42731) -
  [ux] Fix a bug where pressing escape when dropdowns inside modal dialog are opened is closing the
  modal dialog itself. Behind platform_navx_sllv_dropdown_escape_and_focus_fix FG
- Updated dependencies

## 4.32.1

### Patch Changes

- [`1d8c8a19192b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d8c8a19192b2) -
  [ux] For Jira inlne editing dropdown (status, assignee) are now show over the edge of scrallable
  table. Behind FG platform_navx_sllv_j2ws_dropdown_for_single_row

## 4.32.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

### Patch Changes

- Updated dependencies

## 4.31.0

### Minor Changes

- [`61c38baaba36a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61c38baaba36a) -
  feature flag cleanup

### Patch Changes

- [`e64156876a79c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e64156876a79c) -
  Update documentation from Stash to Bitbucket

## 4.30.18

### Patch Changes

- [`b64d6ea53b75e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b64d6ea53b75e) -
  NAVX-2867 cleaning up navx-2825-eslint-translation-fix-linking-platform
- Updated dependencies

## 4.30.17

### Patch Changes

- [`9123fad528082`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9123fad528082) -
  Icon entry point migration update
- Updated dependencies

## 4.30.16

### Patch Changes

- [`6a82d7964a37b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a82d7964a37b) -
  Icon entrypoint migration
- Updated dependencies

## 4.30.15

### Patch Changes

- Updated dependencies

## 4.30.14

### Patch Changes

- Updated dependencies

## 4.30.13

### Patch Changes

- [`a5c4fbb84f7a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5c4fbb84f7a8) -
  Feature gate cleanup: navx-1334-datasource-deep-compare-params

## 4.30.12

### Patch Changes

- [`0d3d41bac507d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d3d41bac507d) -
  Add optional chaining to filter options on edit type, behind fg navx-sllv-fix-inline-edit-error

## 4.30.11

### Patch Changes

- [`250416a409283`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/250416a409283) -
  Programmatically load all pages when rendered in pdf renderer

## 4.30.10

### Patch Changes

- [`cd68ae62874a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd68ae62874a2) -
  Change page size to 100 for pdf export
- Updated dependencies

## 4.30.9

### Patch Changes

- [`76f021290097e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76f021290097e) -
  Remove the max height restriction for exporting data source table to PDF in Confluence. FG:
  lp_disable_datasource_table_max_height_restriction
- Updated dependencies

## 4.30.8

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema

## 4.30.7

### Patch Changes

- [`7ae944d7f3cd6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ae944d7f3cd6) -
  NAVX-2825 Fixing no-literal-string-in-jsx violations in linking platform
- Updated dependencies

## 4.30.6

### Patch Changes

- [`37aa215f58706`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/37aa215f58706) -
  NAVX-1904 cleaning up navx-1819-link-create-confluence-site-migration
- Updated dependencies

## 4.30.5

### Patch Changes

- Updated dependencies

## 4.30.4

### Patch Changes

- [`06d5717d57f36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06d5717d57f36) -
  Suppress i18n errors
- [`4dd8034863d6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4dd8034863d6f) -
  NAVX-2121 cleaning up navx-1845-sllv-autofocus-first-interactive-element
- Updated dependencies

## 4.30.3

### Patch Changes

- Updated dependencies

## 4.30.2

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema

## 4.30.1

### Patch Changes

- [`c60de47015108`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c60de47015108) -
  Fix types for editor related dependencies
- Updated dependencies

## 4.30.0

### Minor Changes

- [`a477f1382d9c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a477f1382d9c3) -
  [ux] Add support for daterange data type in link-datasource to better represents data ranges like
  day, month or quarter

### Patch Changes

- Updated dependencies

## 4.29.4

### Patch Changes

- Updated dependencies

## 4.29.3

### Patch Changes

- Updated dependencies

## 4.29.2

### Patch Changes

- [`e4abc23d0af19`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4abc23d0af19) -
  Clean up add-disablesiteselector feature gate

## 4.29.1

### Patch Changes

- [`d287c1d495c52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d287c1d495c52) -
  Minor fix for rich text and wrapped option

## 4.29.0

### Minor Changes

- [`28247d8ce71cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28247d8ce71cc) -
  [ux] Clean up feature gate to enable assignee picker on link datasource

## 4.28.0

### Minor Changes

- [`6cb21d13010a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cb21d13010a3) -
  [ux] Description field of a Jira SLLV now supports rich text when backend sends `html` property in
  the data.

### Patch Changes

- Updated dependencies

## 4.27.4

### Patch Changes

- [`72222bda541f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72222bda541f2) -
  Clean up feature flags.
- Updated dependencies

## 4.27.3

### Patch Changes

- [`af2532cac21dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af2532cac21dc) -
  [ux] Update product logo to use new design, behind fg navx-1895-new-logo-design

## 4.27.2

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2

## 4.27.1

### Patch Changes

- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 4.27.0

### Minor Changes

- [`9f7b37d4149bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f7b37d4149bc) -
  [ux] Add optional `disableSiteSelector` prop to `confluence-search-modal`. Setting the prop to
  true allows the consumer to hide the site selector dropdown in the modal header.

## 4.26.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

### Patch Changes

- Updated dependencies

## 4.25.6

### Patch Changes

- Updated dependencies

## 4.25.5

### Patch Changes

- Updated dependencies

## 4.25.4

### Patch Changes

- [`4f3b60691a4d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f3b60691a4d6) -
  NAVX-1976 cleaning up navx-1483-a11y-close-button-in-modal-updates
- Updated dependencies

## 4.25.3

### Patch Changes

- [`861f5f62c7aaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/861f5f62c7aaa) -
  NAVX-1902 cleaning up navx-1241-sllv-text-gets-cut-off-when-text-spacing-styles-are-applied
- Updated dependencies

## 4.25.2

### Patch Changes

- Updated dependencies

## 4.25.1

### Patch Changes

- [`6953cf61660b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6953cf61660b3) -
  Fix assets modal tableBordersStyles backgroundImage

## 4.25.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

### Patch Changes

- [`e6be88cf8f62d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6be88cf8f62d) -
  NAVX-1819 fixing site selector return types to match prod and updating mocks
- Updated dependencies

## 4.24.3

### Patch Changes

- [`ebdf115a0cdfa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebdf115a0cdfa) -
  [ux] NAVX-1845 Focus set onto the first interactive element of the modal dialog
- Updated dependencies

## 4.24.2

### Patch Changes

- Updated dependencies

## 4.24.1

### Patch Changes

- [`d7522ef39f5e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7522ef39f5e2) -
  NAVX-1885 Setting SLLV filter empty/error states to have heading h2 instead of h4 for a11y

## 4.24.0

### Minor Changes

- [`c5708bc569bf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5708bc569bf5) -
  NAVX-1818 migrating SLLV site selector to use /v2/accessible-products endpoint instead of
  /available-sites

### Patch Changes

- Updated dependencies

## 4.23.7

### Patch Changes

- Updated dependencies

## 4.23.6

### Patch Changes

- Updated dependencies

## 4.23.5

### Patch Changes

- [`45c6f8d40f9ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45c6f8d40f9ac) -
  Bump i18n pkg versions for atlaskit packages for including license field
- Updated dependencies

## 4.23.4

### Patch Changes

- Updated dependencies

## 4.23.3

### Patch Changes

- [`717cc94987686`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/717cc94987686) -
  Internal changes to how borders are applied.
- Updated dependencies

## 4.23.2

### Patch Changes

- [`77390309d37e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77390309d37e5) -
  [ux] NAVX-1241 Adding tooltip to SLLV filter options
- Updated dependencies

## 4.23.1

### Patch Changes

- [`a4a5ca6a21bae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4a5ca6a21bae) -
  Update i18n NPM package versions for platform packages
- Updated dependencies

## 4.23.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

## 4.22.2

### Patch Changes

- Updated dependencies

## 4.22.1

### Patch Changes

- [`22c5a8cbe641a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c5a8cbe641a) -
  Migrate platform/linking-platform pkgs to use i18n NPM pkgs from Traduki
- Updated dependencies

## 4.22.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

## 4.21.7

### Patch Changes

- [`ec1eda37975bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec1eda37975bf) -
  Deep comparison on DatasourceTable parameter changes before trigger reset
- Updated dependencies

## 4.21.6

### Patch Changes

- [`5d0b8ba5e6f7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d0b8ba5e6f7f) -
  Internal changes to how borders are applied.
- Updated dependencies

## 4.21.5

### Patch Changes

- [`7801cfbcf9a8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7801cfbcf9a8d) -
  Rebranding strings to contain space term instead of project
- Updated dependencies

## 4.21.4

### Patch Changes

- Updated dependencies

## 4.21.3

### Patch Changes

- [`f3fc16f1c0a75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3fc16f1c0a75) -
  NAVX-1839 cleaning up navx-1180-sllv-return-focus-on-escape
- Updated dependencies

## 4.21.2

### Patch Changes

- [`beaa6ee463aa8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beaa6ee463aa8) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 4.21.1

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 4.21.0

### Minor Changes

- [`6ce6f7249075d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ce6f7249075d) -
  [ux] NAVX-1483 using the ADS modal built in hasCloseButton for LP components to adhere to a11y

### Patch Changes

- [`d28c4180ae756`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d28c4180ae756) -
  Internal changes to how border radius is applied.
- [`fe80630362c42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe80630362c42) -
  NAVX-1379 Cleaning up navx-1184-fix-smart-link-a-11-y-interactive-states
- Updated dependencies

## 4.20.5

### Patch Changes

- [`e1a8efa3d658f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1a8efa3d658f) -
  Rename adf.ts to schema-utils.ts
- Updated dependencies

## 4.20.4

### Patch Changes

- [`bc084f2375e00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc084f2375e00) -
  NAVX-1378 cleaning up platform-linking-sllv-show-more-aria-label
- Updated dependencies

## 4.20.3

### Patch Changes

- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema
- Updated dependencies

## 4.20.2

### Patch Changes

- Updated dependencies

## 4.20.1

### Patch Changes

- [`1b7d48c39ae03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b7d48c39ae03) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 4.20.0

### Minor Changes

- [`cdc1b340de640`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdc1b340de640) -
  Product/App term refresh

### Patch Changes

- Updated dependencies

## 4.19.8

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version

## 4.19.7

### Patch Changes

- Updated dependencies

## 4.19.6

### Patch Changes

- [`13c698778e3c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13c698778e3c6) -
  [ux] Atlaspack version bump
- Updated dependencies

## 4.19.5

### Patch Changes

- [`1e4c85cd1dbd7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e4c85cd1dbd7) -
  NAVX-1053 cleaning up linking-platform-assests-schema-selector-refresh

## 4.19.4

### Patch Changes

- [#200297](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200297)
  [`20899a090b218`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20899a090b218) -
  Internal changes to Logo package usage
- Updated dependencies

## 4.19.3

### Patch Changes

- [#199487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199487)
  [`13c28edd2823a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13c28edd2823a) -
  [ux] NAVX-1053 fixing the debounce for asset modal schema selector input
- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.
- Updated dependencies

## 4.19.2

### Patch Changes

- [`493a31bb8da8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/493a31bb8da8e) -
  [ux] Clean up FG replace-legacy-button-in-sllv

## 4.19.1

### Patch Changes

- Updated dependencies

## 4.19.0

### Minor Changes

- [#195804](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195804)
  [`3145c64a9e71a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3145c64a9e71a) -
  NAVX-1180 updating datasource modal return focus to specific element if ref is provided

### Patch Changes

- [#195926](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195926)
  [`3aa517526ff72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3aa517526ff72) -
  NAVX-1285 cleaning up fix_a11y_issues_inline_edit
- Updated dependencies

## 4.18.2

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0

## 4.18.1

### Patch Changes

- Updated dependencies

## 4.18.0

### Minor Changes

- [#193643](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193643)
  [`00d60de0c16f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00d60de0c16f2) -
  [ux] Adding support to use the linking platform component to display jira issues in SAIN

### Patch Changes

- Updated dependencies

## 4.17.0

### Minor Changes

- [#191974](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191974)
  [`e04653dbc86fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e04653dbc86fd) -
  NAVX-1184 Removing and fixing eslint a11y rules from linking-platform packages

### Patch Changes

- Updated dependencies

## 4.16.3

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0
- Updated dependencies

## 4.16.2

### Patch Changes

- Updated dependencies

## 4.16.1

### Patch Changes

- Updated dependencies

## 4.16.0

### Minor Changes

- [#191067](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191067)
  [`ede531b6a7c94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ede531b6a7c94) -
  Clean up platform-datasources-inline-edit-id-checks ff

## 4.15.0

### Minor Changes

- [#191152](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191152)
  [`a3d8c4e7ad18a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3d8c4e7ad18a) -
  Removing FG that set shouldShowCalendarButton on a modal

## 4.14.6

### Patch Changes

- [#191110](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191110)
  [`14f7f807a5bdc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14f7f807a5bdc) -
  NAVX-1184 adding a11y unit tests to linking-platform packages missing a11y coverage
- Updated dependencies

## 4.14.5

### Patch Changes

- [#189884](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189884)
  [`e57a4d8f2ed72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e57a4d8f2ed72) -
  NAVX-1180 datasource modal should return focus when closed

## 4.14.4

### Patch Changes

- [#189751](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189751)
  [`3b3db60fb9bd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b3db60fb9bd1) -
  NAVX-1166 Adding descriptive aria label to show more filter type button
- [#190017](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190017)
  [`be9794796c535`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be9794796c535) -
  NAVX-1184 fixing eng-health a11y violations within unit tests
- Updated dependencies

## 4.14.3

### Patch Changes

- [#189827](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189827)
  [`2730bff18e673`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2730bff18e673) -
  NAVX-1176 adding aria-expanded to SLLV filter buttons
- Updated dependencies

## 4.14.2

### Patch Changes

- [#188198](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188198)
  [`19d5545b5d8df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19d5545b5d8df) -
  [ux] EDM-10717 Clean up platform_editor_hyperlink_underline
- Updated dependencies

## 4.14.1

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 4.14.0

### Minor Changes

- [#187680](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187680)
  [`c3972a2178120`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3972a2178120) -
  NAVX-1048 cleaning up SLLV design refresh fg

### Patch Changes

- Updated dependencies

## 4.13.6

### Patch Changes

- [#188519](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188519)
  [`74377e57c5459`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74377e57c5459) -
  NO-ISSUE Fixing failing a11y in linking-platform

## 4.13.5

### Patch Changes

- [#187040](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187040)
  [`892342abba2c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/892342abba2c3) -
  NAVX-1048 removing all false snapshots for `platform-linking-visual-refresh-sllv`

## 4.13.4

### Patch Changes

- Updated dependencies

## 4.13.3

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5

## 4.13.2

### Patch Changes

- Updated dependencies

## 4.13.1

### Patch Changes

- Updated dependencies

## 4.13.0

### Minor Changes

- [#182230](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182230)
  [`f11dd07fddad7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f11dd07fddad7) -
  [ux] EDM-11898 cleaning up platform-linking-visual-refresh-v1

### Patch Changes

- Updated dependencies

## 4.12.2

### Patch Changes

- [#181940](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181940)
  [`1a11f9510529b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a11f9510529b) -
  Replaced issue term with work item and updated tests

## 4.12.1

### Patch Changes

- Updated dependencies

## 4.12.0

### Minor Changes

- [#181346](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181346)
  [`ac7e60f6123e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac7e60f6123e7) -
  [ux] EDM-13018 migrating Assests modal schema selector to PopupSelect

## 4.11.20

### Patch Changes

- Updated dependencies

## 4.11.19

### Patch Changes

- Updated dependencies

## 4.11.18

### Patch Changes

- [#177675](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177675)
  [`ac3b75b2190a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac3b75b2190a9) -
  [ux] Clean up feature gate to allow inline edit of priority
- Updated dependencies

## 4.11.17

### Patch Changes

- Updated dependencies

## 4.11.16

### Patch Changes

- Updated dependencies

## 4.11.15

### Patch Changes

- Updated dependencies

## 4.11.14

### Patch Changes

- [#171027](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/171027)
  [`70d7da6aa73b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70d7da6aa73b0) -
  Additional clean-up to complete migration to new icon system
- [#171027](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/171027)
  [`2513c306863d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2513c306863d6) -
  Internal feature flag clean-up
- Updated dependencies

## 4.11.13

### Patch Changes

- Updated dependencies

## 4.11.12

### Patch Changes

- [#170021](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170021)
  [`d47d7358771ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d47d7358771ff) -
  [ux] Adds a property shouldShowCalenderButton on DatePicker behind fg
  platform_linking_set_should_show_calender_button

## 4.11.11

### Patch Changes

- Updated dependencies

## 4.11.10

### Patch Changes

- [#163266](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163266)
  [`a2a46974b5d8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2a46974b5d8d) -
  Cleans up fg `enable_fix_datasource_jumping_columns`

## 4.11.9

### Patch Changes

- Updated dependencies

## 4.11.8

### Patch Changes

- Updated dependencies

## 4.11.7

### Patch Changes

- Updated dependencies

## 4.11.6

### Patch Changes

- Updated dependencies

## 4.11.5

### Patch Changes

- Updated dependencies

## 4.11.4

### Patch Changes

- Updated dependencies

## 4.11.3

### Patch Changes

- [#160622](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160622)
  [`05cddd227d5d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05cddd227d5d8) -
  EDM-12325 fixing all level a11y violations in link-datasource
- Updated dependencies

## 4.11.2

### Patch Changes

- [#154600](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154600)
  [`0b06dde976fe0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b06dde976fe0) -
  Internal updates to logo component usage
- Updated dependencies

## 4.11.1

### Patch Changes

- Updated dependencies

## 4.11.0

### Minor Changes

- [#157092](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157092)
  [`87491e7b53b65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87491e7b53b65) -
  We are testing the migration to the ADS Link component behind a feature flag. If this fix is
  successful it will be available in a later release.

### Patch Changes

- Updated dependencies

## 4.10.4

### Patch Changes

- [#158026](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158026)
  [`59815a4e02d08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59815a4e02d08) -
  Migrate getStyles to compiled styles

## 4.10.3

### Patch Changes

- Updated dependencies

## 4.10.2

### Patch Changes

- [#153511](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153511)
  [`cd4838fb19b00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd4838fb19b00) -
  [ux] Ensures loading error empty state is centered

## 4.10.1

### Patch Changes

- Updated dependencies

## 4.10.0

### Minor Changes

- [#152998](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152998)
  [`1218a87e3f6f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1218a87e3f6f4) -
  [ux] Behind fg `replace-legacy-button-in-sllv` - replaces legacy Button component with new Button
  component

### Patch Changes

- Updated dependencies

## 4.9.3

### Patch Changes

- [#150802](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150802)
  [`8e884525a16fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e884525a16fa) -
  [ux] Behind fg `platform-linking-visual-refresh-sllv` - Fixed issues with loading error and table
  footer paddings
- Updated dependencies

## 4.9.2

### Patch Changes

- Updated dependencies

## 4.9.1

### Patch Changes

- Updated dependencies

## 4.9.0

### Minor Changes

- [#149252](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149252)
  [`dc205d1f1dd25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc205d1f1dd25) -
  Remove FG platform-datasources-enable-two-way-sync-statuses

### Patch Changes

- Updated dependencies

## 4.8.2

### Patch Changes

- Updated dependencies

## 4.8.1

### Patch Changes

- Updated dependencies

## 4.8.0

### Minor Changes

- [#144701](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144701)
  [`83ee70b0e7354`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83ee70b0e7354) -
  [ux] Cleans up `bandicoots-update-sllv-icons` fg

### Patch Changes

- Updated dependencies

## 4.7.1

### Patch Changes

- [#145369](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145369)
  [`995c7b4234127`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/995c7b4234127) -
  Clean up FG enable_datasource_fetch_action_inputs

## 4.7.0

### Minor Changes

- [#144089](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144089)
  [`fc6dee851ba2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc6dee851ba2a) -
  [ux] Behind fg `platform-linking-visual-refresh-sllv` - Updates styles for modal footer

### Patch Changes

- Updated dependencies

## 4.6.1

### Patch Changes

- [#144847](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144847)
  [`00cb7d91843fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00cb7d91843fd) -
  Internal change to move towards Compiled CSS-in-JS styling.
- Updated dependencies

## 4.6.0

### Minor Changes

- [#143676](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143676)
  [`e0e121346bc0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0e121346bc0b) -
  [ux] Behind fg `platform-linking-visual-refresh-sllv` - Updates styles for modal filters

### Patch Changes

- Updated dependencies

## 4.5.0

### Minor Changes

- [#143677](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143677)
  [`5ca641aae1cb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ca641aae1cb7) -
  [ux] Behind fg `platform-linking-visual-refresh-sllv` - Updates styles for modal empty states

### Patch Changes

- Updated dependencies

## 4.4.0

### Minor Changes

- [#143100](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143100)
  [`bc885672e7886`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc885672e7886) -
  [ux] Behind fg `platform-linking-visual-refresh-sllv` - Updates styles for modal header

## 4.3.1

### Patch Changes

- [#141028](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141028)
  [`f8e53e5484efd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8e53e5484efd) -
  [ux] Update error views on datasource table to have links to confluence and jira

## 4.3.0

### Minor Changes

- [#140906](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140906)
  [`339ce976410b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/339ce976410b9) -
  [ux] EDM-11648 Updating header styles for design refresh phase 2

### Patch Changes

- Updated dependencies

## 4.2.0

### Minor Changes

- [#133731](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133731)
  [`10bd29b685adb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10bd29b685adb) -
  [ux] EDM-11648 SLLV Footer design refresh

## 4.1.15

### Patch Changes

- [#135721](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135721)
  [`c8ce660c343db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8ce660c343db) -
  Add internal exports

## 4.1.14

### Patch Changes

- Updated dependencies

## 4.1.13

### Patch Changes

- [#132709](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132709)
  [`eb377d195f39d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb377d195f39d) -
  [ux] Update link and icon render type for design refresh
- Updated dependencies

## 4.1.12

### Patch Changes

- Updated dependencies

## 4.1.11

### Patch Changes

- Updated dependencies

## 4.1.10

### Patch Changes

- Updated dependencies

## 4.1.9

### Patch Changes

- Updated dependencies

## 4.1.8

### Patch Changes

- [#132126](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132126)
  [`5d45dce9796da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d45dce9796da) -
  Updated dependency json-ld-types to @atlaskit/json-ld-types
- Updated dependencies

## 4.1.7

### Patch Changes

- Updated dependencies

## 4.1.6

### Patch Changes

- Updated dependencies

## 4.1.5

### Patch Changes

- Updated dependencies

## 4.1.4

### Patch Changes

- Updated dependencies

## 4.1.3

### Patch Changes

- [#130107](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130107)
  [`630a33a18f844`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/630a33a18f844) -
  [ux] Update status lozenge to bold in edit mode and modal behind platform-component-visual-refresh
  fg

## 4.1.2

### Patch Changes

- Updated dependencies

## 4.1.1

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 4.1.0

### Minor Changes

- [#129996](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129996)
  [`9a1b58cd19c04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a1b58cd19c04) -
  Updating Assets logo to use ADS package

### Patch Changes

- Updated dependencies

## 4.0.3

### Patch Changes

- [#128679](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128679)
  [`8468ebc2097e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8468ebc2097e0) -
  Clean up ff enable_datasource_supporting_actions. This permanently enables saving supporting
  actions to the action store.
- [#128098](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128098)
  [`2c7474b012df9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c7474b012df9) -
  Update slack help channel name
- Updated dependencies

## 4.0.2

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- [#127443](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127443)
  [`6b86eb614d535`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b86eb614d535) -
  [ux] Clean up feature gate fix_a11y_violations_in_link_datasource
- Updated dependencies

## 4.0.0

### Major Changes

- [#126808](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/126808)
  [`d24cedfe1b952`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d24cedfe1b952) -
  [ux] EDM-11752 cleaning up bandicoots-compiled-migration-link-datasource fg and removing old
  emotion component files

### Patch Changes

- Updated dependencies

## 3.22.7

### Patch Changes

- [#124694](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124694)
  [`979dfafd8d91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/979dfafd8d91d) -
  [ux] Behind FF: `enable_fix_datasource_jumping_columns` introduce logic to fix issue of last
  column in datasource table jumping on screen resize

## 3.22.6

### Patch Changes

- Updated dependencies

## 3.22.5

### Patch Changes

- [#125185](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/125185)
  [`ae9326ce2ca49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae9326ce2ca49) -
  Internal refactor to move away from deprecated
  `@atlaskit/pragmatic-drag-and-drop-react-drop-indicator/box-without-terminal` entry point.
- Updated dependencies

## 3.22.4

### Patch Changes

- Updated dependencies

## 3.22.3

### Patch Changes

- [#124829](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124829)
  [`9cf7a9644710f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cf7a9644710f) -
  Updating Assets logo SVG colours

## 3.22.2

### Patch Changes

- [#122399](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122399)
  [`cbaab3690564b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cbaab3690564b) -
  Behind FF: `enable_datasource_fetch_action_inputs` introduce logic to find fetchAction inputs from
  the fetchSchema and its value from datasource item data
- Updated dependencies

## 3.22.1

### Patch Changes

- Updated dependencies

## 3.22.0

### Minor Changes

- [#120472](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120472)
  [`73c800ab5f2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c800ab5f2fc) -
  ED-26766 update adf-schema from 47.2.1 to 47.6.0 and adf-schema-json from 1.27.0 to 1.31.0

### Patch Changes

- [#120487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120487)
  [`13dfc62850467`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13dfc62850467) -
  [ux] Update JSM Assets branding to be standalone Assets

## 3.21.5

### Patch Changes

- Updated dependencies

## 3.21.4

### Patch Changes

- [#119218](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119218)
  [`daea2d5025d50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/daea2d5025d50) -
  [ux] Update lozenge to be bold by default with ADS component refresh

## 3.21.3

### Patch Changes

- Updated dependencies

## 3.21.2

### Patch Changes

- Updated dependencies

## 3.21.1

### Patch Changes

- Updated dependencies

## 3.21.0

### Minor Changes

- [#116138](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116138)
  [`b50c5d5d65ae2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b50c5d5d65ae2) -
  Bump to the latest version of @compiled/react

### Patch Changes

- Updated dependencies

## 3.20.5

### Patch Changes

- Updated dependencies

## 3.20.4

### Patch Changes

- Updated dependencies

## 3.20.3

### Patch Changes

- Updated dependencies

## 3.20.2

### Patch Changes

- Updated dependencies

## 3.20.1

### Patch Changes

- [#114566](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114566)
  [`bedca9b01e708`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bedca9b01e708) -
  [ux] Update icons and illustrations

## 3.20.0

### Minor Changes

- [#114497](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114497)
  [`b958f57b19df9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b958f57b19df9) -
  Migrating styles from emotion to compiled for link-datasource

## 3.19.2

### Patch Changes

- [#112186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112186)
  [`9462d8ca2405a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9462d8ca2405a) -
  Bump adf-schema to 47.2.1

## 3.19.1

### Patch Changes

- [#112342](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112342)
  [`64c10d25d8014`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64c10d25d8014) -
  Migrate all instances of slack channel #help-linking-platform to #help-bandicoots

## 3.19.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 3.18.3

### Patch Changes

- Updated dependencies

## 3.18.2

### Patch Changes

- Updated dependencies

## 3.18.1

### Patch Changes

- Updated dependencies

## 3.18.0

### Minor Changes

- [#105866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105866)
  [`14e4e9c1a2ae3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14e4e9c1a2ae3) -
  [ux] Rebranded the term Issue to Work item as part of issue terminology refresh

### Patch Changes

- Updated dependencies

## 3.17.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 3.16.2

### Patch Changes

- Updated dependencies

## 3.16.1

### Patch Changes

- Updated dependencies

## 3.16.0

### Minor Changes

- [#103370](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103370)
  [`8e2f83c636875`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e2f83c636875) -
  Cleans up feature flag enable_datasource_react_sweet_state to release react sweet state which now
  handles the state and creation of IssueLikeTable in datasources

### Patch Changes

- [#104950](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104950)
  [`39e7768169d56`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/39e7768169d56) -
  EDM-11475 Validate datasources inline-edit update ID
- Updated dependencies

## 3.15.13

### Patch Changes

- Updated dependencies

## 3.15.12

### Patch Changes

- [#101047](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101047)
  [`60387fc18636a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/60387fc18636a) -
  Almost exclusively internal changes to fix typing compatability with React 18

## 3.15.11

### Patch Changes

- Updated dependencies

## 3.15.10

### Patch Changes

- Updated dependencies

## 3.15.9

### Patch Changes

- [#100700](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100700)
  [`388b148ce267b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/388b148ce267b) -
  Add underline to link when link datasource is not authenticated

## 3.15.8

### Patch Changes

- Updated dependencies

## 3.15.7

### Patch Changes

- [#100377](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100377)
  [`e3fe16ddc7023`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e3fe16ddc7023) -
  Fixed invalid typography styles.

## 3.15.6

### Patch Changes

- Updated dependencies

## 3.15.5

### Patch Changes

- Updated dependencies

## 3.15.4

### Patch Changes

- [#175841](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175841)
  [`f21aa44e58c1b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f21aa44e58c1b) -
  removing platform-datasources-enable-two-way-sync FF

## 3.15.3

### Patch Changes

- [#177875](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177875)
  [`d0c3d27216b7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0c3d27216b7c) -
  Clean up props for select new improvement on theme and customized components
- Updated dependencies

## 3.15.2

### Patch Changes

- Updated dependencies

## 3.15.1

### Patch Changes

- [#177441](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177441)
  [`ad9c80eb0aa1f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ad9c80eb0aa1f) -
  Internal changes to typography styles. There may be some minor visual changes to align with
  modernized typography styles.
- Updated dependencies

## 3.15.0

### Minor Changes

- [#177219](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177219)
  [`6d8f4a8bb02d4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d8f4a8bb02d4) -
  [ux] fix an issue where the sllv table can be blurry in renderer in some specific setup (wide
  screen, chrome, used in a spot with limited width)

## 3.14.1

### Patch Changes

- Updated dependencies

## 3.14.0

### Minor Changes

- [#175432](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175432)
  [`ae52ae7c25a20`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae52ae7c25a20) -
  Migrate to new icons behind feature flag.

### Patch Changes

- Updated dependencies

## 3.13.18

### Patch Changes

- [#172124](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172124)
  [`e1ccef8760b47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e1ccef8760b47) -
  Add labels to inline editable fields to improve accessibility
- [#168855](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168855)
  [`eb71b8f29a212`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb71b8f29a212) -
  Refactor behind ff - Fixes loading state not showing on user typeahead search
- Updated dependencies

## 3.13.17

### Patch Changes

- [#174013](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174013)
  [`39cb9b152b1bc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/39cb9b152b1bc) -
  Removes feature flag platform-datasources-use-refactored-config-modal which removes the old
  implementation of the Jira and Confluence SLLV modals, and now uses a refactored implementation.

## 3.13.16

### Patch Changes

- Updated dependencies

## 3.13.15

### Patch Changes

- [#172253](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172253)
  [`2578ad0189e51`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2578ad0189e51) -
  [ux] Internal refactor behind ff - Allow inline edit on `user` column when previously unassigned.
  Adds fallback Avatar unassigned user.

## 3.13.14

### Patch Changes

- [#172115](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172115)
  [`9901c2636590b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9901c2636590b) -
  [ux] Changing default width and min width of status column to 100px

## 3.13.13

### Patch Changes

- Updated dependencies

## 3.13.12

### Patch Changes

- [#170892](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170892)
  [`fc4f33614b75d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fc4f33614b75d) -
  [ux] Adding tooltip to inline edit dropdown options
- Updated dependencies

## 3.13.11

### Patch Changes

- Updated dependencies

## 3.13.10

### Patch Changes

- Updated dependencies

## 3.13.9

### Patch Changes

- [#167504](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167504)
  [`83a2ce1f5117e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/83a2ce1f5117e) -
  Replaced deprecated typography styles with new components and tokens.
- Updated dependencies

## 3.13.8

### Patch Changes

- [#170440](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170440)
  [`9ad9b0b68bcea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ad9b0b68bcea) -
  Fix persisting values of inline select components in link-datasource

## 3.13.7

### Patch Changes

- [#170311](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170311)
  [`176c804341ecb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/176c804341ecb) -
  Internal refactor behind ff - Add layering to prevent close on esc when closing dropdown on inline
  edits

## 3.13.6

### Patch Changes

- Updated dependencies

## 3.13.5

### Patch Changes

- [#168167](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168167)
  [`2f949715bc7af`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2f949715bc7af) -
  [ux] updating design of J2WS assignee column and dropdown and add unassigned option
- Updated dependencies

## 3.13.4

### Patch Changes

- [#165765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165765)
  [`3f441f30e6507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f441f30e6507) -
  Bump adf-schema to 46.0.0
- Updated dependencies

## 3.13.3

### Patch Changes

- Updated dependencies

## 3.13.2

### Patch Changes

- [#168237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168237)
  [`ea4ae217d120e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ea4ae217d120e) -
  The change here updates Jira SLLV priority column default width from `110px` to `100px`
- [#168803](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168803)
  [`35628ad72f2b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/35628ad72f2b2) -
  Clean up FF platform.linking-platform.datasource-assets_update_refresh_button_dt3qk

## 3.13.1

### Patch Changes

- [#167375](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167375)
  [`ce85e442a7d6e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce85e442a7d6e) -
  [ux] Use atlaskit primitives for typography
- Updated dependencies

## 3.13.0

### Minor Changes

- [#165646](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165646)
  [`4f3ffed207bd9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f3ffed207bd9) -
  [ux] Add assignee inline edit component for datasource

### Patch Changes

- [#166191](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166191)
  [`4a75bbe263f85`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4a75bbe263f85) -
  Internal refactor behind ff - Make loadOptions reusable for all inline edit dropdown fields
- Updated dependencies

## 3.12.1

### Patch Changes

- [#167582](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167582)
  [`668b477adfc03`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/668b477adfc03) -
  Prevent problem with VR Test FF permutations by enforcing depency of `react_sweet_state` for
  `enable-two-way-sync`

## 3.12.0

### Minor Changes

- [#166988](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166988)
  [`0950f1f3c353f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0950f1f3c353f) -
  [ux] EDM-11263 Add UFO metrics to inline-edit icon field

## 3.11.1

### Patch Changes

- [#166969](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166969)
  [`ba7fe3ec68dad`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ba7fe3ec68dad) -
  Feature flag removed - platform.linking-platform.datasource-assets_add_version_parameter

## 3.11.0

### Minor Changes

- [#165662](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165662)
  [`acebc9f752656`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/acebc9f752656) -
  [ux] EDM-10114 Improve priority edit dropdown in datasources behind feature flag

### Patch Changes

- [#166125](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166125)
  [`83c6d7ca56278`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/83c6d7ca56278) -
  Typography uplift for Linking packages.
- Updated dependencies

## 3.10.3

### Patch Changes

- Updated dependencies

## 3.10.2

### Patch Changes

- Updated dependencies

## 3.10.1

### Patch Changes

- [#165764](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165764)
  [`3df943727e45e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3df943727e45e) -
  Fix failing condition due to double negative behind ff
- Updated dependencies

## 3.10.0

### Minor Changes

- [#161781](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161781)
  [`86ee3866560f2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/86ee3866560f2) -
  [ux] EDM-10114 Add support for priority dropdown in datasources
- [#163853](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163853)
  [`726e9811f22b4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/726e9811f22b4) -
  [ux] Adding error flag when `executeFetch` request fails

## 3.9.1

### Patch Changes

- [#164965](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164965)
  [`99d00d17f1e68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/99d00d17f1e68) -
  Internal refactor behind ff - Fixes `executeFetch` being fired after selecting item from dropdpwn
  list
- [#164465](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164465)
  [`ef019ecbcb056`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ef019ecbcb056) -
  Feature flag removed - platform.linking-platform.datasource.limit-total-results_8wqcd
- Updated dependencies

## 3.9.0

### Minor Changes

- [#164042](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164042)
  [`c10b60eefe529`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c10b60eefe529) -
  [ux] Changing the menu placement of the inline edit status dropdown to auto

## 3.8.10

### Patch Changes

- [#164025](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164025)
  [`1eb78af6a417e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1eb78af6a417e) -
  Prevent inline edit on dropdown fields without executeFetch

## 3.8.9

### Patch Changes

- [`e7175d6f8d396`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e7175d6f8d396) -
  Adding UFO analytics to inline editable fields for J2WS

## 3.8.8

### Patch Changes

- [#163413](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163413)
  [`85d906a810a1d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85d906a810a1d) -
  Fix an issue where all columns don't load from server when picker is opened with React18

## 3.8.7

### Patch Changes

- [`f72c22d3b02b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f72c22d3b02b0) -
  The changes here updates the default width, and adds a min-width to the Priority column in Jira
  SLLV.

## 3.8.6

### Patch Changes

- [#161638](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161638)
  [`d2e5e5ce0053d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d2e5e5ce0053d) -
  Use new API of layering without UNSAFE prefix

## 3.8.5

### Patch Changes

- [#158223](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158223)
  [`ab22f74a91062`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab22f74a91062) -
  The change here adds an optional `text` property for the Datasource Icon type.
- Updated dependencies

## 3.8.4

### Patch Changes

- [#161257](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161257)
  [`085902303c5ee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/085902303c5ee) -
  Fixes how we pass input params to executeFetchAction - behind ff

## 3.8.3

### Patch Changes

- [#160594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160594)
  [`e21f888db3b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e21f888db3b5a) -
  Update min and default width to `120px` for the `Status` column in Jira SLLV.
- Updated dependencies

## 3.8.2

### Patch Changes

- [#160697](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160697)
  [`f9338153f205c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f9338153f205c) -
  Use `transitionId` for Status field update execution
- [#160682](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160682)
  [`5685ddb1ad521`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5685ddb1ad521) -
  Removes redundant usage of atlaskit/image in favor of native img tags
- Updated dependencies

## 3.8.1

### Patch Changes

- [#159211](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159211)
  [`9e940f7c89d05`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9e940f7c89d05) -
  Adding analytics for `executeFetch` and updating test delays for loading state

## 3.8.0

### Minor Changes

- [#159818](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159818)
  [`93569e5cdfe71`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93569e5cdfe71) -
  EDM-10970 updating useAtomicAction to return executeFetch for actions

### Patch Changes

- Updated dependencies

## 3.7.0

### Minor Changes

- [#159162](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159162)
  [`bfd053853f59d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bfd053853f59d) -
  [ux] Enable updating jira issue statues in datasource list view via inline edit.

## 3.6.16

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`8f1d77592a9dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f1d77592a9dc) -
  Bump adf-schema to 44.2.0
- Updated dependencies

## 3.6.15

### Patch Changes

- Updated dependencies

## 3.6.14

### Patch Changes

- [#157343](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157343)
  [`64cef773c3dcf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64cef773c3dcf) -
  Internal refactor to support fetchActions behind new ff: `enable_datasource_supporting_actions`
- Updated dependencies

## 3.6.13

### Patch Changes

- [#153904](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153904)
  [`c08ee2802b968`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c08ee2802b968) -
  Change inline-edit to be a controlled component

## 3.6.12

### Patch Changes

- [#157006](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157006)
  [`ef574c4c20e88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ef574c4c20e88) -
  Migrated @atlaskit/heading to new API. There are some minor visual differences for smaller
  headings (h100-h300). See https://atlassian.design/components/heading/migration-to-size-prop for
  full info.

## 3.6.11

### Patch Changes

- Updated dependencies

## 3.6.10

### Patch Changes

- [#154186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154186)
  [`5c316170d29dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c316170d29dd) -
  Bump @atlaskit/adf-schema to 42.3.1
- Updated dependencies

## 3.6.9

### Patch Changes

- Updated dependencies

## 3.6.8

### Patch Changes

- Updated dependencies

## 3.6.7

### Patch Changes

- Updated dependencies

## 3.6.6

### Patch Changes

- [#153020](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153020)
  [`31f7a6900475e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/31f7a6900475e) -
  [ux] Removes feature flag platform.linking-platform.datasource.show-clol-basic-filters and makes
  basic filters for confluence smart link list view a permanent feature
- Updated dependencies

## 3.6.5

### Patch Changes

- [#152510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152510)
  [`dcf9edde7ac7b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcf9edde7ac7b) -
  bump adf-schema to 42.0.1

## 3.6.4

### Patch Changes

- Updated dependencies

## 3.6.3

### Patch Changes

- [#152012](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152012)
  [`987acdd1b8cf4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/987acdd1b8cf4) -
  Prevents double calls when clicking same filter option for CLOL modal.

## 3.6.2

### Patch Changes

- Updated dependencies

## 3.6.1

### Patch Changes

- Updated dependencies

## 3.6.0

### Minor Changes

- [#151190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151190)
  [`a3723b1cdede2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3723b1cdede2) -
  [ux] [ED-25037] this change bumps @atlaskit/adf-schema from 40.9.0 to 40.9.4 which makes the
  blockquote selectable, adds missing marks to the PM node spec and fixes a bug that converted
  pasted external images to media groups.

## 3.5.2

### Patch Changes

- Updated dependencies

## 3.5.1

### Patch Changes

- [#147618](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147618)
  [`e187b02ef8540`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e187b02ef8540) -
  Clean up feature flag platform.linking-platform.datasource-word_wrap. This enables the
  line-wrapping toggle in datasource tables for all customers.
- Updated dependencies

## 3.5.0

### Minor Changes

- [#150064](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150064)
  [`591b4e842471b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/591b4e842471b) -
  [ux] Enable new icons behind a feature flag.

## 3.4.2

### Patch Changes

- [#149525](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149525)
  [`659d336bf2253`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/659d336bf2253) -
  Adds new attribute `reason` to analytics event `operational.datasource.operationFailed`
- Updated dependencies

## 3.4.1

### Patch Changes

- [#143559](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143559)
  [`56dfbfe361f96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56dfbfe361f96) -
  Upgrade react-select from 5.4 to 5.8 and replace it with internal atlaskit/react-select
- [#143559](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143559)
  [`56dfbfe361f96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56dfbfe361f96) -
  Upgrade react-select from 5.4 to 5.8 and replace it with internal atlaskit/react-select
- Updated dependencies

## 3.4.0

### Minor Changes

- [#142758](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142758)
  [`3d186abad34e4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d186abad34e4) -
  Enable new icons behind a feature flag.

## 3.3.0

### Minor Changes

- [#148132](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148132)
  [`48f3efa1e757b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48f3efa1e757b) -
  [ux] New icon space fix (https://product-fabric.atlassian.net/browse/DSP-19884)

### Patch Changes

- Updated dependencies

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [#147374](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147374)
  [`8f647e8fa0041`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f647e8fa0041) -
  Introduces basic filters for Jira smart link list view config modal as a permanent feature by
  removing feature flag platform.linking-platform.datasource.show-jlol-basic-filters

## 3.1.5

### Patch Changes

- Updated dependencies

## 3.1.4

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- Updated dependencies

## 3.1.2

### Patch Changes

- [#145338](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145338)
  [`79fd934f962e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/79fd934f962e9) -
  Fix the problem where user can change JQL in Jira SLLV and insert before they searched. Now it
  will behave as Confluence SLLV such that only searched query/result will be inserted.
- Updated dependencies

## 3.1.1

### Patch Changes

- [#143055](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143055)
  [`1580619590f3e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1580619590f3e) -
  [ux] Adds a filterTransaction to the editor-card plugin to ignore bug-causing click transaction
  when inline editing is active and user clicks on scroll gutter of the editor, ignoring the
  transaction coming from editor-core click-area-helper in this edge case.

## 3.1.0

### Minor Changes

- [#142268](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142268)
  [`f54558fb5ccd1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f54558fb5ccd1) -
  Enable new icons behind a feature flag.

## 3.0.4

### Patch Changes

- [#142151](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142151)
  [`3f0c2aaf2773b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f0c2aaf2773b) -
  Adds a bugfix for feature flag platform-datasources-use-refactored-config-modal for the confluence
  search modal

## 3.0.3

### Patch Changes

- [#142171](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142171)
  [`e76645cc58176`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e76645cc58176) -
  Cleanup platform.linking-platform.datasources.enable-sentry-client FF

## 3.0.2

### Patch Changes

- [#141472](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141472)
  [`fa7d87963ed8a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fa7d87963ed8a) -
  Uses `objectTypesEntity` when available in DS data response as the Actions `entityType`. When
  `entityType` is undefined it will not make request to `discoverActions`.
- Updated dependencies

## 3.0.1

### Patch Changes

- [#139854](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139854)
  [`02487a1a06283`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/02487a1a06283) -
  fix an issue where jira issue hover card is not updated after user updates the summary via j2ws

## 3.0.0

### Major Changes

- [#137474](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137474)
  [`73d2078ad8d27`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73d2078ad8d27) -
  Lists react-dom as peer-dependency instead of direct dependency (ensure you have react-dom
  installed), and updates its semver range to suppport v17 and v18.

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.

## 2.12.5

### Patch Changes

- [`ede5da85dd723`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ede5da85dd723) -
  [ux] Fixes loading skeleton loosing padding for two-way sync

## 2.12.4

### Patch Changes

- Updated dependencies

## 2.12.3

### Patch Changes

- [#137785](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137785)
  [`41740396ba9c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/41740396ba9c1) -
  Adds analytic event ui.inlineEdit.cancelled.datasource to be fired when inline edit is cancelled
- Updated dependencies

## 2.12.2

### Patch Changes

- [#137619](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137619)
  [`a91489985e535`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a91489985e535) -
  [ux] Tab and Shift+Tab now dismisses the list of opened popup select options and allows users to
  navigate to next or previous elements accordingly.

## 2.12.1

### Patch Changes

- [#137443](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137443)
  [`1be2afe0863d9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1be2afe0863d9) -
  Fire analytic event `ui.error.shown.inlineEdit` when error flag is shown

## 2.12.0

### Minor Changes

- [#137119](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137119)
  [`39898be3befdd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/39898be3befdd) -
  Expose `disableDisplayDropdown` Prop for JiraIssuesConfigModal

### Patch Changes

- [#136467](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136467)
  [`121a4c6220928`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/121a4c6220928) -
  Fire event when user clicks on inline edit
- Updated dependencies

## 2.11.16

### Patch Changes

- [#136744](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136744)
  [`04df6a1d732b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/04df6a1d732b5) -
  Fix errorLocation analytic attribute typing

## 2.11.15

### Patch Changes

- [#136349](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136349)
  [`a1c9a8ac45907`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a1c9a8ac45907) -
  Adds the ui.form.submitted.inlineEdit analytic event to be fired on when users attempts to update
  via inline edit.

## 2.11.14

### Patch Changes

- [#134332](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134332)
  [`ba2a672c564ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ba2a672c564ec) -
  Fix displaying cached data after inline edit updates
- Updated dependencies

## 2.11.13

### Patch Changes

- [#134868](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134868)
  [`2b61da0339af2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2b61da0339af2) -
  [ux] Enforce mininum width of the datasource column
- [#119756](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119756)
  [`3ebb67c9feed7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3ebb67c9feed7) -
  Adds dependency to @atlaskit/atlassian-context to use isFedRamp() function to exclude connections
  to actions service and 2 way sync functionality, behind existing feature flag so no functional
  behaviour change.

## 2.11.12

### Patch Changes

- [#134926](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134926)
  [`891fc0be667d7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/891fc0be667d7) -
  Adds an operational analytic event fired when an atomic execute action request succeeds, and moves
  the error logging from the InlineEdit component into the action itself.

## 2.11.11

### Patch Changes

- [#134213](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134213)
  [`93bd7032842ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93bd7032842ec) -
  [ux] [ED-24636] Bump ADF Schema package

## 2.11.10

### Patch Changes

- [#130811](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130811)
  [`3e95e200fd9e8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3e95e200fd9e8) -
  Fire event when action discovery has been successful
- Updated dependencies

## 2.11.9

### Patch Changes

- [#133592](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133592)
  [`4f2ae93fd3ff1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f2ae93fd3ff1) -
  [ux] Makes IssueLikeTable td cells have a consistent minHeight of 40px and border of 1px, and
  fixes several visual bugs with the edit view of InlineEdit cell
- Updated dependencies

## 2.11.8

### Patch Changes

- Updated dependencies

## 2.11.7

### Patch Changes

- [#132813](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132813)
  [`62c34ffa30fd8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/62c34ffa30fd8) -
  Fires events analytics for action discovery and execution errors
- Updated dependencies

## 2.11.6

### Patch Changes

- [#130683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130683)
  [`c61bb13127c88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c61bb13127c88) -
  Add datasource table inline edit 403 error message behind feature flag
- [#132566](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132566)
  [`3e30b62782282`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3e30b62782282) -
  Fix datasource modal close on pressing escape (ESC) from inline edit behind feature flag

## 2.11.5

### Patch Changes

- [`2206c4285ada1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2206c4285ada1) -
  Fixes bug in Confluence datasource modal found behind ff.

## 2.11.4

### Patch Changes

- [#131911](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131911)
  [`2f9601a8a634b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2f9601a8a634b) -
  This version removes `platform.design-system-team.use-default-select-in-popup-select_46rmj`
  feature flag. The `PopupSelect` component now uses the internal `Select` component ensure the
  accessibility of options with group labels for assistive technologies.

## 2.11.3

### Patch Changes

- [#131211](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131211)
  [`35d5f222a8212`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/35d5f222a8212) -
  Prevents inline-edit to fire execute callback on blur or with an empty string
- Updated dependencies

## 2.11.2

### Patch Changes

- [#131099](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131099)
  [`9762a9622c0a9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9762a9622c0a9) -
  [ux] Add error flag on update inline edit fails

## 2.11.1

### Patch Changes

- [#125506](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125506)
  [`2c38223755a99`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c38223755a99) -
  Fix isEditable field validation behind FF

## 2.11.0

### Minor Changes

- [#129983](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129983)
  [`02069a897926b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/02069a897926b) -
  Add React 18 to peer dependencies and upgrade react-dom dependency to same versions as well

### Patch Changes

- Updated dependencies

## 2.10.3

### Patch Changes

- [#129411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129411)
  [`63af9b6ab2314`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/63af9b6ab2314) -
  [ux] Add text edit component behind FF
- Updated dependencies

## 2.10.2

### Patch Changes

- Updated dependencies

## 2.10.1

### Patch Changes

- [#128613](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128613)
  [`43d20bcbd9423`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/43d20bcbd9423) -
  [ux] Add text edit component behind FF
- Updated dependencies

## 2.10.0

### Minor Changes

- [#128347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128347)
  [`e33566cebd5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e33566cebd5d1) -
  [ED-24175] bump @atlaskit/adf-schema to 40.8.1 and @atlassian/adf-schema-json to 1.22.0 to
  promotecodeblocks & media in quotes, and nested expands in expands to full schema, and allow
  quotes in panels and decisions in lists in stage0 schema, and a validator spec change

### Patch Changes

- [#128149](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128149)
  [`a57b769f35fdc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a57b769f35fdc) -
  Add entityType to discoverActions request
- Updated dependencies

## 2.9.8

### Patch Changes

- [#126628](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126628)
  [`90125d71e1af2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/90125d71e1af2) -
  Update prebuilt to contain changes from devmetrics-dev-server and devmetrics-events

## 2.9.7

### Patch Changes

- [#127454](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127454)
  [`e869f31dbe200`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e869f31dbe200) -
  [ux] Migrates away from legacy icons behind a feature flag.
- [#127125](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127125)
  [`8ebc56af5f1ca`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8ebc56af5f1ca) -
  Revert due to HOT-110871 - causing Jira red master
- Updated dependencies

## 2.9.6

### Patch Changes

- [`941edf62401ae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/941edf62401ae) -
  This version removes `platform.design-system-team.use-default-select-in-popup-select_46rmj`
  feature flag. The `PopupSelect` component now uses the internal `Select` component ensure the
  accessibility of options with group labels for assistive technologies.

## 2.9.5

### Patch Changes

- [#127170](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127170)
  [`48d23d3dfb9a1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48d23d3dfb9a1) -
  We are testing action discovery for datasources behind a feature flag. If this fix is successful
  it will be available in a later release.
- Updated dependencies

## 2.9.4

### Patch Changes

- [#126601](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126601)
  [`d9862e969b400`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d9862e969b400) -
  [ux] Adds new InlineEditableCell and InlineEditableTableCell for IssueLikeTable behind feature
  gate platform-datasources-enable-two-way-sync

## 2.9.3

### Patch Changes

- [#121590](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121590)
  [`4dbf48b5397de`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4dbf48b5397de) -
  Track datasource table word-wrap action
- Updated dependencies

## 2.9.2

### Patch Changes

- [#126362](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126362)
  [`9e45954d2bba0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9e45954d2bba0) -
  We are testing refactoring datasource table view to use react-sweet-state behind a feature flag.
  If this is successful it will be available in a later release.
- Updated dependencies

## 2.9.1

### Patch Changes

- [#124652](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124652)
  [`265b4500eb956`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/265b4500eb956) -
  Extract ADF creation related code and move into InsertButton

## 2.9.0

### Minor Changes

- [#123321](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123321)
  [`f932f3070f30d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f932f3070f30d) -
  Added `react-sweet-state` which will be fully integrated in issue like table in the next
  changeset.

## 2.8.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 2.7.1

### Patch Changes

- [#123925](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123925)
  [`d6234c59408c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d6234c59408c8) -
  Internal change to typography component APIs resulting in very minor letter spacing changes.

## 2.7.0

### Minor Changes

- [#117215](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117215)
  [`3f2423168897d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f2423168897d) -
  [ux] Updated components to use new iconography behind a feature flag

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`49b8c7658f3b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49b8c7658f3b5) -
  [ED-24173] bump @atlaskit/adf-schema to 40.3.0 and @atlassian/adf-schema-json to 1.18.0

### Patch Changes

- Updated dependencies

## 2.5.14

### Patch Changes

- [#123587](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123587)
  [`efab517d460b3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/efab517d460b3) -
  Removes feature flag platform.editor-update-tag-link-and-color_x6hcf

## 2.5.13

### Patch Changes

- Updated dependencies

## 2.5.12

### Patch Changes

- [`5b2c27d787675`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b2c27d787675) -
  Extract ADF creation related code and move into InsertButton

## 2.5.11

### Patch Changes

- [#119596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119596)
  [`20d39a56f1b9d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/20d39a56f1b9d) -
  Introduce context to store view mode for datasources
- [#121589](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121589)
  [`837474950251a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/837474950251a) -
  Refactor config modal, extract away some generic concerns like table state and visible columns, so
  that makers can spent less time integrating
- Updated dependencies

## 2.5.10

### Patch Changes

- [#120040](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120040)
  [`6451e5b79f070`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6451e5b79f070) -
  The change here removes `platform.linking-platform.datasource.total-count-i18n-single-key` that
  controlled single string usage for total count display in the table.
- Updated dependencies

## 2.5.9

### Patch Changes

- Updated dependencies

## 2.5.8

### Patch Changes

- Updated dependencies

## 2.5.7

### Patch Changes

- [#117343](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117343)
  [`d5fc4325dc0e4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d5fc4325dc0e4) -
  [ux] Limit total results count to 1000 for Assets LoL. Show 1000+ if total is >= 1000

## 2.5.6

### Patch Changes

- [#117026](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117026)
  [`dbba7a8f78916`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dbba7a8f78916) -
  Refactored confluence config modal so that the 1p makers don't need to worry about column resizing
  and line wraps

## 2.5.5

### Patch Changes

- [#117036](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117036)
  [`12be11351ef3d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/12be11351ef3d) -
  Updates typing of JiraJQLEditor component to be compatible for React18
- Updated dependencies

## 2.5.4

### Patch Changes

- [#116025](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116025)
  [`cd506a937e44f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cd506a937e44f) -
  Internal change to how typography is applied. There should be no visual change.
- [#114548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114548)
  [`8b2d47bffb50e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2d47bffb50e) -
  bump adf-schema version
- Updated dependencies

## 2.5.3

### Patch Changes

- [#113477](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113477)
  [`2c509c4c06447`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c509c4c06447) -
  Updated search count to be displayed from a common component with single i18n message string.

## 2.5.2

### Patch Changes

- Updated dependencies

## 2.5.1

### Patch Changes

- [#114993](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114993)
  [`06ddfaec64a7d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/06ddfaec64a7d) -
  Fix import - export ConfigModalProps between link-datasource and editor-plugin-card

## 2.5.0

### Minor Changes

- [#115247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115247)
  [`251d23ff9e6c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d23ff9e6c8) -
  upgrade adf-schema version to 38.0.0

## 2.4.3

### Patch Changes

- Updated dependencies

## 2.4.2

### Patch Changes

- [#113897](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113897)
  [`d074d3df7025a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d074d3df7025a) -
  Update Assets LoL table footer refresh button to clear column and visible key state
- Updated dependencies

## 2.4.1

### Patch Changes

- [#113044](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113044)
  [`2370431d9d611`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2370431d9d611) -
  Add analytics events(opened, closed) for lastModified confluence SLLV filter.

## 2.4.0

### Minor Changes

- [#114156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114156)
  [`bc6a63af2d1d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc6a63af2d1d0) -
  Bump adf-schema to 37.0.0 and adf-schema-json to 1.16.0

### Patch Changes

- Updated dependencies

## 2.3.13

### Patch Changes

- Updated dependencies

## 2.3.12

### Patch Changes

- Updated dependencies

## 2.3.11

### Patch Changes

- Updated dependencies

## 2.3.10

### Patch Changes

- [#110278](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110278)
  [`07cfb7e9a83b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/07cfb7e9a83b2) -
  [ux] allow close on click-away on assets config modal

## 2.3.9

### Patch Changes

- [#110751](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110751)
  [`ce36b6b2a7de1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce36b6b2a7de1) -
  Uppercase the search input when attempting to convert to an issue key
- Updated dependencies

## 2.3.8

### Patch Changes

- [#110903](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110903)
  [`20e5460b28e6d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/20e5460b28e6d) -
  [ux] Closing the modal will no longer trigger return of focus, because it works in a very buggy
  way inside editor.
- Updated dependencies

## 2.3.7

### Patch Changes

- [#108865](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108865)
  [`db1d41998242d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db1d41998242d) -
  [ux] Rename mock data priority column to "Priority" and change default with for it from 40 to 64px
  to allow for whole word without line break

## 2.3.6

### Patch Changes

- [#107913](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107913)
  [`d3405be767646`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d3405be767646) -
  Introduce version param to the Assets Config Modal
- Updated dependencies

## 2.3.5

### Patch Changes

- [#102456](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102456)
  [`f9fec6fdc073`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f9fec6fdc073) -
  Added `UserInteractionsProvider` and `useUserInteractions` for tracking user interactions and
  using them in analytic events.
- Updated dependencies

## 2.3.4

### Patch Changes

- [#102451](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102451)
  [`52ef0e53ab4b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52ef0e53ab4b) -
  Created a new `DatasourceExperienceIdProvider` and `useDatasourceExperienceId` for tracking UFO
  experiences.

## 2.3.3

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`3378951608b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3378951608b0) -
  [ED-23332] Update adf-schema package to 36.10.1
- Updated dependencies

## 2.3.2

### Patch Changes

- [#97435](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97435)
  [`74d425408d1e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/74d425408d1e) -
  [ux] Fix a bug where when sum of all column widths is less than container total width the resizing
  is somewhat broken
- [#99133](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99133)
  [`2de9d30e7ac6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2de9d30e7ac6) -
  Updates docs to include in atlaskit for use of smart link list view and configuration modals and
  respective props and examples.
- Updated dependencies

## 2.3.1

### Patch Changes

- [#96902](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96902)
  [`c5881211d3fd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c5881211d3fd) -
  removing abort controller FF after rollout
- [#101524](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101524)
  [`4821570088e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4821570088e6) -
  ED-23362 Bump ADF schema to version 36.8.1 and add support for adf validation and transformation

## 2.3.0

### Minor Changes

- [#100746](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100746)
  [`8a7f333f8ce6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8a7f333f8ce6) -
  This cleans up feature flag references for the increased border contrast changes in JQL editor,
  making them fully available for all users.

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#99579](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99579)
  [`f222af5687e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f222af5687e9) -
  Bump adf-schema to 36.3.0 and adf-schema-json to 1.14.0

## 2.1.4

### Patch Changes

- [#99091](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99091)
  [`8e2c83a11eb5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e2c83a11eb5) -
  The changes here updates the Last Updated filter selection to be triggered without a
  waiting(debounced) period.

## 2.1.3

### Patch Changes

- [#98501](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98501)
  [`9122f89de81a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9122f89de81a) -
  Updated rich text rendering to support rendering smart links as plain text.
- [#98943](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98943)
  [`2df6f335bb3c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2df6f335bb3c) -
  Fixes issue where falsy values such as number 0 are not rendering in datasources
- [#98062](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98062)
  [`4e13438bdfc0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4e13438bdfc0) -
  Minor refactor to datasource modal analytics. No expected functional changes.
- Updated dependencies

## 2.1.2

### Patch Changes

- [#97599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97599)
  [`32c3130b08fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c3130b08fe) -
  [ED-22282] Bump adf-schema to 36.1.0

## 2.1.1

### Patch Changes

- [#97731](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97731)
  [`3c244075bbb8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3c244075bbb8) -
  Minor refactor to site picker for Jira and Confluence site picker. No expected functional changes.
- Updated dependencies

## 2.1.0

### Minor Changes

- [#97537](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97537)
  [`ab7caf1bf7ee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab7caf1bf7ee) -
  Update AssetsConfigModalProps to be aligned with other modals. New fields made available
  including:
  - `url`: The url that was used to insert a List of Links
  - `viewMode`: 2 viewModes `inline` and `table` for different display.
  - `wrappedColumnKeys`: toggle line-wrapping for each column.
  - `columnCustomSizes`: allow customized column sizes.

  The new fields are not required for each modal to implement.

### Patch Changes

- [#98158](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98158)
  [`2ec887a95a61`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2ec887a95a61) -
  Minor internal refactor. No expected functional changes.

## 2.0.4

### Patch Changes

- [#97036](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97036)
  [`e5916b757500`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e5916b757500) -
  Power by Assets FF cleanup
- [#98096](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98096)
  [`56ced02c4cfe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56ced02c4cfe) -
  Minor internal refactor to column resizing. No expected functional changes.
- [#97626](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97626)
  [`6cce587bf7c2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6cce587bf7c2) -
  Minor internal refactor to column wrapping. No expected functional changes.

## 2.0.3

### Patch Changes

- [#95350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95350)
  [`74dd827156ba`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/74dd827156ba) -
  Remove usages of showServerActions and showActions and replace with actionOptions
- Updated dependencies

## 2.0.2

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5
- [#95809](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95809)
  [`45495daadf0a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/45495daadf0a) -
  Hydrates the last modified basic filter so values are pre-populated on edit mode.
- Updated dependencies

## 2.0.1

### Patch Changes

- Updated dependencies

## 2.0.0

### Major Changes

- [#93932](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93932)
  [`b42c3ca8a015`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b42c3ca8a015) -
  Removed Jira specific view modes "issue" and "count" from config modal. They are replaced with
  generic view mode "table" and "inline" respectively.

## 1.31.3

### Patch Changes

- [#96237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96237)
  [`0401e7b5a88e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0401e7b5a88e) -
  [ED-23102] Bump ADF schema to version 35.12.2

## 1.31.2

### Patch Changes

- Updated dependencies

## 1.31.1

### Patch Changes

- Updated dependencies

## 1.31.0

### Minor Changes

- [#94344](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94344)
  [`01578aa27202`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/01578aa27202) -
  Adds `/elements` entry point. Exposes `renderType` function that can be used to render Elements
  based on datasource types.

## 1.30.0

### Minor Changes

- [#92396](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92396)
  [`f13614517fe4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f13614517fe4) -
  [ux] Introduces a custom date range filter for confluence smart link list view modal

## 1.29.5

### Patch Changes

- [#94901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94901)
  [`da964fcdc828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da964fcdc828) -
  [ED-23097] Bump ADF schema to version 35.12.1
- [#95182](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95182)
  [`3d3dd335b8e8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d3dd335b8e8) -
  The internal composition of this component has changed. There is no expected change in behavior.

## 1.29.4

### Patch Changes

- [#92797](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92797)
  [`55f4c6b7a6f0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/55f4c6b7a6f0) -
  The changes here adds the logic to hydrate Edited/Created by filter values.

## 1.29.3

### Patch Changes

- [#93886](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93886)
  [`1b6aa6632fb8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1b6aa6632fb8) -
  Adds Apache 2.0 license to the package

## 1.29.2

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component
- Updated dependencies

## 1.29.1

### Patch Changes

- [#93689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93689)
  [`5ba5d2b4a9ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ba5d2b4a9ac) -
  Updating adf-schema version to 35.10.0

## 1.29.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- Updated dependencies

## 1.28.2

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options
- Updated dependencies

## 1.28.1

### Patch Changes

- [#91884](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91884)
  [`e6c2b9a64494`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e6c2b9a64494) -
  The changes here adds `Edited or Created by` filter to the confluence list of links config modal.

## 1.28.0

### Minor Changes

- [#90515](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90515)
  [`cc097687c554`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cc097687c554) -
  [ux] Add Powered by Assets Label to the Assets LOL

## 1.27.4

### Patch Changes

- [#91584](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91584)
  [`4d0c2f61a927`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4d0c2f61a927) -
  The changes here updates the testIds in the common filter component along with some code
  refactoring

## 1.27.3

### Patch Changes

- [#91106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91106)
  [`b6ffa30186b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6ffa30186b9) -
  Bump ADF-schema package to version 35.0.0
- [#91203](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91203)
  [`3c8348468618`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3c8348468618) -
  Minor Typescript changes to improve compatibility with React 18
- Updated dependencies

## 1.27.2

### Patch Changes

- [#90953](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90953)
  [`d1d4bbc1afeb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d1d4bbc1afeb) -
  The change here fixes a bug where basic filter dropdown does not show initial options after menu
  close.

## 1.27.1

### Patch Changes

- [#89629](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89629)
  [`cb82b58b4ae2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb82b58b4ae2) -
  Update xcss usages to align to new types.

## 1.27.0

### Minor Changes

- [#89218](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89218)
  [`008bd3703560`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/008bd3703560) -
  Adds DisplayViewDropdown to Confluence Search modal as a common component.

### Patch Changes

- [#89986](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89986)
  [`73821c4958bb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73821c4958bb) -
  Add display view dropdown analytics events

## 1.26.3

### Patch Changes

- [#88851](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88851)
  [`236a86f49825`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/236a86f49825) -
  The changes here extracts the popup dropdown component into the common folder to be used by
  mulitple datasource providers, along with adding feature flag for CLOL basic filter rollout.

## 1.26.2

### Patch Changes

- [#89277](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89277)
  [`9dc291ef49c4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9dc291ef49c4) -
  Add analytics events for when confluence config modal is viewed and is ready for interaction

## 1.26.1

### Patch Changes

- Updated dependencies

## 1.26.0

### Minor Changes

- [#88531](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88531)
  [`e7f52420c9a8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e7f52420c9a8) -
  Exports Confluence Search Config Modal, related props, datasource ID.

## 1.25.4

### Patch Changes

- [#88354](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88354)
  [`4c87d9b4f0c2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c87d9b4f0c2) -
  The internal composition of this component has changed. There is no expected change in behavior.
- Updated dependencies

## 1.25.3

### Patch Changes

- [#88297](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88297)
  [`0b8748a0e0fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0b8748a0e0fc) -
  Add search action analytics events for confluence datasource modal.

## 1.25.2

### Patch Changes

- [#87128](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87128)
  [`2b6b715884a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2b6b715884a0) -
  Adds Insert button click analytics event and tests to confluence-search config modal.
- Updated dependencies

## 1.25.1

### Patch Changes

- [#86770](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86770)
  [`67209c8f2921`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/67209c8f2921) -
  Adds cancel button click analytics event and tests to confluence-search config modal.
- Updated dependencies

## 1.25.0

### Minor Changes

- [#87079](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87079)
  [`b3f493af070b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b3f493af070b) -
  [ux] Added optional `color` and `url` field to datasource-types.ts to update the possible
  properties of Tags (Labels) and how they are rendered.

### Patch Changes

- Updated dependencies

## 1.24.12

### Patch Changes

- [#87145](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87145)
  [`dde291a6a448`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dde291a6a448) -
  Improve compatibility with React 18
- Updated dependencies

## 1.24.11

### Patch Changes

- [#86784](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86784)
  [`c3e5e5eb1a2c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c3e5e5eb1a2c) -
  Fixes display padding of datasources for no results modal
- Updated dependencies

## 1.24.10

### Patch Changes

- [#86724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86724)
  [`718a9aa2424d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/718a9aa2424d) -
  [ED-22607] Remove references to maxFrames for multi bodied extensions and bump adf-schema from
  35.7.0 to 35.8.0

## 1.24.9

### Patch Changes

- [#86596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86596)
  [`37621cb1f1b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/37621cb1f1b9) -
  Update dependency json-ld-types
- [#85653](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85653)
  [`e0233a62f24a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e0233a62f24a) -
  Add logic to insert confluence search datasource table ADF from modal

## 1.24.8

### Patch Changes

- [#84829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84829)
  [`a6299ec57bc3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a6299ec57bc3) -
  Internal change to replace hardcoded font fallback values with an exported constant. There is no
  expected visual difference.
- [#82725](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82725)
  [`058b020b8275`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/058b020b8275) -
  Adds e2e confluence search functionality and mocks.

## 1.24.7

### Patch Changes

- [#83952](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83952)
  [`300149437193`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/300149437193) -
  [ux] Make smart-links rendered non-word-wrapped (truncated) by default and only be word-wrapped
  when user chooses it

## 1.24.6

### Patch Changes

- [#81820](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81820)
  [`92e229dc81a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/92e229dc81a0) -
  Refactor components to be shared in common and adding new confluence search modal initial state.

## 1.24.5

### Patch Changes

- [#83176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83176)
  [`5c64e4657ef3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c64e4657ef3) -
  [ux] Minor changes to replace deprecated font tokens with new tokens. There may be some very
  slight differences in font size if the previous value was incorrectly applied, and slight
  differences in line height to match the new typography system.
- Updated dependencies

## 1.24.4

### Patch Changes

- [#83188](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83188)
  [`cd5d06cd3329`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cd5d06cd3329) -
  Minor adjustments to improve compatibility with React 18

## 1.24.3

### Patch Changes

- [#81777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81777)
  [`c6d7a5378751`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d7a5378751) -
  Bump adf-schema to 35.7.0
- Updated dependencies

## 1.24.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`
- Updated dependencies

## 1.24.1

### Patch Changes

- Updated dependencies

## 1.24.0

### Minor Changes

- [#76893](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76893)
  [`09e169066b2b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/09e169066b2b) -
  [ux] Add column wrapping configuration into the table inside Jira Modal dialog

### Patch Changes

- Updated dependencies

## 1.23.9

### Patch Changes

- Updated dependencies

## 1.23.8

### Patch Changes

- [#80679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80679)
  [`104eb9443b7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/104eb9443b7e) -
  ED-22553 Updating adf-schema version to 35.6.0

## 1.23.7

### Patch Changes

- [#79004](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79004)
  [`5438920b88ce`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5438920b88ce) -
  Fixes race conditions/concurrent requests when parameters changing on datasource, behind ff
  `platform.linking-platform.datasource.enable-abort-controller`.

## 1.23.6

### Patch Changes

- Updated dependencies

## 1.23.5

### Patch Changes

- [#78825](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78825)
  [`e9208822bf1f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e9208822bf1f) -
  Adds horizontal and vertical padding to ShowMoreButton within CustomMenuList to prevent the button
  outline from being cut off and overflowing into selection area.
- Updated dependencies

## 1.23.4

### Patch Changes

- [#78224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78224)
  [`6b4c9dd4ad34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b4c9dd4ad34) -
  ED-22219: adf-schema updated to 35.5.2

## 1.23.3

### Patch Changes

- Updated dependencies

## 1.23.2

### Patch Changes

- [#75568](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75568)
  [`cf557c64b311`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cf557c64b311) -
  Updated useErrorLogger to tag Sentry events with datasourceId Updated
  DatasourceRenderFailedAnalyticsWrapper to also log events with tagging to Sentry

## 1.23.1

### Patch Changes

- Updated dependencies

## 1.23.0

### Minor Changes

- [#74624](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74624)
  [`0b777e6a934c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0b777e6a934c) -
  [ux] New props added to `DatasourceTableView`: `wrappedColumnKeys` and `onWrappedColumnChange`
  that control wrapping behaviour of a column. When callback is defined, table headers become a
  dropdown with action that allows column content to start wrapping to a new line.

## 1.22.8

### Patch Changes

- [#74134](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74134)
  [`c765c111415e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c765c111415e) -
  Adds providerName in unauthed view

## 1.22.7

### Patch Changes

- [#70616](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70616)
  [`76068b6be8dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/76068b6be8dc) -
  Upgrading to Pragmatic drag and drop 1.0
- Updated dependencies

## 1.22.6

### Patch Changes

- [#74943](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74943)
  [`3b4442a1af2b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3b4442a1af2b) -
  Fix extensionKey not included in analytics event after sucessfully authenticated
- Updated dependencies

## 1.22.5

### Patch Changes

- [#72501](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72501)
  [`0257e7b1b408`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0257e7b1b408) -
  Fix attribute for auth analytics events uses meta.extensionKey instead of auth.key
- Updated dependencies

## 1.22.4

### Patch Changes

- [#71047](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71047)
  [`931a7edba41e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/931a7edba41e) -
  update window.location usage to be compatible with SSR

## 1.22.3

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency
- [#70460](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70460)
  [`2f37600156ae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2f37600156ae) -
  The internal composition of a component in this package has changed. There is no expected change
  in behaviour.
- Updated dependencies

## 1.22.2

### Patch Changes

- [#70489](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70489)
  [`8bf6a93203db`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8bf6a93203db) -
  Define analytics events to fire when provider Authentication succeeds or fail.
- [#70400](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70400)
  [`933b3c1e55d4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/933b3c1e55d4) -
  [ux] css styling for Avatar group styles is increased in specificity for inserting and rendering
  from Jira Issues modal to ensure that editor css does not apply to the component
- Updated dependencies

## 1.22.1

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1

## 1.22.0

### Minor Changes

- [#70612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70612)
  [`87457cd97d6b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/87457cd97d6b) -
  Exported `buildDatasourceAdf` utility.

## 1.21.0

### Minor Changes

- [#67808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67808)
  [`0a06727747b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0a06727747b2) -
  [ux] Adding new auth UI/UX to enable users to connect 3P datasource accounts.

### Patch Changes

- Updated dependencies

## 1.20.0

### Minor Changes

- [#67414](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67414)
  [`e1ad52cb07b8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e1ad52cb07b8) -
  [ux] Change to display multiple avatar images of users in a group component rather than on new
  lines

## 1.19.46

### Patch Changes

- [#69638](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69638)
  [`41429d7a17d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/41429d7a17d8) -
  Update DatasourceTableView error states refresh button to reset with shouldForceRequest
- Updated dependencies

## 1.19.45

### Patch Changes

- [#68840](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68840)
  [`7d055de94e3d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7d055de94e3d) -
  Replaced `@atlassianlabs/jql-editor` dependency with `@atlaskit/jql-editor`
- Updated dependencies

## 1.19.44

### Patch Changes

- [#67222](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67222)
  [`c8245836a600`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c8245836a600) -
  Fix search race condition in Assets Config Modal

## 1.19.43

### Patch Changes

- [#68194](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68194)
  [`c1d4a8fecc4e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1d4a8fecc4e) -
  bump json-ld-types to version 3.11.0

## 1.19.42

### Patch Changes

- [#67168](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67168)
  [`aa400684d082`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aa400684d082) -
  [ux] Updating modal insert button to show 'Update table' when editing existing table
- [#63918](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63918)
  [`ab7df781854a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab7df781854a) -
  Updating mode switcher toggle with drop down for issue/count view

## 1.19.41

### Patch Changes

- [#65779](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65779)
  [`a68623048896`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a68623048896) -
  Improve handling of column resizing and remove standard table css styles bleeding to datasource
  table when it is inside table

## 1.19.40

### Patch Changes

- [#64455](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64455)
  [`fcb3bcdbead3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fcb3bcdbead3) -
  Fixes issue duplication in list of links after adding columns through the config modal by checking
  responseItems for duplications

## 1.19.39

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0

## 1.19.38

### Patch Changes

- [#63865](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63865)
  [`3626f73af8aa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3626f73af8aa) -
  added tooltips to datasource table items
- Updated dependencies

## 1.19.37

### Patch Changes

- [#64237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64237)
  [`60749f37a107`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/60749f37a107) -
  [ux] Revert issue duplication in list of links due to infinite loop bug

## 1.19.36

### Patch Changes

- Updated dependencies

## 1.19.35

### Patch Changes

- [#63616](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63616)
  [`01ee02f34d54`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/01ee02f34d54) -
  Fixes issue duplication in list of links after adding columns through the config modal.

## 1.19.34

### Patch Changes

- [#62410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62410)
  [`57566ae14827`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57566ae14827) -
  Added a global analytics context that adds `component` to context of all analytic events to
  generate `componentHierarchy` attribute.

## 1.19.33

### Patch Changes

- Updated dependencies

## 1.19.32

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 1.19.31

### Patch Changes

- [#61273](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61273)
  [`95284bcc1fe4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/95284bcc1fe4) -
  Update the default JQL query to remove usage of `created` field.

## 1.19.30

### Patch Changes

- Updated dependencies

## 1.19.29

### Patch Changes

- [#60321](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60321)
  [`73b1cdac3c9b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73b1cdac3c9b) -
  Sort unselected options in column picker alphabetically.
- Updated dependencies

## 1.19.28

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 1.19.27

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 1.19.26

### Patch Changes

- [#60029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60029)
  [`b9826ea49c47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9826ea49c47) -
  Update dependencies that were impacted by HOT-106483 to latest.

## 1.19.25

### Patch Changes

- [#59956](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59956)
  [`df18ff69a316`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/df18ff69a316) -
  Fix issue where assignee total count was wrong when clicking on show more button.
- [#59897](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59897)
  [`48e22f03d838`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48e22f03d838) -
  Converted spacing values to corresponding space tokens

## 1.19.24

### Patch Changes

- [#57192](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57192)
  [`cb7776f514cb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb7776f514cb) -
  Fix issue like table and assets editor plugin card not translated issue

## 1.19.23

### Patch Changes

- [#57785](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57785)
  [`846c9ef4fb27`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/846c9ef4fb27) -
  Update AQL validation hook for Assets Config Modal
- Updated dependencies

## 1.19.22

### Patch Changes

- [#59059](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59059)
  [`9b56935315f5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9b56935315f5) -
  Add logic to append selected site url to dropdown icon urls if they are not absolute urls.

## 1.19.21

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).

## 1.19.20

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 1.19.19

### Patch Changes

- [#58449](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58449)
  [`246a75e8b14f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/246a75e8b14f) -
  Swap mode switcher toggle order to put basic first and remove beta tag from the config modal
  search prompt view.

## 1.19.18

### Patch Changes

- [#57736](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57736)
  [`d8193e501bcc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8193e501bcc) -
  [ux] Changes behavior of datasource modal to persist query changes on insert without needing to
  click search.

## 1.19.17

### Patch Changes

- [#58033](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58033)
  [`e833dd7a4e2f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e833dd7a4e2f) -
  [ux] Updated datasource tables to always have a background.

## 1.19.16

### Patch Changes

- [#58204](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58204)
  [`f800efb5148e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f800efb5148e) -
  Design/Bug fixes for basic filters(after design review).

## 1.19.15

### Patch Changes

- [#56962](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/56962)
  [`b21600324544`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b21600324544) -
  [ux] Updated styling of datasource table in Assets Config Modal
- Updated dependencies

## 1.19.14

### Patch Changes

- [#57894](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57894)
  [`81bd6e9856b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/81bd6e9856b2) -
  Fix flaky basic filter test.

## 1.19.13

### Patch Changes

- [#57773](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57773)
  [`a2e16053a3dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a2e16053a3dd) -
  Added group icon and clear search text when popup opens.
- [#57739](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57739)
  [`c1ca80ef5958`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1ca80ef5958) -
  Update filter tigger button logic to show hydration loader only if the filter has value.
- [#57513](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57513)
  [`e0ce3402d2c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e0ce3402d2c9) -
  [ux] make schema drop down selector wider
- Updated dependencies

## 1.19.12

### Patch Changes

- [#57143](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57143)
  [`9b8b89c7c87e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9b8b89c7c87e) -
  Remove redundant selection handler for basic filter selection.

## 1.19.11

### Patch Changes

- [#57357](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57357)
  [`8562891352fd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8562891352fd) -
  Update jql query field from issuetype to type.

## 1.19.10

### Patch Changes

- [#56769](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/56769)
  [`dccc142da2de`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dccc142da2de) -
  Changing cloud ids with site selector resets previous JiraIssuesModal table results, basic search
  filters, and jql to default.
- [#57035](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57035)
  [`63ab16a4d4a7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/63ab16a4d4a7) -
  Update config modal logic to open in basic mode if the query is not complex.

## 1.19.9

### Patch Changes

- [#56564](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56564)
  [`b26cc1ff959d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b26cc1ff959d) - Add
  `Unassigned` option for Assignee filter dropdown.

## 1.19.8

### Patch Changes

- [#55010](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/55010)
  [`2b36c74cc7ac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2b36c74cc7ac) - Adds
  inner box shadow to datasource table scroll container

## 1.19.7

### Patch Changes

- [#56736](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56736)
  [`4372f34080e4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4372f34080e4) - Remove
  incorrect analytics attributes and move them to insert click.
- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 1.19.6

### Patch Changes

- [#56508](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56508)
  [`39157c94842a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/39157c94842a) - Fix a
  bug in mapHydrateResponseData which include all fields from hydrate response

## 1.19.5

### Patch Changes

- [#43878](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43878)
  [`0eaf28a90c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0eaf28a90c3) - Fix an
  issue where undefined value for basicInputTextValue was breaking build JQL logic.

## 1.19.4

### Patch Changes

- [#43869](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43869)
  [`a46528b1133`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a46528b1133) - Update
  jql searched and insert click analytics events with isQueryComplex attribute.

## 1.19.3

### Patch Changes

- [#43787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43787)
  [`a9738b4c894`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a9738b4c894) - Logic to
  parse text value from JQL and pre-populate input box in basic mode.
- Updated dependencies

## 1.19.2

### Patch Changes

- [#43713](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43713)
  [`2fa24eb9ab7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2fa24eb9ab7) - Update
  JQL generation logic to create query to search for all issues when only filter values are present.
- Updated dependencies

## 1.19.1

### Patch Changes

- [#43693](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43693)
  [`01533fad7e6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/01533fad7e6) - Add
  basic filter selection count to insert event.

## 1.19.0

### Minor Changes

- [#43353](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43353)
  [`6f08647add6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6f08647add6) - [ux]
  Adds new UI in modal for case where user has no Jira instances connected to their account.

### Patch Changes

- [#43536](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43536)
  [`a55b74ae54e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a55b74ae54e) - Basic
  filter selection state has been moved to the jira-search-container component. Basic filter select
  labels will now be hydrated on the initial opening of the modal, and on any following searches
  where the JQL is deemed to not be complex.
- Updated dependencies

## 1.18.1

### Patch Changes

- [#43497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43497)
  [`049969f8eb1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/049969f8eb1) - Added
  error logging to the datasource try catches.
- Updated dependencies

## 1.18.0

### Minor Changes

- [#43374](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43374)
  [`0d93cf12d25`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0d93cf12d25) -
  Selecting and unselecting filters causes search to occur and datasource table to refresh

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0

## 1.17.13

### Patch Changes

- [#43512](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43512)
  [`b84de957bd4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b84de957bd4) - Add
  analytics event when basic filter dropdown show more button is clicked.

## 1.17.12

### Patch Changes

- [#43542](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43542)
  [`35f5f821eb7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/35f5f821eb7) - [ux]
  Updated Access Required message from 'site' to 'content' when a url is not provided

## 1.17.11

### Patch Changes

- [#43451](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43451)
  [`50a08b74209`](https://bitbucket.org/atlassian/atlassian-frontend/commits/50a08b74209) - Add
  loading state for the basic filter trigger button
- Updated dependencies

## 1.17.10

### Patch Changes

- Updated dependencies

## 1.17.9

### Patch Changes

- [#43398](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43398)
  [`a7af91aa3fb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a7af91aa3fb) - Add
  analytics event when basic filter dropdown menu is closed.

## 1.17.8

### Patch Changes

- [#43419](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43419)
  [`27726a80705`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27726a80705) - [ux]
  Updated borders and added grid lines in datasource tables.

## 1.17.7

### Patch Changes

- [#43413](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43413)
  [`73c1cebfd62`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73c1cebfd62) - Move all
  logic to onOpen when opening the filter dropdown.
- Updated dependencies

## 1.17.6

### Patch Changes

- [#43358](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43358)
  [`d275736284c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d275736284c) - Add
  analytics event when basic filter dropdown menu is opened.
- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.

## 1.17.5

### Patch Changes

- [#43340](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43340)
  [`bb87fcf2e29`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bb87fcf2e29) -
  Introduce new hook `useHydrateJqlQuery` that returns the JQL hydration state for each basic filter
- Updated dependencies

## 1.17.4

### Patch Changes

- [#43259](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43259)
  [`daddf8f775a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/daddf8f775a) - Fixed
  scroll issue on selection and updated search input to have a max-width.

## 1.17.3

### Patch Changes

- [#43122](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43122)
  [`5690dd4a0d3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5690dd4a0d3) - When no
  onColumnResize is defined OR when columnCustomSizes in readonly more use max-width instead of
  width

## 1.17.2

### Patch Changes

- [#43143](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43143)
  [`de7541cc6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de7541cc6ab) - Reset
  filter selection when site selection changes and fixes a bug when selecting filter values.

## 1.17.1

### Patch Changes

- [#43132](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43132)
  [`3e2792d125e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e2792d125e) - added
  operational events for Assets Config Modal
- Updated dependencies

## 1.17.0

### Minor Changes

- [#43023](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43023)
  [`312be02e858`](https://bitbucket.org/atlassian/atlassian-frontend/commits/312be02e858) - [ux]
  Basic filter dropdown button label now includes first selected item's name. If multiple items are
  selected then a badge now indicates the remaining number of items. Selected options are also
  reordered to the top of the select list.

### Patch Changes

- [#42504](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42504)
  [`8ee7afb2d85`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8ee7afb2d85) - Added
  DatasourceDataSchema model. Used fields in the request for applying schema.
- Updated dependencies

## 1.16.5

### Patch Changes

- [#43103](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43103)
  [`effb3f0234c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/effb3f0234c) - Add ui
  analytics event when error UI is displayed for basic filter search.

## 1.16.4

### Patch Changes

- [#43137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43137)
  [`4d201f9fe57`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d201f9fe57) - [ux]
  Updates spacing to ensure it is consistent between search input and mode switcher on toggle
  between JQL and Basic and when Basic Filters feature flag is on.

## 1.16.3

### Patch Changes

- [#43029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43029)
  [`e8fc17ac873`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e8fc17ac873) - Add ui
  analytics event when empty results UI is displayed for basic filter search.
- Updated dependencies

## 1.16.2

### Patch Changes

- [#43034](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43034)
  [`b191795744a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b191795744a) - [ux]
  Decreases spacing between search input and basic filters.

## 1.16.1

### Patch Changes

- [#42398](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42398)
  [`55d91a074ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/55d91a074ea) - Update
  mocking for Assets Datasource Requests

## 1.16.0

### Minor Changes

- [#42962](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42962)
  [`00b9a417c51`](https://bitbucket.org/atlassian/atlassian-frontend/commits/00b9a417c51) - Adds
  show more button to UI and functionality to fetch more data for datasource basic filters

## 1.15.4

### Patch Changes

- [#42840](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42840)
  [`0358055bfaa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0358055bfaa) - [ux]
  Permission error states are now shown in the Assets Config Modal.

## 1.15.3

### Patch Changes

- [#42661](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42661)
  [`c6abc68904d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c6abc68904d) - [ux] Fix
  date showing incorrectly and also update test data to check for the format it was failing for

## 1.15.2

### Patch Changes

- [#42738](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42738)
  [`95e6223ddb8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/95e6223ddb8) - Add
  macro inserted analytics event for jlol smart link insertions

## 1.15.1

### Patch Changes

- [#42936](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42936)
  [`8aab8999a3d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8aab8999a3d) - Update
  error UI text.

## 1.15.0

### Minor Changes

- [#42867](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42867)
  [`39f66ca6aec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/39f66ca6aec) - Add
  error state UI to basic filter dropdown.

## 1.14.1

### Patch Changes

- [#42835](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42835)
  [`685b3b60d34`](https://bitbucket.org/atlassian/atlassian-frontend/commits/685b3b60d34) - Add
  empty state UI for basic filter dropdown.

## 1.14.0

### Minor Changes

- [#42756](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42756)
  [`89ed621ec92`](https://bitbucket.org/atlassian/atlassian-frontend/commits/89ed621ec92) - Add
  loading message UI for basic filter dropdown

### Patch Changes

- Updated dependencies

## 1.13.2

### Patch Changes

- [#42785](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42785)
  [`63e0adac24f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63e0adac24f) - Fix AGG
  base URL

## 1.13.1

### Patch Changes

- [#42684](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42684)
  [`3752d98e7fd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3752d98e7fd) - Add
  search functionality to basic filter dropdowns.

## 1.13.0

### Minor Changes

- [#42523](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42523)
  [`8cf0628d658`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cf0628d658) - Add
  logic to disable switching to Basic mode when the query is complex

## 1.12.4

### Patch Changes

- [#42612](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42612)
  [`eb39b74b03b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb39b74b03b) - Adds
  hook to get field values from graphQL for basic filters.
- [#42598](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42598)
  [`6105d017042`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6105d017042) - [ux]
  Updated styles of the table header.

## 1.12.3

### Patch Changes

- [#42706](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42706)
  [`c3c9a5ec9c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c3c9a5ec9c9) - Fix a
  problem where when column dragging start on top of a label - it drags whole table

## 1.12.2

### Patch Changes

- [#42675](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42675)
  [`bce00b9b36f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bce00b9b36f) - [ux]
  Updated Assets Config Modal to also show unauthorized state Updated useDatasourceTableState to
  return unauthorized state on 401 & 403 responses
- Updated dependencies

## 1.12.1

### Patch Changes

- Updated dependencies

## 1.12.0

### Minor Changes

- [#38725](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38725)
  [`da6ee1eea9c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/da6ee1eea9c) - [ux]
  `JiraIssuesConfigModal` now has new optional prop `columnCustomSizes` which is an object with keys
  representing column key and value being a width of that column. `DatasourceTableView` now has two
  new props: `columnCustomSizes` with same type and `onColumnResize` callback of shape
  `(key: string, width: number) => void;` that will be called every time customer resizing a column.

### Patch Changes

- [#42539](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42539)
  [`581b3f7a822`](https://bitbucket.org/atlassian/atlassian-frontend/commits/581b3f7a822) - [ux]
  Assets Config Modal now allows users to search again when datasource is 'rejected'
- [#42383](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42383)
  [`624c5e73c9d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/624c5e73c9d) - Add
  transformers for mapping the AGG response for field values and hydrated JQL values to arrays of
  SelectOption for use within basic filters. Add new types defining each potential lozenge
  appearance and their mappings to status category colors.
- Updated dependencies

## 1.11.1

### Patch Changes

- [#42377](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42377)
  [`c1c8a308bd5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c1c8a308bd5) - Add
  support for basic filter in JQL generation

## 1.11.0

### Minor Changes

- [#42245](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42245)
  [`7b328d1b1b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7b328d1b1b2) - Added
  Datasource Analytics and UFO metrics to Assets Config Modal. Added additional analyticsEvent param
  to onInsert of AssetsConfigModal.

## 1.10.3

### Patch Changes

- [#42390](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42390)
  [`d1aa333bfce`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d1aa333bfce) - [ux]
  Enabled count view smart link preview in jira config modal to open in new tab on click

## 1.10.2

### Patch Changes

- Updated dependencies

## 1.10.1

### Patch Changes

- [#42063](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42063)
  [`74fd796c7c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/74fd796c7c7) -
  Internationalisation for Assets LOL

## 1.10.0

### Minor Changes

- [#41851](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41851)
  [`3db4d0fcf3e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3db4d0fcf3e) - Add
  Basic filter component to jira issue modal.

## 1.9.1

### Patch Changes

- [#41877](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41877)
  [`dabace22e02`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dabace22e02) - [ux] Add
  validation error message when validating AQL string

## 1.9.0

### Minor Changes

- [#41407](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41407)
  [`2e336273b6e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e336273b6e) - [ux]
  Added an optional url prop for JiraConfigModal

## 1.8.0

### Minor Changes

- [#41368](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41368)
  [`1daa2514bcc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1daa2514bcc) - [ux]
  Updates empty state and loading row skeletons to prevent visual jumps once data loads.

## 1.7.6

### Patch Changes

- [#41377](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41377)
  [`6191c789222`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6191c789222) - Fix bug
  where on next page load sorts the column in alphabetical order.

## 1.7.5

### Patch Changes

- [#40232](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40232)
  [`b8c29cec088`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b8c29cec088) - [ux]
  Make JQL mode to be selected by default

## 1.7.4

### Patch Changes

- [#41481](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41481)
  [`5b8e224d195`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5b8e224d195) - [ux]
  Adds tooltip to column picker
- Updated dependencies

## 1.7.3

### Patch Changes

- [#41405](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41405)
  [`6619f042a24`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6619f042a24) - [ux] Fix
  issue where any inline/block/embeds don't open up datasource modal with proper info
- Updated dependencies

## 1.7.2

### Patch Changes

- Updated dependencies

## 1.7.1

### Patch Changes

- [#40897](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40897)
  [`04a55cb2bec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/04a55cb2bec) -
  Preventing refetch if newly selected columns already have data

## 1.7.0

### Minor Changes

- [#40745](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40745)
  [`f1fb082c389`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f1fb082c389) -
  DatasourceRenderFailedAnalyticsWrapper is now being exported as lazy loaded component

## 1.6.3

### Patch Changes

- [#41133](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41133)
  [`598eb394b7e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/598eb394b7e) - [ux] fix
  the order of columns is incorrect in column picker problem [ux] Do not reorder columns when the
  column picker is open

## 1.6.2

### Patch Changes

- [#40759](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40759)
  [`2e42297cee1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e42297cee1) - Reset
  default visible column keys when `shouldResetColumns` is `true`

## 1.6.1

### Patch Changes

- [#40923](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40923)
  [`1eaceeae0b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1eaceeae0b0) - Use
  jql-ast to build jql

## 1.6.0

### Minor Changes

- [#40917](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40917)
  [`dc555a1aceb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc555a1aceb) - [ux]
  Persisted column picker during loading states

## 1.5.3

### Patch Changes

- [#40935](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40935)
  [`05b395f72c6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/05b395f72c6) - Minor
  styling update for header padding and table border-radius

## 1.5.2

### Patch Changes

- [#40773](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40773)
  [`25db8b103c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/25db8b103c7) - [ux]
  Adding alphabetical sorting to site selector

## 1.5.1

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#40840](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40840)
  [`66c9f6469c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/66c9f6469c5) - [ux]
  Wrap link values in smart link hover card component

## 1.4.5

### Patch Changes

- [#40880](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40880)
  [`89dd0f4ea1a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/89dd0f4ea1a) - Added
  boilterplate for basic filters

## 1.4.4

### Patch Changes

- [#39749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39749)
  [`e6b69f455c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6b69f455c3) - Connect
  yarn changeset to packages, upgrade adf-schema

## 1.4.3

### Patch Changes

- [#40786](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40786)
  [`e9557ab2ce4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9557ab2ce4) - Adding
  an empty basic filter container under platform.linking-platform.datasource.show-jlol-basic-filters
  feature flag

## 1.4.2

### Patch Changes

- [#40743](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40743)
  [`a0c3be1b27f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a0c3be1b27f) - [ux]
  Enabled datasource insert from jira config modal with no issues result

## 1.4.1

### Patch Changes

- [#40399](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40399)
  [`c8a7c9e33a8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c8a7c9e33a8) - [ux]
  Fixed columns not updating on reinsertion with new columns

## 1.4.0

### Minor Changes

- [#40478](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40478)
  [`b2a9540c8d8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2a9540c8d8) - Export a
  new DatasourceRenderFailedAnalyticsWrapper - a component that can be consumed to emit
  'ui.datasource.renderFailed' events when an inserted datasource fails to render

## 1.3.1

### Patch Changes

- [#40491](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40491)
  [`1fedffbd64b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1fedffbd64b) - Update
  json-ld-types dependencies to be compatible with version

## 1.3.0

### Minor Changes

- [#40408](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40408)
  [`e4721cc5a3f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e4721cc5a3f) - Make
  issue count clickable

## 1.2.6

### Patch Changes

- [#40284](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40284)
  [`1017511dadf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1017511dadf) - [ux]
  Prevent search with invalid input

## 1.2.5

### Patch Changes

- [#40458](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40458)
  [`eadf1b04163`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eadf1b04163) - [ux]
  Fixed copy on modal

## 1.2.4

### Patch Changes

- [#40235](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40235)
  [`172f52c6df8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/172f52c6df8) - Add UFO
  metrics to measure column picker performance

## 1.2.3

### Patch Changes

- [#40219](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40219)
  [`de4dddb97d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de4dddb97d4) - Added
  'ui.datasource.renderSuccess' event with display = 'table'

## 1.2.2

### Patch Changes

- [#40107](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40107)
  [`ce3de76af77`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ce3de76af77) - Added
  ui.table.viewed event
- Updated dependencies

## 1.2.1

### Patch Changes

- [#39912](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39912)
  [`103618b094f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/103618b094f) - Add UFO
  metrics to measure datasource rendering performance.
- Updated dependencies

## 1.2.0

### Minor Changes

- [#40187](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40187)
  [`bab3ac9e64e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bab3ac9e64e) - Passing
  analytic events with attributes from link-datasource modal to editor.

## 1.1.7

### Patch Changes

- [#40127](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40127)
  [`2cd7af71b63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2cd7af71b63) - Bump
  json-ld-types 3.8.0 -> 3.9.1

## 1.1.6

### Patch Changes

- [#39265](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39265)
  [`8b8a309cb62`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b8a309cb62) - Making
  use of exported default page size from link-client-extensions
- Updated dependencies

## 1.1.5

### Patch Changes

- [#40063](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40063)
  [`cd31900dba6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd31900dba6) - [ux]
  Renaming 'issues' to 'items' to be more generic

## 1.1.4

### Patch Changes

- [#39504](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39504)
  [`067fe62a1dc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/067fe62a1dc) - [ux]
  Updated logic for site selector to default to current site

## 1.1.3

### Patch Changes

- [#39923](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39923)
  [`96c9b7127b1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/96c9b7127b1) - Do not
  load more then 200 fields in dropdown, instead show message explaining limitation and how to move
  forward

## 1.1.2

### Patch Changes

- [#39525](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39525)
  [`2378739fad6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2378739fad6) - Added
  link-datasource link viewed ui analytics events

## 1.1.1

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [#39926](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39926)
  [`3f30d999d86`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f30d999d86) - Updating
  VR tests and helpers that use external resources to local ones for Gemini migration

## 1.0.21

### Patch Changes

- [#39787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39787)
  [`6900f89eb0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6900f89eb0e) - Internal
  changes to use space tokens. There is no expected visual or behaviour change.
- Updated dependencies

## 1.0.20

### Patch Changes

- [#39481](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39481)
  [`aeb5c9a01e8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aeb5c9a01e8) - Delete
  adf-schema from AFE and rely on npm package for adf-schema
- [`4b4dcfe0bba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4b4dcfe0bba) - Delete
  adf-schema, use published version

## 1.0.19

### Patch Changes

- [#39879](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39879)
  [`dffd59c5534`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dffd59c5534) - [ux] The
  initial Jira datasource modal now renders a search icon with a helpful prompt

## 1.0.18

### Patch Changes

- [#39682](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39682)
  [`e682c758801`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e682c758801) - Added
  button clicked (cancel) and button clicked (insert) UI events

## 1.0.17

### Patch Changes

- [#39460](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39460)
  [`882e4e88358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/882e4e88358) - Add
  playwright tests and add test ids to find elements
- Updated dependencies

## 1.0.16

### Patch Changes

- [#39465](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39465)
  [`7b3f96b38f9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7b3f96b38f9) - Added
  nextItem loaded analytics event
- [#39397](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39397)
  [`ecf7019c632`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ecf7019c632) - Added
  analytics mapper to populate searchMethod analytic attribute, but it is not exposed to consumers
  yet.

## 1.0.15

### Patch Changes

- [#39409](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39409)
  [`50617191678`](https://bitbucket.org/atlassian/atlassian-frontend/commits/50617191678) - Added
  button clicked (sync) event into datasources

## 1.0.14

### Patch Changes

- [#39387](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39387)
  [`d2172ba6e25`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2172ba6e25) - Updated
  analytics spec with ui events for datasources

## 1.0.13

### Patch Changes

- [#39314](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39314)
  [`46b2cb60ad0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/46b2cb60ad0) - Delete
  editor prosemirror from AFE Repo
- Updated dependencies

## 1.0.12

### Patch Changes

- [#39245](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39245)
  [`1c2a3601900`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1c2a3601900) - Add
  analytics context to AssetsConfigModal
- Updated dependencies

## 1.0.11

### Patch Changes

- Updated dependencies

## 1.0.10

### Patch Changes

- [#38878](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38878)
  [`4994b59823e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4994b59823e) - [ux] Fix
  assets modal columns to reset when changing schema

## 1.0.9

### Patch Changes

- [#39137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39137)
  [`ee9ef928b39`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ee9ef928b39) - [ux]
  Link render types will now render on a new line

## 1.0.8

### Patch Changes

- [#39134](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39134)
  [`f3420d5b890`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3420d5b890) - fix
  flaky VR tests for assets modal

## 1.0.7

### Patch Changes

- Updated dependencies

## 1.0.6

### Patch Changes

- [#38951](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38951)
  [`b1c75396ac8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b1c75396ac8) - [ux]
  Cursor will not appear as grab when read only

## 1.0.5

### Patch Changes

- [#38976](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38976)
  [`33cb07de05f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/33cb07de05f) - change
  adf-schema to fixed versioning

## 1.0.4

### Patch Changes

- [#38967](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38967)
  [`ea1fef58561`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ea1fef58561) - [ux]
  Fixes to column styling and other minor formatting issues

## 1.0.3

### Patch Changes

- [#38844](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38844)
  [`513a4e98543`](https://bitbucket.org/atlassian/atlassian-frontend/commits/513a4e98543) - [ux]
  links will now fallback to rendering as an anchor if smart-card fails to resolve

## 1.0.2

### Patch Changes

- [#38659](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38659)
  [`bfa189b840a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bfa189b840a) - [ux]
  String render types will now render each string on a new line

## 1.0.1

### Patch Changes

- [#38912](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38912)
  [`801e874de87`](https://bitbucket.org/atlassian/atlassian-frontend/commits/801e874de87) - Migrate
  `jql-editor-common` and `jql-editor-autocomplete-rest` packages to the `@atlaskit` namespace. Any
  consumers should update their imports to `@atlaskit/jql-editor-common` and
  `@atlaskit/jql-editor-autocomplete-rest`.
- Updated dependencies

## 1.0.0

### Major Changes

- [#38899](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38899)
  [`c8ad3f81d9c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c8ad3f81d9c) -
  Releasing first major version. Nothing has changes since last version.

## 0.34.8

### Patch Changes

- [#38722](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38722)
  [`3f3b63589a1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3b63589a1) - Fix
  issue where icon sizing is inconsitent. Also added some icons that are larger and were causing
  problems in prod to the mock data so we can have some examples on hand.

## 0.34.7

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 0.34.6

### Patch Changes

- [#38795](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38795)
  [`d018119646e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d018119646e) - [ux]
  Added classname to datasource table for disabling of comments in confluence

## 0.34.5

### Patch Changes

- Updated dependencies

## 0.34.4

### Patch Changes

- [#38587](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38587)
  [`0fb7c3220b9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0fb7c3220b9) - Fix
  issue where link doesn't open in new tab

## 0.34.3

### Patch Changes

- [#38650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38650)
  [`f93b91224c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f93b91224c7) - [ux]
  Refocused column search after initial load

## 0.34.2

### Patch Changes

- [#38213](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38213)
  [`4929f0c37cc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4929f0c37cc) - [ux]
  Update empty state in assets modal with link
- Updated dependencies

## 0.34.1

### Patch Changes

- [#38584](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38584)
  [`0260eb48f1a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0260eb48f1a) - [ux]
  Skip column schema apply if no results on initial query

## 0.34.0

### Minor Changes

- [#37784](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37784)
  [`02ac9829cf8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02ac9829cf8) - [ux]
  Added support for richtext.

## 0.33.12

### Patch Changes

- [#38557](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38557)
  [`0aadfa0dc26`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0aadfa0dc26) - Fix
  double loading inside table view

## 0.33.11

### Patch Changes

- [#38437](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38437)
  [`d6c7bae4615`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6c7bae4615) - [ux]
  Insert button correctly displays without plural for single object

## 0.33.10

### Patch Changes

- Updated dependencies

## 0.33.9

### Patch Changes

- [#38546](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38546)
  [`bb7599728b7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bb7599728b7) - [ux]
  Disable assets modal search button while AQL is invalid

## 0.33.8

### Patch Changes

- Updated dependencies

## 0.33.7

### Patch Changes

- [#37925](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37925)
  [`f01deb5e6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f01deb5e6ab) - Use
  injected env vars instead of version.json

## 0.33.6

### Patch Changes

- Updated dependencies

## 0.33.5

### Patch Changes

- [#38306](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38306)
  [`c3646d11ef0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c3646d11ef0) - [ux]
  Updates width of datasource modals

## 0.33.4

### Patch Changes

- [#38189](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38189)
  [`8e94b911608`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8e94b911608) - Use
  caching mechanism of `useDatasourceClientExtension` hook. Force actual request in cases like
  search button or refresh button
- Updated dependencies

## 0.33.3

### Patch Changes

- [#38120](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38120)
  [`60170e1d0cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/60170e1d0cd) - Fixes to
  table view header: Remove drag handles, add tooltip, fix padding in editor context

## 0.33.2

### Patch Changes

- [#38052](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38052)
  [`7e77ad40512`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e77ad40512) - [ux] Add
  question mark to search field with link to aql docs

## 0.33.1

### Patch Changes

- [#38060](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38060)
  [`3c77a5b1377`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c77a5b1377) - Change
  behaviour of Assets Config Modal schema select to fetch on mount

## 0.33.0

### Minor Changes

- [#38019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38019)
  [`6ee82691c4e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee82691c4e) - [ux]
  Changed shimmer on empty state view to only occur when loading data initially

## 0.32.0

### Minor Changes

- [#37584](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37584)
  [`bfe11404834`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bfe11404834) - Adds
  Analytics support for datasource.

## 0.31.3

### Patch Changes

- [#37505](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37505)
  [`02d1ab1d57d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02d1ab1d57d) - Improve
  DnD Experience in Datasource Table view

## 0.31.2

### Patch Changes

- [#37880](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37880)
  [`ab5b543f761`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ab5b543f761) - Assets
  List of Links send actual workspaceId to fetch data on insert

## 0.31.1

### Patch Changes

- [#37835](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37835)
  [`ac9d6f74970`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ac9d6f74970) - List of
  Links Assets Modal uses workspaceId instead of cloudId

## 0.31.0

### Minor Changes

- [#37245](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37245)
  [`220d407e10c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/220d407e10c) - [ux]
  Update empty state skeleton UI and add empty state to datasourceTableView

### Patch Changes

- Updated dependencies

## 0.30.3

### Patch Changes

- [#37788](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37788)
  [`d046b840b27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d046b840b27) - fix typo
  in initialStateViewMessages.learnMoreLink

## 0.30.2

### Patch Changes

- [#37720](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37720)
  [`e74ae7f06d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e74ae7f06d4) - Update
  dependency json-ld-types@3.8.0

## 0.30.1

### Patch Changes

- Updated dependencies

## 0.30.0

### Minor Changes

- [#37546](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37546)
  [`d8d641d500b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d8d641d500b) - [ux] Add
  issueLikeDataTableView in assets modal

## 0.29.5

### Patch Changes

- [#37409](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37409)
  [`2cb283138ce`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2cb283138ce) - Added
  Search Functionality to Assets Config Modal and added endpoints for Assets fetch mocks
- Updated dependencies

## 0.29.4

### Patch Changes

- [#37357](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37357)
  [`21822300038`](https://bitbucket.org/atlassian/atlassian-frontend/commits/21822300038) - Export
  AssetsConfigModal component from this package

## 0.29.3

### Patch Changes

- [#37394](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37394)
  [`3fb6a7558db`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3fb6a7558db) - Updating
  internal dependency
- Updated dependencies

## 0.29.2

### Patch Changes

- [#37280](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37280)
  [`2a91b8a2cb3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2a91b8a2cb3) - Update
  imports from `@atlaskit/pragmatic-drag-and-drop-react-indicator` to use the new
  `/box-without-terminal` entrypoint. There should be no other changes, the entrypoint has been
  renamed.
- Updated dependencies

## 0.29.1

### Patch Changes

- [#37163](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37163)
  [`f10d32545d2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f10d32545d2) - Fix bug
  where clicking anything in column picker inside Datasource table triggers editor focus toggling

## 0.29.0

### Minor Changes

- [#37034](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37034)
  [`dd0db85e7b7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dd0db85e7b7) - [ux]
  Added onInsertPressed method to insert ADF into doc and updated helper test mocks

## 0.28.5

### Patch Changes

- Updated dependencies

## 0.28.4

### Patch Changes

- [#36806](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36806)
  [`ab94c1bd7c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ab94c1bd7c5) - [ux]
  Sticky column picker

## 0.28.3

### Patch Changes

- [#36788](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36788)
  [`af0b27d2dcf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/af0b27d2dcf) - Upgrade
  JQL editor dependencies.

## 0.28.2

### Patch Changes

- Updated dependencies

## 0.28.1

### Patch Changes

- [#36746](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36746)
  [`d311f1a30e1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d311f1a30e1) - Fix
  issue where table doesn't update after edit in the modal

## 0.28.0

### Minor Changes

- [#36302](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36302)
  [`1c595c5a9d1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1c595c5a9d1) - Added
  assets modal to link-datasource, which includes the following API additions:
  - datasource ID for assets: `ASSETS_LIST_OF_LINKS_DATASOURCE_ID`
  - new component: `JSMAssetsConfigModal`
  - addition of 2 new types: `AssetsDatasourceAdf` and `AssetsDatasourceParameters`

### Patch Changes

- Updated dependencies

## 0.27.4

### Patch Changes

- [#36420](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36420)
  [`45562e99798`](https://bitbucket.org/atlassian/atlassian-frontend/commits/45562e99798) - Added
  cmdbService, useAssetsClient hook and useValidateAqlText hook

## 0.27.3

### Patch Changes

- Updated dependencies

## 0.27.2

### Patch Changes

- Updated dependencies

## 0.27.1

### Patch Changes

- Updated dependencies

## 0.27.0

### Minor Changes

- [#35297](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35297)
  [`ba155a0034c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba155a0034c) - [ux] Add
  restricted access view to modal and table

### Patch Changes

- Updated dependencies

## 0.26.0

### Minor Changes

- [#35499](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35499)
  [`a1b70608039`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a1b70608039) - [ux]
  Adds editor toolbar to link datasource component

### Patch Changes

- Updated dependencies

## 0.25.2

### Patch Changes

- Updated dependencies

## 0.25.1

### Patch Changes

- [#36062](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36062)
  [`64bdd3a389b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/64bdd3a389b) - Style
  changes and translation updates. Also remove IntlProvider from prode code.

## 0.25.0

### Minor Changes

- [#35861](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35861)
  [`f427908df3d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f427908df3d) - change
  the datasource response type to include the meta data section and the data response will wrap in
  the data section

### Patch Changes

- Updated dependencies

## 0.24.4

### Patch Changes

- [#34936](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34936)
  [`b75c571b91b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b75c571b91b) - Fix up
  problem where we don't set react's "key" for list of content we show in each cell (like tags)
- Updated dependencies

## 0.24.3

### Patch Changes

- Updated dependencies

## 0.24.2

### Patch Changes

- Updated dependencies

## 0.24.1

### Patch Changes

- [#35582](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35582)
  [`2d2b6b23bec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2d2b6b23bec) - Updated
  dependencies

## 0.24.0

### Minor Changes

- [#35418](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35418)
  [`108aa0ad121`](https://bitbucket.org/atlassian/atlassian-frontend/commits/108aa0ad121) - [ux] Fix
  some table bugs such as inconsistency between issue count for modal/table and fix case where user
  can deselect all fields in the column picker

## 0.23.0

### Minor Changes

- [#35235](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35235)
  [`62465d6399f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/62465d6399f) - [ux]
  Adding loading spinner to search button and fixed initial search loading state in table

## 0.22.0

### Minor Changes

- [#34796](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34796)
  [`d0680816ada`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d0680816ada) - [ux]
  Added empty and error states to jira modal and datasourceTable

## 0.21.2

### Patch Changes

- [#34363](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34363)
  [`105f0c7291b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/105f0c7291b) - [ux]
  Various bug fixes to jira issue modal
- Updated dependencies

## 0.21.1

### Patch Changes

- Updated dependencies

## 0.21.0

### Minor Changes

- [#34180](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34180)
  [`0b68480a270`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b68480a270) - Update
  logic to call `/details` only when full schema is required and added field list, includeSchema
  flag to `/data` call

### Patch Changes

- Updated dependencies

## 0.20.0

### Minor Changes

- [#34725](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34725)
  [`0407e628d5b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0407e628d5b) - [ux] Fix
  some table bugs

## 0.19.1

### Patch Changes

- [#34731](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34731)
  [`f5d34a140ad`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f5d34a140ad) - Move
  both exported components to be behind lazy loading

## 0.19.0

### Minor Changes

- [#34691](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34691)
  [`5ffc8529049`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5ffc8529049) - - Export
  `DatasourceAdf`, `DatasourceAdfView`, `DatasourceAdfTableView`
  - Modify DatasourceAdf table view type

### Patch Changes

- Updated dependencies

## 0.18.1

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies

## 0.18.0

### Minor Changes

- [#34652](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34652)
  [`8ddcd8088a9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8ddcd8088a9) - -
  Removing `onUpdateParameters` and `onVisibleColumnKeysChange` props from JiraIssuesConfigModal
  - make datasourceAdf type option of onInsert callback more jira concrete (JiraIssuesDatasourceAdf)
  - Export `JiraIssuesDatasourceAdf` type

## 0.17.6

### Patch Changes

- Updated dependencies

## 0.17.5

### Patch Changes

- [#34431](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34431)
  [`d417c0728a8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d417c0728a8) - Added
  logic to show selected options at the top of the column picker

## 0.17.4

### Patch Changes

- Updated dependencies

## 0.17.3

### Patch Changes

- Updated dependencies

## 0.17.2

### Patch Changes

- [#34119](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34119)
  [`b23bb695309`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b23bb695309) - Remove
  hard-coded column from modal

## 0.17.1

### Patch Changes

- [#34035](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34035)
  [`4c56014f328`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c56014f328) - Updated
  components to use the new `DatasourceDataResponseItem` format
- Updated dependencies

## 0.17.0

### Minor Changes

- [#34060](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34060)
  [`85866be02b9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/85866be02b9) - Add new
  exported member `JIRA_LIST_OF_LINKS_DATASOURCE_ID`; Also fix bug where next cursor is not reset
  when new search query starts and fix up format of the body that we send to /details endpoint

## 0.16.1

### Patch Changes

- [#33917](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33917)
  [`d9be88498a8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d9be88498a8) - Updated
  components to use the new `DatasourceType` value format
- Updated dependencies

## 0.16.0

### Minor Changes

- [#33988](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33988)
  [`a68bac355b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a68bac355b0) - Renaming
  `JiraIssuesTableView` into `DatasourceTableView` and changing its `parameters` property to be an
  `object`

## 0.15.1

### Patch Changes

- [#33841](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33841)
  [`3d4e152483b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3d4e152483b) - Move all
  the mocking outside into link-test-helpers and use it.

## 0.15.0

### Minor Changes

- [#33767](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33767)
  [`9b52f1c40fa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9b52f1c40fa) - Added a
  default column width to specific fields and types

## 0.14.4

### Patch Changes

- [#33794](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33794)
  [`e63f4d2d305`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e63f4d2d305) - Changed
  the package scope to public @atlaskit and made `onVisibleColumnKeysChange` optional to allow read
  only tables.

## 0.14.3

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8
- Updated dependencies

## 0.14.2

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`
- Updated dependencies

## 0.14.1

### Patch Changes

- [#33377](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33377)
  [`07020547a93`](https://bitbucket.org/atlassian/atlassian-frontend/commits/07020547a93) - Safe
  direct migraiton to design token API. This change is not visible for those who aren't using design
  tokens
- Updated dependencies

## 0.14.0

### Minor Changes

- [#33245](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33245)
  [`5968b8a8210`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5968b8a8210) - [ux]
  added view mode toggle to config modal

## 0.13.3

### Patch Changes

- Updated dependencies

## 0.13.2

### Patch Changes

- [#33177](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33177)
  [`1540a29f7f4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1540a29f7f4) - [ux]
  change logic in footer to show total issues fetched and not current number of issues in table
- Updated dependencies

## 0.13.1

### Patch Changes

- [#33262](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33262)
  [`aa7eb05066d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aa7eb05066d) - Internal
  dependency of `@atlaskit/drag-and-drop*` has been renamed to `@atlaskit/pragmatic-drag-and-drop*`
- Updated dependencies

## 0.13.0

### Minor Changes

- [#33015](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33015)
  [`cd179e6f433`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd179e6f433) - Added
  logic to render as `SmartCard` when result has only one row

## 0.12.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 0.11.0

### Minor Changes

- [#32939](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32939)
  [`ab383434b1c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ab383434b1c) - Ability
  to generate Datasource ADF on insertion

### Patch Changes

- Updated dependencies

## 0.10.1

### Patch Changes

- Updated dependencies

## 0.10.0

### Minor Changes

- [#32949](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32949)
  [`1a044d5345a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1a044d5345a) - [ux]
  Adds issue count and refresh button component

## 0.9.1

### Patch Changes

- [#33057](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33057)
  [`a003bc719cb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a003bc719cb) -
  Refactoring mode-switcher

## 0.9.0

### Minor Changes

- [#32751](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32751)
  [`5abf8a31abb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5abf8a31abb) - Refactor
  IssueLikeTable. Move it's state outside into hook useDatasourceTableState

### Patch Changes

- Updated dependencies

## 0.8.0

### Minor Changes

- [#32774](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32774)
  [`afd7233d088`](https://bitbucket.org/atlassian/atlassian-frontend/commits/afd7233d088) - [ux]
  added basic search and search mode toggle

## 0.7.1

### Patch Changes

- [#32541](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32541)
  [`0624df1ffe1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0624df1ffe1) - Bump
  json-ld-types dependency
- Updated dependencies

## 0.7.0

### Minor Changes

- [#32502](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32502)
  [`428c7270422`](https://bitbucket.org/atlassian/atlassian-frontend/commits/428c7270422) - Updated
  `Date` render type to `DateTime` render type to support date, time and datetime

### Patch Changes

- Updated dependencies

## 0.6.0

### Minor Changes

- [#32189](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32189)
  [`127d16e0933`](https://bitbucket.org/atlassian/atlassian-frontend/commits/127d16e0933) - Add
  generic render type components for each data source types

### Patch Changes

- Updated dependencies

## 0.5.0

### Minor Changes

- [#32357](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32357)
  [`52a64257016`](https://bitbucket.org/atlassian/atlassian-frontend/commits/52a64257016) - [ux]
  added jql editor input to config modal

## 0.4.3

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils

## 0.4.2

### Patch Changes

- Updated dependencies

## 0.4.1

### Patch Changes

- Updated dependencies

## 0.4.0

### Minor Changes

- [#31938](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31938)
  [`9a83e52fd54`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a83e52fd54) - added
  jira site selector to list of links config modal

## 0.3.4

### Patch Changes

- [#31457](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31457)
  [`a66fd9d6f9d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a66fd9d6f9d) -
  Introduce column picker into issue like table component

## 0.3.3

### Patch Changes

- Updated dependencies

## 0.3.2

### Patch Changes

- Updated dependencies

## 0.3.1

### Patch Changes

- Updated dependencies

## 0.3.0

### Minor Changes

- [#31717](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31717)
  [`c6017ad803e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c6017ad803e) - [ux] add
  empty table state for datasources

### Patch Changes

- Updated dependencies

## 0.2.3

### Patch Changes

- Updated dependencies

## 0.2.2

### Patch Changes

- Updated dependencies

## 0.2.1

### Patch Changes

- [#31383](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31383)
  [`e066b00c060`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e066b00c060) - Add
  ability to drag and drop columns to reorder them to `IssueLikeDataTableView`

## 0.2.0

### Minor Changes

- [#30419](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30419)
  [`82ce247716c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/82ce247716c) - Adds a
  new link datasource component `JiraIssuesTableView` (still under development) is added

### Patch Changes

- Updated dependencies
