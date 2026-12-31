# @atlaskit/smart-card

## 46.34.9

### Patch Changes

- Updated dependencies

## 46.34.8

### Patch Changes

- Updated dependencies

## 46.34.7

### Patch Changes

- [`dd89a0d0bd6a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd89a0d0bd6a0) -
  [ux] Show a confirmation dialog when a user chooses Connect on an unauthorized third-party Smart
  Link in the `platform_sl_3p_pre_connect_modal` experiment. Users with the win-back gate enabled
  skip this experiment in every app. Smart Links uses the product's registered host adapter when
  available and falls back to the standalone dialog in any app. Track each eligible Connect click
  through dismissal or authentication in both experiment groups.

## 46.34.6

### Patch Changes

- [`24eab3dbadbd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24eab3dbadbd3) -
  Record Smart Link Connect clicks before authorization starts and keep retry analytics tied to the
  original click.
- [`f0a6c7aca8439`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0a6c7aca8439) -
  [ux] Add a shared pre-connection dialog for the `platform_sl_3p_pre_connect_modal` experiment. The
  dialog shows the provider’s icon in a bordered tile and falls back to a generic app icon if
  needed. Products can use the standalone dialog or register a host adapter that supplies their
  modal manager’s close callbacks. Smart Links provides the content and handles the user's choice.
- Updated dependencies

## 46.34.5

### Patch Changes

- [`d2e639c144c51`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2e639c144c51) -
  Allow Smart Link callers to link a Connect click to its authentication attempts and outcomes by
  supplying a journey ID.
- Updated dependencies

## 46.34.4

### Patch Changes

- [`94ce5c97931ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ce5c97931ff) -
  Use selected background and border tokens for the selected automation rule when
  `platform-dst-tokens-finesse` is enabled.

## 46.34.3

### Patch Changes

- [`38cce5ee02f8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38cce5ee02f8e) -
  Fix pre-existing Compiled strictness violations exposed by @compiled/react stricter xcss and css
  types
- Updated dependencies

## 46.34.2

### Patch Changes

- [`232580e80b7e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/232580e80b7e5) -
  Simplify `Box` and `Focusable` generic element types (`CustomElementType = AllowedElements`,
  default `'div'` / `'button'`, direct `JSX.IntrinsicElements[T]` lookup, explicit component export
  annotations) to eliminate the 118-element union expansion at every call site, and update surfaced
  call-site types accordingly.
- Updated dependencies

## 46.34.1

### Patch Changes

- Updated dependencies

## 46.34.0

### Minor Changes

- [`cda07edc794d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cda07edc794d9) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.33.2

### Patch Changes

- [`4e856dfb69520`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e856dfb69520) -
  Smart cards now use the host’s navigation callback without a feature gate. Cards keep their
  original links when the host provides no callback.
- Updated dependencies

## 46.33.1

### Patch Changes

- [`d794b226a041e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d794b226a041e) -
  Resolve imported image URLs when consumed so server prewarm does not capture the asset base.
- Updated dependencies

## 46.33.0

### Minor Changes

- [`4f54da81ec3ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f54da81ec3ee) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.32.7

### Patch Changes

- [`6e6ab5b8d1edd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e6ab5b8d1edd) -
  Enable noUncheckedIndexedAccess and suppress newly reported TypeScript errors.
- Updated dependencies

## 46.32.6

### Patch Changes

- [`d0019b825c7be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0019b825c7be) -
  Finalize the message IDs of the V2 unauthenticated block card (behind
  `platform_sl_3p_unauth_block_v2_exp`) by removing the `.non-final` suffix, so the heading,
  benefit, Connect, social proof and "Why use Smart Links?" messages are sent for translation.

## 46.32.5

### Patch Changes

- [`1329959757a76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1329959757a76) -
  In the V2 unauthenticated block card (behind `platform_sl_3p_unauth_block_v2_exp`), treat
  providers with auth scope overrides (appify) like any other provider: they now show the same copy,
  social proof when eligible and the "Why use Smart Links?" link. The link still opens in a new tab
  but no longer shows the external link icon.
- Updated dependencies

## 46.32.4

### Patch Changes

- Updated dependencies

## 46.32.3

### Patch Changes

- [`877e3fd379ffc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/877e3fd379ffc) -
  Link the inferred project hover card title to the project page behind
  `rovo_smartlink_enable_inferred_project_hover`. Use the new optional title callback to track Smart
  Link clicks alongside the card’s `view_inferred_project` action. Include the navigation ID when
  Chat enables `rovo_chat_inferred_project_link_attribution`.
- Updated dependencies

## 46.32.2

### Patch Changes

- Updated dependencies

## 46.32.1

### Patch Changes

- [`fbe68b53ea9ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fbe68b53ea9ff) -
  Use consistent Smart Link loading for inferred-project custom hover code and data hydration,
  retaining the standard preview on failure behind rovo_smartlink_enable_inferred_project_hover.
  Report hover render success once custom content is ready, announce loading during component
  download and hydration, and preserve loading content until the error fallback takes over.
- [`57e4c575f852a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57e4c575f852a) -
  [ux] Extend the “Connect to update” label on unauthorised inline Smart Links to additional apps
  behind the `platform_sl_3p_connect_to_update_all_apps` feature gate.
- Updated dependencies

## 46.32.0

### Minor Changes

- [`3bb3e1b9980f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bb3e1b9980f3) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- [`cad1f6f3e6f9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cad1f6f3e6f9f) -
  Make the “Connect to update” wording permanent for unauthorised inline Smart Links in Jira and
  Confluence web. Remove the `platform_sl_3p_preauth_update_cta_exp` experiment and its
  `platform_sl_3p_preauth_update_cta_fg` gate.
- Updated dependencies

## 46.31.5

### Patch Changes

- [`b73a98e2558a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b73a98e2558a2) -
  Catch fatal errors rethrown by `register()` when a hover card resolves an unregistered link, so
  unsupported URLs no longer cause unhandled promise rejections.
- Updated dependencies

## 46.31.4

### Patch Changes

- [`c53323096165c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c53323096165c) -
  Let the host product supply its own Remix flow for the Smart Link appearances it declares. Behind
  `platform_sl_3p_auth_visualize_killswitch` and `platform_sl_3p_auth_visualize_exp`.
- Updated dependencies

## 46.31.3

### Patch Changes

- [`6f3cc004317a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f3cc004317a0) -
  Change the V2 unauthenticated block card link (behind `platform_sl_3p_unauth_block_v2_exp`) to
  "Why use Smart Links?". Providers with auth scope overrides (appify) now show the V2 copy and
  Connect action with their existing product-integration link and no social proof. Cards shown
  because data export is blocked no longer record exposure for `platform_sl_3p_unauth_block_v2_exp`.
- Updated dependencies

## 46.31.2

### Patch Changes

- [`1d14360b10055`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d14360b10055) -
  Cleanup `feature_gate` `platform_bandicoots-smartlink-unresolved-error-key`. Unresolved smart link
  analytics now always include the error and fall back to the error's `extensionKey`.
- [`fd6f255bd1ce7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd6f255bd1ce7) -
  Open Rovo with the connected Slack conversation after successful authentication and resolution,
  behind `platform_sl_slack_post_auth_chat_open_fg` and `platform_sl_slack_post_auth_chat_open_exp`.
  Add Slack onboarding copy and starter prompts, and attach the conversation to typed questions.
  Draft prompt payloads remain excluded from translation uploads.

  Add the optional `postAuthChat` context API for shared attempt tracking and live Rovo
  availability, and support Slack in the existing post-auth provider type. Prevent stale or
  duplicate launches, preserve connection feedback, and respect context dismissal and chat resets.
  Google Drive behavior is unchanged.

  Clear Slack-owned context on chat switches and previous empty-chat launches on onboarding. Hide
  Slack suggestions after context removal, and isolate the initiating Slack resolution from sibling
  batches.

  Keep typed and suggestion-click Slack context scoped to its conversation, including during
  asynchronous request preparation.

- Updated dependencies

## 46.31.1

### Patch Changes

- [`13216ba4eb78d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13216ba4eb78d) -
  Identify Compiled wrappers without depending on minified component names.

## 46.31.0

### Minor Changes

- [`c4891ab89a4f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4891ab89a4f0) -
  Add a shared plugin capability gated by `rovo_smartlink_enable_inferred_project_hover` for custom
  resolved Smart Link hovers, including inline links and Flexible Card rows in Lumina link lists.
  Reuse the inferred-project card body through the restricted plugin bundle, retaining standard link
  rendering and fallback previews.

  Fetch rich Inferred Project data from the frontend only when the custom hover opens, including
  related artifacts and existing promotion state. Reuse cached details and refresh promotion on each
  opening, independently of the backend hydration gate.

  Register the shared plugins in Rovo Chat so its inline Smart Links can use the same
  inferred-project hover in sidebar and full-page layouts.

  Expose the inferred-project Smart Link plugin from smart-knowledge-cards so Chat can register it
  without the Remix dependency cycle.

  Keep shared custom-hover registration in a dedicated factory and memoize hydrated hover data
  across rerenders.

  Preserve Chat link navigation attribution, support explicit dismissal after custom-hover
  interaction on both popup paths, and report unavailable hydration instead of remaining in a
  loading state when disabled or missing context.

  Hide claim controls when a promotion refresh fails after a cached unclaimed result, while
  preserving cached confirmed claims.

  Inherit host navigation attribution when the Chat-specific callback is inactive instead of
  overriding it with an explicit undefined value.

### Patch Changes

- Updated dependencies

## 46.30.4

### Patch Changes

- Updated dependencies

## 46.30.3

### Patch Changes

- Updated dependencies

## 46.30.2

### Patch Changes

- [`99e53fbcf816d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99e53fbcf816d) -
  Add an optional `getNavigationIdParam` callback to `SmartCardProvider`. Rovo Chat uses it to
  correlate inferred project Smart Link clicks with Home visits using shared URL parameter names.
  Allow inferred project feedback to identify the Home entity page and Chat or direct entry points.
- Updated dependencies

## 46.30.1

### Patch Changes

- [`82f2c383a1a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82f2c383a1a01) -
  Remove the `platform_sl_3p_preauth_better_hovercard` experiment and its
  `platform_sl_3p_preauth_better_hovercard_killswitch` gate. All Smart Card consumers now show the
  Rovo hover card for third-party links that can be connected when Rovo is enabled. Consumers
  without Rovo continue to show the standard connect prompt.
- Updated dependencies

## 46.30.0

### Minor Changes

- [`2e6f662ed3b72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e6f662ed3b72) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.29.1

### Patch Changes

- [`ea88ead8a5b8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea88ead8a5b8b) -
  Make shipped embed frame navigation permanent, preserving consumer cancellation and embedded
  content interactions.
- Updated dependencies

## 46.29.0

### Minor Changes

- [`0d5f172e94422`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d5f172e94422) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- [`d24ddddca4563`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d24ddddca4563) -
  Add a V2 unauthorized block card (with and without social proof) behind the experiment
  `platform_sl_3p_unauth_block_v2_exp`. Without an auth flow, or for providers with auth scope
  overrides (appify), V2 keeps the existing explanation text; without an auth flow it also shows no
  Connect action. The current card is unchanged when the experiment is off.
- Updated dependencies

## 46.28.0

### Minor Changes

- [`27a302c244f09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27a302c244f09) -
  Remove retired block-card social-proof experiment telemetry and metadata helpers while retaining
  the shipped social-proof UI and normal Smart Link analytics events.

### Patch Changes

- [`a537fbacefc8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a537fbacefc8d) -
  Status menus now honor the existing `ui.shouldRenderStatusToParent` opt-in without a feature gate.
- Updated dependencies

## 46.27.6

### Patch Changes

- [`694506707df7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/694506707df7c) -
  With the top-layer gate on, the hover card opens at the cursor, stays inside the window and closes
  when the page scrolls.
- Updated dependencies

## 46.27.5

### Patch Changes

- [`00a9cf66f019a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00a9cf66f019a) -
  Updates to the new `useUnclaimedEscape` name from `@atlaskit/top-layer`.
- Updated dependencies

## 46.27.4

### Patch Changes

- Updated dependencies

## 46.27.3

### Patch Changes

- [`5eda9fb3fa92b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5eda9fb3fa92b) -
  Clean up the `platform_dst-modal_title` feature gate: modals are now always named by their visible
  `ModalTitle` instead of an `aria-label`.
- Updated dependencies

## 46.27.2

### Patch Changes

- [`3c909c550e172`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c909c550e172) -
  Clean up the `nike_r19_render_unmount` feature gate. Detached trees now always mount with the
  React 18/19 `createRoot` API and unmount with `root.unmount()`; the legacy `ReactDOM.render` path
  is removed.
- Updated dependencies

## 46.27.1

### Patch Changes

- Updated dependencies

## 46.27.0

### Minor Changes

- [`64276ad5c1900`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64276ad5c1900) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.26.1

### Patch Changes

- [`3143d7fee72f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3143d7fee72f2) -
  Remove unused per-provider unauthorised block card images.
- Updated dependencies

## 46.26.0

### Minor Changes

- [`d483aab352311`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d483aab352311) -
  [ux] Show display names for Assets schema and object types in Smart Links behind
  assets_smart_link_fe_display_name

### Patch Changes

- [`77b86be6975ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77b86be6975ae) -
  Add journey and attempt IDs to Smart Card authentication analytics behind
  platform_sl_connect_auth_winback_enabled_fg.
- Updated dependencies

## 46.25.12

### Patch Changes

- [`13da9699a93d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13da9699a93d5) -
  Use the wording shipped by the terminology refresh.
- Updated dependencies

## 46.25.11

### Patch Changes

- [`ddcc689c927a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddcc689c927a4) -
  Migrate `platform_sl_3p_preauth_better_hovercard` to the Platform experiment API. The experiment
  keeps its existing Smart Link hovercard behaviour.
- Updated dependencies

## 46.25.10

### Patch Changes

- [`d1e753a4742dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1e753a4742dc) -
  Add an optional host registration function for Smart Links connection flags. In the flag
  treatment, Connect opens a pending flag. When authentication finishes, Smart Links dismisses
  pending and shows a new success or retry flag, including when the user already dismissed pending.
- Updated dependencies

## 46.25.9

### Patch Changes

- [`a3b1d7238d608`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3b1d7238d608) -
  Add the localized flag view for pending, retryable, and successful Smart Links account
  connections. The flag is intended for the flag treatment of `platform_sl_connect_auth_winback_exp`
  behind `platform_sl_connect_auth_winback_enabled_fg`.
- [`271d3dcba7a13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/271d3dcba7a13) -
  Track a Connect flag's authorization attempts and retries across Smart Card hover previews. Each
  sign-in result gets a new flag, including when the user dismissed the pending flag. On an eligible
  Connect click, `platform_sl_connect_auth_winback_enabled_fg` controls enrollment in the flag
  treatment of `platform_sl_connect_auth_winback_exp`. Hosts can supply
  `renderers.connectAuthFallbackProduct` when the Smart Card product is absent.
- Updated dependencies

## 46.25.8

### Patch Changes

- [`6579a805b2fa8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6579a805b2fa8) -
  Add the platform_sl_slack_post_auth_chat_open_fg rollout gate and Slack post-auth audience
  eligibility helpers. Evaluate platform_sl_slack_post_auth_chat_open_exp only after an eligible
  conversation resolves; live auth integration follows separately.

## 46.25.7

### Patch Changes

- [`9656070711f5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9656070711f5e) -
  When `platform_smart_link_preview_embed_url` is enabled, direct clicks in both cohorts of
  `platform_hover_card_preview_panel` expand Confluence tiny links on the host selected by the
  preview provider. Full Confluence page links keep their original destinations and headings. The
  optional `panelData.preservePanelUrlOrigin` hint tells the panel to retain the provider’s origin.
- Updated dependencies

## 46.25.6

### Patch Changes

- Updated dependencies

## 46.25.5

### Patch Changes

- Updated dependencies

## 46.25.4

### Patch Changes

- Updated dependencies

## 46.25.3

### Patch Changes

- [`596f98c90a4fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/596f98c90a4fc) -
  Remove the confluence-issue-terminology-refresh gate and retain the shipped work item terminology.

## 46.25.2

### Patch Changes

- Updated dependencies

## 46.25.1

### Patch Changes

- [`cf6aa5b74595f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf6aa5b74595f) -
  Remove the `project-terminology-refresh` experiment and keep its enabled terminology behavior.
- Updated dependencies

## 46.25.0

### Minor Changes

- [`d8caea813f3c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8caea813f3c5) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.24.7

### Patch Changes

- Updated dependencies

## 46.24.6

### Patch Changes

- [`b494121cb3e9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b494121cb3e9a) -
  Cleanup `feature_gate` `platform_sl_rovo_summarize_icon_consistency`. Block and embed Smart Link
  Rovo chat actions now always use the Summarize icon consistently with the inline card.
- Updated dependencies

## 46.24.5

### Patch Changes

- Updated dependencies

## 46.24.4

### Patch Changes

- Updated dependencies

## 46.24.3

### Patch Changes

- Updated dependencies

## 46.24.2

### Patch Changes

- Updated dependencies

## 46.24.1

### Patch Changes

- Updated dependencies

## 46.24.0

### Minor Changes

- [`2ed346f73d4c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ed346f73d4c5) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.23.6

### Patch Changes

- Updated dependencies

## 46.23.5

### Patch Changes

- [`3f6ba48187c01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f6ba48187c01) -
  Record platform_sl_3p_auth_visualize_exp exposure for eligible Remix action placements in both
  cohorts and preserve the original analytics ID when an embed falls back to a block card behind
  platform_sl_3p_auth_visualize_killswitch.
- Updated dependencies

## 46.23.4

### Patch Changes

- Updated dependencies

## 46.23.3

### Patch Changes

- Updated dependencies

## 46.23.2

### Patch Changes

- Updated dependencies

## 46.23.1

### Patch Changes

- Updated dependencies

## 46.23.0

### Minor Changes

- [`e307d210d86b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e307d210d86b3) -
  In the Visualize experiment, the Visualize action on Google Sheets links only shows where the
  `remix` link provider plugin reports Remix is available. Inline, block and embed cards show Remix
  text and icon, and open the plugin-owned Remix modal instead of sending a Rovo Chat prompt.

  Give Remix its own action configuration (`remixAction.optIn` and `CardAction.RemixAction`
  exclusion), extraction, and click analytics, independent of Rovo Chat actions. Hover previews do
  not show Remix or record an exposure, and Remix clicks reuse the card's analytics ID when
  available.

### Patch Changes

- Updated dependencies

## 46.22.3

### Patch Changes

- [`3699d22899b88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3699d22899b88) -
  Add optional journey, attempt, retry parent, and source stage fields to the Smart Link
  authentication start event.
- Updated dependencies

## 46.22.2

### Patch Changes

- Updated dependencies

## 46.22.1

### Patch Changes

- [`3ffe448074a7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ffe448074a7a) -
  Clean up the `platform_avp_smartlink_embed_product_context` feature gate. Embed cards that support
  product context now always send the host product.
- Updated dependencies

## 46.22.0

### Minor Changes

- [`bbaf4606a0e96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbaf4606a0e96) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.21.1

### Patch Changes

- [`d2d28a9303775`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2d28a9303775) -
  Removed the `mode` prop from `Popup`, as `@atlaskit/popup` no longer has it.
- Updated dependencies

## 46.21.0

### Minor Changes

- [`c5b72834f2613`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5b72834f2613) -
  Move `@atlaskit/link-test-helpers` from `dependencies` to `devDependencies`. It is only imported
  by smart-card's own tests, so shipping it as a runtime dependency pulled `fetch-mock` — and
  through it a vulnerable `path-to-regexp` — into the dependency tree of every consumer.

  No exports, entrypoints or behaviour change. Consumers that imported `@atlaskit/link-test-helpers`
  without declaring it, relying on it being hoisted via `@atlaskit/smart-card`, should add it to
  their own `devDependencies`.

### Patch Changes

- [`a346e2fe9ed1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a346e2fe9ed1e) -
  Keep social proof for eligible unauthorised block cards and remove the experiment lookup.
- Updated dependencies

## 46.20.4

### Patch Changes

- [`84acac046680f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84acac046680f) -
  Add optional ariaLabel to flexible card ActionItem so callers can provide a unique accessible name
  for icon-only actions
- Updated dependencies

## 46.20.3

### Patch Changes

- Updated dependencies

## 46.20.2

### Patch Changes

- Updated dependencies

## 46.20.1

### Patch Changes

- Updated dependencies

## 46.20.0

### Minor Changes

- [`2586e93a16712`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2586e93a16712) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.19.12

### Patch Changes

- [`cf3285c18814b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf3285c18814b) -
  Cleanup `feature_gate` `platform_sl_block_card_rovo_action_respect_hide`. `useBlockCardRovoAction`
  now always respects `actionOptions.hide` / `exclude` for the Rovo chat action.
- [`cc2f601cba535`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc2f601cba535) -
  Make Smart Link response extractors null-safe after removing the platform_sl_null_safe_extractors
  feature gate.

## 46.19.11

### Patch Changes

- Updated dependencies

## 46.19.10

### Patch Changes

- Updated dependencies

## 46.19.9

### Patch Changes

- Updated dependencies

## 46.19.8

### Patch Changes

- [`759822ed19ecb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/759822ed19ecb) -
  Remove the fully rolled out `platform_sl_3p_post_auth_chat_open_fg` gate and its package
  registration, retaining automatic Rovo chat launch for eligible Smart Links.

## 46.19.7

### Patch Changes

- [`24eb3c80a0aec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24eb3c80a0aec) -
  Cleanup experiment `platform_sl_hydration_safe_content`. Smart Link dates and social proof use
  hydration-safe content during SSR and hydration only when the Smart Card provider's product is
  Confluence. Other products and standalone elements retain the control behavior.

## 46.19.6

### Patch Changes

- Updated dependencies

## 46.19.5

### Patch Changes

- [`90e0787d8eeb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90e0787d8eeb7) -
  Removed the `platform_smart_link_preview_a11y_label` feature gate. Smart Link preview controls
  include the resource title in their accessible names when a title is available.

## 46.19.4

### Patch Changes

- [`be79f728fefbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be79f728fefbf) -
  Preserve inherited embed dimensions for cached lazy Smart Links. With
  `platform_smartlink_render_settled_link_on_mount` on, observe the loader and retain the
  placeholder wrapper for consumer styling. With the gate off, use the original placeholder observer
  and render the card after intersection.
- Updated dependencies

## 46.19.3

### Patch Changes

- Updated dependencies

## 46.19.2

### Patch Changes

- Updated dependencies

## 46.19.1

### Patch Changes

- Updated dependencies

## 46.19.0

### Minor Changes

- [`8461651871dd6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8461651871dd6) -
  Add an optional `onSmartLinkAuthFailed` link-provider callback that Smart Cards call whenever an
  auth attempt is rejected or abandoned. It receives the link's status before auth, the auth error
  type and, when available, the extension key, the auth URL's OAuth service key and the app name;
  the host decides how to respond.

### Patch Changes

- Updated dependencies

## 46.18.2

### Patch Changes

- Updated dependencies

## 46.18.1

### Patch Changes

- [`a4ae7ed763922`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4ae7ed763922) -
  Cleanup `feature_gate` `platform_lp_non_bold_large_sl_icon`. Large Smart Link icon tiles now
  always use the non-bold appearance.
- [`6594fc2cf92b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6594fc2cf92b4) -
  On the top-layer path, `EmbedModal` lets its modal handle Escape.
- [`eb77966ab2676`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb77966ab2676) -
  Restrict the pre-auth value proposition modal to Google Drive, SharePoint, OneDrive, Slack and
  GitHub under platform_sl_3p_preauth_value_modal_killswitch.
- Updated dependencies

## 46.18.0

### Minor Changes

- [`01ffb8c2ec30f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01ffb8c2ec30f) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.17.0

### Minor Changes

- [`c13b574ab38d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13b574ab38d2) -
  Declare the workspace dependencies used by package source and emitted types so isolated
  installations can resolve them.

### Patch Changes

- [`930e07f6f6e2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/930e07f6f6e2a) -
  Preserve CardSSR error containment behind platform_smartlink_cardssr_missing_events while
  retaining missing analytics and UFO events. Do not forward caught boundary errors to consumer
  onError callbacks. Keep best-effort analytics and UFO diagnostics exception-safe so their own
  failures cannot escape the card boundary, and skip diagnostic context extraction for resolver API
  errors.
- [`b1dec19499f60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1dec19499f60) -
  Cleanup feature gate platform_lp_use_generator_icon_for_provider, retaining generator provider
  icons and separate entity icons.
- Updated dependencies

## 46.16.0

### Minor Changes

- [`b246dad7a0032`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b246dad7a0032) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- [`79bf848b02b91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79bf848b02b91) -
  Use the existing Smart Card choreographer integration for the pre-auth value modal under
  platform_sl_3p_preauth_value_modal_killswitch. Add an optional slot-offer predicate to recheck
  eligibility, frequency caps and experiment assignment before claiming permission. Keep the
  existing modal API and editor toolbar integration, and count early user interactions toward the
  frequency cap.
- Updated dependencies

## 46.15.0

### Minor Changes

- [`e7c39cfa5da6c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7c39cfa5da6c) -
  Cleanup `feature_gate` `platform_sl_replace_react_loadable`. Smart card icons, follow action icons
  and the embed Rovo actions footer now always load via `React.lazy` instead of `react-loadable`.
  Remove the unused `react-loadable` and `@types/react-loadable` dependencies from
  `@atlaskit/smart-card`.

### Patch Changes

- Updated dependencies

## 46.14.6

### Patch Changes

- Updated dependencies

## 46.14.5

### Patch Changes

- [`e95eb679b4cb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e95eb679b4cb2) -
  Cleanup `feature_gate` `platform_smartlink_inline_resolve_optimization`. Inline smart links now
  always pass their appearance to ORS for optimized resolution, and hover cards upgrade to full
  block data.
- Updated dependencies

## 46.14.4

### Patch Changes

- Updated dependencies

## 46.14.3

### Patch Changes

- [`68e34ed4b53ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68e34ed4b53ae) -
  Add light and dark Rovo snapshot illustrations and updated heading and body to the One Click Chat
  spotlight behind platform_sl_one_click_chat_spotlight_v2_fg.
- Updated dependencies

## 46.14.2

### Patch Changes

- [`3ff81b8eba204`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ff81b8eba204) -
  Use a primary button for the One Click Chat spotlight CTA behind
  platform_sl_one_click_chat_spotlight_v2_fg.
- Updated dependencies

## 46.14.1

### Patch Changes

- Updated dependencies

## 46.14.0

### Minor Changes

- [`75d086dab7677`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/75d086dab7677) -
  Keep the One Click Chat spotlight arrow aligned when navigation moves its anchor, and use the
  shared manual Popup for rendering. Controlled by `platform_sl_one_click_chat_spotlight_v2_fg`.

### Patch Changes

- [`58dfe28c3560c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58dfe28c3560c) -
  Remove `platform_sl_inline_social_proof_hydration_fix` and keep inline Smart Link social proof
  hydration safe across shared consumers.

## 46.13.17

### Patch Changes

- Updated dependencies

## 46.13.16

### Patch Changes

- Updated dependencies

## 46.13.15

### Patch Changes

- [`94556d43a90e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94556d43a90e7) -
  Behind feature gate `platform_smartlink_cardssr_missing_events`:

  - CardSSR fires the analytics and UFO events it was missing compared to Card: `renderFailed`,
    `chunkLoadFailed`, `smart-link-rendered` and `smart-link-authenticated` UFO failures and
    `onError` on render failure, the sampled `smart-link-rendered` UFO experience (started at the
    active UFO interaction start time, with `ssr` and `timingStrategy` metadata) and performance
    marks/measures cleanup on unmount.
  - Card and CardSSR `chunkLoadFailed` event reports `display: 'flexible'` for flexible cards.

- [`334b49b293c0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/334b49b293c0a) -
  Use the same Summarize Rovo action icon (AiGenerativeTextSummaryIcon) in inline, block and embed
  cards behind the feature gate `platform_sl_rovo_summarize_icon_consistency`.
- [`e0fb460e4c662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0fb460e4c662) -
  Use named dropdown menu component imports from their dedicated export paths.
- Updated dependencies

## 46.13.14

### Patch Changes

- [`bd9956a08cd92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd9956a08cd92) -
  A lazy-loaded card whose link the store has already settled renders at once instead of the loading
  placeholder, behind the `platform_smartlink_render_settled_link_on_mount` gate.
- Updated dependencies

## 46.13.13

### Patch Changes

- [`63dbc92cc0454`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63dbc92cc0454) -
  Block card Rovo actions now respect `actionOptions.hide` / `exclude` for the Rovo chat action
  behind `platform_sl_block_card_rovo_action_respect_hide`, so prompt experiments aren't evaluated
  when the action is hidden.
- [`dc96c4e123816`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc96c4e123816) -
  Cleanup `feature_gate` `social-proof-3p-unauth-block-fg`. Unauthorised block cards now always use
  the social proof experiment wrapper and include social proof `experimentMeta` in `renderSuccess`
  analytics.
- Updated dependencies

## 46.13.12

### Patch Changes

- Updated dependencies

## 46.13.11

### Patch Changes

- [`ae16152bb7842`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae16152bb7842) -
  Cleanup `feature_gate` `jfp-magma-platform-lozenge-jump-fix`. Inline card lozenges now always use
  relative positioning (`top: -1px`) to align with text without causing a layout shift.

## 46.13.10

### Patch Changes

- [`fee3f4bde13ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fee3f4bde13ca) -
  Cleanup `feature_gate` `platform_sl_3p_auth_rovo_embed_footer_kill_switch`. The Confluence embed
  card Rovo actions footer setup is now always enabled.
- Updated dependencies

## 46.13.9

### Patch Changes

- Updated dependencies

## 46.13.8

### Patch Changes

- [`7f0754c33e3cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f0754c33e3cc) -
  [ux] Add a Rovo "Visualize" prompt for Google Sheets Smart Links (inline, block and embed card) in
  Confluence, behind the `platform_sl_3p_auth_visualize_exp` experiment and
  `platform_sl_3p_auth_visualize_killswitch` kill switch.
- [`6429528944cd2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6429528944cd2) -
  Clean up `platform-smart-card-shift-key` while retaining the existing Ctrl and Command click
  behavior.
- Updated dependencies

## 46.13.7

### Patch Changes

- Updated dependencies

## 46.13.6

### Patch Changes

- [`4ae03b7faac86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ae03b7faac86) -
  Make the shipped Google Smart Link post-auth Rovo Chat treatment permanent behind its feature
  gate.
- Updated dependencies

## 46.13.5

### Patch Changes

- Updated dependencies

## 46.13.4

### Patch Changes

- [`93d2771d53c68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93d2771d53c68) -
  Behind feature gate platform_sl_null_safe_extractors: stop smart link cards from throwing when the
  ORS resolve response has no data (e.g. meta only) by defaulting missing data/meta in the flexible
  UI context and guarding block card metadata for Bitbucket and Jira.
- Updated dependencies

## 46.13.3

### Patch Changes

- Updated dependencies

## 46.13.2

### Patch Changes

- [`8dbc6d82d98b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8dbc6d82d98b0) -
  Prevent cached social proof and date formatting hydration mismatches behind the
  platform_sl_hydration_safe_content experiment (isEnabled parameter). Preserve cache-first
  personalization and local date formatting after hydration.

  Evaluate the experiment only for eligible server-rendered content, avoiding exposures on
  client-only mounts and additional hydration updates in control.

- [`4fc5a097ea8ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fc5a097ea8ce) -
  Add reusable host choreography and an adapter factory for Smart Card experiments. The one-click
  chat spotlight uses it behind platform_sl_one_click_chat_spotlight_v2_fg, preserving local
  eligibility and dismissal policy. Missing-host notifications do not repeat when only the
  unavailable callback changes. The adapter keeps its choreography callbacks and return value stable
  between unchanged renders, and render functions receive a named `{ hasPermission }` value.
- [`7823af8452d72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7823af8452d72) -
  Remove the redundant 'Follow' text alternative from the decorative follow-action icon in the hover
  card and preview dialog action group, so assistive technology only announces the button's own
  accessible name.
- Updated dependencies

## 46.13.1

### Patch Changes

- Updated dependencies

## 46.13.0

### Minor Changes

- [`90cd00b7b6bc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90cd00b7b6bc2) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- [`d145f0018ddad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d145f0018ddad) -
  Cleanup `feature_gate` `platform_sl_click_inside_iframe`. Smart Links clicked inside an iframe now
  always open in a new tab.
- Updated dependencies

## 46.12.1

### Patch Changes

- Updated dependencies

## 46.12.0

### Minor Changes

- [`c25a07d9c8207`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c25a07d9c8207) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 46.11.4

### Patch Changes

- [`4fd933d5f3eec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fd933d5f3eec) -
  Enable Cmd/Ctrl-click, middle-click, and double-click on embed frame chrome and headers behind
  platform_editor_embed_open_in_new_tab. Extend the title link to the frame edges for native context
  menus and show a pointer cursor, while preserving embedded content and header controls.

  Preserve the embed header pointer cursor when editor Live Pages styles reset nested link cursors.
  Apply the legacy embed cursor reset only when the navigation experiment is disabled.

- Updated dependencies

## 46.11.3

### Patch Changes

- Updated dependencies

## 46.11.2

### Patch Changes

- Updated dependencies

## 46.11.1

### Patch Changes

- [`b30fc64bbfc66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b30fc64bbfc66) -
  Cleanup `feature_gate` `smart-card-inline-resolved-view-refactor`. The inline card resolved view
  now always uses the functional component implementation.
- Updated dependencies

## 46.11.0

### Minor Changes

- [`4b0ec5ed92261`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b0ec5ed92261) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 46.10.4

### Patch Changes

- [`12b24838d8278`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12b24838d8278) -
  Replace react-loadable with React.lazy and Suspense for lazily loaded icons and the embed Rovo
  actions footer, behind the feature gate platform_sl_replace_react_loadable, for React 19
  compatibility. Loading and load-failure behaviour are unchanged: nothing renders while loading or
  if the chunk fails to load.

  Once the gate is fully rolled out, remove the react-loadable branches,
  `components/importIcon.tsx`, the local `importIcon` in `get-icon-for-file-type.tsx`, the
  `react-loadable` and `@types/react-loadable` dependencies, and the VR `ignoredErrors` entries for
  react-loadable state update warnings.

- Updated dependencies

## 46.10.3

### Patch Changes

- [`8b154e90bc483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b154e90bc483) -
  Cleanup experiment `platform_sl_embed_preauth_teaser_exp` and retain the standard Embed Card
  unauthorized view.
- [`5dbf2faf3ad04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dbf2faf3ad04) -
  Adds the resource title to Smart Link preview action accessible names across button and dropdown
  presentations, behind platform_smart_link_preview_a11y_label.
- Updated dependencies

## 46.10.2

### Patch Changes

- Updated dependencies

## 46.10.1

### Patch Changes

- Updated dependencies

## 46.10.0

### Minor Changes

- [`a43d1f580386a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a43d1f580386a) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.9.1

### Patch Changes

- [`ba8573779793b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba8573779793b) -
  Wrap the `EmbedModal` title in `ModalTitle` (inner `Heading` rendered as a `span`) and drop the
  modal `label` behind the `platform_dst-modal_title` feature gate. Behaviour is unchanged while the
  gate is off.
- Updated dependencies

## 46.9.0

### Minor Changes

- [`1a4294033a762`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a4294033a762) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.8.2

### Patch Changes

- [`baff2e6826566`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baff2e6826566) -
  Behind `platform_sl_embed_modal_escape_isolation`: the Smart Link embed preview modal now only
  handles Escape while it is the active layer, i.e. it is in front of the modal dialog stack and
  focus is inside it (or fell back to the body after last being inside it). A dialog opened on top
  of the preview, such as a Share dialog, now closes on Escape instead of the preview.

## 46.8.1

### Patch Changes

- [`c42a7e002d68c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c42a7e002d68c) -
  Remove the released billplat_a11y_icon_label_fix gate and always give Confluence and Jira
  decorative icons an empty label.

## 46.8.0

### Minor Changes

- [`366c86f823ba6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/366c86f823ba6) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.7.8

### Patch Changes

- [`28ac5d6dcda14`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28ac5d6dcda14) -
  Behind platform_sl_embed_modal_escape_isolation: pressing Escape in the Smart Link embed preview
  modal now closes only the modal, instead of also closing the drawer or modal it was opened from.
- Updated dependencies

## 46.7.7

### Patch Changes

- Updated dependencies

## 46.7.6

### Patch Changes

- Updated dependencies

## 46.7.5

### Patch Changes

- Updated dependencies

## 46.7.4

### Patch Changes

- Updated dependencies

## 46.7.3

### Patch Changes

- Updated dependencies

## 46.7.2

### Patch Changes

- Updated dependencies

## 46.7.1

### Patch Changes

- [`51aff6da58a78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51aff6da58a78) -
  Prevent inline Smart Link social proof from changing server-rendered markup during hydration
  behind `platform_sl_inline_social_proof_hydration_fix`.
- [`453452aa2765d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/453452aa2765d) -
  Update unauthorised inline Smart Link connect copy behind platform_sl_3p_preauth_update_cta_fg and
  platform_sl_3p_preauth_update_cta_exp.
- Updated dependencies

## 46.7.0

### Minor Changes

- [`4b09602a4596a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b09602a4596a) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 46.6.11

### Patch Changes

- Updated dependencies

## 46.6.10

### Patch Changes

- [`0dfffe2926e88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dfffe2926e88) -
  Cleanup `experiment` `platform_sl_3p_auth_rovo_embed_footer_exp`. Rovo action buttons in the
  footer of resolved 3P Smart Link embed cards in Confluence are now permanently on for eligible
  providers, still guarded by the `platform_sl_3p_auth_rovo_embed_footer_kill_switch` feature gate.
- Updated dependencies

## 46.6.9

### Patch Changes

- [`c8e3e3c3e096b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8e3e3c3e096b) -
  Add the missing period to the One Click Chat spotlight body copy, behind
  platform_sl_one_click_chat_spotlight_v2_fg.
- Updated dependencies

## 46.6.8

### Patch Changes

- Updated dependencies

## 46.6.7

### Patch Changes

- Updated dependencies

## 46.6.6

### Patch Changes

- Updated dependencies

## 46.6.5

### Patch Changes

- Updated dependencies

## 46.6.4

### Patch Changes

- Updated dependencies

## 46.6.3

### Patch Changes

- [`a611c962045d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a611c962045d6) -
  Keep the One Click Chat V2 spotlight open on outside clicks behind
  platform_sl_one_click_chat_spotlight_v2_fg, using the existing manual top-layer popover when
  enabled. Retain explicit CTA, close-button, and Escape interactions.
- Updated dependencies

## 46.6.2

### Patch Changes

- Updated dependencies

## 46.6.1

### Patch Changes

- Updated dependencies

## 46.6.0

### Minor Changes

- [`3a1738f3cde77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a1738f3cde77) -
  Add optional `ui.shouldRenderStatusToParent` to render a status menu beside its trigger in the DOM
  through Dropdown Menu's existing `shouldRenderToParent` option. The option defaults to false and
  requires `billplat_jira_list_dropdown_top_layer`. The independent `platform-dst-top-layer` rollout
  retains precedence when enabled.

### Patch Changes

- [`cb9f9a0085ea8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb9f9a0085ea8) -
  Cleanup `feature_gate` `platform_navx_3298_message_wrapper`. Form helper and error messages are
  now always rendered inside a `MessageWrapper` live region, and the Rovo link picker's display-text
  helper is permanently associated with its input via `aria-describedby`.
- Updated dependencies

## 46.5.9

### Patch Changes

- [`540dfbc983a9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/540dfbc983a9c) -
  Open link click in new tab when click inside iframe

## 46.5.8

### Patch Changes

- [`dd269d6b8b56d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd269d6b8b56d) -
  Update pre-auth modal benefit copy and order to Search, Get, and See, with each leading word bold.
  Keep the dynamic provider name and social-proof placement unchanged. Applies to both treatment
  variants of `platform_sl_3p_preauth_value_modal`, behind
  `platform_sl_3p_preauth_value_modal_killswitch`.
- Updated dependencies

## 46.5.7

### Patch Changes

- Updated dependencies

## 46.5.6

### Patch Changes

- Updated dependencies

## 46.5.5

### Patch Changes

- [`77fab8e2466a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77fab8e2466a7) -
  Distinguish Spotlight V2 CTA and inline action analytics sources behind
  platform_sl_one_click_chat_spotlight_v2_fg.

## 46.5.4

### Patch Changes

- Updated dependencies

## 46.5.3

### Patch Changes

- Updated dependencies

## 46.5.2

### Patch Changes

- [`6bab83f8b76de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6bab83f8b76de) -
  Remove the unused `jpx-1074-smart-links-iframe` feature gate, preserving the existing
  document-based iframe focus handling.

## 46.5.1

### Patch Changes

- [`c2a714462c2d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2a714462c2d1) -
  Update One Click Chat Spotlight V2 body and CTA copy behind
  platform_sl_one_click_chat_spotlight_v2_fg.
- Updated dependencies

## 46.5.0

### Minor Changes

- [`725211e3dd6b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/725211e3dd6b0) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 46.4.2

### Patch Changes

- Updated dependencies

## 46.4.1

### Patch Changes

- Updated dependencies

## 46.4.0

### Minor Changes

- [`a30367ae14f98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a30367ae14f98) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 46.3.2

### Patch Changes

- Updated dependencies

## 46.3.1

### Patch Changes

- [`f78306fac0d2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f78306fac0d2b) -
  Add the contextual inline One Click Chat Spotlight V2 UI, existing Rovo action integration and
  safe analytics under platform_sl_one_click_chat_spotlight_v2_fg. Only show the spotlight when its
  Rovo action is available, and prevent popup clicks from navigating the enclosing Smart Link.

  Load the optional spotlight asynchronously after mount, preserving the inline action while loading
  or if the chunk fails.

  Preserve the original inline Rovo action implementation when the gate is off; isolate spotlight
  refactoring in the gate-on component.

  Match the project poster's compact dark spotlight with a caret, provider-specific message,
  outlined Try Now action and accessible close control. Keep the existing gate, invocation,
  analytics and dismissal cooldown behavior.

  While Spotlight V2 is active, suppress competing hover previews (including pending hover timers)
  so top-layer light dismissal cannot consume Try Now before the Rovo action runs.

## 46.3.0

### Minor Changes

- [`457c77d8f6992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/457c77d8f6992) -
  Behind `platform-dst-top-layer-tooltip`: tooltips whose content changes on press (for example
  "Copy" to "Copied!") stay open to show the new content. `@atlaskit/editor-common` floating toolbar
  buttons and `@atlaskit/smart-card` stack-item actions add an optional
  `hasNewContentOnTriggerClick` prop.

### Patch Changes

- Updated dependencies

## 46.2.1

### Patch Changes

- Updated dependencies

## 46.2.0

### Minor Changes

- [`48ee35bbf1e1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48ee35bbf1e1b) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 46.1.14

### Patch Changes

- [`983eed01a5872`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/983eed01a5872) -
  Clean up `platform_sl_icons_refactor` and `platform_navx_smart_link_icon_label_a11y` as enabled.
  Smart Links retain the updated icon sizing and semantic icon labels for documents, file formats,
  and work types.

  In `@atlaskit/smart-card`, also clean up `platform_sl_priority_icon` and
  `platform_navx_jira_issue_type_icon_label_a11y` as enabled. Priority icons use the current assets
  without icon tiles, and Jira issue icons retain their resolver-provided subtype labels.

- Updated dependencies

## 46.1.13

### Patch Changes

- Updated dependencies

## 46.1.12

### Patch Changes

- Updated dependencies

## 46.1.11

### Patch Changes

- [`4a467a9d5ed8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4a467a9d5ed8b) -
  Clean up experiment `platform_sl_3p_preauth_social_proof_inline_cta` and feature gate
  `platform_sl_3p_preauth_soc_proof_inline_killswitch`. Inline Smart Links now permanently show the
  social proof CTA when personalization data is available, retaining the long connect label while
  data is unavailable. Remove the completed experiment’s analytics metadata. No public API changes.
- Updated dependencies

## 46.1.10

### Patch Changes

- Updated dependencies

## 46.1.9

### Patch Changes

- Updated dependencies

## 46.1.8

### Patch Changes

- Updated dependencies

## 46.1.7

### Patch Changes

- Updated dependencies

## 46.1.6

### Patch Changes

- Updated dependencies

## 46.1.5

### Patch Changes

- [`e769e157cf4ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e769e157cf4ad) -
  Add the One Click Chat Spotlight V2 eligibility hook behind
  platform_sl_one_click_chat_spotlight_v2_fg, using a fixed browser-origin suppression history
  shared across accounts. UI integration follows separately.

## 46.1.4

### Patch Changes

- Updated dependencies

## 46.1.3

### Patch Changes

- Updated dependencies

## 46.1.2

### Patch Changes

- Updated dependencies

## 46.1.1

### Patch Changes

- Updated dependencies

## 46.1.0

### Minor Changes

- [`067939baaaeb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/067939baaaeb9) -
  Fix the pre-auth value proposition modal in the `platform_sl_3p_preauth_value_modal` experiment
  treatments behind `platform_sl_3p_preauth_value_modal_killswitch`:
  - Allow titles to wrap in both treatment variants. Preserve the image variant's default height
    while allowing taller text to reveal more of the centered illustration, keeping provider icons
    aligned.
  - Truncate long provider names in the Connect button so the Close button remains fully visible.
  - Prevent editor floating toolbars from appearing above the modal using the existing `overlayOpen`
    user intent, without layout effects that warn during server rendering.

  In `@atlaskit/smart-card/pre-auth-value-proposition-modal`, `PreAuthValuePropositionModalProps`
  adds optional `onOpenChange` to notify hosts when the modal opens, closes, or unmounts.
  `@atlaskit/editor-plugin-card` adds an optional `UserIntentPlugin` integration and declares its
  package dependency.

## 46.0.3

### Patch Changes

- Updated dependencies

## 46.0.2

### Patch Changes

- [`2a16a22e685c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a16a22e685c8) -
  Use non-bold IconTile appearances for large and xlarge smart link icons when
  `platform_lp_non_bold_large_sl_icon` is enabled, including file-type tiles and core badge icons.
  Error and forbidden tiles stay bold. Gate off keeps the existing bold tile appearances.
- Updated dependencies

## 46.0.1

### Patch Changes

- Updated dependencies

## 46.0.0

### Patch Changes

- Updated dependencies

## 45.28.5

### Patch Changes

- [`63227e6ca3f48`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63227e6ca3f48) -
  Reuse the ORS block cache for platform_smartlink_inline_resolve_optimization requests while
  preserving full metadata replacement.
- Updated dependencies

## 45.28.4

### Patch Changes

- Updated dependencies

## 45.28.3

### Patch Changes

- [`dd8243b16c264`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd8243b16c264) -
  Use the entity-type icon in the Smart Link preview modal header, falling back to the existing
  JSON-LD icon when unavailable. All changes behind feature gate:
  platform_lp_use_generator_icon_for_provider.

## 45.28.2

### Patch Changes

- Updated dependencies

## 45.28.1

### Patch Changes

- Updated dependencies

## 45.28.0

### Minor Changes

- [`109d353d55cfb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/109d353d55cfb) -
  Add a pre-auth value proposition modal for unauthenticated third-party Smart Links created or
  converted in the editor. `@atlaskit/smart-card/pre-auth-value-proposition-modal` exports the
  controlled modal; editor lazy-loads it from Smart Link lifecycle events. Variants
  `modal_text_only` and `modal_with_image` (plus `control`) are behind experiment
  `platform_sl_3p_preauth_value_modal` and gate `platform_sl_3p_preauth_value_modal_killswitch`.
  Connect reuses the existing auth flow. The modal shows once per provider and at most once every
  seven days across providers. Open/close analytics use `source: 'preAuthValuePropositionModal'`.

### Patch Changes

- Updated dependencies

## 45.27.1

### Patch Changes

- [`27b51e491d701`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27b51e491d701) -
  Add internal eligibility and suppression utilities for One Click Chat Spotlight V2; production
  integration under platform_sl_one_click_chat_spotlight_v2_fg follows separately.

## 45.27.0

### Minor Changes

- [`69cbbe9ee0f63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69cbbe9ee0f63) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 45.26.0

### Minor Changes

- [`223c7e6ba956b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/223c7e6ba956b) -
  Add an optional `placement` prop to the hover card, for callers that need the card beside its
  trigger rather than under the pointer — a row in a list, say, where the default position covers
  the row being read. Left unset, positioning is unchanged.

  The prop is gated on the `confluence_1p_and_3p_connection_byline_experiment` experiment that
  introduced it, so it is inert for other callers until that gate is removed.

### Patch Changes

- Updated dependencies

## 45.25.1

### Patch Changes

- Updated dependencies

## 45.25.0

### Minor Changes

- [`ddf9deb4c8100`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddf9deb4c8100) -
  Add host product context support to Smart Link embed URLs (gated by
  platform_avp_smartlink_embed_product_context).

### Patch Changes

- Updated dependencies

## 45.24.7

### Patch Changes

- Updated dependencies

## 45.24.6

### Patch Changes

- Updated dependencies

## 45.24.5

### Patch Changes

- [`44e88b1074ac7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44e88b1074ac7) -
  Use dedicated Link Provider and Rovo conversation starter entrypoints while preserving existing
  bindings and type imports.
- Updated dependencies

## 45.24.4

### Patch Changes

- Updated dependencies

## 45.24.3

### Patch Changes

- [`a36a11400919c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a36a11400919c) -
  Cleanup platform_sl_action_refactoring
- Updated dependencies

## 45.24.2

### Patch Changes

- [`95f65ea31d9b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95f65ea31d9b4) -
  Remove the feature gate for SmartLink click analytics, [platform_smartlink_3pclick_analytics]
  (https://switcheroo.atlassian.com/ui/gates/fdd68661-5e95-468e-b92d-4489c112762a/key/platform_smartlink_3pclick_analytics?xpis=eyJicmlkZ2UiOiJzbWFydExpbmtzIiwiaWQiOiIxNzg5NTA4NjkzNzY2Iiwic291cmNlIjoiYml0YnVja2V0In0%3D)
  3P click analytics is now always enabled.

## 45.24.1

### Patch Changes

- Updated dependencies

## 45.24.0

### Minor Changes

- [`a8d86fe6554c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8d86fe6554c5) -
  Add an optional Flexible Card navigation policy. Embedded Confluence enables converted
  destinations with confluence_ep_shim_macro_links_v2.

  The confluence_ep_shim_macro_links_v2 gate controls callback inheritance, link destinations, and
  target overrides.

  Keep navigation separate from card metadata. Apply destinations directly to the rendered links.

### Patch Changes

- [`c7ac8f1cd5f6b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7ac8f1cd5f6b) -
  Migrate modal titles to ModalTitle behind platform_dst_modal-dialog-use-modal-title.
- Updated dependencies

## 45.23.4

### Patch Changes

- [`2bbc1c84de468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bbc1c84de468) -
  Migrate Volt consumer imports to existing definitions and align affected test mocks without
  changing runtime behavior.
- Updated dependencies

## 45.23.3

### Patch Changes

- [`76cb6eaf691bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76cb6eaf691bb) -
  Remove the retired rovogrowth-635-pre-auth-cta-preview-exp experiment and feature gate, preserving
  the shipped control CTA.
- Updated dependencies

## 45.23.2

### Patch Changes

- Updated dependencies

## 45.23.1

### Patch Changes

- Updated dependencies

## 45.23.0

### Minor Changes

- [`67e2f90d073f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67e2f90d073f8) -
  Refactor hover card entry points and mark its internal props that were expose unintentionally
  durng volt migration as deprecated

### Patch Changes

- [`ec5808c03c48f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec5808c03c48f) -
  Avoid redundant full block resolves and preserve concurrent appearance payloads for
  platform_smartlink_inline_resolve_optimization.
- Updated dependencies

## 45.22.6

### Patch Changes

- Updated dependencies

## 45.22.5

### Patch Changes

- [`db48c56767ec6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db48c56767ec6) -
  Use existing direct translation and Confluence Page entry points while preserving locale fallback
  and lazy loading.
- Updated dependencies

## 45.22.4

### Patch Changes

- Updated dependencies

## 45.22.3

### Patch Changes

- [`a095cd22de095`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a095cd22de095) -
  Make the rolled-out shape theme the default across Platform.
- Updated dependencies

## 45.22.2

### Patch Changes

- Updated dependencies

## 45.22.1

### Patch Changes

- Updated dependencies

## 45.22.0

### Minor Changes

- [`790c4f8c5dee0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/790c4f8c5dee0) -
  Add opt-in `/confluence-renderer` and `/local-model` entry points, lazy-load embedded-confluence
  in smart-card, and register chat autocomplete in the initial editor preset. Trello does not
  download embedded-confluence or web-llm with the default chat bundle. Confluence users keep focus
  when `platform_editor_ai_autocomplete_rovo_chat_editor` is on because the plugin is no longer
  added after mount.

### Patch Changes

- Updated dependencies

## 45.21.9

### Patch Changes

- Updated dependencies

## 45.21.8

### Patch Changes

- Updated dependencies

## 45.21.7

### Patch Changes

- Updated dependencies

## 45.21.6

### Patch Changes

- Updated dependencies

## 45.21.5

### Patch Changes

- Updated dependencies

## 45.21.4

### Patch Changes

- Updated dependencies

## 45.21.3

### Patch Changes

- Updated dependencies

## 45.21.2

### Patch Changes

- Updated dependencies

## 45.21.1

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

## 45.21.0

### Minor Changes

- [`942e8a15cbdf1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/942e8a15cbdf1) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 45.20.7

### Patch Changes

- Updated dependencies

## 45.20.6

### Patch Changes

- Updated dependencies

## 45.20.5

### Patch Changes

- [`8d869cadd115d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d869cadd115d) -
  Restore generator icons for Smart Link provider badges when entity-specific icons are available.
  Resolved embeds keep the entity icon next to the resource title. Unresolved embeds show the
  provider icon next to the provider name. Gate OFF preserves current entity icons in provider
  badges; gate ON uses generator icons for provider branding. All changes behind feature gate:
  `platform_lp_use_generator_icon_for_provider`.
- Updated dependencies

## 45.20.4

### Patch Changes

- Updated dependencies

## 45.20.3

### Patch Changes

- Updated dependencies

## 45.20.2

### Patch Changes

- Updated dependencies

## 45.20.1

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

## 45.20.0

### Minor Changes

- [`0a39ae0f69a25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a39ae0f69a25) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 45.19.8

### Patch Changes

- Updated dependencies

## 45.19.7

### Patch Changes

- Updated dependencies

## 45.19.6

### Patch Changes

- [`bcfe498b206d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcfe498b206d5) -
  Adopt button and list-item motion tokens behind the use-pressable-motion rollout.
- [`fcd19110d28f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcd19110d28f7) -
  Ensure block Smart Links bypass optimized inline cache responses when
  platform_smartlink_inline_resolve_optimization is enabled.
- Updated dependencies

## 45.19.5

### Patch Changes

- Updated dependencies

## 45.19.4

### Patch Changes

- [`f86cb2d5def61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f86cb2d5def61) -
  Cleaning up inline cta experiment

## 45.19.3

### Patch Changes

- Updated dependencies

## 45.19.2

### Patch Changes

- Updated dependencies

## 45.19.1

### Patch Changes

- Updated dependencies

## 45.19.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 45.18.14

### Patch Changes

- Updated dependencies

## 45.18.13

### Patch Changes

- Updated dependencies

## 45.18.12

### Patch Changes

- [`74df17a1cfabf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74df17a1cfabf) -
  Cleanup feature gate `platform_sl_google_rebrand`. Smart Link providers named "Google" are now
  always rebranded to "Google Drive", and provider extraction for unresolved link states always uses
  `extractProvider`.
- Updated dependencies

## 45.18.11

### Patch Changes

- Updated dependencies

## 45.18.10

### Patch Changes

- [`32691846bec6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/32691846bec6d) -
  NAVX-5582 updating message translation keys to ship for rovo block card and inline card action
  experiments
- Updated dependencies

## 45.18.9

### Patch Changes

- Updated dependencies

## 45.18.8

### Patch Changes

- Updated dependencies

## 45.18.7

### Patch Changes

- Updated dependencies

## 45.18.6

### Patch Changes

- [`b000b69f907fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b000b69f907fc) -
  [ux] Migrate major experiments in implementing to new experiments API.
- Updated dependencies

## 45.18.5

### Patch Changes

- [`bb5139e954845`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb5139e954845) -
  Coalesce lazy priority icon loading behind `platform_sl_priority_icon` to avoid cold-cache request
  fan-out.
- Updated dependencies

## 45.18.4

### Patch Changes

- Updated dependencies

## 45.18.3

### Patch Changes

- Updated dependencies

## 45.18.2

### Patch Changes

- [`9e4a665de419a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e4a665de419a) -
  Clean up of expriment flag `platform_editor_preview_panel_linking_exp_conf` and
  `platform_editor_preview_panel_linking_exp_jira`.
- Updated dependencies

## 45.18.1

### Patch Changes

- [`f42598f4b4985`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f42598f4b4985) -
  Cleanup feature gate `platform_navx_block_card_footer_spacing`. Block card footers now permanently
  use the larger spacing introduced by NAVX-4858.

## 45.18.0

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

- [`41b55f01fb4e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41b55f01fb4e1) -
  Cleanup feature gate platform_lp_use_entity_icon_url_for_icon and use entity icon URLs by default.
- [`41b55f01fb4e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41b55f01fb4e1) -
  Cleanup feature gate platform_lp_social_proof_inline_overflow_bug and keep inline social proof
  content wrapping correctly.
- Updated dependencies

## 45.17.29

### Patch Changes

- [`f64646d5da775`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f64646d5da775) -
  Force block metadata requests to bypass reduced inline Smart Link responses when
  platform_smartlink_inline_resolve_optimization is enabled.

## 45.17.28

### Patch Changes

- Updated dependencies

## 45.17.27

### Patch Changes

- Updated dependencies

## 45.17.26

### Patch Changes

- Updated dependencies

## 45.17.25

### Patch Changes

- Updated dependencies

## 45.17.24

### Patch Changes

- Updated dependencies

## 45.17.23

### Patch Changes

- Updated dependencies

## 45.17.22

### Patch Changes

- Updated dependencies

## 45.17.21

### Patch Changes

- Updated dependencies

## 45.17.20

### Patch Changes

- [`8f0d2c1dd28a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f0d2c1dd28a3) -
  NAVX-5363 cleaning up navx-5343-sl-action-block-styling-fixes

## 45.17.19

### Patch Changes

- Updated dependencies

## 45.17.18

### Patch Changes

- [`cdf5c70f1c4ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdf5c70f1c4ca) -
  NAVX-5345 Cleaning up navx-4719-a11y-embed-modal-focus-states
- Updated dependencies

## 45.17.17

### Patch Changes

- [`e95d9c522563d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e95d9c522563d) -
  Use Jira issue subtype labels such as Bug, Task, Epic, or Question for inline, block, and hover
  Smart Link icon accessible names instead of generic or empty labels.

  All changes behind feature gate: `platform_navx_jira_issue_type_icon_label_a11y`.

## 45.17.16

### Patch Changes

- Updated dependencies

## 45.17.15

### Patch Changes

- Updated dependencies

## 45.17.14

### Patch Changes

- Updated dependencies

## 45.17.13

### Patch Changes

- Updated dependencies

## 45.17.12

### Patch Changes

- Updated dependencies

## 45.17.11

### Patch Changes

- Updated dependencies

## 45.17.10

### Patch Changes

- Updated dependencies

## 45.17.9

### Patch Changes

- [`ae8892755718c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae8892755718c) -
  Revert 45.17.2 - platform_smartlink_xpc_url_wrapping_context_menu
- Updated dependencies

## 45.17.8

### Patch Changes

- [`685d726605112`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/685d726605112) -
  Enable the Connect-to-Preview treatment by default in Smart Card examples for easier QA.
- Updated dependencies

## 45.17.7

### Patch Changes

- [`0f457c5b136c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f457c5b136c7) -
  Add regression coverage for the pre-auth inline Smart Link Preview CTA click behavior.

## 45.17.6

### Patch Changes

- Updated dependencies

## 45.17.5

### Patch Changes

- Updated dependencies

## 45.17.4

### Patch Changes

- Updated dependencies

## 45.17.3

### Patch Changes

- Updated dependencies

## 45.17.2

### Patch Changes

- [`0b157907f6684`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b157907f6684) -
  Remove xpc url wrapper from context menu click from platform_smartlink_xpc_url_wrapping and apply
  new fg platform_smartlink_xpc_url_wrapping_context_menu
- Updated dependencies

## 45.17.1

### Patch Changes

- Updated dependencies

## 45.17.0

### Minor Changes

- [`2b3a50789456f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b3a50789456f) -
  Clean up linking_platform_track_non_primary_3p_clicks experiment. Non-primary (middle/right-click)
  3P click tracking is now permanent.

### Patch Changes

- Updated dependencies

## 45.16.6

### Patch Changes

- Updated dependencies

## 45.16.5

### Patch Changes

- Updated dependencies

## 45.16.4

### Patch Changes

- [`f9ba56885ba46`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9ba56885ba46) -
  Update images used in embed card pre-auth teaser carousel view behind experiment gate
  `platform_sl_embed_preauth_teaser_exp`.
- Updated dependencies

## 45.16.3

### Patch Changes

- Updated dependencies

## 45.16.2

### Patch Changes

- Updated dependencies

## 45.16.1

### Patch Changes

- Updated dependencies

## 45.16.0

### Minor Changes

- [`05fc574d23d1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05fc574d23d1e) -
  Block previews for cross-unit resources. Before opening a preview panel or falling back to an
  embed modal, the target resource's cloudId is now verified to belong to the same unit as the
  current site; resources on a different unit are blocked entirely. `useGlobalObjectPreviewPanels`
  exposes a new `isPreviewRestricted` signal, which is threaded through `link-provider` and
  `smart-card` so the smart card preview affordance is not offered (neither panel nor modal) for
  restricted resources.

  The new and legacy behaviours of `useGlobalObjectPreviewPanels` are now split into separate
  implementations selected via `functionWithCondition` behind the `preview_panel_unit_check` gate;
  this is an internal restructure with no change to the hook's public API.

### Patch Changes

- Updated dependencies

## 45.15.2

### Patch Changes

- [`388ac19392377`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/388ac19392377) -
  Migrate ROVOGROWTH-635 preview CTA unit tests from wrapper-based feature flag and experiment
  helpers to imperative gate and experiment mocks.

## 45.15.1

### Patch Changes

- Updated dependencies

## 45.15.0

### Minor Changes

- [`4fd26afe1912d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fd26afe1912d) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 45.14.0

### Minor Changes

- [`85087b263ce43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85087b263ce43) -
  Migrate react-dom render/unmountComponentAtNode to the React 18/19 createRoot API behind the
  nike_r19_render_unmount feature gate. The legacy react-dom path is preserved on the gate-off
  branch for rollback.

## 45.13.5

### Patch Changes

- [`cc4252a358bcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc4252a358bcf) -
  [ux] Migrate priority icon to use @atlaskit/icon/core
- Updated dependencies

## 45.13.4

### Patch Changes

- [`a49234e409f3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a49234e409f3c) -
  Add analytics events on embed carousel unauth view
- Updated dependencies

## 45.13.3

### Patch Changes

- Updated dependencies

## 45.13.2

### Patch Changes

- Updated dependencies

## 45.13.1

### Patch Changes

- [`87d3a5aafece6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87d3a5aafece6) -
  Cleanup navx-1895-new-logo-design
- Updated dependencies

## 45.13.0

### Minor Changes

- [`7f2eb99bad9b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f2eb99bad9b3) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 45.12.1

### Patch Changes

- [`1ab0d112d17a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ab0d112d17a5) -
  [ux] Add images for pre-auth embed experiment carousol
- Updated dependencies

## 45.12.0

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

### Patch Changes

- Updated dependencies

## 45.11.2

### Patch Changes

- Updated dependencies

## 45.11.1

### Patch Changes

- Updated dependencies

## 45.11.0

### Minor Changes

- [`583ad668c2961`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/583ad668c2961) -
  Expose the IFrame test utility entry point for renderer tests

### Patch Changes

- Updated dependencies

## 45.10.6

### Patch Changes

- Updated dependencies

## 45.10.5

### Patch Changes

- Updated dependencies

## 45.10.4

### Patch Changes

- Updated dependencies

## 45.10.3

### Patch Changes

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

- Updated dependencies

## 45.10.2

### Patch Changes

- [`8525b555c1e44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8525b555c1e44) -
  Fix lozenge casing regression: PR status lozenges now display capitalized text (e.g. Merged
  instead of merged)

## 45.10.1

### Patch Changes

- Updated dependencies

## 45.10.0

### Minor Changes

- [`a00cf413658cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a00cf413658cc) -
  Remove the experiment-only `@atlaskit/smart-card/preload-lazy-card-with-url-content` entrypoint.

  Ship the Smart Creation chat intent preload and remove the multi-arm preload experiment branching.

### Patch Changes

- Updated dependencies

## 45.9.5

### Patch Changes

- Updated dependencies

## 45.9.4

### Patch Changes

- Updated dependencies

## 45.9.3

### Patch Changes

- Updated dependencies

## 45.9.2

### Patch Changes

- Updated dependencies

## 45.9.1

### Patch Changes

- Updated dependencies

## 45.9.0

### Minor Changes

- [`c98e0cf5cc4f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c98e0cf5cc4f6) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 45.8.5

### Patch Changes

- Updated dependencies

## 45.8.4

### Patch Changes

- [`ec4881d5fcc65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec4881d5fcc65) -
  Align the "Not now" and "Connect account" buttons in the Rovo unauthorised hover card footer by
  adding `alignBlock="center"`, ensuring they render vertically centred.
- [`f5338ab2e1f3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5338ab2e1f3b) -
  Add visual regression coverage for embed card Rovo footer variants.
- Updated dependencies

## 45.8.3

### Patch Changes

- Updated dependencies

## 45.8.2

### Patch Changes

- [`b8399b376c921`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8399b376c921) -
  Rebrand Google to Google Drive on ORS /resolve extractor
- [`365da22196eb1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/365da22196eb1) -
  Cleanup platform_smartlink_xpc_url_wrapping_window_existed
- Updated dependencies

## 45.8.1

### Patch Changes

- [`3e0cde5dabf41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e0cde5dabf41) -
  Resolve hover card metadata for unauthorized Smart Links when inline resolve optimization is
  enabled.
- Updated dependencies

## 45.8.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 45.7.3

### Patch Changes

- [`8123ef2a41a8c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8123ef2a41a8c) -
  [ux] Fix spacing around embed card Rovo footer actions.

## 45.7.2

### Patch Changes

- [`a58a4da63b686`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a58a4da63b686) -
  NAVX-5343 Migrating to ADS icon button for action block to fix focus state styling

## 45.7.1

### Patch Changes

- Updated dependencies

## 45.7.0

### Minor Changes

- [`c2d43ab375005`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2d43ab375005) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 45.6.12

### Patch Changes

- [`1968a82691db8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1968a82691db8) -
  Remove dfo-fix-preview-dynamic-style FG
- Updated dependencies

## 45.6.11

### Patch Changes

- [`a6bff0d62fbcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6bff0d62fbcd) -
  NAVX-4719 Adding keyboard focus support for embed modal
- [`3d8749ffa2391`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d8749ffa2391) -
  Clean up platform_sl_3p_auth_rovo_action_kill_switch

## 45.6.10

### Patch Changes

- [`e1ed54d330de5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1ed54d330de5) -
  Cleanup platform_sl_3p_auth_rovo_action (no ship)
- Updated dependencies

## 45.6.9

### Patch Changes

- [`5005b8d4da66a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5005b8d4da66a) -
  Add carousel view for EmbedCard - a contextual teaser that displays provider benefits via a slide
  carousel.

## 45.6.8

### Patch Changes

- Updated dependencies

## 45.6.7

### Patch Changes

- [`97bff75e44905`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97bff75e44905) -
  NAVX-5125 cleaning up sl a11y embed modal fg
- [`d85240382e716`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d85240382e716) -
  NO-ISSUE Shipping rovo action in block card for eligible providers only

## 45.6.6

### Patch Changes

- Updated dependencies

## 45.6.5

### Patch Changes

- [`46ee61dd53e91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46ee61dd53e91) -
  Remove stale experiment confluence_compact_text_format (FFCLEANUP-85812): inline final values
  (flag enabled), simplify conditions, remove experiment config entries.
- Updated dependencies

## 45.6.4

### Patch Changes

- [`d4cb3caca585e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4cb3caca585e) -
  De-enroll these packages from `isReactCompilerActivePlatform` to fix React Compiler runtime
  failures behind the `confluence_enable_react-compiler-runtime-platform` experiment (HOT-303951):
  the comment-add page freeze (renderer and its smart-card dependency) and smart answers / SAIN
  crashes (search-page).
- Updated dependencies

## 45.6.3

### Patch Changes

- [`313eb6637ec9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/313eb6637ec9d) -
  Cleanup feature gate `platform_sl_connect_account_flag`. The connect success flag after 3P auth
  and AI prism border radius are now always enabled.
- Updated dependencies

## 45.6.2

### Patch Changes

- Updated dependencies

## 45.6.1

### Patch Changes

- Updated dependencies

## 45.6.0

### Minor Changes

- [`0c3036cbf6b5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c3036cbf6b5c) -
  Add gated Rovo actions footer experiment for eligible resolved 3P Smart Link embeds in Confluence.

### Patch Changes

- Updated dependencies

## 45.5.0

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

## 45.4.3

### Patch Changes

- [`3ce73b2cce528`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ce73b2cce528) -
  [ux] NO-ISSUE Fixing the inline card tailored CTA text alignment

## 45.4.2

### Patch Changes

- Updated dependencies

## 45.4.1

### Patch Changes

- Updated dependencies

## 45.4.0

### Minor Changes

- [`9c64d42d5b44e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c64d42d5b44e) -
  NAVX-5237 Cleaning up and shipping the block card post-auth 3P experiment for Confluence in
  platform

### Patch Changes

- Updated dependencies

## 45.3.2

### Patch Changes

- Updated dependencies

## 45.3.1

### Patch Changes

- [`c10405c7e4695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c10405c7e4695) -
  Internal changes to use tokens for skeleton component border radius.
- [`c10405c7e4695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c10405c7e4695) -
  Internal changes to use tokens for skeleton component border radius.
- Updated dependencies

## 45.3.0

### Minor Changes

- [`05e2e74c028a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05e2e74c028a3) -
  Cleanup feature gate platform_sl_ai_summary_rebrand. AI Summary now permanently uses Rovo branding
  (RovoIcon, Rovo content URLs, and Rovo action labels).

## 45.2.5

### Patch Changes

- [`8e8fa5c982de0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e8fa5c982de0) -
  Cleanup feature gate `platform_sl_event_ui_seen`. The new SSR card implementation using
  CardErrorBoundary and the smart link seen event tracking are now permanently enabled.
- [`5960cad1ecc81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5960cad1ecc81) -
  Remove unused platform feature flag declarations (no runtime impact)
- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 45.2.4

### Patch Changes

- [`7ecbb011395dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ecbb011395dc) -
  [ux] Updates jira/confluence icon in smart list footer to have label='' to reduce a11y redudancy
  on icons
- Updated dependencies

## 45.2.3

### Patch Changes

- [`646db528187d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/646db528187d4) -
  Fix feature gate logic for SmartLink inline CTA
- Updated dependencies

## 45.2.2

### Patch Changes

- [`89227a0cf30c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89227a0cf30c4) -
  Cleanup feature gate `navx-3698-flexible-card-a11y-fix`. Decorative icons in FlexibleCard actions
  (copy link, preview) are now permanently hidden from screen readers via `aria-hidden="true"`.
  Action buttons now have explicit `aria-label` attributes for accessible names, fixing a
  `button-name` a11y violation that was previously masked by the gate.

## 45.2.1

### Patch Changes

- [`f072d326571d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f072d326571d1) -
  Fix SSR regression: skip XPC URL wrapping on server to avoid unnecessary window probes per
  SmartCard
- Updated dependencies

## 45.2.0

### Minor Changes

- [`91fb45b6e63f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91fb45b6e63f3) -
  Add gated inline Smart Link icon extraction through link-extractors

### Patch Changes

- Updated dependencies

## 45.1.1

### Patch Changes

- Updated dependencies

## 45.1.0

### Minor Changes

- [`754e04aa98a74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/754e04aa98a74) -
  Add new 'timeZone' prop for ModifiedOn smartlink block to allow for server hydrated modified on
  display

### Patch Changes

- [`8e6266d49dafa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e6266d49dafa) -
  NAVX-5111 Updating formatting for inline cta rovo chat prompts
- Updated dependencies

## 45.0.3

### Patch Changes

- [`3c78f7149e895`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c78f7149e895) -
  Clean up experiment `cc_integrations_editor_open_link_click_analytics`.
- Updated dependencies

## 45.0.2

### Patch Changes

- Updated dependencies

## 45.0.1

### Patch Changes

- Updated dependencies

## 45.0.0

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

- [`25fd7be91917c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25fd7be91917c) -
  Add `title` prop to SmartLink SSR to fix hydration issues when the container is clickable

### Patch Changes

- Updated dependencies

## 44.29.1

### Patch Changes

- Updated dependencies

## 44.29.0

### Minor Changes

- [`258fd5f8909fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/258fd5f8909fd) -
  Cleaning up and abandoning the block card post-auth 3P experiment for Jira

### Patch Changes

- Updated dependencies

## 44.28.4

### Patch Changes

- Updated dependencies

## 44.28.3

### Patch Changes

- Updated dependencies

## 44.28.2

### Patch Changes

- [`85a6df19d005b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85a6df19d005b) -
  Update anchor href with cross-product analytics params on middle-click and context menu for
  HoverCard.

## 44.28.1

### Patch Changes

- Updated dependencies

## 44.28.0

### Minor Changes

- [`5efd60bd04eb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5efd60bd04eb3) -
  NAVX-5109 Implementing provider specific logic for new inline cta

### Patch Changes

- Updated dependencies

## 44.27.1

### Patch Changes

- Updated dependencies

## 44.27.0

### Minor Changes

- [`ed3587ea908e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed3587ea908e3) -
  [ux] Clean up platform apps same-tab link behavior experiment

### Patch Changes

- Updated dependencies

## 44.26.1

### Patch Changes

- [`299e30381fd33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/299e30381fd33) -
  Update anchor href with cross-product analytics
- [`6d0485dce81c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d0485dce81c4) -
  Internal: updated to the new `@atlaskit/top-layer` `Popover`/`Dialog` behaviour where the host
  element unmounts after the exit animation completes. No consumer action required.
- Updated dependencies

## 44.26.0

### Minor Changes

- [`92da883bae00d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92da883bae00d) -
  Add `useSmartLinkDestinationUrl` hook via new entry point
  `@atlaskit/smart-card/hook/use-smart-link-destination-url`.

  The hook resolves the XPC-wrapped destination URL for a given Smart Link URL behind the
  `platform_smartlink_xpc_url_wrapping` feature gate. When the gate is off or the link has not yet
  resolved, it falls back gracefully to the original URL. This enables consumers (e.g. editor
  toolbar and overlays) to open the cross-product-parameter-enriched URL without re-implementing
  SmartCard's internal URL resolution logic.

### Patch Changes

- [`9b6eb080bfa56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b6eb080bfa56) -
  Keep inline Smart Link social proof CTAs together in narrow containers.

  All changes behind feature gate: platform_lp_social_proof_inline_overflow_bug. No public API
  change.

## 44.25.1

### Patch Changes

- Updated dependencies

## 44.25.0

### Minor Changes

- [`fdea0f8bc06c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fdea0f8bc06c4) -
  Pass card appearance to ORS for optimized response payload. When
  platform_smartlink_inline_resolve_optimization is enabled, inline cards request minimal data on
  initial load and fetch full block data on hover.

### Patch Changes

- Updated dependencies

## 44.24.2

### Patch Changes

- Updated dependencies

## 44.24.1

### Patch Changes

- Updated dependencies

## 44.24.0

### Minor Changes

- [`b108dbe3ff3fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b108dbe3ff3fa) -
  Return destination url from smart link onClick callback.

### Patch Changes

- Updated dependencies

## 44.23.4

### Patch Changes

- [`36b77f485aef1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36b77f485aef1) -
  Append url with cross-product analytics params on go to link via embed modal and action hook
- Updated dependencies

## 44.23.3

### Patch Changes

- [`6cb1e43229040`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cb1e43229040) -
  Append url with cross-product analytics params on link click

## 44.23.2

### Patch Changes

- [`4b9e6f370d855`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b9e6f370d855) -
  Remove feature flag and experiment
- Updated dependencies

## 44.23.1

### Patch Changes

- [`ade405aaaa7a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ade405aaaa7a6) -
  Allow for sync icon loading for some types to keep SSR non-pop-in functionality
- Updated dependencies

## 44.23.0

### Minor Changes

- [`d890e9e688ce5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d890e9e688ce5) -
  Exposed subproduct and product for jira and townsquare

### Patch Changes

- Updated dependencies

## 44.22.0

### Minor Changes

- [`be7cb592d8951`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be7cb592d8951) -
  NAVX-5108 Implementing UI for new inline tailored rovo cta

### Patch Changes

- Updated dependencies

## 44.21.0

### Minor Changes

- [`b7eed2769e9dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7eed2769e9dc) -
  [ux] Suppress the existing post-auth connect flag when the GDrive Smart Link post-auth Rovo Chat
  experiment treatment opens Rovo Chat.

## 44.20.3

### Patch Changes

- [`7577685ccfaf2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7577685ccfaf2) -
  Add `bridgeProduct` prop to `SmartCardProvider` for cross-product URL wrapping analytics.

  `bridgeProduct` allows consumers to override the bridge identifier used when wrapping smart link
  URLs for XPC analytics. When omitted, defaults to `'smartLinks'`. The
  `useSmartLinkCrossProductUrlWrapper` hook now reads `bridgeProduct` from context and passes it
  through to `useCrossProductUrlWrapper`.

- Updated dependencies

## 44.20.2

### Patch Changes

- Updated dependencies

## 44.20.1

### Patch Changes

- Updated dependencies

## 44.20.0

### Minor Changes

- [`94ca4284e9ee1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ca4284e9ee1) -
  Adds gated post-auth Rovo Chat onboarding for Google Drive SmartLinks. After a successful GDrive
  SmartLink auth, eligible treatment users see Rovo Chat open as a mini-modal with the authenticated
  GDrive URL provided as context and no prompt auto-sent.

### Patch Changes

- Updated dependencies

## 44.19.1

### Patch Changes

- Updated dependencies

## 44.19.0

### Minor Changes

- [`2918b4d7371d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2918b4d7371d7) -
  Add XPC query parameter to smart links.

### Patch Changes

- Updated dependencies

## 44.18.0

### Minor Changes

- [`f0c69f3f568d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0c69f3f568d1) -
  NAVX-4957 Updating a11y labels for embed modal open in product/provider

### Patch Changes

- [`015ffd9a2e349`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/015ffd9a2e349) -
  Updated unauthorised Smart Link social proof copy for inline and block card prompts.

  All changes behind feature gates: `platform_sl_3p_preauth_soc_proof_inline_killswitch`,
  `platform_sl_3p_preauth_social_proof_inline_cta`, and `social-proof-3p-unauth-block-fg`.

- Updated dependencies

## 44.17.0

### Minor Changes

- [`fbb51c73ed426`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fbb51c73ed426) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- Updated dependencies

## 44.16.6

### Patch Changes

- Updated dependencies

## 44.16.5

### Patch Changes

- Updated dependencies

## 44.16.4

### Patch Changes

- [`be67cd3cadc6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be67cd3cadc6d) -
  NAVX-4918 cleaning up navx-3611-inline-card-a11y-role-fix
- Updated dependencies

## 44.16.3

### Patch Changes

- [`c7fb2b6201353`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7fb2b6201353) -
  Wrap ErrorMessage/HelperMessage with MessageWrapper in linking-platform packages to improve
  assistive technology support. Production code changes (link-datasource, link-picker, smart-card
  source files) are gated behind feature flag `platform_navx_3298_message_wrapper`. The example file
  `load-link-form.tsx` applies MessageWrapper unconditionally, as example files do not ship to
  production and are not subject to feature-gating requirements.

## 44.16.2

### Patch Changes

- Updated dependencies

## 44.16.1

### Patch Changes

- [`6912c1730a806`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6912c1730a806) -
  Fix block card social proof experiment exposure to use the exposure-firing experiment helper.

## 44.16.0

### Minor Changes

- [`1dc73be916b1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1dc73be916b1f) -
  Track middle- and right-clicks on resolved third-party Smart Links rendered by FlexCard. Fires
  fire3PClickEvent({isAuxClick}) / fire3PClickEvent({isContextMenu}). Gated by
  linking_platform_track_non_primary_3p_clicks experiment.

### Patch Changes

- Updated dependencies

## 44.15.0

### Minor Changes

- [`fa8f6894161e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa8f6894161e0) -
  Track middle- and right-clicks on resolved third-party Smart Links rendered by EmbedCard. Fires
  fire3PClickEvent({isAuxClick}) / fire3PClickEvent({isContextMenu}). Gated by
  linking_platform_track_non_primary_3p_clicks experiment.

### Patch Changes

- Updated dependencies

## 44.14.1

### Patch Changes

- Updated dependencies

## 44.14.0

### Minor Changes

- [`03e32e9e16136`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03e32e9e16136) -
  Track middle- and right-clicks on resolved third-party Smart Links rendered by BlockCard. Fires
  fire3PClickEvent({isAuxClick}) / fire3PClickEvent({isContextMenu}). Gated by
  linking_platform_track_non_primary_3p_clicks experiment.

### Patch Changes

- Updated dependencies

## 44.13.1

### Patch Changes

- [`56c067e375163`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56c067e375163) -
  Clean up platform_editor_resolve_hyperlinks_killswitch gate. Ship test path

## 44.13.0

### Minor Changes

- [`4a5eec0f824cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4a5eec0f824cf) -
  Debarrel @atlaskit/smart-card. Add new entry points and mark barrel files as deprecated

  New entry points:
  - `@atlaskit/smart-card/analytics`
  - `@atlaskit/smart-card/analytics/types`
  - `@atlaskit/smart-card/card/lazy` (Card)
  - `@atlaskit/smart-card/card/types`
  - `@atlaskit/smart-card/class-names`
  - `@atlaskit/smart-card/embed-resize-message-listener`
  - `@atlaskit/smart-card/enums`
  - `@atlaskit/smart-card/expanded-frame`
  - `@atlaskit/smart-card/flexible/assigned-to-element`
  - `@atlaskit/smart-card/flexible/assigned-to-group-element`
  - `@atlaskit/smart-card/flexible/attachment-count-element`
  - `@atlaskit/smart-card/flexible/author-group-element`
  - `@atlaskit/smart-card/flexible/checklist-progress-element`
  - `@atlaskit/smart-card/flexible/collaborator-group-element`
  - `@atlaskit/smart-card/flexible/comment-count-element`
  - `@atlaskit/smart-card/flexible/copy-link-action`
  - `@atlaskit/smart-card/flexible/created-by-element`
  - `@atlaskit/smart-card/flexible/created-on-element`
  - `@atlaskit/smart-card/flexible/custom-action`
  - `@atlaskit/smart-card/flexible/custom-block`
  - `@atlaskit/smart-card/flexible/custom-by-access-type-element`
  - `@atlaskit/smart-card/flexible/custom-by-status-element`
  - `@atlaskit/smart-card/flexible/custom-unresolved-action`
  - `@atlaskit/smart-card/flexible/download-action`
  - `@atlaskit/smart-card/flexible/due-on-element`
  - `@atlaskit/smart-card/flexible/follow-action`
  - `@atlaskit/smart-card/flexible/footer-block`
  - `@atlaskit/smart-card/flexible/latest-commit-element`
  - `@atlaskit/smart-card/flexible/link-icon-element`
  - `@atlaskit/smart-card/flexible/location-element`
  - `@atlaskit/smart-card/flexible/metadata-block`
  - `@atlaskit/smart-card/flexible/modified-by-element`
  - `@atlaskit/smart-card/flexible/modified-on-element`
  - `@atlaskit/smart-card/flexible/owned-by-element`
  - `@atlaskit/smart-card/flexible/owned-by-group-element`
  - `@atlaskit/smart-card/flexible/preview-action`
  - `@atlaskit/smart-card/flexible/preview-block`
  - `@atlaskit/smart-card/flexible/preview-element`
  - `@atlaskit/smart-card/flexible/priority-element`
  - `@atlaskit/smart-card/flexible/programming-language-element`
  - `@atlaskit/smart-card/flexible/provider-element`
  - `@atlaskit/smart-card/flexible/react-count-element`
  - `@atlaskit/smart-card/flexible/read-time-element`
  - `@atlaskit/smart-card/flexible/sent-on-element`
  - `@atlaskit/smart-card/flexible/snippet-block`
  - `@atlaskit/smart-card/flexible/snippet-element`
  - `@atlaskit/smart-card/flexible/source-branch-element`
  - `@atlaskit/smart-card/flexible/state-element`
  - `@atlaskit/smart-card/flexible/story-points-element`
  - `@atlaskit/smart-card/flexible/sub-tasks-progress-element`
  - `@atlaskit/smart-card/flexible/subscriber-count-element`
  - `@atlaskit/smart-card/flexible/target-branch-element`
  - `@atlaskit/smart-card/flexible/title-block`
  - `@atlaskit/smart-card/flexible/title-element`
  - `@atlaskit/smart-card/flexible/types`
  - `@atlaskit/smart-card/flexible/unresolved-action`
  - `@atlaskit/smart-card/flexible/view-count-element`
  - `@atlaskit/smart-card/flexible/vote-count-element`
  - `@atlaskit/smart-card/hook/use-smart-link-actions`
  - `@atlaskit/smart-card/hook/use-smart-link-events`
  - `@atlaskit/smart-card/hook/use-smart-link-reload`
  - `@atlaskit/smart-card/hover` (HoverCard)
  - `@atlaskit/smart-card/hover/types`
  - `@atlaskit/smart-card/link` (LinkUrl)
  - `@atlaskit/smart-card/link/types`
  - `@atlaskit/smart-card/ssr` (CardSSR - existing path, redirect to entry-points)

  Deprecating entry points:
  - `@atlaskit/smart-card/types`
  - `@atlaskit/smart-card/hooks`
  - `@atlaskit/smart-card/hover-card`
  - `@atlaskit/smart-card/link-url`
  - `@atlaskit/smart-card` (index.ts)

### Patch Changes

- Updated dependencies

## 44.12.5

### Patch Changes

- Updated dependencies

## 44.12.4

### Patch Changes

- [`dae1323186970`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dae1323186970) -
  Move CardAction to constants.ts
- Updated dependencies

## 44.12.3

### Patch Changes

- Updated dependencies

## 44.12.2

### Patch Changes

- [`a5bfb8fe1d675`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5bfb8fe1d675) -
  Add no-exposure social proof experiment metadata to Smart Link render success analytics.
- Updated dependencies

## 44.12.1

### Patch Changes

- Updated dependencies

## 44.12.0

### Minor Changes

- [`dd59463db49fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd59463db49fa) -
  Track middle- and right-clicks from InlineCard (via CardWithUrl) to fire fire3PClickEvent, gated
  by the linking_platform_track_non_primary_3p_clicks experiment

## 44.11.4

### Patch Changes

- [`9331fc2edba96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9331fc2edba96) -
  Mark getObjectAri, getObjectName, getObjectIconUrl as deprecated. Use extractAri,
  extractNameFromJsonLd, extractUrlFromIconJsonLd from @atlaskit/link-extractors instead.
- Updated dependencies

## 44.11.3

### Patch Changes

- Updated dependencies

## 44.11.2

### Patch Changes

- [`cc55d170c2368`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc55d170c2368) -
  Clean up fix_hover_card_on_focus_a11y

## 44.11.1

### Patch Changes

- [`a600b288d36ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a600b288d36ed) -
  [ux] NAVX-4963 wrapping pre-auth social proof in `Pressable`

## 44.11.0

### Minor Changes

- [`38ea17de1355a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38ea17de1355a) -
  Track middle- and right-clicks on third-party Smart Links rendered by `HyperlinkResolver`. Adds
  optional `isAuxClick` / `isContextMenu` attributes to the `smartlinkClickAnalyticsWorkflows`
  event, gated by the `linking_platform_track_non_primary_3p_clicks` experiment.

### Patch Changes

- Updated dependencies

## 44.10.0

### Minor Changes

- [`4eb0565ea5912`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4eb0565ea5912) -
  Remove rovo_chat_embed_card_dwell_and_hover_metrics feature gate

### Patch Changes

- [`b57a760070192`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b57a760070192) -
  FG cleanup: navx-2478-sl-fix-hover-card-unresolved-view fixing standalone hover card not resolving
- Updated dependencies

## 44.9.11

### Patch Changes

- [`657813a2d7397`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/657813a2d7397) -
  Use useRef to prevent CardSSR to re-render on intersecting into viewport

## 44.9.10

### Patch Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Clean up the platform_linking_bluelink_connect_CONFLUENCE and
  platform_linking_bluelink_connect_jira no ship code
- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  NAVX-3611 Fixing the role for inline card when it's an anchor
- Updated dependencies

## 44.9.9

### Patch Changes

- [`48c4567f7c052`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48c4567f7c052) -
  Add no-exposure social proof experiment metadata to Smart Link render success analytics.

## 44.9.8

### Patch Changes

- [`00d5363469512`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00d5363469512) -
  Two changes:
  1. When response has `entityData`, Smart Card icon extraction now tries entity-specific icon URL
     for main icon rendering.
  2. For image-icon cases, Smart Card passes an `alt` label for the icon image (entity
     design/document icon labels and provider label paths).

  Public API change:
  - In `@atlaskit/link-extractors` (main entrypoint), exported `LinkProvider` type now includes
    optional `iconLabel?: string`.

  All changes behind feature gate: `platform_lp_use_entity_icon_url_for_icon`.

- Updated dependencies

## 44.9.7

### Patch Changes

- Updated dependencies

## 44.9.6

### Patch Changes

- [`465ab5e9db9f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/465ab5e9db9f6) -
  [ux] Update AI Summary branding, behind fg platform_sl_ai_summary_rebrand
- Updated dependencies

## 44.9.5

### Patch Changes

- [`41ef59894f49a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41ef59894f49a) -
  Avoid loading legacy smart-card icon fallback modules when the icon refactor feature flag is
  enabled
- Updated dependencies

## 44.9.4

### Patch Changes

- Updated dependencies

## 44.9.3

### Patch Changes

- [`423f07c48beae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/423f07c48beae) -
  Wrap 640 feature gate inside the jira chat mode opening logic

## 44.9.2

### Patch Changes

- [`61854c9acde7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61854c9acde7d) -
  Another correction around platform_sl_3p_preauth_social_proof_inline_cta experiment
- Updated dependencies

## 44.9.1

### Patch Changes

- [`967cff1c14097`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/967cff1c14097) -
  Add isolatedDeclarations: true to tsconfig.app.json and tsconfig.dev.json

## 44.9.0

### Minor Changes

- [`09940dd5873b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09940dd5873b2) -
  [ux] Add success flag after 3P auth, behind fg platform_sl_connect_account_flag

### Patch Changes

- Updated dependencies

## 44.8.1

### Patch Changes

- [`5c97270618be1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c97270618be1) -
  [ux] NO-ISSUE Adding support for small width block cards with minimal room for rovo actions

## 44.8.0

### Minor Changes

- [`95d6924c302aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95d6924c302aa) -
  [ux] Add extra whitespace between metadata/description and footer in block cards behind
  platform_navx_block_card_footer_spacing feature gate.

## 44.7.5

### Patch Changes

- Updated dependencies

## 44.7.4

### Patch Changes

- [`a0e812381979b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0e812381979b) -
  Changes to social proof unauth inline card experiment

## 44.7.3

### Patch Changes

- [`242d7b2bff4a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/242d7b2bff4a8) -
  NAVX-4609 passing product from extract rovo chat action to fg logic

## 44.7.2

### Patch Changes

- Updated dependencies

## 44.7.1

### Patch Changes

- [`f8aee5a0e76d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8aee5a0e76d3) -
  NAVX-4523 NAVX-4519 Adds social proof experiment hook, TAP personalization service,
  SocialProofMessage component, and componentWithFG wiring for unauth 3P block cards. Registers
  social_proof_3p_unauth_block_exp in tmp-editor-statsig. Uses cache-first behavior for social proof
  data, the canonical site-level TAP trait, and avoids experiment exposure before cached provider
  data is available.
- Updated dependencies

## 44.7.0

### Minor Changes

- [`5e3e8cbdce9a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e3e8cbdce9a2) -
  Adding hook to determine which experiment to render for confluence vs jira block card rovo actions

### Patch Changes

- [`1eef1c4aebf12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eef1c4aebf12) -
  Fix dynamic styling mutation
- Updated dependencies

## 44.6.1

### Patch Changes

- Updated dependencies

## 44.6.0

### Minor Changes

- [`7ff5ab02ad66b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ff5ab02ad66b) -
  Add an unauthorised inline smart link CTA that can show team usage context and a short Connect
  button. Also fix copy in unauthorised hover card content.

### Patch Changes

- Updated dependencies

## 44.5.4

### Patch Changes

- [`11098f502031c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11098f502031c) -
  Add 640 fg to other action items, and dont render CTA if extensionKey not resolved yet
- Updated dependencies

## 44.5.3

### Patch Changes

- Updated dependencies

## 44.5.2

### Patch Changes

- [`4403ed7990e4b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4403ed7990e4b) -
  Add smart-card internal state services and hooks for social proof and current site cloud id
  retrieval.
- Updated dependencies

## 44.5.1

### Patch Changes

- [`9bf56e51dae31`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9bf56e51dae31) -
  Scope block card Rovo Chat action to eligible providers (Google, OneDrive, Slack, Teams, GitHub,
  GitLab, Salesforce) using an allowlist instead of relying on the supportsRovoActions backend flag.
- Updated dependencies

## 44.5.0

### Minor Changes

- [`71a9831f934b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71a9831f934b6) -
  [ux] Design tweaks for the inline post auth action experiment hovercard

### Patch Changes

- [`975109ee06673`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/975109ee06673) -
  Add gated chat component preloading on hover intent. Introduces `preloadChatOnIntent()` in
  `@atlassian/conversation-assistant` (subpath `./preload-chat-on-intent`), invoked from the
  Confluence top-nav and the AI smart button hover handlers. Aligns auto-suggest's live `lazy()`
  boundary with a shared `importAutoSuggest()` factory and exposes `preloadLazyCardWithUrlContent()`
  on `@atlaskit/smart-card`. Behaviour is gated by `chat_preload_components`, runs at most once per
  page load, and is fully non-blocking.

## 44.4.0

### Minor Changes

- [`5039083517ce8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5039083517ce8) -
  [ux] NAVX-4533 Updating icons and styling for Block Card 3P Post Auth experiment

### Patch Changes

- Updated dependencies

## 44.3.24

### Patch Changes

- [`0e8d752e6dbb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e8d752e6dbb2) -
  fix the conditional for fg check for mini modal logic
- [`5f2a9a94761d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f2a9a94761d1) -
  FG Cleanup platform_sl_a11y_enghealth_46829

## 44.3.23

### Patch Changes

- Updated dependencies

## 44.3.22

### Patch Changes

- [`1f06e9ed4dc63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f06e9ed4dc63) -
  [ux] add rovogrowth-640-inline-action-nudge-fg feature gate to the jira open mini modal logic for
  useRovoChat hook
- [`6ba679afd57d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ba679afd57d7) -
  [ux] Update design for post auth inline hovercard exp - use pill buttons, ask rovo header, button
  prompts"

## 44.3.21

### Patch Changes

- [`e3b0e12b4d832`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3b0e12b4d832) -
  [ux] NAVX-4532 Use mini-modal instead of sidebar for rovo chat in Jira products

## 44.3.20

### Patch Changes

- Updated dependencies

## 44.3.19

### Patch Changes

- [`041a640067ec8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/041a640067ec8) -
  [ux] Fix typo in an unauth hover card content
- Updated dependencies

## 44.3.18

### Patch Changes

- [`3c706ac2f9b52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c706ac2f9b52) -
  [ux] Opt Google into 640 experiment with AI actions and CTA. Change RovoActions check to an
  allowlist of extensionkeys

## 44.3.17

### Patch Changes

- Updated dependencies

## 44.3.16

### Patch Changes

- [`2427776577054`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2427776577054) -
  Update smartLink seen event to only fire on an unauthorized status

## 44.3.15

### Patch Changes

- [`5109949ae3c5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5109949ae3c5f) -
  [ux] Fix ForbiddenSVG lock icon gradient not rendering in Confluence preview mode.Replaced the
  hardcoded `linearGradient` `id` with a dynamic one generated via React's `useId()` hook.

## 44.3.14

### Patch Changes

- [`c124b0a8a84ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c124b0a8a84ba) -
  [ux] Update rovo chat prompt message for Summarize in hovercard experiment
- Updated dependencies

## 44.3.13

### Patch Changes

- Updated dependencies

## 44.3.12

### Patch Changes

- [`b6f5a70b7e231`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6f5a70b7e231) -
  [ux] Fix alignment of icon and action text on hovercard actions
- Updated dependencies

## 44.3.11

### Patch Changes

- [`7e1e133a98bbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e1e133a98bbd) -
  Adds analytics attribute rovoActionsCtaShown to smartLink renderSuccess and hoverCard viewed
  events

## 44.3.10

### Patch Changes

- [`721f0a967d1fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/721f0a967d1fe) -
  [ux] Updating smart card icon sizing and tiling behind FG platform_sl_icons_refactor

## 44.3.9

### Patch Changes

- [`6655b2d3fda01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6655b2d3fda01) -
  NAVX-4681: Remove platform_sl_3p_unauth_paste_as_block_card experiment (winning:
  card_by_default_and_new_design), platform_sl_3p_unauth_paste_as_block_card_gate, and
  platform_sl_3p_unauth_experiment_gate feature flags
- [`6655b2d3fda01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6655b2d3fda01) -
  NAVX-4681: Fix UnauthorisedView prop typing and ensure title always has accessible text after
  platform_sl_3p_unauth_paste_as_block_card experiment cleanup
- Updated dependencies

## 44.3.8

### Patch Changes

- Updated dependencies

## 44.3.7

### Patch Changes

- [`0633bc5742435`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0633bc5742435) -
  Tightening the FG/EXP checks for post auth inline SL Experiment so there is no contanimation from
  related gates/exp
- [`a16758c61f0ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16758c61f0ac) -
  [ux] Adds rovoChatAction: { optIn: true } for Confluence smart card provider when
  rovogrowth-640-inline-action-nudge-fg killswitch enabled.

## 44.3.6

### Patch Changes

- Updated dependencies

## 44.3.5

### Patch Changes

- Updated dependencies

## 44.3.4

### Patch Changes

- [`34380f9e645b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34380f9e645b4) -
  Always render an aria-label on the flexible card lozenge action trigger so the status dropdown
  announces the current status to assistive technology.
- Updated dependencies

## 44.3.3

### Patch Changes

- [`d2102caf5dde7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2102caf5dde7) -
  [ux] Change post auth SL experiment "Key highlights" prompt to "Highlight what's relevant"

## 44.3.2

### Patch Changes

- [`dee5bdcb8345a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dee5bdcb8345a) -
  Fire analytics event when SL intesects into viewport
- Updated dependencies

## 44.3.1

### Patch Changes

- [`3c09c35ca21ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c09c35ca21ce) -
  NAVX-2971: Remove platform_navx_send_context_to_ugs_for_rel_links feature flag (cleanup state:
  true) — always send X-Query-Context header
- Updated dependencies

## 44.3.0

### Minor Changes

- [`6752a0f97f86d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6752a0f97f86d) -
  [ux] NAVX-4446 Add new Rovo actions on block card for 3P Auth experiment

### Patch Changes

- Updated dependencies

## 44.2.0

### Minor Changes

- [`c4f985702c3d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4f985702c3d5) -
  Remove flag to increase accessibility in links.

### Patch Changes

- Updated dependencies

## 44.1.2

### Patch Changes

- [`2d863950af693`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d863950af693) -
  [ux] Only show the Rovo Actions cta icon if the link supports RovoActions

## 44.1.1

### Patch Changes

- Updated dependencies

## 44.1.0

### Minor Changes

- [`5cdbb45dd8b9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5cdbb45dd8b9b) -
  [ux] Add generic 3P rovo actions for the rovogrowth-640-inline-action-nudge-exp experiment to the
  hovercard content

### Patch Changes

- Updated dependencies

## 44.0.6

### Patch Changes

- [`3c416227aac6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c416227aac6e) -
  NAVX-4612 cleaning up navx-vuln-1914676-fix-xss-in-ai-summaries

## 44.0.5

### Patch Changes

- Updated dependencies

## 44.0.4

### Patch Changes

- [`ef22944bdbbdf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef22944bdbbdf) -
  Migrate smart link visited analytics from UI event to track event. The `ui.smartLink.visited`
  event has been replaced with `track.smartLink.visited` to better capture engagement metrics for
  smart links. This change is gated behind the `cc_integrations_editor_open_link_click_analytics`
  feature flag and includes additional attributes (displayCategory, extensionKey, status,
  statusDetails) when the flag is enabled.
- Updated dependencies

## 44.0.3

### Patch Changes

- Updated dependencies

## 44.0.2

### Patch Changes

- [`58913fb961b08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58913fb961b08) -
  [ux] Remove button/popup functionality from Rovo action CTA - just keep as icon for the inline
  link.
- Updated dependencies

## 44.0.1

### Patch Changes

- Updated dependencies

## 44.0.0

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

- [`be6cd35acc3ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be6cd35acc3ab) -
  FG cleanup: platform_navx_lp_invalid_url_error, ignore invalid URL error
- [`8f7575e82974c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f7575e82974c) -
  Add gated analytics for embed modal on view action to capture extensionKey, status, and
  statusDetails.
- Updated dependencies

## 43.32.1

### Patch Changes

- Updated dependencies

## 43.32.0

### Minor Changes

- [`f5b6110e36e79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5b6110e36e79) -
  [ux] Enables rovo actions post auth experiment ui and exposures

### Patch Changes

- Updated dependencies

## 43.31.10

### Patch Changes

- [`b8367f49cec51`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8367f49cec51) -
  FG CLenup: platform_navx_sl_a11y_embed_modal
- [`406acf65287f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/406acf65287f4) -
  Fix accessibility ESLint suppressions
- Updated dependencies

## 43.31.9

### Patch Changes

- Updated dependencies

## 43.31.8

### Patch Changes

- [`0d9bd70fe6d8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d9bd70fe6d8a) -
  [ux] Change design of experimental un-authorised hover card
- Updated dependencies

## 43.31.7

### Patch Changes

- [`cb48dc37bffa1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb48dc37bffa1) -
  [ux] Remove auto generate AI summary for platform_sl_3p_auth_rovo_action experiment

## 43.31.6

### Patch Changes

- Updated dependencies

## 43.31.5

### Patch Changes

- Updated dependencies

## 43.31.4

### Patch Changes

- Updated dependencies

## 43.31.3

### Patch Changes

- [`3b4f9743f0c18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b4f9743f0c18) -
  Enrol navigation and linking-platform packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.
- Updated dependencies

## 43.31.2

### Patch Changes

- [`c3e8b437d0d8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3e8b437d0d8a) -
  Replace deprecated `font.body.UNSAFE_small` token with `font.body.small`.

## 43.31.1

### Patch Changes

- Updated dependencies

## 43.31.0

### Minor Changes

- [`78762fbea5fd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78762fbea5fd4) -
  [ux] Show rovo-specific hover card for un-authenticated as part of
  platform_sl_3p_preauth_better_hovercard experiment

### Patch Changes

- Updated dependencies

## 43.30.1

### Patch Changes

- [`3818980705c0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3818980705c0f) -
  [ux] Adds an (unused) placeholder RovoActionsButton CTA component, as well as a
  RovoPostAuthActionsModal placeholder component. These will be used as part of the experiment for
  inline post-auth Rovo hovercard modal CTA

## 43.30.0

### Minor Changes

- [`89dbf61281d0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89dbf61281d0a) -
  Refactor InlineCardResolvedView from class to functional component, gated behind
  smart-card-inline-resolved-view-refactor

## 43.29.3

### Patch Changes

- Updated dependencies

## 43.29.2

### Patch Changes

- Updated dependencies

## 43.29.1

### Patch Changes

- [`c029ee58de1cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c029ee58de1cb) -
  Fix no-literal-string-in-object ESLint violations
- Updated dependencies

## 43.29.0

### Minor Changes

- [`e0b37b0d6c8eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0b37b0d6c8eb) -
  [ux] Migrate labels in smart card to adopt the new labelling system, changes are behind flag
  platform-dst-lozenge-tag-badge-visual-uplifts.

### Patch Changes

- [`e01f4cbec931b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e01f4cbec931b) -
  Add message descriptors for translation
- Updated dependencies

## 43.28.7

### Patch Changes

- Updated dependencies

## 43.28.6

### Patch Changes

- [`f838a5a7535df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f838a5a7535df) -
  VULN-1914676 disabling parsing of raw html for ai summary markdown

## 43.28.5

### Patch Changes

- Updated dependencies

## 43.28.4

### Patch Changes

- [`93a66599141af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93a66599141af) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 43.28.3

### Patch Changes

- Updated dependencies

## 43.28.2

### Patch Changes

- Updated dependencies

## 43.28.1

### Patch Changes

- Updated dependencies

## 43.28.0

### Minor Changes

- [`3dccb10fee69f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3dccb10fee69f) -
  Define a11y appropriate label/alt for icons in smart-links. behind
  platform_navx_smart_link_icon_label_a11y fg

### Patch Changes

- [`7006182752c62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7006182752c62) -
  FG Cleanup: platform_navx_sl_lozenge_max_width
- Updated dependencies

## 43.27.5

### Patch Changes

- Updated dependencies

## 43.27.4

### Patch Changes

- [`d8be6e648fd52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8be6e648fd52) -
  Refactor ActionBlock for SL 3P auth experiment
- Updated dependencies

## 43.27.3

### Patch Changes

- [`972c9cf1a64ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/972c9cf1a64ee) -
  Add viewVarient to HoverCard content analytics events
- Updated dependencies

## 43.27.2

### Patch Changes

- [`9b9ffb59d1419`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b9ffb59d1419) -
  [ux] NAVX-3600 aligning new hovercard for rovo experiment with figma designs
- Updated dependencies

## 43.27.1

### Patch Changes

- Updated dependencies

## 43.27.0

### Minor Changes

- [`171234137629d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/171234137629d) -
  Open smart hover card on focus

## 43.26.13

### Patch Changes

- [`6f1aadb138410`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f1aadb138410) -
  Migrate to new FG: jpx-1074-smart-links-iframe
- Updated dependencies

## 43.26.12

### Patch Changes

- Updated dependencies

## 43.26.11

### Patch Changes

- Updated dependencies

## 43.26.10

### Patch Changes

- Updated dependencies

## 43.26.9

### Patch Changes

- [`bf8678936e092`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf8678936e092) -
  Use platform_sl_3p_auth_rovo_action experiment to control experience previously controlled only by
  platform_sl_3p_auth_rovo_action_kill_switch
- Updated dependencies

## 43.26.8

### Patch Changes

- Updated dependencies

## 43.26.7

### Patch Changes

- [`236ae1160f1a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236ae1160f1a0) -
  Clean up platform-button-icon-spacing-cleanup FG
- Updated dependencies

## 43.26.6

### Patch Changes

- Updated dependencies

## 43.26.5

### Patch Changes

- [`3b6aa90b87394`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b6aa90b87394) -
  Send analytics event on RovoChatAction clicked
- Updated dependencies

## 43.26.4

### Patch Changes

- [`4cf4d334bc493`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cf4d334bc493) -
  Covert Rovo Chat prompt message to ADF
- [`0359d27aff3b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0359d27aff3b0) -
  NAVX-3698: removed redundant screen reader announcements by marking decorative link icons as
  aria-hidden
- Updated dependencies

## 43.26.3

### Patch Changes

- Updated dependencies

## 43.26.2

### Patch Changes

- Updated dependencies

## 43.26.1

### Patch Changes

- [`e011a4c296616`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e011a4c296616) -
  [ux] Add RovoChatAction prompt message on HoverCard (plaintext)

## 43.26.0

### Minor Changes

- [`848f2503b1c81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/848f2503b1c81) -
  Add rovoChatAction to Smart Links actionOptions

### Patch Changes

- [`85bb0e4e578ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85bb0e4e578ed) -
  NAVX-3610 cleaning up navx-3264-refactoring-unauth-provider-images-fe
- [`29ab57db0034f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29ab57db0034f) -
  Remove platform_deprecate_lp_cc_embed checks

## 43.25.16

### Patch Changes

- [`8a319950932e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a319950932e8) -
  Remove platform-component-visual-refresh-true feature flag from lozenges.
- [`07cc7e77cac38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07cc7e77cac38) -
  [ux] New component for footer in the hovercard.
- Updated dependencies

## 43.25.15

### Patch Changes

- Updated dependencies

## 43.25.14

### Patch Changes

- Updated dependencies

## 43.25.13

### Patch Changes

- [`e6df89ffb41e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6df89ffb41e9) -
  [ux] Fix Rovo AI Summery render on none target link, behind fg
  platform_sl_3p_auth_rovo_action_kill_switch
- Updated dependencies

## 43.25.12

### Patch Changes

- Updated dependencies

## 43.25.11

### Patch Changes

- [`c70a18513ec27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c70a18513ec27) -
  NAVX-3307 cleaning up navx-2565-inline-card-error-state-underline
- Updated dependencies

## 43.25.10

### Patch Changes

- [`586574651d2fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/586574651d2fb) -
  Remove smart-card-migrate-icon-priority FG and clear out icon-priority usage
- Updated dependencies

## 43.25.9

### Patch Changes

- [`acb61d1d6efd9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acb61d1d6efd9) -
  Add dependency for a11y testing.
- Updated dependencies

## 43.25.8

### Patch Changes

- [`6d87d08be8526`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d87d08be8526) -
  Add dependency for a11y testing.
- [`99b4e01a15832`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99b4e01a15832) -
  Extract RovoCardAction for experiment
- [`df0ac7e2afd63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df0ac7e2afd63) -
  Migrate icon-priority icons to local native SVG components with feature gate
- Updated dependencies

## 43.25.7

### Patch Changes

- Updated dependencies

## 43.25.6

### Patch Changes

- Updated dependencies

## 43.25.5

### Patch Changes

- Updated dependencies

## 43.25.4

### Patch Changes

- Updated dependencies

## 43.25.3

### Patch Changes

- [`c085330e0dde8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c085330e0dde8) -
  Remove new icon button styling hack
- Updated dependencies

## 43.25.2

### Patch Changes

- Updated dependencies

## 43.25.1

### Patch Changes

- Updated dependencies

## 43.25.0

### Minor Changes

- [`af73e2d13f2ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af73e2d13f2ad) -
  [ux] NAVX-3597 show Rovo AI Summary for Google hovercards

### Patch Changes

- Updated dependencies

## 43.24.10

### Patch Changes

- Updated dependencies

## 43.24.9

### Patch Changes

- [`3bee560fea726`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bee560fea726) -
  Exclude Invalid URL error from new URL() from operational.smartLink.unresolved event, behind fg
  platform_navx_lp_invalid_url_error
- Updated dependencies

## 43.24.8

### Patch Changes

- [`3e1114193b30c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e1114193b30c) -
  Added QUEUED TO MERGE state in LinkPullRequestState type and updated respective lozenge color in
  smart-card package

## 43.24.7

### Patch Changes

- Updated dependencies

## 43.24.6

### Patch Changes

- [`06cdd352d03d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06cdd352d03d0) -
  Add useRovoConfig hook
- [`c5bebe6465da5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5bebe6465da5) -
  NAVX-3264 refactoring new unauthed block card to use BE value or general hardcoded preview only
- Updated dependencies

## 43.24.5

### Patch Changes

- [`ed9a3814a96db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed9a3814a96db) -
  Add RovoChatAction component
- Updated dependencies

## 43.24.4

### Patch Changes

- Updated dependencies

## 43.24.3

### Patch Changes

- [`6fbe52a1fd019`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fbe52a1fd019) -
  Add hook to send prompt message to Rovo Chat
- Updated dependencies

## 43.24.2

### Patch Changes

- Updated dependencies

## 43.24.1

### Patch Changes

- [`f9c27b8da5b37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9c27b8da5b37) -
  Feature gate cleanup for member count in card view
- Updated dependencies

## 43.24.0

### Minor Changes

- [`5f7b94aaccfec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f7b94aaccfec) -
  [ux] Cleaned up the platform_inline_smartcard_connect_button_exp experiment gate, enabling the
  blue unauthorised connect button by default. Updated VR tests across multiple packages relying on
  the inline smart card

### Patch Changes

- Updated dependencies

## 43.23.7

### Patch Changes

- Updated dependencies

## 43.23.6

### Patch Changes

- [`055b067a0080c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/055b067a0080c) -
  Remove feature gate ufo_hold_flexible_card - No functional changes.
- [`28c8da4e5e645`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28c8da4e5e645) -
  Update border radius token for ExpandedFrame video player embed
- [`548d9bf84d0f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/548d9bf84d0f6) -
  Feature gate cleanup for user attribute in smart card
- Updated dependencies

## 43.23.5

### Patch Changes

- [`2184b26931733`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2184b26931733) -
  fix React prop warning
- Updated dependencies

## 43.23.4

### Patch Changes

- Updated dependencies

## 43.23.3

### Patch Changes

- Updated dependencies

## 43.23.2

### Patch Changes

- Updated dependencies

## 43.23.1

### Patch Changes

- Updated dependencies

## 43.23.0

### Minor Changes

- [`110cf61eebfdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/110cf61eebfdd) -
  [ux] Cleanup prompt_whiteboard_competitor_link_gate

### Patch Changes

- Updated dependencies

## 43.22.5

### Patch Changes

- Updated dependencies

## 43.22.4

### Patch Changes

- [`e4b717d8304e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4b717d8304e8) -
  Add @atlassian/a11y-jest-testing to devDependencies.

## 43.22.3

### Patch Changes

- [`64f80db3e663a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64f80db3e663a) -
  Add @atlassian/a11y-jest-testing to devDependencies.
- Updated dependencies

## 43.22.2

### Patch Changes

- Updated dependencies

## 43.22.1

### Patch Changes

- [`abf524088c01a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abf524088c01a) -
  NAVX-3072 cleaning up navx-2811-smart-link-a11y-image-alt
- Updated dependencies

## 43.22.0

### Minor Changes

- [`e3582a7070d57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3582a7070d57) -
  NAVX-2565 Adding underline to inline card error/fallback states to align with ADS links

### Patch Changes

- [`c3c46453e8e85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3c46453e8e85) -
  FG cleanup: platform-linking-smart-card-layered-link-a11y
- [`70da902901b72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70da902901b72) -
  NAVX-2946 cleaning up navx-2827-eslint-object-translation-smart-links
- Updated dependencies

## 43.21.0

### Minor Changes

- [`1dbb521f75d85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1dbb521f75d85) -
  [ux] Add maxWidth prop to FlexibleCard's State Lozenge, behind fg
  platform_navx_sl_lozenge_max_width.

### Patch Changes

- [`451616e6c693d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/451616e6c693d) -
  NAVX-3137 cleaning up navx-2185-smart-link-preview-modal-icon-role
- Updated dependencies

## 43.20.8

### Patch Changes

- Updated dependencies

## 43.20.7

### Patch Changes

- [`78b92c67a0c6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78b92c67a0c6a) -
  NAVX-3070 cleaning up navx-2816-a11y-fix-smart-links-headings

## 43.20.6

### Patch Changes

- [`db0e269c86197`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db0e269c86197) -
  Introduce UFO hold when FlexibleCard is used.

## 43.20.5

### Patch Changes

- Updated dependencies

## 43.20.4

### Patch Changes

- [`ed7dce3871915`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed7dce3871915) -
  Fix react-ufo incorrect dependency listing. No changes to production code.
- Updated dependencies

## 43.20.3

### Patch Changes

- [`9067b62fb8190`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9067b62fb8190) -
  FG cleanup navx-2479-sl-fix-inilne-card-show-connect-button
- Updated dependencies

## 43.20.2

### Patch Changes

- [`370c2ca23ca71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/370c2ca23ca71) -
  NAVX-2811 adding alt text to embed modal icon
- [`bdcd4b4374105`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bdcd4b4374105) -
  Minor improvements to how styles are applied.
- Updated dependencies

## 43.20.1

### Patch Changes

- [`aac6485a45d73`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aac6485a45d73) -
  NAVX-2815 adding correct role for icon button in preview modal

## 43.20.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

### Patch Changes

- Updated dependencies

## 43.19.0

### Minor Changes

- [`77df724ec737e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77df724ec737e) -
  [https://product-fabric.atlassian.net/browse/ED-28631](ED-28631) - cleanup the
  platform_editor_smart_card_otp Statsig experiment

### Patch Changes

- Updated dependencies

## 43.18.1

### Patch Changes

- [`127f20512b35e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/127f20512b35e) -
  Set auto focus on embed modal on the first interaction element, behind fg
  platform_navx_sl_a11y_embed_modal
- Updated dependencies

## 43.18.0

### Minor Changes

- [`00e69e0b7c839`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00e69e0b7c839) -
  Clean up and removal of the `platform-visual-refresh-icons` feature flag.

### Patch Changes

- [`7697f2dbc4508`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7697f2dbc4508) -
  NAVX-2816 fixing the heading levels for smart links
- [`b64d6ea53b75e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b64d6ea53b75e) -
  NAVX-2867 cleaning up navx-2825-eslint-translation-fix-linking-platform
- Updated dependencies

## 43.17.7

### Patch Changes

- [`9123fad528082`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9123fad528082) -
  Icon entry point migration update
- [`e26f43c629062`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e26f43c629062) -
  Clean up platform_editor_inline_card_selected_state_fix feature flag
- Updated dependencies

## 43.17.6

### Patch Changes

- [`d98bc05f882bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d98bc05f882bd) -
  Fix a11y embed modal items should be in unordered list. Behind fg
  platform_navx_sl_a11y_embed_modal
- Updated dependencies

## 43.17.5

### Patch Changes

- [`191d01928004c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/191d01928004c) -
  NAVX-2827 adding translation renderers to icon labels in smart-card to resolve
  `no-literal-string-in-object` eslint violations
- Updated dependencies

## 43.17.4

### Patch Changes

- [`6a82d7964a37b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a82d7964a37b) -
  Icon entrypoint migration
- Updated dependencies

## 43.17.3

### Patch Changes

- [`2dcded6de1dbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2dcded6de1dbd) -
  Fix standalone HoverCard not showing available unresolved view when there were no active
  Card/CardSSR of the same url within the same SmartCardProvider, behind fg
  navx-2478-sl-fix-hover-card-unresolved-view
- Updated dependencies

## 43.17.2

### Patch Changes

- [`53aef9589ca55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53aef9589ca55) -
  [EDITOR-3786] Make sure that for any check of `cc_editor_ai_content_mode` &&
  `platform_editor_content_mode_button_mvp` in the code we are also checking
  `confluence_compact_text_format`
- [`91416449bc93e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91416449bc93e) -
  Removed feature flag linking_platform_hide_preview_action_blanket_prop
- [`0692ceeae7098`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0692ceeae7098) -
  Add aria-label to status dropdown in flex card
- [`61261257a7653`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61261257a7653) -
  Remove embed modal unnecessary textual description on the icon button. Behind fg
  platform_navx_flex_card_status_dropdown_a11y_fix
- Updated dependencies

## 43.17.1

### Patch Changes

- [`a7c44eed85fa9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7c44eed85fa9) -
  Send X-Query-Context header to UGS when calling AGG to server related links feature
- Updated dependencies

## 43.17.0

### Minor Changes

- [`762b79e21f96a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/762b79e21f96a) -
  Migrated and cleaned up legacy iconography usage.
- [`186c8d9124a31`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/186c8d9124a31) -
  Clean up hover-card-prop-should-render-to-parent FG

### Patch Changes

- [`f47b71714d62c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f47b71714d62c) -
  Experiment cleanup: platform_sl_3p_auth_window_experiment (control)
- [`b26030fcc5100`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b26030fcc5100) -
  Remove the FF for platform_linking_enable_card_preview_action_size
- Updated dependencies

## 43.16.0

### Minor Changes

- [`f3cfbeec50b23`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3cfbeec50b23) -
  clean up fg smart-link-custom-hover-card-content
- [`09516f971a4fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09516f971a4fb) -
  Tidy lozenge-dropdown-prop-should-render-to-parent FG

## 43.15.1

### Patch Changes

- [`7fd73a7df2e12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fd73a7df2e12) -
  fix a11y violation detected for rule "nested-interactive" for "@atlaskit/smart-card" ->
  StopPropagation component

## 43.15.0

### Minor Changes

- [`972144924b62d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/972144924b62d) -
  Adds interactionName to spinners for rovo chat

### Patch Changes

- Updated dependencies

## 43.14.5

### Patch Changes

- [`26c3e5a39fee6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26c3e5a39fee6) -
  Suppress i18n phase 2 rules

## 43.14.4

### Patch Changes

- [`e1ac07831b573`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1ac07831b573) -
  Clean up feature gate hover-card-on-visibility-change-callback

## 43.14.3

### Patch Changes

- [`aa3fd21c81ee8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa3fd21c81ee8) -
  [ux] Update assets for unauth block card experiment

## 43.14.2

### Patch Changes

- Updated dependencies

## 43.14.1

### Patch Changes

- [`48aac488c8663`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48aac488c8663) -
  Clean up feature gate for adding optional icon prop to TitleBlock

## 43.14.0

### Minor Changes

- [`41ae66a1304ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41ae66a1304ba) -
  Rename data-iframe-loaded to data-test-iframe-loaded to avoid it to be tagged by VC observer

### Patch Changes

- Updated dependencies

## 43.13.0

### Minor Changes

- [`3370e460f360b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3370e460f360b) -
  [ux]
  - New design for Unauthenticated block card;
  - HostName metadata Element is added; all behind platform_sl_3p_unauth_paste_as_block_card
    experiment

### Patch Changes

- Updated dependencies

## 43.12.3

### Patch Changes

- [`9448bab5cc2c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9448bab5cc2c8) -
  [ux] Clean up logic from the platform_editor_google_hovercard_experiment experiment

## 43.12.2

### Patch Changes

- [`62db1dbb5e93b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62db1dbb5e93b) -
  Add shortlinks to link clicked events. Only for updating metrics. Experiment here -
  smart_link_confluence_short_link_analytics.
- Updated dependencies

## 43.12.1

### Patch Changes

- [`7ae944d7f3cd6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ae944d7f3cd6) -
  NAVX-2825 Fixing no-literal-string-in-jsx violations in linking platform

## 43.12.0

### Minor Changes

- [`ad5cf8dbae112`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad5cf8dbae112) -
  [ux] Added analytics for mouse enter and leave using existing analytics and fixing issue with
  sending embedCard dwell analytics

## 43.11.3

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed

## 43.11.2

### Patch Changes

- Updated dependencies

## 43.11.1

### Patch Changes

- [`acac48d4ec892`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acac48d4ec892) -
  Feature gate cleanup of AI icon

## 43.11.0

### Minor Changes

- [`c155b0b4aa96c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c155b0b4aa96c) -
  [ux] Added a default anchor target for the Hover Card title link for Platform Apps (Home,
  Projects, Goals, and Teams).

### Patch Changes

- [`d9471960330dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9471960330dd) -
  Remove duplicated inert `aria-required` attribute from Field components.
- Updated dependencies

## 43.10.2

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup

## 43.10.1

### Patch Changes

- Updated dependencies

## 43.10.0

### Minor Changes

- [`707f6aee514e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/707f6aee514e3) -
  [ux] Add shouldRenderToParent prop to DropdownMenu in LozengeAction

## 43.9.1

### Patch Changes

- [`b19c48cd86a0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b19c48cd86a0f) -
  [ux] Open auth window experiment, behind platform_sl_3p_auth_window_experiment
- Updated dependencies

## 43.9.0

### Minor Changes

- [`f2ab75f2947ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2ab75f2947ab) -
  [ux] Add shouldRenderToParent prop to HoverCard which is propagated to the internal Popup
  component

### Patch Changes

- [`06d5717d57f36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06d5717d57f36) -
  Suppress i18n errors

## 43.8.1

### Patch Changes

- Updated dependencies

## 43.8.0

### Minor Changes

- [`a117d28802895`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a117d28802895) -
  [ux] If icon prop is provided it will be used while the card is resolving and hideIcon is false

### Patch Changes

- Updated dependencies

## 43.7.2

### Patch Changes

- [`47806d831b118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47806d831b118) -
  NAVX-2338 cleaning up navx-1910-fix-hovercard-performance-metrics

## 43.7.1

### Patch Changes

- [`f14d0a4924e18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f14d0a4924e18) -
  [ux] Add the design follow ups requested for the blue button on unauthorized smartlinks

## 43.7.0

### Minor Changes

- [`b1b3d2990d636`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1b3d2990d636) -
  add a new optional render props in HoverPreviewOptions to render a custom component

## 43.6.5

### Patch Changes

- [`831b80402e030`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/831b80402e030) -
  Make SmartCard layered link keyboard interactive
- Updated dependencies

## 43.6.4

### Patch Changes

- Updated dependencies

## 43.6.3

### Patch Changes

- [`0dbba3ef76ee9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dbba3ef76ee9) -
  [ux] Fix InlineCard showing Connect button when there is no action available (behind fg
  navx-2479-sl-fix-inilne-card-show-connect-button)
- Updated dependencies

## 43.6.2

### Patch Changes

- [`34dac1ed9f48c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34dac1ed9f48c) -
  Typescript fixes

## 43.6.1

### Patch Changes

- Updated dependencies

## 43.6.0

### Minor Changes

- [`e5c510a42227e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5c510a42227e) -
  [ux] Disable preview modals within preview panels

### Patch Changes

- Updated dependencies

## 43.5.2

### Patch Changes

- [`06627d3e25367`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06627d3e25367) -
  [ux] Add the experiment title variation for the hovercard title
- Updated dependencies

## 43.5.1

### Patch Changes

- [`bcfeb40aa9347`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcfeb40aa9347) -
  Remove custom custom AI icon fallback, behind fg navx-1959-remove-custom-ai-icon
- Updated dependencies

## 43.5.0

### Minor Changes

- [`9465562138b8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9465562138b8e) -
  [ux] Display competitor link prompt for unresolved Smart Link Card.

## 43.4.4

### Patch Changes

- [`6b95bfd7b3619`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b95bfd7b3619) -
  NAVX-1995 cleaning up navx-1895-a11y-close-button-in-preview-modal
- Updated dependencies

## 43.4.3

### Patch Changes

- [`5f187d238dd42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f187d238dd42) -
  [ux] Add experiment variations for hovercard unauthorized state
- [`b01d4bfa70a61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b01d4bfa70a61) -
  Internal refactoring - deduplication of FlexCard related types
- Updated dependencies

## 43.4.2

### Patch Changes

- [`9e84a17c1d832`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e84a17c1d832) -
  NAVX-1854 cleaning up navx-1706-smart-link-layered-link-a11y-update
- Updated dependencies

## 43.4.1

### Patch Changes

- [`72222bda541f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72222bda541f2) -
  Clean up feature flags.
- Updated dependencies

## 43.4.0

### Minor Changes

- [`02de8310e32cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02de8310e32cc) -
  Expose URL extension key from the onResolve function in the Card component

## 43.3.1

### Patch Changes

- [`2273597b13275`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2273597b13275) -
  [ux] Update product logo to use new design, behind fg navx-1895-new-logo-design
- Updated dependencies

## 43.3.0

### Minor Changes

- [`5f5cd4138ca9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f5cd4138ca9d) -
  Remove feature gate for snippet renderer option

### Patch Changes

- Updated dependencies

## 43.2.1

### Patch Changes

- [`8e09fe6bb6c78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e09fe6bb6c78) -
  Add SmartLinkAnalyticsContext to the HyperlinkResolver logic so that the hyperlink analytics
  events contains additional attributes about the resolution
- Updated dependencies

## 43.2.0

### Minor Changes

- [`6f1b276e3b112`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f1b276e3b112) -
  Adds the new `placeholderData` property to the Smart Card (SSR) component. The card will display
  using the respective object for the first render while still resolving `url` in the background.
  Placeholder data should be considered a transient state and it will be replaced by the actual data
  when the given `url` is resolved.

## 43.1.11

### Patch Changes

- [`f1542b8bcb4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1542b8bcb4d3) -
  [ux] NAVX-1910 removing dynamic image margin to improve performance metrics
- Updated dependencies

## 43.1.10

### Patch Changes

- Updated dependencies

## 43.1.9

### Patch Changes

- [`6b483642e86d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b483642e86d0) -
  Change the analytics "display" value for connection actions to be "url" instead of "hyperlink" for
  consistency

## 43.1.8

### Patch Changes

- [`57d4a5b7703ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57d4a5b7703ef) -
  Cleans up platform_renderer_blindspots
- Updated dependencies

## 43.1.7

### Patch Changes

- [`a91dedaff8d02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a91dedaff8d02) -
  [ux] Migrate legacy icons.
- [`c8fcf531a86b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8fcf531a86b8) -
  [ux] Scale status in smart link inside excerpt when content in dense mode

## 43.1.6

### Patch Changes

- Updated dependencies

## 43.1.5

### Patch Changes

- [`4f3b60691a4d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f3b60691a4d6) -
  NAVX-1976 cleaning up navx-1483-a11y-close-button-in-modal-updates

## 43.1.4

### Patch Changes

- [`b692539d43044`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b692539d43044) -
  [ux] Adjust hyperlink connect button logic to not show if the url is embedded in text
- Updated dependencies

## 43.1.3

### Patch Changes

- [`2c3e300807c81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c3e300807c81) -
  NAVX-1902 cleaning up `navx-1842-sl-unnecessary-textual-description-for-decorative-images`

## 43.1.2

### Patch Changes

- [`52a78935ac6ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52a78935ac6ef) -
  Adjust experiment exposure logic for platform*linking_bluelink_connect*{product} logic so that the
  experiment related logic only happens behind the gate.
- Updated dependencies

## 43.1.1

### Patch Changes

- [`9fa4acd606891`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9fa4acd606891) -
  Remove experiment gate for sharepoint and google hyperlink resolve
- Updated dependencies

## 43.1.0

### Minor Changes

- [`6b08c3a8cde08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b08c3a8cde08) -
  Construct confluence url from smart card embed preview href when smart card url is short
  confluence url, in the form "{host}/wiki/x/{hash}"

### Patch Changes

- Updated dependencies

## 43.0.2

### Patch Changes

- [`3cc3605ad3cca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3cc3605ad3cca) -
  Replace feature flag with experiment gate for plain hyperlink auth flow

## 43.0.1

### Patch Changes

- [`27d1948b0874f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27d1948b0874f) -
  [ux] @atlaskit/smart-card: Added experiment variation coloring for the inline smartlink connect
  button. @atlaskit/tmp-editor-statsig: Added experiment gate to test config and overrides setup
- Updated dependencies

## 43.0.0

### Major Changes

- [`ec9cef4db241c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec9cef4db241c) -
  [ux] Show connect button for unauthorized blue hyperlinks, following the same auth flow as Smart
  Links

## 42.3.5

### Patch Changes

- [`0f97c81f07f53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f97c81f07f53) -
  Internal logic change for `placeholderData` (unreleased prop) so it's used exclusively for
  rendering purposes.
- [`2d0bdb4a28fef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d0bdb4a28fef) -
  Feature gate cleanup: navx-1834-refactor-resolved-hyperlink
- Updated dependencies

## 42.3.4

### Patch Changes

- [`be5ef92ed4c0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be5ef92ed4c0d) -
  [ux] Updated Follow space to Follow Project

## 42.3.3

### Patch Changes

- Updated dependencies

## 42.3.2

### Patch Changes

- [`17a96e7d76434`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17a96e7d76434) -
  Internal change to unreleased feature behind `placeholderData` prop.

## 42.3.1

### Patch Changes

- [`f3494b0a49dbc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3494b0a49dbc) -
  Internal changes to use new shape tokens. No visual changes.
- Updated dependencies

## 42.3.0

### Minor Changes

- [`06a30f07d9ad4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06a30f07d9ad4) -
  Add onVisibilityChange to hover card.

## 42.2.2

### Patch Changes

- [`28644626ba801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28644626ba801) -
  Start implementation of future `placeholderData` prop to `CardSSR` - which will be used to supply
  data exclusively for initial render. The regular request to ORS is still performed and its data
  will be used once available.
- Updated dependencies

## 42.2.1

### Patch Changes

- [`65dbc6709a95d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65dbc6709a95d) -
  Added a feature flag that makes the inline smart card's Lozenge not cause the smart card to expand
  with 1px
- Updated dependencies

## 42.2.0

### Minor Changes

- [`bdcb27019145f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bdcb27019145f) -
  This adds a new prop to the `actionOptions` which allows a user of smart actions to determine
  whether the blanket should be hidden when the preview action modal is opened. It can be done by
  defining the following: e.g.
  ```
  <Card appearance="block"
  	actionOptions={
  	{ previewAction: { size: "large", hideBlanket: true } }} />
  ```

### Patch Changes

- [`407e1dc11eeed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/407e1dc11eeed) -
  Minor changes to border radius values.
- Updated dependencies

## 42.1.1

### Patch Changes

- Updated dependencies

## 42.1.0

### Minor Changes

- [`3f8d5676ea34c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f8d5676ea34c) -
  Maintain parity between Page and smart-card by passing relevant refs/callbacks

### Patch Changes

- [`a4a837dc45834`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4a837dc45834) -
  Adds an analytic event to the hover card preview action as part of the preview panel experiment

## 42.0.4

### Patch Changes

- [`d2f3f4fa7f968`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2f3f4fa7f968) -
  Revert of revert PR AI3W-1203, also add FF and tests
- [`8fdc963ebe27a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8fdc963ebe27a) -
  Replace LP-CC-EMBED iframe with embedded confluence iframe
- [`169f5e028cdb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/169f5e028cdb2) -
  NAVX-1911 Adding example in smart-card docs for ui.removeBlockRestriction
- Updated dependencies

## 42.0.3

### Patch Changes

- [`0203ffb1d311e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0203ffb1d311e) -
  Updated experiment config to split out embed preview action handling from core hover card behavior
- Updated dependencies

## 42.0.2

### Patch Changes

- [`45c6f8d40f9ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45c6f8d40f9ac) -
  Bump i18n pkg versions for atlaskit packages for including license field

## 42.0.1

### Patch Changes

- [`2bcf051004790`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bcf051004790) -
  Reverting "Update analytics fire for simplification of code and allow fire for blue hyperlinks"
  change
- Updated dependencies

## 42.0.0

### Major Changes

- [`ad77adef566c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad77adef566c2) -
  For short links on a confluence page, use resolved url for preview panels

### Patch Changes

- Updated dependencies

## 41.0.6

### Patch Changes

- [`f339ddf502fde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f339ddf502fde) -
  Update analytics fire for simplification of code and allow fire for blue hyperlinks
- Updated dependencies

## 41.0.5

### Patch Changes

- [`717cc94987686`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/717cc94987686) -
  Internal changes to how borders are applied.
- Updated dependencies

## 41.0.4

### Patch Changes

- [`715fccf11b23f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/715fccf11b23f) -
  Refactor resolve LinkUrl experiment
- Updated dependencies

## 41.0.3

### Patch Changes

- [`335984a76875c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/335984a76875c) -
  NAVX-1895 fixing error in home with embed modal close button label
- [`5ad76e50d561a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ad76e50d561a) -
  NAVX-1851 cleaning up navx-1304-related-links-remove-false-autofocus
- Updated dependencies

## 41.0.2

### Patch Changes

- [`8c475e7c2ad09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c475e7c2ad09) -
  NAVX-1895 Updating fg for code causing issues in home so it doesn't block the release of other
  changes
- Updated dependencies

## 41.0.1

### Patch Changes

- [`a4a5ca6a21bae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4a5ca6a21bae) -
  Update i18n NPM package versions for platform packages

## 41.0.0

### Patch Changes

- Updated dependencies

## 40.22.2

### Patch Changes

- [`22c5a8cbe641a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c5a8cbe641a) -
  Migrate platform/linking-platform pkgs to use i18n NPM pkgs from Traduki
- Updated dependencies

## 40.22.1

### Patch Changes

- [`dea73b984ba7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dea73b984ba7b) -
  NAVX-1842 Adding aria-hidden attribute to dropdown chevron in smart-card lozenge
- Updated dependencies

## 40.22.0

### Minor Changes

- [`05e3ebc53b525`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05e3ebc53b525) -
  Add logic to resolve hyperlinks which match a google domain

### Patch Changes

- Updated dependencies

## 40.21.1

### Patch Changes

- [`5d0b8ba5e6f7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d0b8ba5e6f7f) -
  Internal changes to how borders are applied.
- Updated dependencies

## 40.21.0

### Minor Changes

- [`31cb31489cef2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31cb31489cef2) -
  [ux] exporting HoverCard allowEventPropagation prop

## 40.20.3

### Patch Changes

- [`6012c22dec4c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6012c22dec4c0) -
  Follow-up on the revert for PR #20864 to prevent Confluence SSR issue

## 40.20.2

### Patch Changes

- [`3f4271f8a0790`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f4271f8a0790) -
  Replace LP-CC-EMBED iframe with embedded confluence iframe

## 40.20.1

### Patch Changes

- Updated dependencies

## 40.20.0

### Minor Changes

- [`f181225fd7c17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f181225fd7c17) -
  [ux] Cleaning up references to passionfruit_ask_smart_links_enabled_afm feature flag

## 40.19.1

### Patch Changes

- [`4f8a989dc9242`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f8a989dc9242) -
  Fix regex and tests
- Updated dependencies

## 40.19.0

### Minor Changes

- [`9163aea4d4aee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9163aea4d4aee) -
  Adds preview panel logic to embedded modal component and adds the ability to trigger the modal
  action from within the useSmartLinkActions hook

### Patch Changes

- [`beaa6ee463aa8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beaa6ee463aa8) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 40.18.0

### Minor Changes

- [`7992070df7ee6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7992070df7ee6) -
  Add functionality to enable resolving sharepoint hyperlinks on the renderer

### Patch Changes

- Updated dependencies

## 40.17.2

### Patch Changes

- [`e6dbebe004a7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6dbebe004a7f) -
  NAVX-1706 Adding aria-hidden attribute to LayeredLink component to be accessible to users
- [`6298cfc5a5088`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6298cfc5a5088) -
  NAVX-1387 cleaning up platform-linking-ai-summary-migration-to-convo-ai
- Updated dependencies

## 40.17.1

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 40.17.0

### Minor Changes

- [`6ce6f7249075d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ce6f7249075d) -
  [ux] NAVX-1483 using the ADS modal built in hasCloseButton for LP components to adhere to a11y

### Patch Changes

- [`d28c4180ae756`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d28c4180ae756) -
  Internal changes to how border radius is applied.
- [`fe80630362c42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe80630362c42) -
  NAVX-1379 Cleaning up navx-1184-fix-smart-link-a-11-y-interactive-states
- Updated dependencies

## 40.16.0

### Minor Changes

- [`38a07e571c534`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38a07e571c534) -
  CNS-19292: Adds a "preview size" option to action options prop on Smart Card. This allows users of
  Smart Card to define a size of the modal that will be opened when a Preview Action is clicked.

  Usage:

  ```TSX
  // Both of these accept a EmbedModalSize enum "small" or "large".
  // To enable "small" modal when preview action is clicked.
  <Card actionOptions={{previewAction: {size: "small"}, hide: false}}/>
  // To enable "large" (default) modal when preview action is clicked.
  <Card actionOptions={{previewAction: {size: "large"}, hide: false}}/>
  ```

### Patch Changes

- Updated dependencies

## 40.15.2

### Patch Changes

- [`cd70a377d007c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd70a377d007c) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 40.15.1

### Patch Changes

- [`bfec478c9e91b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bfec478c9e91b) -
  Splits platform_editor_preview_panel_linking_exp into one for Jira and one for Confluence and
  switches to editorExperiment util.
- Updated dependencies

## 40.15.0

### Minor Changes

- [`3d884c026efef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d884c026efef) -
  The `EmbedCard` starts `hideIconLoadingSkeleton` prop supporting, that allows not rendering the
  loading placeholder in SSR

## 40.14.1

### Patch Changes

- [`9611ba1c6ba80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9611ba1c6ba80) -
  NO-ISSUE cleaning up smart-links-noun-support leftover references
- [`ef3b2dfa2f8a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef3b2dfa2f8a8) -
  Internal changes to use radius tokens. No visual changes.
- Updated dependencies

## 40.14.0

### Minor Changes

- [`5763f85b421a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5763f85b421a2) - -
  The new method `getCacheStatusForNode` is added to `NodeDataProvider` class to get the cache
  status for a given node.
  - The `CardSSR` component will start supporting `hideIconLoadingSkeleton` property for any type of
    smart card.

### Patch Changes

- Updated dependencies

## 40.13.3

### Patch Changes

- Updated dependencies

## 40.13.2

### Patch Changes

- [`0ca3392f36fca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ca3392f36fca) -
  [ux] Updating feature-flag reference to passionfruit_ask_smart_links_enabled_afm for Passionfruit
  Smart Links

## 40.13.1

### Patch Changes

- [`1b7d48c39ae03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b7d48c39ae03) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 40.13.0

### Minor Changes

- [`ffc3ef708967c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffc3ef708967c) -
  [ux] Adds an optional disablePreviewPanel prop on a smartcard to allow consumers opt out of
  opening Preview Panel by default when a smartlink is clicked.

## 40.12.1

### Patch Changes

- [`ea0c752bfa736`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea0c752bfa736) -
  [ux] Changing passionfruit extension key for Smart Links

## 40.12.0

### Minor Changes

- [`4b9dfa0c0bf0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b9dfa0c0bf0d) -
  [ux] Adds support for preview panel triggers to the hover card

## 40.11.0

### Minor Changes

- [`cdc1b340de640`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdc1b340de640) -
  Product/App term refresh

### Patch Changes

- Updated dependencies

## 40.10.10

### Patch Changes

- [`5ff571d87059f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ff571d87059f) -
  Remove the FG and FG code of fix_a11y_violation_in_hover_card_trigger

## 40.10.9

### Patch Changes

- [`cd3b62d1e54e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd3b62d1e54e9) -
  Removing Feature-Gate checks for contacting DSP on smart card evaluation
- Updated dependencies

## 40.10.8

### Patch Changes

- [`1550f241c339b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1550f241c339b) -
  Updated CardWithURL to remove clickedAt field for component non breaking issue

## 40.10.7

### Patch Changes

- [`932f1fbaaf201`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/932f1fbaaf201) -
  [ux] NAVX-1327 Adding error icon back for FlexibleCard inline view
- [`0412437292a6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0412437292a6d) -
  Switches linking changes for Preview Panel from FG to an experiment.
- Updated dependencies

## 40.10.6

### Patch Changes

- [`1d8918dd67a21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d8918dd67a21) -
  Update smartLinkClickedSmartLinkClickAnalyticsWorkflowsAttributesType to include clickedAt field
  in yaml file and codegen'd file as well as update component to pass it along as
  Date.now().toString()

## 40.10.5

### Patch Changes

- [`2a46c52a9d189`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a46c52a9d189) -
  NAVX-1307 cleaning up smart-links-noun-support
- [`f72b5d8c897b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f72b5d8c897b8) -
  [ux] Add ownedBy support for passionfruit-object-provider smart-link resolver under
  `passionfruit_ask_smart_links_enabled` feature-gate
- Updated dependencies

## 40.10.4

### Patch Changes

- [`72230d76e232a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72230d76e232a) -
  NAVX-1308 cleaning up platform-linking-slack-entity-support
- Updated dependencies

## 40.10.3

### Patch Changes

- [`eeed50fbee70e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eeed50fbee70e) -
  Updated SmartCard module for legal spec changes for 3P Click Analytics

## 40.10.2

### Patch Changes

- [`2115cfcea4013`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2115cfcea4013) -
  Add Jira Issue ID, Confluence Content ID/Page ID, and helper methods to retrieve, as well as
  include in component onclick result

## 40.10.1

### Patch Changes

- [#200948](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200948)
  [`6b26f179dc734`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b26f179dc734) -
  Clean up FG platform-smart-card-remove-legacy-button
- Updated dependencies

## 40.10.0

### Minor Changes

- [`bd14b2c6330ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd14b2c6330ba) -
  [https://product-fabric.atlassian.net/browse/ED-28981](ED-28981) - use `CardSSR` component for
  smart card SSR

### Patch Changes

- [#194444](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/194444)
  [`04107fe3817c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04107fe3817c3) -
  Cleans up FG twg-graphyte-smart-card-link-theme-fix
- Updated dependencies

## 40.9.0

### Minor Changes

- [#200326](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200326)
  [`49771d466a293`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49771d466a293) -
  This change introduces the `useEmbedResolvePostMessageListener` hook, allowing embedded content to
  request a Smart Link resolve by posting a `force-resolve-smart-link` message from an iframe. This
  is useful when an action within the embed requires the parent to refetch the link's data.

### Patch Changes

- Updated dependencies

## 40.8.3

### Patch Changes

- [`e8b2481cab6c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8b2481cab6c0) -
  Add third party ARI to analytics emission
- Updated dependencies

## 40.8.2

### Patch Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.
- Updated dependencies

## 40.8.1

### Patch Changes

- [#198800](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/198800)
  [`047d4af3e57cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/047d4af3e57cf) -
  Update channel and eventName in attributes for firing events for 3P Workflows team

## 40.8.0

### Minor Changes

- [#198611](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/198611)
  [`a608f23cb3d4e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a608f23cb3d4e) -
  [https://product-fabric.atlassian.net/browse/ED-28628](ED-28628) - add SSR support for smart cards

### Patch Changes

- Updated dependencies

## 40.7.3

### Patch Changes

- [`e6f659fcbc13b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6f659fcbc13b) -
  Add smartlinks click analytics managed by 3P Workflows Team
- [`ec543e641c64f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec543e641c64f) -
  [ux] NAVX-1064 cleaning up platform-linking-fix-smart-card-avatar-overrides

## 40.7.2

### Patch Changes

- [`bd5987cfa6e70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd5987cfa6e70) -
  [ux] Modify BaseLinkComponent so the black theme is consistent with the grey theme

## 40.7.1

### Patch Changes

- [#195804](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195804)
  [`203fd19c46105`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/203fd19c46105) -
  NAVX-1055 cleaning up platform-linking-visual-refresh-inline-lozenge
- [#195804](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195804)
  [`567fff99a23f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/567fff99a23f5) -
  NAVX-1304 Remove `autofocus=false` from RelatedLinksModal for a11y
- Updated dependencies

## 40.7.0

### Minor Changes

- [`80e19089a6a03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80e19089a6a03) -
  Added theme support for legion object provider

## 40.6.2

### Patch Changes

- Updated dependencies

## 40.6.1

### Patch Changes

- [#193214](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193214)
  [`c661806a65543`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c661806a65543) -
  Internal changes to how border radius and border width values are applied. No visual change.
- Updated dependencies

## 40.6.0

### Minor Changes

- [#191974](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191974)
  [`e04653dbc86fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e04653dbc86fd) -
  NAVX-1184 Removing and fixing eslint a11y rules from linking-platform packages

## 40.5.6

### Patch Changes

- [#192710](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192710)
  [`b3b30f3bc4453`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3b30f3bc4453) -
  Internal changes to how border radius and border width values are applied. No visual change.

## 40.5.5

### Patch Changes

- [#190445](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190445)
  [`c720eb26b262f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c720eb26b262f) -
  Clean up FG bandicoots-smart-card-teamwork-context

## 40.5.4

### Patch Changes

- Updated dependencies

## 40.5.3

### Patch Changes

- [#191110](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191110)
  [`14f7f807a5bdc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14f7f807a5bdc) -
  NAVX-1184 adding a11y unit tests to linking-platform packages missing a11y coverage
- Updated dependencies

## 40.5.2

### Patch Changes

- [#190017](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190017)
  [`be9794796c535`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be9794796c535) -
  NAVX-1184 fixing eng-health a11y violations within unit tests
- Updated dependencies

## 40.5.1

### Patch Changes

- [#188198](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188198)
  [`19d5545b5d8df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19d5545b5d8df) -
  [ux] EDM-10717 Clean up platform_editor_hyperlink_underline

## 40.5.0

### Minor Changes

- [#189158](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189158)
  [`aea9c37b3cfb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aea9c37b3cfb2) -
  Cleanup do-not-show-link-mismatch-warning-for-same-origin FF
- [#189145](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189145)
  [`2aa0440a09569`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2aa0440a09569) -
  Clean up send-smart-link-rendered-ufo-event-half-time FF

### Patch Changes

- Updated dependencies

## 40.4.3

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 40.4.2

### Patch Changes

- [#187879](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187879)
  [`59db869a4c7ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59db869a4c7ac) -
  clean up platform-linking-additional-flexible-element-props fg

## 40.4.1

### Patch Changes

- [#188956](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188956)
  [`3603ac0cc766d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3603ac0cc766d) -
  NAVX-1051 Fixing eng-health a11y violation with jest test
- Updated dependencies

## 40.4.0

### Minor Changes

- [#188355](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188355)
  [`07b7e58bfcd24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07b7e58bfcd24) -
  [ux] Modify CustomByStatusElement props to accept a React.ReactNode and MessageDescriptor

## 40.3.0

### Minor Changes

- [#186963](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186963)
  [`182e8c5b1a888`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/182e8c5b1a888) -
  NAVX-1050 adding message and conversation entity types and using entity data to render slack links

### Patch Changes

- Updated dependencies

## 40.2.0

### Minor Changes

- [#185964](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185964)
  [`7285ac5df3686`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7285ac5df3686) - -
  [ux] Adds ability for actions in smart links to have inline padding (for TwC Panel)

## 40.1.0

### Minor Changes

- [#183465](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183465)
  [`5ea19e41e8e5d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ea19e41e8e5d) -
  EDM-11899 cleaning up platform-linking-visual-refresh-v2 fg

## 40.0.1

### Patch Changes

- [#185136](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185136)
  [`dba7f7bc32bbb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dba7f7bc32bbb) -
  [ux] ED-28127 Fix Smart links selected style

## 40.0.0

### Major Changes

- [#182438](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182438)
  [`0dc9384260f43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dc9384260f43) -
  [ux] Modified key of AccessType values in CustomElementByAccessTypeProps to be a MessageDescriptor
  instead of a string for language translation safety.

  For migration, modify the previous string type to use a MessageDescriptor from `react-intl-next`

### Minor Changes

- [#182438](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182438)
  [`38b28eac64441`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38b28eac64441) -
  Add fontSize prop export to CustomElementByType element and, exported action
  CustomUnresolvedAction, modified subset of ElementItem types to accept props when dynamically
  creating elements within blocks such as MetadataBlock

### Patch Changes

- [#183756](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183756)
  [`935936bc5eb64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/935936bc5eb64) -
  [ux] EDM-12566 Removing avatar group css overrides for smart-card

## 39.4.0

### Minor Changes

- [#183803](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183803)
  [`e4cffc695edfb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4cffc695edfb) -
  Clean up and remove FG platform-linking-flexible-card-unresolved-action
- [#183803](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183803)
  [`e3dc4a29ca0ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3dc4a29ca0ff) -
  Clean up and remove FG platform-linking-flexible-card-context

## 39.3.0

### Minor Changes

- [#181067](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181067)
  [`a3e35ac6a074e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3e35ac6a074e) -
  [ux] Enabled data separator for avatar group

## 39.2.2

### Patch Changes

- Updated dependencies

## 39.2.1

### Patch Changes

- [#183586](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183586)
  [`8c608fcfba01d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c608fcfba01d) -
  Simplifies type to avoid failures in Atlaskit build

## 39.2.0

### Minor Changes

- [#182230](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182230)
  [`f11dd07fddad7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f11dd07fddad7) -
  [ux] EDM-11898 cleaning up platform-linking-visual-refresh-v1

## 39.1.0

### Minor Changes

- [#175869](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175869)
  [`e7f822af7edc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7f822af7edc1) -
  Updated usages of deprecated icons with replacement icons

### Patch Changes

- Updated dependencies

## 39.0.0

### Major Changes

- [#181697](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181697)
  [`2f25a0bbfb4b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f25a0bbfb4b7) -
  [ux] Modify OwnedByElement textPrefix prop to take in keys from messages

  ### Migration

  Modify any `textPrefix` props usage to match one of the keys described in the new type.

  If a new `textPrefix` is required, a new contribution to OwnedByElement is needed within the
  `messages`

## 38.21.0

### Minor Changes

- [#175290](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175290)
  [`5646f06683e9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5646f06683e9e) -
  Update TitleElement prop export to include testId and adding color export to
  CustomElementByAccessTypeProps

### Patch Changes

- [#181392](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181392)
  [`a582ac499f13c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a582ac499f13c) -
  EDM-12645 fixing rendering bug with new convo ai endpoint
- Updated dependencies

## 38.20.2

### Patch Changes

- [#180778](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180778)
  [`9945b995de310`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9945b995de310) -
  EDM-12645 updating convo ai endpoint
- [#180787](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180787)
  [`af0a44332ac36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af0a44332ac36) -
  [ux] NO-ISSUE Fixing thumbnail image for entity types to show nothing if no thumbnail exists

## 38.20.1

### Patch Changes

- [#180349](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180349)
  [`421881d819fdf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/421881d819fdf) -
  Add observability to loading state of smart card

## 38.20.0

### Minor Changes

- [#175651](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175651)
  [`ac94e060dd41f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac94e060dd41f) -
  [ux] updated error handling of CardSSR component to use fallback component

## 38.19.0

### Minor Changes

- [#177020](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177020)
  [`206ae7b37b4af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/206ae7b37b4af) -
  [ux] Add Competitor Prompt for Embed Smart Link

## 38.18.0

### Minor Changes

- [#175615](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175615)
  [`c4d5eeba6a492`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4d5eeba6a492) -
  Added new component to show user attributes for user card

### Patch Changes

- Updated dependencies

## 38.17.0

### Minor Changes

- [#176618](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176618)
  [`3dc0f901305b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3dc0f901305b0) -
  [ux] added a showFooter prop to hide/show the default AI footer in snippet block

### Patch Changes

- Updated dependencies

## 38.16.2

### Patch Changes

- Updated dependencies

## 38.16.1

### Patch Changes

- [#176250](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176250)
  [`6ad5979076014`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ad5979076014) -
  clean plan smartlinks feature gate
- [#176864](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176864)
  [`96f166a864047`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96f166a864047) -
  EDM-11898 removing all false snapshots for platform-linking-visual-refresh-v1 and renaming files

## 38.16.0

### Minor Changes

- [#176285](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176285)
  [`1b51eca9c45fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b51eca9c45fb) -
  Added Team Member Count component

### Patch Changes

- Updated dependencies

## 38.15.0

### Minor Changes

- [#176835](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176835)
  [`0b00de2560126`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b00de2560126) -
  Move test utility mocks to @atlaskit/link-test-helpers to reduce future duplications

### Patch Changes

- [#170012](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170012)
  [`0dc5dd2eb0dc8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dc5dd2eb0dc8) -
  Update ai summary endpoint to convo-ai (fg: platform-linking-ai-summary-migration-to-convo-ai)
- Updated dependencies

## 38.14.2

### Patch Changes

- Updated dependencies

## 38.14.1

### Patch Changes

- [#175428](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175428)
  [`6fa11c8e1ab58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fa11c8e1ab58) -
  EDM-12975 Remove atlassian:document and flatten the entity data
- Updated dependencies

## 38.14.0

### Minor Changes

- [#174776](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174776)
  [`2a6d5eb53eb89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a6d5eb53eb89) -
  [ux] Add new custom elements and new props to flexible ui card elements

### Patch Changes

- Updated dependencies

## 38.13.3

### Patch Changes

- [#163479](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163479)
  [`3b6570ecd2555`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b6570ecd2555) -
  Clean up FG platform_bandicoots-smart-card-disable-aria
- Updated dependencies

## 38.13.2

### Patch Changes

- [#174646](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174646)
  [`90061d11aac8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90061d11aac8b) -
  EDM-12573 cleaning up platform-linking-fix-a11y-in-smart-card
- Updated dependencies

## 38.13.1

### Patch Changes

- [#172902](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172902)
  [`cb3873e81d762`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb3873e81d762) -
  Cleanup FG cc_shortcut_ssr_placeholder

## 38.13.0

### Minor Changes

- [#174490](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174490)
  [`b888b5c613e71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b888b5c613e71) -
  [ux] EDM-12882 fixing a11y issues with platform-linking-flexible-card-context

## 38.12.0

### Minor Changes

- [#173028](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173028)
  [`8350b887416f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8350b887416f1) -
  Add onRender callback to elements

## 38.11.0

### Minor Changes

- [#172309](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172309)
  [`2277073f3598c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2277073f3598c) -
  EDM-12975 use entity data to render google document links

### Patch Changes

- Updated dependencies

## 38.10.2

### Patch Changes

- [#172989](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172989)
  [`41bb7602f58e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41bb7602f58e3) -
  Refactor and clean up types for external elements
- Updated dependencies

## 38.10.1

### Patch Changes

- [#172494](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172494)
  [`03472aefbbb00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03472aefbbb00) -
  Feature gate cleanup for platform-linking-flexible-card-openness, surfacing the feaure for
  ui.removeBlockRestriction
- Updated dependencies

## 38.10.0

### Minor Changes

- [#172142](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172142)
  [`8073537f9214d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8073537f9214d) -
  Clearing `expandable_smart_links_for_scorecards_v2` feature-gate after release

## 38.9.3

### Patch Changes

- [#171534](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/171534)
  [`72189ecc4d763`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72189ecc4d763) -
  Updated icon usage for deprecated icons
- Updated dependencies

## 38.9.2

### Patch Changes

- [#170883](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170883)
  [`fcd9bfb373ff9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcd9bfb373ff9) -
  FG clean up of platform-linking-flexible-card-elements-refactor

## 38.9.1

### Patch Changes

- [#167423](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167423)
  [`064579ff3e75c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/064579ff3e75c) -
  Move smart_links_noun_support feature gate to link-extractor
- Updated dependencies

## 38.9.0

### Minor Changes

- [#166270](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166270)
  [`231ec9798652d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231ec9798652d) -
  [ux] Added hideIconLoadingSkeleton prop to CardSSR to allow for hiding the loading skeleton for
  image icons in the title of block cards. Set to true in the renderer.

## 38.8.0

### Minor Changes

- [#166380](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166380)
  [`769ada2231863`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/769ada2231863) -
  Adds optional FlexibleUI property for enabling the SnippetRenderer

## 38.7.2

### Patch Changes

- Updated dependencies

## 38.7.1

### Patch Changes

- [#165007](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165007)
  [`1f50b1c7072cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f50b1c7072cf) -
  Remove atlassian:design and flattern the entity data
- Updated dependencies

## 38.7.0

### Minor Changes

- [#161907](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161907)
  [`0f083a35b280f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f083a35b280f) -
  [ux] Add optional CompetitorPrompt component to display for Smart Link card for experiment

## 38.6.1

### Patch Changes

- Updated dependencies

## 38.6.0

### Minor Changes

- [#164586](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164586)
  [`ef096c9e7bd94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef096c9e7bd94) -
  Adds analytics for AISnippet component. Updates SnippetBlock in smart-card to pass hidden
  information to prevent logging of metrics in hidden cases

### Patch Changes

- Updated dependencies

## 38.5.5

### Patch Changes

- [#164735](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164735)
  [`e775157fd06b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e775157fd06b8) -
  Rename nounData to entityData. Fg smart_links_noun_support
- Updated dependencies

## 38.5.4

### Patch Changes

- Updated dependencies

## 38.5.3

### Patch Changes

- [#160142](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160142)
  [`70707418f5391`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70707418f5391) -
  CCP-6429 Fix VC offender - shortcut smartlink

## 38.5.2

### Patch Changes

- [#160330](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160330)
  [`f1c0f21f646c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1c0f21f646c9) -
  Remove renderChildren prop pass through (behind platform-linking-flexible-card-context)
- Updated dependencies

## 38.5.1

### Patch Changes

- [#159249](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159249)
  [`1459101430d1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1459101430d1e) -
  Add new Flexible Card UI elements creation jsx functions behind a FG

## 38.5.0

### Minor Changes

- [#158715](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158715)
  [`baf5cca2f83aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baf5cca2f83aa) -
  Adds an optional snippet renderer method to SmardCardProvider context for overriding the default
  snippet component on smart cards

### Patch Changes

- Updated dependencies

## 38.4.5

### Patch Changes

- [#154600](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154600)
  [`0b06dde976fe0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b06dde976fe0) -
  Internal updates to logo component usage
- Updated dependencies

## 38.4.4

### Patch Changes

- Updated dependencies

## 38.4.3

### Patch Changes

- Updated dependencies

## 38.4.2

### Patch Changes

- [#159004](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159004)
  [`350a4ab0a5375`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/350a4ab0a5375) -
  Refactor FlexibleCard context, merge into one context

## 38.4.1

### Patch Changes

- [#159077](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159077)
  [`6b2c9fe5e676b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b2c9fe5e676b) -
  Add anchor ref to smartlink link component

## 38.4.0

### Minor Changes

- [#157647](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157647)
  [`dad03e6a309bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dad03e6a309bb) -
  Refactor FlexibleCard element directory

## 38.3.0

### Minor Changes

- [#157092](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157092)
  [`87491e7b53b65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87491e7b53b65) -
  We are testing the migration to the ADS Link component behind a feature flag. If this fix is
  successful it will be available in a later release.

## 38.2.0

### Minor Changes

- [#149822](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149822)
  [`f9ab0e846ae21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9ab0e846ae21) -
  Updated to support `size` prop for new icons from `@atlaskit/icon`.

### Patch Changes

- Updated dependencies

## 38.1.4

### Patch Changes

- Updated dependencies

## 38.1.3

### Patch Changes

- Updated dependencies

## 38.1.2

### Patch Changes

- [#155167](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155167)
  [`8ccab6d9c7f91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ccab6d9c7f91) -
  [ux] EDM-12327 fixing all a11y violations for links and titles in smart-card

## 38.1.1

### Patch Changes

- [#154969](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154969)
  [`b495a5c681f5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b495a5c681f5b) -
  Update flexible card extractor to allow noun support

## 38.1.0

### Minor Changes

- [#154319](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154319)
  [`f9f36cfaadb03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9f36cfaadb03) -
  Add color props to elements to override the default color

## 38.0.0

### Major Changes

- [#152125](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152125)
  [`686465c46534f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/686465c46534f) -
  Remove featureFlags prop from SmartCardProvider as per ENGHEALTH-30338

### Patch Changes

- Updated dependencies

## 37.1.3

### Patch Changes

- [#152068](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152068)
  [`8689483a3d0e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8689483a3d0e3) -
  Add deprecation to featureFlags type and props within linking platform packages
- Updated dependencies

## 37.1.2

### Patch Changes

- [#152203](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152203)
  [`978e65df8e2a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/978e65df8e2a4) -
  Fix LinkIconElement return

## 37.1.1

### Patch Changes

- Updated dependencies

## 37.1.0

### Minor Changes

- [#149339](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149339)
  [`9209eff7c4cb1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9209eff7c4cb1) -
  [ux] Behind fg `platform-linking-visual-refresh-v2` - Updated interactive state for lozenge action

### Patch Changes

- Updated dependencies

## 37.0.0

### Major Changes

- [#150608](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150608)
  [`c920f5dbaa727`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c920f5dbaa727) -
  rename prop hidePrefix to hideFormat for OwnedByElement

## 36.15.2

### Patch Changes

- [#150610](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150610)
  [`b33efda8cfa3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b33efda8cfa3f) -
  [ux] Fix BlockCard button get cutoff in safari (behind fg platform-linking-visual-refresh-v2)

## 36.15.1

### Patch Changes

- [#151434](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/151434)
  [`af0089cbc89d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af0089cbc89d6) -
  [ux] Fix InlineCard Lozenge overlap other element in smaller space

## 36.15.0

### Minor Changes

- [#148527](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148527)
  [`6b0ed86beb49d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b0ed86beb49d) -
  Add props to exported flexible card elements to increase flexibility

### Patch Changes

- [#149967](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149967)
  [`36c2c5587b7b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36c2c5587b7b0) -
  [ux] Remove unnecessary aria-label behind FG platform_bandicoots-smart-card-disable-aria
- Updated dependencies

## 36.14.0

### Minor Changes

- [#149950](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149950)
  [`09f007196931b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09f007196931b) -
  [ux] Cleaning up SL icon migration feature flag for size changes

### Patch Changes

- Updated dependencies

## 36.13.2

### Patch Changes

- Updated dependencies

## 36.13.1

### Patch Changes

- Updated dependencies

## 36.13.0

### Minor Changes

- [#148306](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148306)
  [`4bd610f4ddae6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bd610f4ddae6) -
  [ux] Export unresolved action behind platform-linking-flexible-card-unresolved-action fg

## 36.12.1

### Patch Changes

- [#148201](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148201)
  [`8e811f1840de7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e811f1840de7) -
  Either actively or pre-emptively fixes a bug with keyframe animations in CJS and ESM distribution
  targets for packages using Compiled CSS-in-JS. This may not affect this package, but the change
  was made so a future migration does not accidentally break it.
- Updated dependencies

## 36.12.0

### Minor Changes

- [#147420](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147420)
  [`b01d0803eef3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b01d0803eef3f) -
  [ux] Behind fg `platform-smart-card-remove-legacy-button` - deprecates legacy Button component in
  favour of new Button component for EmbedCard, EmbedModal, HoverCard & AutomationModal

### Patch Changes

- Updated dependencies

## 36.11.1

### Patch Changes

- [#146358](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146358)
  [`cb49f60f88979`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb49f60f88979) -
  [ux] Update profile icons to be rounded
- Updated dependencies

## 36.11.0

### Minor Changes

- [#147390](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147390)
  [`936db03f49922`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/936db03f49922) -
  [ux] EDM-12440 fixing regression with position styles introduced with SL icon migration

### Patch Changes

- Updated dependencies

## 36.10.1

### Patch Changes

- [#146749](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146749)
  [`7f825b2dc9207`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f825b2dc9207) -
  Enable resolve hovercard view with nounData behind ff: smart_links_noun_support
- Updated dependencies

## 36.10.0

### Minor Changes

- [#145328](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145328)
  [`ef59f8d0752c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef59f8d0752c4) -
  EDM-11533 cleaning up sl icon migration fg - part 1

### Patch Changes

- [#144842](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144842)
  [`cdb734473a3c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdb734473a3c5) -
  Enable resolve flexible/block-view with nounData behind ff: smart_links_noun_support
- Updated dependencies

## 36.9.0

### Minor Changes

- [#141991](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141991)
  [`bcca20c11f791`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcca20c11f791) -
  [ux] Adds functionality to show a count of applied components to a Compass Scorecard Smartlink.

### Patch Changes

- [#144847](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144847)
  [`00cb7d91843fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00cb7d91843fd) -
  Internal change to move towards Compiled CSS-in-JS styling.
- Updated dependencies

## 36.8.2

### Patch Changes

- [#144118](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144118)
  [`74eae7139b13d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74eae7139b13d) -
  Enable resolve embed-view with nounData behind ff: smart_links_noun_support
- Updated dependencies

## 36.8.1

### Patch Changes

- [#142166](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142166)
  [`c721be0359308`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c721be0359308) -
  Enable resolve inline-view from nounData behind ff: smart_links_noun_support
- Updated dependencies

## 36.8.0

### Minor Changes

- [#141807](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141807)
  [`ac860bdbc6dbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac860bdbc6dbf) -
  Export flexible card action components

### Patch Changes

- [#138263](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138263)
  [`7405f54a903d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7405f54a903d2) -
  Traduki update
- Updated dependencies

## 36.7.0

### Minor Changes

- [#141340](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141340)
  [`da3c94037c989`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da3c94037c989) -
  [ux] ADD ownedBy support for dragonfruit-object-provider smart-link resolver under
  `expandable_smart_links_for_scorecards_v2` feature-gate

## 36.6.0

### Minor Changes

- [#140127](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140127)
  [`e9f7366cbb98c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9f7366cbb98c) -
  [ux] EDM-11840 adding dark mode icon for no results
- [#140782](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140782)
  [`eb84538374919`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb84538374919) -
  Export flexible card metadata elements and add removeBlockRestriction prop to remove TitleBlock
  and flexible card block restriction (behind feature gate)

## 36.5.0

### Minor Changes

- [#139795](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139795)
  [`27472893973d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27472893973d3) -
  [ux] EDM-11840 Adding new icon for Related Links Modal no results

## 36.4.0

### Minor Changes

- [#135983](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135983)
  [`7bc55a027722d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bc55a027722d) -
  Resolving a vulnerability that allowed data secure policy controlled content to be exposed in
  smart card previews during export.

### Patch Changes

- Updated dependencies

## 36.3.0

### Minor Changes

- [#138242](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138242)
  [`38ec880107c77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38ec880107c77) -
  [ux] EDM-11840 Related Links design refresh V2 error state

## 36.2.7

### Patch Changes

- Updated dependencies

## 36.2.6

### Patch Changes

- [#137717](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137717)
  [`0730ec7855b00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0730ec7855b00) -
  While showing link mismatch warning Ignore query/path differences between URLs inside href and
  text of a link if both have same origin as current document url
- Updated dependencies

## 36.2.5

### Patch Changes

- Updated dependencies

## 36.2.4

### Patch Changes

- Updated dependencies

## 36.2.3

### Patch Changes

- [#132126](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132126)
  [`5d45dce9796da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d45dce9796da) -
  Updated dependency json-ld-types to @atlaskit/json-ld-types
- [#132869](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132869)
  [`02c6598e7fcbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02c6598e7fcbd) -
  Add showLabel flag to control showing aria-labels on the inlineCard / HoverCard
- Updated dependencies

## 36.2.2

### Patch Changes

- Updated dependencies

## 36.2.1

### Patch Changes

- Updated dependencies

## 36.2.0

### Minor Changes

- [#129557](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129557)
  [`d9a93c1c21746`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9a93c1c21746) -
  [ux] EDM-11945 fixing color contrast a11y violations in smart-card by updating examples and text
  color for pending state

## 36.1.0

### Minor Changes

- [#129342](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129342)
  [`047d66b55d480`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/047d66b55d480) -
  Fix bug with Inline not applying data-smart-element-badge

## 36.0.4

### Patch Changes

- Updated dependencies

## 36.0.3

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 36.0.2

### Patch Changes

- [#128316](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128316)
  [`8d94e427c61e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d94e427c61e0) -
  [ux] Fix inline icon drop when word wrap left only icon on the first line (visual refresh)

## 36.0.1

### Patch Changes

- [#128098](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128098)
  [`2c7474b012df9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c7474b012df9) -
  Update slack help channel name
- Updated dependencies

## 36.0.0

### Major Changes

- [#127388](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127388)
  [`4a54021c9f9c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4a54021c9f9c9) -
  [ux] Remove deprecated overrideCss and make compiled css as default. Emotion css is removed

## 35.2.12

### Patch Changes

- [#127390](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127390)
  [`a8f2179866703`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8f2179866703) -
  [ux] Fix custom render inline icon drop below inline link

## 35.2.11

### Patch Changes

- [#124681](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124681)
  [`e4d03e1fe300d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4d03e1fe300d) -
  EDM-11974 adding aria-label to hover card trigger wrapper for a11y
- Updated dependencies

## 35.2.10

### Patch Changes

- [#127235](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127235)
  [`b80e1ceb8e2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b80e1ceb8e2fc) -
  Clean up feature gate for locale summarise AI feature
- Updated dependencies

## 35.2.9

### Patch Changes

- [#124203](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124203)
  [`e28e412a54a1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e28e412a54a1e) -
  [ux] EDM-11969: Fix SL inline card icon positioning
- Updated dependencies

## 35.2.8

### Patch Changes

- Updated dependencies

## 35.2.7

### Patch Changes

- [#124162](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124162)
  [`92012b0d9a1f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92012b0d9a1f2) -
  Add new recursive title block finder function for compiled css tests

## 35.2.6

### Patch Changes

- [#124939](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124939)
  [`43119bff17a5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43119bff17a5e) -
  [ux] Fix inline card design refresh unresolved view action word wrap

## 35.2.5

### Patch Changes

- Updated dependencies

## 35.2.4

### Patch Changes

- [#124093](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124093)
  [`5c14a206462d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c14a206462d8) -
  Bugfix for AtlaskitIcon a11y issue
- Updated dependencies

## 35.2.3

### Patch Changes

- [#122851](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122851)
  [`818fdc04fd7eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/818fdc04fd7eb) -
  On smartlink unresolved, include extensionKey from error object
- Updated dependencies

## 35.2.2

### Patch Changes

- [#123971](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123971)
  [`eb093d08675da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb093d08675da) -
  [ux] Use new ADS button only on block card and hover card

## 35.2.1

### Patch Changes

- [#123000](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123000)
  [`3caca201fd851`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3caca201fd851) -
  [ux] Update embed card title to truncate
- Updated dependencies

## 35.2.0

### Minor Changes

- [#121758](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121758)
  [`55938165e3b61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55938165e3b61) -
  [ux] Reverting change to icon button appearance for ff 'platform-linking-visual-refresh-v1'

### Patch Changes

- Updated dependencies

## 35.1.7

### Patch Changes

- [#121168](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121168)
  [`2d37a36f1a843`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d37a36f1a843) -
  [ux] Unset inline card font size for design refresh

## 35.1.6

### Patch Changes

- [#121115](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121115)
  [`3a14e5f9f3d6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a14e5f9f3d6e) -
  Deprecate overrideCss props exported publicly

## 35.1.5

### Patch Changes

- Updated dependencies

## 35.1.4

### Patch Changes

- [#119985](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119985)
  [`7f921d5d72c34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f921d5d72c34) -
  [ux] Hovercard token ui redesign under FF
- Updated dependencies

## 35.1.3

### Patch Changes

- [#119983](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119983)
  [`7b2a5d6ec9bb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2a5d6ec9bb3) -
  [ux] Block card UI refresh token and override css changes

## 35.1.2

### Patch Changes

- Updated dependencies

## 35.1.1

### Patch Changes

- Updated dependencies

## 35.1.0

### Minor Changes

- [#116662](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/116662)
  [`323ed1cdbef54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/323ed1cdbef54) -
  Remove linking_platform_show_lozenge_atlassian_state flag

### Patch Changes

- [#119127](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119127)
  [`3b91cbd29a8b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b91cbd29a8b9) -
  Exclude UnsupportedError unresolved events from FE reliability SLO

## 35.0.3

### Patch Changes

- [#118812](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118812)
  [`574d65e0a2fb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/574d65e0a2fb7) -
  [ux] Update lozenge color to bold
- Updated dependencies

## 35.0.2

### Patch Changes

- [#113976](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/113976)
  [`40fea6328a34a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40fea6328a34a) -
  [ux] Minor UI changes to EmbedModal under FF
- Updated dependencies

## 35.0.1

### Patch Changes

- Updated dependencies

## 35.0.0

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

## 34.11.1

### Patch Changes

- Updated dependencies

## 34.11.0

### Minor Changes

- [#116138](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116138)
  [`b50c5d5d65ae2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b50c5d5d65ae2) -
  Bump to the latest version of @compiled/react

### Patch Changes

- Updated dependencies

## 34.10.13

### Patch Changes

- [#115421](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115421)
  [`b75daad50944f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b75daad50944f) -
  [ux] Migrate flexible card action button to the new DS button, update badge token
- Updated dependencies

## 34.10.12

### Patch Changes

- Updated dependencies

## 34.10.11

### Patch Changes

- Updated dependencies

## 34.10.10

### Patch Changes

- Updated dependencies

## 34.10.9

### Patch Changes

- Updated dependencies

## 34.10.8

### Patch Changes

- [#112342](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112342)
  [`64c10d25d8014`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64c10d25d8014) -
  Migrate all instances of slack channel #help-linking-platform to #help-bandicoots

## 34.10.7

### Patch Changes

- Updated dependencies

## 34.10.6

### Patch Changes

- Updated dependencies

## 34.10.5

### Patch Changes

- [#109069](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109069)
  [`94a79aaaf7581`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/94a79aaaf7581) -
  Fix an issue where the ui props in FlexibleCard container was not passed down to its children when
  compiled styles is used.

## 34.10.4

### Patch Changes

- [#110251](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110251)
  [`b6adb9244b072`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6adb9244b072) -
  [ux] Visual refresh of the EmbedCard component

## 34.10.3

### Patch Changes

- [#110748](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110748)
  [`a3f7f14d75b3c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3f7f14d75b3c) -
  [ux] Update inline card icons
- Updated dependencies

## 34.10.2

### Patch Changes

- [#109758](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109758)
  [`1a1900f9bf95b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1a1900f9bf95b) -
  [ux] Update flexible card tokens

## 34.10.1

### Patch Changes

- Updated dependencies

## 34.10.0

### Minor Changes

- [#105866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105866)
  [`14e4e9c1a2ae3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14e4e9c1a2ae3) -
  [ux] Rebranded the term Issue to Work item as part of issue terminology refresh

## 34.9.0

### Minor Changes

- [#109430](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109430)
  [`c6429aa44850a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6429aa44850a) -
  [ux] Adds support for Confluence Live Doc icons to @atlaskit/smart-card

### Patch Changes

- Updated dependencies

## 34.8.0

### Minor Changes

- [#107356](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107356)
  [`af53ea9193631`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/af53ea9193631) -
  Convert the rest of exported smart card to use compiledcss
- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 34.7.0

### Minor Changes

- [#108285](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108285)
  [`21ff6a33673d2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/21ff6a33673d2) -
  [ux] Migrating smart-card/EmbedCard view to use compiled instead of emotion

## 34.6.6

### Patch Changes

- [#107451](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107451)
  [`2c1db58c1ac05`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c1db58c1ac05) -
  [ux] Update tokens for inline cards

## 34.6.5

### Patch Changes

- [#107734](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107734)
  [`1f864a8b1da52`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1f864a8b1da52) -
  [ux] EDM-11508 Migrate badge icons

## 34.6.4

### Patch Changes

- Updated dependencies

## 34.6.3

### Patch Changes

- [#106497](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106497)
  [`d56401d90b5e5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d56401d90b5e5) -
  [ux] Migrate flexible card components to compiled and fix blockcard

## 34.6.2

### Patch Changes

- Updated dependencies

## 34.6.1

### Patch Changes

- [#105947](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105947)
  [`ccae19cf89be9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ccae19cf89be9) -
  [ux] Migrate inline card unresolved view default icon

## 34.6.0

### Minor Changes

- [#104468](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104468)
  [`c9ce86c536bd6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c9ce86c536bd6) -
  [ux] Migrate HoverCard and parts of FlexibleCard to use compiled css under FF
- [#101634](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101634)
  [`20e24b9e9c047`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/20e24b9e9c047) -
  [ux] Migrating `BlockCard` to use `@compiled/react` instead of `@emotion/react`

### Patch Changes

- [#105725](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105725)
  [`48cd87aaa29fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48cd87aaa29fc) -
  Remove unused AI loading icon
- Updated dependencies

## 34.5.2

### Patch Changes

- [#104833](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104833)
  [`0b0aae2a7e26e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0b0aae2a7e26e) -
  [ux] Migrate block card unresolved view icons

## 34.5.1

### Patch Changes

- [#103879](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103879)
  [`240f31e69928a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/240f31e69928a) -
  [ux] Update size and color props of block card icons

## 34.5.0

### Minor Changes

- [#99391](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99391)
  [`0ef7aea2187eb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0ef7aea2187eb) -
  [ux] Allow shift key to be considered a special key to allow Chromium-based browsers behave
  natively when users click on smart links while holding the shift key.

## 34.4.0

### Minor Changes

- [#101678](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101678)
  [`b92bb44488ce7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b92bb44488ce7) -
  [ux] Migrating smart-card `RelatedLinksModal` and `FlexibleCard/TitleBlock` to use
  `@compiled/react` instead of `@emotion/react`

### Patch Changes

- [#103129](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103129)
  [`32b48493c0387`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32b48493c0387) -
  [ux] Update lazy loaded icons for block cards

## 34.3.0

### Minor Changes

- [#103331](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103331)
  [`a05153325ac07`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a05153325ac07) -
  Remove unnecessary compiled JSX from related links

## 34.2.2

### Patch Changes

- [#102176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102176)
  [`efb0c67fbb1f6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/efb0c67fbb1f6) -
  [ux] Update inline card lazy icons
- Updated dependencies

## 34.2.1

### Patch Changes

- Updated dependencies

## 34.2.0

### Minor Changes

- [#101288](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101288)
  [`f3f4156a61226`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f3f4156a61226) -
  migrate emotion to compiled in smart card EmbedModal component

## 34.1.1

### Patch Changes

- [#102242](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102242)
  [`2e082c5162f9a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2e082c5162f9a) -
  Migrate FlexibleCard/common components to compiled

## 34.1.0

### Minor Changes

- [#102113](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102113)
  [`73750905491ce`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73750905491ce) -
  [ux] Migrate FlexibleCard actions to use compiled

## 34.0.1

### Patch Changes

- Updated dependencies

## 34.0.0

### Major Changes

- [#99301](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99301)
  [`a537e69b1a3ce`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a537e69b1a3ce) -
  [ux] Migration from @emotion/react to @compiled/react for styling.

## 33.4.0

### Minor Changes

- [#99264](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99264)
  [`a5f4221df30a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a5f4221df30a0) -
  Introduce role, label and titleId props to the Hover Card component

## 33.3.0

### Minor Changes

- [#99194](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99194)
  [`b41887bf73e9a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b41887bf73e9a) -
  Remove unused analytics code

## 33.2.0

### Minor Changes

- [#99014](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99014)
  [`7364c61b521a2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7364c61b521a2) -
  Clean up FF platform-smart-card-migrate-embed-modal-analytics

## 33.1.0

### Minor Changes

- [#98407](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98407)
  [`1fcb5e982a41c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1fcb5e982a41c) -
  [ux] Remove showAuthTooltip from smart-card

### Patch Changes

- Updated dependencies

## 33.0.0

### Major Changes

- [#98245](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98245)
  [`82ebe932fc86a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/82ebe932fc86a) -
  Removing the deprecated exports `ResolveResponse`, `Provider`, `SmartCardContext`,
  `ProviderProps`, `CardType`, CardAdf, `InlineCardAdf`, `BlockCardAdf`, `EmbedCardAdf`,
  `DatasourceAdf`, `DatasourceAdfView`, `Client`, `Context`, `CardContext`, and `APIError` from
  smart-card package

## 32.8.3

### Patch Changes

- [#98252](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98252)
  [`8e131e2c56631`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e131e2c56631) -
  Remove unused code

## 32.8.2

### Patch Changes

- [#182128](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/182128)
  [`15424ce7c9940`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15424ce7c9940) -
  Internal changes to typography.

## 32.8.1

### Patch Changes

- Updated dependencies

## 32.8.0

### Minor Changes

- [`87170893b911d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/87170893b911d) -
  Clean up platform-smart-card-view-related-urls-action feature gate

## 32.7.12

### Patch Changes

- Updated dependencies

## 32.7.11

### Patch Changes

- [#179934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179934)
  [`be121b1cf4f54`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be121b1cf4f54) -
  Internal changes to typography font family style definitions.

## 32.7.10

### Patch Changes

- [#177496](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177496)
  [`1ca26bb289278`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1ca26bb289278) -
  [ux] Deprecate showAuthToolTip

## 32.7.9

### Patch Changes

- [#171388](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171388)
  [`87d9dab6e4f6d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/87d9dab6e4f6d) -
  Add definitionId and resourceType to SmartLinkAnalyticsContext and migrate EmbedModal analytics

## 32.7.8

### Patch Changes

- [#178101](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178101)
  [`cdea830cdccf2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cdea830cdccf2) -
  FF clean up platform_migrate-some-ui-events-smart-card

## 32.7.7

### Patch Changes

- [#178053](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178053)
  [`cb318c8c28c26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb318c8c28c26) -
  Internal changes to typography.

## 32.7.6

### Patch Changes

- [#177262](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177262)
  [`a37a3cccb88c6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a37a3cccb88c6) -
  Update summarize feature to receive output on user's preferred language

## 32.7.5

### Patch Changes

- Updated dependencies

## 32.7.4

### Patch Changes

- [#177281](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177281)
  [`b091c748c9873`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b091c748c9873) -
  Rename block card component/files after legacy block card cleanup

## 32.7.3

### Patch Changes

- [#170382](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170382)
  [`7f76b5be1e203`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7f76b5be1e203) -
  Migrate UI events outside EmbedModal
- [#176427](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176427)
  [`f4a255aa30b2b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f4a255aa30b2b) -
  Migrated smart-card proxied exports (linking-common, link-provider, json-ld-types) to import from
  modules directly

## 32.7.2

### Patch Changes

- [#176855](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176855)
  [`ae3071a0a7c16`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae3071a0a7c16) -
  Remove legacy block card code

## 32.7.1

### Patch Changes

- [`6b8061fe8600e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b8061fe8600e) -
  Refactoring invoke client actions and analytics

## 32.7.0

### Minor Changes

- [#175432](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175432)
  [`ae52ae7c25a20`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae52ae7c25a20) -
  Migrate to new icons behind feature flag.

### Patch Changes

- Updated dependencies

## 32.6.0

### Minor Changes

- [#174435](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174435)
  [`fc8332240eec9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fc8332240eec9) -
  Migration of some UI analytics
- [#174257](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174257)
  [`d2af0045121e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d2af0045121e9) -
  Clean up smart-card-remove-block-card-from-embed and update embed card resolving view testId

### Patch Changes

- [#175610](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175610)
  [`cd659ec54a158`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cd659ec54a158) -
  Remove FF platform_smart-card-migrate-operational-analytics
- Updated dependencies

## 32.5.1

### Patch Changes

- [#171430](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171430)
  [`d100d121a8a38`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d100d121a8a38) -
  [ux] Update editor's links to use design system's standards

## 32.5.0

### Minor Changes

- [#168911](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168911)
  [`bc902797bc22b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc902797bc22b) -
  Migrate operational analytics event

### Patch Changes

- [#171994](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171994)
  [`be58e4bb2e387`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be58e4bb2e387) -
  Migrating usages of UNSAFE types and entrypoints that have been renamed in `@atlaskit/icon` and
  `@atlaskit/icon-lab`.
- Updated dependencies

## 32.4.0

### Minor Changes

- [#170865](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170865)
  [`774efa325781c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/774efa325781c) -
  [ux] Removes the legacy block card views from the embed card for the resolving and fallback states

### Patch Changes

- Updated dependencies

## 32.3.0

### Minor Changes

- [#171274](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171274)
  [`3088957fbbf43`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3088957fbbf43) -
  Clean up smart-card-use-refactored-usesmartlinkactions feature gate

## 32.2.2

### Patch Changes

- Updated dependencies

## 32.2.1

### Patch Changes

- [#167504](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167504)
  [`83a2ce1f5117e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/83a2ce1f5117e) -
  Replaced deprecated typography styles with new components and tokens.
- Updated dependencies

## 32.2.0

### Minor Changes

- [#168570](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168570)
  [`cd8f5fa3d2b57`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cd8f5fa3d2b57) -
  [ux] EDM-11342 Cleanup of AI summary agent FF

## 32.1.1

### Patch Changes

- [#170976](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170976)
  [`dd792fd8a84f0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dd792fd8a84f0) -
  Fix analytics naming for smartLinkIframe focused

## 32.1.0

### Minor Changes

- [#170211](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170211)
  [`c2506e15d813c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c2506e15d813c) -
  Smart card to always show lozenge if `atlassian:state` exists, regardless of json ld type

### Patch Changes

- Updated dependencies

## 32.0.0

### Major Changes

- [#169454](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169454)
  [`c4bdbc7fc7e2e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c4bdbc7fc7e2e) -
  EDM-10924 Remove deprecated client entrypoint from smart-card

### Minor Changes

- [#169491](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169491)
  [`b0b713c370025`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b0b713c370025) -
  Refactor useSmartLinkActions hook to remove dependency on extractBlockProps

## 31.0.3

### Patch Changes

- [#169708](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169708)
  [`17cabe50b6e6b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/17cabe50b6e6b) -
  Remove FF platform_smart-card-migrate-screen-analytics
- Updated dependencies

## 31.0.2

### Patch Changes

- Updated dependencies

## 31.0.1

### Patch Changes

- [#168956](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168956)
  [`311ab96847a83`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/311ab96847a83) -
  Remove related link urls experiment
- Updated dependencies

## 31.0.0

### Major Changes

- [#168886](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168886)
  [`1b7dbf4237106`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1b7dbf4237106) -
  Remove deprecated prop `useLegacyBlockCard`

### Patch Changes

- [#167375](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167375)
  [`ce85e442a7d6e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce85e442a7d6e) -
  [ux] Use atlaskit primitives for typography

## 30.4.2

### Patch Changes

- Updated dependencies

## 30.4.1

### Patch Changes

- [#168176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168176)
  [`49d838b4eb2ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49d838b4eb2ab) -
  Remove FF smart-card-migrate-track-analytics

## 30.4.0

### Minor Changes

- [#168765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168765)
  [`12c1df09ceb6b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/12c1df09ceb6b) -
  [ux] Update action button text for automtion and related link actions

## 30.3.4

### Patch Changes

- Updated dependencies

## 30.3.3

### Patch Changes

- [#167023](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167023)
  [`b3d0e115a562a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b3d0e115a562a) -
  Migrate screen analytics
- [#167132](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167132)
  [`a43e7708c667f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a43e7708c667f) -
  [ux] Migrate HTML heading tags to Heading AtlasKit component
- Updated dependencies

## 30.3.2

### Patch Changes

- Updated dependencies

## 30.3.1

### Patch Changes

- [#166125](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166125)
  [`83c6d7ca56278`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/83c6d7ca56278) -
  Typography uplift for Linking packages.
- [#166787](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166787)
  [`e6cb2efbffc55`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e6cb2efbffc55) -
  Remove FF smart-card-migrate-smartLinkIframe-analytics
- Updated dependencies

## 30.3.0

### Minor Changes

- [#165224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165224)
  [`4b595d55453c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4b595d55453c9) -
  [ux] Enable new icons behind a feature flag.

### Patch Changes

- Updated dependencies

## 30.2.7

### Patch Changes

- Updated dependencies

## 30.2.6

### Patch Changes

- [#165246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165246)
  [`44736d02ef327`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/44736d02ef327) -
  Migrate track events to analytics.spec.yaml

## 30.2.5

### Patch Changes

- [#164921](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164921)
  [`e8067159036a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e8067159036a3) -
  Fix smartLinkIframe location attribute not being included when fired
- Updated dependencies

## 30.2.4

### Patch Changes

- [#161848](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161848)
  [`b3284704393ce`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b3284704393ce) -
  Migrate analytics for smartlinkiframe

## 30.2.3

### Patch Changes

- [#163278](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163278)
  [`fbaa7de32c0b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fbaa7de32c0b2) -
  Update FlexibleCard block prop children types

## 30.2.2

### Patch Changes

- [#162750](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162750)
  [`37259b34967fa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/37259b34967fa) -
  Updated metadata structure for Jira plans smart links block view

## 30.2.1

### Patch Changes

- [#161372](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161372)
  [`78671d9d71d26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/78671d9d71d26) -
  Add aria-lable to smart link anchor

## 30.2.0

### Minor Changes

- [#159791](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159791)
  [`ce28bda7a3e2a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce28bda7a3e2a) -
  Removing deprecated `data` and `importer` prop from @atlaskit/smart-card

## 30.1.9

### Patch Changes

- [#156157](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156157)
  [`67bdb3a72c8bb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/67bdb3a72c8bb) -
  Fix hover card accessibility violation

## 30.1.8

### Patch Changes

- [#158485](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158485)
  [`f6d0a7ac31c3e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f6d0a7ac31c3e) -
  Add generic aria-label to lazy-render-placeholder

## 30.1.7

### Patch Changes

- Updated dependencies

## 30.1.6

### Patch Changes

- [#157758](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157758)
  [`27217ca737a9c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/27217ca737a9c) -
  Internal clean-up following eslint config change
- Updated dependencies

## 30.1.5

### Patch Changes

- [#156360](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156360)
  [`4432a076582e7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4432a076582e7) -
  Enable import sorting

## 30.1.4

### Patch Changes

- [#156396](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156396)
  [`8b816b3252f01`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b816b3252f01) -
  Import sorting for view directory
- [#156024](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156024)
  [`ad336371f8f82`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ad336371f8f82) -
  Add new eslint rule to prevent unused vars
- [#155386](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155386)
  [`c32e746deaa13`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c32e746deaa13) -
  Import order sorting for extractors
- [#155647](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155647)
  [`d7a01645cdf96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d7a01645cdf96) -
  Import sorting for state and utils directory

## 30.1.3

### Patch Changes

- Updated dependencies

## 30.1.2

### Patch Changes

- [#153024](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153024)
  [`f2ca7201459b1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f2ca7201459b1) -
  Fix tests where id targeting need to be updated
- Updated dependencies

## 30.1.1

### Patch Changes

- Updated dependencies

## 30.1.0

### Minor Changes

- [#150792](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150792)
  [`adafd883e4167`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/adafd883e4167) -
  [ux] Icon size override fix for new icons behind feature
  flag(https://product-fabric.atlassian.net/browse/DSP-19716)

## 30.0.1

### Patch Changes

- Updated dependencies

## 30.0.0

### Major Changes

- [#151143](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151143)
  [`b6e7b30e12eb7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6e7b30e12eb7) -
  Remove onAuthorise, hidePreviewButton, and hideHoverCardPreviewButton from smart-card export
- [#151143](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151143)
  [`b6e7b30e12eb7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6e7b30e12eb7) -
  Remove ActionName.ViewAction from public API

## 29.4.0

### Minor Changes

- [#151001](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151001)
  [`a08a91f358eaf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a08a91f358eaf) -
  Enable new icons behind a feature flag.

## 29.3.0

### Minor Changes

- [#150690](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150690)
  [`dc28b053e40da`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dc28b053e40da) -
  [ux] Enable new icons behind a feature flag.

## 29.2.0

### Minor Changes

- [#150309](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150309)
  [`e59aea25f64b1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e59aea25f64b1) -
  EDM-10845 Use new AI smartlink summary service

### Patch Changes

- Updated dependencies

## 29.1.1

### Patch Changes

- [#150558](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150558)
  [`da0a817f6174e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da0a817f6174e) -
  Removing unused code logic

## 29.1.0

### Minor Changes

- [#149644](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149644)
  [`5a157fb05e298`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5a157fb05e298) -
  [ux] Enable new icons behind a feature flag.
- [#148475](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148475)
  [`09e912b75c96d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/09e912b75c96d) -
  [ux] Enable new icons behind a feature flag.
- [#148475](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148475)
  [`8a89b1fabdecc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8a89b1fabdecc) -
  [ux] Enable new icons behind a feature flag.

## 29.0.3

### Patch Changes

- Updated dependencies

## 29.0.2

### Patch Changes

- [#147818](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147818)
  [`56e97352c27dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56e97352c27dc) -
  Send smart-link-rendered UFO event only half of the time

## 29.0.1

### Patch Changes

- [#146547](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146547)
  [`b0acda68f75b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b0acda68f75b2) -
  Update CardProps type for documentation

## 29.0.0

### Major Changes

- [#147220](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147220)
  [`07a9416026f88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/07a9416026f88) -
  Remove isFrameVisible from smart card public export
- [#147220](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147220)
  [`07a9416026f88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/07a9416026f88) -
  Remove showActions and showServerActions from smart-card
- [#147220](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147220)
  [`07a9416026f88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/07a9416026f88) -
  Remove useSmartLinkAnalytics from publicly exported API and remove analyticsEvents from Card

### Minor Changes

- [#147259](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147259)
  [`33c2291672ccf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/33c2291672ccf) -
  Enable new icons behind a feature flag.

## 28.4.0

### Minor Changes

- [#147041](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147041)
  [`d0989d8277f3f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0989d8277f3f) -
  Clean up inline icon size FF

## 28.3.1

### Patch Changes

- Updated dependencies

## 28.3.0

### Minor Changes

- [#129695](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129695)
  [`0b33b1a47217a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0b33b1a47217a) -
  [ux] Added truncateInline prop to allow for limiting inline cards to one line with truncation.

## 28.2.1

### Patch Changes

- [#144103](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144103)
  [`13f839001af02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/13f839001af02) -
  revert FG platform-hover-card-aria-expanded-a11y-fix
- [#144103](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144103)
  [`13f839001af02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/13f839001af02) -
  reverting FG as it increases violation
- [#144103](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144103)
  [`13f839001af02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/13f839001af02) -
  clean up FG platform-hover-card-aria-expanded-a11y-fix
- [#144103](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144103)
  [`13f839001af02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/13f839001af02) -
  revert FG

## 28.2.0

### Minor Changes

- [#145026](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145026)
  [`98399b2cfafdc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/98399b2cfafdc) -
  Remove references to showActions and showServerActions

### Patch Changes

- [#144894](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144894)
  [`c70fcb7df4d14`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c70fcb7df4d14) -
  Update AI summary errors to account for all messages sent by ConvoAI when streaming summary
  content

## 28.1.7

### Patch Changes

- [#142271](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142271)
  [`b6147e8a87a2d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6147e8a87a2d) -
  Add try/catch around localStorage usages

## 28.1.6

### Patch Changes

- [#141841](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141841)
  [`929e38c3f9676`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/929e38c3f9676) -
  [ux] adds title extraction to hovercard content, minor adjustments to search-ai's sources inline
  smart card

## 28.1.5

### Patch Changes

- [#141715](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141715)
  [`d2037bfc8439b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d2037bfc8439b) -
  aria allowed attr

## 28.1.4

### Patch Changes

- [`d716377afe79d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d716377afe79d) -
  deprecating hidePreviewButton and hideHoverCardPreviewButton in hover card

## 28.1.3

### Patch Changes

- [#136861](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136861)
  [`d640bacacaa13`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d640bacacaa13) -
  bumped react-magnetic-di to 3.1.4

## 28.1.2

### Patch Changes

- [#140089](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140089)
  [`5377b7d8df2f4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5377b7d8df2f4) -
  Hover card redesign file rename

## 28.1.1

### Patch Changes

- [#139817](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139817)
  [`5c1428bee9fb8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c1428bee9fb8) -
  Removing code references of smart card action icon redesign FF

## 28.1.0

### Minor Changes

- [#139290](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139290)
  [`cd190eb743523`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cd190eb743523) -
  Remove FF Automation Action

### Patch Changes

- Updated dependencies

## 28.0.1

### Patch Changes

- [#138717](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138717)
  [`c435b6d52ac26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c435b6d52ac26) -
  Removing aria-label for decorative images to fix a11y violations

## 28.0.0

### Major Changes

- [#138322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138322)
  [`578855218c959`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/578855218c959) - ####
  What

  Linking Platform are updating block smart cards to use flexible UI internally by default, and
  deprecating the `enableFlexibleBlockCard` provider feature flag.

  When upgrading you'll see some visual and minor content changes to the block cards where the
  legacy block card was being used.

  #### Why

  A majority of adopters using block smart cards are already using flexible UI by using the
  `enableFlexibleBlockCard` feature flag within `SmartCardProvider`. There are very few use cases
  where using the legacy block card is still required and our goal is to completely remove the
  legacy block card.

  #### How to upgrade

  Upgrade the smart-card dependency to the latest major version. If breaking changes are introduced,
  there is a `useLegacyBlockCard` prop to allow existing usages of the standalone block card to
  persist the legacy version. Linking Platform discourage the use of the prop, please reach out to
  #help-linking-platform for further help if its use is required.

## 27.21.0

### Minor Changes

- [#137752](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137752)
  [`4f651813d3319`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f651813d3319) -
  Added resolvingPlaceholder prop to allow for truncation of titles when smart cards are resolving

## 27.20.2

### Patch Changes

- Updated dependencies

## 27.20.1

### Patch Changes

- [#136464](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136464)
  [`6a5b8c86b4c6c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a5b8c86b4c6c) -
  fixing a11y violations with smart-card icon alt text and EmbedCard title

## 27.20.0

### Minor Changes

- [#136850](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136850)
  [`aa33716afac49`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aa33716afac49) -
  [ux] Remove hover card redesign feature flag

## 27.19.1

### Patch Changes

- [`6993bb3b59334`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6993bb3b59334) -
  Added check if entrypoint wrapper is available then pass it to the the wrapper prop of
  action-group-item

## 27.19.0

### Minor Changes

- [#134316](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134316)
  [`921e345ee41da`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/921e345ee41da) -
  [ux] Remove hover card AI Summary feature flag

## 27.18.0

### Minor Changes

- [#133311](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133311)
  [`d0dfe717c6cc3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0dfe717c6cc3) -
  Added removeTextHighlightingFromTitle prop to allow for removal of text fragment from the title
  ofan inline smart card

### Patch Changes

- [#133829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133829)
  [`25a2501a70195`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25a2501a70195) -
  Cleaning up platform.linking-platform.smart-card.fix-embed-card-blurring FF
- Updated dependencies

## 27.17.0

### Minor Changes

- [`25c7d3c7d5354`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25c7d3c7d5354) -
  Remove the platform.linking-platform.extractor.improve-bitbucket-file-links feature flag

### Patch Changes

- Updated dependencies

## 27.16.3

### Patch Changes

- [#132637](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132637)
  [`6f006eb423da7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6f006eb423da7) -
  [ux] cleaning up link icon standardisation feature flag

## 27.16.2

### Patch Changes

- [#130413](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130413)
  [`1a796c4acf4e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1a796c4acf4e9) -
  Internal update to icons after dependency bump
- Updated dependencies

## 27.16.1

### Patch Changes

- Updated dependencies

## 27.16.0

### Minor Changes

- [#129529](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129529)
  [`a7b1b7fe14871`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a7b1b7fe14871) -
  export ExpandedFrame from the package

## 27.15.0

### Minor Changes

- [#129411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129411)
  [`c9cd233ada48c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c9cd233ada48c) -
  EDM-10579 Fix smart-card SSR loading shimmer

### Patch Changes

- Updated dependencies

## 27.14.0

### Minor Changes

- [#127511](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127511)
  [`db30e29344013`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db30e29344013) -
  Widening range of `react` and `react-dom` peer dependencies from `^16.8.0 || ^17.0.0 || ~18.2.0`
  to the wider range of ``^16.8.0 || ^17.0.0 || ^18.0.0` (where applicable).

  This change has been done to enable usage of `react@18.3` as well as to have a consistent peer
  dependency range for `react` and `react-dom` for `/platform` packages.

### Patch Changes

- Updated dependencies

## 27.13.3

### Patch Changes

- Updated dependencies

## 27.13.2

### Patch Changes

- Updated dependencies

## 27.13.1

### Patch Changes

- [#127454](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127454)
  [`e869f31dbe200`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e869f31dbe200) -
  [ux] Migrates away from legacy icons behind a feature flag.
- Updated dependencies

## 27.13.0

### Minor Changes

- [#127156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127156)
  [`4795e7d3ea7c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4795e7d3ea7c1) -
  [ux] Increase inline smart-card icon size

### Patch Changes

- Updated dependencies

## 27.12.3

### Patch Changes

- [#127197](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127197)
  [`b5304a0c2ce56`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b5304a0c2ce56) -
  Fix recent links heading case
- Updated dependencies

## 27.12.2

### Patch Changes

- [#125862](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125862)
  [`6c72c192b5df6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6c72c192b5df6) -
  Small change to improve testability of smart card in editor. No production code changes.
- Updated dependencies

## 27.12.1

### Patch Changes

- [#126553](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126553)
  [`a8d7e60d3b69d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a8d7e60d3b69d) -
  Updated internals following bump of @atlaskit/icon bump
- Updated dependencies

## 27.12.0

### Minor Changes

- [#125731](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125731)
  [`25f65295f4775`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25f65295f4775) -
  Add React 18 to peer dependencies

### Patch Changes

- Updated dependencies

## 27.11.1

### Patch Changes

- [#123925](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123925)
  [`d6234c59408c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d6234c59408c8) -
  Internal change to typography component APIs resulting in very minor letter spacing changes.

## 27.11.0

### Minor Changes

- [#117215](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117215)
  [`3f2423168897d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f2423168897d) -
  [ux] Updated components to use new iconography behind a feature flag

### Patch Changes

- [#123762](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123762)
  [`7dadca256c8a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7dadca256c8a3) -
  Change related links AGS query and add sorting

## 27.10.2

### Patch Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`6d777ac1c05f0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d777ac1c05f0) -
  Add analytics to related links
- Updated dependencies

## 27.10.1

### Patch Changes

- [#123301](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123301)
  [`cfa744ea08648`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cfa744ea08648) -
  Prevent click event from propagate from action modal

## 27.10.0

### Minor Changes

- [#122208](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122208)
  [`976382f1717a1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/976382f1717a1) -
  EDM-9894: implement functionality for related links modal to render correct views

## 27.9.5

### Patch Changes

- [#121107](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121107)
  [`29baf02f8e090`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/29baf02f8e090) -
  [ux] Remove FF platform.linking-platform.smart-card.fix-embed-preview-url-query-params
- Updated dependencies

## 27.9.4

### Patch Changes

- [#119173](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119173)
  [`c63a434cb60e2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c63a434cb60e2) -
  [ux] Remove FF platform.linking-platform.smart-card.enable-embed-card-header-tooltip_g9saw

## 27.9.3

### Patch Changes

- Updated dependencies

## 27.9.2

### Patch Changes

- [#118129](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118129)
  [`7f0398113bc08`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7f0398113bc08) -
  Remove React.FC types to align with @typescript-eslint/ban-types for React 18

## 27.9.1

### Patch Changes

- [#117751](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117751)
  [`b3f950d2332ed`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b3f950d2332ed) -
  EDM-10151 Fix embed overflow when embed blur fix enabled
- Updated dependencies

## 27.9.0

### Minor Changes

- [#117451](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117451)
  [`0ecc0082a92e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0ecc0082a92e6) -
  Add hover card configs prop, with an option to control fade in delay

## 27.8.4

### Patch Changes

- [#117063](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117063)
  [`5b862e8b58b77`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b862e8b58b77) -
  Fix AI summary icon partly showing blue colour when redesign feature flag is enabled

## 27.8.3

### Patch Changes

- [#116378](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116378)
  [`dce1ecf69d29c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dce1ecf69d29c) -
  EDM-9894: update related links modal props from url to ARI
- Updated dependencies

## 27.8.2

### Patch Changes

- [#116025](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116025)
  [`a0290e046a16d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a0290e046a16d) -
  Bundle embed unresolved view images with smart-card
- [#116341](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116341)
  [`5f12809f43d24`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5f12809f43d24) -
  Remove feature flag to disable content editable on embeded card

## 27.8.1

### Patch Changes

- Updated dependencies

## 27.8.0

### Minor Changes

- [#112648](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112648)
  [`14d0401d877b7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14d0401d877b7) -
  Allows flex-ui footer to render regardless of card resolving the url

## 27.7.3

### Patch Changes

- Updated dependencies

## 27.7.2

### Patch Changes

- [#114764](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114764)
  [`ae20dac6e31c4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae20dac6e31c4) -
  Bump packages to use react-beautiful-dnd@12.2.0

## 27.7.1

### Patch Changes

- [#114683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114683)
  [`ff0815316ab38`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ff0815316ab38) -
  Removes usage of custom theme button in places where its API is not being used and the default
  button is able to be used instead. This should give a slight performance (runtime) improvement.

## 27.7.0

### Minor Changes

- [#113897](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113897)
  [`8314fc2cfc713`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8314fc2cfc713) -
  [ux] EDM-9697 Use new icon order for all smartlink object types

### Patch Changes

- Updated dependencies

## 27.6.5

### Patch Changes

- Updated dependencies

## 27.6.4

### Patch Changes

- [#112182](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112182)
  [`474de215aa66e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/474de215aa66e) -
  Moving fix for using select all shortcut inside a database or other embed card into the card
  itself to fix selection issues with embed card.
- Updated dependencies

## 27.6.3

### Patch Changes

- Updated dependencies

## 27.6.2

### Patch Changes

- [#112295](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112295)
  [`e8037887d2086`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e8037887d2086) -
  Migration of Box button primitives to the Pressable primitive.
- Updated dependencies

## 27.6.1

### Patch Changes

- [#102669](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102669)
  [`8530f56308283`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8530f56308283) -
  Refactor useAISummary hook
- Updated dependencies

## 27.6.0

### Minor Changes

- [#109796](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109796)
  [`c9e8631e9b24f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c9e8631e9b24f) -
  EDM-10129: add functionality to View Related Links Action to open Related Links Modal

### Patch Changes

- Updated dependencies

## 27.5.4

### Patch Changes

- [#108244](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108244)
  [`400b3c1c97aab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/400b3c1c97aab) -
  Add loading view for related links modal
- Updated dependencies

## 27.5.3

### Patch Changes

- Updated dependencies

## 27.5.2

### Patch Changes

- [#104892](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104892)
  [`58eee9b7de5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/58eee9b7de5a) -
  Use pascal case for X-Product

## 27.5.1

### Patch Changes

- [#105138](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105138)
  [`ecf1728ade7d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ecf1728ade7d) -
  Update focus state on related modal
- [#107029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107029)
  [`e837166391e1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e837166391e1) -
  Automation action analytics

## 27.5.0

### Minor Changes

- [#106790](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106790)
  [`fe0b21796ab6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fe0b21796ab6) -
  EDM-9715: remove platform.linking-platform.smart-card.enable-theme-state-url FF

### Patch Changes

- Updated dependencies

## 27.4.4

### Patch Changes

- [#107280](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107280)
  [`f2b35f604fd9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f2b35f604fd9) -
  Added unavailable view for related links modal

## 27.4.3

### Patch Changes

- [#102927](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102927)
  [`f4ea3612f795`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f4ea3612f795) -
  created errored view for related-links-modal component in smart cards
- [#104485](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104485)
  [`7d88a35c15dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7d88a35c15dd) -
  Add a custom hook to make call to AGS to get incoming outgoing aris using
  content-referenced-entity relationship

## 27.4.2

### Patch Changes

- [#105240](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105240)
  [`d54017d7086f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d54017d7086f) -
  EDM-9896: separate useResponse hook from useResolveHook.

## 27.4.1

### Patch Changes

- [#105414](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105414)
  [`23d96f7c2ad9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/23d96f7c2ad9) -
  Remove product and resourceType logic from the FE.

## 27.4.0

### Minor Changes

- [#104944](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104944)
  [`2254e1b73d47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2254e1b73d47) -
  [ux] Error message for failed automation rule invocation.

## 27.3.0

### Minor Changes

- [#105107](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105107)
  [`7f17454f0c3e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7f17454f0c3e) -
  Remove FF for AI Summaries base url
- [#104259](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104259)
  [`25205c2df930`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25205c2df930) -
  Added option to hide badge icon for Provider element

## 27.2.3

### Patch Changes

- [#104876](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104876)
  [`f304cbc28b35`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f304cbc28b35) -
  Transition the automation modal to use the new smart card modal hook

## 27.2.2

### Patch Changes

- [#103697](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103697)
  [`9b1bedee923a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9b1bedee923a) -
  [ux] Added fixed width and min height to related links modal

## 27.2.1

### Patch Changes

- [#103165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103165)
  [`ea89f19613e2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ea89f19613e2) -
  Create modal context to fix issue where action modal triggered from hover card disappears when
  hover card disappears

## 27.2.0

### Minor Changes

- [#104135](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104135)
  [`c78fc8b1e424`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c78fc8b1e424) -
  [ux] FF clean up for ActionOptions disabled within Jira

### Patch Changes

- [#103703](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103703)
  [`84a7f7c6ea21`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/84a7f7c6ea21) -
  EDM-9887: add resolved view for related-links-modal which renders items in a list for incoming and
  outgoing links

## 27.1.0

### Minor Changes

- [#103506](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103506)
  [`651f63e757d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/651f63e757d1) -
  Converted to the public api for manual triggers in the automation action.

## 27.0.0

### Major Changes

- [#102675](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102675)
  [`5a358ae041de`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5a358ae041de) -
  Removing @atlaskit/in-product-testing and its usages. Entry point removals require a major bump.

## 26.73.0

### Minor Changes

- [#102031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102031)
  [`2707b0f7ae9b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2707b0f7ae9b) -
  [ux] Add view related links action

### Patch Changes

- [#102663](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102663)
  [`36e468e4deb2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/36e468e4deb2) -
  Handling adding theme query params to urls with hash

## 26.72.0

### Minor Changes

- [#103201](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103201)
  [`7cb62c61f30e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7cb62c61f30e) -
  [ux] Added a new `icon` prop to override the icon rendered in the smart card TitleBlock component.

## 26.71.0

### Minor Changes

- [#102381](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102381)
  [`52f7f4ff7d29`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52f7f4ff7d29) -
  Convert ProductType to expected x-product header for AI Mate
- [#102337](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102337)
  [`cf716582b7d5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cf716582b7d5) -
  Hide action block action tooltips while action block is in a loading state

## 26.70.0

### Minor Changes

- [#100392](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100392)
  [`7c506dd93df5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7c506dd93df5) -
  [ux] Initial implementation of the Automation action in smart links

## 26.69.1

### Patch Changes

- [#101914](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101914)
  [`d43b23ecd5e3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d43b23ecd5e3) -
  Updating inline resolving view to not have invalid html structure
- [#101941](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101941)
  [`2d2d3941c769`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2d2d3941c769) -
  EDM-9966: create related-links-modal component in smart cards
- Updated dependencies

## 26.69.0

### Minor Changes

- [#101702](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101702)
  [`2d087cf38dab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2d087cf38dab) -
  Fixes issue with the tooltip on the copy summary action

### Patch Changes

- [#101752](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101752)
  [`ce0a0cf5380a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce0a0cf5380a) -
  Finalise hover card redesign localisation

## 26.68.0

### Minor Changes

- [#100572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100572)
  [`f7db86ab4de9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f7db86ab4de9) -
  [ux] Remove footer AI icon tooltip and realign AI information quality tooltip

### Patch Changes

- [#99219](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99219)
  [`3df318ff4439`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3df318ff4439) -
  Hover preview: Move resolved view redesign into its own separate component

## 26.67.0

### Minor Changes

- [#100076](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100076)
  [`bf4a097d8971`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bf4a097d8971) -
  Add error callback to follow server action

### Patch Changes

- [#100061](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100061)
  [`e9808a59c4a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e9808a59c4a0) -
  Add error message for content exceeds length when summarizing a smart link
- Updated dependencies

## 26.66.0

### Minor Changes

- [#99093](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99093)
  [`8e779e5c048b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e779e5c048b) -
  [ux] Update PreviewAction and FollowAction to use new icons under FF

## 26.65.0

### Minor Changes

- [#98998](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98998)
  [`935587894f94`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/935587894f94) -
  Trim snippet content on extractSummary. `extractSummary` will now return undefined if the type is
  incorrect.

## 26.64.0

### Minor Changes

- [#98584](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98584)
  [`da59d9847b3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da59d9847b3b) -
  [ux] Add AI Summary footer flex block

## 26.63.1

### Patch Changes

- [#98606](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98606)
  [`11fe8e219753`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/11fe8e219753) -
  Hover preview redesign: Update sizing and gap
- [#98541](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98541)
  [`8393ed89f5cf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8393ed89f5cf) -
  EDM-9790 Add isSlaError event attribute
- Updated dependencies

## 26.63.0

### Minor Changes

- [#95197](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95197)
  [`9f465475d148`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f465475d148) -
  Adding support for the custom baseURL to the AI Summary Service

## 26.62.1

### Patch Changes

- [#98616](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98616)
  [`0d489a075749`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0d489a075749) -
  [ux] Update PreviewAction button to reuse media-service actual-size icon
- Updated dependencies

## 26.62.0

### Minor Changes

- [#97986](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97986)
  [`add59fc2532d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/add59fc2532d) -
  [ux] AI summary button to change to copy summary button when summary generation is complete

### Patch Changes

- [#98122](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98122)
  [`97965a03cc96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/97965a03cc96) -
  Hover preview redesign: Update action icon size

## 26.61.0

### Minor Changes

- [#97142](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97142)
  [`a2a8c037302c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a2a8c037302c) -
  EDM-9697 Fix embeds to use icon supplied by prioritiseIcon under FF

### Patch Changes

- [#97654](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97654)
  [`98a9f3d7124f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/98a9f3d7124f) -
  Hover preview redesign: Update action icon color
- [#97682](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97682)
  [`6c631fd32f18`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6c631fd32f18) -
  AI summary: Update word-break behavior for the summary content
- Updated dependencies

## 26.60.0

### Minor Changes

- [#96008](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96008)
  [`a0eb959e967c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a0eb959e967c) -
  [ux] Adds CollaboratorGroup to Trello Flex Block and Hover Previews

### Patch Changes

- [#95271](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95271)
  [`d22ff5392d9d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d22ff5392d9d) -
  [ux] removing 'overflow: hidden' to fix blurry embed links
- [#94424](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94424)
  [`236fe37d0c71`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/236fe37d0c71) -
  ActionBlock: Add error message
- [#94724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94724)
  [`2c06423cc1aa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c06423cc1aa) -
  Permanently fixes incorrect cleanup of ref for intersection observer, no longer requires ff
  platform.linking-platform.smart-card.fix-intersection-observer
- Updated dependencies

## 26.59.1

### Patch Changes

- Updated dependencies

## 26.59.0

### Minor Changes

- [#95278](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95278)
  [`ee9b5712d03a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee9b5712d03a) -
  [ux] EDM-9697 Standardise linking icons across view types

### Patch Changes

- Updated dependencies

## 26.58.1

### Patch Changes

- [#95182](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95182)
  [`3d3dd335b8e8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d3dd335b8e8) -
  The internal composition of this component has changed. There is no expected change in behavior.

## 26.58.0

### Minor Changes

- [#94308](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94308)
  [`a76386ed89a1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a76386ed89a1) -
  Add the showFooterMetadata and showErrorIndicator props to AISummaryBlock

## 26.57.4

### Patch Changes

- [#93295](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93295)
  [`b27eaeee5884`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b27eaeee5884) -
  [ux] Sort ActionBlock actions with AISummary
- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component
- Updated dependencies

## 26.57.3

### Patch Changes

- [#93402](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93402)
  [`a76cfc6ce93f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a76cfc6ce93f) -
  Hover preview redesign: Remove second metadata block

## 26.57.2

### Patch Changes

- [#92944](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92944)
  [`1d66db78c1c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1d66db78c1c9) -
  Refactor hover card metadata function
- Updated dependencies

## 26.57.1

### Patch Changes

- [#92926](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92926)
  [`9bc2cc714add`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9bc2cc714add) -
  [ux] Hide ActionBlock Tooltip on MouseDown for PreviewAction

## 26.57.0

### Minor Changes

- [#91341](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91341)
  [`0d60ffae0a83`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0d60ffae0a83) -
  Increases the flexible snippet block line maximum from 3 to 6
- [#91338](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91338)
  [`e993af1f6cbb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e993af1f6cbb) -
  Add AI Summary action to Flex UI action block

## 26.56.5

### Patch Changes

- [#90940](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90940)
  [`c74e41ce62aa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c74e41ce62aa) -
  [ux] Updating FollowAction to support ActionBlock

## 26.56.4

### Patch Changes

- [#92048](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92048)
  [`2780e081d2c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2780e081d2c9) -
  ActionBlock: Sort actions
- [#92399](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92399)
  [`e0c0acd16c19`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e0c0acd16c19) -
  Fix for the AI Summary custom errors handling

## 26.56.3

### Patch Changes

- [#91582](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91582)
  [`a43b331b2043`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a43b331b2043) -
  Hide copy link button on hover card when redesign ff is on

## 26.56.2

### Patch Changes

- [#91072](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91072)
  [`77e51a1ecca8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/77e51a1ecca8) -
  Integrate AI summary and action redesign feature flags in hover card.

## 26.56.1

### Patch Changes

- [#91413](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91413)
  [`4aac6aa61313`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4aac6aa61313) -
  Hide HoverCard when clicking on PreviewAction from ActionBlock
- Updated dependencies

## 26.56.0

### Minor Changes

- [#89847](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89847)
  [`6dcb5cb39c7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6dcb5cb39c7c) -
  "Adding accessibility option for flexible link card custom action"
- [#90020](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90020)
  [`4772c11ddb2a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4772c11ddb2a) -
  Add HIPAA content detected error message to AI Summary within hovercard
- [#90445](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90445)
  [`88f0e72ecc1e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/88f0e72ecc1e) -
  [ux] Create CopyLinkAction for ActionBlock

### Patch Changes

- [#90431](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90431)
  [`8e9354e9cdfe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e9354e9cdfe) -
  [ux] Add purple pulse to AI summarise on hover card
- [#91203](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91203)
  [`3c8348468618`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3c8348468618) -
  Minor Typescript changes to improve compatibility with React 18

## 26.55.2

### Patch Changes

- [#90354](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90354)
  [`3a735d1c33fb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3a735d1c33fb) -
  Call the useAISummary hook with a product name when it`s available in SmartLinkContext
- [#87479](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87479)
  [`d2e75f4df537`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d2e75f4df537) -
  AI summary: Add transition animation

## 26.55.1

### Patch Changes

- [#90546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90546)
  [`e3e2542b4963`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e3e2542b4963) -
  Update TypeScript type parameters when using `FormattedMessage` from `react-intl` to improve
  compatibility with React 18

## 26.55.0

### Minor Changes

- [#89962](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89962)
  [`56ed342d14f6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56ed342d14f6) -
  EDM-9541: append embedded smart-cards with themeState query parameter under FF
  `platform.linking-platform.smart-card.enable-theme-state-url`

## 26.54.0

### Minor Changes

- [#88849](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88849)
  [`45f940ac839e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/45f940ac839e) -
  [ux] Deprecate ActionName.ViewAction for FlexibleCard and remove usage except for public API

## 26.53.0

### Minor Changes

- [#88000](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88000)
  [`61b44e565851`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/61b44e565851) -
  [ux] FF clean up platform.editor.show-embed-card-frame-renderer

### Patch Changes

- Updated dependencies

## 26.52.9

### Patch Changes

- [#89533](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89533)
  [`ed9da9ea0935`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ed9da9ea0935) -
  Fix for the undefined link data while extracting dataUrl or ARI for the AI Summary Service

## 26.52.8

### Patch Changes

- Updated dependencies

## 26.52.7

### Patch Changes

- [#89507](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89507)
  [`c888e79b0d91`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c888e79b0d91) -
  [ux] Updating DownloadAction to support ActionBlock

## 26.52.6

### Patch Changes

- [#88740](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88740)
  [`f454353018d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f454353018d1) -
  Remove Spinner override style from ActionBlock
- [#89311](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89311)
  [`689b179d1ad1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/689b179d1ad1) -
  Internal-only: Refactor custom action creation
- Updated dependencies

## 26.52.5

### Patch Changes

- [#89065](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89065)
  [`9276d00960ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9276d00960ff) -
  [ux] AI Link Summary Generic Error text has been updated.
- [#87848](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87848)
  [`b7121232bf12`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b7121232bf12) -
  Tests for link AI Summary Service added.

## 26.52.4

### Patch Changes

- [#88718](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88718)
  [`c0c472e0dc0b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c0c472e0dc0b) -
  Refactoring FlexibleCard's EditAction and DeleteAction creation

## 26.52.3

### Patch Changes

- [#88485](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88485)
  [`1b538a48d41d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1b538a48d41d) -
  Update aAiSummary service call to use smart_links prompt_id
- [#87234](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87234)
  [`62622d539ca6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/62622d539ca6) -
  Add ActionBlock

## 26.52.2

### Patch Changes

- [#88354](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88354)
  [`4c87d9b4f0c2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c87d9b4f0c2) -
  The internal composition of this component has changed. There is no expected change in behavior.
- Updated dependencies

## 26.52.1

### Patch Changes

- [#87946](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87946)
  [`784121aa50b4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/784121aa50b4) -
  Add ai mau analytics
- Updated dependencies

## 26.52.0

### Minor Changes

- [#87468](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87468)
  [`c93de2e39c73`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c93de2e39c73) -
  [ux] Removes image for 'not found' links in Flexible Block Card

### Patch Changes

- [#87862](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87862)
  [`f47cde6d6abd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f47cde6d6abd) -
  Refactoring FollowAction to context.action
- [#87097](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87097)
  [`5d81dab96f45`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d81dab96f45) -
  Refactor FelibleCard's DownloadAction creation
- [#87006](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87006)
  [`9b1883e717d2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9b1883e717d2) -
  Refactor AISummaryBlockResolvedView to support VR testing

## 26.51.0

### Minor Changes

- [#85226](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85226)
  [`721df2752215`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/721df2752215) -
  Replaces usages of extractRequestAccessContext for extractRequestAccessContextImproved and removes
  extractRequestAccessContext

### Patch Changes

- [#87154](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87154)
  [`7ec9068aa6fb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7ec9068aa6fb) -
  Update style for Snippet & summary component to enable user text selection
- Updated dependencies

## 26.50.15

### Patch Changes

- [#86332](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86332)
  [`813df6eb80c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/813df6eb80c9) -
  Refactor FlexibleCard's PreviewAction creation

## 26.50.14

### Patch Changes

- [#86596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86596)
  [`37621cb1f1b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/37621cb1f1b9) -
  Update dependency json-ld-types
- [#86596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86596)
  [`3e267c62d680`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3e267c62d680) -
  Change request shape to ai mate summary service and include ARI, add ari to flex context
- Updated dependencies

## 26.50.13

### Patch Changes

- [#86599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86599)
  [`06e49db490ed`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/06e49db490ed) -
  [ux] Updated hover card background token to use overlay rather than raised to match shadow token
- [#85643](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85643)
  [`32f691ba9300`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32f691ba9300) -
  Removes error state indicator when hovercard is remounted"

## 26.50.12

### Patch Changes

- [#85502](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85502)
  [`65a8e82b8b0c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/65a8e82b8b0c) -
  [ux] increasing max lines for error messages on flexible block cards
- Updated dependencies

## 26.50.11

### Patch Changes

- [#84238](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84238)
  [`76b053da8795`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/76b053da8795) -
  [ux] Add fade in/out transition to AI prism border
- [#85227](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85227)
  [`ceaf5b7ee00b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ceaf5b7ee00b) -
  [ux] Add new error message to hover card ai summary based on response from api

## 26.50.10

### Patch Changes

- [#83297](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83297)
  [`6b1707c169e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b1707c169e0) -
  The internal composition of this component has changed. There is no expected change in behaviour.

## 26.50.9

### Patch Changes

- [#82969](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82969)
  [`cae58d4129ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cae58d4129ff) -
  Display the AI Summary component only when there is summary content available
- [#83188](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83188)
  [`cd5d06cd3329`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cd5d06cd3329) -
  Minor adjustments to improve compatibility with React 18

## 26.50.8

### Patch Changes

- [#82741](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82741)
  [`2acb6d77c0a6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2acb6d77c0a6) -
  Update UFO experience type for Smart link AI summary

## 26.50.7

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 26.50.6

### Patch Changes

- [#79684](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79684)
  [`f8ed04300b5c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f8ed04300b5c) -
  [ux] Updating hardcoded spacing variables in smart-card to use design tokens

## 26.50.5

### Patch Changes

- [#82264](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82264)
  [`8c6674a35d91`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8c6674a35d91) -
  AI summary: Reduce list indentation inside summary
- Updated dependencies

## 26.50.4

### Patch Changes

- [#81775](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81775)
  [`c4ccaeb02473`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c4ccaeb02473) -
  Add beta tag to AI summary

## 26.50.3

### Patch Changes

- [#82262](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82262)
  [`dc5f0c05bafa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dc5f0c05bafa) -
  CAMPTASKS-438 Change the FF used

## 26.50.2

### Patch Changes

- [#80939](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80939)
  [`fd0808b220fd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fd0808b220fd) -
  Use the URL provided by the smart card for AI Link Summary in Hover Card to avoid inconsistencies
  between the short and resolved links.
- Updated dependencies

## 26.50.1

### Patch Changes

- [#81356](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81356)
  [`1b8f940e9229`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1b8f940e9229) -
  AI Summary: Handle error response during streaming

## 26.50.0

### Minor Changes

- [#78681](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78681)
  [`c24cecdc4ec9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c24cecdc4ec9) -
  Allows consumers to hide the provider in the footerblock

### Patch Changes

- [#79523](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79523)
  [`e013a9217f3e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e013a9217f3e) -
  Adds analytics operational and ufo events for ai summary

## 26.49.3

### Patch Changes

- [#81241](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81241)
  [`9e73c089380f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9e73c089380f) -
  [ux] Fix summary icon positioning and wrapping within hover card

## 26.49.2

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 26.49.1

### Patch Changes

- [#78725](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78725)
  [`9eec85250f70`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9eec85250f70) -
  Hover Card: AI Summary UI controlled by aiSummary hook
- Updated dependencies

## 26.49.0

### Minor Changes

- [#80187](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80187)
  [`f38c769e5ede`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f38c769e5ede) -
  [ux] CAMPTASKS-438: Added a tooltip to the title of an embedded smart card.

## 26.48.8

### Patch Changes

- [#74079](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74079)
  [`22faab8a24e4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22faab8a24e4) -
  Adds analytics for ai summary action and ai summary viewing.

## 26.48.7

### Patch Changes

- Updated dependencies

## 26.48.6

### Patch Changes

- [#77644](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77644)
  [`781a14e5ab00`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/781a14e5ab00) -
  Add generic AI summary error message

## 26.48.5

### Patch Changes

- [#77953](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77953)
  [`484ed33c13bd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/484ed33c13bd) -
  AI summary: Set generic error state
- [#76006](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76006)
  [`2798568fef46`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2798568fef46) -
  AI Summary: Add AI icon after the summary

## 26.48.4

### Patch Changes

- [#76818](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76818)
  [`0752383c4c98`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0752383c4c98) -
  Fix embed unresolved view not respecting frameStyle prop

## 26.48.3

### Patch Changes

- [#76801](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76801)
  [`22c2b23f0f4a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22c2b23f0f4a) -
  Allow multiple subscribers to the same AI Summary Service.

## 26.48.2

### Patch Changes

- Updated dependencies

## 26.48.1

### Patch Changes

- [#75710](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75710)
  [`48a473f02139`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48a473f02139) -
  Fixes intersection observer not being disconnected when component not intersecting, behind ff
  platform.linking-platform.smart-card.fix-intersection-observer

## 26.48.0

### Minor Changes

- [#74155](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74155)
  [`fd4404dd5e70`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fd4404dd5e70) -
  AI Summary Service, AI Summary Store and useAISummary hook added.

## 26.47.1

### Patch Changes

- [#71683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71683)
  [`eff650c49a32`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eff650c49a32) -
  Add AI prism border to hover preview (behind
  platform.linking-platform.smart-card.hover-card-ai-summaries feature flag)
- [#72180](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72180)
  [`268634b4c024`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/268634b4c024) -
  Removes two unshipped feature flags, platform.linking-platform.smart-card.fix-is-trusted-pop and
  platform.linking-platform.smart-card.iframes-allow-storage-access-by-user-activation
- Updated dependencies

## 26.47.0

### Minor Changes

- [#70641](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70641)
  [`ace1983306b8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ace1983306b8) -
  EDM-8787 Add useLegacyBlockCard prop to smart card

### Patch Changes

- Updated dependencies

## 26.46.5

### Patch Changes

- [#71028](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71028)
  [`8b1c78df8102`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b1c78df8102) -
  AI Summary Preview component added
- Updated dependencies

## 26.46.4

### Patch Changes

- [#71105](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71105)
  [`5db622ca5865`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5db622ca5865) -
  Align cross join messages across smart card

## 26.46.3

### Patch Changes

- [#70839](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70839)
  [`520f2cf9a4e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/520f2cf9a4e6) -
  Add AI summary state indicator component

## 26.46.2

### Patch Changes

- [#70977](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70977)
  [`a75838cbc582`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a75838cbc582) -
  Add AISummary block to hover cards which includes the AISummary action. This block is enabled when
  isAdminHubAIEnabled is set to true on the card provider, the FF is enabled and the jsonld response
  includes the correct data.

## 26.46.1

### Patch Changes

- [#69731](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69731)
  [`fc420fa28bcc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fc420fa28bcc) -
  Add AI prism border and icon component
- [#69560](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69560)
  [`0c8262def83c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c8262def83c) -
  Add base AISummaryBlock for internal usage
- Updated dependencies

## 26.46.0

### Minor Changes

- [#68535](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68535)
  [`9d9c89e4ff0c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9d9c89e4ff0c) -
  Implement smart-card actionOptions prop within editor and expose prop to editor and renderer

### Patch Changes

- Updated dependencies

## 26.45.3

### Patch Changes

- [#67731](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67731)
  [`6c4de5b272be`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6c4de5b272be) -
  [ux] add latest commit information to block and hover cards for BB files

## 26.45.2

### Patch Changes

- [#67800](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67800)
  [`1791437d1cc2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1791437d1cc2) -
  Follow action feature flag cleanup

## 26.45.1

### Patch Changes

- [#68194](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68194)
  [`c1d4a8fecc4e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1d4a8fecc4e) -
  bump json-ld-types to version 3.11.0

## 26.45.0

### Minor Changes

- [#66589](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/66589)
  [`231edc908854`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/231edc908854) -
  Added new actionOptions prop and deprecated the showServerActions and showActions props. All
  client and server actions now show by default.

## 26.44.2

### Patch Changes

- [#63677](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63677)
  [`f320c8ce5039`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f320c8ce5039) -
  This package has been added to the Jira push model.

## 26.44.1

### Patch Changes

- [#66140](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/66140)
  [`699994b1ab74`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/699994b1ab74) -
  Convert the InlineCard Frame to css object syntax to restore link color to the anchor.
- Updated dependencies

## 26.44.0

### Minor Changes

- [#65223](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65223)
  [`ff157d5f6c61`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ff157d5f6c61) -
  [ux] Removed the discovery pulse for the Jira status change action

## 26.43.10

### Patch Changes

- [#64758](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64758)
  [`8b6f084929b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b6f084929b5) -
  Removed usages of enableHoverCardResolutionTracking in HoverCard
- Updated dependencies

## 26.43.9

### Patch Changes

- [#64339](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64339)
  [`edb8766adb9f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/edb8766adb9f) -
  Update content alignment for embed cards

## 26.43.8

### Patch Changes

- Updated dependencies

## 26.43.7

### Patch Changes

- [#63353](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63353)
  [`6e9371645615`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6e9371645615) -
  Clean up of platform.linking-platform.smart-card.cross-join feature flag

## 26.43.6

### Patch Changes

- [#63354](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63354)
  [`0b49755d1170`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0b49755d1170) -
  [ux] Include embed card frame as part of its width when frameStyle is set to "show" and show embed
  frame by default in renderer

## 26.43.5

### Patch Changes

- [#61266](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61266)
  [`4a68d1b33be1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4a68d1b33be1) -
  Inject DropdownMenu in to block card ActionList for VR testing purposes

## 26.43.4

### Patch Changes

- Updated dependencies

## 26.43.3

### Patch Changes

- [#58228](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58228)
  [`49eac6976147`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49eac6976147) -
  Remove legacy theming logic from the Smart Card component.

## 26.43.2

### Patch Changes

- [#59452](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59452)
  [`c069c37bbfb1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c069c37bbfb1) -
  Add delay property to flex-card action group

## 26.43.1

### Patch Changes

- [#60015](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60015)
  [`7015b54914d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7015b54914d8) -
  [ux] Clean up of
  "platform.linking-platform.smart-card.enable-block-card-clicks-opening-in-same-tab" FF

## 26.43.0

### Minor Changes

- [#58979](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58979)
  [`5fda0e961b2c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5fda0e961b2c) -
  [ux] Added a new prop isHovering and styles for the border around inline smart card when the prop
  is true

## 26.42.12

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).

## 26.42.11

### Patch Changes

- [#58487](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58487)
  [`664b013871be`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/664b013871be) -
  Rename and refactoring after refresh design feature flag cleanup

## 26.42.10

### Patch Changes

- [#57701](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57701)
  [`74bb477813d6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/74bb477813d6) -
  update VR tests for actions lozenge
- [#56913](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/56913)
  [`0dca4d0184d5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0dca4d0184d5) -
  Show an alternative message for 3P unauthorized view when `hasScopeOverrides` flag is set in the
  `meta`. This is to accomodate authorization which affects more than smart links.

## 26.42.9

### Patch Changes

- [#57101](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57101)
  [`80da63d8b9d5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/80da63d8b9d5) -
  [ux] Feature flag cleanup (platform.linking-platform.smart-card.show-smart-links-refreshed-design)
  for Smart Links refresh design. This surfaces rounder corner and styling changes on Smart Links.
- Updated dependencies

## 26.42.8

### Patch Changes

- [#43494](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43494)
  [`7c59a134595`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7c59a134595) - [ux]
  Show inline card upgrade discoverability overlay on insertion. The functionality behind the inline
  switcher feature flag

## 26.42.7

### Patch Changes

- [#43690](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43690)
  [`7ee7fe5d8f2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ee7fe5d8f2) - Better
  metadata feature flag cleanup for
  platform.linking-platform.smart-card.enable-better-metadata_iojwg
- [#43820](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43820)
  [`4c692bf28b8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c692bf28b8) - change
  onResolve prop so it now invokes the callback inside a useEffect, only invoking it on render
  rather than slightly before it for inline cards, bringing it in line with other card views'
- Updated dependencies

## 26.42.6

### Patch Changes

- Updated dependencies

## 26.42.5

### Patch Changes

- Updated dependencies

## 26.42.4

### Patch Changes

- Updated dependencies

## 26.42.3

### Patch Changes

- [#43009](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43009)
  [`df50e1df692`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df50e1df692) - Remove
  should-call-onclick-in-warning-modal-only-when-safe FF
- Updated dependencies

## 26.42.2

### Patch Changes

- [#43024](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43024)
  [`4e36cb30932`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4e36cb30932) - Update
  embed card and embed modal internal structure and unskip vr tests

## 26.42.1

### Patch Changes

- [#42773](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42773)
  [`d2ff4012e8d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2ff4012e8d) - [ux]
  fire additional analytics events within smart-card forbidden views

## 26.42.0

### Minor Changes

- [#42696](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42696)
  [`6191f76a929`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6191f76a929) - Adds
  analytics for related links

## 26.41.3

### Patch Changes

- [#42679](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42679)
  [`e1dd216aa02`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e1dd216aa02) - Extract
  loadingPlaceholderClassName export to seperate file

## 26.41.2

### Patch Changes

- [#42479](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42479)
  [`4ff9be977ba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ff9be977ba) - [ux] Add
  non resolved state for SnippetBlock when there is text override

## 26.41.1

### Patch Changes

- [#42443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42443)
  [`220a7a76105`](https://bitbucket.org/atlassian/atlassian-frontend/commits/220a7a76105) - Display
  override content on Snippet element without link data

## 26.41.0

### Minor Changes

- [#41654](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41654)
  [`dddfb1500d0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dddfb1500d0) - [ux]
  expermintal hover chard changes to show related urls section behind feature flag

## 26.40.0

### Minor Changes

- [#42280](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42280)
  [`df99143a991`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df99143a991) - [ux]
  Update block card not found view to improve cross join (behind feature flag)

## 26.39.0

### Minor Changes

- [#42180](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42180)
  [`80f857d75db`](https://bitbucket.org/atlassian/atlassian-frontend/commits/80f857d75db) - [ux] Add
  hideIcon prop to resolved, resolving, and error states for TitleBlock

## 26.38.1

### Patch Changes

- [#42082](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42082)
  [`abc9cf5b768`](https://bitbucket.org/atlassian/atlassian-frontend/commits/abc9cf5b768) - [ux] Fix
  block card unresolved view inconsitent styling.
- [#42120](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42120)
  [`d35229c10fb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d35229c10fb) - Update
  style for avatar-group in block card as it gets overwritten by renderer.

## 26.38.0

### Minor Changes

- [#42098](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42098)
  [`0c93d2f2e70`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c93d2f2e70) - [ux] Add
  text prop to override content in SnippetBlock

## 26.37.2

### Patch Changes

- [#41913](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41913)
  [`470d0eae0a7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/470d0eae0a7) - Allow
  teams to provide a custom icon for smart links of confluence pages - specifically for the
  whiteboards team

## 26.37.1

### Patch Changes

- [#41994](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41994)
  [`bb0b21b1d05`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bb0b21b1d05) - Fix
  block card forbidden view pending request button is enabled

## 26.37.0

### Minor Changes

- [#41792](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41792)
  [`1ebd05a89e6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1ebd05a89e6) - [ux]
  Flexible Smart Links: Update elevation style

## 26.36.0

### Minor Changes

- [#41842](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41842)
  [`228a14ec749`](https://bitbucket.org/atlassian/atlassian-frontend/commits/228a14ec749) - [ux] Add
  hideIcon param which allows us to hide the Link Icon in Title Block

## 26.35.3

### Patch Changes

- [#41765](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41765)
  [`41bae32862a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41bae32862a) - update
  translations

## 26.35.2

### Patch Changes

- [#41678](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41678)
  [`3ca94279a92`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3ca94279a92) - Small
  update on hover card forbidden view spacing (behind feature flag)

## 26.35.1

### Patch Changes

- [#41661](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41661)
  [`df9a5124fe8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df9a5124fe8) - Improve
  cross join content (behind feature flag)

## 26.35.0

### Minor Changes

- [#41552](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41552)
  [`821f5611706`](https://bitbucket.org/atlassian/atlassian-frontend/commits/821f5611706) - Export
  CustomBlock from Linking Platform

## 26.34.4

### Patch Changes

- Updated dependencies

## 26.34.3

### Patch Changes

- [#41344](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41344)
  [`b2772a33471`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2772a33471) - [ux]
  Added forbidden state to redesigned inline card

## 26.34.2

### Patch Changes

- [#41147](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41147)
  [`38e8635bbf9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/38e8635bbf9) - [ux]
  Update block card view styling behind cross-join feature flag

## 26.34.1

### Patch Changes

- [#41295](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41295)
  [`d18dc7aba6d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d18dc7aba6d) - [ux]
  Update embed unauth view styling (behind feature flag)

## 26.34.0

### Minor Changes

- [#41278](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41278)
  [`abf3bed4cf2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/abf3bed4cf2) -
  Flexible-UI: add isDisabled option to action items to show disabled view and disable clicks on
  button

## 26.33.2

### Patch Changes

- [#41089](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41089)
  [`f5acb8e8917`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f5acb8e8917) - [ux]
  Update embed unresolved view styling (behind feature flag)

## 26.33.1

### Patch Changes

- [#40937](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40937)
  [`6c144f0cff6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c144f0cff6) -
  Unskipped embed card VR tests

## 26.33.0

### Minor Changes

- [#40996](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40996)
  [`b6d96384d32`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b6d96384d32) - [ux] Add
  forbidden hover card to inline cards

## 26.32.0

### Minor Changes

- [#40962](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40962)
  [`cc5b7d44ad2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cc5b7d44ad2) - [ux] Add
  cross-join embed not found view (behind feature flag)

## 26.31.1

### Patch Changes

- [#40941](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40941)
  [`26046c8fe0a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/26046c8fe0a) - Update
  cross-join not found message for link where user has access to the site (behind feature flag)

## 26.31.0

### Minor Changes

- [#40428](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40428)
  [`a3343c6feb4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a3343c6feb4) - [ux] Add
  cross-join embed forbidden view (behind feature flag)

## 26.30.0

### Minor Changes

- [#40776](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40776)
  [`4f644544016`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4f644544016) - Remove
  unused variables to fix TS errors in Federated Frontend Repo

## 26.29.0

### Minor Changes

- [#40648](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40648)
  [`7952bdd41cb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7952bdd41cb) - [ux] Add
  hover card forbidden views

### Patch Changes

- Updated dependencies

## 26.28.2

### Patch Changes

- [#40621](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40621)
  [`c46305662f7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c46305662f7) - create
  new messages for smart link forbidden and not found views

## 26.28.1

### Patch Changes

- [#40491](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40491)
  [`1fedffbd64b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1fedffbd64b) - Update
  json-ld-types dependencies to be compatible with version

## 26.28.0

### Minor Changes

- [#40420](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40420)
  [`46afccdf430`](https://bitbucket.org/atlassian/atlassian-frontend/commits/46afccdf430) -
  Flexible-UI: Add url override option to preview block

## 26.27.2

### Patch Changes

- [#40305](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40305)
  [`cecab8d279d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cecab8d279d) - Added an
  attribute 'canBeDatasource' to 'smartLink renderSuccess' event to indicate which smart links can
  be converted to datasources

## 26.27.1

### Patch Changes

- [#40312](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40312)
  [`3c60160da56`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c60160da56) - Update
  usages of token color.border.input to color.input

## 26.27.0

### Minor Changes

- [#40190](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40190)
  [`12f9e6886ed`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12f9e6886ed) - [ux] Add
  follow/unfollow button to card and hover preview (behind feature flag).

## 26.26.2

### Patch Changes

- [#40075](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40075)
  [`da7fcd582e2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/da7fcd582e2) - Fixed
  embed modal go to url and download button inconsitent behaviour when triggered from hover preview
  and block card

## 26.26.1

### Patch Changes

- [#40127](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40127)
  [`2cd7af71b63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2cd7af71b63) - Bump
  json-ld-types 3.8.0 -> 3.9.1

## 26.26.0

### Minor Changes

- [#40002](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40002)
  [`d3e04f50bbc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3e04f50bbc) - Add
  follow action analytics (behind feature flag)

## 26.25.0

### Minor Changes

- [#39853](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39853)
  [`dc3345f4b47`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc3345f4b47) - Refactor
  flexible card to use client action hook. (Minor due to the change to the deprecated hook.)

### Patch Changes

- [#39980](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39980)
  [`2c8b781fd3a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2c8b781fd3a) - cleanup:
  remove server actions from actions extractor

## 26.24.0

### Minor Changes

- [#39856](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39856)
  [`cb6f1d7a319`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb6f1d7a319) - Add
  Follow/Unfollow action to flexible smart links (behind feature flag)

### Patch Changes

- [#39523](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39523)
  [`93888ff40ba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/93888ff40ba) - [ux]
  Style updates for refreshed smart cards behind a feature flag. If this update is successful it
  will be available in a later release.

## 26.23.2

### Patch Changes

- [#39907](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39907)
  [`4c919248f12`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c919248f12) - cleanup:
  remove usages of useLozengeAction feature flag
- Updated dependencies

## 26.23.1

### Patch Changes

- [#39787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39787)
  [`6900f89eb0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6900f89eb0e) - Internal
  changes to use space tokens. There is no expected visual or behaviour change.

## 26.23.0

### Minor Changes

- [#39326](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39326)
  [`253d4604c50`](https://bitbucket.org/atlassian/atlassian-frontend/commits/253d4604c50) - We are
  testing support for allow-storage-access-by-user-activation sandbox permission on untrusted embeds
  behind the "platform.linking-platform.smart-card.iframes-allow-storage-access-by-user-activation"
  feature flag. If this is successful it will always be enabled for unstrusted embeds in a future
  release.

### Patch Changes

- [#39681](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39681)
  [`f85b3744521`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f85b3744521) - Add
  async action base component to flexible smart links (internal)

## 26.22.1

### Patch Changes

- [#39734](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39734)
  [`419f14321f3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/419f14321f3) - Adds a
  JiraTask check when getting a metadata for hovercard. The change is behind a FF. If this update is
  successful it will be available in a later release.

## 26.22.0

### Minor Changes

- [#39462](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39462)
  [`b3f9c544faa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b3f9c544faa) - Refactor
  client action hook.

## 26.21.0

### Minor Changes

- [#39683](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39683)
  [`b2ea37e78dc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2ea37e78dc) - We are
  testing a fix for internal conditional logic that determines when the sandbox attribute is applied
  to smart link embeds behind the feature flag
  "platform.linking-platform.smart-card.fix-is-trusted-pop". If this is successful it will be
  changed permanently in a future release.

## 26.20.1

### Patch Changes

- [#39512](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39512)
  [`335ad945d2f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/335ad945d2f) - Update
  for an avatar’s name prefix in Avatar Group Flex UI behind a feature flag. If this update is
  successful it will be available in a later release.
- Updated dependencies

## 26.20.0

### Minor Changes

- [#39262](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39262)
  [`f2cb6463788`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f2cb6463788) - We are
  testing a fallback avatar in Assigned Avatar Group in Flex UI behind a feature flag. If this
  update is successful it will be available in a later release.

## 26.19.0

### Minor Changes

- [#39323](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39323)
  [`1f25a043b3f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1f25a043b3f) - [ux] We
  are testing an improved display for BB hover cards behind a feature flag. If this update is
  successful it will be available in a later release.

### Patch Changes

- Updated dependencies

## 26.18.0

### Minor Changes

- [#39182](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39182)
  [`e7e73b61721`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e7e73b61721) - [ux] We
  are testing an improved dispaly for Slack hover & block cards behind a feature flag. If this
  update is successful it will be available in a later release.

## 26.17.0

### Minor Changes

- [#39029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39029)
  [`efc2669bc13`](https://bitbucket.org/atlassian/atlassian-frontend/commits/efc2669bc13) - We are
  testing adding a prefix to the Avatar name tooltip in the Hover Card behind the
  "platform.linking-platform.smart-card.enable-better-metadata_iojwg" feature flag. You can turn it
  on by passing new showNamePrefix prop to the Flexible UI elements such us AssignedToGroup,
  OwnedByGroup and AuthorGroup. If this fix is successful it will be available in a later release.

## 26.16.1

### Patch Changes

- [#38898](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38898)
  [`8e0d75e3666`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8e0d75e3666) - Update
  Image preview styles for Hover Card

## 26.16.0

### Minor Changes

- [#39073](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39073)
  [`b73f38b2588`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b73f38b2588) - Add new
  FlexUI element - SentOn

## 26.15.11

### Patch Changes

- [#38964](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38964)
  [`3d5b709c646`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3d5b709c646) - Update
  css styles for metadata block elements in Block & Hover Card

## 26.15.10

### Patch Changes

- [#38841](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38841)
  [`9eed222eff6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9eed222eff6) -
  noFadeDelay internal hover card prop added.

## 26.15.9

### Patch Changes

- [#38973](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38973)
  [`f64123c5b1e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f64123c5b1e) - [ux]
  Update Full screen view button to Open preview
- Updated dependencies

## 26.15.8

### Patch Changes

- [#38832](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38832)
  [`215e90a628b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/215e90a628b) - Update
  Metadata Display Order for Figma Hover Cards
- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 26.15.7

### Patch Changes

- [#38545](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38545)
  [`c54d67a60b4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c54d67a60b4) - [ux]
  Addresses some styling problems in the Editor related to selected smart cards

## 26.15.6

### Patch Changes

- [#38677](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38677)
  [`ba101932150`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba101932150) - [ux] Use
  semibold font-weight for title in flexible smart cards.

## 26.15.5

### Patch Changes

- [#37925](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37925)
  [`f01deb5e6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f01deb5e6ab) - Use
  injected env vars instead of version.json

## 26.15.4

### Patch Changes

- [#38035](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38035)
  [`2e4ceb4b6b1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e4ceb4b6b1) - [ux]
  Refreshed design for flexible block and hover cards.

## 26.15.3

### Patch Changes

- [#37377](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37377)
  [`5ef68120bed`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5ef68120bed) - fix for
  the padding issue on the Link Safety Warning Modal

## 26.15.2

### Patch Changes

- [#38340](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38340)
  [`3355d65ed83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3355d65ed83) - Fix
  duplicate WebpackChunkName for GlyphSubtask & GlyphSubtaskProgress"

## 26.15.1

### Patch Changes

- [#38290](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38290)
  [`60b5cb9448d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/60b5cb9448d) - Add
  StoryPoints FlexUI Element to Jira Block & Hover Card

## 26.15.0

### Minor Changes

- [#38227](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38227)
  [`560f5be1d2c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/560f5be1d2c) - Add
  FlexUI element for dispalying StoryPoints as a Badge

## 26.14.6

### Patch Changes

- [#38116](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38116)
  [`88b90baf84c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/88b90baf84c) - Update
  icon for SubTasksProgress flex ui element & update metadata elements order in Block & Hover Card
- [#37930](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37930)
  [`e6d7b777ce0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6d7b777ce0) - Remove
  dependency to @atlaskit/media-common

## 26.14.5

### Patch Changes

- Updated dependencies

## 26.14.4

### Patch Changes

- [#37901](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37901)
  [`f6e68d0feb1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f6e68d0feb1) - Update
  css style for avatar groups in block card

## 26.14.3

### Patch Changes

- [#37935](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37935)
  [`c5a8ab5629d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c5a8ab5629d) - Refactor
  view url action

## 26.14.2

### Patch Changes

- [#37695](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37695)
  [`6a807668da6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6a807668da6) - [ux]
  Refreshed design for the Embed Smart Links view added under the FF

## 26.14.1

### Patch Changes

- [#37830](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37830)
  [`f3cefce58df`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3cefce58df) - Refactor
  embed modal helper function (internal)

## 26.14.0

### Minor Changes

- [#37264](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37264)
  [`d8799deba6e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d8799deba6e) - Add new
  Flexui elements-OwnedByGroup, AssignedTogroup, AssignedTo, ReadTime & SubtasksProgress. Add
  provider specific logic for metadata display for Hover Cards & Block Cards.

## 26.13.1

### Patch Changes

- [#37579](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37579)
  [`72d087f0de3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/72d087f0de3) - [ux]
  Update smart link unauthorised view when there is no auth flow available

## 26.13.0

### Minor Changes

- [#37820](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37820)
  [`d2ef5ede462`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2ef5ede462) - Added a
  new analytics event that will fire on resolution of data for hover cards. The change is behind a
  FF and will only surface if we pass the FF as true to SmartCardProvider.

### Patch Changes

- Updated dependencies

## 26.12.1

### Patch Changes

- [#37720](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37720)
  [`e74ae7f06d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e74ae7f06d4) - Update
  dependency json-ld-types@3.8.0

## 26.12.0

### Minor Changes

- [#37654](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37654)
  [`5eea09cd864`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5eea09cd864) -
  Standalone Hover Preview: Add zIndex prop to pass to DS Popup

## 26.11.1

### Patch Changes

- [#37580](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37580)
  [`b37a26be833`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b37a26be833) - Prevent
  LinkUrl from throwing error on validation

## 26.11.0

### Minor Changes

- [#37492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37492)
  [`fdfe07831c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fdfe07831c7) - -
  Deprecate standalone hover card `onAuthorize` prop (no implementation)
  - Hide auth tooltip on unauthenticated inline link with no auth flow (new design, behind feature
    flag)

## 26.10.0

### Minor Changes

- [#36434](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36434)
  [`fa12a765333`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa12a765333) - Cleansup
  a FF introduced in 26.3.5 (platform.linking-platform.smart-card.remove-dispatch-analytics-as-prop)
  providing default display attribute now prefers analytics context instead of passing a dispatch
  function as prop.

## 26.9.19

### Patch Changes

- [#37261](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37261)
  [`928615c211b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/928615c211b) - Fix
  connect button appear when user cannot not connect (no auth flow)

## 26.9.18

### Patch Changes

- [#37406](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37406)
  [`bfab8038b9c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bfab8038b9c) - [ux] Fix
  for Block card avatar misalignment in Cofnluence renderer caused by a less specific css rule on
  our end

## 26.9.17

### Patch Changes

- [#36005](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36005)
  [`936fc621c48`](https://bitbucket.org/atlassian/atlassian-frontend/commits/936fc621c48) - [ux]
  Design refresh for the Inline Smart Links.

## 26.9.16

### Patch Changes

- [#37136](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37136)
  [`a4ff4c2f918`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a4ff4c2f918) - Update
  to use 'getStatus' from '@atlaskit/linking-common'
- Updated dependencies

## 26.9.15

### Patch Changes

- [#37340](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37340)
  [`b9355830504`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9355830504) - Opt out
  of peer dependency enforcement

## 26.9.14

### Patch Changes

- [#37322](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37322)
  [`08c372c1547`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08c372c1547) - [ux]
  Revert of functionality added in 26.9.8

## 26.9.13

### Patch Changes

- [#37046](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37046)
  [`68956c0d353`](https://bitbucket.org/atlassian/atlassian-frontend/commits/68956c0d353) - Embed
  Modal: Fix icon alignment when triggered from flexible and block card component

## 26.9.12

### Patch Changes

- Updated dependencies

## 26.9.11

### Patch Changes

- [#36757](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36757)
  [`3fb20c4aeba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3fb20c4aeba) - Add
  postinstall check to enforce internal peer dependencies

## 26.9.10

### Patch Changes

- [#36975](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36975)
  [`74c892f10de`](https://bitbucket.org/atlassian/atlassian-frontend/commits/74c892f10de) - [ux]
  Hover card will open closer to the mouse position, but with a slight offset of 10px to the right
  and to the top.

## 26.9.9

### Patch Changes

- [#36898](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36898)
  [`4e254433494`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4e254433494) - [ux]
  Remove 'open in new tab' button in Hover Cards

## 26.9.8

### Patch Changes

- [#36822](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36822)
  [`4d66cb26fcb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d66cb26fcb) - Bump
  jsdom to ^17.0.0
- [#36849](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36849)
  [`2a6ebbbfdf1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2a6ebbbfdf1) - [ux]
  Hover Preview: Hide hover preview on scrolling (wheel event)
- Updated dependencies

## 26.9.7

### Patch Changes

- [#36850](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36850)
  [`68880de5ecb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/68880de5ecb) - [ux]
  Closing hover card on right click (open of context menu)

## 26.9.6

### Patch Changes

- [#36755](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36755)
  [`e0a2c926e63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e0a2c926e63) - [ux]
  Flexible Smart Links: Fix hover preview shows on mouse leave

## 26.9.5

### Patch Changes

- [#36589](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36589)
  [`7b08013b112`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7b08013b112) - Clean up
  use of showAuthTooltip FF. Switch to being fully reliant on the showAuthTooltip prop.
- Updated dependencies

## 26.9.4

### Patch Changes

- [#36620](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36620)
  [`2a4926aa20a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2a4926aa20a) - [ux]
  Flexible Smart Links: Add hover preview show/hide delay when mouse moves inside the card

## 26.9.3

### Patch Changes

- [#36089](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36089)
  [`1e7190077d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1e7190077d4) - Move off
  deprecated @atlaskit/linking-common/extractors to @atlaskit/link-extractors
- Updated dependencies

## 26.9.2

### Patch Changes

- [#36428](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36428)
  [`99643bdd534`](https://bitbucket.org/atlassian/atlassian-frontend/commits/99643bdd534) - Fix
  flexible smart links onclick event not bubble up when hover preview is enabled

## 26.9.1

### Patch Changes

- [#36225](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36225)
  [`88cc5a0088c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/88cc5a0088c) - [ux]
  Flexible Smart Links: Hover preview to follow mouse position
- Updated dependencies

## 26.9.0

### Minor Changes

- [#36317](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36317)
  [`7811ab546b9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7811ab546b9) - Cleans
  up FF platform.linking-platform.smart-card.enable-analytics-context introduced in 26.2.2 —
  resolved attributes now provided to all events fired within Smart Card by default.

## 26.8.1

### Patch Changes

- [#36308](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36308)
  [`0b148ef0a04`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b148ef0a04) - [ux]
  Updated fade in delay for hover card to be 500ms

## 26.8.0

### Minor Changes

- [#35499](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35499)
  [`a1b70608039`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a1b70608039) - [ux]
  Adds editor toolbar to link datasource component

## 26.7.0

### Minor Changes

- [#36198](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36198)
  [`c5a897eb81d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c5a897eb81d) - add
  statusDetails attribute

### Patch Changes

- Updated dependencies

## 26.6.3

### Patch Changes

- [#36052](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36052)
  [`fc0fa5ca4e7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fc0fa5ca4e7) - [ux] Fix
  for a hover card issue introduced in 25.6.17

## 26.6.2

### Patch Changes

- Updated dependencies

## 26.6.1

### Patch Changes

- [#35958](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35958)
  [`ebb6750a97d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ebb6750a97d) - [ux]
  Flexible Smart Links: Change hover preview show/hide behavior. Hover preview should not show when
  hovering over metadata elements and actions.
- Updated dependencies

## 26.6.0

### Minor Changes

- [#35032](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35032)
  [`04295e9d5bc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/04295e9d5bc) - [ux]
  Updating ORS response to include datasources and facilitating pasting JQL links turning into
  datasource tables

### Patch Changes

- Updated dependencies

## 26.5.18

### Patch Changes

- Updated dependencies

## 26.5.17

### Patch Changes

- [#35601](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35601)
  [`b3ed4f7f776`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b3ed4f7f776) - [ux] Fix
  for Hover Card unmount - added a clean up function that will clearTimeouts. Additionally changed
  the trigger of HoverCard from onMouseEnter to onMouseOver and added a function that after 100ms of
  hover starts fetching the data for the url to reduce the loading state experienced on standalone
  HoverCards.

## 26.5.16

### Patch Changes

- Updated dependencies

## 26.5.15

### Patch Changes

- [#35883](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35883)
  [`7b2d54a82d0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7b2d54a82d0) - Cleans
  up a FF introduced in 26.3.3 & Fixes HoverCard component providing hover card analytics context to
  the wrapped trigger component

## 26.5.14

### Patch Changes

- [#35467](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35467)
  [`fd2375e6f26`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd2375e6f26) - [ux]
  Prevent skipping of warning modal when onClick callback programatically opens a window. OnClick
  function is no longer called if the warning modal is shown. This will prevent link click analytics
  from firing but there is no easy way to distinguish the effects of what happens within onClick.
  Additionally, clicking continue in the warning modal will always open the link in a new tab.

## 26.5.13

### Patch Changes

- [#35582](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35582)
  [`2d2b6b23bec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2d2b6b23bec) - Updated
  dependencies

## 26.5.12

### Patch Changes

- [#35384](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35384)
  [`472882f9947`](https://bitbucket.org/atlassian/atlassian-frontend/commits/472882f9947) - fix
  analytics display to be flexible when it is a flex ui

## 26.5.11

### Patch Changes

- [#35202](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35202)
  [`0dd86b5573c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0dd86b5573c) - Small
  refactoring to move lozenge action to lozenge element

## 26.5.10

### Patch Changes

- [#35458](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35458)
  [`70f573b2c44`](https://bitbucket.org/atlassian/atlassian-frontend/commits/70f573b2c44) - Internal
  change to use space tokens for spacing properties. There is no visual change.

## 26.5.9

### Patch Changes

- [#35046](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35046)
  [`d394a5db254`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d394a5db254) - Fixes
  display analytics attribute provided by analytics context when the apperance is flexible

## 26.5.8

### Patch Changes

- [#35067](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35067)
  [`27f4aa34132`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27f4aa34132) - [ux] Fix
  for Hover Card in Flexible UI links: it will show only supported states, such as resolved and
  unauthorized based on the corresponding featureFlag ('showHoverPreview' and 'showAuthTooltip')

## 26.5.7

### Patch Changes

- [#35159](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35159)
  [`5b5d7b22e80`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5b5d7b22e80) - [ux]
  Update feature discovery on lozenge action to display for 2s before marking it as discovered

## 26.5.6

### Patch Changes

- [#34809](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34809)
  [`625aad4d6f8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/625aad4d6f8) - [ux]
  Change block card link clicks to open in the same tab by default unless overriden with onclick
  behaviour.

## 26.5.5

### Patch Changes

- [#34996](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34996)
  [`8f456366d7b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8f456366d7b) - Clean up
  actionable element experiment

## 26.5.4

### Patch Changes

- [#34907](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34907)
  [`2660603c726`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2660603c726) - [ux] A
  hover card loading state improvement is implemented: all elements except for actions would have a
  loading skeleton
- Updated dependencies

## 26.5.3

### Patch Changes

- Updated dependencies

## 26.5.2

### Patch Changes

- [#34674](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34674)
  [`c77f4d24dee`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c77f4d24dee) - [ux]
  Show feature discovery (pulse) on lozenge action

## 26.5.1

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies
- Updated dependencies

## 26.5.0

### Minor Changes

- [#34504](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34504)
  [`ce79111f98f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ce79111f98f) - Card
  component will stop throwing any uncaught errors. Any existing consumer relying on this behaviour
  should start using `fallbackComponent` to provide fallback ui and `onError` to act on such errors.
  See CardProps type for more docs. Reason this is a minor bump and not a major version is because
  the previous behaviour of error propagation was actually a bug and was not a public contract with
  clients. This minor version fixes this bug and requires the client to update their code.

## 26.4.1

### Patch Changes

- Updated dependencies

## 26.4.0

### Minor Changes

- [#34415](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34415)
  [`2b7f0f3b158`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2b7f0f3b158) - [ux] Fix
  issue with metadata alignment of Title Block component in Confluence Web links.

## 26.3.10

### Patch Changes

- [#34414](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34414)
  [`d8263ae659f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d8263ae659f) - [ux]
  Small css fix for avatar alignment in smart links
- [#34396](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34396)
  [`438b90799c4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/438b90799c4) - Removes
  urlHash from linking platform events.

## 26.3.9

### Patch Changes

- [#34400](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34400)
  [`d476c6d5223`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d476c6d5223) - Add an
  optional err?:Error property to OnErrorCallback for upcoming changes

## 26.3.8

### Patch Changes

- Updated dependencies

## 26.3.7

### Patch Changes

- [#34133](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34133)
  [`b270cd7542b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b270cd7542b) - Updates
  internal analytics for link clicked events in Smart Card and adds more attributes to link clicked
  event fired by LinkUrl (blue links) that are rendered in editor.

## 26.3.6

### Patch Changes

- Updated dependencies

## 26.3.5

### Patch Changes

- [#34034](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34034)
  [`36b440f8c7f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/36b440f8c7f) - Disable
  prop-drilling of analytics dispatch function

## 26.3.4

### Patch Changes

- [#33689](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33689)
  [`d86bc75af82`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d86bc75af82) - Internal
  change to enforce token usage for spacing properties. There is no expected visual or behaviour
  change.

## 26.3.3

### Patch Changes

- [#29598](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29598)
  [`6d9a4d28d94`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6d9a4d28d94) - Fixes
  HoverCard component providing hover card analytics context to the wrapped trigger component.
- Updated dependencies

## 26.3.2

### Patch Changes

- [#33699](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33699)
  [`f10ed88032c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f10ed88032c) - With the
  renaming of Jira Roadmaps to Timeline, we are updating the regex rules to match timeline in
  conjunction to roadmaps
- Updated dependencies

## 26.3.1

### Patch Changes

- Updated dependencies

## 26.3.0

### Minor Changes

- [#33933](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33933)
  [`8406b471923`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8406b471923) - [ux]
  Update analytics tracking events for lozenge action

## 26.2.2

### Patch Changes

- [#33812](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33812)
  [`374da8b159a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/374da8b159a) - Include
  additional attributes (urlHash, display, id) and resolved attributes for link clicked analytics
  events (Originally introduced in 25.8.0, reverted in 25.9.1 due to regression)
- [#32358](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32358)
  [`c6d962997a7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c6d962997a7) - [ux]
  Changed the text of the button from 'Full screen view' to 'Open preview' and also changed the
  color of a button in the hover cards
- Updated dependencies

## 26.2.1

### Patch Changes

- [#33691](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33691)
  [`f27eb952289`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f27eb952289) - [ux]
  This fixes a bug which is caused when some text including a newline is linked and clicked, which
  incorrectly triggers a warning.

## 26.2.0

### Minor Changes

- [#32778](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32778)
  [`877b4f8f7fc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/877b4f8f7fc) - Remove
  iframe dwell tracking feature flag. Smart card embedded iframes will always track dwell events.

### Patch Changes

- Updated dependencies

## 26.1.6

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8
- Updated dependencies

## 26.1.5

### Patch Changes

- [#33126](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33126)
  [`6fa208a0d81`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6fa208a0d81) - Fixes
  internal useSmartCardState to internally use useSyncExternalStore to fix bugs relating to
  syncronous updates to the store in the same phase that the store is subscribed to.

## 26.1.4

### Patch Changes

- [#33678](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33678)
  [`cee3699d4a8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cee3699d4a8) - [ux]
  Minor style updates for a Smart Link Error Lozenge

## 26.1.3

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`
- Updated dependencies

## 26.1.2

### Patch Changes

- [#33580](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33580)
  [`f50bead1f15`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f50bead1f15) - Added
  firing an analytics event on action lozenge error modal opening

## 26.1.1

### Patch Changes

- [#33219](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33219)
  [`04a2ca5dffb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/04a2ca5dffb) - [ux]
  Changed zIndex for hover card

## 26.1.0

### Minor Changes

- [#32854](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32854)
  [`68562365142`](https://bitbucket.org/atlassian/atlassian-frontend/commits/68562365142) - Add
  analytics for quick actions

## 26.0.1

### Patch Changes

- [#33268](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33268)
  [`6341b726715`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6341b726715) - Fix of
  the request body of the invoke update request

## 26.0.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 25.9.5

### Patch Changes

- [#32992](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32992)
  [`e241a5dda48`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e241a5dda48) - Add
  'keyboard' clickType for link clicked analytics events when user interacts with links using
  keyboard

## 25.9.4

### Patch Changes

- [#33200](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33200)
  [`025d2c69562`](https://bitbucket.org/atlassian/atlassian-frontend/commits/025d2c69562) - [ux]
  Restrict maximum height on lozenge action

## 25.9.3

### Patch Changes

- [#33039](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33039)
  [`607168dad64`](https://bitbucket.org/atlassian/atlassian-frontend/commits/607168dad64) - [ux]
  Update lozenge action with selected item on action success.

## 25.9.2

### Patch Changes

- [#33035](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33035)
  [`845816bac34`](https://bitbucket.org/atlassian/atlassian-frontend/commits/845816bac34) - [ux]
  Added a link to open preview modal on action error

## 25.9.1

### Patch Changes

- [#33078](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33078)
  [`b76602c1619`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b76602c1619) - Revert
  25.8.0 changes "Include additional attributes (urlHash, display, id) and resolved attributes for
  link clicked analytics events" due to regression
- [#33088](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33088)
  [`1aedc244e41`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1aedc244e41) - [ux]
  Smart Links Internal Grey theme is now more specific to prevent Confluence override

## 25.9.0

### Minor Changes

- [#32736](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32736)
  [`7f248766888`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7f248766888) - [ux] Add
  container names which mark the location in which the linked resource sits within. This
  funtionality will be used to show the container names for Trello links.

  FlexUI: Reduced gap between title and subtitle in TitleBlock.

## 25.8.0

### Minor Changes

- [#32497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32497)
  [`44b76af1d5f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/44b76af1d5f) - Include
  additional attributes (`urlHash`, `display`, `id`) and resolved attributes for `link clicked`
  analytics events

## 25.7.3

### Patch Changes

- [#32914](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32914)
  [`878dc4e5239`](https://bitbucket.org/atlassian/atlassian-frontend/commits/878dc4e5239) - Enable
  lozenge action by using showServerActions opt-in OR using feature flag useLozengeAction for
  experiment

## 25.7.2

### Patch Changes

- Updated dependencies

## 25.7.1

### Patch Changes

- [#32589](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32589)
  [`7a58d99e333`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7a58d99e333) - [ux]
  Added error handling for smart link action
- Updated dependencies

## 25.7.0

### Minor Changes

- [#32793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32793)
  [`9c49eef4c87`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9c49eef4c87) - [ux]
  - Add lozenge action to hover preview (wip, opt-in, feature flag)
  - Fix hover preview's action dropdown menu showing behind container
  - Allow setting z-index for portal component inside flexible smart links

## 25.6.1

### Patch Changes

- [#32743](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32743)
  [`72a99128d3e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/72a99128d3e) - Enables
  CardSSR component to send analytics events.

## 25.6.0

### Minor Changes

- [#32541](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32541)
  [`eceb32a564f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eceb32a564f) - [ux]
  This adds a new Flexible UI attribute, `OwnedBy`, which represents who owns a resource.

### Patch Changes

- Updated dependencies

## 25.5.7

### Patch Changes

- [#32330](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32330)
  [`4c046475c1b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c046475c1b) - Fix
  LinkUrl component: it should not show warning for many cases when it does right now (like relative
  path comparasion)

## 25.5.6

### Patch Changes

- Updated dependencies

## 25.5.5

### Patch Changes

- [#32537](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32537)
  [`4b396e5d7eb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4b396e5d7eb) - [ux] Add
  lozenge action to block card (wip, opt-in, feature flag)

## 25.5.4

### Patch Changes

- [#32465](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32465)
  [`19622f395b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19622f395b0) - Connect
  `showServerActions` prop to flexible smart links, surfacing the lozenge dropdown action behind
  feature flag.

## 25.5.3

### Patch Changes

- [#32235](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32235)
  [`da5d5b2dbef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/da5d5b2dbef) - Fire
  link clicked analytics event for LinkUrl component

## 25.5.2

### Patch Changes

- [#32447](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32447)
  [`c2aab8ee44b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c2aab8ee44b) - Add
  lozenge dropdown action to Flexible Smart Link based element lozenge

## 25.5.1

### Patch Changes

- [#32442](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32442)
  [`bcc645691c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bcc645691c5) - Add
  lozenge action feature flag and extract server action for state lozenge from JSON-LD response
- Updated dependencies

## 25.5.0

### Minor Changes

- [#32389](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32389)
  [`5329942b8aa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5329942b8aa) -
  Deprecates analyticsHandler argument of useSmartLinkActions and useSmartLinkReload hooks.

## 25.4.4

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils
- Updated dependencies

## 25.4.3

### Patch Changes

- Updated dependencies

## 25.4.2

### Patch Changes

- [#32236](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32236)
  [`1d38688106e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1d38688106e) - [ux]
  Moved out the implementation of the resolve function from useSmartCardActions into a separate
  internal hook useResolve. Added reload functionality for LozengeAction on a successful update
- [#32360](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32360)
  [`0ee9370595a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ee9370595a) - Update
  json-ld-types
- Updated dependencies

## 25.4.1

### Patch Changes

- [#32105](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32105)
  [`ae2cba07a9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae2cba07a9a) - Removes
  prevented as a clickOutcome analytics attribute value and adds defaultPrevented as a replacement
  attribute.

## 25.4.0

### Minor Changes

- [#32152](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32152)
  [`65b0490a5dc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/65b0490a5dc) -
  Deprecates the export of useSmartLinkAnalytics hook and analyticsEvents prop.

## 25.3.3

### Patch Changes

- [#32170](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32170)
  [`b57c925587f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b57c925587f) - Migrated
  use of `gridSize` to space tokens where possible. There is no expected visual or behaviour change.

## 25.3.2

### Patch Changes

- [#31900](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31900)
  [`fab186f135b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fab186f135b) - Add load
  and update functionality to lozenge action
- Updated dependencies

## 25.3.1

### Patch Changes

- [#31924](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31924)
  [`fa2fb550e4b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa2fb550e4b) - [ux]
  This makes Flexible Block Cards have the same onClick behaviour as the older block card, where the
  passed in onClick behaviour will cause the Smart Card to use `e.preventDefault()`.

## 25.3.0

### Minor Changes

- [#31910](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31910)
  [`4a1604ce132`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4a1604ce132) - Adds a
  new themeMode query param to preview links url from 1P integrators that support different theme
  modes.

## 25.2.1

### Patch Changes

- [#31717](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31717)
  [`03394282a26`](https://bitbucket.org/atlassian/atlassian-frontend/commits/03394282a26) - The
  change migrates `Shimmer` component to use the `Skeleton` component from the common package
- Updated dependencies

## 25.2.0

### Minor Changes

- [#31601](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31601)
  [`aeaf58d2384`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aeaf58d2384) - Change
  adds a new prop on Smart Card `embedIframeUrlType` which allows a user of a Smart Card with the
  `embed` appearance to specify whether the Smart Card embed should use `href` or `interactiveHref`
  in the JSON-LD response.

## 25.1.1

### Patch Changes

- [#31690](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31690)
  [`a3b9ef40d09`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a3b9ef40d09) - [ux]
  Adds white-space style to FlexUI text element

## 25.1.0

### Minor Changes

- [#31299](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31299)
  [`b811f263575`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b811f263575) - Add new
  "showServerActions" prop to SmartCard to show available server actions on inline and block Smart
  Links. This will be used in conjunction with feature flags on the duration of the experiment.

### Patch Changes

- [`32b4bcce640`](https://bitbucket.org/atlassian/atlassian-frontend/commits/32b4bcce640) - Replace
  box-shadow based focus to instead apply outline.
- Updated dependencies

## 25.0.7

### Patch Changes

- [#31388](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31388)
  [`0af4a6b6426`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0af4a6b6426) -
  Dependency update json-ld-types@3.4.0
- Updated dependencies

## 25.0.6

### Patch Changes

- [#31243](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31243)
  [`c85ee838eae`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c85ee838eae) - [ux]
  Added analytics event 'appAccount authStarted' for inline smart card

## 25.0.5

### Patch Changes

- Updated dependencies

## 25.0.4

### Patch Changes

- [#31038](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31038)
  [`de8c6e88424`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de8c6e88424) - flexible
  block card metadata all left aligned

## 25.0.3

### Patch Changes

- [#30722](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30722)
  [`7ae310c744a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ae310c744a) - [ux]
  Updated Flex UI CollaboratorGroup extractor to return list of collaborators

## 25.0.2

### Patch Changes

- [#30583](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30583)
  [`14363bff579`](https://bitbucket.org/atlassian/atlassian-frontend/commits/14363bff579) -
  Formatting change for i18n translations

## 25.0.1

### Patch Changes

- [#30863](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30863)
  [`c687cc0de52`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c687cc0de52) - Add
  lozenge action component (WIP)

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.3.2

### Patch Changes

- [#30266](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30266)
  [`12223b3ee04`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12223b3ee04) - Move
  EditorCardProvider to new package instead of using imports from Link Provider and Smart Card
- Updated dependencies

## 24.3.1

### Patch Changes

- [#30237](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30237)
  [`d0c67f1cc2b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d0c67f1cc2b) -
  Prettier-ignore added to i18n translations

## 24.3.0

### Minor Changes

- [#30188](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30188)
  [`9f903aa9c4e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f903aa9c4e) - Fixes
  rethrow logic in flex ui to not rely on reference to APIError constructor.

## 24.2.0

### Minor Changes

- [#30067](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30067)
  [`ef5f28bfbcb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ef5f28bfbcb) - [ux]
  Support to hide the full screen view button in hover previews was added. A new prop
  'hideHoverCardPreviewButton' was added to FlexibleUiOptions which allows for not showing the
  button in the hover preview shown on flexui cards. A new prop was also added to standlone hover
  card called 'hidePreviewButton' which allows for removing the same button when directly consuming
  hover card.

## 24.1.3

### Patch Changes

- Updated dependencies

## 24.1.2

### Patch Changes

- Updated dependencies

## 24.1.1

### Patch Changes

- [#29932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29932)
  [`ffa4b8db98b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ffa4b8db98b) - Bugfix:
  Hide a vertical scroll bar for a flex UI card in case it's a clickable container and has one line
  title with no paddings

## 24.1.0

### Minor Changes

- [#29331](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29331)
  [`2d2bfdfb0eb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2d2bfdfb0eb) - [ux] A
  support for borderless embed was added. A new prop 'frameStyle' was added which allows user to
  choose one of three styles: 'show', 'hide', 'showOnHover'. The prop isFrameVisible was made
  deprecated and replaced by the new prop.

## 24.0.3

### Patch Changes

- [#29605](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29605)
  [`9e7d94da3cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9e7d94da3cd) - [ux] Fix
  hover preview background colour in dark mode

## 24.0.2

### Patch Changes

- [#29464](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29464)
  [`134bac37edc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/134bac37edc) - [ux]
  Adds the ChecklistProgress element to Flexible Block View's secondary section

## 24.0.1

### Patch Changes

- [#29067](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29067)
  [`4661d4f7f7b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4661d4f7f7b) - Add
  `link clicked` UI event to Smart Card.
- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.14.2

### Patch Changes

- Updated dependencies

## 23.14.1

### Patch Changes

- [#29227](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29227)
  [`4ee60bafc6d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ee60bafc6d) -
  ED-16603: Remove tooltips from VR tests and make them opt in. To opt-in, add `allowedSideEffects`
  when loading the page.

## 23.14.0

### Minor Changes

- [#28932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28932)
  [`eb2e7a0e762`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb2e7a0e762) - Add new
  "showAuthTooltip" prop to SmartCard which shows Auth Tooltip on unauthorised inline Smart Links.
  This allows us to remove product feature flags in the future

### Patch Changes

- Updated dependencies

## 23.13.3

### Patch Changes

- [#29265](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29265)
  [`e5b8a41f4da`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e5b8a41f4da) - Hover
  Preview: Reduce hover content re-rendering

## 23.13.2

### Patch Changes

- [#29088](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29088)
  [`465e0f001fb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/465e0f001fb) -
  Operational analytics event added to the LinkUrl component. It fires when Link Safety Warning
  message shown.

## 23.13.1

### Patch Changes

- [#29018](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29018)
  [`02d341ecf63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02d341ecf63) - [ux] Fix
  copy button tooltip to show Copy link, not Download

## 23.13.0

### Minor Changes

- [#28707](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28707)
  [`67cfd8e13d0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/67cfd8e13d0) - LinkUrl
  component with built-in link safety check added

## 23.12.3

### Patch Changes

- [#28632](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28632)
  [`27b8d8e0b4b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27b8d8e0b4b) - [ux]
  This adds tooltip messages to custom Flexible UI actions. Now, when hovering over custom actions,
  the "content" prop will be displayed in the tooltip. This also affects hover preview actions,
  which now show the tooltip message when hovering over actions inside of the hover preview card.

  Additionally, some changes have been made to Flexible UI block card actions so that the analytics
  fired have the same attribute action type as hover preview's.

## 23.12.2

### Patch Changes

- [#28778](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28778)
  [`2c80995745e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2c80995745e) - Embed
  Preview Modal: Fix title alignment causing by global override (margin-bottom)

## 23.12.1

### Patch Changes

- [#28533](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28533)
  [`59104c1e92f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/59104c1e92f) - [ux] Fix
  message shown in unauthorised Smart Link appearances as per design decision

## 23.12.0

### Minor Changes

- [#27632](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27632)
  [`d5a9fd04c02`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d5a9fd04c02) -
  Analytics to track dwell time and focus on smart links embedded iframes

### Patch Changes

- Updated dependencies

## 23.11.3

### Patch Changes

- [#28455](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28455)
  [`08ef315c46d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08ef315c46d) - [ux] Add
  a copy url button to hover cards.

## 23.11.2

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 23.11.1

### Patch Changes

- [#28316](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28316)
  [`44f83adace3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/44f83adace3) - Add
  documentation for the standalone hover cards on atlaskit.

## 23.11.0

### Minor Changes

- [#28266](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28266)
  [`32aa136af5c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/32aa136af5c) - Hover
  Preview: Add actionable element experiment reload analytics

## 23.10.3

### Patch Changes

- [#27705](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27705)
  [`bca078a37af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bca078a37af) - Bump to
  @emotion v11

## 23.10.2

### Patch Changes

- [#28181](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28181)
  [`cb819660949`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb819660949) - [ux] Add
  a lonzenge to restricted links.

## 23.10.1

### Patch Changes

- [#28125](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28125)
  [`d88eda329c1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d88eda329c1) - seperate
  chunk load errors into it's own analytics event and do retries when lazy loading
  smartcard-urlcardcontent fails

## 23.10.0

### Minor Changes

- [#27837](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27837)
  [`aa44d74bf40`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aa44d74bf40) - Expose a
  new entry point to hover cards at @atlaskit/smart-card/hover-card

## 23.9.3

### Patch Changes

- Updated dependencies

## 23.9.2

### Patch Changes

- Updated dependencies

## 23.9.1

### Patch Changes

- [#27699](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27699)
  [`484be3ed430`](https://bitbucket.org/atlassian/atlassian-frontend/commits/484be3ed430) - This
  adds onResolve back to Flexible Block Card

## 23.9.0

### Minor Changes

- [#27455](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27455)
  [`5c7c532de88`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c7c532de88) - [ux] Add
  showHoverPreview as a ui parameter to allow hover cards on flex ui links.

## 23.8.2

### Patch Changes

- [#28114](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28114)
  [`f3aa608f0ba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3aa608f0ba) - Update
  i18n translations from Traduki

## 23.8.1

### Patch Changes

- [#27983](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27983)
  [`af251caa485`](https://bitbucket.org/atlassian/atlassian-frontend/commits/af251caa485) - Push div
  from hoverCardComponent into hoverCardContent to allow conditional rendering from inside
  hoverCardContent.

## 23.8.0

### Minor Changes

- [#27580](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27580)
  [`d739aa7120c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d739aa7120c) - [ux]
  Analytics is added for Unauthorised view of Hover Card & to Unauthorised view of an Embed card &
  to Unauthorised view of a Block Card

## 23.7.3

### Patch Changes

- [#27562](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27562)
  [`b795ce86cf7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b795ce86cf7) - split
  single underline into two for unauthorized inline smart links

## 23.7.2

### Patch Changes

- [#27720](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27720)
  [`ee1c940ea18`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ee1c940ea18) - Update
  unauth message across all Smart Card appearances

## 23.7.1

### Patch Changes

- [#27669](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27669)
  [`33e0b942925`](https://bitbucket.org/atlassian/atlassian-frontend/commits/33e0b942925) - [ux]
  Flexible Card: Update unauthorised view text messages and connect button

## 23.7.0

### Minor Changes

- [#26872](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26872)
  [`3cae92db2b6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3cae92db2b6) - [ux]
  Introduces ChecklistProgress element, adds to Trello Hover Cards

## 23.6.7

### Patch Changes

- [#27628](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27628)
  [`9110a0daf0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9110a0daf0e) - [ux]
  Added support of different forbidden views for Block Card with Flexible UI

## 23.6.6

### Patch Changes

- [#27655](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27655)
  [`b86cebed4a3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b86cebed4a3) - Hover
  Preview: Update actionable element hover state

## 23.6.5

### Patch Changes

- [#27593](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27593)
  [`0540b6c16a4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0540b6c16a4) - Hover
  Preview: Update action experiment analytics

## 23.6.4

### Patch Changes

- [#27514](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27514)
  [`e402b41fc94`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e402b41fc94) - [ux]
  This change removes the icons on flexible block card actions, and also adds analytics for each of
  the flexible block card actions to maintain parity with the older block card.

## 23.6.3

### Patch Changes

- [#27547](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27547)
  [`b3c2a297df4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b3c2a297df4) - Hover
  Preview: Actionable element experiment: Reload link after embed view modal is closed

## 23.6.2

### Patch Changes

- [#27559](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27559)
  [`ac756b23886`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ac756b23886) - Added
  tooltip for open link in new tab button in hover card

## 23.6.1

### Patch Changes

- [#27206](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27206)
  [`55429f504d6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/55429f504d6) - [ux]
  Change the 'Preview' button text to 'Full screen view' with a matching icon

## 23.6.0

### Minor Changes

- [#27416](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27416)
  [`3626f0cc5c0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3626f0cc5c0) - [ux] An
  unauthorised view was implemented for Hover Card. It will show up if the link is in 'unauthorized'
  state and it will offer a way for a user to connect their account.

### Patch Changes

- Updated dependencies

## 23.5.2

### Patch Changes

- [#27328](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27328)
  [`0b8bfb1a2d9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b8bfb1a2d9) - Force
  http call (and not use cache) when reload action is called
- Updated dependencies

## 23.5.1

### Patch Changes

- [#27236](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27236)
  [`1070e536838`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1070e536838) - [ux]
  Hover Preview: Add experiment for actionable element
- Updated dependencies

## 23.5.0

### Minor Changes

- [#27193](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27193)
  [`9dd3377f9bb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9dd3377f9bb) - [ux]
  This adds support for the new Flexible UI Block Card, added behind a feature flag
  "useFlexibleBlockCard"

### Patch Changes

- Updated dependencies

## 23.4.8

### Patch Changes

- [#27196](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27196)
  [`ca2b5b1a999`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ca2b5b1a999) - [ux] fix
  Safari opening downloads in the same tab

## 23.4.7

### Patch Changes

- Updated dependencies

## 23.4.6

### Patch Changes

- [#27073](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27073)
  [`efa366b6ed6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/efa366b6ed6) - Upgrade
  json-ld-types from 3.1.0 to 3.2.0
- Updated dependencies

## 23.4.5

### Patch Changes

- [#27237](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27237)
  [`d2d705badea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2d705badea) - [ux]
  Small fix for the Footer Block that will be used in unresolved states of Block Card with Flexible
  UI.

## 23.4.4

### Patch Changes

- [#27141](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27141)
  [`655a52b4c06`](https://bitbucket.org/atlassian/atlassian-frontend/commits/655a52b4c06) - [ux]
  Update Flex-UI unauthorised views to include provider name

## 23.4.3

### Patch Changes

- [#27191](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27191)
  [`85de18a2d79`](https://bitbucket.org/atlassian/atlassian-frontend/commits/85de18a2d79) - [ux]
  Enable text wrapping in contents of unresolved views and allow scrolling in when embed size is
  small.

## 23.4.2

### Patch Changes

- [#27081](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27081)
  [`306c81c6551`](https://bitbucket.org/atlassian/atlassian-frontend/commits/306c81c6551) - [ux]
  Added unresolved views for a Flexible Block card. At the moment these views are not exposed, but
  they will be used when a Block Card is replaced with Flexible UI.

## 23.4.1

### Patch Changes

- [#26884](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26884)
  [`9dd78d9e76e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9dd78d9e76e) - [ux]
  Update button text on inline card unauthorised view to include provider name

## 23.4.0

### Minor Changes

- [#26746](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26746)
  [`a86403e5e0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a86403e5e0e) - [ux]
  This PR adds more actions for use in Flexible UI Smart Links. These are PreviewAction, ViewAction
  and DownloadAction, and correspond to their Block card counterparts.

  These, unlike the existing actions, will only render when the data for them is available.
  Therefore, the onClick for these actions are optional.

  Usage:

  ```TSX
  const actions = [
    {
      name: ActionName.PreviewAction,
      onClick: () => console.log('Preview action!'), // will run in addition to normal Preview Action
      ...options,
    },
    {
      name: ActionName.ViewAction,
      onClick: () => console.log('View action!'), // will run in addition to normal View Action
      ...options,
    },
    {
      name: ActionName.DownloadAction,
      onClick: () => console.log('Download action!'), // will run in addition to normal Download Action
      ...options,
    },
  ]

  <Card>
    <TitleBlock actions={actions}>
  </Card>
  ```

## 23.3.1

### Patch Changes

- [#26811](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26811)
  [`6533e448c53`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6533e448c53) - [ux]
  Embed: Update unauthorised view text messages and use provider image if available
- Updated dependencies

## 23.3.0

### Minor Changes

- [#26834](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26834)
  [`be7ac1e0d9b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be7ac1e0d9b) - Add
  `hideRetry` optional prop to TitleBlock element to allow customers to optout from any retry
  buttons to be shown (like "connect to preview" or "Can't find link" or "Restricted link, try
  another account")

## 23.2.0

### Minor Changes

- [#26689](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26689)
  [`5a2432bf917`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5a2432bf917) - [ux]
  Adds metadata to hover smart cards resolved by trello-object-provider

## 23.1.4

### Patch Changes

- [#26701](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26701)
  [`e6d8d32e33e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6d8d32e33e) - [ux]
  Update token usages in the loading shimmer effect to be smoother for inline cards. Updated
  appearances only visible in applications configured to use the new Tokens API (currently in
  alpha).

## 23.1.3

### Patch Changes

- [#25507](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25507)
  [`558e0af2263`](https://bitbucket.org/atlassian/atlassian-frontend/commits/558e0af2263) - Embed
  Preview: Clean up experiment

## 23.1.2

### Patch Changes

- [#26582](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26582)
  [`5bdea3e4375`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5bdea3e4375) - Re
  register card when redux store is recreated

## 23.1.1

### Patch Changes

- [#26241](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26241)
  [`d2cde0ebdfd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2cde0ebdfd) - fix
  editor cypress tests and delete media cypress tests
- [#26451](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26451)
  [`8f95d913495`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8f95d913495) - Smart
  Link: Add default view to inline/block/embed appearance

## 23.1.0

### Minor Changes

- [#25527](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25527)
  [`b3ba198b928`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b3ba198b928) - [ux]
  Adds attachment count widget to metadata section

## 23.0.2

### Patch Changes

- [#25967](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25967)
  [`6af519d2a17`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6af519d2a17) - Upgrade
  json-ld-types from 3.0.2 to 3.1.0
- Updated dependencies

## 23.0.1

### Patch Changes

- [#26357](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26357)
  [`3b30fc47274`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b30fc47274) - Smart
  Link card state fix relating to an issue with returning old state if url changes to the one
  already present in the store.

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.4.0

### Minor Changes

- [#26080](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26080)
  [`b5278b469b8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b5278b469b8) - [ux]
  Allow rendering custom preview of embeds in forbidden view

## 22.3.2

### Patch Changes

- [#26229](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26229)
  [`d4f3f7afbe4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4f3f7afbe4) - [ux]
  Smart Links: Change date format of the Flexible Smart Links' CreatedOn and ModifiedOn element to
  short month to better accommodate smaller space, including but not limited to Hover Preview.

## 22.3.1

### Patch Changes

- [#25951](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25951)
  [`829baeda46d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/829baeda46d) - [ux]
  Update token usages in the loading shimmer effect on inline cards.

## 22.3.0

### Minor Changes

- [#24710](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24710)
  [`b31cdf70f6e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b31cdf70f6e) - Updates
  `@emotion/core` v10 to `@emotion/react` v11. There is no expected behaviour change.

### Patch Changes

- Updated dependencies

## 22.2.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`
- Updated dependencies

## 22.2.0

### Minor Changes

- [#24742](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24742)
  [`9a0c1c39d27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a0c1c39d27) - Rethrow
  errors from child component of smart-card so all non API errors will be handed to parent of
  smart-card

## 22.1.2

### Patch Changes

- [#24818](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24818)
  [`46059beebbf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/46059beebbf) - -
  include **tests_external** in build
  - replace usage of @local-cypress package with @cypress
  - bump @cypress from ^6.4.0 to ^7.7.0
  - import cypress types into @atlaskit/in-product-testing tsconfig

## 22.1.1

### Patch Changes

- [#24004](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24004)
  [`9c7cc4139ec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9c7cc4139ec) -
  Partially remove Lozenge CSS override which conflicts with updated Lozenge styling.
- Updated dependencies

## 22.1.0

### Minor Changes

- [#24522](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24522)
  [`c908307ef8e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c908307ef8e) - Embed
  Preview: Update embed preview modal analytics

## 22.0.0

### Major Changes

- [#24526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24526)
  [`e2bd5c50884`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e2bd5c50884) - This PR
  changes how Smart Link Analytics events are defined. Analytics events now use object args rather
  than inline arguments.

  Previously:

  ```
      const analytics = useSmartLinkAnalytics(
          url,
          analyticsHandler,
          undefined,
          location,
      );
      analytics.ui.cardClickedEvent(
          id,
          'block',
          'resolved',
          'this-is-a-test-definition-id',
          'this-is-a-test-extension-key',
      );
  ```

  After change:

  ```
      const analytics = useSmartLinkAnalytics(
          url,
          analyticsHandler,
          undefined,
          location,
      );
      analytics.ui.cardClickedEvent({
          id,
          display: 'block',
          status: 'resolved',
          definitionId: 'this-is-a-test-definition-id',
          extensionKey: 'this-is-a-test-extension-key',
      });
  ```

## 21.3.0

### Minor Changes

- [#24246](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24246)
  [`1c76ddcd2f3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1c76ddcd2f3) - [ux]
  Flex-UI: - Add props to generic block: - onRender - onTransitionEnd - blockRef HoverCard: - use
  the above properties in Hover Card to apply transition to preview block and fallback to snippet

## 21.2.0

### Minor Changes

- [#24391](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24391)
  [`d2439a3c65d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2439a3c65d) - [ux]
  Embed Preview Modal: Add experiment modal with new UX and resize functionality (behind feature
  flag)

### Patch Changes

- [#24530](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24530)
  [`6dd64ce82a8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6dd64ce82a8) - [ux]
  This changes icon loading for Flexible Smart Links. Previously, all
  `@atlaskit/icon-file-type/glyph/` icons in Flexible Smart Links would be loaded asynchronously.
  This change makes it so that the `@atlaskit/icon-file-type/glyph/blog` and
  `@atlaskit/icon-file-type/glyph/document`icons load synchronously in order to better support SSR
  use cases.
- Updated dependencies

## 21.1.4

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.
- Updated dependencies

## 21.1.3

### Patch Changes

- [#24442](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24442)
  [`d0b3a262e03`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d0b3a262e03) - [ux]
  Embed Preview: Update the new embed preview modal UX
  - Make title smaller
  - Reduce gap between element
  - Hide resize button on smaller screen

## 21.1.2

### Patch Changes

- [#24344](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24344)
  [`a024e3c77ec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a024e3c77ec) - Embed
  Preview: Add embed preview modal (WIP)

## 21.1.1

### Patch Changes

- [#24162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24162)
  [`e6a3654a137`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6a3654a137) - Fix bug
  where smart cards used `elevation.surface` instead of `elevation.surface.raised` design tokens for
  card backgrounds.

## 21.1.0

### Minor Changes

- [#24174](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24174)
  [`fa7f42de6c0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa7f42de6c0) - Flexible
  UI: Add onActionMenuOpenChange on TitleBlock to detect action dropdown menu open/close

## 21.0.4

### Patch Changes

- [#24078](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24078)
  [`4347099f4ba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4347099f4ba) - [ux]
  Blue highlight is removed for when a user right-clicks on a Flex UI Smart Link

## 21.0.3

### Patch Changes

- [#24043](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24043)
  [`a657fbfe5e1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a657fbfe5e1) - [ux]
  Flexible UI: Fix action menu and its tooltip not disappear after an action is clicked

## 21.0.2

### Patch Changes

- [#23789](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23789)
  [`0a08e95af20`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0a08e95af20) - fix bug
  where scrolling onto an inline link opens hover card in unexpected locations

## 21.0.1

### Patch Changes

- [#23740](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23740)
  [`919a3124eb8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/919a3124eb8) - turn off
  autofocus for hover card

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.1.4

### Patch Changes

- [#23638](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23638)
  [`8df009f4313`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8df009f4313) - fix
  metadata status for prefetching

## 20.1.3

### Patch Changes

- [#23600](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23600)
  [`7c0644e5daf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7c0644e5daf) - fix on
  mouse hover functionality for hover cards

## 20.1.2

### Patch Changes

- [#23043](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23043)
  [`0fb4cccede9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0fb4cccede9) - add on
  mouse hover to hover card

## 20.1.1

### Patch Changes

- [#23452](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23452)
  [`59469f2ed1c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/59469f2ed1c) - Add
  loading state for hover previews

## 20.1.0

### Minor Changes

- [#23385](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23385)
  [`58eb89c70f5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/58eb89c70f5) - Add
  onError callback on Card component. The callback is triggered when Card component unable to
  resolve the link.

  Return statuses are errored, fallback, forbidden, not_found and unauthorized.

  Usage

  ```typescript
  const onError = (data: { status: string; url: string }) => {};

  <Card appearance="inline" onError={onError} url="https://link-url" />;
  ```

### Patch Changes

- [#22592](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22592)
  [`e15410365b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e15410365b2) - - export
  types/functions in linking common to be used in smart card
  - add flag to card action to override re-using previous 'resolved' state

  - add prop to cardState which reflects the metadata state, can be pending, resolved or errored

  - modified reducer and dispatchers to handle these new props

- Updated dependencies

## 20.0.6

### Patch Changes

- [#23362](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23362)
  [`afb579e5778`](https://bitbucket.org/atlassian/atlassian-frontend/commits/afb579e5778) - Flexible
  UI: Fix styling on MetadataBlock and FooterBlock in Firefox and Safari browser

## 20.0.5

### Patch Changes

- [#23192](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23192)
  [`6e4810f82c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e4810f82c3) - wrap
  hover preview in error boundary and emit failure event

## 20.0.4

### Patch Changes

- [#23305](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23305)
  [`2a5cc0d4297`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2a5cc0d4297) - Block:
  Update pull request link avatar to author (attributedTo)

## 20.0.3

### Patch Changes

- [#22642](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22642)
  [`4c2c26ca270`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c2c26ca270) - Fix
  regression in logos in BlockCard footers in preview mode cuased by the `appearance` prop.
- [`d4133fe0edc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4133fe0edc) - Fix
  regression in logos in BlockCard footers caused by inheriting ProseMirror styles after a change in
  @atlaskit/logo internals.
- Updated dependencies

## 20.0.2

### Patch Changes

- [#23227](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23227)
  [`12950ccea1b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12950ccea1b) - Hover
  Preview: Stop hover preview from propagating click event to parent element

## 20.0.1

### Patch Changes

- [#23170](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23170)
  [`3e4f8e1490a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e4f8e1490a) - Hover
  Preview: Fix Hover Preview shows on top of Preview modal

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.2.0

### Minor Changes

- [#23000](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23000)
  [`cd5e63258cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd5e63258cd) - Moved
  extractors to linking-common/extractors

### Patch Changes

- Updated dependencies

## 19.1.31

### Patch Changes

- [#22856](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22856)
  [`34d17437062`](https://bitbucket.org/atlassian/atlassian-frontend/commits/34d17437062) - Flexible
  UI: Add DueOn element Hover Preview: Update Atlas metadata

## 19.1.30

### Patch Changes

- [#22717](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22717)
  [`3a2bc5af606`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3a2bc5af606) - Flexible
  UI: Add pull request source and target branch element (text) Hover Preview: Update Bitbucket
  metadata for pull request link

## 19.1.29

### Patch Changes

- [#23045](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23045)
  [`acfb4cbb01f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/acfb4cbb01f) - set
  hover card z-index to 511 to go over issue view modal

## 19.1.28

### Patch Changes

- [#22959](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22959)
  [`455538b6a3f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/455538b6a3f) - use
  useFeatureFlag hook to get hover preview FF

## 19.1.27

### Patch Changes

- [#22105](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22105)
  [`98d3f88e428`](https://bitbucket.org/atlassian/atlassian-frontend/commits/98d3f88e428) - This PR
  adds external element typings for Flexible UI metadata. This means code completion will now be
  available when an element has a prop that can be overridden. As of this PR, these are the
  `CreatedOn` and `ModifiedOn` elements, which now accept some `text` which will override the
  existing text.

  This PR also exposes the overrideCss prop, allowing integrators to supply any CSS for their
  elements.

## 19.1.26

### Patch Changes

- [#22869](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22869)
  [`00c79cca5b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/00c79cca5b0) - hover
  card white space changes

## 19.1.25

### Patch Changes

- [#22836](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22836)
  [`de8de71a806`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de8de71a806) - Hover
  Preview: Fix Hover Preview analytics event details get applied to other Smart Links analytics
- [#22879](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22879)
  [`ae023956743`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae023956743) - Smart
  Links Analytics types are exported to allow their usage from outside of the package

## 19.1.24

### Patch Changes

- [#22808](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22808)
  [`cd729a0a41b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd729a0a41b) -
  [ux][ed-15030] Set the background color of smart cards properly in dark mode

## 19.1.23

### Patch Changes

- [#22476](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22476)
  [`f538640e3a5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f538640e3a5) - fix:
  Previously the .reload() action would not propagate changes through to the smart-card state in
  some scenarios. This has been amended by making it an explicit Redux action.
- Updated dependencies

## 19.1.22

### Patch Changes

- [#22366](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22366)
  [`c6978e3a40c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c6978e3a40c) - This
  update adds Destination product and subproduct (core, servicedesk, software, etc.) analytics now
  available in the Smart Link ui card clicked event. At the time of writing, only Jira links have
  this functionality.

## 19.1.21

### Patch Changes

- [#22383](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22383)
  [`b39f43e68c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b39f43e68c3) - [ux]
  Hover Preview: Add CreatedBy to 3P link metadata

  [ux] Flexible UI: Text based elements now wrap and truncate within metadata group.

## 19.1.20

### Patch Changes

- [#22447](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22447)
  [`0b7abdcf058`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b7abdcf058) - Flexible
  UI: Fix PreviewBlock not showing image loading skeleton

## 19.1.19

### Patch Changes

- [#22266](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22266)
  [`f7aedc6cf7d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f7aedc6cf7d) - [ux] A
  new element 'LatestCommit' was added in FlexibleUI for Smart Links. It displays the latest commit
  of a repository. Version of package 'json-ld-types' was upgraded to 2.4.2
- Updated dependencies

## 19.1.18

### Patch Changes

- [#22197](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22197)
  [`b26dd70a1e6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b26dd70a1e6) - This PR
  adds the ability for an integrator to provide a string via `placeholder` which will be displayed
  instead of the url while the CardWithURLContent component is not mounted (i.e. not currently being
  observed). This should help with performance use cases where some text is required to be displayed
  before the full Smart Link component is rendered.

  Usage:

  ```Typescript
  // This will render the string "spaghetti" before the Smart Link is loaded.
  <Card url={url} appearance='inline' placeholder='spaghetti'/>
  ```

## 19.1.17

### Patch Changes

- [#22247](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22247)
  [`46f6c1a70e3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/46f6c1a70e3) - Hover
  Preview: Improve analytics and update Flexible UI usage within Hover Preview

## 19.1.16

### Patch Changes

- [#22225](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22225)
  [`47058879f49`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47058879f49) - [ux]
  Text customisation made possible for Flexible UI fields “ModifiedOn“ & “CreatedOn" (example:
  <TitleBlock metadata={[ { name: ElementName.CreatedOn, text: 'Last commit on' }]} />)

## 19.1.15

### Patch Changes

- [#22201](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22201)
  [`23445a4d2ca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/23445a4d2ca) - Hover
  Preview: Update analytics details

## 19.1.14

### Patch Changes

- [#21912](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21912)
  [`9d57264a033`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d57264a033) - This
  update adds an exposed analytics hook, which will pave the way for future usage of Smart Link
  analytics outside of the smart-card component.

  # Usage of `useSmartLinkAnalytics`

  You can now use `useSmartLinkAnalytics` to create and modify a set of analytics events for the
  `Card` component to consume.

  ```Typescript

  const CardComponentWithDifferentAnalytics = () => {

    // You can now supply a location, and this will be used in all events.
    const location = 'this-is-a-test-product';

    // id is optional, but with CRUD operations, you can persist this to keep analytics events related to one link.
    const id = 'test-id';

    // By default, all events will be supplied with location and id as a fallback.
    // Calling an event will send it with the default Smart Links analytics channel
    const analytics = useSmartLinkAnalytics(
      url,
      analyticsHandler,
      id,
      location,
    );

    // You can now use all the analytics that Smart Links uses like so:
    analytics.ui.cardClickedEvent(id, "block", "resolved");

    // You can also override an existing event:
    // WARNING: Please reach out to #help-linking-platform before modifying events!
    analytics.ui.renderSuccessEvent = () => {console.log("spaghetti rendered!")};

    // Finally, pass your props in as below!
    return (
      <Card id={id} url={url} appearance="block" analyticsEvents={analytics} />
    );
  }

  ```

  This update also contains a minor update regarding `location` and `status` for two events. They
  are now as follows:

  #### `ui.cardClickedEvent`
  - Now contains `location` as described by the `useSmartLinkAnalytics` hook.
  - Now is fired in `unauthorized`, `errored` and `forbidden` states, with the `status` attribute
    representing the state of the event.

  #### `ui.renderSuccessEvent`
  - Now contains the `status` attribute, representing the state of the event (`unauthorized`,
    `errored`, `resolved`, etc.)

## 19.1.13

### Patch Changes

- [#22005](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22005)
  [`a575379772a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a575379772a) - Hover
  Preview: Update z-index

## 19.1.12

### Patch Changes

- [#21570](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21570)
  [`b68e80d658f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b68e80d658f) - add
  hover previews feature flag
- Updated dependencies

## 19.1.11

### Patch Changes

- [#21885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21885)
  [`7833a526777`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7833a526777) - -
  Transfer i18n from @atlaskit/media-ui to @atlaskit/smart-card
  - Remove @atlaskit/media-ui dependency

## 19.1.10

### Patch Changes

- [#21922](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21922)
  [`009e3475b29`](https://bitbucket.org/atlassian/atlassian-frontend/commits/009e3475b29) -
  Duplicate isIntersectionObserverSupported from media-ui to smart-card

## 19.1.9

### Patch Changes

- [#21743](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21743)
  [`003ac36263e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/003ac36263e) - Flexible
  UI: Fix preview block showing white space below image in Safari

## 19.1.8

### Patch Changes

- [#21778](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21778)
  [`81968c216ce`](https://bitbucket.org/atlassian/atlassian-frontend/commits/81968c216ce) - Flexible
  UI: Fix clickableContainer not triggering analytics event

## 19.1.7

### Patch Changes

- [#21700](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21700)
  [`08bdfa654e2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08bdfa654e2) - Flexible
  UI: Add option to hide link tooltip on TitleBlock.

## 19.1.6

### Patch Changes

- [#21676](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21676)
  [`28410ec919d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/28410ec919d) - Flexible
  UI: Passing JsonLD response on authFlow disabled
- Updated dependencies

## 19.1.5

### Patch Changes

- [#21558](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21558)
  [`db78a813922`](https://bitbucket.org/atlassian/atlassian-frontend/commits/db78a813922) - Add
  error handling to smart-card ssr component

## 19.1.4

### Patch Changes

- [#21625](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21625)
  [`cd2e7183aa5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd2e7183aa5) - Flexible
  UI: Fix action tooltips not displayed on hover

## 19.1.3

### Patch Changes

- [#21611](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21611)
  [`3de372f6670`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3de372f6670) - Hover
  Previews: use black flex-ui theme

## 19.1.2

### Patch Changes

- [#21520](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21520)
  [`3a0fdf3c651`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3a0fdf3c651) - change
  hover previews to show preview over snippet when its available

## 19.1.1

### Patch Changes

- Updated dependencies

## 19.1.0

### Minor Changes

- [#20721](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20721)
  [`6b7ba46a96b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b7ba46a96b) -
  [MEX-1456] Remove unused infinite scroll from Media-UI and Remove lodash from Media package

### Patch Changes

- [`7c926026ca3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7c926026ca3) - Adds
  testId to FlexibleCard test.
- Updated dependencies

## 19.0.4

### Patch Changes

- [#21469](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21469)
  [`3eea7c153d6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3eea7c153d6) - Handle
  onResolve prop from smart-card in flexible-card and use the prop inside hover-card to dynamically
  update popup positioning

## 19.0.3

### Patch Changes

- [#20394](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20394)
  [`cae40e59c49`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cae40e59c49) - Show
  relative date for dates less then 7 days away (flexible ui)

## 19.0.2

### Patch Changes

- [#21353](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21353)
  [`f3026520fc6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3026520fc6) - Fix long
  tti times for UFO smart-link-rendered experience

## 19.0.1

### Patch Changes

- [#21392](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21392)
  [`49f905e71e5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/49f905e71e5) - Flexible
  UI: Add API document and update prop types.

## 19.0.0

### Major Changes

- [#20562](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20562)
  [`6ee499cbb73`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee499cbb73) - - Add
  @atlaskit/link-provider as peerDependency.
  - Use Provider/Client from @atlaskit/link-provider and remove local version.
  - Re export moved things from @atlaskit/link-provider to make adoption easier

  These changes are needed in order to make future adoption of smart-card easier from consumers and
  to mitigate breaking changes.

  ### Before

  ```
  import { Provider, Client, Card } from '@atlastkit/smart-card'

  <Provider client={new Client()}>
    <Card />
  </Provider>
  ```

  ### Before

  ```
  import { Provider, Client } from '@atlastkit/link-provider'
  import { Card } from '@atlastkit/smart-card'

  <Provider client={new Client()}>
    <Card />
  </Provider>
  ```

### Patch Changes

- Updated dependencies

## 18.0.22

### Patch Changes

- [#20973](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20973)
  [`8b9f08cbc1c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b9f08cbc1c) - [ux]
  Default representation for Slack links was changed from 'block' to 'inline'
- [#21186](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21186)
  [`f4811ca8c6a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f4811ca8c6a) - add
  provider based metadata to hover previews

## 18.0.21

### Patch Changes

- [#21170](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21170)
  [`ffaf122189e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ffaf122189e) - Flexible
  UI: TitleBlock is now composory to display Flexible UI on Smart Links

## 18.0.20

### Patch Changes

- [#21142](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21142)
  [`451f99db28a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/451f99db28a) - Flexible
  UI: Improve link title truncate to support url string

## 18.0.19

### Patch Changes

- [#21019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21019)
  [`c09b670ffa1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c09b670ffa1) - Flexible
  UI: Add container clickable option and improve keyboard navigation

## 18.0.18

### Patch Changes

- [#21091](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21091)
  [`63f6330be06`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63f6330be06) - [ux]
  Flexible UI: Change loading spinner on resolving view to loading skeleton

## 18.0.17

### Patch Changes

- [#21014](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21014)
  [`79b365c3757`](https://bitbucket.org/atlassian/atlassian-frontend/commits/79b365c3757) - [ux] If
  the "authFlow: disabled" prop is provided on the Smart Card Provider, then the call to action to
  authenticate forbidden links will also be disabled (in addition to the existing behaviour where
  only unauthenticated links have the call to action disabled).

## 18.0.16

### Patch Changes

- [#20590](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20590)
  [`63d05619104`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63d05619104) - [ux]
  Instrumented `@atlaskit/smart-card` with the new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

## 18.0.15

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`c2a240de738`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c2a240de738) - Add
  inline documentation for Flexible UI
- [`6976489a51a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6976489a51a) - Flexible
  UI: Enable css override for actions
- [`7d4e18ffddb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d4e18ffddb) -
  instrument analytics events for hover card
- [`a123e96fc62`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a123e96fc62) - expose
  prop on smart card
- [`5af3b7aba2a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5af3b7aba2a) - Flexible
  UI: Fix icon-only action padding
- [`3e19e206713`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e19e206713) - Flexible
  UI: Enable css override on elements
- [`750cb867124`](https://bitbucket.org/atlassian/atlassian-frontend/commits/750cb867124) - Flexible
  UI: Enable css override on blocks

## 18.0.14

### Patch Changes

- [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 18.0.13

### Patch Changes

- Updated dependencies

## 18.0.12

### Patch Changes

- [#20479](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20479)
  [`b90896c18cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b90896c18cd) - move
  helpers and types to @atlaskit/linking-common and import them

## 18.0.11

### Patch Changes

- [#20258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20258)
  [`ec98e2d8ebc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ec98e2d8ebc) - feat:
  Expose `useSmartLinkReload` hook.

  ### Example Usage

  As a consumer if you want to be able to reload the data backing a Smart Link, you may do:

  ```tsx
  export const MyComponent = () => {
  	const reloader = useSmartLinkReload(url, analytics);

  	return (
  		<MyInterfaceItem>
  			<Card />
  			<Button text="Retry" onClick={reloader} />
  		</MyInterfaceItem>
  	);
  };
  ```

## 18.0.10

### Patch Changes

- [#20227](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20227)
  [`b687926f768`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b687926f768) - Fix bug
  where individual action item was not hidden by default with showActionOnHover flag

## 18.0.9

### Patch Changes

- [#20257](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20257)
  [`6adaa6b5c18`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6adaa6b5c18) - Updated
  default renderer onClick to not fire on a Flexible UI link to prevent links from being openned
  twice

## 18.0.8

### Patch Changes

- [#20229](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20229)
  [`d9b55e7cd29`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d9b55e7cd29) - Add
  classname for placeholder element that is shown while we load js module

## 18.0.7

### Patch Changes

- [#20143](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20143)
  [`1f377bd17a4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1f377bd17a4) - Added
  open in new tab action to titleblock and refactored tests

## 18.0.6

### Patch Changes

- [#20127](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20127)
  [`9945f8983f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9945f8983f0) -
  TitleBlock now has "anchorTarget" property

## 18.0.5

### Patch Changes

- [#20121](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20121)
  [`54d8579fe05`](https://bitbucket.org/atlassian/atlassian-frontend/commits/54d8579fe05) - Flexible
  UI: Reduce link title font weight

## 18.0.4

### Patch Changes

- [#19947](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19947)
  [`dd4ae8205d1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dd4ae8205d1) - Add
  actions for non-resolved view of flexible ui

## 18.0.3

### Patch Changes

- [#20029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20029)
  [`7dc2fb8eb8b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7dc2fb8eb8b) - Handle
  exceptions coming from client

## 18.0.2

### Patch Changes

- [#20055](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20055)
  [`cff21812950`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cff21812950) - add
  smart link actions to footer of hover card, plus small styling changes

## 18.0.1

### Patch Changes

- [#19884](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19884)
  [`75c16ae4964`](https://bitbucket.org/atlassian/atlassian-frontend/commits/75c16ae4964) - refactor
  code to use atlaskit/popup instead of atlaskit/tooltip as a base component

## 18.0.0

### Major Changes

- [#19618](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19618)
  [`dd429d9fdca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dd429d9fdca) - [ux]
  EDM-2822: Fix smart link wraps just after the icon

### Patch Changes

- [`fb1cf506701`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fb1cf506701) - [ux]
  ED-14487: polyfill ResizeObserver and IntersectionObserver for unit tests, but mock
  isIntersectionObserverSupported() for tests related to smart-cards
- Updated dependencies

## 17.7.12

### Patch Changes

- [#19883](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19883)
  [`f9bbe6d0a56`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f9bbe6d0a56) - Add
  View, Vote and React badge elements

## 17.7.11

### Patch Changes

- [#19727](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19727)
  [`ca8c8db1440`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ca8c8db1440) - Flexible
  UI: Add separator between text/date-time elements

## 17.7.10

### Patch Changes

- [#19735](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19735)
  [`e04b58c623e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e04b58c623e) - Add
  EditAction

## 17.7.9

### Patch Changes

- [#19689](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19689)
  [`63d4f963f72`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63d4f963f72) - Flexible
  UI: Set PreviewBlock image aspect ratio to 16:9

## 17.7.8

### Patch Changes

- [#18523](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18523)
  [`d75ce5b847d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d75ce5b847d) - Add link
  click analytics to flexible ui title block component

## 17.7.7

### Patch Changes

- [#19669](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19669)
  [`c01f6404d0c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c01f6404d0c) - Add
  ability to trigger actions for a Smart Link from outside of the Smart Link card.

  Example usage:

  ```tsx
  import { useSmartLinkActions } from '@atlaskit/smart-card/hooks';

  const ExampleToolbar = () => {
  	const actions = useSmartLinkActions({
  		url,
  		appearance: 'block',
  		analyticsHandler: analytics,
  	});

  	return (
  		<ExampleToolbarWrapper>
  			{actions.map((action) => (
  				<Tooltip content={action.text}>
  					<ExampleToolbarItem key={action.id} onClick={action.invoke}>
  						{idToIcon[action.id] ?? action.id}
  					</ExampleToolbarItem>
  				</Tooltip>
  			))}
  		</ExampleToolbarWrapper>
  	);
  };
  ```

## 17.7.6

### Patch Changes

- [#19706](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19706)
  [`0e5c8b501d6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0e5c8b501d6) - add test
  for when hover preview prop is not provided to inline card

## 17.7.5

### Patch Changes

- [#19700](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19700)
  [`b89ef291fb9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b89ef291fb9) -
  EDM-2902: Move common component out of BlockCard

## 17.7.4

### Patch Changes

- [#19644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19644)
  [`ff7b1126682`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff7b1126682) - Set up
  base component and relevant tests for hover previews

## 17.7.3

### Patch Changes

- [#19661](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19661)
  [`474d69913ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/474d69913ef) - Title
  block can have an action visible only on hover

## 17.7.2

### Patch Changes

- [#19436](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19436)
  [`9066a1e8154`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9066a1e8154) -
  EDM-2926: Add title override for title block

## 17.7.1

### Patch Changes

- [#19441](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19441)
  [`123201c5105`](https://bitbucket.org/atlassian/atlassian-frontend/commits/123201c5105) - Add
  ability to add custom action item

## 17.7.0

### Minor Changes

- [#19019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19019)
  [`924aa854655`](https://bitbucket.org/atlassian/atlassian-frontend/commits/924aa854655) - Replaced
  deprecated dependency with @atlaskit/droplist and @atlaskit/item with @atlaskit/dropdown-menu in
  block card actions list
- [`fb15a8a421c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fb15a8a421c) - move
  smart-card views and helpers from media-ui into smart-card

### Patch Changes

- Updated dependencies

## 17.6.0

### Minor Changes

- [#19341](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19341)
  [`0cab291e19e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0cab291e19e) - Add
  "more" and dopdown for actions when there is more then 2

## 17.5.3

### Patch Changes

- [#19339](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19339)
  [`e68f0f554fa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e68f0f554fa) - remove
  mousedown handler for inline links and add a vr test for the logic

## 17.5.2

### Patch Changes

- [#19307](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19307)
  [`0fb7e85e70a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0fb7e85e70a) - Flexible
  UI: Add PreviewBlock

## 17.5.1

### Patch Changes

- [#19296](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19296)
  [`238facb8e1a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/238facb8e1a) - Flexible
  UI: Add Preview element

## 17.5.0

### Minor Changes

- [#19243](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19243)
  [`be8dc55e85d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be8dc55e85d) - [ux] Add
  Footer block

## 17.4.3

### Patch Changes

- [#19213](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19213)
  [`5a50882a528`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5a50882a528) - Flexible
  UI: Remove safeToken function

## 17.4.2

### Patch Changes

- [#19191](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19191)
  [`c8285bdcde4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c8285bdcde4) - Flexible
  UI: Add SnippetBlock

## 17.4.1

### Patch Changes

- [#19085](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19085)
  [`ecf130ca7d8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ecf130ca7d8) - Flexible
  UI: Remove check on Smart Links appearance

## 17.4.0

### Minor Changes

- [#19175](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19175)
  [`392b7d2b98f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/392b7d2b98f) - Add
  Provider element

## 17.3.2

### Patch Changes

- [#19107](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19107)
  [`02ed34221ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02ed34221ef) - Flexible
  UI: Add Snippet element

## 17.3.1

### Patch Changes

- [#19029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19029)
  [`66dc86e0331`](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dc86e0331) - Flexible
  UI: Check for null element

## 17.3.0

### Minor Changes

- [#19028](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19028)
  [`dab29fc6697`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dab29fc6697) - [ux]
  Flexible UI: AvatarGroup sizing updated for small and medium size

### Patch Changes

- [#19023](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19023)
  [`25408fac413`](https://bitbucket.org/atlassian/atlassian-frontend/commits/25408fac413) - Flexible
  UI: Add MetadataBlock example

## 17.2.1

### Patch Changes

- [#18831](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18831)
  [`1d701660954`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1d701660954) -
  Refactored deleteAction into a re-usable action component

## 17.2.0

### Minor Changes

- [#18951](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18951)
  [`3200ce3abc5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3200ce3abc5) - Flexible
  UI: Add MetadataBlock

## 17.1.0

### Minor Changes

- [#18526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18526)
  [`c73cde16d49`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c73cde16d49) - [ux]
  Jira Work Management (JWM) List and Board view links will be converted into smart link embed by
  default
- [`948a410185b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/948a410185b) - [ux] New
  elements were added ModifiedOn and CreatedOn
- [`6648e62bbfe`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6648e62bbfe) - ###
  Expose smart-card SSR component

  There is a new entry point in place for SSR which keeps the same API as the existing one, and can
  be used like:

  ```
  import { CardSSR } from '@atlaskit/smart-card/ssr'

  <CardSSR
    url="http://atlassian.com"
    appearance="inline"
  />
  ```

- [`7f0d83f7a05`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7f0d83f7a05) - Remove
  Styled Components from smart-card

### Patch Changes

- [`3c4e3cf2bd3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c4e3cf2bd3) - Flexible
  UI: Update sizing and styling
- [`15b67162087`](https://bitbucket.org/atlassian/atlassian-frontend/commits/15b67162087) - Flexible
  UI: Add LinkIcon element
- [`a53d41a0d93`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a53d41a0d93) - Flexible
  UI: Add TitleBlock error views
- [#16752](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16752)
  [`12943538dde`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12943538dde) - Flexible
  UI: Add element - Title
- [`a46aabfcc71`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a46aabfcc71) - Flexible
  UI: TitleBlock metadata
- [`8e1979f21ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8e1979f21ef) - Flexible
  UI: Update action styling and sizing
- [`be56b069142`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be56b069142) - Flexible
  UI: Add element type Text
- [`6b6fa61b644`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b6fa61b644) - Flexible
  UI: Add mock data to examples
- [`140f262c0c6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/140f262c0c6) - Flexible
  UI: Add icon custom render function to support emoji renderer
- [`856b888358b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/856b888358b) - Added a
  lozenge element for Smart Links Flexible UI
- [`dc0752db477`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc0752db477) - Flexible
  UI: Fix icon size not showing properly
- [`d499df97cbb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d499df97cbb) - Flexible
  UI: Fix empty element group showing
- [`6d50e8c688e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6d50e8c688e) - Flexible
  UI: Add priority badge element
- [`76851a3b80f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76851a3b80f) - Flexible
  UI: Add resolved view
- [`29fab08e186`](https://bitbucket.org/atlassian/atlassian-frontend/commits/29fab08e186) - Flexible
  UI: Fix icon/badge positioning
- [`121361e494b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/121361e494b) - Flexible
  UI: Convert css object style to string style
- [`7c2030d8ee6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7c2030d8ee6) - use
  @atlaskit/media-test-helpers/smart-card-state
- [`e528d830cda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e528d830cda) - Flexible
  UI: Update design token
- [`45d97511958`](https://bitbucket.org/atlassian/atlassian-frontend/commits/45d97511958) - Flexible
  UI: Add badge element
- [`4f8e3da4bbf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4f8e3da4bbf) - Added
  AvatarGroup for flexible ui
- [`cb7bcebb612`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb7bcebb612) - Flexible
  UI: Add error views
- [`8b39fd95409`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b39fd95409) - Flexible
  UI: Update badge colour
- [`b38f4e08b8a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b38f4e08b8a) - Flexible
  UI: Add TitleBlock
- [`5d20795553e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5d20795553e) - Flexible
  UI: Update forbidden messages
- [`31dc57d1a21`](https://bitbucket.org/atlassian/atlassian-frontend/commits/31dc57d1a21) - Flexible
  UI: Fix badge size
- [`63993a75a59`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63993a75a59) - Flexible
  UI: Update badge element to support image icon
- [`919e2b13299`](https://bitbucket.org/atlassian/atlassian-frontend/commits/919e2b13299) - Flexible
  UI: Add tooltip to link element
- [`1f9c5bddeb9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1f9c5bddeb9) - Flexible
  UI: TitleBlock resolving view
- [`7613398d13a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7613398d13a) - Added
  DeleteAction to flexible UI
- [`f56022576da`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f56022576da) - Flexible
  UI: Update design token
- [`d764e29dd17`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d764e29dd17) - update
  docs to include staging login url
- Updated dependencies

## 17.0.1

### Patch Changes

- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Flexible
  UI: Add base element - Icon
- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Flexible
  UI: Add base element - Link
- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Update
  doc
- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Flexible
  UI: Add base block and container
- Updated dependencies

## 17.0.0

### Major Changes

- [#14810](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14810)
  [`47f58da5946`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47f58da5946) -
  ED-13322, ED-13324, ED-13326, ED-13323, ED-13204: Upgrade and support react-intl@^5.18.1 including
  breaking API changes, types and tests in atlassian-frontend packages

  What changed: Upgraded our react-intl support from ^2.6.0 to ^5.18.1. This means editor packages
  now rely on consumers installing ^5.18.1, otherwise editor usage of react-intl will mismatch with
  actual installed react-intl APIs. Why change was made: As part of a coordinated upgrade effort
  across AF packages, as react-intl v2 is quite dated. How consumer should update their code: Ensure
  react-intl ^5.18.1 is installed in consuming applications.

  Upgrade guide: To consume atlassian-frontend packages that use react-intl5 setup a second provider
  for the new version, using an npm alias

  ```js
  "react-intl": "^2.6.0",
  "react-intl-next": "npm:react-intl@^5.18.1",
  ```

  ```js
  import { IntlProvider } from 'react-intl';
  import { IntlProvider as IntlNextProvider } from 'react-intl-next';

  return (
  	<IntlProvider
  		key={locale}
  		data-test-language={locale}
  		locale={locale}
  		defaultLocale={DEFAULT_LOCALE}
  		messages={messages}
  	>
  		<IntlNextProvider
  			key={locale}
  			data-test-language={locale}
  			locale={locale}
  			defaultLocale={DEFAULT_LOCALE}
  			messages={messages}
  		>
  			{children}
  		</IntlNextProvider>
  	</IntlProvider>
  );
  ```

### Patch Changes

- Updated dependencies

## 16.3.0

### Minor Changes

- [#15998](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15998)
  [`af29def3dac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/af29def3dac) - expose
  missing smart-card classnames

  ```
  import {
    blockCardResolvedViewByClassName,
    blockCardForbiddenViewLinkClassName,
    blockCardContentClassName,
    blockCardContentHeaderClassName,
    blockCardContentHeaderNameClassName,
    blockCardNotFoundViewClassName,
    blockCardErroredViewClassName,
  } from '@atlaskit/smart-card'

  css`
    .${blockCardContentHeaderNameClassName} {
      background-color: red;
    }
  `
  ```

- [`e7b325a766c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e7b325a766c) - [ux]
  Jira Work Management (JWM) Calendar view links will be converted into smart link embed by default
- [`b2664acc865`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2664acc865) - [ux]
  Jira Work Management (JWM) Timeline view links will be converted into smart link embed by default

### Patch Changes

- [`bea1d5c0a96`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bea1d5c0a96) - Add UFO
  instrumentation for action invocation. Send extensionKey for client actions as intended, instead
  of definitionId
- [`89aa3e3f314`](https://bitbucket.org/atlassian/atlassian-frontend/commits/89aa3e3f314) - Update
  dependency of dropdown menu to the lite mode version. Update all usages to cater to the new API.
  The padding within dropdown menu items is 8px more, which makes the menu look bigger.
- Updated dependencies

## 16.2.1

### Patch Changes

- [#16475](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16475)
  [`d7f743bbbdd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7f743bbbdd) -
  useCallback for dispatchAnalytics to prevent multiple events firing on hover

## 16.2.0

### Minor Changes

- [#14777](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14777)
  [`0448db49f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0448db49f68) -
  Implement UFO instrumentation events pattern

### Patch Changes

- [`df4e03438f2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df4e03438f2) - Add post
  render authentication experience using UFO
- [`7d13155a61c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d13155a61c) - Updated
  smart links to UFO with perf metrics
- [`572581a2ae3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/572581a2ae3) - Polaris
  (Jira Product Discovery) anonymous views unfurling embed by default.
- Updated dependencies

## 16.1.1

### Patch Changes

- Updated dependencies

## 16.1.0

### Minor Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`978e9280610`](https://bitbucket.org/atlassian/atlassian-frontend/commits/978e9280610) - add
  support for platform in BlockCard component

### Patch Changes

- [`b90c0237824`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b90c0237824) - Update
  package.jsons to remove unused dependencies.
- Updated dependencies

## 16.0.0

### Major Changes

- [#13302](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13302)
  [`86aeb07cae3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/86aeb07cae3) -
  EDM-2264: allow embed resize events from all domains

  **Note:**

  The breaking change in this commit is a rename from `IframelyResizeMessageListener` to
  `EmbedResizeMessageListener`. The functionality of the component itself remains the same for all
  consumers.

### Minor Changes

- [`b6aabf0bfe4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b6aabf0bfe4) - Expose
  useSmartLinkEvents hook from smart-card
- [`00de5482a5a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/00de5482a5a) - # expose
  smart-link selectors

  Documentation with visual examples:
  https://hello.atlassian.net/wiki/spaces/~hzarcogarcia/pages/1250247546/How+to+use+smart+link+classnames

  ```
  import {
    contentFooterClassName,
    metadataListClassName,
    blockCardResolvingViewClassName,
    blockCardResolvedViewClassName,
    blockCardForbiddenViewClassName,
    blockCardIconImageClassName,
    loadingPlaceholderClassName
  } from '@atlaskit/smart-card';

  // Example usage:

  css`
    .${contentFooterClassName} {
      background-color: red;
    }
  `
  ```

- [`17776bda189`](https://bitbucket.org/atlassian/atlassian-frontend/commits/17776bda189) - -
  Improve Smart Links providers and batch requests mechanism
  - Remove non-functional props that impact reloading
- [`8e6a1034cfd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8e6a1034cfd) -
  EDM-1730: added in-product Cypress tests for Smart Links

### Patch Changes

- [`5c5f3cccdd0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c5f3cccdd0) - Revert
  changes to fix a regression CEMS-2063
- [`ab8f0df38a0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ab8f0df38a0) -
  Replacing bottleneck library with p-throttle
- [`c0d4f38bf63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0d4f38bf63) - Fix
  regexp for Polaris (Jira Product Discovery) View links.
- Updated dependencies

## 15.5.0

### Minor Changes

- [#12837](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12837)
  [`96b6fb1c6b9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/96b6fb1c6b9) - Add
  sandbox property to Smart Links embed
- [`c0fa45830e1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0fa45830e1) - Add
  sandbox prop to Smart Links block card preview iframe

### Patch Changes

- Updated dependencies

## 15.4.0

### Minor Changes

- [#12328](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12328)
  [`3c79bfd15b4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c79bfd15b4) - Add
  sideEffects false for better tree-shaking support

### Patch Changes

- Updated dependencies

## 15.3.1

### Patch Changes

- [#11649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11649)
  [`d9cfa5c45dc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d9cfa5c45dc) - Render
  Polaris (Jira Product Discovery) view as an embed by default
- Updated dependencies

## 15.3.0

### Minor Changes

- [#11113](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11113)
  [`f7ff2c84451`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f7ff2c84451) - bump
  json-ld-types from 2.2.2 to ^2.3.0"
- [`c9dd0243320`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c9dd0243320) - [ux]
  prepend page title with emoji icon for smart link and block card

### Patch Changes

- Updated dependencies

## 15.2.1

### Patch Changes

- [#10230](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10230)
  [`277ed9667b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/277ed9667b2) - Fixed
  media bundle names following atlassian-frontend linting rules
- Updated dependencies

## 15.2.0

### Minor Changes

- [#9510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9510)
  [`e494a28d544`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e494a28d544) - New
  exported member `embedHeaderHeight` is added. Also all the instances of `onResolve` callback now
  return an object that contains optional extra property `aspectRatio`.

### Patch Changes

- Updated dependencies

## 15.1.0

### Minor Changes

- [#9083](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9083)
  [`dfbb0a86959`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dfbb0a86959) - [ux] Add
  ability for avatars to be shown in card view through adding the extractBlockUsers method
- [`203e4021ada`](https://bitbucket.org/atlassian/atlassian-frontend/commits/203e4021ada) - [ux] Add
  support of .docx, .xlsx, .pptx, .rar mime types and folder; fix .doc and .ppt

### Patch Changes

- [`77cb0c11652`](https://bitbucket.org/atlassian/atlassian-frontend/commits/77cb0c11652) - Fix
  person avatar in block view
- [`9f46fd1bdc5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f46fd1bdc5) -
  EDM-1835: Slack message links will now be rendered as block by default
- Updated dependencies

## 15.0.1

### Patch Changes

- [#8644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8644)
  [`845dee52a4a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/845dee52a4a) - [ux]
  Adds additional request access metadata to forbidden urls if avalible
- [`8d6a82191ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d6a82191ab) - Removes
  unused props from icon usage.
- [`695ce4fe717`](https://bitbucket.org/atlassian/atlassian-frontend/commits/695ce4fe717) - Adds
  additional request access metadata to forbidden urls if avalible
- Updated dependencies

## 15.0.0

### Major Changes

- [#8178](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8178)
  [`08c624ac7b8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08c624ac7b8) - [ux]
  `inlinePreloaderStyle` prop was added to SmartCard. It can be either `'on-left-with-skeleton'` or
  a `'on-right-without-skeleton'`

### Patch Changes

- [`5fb017ec308`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5fb017ec308) - feat:
  EDM-1692, add Smart Links showcase
- [`5216ebed3b6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5216ebed3b6) - Expose
  and use atlassian-icon, jira-icon entry points
- [`8f0196da8a2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8f0196da8a2) - NO-ISSUE
  opimtise bottleneck import for size
- Updated dependencies

## 14.8.5

### Patch Changes

- [#8381](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8381)
  [`e604c297faf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e604c297faf) - Prevent
  resolveUnsupported errors being sent as unresolved events to stop SLO pollution.

## 14.8.4

### Patch Changes

- [#7762](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7762)
  [`d9d5322b260`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d9d5322b260) - [ux]
  Render as a blue link in adf when there is a fatal error on smartcard
- Updated dependencies

## 14.8.3

### Patch Changes

- [#7425](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7425)
  [`eda409bf20`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eda409bf20) - Handle
  network errors in smart-card client
- Updated dependencies

## 14.8.2

### Patch Changes

- [#7559](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7559)
  [`965c783580`](https://bitbucket.org/atlassian/atlassian-frontend/commits/965c783580) - add
  override references for Trello only

## 14.8.1

### Patch Changes

- [#7170](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7170)
  [`fae156831b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fae156831b) - Removed
  unused devDependency (was only used in one example, which has been refactored)
- [`df97510b77`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df97510b77) - handle
  backend errors in smart-link dataloader
- [`b4cd19ad66`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b4cd19ad66) - To allow
  jira roadmap link with query param to convert to embed view
- Updated dependencies

## 14.8.0

### Minor Changes

- [#6930](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6930)
  [`6bef7adf66`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6bef7adf66) - `Card`
  component expects optional `embedIframeRef` iframe ref. New `IframelyResizeMessageListener` HOC
  component export is introduced.

### Patch Changes

- [`c66e17de46`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c66e17de46) - Add CDN
  version of Iframely domain names for validation
- [`be5153bf8d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be5153bf8d) - dont
  access status of undefined responses
- Updated dependencies

## 14.7.0

### Minor Changes

- [#6571](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6571)
  [`48995f73b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/48995f73b2) - Create
  entry points to export internal API isolated from UI changes.

### Patch Changes

- Updated dependencies

## 14.6.1

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 14.6.0

### Minor Changes

- [#6228](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6228)
  [`950ed4f24c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/950ed4f24c) - [ux] The
  embed card will now fallback to a inlineCard instead of blockCard in mobile

### Patch Changes

- [`09394e2986`](https://bitbucket.org/atlassian/atlassian-frontend/commits/09394e2986) - EDM-668:
  exporting types for better typings support in Editor Core
- [`f5f91bc98d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f5f91bc98d) - ED-10417
  Unskip smart link hooks tests
- Updated dependencies

## 14.5.0

### Minor Changes

- [#5516](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5516)
  [`09de4533b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/09de4533b0) - Make
  findPattern available to consumers
- [`3ae1d5929f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3ae1d5929f) - [ux] Jira
  roadmap of classic projects will now be an embedCard by default

### Patch Changes

- Updated dependencies

## 14.4.4

### Patch Changes

- [#5734](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5734)
  [`676241b24e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/676241b24e) - HOT-93133:
  fix analytics for Smart Links

## 14.4.3

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 14.4.2

### Patch Changes

- Updated dependencies

## 14.4.1

### Patch Changes

- [#5164](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5164)
  [`2ac834240e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2ac834240e) - Undo
  analytics-next file restructure to allow external ts definitions to continue working

## 14.4.0

### Minor Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`22105274d2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/22105274d2) - Only
  render smart-card when context.value is available
- [`c2e573479c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c2e573479c) - EDM-937:
  added prefetching to Smart Links rendering path.

  As of this version of `@atlaskit/smart-card`, when a Smart Link is initially rendered, one of two
  things will take place:
  - The link will be considered as within the viewport, and a `fetch` and `render` path will be
    taken, or;
  - The link will be considered as outside of the viewport, and a `prefetch` and `render` later path
    will be taken.

  In the latter, the approach taken has been to separate the rendering of the UI of Smart Links from
  the data backing the Smart Link. This is important, as, otherwise, the browser will become
  extremely busy even though Smart Links are not in the viewport. Thus, instead, the data for Smart
  Links is fetched in the background, and persisted to the store.

  A few additional points here are:
  - The prefetching logic has been implemented as a hook which can be used in other components,
    `usePrefetch`;
  - The prefetching logic is error-safe, in that, if errors take place whilst replacing there should
    be no repercussions (this has been tested);
  - The prefetching logic and fetching logic peacefully co-exist, in that, if a link is scrolled
    into view whilst it is being prefetched, subject to prior logic in the Smart Links reducers,
    either one or the other is taken as the canonical source of truth for representation of the
    link's metadata (whichever finishes first, to benefit the customer experience).

  Tests have been added to verify associated functionality, with an integration test added to ensure
  the number of network requests at two points, (1) on initial page load and, (2) after scrolling to
  the end of the page are the same.

  **Note**: Prefetching is enabled by default. This is deliberate to minimise the UI reflow and
  associated 'jank' in the Smart Links experience. If required, opt-out behaviour will be provided
  in the future.

### Patch Changes

- [`595078d4ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/595078d4ea) - Fix
  allowing color of text for card/block view to be changed for undefined links.
- [`14fd36bb89`](https://bitbucket.org/atlassian/atlassian-frontend/commits/14fd36bb89) - chore:
  move from `exponential-backoff` to `async-retry` - package already part of mono-repo
- [`43154333ff`](https://bitbucket.org/atlassian/atlassian-frontend/commits/43154333ff) - Add
  Extensionkey to Analytics events
- Updated dependencies

## 14.3.0

### Minor Changes

- [#4829](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4829)
  [`bc754bab5f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bc754bab5f) - expose
  SmartCardContext from @atlaskit/smart-card

## 14.2.3

### Patch Changes

- [#4424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4424)
  [`6e5372dcda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e5372dcda) -
  **Ticket:** EDM-1121

  **Changes:**

  Added integration tests across the board, asserting that a new window is opened to kick off the
  3LO flow.
  - Added integration test for account connection and try another account flows for Inline Links;
  - Added integration test for account connection and try another account flows for Card Links;
  - Added integration test for account connection and try another account flows for Embed Links;
  - Aligned `data-testid`s across all buttons for all unauthenticated views for each of the above to
    be - `button-connect-account` for connecting account, and `button-connect-other-account` for
    trying with another account.

  Further, added an `AuthorizationWindow` method to the `@atlaskit/media-integration-test-helpers`,
  with the following methods:
  - `AuthorizationWindow.open()` - to open a window to authorize, dependent on which card state it
    is being activated from;
  - `AuthorizationWindow.checkUrl()` - to check if the window URL when redirected is the same as the
    `MOCK_URL_AUTH_PROVIDER` inside of the package for assertions which ship with our mocks;
  - `AuthorizationWindow.close()` - to close the window opened for authorization.

- [`fae131be3b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fae131be3b) - Improve
  frontend batching logic and timing by using 'bottleneck'
- Updated dependencies

## 14.2.2

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 14.2.1

### Patch Changes

- [#4393](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4393)
  [`76165ad82f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76165ad82f) - Bump
  required because of conflicts on wadmal release

## 14.2.0

### Minor Changes

- [#3823](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3823)
  [`fae1f71b0f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fae1f71b0f) - Implement
  caching of duplicate URLs

### Patch Changes

- [`6262f382de`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6262f382de) - Use the
  'lodash' package instead of single-function 'lodash.\*' packages
- [`fa6fb5dfbb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa6fb5dfbb) - Removing
  unused code to be published
- [`fae15b52ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fae15b52ef) - Implement
  a delay queue between batch requests to the backend, to avoid flooding the backend with too many
  requests at once.
- [`889a2d9486`](https://bitbucket.org/atlassian/atlassian-frontend/commits/889a2d9486) - fix:
  updated error views for all Inline and Block links
- [`de5ee48f89`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de5ee48f89) - fix: added
  icon prop on media-ui, InlineCardForbiddenView - moving to updated link framework for fforbidden
  view of Inline Smart Links.
- Updated dependencies

## 14.1.0

### Minor Changes

- [#3428](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3428)
  [`4311cf9bf1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4311cf9bf1) - Add
  additional connectFailedEvent reasons for smartcards

### Patch Changes

- [`d035bea822`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d035bea822) - chore: add
  integration tests for Smart Links lazy rendering
- [`9fb8fb388d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9fb8fb388d) - Include
  resourceType in instrumentation
- [`38322cbf9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/38322cbf9a) - EDM-134:
  perform patterns check on front-end, remove unneeded loading complexity
- [`8f2f2422a1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8f2f2422a1) - EDM-955:
  Fix error state height for embeds
- Updated dependencies

## 14.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 13.5.1

### Patch Changes

- [#2763](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2763)
  [`cd9c2500a8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd9c2500a8) - EDM-834:
  Jira Roadmap embeds will now be an embedCard by default and also wide
- [`b17d1c437a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b17d1c437a) - EDM-920:
  add required className to intersection observer loader

## 13.5.0

### Minor Changes

- [#2443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2443)
  [`0ae829a4ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ae829a4ea) - EDM-648:
  Adds resizing and alignment to embed cards
- [`62269a3e45`](https://bitbucket.org/atlassian/atlassian-frontend/commits/62269a3e45) - Added
  undefined links
- [`996e045cc4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/996e045cc4) - EDM-776:
  add platform prop to @atlaskit/smart-card for rendering fallback on mobile (embed -> block)

### Patch Changes

- [`4360fd6cd4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4360fd6cd4) - fix:
  performance for Smart Links to same URL (exponential) and different (extraneous re-renders).
- [`1508cc97c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1508cc97c9) - fix:
  lazy-rendering, React key, isFrameVisible in @atlaskit/renderer and click handlers for EmbedCard
  components.
- [`328902687e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/328902687e) - Remove
  stack traces from media analytic events
- Updated dependencies

## 13.4.1

### Patch Changes

- [#2984](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2984)
  [`455e383cda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/455e383cda) - Use
  IntersectionObserver in smart-card to detect when a link enters the viewport
- Updated dependencies

## 13.4.0

### Minor Changes

- [#2137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2137)
  [`50c333ab3a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/50c333ab3a) - EDM-216:
  Adds EmbedCards in the Editor under the flag - allowEmbeds in the UNSAFE_cards prop

### Patch Changes

- [`567df106ff`](https://bitbucket.org/atlassian/atlassian-frontend/commits/567df106ff) - fix:
  generate id internal to smart-card
- [`9961ccddcf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9961ccddcf) - EDM-665:
  fix error handling of Smart Links
- [`6d83e76a4f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6d83e76a4f) - Add
  performance tracking to analytics events
- [`2e751e2a5b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e751e2a5b) - EDM-688:
  add error messages to Smart Link unresolved events.
- Updated dependencies

## 13.3.0

### Minor Changes

- [#1868](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/1868)
  [`9848dca5c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9848dca5c7) - Updated
  json-ld-types to 2.1.0

### Patch Changes

- Updated dependencies

## 13.2.0

### Minor Changes

- [minor][d6eb7bb49f](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6eb7bb49f):

  Add support for embed cards-
  [minor][acc12dba75](https://bitbucket.org/atlassian/atlassian-frontend/commits/acc12dba75):

  fix: refactor of extractor logic in smart-card

### Patch Changes

- [patch][3b776be426](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b776be426):

  Change appearance of unauthorised inline cards- Updated dependencies
  [443bb984ab](https://bitbucket.org/atlassian/atlassian-frontend/commits/443bb984ab):

- Updated dependencies
  [3b776be426](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b776be426):
- Updated dependencies
  [dc3bade5f1](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc3bade5f1):
- Updated dependencies
  [6b8e60827e](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b8e60827e):
- Updated dependencies
  [449ef134b3](https://bitbucket.org/atlassian/atlassian-frontend/commits/449ef134b3):
- Updated dependencies
  [f6667f2909](https://bitbucket.org/atlassian/atlassian-frontend/commits/f6667f2909):
- Updated dependencies
  [acc12dba75](https://bitbucket.org/atlassian/atlassian-frontend/commits/acc12dba75):
- Updated dependencies
  [57c0487a02](https://bitbucket.org/atlassian/atlassian-frontend/commits/57c0487a02):
- Updated dependencies
  [68ff159118](https://bitbucket.org/atlassian/atlassian-frontend/commits/68ff159118):
- Updated dependencies
  [1b3a41f3ea](https://bitbucket.org/atlassian/atlassian-frontend/commits/1b3a41f3ea):
- Updated dependencies
  [0059d26429](https://bitbucket.org/atlassian/atlassian-frontend/commits/0059d26429):
- Updated dependencies
  [68e206c857](https://bitbucket.org/atlassian/atlassian-frontend/commits/68e206c857):
- Updated dependencies
  [91e6b95599](https://bitbucket.org/atlassian/atlassian-frontend/commits/91e6b95599):
  - @atlaskit/page@11.0.13
  - @atlaskit/media-ui@12.2.0
  - @atlaskit/button@13.3.11
  - @atlaskit/icon@20.1.1
  - @atlaskit/logo@12.3.4
  - @atlaskit/checkbox@10.1.11
  - @atlaskit/form@7.2.1
  - @atlaskit/inline-message@10.1.6
  - @atlaskit/table-tree@8.0.3

## 13.1.0

### Minor Changes

- [minor][17cc5dde5d](https://bitbucket.org/atlassian/atlassian-frontend/commits/17cc5dde5d):

  EDM-200: instrument metrics for preview mode-
  [minor][6641c9c5b5](https://bitbucket.org/atlassian/atlassian-frontend/commits/6641c9c5b5):

  Update the previewAction to add more rich detail-
  [minor][f061ed6c98](https://bitbucket.org/atlassian/atlassian-frontend/commits/f061ed6c98):

  EDM-199: add analytics for action invocations on Block links-
  [minor][49dbcfa64c](https://bitbucket.org/atlassian/atlassian-frontend/commits/49dbcfa64c):

  Implement actions in SmartCard component-
  [minor][318a1a0f2f](https://bitbucket.org/atlassian/atlassian-frontend/commits/318a1a0f2f):

  EDM-454: Actions in block cards are now behind the flag: showActions-
  [minor][8c8f0099d8](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c8f0099d8):

  fix: copy for block links, added not found view to match spec

### Patch Changes

- [patch][9b2570e7f1](https://bitbucket.org/atlassian/atlassian-frontend/commits/9b2570e7f1):

  fix: blue links on error state-
  [patch][af10890541](https://bitbucket.org/atlassian/atlassian-frontend/commits/af10890541):

  fix: tests for i18n in media-ui-
  [patch][a81ce649c8](https://bitbucket.org/atlassian/atlassian-frontend/commits/a81ce649c8):

  fix: root extractor for object in block links-
  [patch][4070d17415](https://bitbucket.org/atlassian/atlassian-frontend/commits/4070d17415):

  Handle errors in SmartCard and report analytics event-
  [patch][e9d555132d](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9d555132d):

  fix: ui for block links-
  [patch][9691bb8eb9](https://bitbucket.org/atlassian/atlassian-frontend/commits/9691bb8eb9):

  Implement SmartLink actions-
  [patch][9dd4b9088b](https://bitbucket.org/atlassian/atlassian-frontend/commits/9dd4b9088b):

  EDM-563: Adding onClick handlers to BlockCard to Renderer handling-
  [patch][ba8c2c4129](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba8c2c4129):

  fix: icons for jira block links-
  [patch][0376c2f4fe](https://bitbucket.org/atlassian/atlassian-frontend/commits/0376c2f4fe):

  Pass display to anlytics attributes in SmartLinks- Updated dependencies
  [f459d99f15](https://bitbucket.org/atlassian/atlassian-frontend/commits/f459d99f15):

- Updated dependencies
  [17cc5dde5d](https://bitbucket.org/atlassian/atlassian-frontend/commits/17cc5dde5d):
- Updated dependencies
  [168b5f90e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/168b5f90e5):
- Updated dependencies
  [3aedaac8c7](https://bitbucket.org/atlassian/atlassian-frontend/commits/3aedaac8c7):
- Updated dependencies
  [f061ed6c98](https://bitbucket.org/atlassian/atlassian-frontend/commits/f061ed6c98):
- Updated dependencies
  [49dbcfa64c](https://bitbucket.org/atlassian/atlassian-frontend/commits/49dbcfa64c):
- Updated dependencies
  [e9d555132d](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9d555132d):
- Updated dependencies
  [0c270847cb](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c270847cb):
- Updated dependencies
  [d7b07a9ca4](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7b07a9ca4):
- Updated dependencies
  [318a1a0f2f](https://bitbucket.org/atlassian/atlassian-frontend/commits/318a1a0f2f):
- Updated dependencies
  [fd4b237ffe](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd4b237ffe):
- Updated dependencies
  [9691bb8eb9](https://bitbucket.org/atlassian/atlassian-frontend/commits/9691bb8eb9):
- Updated dependencies
  [5550919b98](https://bitbucket.org/atlassian/atlassian-frontend/commits/5550919b98):
- Updated dependencies
  [b5f17f0751](https://bitbucket.org/atlassian/atlassian-frontend/commits/b5f17f0751):
- Updated dependencies
  [109004a98e](https://bitbucket.org/atlassian/atlassian-frontend/commits/109004a98e):
- Updated dependencies
  [b9903e773a](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9903e773a):
- Updated dependencies
  [e9044fbfa6](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9044fbfa6):
- Updated dependencies
  [050781f257](https://bitbucket.org/atlassian/atlassian-frontend/commits/050781f257):
- Updated dependencies
  [4635f8107b](https://bitbucket.org/atlassian/atlassian-frontend/commits/4635f8107b):
- Updated dependencies
  [aff1210e19](https://bitbucket.org/atlassian/atlassian-frontend/commits/aff1210e19):
- Updated dependencies
  [ba8c2c4129](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba8c2c4129):
- Updated dependencies
  [d3547279dd](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3547279dd):
- Updated dependencies
  [67bc25bc3f](https://bitbucket.org/atlassian/atlassian-frontend/commits/67bc25bc3f):
- Updated dependencies
  [f3587bae11](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3587bae11):
- Updated dependencies
  [8c8f0099d8](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c8f0099d8):
  - @atlaskit/media-ui@12.1.0
  - @atlaskit/docs@8.5.1
  - @atlaskit/theme@9.5.3
  - @atlaskit/analytics-next@6.3.6
  - @atlaskit/button@13.3.10
  - @atlaskit/textarea@2.2.7
  - @atlaskit/icon-file-type@5.0.4

## 13.0.0

### Major Changes

- [major][77474b6821](https://bitbucket.org/atlassian/atlassian-frontend/commits/77474b6821):

  ### The one with a new block card view

  For a long time, smart cards have had rumours of a new view, a block 'card' view that shows more
  information. This is the time to see it live! Cards in smart card are here.

  For now, integrating this is being managed by the editor-media team.

### Patch Changes

- [patch][d7ed7b1513](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7ed7b1513):

  Remove export \* from media components- Updated dependencies
  [66dcced7a0](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dcced7a0):

- Updated dependencies
  [dda84ee26d](https://bitbucket.org/atlassian/atlassian-frontend/commits/dda84ee26d):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [196500df34](https://bitbucket.org/atlassian/atlassian-frontend/commits/196500df34):
- Updated dependencies
  [77474b6821](https://bitbucket.org/atlassian/atlassian-frontend/commits/77474b6821):
- Updated dependencies
  [d7ed7b1513](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7ed7b1513):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [eea5e9bd8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eea5e9bd8c):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
  - @atlaskit/docs@8.4.0
  - @atlaskit/media-ui@12.0.0
  - @atlaskit/icon-file-type@5.0.3
  - @atlaskit/icon-object@5.0.3
  - @atlaskit/icon@20.1.0
  - @atlaskit/table-tree@8.0.2
  - @atlaskit/button@13.3.9
  - @atlaskit/checkbox@10.1.10
  - @atlaskit/form@7.1.5
  - @atlaskit/inline-message@10.1.5
  - @atlaskit/radio@3.1.11
  - @atlaskit/textarea@2.2.6
  - @atlaskit/textfield@3.1.9

## 12.7.0

### Minor Changes

- [minor][f709e92247](https://bitbucket.org/atlassian/atlassian-frontend/commits/f709e92247):

  Adding an optional prop testId that will set the attribute value data-testid. It will help
  products to write better integration and end to end tests.

### Patch Changes

- Updated dependencies
  [8c7f68d911](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c7f68d911):
- Updated dependencies
  [eaad41d56c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eaad41d56c):
- Updated dependencies
  [f709e92247](https://bitbucket.org/atlassian/atlassian-frontend/commits/f709e92247):
- Updated dependencies
  [0e562f2a4a](https://bitbucket.org/atlassian/atlassian-frontend/commits/0e562f2a4a):
- Updated dependencies
  [c12ba5eb3e](https://bitbucket.org/atlassian/atlassian-frontend/commits/c12ba5eb3e):
- Updated dependencies
  [0603860c07](https://bitbucket.org/atlassian/atlassian-frontend/commits/0603860c07):
- Updated dependencies
  [91a1eb05db](https://bitbucket.org/atlassian/atlassian-frontend/commits/91a1eb05db):
- Updated dependencies
  [c1992227dc](https://bitbucket.org/atlassian/atlassian-frontend/commits/c1992227dc):
  - @atlaskit/media-ui@11.9.0
  - @atlaskit/form@7.1.3
  - @atlaskit/icon@20.0.2
  - @atlaskit/textfield@3.1.7
  - @atlaskit/checkbox@10.1.8

## 12.6.5

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/analytics-next@6.3.5
  - @atlaskit/button@13.3.7
  - @atlaskit/checkbox@10.1.7
  - @atlaskit/form@7.1.2
  - @atlaskit/icon-file-type@5.0.2
  - @atlaskit/icon-object@5.0.2
  - @atlaskit/icon@20.0.1
  - @atlaskit/inline-message@10.1.3
  - @atlaskit/page@11.0.12
  - @atlaskit/radio@3.1.9
  - @atlaskit/table-tree@8.0.1
  - @atlaskit/textarea@2.2.4
  - @atlaskit/textfield@3.1.6
  - @atlaskit/theme@9.5.1
  - @atlaskit/analytics-gas-types@4.0.13
  - @atlaskit/media-ui@11.8.3
  - @atlaskit/outbound-auth-flow-client@2.0.9

## 12.6.4

### Patch Changes

- [patch][5181c5d368](https://bitbucket.org/atlassian/atlassian-frontend/commits/5181c5d368):

  Disable flaky tests-
  [patch][555818c33a](https://bitbucket.org/atlassian/atlassian-frontend/commits/555818c33a):

  EDM-237: fix wrapping for inline Smart Links- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):

- Updated dependencies
  [555818c33a](https://bitbucket.org/atlassian/atlassian-frontend/commits/555818c33a):
  - @atlaskit/icon@20.0.0
  - @atlaskit/table-tree@8.0.0
  - @atlaskit/media-ui@11.8.2
  - @atlaskit/form@7.1.1
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6
  - @atlaskit/checkbox@10.1.6
  - @atlaskit/inline-message@10.1.2
  - @atlaskit/radio@3.1.8
  - @atlaskit/textfield@3.1.5
  - @atlaskit/page@11.0.11

## 12.6.3

### Patch Changes

- [patch][3002c015cc](https://bitbucket.org/atlassian/atlassian-frontend/commits/3002c015cc):

  Attempt to fix landkid errors-
  [patch][e0f0654d4c](https://bitbucket.org/atlassian/atlassian-frontend/commits/e0f0654d4c):

  EM-93: added support for pull request lozenge colours.- Updated dependencies
  [ff32b3db47](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff32b3db47):

- Updated dependencies
  [d2b8166208](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2b8166208):
  - @atlaskit/form@7.1.0
  - @atlaskit/docs@8.3.0
  - @atlaskit/media-ui@11.8.1

## 12.6.2

### Patch Changes

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  Form has been converted to Typescript. TypeScript consumers will now get static type safety. Flow
  types are no longer provided. No API changes.- Updated dependencies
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
  - @atlaskit/analytics-next@6.3.3
  - @atlaskit/form@7.0.0
  - @atlaskit/checkbox@10.1.4
  - @atlaskit/radio@3.1.5
  - @atlaskit/textfield@3.1.4
  - @atlaskit/media-ui@11.7.2
  - @atlaskit/textarea@2.2.3

## 12.6.1

### Patch Changes

- [patch][5b8a074ce6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5b8a074ce6):

  ED-7848: Stop re-creating smart card's redux store on every render

- Updated dependencies
  [c1d4898af5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c1d4898af5):
- Updated dependencies
  [3c0f6feee5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3c0f6feee5):
- Updated dependencies
  [f9c291923c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c291923c):
  - @atlaskit/icon@19.0.11
  - @atlaskit/theme@9.3.0

## 12.6.0

### Minor Changes

- [minor][2f5306772c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2f5306772c):

  Updated analytics events and changed error handling to better support fallback onto blue links

## 12.5.11

### Patch Changes

- [patch][47ff615517](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/47ff615517):

  Ensure smartlinks client handles errors batched with JsonLd-
  [patch][ae4f336a3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae4f336a3a):

**FABDODGEM-13 Editor Damask Release** - [Internal post](http://go.atlassian.com/damask-release)

**BREAKING CHANGES**

- **Media:** Removed deprecated "context" property from media components in favor of
  "mediaClientConfig". This affects all public media UI components.
  - https://product-fabric.atlassian.net/browse/MS-2038
- **Tasks & Decisions:** Removed containerAri for task-decisions components.
  - https://product-fabric.atlassian.net/browse/ED-7631
- **Renderer:** Adapts to task-decision changes.
- **Editor Mobile Bridge:** Adapts to task-decision changes.
- **Util Data Test:** Adapts to task-decision changes.

---

**Affected Editor Components:**

tables, media, mobile, emoji, tasks & decisions, analytics

**Editor**

- Support nested actions in stage-0 schema; Change DOM representation of actions
  - https://product-fabric.atlassian.net/browse/ED-7674
- Updated i18n translations
  - https://product-fabric.atlassian.net/browse/ED-7750
- Improved analytics & crash reporting (via a new error boundary)
  - https://product-fabric.atlassian.net/browse/ED-7766
  - https://product-fabric.atlassian.net/browse/ED-7806
- Improvements to heading anchor links.
  - https://product-fabric.atlassian.net/browse/ED-7849
  - https://product-fabric.atlassian.net/browse/ED-7860
- Copy/Paste improvements
  - https://product-fabric.atlassian.net/browse/ED-7840
  - https://product-fabric.atlassian.net/browse/ED-7849
- Fixes for the selection state of Smart links.
  - https://product-fabric.atlassian.net/browse/ED-7602?src=confmacro
- Improvements for table resizing & column creation.
  - https://product-fabric.atlassian.net/browse/ED-7698
  - https://product-fabric.atlassian.net/browse/ED-7319
  - https://product-fabric.atlassian.net/browse/ED-7799

**Mobile**

- GASv3 Analytics Events are now relayed from the web to the native context, ready for dispatching.
  - https://product-fabric.atlassian.net/browse/FM-2502
- Hybrid Renderer Recycler view now handles invalid ADF nodes gracefully.
  - https://product-fabric.atlassian.net/browse/FM-2370

**Media**

- Improved analytics
  - https://product-fabric.atlassian.net/browse/MS-2036
  - https://product-fabric.atlassian.net/browse/MS-2145
  - https://product-fabric.atlassian.net/browse/MS-2416
  - https://product-fabric.atlassian.net/browse/MS-2487
- Added shouldOpenMediaViewer property to renderer
  - https://product-fabric.atlassian.net/browse/MS-2393
- Implemented analytics for file copy
  - https://product-fabric.atlassian.net/browse/MS-2036
- New `media-viewed` event dispatched when media is interacted with via the media card or viewer.
  - https://product-fabric.atlassian.net/browse/MS-2284
- Support for `alt` text attribute on media image elements.
  - https://product-fabric.atlassian.net/browse/ED-7776

**i18n-tools**

Bumped dependencies.

## 12.5.10

### Patch Changes

- [patch][666464508d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/666464508d):

  handle undefined meta

## 12.5.9

- Updated dependencies
  [f9b5e24662](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9b5e24662):
  - @atlaskit/icon-file-type@5.0.0
  - @atlaskit/icon-object@5.0.0
  - @atlaskit/icon@19.0.8

## 12.5.8

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 12.5.7

### Patch Changes

- [patch][a2d0043716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2d0043716):

  Updated version of analytics-next to fix potential incompatibilities with TS 3.6

## 12.5.6

- Updated dependencies
  [97bab7fd28](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97bab7fd28):
  - @atlaskit/button@13.3.1
  - @atlaskit/form@6.2.3
  - @atlaskit/radio@3.0.18
  - @atlaskit/media-ui@11.6.7
  - @atlaskit/checkbox@10.0.0
  - @atlaskit/docs@8.1.7

## 12.5.5

### Patch Changes

- [patch][fc79969f86](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fc79969f86):

  Update all the theme imports in media to use multi entry points

## 12.5.4

### Patch Changes

- [patch][b8fd0f0847](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b8fd0f0847):

  hot-88372: fix css props breaking in layoutNG.

## 12.5.3

### Patch Changes

- [patch][07dd73fa12](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/07dd73fa12):

  FM-2240 Fix issue where smart links would cause hybrid renderer to crash in Android

## 12.5.2

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 12.5.1

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 12.5.0

### Minor Changes

- [minor][bdee736f14](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bdee736f14):

  ED-7175: unify smart link and hyperlink toolbars

  Also updates the toDOM and parseDOM on ADF nodes, making `url` optional.

  Smart cards can now optionally be passed an onResolve callback, of the shape:

      onResolve?: (data: { url?: string; title?: string }) => void;

  This gets fired when the view resolves a smart card from JSON-LD, either via the client or the
  `data` prop.

### Patch Changes

- [patch][32a88ae6b7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/32a88ae6b7):

  SL-365: link target for smart link should come from props rather than JSON-LD

  This also reduces the possibility of XSS attacks. Implementors should still verify they're not
  passing invalid URLs to the `smart-card` components.-
  [patch][7f1bab3c93](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7f1bab3c93):

  SL-359: pass onClick props to pending and error states

## 12.4.4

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

## 12.4.3

- Updated dependencies
  [84887b940c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84887b940c):
  - @atlaskit/form@6.1.7
  - @atlaskit/icon@19.0.2
  - @atlaskit/textfield@3.0.0

## 12.4.2

### Patch Changes

- [patch][77b09e36eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/77b09e36eb):

  fix: provide the correct url for the edge proxy to api-private.atlassian.com

## 12.4.1

### Patch Changes

- [patch][688f2957ca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/688f2957ca):

  Fixes various TypeScript errors which were previously failing silently

## 12.4.0

### Minor Changes

- [minor][b19bf68c22](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b19bf68c22):

  fix: when environment is not provided then default to using the edge proxy instead

## 12.3.5

### Patch Changes

- [patch][6695dbd447](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6695dbd447):

  fix: ensure smartlinks render a not found view when the link resource isn't found

## 12.3.4

### Patch Changes

- [patch][19a83a0c7e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/19a83a0c7e):

  fixed issues with cards not updating after authentication

## 12.3.3

### Patch Changes

- [patch][8903a232f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8903a232f7):

  fix: fallback to blue links when resolve is unsupported

## 12.3.2

### Patch Changes

- [patch][9f8ab1084b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f8ab1084b):

  Consume analytics-next ts type definitions as an ambient declaration.

## 12.3.1

### Patch Changes

- [patch][6742fbf2cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6742fbf2cc):

  bugfix, fixes missing version.json file

## 12.3.0

### Minor Changes

- [minor][602ab89822](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/602ab89822):

  SL-345 add property for disabling auth flow of Smart Links (for Mobile).

## 12.2.8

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

## 12.2.7

### Patch Changes

- [patch][b346bb2963](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b346bb2963):

  added support for batching of link resolve requests in Smart Card client.

## 12.2.6

### Patch Changes

- [patch][c95713b660](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c95713b660):

  fix lazy rendering offset to be more portable between devices

## 12.2.5

- Updated dependencies
  [87a2638655](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/87a2638655):
  - @atlaskit/button@13.0.10
  - @atlaskit/form@6.1.2
  - @atlaskit/radio@3.0.7
  - @atlaskit/media-ui@11.4.2
  - @atlaskit/checkbox@9.0.0

## 12.2.4

### Patch Changes

- [patch][aed5ccba18](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/aed5ccba18):

  SL-343 fix behaviour when using middle-click or clicking inside of iframes for inline Smart Links.

## 12.2.3

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/docs@8.1.3
  - @atlaskit/button@13.0.9
  - @atlaskit/checkbox@8.0.5
  - @atlaskit/form@6.1.1
  - @atlaskit/inline-message@10.0.7
  - @atlaskit/radio@3.0.6
  - @atlaskit/table-tree@7.0.6
  - @atlaskit/textfield@2.0.3
  - @atlaskit/media-ui@11.4.1
  - @atlaskit/icon@19.0.0

## 12.2.2

### Patch Changes

- [patch][4258086c0d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4258086c0d):

  fix: some smartlinks with sourcecode artifacts were being incorrectly rendered

## 12.2.1

### Patch Changes

- [patch][b5eb352152](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b5eb352152):

  SL-336: fix page crash when state is undefined.

## 12.2.0

### Minor Changes

- [minor][09f094a7a2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/09f094a7a2):

  SL-259: bump react-lazily-render, remove react-lazily-render-scroll-parent.

## 12.1.1

### Patch Changes

- [patch][8e50d00fc6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8e50d00fc6):

  SL-331: fix edit handler for smart-card.

## 12.1.0

### Minor Changes

- [minor][86bf524679](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/86bf524679):

  ED-7117, ED-7087: Fix copy pasting smart links out of editor. Fallback to HTML anchor tag if
  errors occur during rendering (e.g. no provider found).

## 12.0.0

### Major Changes

- [major][393fb6acd2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/393fb6acd2):

  refactor @atlaskit/smart-card front-end: simplification. BREAKING CHANGE: Client no longer accepts
  configuration options as first argument; deprecated in favour of new state management layer.

## 11.1.6

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/docs@8.1.2
  - @atlaskit/button@13.0.8
  - @atlaskit/checkbox@8.0.2
  - @atlaskit/form@6.0.5
  - @atlaskit/inline-message@10.0.3
  - @atlaskit/radio@3.0.3
  - @atlaskit/table-tree@7.0.4
  - @atlaskit/textfield@2.0.1
  - @atlaskit/media-ui@11.2.8
  - @atlaskit/icon@18.0.0

## 11.1.5

### Patch Changes

- [patch][1347760307](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1347760307):
  - fix pull request, branch and commit name formatting

## 11.1.4

- Updated dependencies
  [70862830d6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/70862830d6):
  - @atlaskit/button@13.0.6
  - @atlaskit/form@6.0.4
  - @atlaskit/radio@3.0.2
  - @atlaskit/media-ui@11.2.7
  - @atlaskit/checkbox@8.0.0
  - @atlaskit/icon@17.2.0
  - @atlaskit/theme@9.1.0

## 11.1.3

- [patch][b0ef06c685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0ef06c685):
  - This is just a safety release in case anything strange happened in in the previous one. See Pull
    Request #5942 for details

## 11.1.2

- Updated dependencies
  [66af32c013](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/66af32c013):
- Updated dependencies
  [1da5351f72](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1da5351f72):
  - @atlaskit/inline-message@10.0.0
  - @atlaskit/form@6.0.3
  - @atlaskit/radio@3.0.0

## 11.1.1

- Updated dependencies
  [3af5a7e685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3af5a7e685):
  - @atlaskit/media-ui@11.2.4
  - @atlaskit/page@11.0.0

## 11.1.0

- [minor][4969df0716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4969df0716):
  - fix lazy rendering bugs in Smart Links.

## 11.0.5

- [patch][27f666ed85](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/27f666ed85):
  - Fixed example.

## 11.0.4

- [patch][94ffb3b638](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/94ffb3b638):
  - check for taskType icon in the json payload

## 11.0.3

- [patch][6a52b3d258](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6a52b3d258):
  - fix for clicking behaviour in view/edit mode for Inline Smart Links.

## 11.0.2

- [patch][7e18a6398b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7e18a6398b):
  - improve type safety when defining smart-card environment

## 11.0.1

- [patch][b7687b9981](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b7687b9981):
  - Changed smart link functionality so that it will open in the same tab if clicked.

## 11.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

## 10.5.0

- [minor][593404cba8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/593404cba8):
  - add status lozenge to source code issue references.

## 10.4.2

- Updated dependencies
  [dd95622388](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd95622388):
- Updated dependencies
  [6cdf11238d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6cdf11238d):
  - @atlaskit/form@5.2.10
  - @atlaskit/textarea@1.0.0
  - @atlaskit/textfield@1.0.0

## 10.4.1

- [patch][3e4c4d7e2d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3e4c4d7e2d):
  - fix: send 'Origin' header in resolve requests

## 10.4.0

- [minor][da5a7f3390](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da5a7f3390):
  - fix third-party link extractors to resolve URLs more accurately.

## 10.3.1

- Updated dependencies
  [6c4e41ff36](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6c4e41ff36):
  - @atlaskit/form@5.2.9
  - @atlaskit/radio@1.0.0

## 10.3.0

- [minor][ce985861c3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ce985861c3):
  - Added analytics for UI actions, and updated existing operational analytics events

## 10.2.4

- Updated dependencies
  [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
  - @atlaskit/docs@7.0.3
  - @atlaskit/button@12.0.3
  - @atlaskit/checkbox@6.0.4
  - @atlaskit/form@5.2.7
  - @atlaskit/icon@16.0.9
  - @atlaskit/icon-file-type@3.0.8
  - @atlaskit/icon-object@3.0.8
  - @atlaskit/inline-message@8.0.3
  - @atlaskit/radio@0.5.3
  - @atlaskit/textarea@0.4.4
  - @atlaskit/textfield@0.4.4
  - @atlaskit/media-ui@10.1.5
  - @atlaskit/theme@8.1.7

## 10.2.3

- [patch][3f28e6443c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f28e6443c):
  - @atlaskit/analytics-next-types is deprecated. Now you can use types for @atlaskit/analytics-next
    supplied from itself.

## 10.2.2

- Updated dependencies
  [1e826b2966](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e826b2966):
  - @atlaskit/docs@7.0.2
  - @atlaskit/analytics-next@4.0.3
  - @atlaskit/checkbox@6.0.3
  - @atlaskit/form@5.2.5
  - @atlaskit/icon@16.0.8
  - @atlaskit/icon-file-type@3.0.7
  - @atlaskit/icon-object@3.0.7
  - @atlaskit/inline-message@8.0.2
  - @atlaskit/page@9.0.3
  - @atlaskit/radio@0.5.2
  - @atlaskit/textarea@0.4.1
  - @atlaskit/textfield@0.4.3
  - @atlaskit/theme@8.1.6
  - @atlaskit/media-ui@10.1.3
  - @atlaskit/button@12.0.0

## 10.2.1

- [patch][d13fad66df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13fad66df):
  - Enable esModuleInterop for typescript, this allows correct use of default exports

## 10.2.0

- [minor][9b0dd21ce7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9b0dd21ce7):
  - allow the appearance of lozenges within smart link tasks to be configured

## 10.1.2

- [patch][aa117f5341](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/aa117f5341):
  - fix alignment and UI for inline Smart Links.

## 10.1.1

- Updated dependencies
  [f504850fe2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f504850fe2):
  - @atlaskit/form@5.2.4
  - @atlaskit/textarea@0.4.0

## 10.1.0

- [minor][11a6c98707](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/11a6c98707):
  - refactor Smart Links frontend directory structure.

## 10.0.2

- Updated dependencies
  [8eff47cacb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8eff47cacb):
  - @atlaskit/form@5.2.3
  - @atlaskit/textfield@0.4.0

## 10.0.1

- [patch][1bcaa1b991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bcaa1b991):
  - Add npmignore for index.ts to prevent some jest tests from resolving that instead of index.js

## 10.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - Dropped ES5 distributables from the typescript packages

## 9.11.4

- [patch][8ed53a1cbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8ed53a1cbb):
  - fix padding, wrapping for inline smart links.

## 9.11.3

- Updated dependencies
  [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - @atlaskit/button@10.1.3
  - @atlaskit/icon@16.0.4
  - @atlaskit/icon-file-type@3.0.4
  - @atlaskit/icon-object@3.0.4
  - @atlaskit/textarea@0.2.5
  - @atlaskit/analytics-gas-types@3.2.5
  - @atlaskit/media-ui@9.2.1
  - @atlaskit/outbound-auth-flow-client@1.0.4
  - @atlaskit/docs@7.0.0
  - @atlaskit/analytics-next@4.0.0
  - @atlaskit/checkbox@6.0.0
  - @atlaskit/form@5.1.8
  - @atlaskit/inline-message@8.0.0
  - @atlaskit/page@9.0.0
  - @atlaskit/radio@0.5.0
  - @atlaskit/textfield@0.3.0
  - @atlaskit/theme@8.0.0

## 9.11.2

- Updated dependencies
  [e9b824bf86](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e9b824bf86):
  - @atlaskit/form@5.1.7
  - @atlaskit/textfield@0.2.0

## 9.11.1

- [patch][2cb8c44165](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2cb8c44165):
  - Fix environments mix-up

## 9.11.0

- [minor][41147bbc4c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/41147bbc4c):
  - Fix for links in editor

## 9.10.0

- [minor][ea423a619f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ea423a619f):
  - Fixed the call to the /check endpoint

## 9.9.0

- [minor][7f70e97f98](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7f70e97f98):
  - Added environments to client

## 9.8.0

- [minor][1594f351d9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1594f351d9):
  - added inline extractors for Bitbucket and Github.

## 9.7.1

- Updated dependencies
  [d5bce1ea15](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d5bce1ea15):
  - @atlaskit/media-ui@9.0.0

## 9.7.0

- [minor][1c62bcce7d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c62bcce7d):
  - Fix a problem with smart cards not appearing sometimes when lazy rendered and lazy loaded after
    code-split.

## 9.6.8

- [patch][af3918bc89](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/af3918bc89):
  - The url part of the unauthorized link is now grey

## 9.6.7

- [patch][abce6949c0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/abce6949c0):
  - fix icon sizing and url key.

## 9.6.6

- [patch][5ae645d661](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ae645d661):
  - Fixing analytics in smart-cards

## 9.6.5

- [patch][2035bef8fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2035bef8fb):
  - Fix inline extractor priority preventing @type arrays in some cases.

## 9.6.4

- [patch][56c5a4b41f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/56c5a4b41f):
  - Fix "try again" should not be showing when there are no auth methods

## 9.6.3

- [patch][63e6f7d420](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/63e6f7d420):
  - Fix missing attributes for link view

## 9.6.2

- [patch][cbc601aed3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cbc601aed3):
  - Added missing type of events for Confluence

## 9.6.1

- [patch][bef9abc8de](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bef9abc8de):
  - added background colour to inline card views, fixed icon alignment.

## 9.6.0

- [minor][27b12fdfc6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/27b12fdfc6):
  - added support for rendering of icons in Jira links

## 9.5.0

- [minor][d664fc3d49](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d664fc3d49):
  - added support for rendering of icons with Confluence links

## 9.4.1

- Updated dependencies
  [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
  - @atlaskit/docs@6.0.1
  - @atlaskit/button@10.1.2
  - @atlaskit/checkbox@5.0.11
  - @atlaskit/form@5.1.2
  - @atlaskit/inline-message@7.0.11
  - @atlaskit/radio@0.4.6
  - @atlaskit/media-ui@8.2.5
  - @atlaskit/icon@16.0.0

## 9.4.0

- [minor][8ff07c1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8ff07c1):
  - Analytics, first attempt, validate the idea

- [minor][7777442](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7777442):
  - More analytics for smart links

- [minor][7302ea6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7302ea6):
  - Analytics for smart cards

## 9.3.0

- [minor][150626e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/150626e):
  - add support for source code repository urls (currently Bitbucket and Github) in smart-cards.

## 9.2.2

- Updated dependencies [647a46f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/647a46f):
  - @atlaskit/radio@0.4.5
  - @atlaskit/textfield@0.1.5
  - @atlaskit/form@5.0.0

## 9.2.1

- [patch][9c50550](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c50550):
  - Do not show connect button if there are no auth methods.

## 9.2.0

- [minor][95f98cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/95f98cc):
  - User can click on a smart card to open a new window/tab

## 9.1.0

- [minor][1175616](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1175616):
  - Simplified error state in inline cards: no red state anymore, just blue link

## 9.0.4

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/button@10.1.1
  - @atlaskit/checkbox@5.0.9
  - @atlaskit/field-range@5.0.12
  - @atlaskit/field-text@7.0.18
  - @atlaskit/field-text-area@4.0.14
  - @atlaskit/form@4.0.21
  - @atlaskit/icon@15.0.2
  - @atlaskit/icon-file-type@3.0.2
  - @atlaskit/icon-object@3.0.2
  - @atlaskit/inline-message@7.0.10
  - @atlaskit/page@8.0.12
  - @atlaskit/radio@0.4.4
  - @atlaskit/theme@7.0.1
  - @atlaskit/media-ui@8.1.2
  - @atlaskit/outbound-auth-flow-client@1.0.2
  - @atlaskit/docs@6.0.0

## 9.0.3

- Updated dependencies [5de3574](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5de3574):
  - @atlaskit/media-ui@8.0.0

## 9.0.2

- Updated dependencies [d13242d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13242d):
  - @atlaskit/docs@5.2.3
  - @atlaskit/button@10.0.4
  - @atlaskit/checkbox@5.0.8
  - @atlaskit/field-range@5.0.11
  - @atlaskit/field-text@7.0.16
  - @atlaskit/field-text-area@4.0.13
  - @atlaskit/form@4.0.20
  - @atlaskit/icon@15.0.1
  - @atlaskit/icon-file-type@3.0.1
  - @atlaskit/icon-object@3.0.1
  - @atlaskit/inline-message@7.0.9
  - @atlaskit/radio@0.4.3
  - @atlaskit/media-ui@7.8.2
  - @atlaskit/theme@7.0.0

## 9.0.1

- [patch][4c0c2a0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4c0c2a0):
  - Fix Cards throwing Error when client is not provided.

## 9.0.0

- [major][df32968](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df32968):
  - Introduced pending state (which is represented as a link) and a race between resolving state and
    the data fetch.

## 8.8.5

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
  - @atlaskit/docs@5.2.2
  - @atlaskit/button@10.0.1
  - @atlaskit/checkbox@5.0.7
  - @atlaskit/form@4.0.19
  - @atlaskit/inline-message@7.0.8
  - @atlaskit/radio@0.4.2
  - @atlaskit/media-ui@7.6.2
  - @atlaskit/icon-file-type@3.0.0
  - @atlaskit/icon-object@3.0.0
  - @atlaskit/icon@15.0.0

## 8.8.4

- Updated dependencies [6998f11](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6998f11):
  - @atlaskit/docs@5.2.1
  - @atlaskit/checkbox@5.0.6
  - @atlaskit/field-text@7.0.15
  - @atlaskit/field-text-area@4.0.12
  - @atlaskit/form@4.0.18
  - @atlaskit/icon@14.6.1
  - @atlaskit/icon-file-type@2.0.1
  - @atlaskit/icon-object@2.0.1
  - @atlaskit/inline-message@7.0.7
  - @atlaskit/page@8.0.11
  - @atlaskit/radio@0.4.1
  - @atlaskit/theme@6.2.1
  - @atlaskit/media-ui@7.6.1
  - @atlaskit/field-range@5.0.9
  - @atlaskit/button@10.0.0

## 8.8.3

- Updated dependencies [b42680b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b42680b):
  - @atlaskit/form@4.0.17
  - @atlaskit/radio@0.4.0

## 8.8.2

- [patch][b859e08](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b859e08):
  - Update dependent versions

## 8.8.1

- Updated dependencies [8199088](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8199088):
  - @atlaskit/form@4.0.16
  - @atlaskit/radio@0.3.0

## 8.8.0

- [minor][93b31fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/93b31fa):
  - Add support for nested <SmartCardProvider />

## 8.7.1

- [patch][00cd9a8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/00cd9a8):
  - Add tag support for inline task card.

## 8.7.0

- [minor][e89e244](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e89e244):
  - Implemented time-based caching for the client.

## 8.6.3

- [patch][4b989c3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4b989c3):
  - Fix inline cards crashing after change to the format.

## 8.6.2

- [patch][a567cc9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a567cc9):
  - Improve rendering of Smart Cards.

## 8.6.1

- [patch][7bc4461](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7bc4461):
  - ED-5565: support connecting external React.Context to nodeviews

## 8.6.0

- [minor][1aa57ab](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1aa57ab):

  Clean up for media up and new task converter for smart cards

- [minor][d310628](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d310628):

  Added a converter for atlassian:task type

## 8.5.2

- [patch] ED-5439: add block smart cards, toolbar switcher
  [5f8bdfe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5f8bdfe)

## 8.5.1

- [patch] fix cards being reloaded with the same definition id
  [b4b6a45](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b4b6a45)

## 8.5.0

- [minor] Added task converter
  [8678076](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8678076)

## 8.4.1

- [patch] Update blockcard and inline card exports to be compatible with tree shaking. Preperation
  for asyncloading parts of smart card
  [ced32d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ced32d0)

## 8.4.0

- [minor] Client to be extended
  [039c0ad](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/039c0ad)

## 8.3.3

- [patch] Replace @atlassian/outbound-auth-flow-client with @atlaskit/
  [faff9c1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/faff9c1)

## 8.3.2

- [patch] expose onClick handler for Card
  [3f5585c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f5585c)

## 8.3.1

- [patch] Additional test case
  [9b86661](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9b86661)

## 8.3.0

- [minor] Refactored the rxjs set up for smart cards
  [026c96e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/026c96e)

## 8.2.4

- [patch] Removes usages of rxjs/Rx
  [d098f25](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d098f25)

## 8.2.3

- [patch] Fix rxjs and date-fns import in TS components
  [ab15cee](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab15cee)

## 8.2.2

- [patch] Updated dependencies
  [dae7792](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dae7792)
  - @atlaskit/media-ui@6.0.0

## 8.2.1

- [patch] Fix rxjs imports to only import what's needed
  [2e0ce2b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e0ce2b)

## 8.2.0

- [minor] Added `isSelected` to the `Card` component (inline resolved view)
  [6666d82](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6666d82)

## 8.1.2

- [patch] Updated dependencies
  [4194aa4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4194aa4)
  - @atlaskit/form@4.0.9
  - @atlaskit/select@6.0.0

## 8.1.1

- [patch] Updated dependencies
  [d8d8107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d8d8107)
  - @atlaskit/select@5.0.14
  - @atlaskit/form@4.0.0

## 8.1.0

- [minor] Switched to the amerizan way of spelling unauthorized
  [7c223f9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c223f9)

## 8.0.1

- [patch] Updated dependencies
  [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
  - @atlaskit/media-ui@5.1.2

## 8.0.0

- [major] fix call to ORS by switching to fetch from XHR
  [48b95b0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/48b95b0)
- [patch] Cleaner fetch function
  [e9b1477](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e9b1477)

## 7.0.6

- [patch] Updated dependencies
  [333a440](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/333a440)
  - @atlaskit/inline-message@7.0.0
- [none] Updated dependencies
  [1d9e75a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1d9e75a)
  - @atlaskit/inline-message@7.0.0
- [none] Updated dependencies
  [a3109d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a3109d3)
  - @atlaskit/inline-message@7.0.0
- [none] Updated dependencies
  [87d45d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/87d45d3)
  - @atlaskit/inline-message@7.0.0
- [none] Updated dependencies
  [a08b0c2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a08b0c2)
  - @atlaskit/inline-message@7.0.0

## 7.0.5

- [patch] ED-4824: added renderer support for smart cards
  [7cf0a78](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7cf0a78)

## 7.0.4

- [patch] ED-5222: bump react-lazily-render package
  [5844820](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5844820)

## 7.0.3

- [patch] Fix es5 exports of some of the newer modules
  [3f0cd7d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f0cd7d)

## 7.0.2

- [patch] Updated dependencies
  [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
  - @atlaskit/select@5.0.7
  - @atlaskit/page@8.0.2
  - @atlaskit/media-ui@5.0.2
  - @atlaskit/field-range@5.0.2
  - @atlaskit/field-text@7.0.3
  - @atlaskit/docs@5.0.2
  - @atlaskit/inline-message@6.0.2
  - @atlaskit/form@3.1.4

## 7.0.1

- [patch] Fix CORS request in Smart Card
  [b0e2ce3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0e2ce3)

## 7.0.0

- [major] Implemented smart cards and common views for other cards
  [fa6f865](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fa6f865)
- [major] Implemented smart cards and common UI elements
  [fdd03d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdd03d8)
- [major] Implement smart card
  [49c8425](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49c8425)
- [major] Smart cards implementation and moved UI elements into media-ui package
  [3476e01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3476e01)
- [major] Updated dependencies
  [fa6f865](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fa6f865)
  - @atlaskit/media-ui@5.0.0
- [major] Updated dependencies
  [fdd03d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdd03d8)
  - @atlaskit/media-ui@5.0.0
- [major] Updated dependencies
  [49c8425](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49c8425)
  - @atlaskit/media-ui@5.0.0
- [major] Updated dependencies
  [3476e01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3476e01)
  - @atlaskit/media-ui@5.0.0

## 6.0.1

- [patch] Updated dependencies
  [e6b1985](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e6b1985)
  - @atlaskit/tooltip@12.0.0
  - @atlaskit/icon@13.1.1
  - @atlaskit/dropdown-menu@6.1.1
  - @atlaskit/avatar-group@2.0.1
  - @atlaskit/avatar@14.0.1

## 6.0.0

- [major] Updates to React ^16.4.0
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- [major] Updated dependencies
  [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
  - @atlaskit/tooltip@11.0.0
  - @atlaskit/inline-message@6.0.0
  - @atlaskit/field-text@7.0.0
  - @atlaskit/page@8.0.0
  - @atlaskit/button@9.0.0
  - @atlaskit/media-ui@4.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/lozenge@6.0.0
  - @atlaskit/field-range@5.0.0
  - @atlaskit/badge@9.0.0
  - @atlaskit/spinner@9.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/icon@13.0.0
  - @atlaskit/dropdown-menu@6.0.0
  - @atlaskit/avatar-group@2.0.0
  - @atlaskit/avatar@14.0.0
- [major] Updated dependencies
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
  - @atlaskit/page@8.0.0
  - @atlaskit/media-ui@4.0.0
  - @atlaskit/tooltip@11.0.0
  - @atlaskit/inline-message@6.0.0
  - @atlaskit/field-text@7.0.0
  - @atlaskit/button@9.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/lozenge@6.0.0
  - @atlaskit/field-range@5.0.0
  - @atlaskit/badge@9.0.0
  - @atlaskit/spinner@9.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/icon@13.0.0
  - @atlaskit/dropdown-menu@6.0.0
  - @atlaskit/avatar-group@2.0.0
  - @atlaskit/avatar@14.0.0

## 5.3.3

- [none] Updated dependencies
  [da63331](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da63331)
  - @atlaskit/button@8.2.5
  - @atlaskit/dropdown-menu@5.2.3
  - @atlaskit/avatar-group@1.0.2
  - @atlaskit/avatar@13.0.0
- [patch] Updated dependencies
  [7724115](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7724115)
  - @atlaskit/avatar@13.0.0
  - @atlaskit/button@8.2.5
  - @atlaskit/dropdown-menu@5.2.3
  - @atlaskit/avatar-group@1.0.2

## 5.3.2

- [patch] Updated dependencies
  [8a01bcd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8a01bcd)
  - @atlaskit/avatar@12.0.0
  - @atlaskit/dropdown-menu@5.2.2
  - @atlaskit/avatar-group@1.0.0

## 5.3.1

- [patch] Updated dependencies
  [cdba8b3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cdba8b3)
  - @atlaskit/spinner@8.0.0
  - @atlaskit/button@8.2.3

## 5.3.0

- [minor] Error view for inline smart card
  [74a0d46](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/74a0d46)
- [minor] Implemented auth error view for the inline card
  [6c6f078](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6c6f078)
- [minor] Implemented auth error view for inline SC
  [5bb26b4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5bb26b4)

## 5.2.1

- [patch] Update changelogs to remove duplicate
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
- [none] Updated dependencies
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
  - @atlaskit/media-ui@3.1.1
  - @atlaskit/theme@4.0.3
  - @atlaskit/spinner@7.0.1
  - @atlaskit/lozenge@5.0.3
  - @atlaskit/inline-message@5.1.1
  - @atlaskit/icon@12.1.1
  - @atlaskit/dropdown-menu@5.0.3
  - @atlaskit/button@8.1.1
  - @atlaskit/badge@8.0.3
  - @atlaskit/avatar@11.1.1
  - @atlaskit/docs@4.1.1

## 5.2.0

- [patch] Updated dependencies
  [9d20f54](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d20f54)
  - @atlaskit/spinner@7.0.0
  - @atlaskit/page@7.1.0
  - @atlaskit/tooltip@10.2.0
  - @atlaskit/dropdown-menu@5.0.2
  - @atlaskit/avatar@11.1.0
  - @atlaskit/icon@12.1.0
  - @atlaskit/media-ui@3.1.0
  - @atlaskit/docs@4.1.0
  - @atlaskit/theme@4.0.2
  - @atlaskit/lozenge@5.0.2
  - @atlaskit/field-text@6.0.2
  - @atlaskit/field-range@4.0.2
  - @atlaskit/badge@8.0.2
  - @atlaskit/inline-message@5.1.0
  - @atlaskit/button@8.1.0

## 5.1.1

- [patch] Fix UI issues with inline card resolving view
  [2de7ce7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2de7ce7)
- [patch] Fix for inline resolved card
  [97efb49](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97efb49)
- [patch] Fix the resolving view
  [f86d117](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f86d117)

## 5.1.0

- [minor] added the LinkView for inline cards in the resolving/errored state
  [823caef](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/823caef)

## 5.0.0

- [major] Renamed and refactored the resolved for inline cards
  [732d2f5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/732d2f5)

## 4.0.0

- [major] makes styled-components a peer dependency and upgrades version range from 1.4.6 - 3 to
  ^3.2.6 [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
- [patch] Updated dependencies
  [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
  - @atlaskit/page@7.0.0
  - @atlaskit/media-ui@3.0.0
  - @atlaskit/tooltip@10.0.0
  - @atlaskit/icon@12.0.0
  - @atlaskit/inline-message@5.0.0
  - @atlaskit/field-text@6.0.0
  - @atlaskit/button@8.0.0
  - @atlaskit/lozenge@5.0.0
  - @atlaskit/field-range@4.0.0
  - @atlaskit/badge@8.0.0
  - @atlaskit/spinner@6.0.0
  - @atlaskit/docs@4.0.0
  - @atlaskit/dropdown-menu@5.0.0
  - @atlaskit/avatar@11.0.0

## 3.0.4

- [patch] Updated dependencies
  [1c87e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c87e5a)
  - @atlaskit/page@6.0.4

## 3.0.3

- [patch] fix inline smart-cards to support styled-components v1
  [35d547f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d547f)

## 3.0.2

- [patch] Updated dependencies
  [d662caa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d662caa)
  - @atlaskit/icon@11.3.0
  - @atlaskit/media-ui@2.1.1
  - @atlaskit/tooltip@9.2.1
  - @atlaskit/page@6.0.3
  - @atlaskit/inline-message@4.0.2
  - @atlaskit/field-text@5.0.3
  - @atlaskit/dropdown-menu@4.0.3
  - @atlaskit/button@7.2.5
  - @atlaskit/badge@7.1.2
  - @atlaskit/spinner@5.0.2
  - @atlaskit/avatar@10.0.6
  - @atlaskit/docs@3.0.4
  - @atlaskit/lozenge@4.0.1

## 3.0.1

- [patch] add @types/prop-types to dependencies of smart-card
  [d558d2b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d558d2b)

## 3.0.0

- [major] Renamed smart card components and exposed inline smart card views
  [1094bb6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1094bb6)

## 2.0.2

- [patch] Implemented <InlineCardView /> for displaying a smart card inline with text. This view is
  NOT directly exported to consumers.
  [293b3a7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/293b3a7)

## 2.0.1

- [patch] Added missing dependencies and added lint rule to catch them all
  [0672503](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0672503)

## 2.0.0

- [major] Bump to React 16.3.
  [4251858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4251858)

## 1.0.2

- [patch] fixed missing and inccorect versions of dependencies
  [7bfbb09](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7bfbb09)
- [patch] fix dependencies [0e57cde](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0e57cde)

## 1.0.1

- [patch] fix path for atkaskit in package.json
  [6ac9661](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6ac9661)
