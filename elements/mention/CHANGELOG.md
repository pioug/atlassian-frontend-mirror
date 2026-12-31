# @atlaskit/mention

## 30.22.4

### Patch Changes

- [`9d61fcc1f3df7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d61fcc1f3df7) -
  Keep the shipped Editor agent mention insertion, paste, typeahead, and profile card behavior
  enabled.

## 30.22.3

### Patch Changes

- Updated dependencies

## 30.22.2

### Patch Changes

- [`20e9fee412c0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20e9fee412c0a) -
  Keep editor mention email search and its picker layout enabled permanently after rollout.

## 30.22.1

### Patch Changes

- Updated dependencies

## 30.22.0

### Minor Changes

- [`baf51f921e546`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baf51f921e546) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.21.2

### Patch Changes

- [`92454b14aa1ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92454b14aa1ef) -
  Remove the `canvas-rovo-comment-sessions` feature gate from Canvas comment approvals and
  `@atlaskit/mention` agent mention avatar rendering.

## 30.21.1

### Patch Changes

- Updated dependencies

## 30.21.0

### Minor Changes

- [`9b99ce465ee6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b99ce465ee6a) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.20.6

### Patch Changes

- Updated dependencies

## 30.20.5

### Patch Changes

- Updated dependencies

## 30.20.4

### Patch Changes

- [`0c73d39e9b2b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c73d39e9b2b2) -
  Enable noUncheckedIndexedAccess in 125 Platform workspaces.
- Updated dependencies

## 30.20.3

### Patch Changes

- Updated dependencies

## 30.20.2

### Patch Changes

- [`273a9e0386194`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/273a9e0386194) -
  Remove the AI agent avatar feature gate for comment mentions. Mention avatars now always render
  the avatar appearance for the mention's app type, so agent mentions show a hexagon avatar.

## 30.20.1

### Patch Changes

- Updated dependencies

## 30.20.0

### Minor Changes

- [`0f51962642a00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f51962642a00) -
  Add optional callbacks for the first visible editable Mentions invite per picker and accepted
  panel selections. Editor supplies the current analytics event factory to both callbacks.

### Patch Changes

- Updated dependencies

## 30.19.0

### Minor Changes

- [`e9acaccc8c980`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9acaccc8c980) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.18.4

### Patch Changes

- Updated dependencies

## 30.18.3

### Patch Changes

- Updated dependencies

## 30.18.2

### Patch Changes

- [`ebcb6eb68d36b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebcb6eb68d36b) -
  Preserve mention user types when copying from rendered content.

## 30.18.1

### Patch Changes

- Updated dependencies

## 30.18.0

### Minor Changes

- [`56ada983101a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56ada983101a3) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.17.3

### Patch Changes

- Updated dependencies

## 30.17.2

### Patch Changes

- Updated dependencies

## 30.17.1

### Patch Changes

- [`933c72feac456`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/933c72feac456) -
  Remove the shipped platform_editor_agent_mentions_drop_one_fixes feature gate and retain the
  enabled behavior.
- Updated dependencies

## 30.17.0

### Minor Changes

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

### Patch Changes

- Updated dependencies

## 30.16.0

### Minor Changes

- [`f5dfa4ecd0b21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5dfa4ecd0b21) -
  Add an optional provider-owned inline invite option resolver for the
  inline_invite_from_mentions_v2 variation and let the host supply the invite popup width. Providers
  can decline the inline lookup synchronously to show the conventional invite row.

## 30.15.2

### Patch Changes

- Updated dependencies

## 30.15.1

### Patch Changes

- Updated dependencies

## 30.15.0

### Minor Changes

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

## 30.14.11

### Patch Changes

- Updated dependencies

## 30.14.10

### Patch Changes

- Updated dependencies

## 30.14.9

### Patch Changes

- Updated dependencies

## 30.14.8

### Patch Changes

- Updated dependencies

## 30.14.7

### Patch Changes

- Updated dependencies

## 30.14.6

### Patch Changes

- Updated dependencies

## 30.14.5

### Patch Changes

- [`bc30a3080998c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc30a3080998c) -
  Remove the `platform_editor_mention_avatar_observability` feature gate. Mention avatar failure
  observability is now always enabled.
- Updated dependencies

## 30.14.4

### Patch Changes

- Updated dependencies

## 30.14.3

### Patch Changes

- Updated dependencies

## 30.14.2

### Patch Changes

- Updated dependencies

## 30.14.1

### Patch Changes

- Updated dependencies

## 30.14.0

### Minor Changes

- [`da183d34466cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da183d34466cf) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.13.13

### Patch Changes

- Updated dependencies

## 30.13.12

### Patch Changes

- Updated dependencies

## 30.13.11

### Patch Changes

- Updated dependencies

## 30.13.10

### Patch Changes

- Updated dependencies

## 30.13.9

### Patch Changes

- Updated dependencies

## 30.13.8

### Patch Changes

- Updated dependencies

## 30.13.7

### Patch Changes

- Updated dependencies

## 30.13.6

### Patch Changes

- Updated dependencies

## 30.13.5

### Patch Changes

- Updated dependencies

## 30.13.4

### Patch Changes

- Updated dependencies

## 30.13.3

### Patch Changes

- Updated dependencies

## 30.13.2

### Patch Changes

- Updated dependencies

## 30.13.1

### Patch Changes

- Updated dependencies

## 30.13.0

### Minor Changes

- [`63508af3e9b36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63508af3e9b36) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.12.1

### Patch Changes

- Updated dependencies

## 30.12.0

### Minor Changes

- [`3997c7f684b32`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3997c7f684b32) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.11.2

### Patch Changes

- Updated dependencies

## 30.11.1

### Patch Changes

- Updated dependencies

## 30.11.0

### Minor Changes

- [`805e14e739a57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/805e14e739a57) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.10.5

### Patch Changes

- Updated dependencies

## 30.10.4

### Patch Changes

- Updated dependencies

## 30.10.3

### Patch Changes

- Updated dependencies

## 30.10.2

### Patch Changes

- Updated dependencies

## 30.10.1

### Patch Changes

- Updated dependencies

## 30.10.0

### Minor Changes

- [`af35384dea82b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af35384dea82b) -
  Use disabled mention colors for Rovo chips in the editor when
  `platform_editor_mention_rovo_special_visual` is enabled.

  Share disabled mention state change notifications between Confluence comments and Rovo Chat.

  Share mention-ID snapshot comparison and tracking between Confluence comments and Rovo Chat
  through the new `@atlaskit/mention/mention-id-change-tracker` utility. Each surface retains its
  own selection rules.

### Patch Changes

- Updated dependencies

## 30.9.2

### Patch Changes

- Updated dependencies

## 30.9.1

### Patch Changes

- Updated dependencies

## 30.9.0

### Minor Changes

- [`3d2733c4e7948`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d2733c4e7948) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.8.1

### Patch Changes

- [`a756e0d4e879f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a756e0d4e879f) -
  Render hexagonal agent avatars in mention pickers when canvas-rovo-comment-sessions is enabled.

## 30.8.0

### Minor Changes

- [`77aeba2398de1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77aeba2398de1) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.7.13

### Patch Changes

- Updated dependencies

## 30.7.12

### Patch Changes

- Updated dependencies

## 30.7.11

### Patch Changes

- Updated dependencies

## 30.7.10

### Patch Changes

- [`ab90c400d397a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab90c400d397a) -
  Apply corrected agent mention avatar geometry in both editor rendering paths for
  `canvas_agentic_experiences_master_exp` alongside `platform_editor_agent_hexagon_ui_fix`.
- Updated dependencies

## 30.7.9

### Patch Changes

- Updated dependencies

## 30.7.8

### Patch Changes

- [`f26f633c25699`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f26f633c25699) -
  Move Rovo chat mention visuals and their supporting identity resolution, SSR cache reads and Chat
  handoff metadata under platform_editor_mention_rovo_special_visual. Keep Rovo mention availability
  and task routing under platform_editor_mention_rovo.
- Updated dependencies

## 30.7.7

### Patch Changes

- Updated dependencies

## 30.7.6

### Patch Changes

- Updated dependencies

## 30.7.5

### Patch Changes

- Updated dependencies

## 30.7.4

### Patch Changes

- Updated dependencies

## 30.7.3

### Patch Changes

- Updated dependencies

## 30.7.2

### Patch Changes

- Updated dependencies

## 30.7.1

### Patch Changes

- Updated dependencies

## 30.7.0

### Minor Changes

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

### Patch Changes

- Updated dependencies

## 30.6.0

### Minor Changes

- [`6dfebc2196fe9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6dfebc2196fe9) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 30.5.2

### Patch Changes

- Updated dependencies

## 30.5.1

### Patch Changes

- Updated dependencies

## 30.5.0

### Minor Changes

- [`6467bc826c20f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6467bc826c20f) -
  Preserve mention userType in rendered HTML, including profile-card and disabled mentions, so
  copying from published pages into an editor retains the type behind
  platform_mention_preserve_user_type. Adds optional userType props to Mention and ResourcedMention,
  restricted to DEFAULT, SPECIAL, or APP, so existing callers remain compatible.

### Patch Changes

- Updated dependencies

## 30.4.1

### Patch Changes

- Updated dependencies

## 30.4.0

### Minor Changes

- [`5157e2c52cfcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5157e2c52cfcd) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 30.3.4

### Patch Changes

- Updated dependencies

## 30.3.3

### Patch Changes

- Updated dependencies

## 30.3.2

### Patch Changes

- Updated dependencies

## 30.3.1

### Patch Changes

- Updated dependencies

## 30.3.0

### Minor Changes

- [`d80c581b58fba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d80c581b58fba) -
  Add optional email to mention results and show it as small subtext when no byline is already
  shown, behind the platform_editor_mentions_email_search experiment's isEnabled parameter.

### Patch Changes

- Updated dependencies

## 30.2.9

### Patch Changes

- [`190c5847617e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/190c5847617e8) -
  Align agent mention avatar hexagon geometry with agent avatars behind the
  `platform_editor_agent_hexagon_ui_fix` experiment.

## 30.2.8

### Patch Changes

- Updated dependencies

## 30.2.7

### Patch Changes

- Updated dependencies

## 30.2.6

### Patch Changes

- Updated dependencies

## 30.2.5

### Patch Changes

- Updated dependencies

## 30.2.4

### Patch Changes

- Updated dependencies

## 30.2.3

### Patch Changes

- Updated dependencies

## 30.2.2

### Patch Changes

- Updated dependencies

## 30.2.1

### Patch Changes

- Updated dependencies

## 30.2.0

### Minor Changes

- [`ecf3db440cfba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ecf3db440cfba) -
  Add React 19 to the supported React and React DOM peer ranges while retaining React 18 support.
  Enable React 19 testing through the package development dependencies.

## 30.1.12

### Patch Changes

- Updated dependencies

## 30.1.11

### Patch Changes

- Updated dependencies

## 30.1.10

### Patch Changes

- Updated dependencies

## 30.1.9

### Patch Changes

- [`7375271ebdd21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7375271ebdd21) -
  Add an explicit error fallback to the mention UFO boundary while preserving retries on parent
  updates and UFO failure reporting.

  Replace mention analytics HOCs with hook wrappers while preserving event decoration and forwarded
  refs.

  Use the scoped React.JSX namespace for element type annotations.

## 30.1.8

### Patch Changes

- Updated dependencies

## 30.1.7

### Patch Changes

- Updated dependencies

## 30.1.6

### Patch Changes

- Updated dependencies

## 30.1.5

### Patch Changes

- Updated dependencies

## 30.1.4

### Patch Changes

- Updated dependencies

## 30.1.3

### Patch Changes

- Updated dependencies

## 30.1.2

### Patch Changes

- Updated dependencies

## 30.1.1

### Patch Changes

- Updated dependencies

## 30.1.0

### Minor Changes

- [`ef6d325af58d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef6d325af58d6) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 30.0.18

### Patch Changes

- Updated dependencies

## 30.0.17

### Patch Changes

- Updated dependencies

## 30.0.16

### Patch Changes

- Updated dependencies

## 30.0.15

### Patch Changes

- Updated dependencies

## 30.0.14

### Patch Changes

- Updated dependencies

## 30.0.13

### Patch Changes

- Updated dependencies

## 30.0.12

### Patch Changes

- Updated dependencies

## 30.0.11

### Patch Changes

- Updated dependencies

## 30.0.10

### Patch Changes

- Updated dependencies

## 30.0.9

### Patch Changes

- Updated dependencies

## 30.0.8

### Patch Changes

- Updated dependencies

## 30.0.7

### Patch Changes

- Updated dependencies

## 30.0.6

### Patch Changes

- [`534c9253b7fab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/534c9253b7fab) -
  Add operational mention avatar failure events and reasons behind
  `platform_editor_mention_avatar_observability`, covering image failures, provider failures,
  missing avatar URLs, and missing providers. Events identify the editor or renderer surface without
  adding mention user data. Successful image loads emit no events.
- Updated dependencies

## 30.0.5

### Patch Changes

- Updated dependencies

## 30.0.4

### Patch Changes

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

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 29.2.10

### Patch Changes

- Updated dependencies

## 29.2.9

### Patch Changes

- Updated dependencies

## 29.2.8

### Patch Changes

- Updated dependencies

## 29.2.7

### Patch Changes

- Updated dependencies

## 29.2.6

### Patch Changes

- [`90cc9e3c7fc0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90cc9e3c7fc0c) -
  Support gated dark-background styling for the configured Rovo Chat agent mention in editors and
  the renderer.

## 29.2.5

### Patch Changes

- Updated dependencies

## 29.2.4

### Patch Changes

- Updated dependencies

## 29.2.3

### Patch Changes

- Updated dependencies

## 29.2.2

### Patch Changes

- Updated dependencies

## 29.2.1

### Patch Changes

- Updated dependencies

## 29.2.0

### Minor Changes

- [`2bbc1c84de468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bbc1c84de468) -
  Expose direct entry points for existing mention resources and predicates, linking errors, site
  hooks, URL helpers, Pulse, and preview-panel detection. Existing entry points remain compatible.

### Patch Changes

- Updated dependencies

## 29.1.6

### Patch Changes

- Updated dependencies

## 29.1.5

### Patch Changes

- Updated dependencies

## 29.1.4

### Patch Changes

- Updated dependencies

## 29.1.3

### Patch Changes

- Updated dependencies

## 29.1.2

### Patch Changes

- Updated dependencies

## 29.1.1

### Patch Changes

- Updated dependencies

## 29.1.0

### Minor Changes

- [`e909670f087d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e909670f087d4) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 29.0.1

### Patch Changes

- Updated dependencies

## 29.0.0

### Major Changes

- [`9cc27b07a28d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cc27b07a28d0) -
  Change exports to adhere to Volt Component Standards

  Remove default exports from `@atlaskit/mention/mention-resource` and
  `@atlaskit/mention/presence-resource` Remove `@atlaskit/mention/typeahead`.

  For MentionResource use:

  ```
  import { MentionResource } from '@atlaskit/mention/mention-resource'
  ```

  For PresenceResource use:

  ```
  import { PresenceResource } from '@atlaskit/mention/presence-resource'
  ```

  For `@atlaskit/mention/typeahead` use:

  ```
  import { MentionPickerWithAnalytics } from '@atlaskit/mention/mention-picker';
  ```

## 28.0.11

### Patch Changes

- Updated dependencies

## 28.0.10

### Patch Changes

- Updated dependencies

## 28.0.9

### Patch Changes

- Updated dependencies

## 28.0.8

### Patch Changes

- Updated dependencies

## 28.0.7

### Patch Changes

- Updated dependencies

## 28.0.6

### Patch Changes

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

- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

### Major Changes

- [`c263d4de33054`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c263d4de33054) -
  Render retryable agent mention load errors in the typeahead menu behind
  `platform_editor_agent_mentions_rovo_query_timeout`.

## 27.19.11

### Patch Changes

- Updated dependencies

## 27.19.10

### Patch Changes

- Updated dependencies

## 27.19.9

### Patch Changes

- Updated dependencies

## 27.19.8

### Patch Changes

- [`5a0128690a065`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a0128690a065) -
  Add mention avatars to Rovo editor and renderer surfaces behind
  platform_editor_rovo_editor_mention_node_avatar

## 27.19.7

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

## 27.19.6

### Patch Changes

- Updated dependencies

## 27.19.5

### Patch Changes

- Updated dependencies

## 27.19.4

### Patch Changes

- Updated dependencies

## 27.19.3

### Patch Changes

- Updated dependencies

## 27.19.2

### Patch Changes

- Updated dependencies

## 27.19.1

### Patch Changes

- Updated dependencies

## 27.19.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 27.18.21

### Patch Changes

- Updated dependencies

## 27.18.20

### Patch Changes

- Updated dependencies

## 27.18.19

### Patch Changes

- Updated dependencies

## 27.18.18

### Patch Changes

- Updated dependencies

## 27.18.17

### Patch Changes

- Updated dependencies

## 27.18.16

### Patch Changes

- Updated dependencies

## 27.18.15

### Patch Changes

- Updated dependencies

## 27.18.14

### Patch Changes

- Updated dependencies

## 27.18.13

### Patch Changes

- Updated dependencies

## 27.18.12

### Patch Changes

- Updated dependencies

## 27.18.11

### Patch Changes

- Updated dependencies

## 27.18.10

### Patch Changes

- Updated dependencies

## 27.18.9

### Patch Changes

- Updated dependencies

## 27.18.8

### Patch Changes

- Updated dependencies

## 27.18.7

### Patch Changes

- Updated dependencies

## 27.18.6

### Patch Changes

- Updated dependencies

## 27.18.5

### Patch Changes

- Updated dependencies

## 27.18.4

### Patch Changes

- Updated dependencies

## 27.18.3

### Patch Changes

- Updated dependencies

## 27.18.2

### Patch Changes

- [`e7f1b919fb426`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7f1b919fb426) -
  Keep mention avatars and their error fallback vertically aligned and proportional to surrounding
  text, including headings, under the `platform_editor_mention_node_avatar` experiment.

## 27.18.1

### Patch Changes

- Updated dependencies

## 27.18.0

### Minor Changes

- [`febe6719dffd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/febe6719dffd4) -
  Apply Volt multi-export standards via `volt-migrate-package`. `@atlaskit/mention` already resolved
  its subpaths directly to `./src/*`, so the `exports` map is **unchanged** — all 24 public subpaths
  keep their existing targets. What changed is the module layout: multi-export modules were split so
  each shippable module owns a single export (for example `api/AbstractResource.ts`,
  `api/DefaultMentionNameResolver.ts`, `api/HttpError.ts`, `is-special-mention.ts`,
  `is-promise.ts`), with `@deprecated` compatibility re-exports left behind on the original module.

  ### No public API was removed

  Every symbol that moved is still exported from the subpath that previously exposed it, so existing
  imports keep working:

  ```ts
  // Still valid — no change required, but deprecated
  import { AbstractMentionResource } from '@atlaskit/mention/resource';
  ```

  A few subpaths now expose additional symbols as a result of the split:
  - `./analytics` — `MENTION_ANALYTICS_PREFIX`, `packageName`, `packageVersion`
  - `./mention-name-resolver` — the `Callback` and `Queue` types
  - `./presence-resource` — `PresenceResource` as a named export alongside its default

  ### Note for consumers that mock these modules

  Internal cross-module imports now point at the split modules rather than the module that used to
  declare everything. If your tests `jest.mock()` a `@atlaskit/mention` subpath to intercept a
  symbol that mention itself consumes internally, the mock may no longer take effect — mock the
  module that now owns the export instead.

## 27.17.1

### Patch Changes

- Updated dependencies

## 27.17.0

### Minor Changes

- [`6997a74055219`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6997a74055219) -
  Add profile card on hover in the mentions typeahead for agent mentions

## 27.16.0

### Minor Changes

- [`13e86ff9f1588`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13e86ff9f1588) -
  [ux] Display avatars for mention nodes.

### Patch Changes

- Updated dependencies

## 27.15.2

### Patch Changes

- Updated dependencies

## 27.15.1

### Patch Changes

- Updated dependencies

## 27.15.0

### Minor Changes

- [`50992b74009d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50992b74009d1) -
  Add InlineInvitePopup provider hook, replacing InlineInviteRecaptcha slot

### Patch Changes

- Updated dependencies

## 27.14.1

### Patch Changes

- Updated dependencies

## 27.14.0

### Minor Changes

- [`e801feda9c00b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e801feda9c00b) -
  [ux] Add `isAgentMention` to `@atlaskit/mention/types`, and mark agent mention items with a
  `data-mention-is-agent` attribute for typeahead spotlight targeting.
  ```ts
  import { isAgentMention } from '@atlaskit/mention/types';
  isAgentMention(mention); // true for AGENT userType, or APP with an agent appType
  ```

### Patch Changes

- Updated dependencies

## 27.13.2

### Patch Changes

- Updated dependencies

## 27.13.1

### Patch Changes

- Updated dependencies

## 27.13.0

### Minor Changes

- [`0adaa36b0a6bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0adaa36b0a6bc) -
  Add InlineInvitePopup provider hook, replacing InlineInviteRecaptcha slot

### Patch Changes

- Updated dependencies

## 27.12.11

### Patch Changes

- Updated dependencies

## 27.12.10

### Patch Changes

- Updated dependencies

## 27.12.9

### Patch Changes

- Updated dependencies

## 27.12.8

### Patch Changes

- Updated dependencies

## 27.12.7

### Patch Changes

- [`63f19f077a0d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63f19f077a0d1) -
  Consolidate mention avatar rollout controls under the rovo_chat_mention_agents experiment.
- Updated dependencies

## 27.12.6

### Patch Changes

- Updated dependencies

## 27.12.5

### Patch Changes

- Updated dependencies

## 27.12.4

### Patch Changes

- Updated dependencies

## 27.12.3

### Patch Changes

- Updated dependencies

## 27.12.2

### Patch Changes

- Updated dependencies

## 27.12.1

### Patch Changes

- Updated dependencies

## 27.12.0

### Minor Changes

- [`eb6534b29cb7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb6534b29cb7a) -
  [ux] Fix alignment of NameSectionStyle with AvatarStyle and Add spacing between mention typeahead
  sections

## 27.11.0

### Minor Changes

- [`7d37c14edffa7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d37c14edffa7) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 27.10.1

### Patch Changes

- Updated dependencies

## 27.10.0

### Minor Changes

- [`5228612e884f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5228612e884f4) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 27.9.0

### Minor Changes

- [`30f196e640e18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30f196e640e18) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 27.8.0

### Minor Changes

- [`7da4b354a3633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7da4b354a3633) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 27.7.2

### Patch Changes

- Updated dependencies

## 27.7.1

### Patch Changes

- Updated dependencies

## 27.7.0

### Minor Changes

- [`d6596dc895420`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6596dc895420) -
  Show a loading shimmer in the mention typeahead Agents section while the (slower) agent source
  resolves. The Rovo chat mention provider now emits a non-selectable loading placeholder in the
  agents slot until agents arrive (gated by rovo_chat_agent_selection); @atlaskit/mention renders it
  as a skeleton row, and the editor mention plugin guards it from selection/analytics.

### Patch Changes

- Updated dependencies

## 27.6.0

### Minor Changes

- [`2aa9853a2c07d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2aa9853a2c07d) -
  `ResourcedMention` and the editor-common `Mention` now accept an `isDisabled` (and
  `disabledTooltip`) prop, forwarding the disabled mention visual state through the layered mention
  components. A disabled mention bypasses the profile-card wrapper as it is non-interactive, while
  retaining a readable neutral visual treatment so meaningful mention text remains perceivable.

  Example usage:

  ```tsx
  <Mention
  	id="agent-2"
  	text="@Researcher"
  	isDisabled
  	disabledTooltip="Only one agent can be active at a time"
  />
  ```

  Used in Rovo chat to grey out inactive (non-responding) agent @mentions in sent user messages: the
  agent that responded to the turn stays fully styled while other mentioned agents render disabled.

## 27.5.2

### Patch Changes

- Updated dependencies

## 27.5.1

### Patch Changes

- Updated dependencies

## 27.5.0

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

## 27.4.0

### Minor Changes

- [`6d48bbf99477b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d48bbf99477b) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 27.3.0

### Minor Changes

- [`1e60d10b9bddf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e60d10b9bddf) -
  Fix agent mention chip not rendering as disabled after the last @-mentioned agent is dismissed via
  the input hat (TREX-1692). An agent chip is now enabled only when its id is the active agent
  (selectedAgentIds.at(-1)) and disabled otherwise; the rule is scoped to agent chips via the
  mention node's userType (now forwarded through MentionDisabledStateInput) so people mentions are
  never affected.

## 27.2.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 27.2.0

### Minor Changes

- [`404be770a2ccf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/404be770a2ccf) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 27.1.0

### Minor Changes

- [`5bf738fb98422`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5bf738fb98422) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

## 27.0.0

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

## 26.3.0

### Minor Changes

- [`e205c30ddd565`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e205c30ddd565) -
  Render Rovo agent avatars for agent mention suggestions.

## 26.2.0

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

## 26.1.0

### Minor Changes

- [`7567557c596c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7567557c596c7) -
  [ux] Update mention item styling platform_editor_agent_mentions

## 26.0.4

### Patch Changes

- [`2a75c1be2244e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a75c1be2244e) -
  Removed usage of @atlaskit/elements-test-helpers from tests
- Updated dependencies

## 26.0.3

### Patch Changes

- [`e0487eae0dec6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0487eae0dec6) -
  Removed skipped ssr tests
- Updated dependencies

## 26.0.2

### Patch Changes

- [`72290778b16ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72290778b16ca) -
  Enrol mixed platform packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform
- Updated dependencies

## 26.0.1

### Patch Changes

- Updated dependencies

## 26.0.0

### Major Changes

- [`041c8e5937beb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/041c8e5937beb) -
  Removed the `./i18n` package export, which was a duplicate of `./i18n/index` resolved via the
  `./i18n/*` wildcard. Consumers must now import the i18n entry point explicitly as
  `@atlaskit/mention/i18n/index` (or a specific locale, e.g. `@atlaskit/mention/i18n/en`). Removing
  the duplicate export ensures the canonical source for `@atlaskit/mention/i18n/*` resolves
  unambiguously to a single file.

## 25.1.0

### Minor Changes

- [`302503d41b736`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/302503d41b736) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 25.0.3

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- Updated dependencies

## 25.0.1

### Patch Changes

- [`01bfb2823034b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01bfb2823034b) -
  Expands automatic accessibility (a11y) Playwright test coverage for Platform
- Updated dependencies

## 25.0.0

### Major Changes

- [`deb3d6a6498e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/deb3d6a6498e8) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

## 24.6.5

### Patch Changes

- Updated dependencies

## 24.6.4

### Patch Changes

- [`2c91b4048c838`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c91b4048c838) -
  Bump i18n packages
- Updated dependencies

## 24.6.3

### Patch Changes

- Updated dependencies

## 24.6.2

### Patch Changes

- Updated dependencies

## 24.6.1

### Patch Changes

- [`608c375f6f9b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/608c375f6f9b9) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`

## 24.6.0

### Minor Changes

- [`f86d75095ae8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f86d75095ae8e) -
  Clean up mentions_custom_headers FG

## 24.5.5

### Patch Changes

- Updated dependencies

## 24.5.4

### Patch Changes

- Updated dependencies

## 24.5.3

### Patch Changes

- Updated dependencies

## 24.5.2

### Patch Changes

- [`570b29ea65e1d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/570b29ea65e1d) -
  [ux] [PTC-15461]: FG Cleanup - Remove team-avatar-in-mention-picker

## 24.5.1

### Patch Changes

- Updated dependencies

## 24.5.0

### Minor Changes

- [`7c31932dc85c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c31932dc85c7) -
  Adds ability to send custom headers to API requests and adds atl-attribution header to
  PresenceResource API requests

## 24.4.11

### Patch Changes

- Updated dependencies

## 24.4.10

### Patch Changes

- [`24eaee764c0df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24eaee764c0df) -
  [ux] Inline invites for mentions in editor.

## 24.4.9

### Patch Changes

- Updated dependencies

## 24.4.8

### Patch Changes

- [`64f80db3e663a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64f80db3e663a) -
  Add @atlassian/a11y-jest-testing to devDependencies.
- Updated dependencies

## 24.4.7

### Patch Changes

- Updated dependencies

## 24.4.6

### Patch Changes

- Updated dependencies

## 24.4.5

### Patch Changes

- Updated dependencies

## 24.4.4

### Patch Changes

- [`d14ea5f60b689`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d14ea5f60b689) -
  chore: migrate platform UI & component libraries icon imports from migration paths to core
- Updated dependencies

## 24.4.3

### Patch Changes

- [`20c95ab442102`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20c95ab442102) -
  Suppres no-literal-string-in-jsx

## 24.4.2

### Patch Changes

- Updated dependencies

## 24.4.1

### Patch Changes

- Updated dependencies

## 24.4.0

### Minor Changes

- [`7b39403f28495`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b39403f28495) -
  Clean up FG(mentions-migrate-react-dom) which migrates deprecated react-dom APIs findDOMNode,
  unmountComponentAtNode via usage of createPortal

## 24.3.3

### Patch Changes

- Updated dependencies

## 24.3.2

### Patch Changes

- Updated dependencies

## 24.3.1

### Patch Changes

- Updated dependencies

## 24.3.0

### Minor Changes

- [`af63bbf99740e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af63bbf99740e) -
  Migrate deprecated react-dom APIs to React 19 compatible: findDOMNode and unmountComponentAtNode
  behind FG(mentions-migrate-react-dom)

## 24.2.18

### Patch Changes

- [`56ac0cf74b37d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56ac0cf74b37d) -
  Migrated teams assets to new service

## 24.2.17

### Patch Changes

- [`411addc8f1770`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/411addc8f1770) -
  Migrate elements, search, smart-experiences, web-platform, forge, jql and bitbucket pkgs to use
  i18n NPM pkgs from Traduki
- Updated dependencies

## 24.2.16

### Patch Changes

- [`6fb79942fc3a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb79942fc3a5) -
  Internal changes to how borders are applied.

## 24.2.15

### Patch Changes

- Updated dependencies

## 24.2.14

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.

## 24.2.13

### Patch Changes

## 24.2.12

### Patch Changes

- Updated dependencies

## 24.2.11

### Patch Changes

- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 24.2.10

### Patch Changes

- Updated dependencies

## 24.2.9

### Patch Changes

- [`2af42ad93c3e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2af42ad93c3e0) -
  Internal changes to use tokens for border radius.
- Updated dependencies

## 24.2.8

### Patch Changes

- [`923fbc888ce4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/923fbc888ce4d) -
  Added empty local-config.ts file to fix atlaskit builds

## 24.2.7

### Patch Changes

- Updated dependencies

## 24.2.6

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 24.2.5

### Patch Changes

- Updated dependencies

## 24.2.4

### Patch Changes

- [#173636](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173636)
  [`22b85a186fb8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22b85a186fb8a) -
  SSR placeholder for mention profile card trigger

## 24.2.3

### Patch Changes

- Updated dependencies

## 24.2.2

### Patch Changes

- Updated dependencies

## 24.2.1

### Patch Changes

- Updated dependencies

## 24.2.0

### Minor Changes

- [#157101](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157101)
  [`22968df0284f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22968df0284f0) -
  We are testing the migration to the ADS Link component behind a feature flag. If this fix is
  successful it will be available in a later release.

## 24.1.5

### Patch Changes

- Updated dependencies

## 24.1.4

### Patch Changes

- [#142842](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142842)
  [`63265d6000c11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63265d6000c11) -
  Internal change to migrate to Compiled CSS-in-JS styling.

## 24.1.3

### Patch Changes

- Updated dependencies

## 24.1.2

### Patch Changes

- Updated dependencies

## 24.1.1

### Patch Changes

- Updated dependencies

## 24.1.0

### Minor Changes

- [#121564](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121564)
  [`3de01b4441aaf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3de01b4441aaf) -
  Team refreshed avatar support

## 24.0.3

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 24.0.1

### Patch Changes

- Updated dependencies

## 24.0.0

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

## 23.11.4

### Patch Changes

- Updated dependencies

## 23.11.3

### Patch Changes

- [#100905](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100905)
  [`09996c6135609`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/09996c6135609) -
  [EDF-2181] Cleanup platform_editor_ai_remove_mentions_record FF

## 23.11.2

### Patch Changes

- Updated dependencies

## 23.11.1

### Patch Changes

- Updated dependencies

## 23.11.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 23.10.0

### Minor Changes

- [#105029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105029)
  [`d32ea9117bf88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d32ea9117bf88) -
  Add support for React 18

## 23.9.0

### Minor Changes

- [#103277](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103277)
  [`38e621ec55cd4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/38e621ec55cd4) -
  Changed signature of optional prop (inviteXProductUser) with 1 more param. This is regarding
  CCEDITIONS-4746 (x-product-user-invite experiment). Project poster link -
  https://hello.atlassian.net/wiki/spaces/CV1/pages/3685626022/Project+poster+-+Cross+Product+User+Search+Invites

## 23.8.0

### Minor Changes

- [#101931](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101931)
  [`8a09e2cba1485`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8a09e2cba1485) -
  Changed signature of optional prop (inviteXProductUser) with 1 more param. This is regarding
  CCEDITIONS-4746 (x-product-user-invite experiment). Project poster link -

## 23.7.1

### Patch Changes

- Updated dependencies

## 23.7.0

### Minor Changes

- [#99344](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99344)
  [`fbeb84f180cd2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fbeb84f180cd2) -
  Added optional `isEligibleXProductUserInvite` and `inviteXProductUser` props which will be used in
  CCEDITIONS-4746 (x-product-user-invite experiment). Project poster link -
  https://hello.atlassian.net/wiki/spaces/CV1/pages/3685626022/Project+poster+-+Cross+Product+User+Search+Invites

## 23.6.0

### Minor Changes

- [#99487](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99487)
  [`8c482c8d11e99`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8c482c8d11e99) -
  [https://product-fabric.atlassian.net/browse/EDF-67](EDF-67) - remove
  /api/mentions/CLOUD_ID/record endpoint call

## 23.5.0

### Minor Changes

- [#98070](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98070)
  [`567bc6e27663e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/567bc6e27663e) -
  Adding option boolean flag isEligibleXProductUserInvite on MentionResourceConfig for
  CCEDITIONS-4746(x-product user search/invite) experiment

## 23.4.7

### Patch Changes

- [#178297](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178297)
  [`7abc8162b32ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7abc8162b32ab) -
  Internal changes to typography styles. There may be some minor visual changes to align with
  modernized typography styles.

## 23.4.6

### Patch Changes

- [#178053](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178053)
  [`cb318c8c28c26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb318c8c28c26) -
  Internal changes to typography.

## 23.4.5

### Patch Changes

- Updated dependencies

## 23.4.4

### Patch Changes

- Updated dependencies

## 23.4.3

### Patch Changes

- Updated dependencies

## 23.4.2

### Patch Changes

- Updated dependencies

## 23.4.1

### Patch Changes

- Updated dependencies

## 23.4.0

### Minor Changes

- [#161683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161683)
  [`f3f374290027a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f3f374290027a) -
  Adding en-zz locale support to elements package

## 23.3.4

### Patch Changes

- [#163815](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163815)
  [`c4cc01fa62da2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c4cc01fa62da2) -
  Typography uplift work

## 23.3.3

### Patch Changes

- Updated dependencies

## 23.3.2

### Patch Changes

- [#152012](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152012)
  [`30a69f02904da`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30a69f02904da) -
  [ED-23460] Make sure that error analytics in editor-plugin-mentions can fire by using actions from
  editor-plugin-analytics
  - **@atlaskit/editor-common**: Add types for `@atlaskit/editor-plugin-mentions` analytics
  - **@atlaskit/editor-plugin-mentions**: Switch to using `@atlaskit/editor-plugin-analytics`
    actions so that error events can be queued and fired consistently
  - **@atlaskit/mention**: Move some enums to the types file and export them so they can be used to
    type analytics events

## 23.3.1

### Patch Changes

- Updated dependencies

## 23.3.0

### Minor Changes

- [#144209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144209)
  [`8a016767c9e26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8a016767c9e26) -
  [ux] Enable new icons behind a feature flag.

## 23.2.3

### Patch Changes

- Updated dependencies

## 23.2.2

### Patch Changes

- Updated dependencies

## 23.2.1

### Patch Changes

- Updated dependencies

## 23.2.0

### Minor Changes

- [#104824](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104824)
  [`10443be28cedb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10443be28cedb) -
  converting tagged template syntax to object syntax for remanining styles from DSP-17626

### Patch Changes

- Updated dependencies

## 23.1.0

### Minor Changes

- [#105861](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105861)
  [`0dab14fe2ba2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0dab14fe2ba2) -
  Add callback to be called once mention resolver queue is empty

## 23.0.4

### Patch Changes

- [#104781](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104781)
  [`c1f5107a8905`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1f5107a8905) -
  Fix some mentions for the same user never loading in pages with many mentions

## 23.0.3

### Patch Changes

- [#98103](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98103)
  [`14c055a65f67`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14c055a65f67) -
  removed invite from mention experiment check

## 23.0.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 23.0.1

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 23.0.0

### Major Changes

- [#65974](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65974)
  [`edca08bd6e06`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/edca08bd6e06) -
  Migrate @atlaskit/mention to use declarative entry points. /\_constants public endpoint has been
  removed as part of the migration process.

### Patch Changes

- [#72162](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72162)
  [`dadc682d36ba`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dadc682d36ba) -
  Replace hardcoded values with space tokens

## 22.1.10

### Patch Changes

- [#57137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57137)
  [`9b9900944973`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9b9900944973) -
  Remove legacy theming logic from @atlaskit/date, @atlaskit/mention, @atlaskit/task-decision and
  @atlaskit/user-picker.

## 22.1.9

### Patch Changes

- Updated dependencies

## 22.1.8

### Patch Changes

- Updated dependencies

## 22.1.7

### Patch Changes

- [#42251](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42251)
  [`9c7b42127f6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9c7b42127f6) - Enrol
  `@atlaskit/mention` and `@atlaskit/link-provider` on push model in JFE.

## 22.1.6

### Patch Changes

- [#40715](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40715)
  [`eb792f21a58`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb792f21a58) - remove
  unused type paramater from setStateSafely

## 22.1.5

### Patch Changes

- [#39787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39787)
  [`6900f89eb0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6900f89eb0e) - Internal
  changes to use space tokens. There is no expected visual or behaviour change.

## 22.1.4

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 22.1.3

### Patch Changes

- [#37925](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37925)
  [`f01deb5e6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f01deb5e6ab) - Use
  injected env vars instead of version.json

## 22.1.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 22.1.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 22.1.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 22.0.1

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils

## 22.0.0

### Major Changes

- [#31299](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31299)
  [`6c543971074`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c543971074) - [ux]
  PTC-6520 remove team mention highlight

## 21.0.19

### Patch Changes

- Updated dependencies

## 21.0.18

### Patch Changes

- Updated dependencies

## 21.0.17

### Patch Changes

- [#29227](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29227)
  [`4ee60bafc6d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ee60bafc6d) -
  ED-16603: Remove tooltips from VR tests and make them opt in. To opt-in, add `allowedSideEffects`
  when loading the page.

## 21.0.16

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 21.0.15

### Patch Changes

- [#28090](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28090)
  [`9ace7f714e3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9ace7f714e3) - Handle
  new Teams ARI format in mentions

## 21.0.14

### Patch Changes

- Updated dependencies

## 21.0.13

### Patch Changes

- Updated dependencies

## 21.0.12

### Patch Changes

- [#26712](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26712)
  [`136542df4cf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/136542df4cf) - Changes
  restricted mention border color token to bold version and text color token to default one for
  better accessibility. Updated appearances only visible in applications configured to use the new
  Tokens API (currently in alpha).
- Updated dependencies

## 21.0.11

### Patch Changes

- [#27924](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27924)
  [`f14b977abd5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f14b977abd5) - Bump
  query-string to ^v7.1.3

## 21.0.10

### Patch Changes

- Updated dependencies

## 21.0.9

### Patch Changes

- [#26786](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26786)
  [`016d3039482`](https://bitbucket.org/atlassian/atlassian-frontend/commits/016d3039482) - Updates
  `@emotion/core` v10 to `@emotion/react` v11. There is no expected behavior change.

## 21.0.8

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 21.0.7

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 21.0.6

### Patch Changes

- Updated dependencies

## 21.0.5

### Patch Changes

- Updated dependencies

## 21.0.4

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`a424e62b264`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a424e62b264) - Changes
  to support Node 16 Typescript definitions from `@types/node`.

## 21.0.3

### Patch Changes

- [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 21.0.2

### Patch Changes

- Updated dependencies

## 21.0.1

### Patch Changes

- [#19618](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19618)
  [`9120f857a67`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9120f857a67) - Remove
  react-intl v2 from dev dependencies
- [`6ee0b5cac9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee0b5cac9a) - Mention
  lozenge component rendering performance/reliability is now tracked
- [`62edf20ab1e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/62edf20ab1e) - Migrates
  all usage of brand tokens to either selected or information tokens. This change is purely for
  semantic reasons, there are no visual or behavioural changes.
- Updated dependencies

## 21.0.0

### Major Changes

- [#19019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19019)
  [`c5d52f78847`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c5d52f78847) -
  Extracting smart-mention-resource into its own private package

### Patch Changes

- Updated dependencies

## 20.0.0

### Major Changes

- [#18526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18526)
  [`ee723e753de`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ee723e753de) -
  [UR-3222]: Upgrade to intl v5. To consume Mentions, you will need a react-intl v5 intl provider

### Minor Changes

- [#16752](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16752)
  [`0e32e4669ae`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0e32e4669ae) - Internal
  changes to migrate package from 'styled-components' to @emotion. There should be no change to the
  UX.

### Patch Changes

- [`9ec7ba1a899`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9ec7ba1a899) - [ux] Add
  interaction state tokens to mention.
- [`36d7a940820`](https://bitbucket.org/atlassian/atlassian-frontend/commits/36d7a940820) - Async
  load heavy dependencies and assets for Mention and MentionItem
- [`a6260fbc145`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a6260fbc145) - Fix for
  ref not being provided back when using MentionPicker
- [`112cd3a4024`](https://bitbucket.org/atlassian/atlassian-frontend/commits/112cd3a4024) -
  TeamMentionHighlight is now lazy loaded
- Updated dependencies

## 19.9.6

### Patch Changes

- [#17475](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17475)
  [`c55c736ecea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c55c736ecea) - Patch
  VULN AFP-3486 AFP-3487 AFP-3488 AFP-3489

## 19.9.5

### Patch Changes

- [#16666](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16666)
  [`6344bc53c4e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6344bc53c4e) - Remove
  bulk imports in mentions

## 19.9.4

### Patch Changes

- [#16169](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16169)
  [`e770c0c16d9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e770c0c16d9) - Remove
  non-prod API configs from mentions, and update docs to mock out API calls.

## 19.9.3

### Patch Changes

- [#16445](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16445)
  [`d1ed723c1e0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d1ed723c1e0) - Fix bug
  where includeTeams in smartMentionResource was not being passed in correctly

## 19.9.2

### Patch Changes

- [#15889](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15889)
  [`570ccaa00bd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/570ccaa00bd) - Add the
  ability for users in Default Mention Name Resolver to be nullable

## 19.9.1

### Patch Changes

- [#15454](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15454)
  [`a92e3bdb515`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a92e3bdb515) - Relaxed
  product enum typing to take in any string

## 19.9.0

### Minor Changes

- [#15112](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15112)
  [`e65ada9dbbb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e65ada9dbbb) - Debounce
  MentionResource when debounceTime is passed in

## 19.8.1

### Patch Changes

- [#14944](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14944)
  [`e5e658bc51d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e5e658bc51d) - Fix for
  mention default name provider using an incorrect API endpoint when no baseUrl was supplied to
  SmartMentionResource

## 19.8.0

### Minor Changes

- [#14604](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14604)
  [`9871a89fe5d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9871a89fe5d) -
  SmartMentionResource now has a default name resolver if one is not provided. You can still provide
  the `mentionNameResolver` in the config when instantiating SmartMentionResource if a custom name
  resolver is needed.

## 19.7.2

### Patch Changes

- Updated dependencies

## 19.7.1

### Patch Changes

- [#14494](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14494)
  [`4ac918aad80`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ac918aad80) - Added
  helper documentation for easier onboarding onto Atlaskit Editor

## 19.7.0

### Minor Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`71bb1bb3cd0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/71bb1bb3cd0) -
  [ED-12933] Export min height mentions to improve rendering performance on editor typeahead

### Patch Changes

- Updated dependencies

## 19.6.4

### Patch Changes

- Updated dependencies

## 19.6.3

### Patch Changes

- [#11649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11649)
  [`52e7807e543`](https://bitbucket.org/atlassian/atlassian-frontend/commits/52e7807e543) - Fixed
  English translations for team counts

## 19.6.2

### Patch Changes

- [#10978](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10978)
  [`56ffe4d3c5a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56ffe4d3c5a) - Add
  optional MentionNameResolver to SmartMentionResource config

## 19.6.1

### Patch Changes

- [#10230](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10230)
  [`f5eba1a5c71`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f5eba1a5c71) - ED-11989
  fixed mention displaying old cached name
- Updated dependencies

## 19.6.0

### Minor Changes

- [#9756](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9756)
  [`f042eac9bf1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f042eac9bf1) - Add
  SmartMentionResource to mentions with editor-core example

### Patch Changes

- Updated dependencies

## 19.5.1

### Patch Changes

- [#10035](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10035)
  [`3274237a5be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3274237a5be) - [ux]
  reverted changes in ED-11939

## 19.5.0

### Minor Changes

- [#9780](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9780)
  [`c49d543a921`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c49d543a921) - Only
  restrict mentions view if UserAccessLevel is set to NONE

## 19.4.1

### Patch Changes

- [#9510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9510)
  [`d5b0036f8c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d5b0036f8c5) - Updated
  LozengeProps type to accept React.ReactNode instead of string. This makes it easier to pass in
  translations to this component from the consumer.

## 19.4.0

### Minor Changes

- [#9083](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9083)
  [`3dae9ea0c02`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3dae9ea0c02) -
  MentionItem now accepts and renders Lozenges when provided with a LozengeProps type object - ex. {
  text: 'GUEST', appearance: 'new' }. Previously, it only accepted a string.

### Patch Changes

- [`967aa365eff`](https://bitbucket.org/atlassian/atlassian-frontend/commits/967aa365eff) - [ux]
  ED-11939: fix mentions showing the wrong name after unselect
- [`b0ac0fc993d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b0ac0fc993d) -
  Transferring mentions package ownership to Search & Smarts
- Updated dependencies

## 19.3.1

### Patch Changes

- [#8644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8644)
  [`178e91b75ad`](https://bitbucket.org/atlassian/atlassian-frontend/commits/178e91b75ad) -
  PL-AFDD-JOB1-158 Add translations for new messages
- Updated dependencies

## 19.3.0

### Minor Changes

- [#8178](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8178)
  [`cafde5bbe21`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cafde5bbe21) - [ux]
  Added Team prefix to teams in the mention list to increase clarity.
- [`43b2f925f0b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/43b2f925f0b) - Add
  optional attributes to mentionProvider analytics callback

### Patch Changes

- Updated dependencies

## 19.2.0

### Minor Changes

- [#7762](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7762)
  [`7ddbf962bd9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ddbf962bd9) - [ux]
  Updated and added new translations

## 19.1.2

### Patch Changes

- [#6571](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6571)
  [`05757c917b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/05757c917b) - taking
  config.productName into mentionResource
- [`dd91541afe`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dd91541afe) - [ux]
  Further improvements on the invite from mention experiment

## 19.1.1

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 19.1.0

### Minor Changes

- [#6228](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6228)
  [`22791ceed0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/22791ceed0) - [ux] -
  added new properites in MentionResource interface to support invite from mention experiment
  - updated util-data-test/mention to enable invite from mention experiment
  - added invite from mention experiment logic into editor-core

## 19.0.9

### Patch Changes

- [#5516](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5516)
  [`dcd6b0ecfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dcd6b0ecfb) - Fix React
  warning: should not setState on unmounted component
- Updated dependencies

## 19.0.8

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 19.0.7

### Patch Changes

- Updated dependencies

## 19.0.6

### Patch Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`c0533f4b35`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0533f4b35) - Upgrade
  analytics-next to prevent event loss
  (https://hello.atlassian.net/wiki/spaces/AFP/blog/2020/08/26/828144759/ACTION+REQUIRED+-+upgrade+analytics-next+to+prevent+event+loss)
- Updated dependencies

## 19.0.5

### Patch Changes

- [#4932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4932)
  [`bee2157c1b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bee2157c1b) - Remove
  usage of @atlaskit/util-common-test package

## 19.0.4

### Patch Changes

- Updated dependencies

## 19.0.3

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 19.0.2

### Patch Changes

- [#3369](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3369)
  [`d03bff2147`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d03bff2147) - updated
  translations

## 19.0.1

### Patch Changes

- Updated dependencies

## 19.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 18.18.3

### Patch Changes

- [#2576](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2576)
  [`fc83c36503`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fc83c36503) - Update
  translation files via Traduki build

## 18.18.2

### Patch Changes

- [#2959](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2959)
  [`64e7f3f077`](https://bitbucket.org/atlassian/atlassian-frontend/commits/64e7f3f077) - Bump
  dependency query-string to ^5.1.0

## 18.18.1

### Patch Changes

- Updated dependencies

## 18.18.0

### Minor Changes

- [minor][53ebcdb974](https://bitbucket.org/atlassian/atlassian-frontend/commits/53ebcdb974):

  Adding analytics metrics for PTC SLIs

### Patch Changes

- Updated dependencies
  [dae900bf82](https://bitbucket.org/atlassian/atlassian-frontend/commits/dae900bf82):
- Updated dependencies
  [4bec09aa74](https://bitbucket.org/atlassian/atlassian-frontend/commits/4bec09aa74):
- Updated dependencies
  [d63888b5e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/d63888b5e5):
- Updated dependencies
  [8c9e4f1ec6](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c9e4f1ec6):
- Updated dependencies
  [bdf25b1c4c](https://bitbucket.org/atlassian/atlassian-frontend/commits/bdf25b1c4c):
- Updated dependencies
  [645918eda6](https://bitbucket.org/atlassian/atlassian-frontend/commits/645918eda6):
- Updated dependencies
  [fad8a16962](https://bitbucket.org/atlassian/atlassian-frontend/commits/fad8a16962):
  - @atlaskit/build-utils@2.6.4
  - @atlaskit/editor-test-helpers@11.0.0
  - @atlaskit/docs@8.5.0

## 18.17.0

### Minor Changes

- [minor][0732eedea7](https://bitbucket.org/atlassian/atlassian-frontend/commits/0732eedea7):

  Adding analytics for mention providers

### Patch Changes

- Updated dependencies
  [66dcced7a0](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dcced7a0):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [0732eedea7](https://bitbucket.org/atlassian/atlassian-frontend/commits/0732eedea7):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [eea5e9bd8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eea5e9bd8c):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [5e3aab8e77](https://bitbucket.org/atlassian/atlassian-frontend/commits/5e3aab8e77):
  - @atlaskit/docs@8.4.0
  - @atlaskit/icon@20.1.0
  - @atlaskit/util-data-test@13.1.2
  - @atlaskit/editor-test-helpers@10.6.1
  - @atlaskit/avatar@17.1.9
  - @atlaskit/button@13.3.9
  - @atlaskit/lozenge@9.1.6
  - @atlaskit/tooltip@15.2.5

## 18.16.2

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/analytics-next@6.3.5
  - @atlaskit/avatar@17.1.7
  - @atlaskit/button@13.3.7
  - @atlaskit/icon@20.0.1
  - @atlaskit/lozenge@9.1.4
  - @atlaskit/theme@9.5.1
  - @atlaskit/tooltip@15.2.3
  - @atlaskit/editor-test-helpers@10.5.1
  - @atlaskit/analytics-gas-types@4.0.13
  - @atlaskit/elements-test-helpers@0.6.7
  - @atlaskit/util-data-test@13.1.1
  - @atlaskit/util-service-support@5.0.1

## 18.16.1

### Patch Changes

- Updated dependencies
  [3b19e30129](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b19e30129):
- Updated dependencies
  [fe4eaf06fc](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe4eaf06fc):
- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
- Updated dependencies
  [b9dc265bc9](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9dc265bc9):
  - @atlaskit/editor-test-helpers@10.5.0
  - @atlaskit/icon@20.0.0
  - @atlaskit/avatar@17.1.6
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6
  - @atlaskit/tooltip@15.2.2

## 18.16.0

### Minor Changes

- [minor][49fbe3d3bf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49fbe3d3bf):

  MentionProvider can be consumed directly from `@atlaskit/mention/types` entry point

### Patch Changes

- Updated dependencies
  [c1d4898af5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c1d4898af5):
- Updated dependencies
  [3c0f6feee5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3c0f6feee5):
- Updated dependencies
  [10425b84b4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/10425b84b4):
- Updated dependencies
  [f9c291923c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c291923c):
- Updated dependencies
  [926798632e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/926798632e):
  - @atlaskit/icon@19.0.11
  - @atlaskit/theme@9.3.0
  - @atlaskit/editor-test-helpers@10.3.0

## 18.15.8

### Patch Changes

- [patch][d222c2b987](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d222c2b987):

  Theme has been converted to Typescript. Typescript consumers will now get static type safety. Flow
  types are no longer provided.

  ### Breaking

  ** getTokens props changes ** When defining the value function passed into a ThemeProvider, the
  getTokens parameter cannot be called without props; if no props are provided an empty object `{}`
  must be passed in:

  ```javascript
  <CustomTheme.Provider
    value={t => ({ ...t(), backgroundColor: '#333'})}
  >
  ```

  becomes:

  ```javascript
  <CustomTheme.Provider
    value={t => ({ ...t({}), backgroundColor: '#333'})}
  >
  ```

  ** Color palette changes ** Color palettes have been moved into their own file. Users will need to
  update imports from this:

  ```javascript
  import { colors } from '@atlaskit/theme';

  colors.colorPalette('8');
  ```

  to this:

  ```javascript
  import { colorPalette } from '@atlaskit/theme';

  colorPalette.colorPalette('8');
  ```

  or for multi entry-point users:

  ```javascript
  import * as colors from '@atlaskit/theme/colors';

  colors.colorPalette('8');
  ```

  to this:

  ```javascript
  import * as colorPalettes from '@atlaskit/theme/color-palette';

  colorPalettes.colorPalette('8');
  ```

## 18.15.7

- Updated dependencies
  [42a92cad4e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/42a92cad4e):
  - @atlaskit/util-data-test@13.0.1
  - @atlaskit/util-service-support@5.0.0

## 18.15.6

### Patch Changes

- [patch][d04ac087fc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d04ac087fc):

  Handle query parameters for operations in mentions

## 18.15.5

- Updated dependencies
  [bd94b1d552](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bd94b1d552):
- Updated dependencies
  [ae4f336a3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae4f336a3a):
  - @atlaskit/util-data-test@13.0.0
  - @atlaskit/i18n-tools@0.6.0
  - @atlaskit/util-service-support@4.1.0
  - @atlaskit/editor-test-helpers@10.1.2

## 18.15.4

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 18.15.3

### Patch Changes

- [patch][a2d0043716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2d0043716):

  Updated version of analytics-next to fix potential incompatibilities with TS 3.6

## 18.15.2

- Updated dependencies
  [80adfefba2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80adfefba2):
  - @atlaskit/editor-test-helpers@10.0.0

## 18.15.1

- Updated dependencies
  [8d0f37c23e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8d0f37c23e):
  - @atlaskit/avatar@17.0.0
  - @atlaskit/theme@9.2.2

## 18.15.0

### Minor Changes

- [minor][c6efb2f5b6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c6efb2f5b6):

  Prefix the legacy lifecycle methods with UNSAFE\_\* to avoid warning in React 16.9+

  More information about the deprecation of lifecycles methods can be found here:
  https://reactjs.org/blog/2018/03/29/react-v-16-3.html#component-lifecycle-changes

## 18.14.4

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 18.14.3

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 18.14.2

### Patch Changes

- [patch][926b43142b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/926b43142b):

  Analytics-next has been converted to Typescript. Typescript consumers will now get static type
  safety. Flow types are no longer provided. No behavioural changes.

  **Breaking changes**
  - `withAnalyticsForSumTypeProps` alias has been removed, please use `withAnalyticsEvents`
  - `AnalyticsContextWrappedComp` alias has been removed, please use `withAnalyticsContext`

  **Breaking changes to TypeScript annotations**
  - `withAnalyticsEvents` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - `withAnalyticsContext` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - Type `WithAnalyticsEventProps` has been renamed to `WithAnalyticsEventsProps` to match source
    code
  - Type `CreateUIAnalyticsEventSignature` has been renamed to `CreateUIAnalyticsEvent` to match
    source code
  - Type `UIAnalyticsEventHandlerSignature` has been renamed to `UIAnalyticsEventHandler` to match
    source code
  - Type `AnalyticsEventsPayload` has been renamed to `AnalyticsEventPayload`
  - Type `ObjectType` has been removed, please use `Record<string, any>` or `[key: string]: any`
  - Type `UIAnalyticsEventInterface` has been removed, please use `UIAnalyticsEvent`
  - Type `AnalyticsEventInterface` has been removed, please use `AnalyticsEvent`
  - Type `CreateAndFireEventFunction` removed and should now be inferred by TypeScript
  - Type `AnalyticsEventUpdater` removed and should now be inferred by TypeScript

## 18.14.1

### Patch Changes

- [patch][84b795279d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84b795279d):

  TEAMS-626 : Adding translations for team mention spotlight

## 18.14.0

### Minor Changes

- [minor][a22fc8004f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a22fc8004f):

  TEAMS-618 : Exporting Team mention spotlight with correct name

## 18.13.0

### Minor Changes

- [minor][9b83fdea35](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9b83fdea35):

  TEAMS-618 : Rename Team mention spotlight to Team Mention Highlight

## 18.12.0

### Minor Changes

- [minor][fe1a882fbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fe1a882fbb):

  TEAMS-602 : Can pass the team creation link from confluence as an optional parameter to the Team
  Mention Spotlight

## 18.11.4

### Patch Changes

- [patch][2f62d55150](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2f62d55150):

  The mention spotlight can take a context path, and fixing a bug with on-click for the create team
  link

## 18.11.3

### Patch Changes

- [patch][c72cca2853](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c72cca2853):

  Added analytics when user clicks the create team link

## 18.11.2

### Patch Changes

- [patch][b4d2284e01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b4d2284e01):

  Added analytics on spotlight viewed.

## 18.11.1

### Patch Changes

- [patch][23f9c8ff08](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/23f9c8ff08):

  Added analytics on closing team mention spotlight

## 18.11.0

### Minor Changes

- [minor][cda47d4480](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cda47d4480):

  TEAMS-623 : Before this fix, when Spotlight was being rendered for the 5th time, it briefly
  appeared and then disappeared. This change fixes that.

## 18.10.0

### Minor Changes

- [minor][e81d32fe9a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e81d32fe9a):

  TEAMS-588 : Refactors the Team Spotlight ( which is used in mention typeahead for Fabric Editor
  and TinyMCE editor). Now can close the spotlight from Fabric Editor by clicking on the x button.

## 18.9.0

### Minor Changes

- [minor][06cfea0870](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06cfea0870):

  TEAMS-549 : Adding capability to show a spotlight in Fabric Editor

## 18.8.0

### Minor Changes

- [minor][2d8dd7bc30](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2d8dd7bc30):

  Now able to take a prop that will show a feature highlight

## 18.7.3

### Patch Changes

- [patch][9f8ab1084b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f8ab1084b):

  Consume analytics-next ts type definitions as an ambient declaration.

## 18.7.2

### Patch Changes

- [patch][bbff8a7d87](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bbff8a7d87):

  Fixes bug, missing version.json file

## 18.7.1

### Patch Changes

- [patch][18dfac7332](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18dfac7332):

  In this PR, we are:
  - Re-introducing dist build folders
  - Adding back cjs
  - Replacing es5 by cjs and es2015 by esm
  - Creating folders at the root for entry-points
  - Removing the generation of the entry-points at the root Please see this
    [ticket](https://product-fabric.atlassian.net/browse/BUILDTOOLS-118) or this
    [page](https://hello.atlassian.net/wiki/spaces/FED/pages/452325500/Finishing+Atlaskit+multiple+entry+points)
    for further details

## 18.7.0

### Minor Changes

- [minor][64b87b4ecb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/64b87b4ecb):

  TEAMS-544 : Releasing the initial version of the Mention Spotlight

## 18.6.3

### Patch Changes

- [patch][d0db01b410](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d0db01b410):

  TypeScript users of withAnalyticsEvents and withAnalyticsContext are now required to provide props
  as a generic type. This is so that TypeScript can correctly calculate the props and defaultProps
  of the returned component.

  Before:

  ```typescript
  withAnalyticsEvents()(Button) as ComponentClass<Props>;
  ```

  After:

  ```typescript
  withAnalyticsEvents<Props>()(Button);
  ```

## 18.6.2

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/docs@8.1.3
  - @atlaskit/avatar@16.0.6
  - @atlaskit/tooltip@15.0.2
  - @atlaskit/editor-test-helpers@9.5.2
  - @atlaskit/icon@19.0.0

## 18.6.1

### Patch Changes

- [patch][227431f9cb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/227431f9cb):

  FS-4028 - Update translations for mention component

## 18.6.0

### Minor Changes

- [minor][58dd589a04](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58dd589a04):

  Update TeamMentionResource to accept teamLinkResolver option which is used to construct a team
  link. Fix missing userId of user mentions in analytics in editor-core

## 18.5.0

### Minor Changes

- [minor][2d1c3db523](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2d1c3db523):

  FS-3986 - Support analytics for mention hydration.

## 18.4.2

### Patch Changes

- [patch][b23479c7ba](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b23479c7ba):

  fix i18n-tools validation error on try/catch

## 18.4.1

### Patch Changes

- [patch][434b2688af](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/434b2688af):

  Update translation

## 18.4.0

### Minor Changes

- [minor][11cb8d8626](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/11cb8d8626):
  - Remove @atlaskit/analytics dependency.

## 18.3.3

### Patch Changes

- [patch][ac95568398](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ac95568398):
  - Some messages are never pushed to Transifex so we need to run `yarn i18n:push && yarn i18n:pull`
    again

## 18.3.2

- Updated dependencies
  [67f06f58dd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/67f06f58dd):
  - @atlaskit/avatar@16.0.4
  - @atlaskit/icon@18.0.1
  - @atlaskit/tooltip@15.0.0

## 18.3.1

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/docs@8.1.2
  - @atlaskit/avatar@16.0.3
  - @atlaskit/tooltip@14.0.3
  - @atlaskit/editor-test-helpers@9.3.9
  - @atlaskit/icon@18.0.0

## 18.3.0

### Minor Changes

- [minor][0b55c3b421](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0b55c3b421):

  FS-3244 - Add support for resolving mention names client-side

## 18.2.1

- Updated dependencies
  [ed41cac6ac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ed41cac6ac):
  - @atlaskit/theme@9.0.3
  - @atlaskit/lozenge@9.0.0

## 18.2.0

- [minor][a0d5982270](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a0d5982270):
  - Don't display nickname in mention list if it is the same as name.

## 18.1.0

- [minor][5e4ff01e4c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5e4ff01e4c):
  - Fix typeahead re-rendering when moving mouse

  Breaking change -> TypeAheadItem:

  ```ts
  export type TypeAheadItemRenderProps = {
  	onClick: () => void;

  	// BREAKING CHANGE
  	// onMouseMove -> onHover
  	onHover: () => void;

  	isSelected: boolean;
  };

  export type TypeAheadItem = {
  	/*...*/
  	render?: (
  		props: TypeAheadItemRenderProps,
  	) => React.ReactElement<TypeAheadItemRenderProps> | null;
  	/*...*/
  };
  ```

  Items returned from `QuickInsertProvider#getItems` method that have custom `render` function will
  now get `onHover` instead of `onMouseMove`.

## 18.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

## 17.6.9

- [patch][d3cad2622e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d3cad2622e):
  - Removes babel-runtime in favour of @babel/runtime

## 17.6.8

- [patch][0a4ccaafae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a4ccaafae):
  - Bump tslib

## 17.6.7

- Updated dependencies
  [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
  - @atlaskit/docs@7.0.3
  - @atlaskit/avatar@15.0.4
  - @atlaskit/icon@16.0.9
  - @atlaskit/lozenge@7.0.2
  - @atlaskit/tooltip@13.0.4
  - @atlaskit/theme@8.1.7

## 17.6.6

- [patch][3f28e6443c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f28e6443c):
  - @atlaskit/analytics-next-types is deprecated. Now you can use types for @atlaskit/analytics-next
    supplied from itself.

## 17.6.5

- [patch][ddb3238b1c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ddb3238b1c):
  - TEAMS-396 : Changing byline logic for mention

## 17.6.4

- [patch][d13fad66df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13fad66df):
  - Enable esModuleInterop for typescript, this allows correct use of default exports

## 17.6.3

- [patch][14b89652d7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/14b89652d7):
  - TEAMS-364 : Renaming the missed test files in the previous PR

## 17.6.2

- [patch][c8b669eaec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c8b669eaec):
  - TEAMS-364 : Renaming Team mention description highlight classes to Byline

## 17.6.1

- [patch][d26570e3b5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d26570e3b5):
  - Update i18n for team mention
  - Fix a bug in team mention: missing https protocol in team link

## 17.6.0

- [minor][b31086fcf6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b31086fcf6):
  - Add additional entry points for selective imports of mention components

## 17.5.0

- [minor][b0210d7ccc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0210d7ccc):
  - reset jest modules before hydration

## 17.4.0

- [minor][1affe17dc4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1affe17dc4):
  - add analytics events for team mention

## 17.3.0

- [minor][073320a681](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/073320a681):
  - Improve TeamMentionResource, both team and user requests are not blocked together

## 17.2.0

- [patch][5ca3696b14](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ca3696b14):
  - TEAMS-319 : Render member counts and whether team includes you in byline

- [minor][b8b55dc6ae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b8b55dc6ae):
  - TEAMS-319 : Render member counts and whether team includes you in byline

## 17.1.1

- [patch][1bcaa1b991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bcaa1b991):
  - Add npmignore for index.ts to prevent some jest tests from resolving that instead of index.js

## 17.1.0

- [minor][b684722884](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b684722884):
  - improvement of SSR tests and examples for Fabric Elements

## 17.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - Dropped ES5 distributables from the typescript packages

## 16.4.0

- [minor][fb679d390f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fb679d390f):
  - Add a new TeamMenioResource for @atlaskit/mention package. That allows to fetch teams data for
    mention from a team service (Legion service)

## 16.3.0

- [minor][7261577953](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7261577953):
  - use @atlaskit/ssr to ssr/hydrate mention examples

## 16.2.2

- Updated dependencies
  [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - @atlaskit/icon@16.0.4
  - @atlaskit/analytics-gas-types@3.2.5
  - @atlaskit/util-data-test@10.2.3
  - @atlaskit/util-service-support@3.1.1
  - @atlaskit/docs@7.0.0
  - @atlaskit/analytics-next@4.0.0
  - @atlaskit/analytics@5.0.0
  - @atlaskit/avatar@15.0.0
  - @atlaskit/lozenge@7.0.0
  - @atlaskit/theme@8.0.0
  - @atlaskit/tooltip@13.0.0

## 16.2.1

- Updated dependencies
  [4af5bd2a58](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4af5bd2a58):
  - @atlaskit/editor-test-helpers@7.0.0

## 16.2.0

- [minor][ef368572dc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ef368572dc):
  - Update types for @atlaskit/mention

## 16.1.0

- [minor][0f3f9f0992](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0f3f9f0992):
  - Fix context identifiers not being passed to mention provider's calls. MentionProvider interface
    was updated to include the optional contextIdentifier parameter in filter and
    recordMentionSelection methods.

## 16.0.1

- Updated dependencies
  [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
  - @atlaskit/docs@6.0.1
  - @atlaskit/avatar@14.1.8
  - @atlaskit/tooltip@12.1.15
  - @atlaskit/icon@16.0.0

## 16.0.0

- [major][0c116d6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0c116d6):
  - Removed client-side indexed cache of mention results. Also removed method 'getUsersInContext'
    from MentionResourceConfig, 'remoteSearch' from MentionStats and 'weight' from
    MentionDescription. If you used to use them, simply remove any references to them.

## 15.3.0

- [minor][c238c00](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c238c00):
  - added i18n support to mentions

- [minor][3b1de17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3b1de17):
  - added i18n translated files

## 15.2.2

- [patch][0f19693](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0f19693):
  - added tests for xregexp transformer, updated README and simplified code

- [patch][b789b3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b789b3a):
  - removed xregexp library dependency from emoji and mention components, added xregexp-transformer
    package to compile xregexp expressions to unicode charsets

## 15.2.1

- [patch][cae5adb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cae5adb):
  - UR-197: Add queryLength to mentionTypeahead rendered event

## 15.2.0

- [minor][f62557c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f62557c):
  - ED-5888 Add dark mode for mention

## 15.1.9

- [patch][b81da9b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b81da9b):
  - Fix typescript types to support strictFunctionTypes

## 15.1.8

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/analytics@4.0.7
  - @atlaskit/analytics-next@3.1.2
  - @atlaskit/avatar@14.1.7
  - @atlaskit/icon@15.0.2
  - @atlaskit/lozenge@6.2.4
  - @atlaskit/theme@7.0.1
  - @atlaskit/tooltip@12.1.13
  - @atlaskit/analytics-gas-types@3.2.3
  - @atlaskit/util-data-test@10.0.25
  - @atlaskit/util-service-support@3.0.5
  - @atlaskit/docs@6.0.0

## 15.1.7

- Updated dependencies [d13242d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13242d):
  - @atlaskit/docs@5.2.3
  - @atlaskit/icon@15.0.1
  - @atlaskit/tooltip@12.1.12
  - @atlaskit/theme@7.0.0
  - @atlaskit/avatar@14.1.6
  - @atlaskit/lozenge@6.2.3

## 15.1.6

- [patch][90c4702](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/90c4702):
  - FS-1734 Removed the try it out section from Emoji and Mentions documentation pages to match
    other pages. The section only contained a link to the same page, so was essentially redundant
    and potentially confusing.

## 15.1.5

- [patch][3061b52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3061b52):
  - AK-5723 - adjust files in package.json to ensure correct publishing of dist/package.json

## 15.1.4

- [patch][01edbde](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/01edbde):
  - Force patch release

## 15.1.3

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
  - @atlaskit/docs@5.2.2
  - @atlaskit/avatar@14.1.5
  - @atlaskit/tooltip@12.1.11
  - @atlaskit/icon@15.0.0

## 15.1.2

- [patch][36c362f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36c362f):
  - FS-3174 - Fix usage of gridSize() and borderRadius()

## 15.1.1

- [patch][527b954](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/527b954):
  - FS-3174 - Remove usage of util-shared-styles from elements components

## 15.1.0

- [minor] Use relative units for font size and paddings in Mention component
  [b711063](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b711063)

## 15.0.11

- [patch] Analytics event's 'source' field from GasPayload type is now optional. In most cases, the
  'source' field is expected to be set by the integrator through AnalyticsContext. Thus it's
  recommended that components do not set it to avoid overriding the one provided by the integrating
  product. Analytics listeners are handling the case where the 'source' field couldn't be found by
  setting the default value "unknown" before sending the event through the client.
  [1c0ea95](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c0ea95)

## 15.0.10

- [patch] Updated dependencies
  [65c6514](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65c6514)
  - @atlaskit/docs@5.0.8
  - @atlaskit/avatar@14.0.11
  - @atlaskit/tooltip@12.1.1
  - @atlaskit/icon@14.0.0

## 15.0.9

- [patch] Update TS to 3.0 [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
- [none] Updated dependencies
  [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)

## 15.0.8

- [patch] FS-2941 Stop using Request object and upgrade fetch-mock
  [dff332a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dff332a)

## 15.0.7

- [patch] propagate sessionId to the mentionTypeahead rendered event and service endpoints
  [0c37666](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0c37666)

## 15.0.6

- [patch] Updated dependencies
  [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
  - @atlaskit/util-data-test@10.0.7

## 15.0.5

- [patch] update the dependency of react-dom to 16.4.2 due to vulnerability in previous versions
  read https://reactjs.org/blog/2018/08/01/react-v-16-4-2.html for details
  [a4bd557](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a4bd557)
- [none] Updated dependencies
  [a4bd557](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a4bd557)
  - @atlaskit/util-data-test@10.0.4
  - @atlaskit/analytics-next-types@3.0.1
  - @atlaskit/tooltip@12.0.5
  - @atlaskit/analytics-next@3.0.4
  - @atlaskit/lozenge@6.1.4
  - @atlaskit/analytics@4.0.4
  - @atlaskit/icon@13.2.4
  - @atlaskit/avatar@14.0.6

## 15.0.4

- [patch] FS-2049 add userIds attribute to rendered event
  [a5d05bc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a5d05bc)
- [none] Updated dependencies
  [a5d05bc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a5d05bc)

## 15.0.3

- [patch] fixed TS errors [8eced90](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8eced90)
- [patch] fixed broken tests and added test for util/analytics
  [57b9d1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/57b9d1e)
- [patch] code improvements and tests added
  [0bc5732](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0bc5732)
- [patch] added mentionTypeAhead rendered analytics
  [c536e60](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c536e60)
- [none] Updated dependencies
  [8eced90](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8eced90)
- [none] Updated dependencies
  [57b9d1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/57b9d1e)
- [none] Updated dependencies
  [0bc5732](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0bc5732)
- [none] Updated dependencies
  [c536e60](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c536e60)

## 15.0.2

- [patch] Updated dependencies
  [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
  - @atlaskit/util-data-test@10.0.2
  - @atlaskit/tooltip@12.0.4
  - @atlaskit/icon@13.2.2
  - @atlaskit/lozenge@6.1.3
  - @atlaskit/analytics-next@3.0.3
  - @atlaskit/docs@5.0.2
  - @atlaskit/util-service-support@3.0.1
  - @atlaskit/analytics-gas-types@3.1.2
  - @atlaskit/analytics@4.0.3
  - @atlaskit/avatar@14.0.5

## 15.0.1

- [patch] FS-2020 add session id to typeahead plugin inside editor
  [5ae463f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ae463f)
- [none] Updated dependencies
  [5ae463f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ae463f)
  - @atlaskit/analytics-gas-types@3.1.1

## 15.0.0

- [major] ED-4769: wrap mentions like inline text
  [f6bf6c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f6bf6c8)
- [none] Updated dependencies
  [f6bf6c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f6bf6c8)
  - @atlaskit/util-data-test@10.0.1

## 14.0.2

- [patch] Fallback to use containerId from MentionResourceConfig if ContextIdentifier promise fails
  [5ecb9a7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ecb9a7)
- [patch] add support for childObjectId in ContextIdentifiers and pass it to the mention service
  endpoints [6e31eb6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e31eb6)
- [none] Updated dependencies
  [5ecb9a7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ecb9a7)
- [none] Updated dependencies
  [6e31eb6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e31eb6)

## 14.0.1

- [patch] Updated dependencies
  [e6b1985](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e6b1985)
  - @atlaskit/tooltip@12.0.0
  - @atlaskit/icon@13.1.1
  - @atlaskit/avatar@14.0.1

## 14.0.0

- [major] Updates to React ^16.4.0
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- [major] Updated dependencies
  [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
  - @atlaskit/tooltip@11.0.0
  - @atlaskit/util-data-test@10.0.0
  - @atlaskit/analytics-next@3.0.0
  - @atlaskit/lozenge@6.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/util-service-support@3.0.0
  - @atlaskit/analytics-gas-types@3.0.0
  - @atlaskit/analytics@4.0.0
  - @atlaskit/icon@13.0.0
  - @atlaskit/avatar@14.0.0
- [major] Updated dependencies
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
  - @atlaskit/util-data-test@10.0.0
  - @atlaskit/tooltip@11.0.0
  - @atlaskit/analytics-next@3.0.0
  - @atlaskit/lozenge@6.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/util-service-support@3.0.0
  - @atlaskit/analytics-gas-types@3.0.0
  - @atlaskit/analytics@4.0.0
  - @atlaskit/icon@13.0.0
  - @atlaskit/avatar@14.0.0

## 13.1.10

- [patch] fixed typescript build errors
  [c98857e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c98857e)
- [patch] code improvements and MentionContextIdentifier attributes made mandatory to sync with
  editor-common ContextIdentifier
  [8a125a7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8a125a7)
- [patch] include containerId and objectId passed from editor-core into mention service requests
  [cacfb53](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cacfb53)
- [patch] Updated dependencies
  [c98857e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c98857e)
  - @atlaskit/util-data-test@9.1.19
- [patch] Updated dependencies
  [8a125a7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8a125a7)
  - @atlaskit/util-data-test@9.1.19
- [patch] Updated dependencies
  [cacfb53](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cacfb53)
  - @atlaskit/util-data-test@9.1.19

## 13.1.9

- [patch] Move the tests under src and club the tests under unit, integration and visual regression
  [f1a9069](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1a9069)
- [none] Updated dependencies
  [f1a9069](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1a9069)
  - @atlaskit/util-service-support@2.0.12
  - @atlaskit/util-data-test@9.1.18
  - @atlaskit/analytics-gas-types@2.1.4

## 13.1.8

- [patch] FS-2093 add mention insert analytics event
  [30bbe5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/30bbe5a)
- [none] Updated dependencies
  [30bbe5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/30bbe5a)

## 13.1.7

- [none] Updated dependencies
  [da63331](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da63331)
  - @atlaskit/avatar@13.0.0
- [patch] Updated dependencies
  [7724115](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7724115)
  - @atlaskit/avatar@13.0.0

## 13.1.6

- [patch] FS-2092 add mention typeahead cancel analytics event
  [40bd3fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/40bd3fb)
- [none] Updated dependencies
  [40bd3fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/40bd3fb)

## 13.1.5

- [patch] Updated dependencies
  [8a01bcd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8a01bcd)
  - @atlaskit/avatar@12.0.0

## 13.1.4

- [patch] added mention userId in the Mention lozenge analytics
  [d7dca64](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7dca64)
- [patch] Updated dependencies
  [d7dca64](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7dca64)
  - @atlaskit/util-data-test@9.1.16

## 13.1.3

- [patch] Updated dependencies
  [8d5053e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8d5053e)
  - @atlaskit/util-data-test@9.1.15

## 13.1.2

- [patch] Updated dependencies
  [0cf2f52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0cf2f52)
  - @atlaskit/util-data-test@9.1.14

## 13.1.1

- [patch] Clean Changelogs - remove duplicates and empty entries
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
- [none] Updated dependencies
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
  - @atlaskit/util-data-test@9.1.13
  - @atlaskit/tooltip@10.2.1
  - @atlaskit/lozenge@5.0.4
  - @atlaskit/icon@12.1.2

## 13.1.0

- [none] Updated dependencies
  [7217164](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7217164)
  - @atlaskit/util-data-test@9.1.11

## 13.0.0

- [major] makes styled-components a peer dependency and upgrades version range from 1.4.6 - 3 to
  ^3.2.6 [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
- [patch] Updated dependencies
  [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
  - @atlaskit/util-data-test@9.1.10
  - @atlaskit/tooltip@10.0.0
  - @atlaskit/icon@12.0.0
  - @atlaskit/analytics-next@2.1.4
  - @atlaskit/lozenge@5.0.0
  - @atlaskit/docs@4.0.0
  - @atlaskit/util-service-support@2.0.8
  - @atlaskit/analytics-gas-types@2.1.1
  - @atlaskit/analytics@3.0.2
  - @atlaskit/avatar@11.0.0

## 12.0.3

- [patch] Updated dependencies
  [1c87e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c87e5a)
  - @atlaskit/util-data-test@9.1.9

## 12.0.2

- [patch] Moved event tag to FabricElementsListener
  [639ae5e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/639ae5e)
- [patch] Updated dependencies
  [639ae5e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/639ae5e)
  - @atlaskit/util-data-test@9.1.7

## 12.0.1

- [patch][f87724e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f87724e)
- [none] Updated dependencies
  [f87724e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f87724e)

## 12.0.0

- [patch] code improvements [ba702bc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ba702bc)
- [major] fixed/added tests for analytics-next and code improvements
  [db1bafa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/db1bafa)
- [patch] upgrade to analytics-next and GAS V3
  [f150242](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f150242)
- [patch] Updated dependencies
  [ba702bc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ba702bc)
  - @atlaskit/util-data-test@9.1.6
- [major] Updated dependencies
  [db1bafa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/db1bafa)
  - @atlaskit/util-data-test@9.1.6
- [patch] Updated dependencies
  [f150242](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f150242)
  - @atlaskit/util-data-test@9.1.6

## 11.1.5

- [patch] revert ED-2551 wrong cursor on special mentions
  [1cf64a6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1cf64a6)
- [none] Updated dependencies
  [1cf64a6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1cf64a6)

## 11.1.4

- [none] Updated dependencies
  [8fd4dd1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8fd4dd1)
  - @atlaskit/util-data-test@9.1.3
- [none] Updated dependencies
  [74f84c6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/74f84c6)
  - @atlaskit/util-data-test@9.1.3
- [none] Updated dependencies
  [92cdf83](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/92cdf83)
  - @atlaskit/util-data-test@9.1.3
- [none] Updated dependencies
  [4151cc5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4151cc5)
  - @atlaskit/util-data-test@9.1.3
- [patch] Updated dependencies
  [d662caa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d662caa)
  - @atlaskit/util-data-test@9.1.3
  - @atlaskit/icon@11.3.0
  - @atlaskit/tooltip@9.2.1
  - @atlaskit/avatar@10.0.6
  - @atlaskit/docs@3.0.4
  - @atlaskit/util-service-support@2.0.7
  - @atlaskit/lozenge@4.0.1
  - @atlaskit/analytics@3.0.1
- [patch] Updated dependencies
  [89146bf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/89146bf)
  - @atlaskit/util-data-test@9.1.3

## 11.1.3

- [patch] ED-2551 use default cursor on mention if no onClick is provided
  [e9cc83c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e9cc83c)
- [patch] Updated dependencies
  [e9cc83c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e9cc83c)

## 11.1.2

- [patch] Align font sizes for inline code, mentions and dates
  [d2ef1af](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d2ef1af)
- [none] Updated dependencies
  [d2ef1af](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d2ef1af)

## 11.1.0

- [minor] If a Mention item is a team then render a TEAM lozenge automatically
  [d4976d4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d4976d4)

## 11.0.0

- [major] Bump to React 16.3.
  [4251858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4251858)

## 10.0.0

- [major] FS-1697 move elements packages to use util-data-test for test data
  [deb820a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/deb820a)

## 9.2.3

- [patch] Add "sideEffects: false" to AKM2 packages to allow consumer's to tree-shake
  [c3b018a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c3b018a)

## 9.2.2

- [patch] Update links in documentation
  [c4f7497](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c4f7497)

## 9.2.1

- [patch] Fix for styled-components types to support v1.4.x
  [75a2375](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/75a2375)

## 9.2.0

- [minor] Update styled-components dependency to support versions 1.4.6 - 3
  [ceccf30](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ceccf30)

## 9.1.5

- [patch] fix mention and emoji bug related to MutationObserver API
  [dd0a69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd0a69c)

## 9.1.4

- [patch] Disable browser's spell check in mention lozenge
  [c04bf36](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c04bf36)

## 9.1.3

- [patch] FS-1091 remove direct dependency on url-search-params
  [e680d67](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e680d67)

## 9.1.2

- [patch] FS-1699 Fix mention sorting
  [ff33bef](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ff33bef)

## 9.1.1

- [patch] fixed mention picker style typos
  [8bb40f0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8bb40f0)

## 9.1.0

- [minor] FS-1633 Change the way we use getUsersInContext
  [86b615c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/86b615c)

## 9.0.0

- [patch] Added eslint-disable to example file
  [49491a9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49491a9)
- [major] Migrated mentions to new atlaskit-mk2
  [dad3ccc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dad3ccc)

## 8.5.1 (2018-01-09)

- bug fix; removed chai and sinon from tests (issues closed: fs-1606)
  ([f3a65cd](https://bitbucket.org/atlassian/atlaskit/commits/f3a65cd))

## 8.5.0 (2018-01-08)

- feature; allow MentionResource to optionally exclude the credentials from the request (issues
  closed: fs-1602) ([cbf913c](https://bitbucket.org/atlassian/atlaskit/commits/cbf913c))

## 8.4.1 (2017-12-20)

- bug fix; added minimum avatar dependency that has dist/esm folder for mention
  ([c90fbfa](https://bitbucket.org/atlassian/atlaskit/commits/c90fbfa))

## 8.4.0 (2017-12-19)

- feature; fS-1063 Code review remark
  ([93ff21e](https://bitbucket.org/atlassian/atlaskit/commits/93ff21e))
- bug fix; make sure root does not change whatever import we use
  ([085d483](https://bitbucket.org/atlassian/atlaskit/commits/085d483))
- feature; fS-1063 Fix code review remarks
  ([a247fa6](https://bitbucket.org/atlassian/atlaskit/commits/a247fa6))
- feature; fS-1063 When searching for mentionable users in a public room, I want users current
  ([b5310c7](https://bitbucket.org/atlassian/atlaskit/commits/b5310c7))

## 8.3.4 (2017-12-19)

- bug fix; bump packages to fixed version of analytics
  ([615e41c](https://bitbucket.org/atlassian/atlaskit/commits/615e41c))
- bug fix; explicit analytics bump in mentions
  ([688ed80](https://bitbucket.org/atlassian/atlaskit/commits/688ed80))

## 8.3.3 (2017-12-19)

- bug fix; reduce mention bundle size by referencing avatar directly from dist/esm folder
  ([2a88ef0](https://bitbucket.org/atlassian/atlaskit/commits/2a88ef0))

## 8.3.2 (2017-12-18)

- bug fix; fS-1587 fix TS errors in mention (issues closed: fs-1587)
  ([8dd4b86](https://bitbucket.org/atlassian/atlaskit/commits/8dd4b86))

## 8.3.1 (2017-12-15)

- bug fix; analytics now correctly a dep of the mention component
  ([da6cd5d](https://bitbucket.org/atlassian/atlaskit/commits/da6cd5d))
- bug fix; mention component no longer uses relative imports in one of the stories
  ([1109ecc](https://bitbucket.org/atlassian/atlaskit/commits/1109ecc))

## 8.3.0 (2017-12-13)

- bug fix; minor code improvements and fixed build error
  ([56bc6bb](https://bitbucket.org/atlassian/atlaskit/commits/56bc6bb))
- feature; added some mention front-end analytics
  ([74b7ee6](https://bitbucket.org/atlassian/atlaskit/commits/74b7ee6))

## 8.2.1 (2017-12-08)

- bug fix; update mock data under dist folder
  ([615dfd3](https://bitbucket.org/atlassian/atlaskit/commits/615dfd3))

## 8.2.0 (2017-11-26)

- feature; add more mock data to support integration tests
  ([9520323](https://bitbucket.org/atlassian/atlaskit/commits/9520323))

## 8.1.1 (2017-11-20)

- bug fix; presence client now actually requests stateMetadata to get focus mode (issues closed:
  fs-1487) ([7984774](https://bitbucket.org/atlassian/atlaskit/commits/7984774))

## 8.1.0 (2017-11-19)

- feature; add support for showing focus state on mention picker's avatars (issues closed: fs-1487)
  ([fe5b287](https://bitbucket.org/atlassian/atlaskit/commits/fe5b287))
- feature; updated icon and tooltip dependencies
  ([a10f196](https://bitbucket.org/atlassian/atlaskit/commits/a10f196))

## 8.0.1 (2017-10-22)

- bug fix; update styled-components dep and react peerDep
  ([6a67bf8](https://bitbucket.org/atlassian/atlaskit/commits/6a67bf8))

## 8.0.0 (2017-10-20)

- bug fix; fixed unit test failure.
  ([7878911](https://bitbucket.org/atlassian/atlaskit/commits/7878911))
- bug fix; added missing \_notifyAllResultsListeners
  ([28cbfb2](https://bitbucket.org/atlassian/atlaskit/commits/28cbfb2))
- feature; expose MentionsResult interface from mention
  ([a817c63](https://bitbucket.org/atlassian/atlaskit/commits/a817c63))
- bug fix; added missing method \_notifyAllResultsListeners to mention mock service and fixed re
  ([f057300](https://bitbucket.org/atlassian/atlaskit/commits/f057300))
- feature; added a dummy data wit the same last name.
  ([2ed7d4d](https://bitbucket.org/atlassian/atlaskit/commits/2ed7d4d))
- feature; fS-1372 Show an APP flag for App users like Bot
  ([0ff41fc](https://bitbucket.org/atlassian/atlaskit/commits/0ff41fc))
- bug fix; Revert code splitting of mentions/task-decisions as it introduces a performance problem
  (issues closed: fs-1396 / hnw-3183)
  ([bbecb14](https://bitbucket.org/atlassian/atlaskit/commits/bbecb14))
- bug fix; code splitted avatar in mention and task-decision packages (issues closed: ed-2776)
  ([19f8276](https://bitbucket.org/atlassian/atlaskit/commits/19f8276))
- bug fix; update background of "no access" mention lozenge to be transparent (issues closed:
  fs-1160) ([abd124d](https://bitbucket.org/atlassian/atlaskit/commits/abd124d))
- bug fix; update background colour of default mention lozenge (issues closed: fs-1319)
  ([391d263](https://bitbucket.org/atlassian/atlaskit/commits/391d263))
- bug fix; make mention lozenge 20px high to match rendering line height (issues closed: fs-1160)
  ([9d02973](https://bitbucket.org/atlassian/atlaskit/commits/9d02973))
- feature; update util-\* dependencies
  ([eba115f](https://bitbucket.org/atlassian/atlaskit/commits/eba115f))
- feature; update mention dependencies: avatar, icon, lozenge, tooltip (issues closed: fs-1309)
  ([8686314](https://bitbucket.org/atlassian/atlaskit/commits/8686314))
- bug fix; based on PR comment, update the variable name
  ([4517be5](https://bitbucket.org/atlassian/atlaskit/commits/4517be5))
- bug fix; the name of the variable was not correct - cf AK-1433 (issues closed: ak-1433)
  ([85fe651](https://bitbucket.org/atlassian/atlaskit/commits/85fe651))
- bug fix; publish only javascript files in dist/
  ([367736a](https://bitbucket.org/atlassian/atlaskit/commits/367736a))
- bug fix; fix .npm-ingore for fabric ts packages.
  ([f6f2edd](https://bitbucket.org/atlassian/atlaskit/commits/f6f2edd))
- bug fix; quick fix to avoid issues accessing support data via npm dependency
  ([4f9eee7](https://bitbucket.org/atlassian/atlaskit/commits/4f9eee7))
- bug fix; fix unused expression error throwing test
  ([22b75b2](https://bitbucket.org/atlassian/atlaskit/commits/22b75b2))
- feature; export test/story data for direct import. Not in bundle. (issues closed: fs-1205)
  ([eaa98fb](https://bitbucket.org/atlassian/atlaskit/commits/eaa98fb))
- bug fix; Merged in fix/FS-1051-copying-renderer-mention (pull request #3532) (issues closed:
  fs-1051) ([352f8eb](https://bitbucket.org/atlassian/atlaskit/commits/352f8eb))
- bug fix; use class transform in loose mode in babel to improve load performance in apps
  ([fde719a](https://bitbucket.org/atlassian/atlaskit/commits/fde719a))
- bug fix; no user selection in mention list should result in the top item always being selecte
  (issues closed: fs-1178) ([07fc665](https://bitbucket.org/atlassian/atlaskit/commits/07fc665))
- feature; fS-1125 Adding test ([af91b18](https://bitbucket.org/atlassian/atlaskit/commits/af91b18))
- feature; fS-1125 Add callback parameter when subscribing to receive all results no just the
  ([cf7636a](https://bitbucket.org/atlassian/atlaskit/commits/cf7636a))
- bug fix; fS-1121 Don't return special mention when typing letter 'm'
  ([6c2ddd3](https://bitbucket.org/atlassian/atlaskit/commits/6c2ddd3))
- feature; restyle the Mentions error pop-up with a funkier exclamation sign and better wording
  (issues closed: fs-1115) ([8820193](https://bitbucket.org/atlassian/atlaskit/commits/8820193))
- bug fix; fS-1090 Fix test ([4262bee](https://bitbucket.org/atlassian/atlaskit/commits/4262bee))
- feature; fS-1090 Expose searchIndex so we can reuse it in test data + fix formatting
  ([aab39e6](https://bitbucket.org/atlassian/atlaskit/commits/aab39e6))
- breaking; New method isFiltering(query: string) on MentionProvider interface
  ([6881c4b](https://bitbucket.org/atlassian/atlaskit/commits/6881c4b))
- breaking; fS-1090 Expose isFiltering on MentionProvider interface && add query parameter in t
  ([6881c4b](https://bitbucket.org/atlassian/atlaskit/commits/6881c4b))
- bug fix; update avatar dependency
  ([64f6640](https://bitbucket.org/atlassian/atlaskit/commits/64f6640))
- breaking; The onOpen handlers will now be called when searches error. Previously they would only
  be called ([1380702](https://bitbucket.org/atlassian/atlaskit/commits/1380702))
- breaking; fix the Promise handling when a search is performed locally and remotely. (issues
  closed: fa-910) ([1380702](https://bitbucket.org/atlassian/atlaskit/commits/1380702))
- bug fix; fix for long standing react warning. :yakshave:
  ([cf88128](https://bitbucket.org/atlassian/atlaskit/commits/cf88128))
- bug fix; uncaught rejected provider promises, ui not updating. (issues closed: ed-1886)
  ([237cd54](https://bitbucket.org/atlassian/atlaskit/commits/237cd54))
- bug fix; fS-1073 Code review remarks + fix tests
  ([7611a77](https://bitbucket.org/atlassian/atlaskit/commits/7611a77))
- bug fix; fS-1073 Code review remarks
  ([003dc28](https://bitbucket.org/atlassian/atlaskit/commits/003dc28))
- bug fix; fS-1073 Reset search index on bootstrap
  ([5582b3c](https://bitbucket.org/atlassian/atlaskit/commits/5582b3c))
- bug fix; fS-1073 Filter mention locally from previous search results
  ([0c4788a](https://bitbucket.org/atlassian/atlaskit/commits/0c4788a))
- feature; enable the display of more specific error messages in the MentionList (issues closed:
  fs-910) ([db5efae](https://bitbucket.org/atlassian/atlaskit/commits/db5efae))
- bug fix; fix correct usage of react lifecycle and controlled input component.
  ([3ccd3ec](https://bitbucket.org/atlassian/atlaskit/commits/3ccd3ec))
- bug fix; add AbstractMentionResource export to editor-core (issues closed: fs-1029)
  ([308ad31](https://bitbucket.org/atlassian/atlaskit/commits/308ad31))
- bug fix; style fix to render tooltip properly in Firefox
  ([32d223d](https://bitbucket.org/atlassian/atlaskit/commits/32d223d))
- bug fix; render tooltip on same line as Mention component
  ([4b18886](https://bitbucket.org/atlassian/atlaskit/commits/4b18886))
- bug fix; fixed positioning for tooltip rendered for non-permitted mention
  ([83851e6](https://bitbucket.org/atlassian/atlaskit/commits/83851e6))
- feature; mentionItem without nickname rendered only using name
  ([b2fa672](https://bitbucket.org/atlassian/atlaskit/commits/b2fa672))
- bug fix; fS-691 Change whoops style to white and use akicon
  ([6f023d0](https://bitbucket.org/atlassian/atlaskit/commits/6f023d0))
- feature; fS-1026 When displaying the mention typeahead, I want to see users who don't have a
  ([a31d317](https://bitbucket.org/atlassian/atlaskit/commits/a31d317))
- bug fix; remove 'graphql' url component from presence's config (issues closed: fs-1030)
  ([b975e98](https://bitbucket.org/atlassian/atlaskit/commits/b975e98))
- bug fix; restore classname for confluence selenium tests
  ([e59c2f7](https://bitbucket.org/atlassian/atlaskit/commits/e59c2f7))
- bug fix; add polyfills for all storybooks, use es6-promise, URLSearchParams, Fetch API and Elemen
  ([db2f5cf](https://bitbucket.org/atlassian/atlaskit/commits/db2f5cf))
- bug fix; move all polyfills into devDeps
  ([d275563](https://bitbucket.org/atlassian/atlaskit/commits/d275563))
- bug fix; fix remaining mention tests
  ([d34d43b](https://bitbucket.org/atlassian/atlaskit/commits/d34d43b))
- breaking; ED-1701, ED-1702, ED-1704
  ([f47a58e](https://bitbucket.org/atlassian/atlaskit/commits/f47a58e))
- breaking; remove polyfills from mention and emoji packages, use styled-components instead of t
  (issues closed: ed-1701, ed-1702, ed-1704)
  ([f47a58e](https://bitbucket.org/atlassian/atlaskit/commits/f47a58e))
- bug fix; fixed storybooks and bumped lozenge and avatar dependencies in mentions (issues closed:
  fs-902) ([71ddb2a](https://bitbucket.org/atlassian/atlaskit/commits/71ddb2a))
- bug fix; update legal copy to be more clear. Not all modules include ADG license. (issues closed:
  ak-2035) ([f3a945e](https://bitbucket.org/atlassian/atlaskit/commits/f3a945e))
- bug fix; update legal copy and fix broken links for component README on npm. New contribution and
  (issues closed: ak-2035) ([0b3e454](https://bitbucket.org/atlassian/atlaskit/commits/0b3e454))
- feature; add a class to mention node
  ([5996b7a](https://bitbucket.org/atlassian/atlaskit/commits/5996b7a))
- bug fix; properly handle the case where mention provider is null or undefined
  ([cf5dc91](https://bitbucket.org/atlassian/atlaskit/commits/cf5dc91))
- feature; displays nickname rather than username in MentionItem if exists for user (issues closed:
  fs-824) ([d3f4a81](https://bitbucket.org/atlassian/atlaskit/commits/d3f4a81))
- bug fix; updated avatar version from ^1.0.0 to ^2.0.0 in mention (issues closed: fab-2658)
  ([4ef6a16](https://bitbucket.org/atlassian/atlaskit/commits/4ef6a16))
- bug fix; resourcedMention component doesn't update provider correctly (issues closed: ed-1173)
  ([fa0c8fc](https://bitbucket.org/atlassian/atlaskit/commits/fa0c8fc))
- bug fix; maintainers for all the packages were added
  ([261d00a](https://bitbucket.org/atlassian/atlaskit/commits/261d00a))
- bug fix; upgrade TypeScript to 2.2.1 (issues closed: ed-1104)
  ([2aa28fc](https://bitbucket.org/atlassian/atlaskit/commits/2aa28fc))
- bug fix; merge branch 'master' into ED-738-ak-editor-shared-styles
  ([b514e44](https://bitbucket.org/atlassian/atlaskit/commits/b514e44))
- breaking; ([c99a94e](https://bitbucket.org/atlassian/atlaskit/commits/c99a94e))
- breaking; rendering performance optimisations. (issues closed: fs-285)
  ([c99a94e](https://bitbucket.org/atlassian/atlaskit/commits/c99a94e))
- bug fix; fix some failing unit tests.
  ([4a4e32c](https://bitbucket.org/atlassian/atlaskit/commits/4a4e32c))
- breaking; ([8e48507](https://bitbucket.org/atlassian/atlaskit/commits/8e48507))
- breaking; fS-214: Allow mentions to work with the session service; both using a header and a
  (issues closed: fs-214) ([8e48507](https://bitbucket.org/atlassian/atlaskit/commits/8e48507))
- feature; adding a resourced mention-component that takes a mentionProvider-promise
  ([aff9907](https://bitbucket.org/atlassian/atlaskit/commits/aff9907))
- breaking; ([08a1291](https://bitbucket.org/atlassian/atlaskit/commits/08a1291))
- breaking; adding method highlightning mentions
  ([08a1291](https://bitbucket.org/atlassian/atlaskit/commits/08a1291))
- bug fix; merged master into ED-738
  ([8afd112](https://bitbucket.org/atlassian/atlaskit/commits/8afd112))
- bug fix; select colour changed from dark to light
  ([1dc44ec](https://bitbucket.org/atlassian/atlaskit/commits/1dc44ec))
- bug fix; Query should be optional
  ([4e05ce1](https://bitbucket.org/atlassian/atlaskit/commits/4e05ce1))
- bug fix; refactor stories to use // rather than http://
  ([a0826cf](https://bitbucket.org/atlassian/atlaskit/commits/a0826cf))
- bug fix; Updates package to have correct dev-dependency for util-common-test
  ([403d232](https://bitbucket.org/atlassian/atlaskit/commits/403d232))
- bug fix; Updates docs to mention using yarn to install
  ([5af03bf](https://bitbucket.org/atlassian/atlaskit/commits/5af03bf))
- bug fix; Rearrange tsconfig.json organisation to allow per-package configuration.
  ([6c6992d](https://bitbucket.org/atlassian/atlaskit/commits/6c6992d))
- bug fix; Updates package to use scoped ak packages
  ([db5c2f6](https://bitbucket.org/atlassian/atlaskit/commits/db5c2f6))

## 7.6.0 (2017-10-16)

- bug fix; fixed unit test failure.
  ([7878911](https://bitbucket.org/atlassian/atlaskit/commits/7878911))
- bug fix; added missing \_notifyAllResultsListeners
  ([28cbfb2](https://bitbucket.org/atlassian/atlaskit/commits/28cbfb2))
- feature; expose MentionsResult interface from mention
  ([a817c63](https://bitbucket.org/atlassian/atlaskit/commits/a817c63))
- bug fix; added missing method \_notifyAllResultsListeners to mention mock service and fixed re
  ([f057300](https://bitbucket.org/atlassian/atlaskit/commits/f057300))
- feature; added a dummy data wit the same last name.
  ([2ed7d4d](https://bitbucket.org/atlassian/atlaskit/commits/2ed7d4d))

## 7.5.0 (2017-09-26)

- feature; fS-1372 Show an APP flag for App users like Bot
  ([0ff41fc](https://bitbucket.org/atlassian/atlaskit/commits/0ff41fc))

## 7.4.3 (2017-09-21)

- bug fix; Revert code splitting of mentions/task-decisions as it introduces a performance problem
  (issues closed: fs-1396 / hnw-3183)
  ([bbecb14](https://bitbucket.org/atlassian/atlaskit/commits/bbecb14))

## 7.4.2 (2017-09-19)

- bug fix; code splitted avatar in mention and task-decision packages (issues closed: ed-2776)
  ([19f8276](https://bitbucket.org/atlassian/atlaskit/commits/19f8276))

## 7.4.1 (2017-09-13)

- bug fix; update background of "no access" mention lozenge to be transparent (issues closed:
  fs-1160) ([abd124d](https://bitbucket.org/atlassian/atlaskit/commits/abd124d))
- bug fix; update background colour of default mention lozenge (issues closed: fs-1319)
  ([391d263](https://bitbucket.org/atlassian/atlaskit/commits/391d263))
- bug fix; make mention lozenge 20px high to match rendering line height (issues closed: fs-1160)
  ([9d02973](https://bitbucket.org/atlassian/atlaskit/commits/9d02973))

## 7.4.0 (2017-08-28)

- feature; update util-\* dependencies
  ([eba115f](https://bitbucket.org/atlassian/atlaskit/commits/eba115f))
- feature; update mention dependencies: avatar, icon, lozenge, tooltip (issues closed: fs-1309)
  ([8686314](https://bitbucket.org/atlassian/atlaskit/commits/8686314))

## 7.3.5 (2017-08-21)

- bug fix; based on PR comment, update the variable name
  ([4517be5](https://bitbucket.org/atlassian/atlaskit/commits/4517be5))
- bug fix; the name of the variable was not correct - cf AK-1433 (issues closed: ak-1433)
  ([85fe651](https://bitbucket.org/atlassian/atlaskit/commits/85fe651))

## 7.3.4 (2017-08-14)

- bug fix; publish only javascript files in dist/
  ([367736a](https://bitbucket.org/atlassian/atlaskit/commits/367736a))

## 7.3.3 (2017-08-10)

- bug fix; fix .npm-ingore for fabric ts packages.
  ([f6f2edd](https://bitbucket.org/atlassian/atlaskit/commits/f6f2edd))

## 7.3.2 (2017-08-10)

- bug fix; quick fix to avoid issues accessing support data via npm dependency
  ([4f9eee7](https://bitbucket.org/atlassian/atlaskit/commits/4f9eee7))

## 7.3.1 (2017-07-27)

- fix; fix unused expression error throwing test
  ([22b75b2](https://bitbucket.org/atlassian/atlaskit/commits/22b75b2))

## 7.3.0 (2017-07-25)

- feature; export test/story data for direct import. Not in bundle.
  ([eaa98fb](https://bitbucket.org/atlassian/atlaskit/commits/eaa98fb))

## 7.2.2 (2017-07-25)

- fix; use class transform in loose mode in babel to improve load performance in apps
  ([fde719a](https://bitbucket.org/atlassian/atlaskit/commits/fde719a))

## 7.2.1 (2017-07-20)

- fix; no user selection in mention list should result in the top item always being selecte
  ([07fc665](https://bitbucket.org/atlassian/atlaskit/commits/07fc665))

## 7.2.0 (2017-07-07)

- feature; fS-1125 Add callback parameter when subscribing to receive all results no just the
  ([cf7636a](https://bitbucket.org/atlassian/atlaskit/commits/cf7636a))
- feature; fS-1125 Adding test ([af91b18](https://bitbucket.org/atlassian/atlaskit/commits/af91b18))

## 7.1.1 (2017-07-06)

- fix; fS-1121 Don't return special mention when typing letter 'm'
  ([6c2ddd3](https://bitbucket.org/atlassian/atlaskit/commits/6c2ddd3))

## 7.1.0 (2017-07-04)

- feature; restyle the Mentions error pop-up with a funkier exclamation sign and better wording
  ([8820193](https://bitbucket.org/atlassian/atlaskit/commits/8820193))

## 7.0.0 (2017-06-28)

- fix; fS-1090 Fix test ([4262bee](https://bitbucket.org/atlassian/atlaskit/commits/4262bee))
- feature; fS-1090 Expose searchIndex so we can reuse it in test data + fix formatting
  ([aab39e6](https://bitbucket.org/atlassian/atlaskit/commits/aab39e6))

## 6.0.1 (2017-06-28)

- fix; update avatar dependency
  ([64f6640](https://bitbucket.org/atlassian/atlaskit/commits/64f6640))
- feature; fS-1090 Expose isFiltering on MentionProvider interface && add query parameter in t
  ([6881c4b](https://bitbucket.org/atlassian/atlaskit/commits/6881c4b))
- breaking; New method isFiltering(query: string) on MentionProvider interface

## 6.0.0 (2017-06-27)

- fix; fix the Promise handling when a search is performed locally and remotely.
  ([1380702](https://bitbucket.org/atlassian/atlaskit/commits/1380702))
- breaking; The onOpen handlers will now be called when searches error. Previously they would only
  be called when there were search results.
- ISSUES CLOSED: FA-910

## 5.3.2 (2017-06-22)

- fix; fix for long standing react warning. :yakshave:
  ([cf88128](https://bitbucket.org/atlassian/atlaskit/commits/cf88128))
- fix; uncaught rejected provider promises, ui not updating.
  ([237cd54](https://bitbucket.org/atlassian/atlaskit/commits/237cd54))

## 5.3.0 (2017-06-20)

- fix; fS-1073 Code review remarks
  ([003dc28](https://bitbucket.org/atlassian/atlaskit/commits/003dc28))
- fix; fS-1073 Code review remarks + fix tests
  ([7611a77](https://bitbucket.org/atlassian/atlaskit/commits/7611a77))
- fix; fS-1073 Filter mention locally from previous search results
  ([0c4788a](https://bitbucket.org/atlassian/atlaskit/commits/0c4788a))
- fix; fS-1073 Reset search index on bootstrap
  ([5582b3c](https://bitbucket.org/atlassian/atlaskit/commits/5582b3c))

## 5.2.0 (2017-06-19)

- feature; enable the display of more specific error messages in the MentionList
  ([db5efae](https://bitbucket.org/atlassian/atlaskit/commits/db5efae))

## 5.1.2 (2017-06-15)

- fix; fix correct usage of react lifecycle and controlled input component.
  ([3ccd3ec](https://bitbucket.org/atlassian/atlaskit/commits/3ccd3ec))

## 5.1.1 (2017-06-14)

- fix; add AbstractMentionResource export to editor-core
  ([308ad31](https://bitbucket.org/atlassian/atlaskit/commits/308ad31))
- fix; fixed positioning for tooltip rendered for non-permitted mention
  ([83851e6](https://bitbucket.org/atlassian/atlaskit/commits/83851e6))
- fix; render tooltip on same line as Mention component
  ([4b18886](https://bitbucket.org/atlassian/atlaskit/commits/4b18886))
- fix; style fix to render tooltip properly in Firefox
  ([32d223d](https://bitbucket.org/atlassian/atlaskit/commits/32d223d))
- feature; mentionItem without nickname rendered only using name
  ([b2fa672](https://bitbucket.org/atlassian/atlaskit/commits/b2fa672))

## 5.1.0 (2017-06-05)

- fix; fS-691 Change whoops style to white and use akicon
  ([6f023d0](https://bitbucket.org/atlassian/atlaskit/commits/6f023d0))
- feature; fS-1026 When displaying the mention typeahead, I want to see users who don't have a
  ([a31d317](https://bitbucket.org/atlassian/atlaskit/commits/a31d317))

## 5.0.1 (2017-06-01)

- fix; remove 'graphql' url component from presence's config
  ([b975e98](https://bitbucket.org/atlassian/atlaskit/commits/b975e98))

## 5.0.0 (2017-06-01)

- fix; add polyfills for all storybooks, use es6-promise, URLSearchParams, Fetch API and Elemen
  ([db2f5cf](https://bitbucket.org/atlassian/atlaskit/commits/db2f5cf))
- fix; fix remaining mention tests
  ([d34d43b](https://bitbucket.org/atlassian/atlaskit/commits/d34d43b))
- fix; move all polyfills into devDeps
  ([d275563](https://bitbucket.org/atlassian/atlaskit/commits/d275563))
- fix; remove polyfills from mention and emoji packages, use styled-components instead of t
  ([f47a58e](https://bitbucket.org/atlassian/atlaskit/commits/f47a58e))
- fix; restore classname for confluence selenium tests
  ([e59c2f7](https://bitbucket.org/atlassian/atlaskit/commits/e59c2f7))
- breaking; ED-1701, ED-1702, ED-1704
- ISSUES CLOSED: ED-1701, ED-1702, ED-1704

## 4.2.3 (2017-05-09)

- fix; fixed storybooks and bumped lozenge and avatar dependencies in mentions
  ([71ddb2a](https://bitbucket.org/atlassian/atlaskit/commits/71ddb2a))

## 4.2.2 (2017-04-27)

- fix; update legal copy to be more clear. Not all modules include ADG license.
  ([f3a945e](https://bitbucket.org/atlassian/atlaskit/commits/f3a945e))

## 4.2.1 (2017-04-26)

- fix; update legal copy and fix broken links for component README on npm. New contribution and
  ([0b3e454](https://bitbucket.org/atlassian/atlaskit/commits/0b3e454))

## 4.2.0 (2017-04-10)

- feature; add a class to mention node
  ([5996b7a](https://bitbucket.org/atlassian/atlaskit/commits/5996b7a))

## 4.1.1 (2017-04-07)

- fix; properly handle the case where mention provider is null or undefined
  ([cf5dc91](https://bitbucket.org/atlassian/atlaskit/commits/cf5dc91))

## 4.1.0 (2017-04-04)

- feature; displays nickname rather than username in MentionItem if exists for user
  ([d3f4a81](https://bitbucket.org/atlassian/atlaskit/commits/d3f4a81))

## 4.0.5 (2017-03-27)

- fix; updated avatar version from ^1.0.0 to ^2.0.0 in mention
  ([4ef6a16](https://bitbucket.org/atlassian/atlaskit/commits/4ef6a16))

## 4.0.4 (2017-03-23)

- fix; resourcedMention component doesn't update provider correctly
  ([fa0c8fc](https://bitbucket.org/atlassian/atlaskit/commits/fa0c8fc))

## 4.0.2 (2017-03-21)

- fix; maintainers for all the packages were added
  ([261d00a](https://bitbucket.org/atlassian/atlaskit/commits/261d00a))

## 4.0.1 (2017-03-17)

- fix; upgrade TypeScript to 2.2.1
  ([2aa28fc](https://bitbucket.org/atlassian/atlaskit/commits/2aa28fc))

## 4.0.0 (2017-03-13)

- feature; rendering performance optimisations.
  ([c99a94e](https://bitbucket.org/atlassian/atlaskit/commits/c99a94e))
- breaking; MentionItem no longer spreads Mention props as component props, moving to a single
  mention prop instead.
- Mention no longer duplicates time and status. Now only in presence property object.
- Event callbacks have changes, but in general should be code compatible.
- ISSUES CLOSED: FS-285

## 3.0.0 (2017-03-08)

- fix; fix some failing unit tests.
  ([4a4e32c](https://bitbucket.org/atlassian/atlaskit/commits/4a4e32c))
- feature; fS-214: Allow mentions to work with the session service; both using a header and a
  ([8e48507](https://bitbucket.org/atlassian/atlaskit/commits/8e48507))
- breaking; A different URL should be provided to the Mentions component
- ISSUES CLOSED: FS-214

## 2.1.0 (2017-03-02)

- feature; adding a resourced mention-component that takes a mentionProvider-promise
  ([aff9907](https://bitbucket.org/atlassian/atlaskit/commits/aff9907))

## 2.0.0 (2017-03-01)

- feature; adding method highlightning mentions
  ([08a1291](https://bitbucket.org/atlassian/atlaskit/commits/08a1291))
- breaking; MentionProvider now expects a "shouldHighlightMention"-method

## 1.4.0 (2017-02-23)

- Component for rendering mentions
  ([7a83043](https://bitbucket.org/atlassian/atlaskit/commits/7a83043))

## 1.3.6 (2017-02-23)

- Fixing internal types in MentionResource to reflect actual types.
  ([6829ace](https://bitbucket.org/atlassian/atlaskit/commits/6829ace))

## 1.3.5 (2017-02-21)

- Typescript configuration changes to match latest core configuration.
  ([aa13d3f](https://bitbucket.org/atlassian/atlaskit/commits/aa13d3f))

## 1.3.4 (2017-02-17)

- fix; select colour changed from dark to light
  ([1dc44ec](https://bitbucket.org/atlassian/atlaskit/commits/1dc44ec))
- undo padding change ([3c1f0c6](https://bitbucket.org/atlassian/atlaskit/commits/3c1f0c6))

## 1.3.2 (2017-02-16)

- fix; Query should be optional
  ([4e05ce1](https://bitbucket.org/atlassian/atlaskit/commits/4e05ce1))
- fix; refactor stories to use // rather than http://
  ([a0826cf](https://bitbucket.org/atlassian/atlaskit/commits/a0826cf))
- Fixing types in mention resource
  ([60a3538](https://bitbucket.org/atlassian/atlaskit/commits/60a3538))

## 1.3.1 (2017-02-10)

- fix; Updates package to have correct dev-dependency for util-common-test
  ([403d232](https://bitbucket.org/atlassian/atlaskit/commits/403d232))

## 1.3.0 (2017-02-09)

- Adding method for getting number of mentions and made positioning props optional again
  ([51d0591](https://bitbucket.org/atlassian/atlaskit/commits/51d0591))
- uncomment tests that turned out not that flakey
  ([f100134](https://bitbucket.org/atlassian/atlaskit/commits/f100134))

## 1.2.0 (2017-02-07)

- Disable failing test, remove unused file.
  ([5075309](https://bitbucket.org/atlassian/atlaskit/commits/5075309))

## 1.1.1 (2017-02-07)

- fix; Updates docs to mention using yarn to install
  ([5af03bf](https://bitbucket.org/atlassian/atlaskit/commits/5af03bf))
- fix; Rearrange tsconfig.json organisation to allow per-package configuration.
  ([6c6992d](https://bitbucket.org/atlassian/atlaskit/commits/6c6992d))
- Bump to a real version of lozenge
  ([b77862d](https://bitbucket.org/atlassian/atlaskit/commits/b77862d))
- Fix dependency on util-shared-styles
  ([9b4e3c6](https://bitbucket.org/atlassian/atlaskit/commits/9b4e3c6))
- Remove legacy .js file, add MentionItem export.
  ([5c021e2](https://bitbucket.org/atlassian/atlaskit/commits/5c021e2))

## 1.1.0 (2017-02-06)

- fix; Updates package to use scoped ak packages
  ([db5c2f6](https://bitbucket.org/atlassian/atlaskit/commits/db5c2f6))
- Export MentionItem for not list/picker use cases.
  ([7cdd17f](https://bitbucket.org/atlassian/atlaskit/commits/7cdd17f))
- Expose selectIndex and selectId apis on the relevant components.
  ([25d7ebf](https://bitbucket.org/atlassian/atlaskit/commits/25d7ebf))
- Migrating to typescrypt ([1bff7bc](https://bitbucket.org/atlassian/atlaskit/commits/1bff7bc))
