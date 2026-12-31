# @atlaskit/editor-plugin-quick-insert

## 42.0.0

### Patch Changes

- Updated dependencies

## 41.0.0

### Patch Changes

- Updated dependencies

## 40.0.2

### Patch Changes

- [`acb75ff165024`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acb75ff165024) -
  Clean up the `platform_editor_slash_command_analytics` feature gate. Slash command and quick
  insert menu analytics now always fire.
- Updated dependencies

## 40.0.1

### Patch Changes

- [`3851bf618f17b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3851bf618f17b) -
  Retain the launched block-control quick insert optimization, including single-transaction cursor
  preparation and stable typeahead popup scheduling, and remove the completed experiment checks.
- Updated dependencies

## 40.0.0

### Patch Changes

- Updated dependencies

## 39.0.1

### Patch Changes

- Updated dependencies

## 39.0.0

### Patch Changes

- [`0cf03dc992e3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cf03dc992e3c) -
  The `platform_editor_slash_command_placeholder` experiment adds an inline hint and command preview
  to the menu provided by `platform_editor_slash_command`. The search field uses the same background
  as mentions and resizes to fit the typed query. If the highlighted command disappears, the hint
  returns until the user navigates again. In tables, the preview fits the available space on the
  current line for left-, centre-, and right-aligned text.
- Updated dependencies

## 38.0.2

### Patch Changes

- [`f37eb8957f787`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f37eb8957f787) -
  Allow extension providers to defer Quick Insert-only commands so ordinary macros and block
  transforms are available while the commands load. Editors can share in-flight skills requests for
  the same account and cloud while retaining their own filters and actions.
- Updated dependencies

## 38.0.1

### Patch Changes

- [`37c715ad8f015`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/37c715ad8f015) -
  Preserve search text and focus when item providers update in the legacy Element Browser (the
  control path for platform_editor_slash_command). Restore editor focus on Escape after the legacy
  dialog releases its focus lock.
- Updated dependencies

## 38.0.0

### Patch Changes

- [`02dd0df86b715`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02dd0df86b715) -
  Clean up experiment `platform_editor_block_control_migration` (shipped). Block controls now always
  render through the UI control registry surfaces; the legacy decoration-based widgets are removed.

  `InitialPluginConfiguration.blockControlsPlugin.quickInsertButtonEnabled` in
  `@atlaskit/editor-core` is deprecated; use `quickInsertPlugin.blockControlButtonEnabled` instead.
  Behind `platform_editor_block_controls_registry_fixes`, `quickInsertButtonEnabled: false` maps to
  `blockControlButtonEnabled: false`. The registry fixes also correct the anchor positions used by
  the layout and remaining-height drop targets, and drop hover selectors for legacy controls that
  are no longer rendered.

  The Remix right-surface button is no longer registered in editors that turn off right-side
  controls (for example Jira), matching the removed legacy decoration path. Malleable UI reads this
  through the new `blockControls.actions.isRightSideControlsEnabled`.

- Updated dependencies

## 37.0.0

### Patch Changes

- Updated dependencies

## 36.0.1

### Patch Changes

- [`dab1c369766c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dab1c369766c9) -
  Use React.lazy with explicit loading and error boundaries when
  platform_editor_loosely_lazy_migration is enabled. Keep existing loaders when the experiment is
  disabled. Report lazy-render errors through the Editor analytics API.
- Updated dependencies

## 36.0.0

### Patch Changes

- Updated dependencies

## 35.0.1

### Patch Changes

- [`4254245939021`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4254245939021) -
  Fire element browser quick insert selected once per insert, and skip listing items for unranked
  legacy selections, behind platform_editor_slash_command_analytics
- Updated dependencies

## 35.0.0

### Patch Changes

- Updated dependencies

## 34.1.0

### Minor Changes

- [`25bf9cf4b1b28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25bf9cf4b1b28) -
  Behind `platform_editor_slash_command_analytics`, fire `quickInsert opened` and
  `quickInsert selected` the same way in the legacy and registered quick insert menus. Native items
  are named by their element (`table`), and Skills `skill`, since custom Skill slugs are user
  content. Adds the event types (`@atlaskit/editor-common`), and the `fireQuickInsertOpened` and
  `fireQuickInsertItemSelected` actions, fired from the `/` menu and the element browser modal
  (`@atlaskit/editor-plugin-quick-insert`).

  Renames `QuickInsertSearchSurface` to `QuickInsertSurface`, since the opened and selected events
  use it too.

  Adds `SKILL_MENU_ITEM_KEY_PREFIX` and `getNativeMenuItemName` to
  `@atlaskit/editor-common/quick-insert/keys`. Deprecates `fireQuickInsertItemSelected`, which is
  removed with the legacy quick insert menus.

### Patch Changes

- Updated dependencies

## 34.0.1

### Patch Changes

- [`222ace4ba35e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/222ace4ba35e7) -
  Keep inline card borders visible in Remix slash prompts, and move Infographic immediately after
  Info panel for `/inf` and `/info` when both match in the `cc_remix_slash_commands` experiment.
- [`d6620f53550fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6620f53550fd) -
  Keep the metrics active session paused while the element browser modal is open, behind
  `platform_editor_fix_slash_menu_ease_of_use_metrics`
- Updated dependencies

## 34.0.0

### Minor Changes

- [`1103942af9dfc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1103942af9dfc) -
  Restore slash command analytics parity behind `platform_editor_slash_command_analytics`: adds the
  `@atlaskit/analytics-next` dependency, passes selection metadata to the menu host, gives the
  element browser modal the `ElementBrowser` source and `CategoryList` component analytics context,
  and restarts the active session timer when the modal closes.

### Patch Changes

- Updated dependencies

## 33.2.2

### Patch Changes

- [`55d4711b780a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55d4711b780a9) -
  Under `platform_editor_slash_command`, share the Element Browser grid breakpoints and update the
  column count when a breakpoint is crossed.

## 33.2.1

### Patch Changes

- [`c87c250b16958`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c87c250b16958) -
  Behind `platform-dst-top-layer`, the registry element browser leaves Escape to the modal.

## 33.2.0

### Minor Changes

- [`d566bb77317f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d566bb77317f2) -
  Under `platform_editor_slash_command`, virtualise category and search results in the Element
  Browser. Keyboard navigation reaches offscreen elements and keeps the focused element available
  during scrolling.

### Patch Changes

- Updated dependencies

## 33.1.2

### Patch Changes

- [`6fed44040ece8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fed44040ece8) -
  The modal element browser search field now shows "Search all elements" as its placeholder and
  accessible label, behind the `platform_editor_slash_command` experiment. `editor-common` adds the
  `elementBrowserSearchPlaceholder` quick-insert message for it and removes the now unused
  `elementBrowserSearch` message.
- Updated dependencies

## 33.1.1

### Patch Changes

- [`0d20100aac424`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d20100aac424) -
  Hide Element Browser categories with no eligible items under platform_editor_slash_command.

## 33.1.0

### Minor Changes

- [`5d0e8f810cfd2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d0e8f810cfd2) -
  Add an optional `getItemRank` resolver to `RegistryElementBrowser`. Under
  `platform_editor_slash_command`, empty-query Element Browser results use the same category ranks
  and host overrides as the inline slash menu.

  Export `resolveRegisteredItemRank` so both menus can resolve a parent rank using the same rule.

### Patch Changes

- Updated dependencies

## 33.0.1

### Patch Changes

- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.1

### Patch Changes

- [`381ba99e12072`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/381ba99e12072) -
  Add selection-preflight, item-ref, and popup relationship props to the exported
  QuickInsertMenuItem. Forward Jira's optional cached credit-status callback for
  jira_ai_ubp_enforcement_messaging and block depleted Ask Rovo slash-menu selection before the host
  closes the menu. Keep Escape dismissal of blocked feedback inside the popup, preserve the editor
  draft, and restore focus to the control that had focus before the popup opened after popup content
  exits. Keep owned credit popups inside the registered menu focus boundary. Keep credit feedback
  above the containing modal. Guard Remix in the More Rovo options menu with the same cached
  callback, keeping blocked feedback mounted and preserving the original action when credits are
  available.
- Updated dependencies

## 31.0.0

### Patch Changes

- Updated dependencies

## 30.1.0

### Minor Changes

- [`76946179af203`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76946179af203) -
  [ux] Expand collapsed headings and insert a new paragraph with slash Quick Insert when pressing
  the adjacent plus button, behind `platform_editor_collapsible_headings`. Quick Insert now declares
  the optional block-collapse plugin dependency and preserves single-transaction insertion when the
  existing block-control INP treatment is enabled.

### Patch Changes

- Updated dependencies

## 30.0.12

### Patch Changes

- [`5dc6e8c217a9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dc6e8c217a9a) -
  [EDITOR-10045] Behind `platform_editor_slash_command`: in the `/` and toolbar `+` menus, every
  category lists all the items it owns (their first declared parent), including recommended ones, so
  a recommended item is listed in Recommended and in its category. Hovering one copy of a duplicated
  item shows one preview. Search results and the Element Browser are unchanged.
- Updated dependencies

## 30.0.11

### Patch Changes

- [`1754902b31de6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1754902b31de6) -
  Element Browser (platform_editor_slash_command experiment): section headings use Heading/S and
  align with the tiles. Ask Rovo uses a 770x240 preview image with `cover`, so its dotted background
  fills every tile and the slash-menu preview. Element Browser strings come from editor-common
  messages.
- Updated dependencies

## 30.0.10

### Patch Changes

- [`39a39edab3875`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39a39edab3875) -
  [EDITOR-10075] Behind the platform_editor_block_control_inp experiment, the block control quick
  insert button prepares the cursor and opens the typeahead in a single transaction instead of up to
  four dispatches, improving click responsiveness (INP).
- Updated dependencies

## 30.0.9

### Patch Changes

- [`151543bef053c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/151543bef053c) -
  Simplify synchronous Editor credit checks at insert-menu call sites, preserve active feedback
  across provider changes, and keep query keyboard listeners stable. Credit enforcement remains
  behind the product UBP experiments and rovo_credits_degradation_ui.
- Updated dependencies

## 30.0.8

### Patch Changes

- [`fba2967936dfd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fba2967936dfd) -
  Consume cached AI credit decisions synchronously in Editor, removing deferred action and selection
  handling. Legacy Promise callbacks fail open immediately until they migrate. Confluence credit
  enforcement remains controlled by rovo_credits_degradation_ui and the existing UBP feature
  experiments.
- [`fba2967936dfd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fba2967936dfd) -
  Check optional item eligibility before insertion from the element-browser modal and disable Insert
  when no item is selected. Used by confluence_ubp_quick_insert_menu.
- Updated dependencies

## 30.0.7

### Patch Changes

- [`1935babc0509d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1935babc0509d) -
  Improve editor interaction performance behind `platform_editor_block_control_inp`. Quick Insert
  now reuses an unformatted empty paragraph that already immediately follows the target block
  instead of inserting a new one, and the typeahead popup reuses a single memoized layout scheduler.
  Paths that keep the cursor inside the target block, such as cell selections and text selections,
  are unchanged.
- Updated dependencies

## 30.0.6

### Patch Changes

- [`7b6b2186d8c8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b6b2186d8c8b) -
  Element Browser (platform_editor_slash_command experiment): show Recommended elements above All
  elements in the All category; render every tile as its hover preview card (image, full
  description, attribution) with lazily loaded images, equal heights per row and aligned footers;
  show each tile's shortcut beside its title, which uses the hover preview's title style; enlarge
  the modal to 1072x804 with 264px tiles; and support arrow-key navigation across rows of different
  widths. Unclamped Quick Insert hover previews (Rovo skills) use the same subtle heading title as
  other previews.
- Updated dependencies

## 30.0.5

### Patch Changes

- [`92255b30e6242`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92255b30e6242) -
  Keep Quick Insert match scores consistent across menus. Recommend Jira work items followed by Jira
  work item creation for `ji`, `jir`, and `jira`. Add `task` as a search keyword for Jira work item
  creation under `platform_editor_slash_command`.
- Updated dependencies

## 30.0.4

### Patch Changes

- [`fc6a743d65633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc6a743d65633) -
  Remove unused @atlaskit/platform-feature-flags and @atlaskit/tmp-editor-statsig dependencies
- [`7efec208f3bb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7efec208f3bb4) -
  Remove unused runtime dependencies
- [`b199ccfabf69b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b199ccfabf69b) -
  EDITOR-9784: Under the platform_editor_slash_command experiment, the quick insert registered menus
  pass the menu's selection source to RegisteredMenuList, so hovering an item no longer scrolls a
  partially clipped item into view.
- Updated dependencies

## 30.0.3

### Patch Changes

- [`9e0f075939161`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e0f075939161) -
  Deduplicate registered Quick Insert items across recommended, search, and browse views, while
  preserving selection identity and registration context when `platform_editor_slash_command` is
  enabled.
- Updated dependencies

## 30.0.2

### Patch Changes

- Updated dependencies

## 30.0.1

### Patch Changes

- [`f2e219b3ca00d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2e219b3ca00d) -
  Rank slash command search results with matcher priority groups while retaining the current
  ordering for items without a group. Recommended results for audited search terms, including Jira,
  receive fixed scores in group 0 under platform_editor_slash_command. The Element Browser applies
  the same priority groups to its search results. Menu item matchers now require the item's key in
  their context; callers must pass the registration key.
- Updated dependencies

## 30.0.0

### Minor Changes

- [`7e91f3141329d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e91f3141329d) -
  Decouple Quick Insert menu rendering and interaction from typeahead under the existing
  `platform_editor_slash_command` experiment.

### Patch Changes

- Updated dependencies

## 29.0.4

### Patch Changes

- Updated dependencies

## 29.0.3

### Patch Changes

- Updated dependencies

## 29.0.2

### Patch Changes

- Updated dependencies

## 29.0.1

### Patch Changes

- Updated dependencies

## 29.0.0

### Patch Changes

- [`25d608f808027`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25d608f808027) -
  Look up GLOBAL template preview images by `snippetKey`, so every product's copy of a template
  shows its preview and Atlassian attribution (behind `platform_editor_slash_command`). Remove the
  snippet-specific preview fallback from generic quick insert provider items
- Updated dependencies

## 28.0.2

### Patch Changes

- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.1.0

### Minor Changes

- [`f93da47c0d069`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f93da47c0d069) -
  Add shared illustrated empty states and search outcome analytics for registered slash, Plus and
  Element Browser searches under platform_editor_slash_command. Refresh resolved registrations on
  search edits and retain eligible Ask Rovo and host Marketplace recovery. Remove duplicate top
  spacing in the Plus menu and show its previews only for directly hovered or keyboard-selected
  items. Subscribe all three registered entry points to live registry updates and rebuild their
  models on search changes, keeping selection and category state valid as items arrive or disappear.
  Omit the Plus footer divider when only the generic empty state is shown.

### Patch Changes

- Updated dependencies

## 27.0.5

### Patch Changes

- Updated dependencies

## 27.0.4

### Patch Changes

- Updated dependencies

## 27.0.3

### Patch Changes

- Updated dependencies

## 27.0.2

### Patch Changes

- [`96522a3034d5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96522a3034d5f) -
  Fix the slash command Element Browser opening on All instead of the requested section the first
  time a section's View more is used in a fresh editor (platform_editor_slash_command). The registry
  snapshot is now taken during the open render, so the requested section is resolved against that
  open's components.
- Updated dependencies

## 27.0.1

### Patch Changes

- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

## 26.1.3

### Patch Changes

- Updated dependencies

## 26.1.2

### Patch Changes

- Updated dependencies

## 26.1.1

### Patch Changes

- Updated dependencies

## 26.1.0

### Minor Changes

- [`1c4db454a74a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c4db454a74a2) -
  Registered menu hosts can override section and item ranks through getItemRank in the shared
  ordering used by Quick Insert, type-ahead, and insert menus. Rovo editor presets group these
  settings under quickInsertOptions. Typeahead handlers expose getRegisteredItemRank with a
  RegisteredItemRankResolver that receives the registered component and its ranked parent. Skill
  manifests and adapters accept visibility predicates that follow current chat state without
  rebuilding registrations.

  Under platform_editor_slash_command, main and inline Rovo chat show Rovo commands first and use
  specialist placeholders. The chat skills layer receives selectedAgentId and respects the existing
  enableSkillsInSpecialistPromptInput setting. Treatment keeps registrations and evaluates
  visibility per item. Control keeps the legacy full-or-empty manifest and the same host opt-in.
  Search mode and an existing prompt skill still prevent insertion.

  Affected Jira, JSM, and Confluence skills require the signed-in user's product access at the site,
  in addition to backend filtering of declared site entitlements. Skill Builder needs Studio and the
  signed-in user's Rovo AI entitlement for that site. Eligibility requests follow site changes; user
  identity remains stable during the signed-in session. Visibility reads committed React state and
  supports server rendering.

### Patch Changes

- Updated dependencies

## 26.0.5

### Patch Changes

- Updated dependencies

## 26.0.4

### Patch Changes

- Updated dependencies

## 26.0.3

### Patch Changes

- Updated dependencies

## 26.0.2

### Patch Changes

- Updated dependencies

## 26.0.1

### Patch Changes

- [`bbbf2f64617dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbbf2f64617dd) -
  Slash menu visual tweaks under platform_editor_slash_command: show View more when a search has
  matches, use color.icon for item icons, rename the Other section to Other elements, and use
  sentence case for the Block template gallery title
- Updated dependencies

## 26.0.0

### Patch Changes

- [`6be0c3f7c55b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6be0c3f7c55b3) -
  Clean up experiment `platform_editor_slash_app_category_analytics`
- Updated dependencies

## 25.0.3

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- Updated dependencies

## 25.0.1

### Patch Changes

- Updated dependencies

## 25.0.0

### Patch Changes

- [`1cb97ba88fb58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cb97ba88fb58) -
  Clean up experiment `platform_editor_insert_menu_ai` (keep control).

  Breaking changes (`@atlaskit/editor-common`): removed `getEmptyItem` from `TypeAheadHandler`, and
  removed the unused messages `typeAheadListMessages.emptySearchResultsSuggestionNew`,
  `typeAheadListMessages.emptySearchResultsSuggestionAskRovoOnly` and
  `toolbarInsertBlockMessages.askRovo`.

- Updated dependencies

## 24.0.4

### Patch Changes

- Updated dependencies

## 24.0.3

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- Updated dependencies

## 24.0.1

### Patch Changes

- Updated dependencies

## 24.0.0

### Minor Changes

- [`a71ad686528a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a71ad686528a4) -
  Behind `platform_editor_slash_command`: add `isRecommendedItem` and `maxRecommendedItems` plugin
  options for curating the Recommended section of the `/` menu; provider and extension items are
  matched by their source key.

### Patch Changes

- Updated dependencies

## 23.0.1

### Patch Changes

- Updated dependencies

## 23.0.0

### Patch Changes

- [`9bc88d7233d4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9bc88d7233d4c) -
  Order platform_editor_slash_command search results by category before match score.
- [`c906e2e4ceb34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c906e2e4ceb34) -
  Clean up experiment `platform_editor_wide_slash_trigger`
- Updated dependencies

## 22.0.11

### Patch Changes

- [`9d953d03b62a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d953d03b62a1) -
  Order non-template slash-command items under platform_editor_slash_command
- Updated dependencies

## 22.0.10

### Patch Changes

- [`b90341d10ef81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b90341d10ef81) -
  Fix element browser cards, keyboard selection, and small-screen categories under
  platform_editor_slash_command
- Updated dependencies

## 22.0.9

### Patch Changes

- Updated dependencies

## 22.0.8

### Patch Changes

- Updated dependencies

## 22.0.7

### Patch Changes

- Updated dependencies

## 22.0.6

### Patch Changes

- Updated dependencies

## 22.0.5

### Patch Changes

- Updated dependencies

## 22.0.4

### Patch Changes

- Updated dependencies

## 22.0.3

### Patch Changes

- Updated dependencies

## 22.0.2

### Patch Changes

- Updated dependencies

## 22.0.1

### Patch Changes

- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.1.3

### Patch Changes

- [`a034f535638cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a034f535638cc) -
  Add structured Quick Insert previews with localised title, description and attribution under
  platform_editor_slash_command.

  Exclude footer and category navigation actions from previews. Left-align attribution, use subtle
  title and attribution text, and default description text.

  Show text previews even without preview metadata, and reserve a fixed image area while images load
  or when they fail. Keep previews within the viewport, flipping left when needed, with compact
  panel dimensions and typography.

  Replace baked panel screenshots with image-only assets. Remove image fields from text-only legacy
  previews while preserving their attribution.

  Let extension providers own their preview images and attribution. Pass preview metadata through
  the Company Hub manifest factory and remove Editor's fallback preview registry.

  Localize provider attribution names and display Confluence and Jira product icons instead of the
  attribution prefix when an icon is present. Allow the Dropbox manifest to receive the host's
  message formatter.

- [`7306003a7565b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7306003a7565b) -
  Fix modal dismissal, category spacing, measured list height, and viewport-aware menu placement
  under platform_editor_slash_command.
- Updated dependencies

## 21.1.2

### Patch Changes

- Updated dependencies

## 21.1.1

### Patch Changes

- Updated dependencies

## 21.1.0

### Minor Changes

- [`d13ba24ba86e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d13ba24ba86e8) -
  Add optional editorViewMode dependency and hide the block control quick insert button in view mode
  when platform_editor_block_control_migration is enabled

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.0.11

### Patch Changes

- Updated dependencies

## 19.0.10

### Patch Changes

- Updated dependencies

## 19.0.9

### Patch Changes

- Updated dependencies

## 19.0.8

### Patch Changes

- [`3b090c6cebcbe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b090c6cebcbe) -
  Keep the element browser categories stationary while scrolling results, including the horizontal
  category row below 600px, and left-align all category button labels when
  platform_editor_slash_command is enabled.

## 19.0.7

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

## 19.0.6

### Patch Changes

- Updated dependencies

## 19.0.5

### Patch Changes

- [`89497a944a054`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89497a944a054) -
  Keep the block control Quick Insert button available after editor appearance changes behind
  `platform_editor_block_control_migration`.
- Updated dependencies

## 19.0.4

### Patch Changes

- [`50f3c586dbc63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50f3c586dbc63) -
  Clean up feature gate `platform_editor_fix_space_triggering_ai`
- Updated dependencies

## 19.0.3

### Patch Changes

- [`64a76a7487e96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64a76a7487e96) -
  Add block template hover previews keyed by stable snippet IDs behind
  platform_editor_slash_command, including the legacy Confluence provider path and the direct
  extension renderer used by the slash menu. Unknown snippet IDs remain without a preview. Use the
  supplied highest-quality light and dark preview assets for all 21 supported block templates.
- Updated dependencies

## 19.0.2

### Patch Changes

- [`1e8d2aad8e882`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e8d2aad8e882) -
  Remove the permanent `platform_editor_layout_typeahead_reorder` experiment and its temporary
  Editor Statsig registration.
- Updated dependencies

## 19.0.1

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.1.2

### Patch Changes

- [`749f1c3c8359c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/749f1c3c8359c) -
  Retain the first 30 category results and include the first 10 ecosystem quick-insert registrations
  when they fall beyond that cutoff.

  Limit slash-command insert-menu category browsing while preserving uncapped search results.

  Classify ecosystem quick-insert provider registrations without changing compatibility keys.

  Preserve app provenance for Quick Insert items while the `platform_editor_slash_command`
  experiment is enabled.

  Enable Quick Insert category analytics while the `platform_editor_slash_command` experiment is
  enabled.

- Updated dependencies

## 18.1.1

### Patch Changes

- Updated dependencies

## 18.1.0

### Minor Changes

- [`b51cc398d7701`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b51cc398d7701) -
  Add the opt-in @mention availability predicate used by the gated Home Search mode, so Search
  preserves existing Chat mentions as inactive content while preventing new mention typeahead and
  `/mention` slash-menu insertion. The `editor-disable-feature` feature gate enables that predicate
  for Home Search.

### Patch Changes

- Updated dependencies

## 18.0.11

### Patch Changes

- Updated dependencies

## 18.0.10

### Patch Changes

- [`c7ac8f1cd5f6b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7ac8f1cd5f6b) -
  Migrate modal titles to ModalTitle behind platform_dst_modal-dialog-use-modal-title.
- Updated dependencies

## 18.0.9

### Patch Changes

- Updated dependencies

## 18.0.8

### Patch Changes

- Updated dependencies

## 18.0.7

### Patch Changes

- Updated dependencies

## 18.0.6

### Patch Changes

- Updated dependencies

## 18.0.5

### Patch Changes

- Updated dependencies

## 18.0.4

### Patch Changes

- Updated dependencies

## 18.0.3

### Patch Changes

- Updated dependencies

## 18.0.2

### Patch Changes

- Updated dependencies

## 18.0.1

### Patch Changes

- Updated dependencies

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.1.8

### Patch Changes

- Updated dependencies

## 17.1.7

### Patch Changes

- Updated dependencies

## 17.1.6

### Patch Changes

- [`df59babd59961`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df59babd59961) -
  Use registered Quick Insert items in both primary toolbar implementations when
  `platform_editor_slash_command` is enabled, independently of the controls and AIFC experiments.
  Share the registered menu model through an explicit editor-common subpath and use compact
  presentation for typeahead and toolbar items.

  Virtualize the toolbar menu, keep keyboard-selected items visible, and restore the bounded popup's
  themed background and scrolling. Dismiss the popup on outside clicks and inset the search field
  from its edges. When the experiment is enabled, ignore absent legacy Quick Insert handlers to
  prevent suggestion crashes.

  Provide persisted toolbar docking preferences in editor examples to support testing the primary
  toolbar Insert menu.

- Updated dependencies

## 17.1.5

### Patch Changes

- Updated dependencies

## 17.1.4

### Patch Changes

- Updated dependencies

## 17.1.3

### Patch Changes

- Updated dependencies

## 17.1.2

### Patch Changes

- Updated dependencies

## 17.1.1

### Patch Changes

- Updated dependencies

## 17.1.0

### Minor Changes

- [`a3884f09ad3e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3884f09ad3e9) -
  Use elevation.surface.hovered for element browser item hover backgrounds when
  platform_editor_slash_command is enabled. Keep hovered items square and preserve selected item
  backgrounds on hover. Remove the registry element browser's top scroll border. Make custom empty
  states span all result columns so Confluence Marketplace content is not constrained to a single
  item column. Add an optional isLoading prop to the public RegistryElementBrowser component to
  leave the results area blank until the initial registry snapshot is available, then render the
  normal empty state whenever there are no results.

### Patch Changes

- Updated dependencies

## 17.0.0

### Patch Changes

- Updated dependencies

## 16.3.4

### Patch Changes

- Updated dependencies

## 16.3.3

### Patch Changes

- [`e29faa16e0c66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e29faa16e0c66) -
  Migrate selected editor experiment reads and tooling from tmp-editor-statsig to
  platform-feature-experiments, including static CSS, floating ToC, insert-menu AI, table overflow
  shadows, and collapsible headings.
- Updated dependencies

## 16.3.2

### Patch Changes

- [`c12860a41f49d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c12860a41f49d) -
  Order the Data and charts slash-command menu, including Bitbucket Snippet and GitHub Gist after
  Questions List, when platform_editor_slash_command is enabled.
- Updated dependencies

## 16.3.1

### Patch Changes

- Updated dependencies

## 16.3.0

### Minor Changes

- [`6d830aac99d6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d830aac99d6d) -
  Add deprecation tag to blockControlsPlugin quickInsertButtonEnabled property - this has been
  replaced with a new `blockControlButtonEnabled` plugin config in the quickInsertPlugin, which is
  currently gated under `platform_editor_block_control_migration` and will be removed in future
  update.

### Patch Changes

- Updated dependencies

## 16.2.9

### Patch Changes

- Updated dependencies

## 16.2.8

### Patch Changes

- [`7a5578f056f2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a5578f056f2b) -
  Under `platform_editor_slash_command`, enhance the registry element browser with a responsive
  968px modal, a clearable search field, category navigation, and responsive item grids. Unselected
  element cards have no border, while selected cards retain their selected border. Item descriptions
  appear below titles when registration metadata supplies one.
- Updated dependencies

## 16.2.7

### Patch Changes

- [`09b54fe3854bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09b54fe3854bd) -
  Keep Quick Insert stationary when the drag handle moves to a nested block under
  `platform_editor_block_control_migration`, and keep layout-column drag handles visible across the
  full editor width.
- Updated dependencies

## 16.2.6

### Patch Changes

- Updated dependencies

## 16.2.5

### Patch Changes

- [`bcfe498b206d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcfe498b206d5) -
  Adopt button and list-item motion tokens behind the use-pressable-motion rollout.
- Updated dependencies

## 16.2.4

### Patch Changes

- [`25ed290dcc443`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25ed290dcc443) -
  Add Quick Insert category selection support for slash commands behind the
  platform_editor_slash_command feature flag.
- Updated dependencies

## 16.2.3

### Patch Changes

- Updated dependencies

## 16.2.2

### Patch Changes

- Updated dependencies

## 16.2.1

### Patch Changes

- Updated dependencies

## 16.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 16.1.9

### Patch Changes

- Updated dependencies

## 16.1.8

### Patch Changes

- Updated dependencies

## 16.1.7

### Patch Changes

- Updated dependencies

## 16.1.6

### Patch Changes

- Updated dependencies

## 16.1.5

### Patch Changes

- [`0841b102bfe4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0841b102bfe4a) -
  Add a PM-state-backed multi-location left block-controls surface and register the display-only
  heading collapse button behind `platform_editor_block_control_migration` and
  `platform_editor_collapsible_headings`.
- Updated dependencies

## 16.1.4

### Patch Changes

- Updated dependencies

## 16.1.3

### Patch Changes

- Updated dependencies

## 16.1.2

### Patch Changes

- [`e62dacf4416fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e62dacf4416fd) -
  Add the shared popup-anchor contract, registry-backed drag handle, and menu integrations behind
  `platform_editor_block_control_migration`.
- Updated dependencies

## 16.1.1

### Patch Changes

- Updated dependencies

## 16.1.0

### Minor Changes

- [`5f66a8c3706e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f66a8c3706e3) -
  Add the registry-backed Block Controls Quick Insert surface behind
  `platform_editor_block_control_migration`, including typed surface context, cached registry
  lookup, stable left/right surface identities, and experiment-gated Quick Insert registration.

### Patch Changes

- Updated dependencies

## 16.0.1

### Patch Changes

- Updated dependencies

## 16.0.0

### Minor Changes

- [`82fd62dcd2841`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82fd62dcd2841) -
  Add the experiment-gated registry-native Element Browser treatment for
  `platform_editor_slash_command`.

  `QuickInsertProvider` values must now provide a `surface` of either `typeahead` or
  `element-browser`.

  Prepare surface-specific Quick Insert item renderers for the `platform_editor_slash_command`
  experiment.

  Fix the registry Element Browser opening from View more and localize its accessibility labels.

### Patch Changes

- Updated dependencies

## 15.1.4

### Patch Changes

- Updated dependencies

## 15.1.3

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 15.1.2

### Patch Changes

- Updated dependencies

## 15.1.1

### Patch Changes

- Updated dependencies

## 15.1.0

### Minor Changes

- [`edcef04b6350e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edcef04b6350e) -
  Add the Quick Insert recommendation resolver API and typed surface context support for the gated
  `platform_editor_slash_command` Recommended menu. TypeAhead uses immutable surface context for
  visibility and React context for registered Quick Insert rendering, while Quick Insert keeps one
  recommendation snapshot per menu open. Fix Quick Insert declaration generation.

### Patch Changes

- Updated dependencies

## 15.0.10

### Patch Changes

- Updated dependencies

## 15.0.9

### Patch Changes

- Updated dependencies

## 15.0.8

### Patch Changes

- Updated dependencies

## 15.0.7

### Patch Changes

- Updated dependencies

## 15.0.6

### Patch Changes

- Updated dependencies

## 15.0.5

### Patch Changes

- Updated dependencies

## 15.0.4

### Patch Changes

- Updated dependencies

## 15.0.3

### Patch Changes

- Updated dependencies

## 15.0.2

### Patch Changes

- Updated dependencies

## 15.0.1

### Patch Changes

- Updated dependencies

## 15.0.0

### Patch Changes

- [`bb37742539a7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb37742539a7d) -
  Rename Quick Insert category analytics from app counts to macro counts, add reusable extension app
  identity, and track internal, ecosystem, and all macro/app counts for externally provided items
  behind `platform_editor_slash_app_category_analytics`. GUID-only app identities are grouped as
  `unknown`.

  Breaking change: `CategoryInformation` and `QuickInsertInformationAttributes` from
  `@atlaskit/editor-common/analytics/types/quick-insert-events` have changed shape. Update usages to
  the new fields (`internalMacroCount`, `internalAppCount`, `internalAppMacroMax`,
  `ecosystemMacroCount`, `ecosystemAppCount`, `ecosystemAppMacroMax`, `allMacroCount`,
  `allAppCount`, and `allAppMacroMax`) and add the `allCategories` aggregate. Remove references to
  the removed `appCount` and `appMacros` fields. `ExtensionApp.ownership` has been replaced by
  `ExtensionApp.source` (`internal` or `ecosystem`); update app metadata producers accordingly.

- Updated dependencies

## 14.1.2

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- [`3a4c286fdb8c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a4c286fdb8c1) -
  Add registry-backed Quick Insert search matching under the existing
  `platform_editor_slash_command` experiment. Make native, provider, and extension registered Quick
  Insert items searchable.
- Updated dependencies

## 14.1.0

### Minor Changes

- [`c0cf420333ef1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0cf420333ef1) -
  Add public registration APIs for provider-backed Quick Insert components.

  Providers can expose registered items directly:

  ```tsx
  const getComponents = async () => [
  	{
  		key: 'insert-table',
  		component: TableItem,
  		parents: [{ type: 'menu-section', key: 'quick-insert', rank: 1 }],
  	},
  ];
  ```

### Patch Changes

- Updated dependencies

## 14.0.4

### Patch Changes

- Updated dependencies

## 14.0.3

### Patch Changes

- Updated dependencies

## 14.0.2

### Patch Changes

- Updated dependencies

## 14.0.1

### Patch Changes

- Updated dependencies

## 14.0.0

### Patch Changes

- Updated dependencies

## 13.1.4

### Patch Changes

- Updated dependencies

## 13.1.3

### Patch Changes

- [`cdb267f0c9d61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdb267f0c9d61) -
  Add experiment-gated passive Quick Insert information analytics with queryable app counts for
  current and legacy categories. Consumers can map legacy provider categories to current Quick
  Insert sections with `getQuickInsertMenuItemParents` from
  `@atlaskit/editor-common/quick-insert/get-menu-item-parents`.
- Updated dependencies

## 13.1.2

### Patch Changes

- Updated dependencies

## 13.1.1

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`7087f393ec725`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7087f393ec725) -
  Add the categorized registered Quick Insert browse experience with representative native elements

### Patch Changes

- Updated dependencies

## 13.0.1

### Patch Changes

- Updated dependencies

## 13.0.0

### Patch Changes

- Updated dependencies

## 12.1.4

### Patch Changes

- Updated dependencies

## 12.1.3

### Patch Changes

- [`4bc741a70d678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bc741a70d678) -
  Add the first registry-backed Quick Insert slice with Table
- Updated dependencies

## 12.1.2

### Patch Changes

- Updated dependencies

## 12.1.1

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 12.0.33

### Patch Changes

- Updated dependencies

## 12.0.32

### Patch Changes

- Updated dependencies

## 12.0.31

### Patch Changes

- Updated dependencies

## 12.0.30

### Patch Changes

- Updated dependencies

## 12.0.29

### Patch Changes

- Updated dependencies

## 12.0.28

### Patch Changes

- Updated dependencies

## 12.0.27

### Patch Changes

- Updated dependencies

## 12.0.26

### Patch Changes

- Updated dependencies

## 12.0.25

### Patch Changes

- Updated dependencies

## 12.0.24

### Patch Changes

- Updated dependencies

## 12.0.23

### Patch Changes

- Updated dependencies

## 12.0.22

### Patch Changes

- Updated dependencies

## 12.0.21

### Patch Changes

- Updated dependencies

## 12.0.20

### Patch Changes

- Updated dependencies

## 12.0.19

### Patch Changes

- Updated dependencies

## 12.0.18

### Patch Changes

- Updated dependencies

## 12.0.17

### Patch Changes

- Updated dependencies

## 12.0.16

### Patch Changes

- Updated dependencies

## 12.0.15

### Patch Changes

- Updated dependencies

## 12.0.14

### Patch Changes

- Updated dependencies

## 12.0.13

### Patch Changes

- Updated dependencies

## 12.0.12

### Patch Changes

- Updated dependencies

## 12.0.11

### Patch Changes

- Updated dependencies

## 12.0.10

### Patch Changes

- Updated dependencies

## 12.0.9

### Patch Changes

- Updated dependencies

## 12.0.8

### Patch Changes

- Updated dependencies

## 12.0.7

### Patch Changes

- Updated dependencies

## 12.0.6

### Patch Changes

- Updated dependencies

## 12.0.5

### Patch Changes

- Updated dependencies

## 12.0.4

### Patch Changes

- Updated dependencies

## 12.0.3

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

## 11.1.10

### Patch Changes

- Updated dependencies

## 11.1.9

### Patch Changes

- Updated dependencies

## 11.1.8

### Patch Changes

- Updated dependencies

## 11.1.7

### Patch Changes

- Updated dependencies

## 11.1.6

### Patch Changes

- Updated dependencies

## 11.1.5

### Patch Changes

- Updated dependencies

## 11.1.4

### Patch Changes

- Updated dependencies

## 11.1.3

### Patch Changes

- Updated dependencies

## 11.1.2

### Patch Changes

- Updated dependencies

## 11.1.1

### Patch Changes

- Updated dependencies

## 11.1.0

### Minor Changes

- [`31c4f99dfaafa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31c4f99dfaafa) -
  fix(editor): fix wide slash trigger opening menu for ASCII '/' on macOS IME

### Patch Changes

- Updated dependencies

## 11.0.5

### Patch Changes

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

### Patch Changes

- Updated dependencies

## 10.4.10

### Patch Changes

- Updated dependencies

## 10.4.9

### Patch Changes

- Updated dependencies

## 10.4.8

### Patch Changes

- Updated dependencies

## 10.4.7

### Patch Changes

- [`cf6977530a136`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf6977530a136) -
  Support fullwidth slash ／ (U+FF0F) as a quick insert trigger for Japanese/CJK keyboard users.
  Japanese keyboards produce the fullwidth slash when pressing the / key, which previously did not
  open the quick insert menu. The fix adds a `customRegex` to the quick-insert typeahead handler
  that matches both ASCII slash `/` and fullwidth slash `／`, and extends the trigger cleanup logic
  in `openTypeAheadAtCursor` to handle `customRegex` alternatives.
- Updated dependencies

## 10.4.6

### Patch Changes

- Updated dependencies

## 10.4.5

### Patch Changes

- Updated dependencies

## 10.4.4

### Patch Changes

- [`bc59bccc2fc5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc59bccc2fc5c) -
  Reorder advanced layout quick insert suggestions
- Updated dependencies

## 10.4.3

### Patch Changes

- Updated dependencies

## 10.4.2

### Patch Changes

- Updated dependencies

## 10.4.1

### Patch Changes

- Updated dependencies

## 10.4.0

### Minor Changes

- [`a94a013546f69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a94a013546f69) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 10.3.0

### Minor Changes

- [`2f70251ed8022`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f70251ed8022) -
  Clean up experiment platform_editor_experience_tracking

### Patch Changes

- Updated dependencies

## 10.2.11

### Patch Changes

- Updated dependencies

## 10.2.10

### Patch Changes

- [`858c695a0a315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/858c695a0a315) -
  [EDITOR-6718] Show "Ask Rovo" action in the type-ahead empty search state
- Updated dependencies

## 10.2.9

### Patch Changes

- Updated dependencies

## 10.2.8

### Patch Changes

- Updated dependencies

## 10.2.7

### Patch Changes

- Updated dependencies

## 10.2.6

### Patch Changes

- Updated dependencies

## 10.2.5

### Patch Changes

- Updated dependencies

## 10.2.4

### Patch Changes

- Updated dependencies

## 10.2.3

### Patch Changes

- Updated dependencies

## 10.2.2

### Patch Changes

- Updated dependencies

## 10.2.1

### Patch Changes

- Updated dependencies

## 10.2.0

### Minor Changes

- [`ef22af532ebfd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef22af532ebfd) -
  EDITOR-6558: Introduce a reusable Markdown Mode editor plugin and two consumer-supplied
  insert-filter hooks.

  ### `@atlassian/editor-plugin-markdown-mode` (new package — major)

  A reusable editor plugin that owns the full Markdown Mode lifecycle: ProseMirror plugin state for
  the active view, a 3-button view toggle (`MarkdownModeViewToggleBase`), a CodeMirror 6 source view
  (`MarkdownSourceView`), ADF↔markdown conversion (`adfToMarkdown` / `markdownToAdf`), and the
  snapshot/writeback orchestration (`MarkdownModeContentComponent`). The plugin is product-agnostic
  — Confluence wraps it for the `cc-markdown-mode` experiment, but any consumer can adopt it.

  The package also exports two allowlists used by the new insert-filter hooks below:
  - `MARKDOWN_COMPATIBLE_QUICK_INSERT_ITEM_IDS` + `isMarkdownCompatibleQuickInsertItem` — items
    whose underlying node has a clean GFM round-trip via `@atlassian/mdast-util-from-pm`.
  - `MARKDOWN_COMPATIBLE_TOOLBAR_ITEM_NAMES` + `isMarkdownCompatibleToolbarItem` — same idea for the
    main toolbar's `+` insert block.

  ### `@atlaskit/editor-plugin-quick-insert` (minor)

  Added an optional `itemFilter?: (item: QuickInsertItem) => boolean` to `QuickInsertOptions`. When
  set, the filter is applied in both `getQuickInsertSuggestions` (the typeahead path) and the
  `getSuggestions` action path before items are categorised or returned. Composes additively with
  any caller-supplied filter via `&&`. No behavioural change for callers that don't set it.

  ### `@atlaskit/editor-plugin-insert-block` (minor)

  Added an optional `itemFilter?: (item: { value: { name: string } }) => boolean` to
  `InsertBlockPluginOptions`. The filter is applied to the items list inside `createItems` before
  it's split into toolbar buttons / overflow dropdown entries, so item counts stay correct
  downstream. Wired through both legacy (`ToolbarInsertBlock`) and new (`useInsertButtonState`)
  toolbar code paths. No behavioural change for callers that don't set it.

  ### `@atlaskit/editor-common` (patch)

  `UseSharedPluginStateWithSelector`-friendly types are unchanged; the only public change is a new
  optional field on `QuickInsertOptions` and a corresponding plumbing field on the internal
  `QuickInsertSearchOptions`.

  ### `@atlassian/mdast-util-from-pm` (patch)

  Added `undoEdgeWhitespaceEncoding()` post-processor that replaces the leading/trailing-edge entity
  escapes `&#x20;` and `&#x9;` produced by the upstream encoder with literal space and tab
  characters. This is a readability + round-trip identity fix that benefits all consumers, not just
  Markdown Mode.

### Patch Changes

- Updated dependencies

## 10.1.4

### Patch Changes

- Updated dependencies

## 10.1.3

### Patch Changes

- Updated dependencies

## 10.1.2

### Patch Changes

- Updated dependencies

## 10.1.1

### Patch Changes

- Updated dependencies

## 10.1.0

### Minor Changes

- [`e5cdd96dcf4f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5cdd96dcf4f9) -
  Clean up platform_editor_hydratable_ui experiment (shipped as enabled)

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

- [`901c87a57486e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/901c87a57486e) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.0.33

### Patch Changes

- Updated dependencies

## 8.0.32

### Patch Changes

- Updated dependencies

## 8.0.31

### Patch Changes

- Updated dependencies

## 8.0.30

### Patch Changes

- Updated dependencies

## 8.0.29

### Patch Changes

- [`fa146e17e08d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa146e17e08d6) -
  Update README.md and 0-intro.tsx

## 8.0.28

### Patch Changes

- [`7b7c52dff5d7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b7c52dff5d7d) -
  Fix eslint violations for type import syntax
- Updated dependencies

## 8.0.27

### Patch Changes

- Updated dependencies

## 8.0.26

### Patch Changes

- Updated dependencies

## 8.0.25

### Patch Changes

- Updated dependencies

## 8.0.24

### Patch Changes

- Updated dependencies

## 8.0.23

### Patch Changes

- Updated dependencies

## 8.0.22

### Patch Changes

- Updated dependencies

## 8.0.21

### Patch Changes

- Updated dependencies

## 8.0.20

### Patch Changes

- Updated dependencies

## 8.0.19

### Patch Changes

- Updated dependencies

## 8.0.18

### Patch Changes

- Updated dependencies

## 8.0.17

### Patch Changes

- Updated dependencies

## 8.0.16

### Patch Changes

- [`7acad9336e3c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7acad9336e3c4) -
  Remove stale feature flag platform_editor_controls_fix_view_more_in_comment (final value: true)
- Updated dependencies

## 8.0.15

### Patch Changes

- Updated dependencies

## 8.0.14

### Patch Changes

- Updated dependencies

## 8.0.13

### Patch Changes

- Updated dependencies

## 8.0.12

### Patch Changes

- Updated dependencies

## 8.0.11

### Patch Changes

- [`0f4a08b633f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f4a08b633f6e) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 8.0.10

### Patch Changes

- Updated dependencies

## 8.0.9

### Patch Changes

- Updated dependencies

## 8.0.8

### Patch Changes

- Updated dependencies

## 8.0.7

### Patch Changes

- Updated dependencies

## 8.0.6

### Patch Changes

- Updated dependencies

## 8.0.5

### Patch Changes

- Updated dependencies

## 8.0.4

### Patch Changes

- Updated dependencies

## 8.0.3

### Patch Changes

- Updated dependencies

## 8.0.2

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

### Patch Changes

- Updated dependencies

## 7.5.1

### Patch Changes

- Updated dependencies

## 7.5.0

### Minor Changes

- [`f444a0d3e2c0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f444a0d3e2c0b) -
  [FFCLEANUP-79468] clean up platform_editor_dec_a11y_fixes feature gate

### Patch Changes

- Updated dependencies

## 7.4.11

### Patch Changes

- Updated dependencies

## 7.4.10

### Patch Changes

- Updated dependencies

## 7.4.9

### Patch Changes

- Updated dependencies

## 7.4.8

### Patch Changes

- Updated dependencies

## 7.4.7

### Patch Changes

- Updated dependencies

## 7.4.6

### Patch Changes

- Updated dependencies

## 7.4.5

### Patch Changes

- Updated dependencies

## 7.4.4

### Patch Changes

- Updated dependencies

## 7.4.3

### Patch Changes

- Updated dependencies

## 7.4.2

### Patch Changes

- Updated dependencies

## 7.4.1

### Patch Changes

- Updated dependencies

## 7.4.0

### Minor Changes

- [`8fb68ee0471cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8fb68ee0471cc) -
  Add analytic event input method when selecting from Insert Element Browser.

### Patch Changes

- Updated dependencies

## 7.3.4

### Patch Changes

- Updated dependencies

## 7.3.3

### Patch Changes

- Updated dependencies

## 7.3.2

### Patch Changes

- Updated dependencies

## 7.3.1

### Patch Changes

- Updated dependencies

## 7.3.0

### Minor Changes

- [`85975c9735b52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85975c9735b52) -
  Add updateQuickInsertItem method to the quick-insert editor plugin

### Patch Changes

- Updated dependencies

## 7.2.2

### Patch Changes

- Updated dependencies

## 7.2.1

### Patch Changes

- Updated dependencies

## 7.2.0

### Minor Changes

- [`761ce84c554a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/761ce84c554a0) -
  Adding removeQuickInsertItem method to the quick-insert editor plugin.

### Patch Changes

- Updated dependencies

## 7.1.9

### Patch Changes

- Updated dependencies

## 7.1.8

### Patch Changes

- Updated dependencies

## 7.1.7

### Patch Changes

- Updated dependencies

## 7.1.6

### Patch Changes

- Updated dependencies

## 7.1.5

### Patch Changes

- [`7bed98c6b4881`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bed98c6b4881) -
  ED-29747 Fix menu open experience tracking
- Updated dependencies

## 7.1.4

### Patch Changes

- Updated dependencies

## 7.1.3

### Patch Changes

- [`81230b670d02c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81230b670d02c) -
  ED-29744 camel case experience attributes
- Updated dependencies

## 7.1.2

### Patch Changes

- Updated dependencies

## 7.1.1

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [`07f6a9c1146dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07f6a9c1146dd) -
  [https://hello.jira.atlassian.cloud/browse/EDITOR-4333](EDITOR-4333) - clean up
  platform_editor_fix_browse_modal_header

### Patch Changes

- Updated dependencies

## 7.0.1

### Patch Changes

- [`b429c01ce6af9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b429c01ce6af9) -
  icon migration entry point update
- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.2.0

### Minor Changes

- [`82d57d01a0f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d57d01a0f61) -
  Distinguish between collab offline and internet offline cases for connectivity mode

### Patch Changes

- Updated dependencies

## 6.1.5

### Patch Changes

- Updated dependencies

## 6.1.4

### Patch Changes

- Updated dependencies

## 6.1.3

### Patch Changes

- [`06de6cb74b477`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06de6cb74b477) -
  [ux] [ENGHEALTH-47507] internationalise strings behind feature gate platform_editor_dec_a11y_fixes
- Updated dependencies

## 6.1.2

### Patch Changes

- [`90abe9b926a6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90abe9b926a6f) -
  Icon entrypoint migration
- Updated dependencies

## 6.1.1

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`7e99b96b72a08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e99b96b72a08) -
  [ux] Feature gate cleanup for dedup quick insert title and description check

## 6.0.16

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 6.0.15

### Patch Changes

- Updated dependencies

## 6.0.14

### Patch Changes

- [`34ebbcd3440c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34ebbcd3440c2) -
  NO-ISSUE Split by action subject id for experience tracking
- Updated dependencies

## 6.0.13

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 6.0.12

### Patch Changes

- [`24092f8832d34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24092f8832d34) -
  [EDITOR-3321] Clean up platform_editor_update_modal_close_button
- Updated dependencies

## 6.0.11

### Patch Changes

- [`8854ad2383b33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8854ad2383b33) -
  Suppress no-literal-string-in-jsx

## 6.0.10

### Patch Changes

- [`76e788fce7750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76e788fce7750) -
  ED-29665 experience tracking updates
- Updated dependencies

## 6.0.9

### Patch Changes

- Updated dependencies

## 6.0.8

### Patch Changes

- [`373dccb169d0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/373dccb169d0b) -
  ED-29654 Editor experience custom tracking
- Updated dependencies

## 6.0.7

### Patch Changes

- [`0d661119b4293`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d661119b4293) -
  Clean up platform_editor_insertion experiment by shipping control variant. Remove modern TypeAhead
  components and experiment infrastructure while preserving all existing functionality.
- Updated dependencies

## 6.0.6

### Patch Changes

- [`610bf07ab4a4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/610bf07ab4a4f) -
  ED-29611 Editor quick insert experience tracking
- Updated dependencies

## 6.0.5

### Patch Changes

- Updated dependencies

## 6.0.4

### Patch Changes

- [`c2c833b3cdb28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2c833b3cdb28) -
  ENGHEALTH-32567: add browse label to the ElementBrowser modal to give an accessible name
- Updated dependencies

## 6.0.3

### Patch Changes

- [`663926469ec70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/663926469ec70) -
  Switch to use fg() to check feature gate platform_editor_update_modal_close_button
- Updated dependencies

## 6.0.2

### Patch Changes

- [`a369fcd2d81f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a369fcd2d81f3) -
  [ux] [ENGHEALTH-30483] Add close button to element browser modal header section
- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.0.3

### Patch Changes

- [`ed4268ebeec91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed4268ebeec91) -
  Hydration fixes for quick insert plugin
- Updated dependencies

## 5.0.2

### Patch Changes

- [`820a427f6f09e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/820a427f6f09e) -
  ENGHEALTH-28871 fix modal element browser accessibility focus violations
- Updated dependencies

## 5.0.1

### Patch Changes

- Updated dependencies

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 4.0.0

### Patch Changes

- Updated dependencies

## 3.0.10

### Patch Changes

- [`c67efe1808d4e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c67efe1808d4e) -
  ED-29111: clean up sharedPluginStateHookMigratorFactory in placeholder-text, panel, quick-insert
- Updated dependencies

## 3.0.9

### Patch Changes

- Updated dependencies

## 3.0.8

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 3.0.7

### Patch Changes

- Updated dependencies

## 3.0.6

### Patch Changes

- Updated dependencies

## 3.0.5

### Patch Changes

- Updated dependencies

## 3.0.4

### Patch Changes

- Updated dependencies

## 3.0.3

### Patch Changes

- [#186309](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186309)
  [`286ffe3c6aa33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/286ffe3c6aa33) -
  [ED-28522] Fix a regression where view more button in quick insert in comment editor is shown,
  which it should not

## 3.0.2

### Patch Changes

- [#183158](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183158)
  [`d6096ec5c8ad9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6096ec5c8ad9) -
  Migrate to useSharedPluginStateWithSelector
- Updated dependencies

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [#181024](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181024)
  [`8e80c487ca307`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e80c487ca307) - ##
  Make `@atlaskit/editor-common` a peer dependency

  **WHAT:** `@atlaskit/editor-common` has been moved from `dependencies` to `peerDependencies` in
  all editor plugin packages.

  **WHY:** This change ensures that only a single version of `@atlaskit/editor-common` is used in
  consuming applications, preventing issues caused by multiple versions of singleton libraries (such
  as context mismatches or duplicated state). This is especially important for packages that rely on
  shared context or singletons.

  **HOW TO ADJUST:**
  - Consumers must now explicitly install `@atlaskit/editor-common` in their own project if they use
    any of these editor plugins.
  - Ensure the version you install matches the version required by the plugins.
  - You can use the
    [`check-peer-dependencies`](https://www.npmjs.com/package/check-peer-dependencies) package to
    verify that all required peer dependencies are installed and compatible.
  - Example install command:
    ```
    npm install @atlaskit/editor-common
    ```
    or
    ```
    yarn add @atlaskit/editor-common
    ```

  **Note:** This is a breaking change. If `@atlaskit/editor-common` is not installed at the
  application level, you may see errors or unexpected behavior.

### Patch Changes

- Updated dependencies

## 2.6.4

### Patch Changes

- [#175339](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175339)
  [`d4115e4055a0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4115e4055a0a) -
  ED-28314 Cleanup platform_editor_controls_patch_12
- Updated dependencies

## 2.6.3

### Patch Changes

- Updated dependencies

## 2.6.2

### Patch Changes

- Updated dependencies

## 2.6.1

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [#166543](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166543)
  [`e817523123ea3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e817523123ea3) -
  Trim end whitespace from quick insert queries

## 2.5.7

### Patch Changes

- Updated dependencies

## 2.5.6

### Patch Changes

- Updated dependencies

## 2.5.5

### Patch Changes

- [#164625](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164625)
  [`aac10c2d4c08d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aac10c2d4c08d) -
  [ED-26900] Add a new config, getMoreOptionsButtonConfig, to TypeAheadHandler so that it can
  support adding a more option button to typeahead list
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

- [#150874](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150874)
  [`447821a1397a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/447821a1397a2) -
  Used plugin selector conditionally behind feature flag

## 2.4.2

### Patch Changes

- Updated dependencies

## 2.4.1

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [#139089](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139089)
  [`69dcdc0c4a543`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69dcdc0c4a543) -
  ED-26588 Start activity session and persist active session when type ahead and element broswer is
  open

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#139139](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139139)
  [`7f6b665d778dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f6b665d778dd) -
  [https://product-fabric.atlassian.net/browse/ED-27499](ED-27499) - the new
  `@atlassian/confluence-presets` package with Confluence `full-page` preset is created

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

- Updated dependencies

## 2.2.0

### Minor Changes

- [#130262](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130262)
  [`236c73af67c7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236c73af67c7b) -
  [ED-24873] This change is cleaning up code from the element templates experiment
  `platform_editor_element_level_templates`.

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

- [#122563](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122563)
  [`ee7df79353727`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee7df79353727) -
  Changes dedupe logic to check title and description instead of just title

## 2.0.6

### Patch Changes

- Updated dependencies

## 2.0.5

### Patch Changes

- Updated dependencies

## 2.0.4

### Patch Changes

- Updated dependencies

## 2.0.3

### Patch Changes

- [#121073](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121073)
  [`9c197731fcbf8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c197731fcbf8) -
  [ux] [ED-26824] When platform_editor_controls is enabled, add 'View more' button to quick
  insertpopup to open element browser modal
- Updated dependencies

## 2.0.2

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 2.0.1

### Patch Changes

- [#120426](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120426)
  [`1fc7b1519dbcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1fc7b1519dbcf) -
  Uses a separate FF for the new QuickInsert and Right rail to split them from the other Editor
  Controls features.
- Updated dependencies

## 2.0.0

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

## 1.10.2

### Patch Changes

- Updated dependencies

## 1.10.1

### Patch Changes

- [#112096](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112096)
  [`5d95afdd358ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d95afdd358ac) -
  [ux] Creates a package for new QuickInsert and Right Rail UI and adds it under a FF
- Updated dependencies

## 1.10.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 1.9.1

### Patch Changes

- Updated dependencies

## 1.9.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 1.8.3

### Patch Changes

- Updated dependencies

## 1.8.2

### Patch Changes

- Updated dependencies

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#173737](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/173737)
  [`965f739a481f5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/965f739a481f5) -
  [ux] Items are disabled in the plus menu while offline. This affects arrow navigation in the plus
  menu and element browser

## 1.7.3

### Patch Changes

- Updated dependencies

## 1.7.2

### Patch Changes

- Updated dependencies

## 1.7.1

### Patch Changes

- Updated dependencies

## 1.7.0

### Minor Changes

- [`e9f1406d9e6fb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e9f1406d9e6fb) -
  Use getSuggestions from quickInsert plugin so the search behavior is consistent amongst surface
  areas

## 1.6.1

### Patch Changes

- [#159777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159777)
  [`e708d0a9e4b36`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e708d0a9e4b36) -
  Refactoring plugins to meet folder standards.
- Updated dependencies

## 1.6.0

### Minor Changes

- [#157845](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157845)
  [`036086b523133`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/036086b523133) -
  Removed onInsert from quickInsert plugin actions, as the behavior is now encapsulated within
  insertItem

## 1.5.1

### Patch Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18
- Updated dependencies

## 1.5.0

### Minor Changes

- [#154398](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154398)
  [`ca1591355d790`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ca1591355d790) -
  [ux] Allows for passing functions to the quickInsert plugin that allow for capturing element
  insertion metrics and then using that data to change the element sort order

### Patch Changes

- Updated dependencies

## 1.4.7

### Patch Changes

- Updated dependencies

## 1.4.6

### Patch Changes

- Updated dependencies

## 1.4.5

### Patch Changes

- Updated dependencies

## 1.4.4

### Patch Changes

- Updated dependencies

## 1.4.3

### Patch Changes

- Updated dependencies

## 1.4.2

### Patch Changes

- Updated dependencies

## 1.4.1

### Patch Changes

- Updated dependencies

## 1.4.0

### Minor Changes

- [#141244](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141244)
  [`972ec7421443c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/972ec7421443c) -
  [ED-24939] Add addQuickInsertItem command to support adding new quick insert items

## 1.3.4

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.

## 1.3.3

### Patch Changes

- Updated dependencies

## 1.3.2

### Patch Changes

- [#138136](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138136)
  [`35938ecf46ba7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/35938ecf46ba7) -
  [ED-24755] Implement insert functionality of element templates and fire document inserted event
  with template IDs
- Updated dependencies

## 1.3.1

### Patch Changes

- Updated dependencies

## 1.3.0

### Minor Changes

- [#130825](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130825)
  [`d8a00de5637ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8a00de5637ff) -
  ENGHEALTH-9890: Bumps React peer dependency for Lego editor plugins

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

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 1.1.13

### Patch Changes

- Updated dependencies

## 1.1.12

### Patch Changes

- Updated dependencies

## 1.1.11

### Patch Changes

- Updated dependencies

## 1.1.10

### Patch Changes

- Updated dependencies

## 1.1.9

### Patch Changes

- Updated dependencies

## 1.1.8

### Patch Changes

- [#114683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114683)
  [`ff0815316ab38`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ff0815316ab38) -
  Removes usage of custom theme button in places where its API is not being used and the default
  button is able to be used instead. This should give a slight performance (runtime) improvement.

## 1.1.7

### Patch Changes

- Updated dependencies

## 1.1.6

### Patch Changes

- Updated dependencies

## 1.1.5

### Patch Changes

- [#103091](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103091)
  [`736512792df6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/736512792df6) -
  Fix analytics inputMethod bug for inserting a macro

## 1.1.4

### Patch Changes

- Updated dependencies

## 1.1.3

### Patch Changes

- Updated dependencies

## 1.1.2

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5

## 1.1.1

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- Updated dependencies

## 1.0.4

### Patch Changes

- [#89247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89247)
  [`a65b4a0870d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a65b4a0870d8) -
  The internal composition of this package has changed. There is no expected change in behavior.

## 1.0.3

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 1.0.2

### Patch Changes

- [#74886](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74886)
  [`5b79ded33f58`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b79ded33f58) -
  [EDF-324] Element Browser now has a separate categories for ai config items

## 1.0.1

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [#72386](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72386)
  [`0c52b0be40c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c52b0be40c1) -
  This changeset exists to bump all editor plugins that currently don't have a major version. This
  is to address an issue with Jira plugin consumption.

### Patch Changes

- Updated dependencies

## 0.2.13

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency

## 0.2.12

### Patch Changes

- [#71136](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71136)
  [`c803fea1e6a4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c803fea1e6a4) -
  Move all plugin translations to editor-common
- Updated dependencies

## 0.2.11

### Patch Changes

- Updated dependencies

## 0.2.10

### Patch Changes

- [#67238](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67238)
  [`40533849b2ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40533849b2ec) -
  [ED-21835] Change EditorAPI type to always union with undefined

## 0.2.9

### Patch Changes

- [#65802](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65802)
  [`438ead060875`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/438ead060875) -
  Ensure all editor plugins are marked as singletons

## 0.2.8

### Patch Changes

- Updated dependencies

## 0.2.7

### Patch Changes

- [#61923](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61923)
  [`04e38cfe9e90`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/04e38cfe9e90) -
  Remove legacy theming logic from all Editor plugin packages. Theming is still available via the
  @atlaskit/tokens package.

## 0.2.6

### Patch Changes

- Updated dependencies

## 0.2.5

### Patch Changes

- Updated dependencies

## 0.2.4

### Patch Changes

- Updated dependencies

## 0.2.3

### Patch Changes

- [#43164](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43164)
  [`3aeedf55e29`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3aeedf55e29) -
  [ED-20068] Move editSelectedExtension to ExtensionPluginActions

## 0.2.2

### Patch Changes

- Updated dependencies

## 0.2.1

### Patch Changes

- Updated dependencies

## 0.2.0

### Minor Changes

- [#41143](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41143)
  [`7d6dfe2befa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d6dfe2befa) -
  [ED-20003] Replace TyepAhead API for Editor Plugin Injection API

### Patch Changes

- Updated dependencies

## 0.1.2

### Patch Changes

- [#39425](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39425)
  [`4c27d14af2e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c27d14af2e) -
  [ED-19408] Fix issue where FocusTrap returnFocus was causing the cursor to end up at the beginning
  of the document when inserting elements using the element browser modal.
- Updated dependencies

## 0.1.1

### Patch Changes

- Updated dependencies
