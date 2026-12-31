# @atlaskit/editor-statsig-tmp

## 311.0.0

### Major Changes

- [`f0e9fa6465d6c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0e9fa6465d6c) -
  Migrate `prompt_tile_content_type_localizaiton` to `@atlaskit/platform-feature-experiments` and
  remove its legacy registry entry. The existing Statsig parameter, fallback, and exposure behavior
  are preserved.

## 310.0.0

### Major Changes

- [`57a45d390cd70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57a45d390cd70) -
  Migrate `platform_editor_emoji_hover_show_tooltip` to `@atlaskit/platform-feature-experiments` and
  remove its legacy registry entry. The existing Statsig parameter, fallback, and exposure behavior
  are preserved.

  Remove the unused `@atlaskit/tmp-editor-statsig` dependency from `@atlaskit/editor-plugin-emoji`.

## 309.0.0

### Major Changes

- [`982699ab8518d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/982699ab8518d) -
  The CWR staging area's minimize icon on the close button is now behind the cwr-multi-create-ui-v2
  experiment instead of cwr-staging-area-close-as-minimize-button. Remove experiment
  `cwr-staging-area-close-as-minimize-button` from `@atlaskit/tmp-editor-statsig`; nothing reads it
  any more.

## 308.0.0

### Major Changes

- [`12e46590a4ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12e46590a4ce6) -
  FFCLEANUP-175086: Remove the `single_column_layouts` experiment
  (`platform_editor_single_column_layout`) and add an `allowSingleColumnLayout` option to the layout
  plugin. It is off when not set, and only takes effect when advanced layouts are on. The Confluence
  presets turn it on, so Confluence keeps single column layouts, the resizer label, the breakout
  guidelines and the table full-width label. Other products stay as they are until they set the
  option.

  Migration: consumers that read `editorExperiment('single_column_layouts')` or use
  `eeTest('single_column_layouts', …)` should pass `allowSingleColumnLayout: true` to the layout
  plugin instead, and read `isSingleColumnLayoutEnabled(state)` from
  `@atlaskit/editor-common/advanced-layouts/is-single-column-layout-enabled`.
  `isSingleColumnLayoutAllowed(allowAdvancedLayouts)` now also takes the option as a second
  argument, `isSingleColumnLayoutAllowed(allowAdvancedLayouts, allowSingleColumnLayout = false)`, so
  calls that pass only `allowAdvancedLayouts` now return `false`.

## 307.0.0

### Major Changes

- [`19bf47418bd25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19bf47418bd25) -
  Clean up experiment `platform_editor_toolbar_submenu_open_click`. Toolbar submenus (table cell
  background color, media border color/size) now always open on click or ArrowRight instead of
  hover.

## 306.0.0

### Major Changes

- [`c5de043124f77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5de043124f77) -
  Remove the `platform_editor_debounce_portal_provider` experiment. Portal buckets now update
  synchronously. The decision item node view uses ProseMirror’s default mutation handling. Remove
  any Statsig overrides for this experiment.

  The `PortalManager` constructor now accepts up to three arguments. If you pass a fourth argument
  (`throttleDelay`), remove it. Also remove the trailing `immediate` argument from calls to
  `PortalProviderAPI.render`, `PortalManager.registerPortal`, and `PortalManager.updateBuckets`.
  Remove the trailing `shouldRenderImmediatelyInPortal` argument from `ReactNodeView` and
  `SelectionBasedNodeView` constructors and any reads of that property. All portal buckets now
  update synchronously.

### Patch Changes

- Updated dependencies

## 305.0.0

### Major Changes

- [`c57948f2bd268`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c57948f2bd268) -
  Remove experiment `advanced_layouts` (`platform_editor_advanced_layouts`)

## 304.0.0

### Major Changes

- [`761ebb5f6ea75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/761ebb5f6ea75) -
  [FFCLEANUP-123565] remove `platform_editor_single_player_expand` from the experiment registry. the
  editor now always uses single-player expands and preserves their open or closed state during
  resizing.

## 303.0.0

### Major Changes

- [`a402df86f0acf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a402df86f0acf) -
  Remove the `confluence_editor_paste_3p_link_actions_menu` experiment and keep the control
  behavior. Single-link pastes use the existing paste flow, and Ask Rovo remains available for
  eligible prose pastes. Consumers of the retired experiment key should remove their lookup and use
  the control behavior.

## 302.0.0

### Major Changes

- [`87f87d9edee74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87f87d9edee74) -
  Clean up `platform_editor_preview_panel_responsiveness` and remove it from the editor experiments
  config. The editor toolbar without a fixed minimum width keeps its 254px minimum width in all
  products. Confluence no longer uses a `fit-content` minimum width for this toolbar.

## 301.0.0

### Major Changes

- [`7407a1e4303e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7407a1e4303e3) -
  Read the Confluence editor AI XState experiment through `@atlaskit/platform-feature-experiments`
  and remove its registration from `@atlaskit/tmp-editor-statsig`.

### Patch Changes

- [`9f297aae3fb26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f297aae3fb26) -
  Remove the abandoned `platform_editor_ssr_toolbar_optimistic` experiment and keep the control
  behaviour.

  Breaking: the experiment-only `disableOptimisticToolbar` option is removed from
  `InsertBlockPluginOptions`, `MediaPluginOptions` and `MentionsPluginOptions`, and the
  `uploadStatus` (media) and `mentionProviderStatus` (mentions) plugin state fields are removed.
  They only affected the removed experiment. To migrate, stop passing `disableOptimisticToolbar` and
  read `allowsUploads` or `mentionProvider` instead of the status fields.

## 300.0.0

### Major Changes

- [`98954ebcb784b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98954ebcb784b) -
  Remove the cancelled `platform_editor_fix_cross_origin_editor_focus` experiment. Editor focus uses
  the existing control behavior. Consumers can remove lookups for this experiment.

### Patch Changes

- Updated dependencies

## 299.0.0

### Major Changes

- [`ba63f6cef8405`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba63f6cef8405) -
  Migrate `confluence_ttvc_inline_extensions` to
  `@atlaskit/platform-feature-experiments/is-experiment-enabled`. The renderer still uses the same
  Statsig experiment and treats an unset `isEnabled` parameter as off. Consumers of this key through
  `@atlaskit/tmp-editor-statsig` should use
  `isExperimentEnabled('confluence_ttvc_inline_extensions')`.

## 298.0.0

### Major Changes

- [`f58ce77d06d1d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f58ce77d06d1d) -
  Remove the unlaunched `platform_editor_paste_actions_menu_v2` experiment and keep the existing
  control behavior for paste menus and the Smart Link toolbar. Consumers of the legacy Editor
  experiment registry should remove reads and test overrides for this key.

## 297.0.0

### Major Changes

- [`9885effe3c727`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9885effe3c727) -
  Clean up experiment `platform_editor_add_breakout_marks_on_page_load`

## 296.0.0

### Major Changes

- [`ddcc689c927a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddcc689c927a4) -
  Migrate `platform_sl_3p_preauth_better_hovercard` to the Platform experiment API. The experiment
  keeps its existing Smart Link hovercard behaviour.

## 295.0.0

### Major Changes

- [`ab6745c7e1584`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab6745c7e1584) -
  Clean up the `cfe_cwr_outcome_picker_respect_site_settings` experiment. The outcome type picker
  now always honours host-supplied `enabledOutcomeTypes`.

## 294.0.0

### Major Changes

- [`dbce12485303d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbce12485303d) -
  Migrate `platform_editor_fix_sticky_header_row` to the Platform experiment API. Both experiment
  variants retain their existing sticky-header behaviour.

## 293.0.0

### Major Changes

- [`a955ce7789419`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a955ce7789419) -
  Clean up the `platform_a11y_fixes_emoji_title_shortname` experiment, retaining the shipped
  `isEnabled: true` behaviour and removing the experiment from the editor experiments config.

## 292.0.0

### Major Changes

- [`9b49b4880923b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b49b4880923b) -
  Remove the `editor_a11y_7152_profile_card_tab_order` experiment. The profile card opened from an
  editor mention is always rendered as a portal card, so a keyboard-opened card moves focus to the
  name heading and keeps its tab order next to the mention.
- [`a785896d81327`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a785896d81327) -
  Read `cwr-reduce-prompt-suggestion-max-chars` through `@atlaskit/platform-feature-experiments` and
  remove the old registry entry. Keep its Statsig assignment.

## 291.0.0

### Major Changes

- [`581fe847248bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/581fe847248bc) -
  Read `platform_editor_agent_be_streaming` through `@atlaskit/platform-feature-experiments` and
  remove it from the legacy Editor registry. Preserve Statsig assignment and the Editor styling read
  that suppresses exposure events.

## 290.0.0

### Major Changes

- [`dbf1c07f39609`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbf1c07f39609) -
  Remove the archived experimental placeholder prompt and preserve the existing prompt list and
  analytics experience names.

### Patch Changes

- Updated dependencies

## 289.0.0

### Major Changes

- [`833cfb995ec4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/833cfb995ec4d) -
  Remove the `cc_page_experiences_editor_image_generation` experiment and retain its enabled
  behavior for editor image generation, media picker labels, and prefilled Remix prompts. Existing
  AI eligibility, Remix visibility, and M0 exclusion checks remain in place.

  The experiment is no longer part of the tmp-editor-statsig configuration. Consumers should remove
  reads and overrides for this experiment and use its previously enabled behavior.

- [`d9d200b26cff3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9d200b26cff3) -
  Read `platform_editor_per_plugin_error_boundary` through `@atlaskit/platform-feature-experiments`
  and remove the old registry entry. Keep its Statsig assignment.
- [`4c633ef49c147`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c633ef49c147) -
  Remove the unused `cc_cwr_prompt_strength_indicator` entry from the legacy Editor experiment
  registry. Confluence continues to read it through its own experiment API.

## 288.0.0

### Major Changes

- [`3798447b92654`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3798447b92654) -
  Read `confluence_fe_create_page_suggestion` through `@atlaskit/platform-feature-experiments` and
  remove the old registry entry. Keep its Statsig assignment.
- [`da4f2772ffa46`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da4f2772ffa46) -
  Remove the unused `revert_remix_ephemeral_iframe_sizing_fix` rollback config. Remix previews
  continue to handle resize requests when the caller enables them. Consumers must stop requesting
  this config key.

## 287.0.0

### Major Changes

- [`3d36ccbd2b1b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d36ccbd2b1b1) -
  Read `cwr_blank_object_experiment` through `@atlaskit/platform-feature-experiments` in the
  placeholder plugin and remove the key from the legacy Editor registry. The read still uses the
  Statsig experiment assignment.
- [`92feef012c968`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92feef012c968) -
  Remove the retired `confluence_native_tabs_experiment` registration. Existing typed experiment
  reads and test overrides for this key are no longer valid after upgrading.

  Remove those reads and overrides. Confluence editor hosts should preserve the launched behavior by
  configuring `nativeTabs: true` on block-controls and selection plugins, and Confluence renderer
  hosts should set `allowMultiBodiedExtensionHandlers: true`. Untargeted hosts should retain the
  default false capabilities. The separate `confluence_native_tabs_m2` experiment is unchanged.

## 286.0.1

### Patch Changes

- [`d40074117ea1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d40074117ea1c) -
  Remove the native anchor experiment while retaining the separate block control migration checks
  and sticky table header observers.

## 286.0.0

### Major Changes

- [`4cbc8e47dca3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cbc8e47dca3e) -
  Apply the sticky header column-span check across editor presets. Merged columns remain eligible
  when the sticky header row experiment is enabled.
- [`b9daa8f8aed14`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9daa8f8aed14) -
  Remove the abandoned enghealth-53346_fix_redaction_marker_editor experiment configuration.
  Consumers must stop requesting this key and use the control behavior.

### Patch Changes

- [`91e8dd3d229df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91e8dd3d229df) -
  Cleanup `experiment` `cwr_page_tree_auto_finalize`. The experiment did not ship, so "Add to
  Confluence" launched from the Confluence page tree permanently keeps the regular destination
  picker instead of auto-finalizing to the pre-selected space and parent page.

## 285.0.0

### Major Changes

- [`af2795d61444c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af2795d61444c) -
  Make the launched AI block menu layout the default across products.
- [`340d2a05e7a33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/340d2a05e7a33) -
  Remove an archived preset builder logging experiment and keep the existing plugin initialization
  error behavior.
- [`a7cb582080e67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7cb582080e67) -
  Use the current selection when saving inline comments across shared renderer consumers, including
  Confluence and Jira. Clear stale draft positions before creating a new draft.
- [`cca2c12a0112c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cca2c12a0112c) -
  Clean up experiment `platform_editor_remix_in_block_menu`

## 284.0.0

### Major Changes

- [`07c103b9a236b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07c103b9a236b) -
  Remove the archived reliable anchor experiment and retain the existing block-control positioning
  and hover behavior.

## 283.0.0

### Major Changes

- [`1c9eff8cf5110`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c9eff8cf5110) -
  Remove the archived force-compact content mode experiment and preserve the normal content mode
  selection in Confluence.
- [`9d66711360add`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d66711360add) -
  Remove the archived HTML Plus parser experiment and preserve the existing HTML parser and
  independent multi-format streaming experiment.
- [`be5a74d2abd5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be5a74d2abd5e) -
  Remove the archived Markdown Plus parser experiment and preserve the existing Markdown streaming
  parser.

## 282.0.0

### Major Changes

- [`ffdea4fa168a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffdea4fa168a1) -
  Remove two unused archived Editor experiment registrations and their test overrides.

## 281.0.0

### Major Changes

- [`58636d0723019`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58636d0723019) -
  Cleanup `experiment` `platform_editor_paste_actions_menu` and `feature_gate`
  `platform_editor_paste_actions_menu_exposure`. The popup-based paste actions menu and AI paste
  menu items are now always enabled when configured, using the shipped menu config and excluded
  nodes. The manual exposure event that emulated the experiment exposure has been removed.

## 280.0.0

### Major Changes

- [`ef2f93c101016`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef2f93c101016) -
  Remove the `platform_editor_table_fit_to_content_on_demand` experiment and always show the "Fit to
  content" button in the table floating toolbar where content mode is supported.
- [`caf5c9f859043`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/caf5c9f859043) -
  Keep the shipped editor accessibility behavior and remove the retired experiment.

## 279.0.0

### Major Changes

- [`66e7b33f5856b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66e7b33f5856b) -
  Clean up experiment `platform_editor_fix_link_paste_menu`, keeping the enabled behaviour: the
  paste actions menu is always suppressed for single bare-link pastes when no AI actions are
  visible.

## 278.0.0

### Major Changes

- [`e1d37353bda34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1d37353bda34) -
  Keep the shipped behavior for database native embeds within the new native embed experience.

### Patch Changes

- Updated dependencies

## 277.0.0

### Major Changes

- [`bf8314c6c1f10`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf8314c6c1f10) -
  Remove the synced block SSR experiment and keep batched fetches with the shipped 500 ms timeout.

## 276.0.0

### Major Changes

- [`7413f134758c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7413f134758c7) -
  Keep the shipped emoji scaling behavior in the editor and renderer and remove its experiment.

## 275.0.0

### Major Changes

- [`a346e2fe9ed1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a346e2fe9ed1e) -
  Keep social proof for eligible unauthorised block cards and remove the experiment lookup.

## 274.0.0

### Major Changes

- [`aa4256e80670f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa4256e80670f) -
  Remove the fully rolled-out table row and column keyboard-move experiment.
- [`3ef967b610ac1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ef967b610ac1) -
  Clean up experiment `platform_editor_copy_link_a11y_inconsistency_fix`

## 273.0.0

### Major Changes

- [`fd3e0001cc7cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd3e0001cc7cf) -
  Cleanup `experiment` `platform_editor_emoji_default_scale`. Emoji are now always requested at the
  `XXXHDPI` scale.

## 272.0.0

### Major Changes

- [`f59544057152b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f59544057152b) -
  Remove the fully rolled-out reactions selector list experiment.

## 271.0.0

### Major Changes

- [`3c478b00721d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c478b00721d4) -
  Remove the fully rolled-out Escape link-dialog experiment.
- [`05db07714a6a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05db07714a6a4) -
  Remove the fully rolled-out selection toolbar block-handle experiment.

## 270.0.0

### Major Changes

- [`6c8b2d9c1d995`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c8b2d9c1d995) -
  Keep sticky table scrollbars enabled for full-page and full-width renderer appearances.

### Patch Changes

- [`eded3a6a0b6d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eded3a6a0b6d9) -
  Clean up the `confluence_comment_nudgebar_improvement` experiment, keeping the enabled behaviour.

## 269.0.0

### Major Changes

- [`7de48fd5b0d5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7de48fd5b0d5c) -
  Use the current locale for the date picker and its default first day of the week.
- [`a3267dd2fabc6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3267dd2fabc6) -
  Keep the updated media border dropdown styles.

## 268.0.0

### Major Changes

- [`28cce2a859dfa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28cce2a859dfa) -
  Keep image alignment available inside expand nodes.

## 267.0.0

### Major Changes

- [`bf9d1db632c44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf9d1db632c44) -
  Remove seven unused Editor experiment registrations and their test overrides.

## 266.0.0

### Major Changes

- [`767f4c9a9e766`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/767f4c9a9e766) -
  Clean up experiment `platform_editor_controls` and kill switch
  `platform_editor_controls_other_apps_ks`; the editor controls (variant1) experience is now
  permanent. `platform_editor_controls` is removed from `EditorExperimentsConfig`, so
  `editorExperiment('platform_editor_controls', ...)` no longer type-checks. Remove those calls and
  keep the `variant1` branch.

## 265.0.0

### Major Changes

- [`9ab5a817ea01c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ab5a817ea01c) -
  Clean up the `cc_maui_remix_button_hover_corridor` experiment, retaining the shipped
  `isEnabled: true` Remix button hover corridor behaviour and removing the experiment from the
  editor experiments config.

## 264.0.2

### Patch Changes

- [`10787fc097f6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10787fc097f6f) -
  Default `platform_editor_controls` to `variant1`, so tests and apps without an initialised Statsig
  client get the shipped editor controls experience.

## 264.0.1

### Patch Changes

- [`9181780380b3a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9181780380b3a) -
  Remove INSM instrumentation and the `@atlaskit/insm` dependency

## 264.0.0

### Major Changes

- [`e2b5df4f05fe3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2b5df4f05fe3) -
  Cleanup experiment `platform_editor_block_controls_perf_optimization`. Shipped experiment removed:
  type definition from `EditorExperimentsConfig`, config definition from `editorExperimentsConfig`,
  and test override from `testBooleanOverrides`. Also removed from confluence cleanup artifacts CSV.

## 263.0.0

### Major Changes

- [`ed5878d6a9c69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed5878d6a9c69) -
  Clean up experiment `platform_editor_inline_card_dispatch_guard`

## 262.0.0

### Major Changes

- [`695c96a80f074`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/695c96a80f074) -
  Remove the stale declaration for the retired `platform_editor_bodiedextension_layoutshift_fix`
  experiment. Remove any remaining references to this experiment before upgrading.

## 261.0.0

### Major Changes

- [`97e1949785ccc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97e1949785ccc) -
  Remove the retired Slides experiment from the typed experiment configuration. Consumers must
  remove reads of `cc-mui-slides-experiment` and use the shipped Slides behavior.

## 260.0.0

### Major Changes

- [`656ef3137dfaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656ef3137dfaa) -
  [FFCLEANUP-144040] clean up the `platform_editor_lovability_inline_code` experiment – this change
  removes the `codeRegexWithBackwardMatch` export, and uses `codeRegex` instead which supports
  backwards matching for inline code autoformatting.

## 259.0.0

### Major Changes

- [`d20d8036ad27b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d20d8036ad27b) -
  Clean up experiment `cwr_publish_flow_live_doc_toggle_exp`. The "Add to Confluence space" finalize
  popup permanently keeps the control behaviour: the live doc / page toggle is shown for page
  objects and the original title is used.

## 258.0.1

### Patch Changes

- [`c664068f4fc6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c664068f4fc6a) -
  Default `platform_editor_controls` to `variant1`, so tests and apps without an initialised Statsig
  client get the shipped editor controls experience.

## 258.0.0

### Major Changes

- [`861d385203ae7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/861d385203ae7) -
  [FFCLEANUP-144039] remove the `platform_editor_lovability_navigation_fixes` experiment to improve
  expand keyboard navigation

## 257.0.0

### Major Changes

- [`4e1cc6af54d56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e1cc6af54d56) -
  Make the renderer analytics callback depend only on `createAnalyticsEvent`, preserving the enabled
  behavior of `platform_renderer_fix_analytics_memo_callback`. Remove the experiment registration
  and test override. Consumers must stop referencing the removed experiment key; the renderer now
  always uses the memoization fix.

## 256.0.0

### Major Changes

- [`4ae03b7faac86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ae03b7faac86) -
  Make the shipped Google Smart Link post-auth Rovo Chat treatment permanent behind its feature
  gate.

## 255.0.0

### Major Changes

- [`2a471e10208fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a471e10208fa) -
  Remove the cwr-modal-ui-refresh experiment from the editor experiment config after cleanup.

## 254.0.0

### Major Changes

- [`b742aadf7b807`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b742aadf7b807) -
  Remove the shipped `confluence_3p_in_cwr_ghost_icons` experiment key. Remove this key from
  `setupEditorExperiments` overrides; ghost icons no longer read it.

## 253.0.0

### Major Changes

- [`734e1a05d7df0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/734e1a05d7df0) -
  Remove the shipped `confluence_3p_in_cwr_ghost_icons` experiment key. Remove this key from
  `setupEditorExperiments` overrides; ghost icons no longer read it.

## 252.0.0

### Major Changes

- [`f3b3dcb7c4d0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3b3dcb7c4d0d) -
  Clean up experiment `cc_fix_editor_context_on_cwr_followups`

## 251.0.0

### Major Changes

- [`1bcd723a5de9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bcd723a5de9c) -
  Clean up experiment `jira-work-sync-desc-comment-summary`

## 250.0.2

### Patch Changes

- [`9b9d696992cfc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b9d696992cfc) -
  Remove the rolled-out TeamEmoji 26 picker gates and experiments, keeping the refreshed picker
  behavior.

## 250.0.1

### Patch Changes

- [`827a297d8c605`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/827a297d8c605) -
  Delete unreachable source files
- Updated dependencies

## 250.0.0

### Major Changes

- [`b0b0a2e076d8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0b0a2e076d8d) -
  Clean up experiment `platform_editor_table_sticky_header_improvements`

## 249.0.0

### Major Changes

- [`f7cf7e70c78b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7cf7e70c78b2) -
  Clean up `confluence_fe_renderer_inline_node_mark_color_fix`, retaining the enabled inline-node
  annotation styles.

  Remove the experiment from the statsig configuration contract. Consumers must stop evaluating this
  experiment and use its shipped enabled behaviour.

## 248.1.0

### Minor Changes

- [`d80d330672ac3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d80d330672ac3) -
  Remove experiment `platform_editor_rovobutton_smartlink_toolbar_exp`

## 248.0.0

### Major Changes

- [`ada3de6988596`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ada3de6988596) -
  Clean up the shipped `confluence_live_doc_table_sort_bugfix` experiment: the renderer table sort
  button now always sits above header content so its whole body is clickable in live docs.

## 247.0.0

### Major Changes

- [`ea9ea48be9c3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea9ea48be9c3e) -
  Clean up experiment `platform_editor_table_sticky_header_improvements`

## 246.1.0

### Minor Changes

- [`cf059694d5f47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf059694d5f47) -
  Remove the shipped experiment `confluence_quick_insert_embeds` from the editor experiments config.
  Any remaining reference to this key will fail to type check; remove it and keep the shipped
  behaviour.

## 246.0.0

### Major Changes

- [`5a8122a83eec5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a8122a83eec5) -
  Clean up experiment `platform_editor_fix_new_line_after_heading`

## 245.0.0

### Major Changes

- [`99e14378c613c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99e14378c613c) -
  Clean up platform_editor_blocks and retain enabled scroll gutter behavior.

## 244.0.0

### Major Changes

- [`4e89e49fff475`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e89e49fff475) -
  Clean up the fully rolled out experiment `platform_editor_ai_replace_doc`.

  **Breaking change (`@atlaskit/tmp-editor-statsig`):** the `platform_editor_ai_replace_doc` entry
  has been removed from the editor experiments config, so it is no longer a valid experiment key.
  Any consumer that still references it — for example
  `expValEquals('platform_editor_ai_replace_doc', 'isEnabled', true)`,
  `expVal('platform_editor_ai_replace_doc', ...)`,
  `editorExperiment('platform_editor_ai_replace_doc', ...)` or a test override for that key — will
  fail to type check after upgrading.

  **Migration:** remove those references. The experiment is fully rolled out, so treat it as
  permanently enabled and keep only the `isEnabled: true` branch of any conditional (that is what
  `@atlassian/editor-rovo-bridge` now does for the `replaceDoc` tool call). The separate
  `platform_editor_ai_replace_doc_use_all_selection` experiment is unaffected and remains available.

## 243.0.0

### Major Changes

- [`50afcae9f3b5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50afcae9f3b5f) -
  Clean up experiment `a11y-fixes-week3-may-2026` and internationalize accessible labels for
  expanding follow-ups, expanding sources, and removing definition sources.

### Patch Changes

- [`5f26ef3b1da7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f26ef3b1da7c) -
  Clean up experiment `platform_editor_nested_drag_handle_icon` from the generated package
  declarations. The experiment was already removed from the experiments config.

## 242.0.0

### Major Changes

- [`31dd8d40ffba2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31dd8d40ffba2) -
  Cleanup `experiment` `cc-markdown-mode`. Markdown mode is unshipped: the markdown schema rebuild,
  source-view toolbar bridge, and markdown-mode layout paths are removed.

## 241.0.0

### Major Changes

- [`23d4e2a131b50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23d4e2a131b50) -
  Remove the `platform_editor_ai_normalized_telemetry` experiment and retain its enabled behaviour.
  Consumers must remove reads and overrides of the retired experiment.

## 240.0.3

### Patch Changes

- [`c4c24614b8b3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4c24614b8b3b) -
  Cleanup `experiment` `company_hub_carousel_thumbnails-refactor`. The experiment has been removed
  from the experiments config.

## 240.0.2

### Patch Changes

- [`e7ba86ebafd0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7ba86ebafd0b) -
  Cleanup experiment `cc_editor_insm_doc_size_stats`. Document size statistics (`totalNodes` and
  `nodeSizeBucket`) are now always computed and reported on the ProseMirror rendered analytics
  event.

## 240.0.1

### Patch Changes

- [`d793917a58441`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d793917a58441) -
  Cleanup `experiment` `platform_use_llm_space_recommendations`. The experiment shipped the control
  cohort (`isEnabled: false`), so LLM-based Confluence space recommendations are no longer fetched
  for the smart-create finalize flow and the regular recommended spaces are always used.

## 240.0.0

### Major Changes

- [`c679136fac177`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c679136fac177) -
  Remove the shipped `platform_editor_toolbar_update_jira_config` experiment. The Jira issue toolbar
  now always uses breakpoints of 280, 507, 679, and 1024px, and the JSM comment toolbar uses 365,
  391, 630, and 1024px. Consumers should remove overrides for the retired experiment.

## 239.0.0

### Major Changes

- [`0dfffe2926e88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dfffe2926e88) -
  Cleanup `experiment` `platform_sl_3p_auth_rovo_embed_footer_exp`. Rovo action buttons in the
  footer of resolved 3P Smart Link embed cards in Confluence are now permanently on for eligible
  providers, still guarded by the `platform_sl_3p_auth_rovo_embed_footer_kill_switch` feature gate.

## 238.0.0

### Major Changes

- [`6df50c65425ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6df50c65425ef) -
  Clean up experiment `platform_editor_media_error_analytics`

## 237.0.0

### Major Changes

- [`e76c99ef7a0e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e76c99ef7a0e8) -
  Clean up experiment `platform_editor_tables_table_selector`

## 236.0.0

### Major Changes

- [`41a5e42de37fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41a5e42de37fb) -
  Clean up experiment `cc_fd_wb_jira_quick_insert_experiment`

## 235.0.0

### Major Changes

- [`d5674f7075129`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5674f7075129) -
  Clean up experiment `platform_editor_fix_lagging_embed_resize_handle`

## 234.0.0

### Major Changes

- [`40a03b85a53bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40a03b85a53bb) -
  Clean up experiment `platform_editor_remove_important_in_render_ext`
- [`f2be4b48189f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2be4b48189f2) -
  Clean up experiment `platform_editor_enable_single_player_step_merging`
- [`de7a00d09c978`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de7a00d09c978) -
  Clean up experiment `platform_editor_blocktaskitem_node_tenantid`

## 233.0.0

### Major Changes

- [`2af9684026f37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2af9684026f37) -
  Clean up experiment `platform_editor_render_bodied_extension_as_inline`

## 232.0.0

### Major Changes

- [`44c4a6b4ef4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44c4a6b4ef4d3) -
  Clean up experiment `platform_editor_hide_extension_renderer_support`

### Patch Changes

- [`64584cfe21afc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64584cfe21afc) -
  Clean up the shipped `cc_editor_experiments_ufo_gate_reporting` experiment. Editor experiment
  values read through `editorExperiment` and `expValEquals` are now always reported to UFO via
  `addFeatureFlagAccessed`, matching what `expVal` already did.

## 231.0.0

### Major Changes

- [`97378f96d7fe3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97378f96d7fe3) -
  Clean up experiment `confluence_fe_disable_comment_if_offline_fix`. The experiment has shipped, so
  its registration has been removed from the editor experiments config.

## 230.0.0

### Major Changes

- [`92dc1743772fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92dc1743772fd) -
  Replace `rovo_remix_experience_context` checks with the shipped `isEnabled: true` behavior and
  remove the experiment registration. Consumers must stop reading the removed experiment key.

  Remove the unused `@atlaskit/tmp-editor-statsig` dependency from image generation. Consumers
  relying on that transitive dependency must declare it directly.

## 229.0.0

### Major Changes

- [`fe1c8168637b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe1c8168637b6) -
  Clean up experiment `jira_editor_a11y_toolbar_fixes`
- [`e8e50c0062722`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8e50c0062722) -
  Clean up experiment `platform_editor_media_external_badge_bbc_fix`

## 228.0.0

### Major Changes

- [`bff0e6a89cf54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bff0e6a89cf54) -
  Clean up experiment `platform_editor_toolbar_hide_overflow_menu`

## 227.0.0

### Major Changes

- [`6e3052e841e82`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e3052e841e82) -
  Clean up experiment `platform_rovo_support_create_inline_comment`

## 226.0.0

### Major Changes

- [`685643d223f9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/685643d223f9d) -
  Complete cleanup of the `cc_fd_db_top_editor_toolbar` experiment. Always sort featured toolbar
  insert items by provider priority across platforms, matching quick insert ordering. Remove
  hardcoded whiteboard pinning and preserve provider descriptions, retaining the shipped
  `new-description` behavior without product checks, preset options, or experiment setup.

  Breaking change in `@atlaskit/tmp-editor-statsig`: remove `cc_fd_db_top_editor_toolbar` from
  `editorExperimentsConfig` and `testMultivariateOverrides`. Consumers referencing
  `editorExperimentsConfig.cc_fd_db_top_editor_toolbar` or calling
  `expVal('cc_fd_db_top_editor_toolbar', ...)` (or other typed experiment helpers) will receive
  TypeScript errors after upgrading. To migrate, remove those experiment queries and test overrides,
  and retain the shipped `new-description` behavior instead of branching on the removed experiment.

## 225.0.0

### Major Changes

- [`6dcb10d6bbfd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6dcb10d6bbfd4) -
  Clean up experiment `platform_editor_core_non_ecc_static_css`. The Compiled CSS branch has
  shipped, so the Emotion fallback components in `@atlaskit/editor-core` have been removed.

### Patch Changes

- [`62b2e4f1ae2e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62b2e4f1ae2e8) -
  Cleanup `experiment` `platform_editor_reduced_agent_profile_cards`. Reduced agent profile cards
  (forbidden-agent fallback, current-node mention text and selection handling) are now always
  enabled.

## 224.0.0

### Major Changes

- [`0a81f6fa7cbf8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a81f6fa7cbf8) -
  Clean up experiment `platform_editor_breakout_resizing`. Behind the
  `platform_editor_list_join_strip_breakout` experiment, strip the breakout mark from a code block
  before nesting it into a list item when joining from a gap cursor. Behind the
  `platform_editor_resizer_selector_jsdom_fix` experiment, make the panel and rule breakout resizer
  selectors parseable by jsdom (`> *[data-prosemirror-node-name=…]`).
- [`042fa402a6460`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/042fa402a6460) -
  Clean up experiment `platform_editor_august_a11y`

## 223.0.0

### Major Changes

- [`76b3320456e72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76b3320456e72) -
  Clean up experiment `platform_editor_layout_column_selection_fix`

## 222.0.0

### Major Changes

- [`87f9b3351bb45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87f9b3351bb45) -
  Clean up the fully-released `cc-disambiguation-in-cwr` and
  `rovo-include-full-context-on-confirmed-tools` experiments, keeping the treatment behavior and
  removing the associated tests. Background confirmed-tools requests from the bridge handlers now
  always send the full chat-mode context. `@atlaskit/tmp-editor-statsig` also removes the
  `cc-disambiguation-in-cwr` entry from `editorExperimentsConfig` and `exp-test-overrides`; per that
  package's own PR checklist, experiment removal is a MAJOR change since any TypeScript consumer
  indexing the removed key would see a compile error.

### Patch Changes

- Updated dependencies

## 221.0.0

### Major Changes

- [`68e6f0b30d852`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68e6f0b30d852) -
  Clean up experiment `cc_editor_fix_insm_inp_buffer`

## 220.0.0

### Major Changes

- [`d61565965ce82`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d61565965ce82) -
  Clean up experiment `platform_editor_annotations_sync_on_docchange`

## 219.0.1

### Patch Changes

- [`93c9ce83eaf6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93c9ce83eaf6a) -
  Cleanup `experiment` `cc_fix_ephemeral_preview_staging_area_registration`. The staging-area
  context target is now always scoped to open ephemeral previews, so the legacy unconditional
  staging-area target registration has been removed.

## 219.0.0

### Major Changes

- [`55e90d4321606`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55e90d4321606) -
  Clean up experiment platform_editor_sync_block_activation.
- [`6a8d8bda53f36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a8d8bda53f36) -
  Remove `cc_maui_polish_changes_batch_4` from the editor experiment config after cleanup.
- [`c906e2e4ceb34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c906e2e4ceb34) -
  Clean up experiment `platform_editor_wide_slash_trigger`

## 218.0.0

### Major Changes

- [`be9e41ded080d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be9e41ded080d) -
  Clean up shipped experiment `platform_editor_use_html_plus_streaming_parser`. The HTML+ v2
  incremental tool-call streaming parser (`PartialStreamParserV2` / `ToolCallProcessorV2` /
  `AdfChunkStrategyV2`) is now permanently enabled in `@atlassian/editor-rovo-bridge`, and
  `ReadContentCommandHandler` always advertises `editorStreamingContractVersion: 2` to the backend.
  The removed experiment declaration in `@atlaskit/tmp-editor-statsig` is a breaking change to the
  statsig experiment contract for any remaining consumers.

## 217.0.0

### Major Changes

- [`f34945bb86971`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f34945bb86971) -
  Clean up experiment `company_hub_carousel_thumbnails-refactor`

## 216.0.0

### Major Changes

- [`4a467a9d5ed8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4a467a9d5ed8b) -
  Remove the launched `platform_sl_3p_preauth_social_proof_inline_cta` experiment from the exported
  `EditorExperimentsConfig` type and `editorExperimentsConfig` registry in the
  `./experiments-config` entrypoint. Consumers must remove lookups and overrides for this key and
  retain the shipped Test behavior (`isEnabled: true`).

## 215.0.0

### Major Changes

- [`f1454b828555b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1454b828555b) -
  Clean up experiment `platform_editor_breakout_interaction_rerender`

## 214.0.0

### Major Changes

- [`6728bb1f412c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6728bb1f412c2) -
  Remove the unused `platform_editor_toolbar_aifc` experiment registration and temporary-only
  runtime branches, preserve toolbar treatments owned by `platform_editor_ai_aifc_streaming` or
  `aifc_create_enabled`, retain the control experience when those checks are disabled, and correctly
  hide decorative Rovo toolbar icons from assistive technology.
- [`d7f1f4ebb1cd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7f1f4ebb1cd3) -
  Keep the shipped layout column delete shortcut behavior for explicitly selected columns. Remove
  the `platform_editor_layout_column_delete_shortcut_fix` and
  `platform_editor_layout_column_valign_rendering` experiment keys. Consumers of these keys must
  remove their experiment reads and use the shipped behavior directly.

## 213.0.0

### Major Changes

- [`a4fe8636fa0ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4fe8636fa0ec) -
  Clean up the fully rolled out `platform_editor_layout_column_menu` experiment and the
  `platform_editor_layout_column_menu_kill_switch_1` feature gate, retaining their shipped behavior.
  Consumers must remove any direct `@atlaskit/tmp-editor-statsig` experiment override for
  `platform_editor_layout_column_menu`.
- [`618d89a102880`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/618d89a102880) -
  Clean up experiment `remix_iw_block_menu_table_calc_fix`

## 212.0.0

### Major Changes

- [`c004ba24db31f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c004ba24db31f) -
  Clean up the shipped `platform_editor_external_embed_grid_fix` experiment. The grid overlay now
  always sizes itself from the content line length plus the gutter width, so the conditional and the
  experiment registration have been removed. The experiment is no longer available in the Statsig
  configuration; consumers should remove its overrides and checks.

## 211.0.0

### Major Changes

- [`034ef0dcd5baa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/034ef0dcd5baa) -
  Remove the shipped `cc_fix_hydration_ttvc` experiment configuration.

### Minor Changes

- [`038da6c703ee9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/038da6c703ee9) -
  `editorExperiment('platform_editor_controls', …)` now returns `variant1` for the Confluence and
  Jira products, whose product code has been cleaned up to always behave as `variant1`.

  Every other app (no product, or a product without a product key) now also returns `variant1`, so
  the editor controls experience is enabled by default. It returns `control` only when the
  `platform_editor_controls_other_apps_ks` kill switch is on for that app, or before the Statsig
  client has initialised. Test overrides and the `test` product are unchanged.

## 210.0.0

### Major Changes

- [`517ce6768d96a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/517ce6768d96a) -
  Clean up experiment `platform_editor_vc90_transition_panel_icon`.
- [`5f61320693517`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f61320693517) -
  Clean up experiment `platform_editor_remove_collab_step_metrics`

### Patch Changes

- [`4b854d5786237`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b854d5786237) -
  Clean up feature gate `platform_editor_experiments_use_product_keys`. Product-specific experiment
  keys are now always used for experiments that are not in `disallowsProductKeys`.

## 209.1.1

### Patch Changes

- [`e317f52827a15`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e317f52827a15) -
  Clean up experiment `cc_maui_create_keyword` and keep the permanent Remix copy.

## 209.1.0

### Minor Changes

- [`a331495279e88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a331495279e88) -
  Remove the cc_maui_create_keyword_aa experiment exposure and configuration.

## 209.0.0

### Major Changes

- [`806c750c64957`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/806c750c64957) -
  Clean up experiment `platform_editor_diff_plugin_extended`

## 208.0.0

### Major Changes

- [`a8919aeeabced`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8919aeeabced) -
  Remove the shipped `platform_editor_hydration_skip_react_portal` experiment and preserve SSR DOM
  reuse. The experiment is no longer available in the Statsig configuration; consumers should remove
  its overrides and checks.
- [`9e868701b2db4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e868701b2db4) -
  Remove the `aifc-confluence-editor-csp-fix` dynamic config and always send the Rovo parent product
  when opening Confluence smart creation.

## 207.0.0

### Major Changes

- [`e2193743a9a17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2193743a9a17) -
  Clean up experiment `platform_editor_renderer_extension_width_fix`
- [`202069bab1e36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/202069bab1e36) -
  Clean up the shipped `platform_editor_enghealth_a11y_jan_fixes` experiment. Toolbar dropdown items
  now always render with `role="menuitem"` and without `aria-pressed`, the block menu always has
  `role="menu"`, and show-diff deleted content always uses the a11y-fixed styles.

## 206.0.0

### Major Changes

- [`ae39a248bd118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae39a248bd118) -
  FFCLEANUP-147994 clean up fg relating to fallback media name fetcher
  platform_editor_media_name_fallback, platform_editor_media_file_rename_on_fallback,
  platform_editor_media_file_rename_on_fallback, platform_editor_media_name_fallback_viewer_card

### Patch Changes

- [`0095a83701e66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0095a83701e66) -
  Clean up the shipped `platform_editor_a11y_scrollable_region` experiment. The inline code mark
  accessibility fix (`overflow: unset` on `.code`) is now permanently on, so the conditional style
  and the experiment registration have been removed. No behaviour change for users already in the
  treatment cohort.

## 205.0.1

### Patch Changes

- Updated dependencies

## 205.0.0

### Major Changes

- [`135644b71068b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/135644b71068b) -
  Clean up experiment `cc_smarts_should_improve_writing_migration`. The should-improve-writing
  request now always goes to the cc-smarts route, and the convo-ai route plus its shadow-comparison
  analytics have been removed.

## 204.0.0

### Major Changes

- [`c59a6b356dc1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c59a6b356dc1b) -
  Clean up experiment `platform_editor_korean_characters_split`

## 203.0.0

### Major Changes

- [`2a3bb6864b8fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a3bb6864b8fe) -
  Clean up the `platform_editor_fix_selection_text_color_change` experiment.
- [`d2d3703fed89b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2d3703fed89b) -
  Clean up experiment `platform_editor_ai_improve_formatting_toolbar`
- [`11bcba8414047`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11bcba8414047) -
  Clean up experiment `platform_editor_fix_ai_streaming_race`

## 202.0.1

### Patch Changes

- [`1ee5ac1d4338d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ee5ac1d4338d) -
  Cleaning up cc_editor_focus_before_editor_on_load and platform_editor_no_cursor_on_edit_page_init

  Cursor suppression on load is now driven by the presence of the interaction plugin rather than the
  experiment, so only editors that opt into that plugin skip focus on a document with content.
  `cc_editor_focus_before_editor_on_load` shipped disabled, so the pre-editor focus element has been
  removed.

## 202.0.0

### Major Changes

- [`3f8ea6c51b718`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f8ea6c51b718) -
  Remove the rolled-out `editor_tinymce_full_width_mode` and
  `confluence_max_width_content_appearance` experiments and make max-width content behavior
  permanent.

## 201.0.0

### Major Changes

- [`1e8d2aad8e882`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e8d2aad8e882) -
  Remove the permanent `platform_editor_layout_typeahead_reorder` experiment and its temporary
  Editor Statsig registration.

## 200.0.0

### Major Changes

- [`8d37dc7e55d62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d37dc7e55d62) -
  Clean up shipped experiment `platform_editor_block_menu`

### Patch Changes

- Updated dependencies

## 199.0.0

### Major Changes

- [`04a147a4ed8b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04a147a4ed8b5) -
  Remove the platform_editor_table_excerpts_fix experiment and make its enabled behavior permanent.
  Tables inside layout columns retain their full-width styling in both Emotion and Compiled editors.

  The experiment key has been removed from tmp-editor-statsig configuration. Consumers must remove
  checks for this key and retain the isEnabled: true behavior.

- [`6c7f03ca0f4ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c7f03ca0f4ad) -
  Clean up experiment `editor_a11y__toolbar-item-aria-described-by_fy27`
- [`edc1eb0f84ed8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edc1eb0f84ed8) -
  Clean up experiment `platform_editor_comment_on_bodied_extensions`

## 198.0.0

### Major Changes

- [`9f67d7a39831c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f67d7a39831c) -
  Clean up experiment `editor_a11y__primary-toolbar-aria-label_fy27`

## 197.0.0

### Major Changes

- [`cd25a56e957e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd25a56e957e5) -
  Clean up experiment `cc-maui-overlay-by-localid`. The enabled behaviour is now permanent: the
  inline-Rovo streaming target for a media node is always the node's `localId`, so the AI-generating
  overlay only lights up the node the user acted on instead of every copy/pasted duplicate sharing
  the same media file id.

  `@atlaskit/tmp-editor-statsig` removes the `cc-maui-overlay-by-localid` key from
  `editorExperimentsConfig`, so reading it via `expValEquals`/`expValEqualsNoExposure` is now a type
  error - remove those call sites.

  `@atlassian/editor-rovo-bridge` removes `onPrepareImageUpdate` and `onClearAIGenerating` from the
  `PassThroughCommandProps` type. The ACTION_PREPARE overlay path they drove is dead now that the
  overlay is keyed on `localId`, and the payload only ever carried a media file id. Consumers
  passing either callback should drop it; no replacement is needed.

## 196.0.0

### Major Changes

- [`76cb6eaf691bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76cb6eaf691bb) -
  Remove the retired rovogrowth-635-pre-auth-cta-preview-exp experiment and feature gate, preserving
  the shipped control CTA.

## 195.0.0

### Major Changes

- [`85ad3990bac78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85ad3990bac78) -
  Clean up experiment `platform_editor_appearance_shared_state`

## 194.0.0

### Major Changes

- [`9e6211ceb4ceb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e6211ceb4ceb) -
  Clean up the fully rolled-out `platform_editor_small_font_size` experiment and make its permanent
  `true` behavior unconditional across editor formatting, task and list handling, paste behavior,
  controls, and rendering.

## 193.0.0

### Major Changes

- [`2a1e8245a006e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a1e8245a006e) -
  Clean up experiment `cc-maui-ai-edit-loading-experiment`. The enabled behaviour is now permanent:
  media cards and MAUI embeds always render the simple loading bar instead of the spinner/icon
  carousel, and the AI-edit blanket overlay is always applied when a MAUI app is replaced from the
  toolbar.

  `@atlaskit/tmp-editor-statsig` removes the `cc-maui-ai-edit-loading-experiment` key from
  `editorExperimentsConfig`, so reading it via `expValEquals`/`expValEqualsNoExposure` is now a type
  error — remove those call sites.

  `@atlaskit/media-card` drops its now-unused `@atlaskit/spinner` dependency, and
  `@atlassian/native-embeds-maui-experience` drops its now-unused `@atlaskit/icon-lab` dependency.

- [`55b2a2034275e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55b2a2034275e) -
  Clean up experiment `platform_editor_disable_lazy_load_media`

## 192.0.0

### Major Changes

- [`b3f788656e6f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3f788656e6f9) -
  [FFCLEANUP-91521] clean up references to `platform_editor_renderer_toolbar_updates`

## 191.0.0

### Major Changes

- [`a0b5ab4d98338`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0b5ab4d98338) -
  [FFCLEANUP-147868] clean up experiment `platform_editor_lovability_breakout_resizing_fixes`

## 190.0.0

### Major Changes

- [`077f0fa90b5c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/077f0fa90b5c9) -
  Clean up experiment `platform_editor_prevent_taskitem_remount`

## 189.0.0

### Major Changes

- [`3c205719730cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c205719730cb) -
  Cleanup `platform_editor_table_nested_content_mode_fix` (`FFCLEANUP-152658`). Nested table renders
  now permanently disable content mode, preserving the fully rolled-out behavior. The experiment is
  removed from `@atlaskit/tmp-editor-statsig`; consumers that reference its typed
  `editorExperimentsConfig` entry must remove those references when upgrading.
- [`66b95ac437117`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66b95ac437117) -
  Remove the `platform_editor_table_menu_updates_patch_3` experiment from the public experiment
  configuration. Consumers must stop resolving this experiment through `expValEquals`; the table
  menu now uses the permanent `true` behavior.
- [`8ed2cba592e7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ed2cba592e7a) -
  Clean up the retired table sticky-header experiment.
  - Preserve the permanently enabled sticky-header drag-row positioning.
  - Remove the retired experiment configuration. Consumers should remove any overrides and rely on
    the permanently enabled behavior.

### Patch Changes

- [`8c22b996302b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c22b996302b5) -
  Clean up the permanently enabled `platform_editor_table_fit_to_content_auto_convert` experiment
  and keep table fit-to-content conversion enabled across the editor and renderer.

## 188.0.0

### Major Changes

- [`962e8dc0188bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/962e8dc0188bf) -
  Clean up `platform_editor_offline_editing_web` with `isEnabled: true` for Confluence, keeping
  offline editing and recovery behavior enabled. Remove the retired experiment from the editor
  Statsig configuration; consumers must stop querying or overriding this experiment.

### Patch Changes

- Updated dependencies

## 187.0.0

### Major Changes

- [`7f71b28df7e6c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f71b28df7e6c) -
  Clean up launched experiment `cc_maui_polish_changes_batch_3` by making the `isEnabled=true`
  Confluence MAUI/editor remix behaviours permanent.

## 186.0.0

### Major Changes

- [`aca1f7aaf3fd6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aca1f7aaf3fd6) -
  Remove the retired platform_editor_exp_lazy_node_views experiment from the legacy test
  configuration.

### Patch Changes

- Updated dependencies

## 185.0.0

### Major Changes

- [`2ca8a0b02c20e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ca8a0b02c20e) -
  Clean up experiment `platform_editor_bodiedextension_layoutshift_fix` by making the bodied
  extension layout shift fix permanent.
- [`9142c78d2fa96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9142c78d2fa96) -
  Remove the `platform_editor_vc90_transition_mentions` experiment and ship its enabled behavior for
  mention highlighting
- [`475ea06f001bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/475ea06f001bd) -
  Clean up experiment `platform_editor_ai_aifc_space_shortcut_patch`

## 184.0.0

### Major Changes

- [`d92f804b3ec93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d92f804b3ec93) -
  Permanently enable single-row native sticky header behavior and remove the fully rolled-out
  `platform_editor_table_q4_patch_4` experiment.

### Patch Changes

- Updated dependencies

## 183.0.0

### Major Changes

- [`2d60d5e675439`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d60d5e675439) -
  Clean up `cc_maui_polish_changes_batch_2` and make its shipped Remix behaviour permanent.

## 182.0.0

### Major Changes

- [`6322f75743dc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6322f75743dc1) -
  Clean up experiment `platform_editor_expand_content_a11y`.

  BREAKING CHANGE: This experiment has been removed from the Editor experiments config. The shipped
  `isEnabled=true` path is now the default. Delete any remaining `expValEquals` / experiment reads
  or test overrides for this key.

## 181.0.0

### Major Changes

- [`d539514424fd9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d539514424fd9) -
  Clean up experiment `platform_editor_fix_table_sort_with_mark`

## 180.0.0

### Major Changes

- [`0cec43eb08826`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cec43eb08826) -
  Clean up experiment platform_editor_nested_drag_handle_icon

## 179.0.0

### Major Changes

- [`3422261e7a40e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3422261e7a40e) -
  Clean up experiment `platform_editor_smartlink_local_cache`.
- [`35f8ff3c9ce4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35f8ff3c9ce4f) -
  Clean up the released `platform_editor_improve_inline_diffs` experiment and remove the obsolete
  editor experiment migration entry point.

## 178.0.0

### Major Changes

- [`a793c755467e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a793c755467e1) -
  Clean up experiment `cc_smarts_concise_page_summary_migration`. The Concise Page Summary request
  now always routes to the cc-smarts streaming endpoint.

## 177.0.1

### Patch Changes

- [`e29faa16e0c66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e29faa16e0c66) -
  Migrate selected editor experiment reads and tooling from tmp-editor-statsig to
  platform-feature-experiments, including static CSS, floating ToC, insert-menu AI, table overflow
  shadows, and collapsible headings.

## 177.0.0

### Major Changes

- [`20b31a55e5eb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20b31a55e5eb3) -
  Clean up experiment `platform_editor_abort_ufo_on_user_interaction`

## 176.0.0

### Major Changes

- [`ceafacf811cf7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ceafacf811cf7) -
  Clean up launched experiment `cc_maui_polish_changes_batch_1`, including its Statsig
  configuration.

## 175.0.0

### Major Changes

- [`c1a25d416f137`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1a25d416f137) -
  Clean up experiment `platform_editor_comment_editor_border_radius`.

## 174.0.0

### Major Changes

- [`a6c26b16402ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6c26b16402ca) -
  Migrate nine dogfooding editor experiments from `@atlaskit/tmp-editor-statsig` to the Platform
  experiment API and move their tests to Platform experiment mocks.

## 173.0.0

### Major Changes

- [`d1f1b273026fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1f1b273026fd) -
  Clean up experiment `cc_dnd_smart_link_changeboard_platform_css` and preserve smart link
  changeboarding behavior.

## 172.0.0

### Major Changes

- [`8db4908d60862`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8db4908d60862) -
  Clean up experiment platform_editor_plus_menu_aria_label

## 171.0.0

### Major Changes

- [`468a533e36283`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/468a533e36283) -
  Clean up the shipped `platform_editor_table_a11y_eslint_fix` experiment and keep its enabled table
  focus behavior.
- [`5d35806b69659`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d35806b69659) -
  Clean up experiment `platform_editor_expand_paste_in_comment_editor`

## 170.0.0

### Major Changes

- [`a945d3cbd6408`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a945d3cbd6408) -
  Clean up experiment `platform_editor_ai_template_localids`

## 169.0.0

### Major Changes

- [`4db8fed8666c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4db8fed8666c0) -
  Clean up experiment `platform_editor_close_expand_find` and permanently enable browser find in
  collapsed Expand content.
- [`08bf773f7599a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08bf773f7599a) -
  Migrate experiments to use the new platform experiment API. This major release removes the
  migrated experiment entries from `@atlaskit/tmp-editor-statsig`'s `editorExperimentsConfig` and
  test overrides. Consumers must replace legacy `expVal`/`expValEquals` calls with
  `@atlaskit/platform-feature-experiments` APIs, using `isExperimentEnabled` for boolean `isEnabled`
  experiments and `expVal` for parameterized experiments; use `mockExpEnabled`/`mockExpDisabled` in
  tests.

## 168.0.0

### Major Changes

- [`c4385174a8662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4385174a8662) -
  Clean up experiment `editor_a11y_role_textbox`.

## 167.0.0

### Major Changes

- [`4df90d6af7dc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4df90d6af7dc0) -
  Clean up experiment `platform_editor_layout_keywords` and retain the launched layout search
  keywords.

## 166.0.0

### Major Changes

- [`ccd6a433ade84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ccd6a433ade84) -
  Clean up experiment `platform_editor_renderer_shadow_observer_cleanup`.

### Minor Changes

- [`c967639892512`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c967639892512) -
  Cleanup experiment `platform_editor_table_q4_patch_5` and permanently restrict sticky table
  headers to the first header row.

## 165.0.0

### Major Changes

- [`f34bb99565856`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f34bb99565856) -
  Remove the `platform_editor_table_q4_patch_3` experiment and permanently retain interaction-aware
  table cell highlighting.

## 164.1.0

### Minor Changes

- [`ae3b452f54cbe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae3b452f54cbe) -
  Add clean granular subpath exports `@atlaskit/tmp-editor-statsig/editor-experiment` and
  `@atlaskit/tmp-editor-statsig/unstable-editor-experiment-param`, so `editorExperiment` and
  `unstable_editorExperimentParam` each have a non-deprecated import target (Volt Stage-1). The
  existing `@atlaskit/tmp-editor-statsig/experiments` shim is unchanged.

## 164.0.0

### Major Changes

- [`12a986f8ae94a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12a986f8ae94a) -
  Ship fix_copy_paste_external_media_renderer_to_editor permanently by always hoisting external
  media copied from renderer markup. Remove its temporary Statsig experiment configuration;
  consumers should remove any calls that read this experiment.

## 163.0.0

### Major Changes

- [`f745000fb169b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f745000fb169b) -
  Permanently apply the first editor node margin fix and remove the `platform_editor_first_node_fix`
  experiment.
- [`76a10b0cda613`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76a10b0cda613) -
  Remove the `platform_editor_table_menu_updates_patch_2` experiment and permanently apply its
  rolled-out table menu treatment.
- [`6f957d4e7bcb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f957d4e7bcb8) -
  Make layout column resizing generally available

## 162.0.0

### Major Changes

- [`605318d4eba4b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/605318d4eba4b) -
  [FFCLEANUP-101910] clean up platform_editor_editor_centre_content_on_find experiment
- [`3c376dcc27b56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c376dcc27b56) -
  Clean up experiment `platform_editor_table_ref_optimisation`

## 161.0.0

### Major Changes

- [`b000b69f907fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b000b69f907fc) -
  [ux] Migrate major experiments in implementing to new experiments API.

## 160.0.0

### Major Changes

- [`b4c4cd8f205e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4c4cd8f205e4) -
  Clean up experiment `platform_editor_prevent_toolbar_layout_shifts` and keep the enabled toolbar
  layout behavior.

## 159.0.1

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.

## 159.0.0

### Major Changes

- [`4067622b56b33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4067622b56b33) -
  Clean up experiment `platform_editor_flex_based_centering`

## 158.0.0

### Major Changes

- [`424cc3975b0eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/424cc3975b0eb) -
  Clean up experiment `platform_editor_lovability_suppress_toolbar_event`
- [`9e4a665de419a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e4a665de419a) -
  Clean up of expriment flag `platform_editor_preview_panel_linking_exp_conf` and
  `platform_editor_preview_panel_linking_exp_jira`.

### Patch Changes

- Updated dependencies

## 157.0.0

### Major Changes

- [`d96f86ff344b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d96f86ff344b8) -
  Remove platform_editor_vc90_transition_expand_icon, platform_editor_add_image_editing,
  platform_editor_ai_multi_format_streaming, platform_editor_default_toolbar_state,
  platform_editor_early_exit_return_draft, platform_editor_fix_focus_MediaInsertPicker,
  platform_editor_fix_table_move_shortcut, platform_editor_menu_radius_update,
  platform_editor_react19_migration, and show_mentions_in_suggest_reply from
  editorExperimentsConfig. Consumers should read these experiments through
  @atlaskit/platform-feature-experiments.

### Patch Changes

- Updated dependencies

## 156.0.0

### Major Changes

- [`6cf283ca60155`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cf283ca60155) -
  Clean up experiment `platform_editor_table_col_insert`

### Patch Changes

- [`cf0d48414ae0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf0d48414ae0e) -
  Clean up experiment `cc_editor_experiments_ufo_gate_reporting_expval`

## 155.0.0

### Major Changes

- [`a285770e5decb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a285770e5decb) -
  Remove the migrated platform_editor_ai_move_node, platform_editor_confluence_base_preset,
  platform_editor_inline_card_dispatch_guard, platform_editor_inline_media_replacement, and
  platform_editor_lovability_color_schema_change keys from editorExperimentsConfig. Consumers should
  read these experiments through @atlaskit/platform-feature-experiments.

## 154.0.0

### Major Changes

- [`f24601e815f0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f24601e815f0b) -
  Clean up the `platform_editor_reduce_noisy_steps_ncs` experiment.

## 153.0.0

### Major Changes

- [`698eb28037b8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/698eb28037b8a) -
  Clean up experiment `platform_editor_drag_handle_keyboard_a11y`

## 152.0.0

### Major Changes

- [`70c05b380d08c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70c05b380d08c) -
  Clean up experiment `platform_editor_blockquote_in_text_formatting_menu` as globally enabled.

## 151.0.0

### Major Changes

- [`1eb42bae392d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eb42bae392d7) -
  Clean up experiment `platform_editor_remove_bidi_char_warning`. Bidirectional character warnings
  are no longer rendered in code blocks: `codeBidiWarningPlugin` is no longer registered by any
  preset, and the renderer passes `hasBidiWarnings={false}` to `@atlaskit/code` code blocks. Bidi
  warnings on inline `code` marks are unaffected.

  `codeBidiWarning` has been removed from the plugin lists and plugin options of the Confluence
  full-page, Confluence markdown, and Company Hub presets, so consumers no longer need to pass
  `pluginOptions.codeBidiWarning` or `enabledOptionalPlugins.codeBidiWarning`.

  `@atlaskit/editor-plugin-code-bidi-warning` is retained but now has no consumers; it is scheduled
  for removal in a follow-up.

## 150.0.0

### Major Changes

- [`4d7433f9c93d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d7433f9c93d8) -
  Clean up the enabled `platform_editor_code_block_fold_gutter` experiment for Confluence.

## 149.0.0

### Major Changes

- [`76e9f6152bf16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76e9f6152bf16) -
  Enable launched synced block integrations and remove obsolete experiment scaffolding.

  BREAKING: `@atlaskit/tmp-editor-statsig` no longer defines the `platform_synced_block` editor
  experiment. Consumers that use `editorExperiment('platform_synced_block', ...)` to conditionally
  enable synced-block integrations will no longer be able to look up that experiment; synced-block
  integrations are now enabled by default. Remove each lookup and its conditional branch:

  ```ts
  // Before
  if (editorExperiment('platform_synced_block', true)) {
  	enableSyncedBlocks();
  }

  // After
  enableSyncedBlocks();
  ```

## 148.1.0

### Minor Changes

- [`72434f514923a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72434f514923a) -
  Split multi-export modules into one export per file to meet the Volt package standard. The
  `exports` map is unchanged — all 10 public subpaths keep their existing targets — and every symbol
  that moved is still re-exported from the subpath that previously exposed it, now marked
  `@deprecated`:
  - `@atlaskit/tmp-editor-statsig/expVal` — `expVal` and `expValNoExposure` now live in
    `src/exp-val.ts` and `src/exp-val-no-exposure.ts`.
  - `@atlaskit/tmp-editor-statsig/experiments` — `editorExperiment` and
    `unstable_editorExperimentParam` now live in `src/editor-experiment.ts` and
    `src/unstable-editor-experiment-param.ts`.

  `expValInternal` is now exported from `@atlaskit/tmp-editor-statsig/expVal`. It was previously a
  module-private helper and is only public so the split `expVal`/`expValNoExposure` modules can
  share it — it is not intended for consumer use and will be removed once the deprecated shims go
  (VOLTC-139).

  Internal-only modules were also split out (`create-boolean-experiment`,
  `create-multivariate-experiment`, `is-boolean`, `one-of`), and barrel imports of
  `@atlaskit/feature-gate-js-client` and `@atlaskit/platform-feature-flags` were replaced with their
  subpath equivalents. No behaviour change.

## 148.0.0

### Major Changes

- [`24a6057e3d2f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24a6057e3d2f3) -
  Clean up experiment `platform_editor_dom_node_count`. `editorDomSize` is now always reported on
  the editor `inp` and `proseMirrorRendered` events.

## 147.1.0

### Minor Changes

- [`90ba4a2921d81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90ba4a2921d81) -
  Remove AFPS metric
- [`da5eaf0bc37da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da5eaf0bc37da) -
  Clean up the platform_editor_editor_ssr_streaming experiment. The SSR streaming code paths are now
  permanent and the isSSRStreaming() utility has been removed from
  @atlaskit/editor-common/core-utils.

## 147.0.0

### Major Changes

- [`774c01e2f1cdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/774c01e2f1cdd) -
  Remove the `platform_editor_diff_granular_extended` experiment and retain its disabled behavior.

## 146.0.1

### Patch Changes

- [`023c9fd048b21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/023c9fd048b21) -
  Remove the dynamic config kill switch for editor remix safety-violation handling.

## 146.0.0

### Major Changes

- [`dc25bddeafe4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc25bddeafe4d) -
  Clean up experiment `platform_editor_ai_tablecell_localids`

## 145.0.0

### Major Changes

- [`31d6b0eaca46e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31d6b0eaca46e) -
  Clean up experiment `platform_editor_tables_drag_and_drop`.
- [`c35cab8f8008f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c35cab8f8008f) -
  [FFCLEANUP-139804] clean up mandatory emoji rating feedback experiment

## 144.0.0

### Major Changes

- [`42931028bd815`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42931028bd815) -
  [FFCLEANUP-138148] clean up experiment `platform_editor_find_and_replace_improvements`

## 143.0.0

### Major Changes

- [`8e67cc3c24a39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e67cc3c24a39) -
  Remove the concluded Create with Rovo quick-insert experiment and retain its control behavior.

  This is a breaking API change for `@atlaskit/tmp-editor-statsig` consumers because
  `editorExperimentsConfig.cc_fd_cwr_quick_insert` and the corresponding typed experiment key no
  longer exist.

  Remove references to `editorExperimentsConfig.cc_fd_cwr_quick_insert` and experiment lookups such
  as:

  ```ts
  if (expValNoExposure('cc_fd_cwr_quick_insert', 'cohort', 'control') === 'control') {
  	return useControlBehavior();
  }
  return useTreatmentBehavior();
  ```

  There is no replacement experiment. Delete the conditional and use the former control behavior
  directly:

  ```ts
  return useControlBehavior();
  ```

## 142.0.0

### Major Changes

- [`cdeb483dc8d38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdeb483dc8d38) -
  Clean up experiment `platform_editor_ai_fix_insert_after_selection`.

## 141.1.0

### Minor Changes

- [`95510ea98e287`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95510ea98e287) -
  Added `bbc-auto-generate-pr-description` experiment to config

## 141.0.0

### Major Changes

- [`1f436e4732b98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f436e4732b98) -
  Clean up the shipped smart link drag-and-drop feature gate and make the drag-and-drop path
  permanent.

## 140.0.0

### Major Changes

- [`83cf312c45f2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83cf312c45f2f) -
  Detect process suspension on reconnect so catchup runs after a device wakes from sleep, where
  `disconnectedAt` is only stamped once the process resumes. Behind
  `collab_check_sleep_detection_experiment`, read through `@atlaskit/platform-feature-experiments`.

  `@atlaskit/collab-provider` adds no public API. `SleepDetector` is internal: it is not reachable
  from the `.`, `./provider`, `./socket-io-provider`, `./types` or `./version-wrapper` entry points
  and does not appear in `report.api.md`. The provider constructs and drives it internally, so
  consumers need no migration and no call sites change.

  `@atlaskit/tmp-editor-statsig` drops `collab_bypass_out_of_sync_period_experiment` from
  `editorExperimentsConfig`, which is part of its typed surface. The key had no call sites outside
  `@atlaskit/collab-provider`, which no longer reads it, so no consumer migration is expected in
  practice. Any remaining caller must move to the new experiment:

  ```ts
  // before
  if (expValEquals('collab_bypass_out_of_sync_period_experiment', 'isEnabled', true, false)) {
  	// catch up regardless of how long the client was offline
  }

  // after
  if (isExperimentEnabled('collab_check_sleep_detection_experiment')) {
  	// catch up when a suspension of at least OUT_OF_SYNC_PERIOD was detected
  }
  ```

## 139.0.0

### Major Changes

- [`72f7cec91a1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72f7cec91a1d4) -
  Remove the `editor_synced_block_perf` experiment. The lazy node-view init and cached
  status-decoration apply path are now always on, and the legacy full-document `descendants()`
  decoration walk has been removed.
- [`72f7cec91a1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72f7cec91a1d4) -
  Remove the `platform_synced_block_use_new_source_nodeview` experiment. The new source node view is
  now always used and the superseded implementation has been deleted.

## 138.1.0

### Minor Changes

- [`2b3a50789456f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b3a50789456f) -
  Clean up linking_platform_track_non_primary_3p_clicks experiment. Non-primary (middle/right-click)
  3P click tracking is now permanent.

## 138.0.0

### Major Changes

- [`febd7e6f80cd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/febd7e6f80cd1) - -
  `collab-provider` Cleanup experiment platform_editor_to_use_pmr_for_collab_edit_none_ic
  - `editor-core` Update collaborative editing example so non dev connections have to provide PMR
    path
  - `tmp-editor-statsig` Remove platform_editor_to_use_pmr_for_collab_edit_none_ic from config

### Patch Changes

- Updated dependencies

## 137.0.0

### Major Changes

- [`698ed1be9a2a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/698ed1be9a2a6) -
  Clean up experiment `platform_editor_aifc_sync_block_stream_fix`

## 136.2.0

### Minor Changes

- [`509b29022dde2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/509b29022dde2) -
  cleanup platform_editor_table_display_mode_in_to_dom
- [`399ca50adb668`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/399ca50adb668) -
  [ux] [EDITOR-8377] Fix the table cell background colour palette so the current colour is shown as
  selected.

## 136.1.0

### Minor Changes

- [`269b5c3095949`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/269b5c3095949) -
  [ux] Add experiment `cwr_publish_flow_live_doc_toggle_exp` to the CWR "Add to Confluence" finalize
  popup. The experiment controls how the live doc / page content type selector is presented:
  - **control**: existing toggle buttons (Live Doc / Page) are shown as before
  - **variantA**: toggle replaced by a dropdown pill next to the "Add" heading
  - **variantB**: toggle hidden, content type defaults to `'livedoc'`
  - **variantC**: toggle hidden, content type defaults to `'page'`

  The `defaultContentType` prop passed by consumers always wins over the experiment-driven default:

  ```tsx
  // defaultContentType takes precedence regardless of experiment cohort
  <ConfluenceObjectFinalizePopup defaultContentType="page" ... />
  ```

## 136.0.0

### Major Changes

- [`e4a610e4c20f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4a610e4c20f3) -
  Clean up experiment `remix_button_right_margin_hover`

## 135.11.0

### Minor Changes

- [`6e8461981e75d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e8461981e75d) -
  Disable row and column move options when merged cells prevent reordering behind the
  platform_editor_table_menu_updates_patch_2 experiment

## 135.10.0

### Minor Changes

- [`894f9e2ba765a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/894f9e2ba765a) -
  Decouple paste-as-markdown GFM transformer rollout from `cc-markdown-mode` and gate it with the
  new `platform_editor_paste_as_md_use_gfm` experiment for independent rollout control.

  Consumers can gate the new transformer path with:
  `expValEquals('platform_editor_paste_as_md_use_gfm', 'isEnabled', true)`.

## 135.9.0

### Minor Changes

- [`109c3998554f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/109c3998554f2) -
  Add SSR-safe, experiment-gated CSS overflow shadows for editor tables and keep renderer shadows
  within table bounds when sticky scrollbars are present.

## 135.8.0

### Minor Changes

- [`d98f609f1fc23`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d98f609f1fc23) -
  Register the platform_editor_nest_expand_in_panel boolean experiment used to gate the
  expand-in-panel nesting scenario.
- [`9425f3fa081e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9425f3fa081e4) -
  Fix nested content selection inside layouts
- [`09b86875f59c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09b86875f59c3) -
  Add cc_maui_polish_changes_batch_3 and cc_maui_polish_changes_batch_4 editor experiment gates
- [`3cfefe56db017`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3cfefe56db017) -
  Close the Confluence Remix chooser when a remix is cancelled

## 135.7.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 135.6.0

### Minor Changes

- [`c1bfdbcc75ef2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1bfdbcc75ef2) -
  Add a floating table of contents experiment that provides a 24px scroll offset for headings in the
  editor and renderer.

## 135.5.0

### Minor Changes

- [`90510b2e6e5af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90510b2e6e5af) -
  Prevent nested renderer tables from incorrectly using content-width mode

## 135.4.0

### Minor Changes

- [`069c5c0253ba5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/069c5c0253ba5) -
  [ux] Improve Remix button hover reliability near the right edge of narrow editor layouts behind
  the `cc_maui_remix_button_hover_corridor` experiment.

  Consumers can check the new typed boolean experiment at the behavior callsite:

  ```ts
  import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

  if (expValEquals('cc_maui_remix_button_hover_corridor', 'isEnabled', true)) {
  	// Apply the treatment behavior.
  }
  ```

## 135.3.0

### Minor Changes

- [`debd513af67a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/debd513af67a0) -
  MAUI-1017: Fix the Remix style dropdown showing a stale chart type after editing a chart (e.g.
  line → bar). The backend-confirmed subtype is now recorded in the remix history for chart updates,
  so the dropdown reflects the new type. Gated behind the `cc_maui_polish_changes_batch_2`
  experiment.

## 135.2.0

### Minor Changes

- [`b91c14d4dbad7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b91c14d4dbad7) -
  Editor; Ensure only the first table row can become a sticky header when the rounded table patch is
  enabled

  Renderer; Patch table body elements to have rounded corners when overridden by consumers

## 135.1.0

### Minor Changes

- [`5174794d869df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5174794d869df) -
  Add the third-party (3P) prompt tile to Create-with-Rovo personalized suggestions, gated behind
  the `confluence_cwr_3p_connection_suggested_prompts` experiment (Control / Variant A / Variant B).

  The frontend owns all experiment logic and passes a plain `enable3pPromptOn3rdCard` boolean to
  `fetchPersonalizedPromptSuggestionsStream`; the backend uses it only to gate 3P tile generation.
  The modal and its preloads share one prompt-suggestions cache, so all of them decide the flag with
  a no-exposure cohort read (only eligible users request the tile). The Statsig exposure fires once,
  when the modal actually opens, so preloads don't dilute the experiment. Variant B renders up to
  two connector icons on the 3P tile via `RovoLogoForAppSource`, falling back to the single tile
  icon (Variant A behaviour) when there are no connectors.

  A `track` eligibility event is emitted when the modal opens so the "admin allowed no 3P apps → not
  in the experiment" segment (which fires no Statsig exposure) is still counted, alongside
  eligible/cohort and connectors-unavailable outcomes.

  `useEnsureConnectorsLoaded` gains an optional `enabled` flag (default `true`): the 3P tile loads
  connectors only on the exposure surface or for variants, so control on a preload surface pays no
  connectors fetch — and no extra render — on every create-button mount.

  Usage:

  ```ts
  import { fetchPersonalizedPromptSuggestionsStream } from '@atlassian/conversation-assistant-service/services/assistance-service/main';
  import {
  	type ThirdPartyConnector,
  	THIRD_PARTY_PROMPT_SOURCE_CONTENT_TYPE,
  } from '@atlassian/conversation-assistant-service-api/types/assistance-service';

  // Opt in to the 3P tile on the 3rd card (variants A/B only); omit the flag otherwise
  // so the request stays byte-identical for everyone else.
  const { generator } = await assistanceService.fetchPersonalizedPromptSuggestionsStream({
  	enable3pPromptOn3rdCard: true,
  });

  // A returned tile is the 3P tile when its source content type matches; it carries the
  // connectors used to render the product icons.
  const is3pTile = tile.source_content_type === THIRD_PARTY_PROMPT_SOURCE_CONTENT_TYPE;
  const connectors: ThirdPartyConnector[] | undefined = tile.third_party_connectors;
  ```

## 135.0.1

### Patch Changes

- [`782360c1111dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/782360c1111dc) -
  Agent-edit shimmer review follow-ups (behind the default-OFF `platform_editor_agent_be_streaming`
  experiment):
  - Add a second shimmer phase: after the skeleton loader clears, the changed range shows a purple
    "just edited" highlight (same colours as the editor AI "improve writing" in-editor highlight)
    that eases in and out over its lifetime. The Rovo telepointer stays through both phases.
  - The two phases are sized by independent experiment params: `shimmerDurationMs` (skeleton,
    renamed from `durationMs`) and `highlightDurationMs` (highlight). `0` on either skips just that
    phase, `0` on both shows nothing.
  - Gate the agent-edit shimmer styles behind the experiment in both the emotion and compiled
    `EditorContentContainer` style entries, using the no-exposure check on the hot render path.
  - Add an `agentEditReceived` collab-provider analytics event, fired once per received transaction
    that contains agent-authored steps, with non-PII attributes (agent ids, count, kinds,
    agent/total step counts).
  - Add an `agentEditShimmerNotShown` COLLAB operational analytics event for agent edits that apply
    without the shimmer (`rebasedConcurrentEdit`, `nothingToShow`, `captureThrew`,
    `tornDownMidAnimation`); neutral action + `reason`, non-PII attributes.
  - Hoist the top-level block/position helpers in `agent-shimmer-ranges` to reusable module scope,
    drop the redundant upper-bound clamp in `agent-shimmer-decorations`, and remove the empty
    `@example` JSDoc tags added in the original PR.

  `@atlaskit/editor-common` gains a new subpath export,
  `@atlaskit/editor-common/analytics/types/agent-edit-shimmer-events`, exposing the
  `agentEditShimmerNotShown` operational event types. Usage:

  ```ts
  import { ACTION, ACTION_SUBJECT, EVENT_TYPE } from '@atlaskit/editor-common/analytics';
  import type { AgentEditShimmerNotShownReason } from '@atlaskit/editor-common/analytics/types/agent-edit-shimmer-events';

  const reason: AgentEditShimmerNotShownReason = 'captureThrew';
  editorAnalyticsApi?.fireAnalyticsEvent({
  	action: ACTION.AGENT_EDIT_SHIMMER_NOT_SHOWN,
  	actionSubject: ACTION_SUBJECT.COLLAB,
  	eventType: EVENT_TYPE.OPERATIONAL,
  	attributes: { reason },
  });
  ```

## 135.0.0

### Major Changes

- [`c0fedda79b60e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0fedda79b60e) -
  Clean up experiment `platform_editor_fix_a11y_tab_focus_insertion_menu`
- [`d19e8a0a9bc84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d19e8a0a9bc84) -
  Clean up experiment `platform_editor_fix_advanced_codeblocks_crlf_patch`

## 134.0.0

### Major Changes

- [`591b0c312eed9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/591b0c312eed9) -
  Clean up experiment `platform_editor_stricter_panelcolor_typecheck` and make stricter panel color
  validation permanent.

## 133.3.1

### Patch Changes

- [`9120ffa5e7699`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9120ffa5e7699) -
  Clean up experiment `agent-managed-blocks-stop-block-template`.

## 133.3.0

### Minor Changes

- [`4f0a4f4c814fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f0a4f4c814fa) -
  only aa experiment exposure

## 133.2.0

### Minor Changes

- [`b90bdc71cdf99`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b90bdc71cdf99) -
  Fix layout column delete shortcut deleting the whole column when the caret is a text selection
  inside a column (e.g. a table nested in a layout), gated behind
  platform_editor_layout_column_delete_shortcut_fix.

  Adds a new experiment key `platform_editor_layout_column_delete_shortcut_fix` to
  `@atlaskit/tmp-editor-statsig`. Usage:

  ```ts
  import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

  if (expValEquals('platform_editor_layout_column_delete_shortcut_fix', 'isEnabled', true)) {
  	// new behaviour: preserve the column when the caret is a text selection inside it
  }
  ```

### Patch Changes

- [`0a6416897fb9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a6416897fb9f) -
  A11Y-39563: Register the `platform_a11y_fixes_emoji_title_shortname` experiment in the editor
  experiments config so it can be resolved via `expValEqualsNoExposure`.

## 133.1.0

### Minor Changes

- [`bed6e0c408de8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bed6e0c408de8) -
  [ux] Fix: pressing Enter after a heading that has trailing whitespace now creates a paragraph
  instead of another heading — but only when the caret sits after all heading content and
  immediately before the trailing whitespace (so it looks like the end of the heading). Mid-heading
  splits still produce a heading. Behind the `platform_editor_fix_new_line_after_heading`
  experiment.

## 133.0.0

### Major Changes

- [`3e55e8eea5a11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e55e8eea5a11) -
  Fixes reduced profile card exp flag name

## 132.6.0

### Minor Changes

- [`4718ca6f37dbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4718ca6f37dbd) -
  [CCI-18026] Route Company Hub Concise Page Summary streaming requests to cc-smarts behind the
  `cc_smarts_concise_page_summary_migration` experiment.

  Usage:

  ```ts
  expValEquals('cc_smarts_concise_page_summary_migration', 'useCcSmarts', true, false);
  ```

## 132.5.0

### Minor Changes

- [`6f1a6a07b4be1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f1a6a07b4be1) -
  Fixes malfunctioning sticky header row when header columns are merged

## 132.4.0

### Minor Changes

- [`d1f841209d233`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1f841209d233) -
  [ux] Fix MAUI image loading cleanup on Rovo stream errors

### Patch Changes

- Updated dependencies

## 132.3.1

### Patch Changes

- [`895ac23f1a3be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/895ac23f1a3be) -
  Agent edit presence: surface agent-authored collaborative edits to other users.
  - `collab-provider` detects agent-authored remote steps (`agentType`/`agentId`) and registers a
    synthetic agent participant in the AI-provider (`agent:`) partition so the agent appears in
    presence, with a 30s sliding inactivity window (CCI-18030). `editor-common` gains optional
    `agentId`/`agentType` on the collab step types.
  - `editor-plugin-collab-edit` + `editor-core` add the in-editor shimmer (CCI-18033): when an
    agent-authored step lands, the top-level block(s) it touched are covered by a skeleton-loader
    shimmer (grey skeleton with a moving highlight) with a Rovo agent telepointer/cursor — labelled
    with the agent's type — at the end of the range, then removed on a timer to reveal the content.
    Gated behind the default-OFF `platform_editor_agent_be_streaming` experiment; the `durationMs`
    dynamic-config param controls how long the shimmer stays (0 disables it) and
    `telepointerDisabled` hides the telepointer. `tmp-editor-statsig` registers the experiment.
  - `ratcheting` excludes the new `agentShimmerStyles.ts` from the "No unsafe typography" rule (the
    agent telepointer label mirrors the existing AI in-editor telepointer's sub-token 10px/9px
    sizing, matching its already-excluded Compiled counterpart).

## 132.3.0

### Minor Changes

- [`103ecc1edeedc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/103ecc1edeedc) -
  Remove Confluence short link metadata from smart link clicked analytics payloads.

  This removes the temporary `isConfluenceShortLink` field that was added to support an
  investigation into Confluence short link usage. The investigation is complete, and the smart link
  clicked analytics payload now returns to its previous shape.

  This also removes the temporary `smart_link_confluence_short_link_analytics` experiment from
  `editorExperimentsConfig` and the generated experiment key types. Consumers that checked this
  temporary experiment can remove that branch.

  Before:

  ```ts
  if (expValEquals('smart_link_confluence_short_link_analytics', 'cohort', 'test')) {
  	trackLinkClicked({ isConfluenceShortLink });
  }
  ```

  After:

  ```ts
  trackLinkClicked();
  ```

  Before:

  ```ts
  const { isConfluenceShortLink, ...payload } = event;
  sendAnalytics(payload, { isShortLink: isConfluenceShortLink });
  ```

  After:

  ```ts
  sendAnalytics(event);
  ```

## 132.2.0

### Minor Changes

- [`d6d4b831bab67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6d4b831bab67) -
  [ux] Implements collapsible headings feature for the full-page renderer.

## 132.1.0

### Minor Changes

- [`08b7535d56701`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08b7535d56701) -
  Disable sticky headers for single-row tables and delay sticky corner masks until the native header
  is active behind the table Q4 patch 4 experiment

### Patch Changes

- [`00f3166426df4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00f3166426df4) -
  adopt cssMapScoped for editor core compiled css migration

## 132.0.0

### Major Changes

- [`d73da6cdded98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d73da6cdded98) -
  Clean up experiment `confluence_max_width_breakout_extension_fix` (now permanently enabled)

## 131.0.0

### Major Changes

- [`f99c886e52489`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f99c886e52489) -
  Clean up experiment `platform_editor_ai_screen_layout_refactor`
- [`ea47d8afdb33d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea47d8afdb33d) -
  Clean up experiment `platform_editor_ignore_metadata_connection_errors`
- [`6afed619aa443`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6afed619aa443) -
  Clean up experiment `platform_editor_table_close_cell_menu_on_move_exp`
- [`f94fb2358b562`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f94fb2358b562) -
  Clean up experiment `platform_editor_misaligned_ai_screens_firefox_fix`
- [`7d2c4ad5f91a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d2c4ad5f91a2) -
  Clean up experiment `improve_3p_smart_link_resolve_rate`

### Minor Changes

- [`ded72f3ee293f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ded72f3ee293f) -
  Fix table diff cell overlays to use rounded corners for delete row diffs when
  platform_editor_table_diff_rounded_corners is enabled
- [`c5e72a8f173eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5e72a8f173eb) -
  text change only with experiment gate
- [`63f37967452f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63f37967452f1) -
  A11Y-42687 remove redundant aria-described-by attributes from toolbar

### Patch Changes

- [`79c6e92d799d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79c6e92d799d3) -
  [ux] A11Y-31084: Expose the emoji picker grid as an accessible list

  Behind the `platform_a11y_fixes_emoji_picker_list` experiment, the emoji picker's scrollable grid
  is exposed to assistive technology as a single list: the scroll container becomes `role="list"`
  and each emoji is a `role="listitem"` (`<li>`), so screen readers announce the list and its items
  instead of a grid. The virtualizer is left intact. Also registers the experiment in the editor
  experiments config so it can be resolved via `expValEqualsNoExposure`.

## 130.2.0

### Minor Changes

- [`c5b1fc41ef2a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5b1fc41ef2a8) -
  Fix keyboard resizing for full-width breakout nodes

## 130.1.0

### Minor Changes

- [`c3b8441edbd29`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3b8441edbd29) -
  Allow Remix previews to request local iframe heights through the shared content bridge, scrolling
  within a viewport-capped host wrapper only when the requested content exceeds the available space.

  Register a resize handler with the shared command:

  ```ts
  import { NativeEmbedRequestResizeCommand } from '@atlassian/rovo-content-bridge-api-commands/commands/native-embed-request-resize-command';

  bridge.on(parentClientId, NativeEmbedRequestResizeCommand, ({ height }) => {
  	setPreviewHeight(height);
  });
  ```

  Enable request resizing for a Smart Creation preview:

  ```tsx
  <PreviewIframe {...props} enableRequestResize />
  ```

## 130.0.0

### Major Changes

- [`d72a5eb291763`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d72a5eb291763) -
  Clean up experiment `platform_editor_table_in_panel_paste_fallback`
- [`0a6b16efd7f45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a6b16efd7f45) -
  Clean up sticky header patch feature gates and experiments.

### Minor Changes

- [`9626a6330a844`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9626a6330a844) -
  Add the `platform_editor_fix_ai_streaming_race` experiment to wait for terminal AI streaming
  events before completing queued actions.
- [`df742d76d83c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df742d76d83c0) -
  Rely on the backend isSafetyViolation flag to publish aiMateRemixRegenerate operational metrics as
  a success rather than a taskFail when infographic/image generation is blocked by safety/AUP
  guidelines, reducing metric noise. Guarded by the `platform_editor_ai_remix_safety_violation`
  Statsig dynamic config, which acts as a killswitch (read via the new `dynamicConfigBooleanValue`
  helper in `@atlaskit/tmp-editor-statsig`) so the new path can be enabled/disabled at runtime
  without a code change or experiment rollout.

## 129.0.0

### Major Changes

- [`1be28a8784c5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1be28a8784c5c) -
  Clean up experiment `platform_editor_show_diff_fix_missing_attrs`

### Minor Changes

- [`862702aa18c98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/862702aa18c98) -
  Remove redundant primary toolbar aria-label

## 128.0.0

### Major Changes

- [`e6ee0b8d49a31`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6ee0b8d49a31) -
  [ux] Remove the platform_rovo_page_comment_selector_full_width experiment and make the Confluence
  page comment selector full width by default.

## 127.2.0

### Minor Changes

- [`feba1b79f0baf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/feba1b79f0baf) -
  Add pre-auth inline Smart Link CTA 'Preview' experiment (ROVOGROWTH-635).

  When the `rovogrowth-635-pre-auth-cta-preview-fg` feature gate is enabled and the user is in the
  experiment treatment, the connect button on unauthorised inline Smart Links shows 'Preview'
  instead of the provider-specific 'Connect your {provider} account' label.

  Feature gate is off by default — safe to merge dark.

  Consumers can check the new experiment config entry with `editorExperiments`:

  ```ts
  editorExperiments('rovogrowth-635-pre-auth-cta-preview-exp', 'isEnabled');
  ```

## 127.1.0

### Minor Changes

- [`34d8700aa0e77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34d8700aa0e77) -
  [EDITOR-8131] register new experiment platform_editor_add_breakout_marks_on_page_load

## 127.0.0

### Major Changes

- [`7b4e494f9adb1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b4e494f9adb1) -
  Clean up experiment `platform_editor_comment_rovoinlinechat_improvement` (permanently enabled).

### Patch Changes

- Updated dependencies

## 126.4.0

### Minor Changes

- [`8bdbc5ba79617`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bdbc5ba79617) -
  [ux] Gate the table active cell decoration behind `platform_editor_table_q4_patch_3` so it is not
  calculated or rendered until the editor has had its first interaction. Fix row control
  mis-alignment issues.

## 126.3.0

### Minor Changes

- [`acacc85e527ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acacc85e527ff) -
  [ux] Fixed an issue where the left resize handle of an Editor embed would appear to 'lag' when the
  embed is right-aligned. Gated behind platform_editor_fix_lagging_embed_resize_handle.

## 126.2.0

### Minor Changes

- [`f4f1a7be76c2c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4f1a7be76c2c) -
  Add reusable status suggestions to the editor status picker

## 126.1.0

### Minor Changes

- [`d3536d2e15575`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3536d2e15575) -
  Fix inline comment anchoring to wrong text when a new selection is made while a draft is active.
  Clears stale hover/selection draft position before promoting new selection, and adds missing deps
  to useCallback arrays.

## 126.0.0

### Major Changes

- [`3af68dc307c13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3af68dc307c13) -
  Cleanup confluence_3p_in_cwr_ghost_icons_ui_tweaks and make the ghost-icon UI tweaks permanent

## 125.2.0

### Minor Changes

- [`a3bbfab896310`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3bbfab896310) -
  Replace feature gate `confluence_frontend_native_tabs_extension` with experiment
  `confluence_native_tabs_experiment` using `expValEquals` from
  `@atlaskit/tmp-editor-statsig/exp-val-equals`. Usage:
  `expValEquals('confluence_native_tabs_experiment', 'isEnabled', true)`.

### Patch Changes

- Updated dependencies

## 125.1.0

### Minor Changes

- [`d86bd1324d82b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d86bd1324d82b) -
  Fix table cell selection when moving a table with the keyboard shortcut behind the
  `platform_editor_fix_table_move_shortcut` experiment.

### Patch Changes

- [`c75e9e104057f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c75e9e104057f) -
  A11Y-35421: Register the `platform_a11y_fixes_reactions_selector_list` experiment in the editor
  experiments config so it can be resolved via `expValEquals`.

## 125.0.0

### Major Changes

- [`22f3858872f99`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22f3858872f99) -
  Clean up experiment `platform_editor_table_toolbar_perf_fix`

## 124.9.0

### Minor Changes

- [`5532dbe1eb172`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5532dbe1eb172) -
  CCI-17857 - add frontend field to allow skip orchestrator when it's inline editing

## 124.8.0

### Minor Changes

- [`900a71f62a8fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/900a71f62a8fe) -
  Add multi-cohort should-improve-writing routing for the cc-smarts migration experiment.

  The `cc_smarts_should_improve_writing_migration` editor experiment is configured through
  `@atlaskit/tmp-editor-statsig` and can return `control`, `shadow_compare`, or `live_cc_smarts`.
  Consumers can also emit the new shadow-comparison divergence analytics event when a user-visible
  convo-ai result differs from the cc-smarts shadow result.

  ```ts
  fireAiQuickPromptShadowComparisonDivergedEvent({
  	api,
  	experienceName: 'should-improve-writing',
  	convoAiOk: true,
  	ccSmartsOk: true,
  	convoAiShouldImprove: true,
  	ccSmartsShouldImprove: false,
  	convoAiStatus: 200,
  	ccSmartsStatus: 200,
  });
  ```

## 124.7.0

### Minor Changes

- [`6c4fbb3dc1b7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c4fbb3dc1b7f) -
  [ux] Fix MediaInsertPicker not returning focus to the editor on close.

## 124.6.0

### Minor Changes

- [`7fd637a1c5c47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fd637a1c5c47) -
  Add a fix for sort buttons misbehaving when the headings have marks.

### Patch Changes

- Updated dependencies

## 124.5.0

### Minor Changes

- [`f1237b0893d3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1237b0893d3c) -
  [ux] Only register ephemeral preview content as a target in staging area when the staging area is
  open (as opposed to all the time), mirrors non-ephemeral behavior

## 124.4.0

### Minor Changes

- [`ce7966a423f4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce7966a423f4c) -
  Fix first-node top margin not being reset when a leading ProseMirror widget is present (e.g.
  non-editable editor), behind the platform_editor_first_node_fix experiment.

### Patch Changes

- Updated dependencies

## 124.3.0

### Minor Changes

- [`aef331cc13b56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aef331cc13b56) -
  Gate editor image generation style and aspect ratio controls behind the new editor image
  generation styles and aspect ratios experiment.

### Patch Changes

- Updated dependencies

## 124.2.0

### Minor Changes

- [`12355710b809c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12355710b809c) -
  Add the `platform_editor_sync_block_activation` boolean experiment API to
  `@atlaskit/tmp-editor-statsig` for Confluence sync block activation checks. Consumers can gate
  sync block activation behavior with
  `expValEquals('platform_editor_sync_block_activation', 'isEnabled', true)`, for example to keep
  source synced block placeholders visible only while the activation experiment is enabled.

  Decoration-based placeholders now remain visible for empty source synced blocks while activation
  is enabled.

  The bodied synced block source nodeview now keeps its existing SSR streaming label-container fix
  and only applies the non-SSR separate label container behavior when
  `platform_synced_block_patch_14` is enabled.

- [`822e39d7ae27a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/822e39d7ae27a) -
  Remove discard confirmation when stopping AI streaming. When the
  platform_editor_remove_pause_streaming gate is ON, clicking stop during inline Rovo streaming
  immediately halts the stream, leaves any partially streamed content in the page, and opens the
  Post Stream Review toolbar for the user to review changes.

## 124.1.0

### Minor Changes

- [`1bdd62ad6abf9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bdd62ad6abf9) -
  Fix the AI "Ask Rovo" / "Edit image" loading overlay appearing on every copy of a duplicated
  image, so only the acted-on image shows the loading state. Behind an experiment.

### Patch Changes

- Updated dependencies

## 124.0.0

### Major Changes

- [`0e797fd81675f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e797fd81675f) -
  Cleaning up interactivity monitoring experiment

## 123.0.0

### Major Changes

- [`a3cf50efa20a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3cf50efa20a6) -
  Added 10% sampling rate to started and rendered events to reduce gasv3 costs

### Minor Changes

- [`f62c983c6394a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f62c983c6394a) -
  Replace platform_editor_typeahead_empty_query_fix with platform_editor_agent_mentions
- [`763bf25cf903d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/763bf25cf903d) -
  Converted platform_editor_reduced_agent_profile_card to be an experiment flag

### Patch Changes

- Updated dependencies

## 122.0.0

### Major Changes

- [`3629510367aea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3629510367aea) -
  Cleanup platform_sl_3p_auth_rovo_action

### Minor Changes

- [`a6c2cf9e157f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6c2cf9e157f4) -
  [ux] add new optional prompt indicator logic for smart create modal

### Patch Changes

- Updated dependencies

## 121.3.0

### Minor Changes

- [`f6f7aba52cfe3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f6f7aba52cfe3) -
  Register `confluence_comment_nudgebar_improvement` experiment and skip selection debounce during
  nudge button clicks to ensure first-click comment draft creation works correctly.

## 121.2.0

### Minor Changes

- [`eb60a9c5e949c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb60a9c5e949c) -
  Fix Confluence live doc table column-sort button being clickable only on its border — header
  content overlapped the button body. The sort button is now elevated above header content, behind
  the new `confluence_live_doc_table_sort_bugfix` experiment.

## 121.1.0

### Minor Changes

- [`bea4da79c297d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bea4da79c297d) -
  [ux] EDITOR-7679 use fallback media name for filename in download

### Patch Changes

- Updated dependencies

## 121.0.0

### Major Changes

- [`b67c7dccca994`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b67c7dccca994) -
  Clean up experiment `fix_free_gen_prompt_bar_position`

### Minor Changes

- [`898ff90892bee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/898ff90892bee) -
  Clean up experiment `platform_editor_ai_loading_responsive_width`

### Patch Changes

- Updated dependencies

## 120.2.0

### Minor Changes

- [`bbf34983a5daf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbf34983a5daf) -
  Add an opt-in `--ak-editor-extension-block-spacing` CSS custom property hook that controls the
  vertical margin between editor block elements (paragraphs, lists, panels, code blocks,
  blockquotes, smart cards and extension wrappers).

  `@atlaskit/editor-common` declares and exports `EXTENSION_BLOCK_SPACING_VAR` from the
  `@atlaskit/editor-common/extensibility` entry point. When the new
  `platform_editor_extension_block_spacing` editor experiment is enabled, the block-margin rules in
  `@atlaskit/editor-core` (both the Compiled and Emotion `EditorContentContainer` paths) and the
  extension wrappers in `editor-common` read from this variable, falling back to their original
  values (e.g. `var(--ak-editor-extension-block-spacing, 0.75rem)`).

  The change is gated behind the experiment so it can be disabled centrally and its SSR/layout
  performance impact tracked. When the experiment is off — the default for every consumer — the
  original margin values are used and there is no visual change.

### Patch Changes

- Updated dependencies

## 120.1.1

### Patch Changes

- [`ec37e1d233675`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec37e1d233675) -
  [EDITOR-5943] Remove flag platform_editor_diff_plugin_extended override for VR tests
- Updated dependencies

## 120.1.0

### Minor Changes

- [`6a73f3cc58350`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a73f3cc58350) -
  Hide block template action for agent-managed blocks behind the agent-managed block template
  experiment.

## 120.0.0

### Major Changes

- [`5ca7a33774e69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ca7a33774e69) -
  Clean up experiment `platform_editor_ai_rename_add_polish`. Removes the now-unused
  `addPolishTitle` AI config item message and the redundant title override in the paste menu.

### Minor Changes

- [`c37e285a66ad2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c37e285a66ad2) -
  [ux] batch migrate from a11y feature gates to experiment

## 119.3.0

### Minor Changes

- [`67aed651369bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67aed651369bd) -
  [ux] Fixes an issue where editorContext was coming from underlying page, rather than open
  stagingarea

## 119.2.0

### Minor Changes

- [`cdddb84518902`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdddb84518902) -
  Add a "Create an emoji with Rovo" section to the emoji picker's "Add your own emoji" flow, behind
  the `confluence_ai_generated_emojis` experiment.

  When enabled (and a page `contentId` is supplied), a description input + generate button appear
  above the Emoji name field. Generating produces an emoji-style image via the Confluence header
  image backend (Gemini 2.5 Flash Image, 1:1 aspect ratio). The generated image flows into the
  existing upload form — reusing the same preview, Emoji name field (auto-populated with a slugified
  shortname) and "Add emoji" button — and is uploaded through the existing `SiteEmojiResource` path.
  - New optional `EmojiPicker` `contentId` prop threads the current page content id down to enable
    the AI section.
  - New analytics events for AI emoji generation (started/completed/failed).
  - Register the `confluence_ai_generated_emojis` experiment in `@atlaskit/tmp-editor-statsig` so it
    can be checked via `expValEquals`.

  When the experiment is off (or no `contentId` is supplied), only the existing manual upload flow
  is shown.

## 119.1.0

### Minor Changes

- [`e8a2ffea2c9eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8a2ffea2c9eb) -
  [ux] Paste actions popup no longer appears for link-only pastes.

## 119.0.0

### Major Changes

- [`a16b0166df4c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16b0166df4c4) -
  [ux] Clean up confluence_fe_cwr_outcome_picker_prompt_autoselect, set to true

## 118.0.0

### Major Changes

- [`46ee61dd53e91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46ee61dd53e91) -
  Remove stale experiment confluence_compact_text_format (FFCLEANUP-85812): inline final values
  (flag enabled), simplify conditions, remove experiment config entries.

## 117.0.0

### Major Changes

- [`6e2538f8383a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e2538f8383a1) -
  Clean up experiment `platform_editor_spotlight_migration`. The floating toolbar button is no
  longer wrapped in the now-removed `SpotlightPulse` onboarding effect; the orphaned internal
  `Pulse` component (the last `@atlaskit/onboarding` usage in editor-common) has been removed.

## 116.0.0

### Major Changes

- [`2e62212873ddd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e62212873ddd) -
  Clean up experiment `platform_editor_macro_placeholder_array_guard`

## 115.1.0

### Minor Changes

- [`2c2c8bf9e0f13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c2c8bf9e0f13) -
  [EDITOR-7929] move the colors schema change behind a different experiment that can be rolled out
  for graceful rendering
- [`0219070f68f42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0219070f68f42) -
  migrate from a11y feature gates to experiment

## 115.0.0

### Major Changes

- [`2df690b75a773`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2df690b75a773) -
  Cleanup experiment `confluence_toc_nav_a11y`. Renderer headings now always set `tabIndex={-1}` for
  table-of-contents keyboard focus accessibility, and the experiment definition has been removed
  from the editor statsig config.

## 114.6.0

### Minor Changes

- [`283c55290e6cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/283c55290e6cc) -
  Preserve visual selection after applying text color or highlight

## 114.5.0

### Minor Changes

- [`e27cc2a34b7c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e27cc2a34b7c7) -
  Update the editor plus menu virtualized list accessible label under the
  `platform_editor_plus_menu_aria_label` experiment.
- [`0096393101f67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0096393101f67) -
  EDITOR-7831: Register dynamic granular diffs gate

### Patch Changes

- Updated dependencies

## 114.4.0

### Minor Changes

- [`8465ec8b9145c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8465ec8b9145c) -
  Fix decorative AI toolbar menu icons being announced by screen readers

## 114.3.0

### Minor Changes

- [`5d42cea730a1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d42cea730a1b) -
  [ENGHEALTH-53346] Gate the inline extension width-context memoization fix behind a Jira
  experiment.

## 114.2.0

### Minor Changes

- [`0c3036cbf6b5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c3036cbf6b5c) -
  Add gated Rovo actions footer experiment for eligible resolved 3P Smart Link embeds in Confluence.

## 114.1.0

### Minor Changes

- [`dec1185b3c97a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dec1185b3c97a) -
  Remove the archived Confluence preview panels experiment key from the editor experiment
  configuration.

## 114.0.0

### Major Changes

- [`a8c135d0b7bfb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8c135d0b7bfb) -
  Cleanup experiment `confluence_load_editor_title_on_transition`. The placeholder loading spinner
  and the collab-not-ready placeholder skip during transitions are now always enabled, and the
  experiment definition has been removed from the editor statsig config.

## 113.0.0

### Major Changes

- [`0aced23fb1739`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0aced23fb1739) -
  Clean up experiment platform_editor_fix_selection_wrapped_media_embed

## 112.0.0

### Major Changes

- [`8465eeaf9cc9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8465eeaf9cc9f) -
  Clean up experiment `platform_editor_user_preference_override`
- [`9c64d42d5b44e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c64d42d5b44e) -
  NAVX-5237 Cleaning up and shipping the block card post-auth 3P experiment for Confluence in
  platform

## 111.1.0

### Minor Changes

- [`b48ea9bf2eb3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b48ea9bf2eb3b) -
  [ux] Add the advanced header image generation experiment and send its enabled value with header
  image generation requests.

## 111.0.0

### Major Changes

- [`3378314fe2ec1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3378314fe2ec1) -
  Clean up experiment `platform_editor_chromeless_expand_fix`

### Minor Changes

- [`9d2c2c1c016bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d2c2c1c016bd) -
  [ux] Server-side render the editor toolbar (FullPageToolbarNext) with toolbar items enabled (not
  hidden/disabled), so the toolbar is visible and interactive-looking on first paint — before
  EditorView or collab edit is initialized. Clicks before editor is ready are noops.

## 110.1.0

### Minor Changes

- [`784845abac918`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/784845abac918) -
  [ux] Add parentProduct=rovo to edit-smart-create iframe URL, which tells Confluence's SSR CSP
  middleware to look up the rovo entry in the Shipyard config and include the parent product's
  domain in the frame-ancestors directive

## 110.0.0

### Major Changes

- [`c664929c3f15d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c664929c3f15d) -
  Clean up experiment `platform_editor_clean_up_widget_mark_logic`
- [`6ad6ef706e851`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ad6ef706e851) -
  Clean up experiment `platform_editor_table_update_table_ref`
- [`bc1c44cb9a43c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc1c44cb9a43c) -
  Clean up `aifc_space_typesettings` experiment

### Patch Changes

- Updated dependencies

## 109.3.0

### Minor Changes

- [`2c36f79c27482`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c36f79c27482) -
  Add dynamicConfigBooleanValue helper and route free-text remix whiteboard-create/update actions
  (isRemixGenerated=true, no dynamicUiSubtype) to the full AIFC staging modal instead of inserting a
  URL into the page. Guarded by killswitch dynamic config
  platform_editor_ai_remix_whiteboard_to_aifc.
- [`e108322f4ea71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e108322f4ea71) -
  Add emoji tooltip on hover using VanillaTooltip behind platform_editor_emoji_hover_show_tooltip
  experiment
- [`949347e49035b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/949347e49035b) -
  [ux] [EDITOR-7471] Remove the left-hand resizer handle from nodes using breakout mark for
  resizing.

## 109.2.0

### Minor Changes

- [`05b9f7b19ddba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05b9f7b19ddba) -
  Use the platform_use_unicode_emojis experiment for native Unicode emoji rendering.

## 109.1.0

### Minor Changes

- [`7754772ebfa47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7754772ebfa47) -
  Add remix_iw_block_menu_table_calc_fix experiment
- [`9a7ca4cefe634`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a7ca4cefe634) -
  Use the platform_use_unicode_emojis experiment for native Unicode emoji rendering.
- [`e850980f5a66f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e850980f5a66f) -
  [EDITOR-6790] Block-controls drag-handle wrapper's background is removed and instead set
  on`::before` on `.pm-table-container.pm-table-sticky` to keep masking the row insert dots when
  legacy sticky header is activated while also not overlapping the column insert button.

## 109.0.0

### Major Changes

- [`49f682f5edc7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49f682f5edc7b) -
  Clean up experiment `cc_editor_ttvc_media_hold_fix`

### Minor Changes

- [`c3f49a97737db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3f49a97737db) -
  Generate localIds for nodes inserted when a template replaces the whole document (e.g. applying a
  template to a blank page), gated behind the experiment `platform_editor_ai_template_localids`.

  Such replacements are delivered by NCS as a remote `OverrideDocumentStep`, which has no `slice`
  and so was skipped by the localId plugin's slice-based scan. When the experiment is enabled,
  remote transactions containing an `OverrideDocumentStep` are now processed so the freshly inserted
  template nodes receive localIds. Ordinary remote collaborator edits remain skipped, and nodes that
  already have a localId are never overwritten.

## 108.4.0

### Minor Changes

- [`298f9a506cb5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/298f9a506cb5f) -
  [EDITOR-6790] Allow inserting a column to the left of the first column, behind the
  platform_editor_table_col_insert experiment

## 108.3.0

### Minor Changes

- [`ccf2e0f0ba838`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ccf2e0f0ba838) -
  [CCI-17112] Route Heading Autocomplete via cc-smarts behind SPRT.

  `callHeadingAutocompleteApi` now branches on the editor experiment
  `cc_smarts_heading_autocomplete_migration` (param `useCcSmarts`):
  - **Control arm (default):** `/gateway/api/assist/api/ai/v2/ai-feature/heading-autocomplete`
    (conversational-ai-platform — current source of truth, unchanged behaviour).
  - **Test arm:** `/gateway/api/ai/v2/ai-feature/heading-autocomplete` (cc-smarts — new home,
    reached via the `cc-smarts-ai-feature` stargate wildcard route).

  Wire shape is byte-for-byte identical between the two backends; only the URL path changes. Mirrors
  the `cc_smarts_comment_summary_followups_migration` pattern (AFM PR-388153). With the experiment
  at 0%, this is a no-op behaviour change in production.

  Adds a `try`/`catch` around `expValEquals` so the API fails closed to the convo-ai control arm on
  Statsig read errors (per the convo-ai → cc-smarts migration skill guardrail).

  Registers the new boolean experiment in `@atlaskit/tmp-editor-statsig/experiments-config`.

  Tests live in the sibling `@af/editor-plugin-ai-autocomplete-tests` package per AFM ratcheting
  rule "No tests in Editor plugin packages"; `heading-autocomplete-api-mock.ts` globs both the
  convo-ai (`/gateway/api/assist/...`) and cc-smarts URLs.

- [`19773530cd51c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19773530cd51c) -
  Add fallbackMediaNameFetcher support to MediaCard (FileCard) and MediaViewer (header display),
  gated behind the platform_editor_media_name_fallback_viewer_card experiment

## 108.2.0

### Minor Changes

- [`91fb45b6e63f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91fb45b6e63f3) -
  Add gated inline Smart Link icon extraction through link-extractors

## 108.1.0

### Minor Changes

- [`85df613a5b213`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85df613a5b213) -
  Add a ghost-icon UI-tweaks experiment gating ghost-icon inner opacity (0.5) and an updated
  connect-apps tooltip in the Rovo chat sources pill

## 108.0.0

### Major Changes

- [`302b888acacab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/302b888acacab) -
  cleanup platform_editor_inline_media_copy_paste_fix feature flag

## 107.1.0

### Minor Changes

- [`7af62a3047331`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7af62a3047331) -
  Make closed Expand macro content searchable by browser find (Ctrl+F) via
  platform_editor_close_expand_find experiment

## 107.0.0

### Major Changes

- [`bafa7b1c23370`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bafa7b1c23370) -
  Clean up experiment `platform_editor_fix_editor_unhandled_type_errors`
- [`b9d4a2139fad1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9d4a2139fad1) -
  Clean up experiment `platform_editor_renderer_error_boundary_stable_key`
- [`186a5bca426ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/186a5bca426ff) -
  Clean up experiment `platform_editor_emojis_in_renderer_smart_links`
- [`111a9ff8e3e9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/111a9ff8e3e9c) -
  cleanup fg platform_editor_ai_escape_early_for_unhealthy_node

## 106.0.0

### Major Changes

- [`3c78f7149e895`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c78f7149e895) -
  Clean up experiment `cc_integrations_editor_open_link_click_analytics`.

## 105.0.0

### Major Changes

- [`019b38e3cf00a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/019b38e3cf00a) -
  Clean up experiment `platform_editor_disable_lcm_copy_button`
- [`82b4d7793fb01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82b4d7793fb01) -
  Clean up experiment `platform_editor_preserve_node_identity`
- [`11006329a22d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11006329a22d1) -
  Clean up experiment `platform_editor_lovability_distribute_column_fix`
- [`bf2fd74fd1221`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf2fd74fd1221) -
  Cleanup platform_editor_toolbar_split_button_ui
- [`5331d96345ae9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5331d96345ae9) -
  Clean up stale experiment platform_editor_insert_location_check

### Minor Changes

- [`12f4372b86b8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12f4372b86b8d) -
  Add `platform_editor_menu_radius_update` experiment that bumps the editor menu surface border
  radius from `radius.small` (4px) to `radius.large` (8px). The block menu and paste actions menu
  now consume the shared `ToolbarMenuContainer` surface rather than rolling their own, so they
  inherit the gated radius along with `ToolbarMenuContainer`'s existing consumers (table and layout
  menus).

## 104.0.0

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

- [`458ee17c2c8ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/458ee17c2c8ee) -
  Register layout column vertical alignment rendering experiment and gate renderer layout column
  vertical alignment styles behind it

### Patch Changes

- [`2f16223a8aa3a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f16223a8aa3a) -
  Extend the right-side Remix button hover zone into the empty right margin beside a block, with a
  reserved gap for the Rovo button on the far right.
- Updated dependencies

## 103.0.1

### Patch Changes

- [`5c8e58785d629`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c8e58785d629) -
  Add the `cwr-reduce-prompt-suggestion-max-chars` experiment which lowers the CWR prompt
  autocomplete suggestion character limit from 80 to 40. When enabled, suggestions stop being
  requested once the prompt exceeds 40 characters. Default behaviour is unchanged.

## 103.0.0

### Major Changes

- [`d6c0ba39b44b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6c0ba39b44b2) -
  Clean up experiment `platform_editor_outdated_browser_update`
- [`18c3f1c09a80c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18c3f1c09a80c) -
  Clean up experiment `platform_editor_rovo_inline_chat_aria_label`

## 102.0.0

### Major Changes

- [`db6cfe6d842ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db6cfe6d842ac) -
  Cleaned up stale experiment platform_editor_fix_media_picker_hidden. Removed experiment gating in
  MediaButton, keeping the shipped (true) code path. Removed experiment type definition and config
  entry.
- [`258fd5f8909fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/258fd5f8909fd) -
  Cleaning up and abandoning the block card post-auth 3P experiment for Jira

### Minor Changes

- [`4d71a7433de62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d71a7433de62) -
  Use Teamoji default reaction IDs behind the emoji picker refresh experiment.

## 101.0.0

### Major Changes

- [`01c0f76dfce1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01c0f76dfce1e) -
  Cleanup experiment `platform_editor_media_vc_fixes_patch1`.

### Patch Changes

- Updated dependencies

## 100.0.0

### Major Changes

- [`643d0f8f77dff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/643d0f8f77dff) -
  Clean up stale experiment platform_editor_pasting_text_in_panel (FFCLEANUP-104459)
- [`c70fd1e57edcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c70fd1e57edcf) -
  Cleaned up stale feature flag `platform_editor_lovability_select_all_shortcut`

## 99.1.0

### Minor Changes

- [`36d8b2815146e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36d8b2815146e) -
  Localize personalized prompt tile footer labels.

## 99.0.0

### Major Changes

- [`7f8f275864fb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f8f275864fb6) -
  Cleanup experiment `platform_editor_analyse_table_with_merged_cells`.

### Minor Changes

- [`62bea93a6f5eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62bea93a6f5eb) -
  Add the `platform_editor_external_embed_grid_fix` experiment and use it to align editor grid
  guidelines to the editor viewport while resizing external embeds.

## 98.0.0

### Major Changes

- [`f89de6a3f94b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f89de6a3f94b5) -
  Clean up stale experiment editor_a11y_decision_aria_label. Decision items now always render
  dynamic aria-labels based on empty/filled state.

### Minor Changes

- [`1d7eb738bd45c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d7eb738bd45c) -
  Cleaned up stale experiment platform_editor_table_sticky_header_patch_11

## 97.0.0

### Major Changes

- [`390501e03bc0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/390501e03bc0a) -
  Cleanup experiment `platform_editor_fix_comment_border` (shipped with isEnabled=true). Removed
  experiment guards and config entries.

### Minor Changes

- [`6e5305ed556df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e5305ed556df) -
  revert removal of FG platform_editor_remove_important_in_render_ext

## 96.0.0

### Major Changes

- [`c6797e45d5bae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6797e45d5bae) -
  Cleaned up stale experiment platform_editor_user_highlight_contrast. Merged userHighlightTextColor
  styles into userHighlightBackgroundColor and removed experiment configuration.

### Patch Changes

- Updated dependencies

## 95.0.0

### Major Changes

- [`086ba910930e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/086ba910930e9) -
  FFCLEANUP-96543 - cleanup fg platform_editor_remove_important_in_render_ext

## 94.0.0

### Major Changes

- [`809a7bb620a33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/809a7bb620a33) -
  [ux] Cleanup feature gate `cc_editor_hover_link_overlay_css_fix`. The hover link overlay overflow
  handling is now always active, so labels reset on hover and hide when the button would overflow
  its container.

### Patch Changes

- Updated dependencies

## 93.0.1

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

## 93.0.0

### Major Changes

- [`676198a68986c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/676198a68986c) -
  Cleanup feature gate `platform_editor_prosemirror_rendered_data`. The ProseMirror rendered
  analytics event now always includes page-load metadata, timing values, extension keys, and the UFO
  interaction ID.

### Minor Changes

- [`ebd3c5d7d340a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebd3c5d7d340a) -
  Gate single-link paste display menu behind confluence_editor_paste_3p_link_actions_menu feature
  flag

## 92.0.0

### Major Changes

- [`2b3602c6e9f97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b3602c6e9f97) -
  Clean up feature flag 'platform_safari_cursor_typeahead_fix'

### Patch Changes

- Updated dependencies

## 91.0.0

### Major Changes

- [`f7faa21a01fc7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7faa21a01fc7) -
  Cleanup stale feature gates and experiments now that they have shipped. The following
  gates/experiments have been removed and their enabled paths kept as the permanent behaviour:
  platform_editor_fix_scrolling_popup_position, platform_editor_table_resize_chromeless,
  platform_editor_chromeless_akeditor_class, create_work_item_modernization_exp.

### Minor Changes

- [`dbe0d03cebcd7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbe0d03cebcd7) -
  Added fix_copy_paste_external_media_renderer_to_editor experiment

## 90.3.0

### Minor Changes

- [`55c06e0ce9944`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55c06e0ce9944) -
  [ux] experiment cleanup on fg_cleanup_platform_rovo_inline_chat_missing_analytics_fix
- [`dc18b82540c1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc18b82540c1e) -
  [EDITOR-7606](https://hello.jira.atlassian.cloud/browse/EDITOR-7606) - fix SSR streaming tables
  borders by adopting changes from `platform_editor_vc90_transition_table_border` experiment

## 90.2.0

### Minor Changes

- [`ec2c29c3c63b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec2c29c3c63b3) -
  [ux] Reaction button a11y fixes
- [`98bc3bac22bb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98bc3bac22bb2) -
  Add platform_editor_blocks editor experiment that routes to platform_editor_blocks_conf on
  Confluence and platform_editor_blocks_jira on Jira; migrate internal callsites of the old
  per-product Blocks experiments to the unified key

### Patch Changes

- Updated dependencies

## 90.1.0

### Minor Changes

- [`1f87c5cc71aa3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f87c5cc71aa3) -
  Improve reliability of editor controls positioning by using ProseMirror node decorations to apply
  CSS anchor-name, replacing fragile CSS adjacency selectors. Gated behind
  platform_editor_controls_reliable_anchor experiment.

## 90.0.0

### Major Changes

- [`54136b334c25a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54136b334c25a) -
  Clean up experiment cc_editor_ttvc_release_bundle_one

## 89.4.0

### Minor Changes

- [`aaf0bc9f036a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aaf0bc9f036a7) -
  [ux] Experiment change, update priority of link quick insert item

## 89.3.0

### Minor Changes

- [`45b3cdde79f3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45b3cdde79f3f) -
  added exp entry

## 89.2.0

### Minor Changes

- [`a826d67f22cc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a826d67f22cc9) -
  Replace the legacy circular spinner in `CardView` and `CardLoading` with a bottom-aligned grey
  loading bar when `cc-maui-ai-edit-loading-experiment.isEnabled` is on. The bar is 6px to match the
  native-embed loading bar, and the media card loading/placeholder background now uses
  `elevation.surface.sunken`. Registers `cc-maui-ai-edit-loading-experiment` in
  `@atlaskit/tmp-editor-statsig`.

  Round the ends (pill radius) of the MAUI loading bars so the media-card loading bar, native-embed
  loading bar, and AI generating overlay bars are visually consistent.

  The loading bar now holds a named UFO interaction while shown (matching the spinner's
  `interactionName`) so media loading stays attributed in performance metrics.

## 89.1.1

### Patch Changes

- [`4b9e6f370d855`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b9e6f370d855) -
  Remove feature flag and experiment

## 89.1.0

### Minor Changes

- [`0f434033d49b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f434033d49b4) -
  Add remix, remix_edit, and inline_edit experience values to creation context payloads so frontend
  requests can be logged and routed by experience.

## 89.0.0

### Major Changes

- [`3e2877f105afc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e2877f105afc) -
  Remove code block auto-detection experiment from editor statsig catalog.

### Minor Changes

- [`be7cb592d8951`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be7cb592d8951) -
  NAVX-5108 Implementing UI for new inline tailored rovo cta

## 88.5.0

### Minor Changes

- [`e52fe1a335508`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e52fe1a335508) -
  [ux] Fixed evaluating experiment as FG instead of experiment

## 88.4.0

### Minor Changes

- [`f53b4391ccd54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f53b4391ccd54) -
  Fix table menu popup placement near viewport edges

  Add new editor experiment platform_editor_table_close_cell_menu_on_move_exp to fix legacy menu
  staying open when changing cells.

## 88.3.0

### Minor Changes

- [`8bf2ab100a93d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bf2ab100a93d) -
  Add col to layout keywords
- [`f7fc6c3bcc4e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7fc6c3bcc4e3) -
  [ux] EDITOR-7242 add paste logic to support table in panel nesting

## 88.2.0

### Minor Changes

- [`64a45bf9306e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64a45bf9306e9) -
  [ux] [EDITOR-7024] update the ADF schema behind platform_editor_lovability_text_bg_color
  experiment such that textColor and backgroundColor can coexist
- [`8cb3cdbbc5467`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8cb3cdbbc5467) -
  Fix TypeError in getExtensionLozengeData when macroMetadata.placeholder is not an array

## 88.1.1

### Patch Changes

- [`651a44bb98f89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/651a44bb98f89) -
  Register `confluence_3p_in_cwr_ghost_icons` experiment for use by the `GhostIconWave` primitive.

## 88.1.0

### Minor Changes

- [`d094dc6670513`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d094dc6670513) -
  [CCI-16870] feat(aifc): spike Post Stream Review toolbar for the New AIFC Editor Experience. Adds
  the new `platform_editor_ai_new_aifc_editor_experience` umbrella gate (renamed from
  `confluence_editor_ai_full_page_staging`) and ships the in-editor Post Stream Review toolbar that
  auto-opens after an AI streaming session ends, with undo / redo / view-changes / segment
  navigation / Ask Rovo / feedback controls. The Take to Staging button is rendered but disabled in
  this spike — full staging-area wiring lands in a follow-up PR (CCI-15904).

## 88.0.0

### Major Changes

- [`02129881d539f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02129881d539f) -
  FFCLEANUP-112479: Cleanup stale platform_editor_disable_last_node_para flag

## 87.0.0

### Major Changes

- [`fae885a16a206`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fae885a16a206) -
  FFCLEANUP-97994 clean up experiment platform_editor_fix_table_row_drag_drop_target

### Minor Changes

- [`52a08b0d14e39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52a08b0d14e39) -
  Add code block language auto-detection experiment

## 86.1.0

### Minor Changes

- [`94ca4284e9ee1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ca4284e9ee1) -
  Adds gated post-auth Rovo Chat onboarding for Google Drive SmartLinks. After a successful GDrive
  SmartLink auth, eligible treatment users see Rovo Chat open as a mini-modal with the authenticated
  GDrive URL provided as context and no prompt auto-sent.

## 86.0.0

### Major Changes

- [`d2be5b45b39b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2be5b45b39b0) -
  Add Smart Link-aware paste actions for the paste actions menu V2 experiment.

## 85.0.0

### Major Changes

- [`b0378b1a1762f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0378b1a1762f) -
  Cleanup platform_sl_fix_cache_unresolved

## 84.4.0

### Minor Changes

- [`0ded3f82666cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ded3f82666cb) -
  Remove platform_editor_ai_disable_bridge_without_ai experiment gate. The bridge now always
  requires aiExperience and aiStreamingOrchestrator to be present before initializing.

## 84.3.2

### Patch Changes

- [`cf6977530a136`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf6977530a136) -
  Support fullwidth slash ／ (U+FF0F) as a quick insert trigger for Japanese/CJK keyboard users.
  Japanese keyboards produce the fullwidth slash when pressing the / key, which previously did not
  open the quick insert menu. The fix adds a `customRegex` to the quick-insert typeahead handler
  that matches both ASCII slash `/` and fullwidth slash `／`, and extends the trigger cleanup logic
  in `openTypeAheadAtCursor` to handle `customRegex` alternatives.

## 84.3.1

### Patch Changes

- [`60d28e13ab1a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60d28e13ab1a3) -
  [ux] Position free generation prompt bar to its relative position when the maui app is side a
  layout behind an experiment

## 84.3.0

### Minor Changes

- [`835c3e861c94e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/835c3e861c94e) -
  Add gated Smart Link Rovo prompt helpers
- [`a664c439e70be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a664c439e70be) -
  [ux] Added experiment to add remix button in place of improve formatting button

## 84.2.0

### Minor Changes

- [`31f3e12a73d86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31f3e12a73d86) -
  [ux] Fix a11y issue by preventing tab focus in editor insert dropdown list so only arrow key
  selection is available within the inside list. Tab selection is reserved for moving between the
  inside list and exterior components such as search and view more. Gated behind
  platform_editor_fix_a11y_tab_focus_insertion_menu.

### Patch Changes

- Updated dependencies

## 84.1.0

### Minor Changes

- [`f8a73491895c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8a73491895c4) -
  Export Smart Link summarize action helpers for caller-owned UI.

## 84.0.0

### Major Changes

- [`5e34be0ba10b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e34be0ba10b6) -
  Cleanup show diff experiments

## 83.1.0

### Minor Changes

- [`96b390b511102`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96b390b511102) -
  Add the `platform_editor_per_plugin_error_boundary` experiment and use it to isolate editor
  PluginSlot failures to the failing plugin.

### Patch Changes

- Updated dependencies

## 83.0.0

### Major Changes

- [`dbe895a6ef5a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbe895a6ef5a2) -
  Remove platform_editor_paste_actions_menu_v2_boolean, we will instead use
  `['hasAltAiActions', 'hasSpellingAndGrammar'].includes(expValNoExposure('platform_editor_paste_actions_menu_v2', 'variant', 'control'))`
  to check if experiments are not in control

### Patch Changes

- Updated dependencies

## 82.5.0

### Minor Changes

- [`bc59bccc2fc5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc59bccc2fc5c) -
  Reorder advanced layout quick insert suggestions

## 82.4.0

### Minor Changes

- [`41962dd9dccb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41962dd9dccb2) -
  NO-ISSUE: adds a default toolbar state so we can render the toolbar on initial load without
  relying on editor state

## 82.3.0

### Minor Changes

- [`8aa63d737699c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8aa63d737699c) -
  Hide create with rovo content type picker pills for site disabled content types
- [`ab6159c301de9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab6159c301de9) -
  [ux] Change the fail safe for when typeSettings failed to return for whatever reason to be only
  allow the AIFC finalized flow to create pages

  Add the `aifc_space_typesettings` experiment to the typed tmp editor Statsig config.

### Patch Changes

- Updated dependencies

## 82.2.0

### Minor Changes

- [`b284d7fc05568`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b284d7fc05568) -
  Fix tableCell/tableHeader nodes in middle rows of newly-inserted tables missing localId. The
  localId plugin's appendTransaction was keyed by PMNode identity, which incorrectly overwrote
  positions when the same node reference legitimately occupied multiple document positions (as
  createTable from prosemirror-utils does by reusing cell node objects across non-header rows). The
  plugin now tracks all positions per node identity and assigns a unique localId per position. Gated
  behind the `platform_editor_ai_tablecell_localids` experiment.

## 82.1.0

### Minor Changes

- [`e481e48b7f35f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e481e48b7f35f) -
  Cleaned up platform_editor_ai_aifc_listitem_indentation_fix experiment.

### Patch Changes

- Updated dependencies

## 82.0.0

### Major Changes

- [`79c9ce8cbf593`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79c9ce8cbf593) -
  FFCLEANUP-84819 - Clean up platform_editor_localid_ime_composition_fix

## 81.3.0

### Minor Changes

- [`2f3106da1d9cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f3106da1d9cb) -
  [EDITOR-7190] added experiment gate for adding improve formatting in pinned toolbar experiment

### Patch Changes

- Updated dependencies

## 81.2.0

### Minor Changes

- [`4f2e912c65ae3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f2e912c65ae3) -
  Gate table-in-panel ADF validation behind experiment (EDITOR-7168)

## 81.1.0

### Minor Changes

- [`46f34d2400d1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46f34d2400d1c) -
  Fixes malfunctioning sticky header when header columns are merged so that headers don't
  stack/overlap.

### Patch Changes

- Updated dependencies

## 81.0.0

### Major Changes

- [`c61ad86da2b49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c61ad86da2b49) -
  Clean up `platform_editor_remove_grid_init_reflow` experiment.
  - Remove `expValEquals` gate check from `ContentComponent` in `editor-plugin-grid`, keeping the
    treatment branch (`isEnabled=true`) logic permanently
  - Remove unused `expValEquals` import from `gridPlugin.tsx`
  - Remove `platform_editor_remove_grid_init_reflow` type definition and config entries from
    `tmp-editor-statsig` experiments-config

## 80.3.0

### Minor Changes

- [`82ba5b494e83b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82ba5b494e83b) -
  add experiment for compiled css migration of editor-core except EditorContentContainer

## 80.2.0

### Minor Changes

- [`38ea17de1355a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38ea17de1355a) -
  Track middle- and right-clicks on third-party Smart Links rendered by `HyperlinkResolver`. Adds
  optional `isAuxClick` / `isContextMenu` attributes to the `smartlinkClickAnalyticsWorkflows`
  event, gated by the `linking_platform_track_non_primary_3p_clicks` experiment.

## 80.1.0

### Minor Changes

- [`8a9f26c6c71bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a9f26c6c71bc) -
  [ux] Improve diff logic for some nodes and edge cases where marks are causing the diff to fail

## 80.0.0

### Major Changes

- [`2f70251ed8022`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f70251ed8022) -
  Clean up experiment platform_editor_experience_tracking

### Minor Changes

- [`6403e27aa3327`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6403e27aa3327) -
  Add the experimental table row menu structure, keyboard shortcut hints, and shared table menu
  items. Expose table row menu icons through editor-toolbar. Ensure the UI control registry is
  available before table row menu items are registered.

## 79.0.0

### Major Changes

- [`14b617e1204ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14b617e1204ad) -
  Cleanup confluence_frontend_fix_date_hydration_error experiment

## 78.0.0

### Major Changes

- [`8db6f0336d199`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8db6f0336d199) -
  Cleans up experiment platform_editor_toolbar_two_stage_hydration

## 77.4.0

### Minor Changes

- [`b9a063b24f6ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9a063b24f6ff) -
  feat(aifc-editor): add replaceDoc streaming tool call gated on platform_editor_ai_replace_doc
  experiment [CCI-15904]

  fix(aifc-editor): empty replaceDoc value now correctly clears the editor document instead of being
  silently discarded. Root cause: PartialStreamParser emits no StreamAction for empty "value"
  strings (valueEnd.partial.length is 0), so ToolCallProcessor.finish() was calling finishAction
  without any prior streamValue call, leaving the orchestrator with no ADF to apply. Fix: (1)
  ToolCallProcessor.finish() now calls streamValue('') before finishAction for replaceDoc with no
  accumulated content; (2) StreamCommandQueue.hasChangedDocument() bypasses the latestDoc.doc guard
  for replaceDoc; (3) both stream and finalStream paths supply an empty-paragraph ADF fallback when
  adfStreamer returns undefined [CCI-15904]

### Patch Changes

- Updated dependencies

## 77.3.0

### Minor Changes

- [`2023cac0fd36f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2023cac0fd36f) -
  Add column drag handle context menu placeholder, gated behind the
  platform_editor_layout_column_menu experiment flag.

## 77.2.0

### Minor Changes

- [`c8e93040b12a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8e93040b12a0) -
  Infrastructure for snap-to-row in database native embeds

## 77.1.0

### Minor Changes

- [`ba2fcee7745c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba2fcee7745c4) -
  [ux] Added a new configurable empty state hero config item for the jira editor-plugin-ai, which
  renders a 'Suggest a comment' AI hero button when the editor is empty. When the editor has
  content, it switches back to the default hero button. The changes are for the
  jira-smart-replies-v2 experiment.

## 77.0.0

### Major Changes

- [`7bfc7106b79c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bfc7106b79c7) -
  Clean up platform_editor_toolbar_aifc_use_editor_typography experiment.

## 76.0.0

### Major Changes

- [`bb725117587b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb725117587b6) -
  Clean up platform_editor_toolbar_delay_render_fix experiment.

### Minor Changes

- [`f8aee5a0e76d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8aee5a0e76d3) -
  NAVX-4523 NAVX-4519 Adds social proof experiment hook, TAP personalization service,
  SocialProofMessage component, and componentWithFG wiring for unauth 3P block cards. Registers
  social_proof_3p_unauth_block_exp in tmp-editor-statsig. Uses cache-first behavior for social proof
  data, the canonical site-level TAP trait, and avoids experiment exposure before cached provider
  data is available.

## 75.2.0

### Minor Changes

- [`5e3e8cbdce9a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e3e8cbdce9a2) -
  NAVX-4609 Adding platform_sl_3p_auth_rovo_block_card_jira and
  platform_sl_3p_auth_rovo_block_card_confluence to experiment config
- [`826bc966b7b64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/826bc966b7b64) -
  ED-6586: Lazy init sync block

## 75.1.0

### Minor Changes

- [`6d1f823ad030b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1f823ad030b) -
  Introduce HTML+ to ADF conversion in HtmlChunkStrategy

## 75.0.0

### Major Changes

- [`54ae29f5b3a2c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54ae29f5b3a2c) -
  Clean up feature gate platform_editor_primary_toolbar_early_exit - promote early exit behaviour
  for empty primary toolbar as default

## 74.12.0

### Minor Changes

- [`7ff5ab02ad66b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ff5ab02ad66b) -
  Add platform_sl_3p_preauth_social_proof_inline_cta experiment

## 74.11.0

### Minor Changes

- [`976ecba9e36d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/976ecba9e36d7) -
  ff cleanup: ccpi_fix_broken_uploaded_img

## 74.10.0

### Minor Changes

- [`76dff28130c6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76dff28130c6a) -
  Add replace-media button to media plugin

## 74.9.0

### Minor Changes

- [`29bea960652a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29bea960652a0) -
  Allow product keys for cc-maui-exp
- [`902c2a2a06799`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/902c2a2a06799) -
  [ux] Fix confusing tooltip on Comment toolbar when offline

## 74.8.0

### Minor Changes

- [`429ab0e83dda1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/429ab0e83dda1) -
  [NO-ISSUE] Add platform_editor_paste_actions_menu_v2 as experiment
- [`20c2faf5c3ca8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20c2faf5c3ca8) -
  CONFCLOUD-84107 add override for user preference

## 74.7.0

### Minor Changes

- [`fbd4e856632eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fbd4e856632eb) -
  migrate few styles in EditorContentContainer from emotion to compiled
- [`2fb1c8a74a856`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fb1c8a74a856) -
  ADF Change 101: Add wrap and hideLineNumbers attributes to codeBlock stage-0 variants

## 74.6.0

### Minor Changes

- [`2bc197b19a9da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bc197b19a9da) -
  [ux] Auto-finalize only when the default space supports the content type being created. When space
  does not support said content type, defaultSpaceOption will be { label: undefined, value:
  undefined }, so we explicitly check for its value before determining whether auto finalize should
  be allowed

## 74.5.0

### Minor Changes

- [`d5eb28ba8a0f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5eb28ba8a0f8) -
  EDITOR-6724: Fix object assignment issue in attrs comparison util to avoid attrs being dropped in
  ProseMirror when they're being compared.

## 74.4.0

### Minor Changes

- [`3d7541ec5f1e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d7541ec5f1e8) -
  [ux] [EDITOR-5936] centralise AI screen alignment and fix error screen width and centering in
  FloatingContainer behind platform_editor_ai_screen_layout_refactor

## 74.3.0

### Minor Changes

- [`266e293748871`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/266e293748871) -
  [ux] Adds AI image generation to premium macros Carousel, Cards, & Spotlight behind an experiment
  gate.

## 74.2.0

### Minor Changes

- [`e2a0403647315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2a0403647315) -
  [CCI-15883] Define normalized telemetry event contract and fire authoritative sessionOutcome
  analytics event once per Editor AI streaming session

## 74.1.0

### Minor Changes

- [`a759f33417d9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a759f33417d9b) -
  [PIRA-1311](https://opsj.atlassian.net/browse/PIRA-1311) - clean up platform_editor_media_vc_fixes
- [`2dd9adb1df970`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2dd9adb1df970) -
  [EDITOR-6722] added experiment gate for adding skills to insert/command menu experiment

## 74.0.0

### Major Changes

- [`ab837b5646256`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab837b5646256) -
  [ux] EDITOR-6274 Clean up platform_editor_element_drag_and_drop_multiselect

### Minor Changes

- [`1c1f0af056fcb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c1f0af056fcb) -
  migrate react components from emotion to compiled for link, panel and layoutColumn

### Patch Changes

- Updated dependencies

## 73.0.0

### Major Changes

- [`b3e797be9eed5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3e797be9eed5) -
  Clean up platform_editor_floating_toolbar_button_aria_label experiment.
  - Remove expValEquals gate in editor-plugin-floating-toolbar Toolbar.tsx, always pass
    ariaLabel={item?.ariaLabel}
  - Remove expValEquals gate in editor-plugin-ai floating-toolbar-button.tsx, always set ariaLabel
    to formatted message
  - Remove type definition and createBooleanExperiment config entry from tmp-editor-statsig
    experiments-config.ts

## 72.2.0

### Minor Changes

- [`e790234874a2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e790234874a2a) -
  [ux] The page selector dropdown in the "Create Confluence page comment" message action was not
  stretching to fill the available width. The fix wraps the ConfluencePageSelector in a
  MaybeContainer component that, when the platform_rovo_page_comment_selector_full_width experiment
  is enabled, applies flexGrow: 1 to the wrapper box — causing the selector to expand and fill the
  remaining horizontal space in its Inline container.
- [`7f1df88caac2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f1df88caac2a) -
  Add active cell highlight to table cells - highlights the current table cell when cursor is inside
  it

## 72.1.1

### Patch Changes

- [`387b9066cd2c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/387b9066cd2c2) -
  Update CWR modal illustration size behind cwr-modal-ui-refresh experiment

## 72.1.0

### Minor Changes

- [`fb1ec78192b09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb1ec78192b09) -
  Cleanup platform_editor_ai_update_actioned_event_timeout experiment - keep enabled path (30s
  actioned-event delay, no delayed 20s/30s events)

### Patch Changes

- Updated dependencies

## 72.0.0

### Major Changes

- [`d94df511393a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d94df511393a9) -
  Removing FG platform_editor_a11y_eslint_fix

### Patch Changes

- Updated dependencies

## 71.1.0

### Minor Changes

- [`251c0e140edf6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/251c0e140edf6) -
  [EDITOR-6540] AI-mate error screen dismissal incorrectly triggers discard confirmation, bug fix.

## 71.0.1

### Patch Changes

- [`0281a1c2161a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0281a1c2161a9) -
  [ux] cleanup platform_editor_table_remove_last_cell_decoration

## 71.0.0

### Major Changes

- [`c90e53d27bbe9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c90e53d27bbe9) -
  Re-use maui experiment for Jira

## 70.6.0

### Minor Changes

- [`f3300976cae54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3300976cae54) -
  Use markdown plus for FE parser in streaming path instead of the legacy markdown transformer

## 70.5.0

### Minor Changes

- [`bc415f8eb86a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc415f8eb86a9) -
  Add OR check with create_work_item_modernization_exp experiment to
  platform_editor_fix_scrolling_popup_position, platform_editor_table_resize_chromeless, and
  platform_editor_chromeless_akeditor_class usages

## 70.4.0

### Minor Changes

- [`aef936f5a23ea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aef936f5a23ea) -
  Rename the changeboard smart link drag-and-drop experiment from
  `cc_dnd_smart_link_changeboard_po_template` to `cc_dnd_smart_link_changeboard_platform_css` across
  the card plugin and editor statsig config.

## 70.3.0

### Minor Changes

- [`8ba7595a14e53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ba7595a14e53) -
  [ux] Opens iframe preview panel for smart links and related works links in new work item view for
  certain routes ( boards, backlog).

## 70.2.0

### Minor Changes

- [`1e1cd867149d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e1cd867149d8) -
  Add platform_sl_fix_cache_unresolved - cache Smart Link with resolved status, related to
  platform_editor_smartlink_local_cache
- [`f7254db909ac9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7254db909ac9) -
  Replace platform_editor_ai_chromeless_akeditor_class experiment with
  platform_editor_chromeless_akeditor_class feature gate

## 70.1.0

### Minor Changes

- [`aaa61a61efb94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aaa61a61efb94) -
  Add support for table resize in chromeless editor, behind platform_editor_table_resize_chromeless
  experiment

## 70.0.0

### Major Changes

- [`0224e77302a3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0224e77302a3e) -
  Replace cc-maui-experiment-phase-2 experiment checks with cc-maui-phase-2 feature gate checks for
  gating the Ask Rovo toolbar button, and remove the now-unused cc-maui-experiment-phase-2
  experiment definition.

## 69.0.0

### Major Changes

- [`d1bd1354e626f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1bd1354e626f) -
  Remove A/A for Create with Rovo via Slash Command experiment

## 68.1.0

### Minor Changes

- [`4b61b018db494`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b61b018db494) -
  [ux] Adds AI image generation to the editor by introducing a new plugin for image generation in
  the editor with the functionalities to create AI images with a prompt and style choice. The plugin
  is gated behind a feature experiment.

## 68.0.0

### Major Changes

- [`6655b2d3fda01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6655b2d3fda01) -
  NAVX-4681: Remove platform_sl_3p_unauth_paste_as_block_card experiment (winning:
  card_by_default_and_new_design), platform_sl_3p_unauth_paste_as_block_card_gate, and
  platform_sl_3p_unauth_experiment_gate feature flags

## 67.0.0

### Major Changes

- [`e6835136c4227`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6835136c4227) -
  [FFCLEANUP-98435] remove stale experiment `platform_editor_a11y_typeahead_tab_keypress`
- [`f7d7098ecbcbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7d7098ecbcbf) -
  Cleanup exp platform_editor_copy_paste_issue_fix

### Minor Changes

- [`245a43ebad095`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/245a43ebad095) -
  [EDITOR-4550] add new experiment to config

## 66.1.0

### Minor Changes

- [`019540f8c0a67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/019540f8c0a67) -
  Fix editor popup scroll parent detection for chromeless editor in modals.

  When the `platform_editor_fix_scrolling_popup_position` experiment is enabled, the Popup component
  now prefers an explicitly provided `scrollableElement` prop over the auto-detected DOM ancestor.
  This fixes popup positioning (code block language selector, table options, selection toolbar) in
  chromeless editors embedded within modals, where the scroll container uses `overflow: auto` and
  cannot be found by the existing `findOverflowScrollParent` utility.

  The pre-computed scroll parent is also threaded through to `calculateVerticalStickTop` and
  `calculateVerticalStickBottom` to avoid redundant DOM traversal and ensure position calculations
  use the same element as the scroll event listener.

## 66.0.0

### Major Changes

- [`f25ff7f70d948`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f25ff7f70d948) -
  FFCLEANUP-91667 Remove shipped limited-mode experiment from Statsig config; use fixed document
  thresholds in editor-common for limited-mode detection.

### Minor Changes

- [`344eb4664c404`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/344eb4664c404) -
  Add platform_editor_ai_chromeless_akEditor_class experiment config

## 65.0.0

### Major Changes

- [`e5cdd96dcf4f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5cdd96dcf4f9) -
  Clean up platform_editor_hydratable_ui experiment (shipped as enabled)

## 64.1.0

### Minor Changes

- [`64134fd6d8fee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64134fd6d8fee) -
  clean up platform_editor_block_control_optimise_render

## 64.0.0

### Major Changes

- [`79124c226e2f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79124c226e2f4) -
  NO-ISSUE Clean up platform_editor_ai_edit_unsupported_content

### Patch Changes

- Updated dependencies

## 63.0.0

### Major Changes

- [`acce33a5519e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acce33a5519e2) -
  Remove stale experiment `platform_editor_ai_quickstart_command` from experiments config and test
  overrides.

## 62.8.0

### Minor Changes

- [`b6bb07e5d72ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6bb07e5d72ac) -
  [ux] Fix for #hot-301450, add new media option for fallback media name fetcher to allow confluence
  to use the attachment service instead of the media service to get filenames. After DC -> Cloud
  migration filenames were not properly copied across to the media service causing inline media to
  show an error.

## 62.7.0

### Minor Changes

- [`3e5cf48f0f52f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e5cf48f0f52f) -
  Replace `cc_dnd_smart_link_changeboard_po_template_gate` feature gate with
  `cc_dnd_smart_link_changeboard_po_template` experiment using `expValNoExposure`.
- [`5cdbb45dd8b9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5cdbb45dd8b9b) -
  [ux] Add generic 3P rovo actions for the rovogrowth-640-inline-action-nudge-exp experiment to the
  hovercard content

## 62.6.0

### Minor Changes

- [`b0377daa5ac26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0377daa5ac26) -
  Clean up experiment cc_perf-insights-cards_extension_a11y_list - ship treatment (list/listitem
  roles for a11y)

## 62.5.0

### Minor Changes

- [`ddaaad8a1e1c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddaaad8a1e1c9) -
  Add toolbar component to jira remix integration

## 62.4.1

### Patch Changes

- [`eb34f250499a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb34f250499a5) -
  [EDITOR-6274] remove experiment override from tests

## 62.4.0

### Minor Changes

- [`5582de25d88ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5582de25d88ef) -
  Add noStream flag to skip streaming pacer for pre-computed tool call results

## 62.3.1

### Patch Changes

- [`ed96586aa0e43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed96586aa0e43) -
  Cleanup experiment platform_editor_table_resizer_extended_zone: ship treatment
  (needExtendedResizeZone always true)

## 62.3.0

### Minor Changes

- [`bfe80c5eaf923`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bfe80c5eaf923) -
  Enable onedrive and MS teams links to render as smartlinks

## 62.2.0

### Minor Changes

- [`65f1d80415ae8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65f1d80415ae8) -
  EDITOR-679 improve reliability of media provider

## 62.1.0

### Minor Changes

- [`80a2b27ade0a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80a2b27ade0a5) -
  [ux] EDITOR-6391 remove margin top from hide macro

## 62.0.0

### Major Changes

- [`33ad954adbde1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/33ad954adbde1) -
  [NO-ISSUE] Cleaning flag platform_editor_focus_on_chromeless_editor

## 61.0.1

### Patch Changes

- [`58913fb961b08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58913fb961b08) -
  [ux] Remove button/popup functionality from Rovo action CTA - just keep as icon for the inline
  link.

## 61.0.0

### Major Changes

- [`0ad738e8f896e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ad738e8f896e) -
  Remove `support_table_in_comment` and `support_table_in_comment_jira` experiment references. Both
  experiments are fully rolled out — table resizing, alignment, scaling, and distribute columns are
  now enabled unconditionally in comment editors.

### Patch Changes

- Updated dependencies

## 60.2.0

### Minor Changes

- [`375155c440374`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/375155c440374) -
  Add FullPagePresetNext

## 60.1.0

### Minor Changes

- [`8f7575e82974c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f7575e82974c) -
  Add gated analytics for embed modal on view action to capture extensionKey, status, and
  statusDetails.
- [`505563ec74fe5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/505563ec74fe5) -
  [ux] Add insert menu featured sorting for Create with Rovo via slash experiment.

## 60.0.0

### Major Changes

- [`f9a2adc2e3045`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9a2adc2e3045) -
  Clean up platform_editor_aifc_fix_button_viewed_analytics

### Patch Changes

- Updated dependencies

## 59.1.0

### Minor Changes

- [`90b759086522c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90b759086522c) -
  Add withCompiledMigration HOC and enforce-compiled-migration-gate ESLint rule for feature-gated
  Emotion to Compiled CSS-in-JS migration

### Patch Changes

- Updated dependencies

## 59.0.0

### Major Changes

- [`f4951e15e9432`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4951e15e9432) -
  Removed `platform_editor_emoji_tooltips_on_hover` experiment. Emoji tooltips (title attribute) are
  now always enabled permanently.

### Minor Changes

- [`f5b6110e36e79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5b6110e36e79) -
  [ux] Enables rovo actions post auth experiment ui and exposures
- [`3f28038f8be0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f28038f8be0f) -
  Add support SSR streaming for SSREditorRenderer

## 58.0.0

### Major Changes

- [`48a64b7bbac82`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48a64b7bbac82) -
  Remove stale experiment platform_editor_plain_text_support

## 57.0.0

### Major Changes

- [`9e290511c0bea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e290511c0bea) -
  Remove stale experiment gate editor_enghealth_hyperlink_toolbar_aria_values
- [`eb7b15df32e03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb7b15df32e03) -
  [FFCLEANUP-96830] Removed `platform_editor_a11y_table_wrapper_fix` experiment. Table wrapper is
  now always rendered as a scrollable region when `tabIndex` is defined.

### Patch Changes

- Updated dependencies

## 56.2.0

### Minor Changes

- [`1bd6f56c55358`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bd6f56c55358) -
  Add gated analytics for Smart Link go-to-link actions, including extensionKey, status, and
  statusDetails, with supporting editor/card test updates.

## 56.1.0

### Minor Changes

- [`cfc9d74ff4070`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cfc9d74ff4070) -
  Add experiment to changes for adding suggest reply markdown

## 56.0.0

### Major Changes

- [`6bdbecda5afa7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6bdbecda5afa7) -
  Clean up experiment editor_fix_embed_width_expand

## 55.2.0

### Minor Changes

- [`c82f7b4cbe1fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c82f7b4cbe1fd) -
  Fix drag handle keyboard accessibility: Shift+Ctrl+H now correctly shows and focuses the drag
  handle for keyboard users when mouse is outside the editor. Gated behind
  platform_editor_drag_handle_keyboard_a11y experiment.

## 55.1.0

### Minor Changes

- [`e3a3a549232de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3a3a549232de) -
  [ux] Adds functionality to autoselect outcome type when clicking example / suggested prompts on
  AIFC modal behind new experiment

## 55.0.0

### Major Changes

- [`0a265af52321f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a265af52321f) -
  Remove stale experiment platform_editor_extension_styles from tmp-editor-statsig

### Minor Changes

- [`3f798d9934a76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f798d9934a76) -
  [ux] EDITOR-5487 skip react portal initial render when hydration for toc extension node view
- [`3e4e12085777f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e4e12085777f) -
  Add the platform_editor_ai_fix_move_node experiment config for Confluence editor AI rollout.

## 54.5.1

### Patch Changes

- [`8bfeeef7734ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bfeeef7734ca) -
  Extending userflow analytics to have step where event is fired when user changes inline prompt
  text

## 54.5.0

### Minor Changes

- [`bd6a75f50c1e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd6a75f50c1e9) -
  [ux] [EDITOR-6267] add support to SelectAll table keymap to first select the active table cell
  behind experiment `platform_editor_lovability_select_all_shortcut`

## 54.4.0

### Minor Changes

- [`fb96753c1753e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb96753c1753e) -
  [ux] Introduce adjustable layout column drag handle and update logic behind
  platform_editor_layout_column_resize_handle experiment
- [`79d61c73ffcaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79d61c73ffcaa) -
  Add expsoure for add CWR to quick insert menu experiment.
- [`36aa4e6236ba8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36aa4e6236ba8) -
  Migrate @atlaskit/onboarding to @atlaskit/spotlight, gate pulse removal behind
  platform_editor_spotlight_migration experiment. Remove dead spotlight config code from floating
  toolbar.
- [`78762fbea5fd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78762fbea5fd4) -
  Add platform_sl_3p_preauth_better_hovercard flag

### Patch Changes

- [`b5cff2f520366`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5cff2f520366) -
  [EDITOR-6195] updated xstate migration feature gate to an experiment gate
- Updated dependencies

## 54.3.0

### Minor Changes

- [`2e8697decd076`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e8697decd076) -
  Migrate @atlaskit/onboarding to @atlaskit/spotlight, gate pulse removal behind
  platform_editor_spotlight_migration experiment. Remove dead spotlight config code from floating
  toolbar.

### Patch Changes

- Updated dependencies

## 54.2.0

### Minor Changes

- [`e26d5e2ad8468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e26d5e2ad8468) -
  [ux] ENGHEALTH-49543 use system color HighlightText for text color when background is set to
  system color Highlight
- [`e9ef7c6fc5370`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9ef7c6fc5370) -
  EDITOR-6179: Enable SSR Streaming for Edit Page and Live Doc routes.
  - Add `platform_editor_editor_ssr_streaming` experiment to `tmp-editor-statsig` experiments
    config.
  - `EditorSSRRenderer`: replace `useLayoutEffect`+`containerRef` DOM mutation with
    `dangerouslySetInnerHTML` for rendering serialized editor HTML, enabling correct rendering in
    `renderToPipeableStream` SSR streaming context.

## 54.1.0

### Minor Changes

- [`24f029e3a215c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24f029e3a215c) -
  Gate Ask Rovo MAUI edit UI behind cc-maui-experiment-phase-2

## 54.0.1

### Patch Changes

- [`cfd14d8f3b8df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cfd14d8f3b8df) -
  [ux] Hide unreleased changes behind new experiment as they have been cut from v1 experiment scope

## 54.0.0

### Major Changes

- [`65e300b324e87`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65e300b324e87) -
  Remove feature flag platform_editor_fix_advanced_codeblocks_crlf - CRLF line separator fix is now
  always enabled

### Minor Changes

- [`22cc6940b4250`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22cc6940b4250) -
  Add gated editor-core perf lint cleanup experiment support
- [`59c51386456c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59c51386456c3) -
  Convert platform_editor_ai_aifc_list_indentation_fix feature gate to
  platform_editor_ai_aifc_listitem_indentation_fix experiment

### Patch Changes

- Updated dependencies

## 53.1.0

### Minor Changes

- [`f8922537e5ec8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8922537e5ec8) -
  Preserve node referential identity in replaceDocument to prevent ProseMirror view reconciliation
  from unnecessarily destroying and recreating mark wrappers (and their React nodeviews), which
  caused visible flicker on sync blocks and other wrapped nodeviews during collab initialization.

  Fixes EDITOR-5277.

- [`1229e42f9f503`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1229e42f9f503) -
  fix layout shift issue and initial size issue on legacy media

## 53.0.0

### Major Changes

- [`93ba2d2f0eb22`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93ba2d2f0eb22) -
  Clean up experiment flag platform_editor_ai_fix_streaming_json_escape and to fix JSON escape on
  the streaming parser for URL and path values

## 52.2.0

### Minor Changes

- [`89c9f0b61cb49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89c9f0b61cb49) -
  ENGHEALTH-49654 add aria label to rovo inline chat dialog

## 52.1.0

### Minor Changes

- [`91f722df43475`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91f722df43475) -
  [ux] [EDITOR-5815] the fix adds a check for column width changes so that we update the table on
  click of 'distribute columns' button. this is gated behind the
  `platform_editor_lovability_distribute_column_fix` experiment.

### Patch Changes

- Updated dependencies

## 52.0.0

### Major Changes

- [`e2f512c5e8eba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2f512c5e8eba) -
  Clean up feature flag platform_editor_task_item_styles for task item checkbox and remove unused
  styles objects taskItemCheckboxStylesWithBlockTaskItem and taskItemCheckboxStyles. Renamed
  taskItemNextCheckboxStyles to taskItemCheckboxStyles

## 51.1.0

### Minor Changes

- [`f2500fdeca2ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2500fdeca2ee) -
  Fix Ctrl+Shift+H keyboard shortcut for expand node title drag handles to support keyboard-only and
  screen reader users
- [`d3c7e8b3f1a04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3c7e8b3f1a04) -
  add stricter typecheck for panel color attr to avoid unhandled errors
- [`87bb2de1fb74d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87bb2de1fb74d) -
  Fix scrollable-region-focusable a11y violation on inline code by removing overflow:auto from code
  mark styles in EditorContentContainer behind the platform_editor_a11y_scrollable_region
  experiment. Removing overflow:auto eliminates the scrollable region entirely (text wraps naturally
  via overflow-wrap:break-word and white-space:pre-wrap),

## 51.0.0

### Major Changes

- [`6442aba65e911`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6442aba65e911) -
  Clean up cc_editor_lcm_readonly_initial experiment - remove LegacyContentHeader rendering and
  associated dead code
- [`a3b34e2d09709`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3b34e2d09709) -
  Cleanup experiment platform_editor_add_aria_checked_to_inline_img_btn - ships the enabled code
  path (selected: false on inline image button)

## 50.0.0

### Major Changes

- [`f65fa1ea7c0e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f65fa1ea7c0e5) -
  Cleaned up stale feature flag `platform_editor_fix_button_name_violation_in_table`. The flag has
  been fully rolled out, so the button name fix in table floating insert button is now always
  applied.

### Patch Changes

- Updated dependencies

## 49.0.0

### Major Changes

- [`ffccc4788eabb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffccc4788eabb) -
  Cleanup presence PMR experiment

## 48.2.0

### Minor Changes

- [`7ba3e1eb9de75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ba3e1eb9de75) -
  [ux] Fix top border corners being cut off in comment boxes in Jira

## 48.1.0

### Minor Changes

- [`31b465ec806b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31b465ec806b1) -
  Fix INP buffered attribute - gate cc_editor_fix_insm_inp_buffer

## 48.0.1

### Patch Changes

- [`5999b4aa6053c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5999b4aa6053c) -
  [EDITOR-5811] remove override for single player expand

## 48.0.0

### Major Changes

- [`c076c3169e9a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c076c3169e9a4) -
  EDITOR-6146: Clean up unused platform_editor_ai_suggestions (migrated to
  platform_editor_ai_content_suggested_edits)

## 47.0.0

### Major Changes

- [`369e414179c61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/369e414179c61) -
  Cleanup feature flag platform_editor_fix_gapcursor_on_paste. The fix for gapcursor on paste is now
  enabled by default.

### Patch Changes

- Updated dependencies

## 46.2.0

### Minor Changes

- [`b512cc17bab98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b512cc17bab98) -
  Added change to avoid adding ufo hold if the the cardpreview is not available

## 46.1.0

### Minor Changes

- [`673732f902814`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/673732f902814) -
  Add error handling with plugin context to EditorPresetBuilder to improve debugging of plugin
  initialization failures. When a plugin fails to initialize, the name of the plugin is added to the
  error message before it's thrown.
- [`6da6979e0583c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6da6979e0583c) -
  fix a11y issue for InlineImageWrapper for media inline

### Patch Changes

- Updated dependencies

## 46.0.0

### Major Changes

- [`61f4e0dfbe267`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61f4e0dfbe267) -
  EDITOR-6067 - Tab to Improve Writing: Create new experiment for Confluence only

## 45.1.0

### Minor Changes

- [`9f5fba61d4c9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f5fba61d4c9d) -
  do not show external badge for images hosted on bitbucket.org
- [`3cd18ada1401f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3cd18ada1401f) -
  [EDITOR-6131] add Jira as a target app to the font size experiment

### Patch Changes

- [`04bcc33e0d738`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04bcc33e0d738) -
  Mechanical type-import autofix for AI adjunct editor packages.

## 45.0.0

### Major Changes

- [`a64a0cad8103d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a64a0cad8103d) -
  Cleanup stale feature flag `platform_editor_quick_insert_image_wrap_right_fix`. The enabled
  behaviour (setting `clear: unset` on the quick insert button element to prevent interference with
  floated wrap-right images) is now always active.

### Minor Changes

- [`14174d5130d27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14174d5130d27) -
  Adding editorAppearance in coreplugin shared state so that plugins can access appearance value
  when updated
- [`2ce5b11415296`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ce5b11415296) -
  Add tabIndex to renderer headings for a11y and 'confluence_toc_nav_a11y' experiment config

## 44.3.0

### Minor Changes

- [`da1128b3090cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da1128b3090cc) -
  [EDITOR-5922] Update media picker to mount to popupsMountPoint (e.g. portal) if available so that
  it is still visible when rendering outside of editor that has overflow hidden (e.g. resizable
  editor)

### Patch Changes

- Updated dependencies

## 44.2.0

### Minor Changes

- [`aa4e1fcb89ca8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa4e1fcb89ca8) -
  Added new `platform_editor_flexible_list_schema` experiment that independently enables ADF schema
  and CSS rendering support for flexible lists, without creation behaviour. Updated schema node
  selection, CSS rendering, ADF validation, and task list schema to use the new gate. Indent/outdent
  behaviour remains on the existing `platform_editor_flexible_list_indentation` gate.
- [`bd008993d07cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd008993d07cd) -
  Reuse the same selectors for determinig hover locations and location to draw drag handle

## 44.1.0

### Minor Changes

- [`d43c8a96e6740`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d43c8a96e6740) -
  Gate table ref update dispatch behind tableActive check to avoid unnecessary transactions firing
  for every table on the page

### Patch Changes

- [`4fa16b0f7b7a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fa16b0f7b7a3) -
  Add dynamic config function for string list and use to turn Rovo placeholder off.

## 44.0.0

### Major Changes

- [`a35f1a8d92461`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a35f1a8d92461) -
  [FFCLEANUP-84844] Clean up stale feature flag platform_editor_nested_table_refresh_width_fix
- [`b50791532c24a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b50791532c24a) -
  [FFCLEANUP-79900] Remove experiment editor_refactor_backspace_task_and_decisions

## 43.0.0

### Major Changes

- [`60fc4abc3b900`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60fc4abc3b900) -
  Cleanup platform_editor_fix_cursor_flickering experiment, always using ON path

### Minor Changes

- [`0d04e250bdf4b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d04e250bdf4b) -
  [ux] Making submenus for media (color/size) and table (background color) consistent with ADS and
  fixing incorrect gate mocking in editor-plugin-ai-tests
- [`c9d8de9fd5a33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9d8de9fd5a33) -
  Avoid wrapping block controls in any block mark - fixes issues with font size mark.

## 42.1.0

### Minor Changes

- [`cdc6ff4788df0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdc6ff4788df0) -
  [EDITOR-5739] Move TwoStageHydration on toolbar down to around toolbar component rather than
  ToolbarArrowKeyNavigationProvider

## 42.0.0

### Major Changes

- [`46ff42199054d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46ff42199054d) -
  Cleans up experiment platform_editor_eslint_suppression_fix

## 41.0.0

### Major Changes

- [`ba5257de9a045`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba5257de9a045) -
  Removed feature flag platform_editor_paste_before_first_block_node for solved editor paste bug
  before certain block nodes.

### Minor Changes

- [`ea21f2748d986`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea21f2748d986) -
  feat: set display-mode in table toDOM from node attributes

## 40.7.0

### Minor Changes

- [`1f132a3204f7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f132a3204f7b) -
  Fix Safari cursor jumping to start when hovering over typeahead menu items

## 40.6.0

### Minor Changes

- [`244ca4ec80372`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/244ca4ec80372) -
  Add platform_editor_chromeless_expand_fix experiment
- [`029e47b456b89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/029e47b456b89) -
  Fixing a bug where we expect the selection toolbar to show when selecting text and releasing on
  the block controls handle.

## 40.5.0

### Minor Changes

- [`3bc16a4221f74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bc16a4221f74) -
  [ux] EDITOR-5746 fix bug where drop targets appeared (and never cleared) after table row drag

## 40.4.0

### Minor Changes

- [`bf8678936e092`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf8678936e092) -
  Add platform_sl_3p_auth_rovo_action experiment

## 40.3.0

### Minor Changes

- [`b6830be30e686`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6830be30e686) -
  Removed platform_editor_sel_toolbar_fix and platform_editor_sel_toolbar_scroll_pos_fix_exp
  experiments from experiments config

## 40.2.0

### Minor Changes

- [`d7dec29b99a58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7dec29b99a58) -
  [ux] [EDITOR-5118] his change modifies scrolling behaviour to centre selected content when using
  find and replace, behind exp platform_editor_editor_centre_content_on_find

## 40.1.0

### Minor Changes

- [`be5f64b1c1011`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be5f64b1c1011) -
  [ux] Patch for image editor tool bar border drop downUI size

## 40.0.0

### Major Changes

- [`5a8d797e50210`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a8d797e50210) -
  [FFCLEANUP-91669] clean up platform_editor_hide_toolbar_tooltips_fix experiment to hide dropdown
  menu item tooltips on hover of the dropdown menu button

## 39.0.0

### Major Changes

- [`0efca55740b36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0efca55740b36) -
  [FFCLEANUP-71458] clean up experiment platform_editor_toggle_expand_on_match_found

### Minor Changes

- [`abc8407f36ad1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abc8407f36ad1) -
  cleanup platform_editor_no_state_plugin_injection_api

### Patch Changes

- [`83fabdbe13830`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83fabdbe13830) -
  cleanup platform_editor_context_context_types_migration

## 38.1.1

### Patch Changes

- [`7386e335aa805`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7386e335aa805) -
  EDITOR-3953: Fix unwanted paragraph insertion when adding lists at end of document

## 38.1.0

### Minor Changes

- [`1a8d8eb4f0dcb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a8d8eb4f0dcb) -
  Adds experiment to fix broken uploaded images in card macro

## 38.0.0

### Major Changes

- [`815712ef26255`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/815712ef26255) -
  Removed `platform_editor_deduplicate_mark_diff` experiment. The deduplication behavior is now
  always enabled.

### Minor Changes

- [`ddcd9f9430dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddcd9f9430dfe) -
  EDITOR-5602 Add position check when insertLocation is fired

## 37.0.0

### Major Changes

- [`e6fbfbf141ff3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6fbfbf141ff3) -
  Cleanup feature exp cleanup-platform_editor_send_client_platform_header

## 36.3.0

### Minor Changes

- [`3e12453af02dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e12453af02dd) -
  EDITOR-5922: Fix space shortcut activating opt in flow

## 36.2.0

### Minor Changes

- [`b941a7ee841df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b941a7ee841df) -
  EDITOR-5683 update outdated browser list to exclude browser versions before March 2024
- [`224048d036344`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/224048d036344) -
  EDITOR-5683 do not rethrow setMetadataError: Cannot send metadata, currently offline and
  setMetadataError: Cannot send metadata, not initialized yet as they are intermittent connection
  errors

## 36.1.0

### Minor Changes

- [`14aa7871be0b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14aa7871be0b7) -
  [ux] EDITOR-5513: fix(editor-plugin-card): guard inline card cleanup to dispatch removeCard at
  most once per effect cycle

## 36.0.1

### Patch Changes

- [`77e8559d882d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77e8559d882d3) -
  cleanup platform_editor_remove_reactserializer_fromschema removing ReactSerializer.fromSchema

## 36.0.0

### Major Changes

- [`617d79798517c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/617d79798517c) -
  Cleanup platform_editor_table_toolbar_icon_ext_fix_exp gate

## 35.10.0

### Minor Changes

- [`71de71e52182e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71de71e52182e) -
  Remove @atlaskit/editor-plugin-ncs-metrics
- [`71de71e52182e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71de71e52182e) -
  Add experiment platform_editor_remove_collab_step_metrics which removes step metrics writes to
  local storage from collab edit plugin
- [`8184c046099e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8184c046099e5) -
  Fixed bug where it wasn't possible to paste before a block node when the block node was the first
  node in an editor document.

### Patch Changes

- [`bf1bed54d14bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf1bed54d14bd) -
  Remove platform_editor_safe_url_trim_fix feature flag
- Updated dependencies

## 35.9.0

### Minor Changes

- [`5c1f0e3fb0a3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c1f0e3fb0a3f) -
  EDITO-5622 Update errorboundary key to reduce rerenders from new key being generated

### Patch Changes

- [`1813c0774ee29`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1813c0774ee29) -
  cleanup platform_editor_context_context_types_migration
- Updated dependencies

## 35.8.0

### Minor Changes

- [`477d48a3021a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/477d48a3021a5) -
  EDITOR-5818 fix to not send dispatch during render or in ref callback

## 35.7.0

### Minor Changes

- [`f91f6be9566a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f91f6be9566a5) -
  Don't show the grid container if not visible to avoid reflow experiment.
- [`0a65ee9a1c299`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a65ee9a1c299) -
  Replace ReactDOM.render in editor-extesion-dropbox
- [`29e8db48dc55b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29e8db48dc55b) -
  [ux] EDITOR-5622 Remove sentinels when shadowObserver is cleaned up
- [`dd5154ad0dec5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd5154ad0dec5) -
  [A11Y-10416] Add experiment editor-a11y-10416-codeblock-entry for code block accessibility
- [`1e58c64552ef8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e58c64552ef8) -
  Add new 'allowFontSize' plugin option to blockTypePlugin which enables new 'small' text feature to
  be added, it's behind an experiment platform_editor_small_font_size.

## 35.6.0

### Minor Changes

- [`e7825d1698274`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7825d1698274) -
  Improve areNodesEqualIgnoreAttrs by adding option ignoreMarkOrder which ensures the order of the
  marks does not result in a "false" which can break some cases of diffs.

## 35.5.0

### Minor Changes

- [`9398ad3ad409c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9398ad3ad409c) -
  [EDITOR-5376] add new `platform_editor_single_player_expand` experiment to statsig config file

## 35.4.0

### Minor Changes

- [`c1134966d9b87`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1134966d9b87) -
  [ux] Add AI Autocomplete Editor plugin

## 35.3.0

### Minor Changes

- [`83792cc1d590e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83792cc1d590e) -
  Abort UFO measurements when user interacts with the editor during VC90 load tracking, gated behind
  platform_editor_abort_ufo_on_user_interaction experiment

## 35.2.0

### Minor Changes

- [`9e9a406ad71a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e9a406ad71a9) -
  [EDITOR-1682] add new experiment `platform_editor_analyse_table_with_merged_cells` to config file
- [`5d27d5dc155ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d27d5dc155ff) -
  Editor-5020: Fix the column drop hint not visible inside sync block

## 35.1.0

### Minor Changes

- [`f9c6cc572b6cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9c6cc572b6cd) -
  EDITOR-5829: Set up experiment in config

## 35.0.0

### Major Changes

- [`1d6c1d6ba61dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d6c1d6ba61dc) -
  FFCLEANUP-79953 clean up stale experiment platform_editor_editor_width_analytics

### Minor Changes

- [`94dbc76370522`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94dbc76370522) -
  [ux] remove unnecessary decoration for last cell element in table
- [`38112478a1d8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38112478a1d8a) -
  Cleanup platform_editor_blockquote_zero_padding flag

## 34.4.0

### Minor Changes

- [`1d6c102310afb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d6c102310afb) -
  [ux] Use editor-smart-link-draggable package ti implement React-based drag preview, and design
  system compliance. Updated editor-plugin-card to reference the new package.

## 34.3.0

### Minor Changes

- [`b5e671b3b051c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5e671b3b051c) -
  [ux] Fix inline node annotation color in Renderer to match text annotation color

## 34.2.0

### Minor Changes

- [`a71583c5b6516`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a71583c5b6516) -
  cleanup platform_editor_fix_emoji_paste_html

## 34.1.0

### Minor Changes

- [`1a05924d64777`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a05924d64777) -
  [EDITOR-5528] Fix bodiedSyncBlock mutation
- [`00ae34886b5f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00ae34886b5f7) -
  [EDITOR-5796](https://hello.jira.atlassian.cloud/browse/EDITOR-5796) - clean up
  platform_editor_display_none_to_expand experiment
- [`557de2bd28f21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/557de2bd28f21) -
  [EDITOR-5773](https://hello.jira.atlassian.cloud/browse/EDITOR-5773) - clean up
  platform_editor_disable_query_command_supported experiment

## 34.0.0

### Major Changes

- [`451c2f1a9f5f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/451c2f1a9f5f0) -
  Clean up confluence_insert_excerpt_inline_vertical_align experiment, which removes block nodes
  vertical margin from inline extension elements to fix the inline vertical positioning of inline
  extensions to match its surrounding text content.

### Minor Changes

- [`aa2864bc234dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa2864bc234dd) -
  add experiement to tmp-editor-statsig for cards a11y aria-role list and listitem

## 33.3.0

### Minor Changes

- [`a567137003ae6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a567137003ae6) -
  Add in Create with Rovo blank object experience functionality

## 33.2.0

### Minor Changes

- [`17119fb95e0a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17119fb95e0a4) -
  [EDITOR-3747](https://hello.jira.atlassian.cloud/browse/EDITOR-3747) - clean up
  platform_editor_ssr_renderer experiment
- [`4f700a8131d20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f700a8131d20) -
  [FFCLEANUP-79468] add platform_editor_a11y_table_wrapper_fix to statsig config

## 33.1.0

### Minor Changes

- [`3c1ea42fe6741`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c1ea42fe6741) -
  add ai stt POC to editor
- [`c28209fcfdfd2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28209fcfdfd2) -
  [ENGHEALTH-46817] Resolving eslint suppressions for accessibility violations
- [`9b88bc712cffc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b88bc712cffc) -
  [ux] Adds outcome type picker to create with rovo modal

## 33.0.0

### Major Changes

- [`a549780d70a91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a549780d70a91) -
  Clean up confluence_inline_insert_excerpt_width_bugfix experiment

### Minor Changes

- [`671397538b131`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/671397538b131) -
  All additive changes with a gate on the main ability of it to be used via the slides experiment.
  Should be a completely safe change.

### Patch Changes

- Updated dependencies

## 32.12.0

### Minor Changes

- [`2ba512be34b34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ba512be34b34) -
  [ux] always enable table resizer extended zone

## 32.11.0

### Minor Changes

- [`dbd7ff4f67cfb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbd7ff4f67cfb) -
  added `platform_editor_rovobutton_smartlink_toolbar_exp` experience gate

## 32.10.0

### Minor Changes

- [`0f91061590da3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f91061590da3) -
  Split platform_editor_vc90_transition_fixes_batch_1 into
  platform_editor_vc90_transition_table_border, platform_editor_vc90_transition_expand_icon,
  platform_editor_vc90_transition_mentions, platform_editor_vc90_transition_panel_icon

## 32.9.0

### Minor Changes

- [`6555606e7bd91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6555606e7bd91) -
  [NO-ISSUE] adding experiment for platform_editor_ai_blockmenu_integration

## 32.8.0

### Minor Changes

- [`96e18b19a6a06`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96e18b19a6a06) -
  EDITOR-5722 Tab to Improve Writing: Add experiment definition for platform_editor_ai_quick_prompt

## 32.7.0

### Minor Changes

- [`45a3755608d26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45a3755608d26) -
  introduce discarded unified analytic events and fix bug with undo/deletion detection

## 32.6.0

### Minor Changes

- [`342dd44a8575e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/342dd44a8575e) -
  [ux] EDITOR-4609 Add prop to disable pasting expands

## 32.5.0

### Minor Changes

- [`ab3866dd7f659`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab3866dd7f659) -
  Add editor_a11y_7152_profile_card_tab_order experiment to package

## 32.4.0

### Minor Changes

- [`d78ff724d3bce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d78ff724d3bce) -
  Add editor_a11y_decision_aria_label boolean experiment

### Patch Changes

- Updated dependencies

## 32.3.0

### Minor Changes

- [`4446a5fc716d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4446a5fc716d9) -
  [ux] proactively catch up on ncs connected

## 32.2.0

### Minor Changes

- [`ca3fbbec7f693`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca3fbbec7f693) -
  Removes fg: company_hub_deprecate_atlaskit_onboarding

## 32.1.0

### Minor Changes

- [`f726b988e0c1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f726b988e0c1f) -
  Change MAUI experiment name from cc-mui-experiment to cc-maui-experiment

## 32.0.0

### Major Changes

- [`715d7c4db3977`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/715d7c4db3977) -
  [EDITOR-4953] clean up platform_editor_table_cell_colour_change experiment
- [`8b94becba79f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b94becba79f4) -
  [EDITOR-4640] clean up platform_editor_aifc_remove_duplicate_role experiment

## 31.3.0

### Minor Changes

- [`3a649003f9b55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a649003f9b55) -
  [A11Y-22843] add experiment to statsig config

## 31.2.0

### Minor Changes

- [`19274be1b1972`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19274be1b1972) -
  [ux] EDITOR-5417 Flexible list indentation ADF schema + validator support

## 31.1.0

### Minor Changes

- [`db3bf19a55517`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db3bf19a55517) -
  Update breakpoint values for jira editor and jsm under platform_editor_toolbar_update_jira_config
  experiment.

## 31.0.0

### Major Changes

- [`0a0a5831dfc2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a0a5831dfc2d) -
  [ux] Adds isPlaceholderHidden param to placeholder plugin init. Removes isEmbedded option from
  placeholder plugin, and removes cwr_blank_object_experiment editor experiment override

## 30.0.0

### Major Changes

- [`bd1a52462d558`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd1a52462d558) -
  Remove `platform_editor_ai_create_use_new_parser` experiment a it is fully rolled out.

### Minor Changes

- [`3ce77a10a8e99`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ce77a10a8e99) -
  EDITOR-5521 - escape early for unhealthy editor AIFC streaming fragment

## 29.7.0

### Minor Changes

- [`a0aa8f73bbd02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0aa8f73bbd02) -
  [ux] EDITOR-5466 Introduce new popup menu for paste actions which includes existing functionality
  used by the existing floatingToolbar implementation

## 29.6.2

### Patch Changes

- [`50f96b87a6d02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50f96b87a6d02) -
  batch/change experiment

## 29.6.1

### Patch Changes

- [`abf0f1a208ab4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abf0f1a208ab4) -
  EDITOR-5441 Update comment editor border raidus

## 29.6.0

### Minor Changes

- [`521f5d212eb21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/521f5d212eb21) -
  [ux] Add support for dynamic UI flow in AIFC

## 29.5.0

### Minor Changes

- [`52d4b8fab3118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52d4b8fab3118) -
  Add platform_editor_toolbar_hide_overflow_menu experiment, add logic to hide menu button if there
  are no menu items rendered

## 29.4.0

### Minor Changes

- [`63173c2b1171a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63173c2b1171a) -
  [ux] Enable sticky header for reference synced blocks in Editor

## 29.3.0

### Minor Changes

- [`de02dc0a51052`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de02dc0a51052) -
  [EDITOR-4986] add experiment to statsig config file
- [`f290bdd4d27bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f290bdd4d27bd) -
  [ux] Hides editor cursor placeholder text on full page editor / live docs behind Rovo Blank Object
  experiment
- [`4af588e6196fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4af588e6196fe) -
  batch experiment for page transition
- [`d2f1426fe5b85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2f1426fe5b85) -
  [ux] ENGHEALTH-46817 Add feature gated a11y eslint fixes across editor packages

## 29.2.0

### Minor Changes

- [`50a2e34ed2f69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50a2e34ed2f69) -
  Optimize SmartCardLocalCacheClient: in-memory caching, async writes, singleton pattern, and write
  batching.

## 29.1.0

### Minor Changes

- [`48b6616a3fefc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48b6616a3fefc) -
  Add new logic to detect scrollable containers when calculating position for selection toolbar.
  This fixes issues when used inside modals and other surfaces.

### Patch Changes

- Updated dependencies

## 29.0.0

### Major Changes

- [`d3d133a22950e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3d133a22950e) -
  [CLEANUP] Cleanup platform_editor_ai_exp_suggestion_date_comma_delim

### Patch Changes

- Updated dependencies

## 28.0.0

### Major Changes

- [`a040c03082274`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a040c03082274) -
  [ux] EDITOR-507 Clean up main nested tables experiment `platform_editor_nested_tables`

## 27.1.0

### Minor Changes

- [`0eed66892511e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0eed66892511e) -
  EDITOR-5120 - Add additional ProseMirror rendered analytics attributes behind the
  platform_editor_prosemirror_rendered_data experiment.

## 27.0.0

### Major Changes

- [`19911524eaec5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19911524eaec5) -
  Cleanup A/A test for cc_fd_db_top_editor_toolbar experiment.

### Minor Changes

- [`dece098c3ab1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dece098c3ab1f) -
  [ux] ENGHEALTH-46818 Add focus and blur handlers to table buttons to fix a11y

## 26.0.0

### Major Changes

- [`1caeaf4c95a2e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1caeaf4c95a2e) -
  [NO-ISSUE] Cleaning up platform_editor_ai_exp_inline_date_year_refresh

### Minor Changes

- [`81937b9af604e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81937b9af604e) -
  [ux] fix table border late render issue

### Patch Changes

- Updated dependencies

## 25.7.0

### Minor Changes

- [`954a1eed1f43b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/954a1eed1f43b) -
  [A11Y-35924] wrap LinkPicker in focus lock to return focus to trigger after escaping Link dialog

### Patch Changes

- Updated dependencies

## 25.6.0

### Minor Changes

- [`60cf5a2b53f7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60cf5a2b53f7b) -
  fix sync block delete modal appearing when streaming sync block
- [`7ef3027df8198`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ef3027df8198) -
  remove platform_editor_lovability_user_intent experiment
- [`0dc0791c6e745`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dc0791c6e745) -
  Fix additional CRLF issues with advanced codeblocks. Behind
  platform_editor_fix_advanced_codeblocks_crlf_patch gate.

## 25.5.0

### Minor Changes

- [`aac76ca1cde5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aac76ca1cde5b) -
  Fix hydration error with dates in task lists

## 25.4.0

### Minor Changes

- [`4ba962abdce44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ba962abdce44) -
  EDITOR-4667 - Inline Bodied Extension: Remove important from existing extension width style

## 25.3.0

### Minor Changes

- [`51e44e38ee9cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51e44e38ee9cf) -
  Fix case where insert-after command crashes during streaming

## 25.2.0

### Minor Changes

- [`daa8f7030b32d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/daa8f7030b32d) -
  Remove unused ReactSerializer.fromSchema

## 25.1.0

### Minor Changes

- [`584ac5ca3f498`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/584ac5ca3f498) -
  [ux] EDITOR-5269 Disables the copy button for legacy content macro nodes

## 25.0.0

### Major Changes

- [`a5a1710c6da4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5a1710c6da4a) -
  Clean up of platform_editor_hoverlink_ui_fixes_exp
- [`edbbd04a0a2b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edbbd04a0a2b8) -
  Remove platform_editor_breakout_resizing_vc90_fix feature flag - feature has been shipped

### Minor Changes

- [`b56fac4df95b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b56fac4df95b4) -
  remove no-tscheck and fix safe url logic

## 24.1.0

### Minor Changes

- [`88336b2b8f870`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88336b2b8f870) -
  Add A/A test for cc_fd_db_top_editor_toolbar experiment

## 24.0.0

### Major Changes

- [`2b9f521da4234`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b9f521da4234) -
  Removed confluence_ttvc_inline_extensions from experiment test overrides

### Patch Changes

- Updated dependencies

## 23.2.0

### Minor Changes

- [`47b5c11a5dc4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47b5c11a5dc4c) -
  EDITOR-4944: Add side by side Editor view + confluence preset.

## 23.1.0

### Minor Changes

- [`fcc51e510981b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcc51e510981b) -
  [ux] Add logic to filter and pin create database menu item to editor toolbar for experiment.

## 23.0.0

### Major Changes

- [`280d14e2d5518`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/280d14e2d5518) -
  Clean up platform_editor_drag_handle_aria_label

### Minor Changes

- [`95a9857d9f007`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95a9857d9f007) -
  Replaced keymaps for moving table columns/rows in the Editor behind experiment

## 22.3.0

### Minor Changes

- [`6911179854bdb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6911179854bdb) -
  Remove diff highlighting if there are overlapping mark steps (ie. add and then remove)

## 22.2.1

### Patch Changes

- [`69ca7c944953d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69ca7c944953d) -
  [EDITOR-3889] added ai mate analytics properties updater for headless component to fix missing
  attributes from rovo inline chat g

## 22.2.0

### Minor Changes

- [`d63d5af234d7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d63d5af234d7f) -
  Fix issue when expand is collapsed after streaming.

### Patch Changes

- Updated dependencies

## 22.1.0

### Minor Changes

- [`2126e50c0c9e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2126e50c0c9e4) -
  [EDITOR-4926] add new experiment to statsig config

## 22.0.0

### Major Changes

- [`5f7b94aaccfec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f7b94aaccfec) -
  [ux] Cleaned up the platform_inline_smartcard_connect_button_exp experiment gate, enabling the
  blue unauthorised connect button by default. Updated VR tests across multiple packages relying on
  the inline smart card

## 21.2.0

### Minor Changes

- [`506d872ef2503`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/506d872ef2503) -
  Add smartlink response caching to browser storage to reduce layoutshift on transition and page
  load

### Patch Changes

- Updated dependencies

## 21.1.0

### Minor Changes

- [`985c77b3ec4c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/985c77b3ec4c7) -
  [ux] [EDITOR-410] fixed rovo chat loading screen width and content message in chromeless comment
  editor
- [`f55112e3afcb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f55112e3afcb3) -
  Fix Rovo button viewed event multiple firing
- [`41941e55fa9b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41941e55fa9b1) -
  [ux] Block link scroll behavior now expands collapsed parent expand/nestedExpand nodes before
  scrolling. New feature gate `platform_editor_expand_on_scroll_to_block` controls this behavior:
  - When enabled: Expands parent expand nodes before scrolling (new behavior with better UX)
  - When disabled: Simple scroll without expand handling (safe fallback to original behavior)

  This ensures the "Copy link to block" feature works correctly when the target block is inside a
  collapsed expand.

## 21.0.0

### Major Changes

- [`7b679117f4605`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b679117f4605) -
  [ux] Productionizes `confluence-whiteboards-quick-insert-eligible` and
  `confluence-whiteboards-quick-insert-l10n-eligible` feature gates and
  `confluence_whiteboards_quick_insert_localised` experiment. Ship "Diagram" variant.

## 20.3.0

### Minor Changes

- [`0a4441336cdd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a4441336cdd0) -
  Add platform_editor_toolbar_aifc_use_editor_typography experiment, and use editor custom
  typography tokens in dropdown menus
- [`c986619215b4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c986619215b4c) -
  Cleanup minor AIFC flags

## 20.2.0

### Minor Changes

- [`9da7abaf781fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9da7abaf781fa) -
  [ux] clean up platform_editor_text_highlight_padding
- [`508384bef9a9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/508384bef9a9b) -
  [EDITOR-4774] add experiment to config

## 20.1.0

### Minor Changes

- [`d3b00bd311c9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3b00bd311c9d) -
  Improves an edge case where users may face unexpected cursor jumps collaboratively

### Patch Changes

- Updated dependencies

## 20.0.0

### Major Changes

- [`d20e0e448e8b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d20e0e448e8b7) -
  Cleanup experiment for style changes to prevent the numbered column from growing too big
- [`ef378e27dc43d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef378e27dc43d) -
  Clean up platform_editor_fix_quick_insert_consistency_exp

### Patch Changes

- Updated dependencies

## 19.0.0

### Major Changes

- [`b30e41f7bbb3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b30e41f7bbb3b) -
  Cleanup platform_editor_wait_for_space_after_ascii_emoji

### Minor Changes

- [`9b8e6a65567af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b8e6a65567af) -
  ENGHEALTH-48871: Fix aria-required-children a11y issue with Editor toolbar.

## 18.0.0

### Major Changes

- [`e97bcf6a8bbf4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e97bcf6a8bbf4) -
  [ux] Productionizes the experiment confluence_whiteboards_quick_insert by productionizing the
  DIAGRAM variation of the experiment

## 17.13.0

### Minor Changes

- [`38dee2c85c456`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38dee2c85c456) -
  [EDITOR-4486] add new experiment to config

## 17.12.0

### Minor Changes

- [`d39135b9aecb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d39135b9aecb7) -
  Adds a fix to avoid initialising the bridge if the ai plugin is unavailable.

## 17.11.0

### Minor Changes

- [`4de30defb09c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4de30defb09c5) -
  Fix overflow of table inside multi-column layouts.

## 17.10.1

### Patch Changes

- [`cbd94bd913e71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cbd94bd913e71) -
  [ux] EDITOR-4514 fix gap cursor positioning after paste by adding request animation frame to wait
  for new content to be inserted into dom
- Updated dependencies

## 17.10.0

### Minor Changes

- [`25991b4c801ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25991b4c801ab) -
  [EDITOR-4884](https://hello.jira.atlassian.cloud/browse/EDITOR-4884) - set `display: none` for
  collapsed Expand

### Patch Changes

- Updated dependencies

## 17.9.0

### Minor Changes

- [`b2780992bdc66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2780992bdc66) -
  Send x-client-platform header when establishing socketio connection

## 17.8.0

### Minor Changes

- [`e98a16b48e245`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e98a16b48e245) -
  Fix a suspected bug where cross-origin selections would throw a dom security error when testing
  whether to set focus
- [`d88e2cfa7371b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d88e2cfa7371b) -
  [ux] fix copy heading link button a11y behaviours by only having one button, that is outside the
  heading element

## 17.7.0

### Minor Changes

- [`fe3cbbba3c6d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe3cbbba3c6d6) -
  [EDITOR-4877](https://hello.jira.atlassian.cloud/browse/EDITOR-4877) - remove
  queryCommandSupported from TableComponent

### Patch Changes

- Updated dependencies

## 17.6.0

### Minor Changes

- [`26a5ec6dab84e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26a5ec6dab84e) -
  Adjust vertical spacing for inline extensions in the renderer

## 17.5.0

### Minor Changes

- [`707c5a42b5358`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/707c5a42b5358) -
  [ux] Updates LCM for new Read only mode. Also adds a new static property setter to the insm api.

## 17.4.0

### Minor Changes

- [`b855c9d819b09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b855c9d819b09) -
  Support sharded routing for collab edit socket connections

## 17.3.0

### Minor Changes

- [`e170ad8b5a383`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e170ad8b5a383) -
  [EDITOR-4501] add new experiment to statsig config

### Patch Changes

- Updated dependencies

## 17.2.0

### Minor Changes

- [`b17f23c9e3a68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b17f23c9e3a68) -
  Avoid rendering entire primary toolbar container when primary toolbar is not registered

## 17.1.0

### Minor Changes

- [`653c0c803b286`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/653c0c803b286) -
  EDITOR-4620 Clean up platform_editor_toolbar_aifc_patch_6

## 17.0.0

### Major Changes

- [`25c388e0f807a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25c388e0f807a) -
  EDITOR-4684 Clean up platform_editor_add_orange_highlight_color experiment - orange highlight
  color is now permanently enabled

### Minor Changes

- [`874aa2a0589a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/874aa2a0589a2) -
  Clean up platform_synced_blocks_offline_check_for_block FG
- [`256b4fc86bae0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/256b4fc86bae0) -
  [ux] EDITOR-4464 Limited Mode: Change threshold to activate limited mode to use the node count
  rather than the raw document size.

### Patch Changes

- Updated dependencies

## 16.36.0

### Minor Changes

- [`7726e6522167d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7726e6522167d) -
  Implemented a bypass for the grace period to allow reconnection when the catchup call is skipped
  following a socket disconnect in the collab-provider.

## 16.35.0

### Minor Changes

- [`e4a01f3fe5601`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4a01f3fe5601) -
  Uses the new parser only on creation in the bridge to fix some issues caused by the old parser.

## 16.34.0

### Minor Changes

- [`3d0b3f8b4d802`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d0b3f8b4d802) -
  Remove platform_editor_toolbar_aifc_responsive experiment
- [`6e018ece82be1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e018ece82be1) -
  Cleaned two ADF experiments but ADF prompt will still be enabled only when
  platform_editor_ai_adf_prompts_in_all_products is turned on.
- [`2bd7dcf49bbf2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bd7dcf49bbf2) -
  [EDITOR-4451] add new experiment to statsig config file

### Patch Changes

- Updated dependencies

## 16.33.0

### Minor Changes

- [`989213ce3c890`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/989213ce3c890) -
  fg cleanup: company-hub-config-panel-keyboard-nav

## 16.32.0

### Minor Changes

- [`64f281a2f3086`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64f281a2f3086) -
  Introduces a new fix to adf streaming sanitizer, before it could be too aggressive with the
  patterns of fixing some cases of streaming by escaping characters that it would break key/value
  pairs.

## 16.31.0

### Minor Changes

- [`d4d2a325144b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4d2a325144b8) -
  [EDITOR-4646](https://hello.jira.atlassian.cloud/browse/EDITOR-4646) - clean up
  platform_editor_stop_width_reflows

## 16.30.0

### Minor Changes

- [`6e8029473620b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e8029473620b) -
  [EDITOR-4496] clean up experiment platform_editor_toolbar_aifc_patch_3 and remove view-mode plugin
  dependency from loom plugin

### Patch Changes

- [`75dab6838b95f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/75dab6838b95f) -
  [ux] EDITOR-3718: Fix Rovo loading modal max-width overflow on small screens (gated)
- [`0a9962a3aa24c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a9962a3aa24c) -
  tidy up experiment platform_editor_resizer_styles_cleanup

## 16.29.0

### Minor Changes

- [`f662f3b30ee2e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f662f3b30ee2e) -
  Adds new experiment to set selection to the element that attributes are being set of to match
  previous behaviour.
- [`2c3c92548bb9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c3c92548bb9c) -
  EDITOR-4639 cleanup cc_editor_limited_mode, cc_editor_limited_mode_include_lcm and unshipped code.

### Patch Changes

- Updated dependencies

## 16.28.0

### Minor Changes

- [`aeb74c52331de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aeb74c52331de) -
  [EDITOR-4634] remove duplicated toolbar role from toolbar elements behind
  platform_editor_aifc_remove_duplicate_role

## 16.27.0

### Minor Changes

- [`3dde4e51c90bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3dde4e51c90bf) -
  Fixed mixed HTML/Editor content copy/paste issue on Date node.

## 16.26.1

### Patch Changes

- Updated dependencies

## 16.26.0

### Minor Changes

- [`b1b42a9017633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1b42a9017633) -
  [EDITOR-4562] Set up experiment edit modal for unsupported content

## 16.25.1

### Patch Changes

- [`a5727f82cae80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5727f82cae80) -
  [NO-ISSUE] Cleans up experiment platform_editor_scroll_gutter_fix
- [`d29ff5aa0dcec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d29ff5aa0dcec) -
  [NO-ISSUE] cleans up experiment platform_editor_reduce_toolbar_vc_impact

## 16.25.0

### Minor Changes

- [`ee5135bafb31d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee5135bafb31d) -
  [EDITOR-4495] clean up platform_editor_toolbar_aifc_patch_4

## 16.24.0

### Minor Changes

- [`498fc3298e069`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/498fc3298e069) -
  [ux] EDITOR-3463: Keep extension breakout aligned with page width in full-width and max modes. The
  rollout is guarded by `confluence_max_width_content_appearance` and the new
  `confluence_max_width_breakout_extension_fix` experiment so the bugfix can be toggled
  independently.
- [`a7fd4015da337`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7fd4015da337) -
  phase out contextTypes for editor context

## 16.23.0

### Minor Changes

- [`e91ea1cbba89a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e91ea1cbba89a) -
  JRACLOUD-96830: Fix navigating and editing codeblocks with CRLF new lines.

## 16.22.0

### Minor Changes

- [`5a01e256502a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a01e256502a0) -
  [EDITOR-3531] Fixed bug where focus is not set to the Editor for chromeless comments editor in
  inline comments

### Patch Changes

- [`25b6f03d52fb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25b6f03d52fb3) -
  Remove platform_editor_toolbar_aifc_jira from config

## 16.21.0

### Minor Changes

- [`04d96dd658eea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04d96dd658eea) -
  EDITOR-4534 - Inline Bodied Macro: register experiment
  platform_editor_render_bodied_extension_as_inline

## 16.20.0

### Minor Changes

- [`c9c11b2544f4e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9c11b2544f4e) -
  Remove platform_editor_toolbar_aifc_template_editor feature flag

## 16.19.0

### Minor Changes

- [`20d29306fb10e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20d29306fb10e) -
  [ED-29451] clean up platform_editor_toolbar_aifc_patch_5
- [`c947ea0c83c0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c947ea0c83c0e) -
  [ED-29456] clean up platform_editor_toolbar_aifc_selection_extension
- [`c8ca7b8cde88d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8ca7b8cde88d) -
  Remove platform_editor_toolbar_support_custom_components feature flag

## 16.18.1

### Patch Changes

- [`ba05557f777bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba05557f777bf) -
  Add support to render selection toolbar in editors which have an ancestor elemenent which has
  position fixed, most common use case is for the chromeless appearance when rendered inside modals,
  popups etc.

## 16.18.0

### Minor Changes

- [`8a3fc4137f1b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a3fc4137f1b4) -
  [EDITOR-3850] add new experiment to statsig config file
- [`6f513adef1867`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f513adef1867) -
  [ux] Replaces @atlaskit/onboarding with @atlaskit/spotlight for dynamic cards search page per
  enghealth ticket. Uses new experiment gate.

## 16.17.0

### Minor Changes

- [`333b858014e54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/333b858014e54) -
  Move content placeholder behind title_on_transition flag

## 16.16.0

### Minor Changes

- [`87da29e26abe0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87da29e26abe0) -
  Refactoring company hub carousel navigation thumbnails to remove nested interactive elements

## 16.15.0

### Minor Changes

- [`9ee3f2262dfcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ee3f2262dfcf) -
  improve performance of table floating toolbar when determine the disabled state of distribute
  column button

## 16.14.0

### Minor Changes

- [`7c8501566cbe0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c8501566cbe0) -
  improve task item styles by using 1 inline svg instead of 2

## 16.13.0

### Minor Changes

- [`1265c260f9bad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1265c260f9bad) -
  [ED-29455] clean up experiment platform_editor_toolbar_migrate_loom
- [`2154ee4210e97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2154ee4210e97) -
  Fix pasting emoji from HTML turning into media single

### Patch Changes

- Updated dependencies

## 16.12.0

### Minor Changes

- [`7b39652e2fb7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b39652e2fb7e) -
  Updates editor to only show placeholder once collab has connected.

### Patch Changes

- [`0432552b0f173`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0432552b0f173) -
  Cleaning up platform_editor_ai_proactive_ai_nudge

## 16.11.0

### Minor Changes

- [`0095cf9cd3e6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0095cf9cd3e6f) -
  NOISSUE Clean up feature gate cc_editor_limited_mode_table_align_bttn

  Remove the feature gate `cc_editor_limited_mode_table_align_bttn` and assume it's always enabled.
  The performance optimization for table column distribution in limited mode is now always active
  when limited mode is enabled.

## 16.10.0

### Minor Changes

- [`acd81a73a9a20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acd81a73a9a20) -
  [ux] EDITOR-4259 Set table ref when table is rendered

## 16.9.0

### Minor Changes

- [`8c24728c97456`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c24728c97456) -
  EDITOR-3638 Exclude zero intersection entries when scroll is detected

## 16.8.0

### Minor Changes

- [`517f06f895cc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/517f06f895cc9) -
  [https://product-fabric.atlassian.net/browse/ED-29730](ED-29730) - clen up
  platform_editor_emoji_otp Statsig experiment

## 16.7.0

### Minor Changes

- [`e8f5c745198b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8f5c745198b6) -
  add sampled "renderer rendered" event

## 16.6.0

### Minor Changes

- [`77df724ec737e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77df724ec737e) -
  [https://product-fabric.atlassian.net/browse/ED-28631](ED-28631) - cleanup the
  platform_editor_smart_card_otp Statsig experiment

## 16.5.0

### Minor Changes

- [`4fb60e6294885`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fb60e6294885) -
  Cleanup platform_editor_no_ssr flag

## 16.4.0

### Minor Changes

- [`66dcfa397e97d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66dcfa397e97d) -
  [ux] EDITOR-4197 Fix cell option menu for table header cells in table header column

## 16.3.4

### Patch Changes

- [`30607f97eadae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30607f97eadae) -
  Update table tests after sticky header changes

## 16.3.3

### Patch Changes

- [`31b6da6a9ab84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31b6da6a9ab84) -
  Clean up platform_editor_fix_a11y_aria_posinset_0 experiment - Fix ARIA posinset to use 1-based
  indexing

## 16.3.2

### Patch Changes

- [`5812c1aff4a50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5812c1aff4a50) -
  Clean up platform_editor_pasting_nested_table_fix experiment - Fix nested table pasting by using
  getLastPastedSlice

## 16.3.1

### Patch Changes

- [`1112caa726b84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1112caa726b84) -
  Clean up platform_editor_enghealth_table_plugin_lable_rule experiment - Add accessibility labels
  to table drag handles and toggles by default

## 16.3.0

### Minor Changes

- [`45270b9a8ed63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45270b9a8ed63) -
  CONFCLOUD-83370: Fix broken IME composition

## 16.2.0

### Minor Changes

- [`b10f0252621b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b10f0252621b0) -
  Set padding top and bottom on blockquote to avoid batch.css overrides

## 16.1.0

### Minor Changes

- [`bb5f3706afa84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb5f3706afa84) -
  fix media card dimensions on load for ssr

## 16.0.1

### Patch Changes

- [`019e34f92a799`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/019e34f92a799) -
  Cleanup FG platform_editor_new_mentions_detection_logic

## 16.0.0

### Major Changes

- [`d03347df0aa57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d03347df0aa57) -
  [ux] Cleanup improve writing on paste experiment

## 15.16.0

### Minor Changes

- [`722f272e8b78f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/722f272e8b78f) -
  Editor-2778 add editor_fix_embed_width_expand experiment to fix embed width issue in expand

## 15.15.0

### Minor Changes

- [`53aef9589ca55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53aef9589ca55) -
  [EDITOR-3786] Make sure that for any check of `cc_editor_ai_content_mode` &&
  `platform_editor_content_mode_button_mvp` in the code we are also checking
  `confluence_compact_text_format`

### Patch Changes

- [`73a49fd4c204c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73a49fd4c204c) -
  Cleanup FG platform_editor_new_list_decorations_logic

## 15.14.0

### Minor Changes

- [`8f6e124ff820f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f6e124ff820f) -
  Fix case platform_editor_remove_ncsstepmetrics_plugin

## 15.13.0

### Minor Changes

- [`b6a737b41d065`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6a737b41d065) -
  Clean up experiment platform_editor_fix_clone_nesting_exp

### Patch Changes

- Updated dependencies

## 15.12.0

### Minor Changes

- [`5df3069459bbe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5df3069459bbe) -
  [NO-ISSUE] Moving platform_editor_ai_suggestions_date_year_refresh and
  platform_editor_ai_suggestions_date_comma_delim to experiment

## 15.11.0

### Minor Changes

- [`810632761780a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/810632761780a) -
  EDITOR-3937 Cleanup usage of confluence_content_mode_replace_dense_with_compact from the frontend
  as this is now only needed in the Confluence backend

### Patch Changes

- [`d0cc21488265c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0cc21488265c) -
  NO-ISSUE: Fix undefined typeof check for process

## 15.10.0

### Minor Changes

- [`31417f38e1e12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31417f38e1e12) -
  Update toolbar experiments configuration

## 15.9.0

### Minor Changes

- [`cb319ae5e7782`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb319ae5e7782) -
  EDITOR-2864 - Address HoverLinkOverlay label spilling out beyond the margins of its container on
  hover. For example, when a smart link is inside a table, and it is broken into 1+ line, the label
  on hover will not break and will therefore appear hovering out of the table.

## 15.8.0

### Minor Changes

- [`8677e7b660127`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8677e7b660127) -
  EDITOR-3792 Rollup max width changes previously gated with editor_tinymce_full_width_mode into
  combined frontend/backend flag confluence_max_width_content_appearance

## 15.7.1

### Patch Changes

- [`d94330c37d126`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d94330c37d126) -
  tidy up ff platform_editor_disable_table_overflow_shadows

## 15.7.0

### Minor Changes

- [`ef8a15fab8805`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef8a15fab8805) -
  Remove platform_editor_renderer_breakout_fix experiment configuration

## 15.6.0

### Minor Changes

- [`63c5e344d169c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63c5e344d169c) -
  Reduce the VC impact of the editor toolbar

## 15.5.0

### Minor Changes

- [`081b4e257529b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/081b4e257529b) -
  Support sharded routing for collab presence socket connections

## 15.4.0

### Minor Changes

- [`4ac3023fb991b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ac3023fb991b) -
  EDITOR-2478 Clean up experiment `platform_editor_nested_table_detection`

## 15.3.0

### Minor Changes

- [`1ba00564a98cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ba00564a98cd) -
  Moves the scroll gutter fix behind platform_editor_scroll_gutter_fix out of the hydratable ui
  experiment

## 15.2.0

### Minor Changes

- [`6ecbe7ee10388`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ecbe7ee10388) -
  Started an experiment on image editing, added a button in the floating toolbar

## 15.1.0

### Minor Changes

- [`5935652291a5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5935652291a5f) -
  Remove platform_editor_table_drag_handle_hover experiment and enable hover behavior permanently

## 15.0.0

### Major Changes

- [`8cf337169ee4b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8cf337169ee4b) -
  Remove the jira advanced code blocks experiment

## 14.9.0

### Minor Changes

- [`c7acfc11f076a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7acfc11f076a) -
  [https://hello.jira.atlassian.cloud/browse/EDITOR-3745](EDITOR-3745) - adopt EditorSSRRenderer to
  ReactEditorView

### Patch Changes

- Updated dependencies

## 14.8.0

### Minor Changes

- [`361f88d13201f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/361f88d13201f) -
  Removes experiment gate cc_complexit_fe_emoji_stability

## 14.7.0

### Minor Changes

- [`2bab449c372a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bab449c372a5) -
  sync annotations state when delete and undo

## 14.6.1

### Patch Changes

- [`ecd66264f7cd2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ecd66264f7cd2) -
  NO-ISSUE: Update process.env checks

## 14.6.0

### Minor Changes

- [`fdef841890edf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fdef841890edf) -
  Add gate for vc fixes

## 14.5.0

### Minor Changes

- [`bc11393275e1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc11393275e1c) -
  Do not use React State for storing pluginInjectionAPI reference

### Patch Changes

- Updated dependencies

## 14.4.0

### Minor Changes

- [`00c08e3995cb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00c08e3995cb2) -
  Clean up platform_editor_block_menu_empty_line

### Patch Changes

- Updated dependencies

## 14.3.0

### Minor Changes

- [`ada8445a9624f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ada8445a9624f) -
  Add experiment to fix ascii emoji replacement behaviour

### Patch Changes

- [`62db1dbb5e93b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62db1dbb5e93b) -
  Add shortlinks to link clicked events. Only for updating metrics. Experiment here -
  smart_link_confluence_short_link_analytics.

## 14.2.0

### Minor Changes

- [`ee7dfc1442426`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee7dfc1442426) -
  [ux] Make 3P Unauthenticated links pasted on a new line to convert to block card

## 14.1.3

### Patch Changes

- [`5d8ba7e59f96f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d8ba7e59f96f) -
  simplify the media single resizer classnames
- Updated dependencies

## 14.1.2

### Patch Changes

- [`01a138be1a16d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01a138be1a16d) -
  Clean up platform_editor_block_menu_expand_format

## 14.1.1

### Patch Changes

- [`41a91a916c125`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41a91a916c125) -
  EDITOR-2846 Change platform_synced_block to use editorExperiment and add Jira experiment

## 14.1.0

### Minor Changes

- [`7583860e8637f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7583860e8637f) -
  EDITOR-3621 Clean up platform_editor_block_menu_keyboard_navigation feature gate

## 14.0.1

### Patch Changes

- [`5e935a27d0d78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e935a27d0d78) -
  Cleanup platform_editor_resizer_cls_fix experiment

## 14.0.0

### Major Changes

- [`66121121982b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66121121982b2) -
  [EXP-CLEANUP] editor_ai_inline_suggestion_date_v2

### Minor Changes

- [`d84e4018e7a77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d84e4018e7a77) -
  ED-29689 create new exp

## 13.44.0

### Minor Changes

- [`60c2daf68b2a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60c2daf68b2a9) -
  add type guard for expected value and default value in expVal, expValNoExposure, expValEquals and
  expValEqualsNoExposure

### Patch Changes

- Updated dependencies

## 13.43.0

### Minor Changes

- [`df2de2a8c87f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df2de2a8c87f1) -
  Remove ncsStepMetricsPlugin from confluence fullpage editor preset

  When the experiment `platform_editor_remove_ncsStepMetrics_plugin` is set to `isEnabled`,
  `enabledOptionalPlugins.ncsStepMetrics` will no longer add the `ncsStepMetricsPlugin` to the
  Confluence `fullPagePreset`

## 13.42.1

### Patch Changes

- [`c36719b325b2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c36719b325b2d) -
  ED-29674 Enabling UFO tooling for expVal

## 13.42.0

### Minor Changes

- [`73b70015b0789`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73b70015b0789) -
  Adding exp gate: company-hub-config-panel-keyboard-nav

## 13.41.0

### Minor Changes

- [`15164638b4d1a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15164638b4d1a) -
  [ux] [EDITOR-2461] handle ArrowUp navigation out of the Expand title

### Patch Changes

- [`b5dc6946c55d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5dc6946c55d9) -
  Clean up platform_editor_block_menu_layout_format

## 13.40.0

### Minor Changes

- [`c94c7bb357496`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c94c7bb357496) -
  [ux] EDITOR-3317 Fix beahavior when pasting paragraph from panel into list inside panel

## 13.39.0

### Minor Changes

- [`d2da08dd6c682`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2da08dd6c682) -
  use css driven width for extension styles in renderer

### Patch Changes

- Updated dependencies

## 13.38.1

### Patch Changes

- [`7dc5ce11f312e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7dc5ce11f312e) -
  Clean up platform_editor_ai_remove_trivial_prompts_cc fg

## 13.38.0

### Minor Changes

- [`dbf82f5cfa21e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbf82f5cfa21e) -
  fix media border styles mutation

## 13.37.0

### Minor Changes

- [`c25e49b317dd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c25e49b317dd8) -
  [ED-29492] clean up references to platform_editor_paste_rich_text_bugfix

## 13.36.0

### Minor Changes

- [`6dca69f45fa7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6dca69f45fa7f) -
  [ED-29493] clean up references to platform_editor_find_replace_a11y_fixes

## 13.35.0

### Minor Changes

- [`f79abec64be13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f79abec64be13) -
  [EDITOR-2624] Add max width mode for ultra wide monitors to the Editor and Renderer

## 13.34.0

### Minor Changes

- [`83b11ab9079a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83b11ab9079a9) -
  EDITOR-2480 Enabled ADF prompts for all products behind new fg.

## 13.33.0

### Minor Changes

- [`fd0c8ec823f49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd0c8ec823f49) -
  NOISSUE - Add limited mode check for expensive getTableScalingPercent calls for the table floating
  toolbar alignment button.

## 13.32.1

### Patch Changes

- [`0d661119b4293`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d661119b4293) -
  Clean up platform_editor_insertion experiment by shipping control variant. Remove modern TypeAhead
  components and experiment infrastructure while preserving all existing functionality.

## 13.32.0

### Minor Changes

- [`7a3ccae3a8cf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a3ccae3a8cf5) -
  ED-29457Clean up platform_editor_toolbar_aifc_renderer_selection

## 13.31.0

### Minor Changes

- [`c094becfaeeaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c094becfaeeaa) -
  EDITOR-2476 Introduce new utility method to check if nested tables is supported in the schema to
  facilitate removal of gate `platform_editor_use_nested_table_pm_nodes`

## 13.30.0

### Minor Changes

- [`236d9310035ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236d9310035ae) -
  [https://product-fabric.atlassian.net/browse/ED-29205](ED-29205) - use native DOM element for
  editor expand icon

## 13.29.0

### Minor Changes

- [`851ebf59a82a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/851ebf59a82a8) -
  [EDITOR-2459] add new experiment to config file

## 13.28.0

### Minor Changes

- [`0f988dbb4b54b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f988dbb4b54b) -
  Added an experiment and implemented changes to disable lazy loading of internal images found
  within Confluence PDF export pages

## 13.27.0

### Minor Changes

- [`3c501a06f7c8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c501a06f7c8b) -
  [EDITOR-2460] add new experiment to config file

## 13.26.0

### Minor Changes

- [`7faacb80f6865`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7faacb80f6865) -
  Remove platform_editor_toolbar_aifc_exp_code_toggle experiment
- [`29d0693bd5373`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29d0693bd5373) -
  EDITOR-2581 Fire event for suppressAllToolbars api being used

## 13.25.0

### Minor Changes

- [`68059d62a8bbc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68059d62a8bbc) -
  ED-29461 Clean up platform_editor_toolbar_task_list_menu_item

### Patch Changes

- Updated dependencies

## 13.24.0

### Minor Changes

- [`54ccde94eb18c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54ccde94eb18c) -
  ED-29459 Clean up platform_editor_toolbar_aifc_toolbar_analytic

## 13.23.0

### Minor Changes

- [`c6c113481c118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6c113481c118) -
  Updates limited mode to include lcm sizes in decision to engage.

### Patch Changes

- Updated dependencies

## 13.22.0

### Minor Changes

- [`351b338797ae4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/351b338797ae4) -
  ED-29460 Clean up platform_editor_toolbar_aifc_fix_editor_view

## 13.21.0

### Minor Changes

- [`28ba94dae8f9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28ba94dae8f9a) -
  [ux] EDITOR-2458 Replace usage of \_\_suppressAllToolbars with userIntentPlugin

## 13.20.0

### Minor Changes

- [`755d06b52ebe4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/755d06b52ebe4) -
  Add table sticky header experiment

### Patch Changes

- [`b687f93157a72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b687f93157a72) -
  Typescript fixes

## 13.19.2

### Patch Changes

- [`71746e992b602`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71746e992b602) -
  Add aa keys & exposure event for insert-block

## 13.19.1

### Patch Changes

- [`da82d015556d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da82d015556d4) -
  Fix a bug where repeatedly cloning the media plugin state would cause severe performance
  degradation over time

## 13.19.0

### Minor Changes

- [`ce0b8f9e44b69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce0b8f9e44b69) -
  [ux] [ED-29581] Removes bidi character scanning from code blocks and code snippets

## 13.18.2

### Patch Changes

- [`b2520b000ee03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2520b000ee03) -
  ED-29593 cleanup platform_editor_ttvc_nodes_in_viewport

## 13.18.1

### Patch Changes

- [`5df1f9fc61bdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5df1f9fc61bdd) -
  Cleans up experiment platform_editor_layout_node_view_early_exit

## 13.18.0

### Minor Changes

- [`f3e7f3af81cee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3e7f3af81cee) -
  [ux] NO-ISSUE clean up platform_editor_create_link_on_blur

## 13.17.0

### Minor Changes

- [`e5f402044b1c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5f402044b1c6) -
  Add media render error analytics

## 13.16.1

### Patch Changes

- [`c1691aca7fb1d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1691aca7fb1d) -
  [ux] Update and standardise insert menu ordering behaviour to support localisation

## 13.16.0

### Minor Changes

- [`916133ef0c6dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/916133ef0c6dd) -
  [ux] Editor experience tracking foundation

## 13.15.1

### Patch Changes

- [`5f70b8e74f5f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f70b8e74f5f3) -
  tidy up feature flag platform_editor_tables_scaling_css
- Updated dependencies

## 13.15.0

### Minor Changes

- [`f34518606af3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f34518606af3d) -
  [ux] Fixes UI issues of the HoverLinkOverlay when it is shown on a heading and on a mulitline
  smartlink.

## 13.14.0

### Minor Changes

- [`18aec70029328`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18aec70029328) -
  EDITOR-2420 Rename parameter values of `dense` contentMode to `compact`

## 13.13.1

### Patch Changes

- [`03153a278b044`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03153a278b044) -
  Add new mentions detection logic

## 13.13.0

### Minor Changes

- [`0560b4dfd1361`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0560b4dfd1361) -
  Experiment with disabling prosemirror rendering in SSR

### Patch Changes

- [`b4c5701e7f2be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4c5701e7f2be) -
  Adds a PR task to to ensure that if an override was added/removed, it was a safe change.

## 13.12.1

### Patch Changes

- [`1c601de07087b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c601de07087b) -
  Fix for CLS issue in Editor Resizer Component
- Updated dependencies

## 13.12.0

### Minor Changes

- [`08782f92b4f09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08782f92b4f09) -
  COMMENTS-5684-fe-cleanup-and-archive-cc-comments-include-path-for-renderer-emojis

## 13.11.0

### Minor Changes

- [`81a75afebab41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81a75afebab41) -
  Update api for smarter suggested space recommendations.

## 13.10.1

### Patch Changes

- [`18f1ab6ba31b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18f1ab6ba31b0) -
  improve table overshadow under experiment with variants including variant1: complete remove table
  overflow shadowing, variant2: complete remove table overflow shadowing but have border in table
  outer wrapper, variant3: use css-only driven table overflow shadowing.

## 13.10.0

### Minor Changes

- [`1a90419a2ae30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a90419a2ae30) -
  [ED-29484] remove references to platform_editor_smart_link_cmd_ctrl_click

## 13.9.0

### Minor Changes

- [`0b4cd77e72217`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b4cd77e72217) -
  clean up references to platform_editor_controls_performance_fixes

## 13.8.0

### Minor Changes

- [`3e586d8ee0ce4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e586d8ee0ce4) -
  Remove platform_editor_aifc_selection_toolbar_responsive exp and gate new logic in aiPlugin

## 13.7.0

### Minor Changes

- [`a4db0a2351f7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4db0a2351f7d) -
  [ux] ED-29502 Add plain text quick insert option to codeBlockPlugin

## 13.6.1

### Patch Changes

- [`925eb6478e9a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/925eb6478e9a5) -
  Remove overflowY on tables to prevent Y axis scroll bar showing on Windows.

## 13.6.0

### Minor Changes

- [`db98777e904a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db98777e904a9) -
  [https://product-fabric.atlassian.net/browse/ED-29490](ED-29490) - remove
  platform_editor_vanilla_dom experiment

### Patch Changes

- [`0c76d70d520fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c76d70d520fa) -
  [ux] Cleanup cc_editor_interactions_trigger_traceufointeraction
- [`02d5fa5dcc791`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02d5fa5dcc791) -
  Cleanup cc_editor_ufo_hold_table_till_resize_complete

## 13.5.0

### Minor Changes

- [`ff53e1bfc6c25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff53e1bfc6c25) -
  [ED-29482] clean up references to platform_editor_toolbar_rerender_optimization_exp
- [`663926469ec70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/663926469ec70) -
  Remove experiment platform_editor_update_modal_close_button

## 13.4.0

### Minor Changes

- [`482bcdc75598e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/482bcdc75598e) -
  ED-29462 Clean up platform_editor_toolbar_aifc_responsiveness_update

## 13.3.0

### Minor Changes

- [`27d1948b0874f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27d1948b0874f) -
  [ux] @atlaskit/smart-card: Added experiment variation coloring for the inline smartlink connect
  button. @atlaskit/tmp-editor-statsig: Added experiment gate to test config and overrides setup

## 13.2.0

### Minor Changes

- [`dbff10f5a27ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbff10f5a27ee) -
  [ux] [ED-29347] Refactors extension hover styles to pure CSS
- [`2e913b897ced3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e913b897ced3) -
  [https://product-fabric.atlassian.net/browse/ED-29463](ED-29463) - clean up
  platform_editor_media_card_vc_wrapper_attribute Statsig experiment
- [`a3254a75cdfb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3254a75cdfb7) -
  [ED-29448] clean up experiment platform_editor_toolbar_aifc_patch_2

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`4ad69354a021d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ad69354a021d) -
  Remove references to platform_editor_toolbar_aifc_patch_1 experiment, remove
  useToolbarDropdownMenuOld export from @atlaskit/editor-toolbar package

### Patch Changes

- Updated dependencies

## 13.0.0

### Major Changes

- [`bd8df9c39d428`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd8df9c39d428) -
  Removed refs to old experiment platform_editor_ai_aifc

## 12.33.0

### Minor Changes

- [`20c74a7647d3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20c74a7647d3e) -
  [ux] ED-29274 Add missing tooltip for toolbar buttons

## 12.32.0

### Minor Changes

- [`3313b6542c788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3313b6542c788) -
  [ux] [ENGHEALTH-30483] use `hasCloseButton` or CloseButton for ModalHeader

### Patch Changes

- Updated dependencies

## 12.31.0

### Minor Changes

- [`fb6997c75469f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb6997c75469f) -
  [ux] ED-29319 [CR-6a] Update full page toolbar responstiveness

## 12.30.0

### Minor Changes

- [`c7f63d8f3fd7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7f63d8f3fd7b) -
  [ED-29266] add platform_editor_toolbar_aifc_renderer_selection experiment
- [`9af8b5101d35f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9af8b5101d35f) -
  [https://product-fabric.atlassian.net/browse/ED-29411](ED-29411) - clean up
  platform_editor_memoized_node_check experiment
- [`f3461c712ac67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3461c712ac67) -
  Remove platform_editor_table_use_shared_state_hook_fg FG, add
  platform_editor_table_drag_handle_hover experiments

### Patch Changes

- [`2c4405f422ac7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c4405f422ac7) -
  clean up feature flag for static emotion
- Updated dependencies

## 12.29.0

### Minor Changes

- [`6d186dc817ef9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d186dc817ef9) -
  [ux] ED-26884 fix bug where resize columns for nested table results in a scrollbar
- [`e49f1d35e507a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e49f1d35e507a) -
  [https://product-fabric.atlassian.net/browse/ED-29349](ED-29349) - add one tick provider (SSR)
  support for emojis in editor and live pages

## 12.28.0

### Minor Changes

- [`6af30673f7cee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6af30673f7cee) -
  [ux] Adding padding to the left and right side of highlighted text

## 12.27.0

### Minor Changes

- [`d5e5b25fe885a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5e5b25fe885a) -
  [ux] ED-29226 Open block menu when drag handle is focussed and space or enter key is pressed

## 12.26.0

### Minor Changes

- [`0203ffb1d311e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0203ffb1d311e) -
  Updated experiment config to split out embed preview action handling from core hover card behavior

### Patch Changes

- Updated dependencies

## 12.25.1

### Patch Changes

- [`6b6eca9cee16d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b6eca9cee16d) -
  Switch from platform_editor_preview_panel_responsiveness to confluence_preview_panels_exp to roll
  out to GA under Confluence experiment.
- Updated dependencies

## 12.25.0

### Minor Changes

- [`3463fb9dbb744`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3463fb9dbb744) -
  [ux] Add experiment for new compact mode

## 12.24.0

### Minor Changes

- [`e24c73c66f022`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e24c73c66f022) -
  [ux] ED-29268 [SoftServ] Toolbar doesn’t move with text when text alignment change

## 12.23.0

### Minor Changes

- [`9662879e8506e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9662879e8506e) -
  [ux] EDITOR-1354 Prevent remount of taskItemNodeView children when state is changed

## 12.22.0

### Minor Changes

- [`dfbeee51d9d4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dfbeee51d9d4a) -
  Registers Editor Experiment checks with UFOs gate tracking

## 12.21.0

### Minor Changes

- [`553afc302139b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/553afc302139b) -
  Add analytic emitter component which fires an event when dropdowns are viewed

## 12.20.0

### Minor Changes

- [`28ca2de894404`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28ca2de894404) -
  ENGHEALTH-40158 fix inline image button in media element menu missing aria-checked when unselected

## 12.19.0

### Minor Changes

- [`77f5d276a6b30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77f5d276a6b30) -
  [ux] Put layout and expand format menu visibility behind experiment flags

## 12.18.0

### Minor Changes

- [`cebd8f9171426`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cebd8f9171426) -
  [ux] ED-29159 Implement transform task inside lists - handle logic

## 12.17.0

### Minor Changes

- [`cef73d344aa16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cef73d344aa16) -
  EDITOR-1391 add analytics event for initial editor width

## 12.16.0

### Minor Changes

- [`99f67e6caf2b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99f67e6caf2b2) -
  Add aria-label to table floating insert buttons to address button-name A11Y violation
- [`d352feb9b2d97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d352feb9b2d97) -
  [ux] NO-ISSUE Change blocktaskItem enablement experiment to a new tenantId based experiment

## 12.15.0

### Minor Changes

- [`66414cddf2784`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66414cddf2784) -
  Add new platform_editor_toolbar_aifc_fix_editor_view experiment, replace destructured objects with
  direct property access

### Patch Changes

- [`f31129999be36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f31129999be36) -
  Add improve writing on paste AA test

## 12.14.0

### Minor Changes

- [`345a4e1939d12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/345a4e1939d12) -
  [ux] [ED-28733] Add responsiveness support for selection toolbar
- [`68424716235d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68424716235d0) -
  [ux] EDITOR-1156 Allow checkbox in blockTaskItem node to be selected with keyboard arrows

## 12.13.0

### Minor Changes

- [`52e588636f4d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52e588636f4d0) -
  Add new 'changeColor' Editor Command to editor-plugin-text-color, add new keys for clear color
  menu item, add new clear color menu item, add new platform_editor_toolbar_aifc_patch_4 experiment
- [`599faf4ddf537`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/599faf4ddf537) -
  [ED-29230] Fixes the VC offender div.layout-section-container from unnecessarily mutating the DOM
  by returning null instead of a div

## 12.12.0

### Minor Changes

- [`5de213b733131`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5de213b733131) -
  [ux] ED-29123 fix paragraph shifting on hover when next to image with wrap-right/left

## 12.11.0

### Minor Changes

- [`52c2f0aa06497`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52c2f0aa06497) -
  [EDITOR-1433] Add editor_refactor_backspace_task_and_decisions experiment

## 12.10.0

### Minor Changes

- [`73bece405a55b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73bece405a55b) -
  [EDITOR-1433] Add editor_refactor_backspace_task_and_decisions experiment

### Patch Changes

- [`c0656bad0f992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0656bad0f992) -
  EDITOR-1389 fix table container width behind platform_editor_table_container_width_fix

## 12.9.1

### Patch Changes

- [`88eddbfa8aadd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88eddbfa8aadd) -
  clean up FF of static emotion for editor

## 12.9.0

### Minor Changes

- [`3764ac0028e9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3764ac0028e9d) -
  [ux] CONFCLOUD-68427-allow-elements-in-expands-to-be-aligned

### Patch Changes

- [`0d0fe7a300841`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d0fe7a300841) -
  Cleanup platform_editor_usesharedpluginstatewithselector experiment
  - BREAKING CHANGE: sharedPluginStateHookMigratorFactory is deleted from @atlaskit/editor-common

## 12.8.0

### Minor Changes

- [`c0113eeccb2df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0113eeccb2df) -
  [ux] ED-29120 add a new config option for default editor preset
  (`toolbar.enableNewToolbarExperience`) which allows the new toolbar to be disabled. This is needed
  for editors that can't be excluded at the experiment level.

## 12.7.0

### Minor Changes

- [`0812ff5bd7bd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0812ff5bd7bd1) -
  Dont render menu sections in live view

## 12.6.0

### Minor Changes

- [`9fd320fad58ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9fd320fad58ed) -
  EDITOR-1516 Updated ADF experiments

## 12.5.0

### Minor Changes

- [`db97eb262cc5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db97eb262cc5a) -
  replace platform_editor_toolbar_aifc with separate experiements for jira and confluence

## 12.4.0

### Minor Changes

- [`5c1589424fcc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c1589424fcc4) -
  ED-29088 - Add nodesInViewport metric to proseMirrorRendered events.

## 12.3.0

### Minor Changes

- [`659a799cb7f84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/659a799cb7f84) -
  Added platform_editor_hydratable_ui experiment

## 12.2.0

### Minor Changes

- [`50976babce55d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50976babce55d) -
  Add new 'onClick' to dropdown menu, hook up new toolbar api to regsiter components on selection
  change, add new safeRegistry method to replace existing objects

## 12.1.0

### Minor Changes

- [`4a31ea74ba10f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4a31ea74ba10f) -
  [ux] [ED-29057] create new ranks and groups for track changes section and render undo, redo and
  diff in separate button groups behind platform_editor_toolbar_aifc_patch_2 gate

## 12.0.0

### Major Changes

- [`eaaa054620847`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eaaa054620847) -
  Cleanup media toolbar performance experiment

## 11.12.0

### Minor Changes

- [`36e649e4988d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36e649e4988d3) -
  [ux] ED-29072 close all menus on nested menu item clicked

## 11.11.0

### Minor Changes

- [`51f3f2db61f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51f3f2db61f6e) -
  Add ranks and keys for new collapsed text section component, add responsive container to
  PrimaryToolbar export with new query selectors to hide empty elements, export types

## 11.10.0

### Minor Changes

- [`bfec478c9e91b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bfec478c9e91b) -
  Splits platform_editor_preview_panel_linking_exp into one for Jira and one for Confluence and
  switches to editorExperiment util.

## 11.9.0

### Minor Changes

- [`55a7e20e3fd4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55a7e20e3fd4c) -
  [ux] ED-29050 add support for rendering custom primary toolbar components to new toolbar
- [`4ef462fecb522`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ef462fecb522) -
  [ux] [ED-29003] Register loom component as a dropdown menu item in overflow menu

### Patch Changes

- [`bf3ab0c552ba7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf3ab0c552ba7) -
  [ux] ED-29000 Add keyboard navigation to colour palette and minor UI fixes

## 11.8.1

### Patch Changes

- [`1eba43a7b680d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eba43a7b680d) -
  ED-29000 - Add platform_editor_toolbar_aifc_patch_1 experiment

## 11.8.0

### Minor Changes

- [`463f3da1f7822`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/463f3da1f7822) -
  ED-29040 add experiment platform_editor_toolbar_aifc_template_editor which enables the new toolbar
  in the template editor

## 11.7.0

### Minor Changes

- [`c29118e6ca79d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c29118e6ca79d) -
  ED-28986 create initial version of synced blocks

## 11.6.0

### Minor Changes

- [`2a8dcec064275`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a8dcec064275) -
  [ED-28449] add experiment to config file

### Patch Changes

- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs

## 11.5.0

### Minor Changes

- [`14e7b85d72f07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14e7b85d72f07) -
  EDITOR-1385 Setup platform_editor_ai_non_iw_adf_streaming experiment.

## 11.4.0

### Minor Changes

- [`4339fad1c3ec0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4339fad1c3ec0) -
  Updated expVal to default true for tests

## 11.3.1

### Patch Changes

- [`3cb013fc55d88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3cb013fc55d88) -
  Add initial trigger for Improve Writing on Paste experiment

## 11.3.0

### Minor Changes

- [`45b7e7965939b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45b7e7965939b) -
  [ux] [I18N-2877] add locale to datepicker i18n and day of week
- [`205cf133d4d59`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/205cf133d4d59) -
  [ux] Update max width for breakout to be the same as for non-breakout nodes to fix vc90 regression
  behind platform_editor_breakout_resizing_vc90_fix and platform_editor_breakout_resizing

### Patch Changes

- Updated dependencies

## 11.2.0

### Minor Changes

- [`3d41d42ada6d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d41d42ada6d5) -
  [ED-28600] add new experiment for A11Y violation fixes

## 11.1.0

### Minor Changes

- [`0412437292a6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0412437292a6d) -
  Switches linking changes for Preview Panel from FG to an experiment.

## 11.0.0

### Major Changes

- [`25ec3e3638f52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25ec3e3638f52) -
  Cleanup advanced code block experiment

### Patch Changes

- [`6ca68bbf39757`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ca68bbf39757) -
  Change all AIFC feature gates over to an experiment platform_editor_ai_aifc

## 10.1.0

### Minor Changes

- [`aa1fb76d0b8a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa1fb76d0b8a3) -
  EDITOR-1315 Converted IW experiment to multivariant experiment.

## 10.0.0

### Major Changes

- [`e2bb51245dcec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2bb51245dcec) -
  ED-28774 add native editor anchor support

### Patch Changes

- Updated dependencies

## 9.29.0

### Minor Changes

- [`01301aa6646c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01301aa6646c4) -
  Add advanced codeblocks experiment for jira.

## 9.28.0

### Minor Changes

- [#200948](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200948)
  [`8dd9a944113d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8dd9a944113d5) -
  Introduced throttling for portals

## 9.27.0

### Minor Changes

- [#199487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199487)
  [`9146513a60d45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9146513a60d45) -
  Add a new experiment for code folding in the editor.

## 9.26.0

### Minor Changes

- [`13a1ad07bb39e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13a1ad07bb39e) -
  [ux] EDITOR-1146 | EDITOR-1176 Introduce `blockTaskItem` node to Renderer and Editor
  `editor-plugin-tasks-and-decisions` which adopts the same code and functionality as the regular
  `taskItem` except that it allows block content such as extensions to be inserted. This is to
  facilitate TinyMCE migration which requires usage of the Legacy Content Extension.

## 9.25.0

### Minor Changes

- [#196697](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/196697)
  [`18b5fbc52627b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18b5fbc52627b) -
  [ux] Adds block menu plugin for full-page preset and shows the menu when drag handle is clicked.

### Patch Changes

- [#197019](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197019)
  [`a0cb47e879f31`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0cb47e879f31) -
  ENGHEALTH-32239 Only group as radio button if not explicitly set to false behind FG
- [`a0e6cdeb5a90c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0e6cdeb5a90c) -
  [ux] New experiment to unify the handling of panel insertion to more consistent behaviour.

## 9.24.0

### Minor Changes

- [#196046](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/196046)
  [`b0dad85aa7c35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0dad85aa7c35) -
  [ux] [ED-27974] Allow hyperlink plugin to change text to link on blur

## 9.23.0

### Minor Changes

- [#195965](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195965)
  [`7fda5827b37c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fda5827b37c1) -
  ENGHEALTH-32254 Add aria-label to dropdownButtonItem so that ariaLabel from ai button will be
  passed in

## 9.22.0

### Minor Changes

- [`f62a413f74677`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f62a413f74677) -
  ENGHEALTH-32249 A11y violation detected for rule "aria-valid-attr-value" for
  "@atlaskit/editor-core" from "Editor"

## 9.21.0

### Minor Changes

- [`c08b561ac933b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c08b561ac933b) -
  [ux] Fixes a regression where isSelectedViaDragHandle state wasn't updated correctly.

## 9.20.0

### Minor Changes

- [#193468](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193468)
  [`e626b68cc9c4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e626b68cc9c4c) -
  [ux] [CONFCLOUD-82368] Hide layout resize handles until interaction instead of unrendering to
  prevent rerenders of content inside layouts

## 9.19.0

### Minor Changes

- [#193381](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193381)
  [`468cb58f0615b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/468cb58f0615b) -
  ENGHEALTH-32254 Add aria label to buttons for accessibility

## 9.18.0

### Minor Changes

- [#193268](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193268)
  [`4a345f374785e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4a345f374785e) -
  [ux] ED-28208 Fix pasting table into selected table results in a nested table

## 9.17.0

### Minor Changes

- [#191617](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191617)
  [`49f632112178c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49f632112178c) -
  Bugfix - pass path for emojis during renderer serialization to generate correct renderer_start_pos

### Patch Changes

- Updated dependencies

## 9.16.0

### Minor Changes

- [#192346](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192346)
  [`a2de3fc822824`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2de3fc822824) -
  [JRACLOUD-95277] Modifying experiment name

## 9.15.0

### Minor Changes

- [#190691](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190691)
  [`e4343163813c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4343163813c4) -
  [ux] [JRACLOUD-95277] When numbered column is on, use percentage scaling for colWidths if the
  tableWidth is less than the maxWidth and the column width is greater than the min colWidth

## 9.14.0

### Minor Changes

- [#189832](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189832)
  [`a3b339a1e6839`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3b339a1e6839) -
  [ux] ED-28512 Update styling to fix card flickering issue in bodiedExtension

### Patch Changes

- [#190588](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190588)
  [`b22e308cfd320`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b22e308cfd320) -
  Replace experiment key platform_editor_useSharedPluginStateSelector with
  platform_editor_useSharedPluginStateWithSelector

## 9.13.0

### Minor Changes

- [#191209](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191209)
  [`814220fd4e624`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/814220fd4e624) -
  EDITOR-1151 Enable ADF support for change tone and spelling and grammar.

## 9.12.0

### Minor Changes

- [#190655](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190655)
  [`b74e88d5ebade`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b74e88d5ebade) -
  [https://product-fabric.atlassian.net/browse/ED-28597](ED-28597) - add
  platform_editor_smart_card_otp editor Statsig experiment

### Patch Changes

- Updated dependencies

## 9.11.0

### Minor Changes

- [#190680](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190680)
  [`c27708467595b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c27708467595b) -
  [ux] ENGHEALTH-32145 A11y violation detected for rule "label" for "@af/editor-plugin-table-tests"
  from "Editor: Jenga"

## 9.10.0

### Minor Changes

- [#190110](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190110)
  [`0fc96695978de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fc96695978de) -
  Fix breakout width calculation in full width

## 9.9.0

### Minor Changes

- [#188597](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188597)
  [`4de5a96f3e24c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4de5a96f3e24c) -
  [ED-28523] Enable new editor element toolbars UI for Jira
- [#177991](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177991)
  [`309e093d70774`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/309e093d70774) -
  [ux] [ED-28358] add disableSubmitButton prop to feedback collector

## 9.8.0

### Minor Changes

- [#185940](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185940)
  [`456bee393c4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/456bee393c4d3) -
  [ux] When editor-area is less than 768px wide, we reduce editor gutters to 24px in Full-page
  editor.

## 9.7.0

### Minor Changes

- [#185577](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185577)
  [`56dba46f231aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56dba46f231aa) -
  [EDITOR-837] Cleanup experiment editor_ai_converge_free_gen_on_rovo
- [#185617](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185617)
  [`c766e636b2d44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c766e636b2d44) -
  ED-28220 clean up exp platform_editor_controls_toolbar_pinning_exp

## 9.6.0

### Minor Changes

- [#185643](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185643)
  [`5954e6c1fbac5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5954e6c1fbac5) -
  [ux] [ED-28432] Add orange highlight color and reorder color swatches

## 9.5.0

### Minor Changes

- [#184968](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184968)
  [`a52007f9eed36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a52007f9eed36) -
  Introduce a performance experiment to avoid running media floating toolbar code unless selected.

## 9.4.0

### Minor Changes

- [#184563](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184563)
  [`d5b7a19b7e9ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5b7a19b7e9ad) -
  Adds UFO holds to the table component on load

## 9.3.0

### Minor Changes

- [#184251](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184251)
  [`be8b910f66de1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be8b910f66de1) -
  [ED-91152] Clean up experiment editor_text_highlight_orange_to_yellow

## 9.2.0

### Minor Changes

- [#178699](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178699)
  [`52404712b174a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52404712b174a) -
  Added a new experiment key for jira work sync and added new logic for issue-reformatter for
  improve description flow behind an experiment

### Patch Changes

- Updated dependencies

## 9.1.0

### Minor Changes

- [#179798](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179798)
  [`b74544d17393f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b74544d17393f) -
  [ux] [ED-27963] this change is creating a new Editor Command inside expandPlugin to toggle open
  expands with active matches from Find&Replace

## 9.0.0

### Major Changes

- [#178344](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178344)
  [`d6ea53c8a5621`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6ea53c8a5621) -
  EDITOR-988: Clean up dynamic selection toolbar AI button.

## 8.8.0

### Minor Changes

- [#181826](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181826)
  [`9cebc9f86c7c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cebc9f86c7c0) -
  [ux] EDITOR-991 - Remove no longer needed prompts Brainstorm, Change tone to neutral and Rephrase
  from the Command Palette / Rovo Toolbar for Confluence

## 8.7.0

### Minor Changes

- [#180495](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180495)
  [`eb0bc71e25f89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb0bc71e25f89) -
  Cleaned up floating toolbar in ssr experiment
- [#180491](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180491)
  [`33c19072599ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/33c19072599ca) -
  Tidied up smart card overlay experiment
- [#180500](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180500)
  [`11b9d2a6abab1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11b9d2a6abab1) -
  Cleaned up shadow defer calculation experiment

## 8.6.0

### Minor Changes

- [#180034](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180034)
  [`e0f007346fbca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0f007346fbca) -
  EDITOR-994 Cleaned up editor_ai_comment_freegen_rovo experiment.

## 8.5.0

### Minor Changes

- [#178180](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178180)
  [`50828d60b0bb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50828d60b0bb8) -
  Removes experiment to not render children of expand element until it gets expanded

## 8.4.0

### Minor Changes

- [#178354](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178354)
  [`8768b869f9245`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8768b869f9245) -
  Cleanup platform_editor_stable_editorview_classname experiment

### Patch Changes

- Updated dependencies

## 8.3.0

### Minor Changes

- [#177692](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177692)
  [`19ab0513e027f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19ab0513e027f) -
  Add defaultValue parameter to expValEq and expValEqNoExposure to allow for checking default state
  (e.g. false state) and avoid issue when experiment is not defined

## 8.2.0

### Minor Changes

- [#176094](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176094)
  [`09e338a3d7dab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09e338a3d7dab) -
  [ED-28357] move find&replace work from behind feature gates to the new experiment
  platform_editor_find_and_replace_improvements

## 8.1.0

### Minor Changes

- [#174924](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174924)
  [`5dfbb5e243380`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dfbb5e243380) -
  adding initial functionality to run experiment to pin whiteboards at the top of the quick insert
  menu

### Patch Changes

- Updated dependencies

## 8.0.0

### Major Changes

- [#174513](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174513)
  [`9190f78c5c704`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9190f78c5c704) -
  Remove platform_editor_exp_disable_lnv experiment key.

### Minor Changes

- [#173957](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173957)
  [`21b6ca0e1a353`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21b6ca0e1a353) -
  EDITOR-896 Added improve writing in ADF experiment.

## 7.2.0

### Minor Changes

- [#173357](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173357)
  [`f17a667b25b42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f17a667b25b42) -
  enable merging of prosemirror steps for single player sessions

## 7.1.0

### Minor Changes

- [#170742](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170742)
  [`9c026e8d50959`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c026e8d50959) -
  Add data-media-vc-wrapper attribute to Editor MediaCardWrapper component

## 7.0.0

### Major Changes

- [#170188](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170188)
  [`c762dff80948d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c762dff80948d) -
  [EDITOR-787] Removed retry experiment related code

## 6.2.0

### Minor Changes

- [#166327](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166327)
  [`56ba43df67f02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56ba43df67f02) -
  ED-28157 implment reduced drop target logic
- [#168590](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168590)
  [`e9250f202882e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9250f202882e) -
  Added experiment to defer shadow calculations until node is visible

## 6.1.0

### Minor Changes

- [#168742](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168742)
  [`43b55fe50be89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43b55fe50be89) -
  Add experiment to show no cursor on initial edit page

## 6.0.0

### Major Changes

- [#166402](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166402)
  [`86b124543d340`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/86b124543d340) -
  NO-ISSUE: Convert from experiment (editor_ai_in_editor_streaming) to feature gate
  (platform_editor_ai_in_editor_streaming)

### Minor Changes

- [#167123](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167123)
  [`8baa50249f460`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8baa50249f460) -
  fix: stable class name for EditorView.dom

## 5.14.1

### Patch Changes

- [#167332](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167332)
  [`5d312dcfaa21a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d312dcfaa21a) -
  Fix expValEquals should work when FeatureGate client is not initialised

## 5.14.0

### Minor Changes

- [#167295](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167295)
  [`6c94765105520`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c94765105520) -
  [https://product-fabric.atlassian.net/browse/ED-28212](ED-28212) - the `validNode()` function from
  @atlaskit/editor-core package will use memoization

## 5.13.0

### Minor Changes

- [#161626](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161626)
  [`a614421730437`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a614421730437) -
  [ux] EDITOR-769: Implement first phase of new AI Palette redesigns for Preview modal behind fg
  platform_editor_new_ai_palette

## 5.12.0

### Minor Changes

- [#165835](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165835)
  [`b7143f7822214`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7143f7822214) -
  Deprecate editorExperiments in favour of expValEquals

## 5.11.1

### Patch Changes

- [#165694](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165694)
  [`2e1b7ff8a2e49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e1b7ff8a2e49) -
  refactor: align expValEquals and expValEqualsNoExposure to jira and confluence APIs

## 5.11.0

### Minor Changes

- [#165562](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165562)
  [`59af663a32c9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59af663a32c9a) -
  Reduce block control re-renders under experiment

## 5.10.0

### Minor Changes

- [#163546](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163546)
  [`d3faab1b963ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3faab1b963ad) -
  [ux] ED-28147 smart link support for cmd/ctrl click to open in new tab

## 5.9.0

### Minor Changes

- [#164680](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164680)
  [`6e5063967bda1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e5063967bda1) -
  EDITOR-759 Put improve writing on full page using ADF streaming behind experiment.

## 5.8.0

### Minor Changes

- [#163510](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163510)
  [`82ae25a1f9aaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82ae25a1f9aaa) -
  Adds expValEquals and expValEqualsNoExposure methods

## 5.7.0

### Minor Changes

- [#163573](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163573)
  [`21e93839ec382`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21e93839ec382) -
  Convert platform_editor_controls_toolbar_pinning fg to
  platform_editor_controls_toolbar_pinning_exp experiment

## 5.6.0

### Minor Changes

- [#163183](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163183)
  [`90c987607095d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90c987607095d) -
  Disable lazy node view behind an experiment

## 5.5.0

### Minor Changes

- [#154562](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154562)
  [`9a3495cb72638`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a3495cb72638) -
  Support AnalyticsStep filtering for collab

## 5.4.0

### Minor Changes

- [#161893](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161893)
  [`432e1c30874a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/432e1c30874a0) -
  controls performance gating switch to experiment

## 5.3.0

### Minor Changes

- [#161914](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161914)
  [`b1a7ef0ae8d44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1a7ef0ae8d44) -
  Switches text formatting options optimisation from FG to Experiment flag

## 5.2.0

### Minor Changes

- [#161266](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161266)
  [`6d9c690526ff6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d9c690526ff6) -
  Added experiment for smart links open button

## 5.1.0

### Minor Changes

- [#159894](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159894)
  [`98f3c43ca93c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98f3c43ca93c5) -
  Avoid unnecessary reflows in the width plugin.

## 5.0.0

### Major Changes

- [#159655](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159655)
  [`24f8c627d50f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24f8c627d50f2) - ##
  WHAT? Remove experimental graceful edit mode from view mode plugin and associated props.

  ## WHY?

  This experiment is being cleaned up and we are no longer proceeding in this direction.

  ## HOW to adjust?

  This experiment was only enabled for Confluence and should not have been enabled in other places.
  If for some reason any of the following props/state/methdos were used please remove them:
  - isConsumption
  - contentMode
  - initialContentMode
  - updateContentMode

### Minor Changes

- [#160575](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160575)
  [`c340cf0e2d6c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c340cf0e2d6c2) -
  Expose emoji provider promise to initialise in the toolbar earlier.
- [#156919](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156919)
  [`379f5c27f4939`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/379f5c27f4939) -
  delay table sticky headers until table is in viewport

## 4.25.0

### Minor Changes

- [#159149](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159149)
  [`ba8a35f91cb65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba8a35f91cb65) -
  [ux] EDITOR-717: Implement MVP of in-editor AI response streaming. This is behind the
  editor_ai_in_editor_streaming Statsig experiment.

## 4.24.0

### Minor Changes

- [#158351](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158351)
  [`33c33e91149a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/33c33e91149a1) -
  Cleaned up platform_editor_controls_shadow

## 4.23.0

### Minor Changes

- [#151439](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/151439)
  [`a5631e9713381`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5631e9713381) -
  [EDITOR-724] Editor ai experiment set up + spike feature for quickstart command
- [#156743](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156743)
  [`1aa78352ee4a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1aa78352ee4a9) -
  Add platform_editor_breakout_resizing experiment

## 4.22.0

### Minor Changes

- [#154858](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154858)
  [`bf96267428ccd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf96267428ccd) -
  Adds experiment to not render children of expand element until it gets expanded

## 4.21.1

### Patch Changes

- [#153577](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153577)
  [`2d3375a7a48b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d3375a7a48b1) -
  [EDF-2259] Update usage of next media plugin behind fg 'platform_editor_ai_next_media_plugin'
  instead of experiment 'platform_editor_markdown_next_media_plugin_exp'

## 4.21.0

### Minor Changes

- [#153704](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153704)
  [`edb0da26267e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edb0da26267e6) -
  EDITOR-736 Put agent powered free generate in comment behind experiment.

## 4.20.0

### Minor Changes

- [#153675](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153675)
  [`8e3fe74a1e3ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e3fe74a1e3ed) -
  [ux] [EDITOR-723] Editor AI users use Rovo General Knowledge for free generate

## 4.19.0

### Minor Changes

- [#150067](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150067)
  [`f625a2dfb3214`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f625a2dfb3214) -
  NO-ISSUE: Pass in values into multivariate configs so that it can be picked up by the experiment
  picker in Statlas

## 4.18.0

### Minor Changes

- [#149914](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149914)
  [`069cd0cee4bdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/069cd0cee4bdd) -
  migrate editor core styles under new experiment to prepare optimization

## 4.17.0

### Minor Changes

- [#150957](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150957)
  [`ae21450efe2f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae21450efe2f0) -
  [ux] [EDITOR-697] Add remove retry experiment, update tests and cleanup eslint rules as found

## 4.16.0

### Minor Changes

- [#149327](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149327)
  [`f1ba918778e20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1ba918778e20) -
  EDITOR-676: Add editor_ai_contextual_selection_toolbar_button experiment.

### Patch Changes

- [#148798](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148798)
  [`8112e98809756`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8112e98809756) -
  [No Issue] Clean up virtualization feature flag

## 4.15.0

### Minor Changes

- [#147400](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147400)
  [`800ff50276ed7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/800ff50276ed7) -
  Clean up experiment platform_editor_nested_non_bodied_macros

## 4.14.1

### Patch Changes

- [#145233](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145233)
  [`bc70a53def230`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc70a53def230) -
  Revert nullability checks on experiments package.

## 4.14.0

### Minor Changes

- [#145086](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145086)
  [`974da2c11753a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/974da2c11753a) -
  Reduced dependency list of analytics callback in renderer

## 4.13.0

### Minor Changes

- [#142156](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142156)
  [`9e2d56551d2cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e2d56551d2cc) -
  Remove WithPluginState from Table via platform_editor_usesharedpluginstateselector

## 4.12.0

### Minor Changes

- [#142955](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142955)
  [`4eda8a13e23ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4eda8a13e23ba) -
  [https://product-fabric.atlassian.net/browse/ED-27627](ED-27627) - implement editor
  `featureFlagsPlugin` options creation inside `@atlassian/confluence-presets` package

### Patch Changes

- [#139698](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139698)
  [`cf8ea53ed0264`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf8ea53ed0264) -
  Clean-up nested expand feature gate
- Updated dependencies

## 4.11.0

### Minor Changes

- [#142717](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142717)
  [`d9c2b4afdc497`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9c2b4afdc497) -
  Add a null check for experiment config default value

## 4.10.0

### Minor Changes

- [#141495](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141495)
  [`b336d6ee33b41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b336d6ee33b41) -
  [EDFITOR-306] Cleaned up old inline suggestion experiment, prepping for experiment v2

## 4.9.0

### Minor Changes

- [#141582](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141582)
  [`60370566f23be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60370566f23be) -
  [ux] EDITOR-604 Introduce alternative confidence score for nudges. Allow to configure various
  cutoff values.

## 4.8.0

### Minor Changes

- [#140813](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140813)
  [`c4756a5c1a4ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4756a5c1a4ae) -
  Migrating offline editing feature gates to a new experiment "platform_editor_offline_editing_web"

## 4.7.0

### Minor Changes

- [#140996](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140996)
  [`f24f59a665aaf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f24f59a665aaf) -
  Added a temporary experiment to aid editor controls experiment set up

## 4.6.3

### Patch Changes

- [#133479](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133479)
  [`57fe747245f32`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57fe747245f32) -
  Clean up experiment

## 4.6.2

### Patch Changes

- [#133802](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133802)
  [`f523489c8b68a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f523489c8b68a) -
  [ux] ED-27217 Clean up experiment platform_editor_element_drag_and_drop_nested

## 4.6.1

### Patch Changes

- [#134378](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134378)
  [`210a48c778086`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/210a48c778086) -
  EDITOR-546 Cleaned up platform_editor_cmd_a_progressively_select_nodes to revert to control
  behaviour.

## 4.6.0

### Minor Changes

- [#134562](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134562)
  [`f008c541bb06b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f008c541bb06b) -
  [ux] EDF-2645 Introduce an experiment to cut off low-quality nudges.

## 4.5.0

### Minor Changes

- [#127912](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127912)
  [`d3364031ea983`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3364031ea983) -
  [NO-ISSUE] Cleaning up remaining pass experiments + follow ups

## 4.4.3

### Patch Changes

- [#132261](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132261)
  [`a8fe96525eb2c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8fe96525eb2c) -
  ED-24801 Clean up platform_editor_insert_menu_in_right_rail

## 4.4.2

### Patch Changes

- [#133358](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133358)
  [`d2fa1a1a5d369`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2fa1a1a5d369) -
  [ED-24873] clean up platform_editor_element_level_templates

## 4.4.1

### Patch Changes

- [#132166](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132166)
  [`e1c6dcf47a8a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1c6dcf47a8a2) -
  ED-24538 Clean up platform_editor_basic_text_transformations

## 4.4.0

### Minor Changes

- [#131059](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131059)
  [`dce67fd9ee5e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dce67fd9ee5e2) -
  [ux] ED-26802 tidying contextual formatting experiment

### Patch Changes

- [#131375](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131375)
  [`31ca9bdace9ea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31ca9bdace9ea) -
  Add null check in the case that an experiment is not correctly defined

## 4.3.0

### Minor Changes

- [#128664](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128664)
  [`abca3266336d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abca3266336d9) -
  [ED-23250] Remove form element from MediaFromUrl and consolidate experiments and feature flags in
  prepartion for jira release

## 4.2.0

### Minor Changes

- [#130262](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130262)
  [`236c73af67c7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236c73af67c7b) -
  [ED-24873] This change is cleaning up code from the element templates experiment
  `platform_editor_element_level_templates`.

## 4.1.2

### Patch Changes

- Updated dependencies

## 4.1.1

### Patch Changes

- [#127516](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127516)
  [`f4f3e822fcbd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4f3e822fcbd8) -
  updated default value in config for editor virt experiment

## 4.1.0

### Minor Changes

- [#125372](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/125372)
  [`333d2a5c64229`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/333d2a5c64229) -
  [EDF-2225] Cleanup platform_editor_ai_advanced_prompts Statsig experiment

### Patch Changes

- [#115815](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/115815)
  [`ad7c517ed3b47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad7c517ed3b47) -
  ED-26661 added experiement enables single column layout

## 4.0.0

### Major Changes

- [#126060](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/126060)
  [`fe137e1387076`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe137e1387076) -
  Clean up Action Items experiment in Editor. Overriding the Quick Insert Action description and
  Task Item placeholder will now always take effect.

## 3.6.1

### Patch Changes

- [#123036](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123036)
  [`08a3386cf1088`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08a3386cf1088) -
  Editor virtualization experiment adjustment, fixes

## 3.6.0

### Minor Changes

- [#125840](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/125840)
  [`070cc7406b298`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/070cc7406b298) -
  EDF-2577: Register editor_text_highlight_orange_to_yellow experiment in tmp-editor-statsig
  experiments config

## 3.5.0

### Minor Changes

- [#124688](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124688)
  [`9b1137bda6f87`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b1137bda6f87) -
  [ux] ED-25486 Updates cmd+a behaviour to progressively select nodes behind
  platform_editor_cmd_a_progressively_select_nodes experiment.

## 3.4.0

### Minor Changes

- [#119706](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119706)
  [`42fd258ba482e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42fd258ba482e) -
  ED-26704: enables editor node virtualization experiment

## 3.3.0

### Minor Changes

- [#120426](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120426)
  [`1fc7b1519dbcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1fc7b1519dbcf) -
  Uses a separate FF for the new QuickInsert and Right rail to split them from the other Editor
  Controls features.

## 3.2.0

### Minor Changes

- [#118114](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118114)
  [`21440675d09b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21440675d09b2) -
  [EDF=2455] Added experiment and got rid of feature gate

## 3.1.0

### Minor Changes

- [#116752](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116752)
  [`7e889798e0963`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7e889798e0963) -
  EDF-2276 Clean up jira context experiment

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

## 2.47.0

### Minor Changes

- [#115595](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115595)
  [`8eafb76f48873`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8eafb76f48873) -
  set up nested non-bodied macros experiment

## 2.46.0

### Minor Changes

- [#111692](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111692)
  [`e656e48ee1932`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e656e48ee1932) -
  ED-26473 Adding new experiment for platform_editor_node_nesting_expansion_non_macros

## 2.45.0

### Minor Changes

- [#112096](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112096)
  [`5d95afdd358ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d95afdd358ac) -
  [ux] Creates a package for new QuickInsert and Right Rail UI and adds it under a FF

## 2.44.0

### Minor Changes

- [#111240](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111240)
  [`de6e6869aa62d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de6e6869aa62d) -
  [ux] EDF-2393: Cleanup platform_editor_ai_1p_smart_link_unfurl_in_prompt experiment code
  references and autoformatting plugin integration in confluence

## 2.43.0

### Minor Changes

- [#110672](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110672)
  [`29afa832aa7c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/29afa832aa7c9) -
  Remove a stale experiment

## 2.42.1

### Patch Changes

- [#111057](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111057)
  [`a87f76f559c65`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a87f76f559c65) -
  EDF-2382 Cleaned up platform_editor_ai_change_tone_floating_toolbar, defaulted to control
  behaviour.

## 2.42.0

### Minor Changes

- [#107782](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107782)
  [`cccc7a8347929`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cccc7a8347929) -
  [ux] ED-26378 Remove editor_nest_media_and_codeblock_in_quotes_jira and
  nestMediaAndCodeblockInQuote

## 2.41.0

### Minor Changes

- [#105835](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105835)
  [`e36d012fbbce1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e36d012fbbce1) -
  [ux] EDF-2053 Clean up mentions experiment

## 2.40.1

### Patch Changes

- [#105419](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105419)
  [`d9cef763b7140`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d9cef763b7140) -
  EDF-2255 Configure statsig for content read

## 2.40.0

### Minor Changes

- [#104916](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104916)
  [`372f52e24283d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/372f52e24283d) -
  [ux] EDF-2238 Implemented basic edit response capability in Preview screen.

## 2.39.0

### Minor Changes

- [#105009](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105009)
  [`a4039ebf7ed11`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a4039ebf7ed11) -
  [ux] Implement variant 2 cohorts experience for platform_editor_contextual_formatting_toolbar_v2
  experiment

## 2.38.0

### Minor Changes

- [#103433](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103433)
  [`2ea2995145fa4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2ea2995145fa4) -
  [ux] [https://product-fabric.atlassian.net/browse/EDF-2219] - add Advanced Prompt option into the
  Editor AI Command Palette

## 2.37.0

### Minor Changes

- [#103091](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103091)
  [`eeb701b917e68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eeb701b917e68) -
  EDF-1645: Clean up Draft with AI prefill prompts

## 2.36.0

### Minor Changes

- [#103042](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103042)
  [`a3bcf71666e0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3bcf71666e0d) -
  Replace platform_editor_table_use_shared_state_hook with FG and fix remaining selection bugs
  caused by lack of re-renders

## 2.35.0

### Minor Changes

- [#102564](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102564)
  [`ddd5f55e9bef4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ddd5f55e9bef4) -
  Add multi-select experiment

## 2.34.0

### Minor Changes

- [#100411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100411)
  [`14499ab145534`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14499ab145534) -
  [ux] Introduces advanced code block as per:
  https://hello.atlassian.net/wiki/spaces/EDITOR/pages/4632293323/Editor+RFC+063+Advanced+code+blocks.
  This can be added to an existing editor preset to enrich the code block experience with syntax
  highlighting and can be extended for other features via CodeMirror extensions (ie. autocompletion,
  code folding etc.).
- [#102045](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102045)
  [`44f96aff22dd9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/44f96aff22dd9) -
  [ED-26179] clean up platform_editor_elements_dnd_nested_table

## 2.33.1

### Patch Changes

- [#102069](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102069)
  [`3d4c9e1a85d9c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d4c9e1a85d9c) -
  Clean up platform_editor_dnd_input_performance_optimisation experiment

## 2.33.0

### Minor Changes

- [#101369](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101369)
  [`afb7fc78b78c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/afb7fc78b78c0) -
  Cleaning all related proactive ai spelling and grammar fetaure gates and experiments

## 2.32.1

### Patch Changes

- [#100459](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100459)
  [`105137587329b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/105137587329b) -
  EDF-1803 Cleaned up platform_editor_ai_refine_response_button

## 2.32.0

### Minor Changes

- [#100022](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100022)
  [`0010534ce6037`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0010534ce6037) -
  [https://product-fabric.atlassian.net/browse/EDF-2058](EDF-2058) - cleanup
  platform_editor_ai_knowledge_from_current_page Statsig experiment

## 2.31.0

### Minor Changes

- [#99209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99209)
  [`8785c6901d958`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8785c6901d958) -
  [https://product-fabric.atlassian.net/browse/EDF-1802](EDF-1802) - remove
  platform_editor_ai_response_history Statsig experiment

## 2.30.0

### Minor Changes

- [#97986](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97986)
  [`7bb3014dc6f64`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7bb3014dc6f64) -
  [https://product-fabric.atlassian.net/browse/EDF-1801](EDF-1801) - cleanup
  platform_editor_ai_prompt_link_picker Statsig experiment

## 2.29.0

### Minor Changes

- [#180231](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/180231)
  [`4dbcc3d03b632`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4dbcc3d03b632) -
  [https://product-fabric.atlassian.net/browse/EDF-1844](EDF-1844) - cleanup
  platform_editor_ai_facepile Statsig experiment

## 2.28.0

### Minor Changes

- [#180067](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/180067)
  [`fdee6c449ca83`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fdee6c449ca83) -
  [ux] Adding block quote as an option to the text formatting menu for full page editors

## 2.27.1

### Patch Changes

- [#179266](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179266)
  [`19a796ab55276`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19a796ab55276) -
  EDF-2116 - Cleanup FG platform_editor_ai_release_additional_prompts and experiment
  platform_editor_ai_additional_editor_prompts

## 2.27.0

### Minor Changes

- [#177496](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177496)
  [`dfb96360f8958`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dfb96360f8958) -
  Remove optimise-apply-dnd experiment

## 2.26.1

### Patch Changes

- [#172505](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172505)
  [`3816509a67f5c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3816509a67f5c) -
  EDF-2055 Added platform_editor_ai_knowledge_from_current_page experiment

## 2.26.0

### Minor Changes

- [#175572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175572)
  [`40f53d4bf8e1a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40f53d4bf8e1a) -
  [ux] EDF-1636: Remove 1p placeholder hints experiment platform_editor_ai_1p_placeholder_hints
  making control the default experience again

## 2.25.0

### Minor Changes

- [#169428](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169428)
  [`ded743b539788`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ded743b539788) -
  [ux] ED-25865 auto expand selection to include inline node

## 2.24.0

### Minor Changes

- [#176242](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176242)
  [`15cf55160272d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15cf55160272d) -
  [ux] EDF-2088 - Release additional prompts under FG platform_editor_ai_release_additional_prompts,
  release make shorter, rephrase, convert to table and convert to list, don't release add
  introduction and add conclusion

## 2.23.0

### Minor Changes

- [#173124](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/173124)
  [`58ca6c04a3498`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/58ca6c04a3498) -
  [https://product-fabric.atlassian.net/browse/EDF-2050](EDF-2050) - add @mention support into the
  Editor AI Command Palette

## 2.22.0

### Minor Changes

- [#170373](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170373)
  [`999f7f7bcd35c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/999f7f7bcd35c) -
  [https://product-fabric.atlassian.net/browse/EDF-1798](EDF-1798) - the Link Picker was added into
  the Editor AI Command Palette prompts

## 2.21.1

### Patch Changes

- [#168879](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168879)
  [`b6dd0c637ded9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6dd0c637ded9) -
  [EDF-1903] Add platform_editor_ai_unsplash_page_header experiment

## 2.21.0

### Minor Changes

- [#166948](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166948)
  [`0ab57e453a9f5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0ab57e453a9f5) -
  EDF-1639: Add prefillable prompts for Confluence pages so that when a user selects such prompt, it
  will prefill their AI input field. This is an experiment under platform_editor_ai_draft_with_ai.

## 2.20.1

### Patch Changes

- [#167651](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167651)
  [`5149d4fb1b488`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5149d4fb1b488) -
  Removed experiment editor*ai*-\_proactive_ai_spelling_and_grammar and defaulted the S+G config to
  on

## 2.20.0

### Minor Changes

- [#168098](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168098)
  [`fb613ef23788c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fb613ef23788c) -
  [https://product-fabric.atlassian.net/browse/EDF-1995](EDF-1995) - clean up
  `platform_editor_ai_command_palette_post_ga` Statsig experiment

## 2.19.0

### Minor Changes

- [#160519](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160519)
  [`9a7add3829ded`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9a7add3829ded) -
  [ux] EDF-1866: Add Smart Link unfurling (auto smart link conversion for shorthand ticket
  references like "EDF-123") behind experiment platform_editor_ai_1p_smart_link_unfurl_in_prompt
  into Editor AI prompt field (Prompt Editor)

## 2.18.0

### Minor Changes

- [#165866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165866)
  [`e1ea80ff13502`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e1ea80ff13502) -
  EDF-1949 - Switch experiment platform_editor_live_pages_ai_definitions to FG
  platform_editor_ai_definitions_live_page_view_mode

## 2.17.0

### Minor Changes

- [#165097](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165097)
  [`0bca145c96b65`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0bca145c96b65) -
  [ux] Adds test styles options to the Selection toolbar under Contextual toolbar experiment

## 2.16.0

### Minor Changes

- [#163468](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163468)
  [`dd36c12324efd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dd36c12324efd) -
  JIV-19284 Allow setting task placeholder and quick insert action description for Editor tasks and
  decisions plugin

## 2.15.0

### Minor Changes

- [#164606](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164606)
  [`d5fd875cd67f7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d5fd875cd67f7) -
  remove platform_editor_empty_line_prompt experiment

## 2.14.0

### Minor Changes

- [#161296](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161296)
  [`9a6292ab637fa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9a6292ab637fa) -
  [ED-25521] Add experiment based gating to the insertion logic for nested tables, so we only allow
  nesting tables one level deep when the experiment is active

## 2.13.1

### Patch Changes

- [#162401](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162401)
  [`da610ad81acb7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da610ad81acb7) -
  EDF-1910 Added platform_editor_ai_response_history

## 2.13.0

### Minor Changes

- [#163217](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163217)
  [`d2d5c286e4e86`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d2d5c286e4e86) -
  [ux] EDF-1845 Remove floating toolbar experiment (platform_editor_ai_floating_toolbar_v2). Change
  the behaviour to use the trailing variant of the experiment.

## 2.12.2

### Patch Changes

- [#162710](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162710)
  [`a661bece58fb8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a661bece58fb8) -
  [ux] EDF-1864 Updates the improve writing button from the floating toolbar to use the change tone
  to professional prompt. Added platform_editor_ai_change_tone_floating_toolbar experiment.

## 2.12.1

### Patch Changes

- [#160594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160594)
  [`493429610a122`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/493429610a122) -
  Updated the proactive ai visual formatting experiment gate to use a new gate which is scoped to
  the tenantId. This will no longer be controlled via an experiment.

## 2.12.0

### Minor Changes

- [`1e479826df45b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1e479826df45b) -
  [EDF-1804](https://product-fabric.atlassian.net/browse/EDF-1804)
  [EDF-1805](https://product-fabric.atlassian.net/browse/EDF-1805) - add Refine button to the Editor
  AI Command Palette

### Patch Changes

- [#159628](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159628)
  [`38ed9d4438ed0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/38ed9d4438ed0) -
  EDF-1840 Set up statsig experiment

## 2.11.0

### Minor Changes

- [#159227](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159227)
  [`a82a45030b4c3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a82a45030b4c3) -
  [EDF-1716] Removed getExperimentCohort from @atlassian/generative-ai-modal/utils/experiments

## 2.10.0

### Minor Changes

- [#157006](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157006)
  [`666884d7c9e24`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/666884d7c9e24) -
  ED-25494 experiment on comment on inline node spotlight
- [#157011](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157011)
  [`dcdfd1e83ce5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcdfd1e83ce5a) -
  change ugc typography experiment to a gate

## 2.9.0

### Minor Changes

- [#154829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154829)
  [`0646280e9ab18`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0646280e9ab18) -
  [EDF-1176](https://product-fabric.atlassian.net/browse/EDF-1176) - add pulse EP effect to AI
  button in Editor floating toolbar

## 2.8.0

### Minor Changes

- [#155195](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155195)
  [`73c97aeb48ea9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73c97aeb48ea9) -
  Add platform_editor_support_table_in_comment_jira experiment to control table drag and drop and
  table scaling features to support new table features in jira

## 2.7.0

### Minor Changes

- [#154252](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154252)
  [`00de4abde0cbf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00de4abde0cbf) -
  EDF-1769 - [Prepare Experiment] Live Pages AI definitions

## 2.6.0

### Minor Changes

- [#153024](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153024)
  [`0200c770ddcb2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0200c770ddcb2) -
  [ux] Add multiple column layout via quick insert

## 2.5.0

### Minor Changes

- [#152407](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152407)
  [`d0365c4e1ce72`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0365c4e1ce72) -
  [ux] EDF-1630: Implement 1p prompt placeholder variations experiment behind
  platform_editor_ai_1p_placeholder_hints and prompt input statistic tracking behind
  platform_editor_ai_prompt_input_statistics
- [#152434](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152434)
  [`ab77fcc060a4b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab77fcc060a4b) -
  [EDF-1583](https://product-fabric.atlassian.net/browse/EDF-1583) - cleanup
  platform_editor_ai_command_palate_improvement Statsig experiment

## 2.4.0

### Minor Changes

- [#152099](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152099)
  [`e7d3d5459e447`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e7d3d5459e447) -
  Add optimised-apply-dnd
- [#151154](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151154)
  [`c10924372260d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c10924372260d) -
  minor bump to ensure previously added experiments are picked up by products

## 2.3.2

### Patch Changes

- [#151153](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151153)
  [`b08ca9cb58898`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b08ca9cb58898) -
  Added a new proactive ai prosemirror plugin to the editor ai plugin. This plugin will be used for
  generating recommendations using AI and providing them to the user for inserting

## 2.3.1

### Patch Changes

- [#150384](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150384)
  [`d3dad252dbe46`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d3dad252dbe46) -
  [EDF-1177](https://product-fabric.atlassian.net/browse/EDF-1177) - add pulse effect support into
  editor floating toolbar

## 2.3.0

### Minor Changes

- [#149558](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149558)
  [`5e8619ac0f6e4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e8619ac0f6e4) -
  [ux] [ED-25085] Migrate typography \

  editor-plugin-media:
  - replace caption placeholder span with button
  - replace x between width and height pixel entry with symbol × \

  tmp-editor-statsig:
  - Add experiment `platform_editor_typography_migration_ugc`

## 2.2.1

### Patch Changes

- [#149419](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149419)
  [`9c2e5e1e4cdc9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9c2e5e1e4cdc9) -
  [ux] Update Floating toolbar to new UX designs

## 2.2.0

### Minor Changes

- [#147660](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147660)
  [`a407a8fbc874b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a407a8fbc874b) -
  ED-24365 Support commenting inside bodied extension content in the Renderer

## 2.1.15

### Patch Changes

- [#147137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147137)
  [`339de234bcb4c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/339de234bcb4c) -
  [EDF-1508] Initial spike for Multi Prompt experiment

## 2.1.14

### Patch Changes

- [#146417](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146417)
  [`4302239b19be5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4302239b19be5) -
  Migrate table useSharedStateHook FF from LD to Statsig experiment.

## 2.1.13

### Patch Changes

- [#144888](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144888)
  [`ac1408cf343b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ac1408cf343b5) -
  [ux] EDF-1569 Removed Rovo footer from agents screen, behind
  platform_editor_ai_command_palette_post_ga experiment. Added experiment to editor config.

## 2.1.12

### Patch Changes

- [#139038](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139038)
  [`86a6dad9fb62e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/86a6dad9fb62e) -
  [ux] Enables Table sticky scrollbar in Renderer under an experiment FF.
- [#141778](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141778)
  [`1c6f578277694`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c6f578277694) -
  ED-24870 & ED-24864 - Add the logic to gate the nested media in quotes functionality behind the
  nest-media-and-codeblock-in-quote experiment. Also adjust the logic so the nested expands are now
  behind the nested-expand-in-expand experiment.

## 2.1.11

### Patch Changes

- [#140707](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140707)
  [`972fb840acf35`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/972fb840acf35) -
  Switch from fg to experiment for media-from-url

## 2.1.10

### Patch Changes

- [#138791](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138791)
  [`80669e45a30e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/80669e45a30e0) -
  EDF-1548 Added experiment config for AI button for block elements.

## 2.1.9

### Patch Changes

- [#138414](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138414)
  [`7869af9163f3e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7869af9163f3e) -
  Added lazy node experiment to config

## 2.1.8

### Patch Changes

- [#138377](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138377)
  [`82a0bc6a2384e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/82a0bc6a2384e) -
  Added lazy node experiment to config

## 2.1.7

### Patch Changes

- [#138118](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138118)
  [`5e4d9eb1aefe4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e4d9eb1aefe4) -
  NOISSUE: Upgrades editor React peer dependencies to v18

## 2.1.6

### Patch Changes

- [#137404](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137404)
  [`adae1f3dc8fca`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/adae1f3dc8fca) -
  Switches Support Table in Comment features to use Statsig experiment instead of a Feature Gate.

## 2.1.5

### Patch Changes

- [#137234](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137234)
  [`e80c81de138e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e80c81de138e9) -
  [ux] [ED-24803] Experiment for editor block controls which adds a button to insert quickInsert
  elements

## 2.1.4

### Patch Changes

- [#136760](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136760)
  [`67e70c0779b86`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/67e70c0779b86) -
  [EDF-1274](https://product-fabric.atlassian.net/browse/EDF-1274) - replace
  platform_editor_ai_command_palate_improvement_fg FG by
  platform_editor_ai_command_palate_improvement Statsig experiment

## 2.1.3

### Patch Changes

- [#137041](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137041)
  [`060aff106c5ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/060aff106c5ac) -
  Add insert-right-rail experiment and reimplement right rail logic
- [#137041](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137041)
  [`060aff106c5ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/060aff106c5ac) -
  Add new experiment for insert menu in right rail, allow right menu to be opened from main toolbar
  '+' button

## 2.1.2

### Patch Changes

- [#136413](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136413)
  [`934839fbec788`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/934839fbec788) -
  Revert ED-24737-enable-right-rail due to HOT-111462

## 2.1.1

### Patch Changes

- [#136410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136410)
  [`af422227cfb98`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/af422227cfb98) -
  Update eeTest to include experiment overrides
- [#136410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136410)
  [`52083ca79b5dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52083ca79b5dc) -
  [ux] ED-24603 Disable dragging nested nodes within table behind FF

## 2.1.0

### Minor Changes

- [#136054](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136054)
  [`9887c32fede77`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9887c32fede77) -
  EDF-1449 Fix floating toolbar experiment

## 2.0.1

### Patch Changes

- [#136295](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136295)
  [`0150dad7ca580`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0150dad7ca580) -
  Add new experiment for insert menu in right rail, allow right menu to be opened from main toolbar
  '+' button

## 2.0.0

### Major Changes

- [#136209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136209)
  [`2d0d9036c143a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2d0d9036c143a) -
  [ED-24790] Add support for editor experiments in gemini tests

## 1.4.1

### Patch Changes

- [#136078](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136078)
  [`09414d7233497`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/09414d7233497) -
  ED-24507 Switch nested dnd FG to experiment and include padding changes"

## 1.4.0

### Minor Changes

- [#135110](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135110)
  [`48ef3f98124db`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48ef3f98124db) -
  [ux] [ED-24754] Add 5 template options to quick insert and element browser when
  `platform_editor_element_level_templates` experiment is enabled

## 1.3.2

### Patch Changes

- [#133128](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133128)
  [`5208be528f4e4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5208be528f4e4) -
  EO-2024-44 Improved types and added export

## 1.3.1

### Patch Changes

- [#133748](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133748)
  [`3d90a431f7ed8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d90a431f7ed8) -
  Add experiment for input latency fix

## 1.3.0

### Minor Changes

- [#134006](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134006)
  [`51179090981ef`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/51179090981ef) -
  EDF-1302 updated condensed dloating toolbar feature flag to use statsig instrumentation

## 1.2.0

### Minor Changes

- [#131878](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131878)
  [`705fe39cae267`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/705fe39cae267) -
  [ED-24597] Update to log `platform_editor_basic_text_transformations` exposure event only for
  users meet all of 3 checks:
  - Are enrolled to the experiment
  - Have AI disabled
  - Make top level text selection
