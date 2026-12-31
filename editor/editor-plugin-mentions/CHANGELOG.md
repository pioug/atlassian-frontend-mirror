# @atlaskit/editor-plugin-mentions

## 47.0.0

### Patch Changes

- [`9d61fcc1f3df7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d61fcc1f3df7) -
  Keep the shipped Editor agent mention insertion, paste, typeahead, and profile card behavior
  enabled.
- Updated dependencies

## 46.0.5

### Patch Changes

- Updated dependencies

## 46.0.4

### Patch Changes

- [`20e9fee412c0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20e9fee412c0a) -
  Keep editor mention email search and its picker layout enabled permanently after rollout.
- Updated dependencies

## 46.0.3

### Patch Changes

- Updated dependencies

## 46.0.2

### Patch Changes

- [`d3ac79e47e23f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3ac79e47e23f) -
  When `platform_editor_jira_agent_mentions_typeahead` is enabled, show exact names first in Jira
  mention searches. Apply section limits after ranking and count only visible results in analytics.
  Restore the People and Agents headings when users backspace to a bare `@`.
- Updated dependencies

## 46.0.1

### Patch Changes

- [`62511827b3243`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62511827b3243) -
  Remove exports that nothing imports from internal modules, and delete the declarations that are
  left with no use. No public entry point, package export or runtime behaviour changes.

## 46.0.0

### Patch Changes

- Updated dependencies

## 45.0.1

### Patch Changes

- [`c694709d12603`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c694709d12603) -
  Keep the mention picker open when hovering over a team by skipping the user profile card under the
  platform_editor_skip_team_mention_user_card experiment.
- Updated dependencies

## 45.0.0

### Patch Changes

- Updated dependencies

## 44.0.2

### Patch Changes

- [`c924f904509f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c924f904509f1) -
  Reduce the gap between mention results from 8 px to 2 px for the mention picker spacing experiment
  when email search is enabled.
- Updated dependencies

## 44.0.1

### Patch Changes

- Updated dependencies

## 44.0.0

### Patch Changes

- Updated dependencies

## 43.1.3

### Patch Changes

- Updated dependencies

## 43.1.2

### Patch Changes

- [`97bfa64a1ba79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97bfa64a1ba79) -
  Ask the editable invite provider whether to use inline invites once per picker, when the current
  mention results first qualify for an invitation.
- [`0f51962642a00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f51962642a00) -
  Allow a Typeahead panel descriptor to carry a selection callback. Mentions reports the first
  editable invite row mounted per picker and each accepted panel opening to the provider.
- Updated dependencies

## 43.1.1

### Patch Changes

- [`b5c234f366b89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5c234f366b89) -
  Hide the editable invite option until the mention search contains a non-whitespace character. When
  an editable mention invite opens for a name without a suggested email domain, append `@` so the
  user can enter the domain.
- Updated dependencies

## 43.1.0

### Minor Changes

- [`acc7ce516e67e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acc7ce516e67e) -
  Typeahead items can provide `panel` metadata to keep the query editable while a panel is open.
  Handlers can use `onItemPanelOpen` to observe when it opens. In the
  `inline_invite_from_mentions_v2` experiment, mention providers can supply `InlineInvitePanel` so
  people can edit the recipient before sending an invite and see the result anchored to the mention.

### Patch Changes

- Updated dependencies

## 43.0.3

### Patch Changes

- Updated dependencies

## 43.0.2

### Patch Changes

- Updated dependencies

## 43.0.1

### Patch Changes

- [`a654e7fe22517`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a654e7fe22517) -
  Type node view `dom` properties as `HTMLElement`, as prosemirror-view 1.41.8 and later require.
  Types only, no runtime change.
- Updated dependencies

## 43.0.0

### Major Changes

- [`4f8b324dd078a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f8b324dd078a) -
  Remove `platform_editor_mention_provider_via_plugin_config` and keep the CONTROL behavior. The
  mentions plugin no longer accepts a `mentionProvider` configuration option or exposes
  `actions.setProvider`. Supply mention providers through the editor's `mentionProvider` prop or
  `ProviderFactory`.

### Patch Changes

- Updated dependencies

## 42.0.0

### Major Changes

- [`9f297aae3fb26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f297aae3fb26) -
  Remove the abandoned `platform_editor_ssr_toolbar_optimistic` experiment and keep the control
  behaviour.

  Breaking: the experiment-only `disableOptimisticToolbar` option is removed from
  `InsertBlockPluginOptions`, `MediaPluginOptions` and `MentionsPluginOptions`, and the
  `uploadStatus` (media) and `mentionProviderStatus` (mentions) plugin state fields are removed.
  They only affected the removed experiment. To migrate, stop passing `disableOptimisticToolbar` and
  read `allowsUploads` or `mentionProvider` instead of the status fields.

### Patch Changes

- Updated dependencies

## 41.0.3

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

## 41.0.2

### Patch Changes

- [`a16b332db1395`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16b332db1395) -
  Clean up experiment `platform_editor_agent_mention_state_anim`, retaining the enabled behaviour:
  agent mention run-state animations are always applied when agent mentions are enabled.

## 41.0.1

### Patch Changes

- Updated dependencies

## 41.0.0

### Patch Changes

- [`933c72feac456`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/933c72feac456) -
  Remove the shipped platform_editor_agent_mentions_drop_one_fixes feature gate and retain the
  enabled behavior.
- Updated dependencies

## 40.0.1

### Patch Changes

- [`94fbee5c654f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94fbee5c654f5) -
  Stop passing the unused `accountType` prop to the profile card
- Updated dependencies

## 40.0.0

### Major Changes

- [`dcd7df1f988b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dcd7df1f988b6) -
  Remove `platform_editor_mention_provider_via_plugin_config` and keep the CONTROL behavior. The
  mentions plugin no longer accepts a `mentionProvider` configuration option or exposes
  `actions.setProvider`. Supply mention providers through the editor's `mentionProvider` prop or
  `ProviderFactory`.

### Patch Changes

- Updated dependencies

## 39.0.2

### Patch Changes

- Updated dependencies

## 39.0.1

### Patch Changes

- Updated dependencies

## 39.0.0

### Patch Changes

- Updated dependencies

## 38.0.4

### Patch Changes

- Updated dependencies

## 38.0.3

### Patch Changes

- [`9b49b4880923b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b49b4880923b) -
  Remove the `editor_a11y_7152_profile_card_tab_order` experiment. The profile card opened from an
  editor mention is always rendered as a portal card, so a keyboard-opened card moves focus to the
  name heading and keeps its tab order next to the mention.
- Updated dependencies

## 38.0.2

### Patch Changes

- [`dab1c369766c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dab1c369766c9) -
  Use React.lazy with explicit loading and error boundaries when
  platform_editor_loosely_lazy_migration is enabled. Keep existing loaders when the experiment is
  disabled. Report lazy-render errors through the Editor analytics API.
- Updated dependencies

## 38.0.1

### Patch Changes

- Updated dependencies

## 38.0.0

### Patch Changes

- Updated dependencies

## 37.0.4

### Patch Changes

- [`bc30a3080998c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc30a3080998c) -
  Remove the `platform_editor_mention_avatar_observability` feature gate. Mention avatar failure
  observability is now always enabled.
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

## 36.0.14

### Patch Changes

- Updated dependencies

## 36.0.13

### Patch Changes

- Updated dependencies

## 36.0.12

### Patch Changes

- Updated dependencies

## 36.0.11

### Patch Changes

- Updated dependencies

## 36.0.10

### Patch Changes

- Updated dependencies

## 36.0.9

### Patch Changes

- Updated dependencies

## 36.0.8

### Patch Changes

- Updated dependencies

## 36.0.7

### Patch Changes

- Updated dependencies

## 36.0.6

### Patch Changes

- Updated dependencies

## 36.0.5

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

## 35.0.9

### Patch Changes

- Updated dependencies

## 35.0.8

### Patch Changes

- [`28f7835c8e64d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28f7835c8e64d) -
  Use the migrated user profile card by default across Platform consumers, including editor
  mentions, notifications, search, and contributor avatars.
- Updated dependencies

## 35.0.7

### Patch Changes

- [`6d8a8de01ef8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d8a8de01ef8b) -
  Make mention avatars permanent for eligible mentions by removing the
  platform_editor_mention_node_avatar experiment.

  Update mention regression coverage in `@atlassian/conversation-assistant-content-renderer` for
  avatars replacing the at-sign in Rovo Chat. This consumer change is confined to tests.

- [`8bdae43216aac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bdae43216aac) -
  Set `registeredKey` on legacy quick insert items and toolbar `+` items: the key of the matching
  item in the registered quick insert menu, so analytics can name native items the same way in both
  menus.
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

- [`ffaea585ec179`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffaea585ec179) -
  Clean up feature gate `platform_editor_agent_mentions_invite_order`

## 35.0.2

### Patch Changes

- Updated dependencies

## 35.0.1

### Patch Changes

- Updated dependencies

## 35.0.0

### Patch Changes

- Updated dependencies

## 34.0.0

### Patch Changes

- Updated dependencies

## 33.1.0

### Minor Changes

- [`c13b574ab38d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13b574ab38d2) -
  Declare the workspace dependencies used by package source and emitted types so isolated
  installations can resolve them.

### Patch Changes

- Updated dependencies

## 33.0.1

### Patch Changes

- [`9181780380b3a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9181780380b3a) -
  Remove INSM instrumentation and the `@atlaskit/insm` dependency
- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.2.6

### Patch Changes

- Updated dependencies

## 32.2.5

### Patch Changes

- [`af35384dea82b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af35384dea82b) -
  Use disabled mention colors for Rovo chips in the editor when
  `platform_editor_mention_rovo_special_visual` is enabled.

  Share disabled mention state change notifications between Confluence comments and Rovo Chat.

  Share mention-ID snapshot comparison and tracking between Confluence comments and Rovo Chat
  through the new `@atlaskit/mention/mention-id-change-tracker` utility. Each surface retains its
  own selection rules.

- Updated dependencies

## 32.2.4

### Patch Changes

- [`080910a39cbbe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/080910a39cbbe) -
  Clean up feature gate `platform_editor_agent_card_fixes`
- Updated dependencies

## 32.2.3

### Patch Changes

- Updated dependencies

## 32.2.2

### Patch Changes

- Updated dependencies

## 32.2.1

### Patch Changes

- [`01bc5e31dd709`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01bc5e31dd709) -
  Clean up the `platform_editor_team_mention_link_analytics` feature gate. Team mention insertions
  now always attach link metadata to the insert transaction.
- Updated dependencies

## 32.2.0

### Minor Changes

- [`059477aa93f45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/059477aa93f45) -
  Add an optimistic-toolbar opt-out to plugin configuration. Exclude Live pages from
  platform_editor_ssr_toolbar_optimistic, including early editor-state exposure, toolbar rendering,
  and asynchronous media and mention provider initialization. Preserve the experiment for Edit pages
  regardless of toolbar docking position.

### Patch Changes

- Updated dependencies

## 32.1.9

### Patch Changes

- [`49fcffc905097`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49fcffc905097) -
  Clean up experiment `platform_editor_use_vanilla_components`, keeping the shipped vanilla DOM
  tooltip implementations and removing the React-based control paths.
- Updated dependencies

## 32.1.8

### Patch Changes

- Updated dependencies

## 32.1.7

### Patch Changes

- [`0ea42caf97069`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ea42caf97069) -
  Use platform_editor_mention_rovo to hide the agent mentions Labs lozenge.

## 32.1.6

### Patch Changes

- [`9a31ce5238178`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a31ce5238178) -
  Retire frontend evaluation of `convo_ai_entity_hover_cards_non_hello_exp`. Use
  `rovo_chat_people_entity_hover_cards` alone for people annotation enrollment and mention-avatar
  provider activation. Enable inferred projects through `rovo_chat_inferred_project_hover_cards` or
  `convo_ai_entity_hover_cards_inferred_project_exp` with `inferred_project_cohort` set to
  `treatment`, defaulting to control and skipping experiment evaluation when the gate is enabled.
  Preserve independent editor avatar rollouts and the deprecated helper for compatibility.
- Updated dependencies

## 32.1.5

### Patch Changes

- Updated dependencies

## 32.1.4

### Patch Changes

- [`ab90c400d397a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab90c400d397a) -
  Apply corrected agent mention avatar geometry in both editor rendering paths for
  `canvas_agentic_experiences_master_exp` alongside `platform_editor_agent_hexagon_ui_fix`.
- Updated dependencies

## 32.1.3

### Patch Changes

- Updated dependencies

## 32.1.2

### Patch Changes

- [`f26f633c25699`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f26f633c25699) -
  Move Rovo chat mention visuals and their supporting identity resolution, SSR cache reads and Chat
  handoff metadata under platform_editor_mention_rovo_special_visual. Keep Rovo mention availability
  and task routing under platform_editor_mention_rovo.
- Updated dependencies

## 32.1.1

### Patch Changes

- Updated dependencies

## 32.1.0

### Minor Changes

- [`71401187eef88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71401187eef88) -
  Add a consumer-owned agent section lozenge for confluence_agentic_awareness_enabled.

  Allow `platform_editor_agent_mentions_hide_labs_lozenge` to suppress both the default Labs lozenge
  and any consumer-supplied lozenge.

### Patch Changes

- Updated dependencies

## 32.0.12

### Patch Changes

- [`3382e70050534`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3382e70050534) -
  Clean up feature gate `platform_editor_mention_typeahead_profilecard`
- Updated dependencies

## 32.0.11

### Patch Changes

- [`94ff9b457e6c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ff9b457e6c9) -
  Remove the typeahead profile card scrollbar gate and retain scrollbar-aware positioning.
- Updated dependencies

## 32.0.10

### Patch Changes

- Updated dependencies

## 32.0.9

### Patch Changes

- Updated dependencies

## 32.0.8

### Patch Changes

- Updated dependencies

## 32.0.7

### Patch Changes

- [`58dbf509ebe1a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58dbf509ebe1a) -
  Enable mention avatars in both editor paths for the `canvas_agentic_experiences_master_exp`
  treatment.
- Updated dependencies

## 32.0.6

### Patch Changes

- Updated dependencies

## 32.0.5

### Patch Changes

- Updated dependencies

## 32.0.4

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

## 32.0.3

### Patch Changes

- [`7efec208f3bb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7efec208f3bb4) -
  Remove unused runtime dependencies
- Updated dependencies

## 32.0.2

### Patch Changes

- Updated dependencies

## 32.0.1

### Patch Changes

- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.5

### Patch Changes

- Updated dependencies

## 31.0.4

### Patch Changes

- Updated dependencies

## 31.0.3

### Patch Changes

- Updated dependencies

## 31.0.2

### Patch Changes

- Updated dependencies

## 31.0.1

### Patch Changes

- [`84e89f54232c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84e89f54232c1) -
  Render preloaded Rovo mention identity styling during SSR behind platform_editor_mention_rovo.
- Updated dependencies

## 31.0.0

### Patch Changes

- [`cd47720f33219`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd47720f33219) -
  Report team mentions as creationMethod 'linkpicker_searchResult' instead of 'unknown' on the link
  created event, and add a linkCreationType attribute ('mention' | 'conventionalSmartLink' | 'link')
  so mentions can be told apart from conventional smart links. The team mention change is behind the
  `platform_editor_team_mention_link_analytics` gate.
- Updated dependencies

## 30.0.3

### Patch Changes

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

## 29.0.6

### Patch Changes

- [`190c5847617e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/190c5847617e8) -
  Align agent mention avatar hexagon geometry with agent avatars behind the
  `platform_editor_agent_hexagon_ui_fix` experiment.
- Updated dependencies

## 29.0.5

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

- Updated dependencies

## 28.1.6

### Patch Changes

- Updated dependencies

## 28.1.5

### Patch Changes

- Updated dependencies

## 28.1.4

### Patch Changes

- Updated dependencies

## 28.1.3

### Patch Changes

- Updated dependencies

## 28.1.2

### Patch Changes

- Updated dependencies

## 28.1.1

### Patch Changes

- Updated dependencies

## 28.1.0

### Minor Changes

- [`e07a1b5505804`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e07a1b5505804) -
  [ux] Add experiment-gated support for rendering agent mention avatars as hexagons in React
  mentions and editable editor mention node views.

### Patch Changes

- Updated dependencies

## 28.0.2

### Patch Changes

- [`8f78de3066411`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f78de3066411) -
  Clean up feature gate `platform_editor_agent_mentions_no_task_autofire`
- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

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

- [`62b2e4f1ae2e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62b2e4f1ae2e8) -
  Cleanup `experiment` `platform_editor_reduced_agent_profile_cards`. Reduced agent profile cards
  (forbidden-agent fallback, current-node mention text and selection handling) are now always
  enabled.
- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

## 26.0.5

### Patch Changes

- [`ec8f6864239eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec8f6864239eb) -
  Clean up experiment `platform_editor_mention_search_order`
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

- Updated dependencies

## 26.0.0

### Patch Changes

- Updated dependencies

## 25.0.3

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- [`4b7d3cc53594a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b7d3cc53594a) -
  Enable avatar mentions for the person and all cohorts of convo_ai_entity_hover_cards_non_hello_exp
  alongside the existing editor avatar experiments. Make the avatar provider available in Chat for
  these cohorts, regardless of mention source. Other cohorts retain the existing rollout checks.
- Updated dependencies

## 25.0.1

### Patch Changes

- Updated dependencies

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.1.1

### Patch Changes

- [`a726b246b3166`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a726b246b3166) -
  Clean up feature gate `platform_editor_agent_card_close_on_chat`
- Updated dependencies

## 24.1.0

### Minor Changes

- [`051cd10867eae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/051cd10867eae) -
  Expose uploadStatus and mentionProviderStatus to distinguish pending providers from unavailable
  capabilities. Under platform_editor_ssr_toolbar_optimistic, keep mention and media toolbar buttons
  enabled while providers are pending, avoiding class changes on successful initialization while
  preserving existing insertion restrictions.

  When a view-only synchronous SSR media provider accompanies a pending full provider, keep uploads
  pending until the full provider resolves instead of treating the SSR config as a permission
  denial.

### Patch Changes

- Updated dependencies

## 24.0.10

### Patch Changes

- Updated dependencies

## 24.0.9

### Patch Changes

- Updated dependencies

## 24.0.8

### Patch Changes

- Updated dependencies

## 24.0.7

### Patch Changes

- Updated dependencies

## 24.0.6

### Patch Changes

- [`cee5b4d36850b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cee5b4d36850b) -
  Hide the agents section LABS lozenge when `platform_editor_agent_mentions_hide_labs_lozenge` is
  enabled.
- Updated dependencies

## 24.0.5

### Patch Changes

- Updated dependencies

## 24.0.4

### Patch Changes

- Updated dependencies

## 24.0.3

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- [`534c9253b7fab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/534c9253b7fab) -
  Add operational mention avatar failure events and reasons behind
  `platform_editor_mention_avatar_observability`, covering image failures, provider failures,
  missing avatar URLs, and missing providers. Events identify the editor or renderer surface without
  adding mention user data. Successful image loads emit no events.
- Updated dependencies

## 24.0.1

### Patch Changes

- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.0.4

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

- [`f5ec508f7f5ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5ec508f7f5ba) -
  Add an optional `renderAgentMentionCard` render-prop to `ProfilecardProvider`, gated behind
  `platform_editor_agent_profile_card_update`. This lets 1P products inject
  `@atlassian/agent-profile-card` for agent mentions in the editor and renderer, while public editor
  consumers and products that haven't wired the hook keep the existing `@atlaskit/profilecard` agent
  card.

  Widen `@atlassian/agent-profile-card`'s `onChatClick` to also receive the Studio agent ID, and add
  an `isReadOnly` prop that suppresses the card's chat button, dropdown and favourite star.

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

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.1.6

### Patch Changes

- Updated dependencies

## 21.1.5

### Patch Changes

- Updated dependencies

## 21.1.4

### Patch Changes

- Updated dependencies

## 21.1.3

### Patch Changes

- [`90cc9e3c7fc0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90cc9e3c7fc0c) -
  Support gated dark-background styling for the configured Rovo Chat agent mention in editors and
  the renderer.
- Updated dependencies

## 21.1.2

### Patch Changes

- [`e824823394e78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e824823394e78) -
  Use CSS-escaped zero-width-space helpers for mention node views to avoid mojibake in affected
  editor bundles. The `platform_editor_mention_zero_width_space_escape` experiment controls the
  rollout.
- Updated dependencies

## 21.1.1

### Patch Changes

- Updated dependencies

## 21.1.0

### Minor Changes

- [`1012a17b207ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1012a17b207ba) -
  Migrate the editor mentions profile card loader to react-loosely-lazy behind the
  `platform_editor_loosely_lazy_migration` experiment.
- [`d28cad9beb783`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d28cad9beb783) -
  Enable mention avatars when the platform_editor_mention_node_graphql_provider experiment is
  enabled

### Patch Changes

- Updated dependencies

## 21.0.2

### Patch Changes

- Updated dependencies

## 21.0.1

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.2.1

### Patch Changes

- [`88fb7a8d4013a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88fb7a8d4013a) -
  [ux] Add optional light and dark preview URLs to slash-command menu items and pass theme-aware
  previews to supported commands when the `platform_editor_slash_command` experiment is enabled.
- Updated dependencies

## 20.2.0

### Minor Changes

- [`b51cc398d7701`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b51cc398d7701) -
  Add the opt-in @mention availability predicate used by the gated Home Search mode, so Search
  preserves existing Chat mentions as inactive content while preventing new mention typeahead and
  `/mention` slash-menu insertion. The `editor-disable-feature` feature gate enables that predicate
  for Home Search.

### Patch Changes

- Updated dependencies

## 20.1.5

### Patch Changes

- Updated dependencies

## 20.1.4

### Patch Changes

- Updated dependencies

## 20.1.3

### Patch Changes

- [`2bbc1c84de468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bbc1c84de468) -
  Migrate Volt consumer imports to existing definitions and align affected test mocks without
  changing runtime behavior.
- Updated dependencies

## 20.1.2

### Patch Changes

- [`b827702a00ecc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b827702a00ecc) -
  Correct the direct Mention default import and consolidate mention type imports after consumer
  migration.
- Updated dependencies

## 20.1.1

### Patch Changes

- Updated dependencies

## 20.1.0

### Minor Changes

- [`276b5526e198a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/276b5526e198a) -
  Show the user profile card on hover in the mentions typeahead, behind the
  `platform_editor_mention_typeahead_user_profilecard` experiment

### Patch Changes

- Updated dependencies

## 20.0.5

### Patch Changes

- Updated dependencies

## 20.0.4

### Patch Changes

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

## 19.1.8

### Patch Changes

- Updated dependencies

## 19.1.7

### Patch Changes

- [`962e8dc0188bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/962e8dc0188bf) -
  Clean up `platform_editor_offline_editing_web` with `isEnabled: true` for Confluence, keeping
  offline editing and recovery behavior enabled. Remove the retired experiment from the editor
  Statsig configuration; consumers must stop querying or overriding this experiment.
- Updated dependencies

## 19.1.6

### Patch Changes

- Updated dependencies

## 19.1.5

### Patch Changes

- Updated dependencies

## 19.1.4

### Patch Changes

- [`9142c78d2fa96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9142c78d2fa96) -
  Remove the `platform_editor_vc90_transition_mentions` experiment and ship its enabled behavior for
  mention highlighting
- Updated dependencies

## 19.1.3

### Patch Changes

- Updated dependencies

## 19.1.2

### Patch Changes

- Updated dependencies

## 19.1.1

### Patch Changes

- Updated dependencies

## 19.1.0

### Minor Changes

- [`58af51ca2cc2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58af51ca2cc2f) -
  Add agent profile card to mention typeahead in Jira

### Patch Changes

- Updated dependencies

## 19.0.1

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.3.6

### Patch Changes

- Updated dependencies

## 18.3.5

### Patch Changes

- [`c263d4de33054`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c263d4de33054) -
  Render retryable agent mention load errors in the typeahead menu behind
  `platform_editor_agent_mentions_rovo_query_timeout`.
- Updated dependencies

## 18.3.4

### Patch Changes

- Updated dependencies

## 18.3.3

### Patch Changes

- Updated dependencies

## 18.3.2

### Patch Changes

- [`ebab4ff8f0326`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab4ff8f0326) -
  Fix the inviteItem viewed analytics event refiring on every keystroke instead of once per
  typeahead session, when inline_invite_from_mentions_kill_switch is on.
- Updated dependencies

## 18.3.1

### Patch Changes

- [`27143ffe51a5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27143ffe51a5a) -
  `@atlaskit/editor-common/vanilla-tooltip` now exports `VANILLA_TOOLTIP_DEFAULT_CLASS`. Compose
  tooltip class names from it rather than repeating the `ak-editor-vanilla-tooltip-default` literal.

  Behind the `platform_editor_use_vanilla_components` experiment, `VanillaTooltip`:
  - no longer throws `InvalidStateError` when shown again before its open delay has elapsed
  - is `pointer-events: none`, so it cannot swallow pointer events meant for the content beneath —
    pass `pointerEvents` in `styles` to opt out
  - closes its popover before `destroy()` removes it from the document

  Remaining changes are internal: tooltip consumers adopt the new constant, and the emoji tooltip
  uses the shared class in place of an equivalent inline style object.

- Updated dependencies

## 18.3.0

### Minor Changes

- [`5a0128690a065`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a0128690a065) -
  Add mention avatars to Rovo editor and renderer surfaces behind
  platform_editor_rovo_editor_mention_node_avatar

### Patch Changes

- Updated dependencies

## 18.2.10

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

## 18.2.9

### Patch Changes

- [`799980cd2d79f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/799980cd2d79f) -
  Clean up experiment `platform_editor_agent_mentions_separate_pm_plugin`.
- Updated dependencies

## 18.2.8

### Patch Changes

- Updated dependencies

## 18.2.7

### Patch Changes

- Updated dependencies

## 18.2.6

### Patch Changes

- [`3ae04490ac0f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ae04490ac0f4) -
  Render the disabled mention chip tooltip without React. Behind the
  `platform_editor_use_vanilla_components` experiment, with no visual change.
  - Disabled mention chips no longer mount a React tooltip, its portal, and the DOM-to-React event
    bridge that fed it.
  - Tooltips release their positioning instance when they close, rather than keeping one alive per
    hovered chip.
  - Tooltips remove their own element and attributes when destroyed, so mention and emoji chips no
    longer leave orphaned popovers behind.
  - Re-hovering a tooltip while it is closing keeps it open, matching `@atlaskit/tooltip`.
    Previously the pending hide still landed and the tooltip disappeared under the pointer.
  - Tooltips close when they hide, instead of waiting on a transition that nothing declares.
    Required by the change above: releasing the positioning instance while the popover was still
    open left it behind as an invisible hit target over the content.

- Updated dependencies

## 18.2.5

### Patch Changes

- Updated dependencies

## 18.2.4

### Patch Changes

- [`4cc06eff6f3d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cc06eff6f3d1) -
  [ux] Behind platform_editor_mention_search_order, allow mention item subscription when sectioning
  is enabled and keep loading rows non-interactive
- Updated dependencies

## 18.2.3

### Patch Changes

- Updated dependencies

## 18.2.2

### Patch Changes

- Updated dependencies

## 18.2.1

### Patch Changes

- [`ec66928dbdbeb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec66928dbdbeb) -
  For the platform_editor_slash_command experiment, reorder Structure items, update slash-command
  icons, move Jira work items to Data & Charts, and move Create Jira work item and Mention to
  Structure. Use BlockSyncedIcon for the Synced block command.
- Updated dependencies

## 18.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 18.1.5

### Patch Changes

- Updated dependencies

## 18.1.4

### Patch Changes

- Updated dependencies

## 18.1.3

### Patch Changes

- Updated dependencies

## 18.1.2

### Patch Changes

- Updated dependencies

## 18.1.1

### Patch Changes

- [`243f04087ceef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/243f04087ceef) -
  Dismiss the agent profile card and clear the mention's node selection when opening Rovo chat from
  the mention card's chat action, gated behind platform_editor_agent_card_close_on_chat.
- Updated dependencies

## 18.1.0

### Minor Changes

- [`e25ceefc49864`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e25ceefc49864) -
  Style agent mentions based on their run-state, with mention pills showing a shimmer when agent is
  in the "analysing" state. Changes are gated behind the `platform_editor_agent_mention_state_anim`
  experiment.

## 18.0.6

### Patch Changes

- Updated dependencies

## 18.0.5

### Patch Changes

- [`d82ea790b5c1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d82ea790b5c1c) -
  Update registered slash-command menu icons, including the Jira datasource WorkItems icon, when the
  `platform_editor_slash_command` experiment is enabled.
- [`74776a3f5b320`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74776a3f5b320) -
  Fix the agent profile card in the mentions typeahead overlapping with the scrollbar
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

## 17.1.18

### Patch Changes

- Updated dependencies

## 17.1.17

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 17.1.16

### Patch Changes

- Updated dependencies

## 17.1.15

### Patch Changes

- Updated dependencies

## 17.1.14

### Patch Changes

- [`f10c984a92b15`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f10c984a92b15) -
  Add `platform_editor_agent_mentions_no_task_autofire`. It removes the special case where an agent
  `@mention` in a task item auto-invokes Rovo on creation. When the gate is on, task-item mentions
  are no longer exempt from the shared nudge-suppression guards, so they follow the same path as
  every other block. With the gate off the current task-item behaviour is unchanged.

## 17.1.13

### Patch Changes

- Updated dependencies

## 17.1.12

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

- Updated dependencies

## 17.1.8

### Patch Changes

- Updated dependencies

## 17.1.7

### Patch Changes

- Updated dependencies

## 17.1.6

### Patch Changes

- [`73f8a70eba228`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73f8a70eba228) -
  [ux] Behind platform_editor_mention_search_order, identify agents during mention search and move
  them above bots and teams without adding a new typeahead section.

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

- [`f586794c14d5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f586794c14d5b) -
  Under agent sectioning, the "Add teammate" option in the mention typeahead now appears below the
  agent results instead of above them, so the first highlighted option is an agent you can select
  with Enter. Behind the `platform_editor_agent_mentions_invite_order` feature gate.

## 17.1.1

### Patch Changes

- Updated dependencies

## 17.1.0

### Minor Changes

- [`6997a74055219`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6997a74055219) -
  Add profile card on hover in the mentions typeahead for agent mentions

### Patch Changes

- Updated dependencies

## 17.0.1

### Patch Changes

- [`4273da2e1a648`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4273da2e1a648) -
  Register native Quick Insert items behind `platform_editor_slash_command`.
- [`fa754a973daeb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa754a973daeb) -
  Keep the pending mention chip visible until the invite popup is dismissed on failure, instead of
  removing it immediately, and fix keyboard navigation in the project role picker rendered inside
  the popup.
- Updated dependencies

## 17.0.0

### Patch Changes

- Updated dependencies

## 16.2.0

### Minor Changes

- [`13e86ff9f1588`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13e86ff9f1588) -
  [ux] Display avatars for mention nodes.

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

- [`b8700e10d6391`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8700e10d6391) -
  Remove invalid experiment keys from Editor package feature gate manifests.
- Updated dependencies

## 16.1.2

### Patch Changes

- [`b277d7a23f325`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b277d7a23f325) -
  Adjust profile card migration, check for either FG or experiment to enable new People UX
- Updated dependencies

## 16.1.1

### Patch Changes

- [`716685b30ef93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/716685b30ef93) -
  Correlate rendered agent mention results with picker selection sessions.
- Updated dependencies

## 16.1.0

### Minor Changes

- [`50992b74009d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50992b74009d1) -
  Add InlineInvitePopup provider hook, replacing InlineInviteRecaptcha slot

### Patch Changes

- Updated dependencies

## 16.0.3

### Patch Changes

- Updated dependencies

## 16.0.2

### Patch Changes

- Updated dependencies

## 16.0.1

### Patch Changes

- Updated dependencies

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.2.0

### Minor Changes

- [`0adaa36b0a6bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0adaa36b0a6bc) -
  Add InlineInvitePopup provider hook, replacing InlineInviteRecaptcha slot

### Patch Changes

- Updated dependencies

## 15.1.1

### Patch Changes

- Updated dependencies

## 15.1.0

### Minor Changes

- [`34a4b81d50881`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34a4b81d50881) -
  Revert the mentions invite item to a whole-row selection trigger, removing the separate Invite
  button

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

- [`e993d47ab501d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e993d47ab501d) -
  Refactor agent mention tracking into a separate ProseMirror plugin behind an experiment.
- Updated dependencies

## 15.0.2

### Patch Changes

- Updated dependencies

## 15.0.1

### Patch Changes

- [`bfcdbf97bab93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bfcdbf97bab93) -
  Consolidate editor agent-mention rollout controls under the rovo_chat_mention_agents experiment.
- Updated dependencies

## 15.0.0

### Patch Changes

- Updated dependencies

## 14.11.4

### Patch Changes

- Updated dependencies

## 14.11.3

### Patch Changes

- [`4bc741a70d678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bc741a70d678) -
  Add the first registry-backed Quick Insert slice with Table
- Updated dependencies

## 14.11.2

### Patch Changes

- Updated dependencies

## 14.11.1

### Patch Changes

- Updated dependencies

## 14.11.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 14.10.1

### Patch Changes

- Updated dependencies

## 14.10.0

### Minor Changes

- [`eb6534b29cb7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb6534b29cb7a) -
  [ux] Fix alignment of NameSectionStyle with AvatarStyle and Add spacing between mention typeahead
  sections

### Patch Changes

- Updated dependencies

## 14.9.9

### Patch Changes

- Updated dependencies

## 14.9.8

### Patch Changes

- Updated dependencies

## 14.9.7

### Patch Changes

- [`3e55e8eea5a11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e55e8eea5a11) -
  Fixes reduced profile card exp flag name
- Updated dependencies

## 14.9.6

### Patch Changes

- Updated dependencies

## 14.9.5

### Patch Changes

- Updated dependencies

## 14.9.4

### Patch Changes

- Updated dependencies

## 14.9.3

### Patch Changes

- [`7bbeb928e7b97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bbeb928e7b97) -
  Passes editor context from agent profile card action to rovo chat
- Updated dependencies

## 14.9.2

### Patch Changes

- Updated dependencies

## 14.9.1

### Patch Changes

- Updated dependencies

## 14.9.0

### Minor Changes

- [`554b23dd7f5e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/554b23dd7f5e7) -
  [ux] Make Labs Lozenge Opt-In

### Patch Changes

- Updated dependencies

## 14.8.1

### Patch Changes

- Updated dependencies

## 14.8.0

### Minor Changes

- [`d6596dc895420`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6596dc895420) -
  Show a loading shimmer in the mention typeahead Agents section while the (slower) agent source
  resolves. The Rovo chat mention provider now emits a non-selectable loading placeholder in the
  agents slot until agents arrive (gated by rovo_chat_agent_selection); @atlaskit/mention renders it
  as a skeleton row, and the editor mention plugin guards it from selection/analytics.

### Patch Changes

- Updated dependencies

## 14.7.0

### Minor Changes

- [`f4cf0276c2938`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4cf0276c2938) -
  Add metric attributes for tracking agent inclusion and selection from the mention picker

### Patch Changes

- Updated dependencies

## 14.6.6

### Patch Changes

- Updated dependencies

## 14.6.5

### Patch Changes

- [`d9dedaf4289ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9dedaf4289ad) -
  Migrate deprecated Lozenge appearance values to the new semantic appearances, and migrate
  deprecated `SimpleTag`/`RemovableTag` to the default `Tag` export (SimpleTag with
  `isRemovable={false}`).

## 14.6.4

### Patch Changes

- [`8634e07b0f9f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8634e07b0f9f5) -
  Fix agent name not showing in nudge on copy paste
- Updated dependencies

## 14.6.3

### Patch Changes

- Updated dependencies

## 14.6.2

### Patch Changes

- [`2c809a4b367c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c809a4b367c3) -
  Refactored resizeObserver code in popper wrapper file
- Updated dependencies

## 14.6.1

### Patch Changes

- Updated dependencies

## 14.6.0

### Minor Changes

- [`f8280f6b24eec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8280f6b24eec) -
  Allow editor surfaces to control agent mention picker sectioning independently.

### Patch Changes

- Updated dependencies

## 14.5.18

### Patch Changes

- [`2395ac6f0f1e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2395ac6f0f1e1) -
  Ensures agent profile card remains within viewport

## 14.5.17

### Patch Changes

- Updated dependencies

## 14.5.16

### Patch Changes

- [`763bf25cf903d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/763bf25cf903d) -
  Converted platform_editor_reduced_agent_profile_card to be an experiment flag
- Updated dependencies

## 14.5.15

### Patch Changes

- Updated dependencies

## 14.5.14

### Patch Changes

- Updated dependencies

## 14.5.13

### Patch Changes

- [`d8df4ec19d384`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8df4ec19d384) -
  Suppresses nudge from agent mention when rovo chat is open

## 14.5.12

### Patch Changes

- [`c2986ab2c7a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2986ab2c7a01) -
  Cleans up prefer static regex violations and enables e18e rule
- Updated dependencies

## 14.5.11

### Patch Changes

- [`48dd7ce8c1cb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48dd7ce8c1cb2) -
  EDITOR-7322 - fix mention pill getting overwritten with aaid
- Updated dependencies

## 14.5.10

### Patch Changes

- [`1448830a87645`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1448830a87645) -
  Preserve ADF-backed editor agent mention prompt context through Rovo chat drafts and sends.
- Updated dependencies

## 14.5.9

### Patch Changes

- [`25b1301af566b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25b1301af566b) -
  [ux] Make Labs lozenge text capitalised
- [`d2f1039e54388`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2f1039e54388) -
  Defer typed agent mention nudges while focus remains in the active document but outside the
  editor, such as when typeahead, date, or status picker UI is open.
- Updated dependencies

## 14.5.8

### Patch Changes

- [`14023b8bbf880`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14023b8bbf880) -
  [ux] Shows reduced profile card when user lacks permission to read/access agent mention on page
- Updated dependencies

## 14.5.7

### Patch Changes

- Updated dependencies

## 14.5.6

### Patch Changes

- [`8d0225546ac2c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d0225546ac2c) -
  Track agent mention prompt context by mention localId and keep context updates synced to Rovo.

## 14.5.5

### Patch Changes

- Updated dependencies

## 14.5.4

### Patch Changes

- Updated dependencies

## 14.5.3

### Patch Changes

- Updated dependencies

## 14.5.2

### Patch Changes

- Updated dependencies

## 14.5.1

### Patch Changes

- [`73743eb8b36e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73743eb8b36e6) -
  CLeanup prefer static regex violations
- Updated dependencies

## 14.5.0

### Minor Changes

- [`1e60d10b9bddf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e60d10b9bddf) -
  Fix agent mention chip not rendering as disabled after the last @-mentioned agent is dismissed via
  the input hat (TREX-1692). An agent chip is now enabled only when its id is the active agent
  (selectedAgentIds.at(-1)) and disabled otherwise; the rule is scoped to agent chips via the
  mention node's userType (now forwarded through MentionDisabledStateInput) so people mentions are
  never affected.

### Patch Changes

- Updated dependencies

## 14.4.5

### Patch Changes

- Updated dependencies

## 14.4.4

### Patch Changes

- Updated dependencies

## 14.4.3

### Patch Changes

- Updated dependencies

## 14.4.2

### Patch Changes

- [`484e372703a0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/484e372703a0e) -
  [ux] EDITOR-7822: add agent name to nudge
- Updated dependencies

## 14.4.1

### Patch Changes

- Updated dependencies

## 14.4.0

### Minor Changes

- [`dbf22f118dd9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbf22f118dd9e) -
  Rewrite Rovo Chat @-mention provider on a single Relay-native RovoChatMentionResource that fires
  people + agents in parallel via Promise. People render as soon as URS resolves and agents pop in
  below when ready. New aliased agentStudio_getAgents query consolidates 3 prefetch round trips into
  1, drops over-fetched fields, and uses real abort plumbing. Adds opt-in subscribeToItemsUpdates
  multi-emit contract to the editor mention typeahead so progressive emissions are no longer dropped
  after the first frame.

### Patch Changes

- [`ddeae9a5f8bdf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddeae9a5f8bdf) -
  Prevent remote collaborative agent mention insertions from publishing local agent mention
  insertion state.
- Updated dependencies

## 14.3.0

### Minor Changes

- [`cf7797df5ff1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf7797df5ff1e) -
  [ux] Add a Labs lozenge to the agent mention typeahead section.

### Patch Changes

- Updated dependencies

## 14.2.3

### Patch Changes

- Updated dependencies

## 14.2.2

### Patch Changes

- Updated dependencies

## 14.2.1

### Patch Changes

- Updated dependencies

## 14.2.0

### Minor Changes

- [`cf7bf77da7d41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf7bf77da7d41) -
  Delay typed agent mention trigger until editor inactivity or when selection leaves the parent
  block

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- Updated dependencies

## 14.1.0

### Minor Changes

- [`7c0b3e54a4d81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c0b3e54a4d81) -
  Delay typed agent mention trigger until editor inactivity

### Patch Changes

- Updated dependencies

## 14.0.0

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

- [`94670f6d5975b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94670f6d5975b) -
  Instrument agent mention analytics and proactive nudge experiment attribution.
- Updated dependencies

## 13.3.15

### Patch Changes

- Updated dependencies

## 13.3.14

### Patch Changes

- Updated dependencies

## 13.3.13

### Patch Changes

- Updated dependencies

## 13.3.12

### Patch Changes

- Updated dependencies

## 13.3.11

### Patch Changes

- Updated dependencies

## 13.3.10

### Patch Changes

- Updated dependencies

## 13.3.9

### Patch Changes

- Updated dependencies

## 13.3.8

### Patch Changes

- [`ebfe7dee1573c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebfe7dee1573c) -
  Suppress pasted agent mention notifications
- Updated dependencies

## 13.3.7

### Patch Changes

- Updated dependencies

## 13.3.6

### Patch Changes

- Updated dependencies

## 13.3.5

### Patch Changes

- [`f7b906dfd7043`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7b906dfd7043) -
  Persist Rovo agent mentions as APP mentions and preserve mention userType in copied HTML behind
  platform_editor_agent_mentions so pasted agent mentions can trigger agent mention nudges.
- [`5dd8cc218e393`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dd8cc218e393) -
  Release packages affected by an issue blocking you from installing <@compiled>/react due to a yarn
  patch.
- Updated dependencies

## 13.3.4

### Patch Changes

- Updated dependencies

## 13.3.3

### Patch Changes

- Updated dependencies

## 13.3.2

### Patch Changes

- Updated dependencies

## 13.3.1

### Patch Changes

- Updated dependencies

## 13.3.0

### Minor Changes

- [`971e92e232624`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/971e92e232624) -
  Added a new `DISABLED` visual variant for mention chips so rendering surfaces (such as the editor
  mentions plugin) can render a chip in a non-interactive disabled state with an explanatory
  tooltip. Includes optional `MentionProvider` hooks that let consumers drive the disabled state
  reactively and observe mention deletions.

  **`@atlaskit/mention`**
  - New `MentionType.DISABLED` enum value and matching style on `PrimitiveMention`.
  - New optional `isDisabled` and `disabledTooltip` props on the React `<Mention>` component. When
    `isDisabled` is set the chip becomes non-clickable, exposes `aria-disabled="true"`, remains
    keyboard-focusable (`tabindex="0"`), and — when `disabledTooltip` is also set — is wrapped in an
    ADS `<Tooltip>` whose content is mirrored into `aria-label` for screen readers.
  - New `MentionDisabledState` (`{ disabled: boolean; tooltip?: string }`) and
    `MentionDisabledStateInput` (`{ id: string }`) types, re-exported from `@atlaskit/mention` and
    `@atlaskit/mention/resource`.
  - New optional `MentionResource` config option `getMentionDisabledState` (forwarded by
    `ContextMentionResource`) that surfaces through three new optional methods on the
    `MentionProvider` interface:
    - `getMentionDisabledState?(mention)` — predicate the editor calls to determine whether a chip
      should render disabled.
    - `subscribeToDisabledStateChanges?(listener)` — lets the editor re-evaluate the predicate when
      the consumer's inputs change.
    - `notifyMentionDestroyed?(mention)` — lets the consumer observe chip removals (e.g. to update
      its source of truth).

    All three methods are optional so existing `MentionProvider` implementations continue to compile
    and behave identically.

  **`@atlaskit/editor-plugin-mentions` + `@atlaskit/editor-core`**
  - The mention `NodeView` now reads `MentionProvider.getMentionDisabledState?.({ id })` on every
    state update and re-evaluates whenever `subscribeToDisabledStateChanges` notifies. When the
    predicate returns `{ disabled: true }` the chip gets a new `.mention-disabled` class,
    `aria-disabled="true"`, and an ADS `<Tooltip>` (anchored to the chip via `portalProviderAPI`)
    carrying the `tooltip` text. The chip remains keyboard-focusable.
  - The mention `NodeView.destroy()` calls `notifyMentionDestroyed?.({ id })` on the subscribed
    provider so consumers can react to chip removals without depending on the editor's `onChange`.
  - Added a matching `.editor-mention-primitive.mention-disabled` style in `@atlaskit/editor-core`
    so the new class renders correctly inside the editor content container.
  - Providers that don't implement the new optional methods are entirely unaffected.

  **`@atlassian/conversation-assistant`, `@atlassian/conversation-assistant-widget` (chat store)**
  - New `addSelectedAgentId({ conversationId, agentId })` action — append-only, no-dedup push onto
    the conversation's `selectedAgentIds` history. Each call adds exactly one entry; duplicates are
    preserved so the history is a 1-to-1 log of every agent chip currently in the editor.
  - New `removeSelectedAgentId({ conversationId, agentId })` action — removes the **rightmost**
    occurrence of an id (preserving order of other entries) for use when a single agent chip is
    deleted from the editor.
  - `setSelectedAgentIds` retains its wholesale-replace semantics (unchanged externally).
  - The picker callback in `chat-input-refresh` is now wired to `addSelectedAgentId`; chip-deletion
    is wired to `removeSelectedAgentId`. The active agent is always `selectedAgentIds.at(-1)`.

  **`@atlassian/conversation-assistant-chat-prompt-input`**
  - `useChatMentionResource` accepts new options `getSelectedAgentIds`, `disabledAgentTooltip`, and
    `onAgentMentionDestroyed` that wire the new `MentionProvider` capabilities described above.
  - `withAgentSupport` extended with the same options, plus a `notifyMentionDestroyed`
    implementation that forwards to the consumer when a known agent chip is destroyed (sourced from
    the editor `NodeView` rather than from `onChange`, which is not reliably called on every chat
    surface).
  - `<RovoChatPromptInput>` exposes new optional `selectedAgentIds`, `disabledAgentTooltip`, and
    `onAgentMentionDeleted` props for consumers that want to drive the disabled-agent chip state
    from their own store.

  **`@atlassian/conversation-assistant-store`**
  - JSDoc on the `selectedAgentIds` conversation field updated to document the new append-only /
    rightmost-remove semantics and the canonical read pattern (`.at(-1)` for the active agent). No
    runtime or type-shape change.

### Patch Changes

- Updated dependencies

## 13.2.0

### Minor Changes

- [`3bb54917f1df6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bb54917f1df6) -
  Add a gated API for updating mention typeahead section metadata.

### Patch Changes

- Updated dependencies

## 13.1.1

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`7567557c596c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7567557c596c7) -
  [ux] Update mention item styling platform_editor_agent_mentions

### Patch Changes

- Updated dependencies

## 13.0.0

### Patch Changes

- Updated dependencies

## 12.3.2

### Patch Changes

- [`fcf5961a91bce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcf5961a91bce) -
  EDITOR-7322 - mentions plugin agent detection and tracking
- Updated dependencies

## 12.3.1

### Patch Changes

- Updated dependencies

## 12.3.0

### Minor Changes

- [`3b29bddd3f460`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b29bddd3f460) -
  Suppress human invite flow for agent mentions

### Patch Changes

- Updated dependencies

## 12.2.11

### Patch Changes

- [`8a065eba1d509`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a065eba1d509) -
  Show agent profile cards for agent mentions in the editor.

## 12.2.10

### Patch Changes

- Updated dependencies

## 12.2.9

### Patch Changes

- [`beab4fffee103`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beab4fffee103) -
  EDITOR-7318: Add type-ahead sections support with getSections handler API.

  Adds `TypeAheadSection` and `TypeAheadSectionUpdate` types and an optional `getSections()` method
  to `TypeAheadHandler` in `editor-common`. Implements section grouping in
  `editor-plugin-type-ahead` via `buildSectionedResult`. Adds People/Agents section split to
  `editor-plugin-mentions`.

  Removes the `updateSection` action and associated `sectionOverrides`/`sectionsRefreshKey`
  pm-plugin state — section definitions are now derived directly from `getSections()` at load time
  rather than being mutated at runtime.

- Updated dependencies

## 12.2.8

### Patch Changes

- Updated dependencies

## 12.2.7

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

- Updated dependencies

## 12.2.1

### Patch Changes

- [`5a9b171d2d780`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a9b171d2d780) -
  Adds a feature-gated change to user mentions so clicking a user mention navigates to the user's
  profile instead of showing the in-editor profile card. Consumers can optionally supply a custom
  card renderer via `ProfilecardProvider.renderUserMentionCard` to inject their own profile card UI
  in place of the default link, applied consistently when viewing or editing content.
- Updated dependencies

## 12.2.0

### Minor Changes

- [`a94a013546f69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a94a013546f69) -
  Autofix: add explicit package exports (barrel removal)

## 12.1.17

### Patch Changes

- Updated dependencies

## 12.1.16

### Patch Changes

- Updated dependencies

## 12.1.15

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

- Updated dependencies

## 12.1.11

### Patch Changes

- [`7043ace1c45f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7043ace1c45f2) -
  [ux] reduces slipperiness and improves clarity of inline invites for editor mentions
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

- [`e68ed5fe3e06c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e68ed5fe3e06c) -
  Remove flag to increase accessibility in links.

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

## 11.0.0

### Patch Changes

- Updated dependencies

## 10.0.34

### Patch Changes

- Updated dependencies

## 10.0.33

### Patch Changes

- [`73b2fc243f544`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73b2fc243f544) -
  Cleaning up getBrowserInfo which was behind experiment platform_editor_hydratable_ui and is now
  rolled out
- Updated dependencies

## 10.0.32

### Patch Changes

- Updated dependencies

## 10.0.31

### Patch Changes

- Updated dependencies

## 10.0.30

### Patch Changes

- Updated dependencies

## 10.0.29

### Patch Changes

- Updated dependencies

## 10.0.28

### Patch Changes

- Updated dependencies

## 10.0.27

### Patch Changes

- Updated dependencies

## 10.0.26

### Patch Changes

- Updated dependencies

## 10.0.25

### Patch Changes

- Updated dependencies

## 10.0.24

### Patch Changes

- Updated dependencies

## 10.0.23

### Patch Changes

- Updated dependencies

## 10.0.22

### Patch Changes

- Updated dependencies

## 10.0.21

### Patch Changes

- Updated dependencies

## 10.0.20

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

- Updated dependencies

## 10.0.16

### Patch Changes

- Updated dependencies

## 10.0.15

### Patch Changes

- Updated dependencies

## 10.0.14

### Patch Changes

- [`86fd5ef0f1d07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/86fd5ef0f1d07) -
  Mechanical type-import autofix for text formatting editor plugins.
- Updated dependencies

## 10.0.13

### Patch Changes

- Updated dependencies

## 10.0.12

### Patch Changes

- Updated dependencies

## 10.0.11

### Patch Changes

- [`0f4a08b633f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f4a08b633f6e) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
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

### Patch Changes

- Updated dependencies

## 9.4.5

### Patch Changes

- [`07a6b579ea15d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07a6b579ea15d) -
  remove unused dependencies
- Updated dependencies

## 9.4.4

### Patch Changes

- Updated dependencies

## 9.4.3

### Patch Changes

- Updated dependencies

## 9.4.2

### Patch Changes

- [`0f91061590da3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f91061590da3) -
  Split platform_editor_vc90_transition_fixes_batch_1 into
  platform_editor_vc90_transition_table_border, platform_editor_vc90_transition_expand_icon,
  platform_editor_vc90_transition_mentions, platform_editor_vc90_transition_panel_icon
- Updated dependencies

## 9.4.1

### Patch Changes

- Updated dependencies

## 9.4.0

### Minor Changes

- [`ab3866dd7f659`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab3866dd7f659) -
  Make sure that we use isRenderedInPortal for profilecards in the editor to make sure we are
  focusing on the heading

### Patch Changes

- Updated dependencies

## 9.3.6

### Patch Changes

- [`f80d1f0c9b54b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f80d1f0c9b54b) -
  fallback to old invite CTA when emailDomain not present
- Updated dependencies

## 9.3.5

### Patch Changes

- Updated dependencies

## 9.3.4

### Patch Changes

- Updated dependencies

## 9.3.3

### Patch Changes

- Updated dependencies

## 9.3.2

### Patch Changes

- Updated dependencies

## 9.3.1

### Patch Changes

- Updated dependencies

## 9.3.0

### Minor Changes

- [`0e055e3f3f4e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e055e3f3f4e9) -
  [ux] Mentionplaceholder plugin to display placeholder for inline invite
- [`0942e8da58d56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0942e8da58d56) -
  Add currentUserId option to support immediate self-mention highlighting without waiting for
  provider

### Patch Changes

- Updated dependencies

## 9.2.10

### Patch Changes

- [`0e487e05b9e61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e487e05b9e61) -
  additional analytics attributes
- Updated dependencies

## 9.2.9

### Patch Changes

- Updated dependencies

## 9.2.8

### Patch Changes

- Updated dependencies

## 9.2.7

### Patch Changes

- Updated dependencies

## 9.2.6

### Patch Changes

- Updated dependencies

## 9.2.5

### Patch Changes

- [`305de6482efe2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/305de6482efe2) -
  Addressing several eslint issues
- Updated dependencies

## 9.2.4

### Patch Changes

- Updated dependencies

## 9.2.3

### Patch Changes

- Updated dependencies

## 9.2.2

### Patch Changes

- Updated dependencies

## 9.2.1

### Patch Changes

- Updated dependencies

## 9.2.0

### Minor Changes

- [`24eaee764c0df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24eaee764c0df) -
  [ux] Inline invites for mentions in editor.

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

- Updated dependencies

## 9.1.6

### Patch Changes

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

- [`16a4fadabeff7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/16a4fadabeff7) -
  [ux] New invite CTA for mentions

### Patch Changes

- Updated dependencies

## 9.0.2

### Patch Changes

- Updated dependencies

## 9.0.1

### Patch Changes

- [`b429c01ce6af9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b429c01ce6af9) -
  icon migration entry point update
- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.2.24

### Patch Changes

- [`019e34f92a799`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/019e34f92a799) -
  Cleanup FG platform_editor_new_mentions_detection_logic
- Updated dependencies

## 8.2.23

### Patch Changes

- Updated dependencies

## 8.2.22

### Patch Changes

- Updated dependencies

## 8.2.21

### Patch Changes

- Updated dependencies

## 8.2.20

### Patch Changes

- [`90abe9b926a6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90abe9b926a6f) -
  Icon entrypoint migration
- Updated dependencies

## 8.2.19

### Patch Changes

- Updated dependencies

## 8.2.18

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema
- Updated dependencies

## 8.2.17

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 8.2.16

### Patch Changes

- Updated dependencies

## 8.2.15

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 8.2.14

### Patch Changes

- Updated dependencies

## 8.2.13

### Patch Changes

- Updated dependencies

## 8.2.12

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema
- Updated dependencies

## 8.2.11

### Patch Changes

- [`3d5a2ca32c070`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d5a2ca32c070) -
  adding source as attribute to analytics event

## 8.2.10

### Patch Changes

- [`4cab7924c4af0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cab7924c4af0) -
  [ux] Clean up editor_inline_comments_paste_insert_nodes
- Updated dependencies

## 8.2.9

### Patch Changes

- Updated dependencies

## 8.2.8

### Patch Changes

- Updated dependencies

## 8.2.7

### Patch Changes

- [`0a9692c1ee81f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a9692c1ee81f) -
  Cleanup minor refactor.
- Updated dependencies

## 8.2.6

### Patch Changes

- [`7f9ecfde4b371`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f9ecfde4b371) -
  Update mention nodes to have the local id in their HTML.
- Updated dependencies

## 8.2.5

### Patch Changes

- [`4880d63481d80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4880d63481d80) -
  Fix range error bug in new mentions detection logic

## 8.2.4

### Patch Changes

- Updated dependencies

## 8.2.3

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2
- Updated dependencies

## 8.2.2

### Patch Changes

- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 8.2.1

### Patch Changes

- [`92e5b46bd46ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92e5b46bd46ca) -
  upgrade use of browser util
- Updated dependencies

## 8.2.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`03153a278b044`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03153a278b044) -
  Add new mentions detection logic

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

## 7.3.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

### Patch Changes

- Updated dependencies

## 7.2.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 7.0.1

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.0.3

### Patch Changes

- Updated dependencies

## 6.0.2

### Patch Changes

- Updated dependencies

## 6.0.1

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.2.12

### Patch Changes

- [`8497783928a16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8497783928a16) -
  ED-29110: clean up sharedPluginStateHookMigratorFactory in media, mentions and paste options
- Updated dependencies

## 5.2.11

### Patch Changes

- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema
- Updated dependencies

## 5.2.10

### Patch Changes

- Updated dependencies

## 5.2.9

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 5.2.8

### Patch Changes

- Updated dependencies

## 5.2.7

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version
- Updated dependencies

## 5.2.6

### Patch Changes

- Updated dependencies

## 5.2.5

### Patch Changes

- Updated dependencies

## 5.2.4

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0
- Updated dependencies

## 5.2.3

### Patch Changes

- Updated dependencies

## 5.2.2

### Patch Changes

- Updated dependencies

## 5.2.1

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0
- Updated dependencies

## 5.2.0

### Minor Changes

- [#189314](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189314)
  [`22c6251496010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c6251496010) -
  Exported missing types that were already being inferred from existing exports

### Patch Changes

- Updated dependencies

## 5.1.4

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5
- Updated dependencies

## 5.1.3

### Patch Changes

- Updated dependencies

## 5.1.2

### Patch Changes

- [#182839](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182839)
  [`81f1c3383bdab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81f1c3383bdab) -
  refactor: use useSharedPluginStateWithSelector instead of useSharedPluginStateSelector

## 5.1.1

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [#181692](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181692)
  [`919d15a436698`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/919d15a436698) -
  Add insertMention API to mentions so that consumers can create mentions from a toolbar.

## 5.0.0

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

## 4.7.12

### Patch Changes

- Updated dependencies

## 4.7.11

### Patch Changes

- [#176864](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176864)
  [`980fda095ab20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/980fda095ab20) -
  [ux] Adjust mention styles to use flex centering instead of fixed padding values
- Updated dependencies

## 4.7.10

### Patch Changes

- [#175895](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175895)
  [`6165a5dc5b6b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6165a5dc5b6b1) -
  Remove deprecated path for react version of mentions
- Updated dependencies

## 4.7.9

### Patch Changes

- Updated dependencies

## 4.7.8

### Patch Changes

- Updated dependencies

## 4.7.7

### Patch Changes

- Updated dependencies

## 4.7.6

### Patch Changes

- Updated dependencies

## 4.7.5

### Patch Changes

- Updated dependencies

## 4.7.4

### Patch Changes

- Updated dependencies

## 4.7.3

### Patch Changes

- Updated dependencies

## 4.7.2

### Patch Changes

- Updated dependencies

## 4.7.1

### Patch Changes

- Updated dependencies

## 4.7.0

### Minor Changes

- [#157073](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157073)
  [`90a6126393c2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90a6126393c2d) -
  We are testing the migration to the ADS Link component behind a feature flag. If this fix is
  successful it will be available in a later release.

### Patch Changes

- Updated dependencies

## 4.6.1

### Patch Changes

- Updated dependencies

## 4.6.0

### Minor Changes

- [#150809](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150809)
  [`1416994f2bdb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1416994f2bdb2) -
  Used plugin selector conditionally behind feature flag

## 4.5.2

### Patch Changes

- Updated dependencies

## 4.5.1

### Patch Changes

- [#148798](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148798)
  [`8112e98809756`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8112e98809756) -
  [No Issue] Clean up virtualization feature flag
- Updated dependencies

## 4.5.0

### Minor Changes

- [#145336](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145336)
  [`7c22413232131`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c22413232131) -
  [https://product-fabric.atlassian.net/browse/ED-27657](ED-27657) - move the `mentions` and
  `tasksAndDecisions` plugins configuration to `@atlassian/confluence-presets` package

## 4.4.2

### Patch Changes

- [#143385](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143385)
  [`8c63cbda9b29f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c63cbda9b29f) -
  Fix initial position of mention profile card popup.
- Updated dependencies

## 4.4.1

### Patch Changes

- [#140813](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140813)
  [`c4756a5c1a4ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4756a5c1a4ae) -
  Migrating offline editing feature gates to a new experiment "platform_editor_offline_editing_web"
- Updated dependencies

## 4.4.0

### Minor Changes

- [#139139](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139139)
  [`7f6b665d778dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f6b665d778dd) -
  [https://product-fabric.atlassian.net/browse/ED-27499](ED-27499) - the new
  `@atlassian/confluence-presets` package with Confluence `full-page` preset is created

### Patch Changes

- Updated dependencies

## 4.3.3

### Patch Changes

- [#138789](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138789)
  [`eeb167efe5e64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eeb167efe5e64) -
  Setup focus trap for profile card provider in vanilla mention version
- Updated dependencies

## 4.3.2

### Patch Changes

- Updated dependencies

## 4.3.1

### Patch Changes

- [#137012](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137012)
  [`4dc7b6496e62c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4dc7b6496e62c) -
  [ux] Match the popup behaviour in vanilla mention node to the existing behaviour.

## 4.3.0

### Minor Changes

- [#134205](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134205)
  [`7751c880c8ebf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7751c880c8ebf) -
  Refactor mentions node view to vanilla javascript.

### Patch Changes

- Updated dependencies

## 4.2.0

### Minor Changes

- [#133497](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133497)
  [`dccd8bcdef0a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dccd8bcdef0a3) -
  [ED-23460] Adding the objectId, containerId and childObjectId to the mention typeahead inserted
  events

### Patch Changes

- Updated dependencies

## 4.1.7

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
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

- Updated dependencies

## 4.1.2

### Patch Changes

- [#122140](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122140)
  [`3f7b2bc0c6ef0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f7b2bc0c6ef0) -
  Add missing dependencies to the package.json file
- Updated dependencies

## 4.1.1

### Patch Changes

- Updated dependencies

## 4.1.0

### Minor Changes

- [#120472](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120472)
  [`73c800ab5f2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c800ab5f2fc) -
  ED-26766 update adf-schema from 47.2.1 to 47.6.0 and adf-schema-json from 1.27.0 to 1.31.0

### Patch Changes

- [#119706](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119706)
  [`42fd258ba482e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42fd258ba482e) -
  ED-26704: enables editor node virtualization experiment
- Updated dependencies

## 4.0.2

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 4.0.1

### Patch Changes

- [#119045](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119045)
  [`47b940a098a8c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47b940a098a8c) -
  [ux] EDF-2511 - Iconography uplift

## 4.0.0

### Major Changes

- [#117947](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117947)
  [`2c672e958d395`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c672e958d395) -
  [ux] EDF-2346 - [MD] Remove emotion references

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

### Patch Changes

- Updated dependencies

## 2.15.3

### Patch Changes

- [#116070](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116070)
  [`85b41fded4577`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85b41fded4577) -
  ED-26308: implements fallback dom for mention plugin

## 2.15.2

### Patch Changes

- Updated dependencies

## 2.15.1

### Patch Changes

- [#112186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112186)
  [`9462d8ca2405a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9462d8ca2405a) -
  Bump adf-schema to 47.2.1

## 2.15.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 2.14.2

### Patch Changes

- Updated dependencies

## 2.14.1

### Patch Changes

- Updated dependencies

## 2.14.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 2.13.1

### Patch Changes

- [#104847](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104847)
  [`b55fc11242d17`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b55fc11242d17) -
  Consolidate duplicate import statements

## 2.13.0

### Minor Changes

- [#103277](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103277)
  [`38e621ec55cd4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/38e621ec55cd4) -
  Changed signature of optional prop (inviteXProductUser) with 1 more param. This is regarding
  CCEDITIONS-4746 (x-product-user-invite experiment). Project poster link -
  https://hello.atlassian.net/wiki/spaces/CV1/pages/3685626022/Project+poster+-+Cross+Product+User+Search+Invites

### Patch Changes

- Updated dependencies

## 2.12.0

### Minor Changes

- [#101931](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101931)
  [`8a09e2cba1485`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8a09e2cba1485) -
  Changed signature of optional prop (inviteXProductUser) with 1 more param. This is regarding
  CCEDITIONS-4746 (x-product-user-invite experiment). Project poster link -

### Patch Changes

- Updated dependencies

## 2.11.3

### Patch Changes

- [#100411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100411)
  [`14499ab145534`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14499ab145534) -
  [ux] Introduces advanced code block as per:
  https://hello.atlassian.net/wiki/spaces/EDITOR/pages/4632293323/Editor+RFC+063+Advanced+code+blocks.
  This can be added to an existing editor preset to enrich the code block experience with syntax
  highlighting and can be extended for other features via CodeMirror extensions (ie. autocompletion,
  code folding etc.).

## 2.11.2

### Patch Changes

- [#102447](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102447)
  [`17f3bf711d55c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/17f3bf711d55c) -
  Re-enable mentions while offline.

## 2.11.1

### Patch Changes

- [#97984](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97984)
  [`8ffeab9aaf1ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8ffeab9aaf1ab) -
  [ux] [ED-23573] Added new actions (resolveMarks and registerMarks) to basePlugin. Callbacks added
  to mentions, card, emoji and base plugins to handle conversion to inline code. Deprecated code
  removed from editor-common.
- Updated dependencies

## 2.11.0

### Minor Changes

- [#99344](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99344)
  [`fbeb84f180cd2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fbeb84f180cd2) -
  Added optional `isEligibleXProductUserInvite` and `inviteXProductUser` props which will be used in
  CCEDITIONS-4746 (x-product-user-invite experiment). Project poster link -
  https://hello.atlassian.net/wiki/spaces/CV1/pages/3685626022/Project+poster+-+Cross+Product+User+Search+Invites

### Patch Changes

- Updated dependencies

## 2.10.9

### Patch Changes

- Updated dependencies

## 2.10.8

### Patch Changes

- Updated dependencies

## 2.10.7

### Patch Changes

- Updated dependencies

## 2.10.6

### Patch Changes

- Updated dependencies

## 2.10.5

### Patch Changes

- [#171350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171350)
  [`436dfb28a4833`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/436dfb28a4833) -
  [ux] Support disabled type-ahead items while user is offline for media, emoji, and mentions.
- [#170868](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170868)
  [`ed6ece7d3c533`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ed6ece7d3c533) -
  ED-25814: refactors plugins to meet folder standards
- Updated dependencies

## 2.10.4

### Patch Changes

- [#165765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165765)
  [`3f441f30e6507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f441f30e6507) -
  Bump adf-schema to 46.0.0
- Updated dependencies

## 2.10.3

### Patch Changes

- Updated dependencies

## 2.10.2

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`8f1d77592a9dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f1d77592a9dc) -
  Bump adf-schema to 44.2.0

## 2.10.1

### Patch Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18
- Updated dependencies

## 2.10.0

### Minor Changes

- [#154569](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154569)
  [`344239dfc7745`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/344239dfc7745) -
  Use smart links for team mentions

### Patch Changes

- [#154186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154186)
  [`5c316170d29dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c316170d29dd) -
  Bump @atlaskit/adf-schema to 42.3.1
- Updated dependencies

## 2.9.2

### Patch Changes

- Updated dependencies

## 2.9.1

### Patch Changes

- [#152510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152510)
  [`dcf9edde7ac7b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcf9edde7ac7b) -
  bump adf-schema to 42.0.1
- Updated dependencies

## 2.9.0

### Minor Changes

- [#152012](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152012)
  [`30a69f02904da`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30a69f02904da) -
  [ED-23460] Make sure that error analytics in editor-plugin-mentions can fire by using actions from
  editor-plugin-analytics
  - **@atlaskit/editor-common**: Add types for `@atlaskit/editor-plugin-mentions` analytics
  - **@atlaskit/editor-plugin-mentions**: Switch to using `@atlaskit/editor-plugin-analytics`
    actions so that error events can be queued and fired consistently
  - **@atlaskit/mention**: Move some enums to the types file and export them so they can be used to
    type analytics events

## 2.8.0

### Minor Changes

- [#151190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151190)
  [`a3723b1cdede2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3723b1cdede2) -
  [ux] [ED-25037] this change bumps @atlaskit/adf-schema from 40.9.0 to 40.9.4 which makes the
  blockquote selectable, adds missing marks to the PM node spec and fixes a bug that converted
  pasted external images to media groups.

### Patch Changes

- Updated dependencies

## 2.7.1

### Patch Changes

- [#149581](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149581)
  [`e98d687b864ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e98d687b864ab) -
  [ED-23460] Track when mention providers are undefined
- Updated dependencies

## 2.7.0

### Minor Changes

- [#148601](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148601)
  [`e11f6a141cfe5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e11f6a141cfe5) -
  [ED-23460] **@atlaskit/editor-plugin-mentions**: Track when mention providers fail to resolve
  **@atlaskit/editor-common**: Add enums for mention provider reporting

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

- [#145765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145765)
  [`eded181672815`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eded181672815) -
  [ED-23481] Clean up `platform.editor.mentions-in-editor-popup-on-click`
- Updated dependencies

## 2.6.4

### Patch Changes

- Updated dependencies

## 2.6.3

### Patch Changes

- Updated dependencies

## 2.6.2

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.

## 2.6.1

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [#138305](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138305)
  [`c79d9c18032b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c79d9c18032b6) -
  Passing task local ID from editor mentions plugin

### Patch Changes

- [#138118](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138118)
  [`5e4d9eb1aefe4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e4d9eb1aefe4) -
  NOISSUE: Upgrades editor React peer dependencies to v18
- Updated dependencies

## 2.5.2

### Patch Changes

- [#136348](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136348)
  [`fb4fb56f1da7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fb4fb56f1da7c) -
  Use optimised entry-points on editor-common for browser.
- Updated dependencies

## 2.5.1

### Patch Changes

- [#134213](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134213)
  [`93bd7032842ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93bd7032842ec) -
  [ux] [ED-24636] Bump ADF Schema package

## 2.5.0

### Minor Changes

- [#133315](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133315)
  [`5c94ca338de14`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c94ca338de14) -
  Updating mentions plugin config for handling deleted mentions and refactor

## 2.4.1

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [#131937](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131937)
  [`64414d9668409`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64414d9668409) -
  Adding configuration to mentions plugin from confluence

## 2.3.1

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#128347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128347)
  [`e33566cebd5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e33566cebd5d1) -
  [ED-24175] bump @atlaskit/adf-schema to 40.8.1 and @atlassian/adf-schema-json to 1.22.0 to
  promotecodeblocks & media in quotes, and nested expands in expands to full schema, and allow
  quotes in panels and decisions in lists in stage0 schema, and a validator spec change

### Patch Changes

- Updated dependencies

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`49b8c7658f3b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49b8c7658f3b5) -
  [ED-24173] bump @atlaskit/adf-schema to 40.3.0 and @atlassian/adf-schema-json to 1.18.0

### Patch Changes

- Updated dependencies

## 2.0.3

### Patch Changes

- [#122612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122612)
  [`01a85ce0a88ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/01a85ce0a88ec) -
  [ux] ED-23705 Add logic to handle annotations on inline nodes when they are inserted or pasted.
  Covers the following inline nodes: emoji, status, mention, date, inlineCard
- Updated dependencies

## 2.0.2

### Patch Changes

- Updated dependencies

## 2.0.1

### Patch Changes

- Updated dependencies

## 2.0.0

### Major Changes

- [`d9b562bd66f8e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d9b562bd66f8e) -
  [ux] [ED-23947] restoring the original order of the typeahead menu so that actions, media,
  mentions and emojis are above the fold (in the top 5 results). this change is a major because it
  removes the `getEditorFeatureFlags prop` for plugins. if any consumers who have adopted these
  changes to the public API, they should remove them on their side too.

### Patch Changes

- Updated dependencies

## 1.8.2

### Patch Changes

- [#114548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114548)
  [`8b2d47bffb50e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2d47bffb50e) -
  bump adf-schema version
- Updated dependencies

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#115247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115247)
  [`251d23ff9e6c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d23ff9e6c8) -
  upgrade adf-schema version to 38.0.0

### Patch Changes

- Updated dependencies

## 1.7.1

### Patch Changes

- [#111187](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111187)
  [`3fc3b37188f2c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3fc3b37188f2c) -
  [ux] [ED-23788] Make sure that profilecards in the Editor do not autofocus, so that users can
  click on a mention and immediate delete it by pressing `Backspace` or `Delete`
- Updated dependencies

## 1.7.0

### Minor Changes

- [#114156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114156)
  [`bc6a63af2d1d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc6a63af2d1d0) -
  Bump adf-schema to 37.0.0 and adf-schema-json to 1.16.0

### Patch Changes

- Updated dependencies

## 1.6.1

### Patch Changes

- [#110390](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110390)
  [`bead123202369`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bead123202369) -
  [ux] [ED-23642] Reordering the typeahead so that date, status, code block & info panel are above
  the fold (in the top 5 results)
- Updated dependencies

## 1.6.0

### Minor Changes

- [#108100](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108100)
  [`c854f5415176c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c854f5415176c) -
  Add localId to mentionTypeahead click event attributes

## 1.5.1

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#103169](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103169)
  [`e9d45fc94064`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e9d45fc94064) -
  [ux] [ED-23248] -

  **@atlaskit/editor-core**: Added optional profilecardProvider to Mention plugin in universal
  composable editor **@atlaskit/editor-plugin-mentions**: Made mentions render with profile cards on
  click if the feature flag: `platform.editor.mentions-in-editor-popup-on-click` is turned on

## 1.4.1

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`3378951608b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3378951608b0) -
  [ED-23332] Update adf-schema package to 36.10.1
- Updated dependencies

## 1.4.0

### Minor Changes

- [#103099](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103099)
  [`ab382e121799`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab382e121799) -
  [ux] [ED-23248] -

  **@atlaskit/editor-core**: REVERT: Added optional profilecardProvider to Mention plugin in
  universal composable editor **@atlaskit/editor-plugin-mentions**: REVERT: Made mentions render
  with profile cards on click if the feature flag:
  `platform.editor.mentions-in-editor-popup-on-click` is turned on

## 1.3.0

### Minor Changes

- [#98647](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98647)
  [`19eb20751225`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19eb20751225) -
  [ux] [ED-23248] -

  **@atlaskit/editor-core**: Added optional profilecardProvider to Mention plugin in universal
  composable editor **@atlaskit/editor-plugin-mentions**: Made mentions render with profile cards on
  click if the feature flag: `platform.editor.mentions-in-editor-popup-on-click` is turned on

## 1.2.1

### Patch Changes

- [#101524](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101524)
  [`4821570088e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4821570088e6) -
  ED-23362 Bump ADF schema to version 36.8.1 and add support for adf validation and transformation

## 1.2.0

### Minor Changes

- [#99579](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99579)
  [`f222af5687e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f222af5687e9) -
  Bump adf-schema to 36.3.0 and adf-schema-json to 1.14.0

### Patch Changes

- Updated dependencies

## 1.1.8

### Patch Changes

- Updated dependencies

## 1.1.7

### Patch Changes

- [#98103](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98103)
  [`14c055a65f67`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14c055a65f67) -
  removed invite from mention experiment check

## 1.1.6

### Patch Changes

- [#97599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97599)
  [`32c3130b08fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c3130b08fe) -
  [ED-22282] Bump adf-schema to 36.1.0

## 1.1.5

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5

## 1.1.4

### Patch Changes

- Updated dependencies

## 1.1.3

### Patch Changes

- [#96237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96237)
  [`0401e7b5a88e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0401e7b5a88e) -
  [ED-23102] Bump ADF schema to version 35.12.2

## 1.1.2

### Patch Changes

- [#94901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94901)
  [`da964fcdc828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da964fcdc828) -
  [ED-23097] Bump ADF schema to version 35.12.1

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

## 1.0.10

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options

## 1.0.9

### Patch Changes

- [#91106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91106)
  [`b6ffa30186b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6ffa30186b9) -
  Bump ADF-schema package to version 35.0.0
- Updated dependencies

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

- [#81852](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81852)
  [`0641eef91f65`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0641eef91f65) -
  React 18 types for editor-plugin-mentions

## 1.0.4

### Patch Changes

- [#80679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80679)
  [`104eb9443b7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/104eb9443b7e) -
  ED-22553 Updating adf-schema version to 35.6.0

## 1.0.3

### Patch Changes

- [#78224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78224)
  [`6b4c9dd4ad34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b4c9dd4ad34) -
  ED-22219: adf-schema updated to 35.5.2
- Updated dependencies

## 1.0.2

### Patch Changes

- Updated dependencies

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

## 0.2.3

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency

## 0.2.2

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1

## 0.2.1

### Patch Changes

- [#68640](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68640)
  [`6a3ea210641a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a3ea210641a) -
  Create new context identifier plugin which contains the provider.
- Updated dependencies

## 0.2.0

### Minor Changes

- [#68790](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68790)
  [`c6d8affc52d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d8affc52d1) -
  Support maybeAdd plugins in usePreset. Add typing support for universal preset.

  Now when using the editor API with the universal preset

### Patch Changes

- Updated dependencies

## 0.1.20

### Patch Changes

- Updated dependencies

## 0.1.19

### Patch Changes

- [#67238](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67238)
  [`40533849b2ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40533849b2ec) -
  [ED-21835] Change EditorAPI type to always union with undefined

## 0.1.18

### Patch Changes

- [#67189](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67189)
  [`93cbf53ca0e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93cbf53ca0e0) -
  Removing instances of WithPluginState from mentions and type-ahead plugins.

## 0.1.17

### Patch Changes

- [#65802](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65802)
  [`438ead060875`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/438ead060875) -
  Ensure all editor plugins are marked as singletons

## 0.1.16

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0
- Updated dependencies

## 0.1.15

### Patch Changes

- Updated dependencies

## 0.1.14

### Patch Changes

- [#64538](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64538)
  [`264115ce5ec4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/264115ce5ec4) -
  DTR-2096: Add taskListId and taskItemId to mention typeAhead clicked and pressed analytic events,
  when inserted within actions or tasks
- Updated dependencies

## 0.1.13

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 0.1.12

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 0.1.11

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 0.1.10

### Patch Changes

- Updated dependencies

## 0.1.9

### Patch Changes

- Updated dependencies

## 0.1.8

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).

## 0.1.7

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 0.1.6

### Patch Changes

- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 0.1.5

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0

## 0.1.4

### Patch Changes

- Updated dependencies

## 0.1.3

### Patch Changes

- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.
- Updated dependencies

## 0.1.2

### Patch Changes

- [#42451](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42451)
  [`36764ad64a9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/36764ad64a9) -
  [ECA11Y-87] Mentioned name is not communicated to the users of screen reader

## 0.1.1

### Patch Changes

- Updated dependencies
