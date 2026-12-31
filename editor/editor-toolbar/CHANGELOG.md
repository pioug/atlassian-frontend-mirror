# @atlaskit/editor-toolbar

## 3.0.4

### Patch Changes

- Updated dependencies

## 3.0.3

### Patch Changes

- Updated dependencies

## 3.0.2

### Patch Changes

- [`448ef21ffe710`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/448ef21ffe710) -
  Fix Compiled CSS strictness violations in editor packages ahead of @compiled/react strictness
  upgrade

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [`fd45a02544588`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd45a02544588) -
  Remove the unused `platform_editor_popup_target_visibility` experiment from editor popups and
  block menus. When upgrading, remove the `hideWhenTargetOutOfView`, `visibilityTarget`, and
  `onTargetVisibilityChanged` props from `Popup` and the `isPopupVisible` prop from
  `ToolbarNestedDropdownMenu`.

### Minor Changes

- [`74ab276fca6b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74ab276fca6b1) -
  Add an optional shouldRenderToParent prop to ToolbarNestedDropdownMenu so fullscreen editors can
  keep the submenu inside the fullscreen element.

## 2.14.7

### Patch Changes

- [`38d967747e0d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38d967747e0d8) -
  Give selected toolbar dropdown items a higher-contrast text colour on hover, behind the
  `platform_editor_toolbar_selected_item_contrast` experiment.
- Updated dependencies

## 2.14.6

### Patch Changes

- Updated dependencies

## 2.14.5

### Patch Changes

- Updated dependencies

## 2.14.4

### Patch Changes

- Updated dependencies

## 2.14.3

### Patch Changes

- [`b05525928d00e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b05525928d00e) -
  `ToolbarNestedDropdownMenu` opens its submenu below the trigger when the viewport has no room for
  it on either side, such as in a narrow iframe, where it was cut off. Behind the
  `confluence_host_assistant_embed_fast_follows` experiment.

## 2.14.2

### Patch Changes

- Updated dependencies

## 2.14.1

### Patch Changes

- Updated dependencies

## 2.14.0

### Minor Changes

- [`435f811e90dcb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/435f811e90dcb) -
  Add the Content Reviewer toolbar introduction behind platform_editor_review_toolbar_popover with
  the illustrated introduction with a Start Review action and selected toolbar trigger, per-user
  completed-review count support, and start-event popover context correlated to lifecycle analytics
  through the existing review session ID. Allow toolbar buttons to associate contextual help through
  aria-describedby and use isHighlighted for visual-only selection. Notify the host of successful
  reviews using the existing review session ID for browser-local introduction state. Use the boolean
  isEnabled parameter for platform_editor_review_toolbar_popover, keeping the introduction off when
  the parameter is false or unset and recording completed reviews while enabled. Render the
  popover's agent, check, and sparkle illustration at its existing dimensions. Compose the
  decorative Content Reviewer artwork with ADS Avatar and GeneratedAvatar instead of the deprecated
  AgentAvatar API. Keep the highlighted Review disclosure free of toggle semantics, stabilize its
  merged refs, and record popover views and dismissals as UI events separately from suggestion
  lifecycle track events. Use inline no-exposure boolean reads with a false default, keeping
  experiment exposure on the toolbar click. Keep chat cancellation analytics behind
  platform_editor_rovo_chat_cancel_analytics independently of the toolbar introduction experiment.
  Record a dismissal when Review becomes disabled while its toolbar introduction is open.

### Patch Changes

- Updated dependencies

## 2.13.10

### Patch Changes

- Updated dependencies

## 2.13.9

### Patch Changes

- Updated dependencies

## 2.13.8

### Patch Changes

- Updated dependencies

## 2.13.7

### Patch Changes

- Updated dependencies

## 2.13.6

### Patch Changes

- Updated dependencies

## 2.13.5

### Patch Changes

- Updated dependencies

## 2.13.4

### Patch Changes

- Updated dependencies

## 2.13.3

### Patch Changes

- Updated dependencies

## 2.13.2

### Patch Changes

- Updated dependencies

## 2.13.1

### Patch Changes

- Updated dependencies

## 2.13.0

### Minor Changes

- [`15a50d90e18cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15a50d90e18cf) -
  [ux] Use the new ADS dropdown menu instead of custom menu implementations. Keep focus in the
  editor after closing a floating toolbar menu with the mouse, and show block menu dividers only
  between sections. Changes are behind `platform-dst-new-menu`.

### Patch Changes

- Updated dependencies

## 2.12.8

### Patch Changes

- Updated dependencies

## 2.12.7

### Patch Changes

- Updated dependencies

## 2.12.6

### Patch Changes

- Updated dependencies

## 2.12.5

### Patch Changes

- Updated dependencies

## 2.12.4

### Patch Changes

- Updated dependencies

## 2.12.3

### Patch Changes

- Updated dependencies

## 2.12.2

### Patch Changes

- Updated dependencies

## 2.12.1

### Patch Changes

- Updated dependencies

## 2.12.0

### Minor Changes

- [`6cc98ae4c3b92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cc98ae4c3b92) -
  Migrate editor toolbar menu items and shortcut hints to ADS DropdownItem behind
  `platform-dst-new-menu`. Export `toolbar-menu-elements` so editor plugins can detect open menus
  and identify nested popup content, including custom popup wrappers.

### Patch Changes

- [`878fd0e167563`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/878fd0e167563) -
  Behind `platform-dst-top-layer`, a color swatch no longer cancels Escape, so the menu around the
  palette closes on it.
- Updated dependencies

## 2.11.23

### Patch Changes

- Updated dependencies

## 2.11.22

### Patch Changes

- Updated dependencies

## 2.11.21

### Patch Changes

- Updated dependencies

## 2.11.20

### Patch Changes

- Updated dependencies

## 2.11.19

### Patch Changes

- Updated dependencies

## 2.11.18

### Patch Changes

- Updated dependencies

## 2.11.17

### Patch Changes

- Updated dependencies

## 2.11.16

### Patch Changes

- Updated dependencies

## 2.11.15

### Patch Changes

- Updated dependencies

## 2.11.14

### Patch Changes

- [`746387f100c06`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/746387f100c06) -
  [ux] [A11Y-60443] add keyboard support to the row of highlight colors in the color picker behind
  `platform_editor_lovability_colors_a11y_fixes`.
- Updated dependencies

## 2.11.13

### Patch Changes

- Updated dependencies

## 2.11.12

### Patch Changes

- Updated dependencies

## 2.11.11

### Patch Changes

- [`8c572f86437a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c572f86437a2) -
  Fix color palette keyboard navigation when top-layer tooltips are displayed, behind the
  `platform_editor_lovability_colors_a11y_fixes` experiment.

## 2.11.10

### Patch Changes

- Updated dependencies

## 2.11.9

### Patch Changes

- Updated dependencies

## 2.11.8

### Patch Changes

- Updated dependencies

## 2.11.7

### Patch Changes

- Updated dependencies

## 2.11.6

### Patch Changes

- Updated dependencies

## 2.11.5

### Patch Changes

- Updated dependencies

## 2.11.4

### Patch Changes

- Updated dependencies

## 2.11.3

### Patch Changes

- [`efaeacf8314f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/efaeacf8314f6) -
  Clean up feature gate `platform_editor_fix_text_styles_width`.
- Updated dependencies

## 2.11.2

### Patch Changes

- Updated dependencies

## 2.11.1

### Patch Changes

- Updated dependencies

## 2.11.0

### Minor Changes

- [`85d826388ed61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85d826388ed61) -
  [EDITOR-8341] export icon for FieldText from editor-toolbar package

### Patch Changes

- Updated dependencies

## 2.10.8

### Patch Changes

- [`195e20f8c4846`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/195e20f8c4846) -
  Clean up feature gate platform_editor_a11y_color_palette_radiogroup
- Updated dependencies

## 2.10.7

### Patch Changes

- Updated dependencies

## 2.10.6

### Patch Changes

- [`d2113fc99fc6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2113fc99fc6f) -
  [FFCLEANUP-243893] Clean up the `platform_editor_menu_radius_update` experiment, keeping the
  shipped treatment: editor menus always use the large border radius, hide empty menu sections, and
  the block menu and paste actions menu always render inside `ToolbarMenuContainer`.

## 2.10.5

### Patch Changes

- [`e0fb460e4c662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0fb460e4c662) -
  Use named dropdown menu component imports from their dedicated export paths.
- Updated dependencies

## 2.10.4

### Patch Changes

- [`c17aea7934635`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c17aea7934635) -
  Use named dropdown-menu imports.
- Updated dependencies

## 2.10.3

### Patch Changes

- Updated dependencies

## 2.10.2

### Patch Changes

- Updated dependencies

## 2.10.1

### Patch Changes

- Updated dependencies

## 2.10.0

### Minor Changes

- [`1bade6c23d0b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bade6c23d0b8) -
  Add optional product-owned Writing Styles discovery, reactive toolbar badge wrappers, and
  style-selection callbacks that receive the selected item's stable ID before rewriting. Observer
  errors do not prevent rewrites, and local actions keep their existing callbacks. Add controlled
  nested-menu props for opening the Writing Styles submenu. Consumers that omit the new options
  retain their current menu behavior. Confluence supplies the discovery component and badge
  visibility separately under the existing rovo_response_and_writing_styles_mvt assignment.

## 2.9.2

### Patch Changes

- Updated dependencies

## 2.9.1

### Patch Changes

- Updated dependencies

## 2.9.0

### Minor Changes

- [`2d08872dfd3da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d08872dfd3da) -
  Add an optional product-supplied async AI credit decision accepting a typed Editor feature-name
  context object and returning a content renderer, with the editor block menu as the first consumer.
  Menu actions declare optional credit-check configuration. Editor owns popup activation and
  lifecycle; Confluence owns credit state and experiment eligibility. Export the shared credit
  content for host-owned popups.

  Blocked decisions require product-supplied content. If the advisory check rejects, Editor allows
  the action to proceed; its backend remains authoritative for enforcement.

  Confluence selects the guard with `confluence_ubp_edit_with_rovo_afm` behind the
  `rovo_credits_degradation_ui` prerequisite, recording both cohorts at registration.

### Patch Changes

- Updated dependencies

## 2.8.51

### Patch Changes

- Updated dependencies

## 2.8.50

### Patch Changes

- Updated dependencies

## 2.8.49

### Patch Changes

- Updated dependencies

## 2.8.48

### Patch Changes

- Updated dependencies

## 2.8.47

### Patch Changes

- Updated dependencies

## 2.8.46

### Patch Changes

- Updated dependencies

## 2.8.45

### Patch Changes

- Updated dependencies

## 2.8.44

### Patch Changes

- Updated dependencies

## 2.8.43

### Patch Changes

- Updated dependencies

## 2.8.42

### Patch Changes

- Updated dependencies

## 2.8.41

### Patch Changes

- Updated dependencies

## 2.8.40

### Patch Changes

- Updated dependencies

## 2.8.39

### Patch Changes

- Updated dependencies

## 2.8.38

### Patch Changes

- Updated dependencies

## 2.8.37

### Patch Changes

- Updated dependencies

## 2.8.36

### Patch Changes

- [`64cc7dc77d6b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64cc7dc77d6b4) -
  Clean up feature gate `cc_blocks_changeboarding`. The gated behaviour — honouring
  `shouldIgnoreCloseEvent`, emitting `data-extension-item-key`, and the block menu format item test
  id — is now permanent.
- Updated dependencies

## 2.8.35

### Patch Changes

- [`c679136fac177`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c679136fac177) -
  Remove the shipped `platform_editor_toolbar_update_jira_config` experiment. The Jira issue toolbar
  now always uses breakpoints of 280, 507, 679, and 1024px, and the JSM comment toolbar uses 365,
  391, 630, and 1024px. Consumers should remove overrides for the retired experiment.
- Updated dependencies

## 2.8.34

### Patch Changes

- Updated dependencies

## 2.8.33

### Patch Changes

- Updated dependencies

## 2.8.32

### Patch Changes

- Updated dependencies

## 2.8.31

### Patch Changes

- Updated dependencies

## 2.8.30

### Patch Changes

- Updated dependencies

## 2.8.29

### Patch Changes

- Updated dependencies

## 2.8.28

### Patch Changes

- Updated dependencies

## 2.8.27

### Patch Changes

- Updated dependencies

## 2.8.26

### Patch Changes

- Updated dependencies

## 2.8.25

### Patch Changes

- Updated dependencies

## 2.8.24

### Patch Changes

- [`fe1c8168637b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe1c8168637b6) -
  Clean up experiment `jira_editor_a11y_toolbar_fixes`
- Updated dependencies

## 2.8.23

### Patch Changes

- Updated dependencies

## 2.8.22

### Patch Changes

- Updated dependencies

## 2.8.21

### Patch Changes

- Updated dependencies

## 2.8.20

### Patch Changes

- [`2ef58c778ed65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ef58c778ed65) -
  [ux] Keep full-page Review visible and switch from its label to an accessible icon below the 900px
  viewport boundary (876px toolbar container) under platform_editor_ai_content_suggested_edits,
  preserving visibility-only exposure analytics. Update the gated full-page medium breakpoint while
  preserving the experiment control values.
- Updated dependencies

## 2.8.19

### Patch Changes

- Updated dependencies

## 2.8.18

### Patch Changes

- Updated dependencies

## 2.8.17

### Patch Changes

- [`3902a8eba8344`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3902a8eba8344) -
  Clean up feature gate `platform_editor_return_focus_after_text_styles_2`. Size inline-rendered
  toolbar dropdown menus to their content so Text styles items no longer wrap.
- Updated dependencies

## 2.8.16

### Patch Changes

- Updated dependencies

## 2.8.15

### Patch Changes

- Updated dependencies

## 2.8.14

### Patch Changes

- Updated dependencies

## 2.8.13

### Patch Changes

- Updated dependencies

## 2.8.12

### Patch Changes

- Updated dependencies

## 2.8.11

### Patch Changes

- Updated dependencies

## 2.8.10

### Patch Changes

- Updated dependencies

## 2.8.9

### Patch Changes

- Updated dependencies

## 2.8.8

### Patch Changes

- [`064f989853cf0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/064f989853cf0) -
  Clean up experiment `platform_editor_default_toolbar_state`
- Updated dependencies

## 2.8.7

### Patch Changes

- [`6728bb1f412c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6728bb1f412c2) -
  Remove the unused `platform_editor_toolbar_aifc` experiment registration and temporary-only
  runtime branches, preserve toolbar treatments owned by `platform_editor_ai_aifc_streaming` or
  `aifc_create_enabled`, retain the control experience when those checks are disabled, and correctly
  hide decorative Rovo toolbar icons from assistive technology.
- Updated dependencies

## 2.8.6

### Patch Changes

- [`a4fe8636fa0ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4fe8636fa0ec) -
  Clean up the fully rolled out `platform_editor_layout_column_menu` experiment and the
  `platform_editor_layout_column_menu_kill_switch_1` feature gate, retaining their shipped behavior.
  Consumers must remove any direct `@atlaskit/tmp-editor-statsig` experiment override for
  `platform_editor_layout_column_menu`.
- Updated dependencies

## 2.8.5

### Patch Changes

- Updated dependencies

## 2.8.4

### Patch Changes

- [`a13383c3c99b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a13383c3c99b2) -
  [FFCLEANUP-192944] clean up code references to patch gates
  `platform_editor_lovability_text_bg_color_patch_1` and
  `platform_editor_lovability_text_bg_color_patch_2`.

## 2.8.3

### Patch Changes

- Updated dependencies

## 2.8.2

### Patch Changes

- Updated dependencies

## 2.8.1

### Patch Changes

- Updated dependencies

## 2.8.0

### Minor Changes

- [`981dd11bb4ed2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/981dd11bb4ed2) -
  Add opt-in target visibility handling to editor popups, and use it to hide the Jira description
  block menu while its originating node is outside the visible viewport. The popup reappears when
  its target returns, preserving an open nested menu, behind the
  `platform_editor_popup_target_visibility` experiment.

## 2.7.11

### Patch Changes

- Updated dependencies

## 2.7.10

### Patch Changes

- [`202069bab1e36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/202069bab1e36) -
  Clean up the shipped `platform_editor_enghealth_a11y_jan_fixes` experiment. Toolbar dropdown items
  now always render with `role="menuitem"` and without `aria-pressed`, the block menu always has
  `role="menu"`, and show-diff deleted content always uses the a11y-fixed styles.
- Updated dependencies

## 2.7.9

### Patch Changes

- Updated dependencies

## 2.7.8

### Patch Changes

- Updated dependencies

## 2.7.7

### Patch Changes

- Updated dependencies

## 2.7.6

### Patch Changes

- Updated dependencies

## 2.7.5

### Patch Changes

- Updated dependencies

## 2.7.4

### Patch Changes

- Updated dependencies

## 2.7.3

### Patch Changes

- [`a1df9dd2d8f02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1df9dd2d8f02) -
  Add the optional `showNoResultsMessage` empty-state handler parameter and
  `platform_editor_slash_command`-gated Ask Rovo and View more recovery for registered quick insert
  searches with no matches. Respect registry visibility and keep Marketplace content separate from
  listbox navigation while preserving its native keyboard controls.

  Show the registered Ask Rovo action alongside Marketplace suggestions in the element browser's
  no-match state, with a divider separating the fallback action from Marketplace content. Keep the
  toolbar's View more footer visible while Marketplace content scrolls and preserve native Tab
  navigation.

  Respect `data-keyboard-navigation-independent` containers in both toolbar keyboard navigation
  providers. Apply the attribute to the registered insert menu, whose rendering is gated by
  `platform_editor_slash_command`, so its controls retain their own key handling and native tab
  stops.

- Updated dependencies

## 2.7.2

### Patch Changes

- Updated dependencies

## 2.7.1

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [`6c8c928766851`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c8c928766851) -
  Add an optional `ariaLabelledBy` prop to `ColorPalette` and expose all of its swatches as a single
  radio group named by that element, behind platform_editor_a11y_color_palette_radiogroup

## 2.6.46

### Patch Changes

- Updated dependencies

## 2.6.45

### Patch Changes

- Updated dependencies

## 2.6.44

### Patch Changes

- [`6c7f03ca0f4ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c7f03ca0f4ad) -
  Clean up experiment `editor_a11y__toolbar-item-aria-described-by_fy27`
- Updated dependencies

## 2.6.43

### Patch Changes

- [`9f67d7a39831c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f67d7a39831c) -
  Clean up experiment `editor_a11y__primary-toolbar-aria-label_fy27`
- Updated dependencies

## 2.6.42

### Patch Changes

- [`3dd0c115a3c95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3dd0c115a3c95) -
  Gate absolute positioning of inline toolbar dropdowns behind
  platform_editor_return_focus_after_text_styles_2.

## 2.6.41

### Patch Changes

- Updated dependencies

## 2.6.40

### Patch Changes

- Updated dependencies

## 2.6.39

### Patch Changes

- Updated dependencies

## 2.6.38

### Patch Changes

- Updated dependencies

## 2.6.37

### Patch Changes

- Updated dependencies

## 2.6.36

### Patch Changes

- [`b3f788656e6f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3f788656e6f9) -
  [FFCLEANUP-91521] clean up references to `platform_editor_renderer_toolbar_updates`
- Updated dependencies

## 2.6.35

### Patch Changes

- Updated dependencies

## 2.6.34

### Patch Changes

- Updated dependencies

## 2.6.33

### Patch Changes

- Updated dependencies

## 2.6.32

### Patch Changes

- Updated dependencies

## 2.6.31

### Patch Changes

- Updated dependencies

## 2.6.30

### Patch Changes

- Updated dependencies

## 2.6.29

### Patch Changes

- Updated dependencies

## 2.6.28

### Patch Changes

- Updated dependencies

## 2.6.27

### Patch Changes

- Updated dependencies

## 2.6.26

### Patch Changes

- Updated dependencies

## 2.6.25

### Patch Changes

- Updated dependencies

## 2.6.24

### Patch Changes

- Updated dependencies

## 2.6.23

### Patch Changes

- Updated dependencies

## 2.6.22

### Patch Changes

- Updated dependencies

## 2.6.21

### Patch Changes

- Updated dependencies

## 2.6.20

### Patch Changes

- Updated dependencies

## 2.6.19

### Patch Changes

- Updated dependencies

## 2.6.18

### Patch Changes

- Updated dependencies

## 2.6.17

### Patch Changes

- Updated dependencies

## 2.6.16

### Patch Changes

- Updated dependencies

## 2.6.15

### Patch Changes

- Updated dependencies

## 2.6.14

### Patch Changes

- Updated dependencies

## 2.6.13

### Patch Changes

- Updated dependencies

## 2.6.12

### Patch Changes

- Updated dependencies

## 2.6.11

### Patch Changes

- Updated dependencies

## 2.6.10

### Patch Changes

- Updated dependencies

## 2.6.9

### Patch Changes

- Updated dependencies

## 2.6.8

### Patch Changes

- Updated dependencies

## 2.6.7

### Patch Changes

- Updated dependencies

## 2.6.6

### Patch Changes

- Updated dependencies

## 2.6.5

### Patch Changes

- Updated dependencies

## 2.6.4

### Patch Changes

- Updated dependencies

## 2.6.3

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 2.6.2

### Patch Changes

- Updated dependencies

## 2.6.1

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [`d96f86ff344b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d96f86ff344b8) -
  Use @atlaskit/platform-feature-experiments directly for
  platform_editor_vc90_transition_expand_icon, platform_editor_add_image_editing,
  platform_editor_ai_multi_format_streaming, platform_editor_default_toolbar_state,
  platform_editor_early_exit_return_draft, platform_editor_fix_focus_MediaInsertPicker,
  platform_editor_fix_table_move_shortcut, platform_editor_menu_radius_update,
  platform_editor_react19_migration, and show_mentions_in_suggest_reply.

### Patch Changes

- Updated dependencies

## 2.5.4

### Patch Changes

- Updated dependencies

## 2.5.3

### Patch Changes

- Updated dependencies

## 2.5.2

### Patch Changes

- Updated dependencies

## 2.5.1

### Patch Changes

- Updated dependencies

## 2.5.0

### Minor Changes

- [`85c7571a0f48b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85c7571a0f48b) -
  Return focus to the editor after selecting a text style (e.g. a heading) from the toolbar Text
  styles dropdown, so typing continues immediately instead of focus staying on the trigger button.
  The Text styles dropdown now renders inline via `shouldRenderToParent`, which stops the popup
  focus-trap from returning focus to the trigger on close. `ToolbarDropdownMenu` gains an opt-in
  `shouldRenderToParent` prop so only the Text styles menu is affected. Gated behind the
  `platform_editor_return_focus_after_text_styles_2` feature flag.

## 2.4.17

### Patch Changes

- Updated dependencies

## 2.4.16

### Patch Changes

- Updated dependencies

## 2.4.15

### Patch Changes

- Updated dependencies

## 2.4.14

### Patch Changes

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

- Updated dependencies

## 2.4.13

### Patch Changes

- Updated dependencies

## 2.4.12

### Patch Changes

- Updated dependencies

## 2.4.11

### Patch Changes

- Updated dependencies

## 2.4.10

### Patch Changes

- Updated dependencies

## 2.4.9

### Patch Changes

- [`8c1c9cf057b32`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c1c9cf057b32) -
  Use the suggested edits experiment for the updated full-page editor toolbar breakpoints, with the
  large and extra-large thresholds set to 1035px and 1130px.
- Updated dependencies

## 2.4.8

### Patch Changes

- Updated dependencies

## 2.4.7

### Patch Changes

- Updated dependencies

## 2.4.6

### Patch Changes

- Updated dependencies

## 2.4.5

### Patch Changes

- Updated dependencies

## 2.4.4

### Patch Changes

- Updated dependencies

## 2.4.3

### Patch Changes

- Updated dependencies

## 2.4.2

### Patch Changes

- Updated dependencies

## 2.4.1

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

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

- Updated dependencies

## 2.3.9

### Patch Changes

- Updated dependencies

## 2.3.8

### Patch Changes

- [`63f37967452f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63f37967452f1) -
  A11Y-42687 remove redundant aria-described-by attributes from toolbar
- Updated dependencies

## 2.3.7

### Patch Changes

- Updated dependencies

## 2.3.6

### Patch Changes

- [`862702aa18c98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/862702aa18c98) -
  Remove redundant primary toolbar aria-label
- Updated dependencies

## 2.3.5

### Patch Changes

- Updated dependencies

## 2.3.4

### Patch Changes

- Updated dependencies

## 2.3.3

### Patch Changes

- [`f02f8c37640f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f02f8c37640f3) -
  Migrate deprecated Badge appearance values to the new semantic appearances.
- Updated dependencies

## 2.3.2

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [`d778b282fb391`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d778b282fb391) -
  Tighten color picker spacing and footer dimensions.

  The `@atlaskit/editor-toolbar/color-palette` entry point now supports a `gap` prop to customise
  spacing between color tile wrappers, for example: `<ColorPalette gap="space.0" {...props} />`.

### Patch Changes

- Updated dependencies

## 2.2.4

### Patch Changes

- Updated dependencies

## 2.2.3

### Patch Changes

- Updated dependencies

## 2.2.2

### Patch Changes

- Updated dependencies

## 2.2.1

### Patch Changes

- [`214dc64fb8525`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/214dc64fb8525) -
  [ux] [EDITOR-8122] revert changes to the col-gap in the color picker

## 2.2.0

### Minor Changes

- [`c98e0cf5cc4f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c98e0cf5cc4f6) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 2.1.14

### Patch Changes

- Updated dependencies

## 2.1.13

### Patch Changes

- Updated dependencies

## 2.1.12

### Patch Changes

- Updated dependencies

## 2.1.11

### Patch Changes

- Updated dependencies

## 2.1.10

### Patch Changes

- Updated dependencies

## 2.1.9

### Patch Changes

- [`c2986ab2c7a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2986ab2c7a01) -
  Cleans up prefer static regex violations and enables e18e rule

## 2.1.8

### Patch Changes

- Updated dependencies

## 2.1.7

### Patch Changes

- Updated dependencies

## 2.1.6

### Patch Changes

- Updated dependencies

## 2.1.5

### Patch Changes

- [`e62296c84e38d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e62296c84e38d) -
  Clean up feature gate `platform_editor_fix_t_at_is_not_a_function`
- Updated dependencies

## 2.1.4

### Patch Changes

- Updated dependencies

## 2.1.3

### Patch Changes

- Updated dependencies

## 2.1.2

### Patch Changes

- [`7ebb725ea5629`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ebb725ea5629) -
  Remove pressed semantics from toolbar popup triggers, gated behind jira_editor_a11y_toolbar_fixes
- Updated dependencies

## 2.1.1

### Patch Changes

- [`cc7e55c918e23`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc7e55c918e23) -
  [ux] Adds info icon next to visually disabled table column sort buttons with a tooltip explaining
  that sort won't work when merged cells present.
- Updated dependencies

## 2.1.0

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

## 2.0.11

### Patch Changes

- [`262d8099a9e63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/262d8099a9e63) -
  [ux] [EDITOR-7851] address minor UI fixes for platform_editor_lovability_text_bg_color experiment
  behind platform_editor_lovability_text_bg_color_patch_1

## 2.0.10

### Patch Changes

- Updated dependencies

## 2.0.9

### Patch Changes

- Updated dependencies

## 2.0.8

### Patch Changes

- Updated dependencies

## 2.0.7

### Patch Changes

- Updated dependencies

## 2.0.6

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 2.0.5

### Patch Changes

- Updated dependencies

## 2.0.4

### Patch Changes

- Updated dependencies

## 2.0.3

### Patch Changes

- Updated dependencies

## 2.0.2

### Patch Changes

- Updated dependencies

## 2.0.1

### Patch Changes

- [`bf2fd74fd1221`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf2fd74fd1221) -
  Cleanup platform_editor_toolbar_split_button_ui
- [`12f4372b86b8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12f4372b86b8d) -
  Add `platform_editor_menu_radius_update` experiment that bumps the editor menu surface border
  radius from `radius.small` (4px) to `radius.large` (8px). The block menu and paste actions menu
  now consume the shared `ToolbarMenuContainer` surface rather than rolling their own, so they
  inherit the gated radius along with `ToolbarMenuContainer`'s existing consumers (table and layout
  menus).
- Updated dependencies

## 2.0.0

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

## 1.10.15

### Patch Changes

- Updated dependencies

## 1.10.14

### Patch Changes

- Updated dependencies

## 1.10.13

### Patch Changes

- Updated dependencies

## 1.10.12

### Patch Changes

- Updated dependencies

## 1.10.11

### Patch Changes

- Updated dependencies

## 1.10.10

### Patch Changes

- Updated dependencies

## 1.10.9

### Patch Changes

- Updated dependencies

## 1.10.8

### Patch Changes

- Updated dependencies

## 1.10.7

### Patch Changes

- Updated dependencies

## 1.10.6

### Patch Changes

- [`5dd8cc218e393`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dd8cc218e393) -
  Release packages affected by an issue blocking you from installing <@compiled>/react due to a yarn
  patch.
- Updated dependencies

## 1.10.5

### Patch Changes

- Updated dependencies

## 1.10.4

### Patch Changes

- Updated dependencies

## 1.10.3

### Patch Changes

- Updated dependencies

## 1.10.2

### Patch Changes

- Updated dependencies

## 1.10.1

### Patch Changes

- Updated dependencies

## 1.10.0

### Minor Changes

- [`84066f0a13142`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84066f0a13142) -
  Update table sort icons

## 1.9.5

### Patch Changes

- Updated dependencies

## 1.9.4

### Patch Changes

- Updated dependencies

## 1.9.3

### Patch Changes

- Updated dependencies

## 1.9.2

### Patch Changes

- [`a777e9d5513bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a777e9d5513bb) - -
  Add exposure event for improve formatting toolbar experiment, fired only when pinned toolbar is
  visible
  - Swap render-path gate checks to expValEqualsNoExposure in toolbar.tsx and
    ResponsiveContainer.tsx

## 1.9.1

### Patch Changes

- [`a58a80f7cd055`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a58a80f7cd055) -
  [ux] increase fullpage editor toolbar viewpoint widths for lg and xl

## 1.9.0

### Minor Changes

- [`450368a4cccf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/450368a4cccf5) -
  Support optional shouldIgnoreCloseEvent prop in ToolbarNestedDropdownMenu.

### Patch Changes

- [`4f322a101cf47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f322a101cf47) -
  Adds a disabledWithoutInteractionLogic prop to the toolbar to selectively enable some buttons
  before editor interaction
- Updated dependencies

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [`1c86d46da6101`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c86d46da6101) -
  Address layout column alignment follow-up review feedback

## 1.7.3

### Patch Changes

- Updated dependencies

## 1.7.2

### Patch Changes

- Updated dependencies

## 1.7.1

### Patch Changes

- [`41962dd9dccb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41962dd9dccb2) -
  NO-ISSUE: adds a default toolbar state so we can render the toolbar on initial load without
  relying on editor state
- Updated dependencies

## 1.7.0

### Minor Changes

- [`cae3f93f31a3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cae3f93f31a3f) -
  Wire up actions with row menu refactor, add focus, blue, mouseenter and mouseleave events to
  ToolbarDropdownItem

## 1.6.2

### Patch Changes

- Updated dependencies

## 1.6.1

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [`98ee7ca379f42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98ee7ca379f42) -
  Add experiment-gated table menu updates for cell menu

### Patch Changes

- Updated dependencies

## 1.5.2

### Patch Changes

- [`0197bccd3d244`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0197bccd3d244) -
  Add vertical alignment options to layout column menus and rendering.
- Updated dependencies

## 1.5.1

### Patch Changes

- [`6aa28179246c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6aa28179246c9) -
  Support data-extension-item-key to identify the selection extension menu items.
- Updated dependencies

## 1.5.0

### Minor Changes

- [`593f5ee15ac0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/593f5ee15ac0d) -
  Add experiment-gated column handle menu surface and expose column menu icons through
  editor-toolbar.

### Patch Changes

- Updated dependencies

## 1.4.1

### Patch Changes

- [`434b508cc2368`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/434b508cc2368) -
  EDITOR-7104: Add `featured-section` placement to block menu selection extension API
  - Add `featured-section` to `BlockMenuPlacement` type which registers a top-level section with a
    separator
  - Add `BLOCK_ACTIONS_TEMPLATE_SECTION` and `BLOCK_ACTIONS_FEATURED_EXTENSION_SECTION_KEYS`
    constants to `editor-common`
  - Render lozenge inline next to label text (not pushed to far right) for dropdown and nested
    dropdown items
  - Move "New" lozenge next to label for synced block dropdown items
  - Block template/menu behaviour gated behind `platform_editor_block_menu_v2_patch_2`; synced-block
    lozenge placement behaviour gated behind `platform_synced_block_patch_12`

- Updated dependencies

## 1.4.0

### Minor Changes

- [`7b2ab46c79d94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2ab46c79d94) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 1.3.0

### Minor Changes

- [`89a8af72aa2c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89a8af72aa2c9) -
  Add reusable toolbar menu container and render the layout column menu in a popup

## 1.2.0

### Minor Changes

- [`6403e27aa3327`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6403e27aa3327) -
  Add the experimental table row menu structure, keyboard shortcut hints, and shared table menu
  items. Expose table row menu icons through editor-toolbar. Ensure the UI control registry is
  available before table row menu items are registered.

### Patch Changes

- [`9b17a2bfdbc92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b17a2bfdbc92) -
  Cleanup feature gates `platform_editor_block_menu_v2_patch_1` and
  `platform_editor_block_menu_v2_patch_2`. The patch_1 behaviour (inline toolbar uses
  `InlineToolbarMenuItemComponent` and block menu is only closed when
  `extensionLocation === 'block-menu'`) and patch_2 behaviour (max-width styles on block menu,
  tooltip/title-wrap on nested dropdown menus, truncation tooltip on dropdown items) are now
  permanent.
- Updated dependencies

## 1.1.1

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [`97eb246201d1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97eb246201d1f) -
  Extend react and react-dom version range to include 19

## 1.0.19

### Patch Changes

- Updated dependencies

## 1.0.18

### Patch Changes

- Updated dependencies

## 1.0.17

### Patch Changes

- Updated dependencies

## 1.0.16

### Patch Changes

- Updated dependencies

## 1.0.15

### Patch Changes

- Updated dependencies

## 1.0.14

### Patch Changes

- Updated dependencies

## 1.0.13

### Patch Changes

- Updated dependencies

## 1.0.12

### Patch Changes

- Updated dependencies

## 1.0.11

### Patch Changes

- Updated dependencies

## 1.0.10

### Patch Changes

- [`bb13ee29107b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb13ee29107b7) -
  Editor-6656: Fix TypeError: .at() is not a function in ToolbarButtonGroup by replacing
  Array.prototype.at() calls
- Updated dependencies

## 1.0.9

### Patch Changes

- Updated dependencies

## 1.0.8

### Patch Changes

- Updated dependencies

## 1.0.7

### Patch Changes

- Updated dependencies

## 1.0.6

### Patch Changes

- Updated dependencies

## 1.0.5

### Patch Changes

- Updated dependencies

## 1.0.4

### Patch Changes

- Updated dependencies

## 1.0.3

### Patch Changes

- Updated dependencies

## 1.0.2

### Patch Changes

- [`9e45c7ac76c9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e45c7ac76c9a) -
  Enrol editor core packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform

## 1.0.1

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [`901c87a57486e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/901c87a57486e) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

## 0.20.30

### Patch Changes

- [`4e313eb8fb024`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e313eb8fb024) -
  Add TextNormalIcon for normal text block type, gate behind
  platform_editor_change_normal_text_icon, exclude editor-toolbar from barrel ratchet
- Updated dependencies

## 0.20.29

### Patch Changes

- Updated dependencies

## 0.20.28

### Patch Changes

- Updated dependencies

## 0.20.27

### Patch Changes

- Updated dependencies

## 0.20.26

### Patch Changes

- Updated dependencies

## 0.20.25

### Patch Changes

- Updated dependencies

## 0.20.24

### Patch Changes

- Updated dependencies

## 0.20.23

### Patch Changes

- Updated dependencies

## 0.20.22

### Patch Changes

- Updated dependencies

## 0.20.21

### Patch Changes

- Updated dependencies

## 0.20.20

### Patch Changes

- Updated dependencies

## 0.20.19

### Patch Changes

- [`4dac2e41a9cca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4dac2e41a9cca) -
  Clean up feature gate `platform_editor_toolbar_highlight_bug_fix` - enable toolbar highlight bug
  fix behaviour unconditionally.
- Updated dependencies

## 0.20.18

### Patch Changes

- Updated dependencies

## 0.20.17

### Patch Changes

- Updated dependencies

## 0.20.16

### Patch Changes

- Updated dependencies

## 0.20.15

### Patch Changes

- Updated dependencies

## 0.20.14

### Patch Changes

- Updated dependencies

## 0.20.13

### Patch Changes

- [`c9b7aaa42d05b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9b7aaa42d05b) -
  Mechanical type-import autofix for editor core shell packages.

## 0.20.12

### Patch Changes

- Updated dependencies

## 0.20.11

### Patch Changes

- Updated dependencies

## 0.20.10

### Patch Changes

- Updated dependencies

## 0.20.9

### Patch Changes

- Updated dependencies

## 0.20.8

### Patch Changes

- [`d7123d7a16015`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7123d7a16015) -
  Add TextSmallIcon component for small text block type
- Updated dependencies

## 0.20.7

### Patch Changes

- [`0f4a08b633f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f4a08b633f6e) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`

## 0.20.6

### Patch Changes

- Updated dependencies

## 0.20.5

### Patch Changes

- Updated dependencies

## 0.20.4

### Patch Changes

- Updated dependencies

## 0.20.3

### Patch Changes

- Updated dependencies

## 0.20.2

### Patch Changes

- Updated dependencies

## 0.20.1

### Patch Changes

- Updated dependencies

## 0.20.0

### Minor Changes

- [`5a8d797e50210`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a8d797e50210) -
  [FFCLEANUP-91669] clean up platform_editor_hide_toolbar_tooltips_fix experiment to hide dropdown
  menu item tooltips on hover of the dropdown menu button

### Patch Changes

- Updated dependencies

## 0.19.42

### Patch Changes

- Updated dependencies

## 0.19.41

### Patch Changes

- Updated dependencies

## 0.19.40

### Patch Changes

- Updated dependencies

## 0.19.39

### Patch Changes

- Updated dependencies

## 0.19.38

### Patch Changes

- Updated dependencies

## 0.19.37

### Patch Changes

- Updated dependencies

## 0.19.36

### Patch Changes

- Updated dependencies

## 0.19.35

### Patch Changes

- [`8b94becba79f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b94becba79f4) -
  [EDITOR-4640] clean up platform_editor_aifc_remove_duplicate_role experiment
- Updated dependencies

## 0.19.34

### Patch Changes

- [`db3bf19a55517`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db3bf19a55517) -
  Update breakpoint values for jira editor and jsm under platform_editor_toolbar_update_jira_config
  experiment.
- Updated dependencies

## 0.19.33

### Patch Changes

- Updated dependencies

## 0.19.32

### Patch Changes

- Updated dependencies

## 0.19.31

### Patch Changes

- Updated dependencies

## 0.19.30

### Patch Changes

- Updated dependencies

## 0.19.29

### Patch Changes

- Updated dependencies

## 0.19.28

### Patch Changes

- Updated dependencies

## 0.19.27

### Patch Changes

- Updated dependencies

## 0.19.26

### Patch Changes

- Updated dependencies

## 0.19.25

### Patch Changes

- [`25ad5c762c280`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25ad5c762c280) -
  [ux] Add truncation on the extention label in block menu
- Updated dependencies

## 0.19.24

### Patch Changes

- Updated dependencies

## 0.19.23

### Patch Changes

- Updated dependencies

## 0.19.22

### Patch Changes

- [`d2ad12b4bee01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2ad12b4bee01) -
  [ux] [EDITOR-5117] revert ToolbarButtonGroup padding changes for A11Y compliance
- Updated dependencies

## 0.19.21

### Patch Changes

- [`7fc08532f3729`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fc08532f3729) -
  Remove platform_editor_toolbar_aifc_undo_redo_confluence feature gate

## 0.19.20

### Patch Changes

- [`b43aaf2b5d0ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b43aaf2b5d0ff) -
  Remove platform_editor_toolbar_aifc_undo_redo_confluence feature gate

## 0.19.19

### Patch Changes

- [`2126e50c0c9e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2126e50c0c9e4) -
  [ux] [EDITOR-4926] update ToolbarButtonGroup UI and remove unwanted tooltip from AI dropdown
- Updated dependencies

## 0.19.18

### Patch Changes

- Updated dependencies

## 0.19.17

### Patch Changes

- Updated dependencies

## 0.19.16

### Patch Changes

- [`2d81bc503e714`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d81bc503e714) -
  [ux] [EDITOR-4500] export AppIcon, add optional title prop to ToolbarDropdownItem and create the
  CustomDropdownMenuItemAnchor component for DropdownMenuItems that render anchor elements
- [`3b3aa281c8524`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b3aa281c8524) -
  Editor 4149 Fix keyboard navigation inside turn into
- [`d4b2e174e207c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4b2e174e207c) -
  [EDITOR-4500] apply a11y fix to new custom ToolbarDropdownItem component
- Updated dependencies

## 0.19.15

### Patch Changes

- [`9b8e6a65567af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b8e6a65567af) -
  ENGHEALTH-48871: Fix aria-required-children a11y issue with Editor toolbar.
- Updated dependencies

## 0.19.14

### Patch Changes

- Updated dependencies

## 0.19.13

### Patch Changes

- [`38dee2c85c456`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38dee2c85c456) -
  [ux] [EDITOR-4486] render tooltips for ToolbarDropdownMenu using new TooltipComponent prop behind
  platform_editor_hide_toolbar_tooltips_fix
- Updated dependencies

## 0.19.12

### Patch Changes

- Updated dependencies

## 0.19.11

### Patch Changes

- [`e504eea6e1d3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e504eea6e1d3f) -
  EDITOR-4665: Clean up platform_editor_toolbar_aifc_responsive_improve feature flag
- Updated dependencies

## 0.19.10

### Patch Changes

- [`e170ad8b5a383`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e170ad8b5a383) -
  [EDTIOR-4501] add optional id prop to ToolbarDropdownMenu
- Updated dependencies

## 0.19.9

### Patch Changes

- [`653c0c803b286`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/653c0c803b286) -
  EDITOR-4620 Clean up platform_editor_toolbar_aifc_patch_6
- Updated dependencies

## 0.19.8

### Patch Changes

- Updated dependencies

## 0.19.7

### Patch Changes

- [`3d0b3f8b4d802`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d0b3f8b4d802) -
  Remove platform_editor_toolbar_aifc_responsive experiment
- Updated dependencies

## 0.19.6

### Patch Changes

- [`9041ec452a104`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9041ec452a104) -
  [EDITOR-4515] clean up fg platform_editor_toolbar_aifc_patch_7
- Updated dependencies

## 0.19.5

### Patch Changes

- [`aeb74c52331de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aeb74c52331de) -
  [EDITOR-4634] remove duplicated toolbar role from toolbar elements behind
  platform_editor_aifc_remove_duplicate_role
- Updated dependencies

## 0.19.4

### Patch Changes

- [`d29ff5aa0dcec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d29ff5aa0dcec) -
  [NO-ISSUE] cleans up experiment platform_editor_reduce_toolbar_vc_impact
- Updated dependencies

## 0.19.3

### Patch Changes

- Updated dependencies

## 0.19.2

### Patch Changes

- [`20d29306fb10e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20d29306fb10e) -
  [ED-29451] clean up platform_editor_toolbar_aifc_patch_5
- Updated dependencies

## 0.19.1

### Patch Changes

- [`1265c260f9bad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1265c260f9bad) -
  [ED-29455] clean up experiment platform_editor_toolbar_migrate_loom
- Updated dependencies

## 0.19.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

## 0.18.9

### Patch Changes

- [`5ab68d0750bb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ab68d0750bb2) -
  Fix only style missing in the old responsive container
- Updated dependencies

## 0.18.8

### Patch Changes

- [`676d45e408322`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/676d45e408322) -
  [ED-29726] clean up platform_editor_toolbar_aifc_patch_8

## 0.18.7

### Patch Changes

- Updated dependencies

## 0.18.6

### Patch Changes

- Updated dependencies

## 0.18.5

### Patch Changes

- Updated dependencies

## 0.18.4

### Patch Changes

- [`90abe9b926a6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90abe9b926a6f) -
  Icon entrypoint migration

## 0.18.3

### Patch Changes

- [`63c5e344d169c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63c5e344d169c) -
  Reduce the VC impact of the editor toolbar
- Updated dependencies

## 0.18.2

### Patch Changes

- Updated dependencies

## 0.18.1

### Patch Changes

- [`15d7f87e470d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15d7f87e470d5) -
  [ux] EDITOR-3749 Fix keep selection after applying text color or highlight

## 0.18.0

### Minor Changes

- [`6d7eaf7a84ff3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d7eaf7a84ff3) -
  ToolbarTooltip now supports displaying shortcuts in the tooltip, through the new shortcut prop. It
  is passed through to the Tooltip's shortcut prop.

### Patch Changes

- Updated dependencies

## 0.17.13

### Patch Changes

- [`41a91a916c125`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41a91a916c125) -
  EDITOR-2846 Change platform_synced_block to use editorExperiment and add Jira experiment
- Updated dependencies

## 0.17.12

### Patch Changes

- Updated dependencies

## 0.17.11

### Patch Changes

- Updated dependencies

## 0.17.10

### Patch Changes

- [`d2560fe5d6150`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2560fe5d6150) -
  [ux] ED-29684 Tweak JSM responsiveness breakpoint

## 0.17.9

### Patch Changes

- [`f30ba6b61f505`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f30ba6b61f505) -
  [ux] ED-29682 Update Jira issue breakpoints

## 0.17.8

### Patch Changes

- Updated dependencies

## 0.17.7

### Patch Changes

- [`414266a7a2557`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/414266a7a2557) -
  [ux] ED-29679 Update JSM breakpoints
- Updated dependencies

## 0.17.6

### Patch Changes

- [`fd59b4b1d712d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd59b4b1d712d) -
  [ux] ED-29573 Improve JSM comment responsiveness

## 0.17.5

### Patch Changes

- [`8263f21e34dff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8263f21e34dff) -
  [ux] ED-29646 Implement ResponsiveContainer breakpoint preset system

## 0.17.4

### Patch Changes

- Updated dependencies

## 0.17.3

### Patch Changes

- Updated dependencies

## 0.17.2

### Patch Changes

- [`7e3353721fa66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e3353721fa66) -
  [ux] EDITOR-1822 update sync blocks ui to new design

## 0.17.1

### Patch Changes

- [`54ccde94eb18c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54ccde94eb18c) -
  ED-29459 Clean up platform_editor_toolbar_aifc_toolbar_analytic
- Updated dependencies

## 0.17.0

### Minor Changes

- [`6d29cae66dd9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d29cae66dd9a) -
  [ED-29608] export work item icons from editor-toolbar package

### Patch Changes

- Updated dependencies

## 0.16.4

### Patch Changes

- Updated dependencies

## 0.16.3

### Patch Changes

- [`f65390f90cb53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f65390f90cb53) -
  [ux] ED-29582 [Keyboard] When tab is pressed using keyboard shortcuts on selection toolbar, focus
  should be moved away

## 0.16.2

### Patch Changes

- [`bcd51cc2f9737`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcd51cc2f9737) -
  EDITOR-2489: Clean up platform_editor_ai_rovo_rebrand

## 0.16.1

### Patch Changes

- [`238f9a879ab1d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/238f9a879ab1d) -
  Add left and right arrow keyboard shortcuts to selection toolbar

## 0.16.0

### Minor Changes

- [`0d64de95a912a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d64de95a912a) -
  Allow editor ToolbarButton to take id as a prop

## 0.15.4

### Patch Changes

- Updated dependencies

## 0.15.3

### Patch Changes

- Updated dependencies

## 0.15.2

### Patch Changes

- Updated dependencies

## 0.15.1

### Patch Changes

- [`ef423682519f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef423682519f4) -
  EDITOR-2263 Adds a Rovo button to the main toolbar for AIFC

## 0.15.0

### Minor Changes

- [`3e586d8ee0ce4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e586d8ee0ce4) -
  Remove platform_editor_aifc_selection_toolbar_responsive exp and gate new logic in aiPlugin

### Patch Changes

- Updated dependencies

## 0.14.1

### Patch Changes

- [`d5cf7cd71a821`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5cf7cd71a821) -
  ED-29124: Fixed format neste menu on top of top toolbar

## 0.14.0

### Minor Changes

- [`872bd8d576773`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/872bd8d576773) -
  [ux] ED-29272 Add missing tooltip and shortcut for TextColorDropdownMenu

## 0.13.0

### Minor Changes

- [`351022ab9c347`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/351022ab9c347) -
  [ux] [ED-29060] add toolbar separators after the AI sections in the inline toolbars behind
  platform_editor_toolbar_aifc_patch_6

### Patch Changes

- [`7011f9be6a430`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7011f9be6a430) -
  [ux] EDITOR-1653 add create synced block item to the block menu
- [`84e969325af68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84e969325af68) -
  ED-29469 Comment editor in live-doc squishes before going to next breakpoint
- Updated dependencies

## 0.12.1

### Patch Changes

- [`a3254a75cdfb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3254a75cdfb7) -
  [ED-29448] clean up experiment platform_editor_toolbar_aifc_patch_2
- Updated dependencies

## 0.12.0

### Minor Changes

- [`4ad69354a021d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ad69354a021d) -
  Remove references to platform_editor_toolbar_aifc_patch_1 experiment, remove
  useToolbarDropdownMenuOld export from @atlaskit/editor-toolbar package

### Patch Changes

- Updated dependencies

## 0.11.0

### Minor Changes

- [`2ca00c96d410c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ca00c96d410c) -
  update icons used for subscript and superscript

## 0.10.1

### Patch Changes

- Updated dependencies

## 0.10.0

### Minor Changes

- [`f4c0936dc05fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4c0936dc05fe) -
  ED-29391 Add keyboard support for block menu

### Patch Changes

- Updated dependencies

## 0.9.4

### Patch Changes

- [`8adbc2f7e1db0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8adbc2f7e1db0) -
  Updated the rovo logo to the latest iterations
- [`bb498825fca37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb498825fca37) -
  [ux] [ED-29266] add ToolbarKeyboardNavigationProvider to selection toolbar with Alt+F10 shortcut
  to focus

## 0.9.3

### Patch Changes

- [`19b70bcbda751`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19b70bcbda751) -
  [ux] ED-29181 Keyboard shortcuts should appear disabled in menu item
- Updated dependencies

## 0.9.2

### Patch Changes

- [`6fb79942fc3a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb79942fc3a5) -
  Internal changes to how borders are applied.
- Updated dependencies

## 0.9.1

### Patch Changes

- [`dc592a66e5d2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc592a66e5d2a) -
  Updated the rovo icon to the latest svg graphic

## 0.9.0

### Minor Changes

- [`553afc302139b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/553afc302139b) -
  Add analytic emitter component which fires an event when dropdowns are viewed

### Patch Changes

- Updated dependencies

## 0.8.7

### Patch Changes

- [`08039ab948fd7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08039ab948fd7) -
  [ux] [ED-28824] add optional props to support confluence renderer toolbar implementation
- Updated dependencies

## 0.8.6

### Patch Changes

- [`345a4e1939d12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/345a4e1939d12) -
  [ux] [ED-28733] Add responsiveness support for selection toolbar
- Updated dependencies

## 0.8.5

### Patch Changes

- [`f0662cd7a143e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0662cd7a143e) -
  Internal changes to how borders are applied.
- Updated dependencies

## 0.8.4

### Patch Changes

- [`0812ff5bd7bd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0812ff5bd7bd1) -
  Dont render menu sections in live view
- Updated dependencies

## 0.8.3

### Patch Changes

- Updated dependencies

## 0.8.2

### Patch Changes

- [`98e68957ca04d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98e68957ca04d) -
  [ux] ED-29186 Update responsiveness breakpoints to accommodate Jira and comment editor toolbar

## 0.8.1

### Patch Changes

- [`555ac8f256674`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/555ac8f256674) -
  Update menu item icon size to small, tweak paddings and font styles

## 0.8.0

### Minor Changes

- [`cb4decb701766`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb4decb701766) -
  [ux] Enable max height on block menu flyout menu

### Patch Changes

- Updated dependencies

## 0.7.2

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 0.7.1

### Patch Changes

- [`5ad508732d50d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ad508732d50d) -
  [ux] ED-28783 [Responsiveness] Update AI improve description toolbar button on editor and fix
  focus issue on ColorPalette
- Updated dependencies

## 0.7.0

### Minor Changes

- [`50976babce55d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50976babce55d) -
  Add new 'onClick' to dropdown menu, hook up new toolbar api to regsiter components on selection
  change, add new safeRegistry method to replace existing objects

### Patch Changes

- Updated dependencies

## 0.6.3

### Patch Changes

- [`d0de8927cce08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0de8927cce08) -
  [ux] [ED-29049] this change updates the specificity for toolbar button group styles to prevent the
  table selector buttons from inheriting incorrect border radius. this is behind the experiment
  platform_editor_toolbar_aifc_patch_2.
- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.

## 0.6.2

### Patch Changes

- Updated dependencies

## 0.6.1

### Patch Changes

- [`36e649e4988d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36e649e4988d3) -
  [ux] ED-29072 close all menus on nested menu item clicked
- Updated dependencies

## 0.6.0

### Minor Changes

- [`51f3f2db61f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51f3f2db61f6e) -
  Add ranks and keys for new collapsed text section component, add responsive container to
  PrimaryToolbar export with new query selectors to hide empty elements, export types

### Patch Changes

- Updated dependencies

## 0.5.1

### Patch Changes

- [`ef3b2dfa2f8a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef3b2dfa2f8a8) -
  Internal changes to use radius tokens. No visual changes.

## 0.5.0

### Minor Changes

- [`bf3ab0c552ba7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf3ab0c552ba7) -
  [ux] ED-29000 Add keyboard navigation to colour palette and minor UI fixes

### Patch Changes

- [`4ef462fecb522`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ef462fecb522) -
  [ux] [ED-29003] Register loom component as a dropdown menu item in overflow menu
- Updated dependencies

## 0.4.0

### Minor Changes

- [`1eba43a7b680d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eba43a7b680d) -
  [ux] ED-29000 - Address paper cut issues in ColorPalette

### Patch Changes

- Updated dependencies

## 0.3.8

### Patch Changes

- [`bcc3b620154b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcc3b620154b0) -
  [ux] ED-28739 [Register] [Primary toolbar] Insert button

## 0.3.7

### Patch Changes

- [`f0b0ea63f59bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0b0ea63f59bc) -
  [ux] ED-28803 Register Delete Button in block menu and add delete functionality and hover styles
- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 0.3.6

### Patch Changes

- [`098cfbb01dc36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/098cfbb01dc36) -
  Add missing npmignore files to remove unnecessary files from published package

## 0.3.5

### Patch Changes

- [`286abb4d35eba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/286abb4d35eba) -
  [ux] [ED-28960] Finish full page primary toolbar migration
  - Align with design update (separator, gap, height, icon size)
  - Add keyboard shortcut to focus toolbar and arrow key navigation
  - Address accessibility

## 0.3.4

### Patch Changes

- Updated dependencies

## 0.3.3

### Patch Changes

- [`f78a34afab8d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f78a34afab8d4) -
  [ux] ED-28961 register undo redo and track changes buttons to new toolbar behind
  platform_editor_toolbar_aifc. adds ai buttons into comment toolbar.

## 0.3.2

### Patch Changes

- [`c3b98666f3840`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3b98666f3840) -
  [ux] ED-28740 register insert block items to new toolbar behind platform_editor_toolbar_aifc

## 0.3.1

### Patch Changes

- [`3145f278b1f7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3145f278b1f7a) -
  [ux] [ED-28473] minor UI updates for editor-toolbar
  - Use ADS ButtonGroup for ToolbarButtonGroup
  - Remove groupLocation prop and use CSS instead
  - Use DropdownItemGroup for ToolbarDropdownItemSection and expand props for section separator and
    title
  - Support ReactNode as content for ToolbarTooltip and add missing shortcuts in tooltips
  - Center Icons for split buttons and make chevron icon 24px wide
  - Align dropdown menu UI with current editor design

## 0.3.0

### Minor Changes

- [`4d47716053c75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d47716053c75) -
  [ux] ED-28799 Migrate ColorPalette component to editor-toolbar
  - Add DropdownMenu Context to be able to manage opening/closing state of the dropdown in menu item

## 0.2.3

### Patch Changes

- [#201259](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/201259)
  [`1de5dd69e269d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1de5dd69e269d) -
  [ux] [EDITOR-1064] Added ai commands on the new selection toolbar platform

## 0.2.2

### Patch Changes

- [#198479](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/198479)
  [`a427f04593fbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a427f04593fbd) -
  [ux] ED-28685 register list and indentation menu to the new toolbar behind
  platform_editor_toolbar_aifc

## 0.2.1

### Patch Changes

- [`f22ce89845e1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f22ce89845e1e) -
  [ED-28686] Register alignment toolbar component

## 0.2.0

### Minor Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`22cab8325fc62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22cab8325fc62) -
  [ux] [ED-28760] Fix editor lose focus and hence editing flow is interrupted. This is done for 2
  components
  - Dropdown
    - Create context ToolbarUIContext for toolbar consumers to access consumer specific state and
      callbacks
    - Define onDropdownOpenChanged callback for selection toolbars so that editor regains focus
      after dropdown is closed
  - Button
    - Call preventDefault on mouseDown to prevent button takes away focus

- [#199487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199487)
  [`54098ba4cc83c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54098ba4cc83c) -
  Add new PrimaryToolbar export which removes box shadows, export toolbar types

## 0.1.1

### Patch Changes

- [`428e4e6ff8ac9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/428e4e6ff8ac9) -
  ED-28683 remove textStyle option from ToolbarDropdownItem, apply this style from the children
  instead
- [#197017](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197017)
  [`5ef01d09bada1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ef01d09bada1) -
  [ux] ED-28687 [Register] Text colour + highlight

## 0.1.0

### Minor Changes

- [#196043](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/196043)
  [`c6cb0ed855827`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6cb0ed855827) -
  Add new ShowMoreHorizontal Icon, add new ranks to support overflow menu, add pin as a menu item

## 0.0.10

### Patch Changes

- [#197019](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197019)
  [`96717455eea97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96717455eea97) -
  Add background colour to Toolbar component in editor-toolbar, add EditorToolbarProvider to the
  selection Toolbar

## 0.0.9

### Patch Changes

- [#195899](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195899)
  [`345c0b6478f73`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/345c0b6478f73) -
  [ED-28682]
  - Export more formatting icons
  - Add optional position props to ToolbarTooltip dictating tooltip position
  - Fix selected state for icon in ToolbarButton

## 0.0.8

### Patch Changes

- [#195460](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195460)
  [`dd320dee34d9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd320dee34d9f) -
  [ux] ED-28684 register ai components to the new toolbar behind platform_editor_toolbar_aifc
  experiment

## 0.0.7

### Patch Changes

- Updated dependencies

## 0.0.6

### Patch Changes

- [#195270](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195270)
  [`749d634017afc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/749d634017afc) -
  [ux] [ED-28580] change toolbar and toolbar button height, icon size and text color icon, remove
  dividers and add comment button label

## 0.0.5

### Patch Changes

- [#192090](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192090)
  [`d1a5fb90b8bfd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1a5fb90b8bfd) -
  Add editor-plugin-toolbar package, which stores toolbar components and provides an api to register
  them, using editor-toolbar-model libary as state manager. This plugin also renders a new selection
  toolbar based on the new components.

## 0.0.4

### Patch Changes

- [#192343](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192343)
  [`9cb0878241016`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cb0878241016) -
  ED-28736 more extensible selection extensions API

## 0.0.3

### Patch Changes

- [#192616](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192616)
  [`b97ca8e19b601`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b97ca8e19b601) -
  [ED-28595] add aria-attributes to toolbar button and toolbar dropdown item
- Updated dependencies

## 0.0.2

### Patch Changes

- [#189216](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189216)
  [`b4ba899b6cf55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4ba899b6cf55) -
  [ux] ED-28546 add nested flyouts to ui primitive library
- Updated dependencies

## 0.0.1

### Patch Changes

- [#187668](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187668)
  [`83251dd8644c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83251dd8644c4) -
  [ux] [ED-28537] add support for tooltips, disabled states and hover states for new toolbar package
- Updated dependencies
