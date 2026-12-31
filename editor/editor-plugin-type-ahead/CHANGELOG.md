# @atlaskit/editor-plugin-type-ahead

## 43.0.0

### Patch Changes

- [`9d61fcc1f3df7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d61fcc1f3df7) -
  Keep the shipped Editor agent mention insertion, paste, typeahead, and profile card behavior
  enabled.
- Updated dependencies

## 42.0.4

### Patch Changes

- Updated dependencies

## 42.0.3

### Patch Changes

- [`20e9fee412c0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20e9fee412c0a) -
  Keep editor mention email search and its picker layout enabled permanently after rollout.
- Updated dependencies

## 42.0.2

### Patch Changes

- Updated dependencies

## 42.0.1

### Patch Changes

- [`d3ac79e47e23f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3ac79e47e23f) -
  When `platform_editor_jira_agent_mentions_typeahead` is enabled, show exact names first in Jira
  mention searches. Apply section limits after ranking and count only visible results in analytics.
  Restore the People and Agents headings when users backspace to a bare `@`.

## 42.0.0

### Patch Changes

- Updated dependencies

## 41.0.4

### Patch Changes

- [`acb75ff165024`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acb75ff165024) -
  Clean up the `platform_editor_slash_command_analytics` feature gate. Slash command and quick
  insert menu analytics now always fire.
- Updated dependencies

## 41.0.3

### Patch Changes

- [`0b0b232fe8c08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b0b232fe8c08) -
  In the `platform_editor_mention_picker_responsiveness` experiment, Space now continues the mention
  search regardless of the number of matches. While a new search runs, the picker disables the
  previous results. After a short delay, the results fade and a loading bar appears above them. The
  loading bar also stays while some mention rows, such as agents, are still loading. The rows that
  have loaded stay selectable.
- Updated dependencies

## 41.0.2

### Patch Changes

- Updated dependencies

## 41.0.1

### Patch Changes

- [`3851bf618f17b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3851bf618f17b) -
  Retain the launched block-control quick insert optimization, including single-transaction cursor
  preparation and stable typeahead popup scheduling, and remove the completed experiment checks.

## 41.0.0

### Patch Changes

- Updated dependencies

## 40.0.5

### Patch Changes

- [`b73f7bd4d5a12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b73f7bd4d5a12) -
  Under `platform_editor_table_inp`, let the Insert elements dialog take focus directly when View
  more is selected from the slash menu.
- [`c924f904509f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c924f904509f1) -
  Reduce the gap between mention results from 8 px to 2 px for the mention picker spacing experiment
  when email search is enabled.
- Updated dependencies

## 40.0.4

### Patch Changes

- Updated dependencies

## 40.0.3

### Patch Changes

- [`5d5be4aae43e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d5be4aae43e9) -
  Keep the caret beside `/` or `@` in centred and right-aligned paragraphs when the
  `platform_editor_slash_command_placeholder` or `platform_editor_mention_typeahead_placeholder`
  experiment shows an inline preview.
- Updated dependencies

## 40.0.2

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 40.0.1

### Patch Changes

- [`8b2176d49d357`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b2176d49d357) -
  Define the typeahead row props without importing the virtualizer types.

## 40.0.0

### Patch Changes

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

- [`0cf03dc992e3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cf03dc992e3c) -
  The `platform_editor_slash_command_placeholder` experiment adds an inline hint and command preview
  to the menu provided by `platform_editor_slash_command`. The search field uses the same background
  as mentions and resizes to fit the typed query. If the highlighted command disappears, the hint
  returns until the user navigates again. In tables, the preview fits the available space on the
  current line for left-, centre-, and right-aligned text.
- Updated dependencies

## 39.3.3

### Patch Changes

- Updated dependencies

## 39.3.2

### Patch Changes

- [`c8f97c48e4200`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8f97c48e4200) -
  Keep mention hover previews on one line in narrow table cells, behind
  platform_editor_mention_typeahead_placeholder.
- Updated dependencies

## 39.3.1

### Patch Changes

- [`30432533cf399`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30432533cf399) -
  Behind the `platform_editor_quick_insert_inp` experiment, measure quick insert and type-ahead rows
  without writing `height: auto` to each row first, so opening the menu forces one layout instead of
  one per row.
- Updated dependencies

## 39.3.0

### Minor Changes

- [`7cfcc7796bd5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cfcc7796bd5b) -
  Add a shouldFocus option to the type-ahead close action so callers can close the menu without
  focusing the editor.

## 39.2.0

### Minor Changes

- [`acc7ce516e67e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acc7ce516e67e) -
  Typeahead items can provide `panel` metadata to keep the query editable while a panel is open.
  Handlers can use `onItemPanelOpen` to observe when it opens. In the
  `inline_invite_from_mentions_v2` experiment, mention providers can supply `InlineInvitePanel` so
  people can edit the recipient before sending an invite and see the result anchored to the mention.

### Patch Changes

- Updated dependencies

## 39.1.2

### Patch Changes

- Updated dependencies

## 39.1.1

### Patch Changes

- Updated dependencies

## 39.1.0

### Minor Changes

- [`3d33632215e7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d33632215e7e) -
  Behind the `platform_editor_mention_picker_responsiveness` experiment, the mention typeahead opens
  with skeleton rows as soon as `@` is typed, announces "Loading suggestions" instead of "no
  results" while it waits, and ignores late responses for an older query. When Enter is pressed on a
  typed query before its results arrive, the typeahead now waits and inserts the top result for that
  query instead of a row from the previous list. It cancels that deferred insert after 2 seconds, or
  when the picker closes or the request ends without results. When results for a new query arrive,
  the highlight clears, as when the picker opens, so Enter picks the top row; when the list for the
  same query updates, the highlighted item stays highlighted. Rows for an older query fade after a
  short delay while the new query loads. A space after the query waits for that query's results
  before it inserts the only match or turns the query back into text. Adds an optional `isLoading`
  field to the type-ahead shared state.

## 39.0.5

### Patch Changes

- Updated dependencies

## 39.0.4

### Patch Changes

- [`f0e2b2c2a118b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0e2b2c2a118b) -
  Add a Compiled (build-time styles) version of the type-ahead virtualized list styles behind the
  `platform_editor_quick_insert_inp` experiment, so opening the `/` menu no longer inserts runtime
  emotion style rules.

## 39.0.3

### Patch Changes

- [`4c667b34f1796`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c667b34f1796) -
  Add Compiled (build-time styles) versions of the type-ahead list item styles behind the
  `platform_editor_quick_insert_inp` experiment, so opening the `/` menu no longer inserts runtime
  emotion style rules.
- Updated dependencies

## 39.0.2

### Patch Changes

- [`fe5e1c442b505`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe5e1c442b505) -
  Let typeahead handlers opt into progressive updates per query. In the
  inline_invite_from_mentions_v2 variation, render mention suggestions before adding the resolved
  invite option and open the revamped popup when that option is selected. Omit the invite option
  when a mentionable person has the same resolved email address. Use a fixed 320 px invite popup to
  match the mention picker. Mount the popup when the provider supplies both the popup and
  invite-option resolver. Record the selected invite destination in the existing typeahead event.
  Let the provider choose the conventional row at the first eligible invite opportunity, without
  waiting for an inline lookup. Remove temporary mention chips when the invite popup is dismissed.
  Reuse the conventional invite decision for streamed results and preserve Space dismissal on stale
  invite rows. Fall back to the conventional invite row when the provider lookup fails. Keep the
  invite confirmation attached to the resolved mention and remove pending chips during popup
  teardown.
- Updated dependencies

## 39.0.1

### Patch Changes

- Updated dependencies

## 39.0.0

### Patch Changes

- [`99ff49a08ce13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99ff49a08ce13) -
  Add an opt-in Popup entrypoint and use it for Editor typeahead behind `platform-dst-top-layer` so
  suggestions remain interactive inside dialogs.
- [`933c72feac456`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/933c72feac456) -
  Remove the shipped platform_editor_agent_mentions_drop_one_fixes feature gate and retain the
  enabled behavior.
- Updated dependencies

## 38.0.6

### Patch Changes

- [`61386c1ced9e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61386c1ced9e3) -
  Adds a mention-shaped inline query with a Search placeholder and active mention preview behind the
  platform_editor_mention_typeahead_placeholder experiment's isEnabled parameter. Keeps the
  placeholder aligned when undo reopens a mention query and its text is cleared. Uses consistent
  spacing after @ for Search, name previews, and typed queries. Keeps mention search suggestions in
  sync after both rich and plain text pastes without keyboard input. Keeps Search visibility in sync
  when queries are restored, and limits experiment exposure to mention menus.

  Exposes the existing primitive mention pill through `@atlaskit/mention/primitive-mention`, with an
  `isInteractive` prop that defaults to `true`. Set it to `false` for a passive presentation without
  hover or pressed styles, such as editable mention queries:

  ```tsx
  import PrimitiveMention from '@atlaskit/mention/primitive-mention';
  import { MentionType } from '@atlaskit/mention/types';

  <PrimitiveMention mentionType={MentionType.DEFAULT} isInteractive={false}>
  	@query
  </PrimitiveMention>;
  ```

  Memoizes mention query options and shares disabled-item checks between mention previews and
  insertion.

- Updated dependencies

## 38.0.5

### Patch Changes

- Updated dependencies

## 38.0.4

### Patch Changes

- [`a6e3e27636d78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6e3e27636d78) -
  Add Compiled (build-time styles) versions of the type-ahead query input, popup content and "more
  options" wrappers behind the `platform_editor_quick_insert_inp` experiment, so opening the `/`
  menu no longer inserts runtime emotion style rules.

## 38.0.3

### Patch Changes

- Updated dependencies

## 38.0.2

### Patch Changes

- [`8a1ff2663527f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a1ff2663527f) -
  Adds a mention-shaped inline query with a Search placeholder and active mention preview behind the
  platform_editor_mention_typeahead_placeholder experiment's isEnabled parameter. Keeps the
  placeholder aligned when undo reopens a mention query and its text is cleared. Uses consistent
  spacing after @ for Search, name previews, and typed queries. Keeps Search visibility in sync when
  queries are restored, and limits experiment exposure to mention menus.

  Exposes the existing primitive mention pill through `@atlaskit/mention/primitive-mention`, with an
  `isInteractive` prop that defaults to `true`. Set it to `false` for a passive presentation without
  hover or pressed styles, such as editable mention queries:

  ```tsx
  import PrimitiveMention from '@atlaskit/mention/primitive-mention';
  import { MentionType } from '@atlaskit/mention/types';

  <PrimitiveMention mentionType={MentionType.DEFAULT} isInteractive={false}>
  	@query
  </PrimitiveMention>;
  ```

  Memoizes mention query options and shares disabled-item checks between mention previews and
  insertion.

- Updated dependencies

## 38.0.1

### Patch Changes

- Updated dependencies

## 38.0.0

### Patch Changes

- [`c1eafd6148696`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1eafd6148696) -
  Keep the caret after the restored trigger and query when a typeahead menu loses focus. This fix is
  controlled by the `platform_editor_typeahead_caret_on_dismiss` experiment.
- Updated dependencies

## 37.0.3

### Patch Changes

- Updated dependencies

## 37.0.2

### Patch Changes

- Updated dependencies

## 37.0.1

### Patch Changes

- Updated dependencies

## 37.0.0

### Patch Changes

- Updated dependencies

## 36.0.4

### Patch Changes

- Updated dependencies

## 36.0.3

### Patch Changes

- Updated dependencies

## 36.0.2

### Patch Changes

- Updated dependencies

## 36.0.1

### Patch Changes

- Updated dependencies

## 36.0.0

### Patch Changes

- Updated dependencies

## 35.0.14

### Patch Changes

- Updated dependencies

## 35.0.13

### Patch Changes

- Updated dependencies

## 35.0.12

### Patch Changes

- Updated dependencies

## 35.0.11

### Patch Changes

- [`65d35125d7b84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65d35125d7b84) -
  Clean up the `display_skill_lozenge_in_editor` experiment. Skill quick-insert items now always
  show the skill lozenge.
- Updated dependencies

## 35.0.10

### Patch Changes

- Updated dependencies

## 35.0.9

### Patch Changes

- Updated dependencies

## 35.0.8

### Patch Changes

- Updated dependencies

## 35.0.7

### Patch Changes

- Updated dependencies

## 35.0.6

### Patch Changes

- Updated dependencies

## 35.0.5

### Patch Changes

- Updated dependencies

## 35.0.4

### Patch Changes

- Updated dependencies

## 35.0.3

### Patch Changes

- [`d6620f53550fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6620f53550fd) -
  Keep the metrics active session paused while the element browser modal is open, behind
  `platform_editor_fix_slash_menu_ease_of_use_metrics`
- Updated dependencies

## 35.0.2

### Patch Changes

- Updated dependencies

## 35.0.1

### Patch Changes

- Updated dependencies

## 35.0.0

### Patch Changes

- [`1103942af9dfc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1103942af9dfc) -
  Restore slash command analytics parity behind `platform_editor_slash_command_analytics`.
  `@atlaskit/editor-plugin-type-ahead`: the inline `/` menu fires `typeAhead closed` on insert and
  "View more", `typeAhead rendered`, and `typeAheadItem viewed` when the user highlights an item;
  the legacy menu also sends the type-ahead id in `rendered` and `viewed`.
  `@atlaskit/editor-plugin-insert-block`: the toolbar `+` menu fires `elementBrowser opened` and
  `closed` with `mode: 'inline'`.
- Updated dependencies

## 34.0.6

### Patch Changes

- Updated dependencies

## 34.0.5

### Patch Changes

- Updated dependencies

## 34.0.4

### Patch Changes

- Updated dependencies

## 34.0.3

### Patch Changes

- Updated dependencies

## 34.0.2

### Patch Changes

- Updated dependencies

## 34.0.1

### Patch Changes

- Updated dependencies

## 34.0.0

### Patch Changes

- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.1.0

### Minor Changes

- [`c13b574ab38d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13b574ab38d2) -
  Declare the workspace dependencies used by package source and emitted types so isolated
  installations can resolve them.

### Patch Changes

- [`58e5092700759`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58e5092700759) -
  Remove the `control` branches of experiment `platform_editor_controls`; the editor controls
  (`variant1`) experience is now permanent.
- Updated dependencies

## 32.0.1

### Patch Changes

- [`9181780380b3a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9181780380b3a) -
  Remove INSM instrumentation and the `@atlaskit/insm` dependency
- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.26

### Patch Changes

- Updated dependencies

## 31.0.25

### Patch Changes

- Updated dependencies

## 31.0.24

### Patch Changes

- [`aea0ca65a6eac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aea0ca65a6eac) -
  Use selected border tokens for custom editor typeahead options, including focused mentions, behind
  platform-dst-tokens-finesse.
- Updated dependencies

## 31.0.23

### Patch Changes

- Updated dependencies

## 31.0.22

### Patch Changes

- [`661398ba8e576`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/661398ba8e576) -
  Remove the platform_editor_a11y_quick_insert_aria_current feature gate and make its enabled
  behaviour the default. Quick insert and typeahead options no longer set aria-current; selection is
  conveyed by aria-selected only.

## 31.0.21

### Patch Changes

- Updated dependencies

## 31.0.20

### Patch Changes

- Updated dependencies

## 31.0.19

### Patch Changes

- Updated dependencies

## 31.0.18

### Patch Changes

- Updated dependencies

## 31.0.17

### Patch Changes

- [`1935babc0509d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1935babc0509d) -
  Improve editor interaction performance behind `platform_editor_block_control_inp`. Quick Insert
  now reuses an unformatted empty paragraph that already immediately follows the target block
  instead of inserting a new one, and the typeahead popup reuses a single memoized layout scheduler.
  Paths that keep the cursor inside the target block, such as cell selections and text selections,
  are unchanged.
- Updated dependencies

## 31.0.16

### Patch Changes

- Updated dependencies

## 31.0.15

### Patch Changes

- Updated dependencies

## 31.0.14

### Patch Changes

- Updated dependencies

## 31.0.13

### Patch Changes

- Updated dependencies

## 31.0.12

### Patch Changes

- [`3382e70050534`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3382e70050534) -
  Clean up feature gate `platform_editor_mention_typeahead_profilecard`
- Updated dependencies

## 31.0.11

### Patch Changes

- Updated dependencies

## 31.0.10

### Patch Changes

- Updated dependencies

## 31.0.9

### Patch Changes

- Updated dependencies

## 31.0.8

### Patch Changes

- Updated dependencies

## 31.0.7

### Patch Changes

- [`827a297d8c605`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/827a297d8c605) -
  Delete unreachable source files
- Updated dependencies

## 31.0.6

### Patch Changes

- Updated dependencies

## 31.0.5

### Patch Changes

- Updated dependencies

## 31.0.4

### Patch Changes

- [`69008f6bdcb98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69008f6bdcb98) -
  Adjust all mention picker rows and emoji results to use 6px vertical padding, 8px between rows,
  and 2px between primary and secondary text behind platform_editor_mentions_email_search.

  Center the avatar and text within the 50px selection row and reserve the 8px gap outside the
  selection and focus backgrounds.

  Share the presentational picker row between mentions and emoji through
  `@atlaskit/user-picker/picker-item-content`.

  Apply the same gated preview spacing to the emoji picker footer, and use 12px horizontal padding
  and avatar-to-text spacing for both mentions and emoji.

  Consolidate byline formatting within the email-search layout, keeping the original byline
  components in the legacy path and subtext presentation internal to each layout.

- Updated dependencies

## 31.0.3

### Patch Changes

- [`7efec208f3bb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7efec208f3bb4) -
  Remove unused runtime dependencies
- Updated dependencies

## 31.0.2

### Patch Changes

- Updated dependencies

## 31.0.1

### Patch Changes

- Updated dependencies

## 31.0.0

### Patch Changes

- [`7e91f3141329d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e91f3141329d) -
  Decouple Quick Insert menu rendering and interaction from typeahead under the existing
  `platform_editor_slash_command` experiment.
- Updated dependencies

## 30.0.5

### Patch Changes

- Updated dependencies

## 30.0.4

### Patch Changes

- Updated dependencies

## 30.0.3

### Patch Changes

- [`1cc2a27e90935`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cc2a27e90935) -
  Remove the platform_editor_typeahead_early_focus experiment and retain the enabled Test cohort,
  focusing typeahead queries as soon as they are attached.
- Updated dependencies

## 30.0.2

### Patch Changes

- Updated dependencies

## 30.0.1

### Patch Changes

- Updated dependencies

## 30.0.0

### Patch Changes

- Updated dependencies

## 29.0.2

### Patch Changes

- [`31dd8d40ffba2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31dd8d40ffba2) -
  Cleanup `experiment` `cc-markdown-mode`. Markdown mode is unshipped: the markdown schema rebuild,
  source-view toolbar bridge, and markdown-mode layout paths are removed.
- Updated dependencies

## 29.0.1

### Patch Changes

- Updated dependencies

## 29.0.0

### Patch Changes

- Updated dependencies

## 28.0.6

### Patch Changes

- [`f93da47c0d069`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f93da47c0d069) -
  Add shared illustrated empty states and search outcome analytics for registered slash, Plus and
  Element Browser searches under platform_editor_slash_command. Refresh resolved registrations on
  search edits and retain eligible Ask Rovo and host Marketplace recovery. Remove duplicate top
  spacing in the Plus menu and show its previews only for directly hovered or keyboard-selected
  items. Subscribe all three registered entry points to live registry updates and rebuild their
  models on search changes, keeping selection and category state valid as items arrive or disappear.
  Omit the Plus footer divider when only the generic empty state is shown.
- Updated dependencies

## 28.0.5

### Patch Changes

- Updated dependencies

## 28.0.4

### Patch Changes

- Updated dependencies

## 28.0.3

### Patch Changes

- Updated dependencies

## 28.0.2

### Patch Changes

- [`62ee40fadb62f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62ee40fadb62f) -
  Update registered slash command and toolbar Insert menu spacing to match design: View more footer
  has no extra padding, and row and footer height constants match the 44px items (behind
  platform_editor_slash_command).
- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

### Patch Changes

- [`317175303ec6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/317175303ec6a) -
  Build the registered quick-insert menu model with `getQuickInsertMenuModel` from
  `@atlaskit/editor-common`.
- Updated dependencies

## 27.0.9

### Patch Changes

- Updated dependencies

## 27.0.8

### Patch Changes

- [`b9d888e2cb530`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9d888e2cb530) -
  Remove aria-current from selected typeahead options, behind the
  `platform_editor_a11y_quick_insert_aria_current` feature gate
- Updated dependencies

## 27.0.7

### Patch Changes

- Updated dependencies

## 27.0.6

### Patch Changes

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

- Updated dependencies

## 27.0.1

### Patch Changes

- Updated dependencies

## 27.0.0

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

- [`5351e01090c9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5351e01090c9c) -
  Show the five strongest matches first, then remaining matches in category order without category
  titles, in slash-command and toolbar insert search. Share the row projection across rendering and
  keyboard selection under the platform_editor_slash_command experiment.
- Updated dependencies

## 26.0.0

### Patch Changes

- [`1cb97ba88fb58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cb97ba88fb58) -
  Clean up experiment `platform_editor_insert_menu_ai` (keep control).

  Breaking changes (`@atlaskit/editor-common`): removed `getEmptyItem` from `TypeAheadHandler`, and
  removed the unused messages `typeAheadListMessages.emptySearchResultsSuggestionNew`,
  `typeAheadListMessages.emptySearchResultsSuggestionAskRovoOnly` and
  `toolbarInsertBlockMessages.askRovo`.

- Updated dependencies

## 25.0.6

### Patch Changes

- [`ec8f6864239eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec8f6864239eb) -
  Clean up experiment `platform_editor_mention_search_order`

## 25.0.5

### Patch Changes

- Updated dependencies

## 25.0.4

### Patch Changes

- Updated dependencies

## 25.0.3

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- [`395ccdc5786c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/395ccdc5786c2) -
  Clean up experiment `cc_fd_db_quick_insert_options`

## 25.0.1

### Patch Changes

- [`2f527121e0516`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f527121e0516) -
  Require deliberate pointer or keyboard activation before displaying registered slash-command
  previews under `platform_editor_slash_command`. Avoid redundant menu renders when the pointer
  moves within the active preview row.
- [`2f527121e0516`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f527121e0516) -
  Keep active slash-command previews positioned with custom popup hosts such as Whiteboards.
- Updated dependencies

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- Updated dependencies

## 24.0.1

### Patch Changes

- [`5418de25e5bdb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5418de25e5bdb) -
  Restore pointer interaction for registered slash command typeahead menus behind
  platform_editor_slash_command.

## 24.0.0

### Patch Changes

- [`2fbfb8385de67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fbfb8385de67) -
  Updates the Rovo skill tag label in the quick-insert typeahead menu to use slanted
  leading/trailing background edges, matching the inserted skill chip, with a fallback to the legacy
  rectangular background behind the `rovo_skill_tag_slanted_background_killswitch` gate.
- [`c906e2e4ceb34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c906e2e4ceb34) -
  Clean up experiment `platform_editor_wide_slash_trigger`
- Updated dependencies

## 23.0.9

### Patch Changes

- Updated dependencies

## 23.0.8

### Patch Changes

- Updated dependencies

## 23.0.7

### Patch Changes

- Updated dependencies

## 23.0.6

### Patch Changes

- Updated dependencies

## 23.0.5

### Patch Changes

- Updated dependencies

## 23.0.4

### Patch Changes

- Updated dependencies

## 23.0.3

### Patch Changes

- Updated dependencies

## 23.0.2

### Patch Changes

- Updated dependencies

## 23.0.1

### Patch Changes

- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.1.1

### Patch Changes

- [`7306003a7565b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7306003a7565b) -
  Fix modal dismissal, category spacing, measured list height, and viewport-aware menu placement
  under platform_editor_slash_command.
- Updated dependencies

## 22.1.0

### Minor Changes

- [`4c2cee2609bfd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c2cee2609bfd) -
  Render Rovo skill quick-insert items as a slash-command tag (`/slug`) in the editor, behind the
  display_skill_lozenge_in_editor experiment.

### Patch Changes

- [`4af80d911cc15`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4af80d911cc15) -
  Refresh open slash-command menus when Skills and other provider items load under
  platform_editor_slash_command.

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

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.0.7

### Patch Changes

- Updated dependencies

## 20.0.6

### Patch Changes

- Updated dependencies

## 20.0.5

### Patch Changes

- Updated dependencies

## 20.0.4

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

## 20.0.3

### Patch Changes

- Updated dependencies

## 20.0.2

### Patch Changes

- Updated dependencies

## 20.0.1

### Patch Changes

- Updated dependencies

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.1.2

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

## 19.1.1

### Patch Changes

- Updated dependencies

## 19.1.0

### Minor Changes

- [`b51cc398d7701`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b51cc398d7701) -
  Add the opt-in @mention availability predicate used by the gated Home Search mode, so Search
  preserves existing Chat mentions as inactive content while preventing new mention typeahead and
  `/mention` slash-menu insertion. The `editor-disable-feature` feature gate enables that predicate
  for Home Search.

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

- [`a6ea70b003713`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6ea70b003713) -
  Improve the slash-command menu behind `platform_editor_slash_command`: add optional light and dark
  preview image URLs, show theme-aware previews for headings, quote, and list commands, and set the
  registered menu to 320px wide and up to 480px tall while allowing short menus to hug their
  contents. Previews fall back to the light image when no dark image is supplied and are not shown
  when no URLs are supplied.
- Updated dependencies

## 19.0.7

### Patch Changes

- Updated dependencies

## 19.0.6

### Patch Changes

- Updated dependencies

## 19.0.5

### Patch Changes

- Updated dependencies

## 19.0.4

### Patch Changes

- Updated dependencies

## 19.0.3

### Patch Changes

- Updated dependencies

## 19.0.2

### Patch Changes

- Updated dependencies

## 19.0.1

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.0.10

### Patch Changes

- Updated dependencies

## 18.0.9

### Patch Changes

- [`962e8dc0188bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/962e8dc0188bf) -
  Clean up `platform_editor_offline_editing_web` with `isEnabled: true` for Confluence, keeping
  offline editing and recovery behavior enabled. Remove the retired experiment from the editor
  Statsig configuration; consumers must stop querying or overriding this experiment.
- Updated dependencies

## 18.0.8

### Patch Changes

- Updated dependencies

## 18.0.7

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

## 17.2.2

### Patch Changes

- Updated dependencies

## 17.2.1

### Patch Changes

- [`e29faa16e0c66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e29faa16e0c66) -
  Migrate selected editor experiment reads and tooling from tmp-editor-statsig to
  platform-feature-experiments, including static CSS, floating ToC, insert-menu AI, table overflow
  shadows, and collapsible headings.
- Updated dependencies

## 17.2.0

### Minor Changes

- [`c263d4de33054`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c263d4de33054) -
  Render retryable agent mention load errors in the typeahead menu behind
  `platform_editor_agent_mentions_rovo_query_timeout`.

### Patch Changes

- Updated dependencies

## 17.1.11

### Patch Changes

- Updated dependencies

## 17.1.10

### Patch Changes

- Updated dependencies

## 17.1.9

### Patch Changes

- [`f4992ab3be7d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4992ab3be7d5) -
  Focus attached typeahead queries before the next animation frame behind the
  `platform_editor_typeahead_early_focus` experiment.
- Updated dependencies

## 17.1.8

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

## 17.1.7

### Patch Changes

- Updated dependencies

## 17.1.6

### Patch Changes

- Updated dependencies

## 17.1.5

### Patch Changes

- Updated dependencies

## 17.1.4

### Patch Changes

- [`4cc06eff6f3d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cc06eff6f3d1) -
  [ux] Behind platform_editor_mention_search_order, allow mention item subscription when sectioning
  is enabled and keep loading rows non-interactive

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

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 17.0.10

### Patch Changes

- Updated dependencies

## 17.0.9

### Patch Changes

- Updated dependencies

## 17.0.8

### Patch Changes

- Updated dependencies

## 17.0.7

### Patch Changes

- Updated dependencies

## 17.0.6

### Patch Changes

- [`c5ff0c329170a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5ff0c329170a) -
  Add a dedicated createSurfaceContext entrypoint and use it in editor runtime packages.
- Updated dependencies

## 17.0.5

### Patch Changes

- Updated dependencies

## 17.0.4

### Patch Changes

- Updated dependencies

## 17.0.3

### Patch Changes

- Updated dependencies

## 17.0.2

### Patch Changes

- Updated dependencies

## 17.0.1

### Patch Changes

- Updated dependencies

## 17.0.0

### Patch Changes

- [`b15691abab5dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b15691abab5dc) -
  Clean up feature gate `platform_editor_quick_insert_placeholder`
- [`82fd62dcd2841`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82fd62dcd2841) -
  Add the experiment-gated registry-native Element Browser treatment for
  `platform_editor_slash_command`.

  `QuickInsertProvider` values must now provide a `surface` of either `typeahead` or
  `element-browser`.

  Prepare surface-specific Quick Insert item renderers for the `platform_editor_slash_command`
  experiment.

  Fix the registry Element Browser opening from View more and localize its accessibility labels.

- Updated dependencies

## 16.1.16

### Patch Changes

- Updated dependencies

## 16.1.15

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 16.1.14

### Patch Changes

- Updated dependencies

## 16.1.13

### Patch Changes

- Updated dependencies

## 16.1.12

### Patch Changes

- [`edcef04b6350e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edcef04b6350e) -
  Add the Quick Insert recommendation resolver API and typed surface context support for the gated
  `platform_editor_slash_command` Recommended menu. TypeAhead uses immutable surface context for
  visibility and React context for registered Quick Insert rendering, while Quick Insert keeps one
  recommendation snapshot per menu open. Fix Quick Insert declaration generation.
- Updated dependencies

## 16.1.11

### Patch Changes

- Updated dependencies

## 16.1.10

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

- Updated dependencies

## 16.1.4

### Patch Changes

- Updated dependencies

## 16.1.3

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

## 16.1.2

### Patch Changes

- Updated dependencies

## 16.1.1

### Patch Changes

- Updated dependencies

## 16.1.0

### Minor Changes

- [`6997a74055219`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6997a74055219) -
  Add profile card on hover in the mentions typeahead for agent mentions

### Patch Changes

- Updated dependencies

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.1.3

### Patch Changes

- Updated dependencies

## 15.1.2

### Patch Changes

- Updated dependencies

## 15.1.1

### Patch Changes

- [`3a4c286fdb8c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a4c286fdb8c1) -
  Add registry-backed Quick Insert search matching under the existing
  `platform_editor_slash_command` experiment. Make native, provider, and extension registered Quick
  Insert items searchable.
- Updated dependencies

## 15.1.0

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

- Updated dependencies

## 14.0.5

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

- [`7087f393ec725`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7087f393ec725) -
  Add the categorized registered Quick Insert browse experience with representative native elements
- Updated dependencies

## 14.0.1

### Patch Changes

- Updated dependencies

## 14.0.0

### Patch Changes

- Updated dependencies

## 13.2.3

### Patch Changes

- Updated dependencies

## 13.2.2

### Patch Changes

- [`4bc741a70d678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bc741a70d678) -
  Add the first registry-backed Quick Insert slice with Table
- Updated dependencies

## 13.2.1

### Patch Changes

- Updated dependencies

## 13.2.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 13.1.1

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`eb6534b29cb7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb6534b29cb7a) -
  [ux] Fix alignment of NameSectionStyle with AvatarStyle and Add spacing between mention typeahead
  sections

### Patch Changes

- Updated dependencies

## 13.0.16

### Patch Changes

- Updated dependencies

## 13.0.15

### Patch Changes

- Updated dependencies

## 13.0.14

### Patch Changes

- Updated dependencies

## 13.0.13

### Patch Changes

- Updated dependencies

## 13.0.12

### Patch Changes

- Updated dependencies

## 13.0.11

### Patch Changes

- Updated dependencies

## 13.0.10

### Patch Changes

- Updated dependencies

## 13.0.9

### Patch Changes

- Updated dependencies

## 13.0.8

### Patch Changes

- Updated dependencies

## 13.0.7

### Patch Changes

- Updated dependencies

## 13.0.6

### Patch Changes

- Updated dependencies

## 13.0.5

### Patch Changes

- Updated dependencies

## 13.0.4

### Patch Changes

- Updated dependencies

## 13.0.3

### Patch Changes

- Updated dependencies

## 13.0.2

### Patch Changes

- [`f8280f6b24eec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8280f6b24eec) -
  Allow editor surfaces to control agent mention picker sectioning independently.

## 13.0.1

### Patch Changes

- [`0e797fd81675f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e797fd81675f) -
  Cleaning up interactivity monitoring experiment
- Updated dependencies

## 13.0.0

### Major Changes

- [`f62c983c6394a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f62c983c6394a) -
  Replace platform_editor_typeahead_empty_query_fix with platform_editor_agent_mentions

### Patch Changes

- Updated dependencies

## 12.1.14

### Patch Changes

- Updated dependencies

## 12.1.13

### Patch Changes

- Updated dependencies

## 12.1.12

### Patch Changes

- [`c2986ab2c7a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2986ab2c7a01) -
  Cleans up prefer static regex violations and enables e18e rule
- Updated dependencies

## 12.1.11

### Patch Changes

- Updated dependencies

## 12.1.10

### Patch Changes

- Updated dependencies

## 12.1.9

### Patch Changes

- Updated dependencies

## 12.1.8

### Patch Changes

- Updated dependencies

## 12.1.7

### Patch Changes

- Updated dependencies

## 12.1.6

### Patch Changes

- Updated dependencies

## 12.1.5

### Patch Changes

- [`334e0e991c129`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/334e0e991c129) -
  Restore mention typeahead section titles after clearing the query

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

- [`dbf22f118dd9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbf22f118dd9e) -
  Rewrite Rovo Chat @-mention provider on a single Relay-native RovoChatMentionResource that fires
  people + agents in parallel via Promise. People render as soon as URS resolves and agents pop in
  below when ready. New aliased agentStudio_getAgents query consolidates 3 prefetch round trips into
  1, drops over-fetched fields, and uses real abort plumbing. Adds opt-in subscribeToItemsUpdates
  multi-emit contract to the editor mention typeahead so progressive emissions are no longer dropped
  after the first frame.

### Patch Changes

- Updated dependencies

## 12.0.7

### Patch Changes

- [`cf7797df5ff1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf7797df5ff1e) -
  [ux] Add a Labs lozenge to the agent mention typeahead section.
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

### Minor Changes

- [`78adaba64ee33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78adaba64ee33) -
  Add opt-in section title display controls for typeahead sections

### Patch Changes

- Updated dependencies

## 11.3.6

### Patch Changes

- Updated dependencies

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

- Updated dependencies

## 11.3.1

### Patch Changes

- Updated dependencies

## 11.3.0

### Minor Changes

- [`443921a488044`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/443921a488044) -
  Cleaned up stale feature gate `platform_editor_controls_patch_analytics_3`. Removed gated
  analytics code paths and kept the enabled path.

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

- [`31c4f99dfaafa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31c4f99dfaafa) -
  fix(editor): fix wide slash trigger opening menu for ASCII '/' on macOS IME

### Patch Changes

- Updated dependencies

## 11.1.5

### Patch Changes

- Updated dependencies

## 11.1.4

### Patch Changes

- [`2b3602c6e9f97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b3602c6e9f97) -
  Clean up feature flag 'platform_safari_cursor_typeahead_fix'
- [`458baedee68e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/458baedee68e8) -
  [ux] Set Border radius px to 8px to align with figma designs
- Updated dependencies

## 11.1.3

### Patch Changes

- Updated dependencies

## 11.1.2

### Patch Changes

- [`4c2645b77929d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c2645b77929d) -
  [ux] EDITOR-7346 add ai and diff plugin support for panel_c1
- Updated dependencies

## 11.1.1

### Patch Changes

- Updated dependencies

## 11.1.0

### Minor Changes

- [`3bb54917f1df6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bb54917f1df6) -
  Add a gated API for updating mention typeahead section metadata.

### Patch Changes

- Updated dependencies

## 11.0.1

### Patch Changes

- Updated dependencies

## 11.0.0

### Patch Changes

- Updated dependencies

## 10.3.4

### Patch Changes

- Updated dependencies

## 10.3.3

### Patch Changes

- Updated dependencies

## 10.3.2

### Patch Changes

- Updated dependencies

## 10.3.1

### Patch Changes

- [`cf6977530a136`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf6977530a136) -
  Support fullwidth slash ／ (U+FF0F) as a quick insert trigger for Japanese/CJK keyboard users.
  Japanese keyboards produce the fullwidth slash when pressing the / key, which previously did not
  open the quick insert menu. The fix adds a `customRegex` to the quick-insert typeahead handler
  that matches both ASCII slash `/` and fullwidth slash `／`, and extends the trigger cleanup logic
  in `openTypeAheadAtCursor` to handle `customRegex` alternatives.
- [`cf6977530a136`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf6977530a136) -
  Add ./commands entry point exposing openTypeAheadAtCursor for test consumption
- Updated dependencies

## 10.3.0

### Minor Changes

- [`beab4fffee103`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beab4fffee103) -
  EDITOR-7318: Add type-ahead sections support with getSections handler API.

  Adds `TypeAheadSection` and `TypeAheadSectionUpdate` types and an optional `getSections()` method
  to `TypeAheadHandler` in `editor-common`. Implements section grouping in
  `editor-plugin-type-ahead` via `buildSectionedResult`. Adds People/Agents section split to
  `editor-plugin-mentions`.

  Removes the `updateSection` action and associated `sectionOverrides`/`sectionsRefreshKey`
  pm-plugin state — section definitions are now derived directly from `getSections()` at load time
  rather than being mutated at runtime.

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

- [`ad45394a4fed6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad45394a4fed6) -
  [ux] EDITOR-7171 add panel plugin support for new panel_c1 node variant which can have tables
  nested inside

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

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 10.0.19

### Patch Changes

- Updated dependencies

## 10.0.18

### Patch Changes

- Updated dependencies

## 10.0.17

### Patch Changes

- [`858c695a0a315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/858c695a0a315) -
  [EDITOR-6718] Show "Ask Rovo" action in the type-ahead empty search state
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

- [`e6835136c4227`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6835136c4227) -
  [FFCLEANUP-98435] remove stale experiment `platform_editor_a11y_typeahead_tab_keypress`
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

## 8.2.6

### Patch Changes

- [`73b2fc243f544`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73b2fc243f544) -
  Cleaning up getBrowserInfo which was behind experiment platform_editor_hydratable_ui and is now
  rolled out
- Updated dependencies

## 8.2.5

### Patch Changes

- Updated dependencies

## 8.2.4

### Patch Changes

- Updated dependencies

## 8.2.3

### Patch Changes

- Updated dependencies

## 8.2.2

### Patch Changes

- [`9ff7d1c1aa288`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ff7d1c1aa288) -
  Update README.md and 0-intro.tsx
- Updated dependencies

## 8.2.1

### Patch Changes

- Updated dependencies

## 8.2.0

### Minor Changes

- [`aafeeed5d38f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aafeeed5d38f9) -
  [ux] add beta lozenge to admin skills in editor popup menu

### Patch Changes

- Updated dependencies

## 8.1.3

### Patch Changes

- Updated dependencies

## 8.1.2

### Patch Changes

- Updated dependencies

## 8.1.1

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`79d61c73ffcaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79d61c73ffcaa) -
  Add expsoure for add CWR to quick insert menu experiment.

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

- Updated dependencies

## 8.0.15

### Patch Changes

- Updated dependencies

## 8.0.14

### Patch Changes

- [`86fd5ef0f1d07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/86fd5ef0f1d07) -
  Mechanical type-import autofix for text formatting editor plugins.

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

- [`1f132a3204f7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f132a3204f7b) -
  Fix Safari cursor jumping to start when hovering over typeahead menu items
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

## 7.0.29

### Patch Changes

- Updated dependencies

## 7.0.28

### Patch Changes

- Updated dependencies

## 7.0.27

### Patch Changes

- Updated dependencies

## 7.0.26

### Patch Changes

- Updated dependencies

## 7.0.25

### Patch Changes

- Updated dependencies

## 7.0.24

### Patch Changes

- [`3a649003f9b55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a649003f9b55) -
  [ux] [A11Y-22843] handle Tab and Shift+Tab keypress inside typeahead list
- Updated dependencies

## 7.0.23

### Patch Changes

- Updated dependencies

## 7.0.22

### Patch Changes

- Updated dependencies

## 7.0.21

### Patch Changes

- Updated dependencies

## 7.0.20

### Patch Changes

- Updated dependencies

## 7.0.19

### Patch Changes

- Updated dependencies

## 7.0.18

### Patch Changes

- Updated dependencies

## 7.0.17

### Patch Changes

- Updated dependencies

## 7.0.16

### Patch Changes

- Updated dependencies

## 7.0.15

### Patch Changes

- Updated dependencies

## 7.0.14

### Patch Changes

- Updated dependencies

## 7.0.13

### Patch Changes

- [`7ba3979b92b42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ba3979b92b42) -
  Remove platform_synced_block_dogfooding feature gate
- Updated dependencies

## 7.0.12

### Patch Changes

- Updated dependencies

## 7.0.11

### Patch Changes

- Updated dependencies

## 7.0.10

### Patch Changes

- Updated dependencies

## 7.0.9

### Patch Changes

- Updated dependencies

## 7.0.8

### Patch Changes

- Updated dependencies

## 7.0.7

### Patch Changes

- Updated dependencies

## 7.0.6

### Patch Changes

- Updated dependencies

## 7.0.5

### Patch Changes

- Updated dependencies

## 7.0.4

### Patch Changes

- Updated dependencies

## 7.0.3

### Patch Changes

- [`11bd6ea9cb0ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11bd6ea9cb0ba) -
  [ux] Clean up platform_editor_refactor_view_more
- Updated dependencies

## 7.0.2

### Patch Changes

- [`656adaeec9d0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656adaeec9d0b) -
  [ux] EDITOR-1665 add experience tracking for create sync block
- Updated dependencies

## 7.0.1

### Patch Changes

- [`31b6da6a9ab84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31b6da6a9ab84) -
  Clean up platform_editor_fix_a11y_aria_posinset_0 experiment - Fix ARIA posinset to use 1-based
  indexing
- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.6.1

### Patch Changes

- [`a1b6e25579466`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1b6e25579466) -
  Fixes uuid import
- Updated dependencies

## 6.6.0

### Minor Changes

- [`82d57d01a0f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d57d01a0f61) -
  Distinguish between collab offline and internet offline cases for connectivity mode

### Patch Changes

- Updated dependencies

## 6.5.26

### Patch Changes

- Updated dependencies

## 6.5.25

### Patch Changes

- Updated dependencies

## 6.5.24

### Patch Changes

- Updated dependencies

## 6.5.23

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema
- Updated dependencies

## 6.5.22

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 6.5.21

### Patch Changes

- [`41a91a916c125`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41a91a916c125) -
  EDITOR-2846 Change platform_synced_block to use editorExperiment and add Jira experiment
- Updated dependencies

## 6.5.20

### Patch Changes

- Updated dependencies

## 6.5.19

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 6.5.18

### Patch Changes

- [`5f9e0f5b96e75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f9e0f5b96e75) -
  [ux] Cleans up FG platform_editor_typeahead_description_text_colour

## 6.5.17

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema
- [`42a664a17cbff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42a664a17cbff) -
  Tidy platform_editor_a11y_fix_typeahead_tabindex
- Updated dependencies

## 6.5.16

### Patch Changes

- [`f666392fdb3df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f666392fdb3df) -
  Tidy fg platform_editor_a11y_remove_input_query_on_click
- Updated dependencies

## 6.5.15

### Patch Changes

- [`c25e49b317dd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c25e49b317dd8) -
  [ED-29492] clean up references to platform_editor_paste_rich_text_bugfix
- Updated dependencies

## 6.5.14

### Patch Changes

- [`7e8c949e9c8c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e8c949e9c8c0) -
  [ux] Add new lozenge next to create synced block in toolbar and typeahead, and text updates
- [`4b5b1f0b43c2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b5b1f0b43c2f) -
  Tidy fg platform_editor_a11y_fix_aria_description
- Updated dependencies

## 6.5.13

### Patch Changes

- Updated dependencies

## 6.5.12

### Patch Changes

- [`0d661119b4293`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d661119b4293) -
  Clean up platform_editor_insertion experiment by shipping control variant. Remove modern TypeAhead
  components and experiment infrastructure while preserving all existing functionality.
- Updated dependencies

## 6.5.11

### Patch Changes

- [`069d0ff21c75e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/069d0ff21c75e) -
  Cleans up FG platform_editor_typeahead_aria_label

## 6.5.10

### Patch Changes

- [`4b461c96cc5a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b461c96cc5a0) -
  Remove fg platform_editor_legacy_content_macro_typeahead_fix
- Updated dependencies

## 6.5.9

### Patch Changes

- Updated dependencies

## 6.5.8

### Patch Changes

- [`2ab1e9998d893`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ab1e9998d893) -
  Removed tab-index on list container
- Updated dependencies

## 6.5.7

### Patch Changes

- [`fff396252899c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fff396252899c) -
  Used aria label instead of description
- Updated dependencies

## 6.5.6

### Patch Changes

- [`bcd51cc2f9737`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcd51cc2f9737) -
  EDITOR-2489: Clean up platform_editor_ai_rovo_rebrand
- Updated dependencies

## 6.5.5

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2
- Updated dependencies

## 6.5.4

### Patch Changes

- [`14bcefe1ca8ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14bcefe1ca8ed) -
  upgrade use of browser util

## 6.5.3

### Patch Changes

- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 6.5.2

### Patch Changes

- [`8159502f4e3ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8159502f4e3ed) -
  [ux] [ENGHEALTH-32547] Changes the colour of the typeahead item description text to fix a colour
  contrast a11y violation
- Updated dependencies

## 6.5.1

### Patch Changes

- [`ae2119490a207`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae2119490a207) -
  [ENGHEALTH-32516] Adds an aria-label to the React virtualized grid used in the type ahead menu
- Updated dependencies

## 6.5.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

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

- [`0ac75e0d28c72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ac75e0d28c72) -
  Migrate @atlaskit/editor-prosemirror/history to @atlaskit/prosemirror-history package

### Patch Changes

- Updated dependencies

## 6.3.0

### Minor Changes

- [`2cfe444a49320`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2cfe444a49320) -
  [https://product-fabric.atlassian.net/browse/ED-29474](ED-29474) - bump react-virtualized version
  to 9.22.6

## 6.2.0

### Minor Changes

- [`97586ad447624`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97586ad447624) -
  [ux] Add a feature gate to remove the onClick handler from type-ahead InpuQuery to fix the a11y
  violation

### Patch Changes

- Updated dependencies

## 6.1.1

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`da1a70c14ac8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da1a70c14ac8b) -
  [https://product-fabric.atlassian.net/browse/ED-27391](ED-27391) - clean up
  platform_editor_typeahead_dynamic_height_fix FG

### Patch Changes

- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.3.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

### Patch Changes

- Updated dependencies

## 5.2.3

### Patch Changes

- [`70e281e840914`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70e281e840914) -
  [EDITOR-1714] Rovo logo typeahead is too big and not sized, fixed bug
- Updated dependencies

## 5.2.2

### Patch Changes

- [`6fb79942fc3a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb79942fc3a5) -
  Internal changes to how borders are applied.
- Updated dependencies

## 5.2.1

### Patch Changes

- [`39f3b00f65aa0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39f3b00f65aa0) -
  NOISSUE: Patches emotion CSS exports in various editor packages
- Updated dependencies

## 5.2.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 5.0.2

### Patch Changes

- [`58d0470dead2e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58d0470dead2e) -
  Add insm feature tracking for typeaheadOpen
- Updated dependencies

## 5.0.1

### Patch Changes

- Updated dependencies

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.0.2

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 4.0.1

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 4.0.0

### Patch Changes

- Updated dependencies

## 3.1.14

### Patch Changes

- [`f204d18f922f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f204d18f922f0) -
  ED-29116: clean up sharedPluginStateHookMigratorFactory in type-ahead

## 3.1.13

### Patch Changes

- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema
- Updated dependencies

## 3.1.12

### Patch Changes

- Updated dependencies

## 3.1.11

### Patch Changes

- [`2a8dcec064275`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a8dcec064275) -
  [ux] [ED-28449] add a paste event listener to insert plain text when user tries to paste rich text
  into the typeahead
- Updated dependencies

## 3.1.10

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 3.1.9

### Patch Changes

- Updated dependencies

## 3.1.8

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version
- Updated dependencies

## 3.1.7

### Patch Changes

- [`20d3223b57972`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20d3223b57972) -
  Opted out of debounced portal provider
- Updated dependencies

## 3.1.6

### Patch Changes

- Updated dependencies

## 3.1.5

### Patch Changes

- Updated dependencies

## 3.1.4

### Patch Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.
- Updated dependencies

## 3.1.3

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0
- Updated dependencies

## 3.1.2

### Patch Changes

- [`f62a413f74677`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f62a413f74677) -
  ENGHEALTH-32249 A11y violation detected for rule "aria-valid-attr-value" for
  "@atlaskit/editor-core" from "Editor"
- Updated dependencies

## 3.1.1

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0
- Updated dependencies

## 3.1.0

### Minor Changes

- [#189314](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189314)
  [`22c6251496010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c6251496010) -
  Exported missing types that were already being inferred from existing exports

### Patch Changes

- Updated dependencies

## 3.0.5

### Patch Changes

- [#185723](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185723)
  [`751aeb4580469`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/751aeb4580469) -
  ED-28315 clean up fg platform_editor_controls_patch_13
- Updated dependencies

## 3.0.4

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5
- Updated dependencies

## 3.0.3

### Patch Changes

- [#183158](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183158)
  [`d6096ec5c8ad9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6096ec5c8ad9) -
  Migrate to useSharedPluginStateWithSelector
- Updated dependencies

## 3.0.2

### Patch Changes

- Updated dependencies

## 3.0.1

### Patch Changes

- [#181781](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181781)
  [`e0060cc2c2eb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0060cc2c2eb7) -
  ED-28417 Offline Editing: Update the type ahead error to clear on new requests, and make error
  more generic.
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

## 2.7.20

### Patch Changes

- [#175339](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175339)
  [`d4115e4055a0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4115e4055a0a) -
  ED-28314 Cleanup platform_editor_controls_patch_12
- Updated dependencies

## 2.7.19

### Patch Changes

- Updated dependencies

## 2.7.18

### Patch Changes

- [#172583](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172583)
  [`40f387a0c0962`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40f387a0c0962) -
  Clean up platform_editor_controls_patch_2
- Updated dependencies

## 2.7.17

### Patch Changes

- Updated dependencies

## 2.7.16

### Patch Changes

- Updated dependencies

## 2.7.15

### Patch Changes

- Updated dependencies

## 2.7.14

### Patch Changes

- [#169326](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169326)
  [`f93af5ddb6981`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f93af5ddb6981) -
  [ED-28214] Fix a bug where in quick insert, editor loses focus and query disappears after pressing
  space when there's no matching result

## 2.7.13

### Patch Changes

- Updated dependencies

## 2.7.12

### Patch Changes

- [#165113](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165113)
  [`867bcb05452bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/867bcb05452bf) -
  Cleaned up platform_editor_controls_patch_analytics and platform_editor_controls_patch_analytics_2
- Updated dependencies

## 2.7.11

### Patch Changes

- [#164625](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164625)
  [`aac10c2d4c08d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aac10c2d4c08d) -
  [ED-26900] Add a new config, getMoreOptionsButtonConfig, to TypeAheadHandler so that it can
  support adding a more option button to typeahead list
- Updated dependencies

## 2.7.10

### Patch Changes

- Updated dependencies

## 2.7.9

### Patch Changes

- Updated dependencies

## 2.7.8

### Patch Changes

- [#161707](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161707)
  [`e43a999ba12ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e43a999ba12ab) -
  [ED-28087] Fix typeahead pre-emptively selecting from menu when pressing space
- Updated dependencies

## 2.7.7

### Patch Changes

- Updated dependencies

## 2.7.6

### Patch Changes

- Updated dependencies

## 2.7.5

### Patch Changes

- [#154311](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154311)
  [`a9aff3b749e22`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9aff3b749e22) -
  [ux] EDITOR-730 Fix bug with typeaheads and legacy content extension that resulted in typeahead
  text remaining in the inserted element
- Updated dependencies

## 2.7.4

### Patch Changes

- Updated dependencies

## 2.7.3

### Patch Changes

- Updated dependencies

## 2.7.2

### Patch Changes

- [#154149](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154149)
  [`4b955e247c793`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b955e247c793) -
  [ED-27560] Migrate to useSharedPluginStateSelector for text color, toolbar lists indentation,
  type-ahead, undo-redo plugins

## 2.7.1

### Patch Changes

- [#153608](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153608)
  [`3fd5ce348dc5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3fd5ce348dc5c) -
  EDITOR-740 - cleanup FG platform_editor_update_type_ahead_locale
- Updated dependencies

## 2.7.0

### Minor Changes

- [#149096](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149096)
  [`831e11ae4484e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/831e11ae4484e) -
  ED-27855 remove duplicate typeahead invoked events

### Patch Changes

- Updated dependencies

## 2.6.4

### Patch Changes

- Updated dependencies

## 2.6.3

### Patch Changes

- Updated dependencies

## 2.6.2

### Patch Changes

- [#151451](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/151451)
  [`5d06214eacce9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d06214eacce9) -
  [ux] Bring ounline back when ViewMore button is focused via keyboard.
- Updated dependencies

## 2.6.1

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [#149207](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149207)
  [`41c4599b89f3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41c4599b89f3c) -
  ED-27854 Add invocationMethod to typeahead closed event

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

- [#142191](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142191)
  [`8a39e59bec14f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a39e59bec14f) -
  A11Y-9980: Update view more button aria label to be more descriptive.
- Updated dependencies

## 2.5.1

### Patch Changes

- [#142352](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142352)
  [`05903fde6d94d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05903fde6d94d) -
  Internal change to use Compiled variant of `@atlaskit/primitives`.
- Updated dependencies

## 2.5.0

### Minor Changes

- [#139089](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139089)
  [`69dcdc0c4a543`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69dcdc0c4a543) -
  ED-26588 Start activity session and persist active session when type ahead and element broswer is
  open

### Patch Changes

- Updated dependencies

## 2.4.2

### Patch Changes

- [#142098](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142098)
  [`e84b542ba2d44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e84b542ba2d44) -
  [ED-27614] Put quick insert placeholder behind a separate
  FGplatform_editor_quick_insert_placeholder
- Updated dependencies

## 2.4.1

### Patch Changes

- [#140813](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140813)
  [`c4756a5c1a4ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4756a5c1a4ae) -
  Migrating offline editing feature gates to a new experiment "platform_editor_offline_editing_web"
- Updated dependencies

## 2.4.0

### Minor Changes

- [#139256](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139256)
  [`0fea9bc4da71a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fea9bc4da71a) -
  ED-27447 add typeahead close analytics event

### Patch Changes

- Updated dependencies

## 2.3.4

### Patch Changes

- [#139216](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139216)
  [`e8f596d2b1910`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8f596d2b1910) -
  [ux] Cleaned up platform_editor_controls_patch_1 FG
- Updated dependencies

## 2.3.3

### Patch Changes

- [#135872](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135872)
  [`d50ea6acabdb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d50ea6acabdb3) -
  [ux] [ED-27142] Enable quick insert input placeholder
- Updated dependencies

## 2.3.2

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- [#135114](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135114)
  [`10c7a0e5424f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10c7a0e5424f9) -
  Remove the typeahead trigger when a users actions closes the panel, under
  `platform_editor_controls` experiment and `platform_editor_controls_patch_1` feature gate

## 2.3.0

### Minor Changes

- [#135301](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135301)
  [`282513a152fa2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/282513a152fa2) -
  [A11Y-9960] Extract the AssistiveText component from the typeahead plugin for reuse in other
  editor plugins

### Patch Changes

- Updated dependencies

## 2.2.4

### Patch Changes

- [#133624](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133624)
  [`0054ad6978c1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0054ad6978c1b) -
  Fixed issue when search term is added to document when opening view more from Quickinsert
- Updated dependencies

## 2.2.3

### Patch Changes

- [#132892](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132892)
  [`6db8f28318224`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6db8f28318224) -
  update type ahead locale, add key to ai preview react list child
- Updated dependencies

## 2.2.2

### Patch Changes

- [#132152](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132152)
  [`4d3f5ccdc005c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d3f5ccdc005c) -
  [https://product-fabric.atlassian.net/browse/ED-26645](ED-26645) - fix typeahead height issue
- Updated dependencies

## 2.2.1

### Patch Changes

- [#130684](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130684)
  [`0656a8915e18f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0656a8915e18f) -
  updated existing fix for focusOut typeahead trigger duplication to also include IE/Edge

## 2.2.0

### Minor Changes

- [#130262](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130262)
  [`236c73af67c7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236c73af67c7b) -
  [ED-24873] This change is cleaning up code from the element templates experiment
  `platform_editor_element_level_templates`.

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

- [#122662](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122662)
  [`4b5cbb4f25f54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b5cbb4f25f54) -
  FD-80149: cleans up platform_editor_react18_phase2_v2 in typeahead
- Updated dependencies

## 2.1.4

### Patch Changes

- Updated dependencies

## 2.1.3

### Patch Changes

- Updated dependencies

## 2.1.2

### Patch Changes

- [#122304](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122304)
  [`55aeeb7141654`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55aeeb7141654) -
  [HOT-115591] Fix emoji popup close when scrolling
- [#122337](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122337)
  [`2775fb4a3b7d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2775fb4a3b7d6) -
  [ux] [ED-26824] Add keyboard support (up/down to navigate, enter to insert) to view more button
- Updated dependencies

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#120472](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120472)
  [`73c800ab5f2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c800ab5f2fc) -
  ED-26766 update adf-schema from 47.2.1 to 47.6.0 and adf-schema-json from 1.27.0 to 1.31.0

### Patch Changes

- [#121073](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121073)
  [`9c197731fcbf8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c197731fcbf8) -
  [ux] [ED-26824] When platform_editor_controls is enabled, add 'View more' button to quick
  insertpopup to open element browser modal
- Updated dependencies

## 2.0.5

### Patch Changes

- [#121049](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121049)
  [`0c8ca53dace33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c8ca53dace33) -
  [ux] Uses ViewAllButtonItem from the editor-element-browser package instead of custom Pressable
  button

## 2.0.4

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 2.0.3

### Patch Changes

- [#120431](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120431)
  [`17173ce340cdc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17173ce340cdc) -
  [ED-26763] Support inserting selected item by Enter

## 2.0.2

### Patch Changes

- [#120426](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120426)
  [`1fc7b1519dbcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1fc7b1519dbcf) -
  Uses a separate FF for the new QuickInsert and Right rail to split them from the other Editor
  Controls features.
- Updated dependencies

## 2.0.1

### Patch Changes

- [#118492](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118492)
  [`cf0944583828b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf0944583828b) -
  [ED-26542] Fix typeahead popup doesn't close when clicking outside
- [#119058](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119058)
  [`4f8ad7d7497be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f8ad7d7497be) -
  [ux] [ED-26575] Add placeholder to quick insert input field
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

## 1.13.7

### Patch Changes

- Updated dependencies

## 1.13.6

### Patch Changes

- Updated dependencies

## 1.13.5

### Patch Changes

- Updated dependencies

## 1.13.4

### Patch Changes

- [#115416](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115416)
  [`7be1394d86a9c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7be1394d86a9c) -
  Fixes undeclared dependency on @atlaskit/icon in package.json dependencies from version 1.13.3.

## 1.13.3

### Patch Changes

- [#114119](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114119)
  [`32771ea219498`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32771ea219498) -
  [ux] Opens right rail from the QuickInsert menu via context panel plugin's action
- Updated dependencies

## 1.13.2

### Patch Changes

- [#112186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112186)
  [`9462d8ca2405a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9462d8ca2405a) -
  Bump adf-schema to 47.2.1

## 1.13.1

### Patch Changes

- [#112096](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112096)
  [`5d95afdd358ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d95afdd358ac) -
  [ux] Creates a package for new QuickInsert and Right Rail UI and adds it under a FF
- Updated dependencies

## 1.13.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 1.12.2

### Patch Changes

- Updated dependencies

## 1.12.1

### Patch Changes

- Updated dependencies

## 1.12.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 1.11.5

### Patch Changes

- Updated dependencies

## 1.11.4

### Patch Changes

- [#101866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101866)
  [`f22dfbe75b007`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f22dfbe75b007) -
  [ux] Fix first typeahead item inserting in an inconsistent manner while offline

## 1.11.3

### Patch Changes

- Updated dependencies

## 1.11.2

### Patch Changes

- Updated dependencies

## 1.11.1

### Patch Changes

- Updated dependencies

## 1.11.0

### Minor Changes

- [#171350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171350)
  [`436dfb28a4833`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/436dfb28a4833) -
  [ux] Support disabled type-ahead items while user is offline for media, emoji, and mentions.

### Patch Changes

- Updated dependencies

## 1.10.8

### Patch Changes

- [#165765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165765)
  [`3f441f30e6507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f441f30e6507) -
  Bump adf-schema to 46.0.0
- Updated dependencies

## 1.10.7

### Patch Changes

- Updated dependencies

## 1.10.6

### Patch Changes

- [#164952](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164952)
  [`0faf43580a9d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0faf43580a9d8) -
  ED-25612: moves typeahead from reactdom render to portalprovider
- Updated dependencies

## 1.10.5

### Patch Changes

- [#159777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159777)
  [`e708d0a9e4b36`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e708d0a9e4b36) -
  Refactoring plugins to meet folder standards.
- Updated dependencies

## 1.10.4

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`8f1d77592a9dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f1d77592a9dc) -
  Bump adf-schema to 44.2.0

## 1.10.3

### Patch Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18

## 1.10.2

### Patch Changes

- [#154186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154186)
  [`5c316170d29dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c316170d29dd) -
  Bump @atlaskit/adf-schema to 42.3.1
- Updated dependencies

## 1.10.1

### Patch Changes

- Updated dependencies

## 1.10.0

### Minor Changes

- [#152480](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152480)
  [`a3b60fc1e1aef`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3b60fc1e1aef) -
  Refactored typeahead assistiveText component to functional component and added tests.

### Patch Changes

- [#152510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152510)
  [`dcf9edde7ac7b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcf9edde7ac7b) -
  bump adf-schema to 42.0.1
- Updated dependencies

## 1.9.0

### Minor Changes

- [#151190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151190)
  [`a3723b1cdede2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3723b1cdede2) -
  [ux] [ED-25037] this change bumps @atlaskit/adf-schema from 40.9.0 to 40.9.4 which makes the
  blockquote selectable, adds missing marks to the PM node spec and fixes a bug that converted
  pasted external images to media groups.

### Patch Changes

- Updated dependencies

## 1.8.13

### Patch Changes

- Updated dependencies

## 1.8.12

### Patch Changes

- Updated dependencies

## 1.8.11

### Patch Changes

- Updated dependencies

## 1.8.10

### Patch Changes

- Updated dependencies

## 1.8.9

### Patch Changes

- Updated dependencies

## 1.8.8

### Patch Changes

- Updated dependencies

## 1.8.7

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.

## 1.8.6

### Patch Changes

- Updated dependencies

## 1.8.5

### Patch Changes

- [#138136](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138136)
  [`35938ecf46ba7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/35938ecf46ba7) -
  [ED-24755] Implement insert functionality of element templates and fire document inserted event
  with template IDs
- Updated dependencies

## 1.8.4

### Patch Changes

- [#137234](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137234)
  [`e80c81de138e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e80c81de138e9) -
  [ux] [ED-24803] Experiment for editor block controls which adds a button to insert quickInsert
  elements
- Updated dependencies

## 1.8.3

### Patch Changes

- [#136348](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136348)
  [`fb4fb56f1da7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fb4fb56f1da7c) -
  Use optimised entry-points on editor-common for browser.
- Updated dependencies

## 1.8.2

### Patch Changes

- [#134213](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134213)
  [`93bd7032842ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93bd7032842ec) -
  [ux] [ED-24636] Bump ADF Schema package

## 1.8.1

### Patch Changes

- [#132619](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132619)
  [`492710c431738`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/492710c431738) -
  [ux] [EO2024-22] Fix typeahead interaction when node or table selection
- Updated dependencies

## 1.8.0

### Minor Changes

- [#130825](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130825)
  [`d8a00de5637ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8a00de5637ff) -
  ENGHEALTH-9890: Bumps React peer dependency for Lego editor plugins

## 1.7.1

### Patch Changes

- Updated dependencies

## 1.7.0

### Minor Changes

- [#128347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128347)
  [`e33566cebd5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e33566cebd5d1) -
  [ED-24175] bump @atlaskit/adf-schema to 40.8.1 and @atlassian/adf-schema-json to 1.22.0 to
  promotecodeblocks & media in quotes, and nested expands in expands to full schema, and allow
  quotes in panels and decisions in lists in stage0 schema, and a validator spec change

### Patch Changes

- Updated dependencies

## 1.6.3

### Patch Changes

- [#125980](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125980)
  [`93070430085a6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93070430085a6) -
  fix editor popup overflow issue
- Updated dependencies

## 1.6.2

### Patch Changes

- [#124534](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124534)
  [`febd01f800a8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/febd01f800a8f) -
  [ED-24356] Update spacing and popup height of typeahead to fit more elements in view under the
  experiment `platform_editor_more_elements_in_quick_insert_view`

## 1.6.1

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`a2c733eaa3214`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a2c733eaa3214) -
  [ED-24348] Change icon size for quick insert tyeahead to 32x32 when
  platform_editor_more_elements_in_quick_insert_view is on
- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`49b8c7658f3b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49b8c7658f3b5) -
  [ED-24173] bump @atlaskit/adf-schema to 40.3.0 and @atlassian/adf-schema-json to 1.18.0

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

- [#114548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114548)
  [`8b2d47bffb50e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2d47bffb50e) -
  bump adf-schema version
- Updated dependencies

## 1.4.1

### Patch Changes

- [#116224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116224)
  [`ff938650963d9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ff938650963d9) -
  ED-23775 This change prevents duplicated analytic events from firing when inserting mentions and
  emojis via the quickInsert typeAhead menu.

## 1.4.0

### Minor Changes

- [#115247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115247)
  [`251d23ff9e6c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d23ff9e6c8) -
  upgrade adf-schema version to 38.0.0

### Patch Changes

- Updated dependencies

## 1.3.1

### Patch Changes

- Updated dependencies

## 1.3.0

### Minor Changes

- [#114156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114156)
  [`bc6a63af2d1d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc6a63af2d1d0) -
  Bump adf-schema to 37.0.0 and adf-schema-json to 1.16.0

### Patch Changes

- Updated dependencies

## 1.2.5

### Patch Changes

- Updated dependencies

## 1.2.4

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`3378951608b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3378951608b0) -
  [ED-23332] Update adf-schema package to 36.10.1
- Updated dependencies

## 1.2.3

### Patch Changes

- [#99848](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99848)
  [`add0947043d4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/add0947043d4) -
  ECA11Y-18: Remove inappropriate aria-labels from Typeahead dropdown

## 1.2.2

### Patch Changes

- [#101524](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101524)
  [`4821570088e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4821570088e6) -
  ED-23362 Bump ADF schema to version 36.8.1 and add support for adf validation and transformation

## 1.2.1

### Patch Changes

- [#99635](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99635)
  [`647b9c0a5da8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/647b9c0a5da8) -
  [ED-23193] Fix typeahead analytics that were not firing to now use EditorAPI to fire events.
- Updated dependencies

## 1.2.0

### Minor Changes

- [#99579](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99579)
  [`f222af5687e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f222af5687e9) -
  Bump adf-schema to 36.3.0 and adf-schema-json to 1.14.0

### Patch Changes

- Updated dependencies

## 1.1.9

### Patch Changes

- Updated dependencies

## 1.1.8

### Patch Changes

- [#97599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97599)
  [`32c3130b08fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c3130b08fe) -
  [ED-22282] Bump adf-schema to 36.1.0

## 1.1.7

### Patch Changes

- [#98137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98137)
  [`b1ddc8df2070`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b1ddc8df2070) -
  [ED-23195] Refactor React components to use useRef inside functional components
- Updated dependencies

## 1.1.6

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5

## 1.1.5

### Patch Changes

- Updated dependencies

## 1.1.4

### Patch Changes

- [#96237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96237)
  [`0401e7b5a88e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0401e7b5a88e) -
  [ED-23102] Bump ADF schema to version 35.12.2

## 1.1.3

### Patch Changes

- [#94901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94901)
  [`da964fcdc828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da964fcdc828) -
  [ED-23097] Bump ADF schema to version 35.12.1

## 1.1.2

### Patch Changes

- [#94717](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94717)
  [`40f38eb0a512`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40f38eb0a512) -
  Cleaning up feature flag for inserting nodes in ordered list.

  Fix bugs for incorrect ordered list order with action & improve selection behaviour on insert

- Updated dependencies

## 1.1.1

### Patch Changes

- [#93689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93689)
  [`5ba5d2b4a9ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ba5d2b4a9ac) -
  Updating adf-schema version to 35.10.0

## 1.1.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- Updated dependencies

## 1.0.11

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options

## 1.0.10

### Patch Changes

- [#91106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91106)
  [`b6ffa30186b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6ffa30186b9) -
  Bump ADF-schema package to version 35.0.0
- Updated dependencies

## 1.0.9

### Patch Changes

- [#88038](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88038)
  [`19ac4de34153`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19ac4de34153) -
  update 'w3c-keyname' dependency to 2.1.8

## 1.0.8

### Patch Changes

- [#86724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86724)
  [`718a9aa2424d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/718a9aa2424d) -
  [ED-22607] Remove references to maxFrames for multi bodied extensions and bump adf-schema from
  35.7.0 to 35.8.0

## 1.0.7

### Patch Changes

- [#81777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81777)
  [`c6d7a5378751`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d7a5378751) -
  Bump adf-schema to 35.7.0

## 1.0.6

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 1.0.5

### Patch Changes

- [#80679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80679)
  [`104eb9443b7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/104eb9443b7e) -
  ED-22553 Updating adf-schema version to 35.6.0

## 1.0.4

### Patch Changes

- [#78224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78224)
  [`6b4c9dd4ad34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b4c9dd4ad34) -
  ED-22219: adf-schema updated to 35.5.2
- Updated dependencies

## 1.0.3

### Patch Changes

- [#75482](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75482)
  [`18b5a6fb910a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/18b5a6fb910a) - #
  MAJOR CHANGE to `@atlaskit/prosemirror-input-rules` package.

  ## WHY?

  Removing editor-common dependencies from prosemirror-input-rules package.

  This makes it easier for editor updates because it simplifies our dependency graph.

  ## WHAT and HOW?

  These are no longer available via `@atlaskit/prosemirror-input-rules` but are available from
  `@atlaskit/editor-common/types`:
  - InputRuleWrapper
  - InputRuleHandler
  - OnHandlerApply
  - createRule

  These have changed from a `SafePlugin` to a `SafePluginSpec`. In order to update your code you
  need to instantiate a `SafePlugin` (ie. `new SafePlugin(createPlugin( ... ))`).

  `SafePlugin` exists in `@atlaskit/editor-common/safe-plugin`.
  - createPlugin
  - createInputRulePlugin

- Updated dependencies

## 1.0.2

### Patch Changes

- [#73177](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73177)
  [`22452599ed8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22452599ed8f) -
  Move styling for certain packages to tokens.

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

## 0.9.6

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency

## 0.9.5

### Patch Changes

- [#71136](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71136)
  [`c803fea1e6a4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c803fea1e6a4) -
  Move all plugin translations to editor-common
- Updated dependencies

## 0.9.4

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1

## 0.9.3

### Patch Changes

- Updated dependencies

## 0.9.2

### Patch Changes

- [#67189](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67189)
  [`93cbf53ca0e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93cbf53ca0e0) -
  Removing instances of WithPluginState from mentions and type-ahead plugins.

## 0.9.1

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0
- Updated dependencies

## 0.9.0

### Minor Changes

- [#64335](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64335)
  [`efc8826c907f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/efc8826c907f) -
  [ux] [ED-16509] Restart numbered list inserting nodes via QUICK INSERT, nodes including : panels,
  expands, decisions, tables, layout, quotes, actions, dividers, headings. Changes are being guarded
  behind feature flag platform.editor.ordered-list-inserting-nodes_bh0vo

### Patch Changes

- Updated dependencies

## 0.8.6

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 0.8.5

### Patch Changes

- [#61655](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61655)
  [`6fec14da1838`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6fec14da1838) -
  ED-21403 Fixed accessiblity issue with TypeAheadItems read by VoiceOver

## 0.8.4

### Patch Changes

- [#61465](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61465)
  [`fc0f13b8bc95`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fc0f13b8bc95) -
  Prefix `componentWillMount`, `componentWillUnmount` and `componentWillReceiveProps` with `UNSAFE_`
  in the `AssistiveText` component

## 0.8.3

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 0.8.2

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 0.8.1

### Patch Changes

- Updated dependencies

## 0.8.0

### Minor Changes

- [#59258](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59258)
  [`8776707df7cd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8776707df7cd) -
  ECA11Y-48 Updated assistive text

## 0.7.8

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).

## 0.7.7

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 0.7.6

### Patch Changes

- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 0.7.5

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0

## 0.7.4

### Patch Changes

- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.
- Updated dependencies

## 0.7.3

### Patch Changes

- [#42995](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42995)
  [`a527682dee6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a527682dee6) - add in
  missing dependencies for imported types

## 0.7.2

### Patch Changes

- Updated dependencies

## 0.7.1

### Patch Changes

- [#41802](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41802)
  [`d20ecc5a9db`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d20ecc5a9db) - Apply
  improved linting to type-ahead plugin.

## 0.7.0

### Minor Changes

- [#41047](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41047)
  [`8f0b00d165f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8f0b00d165f) -
  [ED-20003] Extract TypeAhead from editor-core to its own package
  @atlaskit/editor-plugin-type-ahead

## 0.6.0

### Minor Changes

- [#41459](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41459)
  [`9874d0f70b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9874d0f70b0) -
  [ED-20003] TypeAhead extraction: Replace the mobile view-subscription with proper API

## 0.5.0

### Minor Changes

- [#41143](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41143)
  [`7d6dfe2befa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d6dfe2befa) -
  [ED-20003] Replace TyepAhead API for Editor Plugin Injection API

## 0.4.0

### Minor Changes

- [#40955](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40955)
  [`30dc2b1e6c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/30dc2b1e6c9) -
  [ED-19746] Decoupling mentions plugin from Editor-core libraries

## 0.3.2

### Patch Changes

- Updated dependencies

## 0.3.1

### Patch Changes

- Updated dependencies

## 0.3.0

### Minor Changes

- [#39575](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39575)
  [`ef0c2a89c72`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ef0c2a89c72) - Add
  isTypeAheadOpen action to type-ahead plugin. Decouple placeholder plugin from editor-core.

## 0.2.0

### Minor Changes

- [#39325](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39325)
  [`ad3c5c21079`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ad3c5c21079) - Updating
  all plugins with minor version to correct issue with semver.

## 0.1.1

### Patch Changes

- [#39177](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39177)
  [`24e27147cbd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/24e27147cbd) - Added
  atlaskit docs to all existing plugins.
