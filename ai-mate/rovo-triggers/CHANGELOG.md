# @atlaskit/rovo-triggers

## 14.13.0

### Minor Changes

- [`6d26dd843db61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d26dd843db61) -
  Reserve the first message size for eligible Rovo Chat mini-modal launches from Post Office behind
  the rovo_chat_mini_modal_prompt_preview gate. The new getPendingOnceEvent helper lets the
  mini-modal preview a queued launch without consuming it.

### Patch Changes

- Updated dependencies

## 14.12.2

### Patch Changes

- [`a3c3086ef93d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3c3086ef93d6) -
  Document `chatEntryPoint` as the field for new Rovo Chat launch surfaces and clarify how
  `resultAttributionContext` supplies attribution for message sends and selected AI result events.

## 14.12.1

### Patch Changes

- [`ae392f30e1744`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae392f30e1744) -
  Prevent Chat link outcomes from inheriting the page-load origin when the campaign changes before
  capture under `rovo_chat_campaign_attribution`.

## 14.12.0

### Minor Changes

- [`dd31f7b450a97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd31f7b450a97) -
  Behind `platform_editor_agent_telepointer_sync`, share the Confluence page edit target and reuse
  the editor’s AI cursor for Rovo and Studio from request through application. Editors without AI
  still see a collaborator cursor.

### Patch Changes

- Updated dependencies

## 14.11.0

### Minor Changes

- [`31dadcd442ddd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31dadcd442ddd) -
  `sendChatLink` now records one `rovoChatLink handled` outcome for each click it sends, behind
  `rovo_chat_campaign_attribution`. The outcome has the new entry `send`, the origin ID of the
  button URL's `atlOrigin` and its campaign ID. It records that no draft was requested, and its
  applied panel repeats the requested one, because nothing on that path reports back which panel
  opened. `LinkLaunchOutcome['entry']` gains `send`. A URL that cannot be read records nothing, and
  the skill browser `sendChatLink` opens in place is still recorded by the draft helper. An
  `atlOrigin` padded in part is now read as the origin tracing library reads it, for every entry.

### Patch Changes

- Updated dependencies

## 14.10.0

### Minor Changes

- [`7ca33adb95e06`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ca33adb95e06) -
  Adds `sendChatLink` under `@atlaskit/rovo-triggers/chat-link-send`. An in-product button passes
  its configured Rovo Chat link and its `usePublish` function, and the helper sends the link's
  prompt and skill and requests the panel the link names. The host product decides the panel Chat
  opens in. A skill is sent as one skill chip followed by the prompt as written.
  `rovoChatSkill=:browse` with no prompt opens the skill browser in place through the draft helper,
  and Chat opens without it when nothing on the page takes it. The caller reads
  `rovo_chat_campaign_new_params` and calls the helper only while it is on. The button opens Chat,
  so its URL is read as a Chat link whatever its `rovoChatPathway`. A URL that cannot be read opens
  Chat empty. Its events are marked `consumeOnce`, so one Chat sends the message when Chat moves to
  another panel.

  `openChatLinkDraft` now accepts a button URL that only opens the skill browser, and takes
  `{ loadLink: false }` as a second argument to return `'blocked'` instead of loading the link. Its
  URL input takes an optional `isChatLink: true`, which reads the URL as a Chat link without
  `rovoChatPathway=chat`. Chat reads the same field when it rechecks the input.

## 14.9.5

### Patch Changes

- [`498bde5f25fa1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/498bde5f25fa1) -
  Simplify nested conditionals in chat input while preserving behavior.

## 14.9.4

### Patch Changes

- Updated dependencies

## 14.9.3

### Patch Changes

- [`6e6ab5b8d1edd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e6ab5b8d1edd) -
  Enable noUncheckedIndexedAccess and suppress newly reported TypeScript errors.
- Updated dependencies

## 14.9.2

### Patch Changes

- [`cec6531399d4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cec6531399d4d) -
  Simplify nested conditional expressions in Rovo launch parameters while preserving behavior.

## 14.9.1

### Patch Changes

- [`1d52f604bbc1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d52f604bbc1b) -
  Rovo Chat links now always keep the once-decoded parameter value when a second decode fails, so
  prompts such as `50% off` keep their text and the other parameters on the link.

## 14.9.0

### Minor Changes

- [`d9f034a88b6c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9f034a88b6c0) -
  Allow Rovo Chat links to open the skill browser and keep an optional prompt editable.
- [`38025edb29b71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38025edb29b71) -
  Behind the `kd_sain_chat_lumina_visual_parity` experiment, add optional
  `message_metadata.sain_answer` to seeded Chat dialogues. `createSeededConversation` and
  `useSavedSearchAnswer` preserve and display the standalone list on the first turn and in history.
- [`c7c33156622be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7c33156622be) -
  A host can report the surface Rovo Chat is in after a link opens it, so the `rovoChatLink handled`
  event records that surface. `takeLinkOpenWithSurface` takes an optional `openHost` that opens Chat
  for a launch and returns the surface, and `ChatOpenerSubscriber` reads the surface
  `onTriggerOpeningChat` returns for a link. A link that asked for the sidebar and is in the
  mini-modal is recorded with the new `fallbackReason` `surfaceForced`. The surface is read only
  with `rovo_chat_campaign_new_params`, `rovo_chat_params_single_decode` and
  `rovo_chat_url_param_fixes` on. A host that returns nothing is recorded as before.

  `ChatOpenerSubscriber` also takes `holdSidebarLinkForMiniModal`, for a page that is about to show
  Chat in the mini-modal whatever a link asks for. A link that asks for the sidebar then waits for
  the mini-modal to register, as one that asks for the mini-modal does.

## 14.8.0

### Minor Changes

- [`e92b7b8eafc3a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e92b7b8eafc3a) -
  When rr-knowledge-tab-improvements is enabled, report successfully finalized Confluence content
  IDs and their destination separately from attempted IDs in content finalization notifications,
  including the resumed-conversation path under platform_aifc_finalized_destination_v2.

## 14.7.0

### Minor Changes

- [`b24d1fdd39471`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b24d1fdd39471) -
  Open floating Rovo Chat when the built-in agent is selected in Jira full issue view, and reopen
  the same conversation in the sidebar from its session card. Chat and skill starters send prompts
  into that conversation.

  Use the `@atlassian/rovo-conversation-actions/action-item` entry point for launcher rows with
  disabled-state support. Work-item launches preserve agent version and space and wait for the bound
  session before sending a host prompt. The work-item conversation lookup accepts an optional
  rejection callback.

  The identity lookup supports retrying an empty account ID on a later selection.

## 14.6.0

### Minor Changes

- [`e17529eec169b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e17529eec169b) -
  Support rovoChatSkill and the optional skill field in openChatLinkDraft behind
  rovo_chat_campaign_new_params.

### Patch Changes

- [`7a1290bb645b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a1290bb645b7) -
  `getRovoParams()` now returns booleans for `triggerOpen`, `stagingAreaOpen` and
  `promptLibraryOpen` in every host, including those that previously received raw strings. Only the
  exact decoded string `true` becomes `true`. Other supplied values become `false`, and omitted
  fields stay unset.

  This removes the `rovo_chat_strict_boolean_url_params` gate.

## 14.5.0

### Minor Changes

- [`88740bd9892ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88740bd9892ec) -
  Rovo Chat opened from a link now opens in the panel the link asks for with `rovoChatSurface`
  (`sidebar` or `mini-modal`). It needs `rovo_chat_campaign_new_params`,
  `rovo_chat_strict_boolean_url_params`, `rovo_chat_params_single_decode` and
  `rovo_chat_url_param_fixes` to all be on. `@atlaskit/rovo-triggers` adds `surface` to the Chat
  link params and `takeLinkOpenWithSurface` to `@atlaskit/rovo-triggers/link-launch`, and writes the
  requested surface into the link `openChatLinkDraft` falls back to. `ChatOpenerSubscriber` takes
  `isMiniModalAvailable` so a link that asks for the mini-modal waits for it to register. Where a
  host leaves it out, that link opens in the sidebar. `takeLinkOpenWithSurface` takes `'hold'`,
  which keeps that open in the launch until a later call takes it, so cancelling the launch drops
  it, or `'unsupported'`, which opens and records it as a sidebar open. The `rovoChatLink handled`
  event records `surfaceUnavailable` for that fallback and `unknownValue` for a surface it ignored.
  `@atlaskit/rovo-triggers/link-launch` adds `getLinkHostRouteKey`, and
  `@atlassian/conversation-assistant/controllers/chat-opener-subscriber/chat-link-open-source`
  exports `CHAT_LINK_OPEN_SOURCE`, the source hosts receive for these opens.
  `@atlaskit/rovo-triggers/chat-link-draft/source` exports `CHAT_LINK_DRAFT_SOURCE`, the source of
  an `openChatLinkDraft` open.

### Patch Changes

- Updated dependencies

## 14.4.0

### Minor Changes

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

## 14.3.0

### Minor Changes

- [`c1f46c36bb883`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1f46c36bb883) -
  Add the list of approved link drafts and carry a draft's approval from the link launch to the
  composer, behind rovo_chat_campaign_new_params. A link or in-product message whose plain-text
  draft exactly matches an approved entry can open without the review banner.
  `@atlaskit/rovo-triggers/link-launch` adds `getApprovedLinkDraftPromptForDraft`, and
  `beginLinkLaunchFromPrompt` takes the helper's original input as an optional third argument.
  `insertHighlightActionsEditorPlaceholder` takes an optional `isApprovedLinkDraft` option.
  `finishLinkDraft` takes an optional third argument, whether the composer showed the draft without
  the review banner, and the `rovoChatLink handled` outcome records it as `reviewBannerHidden`.

## 14.2.0

### Minor Changes

- [`3d130026273fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d130026273fe) -
  Offer Try skill after successful manual or natural-language skill creation, behind the
  rovo_chat_try_created_skill gate. Keep the success flag visible when it offers Try skill.
  Selecting the action dismisses the flag and opens Chat with an editable skill draft.

  Use the shared Chat opener for Studio's Test action. Reuse the current Studio sidebar when
  available; otherwise navigate to the created skill before opening Chat.

  Attribute skill selection and subsequent invocation to trySkill.

  Refresh the receiving Chat's skill library before inserting a Try skill draft. Mount the Studio
  Try skill subscriber only when the rollout gate is enabled. Wait for navigation identifiers to
  load and cancel pending drafts when navigation leaves the requested skill.

  Dismiss the Studio authoring modal before opening the Try skill draft, reveal the Chat composer
  when a menu is active, and retain invocation attribution with the originating draft.

## 14.1.0

### Minor Changes

- [`52d9e2efb8200`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52d9e2efb8200) -
  Expose a work-item chat entrypoint for binding a Jira picker draft to its issue-linked
  conversation in rovo_as_agent_v2_experiment.

## 14.0.0

### Major Changes

- [`594cc43b3ebe6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/594cc43b3ebe6) -
  Remove the `keep_existing_page_structure` creation context experience. No product sends it since
  the copy-with-rovo experiment was removed.

  **Breaking scenario**: code passing `experience: 'keep_existing_page_structure'` in a creation
  context no longer type-checks.

## 13.5.0

### Minor Changes

- [`fc1db00ee5567`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc1db00ee5567) -
  Made replying to ask_question actions in Rovo Chat respond to the action instead of sending a new
  chat message.

### Patch Changes

- [`5d20d5f8596e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d20d5f8596e1) -
  Rovo Chat sends one `rovoChatLink handled` operational event for each launch it handles from a
  link or from `openChatLinkDraft`, behind the `rovo_chat_campaign_attribution` gate. Chat reads the
  optional `rovoChatCampaign` link parameter, and the helper's `campaign` and `atlOrigin` fields,
  only for this event. `cancelLinkLaunch` and `cancelPendingLinkDraft` take an optional reason. A
  composer that claims a link draft reports whether it inserted it with the new `finishLinkDraft`.
  Adds `finishLinkDraft`, `readLinkLaunchAttribution`, `reportLegacyLinkLaunch` and
  `subscribeToLinkLaunchOutcomes` to `@atlaskit/rovo-triggers/link-launch`. With
  `rovo_chat_url_param_fixes` on, a link's draft is no longer dropped when origin tracing removes
  `atlOrigin` from the address after Chat has taken the launch.

## 13.4.2

### Patch Changes

- [`a0cd5e8d07a9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0cd5e8d07a9f) -
  Allow chat-new callers to supply suggested questions alongside seeded answers, using the existing
  Rovo follow-up renderer and send flow. Jira uses this for questions generated from work item
  summaries.

  Show the default Rovo loading screen while a seeded answer is created. Expand the floating chat
  before painting the loader, persist that size through setup, and replace loading with the summary
  and questions without a later content-driven resize.

  Add a source-scoped opt-in standard loading fallback across the assistant and UI bundles. Jira
  enables it behind `thor_work_item_summary_rovo_continuation`, only for a pending work-item-summary
  launch. Preserve existing bundle loading for ordinary Rovo and other seeded-chat sources, and keep
  the loading boundary stable when setup completes so the chat and unsent draft are not remounted.

  Under `thor_work_item_summary_rovo_continuation`, reuse the pending seeded-chat state to keep the
  standard loader visible before the chat event handler is ready, and clear it after setup settles.

  Show the saved summary as soon as chat setup finishes, then append background-generated follow-ups
  without blocking the summary or replacing newer messages. Reuse Jira's questions through
  `getFollowUps`, gated by `thor_work_item_summary_rovo_continuation`.

  Use persisted seeded message IDs from CAP's create response to attach follow-ups without fetching
  the same transcript again. Retain the history fallback for older CAP responses.

  Build the seeded summary with the existing assistant-message helper and its canonical agent
  identity so suggested questions can be sent immediately, before background metadata hydration.

  Limit the legacy-response assistant identity fallback to the gated Jira work item handoff and
  report failed legacy history lookups through the existing error logger without logging content or
  errors from the server.

  Let Jira atomically claim the existing pending seeded-chat state behind its work item summary
  gate. Ignore repeated launches until setup settles, including when follow-ups are cached, and
  reuse the existing completion and failure cleanup to allow retries. Other Rovo callers retain
  their existing pending-state and chat event behavior.

  Preserve the seeded placeholder loading status through queued chat selection for the gated Jira
  work item summary handoff. Other launches retain the existing new-chat status reset.

  Release an unhandled work-item-summary launch after 60 seconds behind
  `thor_work_item_summary_rovo_continuation`. Cancel that delivery timeout when the chat subscriber
  accepts the event, leaving active setup under the existing completion/failure cleanup. Expired or
  cancelled timers cannot release a newer launch or another feature's pending state.

  Keep the supplied work item summary when legacy CAP history is empty or has no assistant message.
  Require both `thor_work_item_summary_rovo_continuation` and the work-item-summary source before
  creating its loading placeholder or forwarding generated follow-ups through chat-new.

## 13.4.1

### Patch Changes

- [`4f3e1a5d32938`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f3e1a5d32938) -
  Rovo Chat builds a link's launch fields in one place for a link in the address and for
  `openChatLinkDraft`, and the helper's fallback link is written from the same fields. Behavior is
  unchanged. `beginLinkLaunchFromPrompt` also accepts the fields Chat read from the helper's input
  in place of a bare prompt.

## 13.4.0

### Minor Changes

- [`8fdb8925d6c84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8fdb8925d6c84) -
  [ux] Allow Confluence Create with Rovo to opt out of `prompt_rovo_chat_with_loom` across the
  prompt, follow-up chat, brief rendering, and recording attribution.

## 13.3.1

### Patch Changes

- [`85274f25cb414`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85274f25cb414) -
  Add the adf_edit creation context experience. Rovo Chat treats adf_edit as an editor Ask Rovo
  inline edit (isInlineEdit, the remix_edit upgrade and the AI inbox acknowledgement), and the
  Confluence page comment AI options forward creationContextParams. Products send adf_edit behind
  the editor_ai_rcs_page_editor_alta_agent experiment.

## 13.3.0

### Minor Changes

- [`97ca752e4ff48`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97ca752e4ff48) -
  Rovo Chat can take a launch from `openChatLinkDraft` in place: it opens on the current page with
  the prompt as an unsent draft in a new conversation, with no reload. A host opts in with
  `linkDraftsEnabled` on `ChatOpenerSubscriber`, and Chat needs the `rovo_chat_campaign_new_params`,
  `rovo_chat_strict_boolean_url_params`, `rovo_chat_params_single_decode` and
  `rovo_chat_url_param_fixes` gates on. When Chat does not take the launch, the helper loads the
  equivalent link where that is safe, and otherwise returns `'blocked'` or `'rejected'`. One case is
  new on every host: the helper returns `'blocked'`, where it used to load the link, while a link
  the page was opened with has a draft Chat has not shown yet. Adds the
  `@atlaskit/rovo-triggers/chat-link-draft/accept` entry point for Chat's side of the launch.

## 13.2.0

### Minor Changes

- [`1ea8da1e68a71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ea8da1e68a71) -
  Preserve edited Chat drafts when a URL prompt arrives late or the editor remounts. The link-launch
  entry point coordinates opening Chat and delivering the initial draft under
  `rovo_chat_url_param_fixes`.

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`6a4001d82565f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a4001d82565f) -
  Add `openChatLinkDraft` at `@atlaskit/rovo-triggers/chat-link-draft`. It validates an in-product
  message's chat link and loads it on the current site as an editable draft, behind the
  `rovo_chat_campaign_new_params`, `rovo_chat_url_param_fixes` and `rovo_chat_params_single_decode`
  gates. The new `chat-link-draft` event is not relayed over postMessage, not replayed to late
  subscribers, and does not open Chat.

  ```ts
  import { openChatLinkDraft } from '@atlaskit/rovo-triggers/chat-link-draft';

  const result = openChatLinkDraft({ url: buttonUrl }); // 'opened' | 'navigated' | 'blocked' | 'rejected'
  ```

### Patch Changes

- Updated dependencies

## 13.0.0

### Major Changes

- [`f1f184f7e3d21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1f184f7e3d21) -
  Add `rovoChatSpaceId` and `rovoChatInitiator` to the default list returned by
  `getListOfRovoParams()`. The `resourceRouterQuery: true` option still returns the original query
  predicates.

  When constructing a `BaseRovoChatParams` object, supply the new `spaceId` string. For links that
  provide only some parameters, use `RovoChatParams`, which still allows omitting `spaceId`.

  Add Home’s `library`, `all-spaces`, `recommended-spaces`, `ai-inbox`, and `scheduled-details`
  pathways.

### Minor Changes

- [`9ba69bdbf64a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ba69bdbf64a5) -
  With `rovo_chat_effort_selector` enabled, pass the selected effort level from Home and Spaces to
  the first Rovo Chat request. Retries and edits use the effort selected when the user resubmits the
  message.

## 12.23.0

### Minor Changes

- [`d952faf863516`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d952faf863516) -
  `@atlaskit/rovo-triggers/params` now exports `URL_CONVERSATION_PARAMS_TO_CLEAR`. Pass it to
  `updatePageRovoParams` to clear a consumed chat pathway, its conversation ID, and its associated
  context.

  Behind rovo_chat_url_param_fixes, preserve unrelated URL query parameters, their original
  encoding, and the fragment when updating Chat parameters. Clear consumed one-shot parameters so
  reloads do not repeat their actions. Preserve conversation-related parameters in hosts that retain
  URL state and while a linked conversation ID remains for the agent-session card. Remove those
  parameters together when the linked conversation becomes forbidden or is deleted. When an opener
  assigns a different conversation ID, clear any previous trigger, agent, journey, prompt and
  preview unless the opener supplies replacements. Replace consumed links so Back cannot replay a
  forbidden conversation or preview, and keep the host router's state on the current history entry.

## 12.22.1

### Patch Changes

- [`8a780744eaf76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a780744eaf76) -
  Preserve the product URL and history state when Rovo consumes chat launch or preview parameters.
  Replace the current history entry so Back cannot replay the consumed preview. This is gated by
  rovo_chat_preserve_host_route_on_cleanup.

## 12.22.0

### Minor Changes

- [`e58aba520acc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e58aba520acc1) -
  Add an opt-in `placeholderAgent` to `chat-new`. Behind
  `jira-admin-agent-open-ux-performance-iteration-2`, with an `agentId`, the listener sets a
  placeholder agent from it, like `chat-open` does, so the header shows the agent's name and avatar
  without waiting on the agent details. `chat-new` payloads without it are unchanged.

### Patch Changes

- Updated dependencies

## 12.21.0

### Minor Changes

- [`76d8debffee36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76d8debffee36) -
  Add a dedicated JSM Request Resolver action key, payload types and lazy-loaded plan card with an
  Update action, rendered only behind `jsm_rr_plan_card_in_chat_interface`. Selecting Update
  confirms the tool through sendMessageConfirmedTools, then publishes a jsm-request-resolver-actions
  event. The card also publishes the conversationId on mount for live messages. Add the
  JsmRequestResolverActionsPayload trigger type and the jsmRequestResolverActionRenderer interaction
  source. Keep Journey Builder unchanged.

## 12.20.0

### Minor Changes

- [`5426e7b70fa58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5426e7b70fa58) -
  Count Rovo skill results toward Editor AI usage when an Editor-selected skill remains in the
  submitted prompt. Registered Editor menus qualify under `platform_editor_slash_command`. The
  `platform_editor_slash_skill_result_attribution` experiment controls legacy menu attribution.
- [`f160289c7c408`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f160289c7c408) -
  Allow opt-in skill actions to request Fast Mode for their automatic first reply. RCS routing uses
  the existing convoai_search2chat_fastmode_rcs_enabled gate.

## 12.19.0

### Minor Changes

- [`0dca4988cfa64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dca4988cfa64) -
  Behind the `rovo_chat_params_single_decode` feature gate, a Rovo Chat URL parameter value that
  fails the second decode, such as "50% off", is read as written instead of dropping every Chat
  parameter or throwing while building a link. Values whose first decode leaves a valid escape
  sequence, such as a pasted URL containing `%20` or `%2F`, are still decoded twice, as before.

## 12.18.0

### Minor Changes

- [`3f3ab4ee596e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f3ab4ee596e8) -
  Behind rovo_chat_strict_boolean_url_params, the boolean Rovo Chat URL params rovoChatTriggerOpen,
  rovoChatStagingAreaOpen, and rovoChatPromptLibraryOpen are true only when the value is exactly
  true, and any other value is false. getRovoParams returns them as booleans, so values like
  rovoChatTriggerOpen=false no longer open Chat, and addRovoParamsToUrl rewrites an existing value
  such as banana as false. With the gate off, they stay raw strings.

  @atlaskit/rovo-triggers adds a runtime dependency on @atlaskit/platform-feature-flags to read the
  gate, and exports a new BooleanValidParam type from @atlaskit/rovo-triggers/params-types.
  ChatOpenerSubscriber in @atlassian/conversation-assistant now reads rovoChatTriggerOpen once when
  it mounts instead of on every render.

## 12.17.0

### Minor Changes

- [`1381a01b625b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1381a01b625b8) -
  Add `ARTIFACT_SAVED_EVENT` and the `ArtifactSavedPayload` type to `@atlaskit/rovo-triggers/types`.
  Rovo Chat publishes this event on the `AI_MATE_AIFC` topic when an Artifact action finishes in a
  live message, so a surface showing that Artifact can refresh it in place.

## 12.16.0

### Minor Changes

- [`9762ed45e00d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9762ed45e00d2) -
  Add optional subscription filtering before consumption and replay cleanup.
- [`9762ed45e00d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9762ed45e00d2) -
  Add a product-approved deferred launch contract for twcg-2432-ai-prompt-in-first-landing-doc.

### Patch Changes

- [`9762ed45e00d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9762ed45e00d2) -
  Preserve deferred launch approvals published while replaying a queued request.

## 12.15.0

### Minor Changes

- [`b2b02891b75c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2b02891b75c8) -
  Prepare reusable chat presentation for an in-page Full screen experience. This release supplies
  shared components and contracts; product activation follows separately.

  The assistant renderer can use the existing centered modal with a persistent header and inline
  navigation. Its navigation starts expanded, has independent collapse state, and retains its header
  when browsing subpages. The modal mode is excluded from the saved sidebar/floating preference.
  Shared trigger, assistant, store, navigation and dictation declarations now recognize
  `large-modal`. Navigation hides its own close button for both standalone Full screen and the large
  modal.

  Consumers of `ChatHeaderSwitchModeMenu` must migrate its public API:

  - Replace `showLargeModalOption` and `isLargeModalAvailable` with `largeModalOption`. Omit it to
    hide the option, pass false for a disabled option, or true to enable selection.
  - Replace `onLargeModalModeChange` with `onModeChange`, receiving `{ requested: 'large-modal' }`.
  - Replace the previous display-only `mode="fullscreen"` with `mode="large-modal"`.

  The `rovo_chat_morph_mode` experiment continues to show a disabled Full screen option until a
  product supplies availability. Legacy separate-page handlers keep their existing behavior.
  Confluence entry points, floating-host mounting and runtime mode-store activation are not part of
  this release. Existing sidebar and mini-modal presentations remain available.

### Patch Changes

- Updated dependencies

## 12.14.0

### Minor Changes

- [`cc232ed4ec22d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc232ed4ec22d) -
  Add Rovo prompt, context and native command contracts for
  twcg-2432-ai-prompt-in-first-landing-doc. Keep initial prompt submission independent of callback
  identity changes. Preserve page context and deliver automatic prompts once after Strict Mode
  effect replay.

## 12.13.1

### Patch Changes

- [`4ae03b7faac86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ae03b7faac86) -
  Make the shipped Google Smart Link post-auth Rovo Chat treatment permanent behind its feature
  gate.
- Updated dependencies

## 12.13.0

### Minor Changes

- [`e3413612995ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3413612995ac) -
  Preserve selected site IDs when handing off a new chat from Rovo Home so the first query and
  subsequent conversation filters retain the selection behind rovo_chat_sites_source_filter.

## 12.12.0

### Minor Changes

- [`e77b13d2cd41f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e77b13d2cd41f) -
  Under `confluence_ncs_step_diffing_version_history`, preserve the selected inline agent's name,
  named ID and third-party classification through the `chat-new` handoff into message streaming.
  This lets editor actions retain the selected agent's presentation metadata without an additional
  agent lookup.

## 12.11.0

### Minor Changes

- [`862f76edf0c3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/862f76edf0c3b) -
  Add the `agent-editor` topic and the `agent-editor-open-trigger` payload, which ask the agent
  editor to open the agent trigger modal on the create or edit screen.

## 12.10.0

### Minor Changes

- [`90b859d37ecf4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90b859d37ecf4) -
  Add an opt-in search-results return banner for embedded chat through aboveChatInput, behind
  rovo_search_chat_convergence_instrumentation. Preserve conversation-specific search context,
  support the slot in mini-modal chat, and retain journey attribution on banner interactions.
  Dismiss the banner and close the sidebar or floaty when the user follows its link to the original
  search results. Omit the redundant actionSubjectId from the banner's dismissal event.

### Patch Changes

- Updated dependencies

## 12.9.0

### Minor Changes

- [`b7d81309995df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7d81309995df) -
  Add a conversation-read Rovo trigger payload so a publisher can mark a conversation read without
  opening chat. The event does not replace the latest queued chat action. The new session card
  publishes it when the actions flyout opens.

## 12.8.0

### Minor Changes

- [`a6bd756708d55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6bd756708d55) -
  Use detected page links to fill third-party zero state prompts with inline Smart Links, preserving
  the existing starter tile and hover placeholder text behind rovo_chat_3p_zero_state_prompt.
- [`1721d1580140c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1721d1580140c) -
  Add an optional `openAtMaxSize` flag to Rovo chat open payloads, asking the mini-modal to open at
  its maximum size.

### Patch Changes

- Updated dependencies

## 12.7.0

### Minor Changes

- [`b580ff163e6a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b580ff163e6a0) -
  [ux] Preserve unrelated chat settings and restore the latest unsent preview draft in the sidebar
  when resetting the Smart Creation preview modal, behind the
  cwr_entrypoint_parity_preserve_settings_on_reset experiment. Restore the existing page-context
  default without evaluating unrelated web-search defaults.

  Add an optional conversationId prop to RovoChatPromptInput and the sync-prompt-input-draft event
  (SyncPromptInputDraftPayload) to Rovo triggers. Closing the preview publishes this event for the
  matching sidebar input to restore its saved draft, including clearing the input when the draft was
  cleared. Draft syncing does not itself open chat; the existing close and minimize handlers control
  chat opening. The event does not overwrite queued chat insertions or replay on later mounts.

## 12.6.0

### Minor Changes

- [`c55cfd54b1e96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c55cfd54b1e96) -
  Add optional requestedSkills to message-send and chat-new payloads.

## 12.5.0

### Minor Changes

- [`a796bbf214c2c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a796bbf214c2c) -
  Allow Studio to signal the matching mounted root agent editor to open its tools modal. Keep
  rollout gating at the Studio publisher, require chat opening to be disabled, and exclude the
  signal from replay. Preserve editor-owned selections, saves, and integration-test dependencies.

### Patch Changes

- Updated dependencies

## 12.4.0

### Minor Changes

- [`91c547704e4b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91c547704e4b1) -
  [ux] Show a deleted skill card when chat history resolves a missing skill without GraphQL errors,
  and a retryable error card for failed skill requests. Browse skills opens the in-chat skills list.

### Patch Changes

- Updated dependencies

## 12.3.2

### Patch Changes

- [`ae8c8196a7669`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae8c8196a7669) -
  Repair structured documentation examples and consolidate duplicate session row guidance for
  generated catalogs.

## 12.3.1

### Patch Changes

- [`a63eccbebdfe9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a63eccbebdfe9) -
  Allow chat-new mode payloads to carry an explicitly selected action approval mode.

## 12.3.0

### Minor Changes

- [`f4c21293ec3ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4c21293ec3ef) -
  Add an Upload skill action to the shared skills-modal create menu and open the existing Skill
  Builder upload dialog from Chat See all and Studio Browse skills. The action is gated by
  `rovo_chat_skills_modal_create_menu`, `rovo_chat_build_skill_release`, and
  `rovo_chat_upload_skill`.

## 12.2.0

### Minor Changes

- [`66f26dbd2efbe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66f26dbd2efbe) -
  Add a `custom-skill-create` payload, published by the Rovo chat custom skill card after a skill is
  created, behind the `studio_sync_custom_skill_update_from_chat` gate.

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`7cb363c54a0f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cb363c54a0f7) -
  Preserve selected slide targets from content reads through conversation context and outgoing
  service types.

## 12.0.0

### Major Changes

- [`4ffd006dca6d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ffd006dca6d6) -
  Remove the Rovo Insights home carousel and the plumbing that connected it to chat. The carousel's
  only consumer, the Atlas Home placement, was removed in ASIMO-5175, so none of the removed APIs
  has a remaining call site in the monorepo.
  - `@atlassian/rovo-growth-pulse`: the `./ui/insights-carousel` and
    `./ui/insights-carousel-container` entrypoints (`InsightsCarousel`, `InsightsCarouselContainer`)
    and the `./common/analytics/useFireInsightCardClicked` entrypoint are deleted, along with their
    examples and the `platform-dst-motion-uplift-custom-button` gate registration.
    `insightsHomeCarousel` is no longer a member of `InsightsInvokedFrom`. The
    `@atlaskit/dropdown-menu`, `@atlaskit/rovo-triggers` and `bind-event-listener` dependencies,
    used only by the carousel, are dropped.
  - `@atlassian/conversation-assistant`: `InsightsChatExitedPublisher` is deleted and no longer
    exported from `./common/ui/back-behavior-override-context`, and `PubSubListener` no longer
    handles the `insights-open-in-chat` rovo-trigger.
  - `@atlaskit/rovo-triggers`: `InsightsOpenInChatPayload` and `InsightsChatExitedPayload` are
    deleted from `./types` and are no longer members of the `Payload` union.

  **Breaking scenario**: code importing any of the removed entrypoints or types, passing
  `invokedFrom: 'insightsHomeCarousel'`, publishing a payload whose `type` is
  `insights-open-in-chat` or `insights-chat-exited`, or narrowing on either of those `payload.type`
  values will fail to compile. Publishing `insights-open-in-chat` no longer opens a seeded insight
  chat.

  **Migration**: delete those imports, publishes and branches. A surface that needs to show insights
  should render the in-panel `InsightsFeed` from `@atlassian/rovo-growth-pulse/ui/insights-feed`,
  which carries its own analytics and opens insight chats through `useSeedInsightConversation`
  without the rovo-triggers bus. Insights opened from the in-panel feed are unaffected.

## 11.10.0

### Minor Changes

- [`f19e4de2c0467`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f19e4de2c0467) -
  [ux] clean up rovo_chat_openchatmode_query_param

### Patch Changes

- Updated dependencies

## 11.9.0

### Minor Changes

- [`650cddbcd2b17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/650cddbcd2b17) -
  Synchronize custom skill deletion across Studio and Chat using site-scoped rovo-triggers events.
  Gate both publishing and subscriber mounting behind rovo_chat_custom_skill_actions, and export
  CUSTOM_SKILL_DELETED_EVENT for shared usage.

  Update Studio Relay connections directly and retain deletion markers to prevent delayed search or
  pagination responses from restoring removed skills. Show generic deletion errors without internal
  identifiers.

  Support an optional inherited cloudId in RovoSkillsConfigProvider so Chat invalidates its skill
  library and insert-menu cache only for matching sites.

## 11.8.0

### Minor Changes

- [`3958e1faeb4f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3958e1faeb4f6) -
  Add `rovo-agent-draft-created` and `rovo-agent-published` rovo-triggers events, published behind
  `sltns-1529-draft-agent-non-consequential` when Rovo agents are created or published from Smart
  Create or the inline create-agent card.

### Patch Changes

- Updated dependencies

## 11.7.0

### Minor Changes

- [`c69547551921c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c69547551921c) -
  Pass the invoking Confluence comment context to Rovo on each message so comment thread replies can
  reuse one session.

## 11.6.0

### Minor Changes

- [`1337ae719973f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1337ae719973f) -
  Behind the `platform_aifc_finalized_destination_v2` feature gate, include the originating
  conversation ID when finalized Confluence content publishes its resolved destination, and scale
  CWR prompt preview images to fill their available surface.
- [`007ce1291922e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/007ce1291922e) -
  Behind rovo_chat_3p_zero_state_prompt, show the existing starter-row loading placeholder until
  page Smart Link discovery and any required tenant-app popularity ranking settle. Distinguish
  loading from completed empty results, reset selection when page context changes, and retain
  fallback selection for failed discovery or ranking. Other conversation starters remain available.

  Read starter experiment configuration without recording exposure during Jira loading-state
  bookkeeping.

### Patch Changes

- Updated dependencies

## 11.5.0

### Minor Changes

- [`e02fffa86bfb1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e02fffa86bfb1) -
  For Jira workflow wizard `UPDATE_STATUS` cards, project-scoped statuses now show warning copy
  without linking to the global Statuses admin page, while global statuses keep the existing link
  behavior. The warning text now reads "Changes will impact multiple workflows in this space that
  reference this status..." (with the existing filters/reports suffix) to better match project-space
  scope.

## 11.4.0

### Minor Changes

- [`2b0c87d2f119d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b0c87d2f119d) -
  Add the cwr_loom creation experience so Loom Create-with-Rovo can set creationContext.experience.

## 11.3.1

### Patch Changes

- [`0571df1b88f50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0571df1b88f50) -
  Send pinned entities through the generic context resource contract
  (`rovo_your_work_tab_pin_objects`).

## 11.3.0

### Minor Changes

- [`e01fbdcbce7be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e01fbdcbce7be) -
  Behind the finalized-destination gate, publish the existing Confluence finalized-content event
  after resolution so consumers can receive the canonical destination.

### Patch Changes

- Updated dependencies

## 11.2.2

### Patch Changes

- [`d9f55e9a015c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9f55e9a015c8) -
  Cleanup feature_gate `rovo_chat_replace_url_param_history`. `updatePageRovoParams` now always
  replaces the current history entry when called with `historyMode: 'replace'`, which was the fully
  rolled out behaviour behind the gate.
- Updated dependencies

## 11.2.1

### Patch Changes

- [`f401be7e92f87`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f401be7e92f87) -
  [ux] Treat null UPDATE_TRANSITION link fields as absent so workflow builder cards do not crash
  when `sprt_hix_9681_workflow_agent_edit_status` is on.

## 11.2.0

### Minor Changes

- [`c15e5da572957`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c15e5da572957) -
  Add 'cwr-dev-docs' creation experience to ChatCreationContextParams

## 11.1.0

### Minor Changes

- [`c575d86f82b4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c575d86f82b4a) -
  Add an opt-in deferred seeded-chat opening lifecycle gated by
  `jira_rovo_defer_view_chat_open_until_seeded`.
- [`ee866df2b4a26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee866df2b4a26) -
  Add optional `statusScope` and `isNewStatus` to the Jira workflow wizard ADD_STATUS payload.

### Patch Changes

- Updated dependencies

## 11.0.0

### Major Changes

- [`de8897276a43e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de8897276a43e) -
  Replace the `rovo-ext_context_bridge` feature gate with the `rovo-ext_context_bridge_exp`
  experiment, read through its boolean `isEnabled` parameter.

  **Breaking:** `@atlaskit/rovo-triggers/extension-context-bridge/constants` no longer exports
  `BRIDGE_FEATURE_GATE`. Use `EXT_CONTEXT_BRIDGE_EXPERIMENT` instead, which holds the experiment key
  rather than the gate key:

  ```diff
  - import { BRIDGE_FEATURE_GATE } from '@atlaskit/rovo-triggers/extension-context-bridge/constants';
  + import { EXT_CONTEXT_BRIDGE_EXPERIMENT } from '@atlaskit/rovo-triggers/extension-context-bridge/constants';
  ```

  `ExtensionContextBridgeHost`, `ExtensionContextBridgeClient` and `ChatOpenerSubscriber` read the
  experiment through `UNSAFE_expValNoExposure`, so none of them log exposure: the Host mounts at the
  root of every page of an opted-in product, and exposure there would count product page loads
  rather than extension users. The Rovo browser extension owns the single exposure call.

  No behaviour change for consumers beyond the assignment source. The
  `extensionContextBridgeEnabled` prop on `ChatOpenerSubscriber` is unchanged and still required to
  opt in.

### Minor Changes

- [`487372cfb38b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/487372cfb38b7) -
  Send the `remix_custom_edit` experience, source page ID, and required editor context for editor
  Custom Remix requests behind the `aifc_remix_custom_page_edit` gate.

## 10.38.0

### Minor Changes

- [`2124250692aba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2124250692aba) -
  ASIMO-5048: report what the extension context bridge's inbound relay policy decided for each
  payload a product publishes, so a refusal is observable instead of silent.

  `ExtensionContextBridgeHost` takes a new optional `onRelayDecision` callback, with its contract on
  a new `./extension-context-bridge/analytics` entrypoint, and the serializer now returns a
  discriminated result so a refusal names its reason. `ChatOpenerSubscriber` wires the callback to
  the analytics client it already holds, emitting a `rovoExtensionBridgePayload evaluated`
  operational event into the host product's stream.

  Product to extension direction only. Deduplicated to one report per distinct outcome per mount,
  and only active while `rovo-ext_context_bridge` is on.

### Patch Changes

- Updated dependencies

## 10.37.0

### Minor Changes

- [`8181d8d675df9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8181d8d675df9) -
  Add chat entry points for the JSM RFS activation Test now flow.

## 10.36.0

### Minor Changes

- [`fd47723e42634`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd47723e42634) -
  Add artifacts context type

### Patch Changes

- Updated dependencies

## 10.35.0

### Minor Changes

- [`64dbb5601ed23`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64dbb5601ed23) -
  Ask the product for context when the extension context bridge client mounts.

  `ExtensionContextBridgeClient` now sends a single `request-context` control message once its
  transport is ready. A product that answers requests replies with the context it has already
  published, so a chat opened after the page settled is caught up instead of waiting for the next
  publish.

  This completes the handshake whose two halves shipped separately: the control message itself, and
  the product-side answer. It exists because the bridge is otherwise fire-and-forget, which suits a
  publisher that runs continuously, such as the Confluence editor, but not one that publishes once
  per navigation, such as a Jira view.

  Additive and safe against products that do not answer: the request is sent once per mount, carries
  no data, and a product that ignores it behaves exactly as before.

## 10.34.0

### Minor Changes

- [`542fa7bb351f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/542fa7bb351f8) -
  Render trigger changes in update-agent plan cards and pass the current site context to related
  agent update events behind `sltns-1539-create-agent-triggers`.

### Patch Changes

- Updated dependencies

## 10.33.0

### Minor Changes

- [`692f360535ec2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/692f360535ec2) -
  Under sprt_hix_9681_workflow_agent_edit_status, group workflow actions under numbered headings in
  a fixed order, show a consistent previous/updated status diff, fold the shared-workflow warning
  into the update-status card, show a trash can icon on delete cards, and show the transition name
  with inline crossed-out previous name and statuses on update-transition cards.

  Adds optional previous-state fields on UpdateTransitionRovoPayload (existingName,
  existingToStatusId, existingToStatusName, existingToStatusCategory, existingLinks) and exports
  DeleteTransitionRovoPayloadOld.

## 10.32.0

### Minor Changes

- [`2aa696d5503d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2aa696d5503d0) -
  Add a control-message channel to the extension context bridge.

  `request-context` is a message the extension chat may send a product, asking it to re-send the
  context it has already published. It carries no data: it is a request, not content, and is
  mutually exclusive with payload messages by construction, so it cannot be used to move content in
  either direction or to bypass the relay allowlists.

  This exists because the bridge is otherwise fire-and-forget, relaying only what it observes while
  a chat is listening. That suits a product whose publisher runs continuously, such as the
  Confluence editor, but not one that publishes once per navigation, such as a Jira view: a chat
  opened after the page settled would observe nothing at all.

  Additive. `Transport.subscribe` now also carries control messages, so consumers that assume every
  message has a payload should narrow with the exported `isBridgeControlMessage` guard. Nothing
  sends or answers requests yet.

## 10.31.0

### Minor Changes

- [`4d3888ae4550d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d3888ae4550d) -
  Allow shared Rovo URL parameters to carry a search query using the `rovoChatSearchQuery` key.

### Patch Changes

- Updated dependencies

## 10.30.0

### Minor Changes

- [`4562d08f39645`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4562d08f39645) -
  Remove `'full-screen-modal'` from `RovoChatOpenMode`, restoring it to `'sidebar' | 'mini-modal'`.

  The member was added only to support the full-screen modal UI mode, which has since been removed.
  `RovoChatOpenMode` describes the modes a host can request via `openChatMode`, and the standalone
  full-page chat was never one of them.

  **Migration:** drop `openChatMode: 'full-screen-modal'` rather than renaming it — there is no
  replacement value, and the request already fell back to the sidebar.

  Dictation instrumentation still reports the full-page surface using the same value as before, now
  via `ChatInputSurface` (newly exported from
  `@atlassian/conversation-assistant-chat-prompt-input/ui/chat-prompt-input/types`). No analytics
  values changed.

## 10.29.0

### Minor Changes

- [`48792282ab4ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48792282ab4ad) -
  Forward the Quick Find `rovoJourneyId` on the chat-new pub/sub payload when starting a Chat
  conversation from `quickFindChatIntentRouter`, so Chat can bind and attribute activity back to the
  originating search journey.

### Patch Changes

- Updated dependencies

## 10.28.0

### Minor Changes

- [`adcb94adde065`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/adcb94adde065) -
  Accept an optional `rovoJourneyId` on the chat-new pub/sub payload and bind it to the Chat
  conversation created for a Quick Find handoff. Emit it only on `message sent`,
  `aiMateActions displayed`, `aiInteraction initiated`, `aiResult viewed`, and `aiResult actioned`
  events, stripping it from every other analytics event even when a caller explicitly supplies it.

## 10.27.0

### Minor Changes

- [`2d5202d1360a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d5202d1360a6) -
  Add an optional `historyMode` option to `updatePageRovoParams` so callers that consume (remove)
  Rovo URL parameters can replace the current history entry instead of pushing a new one. Adding
  parameters continues to push, so opening chat still leaves the originating page in history.
  Consumed `prompt` and `conversationId` cleanup now opts into replacement, so Back returns to the
  originating page. Gated behind rovo_chat_replace_url_param_history.

## 10.26.2

### Patch Changes

- [`321a559f40e21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/321a559f40e21) -
  Exclude structured Rovo offering documentation from published package artifacts.

## 10.26.1

### Patch Changes

- [`0ee70433d8996`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ee70433d8996) -
  Pass inline editor content and creation context through to Rovo Chat for selected-agent
  submissions behind the `platform_inline_rovo_agent_editor_context` experiment.

## 10.26.0

### Minor Changes

- [`fd4a40c7ede95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd4a40c7ede95) -
  Show the skills library modal from full-screen Rovo Chat and the Townsquare For You input when
  rovo_chat_skills_library is enabled, targeting inserted skills to the invoking prompt without
  opening the sidebar.

### Patch Changes

- Updated dependencies

## 10.25.0

### Minor Changes

- [`391aa9069f31a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/391aa9069f31a) -
  Add attached source count to Rovo Chat message sent analytics.

## 10.24.0

### Minor Changes

- [`29d8ec2d556d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29d8ec2d556d5) -
  Add rovoJourneyId to the Rovo Chat query parameter contract, serialized as rovoChatRovoJourneyId
  for rovo_search_chat_convergence handoffs.

## 10.23.1

### Patch Changes

- [`81851ca5f9af6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81851ca5f9af6) -
  Restore smart-create preview card invocation selection from Rovo Chat URL params.

## 10.23.0

### Minor Changes

- [`e07b1d5a5706a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e07b1d5a5706a) -
  SECASR-8596 / SECASR-8597: pin the extension context bridge transport to a single peer origin, and
  restrict which `set-message-context` context keys may cross it.

  `createWindowTransport` gains an optional `acceptOrigin`, checked before a message is dispatched
  to a subscriber. It defaults to `targetOrigin`, and the wildcard is refused. The chat-iframe
  client no longer posts to `'*'`: it resolves the side panel's origin from the `extensionOrigin`
  URL parameter and requires it to be a member of a consumer-supplied `allowedOrigins` list, so the
  channel is pinned to the consumer's own extension rather than to any installed one. Absent either,
  it builds no transport.

  `set-message-context` now relays only allowlisted `contextKey`s. Its `data.value` is arbitrary
  product-supplied context, so an unrecognised key is dropped before `setContext` is invoked.

  `ExtensionContextBridgeHost` gains an optional `isAiEnabled`, and relays nothing when it is
  explicitly `false`, so a tenant without Rovo entitlement never has page content cross into the
  extension. `ChatOpenerSubscriber` resolves it from the product's Rovo entitlement store and passes
  it down.

## 10.22.0

### Minor Changes

- [`9b29003fc3c6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b29003fc3c6a) -
  Add a dedicated Rovo Remix launch topic, allowing lazy Remix subscribers to replay launch requests
  without consuming queued AI_MATE chat events.

## 10.21.0

### Minor Changes

- [`1297140193134`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1297140193134) -
  [ux] Connect `cc-ce-maui-remix-menu-multivariant` Variant 2 selection submissions to the existing
  editor Remix flow using the preserved selection, complete prompt, and precreated conversation.

### Patch Changes

- Updated dependencies

## 10.20.0

### Minor Changes

- [`7f9a57c426d38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f9a57c426d38) -
  Add recommended Rovo spaces onboarding video modals for the existing "See how it works" button and
  first-time recommended spaces flow.

### Patch Changes

- Updated dependencies

## 10.19.0

### Minor Changes

- [`607199b1bc9a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/607199b1bc9a7) -
  Add topic-scoped replay cleanup and use it for the Rovo Remix picker behind
  cc-ce-maui-remix-menu-multivariant, so reopening does not restore an unfinished session.

## 10.18.0

### Minor Changes

- [`29a7878860a25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29a7878860a25) -
  [ux] Preserve the selected infographic's current subtype in Edit bar free-text requests behind
  `cc_maui_polish_changes_batch_5` by carrying Remix history through the editor context.

### Patch Changes

- Updated dependencies

## 10.17.0

### Minor Changes

- [`12fe51b74a9a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12fe51b74a9a6) -
  Add a `searchPageSummarizeInChat` `ChatEntryPoint` and attach it to the chat-new event fired by
  the search-page "Summarize in chat" action, so the resulting Rovo Chat is attributed to the
  summarize entry point.

### Patch Changes

- Updated dependencies

## 10.16.0

### Minor Changes

- [`0c56298276361`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c56298276361) -
  Add a Rovo Remix PubSub contract for editor and renderer consumers, used by the
  cc-ce-maui-remix-menu-multivariant variant2 cohort.

### Patch Changes

- Updated dependencies

## 10.15.0

### Minor Changes

- [`40d6282bf3989`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40d6282bf3989) -
  Add the extension-context-bridge module (constants, transport, policy, registry, Host/Client
  components) with four new subpath exports. Both the Host and the Client are gated behind the
  `rovo-ext_context_bridge` feature gate and stay inert until it is enabled.

## 10.14.0

### Minor Changes

- [`eb4b573d4260f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb4b573d4260f) -
  HIX-9934: Jira workflow builder edit status: Implement analytic events

## 10.13.1

### Patch Changes

- Updated dependencies

## 10.13.0

### Minor Changes

- [`a1e550aeb47f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1e550aeb47f4) -
  Add an experiment-gated "Search conversations" entry point next to New chat in the Rovo chat side
  navigation (both the full-page chat sidebar and the appified Home "Your chats" section) that opens
  the All Conversations view. Clicking it deselects any active space so the conversation list is
  shown, opens the list via the live navigation handler (so it works even when the chat app is
  already mounted), and sets a one-shot intent that focuses the All Conversations search input the
  next time it mounts. The entry point is behind the `townsquare_rovo_chat_search_button_exp`
  Statsig experiment, read via `expVal(..., 'isEnabled', false)` so exposure is recorded on
  evaluation; only the Search conversations entry point and its focus intent are enabled for
  treatment.

  This adds new public API to four published packages (hence `minor`):
  - `@atlassian/rovo-navigation` — new optional `onSearchChatsClick` prop on the side navigation.
    When provided, a search `IconButton` is rendered next to the "New chat" action on the Chats
    header; when omitted, nothing changes.
  - `@atlassian/conversation-assistant-store` — new exported `useShouldFocusChatSearchSelector` hook
    for reading the one-shot "focus the All Conversations search input" intent.
  - `@atlaskit/rovo-triggers` — new `all-conversations` `RovoChatPathway` value and matching
    `AllConversationsParams` member of `RovoChatParams`, allowing callers to deep-link to All
    Conversations.
  - `@atlassian/conversation-assistant` — new `openAllConversations` navigation action, allowing
    distinct entry points to retain their own telemetry.

  Usage:

  ```tsx
  import { RovoSideNavigation } from '@atlassian/rovo-navigation';
  import { useRovoNavigation } from '@atlassian/conversation-assistant';
  import {
  	useShouldFocusChatSearchSelector,
  	useUIStoreActions,
  } from '@atlassian/conversation-assistant-store/controllers/ui-store';
  import type { RovoChatParams } from '@atlaskit/rovo-triggers/params-types';

  const { openAllConversations } = useRovoNavigation({ assistanceServiceParams });
  const { setShouldFocusChatSearch } = useUIStoreActions();
  const handleSearchChats = () => {
  	setShouldFocusChatSearch(true);
  	openAllConversations();
  };

  // Render the Search conversations entry point next to New chat:
  <RovoSideNavigation onSearchChatsClick={handleSearchChats} />;

  // Consume the one-shot focus intent where the search input mounts:
  const [{ shouldFocusChatSearch }] = useShouldFocusChatSearchSelector();

  // Deep-link into All Conversations:
  const params: RovoChatParams = { pathway: 'all-conversations' };
  ```

## 10.12.0

### Minor Changes

- [`6b25a30a1f55f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b25a30a1f55f) -
  Add the agent-mention run-state bridge (EDITOR-8549): a store, keyed by the run's
  `conversationId`, that makes live Rovo agent run-state readable outside chat and ties it back to
  the invoking agent-mention node (whose `localId` rides on the record). It is fed from the existing
  chat/message stream, with no new connection. A run is only tracked once it has been seeded at send
  time, which happens only for mention-invoked runs behind the `platform_editor_agent_state_bridge`
  experiment, so it stays inert otherwise. Adds an optional `invokedByNodeLocalId` to the `chat-new`
  trigger payload.

  Read run-state from `@atlassian/conversation-assistant-store/controllers/agent-mention-run-state`,
  keyed by conversation (the run's identity) or by the invoking mention node:

  ```tsx
  import {
  	useAgentRunStateForConversation,
  	useAgentRunStateForNode,
  } from '@atlassian/conversation-assistant-store/controllers/agent-mention-run-state';

  const byConversation = useAgentRunStateForConversation(conversationId);
  const byNode = useAgentRunStateForNode(nodeLocalId);
  // 'thinking' | 'working' | 'editing' | 'needs-input' | 'done' | 'failed' | 'blocked' | undefined
  ```

## 10.11.0

### Minor Changes

- [`44d25a46e9116`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44d25a46e9116) -
  HIX-9694 Workflow Builder Agent: Wire up UPDATE_STATUS operation when click Apply to Workflow

## 10.10.0

### Minor Changes

- [`f9bfed530dd66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9bfed530dd66) -
  Route the Rovo sidebar into a Remix picker view when `activeMenu` is `remix`, gated on the
  `cc-ce-maui-remix-menu-multivariant` experiment for the `variant2` cohort. Extends the public
  `Menu` and `RovoChatPathway` unions with `remix`, deep-links via `rovoChatPathway=remix`, and
  falls back to the default chat view for control users so they do not land on an empty panel.
  Lazy-loads `RovoChatRemixView` with `React.lazy` (same pattern as the other conditionally rendered
  sidebar panels) so the real picker dependencies in CCCEMAU-3365 do not need a follow-up refactor.

  ```ts
  import { addRovoParamsToUrl } from '@atlaskit/rovo-triggers/params';
  import { useUIStoreActions } from '@atlassian/conversation-assistant-store/controllers/ui-store';

  // Deep-link into Remix mode via `?rovoChatPathway=remix`
  const remixUrl = addRovoParamsToUrl(window.location.href, { pathway: 'remix' });

  // Or open Remix from in-product code (variant2 cohort only; control falls back to chat)
  const { setActiveMenu } = useUIStoreActions();
  setActiveMenu('remix');
  ```

## 10.9.0

### Minor Changes

- [`8e44006c20d9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e44006c20d9c) -
  Cache preview-card content by key, and have each mounted preview card refresh itself in response
  to a confluence-content-finalized pubsub event published on a dedicated ai-mate-aifc topic by the
  finalize popup, fixing stale post-finalize state under the cwr-be-based-multi-creation-v0
  experiment.

### Patch Changes

- Updated dependencies

## 10.8.0

### Minor Changes

- [`d0a94e6972ea4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0a94e6972ea4) -
  HIX-9861 First basic version of UPDATE_STATUS operation in the Jira workflow builder action card.

## 10.7.0

### Minor Changes

- [`99fb19b39f6aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99fb19b39f6aa) -
  Add a Summary field (skill help text) to the create and update custom skill cards in Rovo chat,
  behind the chat_skill_helptext_enabled gate

### Patch Changes

- [`72e751cfcebf3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72e751cfcebf3) -
  Cleanup feature gate `rovo_chat_fix_jira_prompt_dropped_on_reopen`. `jira-create-context-payload`
  is now always excluded from the `triggerLatest` replay slot so reopening Rovo chat from a Jira CTA
  keeps the action `chat-new` prompt instead of replaying the context payload.
- Updated dependencies

## 10.6.1

### Patch Changes

- [`9c1bd3f520493`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c1bd3f520493) -
  Cleanup feature gate `rovo_chat_fix_cold_start_prompt_insertion`. The `set-message-context` event
  is now always ignored for trigger-latest replay, and the editor placeholder analytics event is now
  always sent.

## 10.6.0

### Minor Changes

- [`169859ef13e04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/169859ef13e04) -
  Add an additive `chatEntryPoint` attribution channel to Rovo Chat, so a product can measure chats
  that originated from its own surfaces.

  A `chat-new` publisher can now pass a `ChatEntryPoint` enum value to record which surface launched
  the conversation. New entry points must be added to the enum before use. The value is stored on
  the conversation record — so it also covers launches that carry no `prompt`, and keeps applying
  past the first turn — and is reported as a new `chatEntryPoint` attribute on the
  `aiInteraction initiated` and `aiResult viewed` events.

  ```ts
  import { ChatEntryPoint } from '@atlaskit/rovo-triggers/chat-entry-point';

  publish({
  	type: 'chat-new',
  	data: {
  		chatEntryPoint: ChatEntryPoint.SEARCH_PAGE_AUTO_OPEN_CHAT,
  	},
  });
  ```

  Purely additive: no existing analytics attribute changes value or value space. `source`,
  `subjectId`, `interactionSource`, `followUpSource`, `invokedFrom`, `entryPoint` and
  `proactiveAIGenerated` are untouched.

## 10.5.0

### Minor Changes

- [`71548d5902718`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71548d5902718) -
  Allow InContextAifcModal to be programmatically closed via a pubsub event. Mainly intended for use
  by downstream chat actions.

  Publishers can dismiss an open modal by publishing the new `close-in-context-aifc-modal` payload
  on the `ai-mate` topic:

  ```ts
  import { usePublish } from '@atlaskit/rovo-triggers/main';

  const publish = usePublish('ai-mate');

  publish({
  	type: 'close-in-context-aifc-modal',
  	source: 'inline-agent-creation',
  });
  ```

## 10.4.0

### Minor Changes

- [`d42ba7ed56112`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d42ba7ed56112) -
  Add the public and transport contracts for gated Rovo Space source mode.

  ```ts
  const sourceMode: RovoChatSourceMode = 'STRICT';
  await assistanceService.sendMessageStream({ sourceMode });
  ```

## 10.3.0

### Minor Changes

- [`a9757a562bdda`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9757a562bdda) -
  Add optional issue-type information (`id`, `name`, `iconUrl`) to the `jira-work-items-creating`
  draft payload so subscribers can render the issue-type icon on optimistic rows immediately.
  Populated behind the `aiwc_add_issuetype_icon_to_optimistic_updates` feature gate;

  `@atlaskit/rovo-triggers`: `JiraWorkItemCreatingDraft` now carries an optional `issueType`.
  Subscribers can read it to render the icon:

  ```ts
  import { useSubscribe } from '@atlaskit/rovo-triggers/main';
  import { JIRA_WORK_ITEMS_CREATING_EVENT } from '@atlaskit/rovo-triggers/types';

  useSubscribe({ topic: 'ai-mate' }, (payload) => {
  	if (payload.type === JIRA_WORK_ITEMS_CREATING_EVENT) {
  		payload.data.draftWorkItems.forEach((draft) => {
  			// `issueType` is only present when the gate is on; always guard for its absence.
  			if (draft.issueType) {
  				const { id, name, iconUrl } = draft.issueType;
  				renderOptimisticRow({
  					summary: draft.summary,
  					issueTypeName: name,
  					issueTypeIcon: iconUrl,
  				});
  			}
  		});
  	}
  });
  ```

  `@atlassian/jira-create-work-items`: `JiraDraftDataForCreateAllCommandResult.context` now also
  exposes `issueTypeToFieldsConfigMap`, the issue-type metadata resolved during validation (keyed by
  issue type id):

  ```ts
  const result = await validateIssuesToCreate({ draftWorkItems });
  const issueType = result.context.issueTypeToFieldsConfigMap[issueTypeId];
  // issueType?.name, issueType?.avatarUrl — used to enrich the `creating` draft payload.
  ```

### Patch Changes

- Updated dependencies

## 10.2.0

### Minor Changes

- [`e8b955947dd44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8b955947dd44) -
  Add browser selection context support for Rovo Chat

## 10.1.0

### Minor Changes

- [`32ad5a92f3ded`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/32ad5a92f3ded) -
  Add an optional chat-open autofocus flag and preserve editor focus when auto-opening Rovo chat for
  task-item agent mentions.

## 10.0.0

### Major Changes

- [`bd3fa2ca8168d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd3fa2ca8168d) -
  Remove the "inline_view" creation context experience and all supporting highlight-actions plumbing
  (the `creationContextParams` flow through the editor-placeholder store, chat input, pubsub
  listener, and chat-new payload).

## 9.11.1

### Patch Changes

- [`ade4b041f6ad0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ade4b041f6ad0) -
  Behind the `rovo_chat_fix_jira_prompt_dropped_on_reopen` gate, exclude
  `jira-create-context-payload` from the `triggerLatest` replay slot (the same way
  `set-message-context` is handled). This stops the Rovo chat panel, when reopened from a CTA, from
  replaying the continuously-published context payload instead of the action `chat-new` that opened
  the chat — which was dropping the prompt. The only consumer of this event
  (`ChatContextSubscriber`) does not use `triggerLatest`, so live delivery is unaffected. Behaviour
  is unchanged when the gate is off.

## 9.11.0

### Minor Changes

- [`d663d38af3803`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d663d38af3803) -
  Add optional launch source attribution for Home Agents for you Rovo Chat analytics.

### Patch Changes

- Updated dependencies

## 9.10.0

### Minor Changes

- [`e93be45d5a13b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e93be45d5a13b) -
  Send the current media's collectionId on Ask Rovo image-edit requests via
  creationContext.additionalContext.mediaCollection, so the backend can resolve the media collection
  when editing an existing image (image-create). Gated behind cc-maui-experiment / jira_maui_remix.

## 9.9.0

### Minor Changes

- [`995c1ca2d4166`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/995c1ca2d4166) -
  [ux] Publish Lumina insert/replace responses as structured editor ADF behind
  `kd_lumina_insert_replace_response_as_adf` so Smart Link lists and profile-card mentions survive
  insertion.

  Populate bare people mention labels in editor-insert ADF fragments so profile-card mentions render
  with their visible names.

  `@atlaskit/rovo-triggers` now exposes optional rich ADF content on
  `EditorSuggestionPayload.data.richContent`. Consumers can prefer the ADF fragment when present and
  fall back to markdown otherwise:

  ```ts
  import type { EditorSuggestionPayload } from '@atlaskit/rovo-triggers';

  function handleEditorSuggestion(payload: EditorSuggestionPayload) {
  	if (payload.data.richContent?.type === 'text/adf') {
  		return payload.data.richContent.content;
  	}

  	return payload.data.content;
  }
  ```

## 9.8.2

### Patch Changes

- [`3459b8faed8ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3459b8faed8ba) -
  Clean up the shipped `rovo_chat_3p_app_discovery_m1_experiment` and the shadowed
  `post-office_rovo-chat_thinking-deeper` menu path. This removes the obsolete ChatModeMenu UI, its
  popup variants, and its spotlight code.

  Breaking changes:
  - Remove `changeChatModeMenuAlignmentToBottomStart` from `RovoChatPromptInput`. The `ChatModeMenu`
    implementation it configured has been removed.

  `showChatModeMenu`, `shouldRenderChatModeMenusInPortal`, `customSlotBeforeChatModeMenu`, and
  `UIConfig.elements.chatModeMenuButton` remain supported. They now apply to the surviving source
  and reasoning footer controls.

## 9.8.1

### Patch Changes

- [`c53637977225d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c53637977225d) -
  Add Rovo Spaces impact instrumentation (gated behind the existing rovo_chat_spaces_fe flag) via a
  new useSpacesAnalytics hook: space created (with createdFrom), source added (manual vs
  recommendation, with recommendationId) / removed, source-recommendations shown, conversation added
  (+ Rovo AI MAU), space landing viewed (with entryPoint), space search, starter clicked, and space
  memory created / viewed.

## 9.8.0

### Minor Changes

- [`b3f696b268b88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3f696b268b88) -
  Send ADF modify-plan feedback in confirmed tools

## 9.7.0

### Minor Changes

- [`e4beedcb8b94c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4beedcb8b94c) -
  Add keep_existing_page_structure experience value to CreationContextParams

## 9.6.0

### Minor Changes

- [`b6919a254df4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6919a254df4f) -
  Wire skill selection from the skills modal directly into the chat prompt input.

  Clicking a skill in the "See All Skills" modal now inserts a skill chip at the cursor position in
  the chat input, instead of toggling selection. Adds `InsertSkillPayload` to rovo-triggers,
  `isPressable` to `SkillCard`, `onSkillClick` to `SkillsList`/`AgentStudioSkills`, and handles the
  new pubsub event in `ChatInputInternal`.

### Patch Changes

- Updated dependencies

## 9.5.0

### Minor Changes

- [`c8c0516c05f0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8c0516c05f0e) -
  Reflect chat-confirmed custom-skill updates on the Studio skill view/edit page without refetching
  (behind studio_sync_custom_skill_chat_update). Adds a custom-skill-update rovo-trigger and
  publishes it from the Rovo chat UpdateCustomSkillTool action.

### Patch Changes

- Updated dependencies

## 9.4.0

### Minor Changes

- [`46cbcf754d99c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46cbcf754d99c) -
  Publish `creating`/`created`/`failed` work item lifecycle events from the Rovo create-work-items
  flow, behind the `jira_ai_create_work_items` feature gate, so subscribers can reconcile optimistic
  rows with creation results.

## 9.3.1

### Patch Changes

- [`30314bb11ad77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30314bb11ad77) -
  Cleanup experiment `enable_rovo_static_prompt_file_uploads`. Static prompt file uploads are now
  permanently enabled.

## 9.3.0

### Minor Changes

- [`cd097a2111788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd097a2111788) -
  Republish packages depending on `@atlaskit/react-compiler-gating` so their published dependency
  reference is updated to the renamed `@atlaskit/react-compiler-gating` scope.

  The earlier rename of `@atlassian/react-compiler-gating` to `@atlaskit/react-compiler-gating` only
  bumped the renamed package itself, so dependent packages were never republished and their
  published versions still referenced the old `@atlassian/react-compiler-gating` name, which is not
  available in the public npm registry. This minor bump republishes all affected packages with the
  corrected dependency.

## 9.2.2

### Patch Changes

- [`a9ab7d65d11bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9ab7d65d11bf) -
  Allow `chat-new` events to include `taskModeEnabled` so Home pending-chat handoffs can preserve
  Max mode.
- Updated dependencies

## 9.2.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 9.2.0

### Minor Changes

- [`a91cf005e7d57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a91cf005e7d57) -
  Add support for the full-screen modal chat mode across shared chat APIs, triggers, and switch-mode
  UI.

  This updates the conversation assistant trigger payloads and shared switch-mode components so
  full-screen modal can be selected consistently anywhere these APIs are consumed.

- [`a91cf005e7d57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a91cf005e7d57) -
  Deduplicate the chat-open mode literal union by sourcing it from the canonical `RovoChatOpenMode`
  type in `@atlaskit/rovo-triggers/params-types`.

## 9.1.1

### Patch Changes

- Updated dependencies

## 9.1.0

### Minor Changes

- [`5c49e68beadfa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c49e68beadfa) -
  Add insights-chat-exited rovo-trigger event, published from the panel when the user leaves a
  seeded Rovo Insight chat (gated at the call site by the rovo_growth_chat_pulse experiment) so
  carousel surfaces can clear the selected-card highlight.

## 9.0.0

### Major Changes

- [`6aa37d3b2e16a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6aa37d3b2e16a) -
  Remove an internal package dependency from public package metadata.

## 8.1.0

### Minor Changes

- [`8e4dd14523e4b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e4dd14523e4b) -
  Add a Test button to the custom skill view that opens a new Rovo chat with the skill's slash
  command pre-populated as an editable draft. Adds an `overrideAutoSend` option to the `chat-new`
  trigger payload so a new chat can be opened with the input drafted instead of sent.

### Patch Changes

- Updated dependencies

## 8.0.0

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

- [`590fb0a5ecf3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/590fb0a5ecf3e) -
  EDITOR-7664: allow chat-new to override auto send
- Updated dependencies

## 7.7.0

### Minor Changes

- [`fabc8bad29d1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fabc8bad29d1e) -
  Add an `insights-open-in-chat` rovo-trigger so Rovo Insights opened from outside the conversation
  assistant panel (e.g. the home insights carousel) reuse the same seeded-chat experience as
  clicking an insight inside the in-panel insights feed.
  - `@atlaskit/rovo-triggers`: add the `InsightsOpenInChatPayload` event type (carries the insight
    ADF, conversation title, serializable icon string keys, and follow-ups).
  - `@atlassian/rovo-growth-pulse`: extract the insight icon/appearance resolvers into a shared
    `ui/insights-feed/resolveInsightIcon` module (new subpath export) and add optional
    `iconKey`/`iconColor` raw API string fields to `InsightItem` so consumers can re-resolve icons.
    `InsightReadyHostMeta.backButtonLabel` is now optional (the host supplies the standardized
    label).
  - `@atlassian/conversation-assistant`: extract the insight seeding logic into a shared
    `useSeedInsightConversation` hook (used by both the in-panel feed and the new trigger) and
    handle the `insights-open-in-chat` trigger in `PubSubListener`, gated behind the
    `rovo_growth_chat_pulse` experiment.

## 7.6.0

### Minor Changes

- [`d66774d06a208`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d66774d06a208) -
  Added "experience": "inline_view", "contentTypes": ["page"] to creationContext object.

### Patch Changes

- Updated dependencies

## 7.5.1

### Patch Changes

- Updated dependencies

## 7.5.0

### Minor Changes

- [`8f6e8fce75e2c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f6e8fce75e2c) -
  [ux] Show Smart Link post-auth custom action UI in the Rovo Chat mini-modal, guarded by the
  post-auth chat feature gate. Includes the dedicated Smart Link launch payload, Conversation
  Assistant mini-modal UI integration, post-auth action chips, and native context banner support for
  the clicked Smart Link context without enabling current page context.

### Patch Changes

- Updated dependencies

## 7.4.2

### Patch Changes

- Updated dependencies

## 7.4.1

### Patch Changes

- [`cbc15c465e006`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cbc15c465e006) -
  Add trusted reviewer team for the ai-mate packages

## 7.4.0

### Minor Changes

- [`d2eb72209de52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2eb72209de52) -
  Thread ADF through the insert-prompt path so Rovo nudges can seed the chat input with full rich
  content (skill pill, links, inline cards) instead of plain text. Adds optional dynamicPromptAdf on
  ChatAction and promptAdf on InsertPromptPayload, gated behind rovo_insert_prompt_adf.

## 7.3.0

### Minor Changes

- [`8740b2dde71e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8740b2dde71e7) -
  Add opt-in consume-once pubsub delivery so mounted Rovo Chat listeners can deduplicate action
  events from a single publish.
- [`925c8d1b15bba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/925c8d1b15bba) -
  Add optional parameter to exported API: Optional `projectContext` when `chat-open` is emitted in
  the conversation assistant package.

## 7.2.0

### Minor Changes

- [`ce0bb4cdbafcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce0bb4cdbafcd) -
  Publishes an event `jira-inline-agent-creation-agent-assigned` when an agent is created and
  assigned

## 7.1.0

### Minor Changes

- [`3813de687aea3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3813de687aea3) -
  Fix Rovo nudge prompt not being inserted into chat on the first cold-start open of the chat.
  Guarded by `rovo_chat_fix_cold_start_prompt_insertion`.

  Stop `set-message-context` from overwriting the single-slot `triggerLatest` replay queue, which
  could displace a queued action event (e.g. a nudge's `insert-prompt`) before a late subscriber
  (PubSubListener) mounts on cold start.

### Patch Changes

- Updated dependencies

## 7.0.0

### Major Changes

- [`b0222d13caefe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0222d13caefe) -
  Replace `@typescript-eslint/no-explicit-any` suppressions with real types across
  rovo-content-bridge and rovo-platform packages (TREX-1392).

  Key changes:
  - `rovo-content-bridge-api`: Replace `any` in `CommandConstructor`, type guards, handlers,
    debugger, and desktop transport with `unknown`, typed event interfaces, and a new `WebContents`
    interface.
  - `rovo-content-bridge-api-commands`: Replace `any` fields with `SerializableValue` in chart,
    Jira, and content commands.
  - `rovo-playground`: Replace `any` in plugin config, settings store, and ADF utilities with
    `unknown` and recursive typed nodes.
  - `rovo-platform-ui-components`, `rovo-navigation`, `rovo-spaces`, `rovo-triggers`,
    `rovo-agent-analytics`, `rovo-agent-components`, `rovo-chat-side-by-side-evaluation`,
    `rovo-agent-debug-modal`: Replace remaining `any` occurrences with `unknown`, typed interfaces,
    or properly inferred types.

### Patch Changes

- [`18aff6350fd6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18aff6350fd6a) -
  Add optional `tags` field to `ChatNewPayload` and forward conversation-channel tags through the
  `chat-new` bridge to `createSeededConversation`. Used by the Confluence @ Mention Agents feature
  to pass `mention-in-comment`, `page:<pageId>`, and `comment:<commentId>` tags so the backend can
  create a `SessionAssociationPublic` record and initialize conversation state.

## 6.5.0

### Minor Changes

- [`c5948348a4e51`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5948348a4e51) -
  TREX-1373 (part 3/3): add @typescript-eslint/no-explicit-any OXLint suppression comments across
  rovo-\* and misc packages. Includes OXLint override and Mithril ratchet to prevent new
  suppressions.

## 6.4.0

### Minor Changes

- [`83010b0f5950d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83010b0f5950d) -
  Clean up code relating to refetching space-scoped conversation data as that is handled by the
  store and adding conversation to a space since it is now handled by the BE

## 6.3.0

### Minor Changes

- [`b8323b0e8414e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8323b0e8414e) -
  Add searchArtifact parameter to the sendMessage API Integrate searchArtifact to chat-new pubsub
  event and add to search

## 6.2.0

### Minor Changes

- [`4fa6da872648d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fa6da872648d) -
  Cleanup feature gate `ai-mate-pub-sub-post-message-origin-fix`.

### Patch Changes

- [`69e5d70a23296`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69e5d70a23296) -
  Fix 3P connector recommendation matching to use ORS generator name as primary identifier,
  enablingmatching regardless of SmartLinks auth state

## 6.1.0

### Minor Changes

- [`3f7b6b35d7be8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f7b6b35d7be8) -
  [ux] add openChatMode as a query param for rovo chat

## 6.0.2

### Patch Changes

- [`7c271eb122a53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c271eb122a53) -
  Pass isViewMode property through for slides and database contexts. Previously isViewMode was only
  passed through for editor and whiteboard contexts. Now it flows end-to-end from the read content
  command result through fetchContent, payload data types, and service API types to the backend.
  Also updates getPageContext to return slides-view/slides-edit and database-view/database-edit
  based on isViewMode.

## 6.0.1

### Patch Changes

- [`736a48a613fb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/736a48a613fb6) -
  Allow Rovo postMessage events from Jira's atlassian.cloud host.

## 6.0.0

### Major Changes

- [`0a4ed3ff7be20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a4ed3ff7be20) -
  [ux] fix recommended spaces navigation away

### Patch Changes

- Updated dependencies

## 5.47.0

### Minor Changes

- [`3193417caa4b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3193417caa4b9) -
  Update solitions architect to integrate to Versioning agent

## 5.46.0

### Minor Changes

- [`637f285c2efbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/637f285c2efbf) -
  [ux] Launch Rovo Space from For You Tab

## 5.45.1

### Patch Changes

- [`7a24a72e474d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a24a72e474d7) -
  Fix blitz issues: use ai-mate-chat-input-overlay topic for overlay pubsub, add getStatus prop for
  deriving invoked status in action renderers, preserve terminal states in local action state
- Updated dependencies

## 5.45.0

### Minor Changes

- [`8aae8054b8f6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8aae8054b8f6a) -
  Add optional openAgentSelector attribute to the chat-open pubsub event. When true, the agent
  selector menu will open after the chat sidebar opens.

### Patch Changes

- Updated dependencies

## 5.44.0

### Minor Changes

- [`ec3410f5b4e80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec3410f5b4e80) -
  fix: send auth completion notification to agent instead of re-executing prompt when 3P auth
  completes, gated behind rovo_chat_fix_oauth_from_message_agent_ack

## 5.43.0

### Minor Changes

- [`d27ebf26e5d58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d27ebf26e5d58) -
  Add isDraftLockedForEditing flag to Rovo bridge context pipeline. When a Confluence page is locked
  for editing due to an active approval workflow, this flag is now passed through to the Convo AI
  backend alongside isViewMode, enabling approval-specific messaging in Rovo Chat instead of the
  generic "no permission" message.

## 5.42.0

### Minor Changes

- [`b2eeb3d02b882`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2eeb3d02b882) -
  Support updating space with conversation id, and listing conversations scoped to space in sidebar

## 5.41.0

### Minor Changes

- [`3ae00588c6402`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ae00588c6402) -
  [ux] Move plan modification interaction from inline TextArea to ChatInput area using pubsub events
  and render prop pattern

## 5.40.0

### Minor Changes

- [`2b9eafe55a90d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b9eafe55a90d) -
  [ux] Add recommended spaces from home threads to Spaces UI

## 5.39.0

### Minor Changes

- [`680bee55a0e0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/680bee55a0e0f) -
  Extend task progress with new states and pubsub events for action renderers

## 5.38.0

### Minor Changes

- [`5ba3c3832dd41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ba3c3832dd41) -
  Add TODO_SNAPSHOT stream message type and TaskProgressView overlay for task mode

## 5.37.0

### Minor Changes

- [`89f5adc3f5f35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89f5adc3f5f35) -
  Add agent versioning support to ConversationAssistant behind fg('rovo_agent_versioning_enabled')

### Patch Changes

- Updated dependencies

## 5.36.1

### Patch Changes

- [`47b02f048ca4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47b02f048ca4a) -
  Enrol search and ai-mate packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.

## 5.36.0

### Minor Changes

- [`a18d71d5d732c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a18d71d5d732c) -
  Event tracking improvement for AI assisted JSM Journey creation

## 5.35.0

### Minor Changes

- [`f24d781a1e620`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f24d781a1e620) -
  Create hierarchical menu for spaces in fullscreen side nav with dummy data

## 5.34.1

### Patch Changes

- [`5844c8aac60ea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5844c8aac60ea) -
  Added proactive connector recommendation banner to Rovo Chat for Confluence page view mode.

  When a user adds a Confluence page as context in Rovo Chat, and that page contains Smart Links to
  unconnected third-party apps (e.g. GitHub, Google Drive), a non-intrusive banner is shown inside
  the context banner prompting the user to connect the relevant app.

  Changes:
  - `@confluence/content-smartlinks`: Added `RovoSmartLinksContextPublisher` — a subscription-driven
    component that fetches SmartLink URLs via direct GraphQL (bypassing Apollo cache) and publishes
    connector context. Scoped to view mode only; edit mode and Live page support deferred to
    follow-up.
  - `@atlaskit/rovo-triggers`: Added `SmartlinksSubscriptionChangedPayload` and
    `SmartlinksContextPayload` types with `openChat: false` enforced to prevent chat from reopening.
  - `@atlassian/conversation-assistant-store`: Added `pageSmartLinks` state, `setPageSmartLinks`
    action, and `useChatContextPageSmartLinks` selector. `ChatContextSubscriber` now handles
    `smartlinks-context-payload` events.
  - `@atlassian/conversation-assistant-chat-prompt-input`: Added `useSmartLinkConnectionTip` hook
    and `SmartLinkContextBanner` component. Banner renders inside the shared context banner wrapper
    with CSS slide-in animation and uses `useAppOAuth` for the connect flow.

## 5.34.0

### Minor Changes

- [`bb7cdf182433a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb7cdf182433a) -
  Added `SmartLinksContextPayload` type to rovo-triggers for publishing third-party Smart Card
  connector context from host applications (e.g. Confluence) to Rovo Chat. This enables proactive
  connector recommendation banners when a page contains unconnected 3P app links.

  Updated conversation-assistant-store to subscribe to `smartlinks-context-payload` events and store
  `pageSmartLinks` data for consumption by the chat UI.

## 5.33.0

### Minor Changes

- [`f431307deb663`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f431307deb663) -
  [ux] Add 'pulse' pathway to enable deep-linking to the Pulse/Insights menu via URL params
  (rovoChatPathway=pulse)

## 5.32.0

### Minor Changes

- [`47d14b235fa57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47d14b235fa57) -
  [ux] When user clicks "Chat" button on Project card under Rovo For You tab, they get routed to the
  Rovo Empty Chat state with a custom greeting and the project URL as context

## 5.31.0

### Minor Changes

- [`e6182ecb8b9b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6182ecb8b9b0) -
  [ux] Programmatically update Context in Context chip in Rovo Button with Project URL. Add
  `CurrentProjectContext` type to `CurrentPageContextType`. Add new `aiFeatureContext` to set in the
  store when the chat is created. Each key-value pair is set via setAIFeatureContext. Stale entries
  for known keys (e.g. 'projectContext') are cleared before new values are applied.

## 5.30.0

### Minor Changes

- [`2f2e947ee382a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f2e947ee382a) -
  Added new open-smart-creation-modal Rovo trigger event, isEphemeralCreateAction helper function,
  and onTriggerOpeningSmartCreationModal prop for ChatOpenerSubscriber. These are all for opening
  the Ephemeral Preview when a MAUI action is received.

## 5.29.0

### Minor Changes

- [`c1c4cd3f79b0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1c4cd3f79b0d) -
  [ux] This change is exposing a new piece of context for Rovo Chat, and is conditional on slide
  context existing. As a whole, this is only supplied in a slide deck being viewed, which is also
  only possible if you're in the slides experiment. It simply exposes the slide deck, selections on
  the slide deck, active viewing slide in the `Context: ` bit of rovo chat.

## 5.28.0

### Minor Changes

- [`3107f7675ae5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3107f7675ae5f) -
  MAUI-80 Infographics insert as media node

## 5.27.0

### Minor Changes

- [`c64cf3b384b98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c64cf3b384b98) -
  Adds query param `rovoChatPromptLibraryOpen` which can be `true | false` for opening the prompt
  library in full page chat when the query param is set to true.

## 5.26.0

### Minor Changes

- [`ab89ee97c67c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab89ee97c67c5) -
  Updates the ChatNewPayload data object to take in mode information since it is already supported
  in the pubsub listener but was never added to the type definition which means typecheck failed for
  consumers that wanted to set mode information.

## 5.25.0

### Minor Changes

- [`a60115b55c868`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a60115b55c868) -
  Adding agent metadata fields to ChatOpenPayload for optimistic agent header rendering

## 5.24.0

### Minor Changes

- [`02ab65c5c9755`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02ab65c5c9755) -
  MAX-120 pass mediaFileId to creationContext for inline rovo maui edit

### Patch Changes

- Updated dependencies

## 5.23.0

### Minor Changes

- [`6d7db8fdc2400`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d7db8fdc2400) -
  MAX-122 Edit MAUI App via Rovo

## 5.22.0

### Minor Changes

- [`1f7b273265659`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f7b273265659) -
  [ux] Enable activate agent from outside agent view page in studio

## 5.21.0

### Minor Changes

- [`c7af7fabff9dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7af7fabff9dc) -
  publish context with jira-create-context-payload

### Patch Changes

- Updated dependencies

## 5.20.0

### Minor Changes

- [`b60a9e8f66f3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b60a9e8f66f3b) -
  [ux] Add new action to redirect user to landing page and auto trigger prompt

## 5.19.0

### Minor Changes

- [`88e83be9c053a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88e83be9c053a) -
  [ux] add 'Add to dashboard' button for rovo charts

## 5.18.0

### Minor Changes

- [`0cf05c1fb7671`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cf05c1fb7671) -
  jiraCreateContext added to the chat context store

## 5.17.0

### Minor Changes

- [`22a1051b209d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22a1051b209d3) -
  Support database selections in conversation-assistant chat context and chat context store

### Patch Changes

- Updated dependencies

## 5.16.0

### Minor Changes

- [`7c5b836cbebe4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c5b836cbebe4) -
  Remove studio-close-rovo-panel pub-sub event, use chat-close instead

## 5.15.0

### Minor Changes

- [`1b0bd17b0de4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b0bd17b0de4a) -
  Add skipCreatingSeededConversation, resetActiveMenu options to 'chat-new' event, add
  resetActiveMenu option to 'chat-open' event

## 5.14.0

### Minor Changes

- [`9f5e9487c6e74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f5e9487c6e74) -
  Fix insertPlaceholder issue on in product SA modal

### Patch Changes

- Updated dependencies

## 5.13.0

### Minor Changes

- [`bd27129c7de57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd27129c7de57) -
  Add preselectEmptyConversation option to message-send pub-sub event, use it to trigger solution
  architect chat

## 5.12.0

### Minor Changes

- [`dab1b367f67f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dab1b367f67f6) -
  Pass the conversation ID through to message action components, and remove an unused `messageId`
  type inside the Jira workflow custom message component

## 5.11.0

### Minor Changes

- [`fc63a95670a7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc63a95670a7c) -
  Fix postMessage origin options

## 5.10.0

### Minor Changes

- [`15228c9272ac3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15228c9272ac3) -
  Added overrideAutoSend param to insert-prompt payload to allow for overriding default auto-send
  behavior for prompts

## 5.9.0

### Minor Changes

- [`f91239ef9383c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f91239ef9383c) -
  [ux] Update the workflow wizard UI action component to render a redirection button when outside of
  context.

## 5.8.0

### Minor Changes

- [`7b27558330c14`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b27558330c14) -
  Adds a pub-sub event to trigger a conversation action from outside Rovo

## 5.7.0

### Minor Changes

- [`7bc2893010341`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bc2893010341) -
  auto add subpath exports and sort them

## 5.6.1

### Patch Changes

- [`4a11592a1a45a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4a11592a1a45a) -
  Add @atlassian/a11y-jest-testing to devDependencies.

## 5.6.0

### Minor Changes

- [`4ed112b530268`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ed112b530268) -
  Run lint autofix to address existing lint violations and make internal import statements more
  specific (bypass barrel files) to optimize dependency graph.
- [`ec61a217ca99b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec61a217ca99b) -
  Rovo chat insert urls follow ups

## 5.5.0

### Minor Changes

- [`744ed096e08c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/744ed096e08c8) -
  Add in missing subpath export

## 5.4.0

### Minor Changes

- [`92866a25d8694`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92866a25d8694) -
  Added new subpath exports to enable direct imports from source modules instead of root barrel
  file.

## 5.3.1

### Patch Changes

- [`2367bfbab903a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2367bfbab903a) -
  Add iframe title to integration test

## 5.3.0

### Minor Changes

- [`8ae7b09b07a1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ae7b09b07a1c) -
  Add the ability to edit already published agents by adding support for a new tool called
  UpdateAgentConfigurationTool and refetching agent information on success of the tool

## 5.2.0

### Minor Changes

- [`9a1069a9e2278`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a1069a9e2278) -
  [ux] Add studio-automation-trigger-rule-build action to fetch automation rule in Studio

## 5.1.0

### Minor Changes

- [`acb6725dc1ece`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acb6725dc1ece) -
  [ux] Add UI action to receive generated rule from workflow builder minion and send to Automation

## 5.0.0

### Major Changes

- [`af3bc63b43fca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af3bc63b43fca) -
  Workflow builder rovo types have been updated for the delete transition operation behind a feature
  gate.

  Type has been updated from:

  ```
  {
  	transitionId: TransitionId;
  	transitionName: string;
  };
  ```

  To:

  ```
  {
  	id: TransitionId;
  	name: string;
  	toStatusId: StatusId;
  	toStatusName: string;
  	toStatusCategory: StatusCategory;
  	links: {
  		fromStatusId: StatusId;
  		fromStatusName: string;
  		fromStatusCategory: StatusCategory;
  	}[];
  }
  ```

## 4.12.0

### Minor Changes

- [`01661f49ef857`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01661f49ef857) -
  [ux] Send automation rule generation prompts to Rovo chat in Studio

## 4.11.0

### Minor Changes

- [`200e543bf9df4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/200e543bf9df4) -
  [ux] Add the more menu for solution architect chat modal

## 4.10.0

### Minor Changes

- [`7cecf9e263a5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cecf9e263a5f) -
  Adds the opening of mini-modal as a capability to pub-sub.

## 4.9.0

### Minor Changes

- [`ba35a55c8437c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba35a55c8437c) -
  [ux] Added new event type (jsm-journey-builder-actions) in rovo-triggers

## 4.8.1

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema

## 4.8.0

### Minor Changes

- [`4c2c97e4d5162`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c2c97e4d5162) - -
  Add a message action component for updating a solution draft agent
  - Add a new type of pubsub event that refreshes the agent overview based on updated agent
    information
  - Use a specific minion alias for the agent builder when talking to Rovo Chat within the agent
    routes in Studio V2.

## 4.7.0

### Minor Changes

- [`99f954d642b19`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99f954d642b19) -
  [ux] Update Rovo chat pubsub `chat-new` event to also accept prompt placeholders. Consuming this
  in Skills Directory to always open a new Solutions Architect chat with a prefilled prompt

## 4.6.0

### Minor Changes

- [`997e4c23170b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/997e4c23170b2) -
  [ux] Support activating agent from chat plan card

## 4.5.0

### Minor Changes

- [`53c2e8326ad53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53c2e8326ad53) -
  Add ability to update the state of the solution plan when an agent associated with a solution plan
  is published and refresh the information displayed in the solution plan in the chat.

## 4.4.0

### Minor Changes

- [`9da3e7c74b44a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9da3e7c74b44a) -
  [ux] Sort builds by number after retrieving solution plan from the backend. Update CTA copy to
  "Start building" for all object types

## 4.3.0

### Minor Changes

- [`f5cfc5eacefad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5cfc5eacefad) -
  [ux] App + agent handoff flow from solution architect

## 4.2.1

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema

## 4.2.0

### Minor Changes

- [`118d4ca79d39c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/118d4ca79d39c) -
  EDITOR-2894 - Support Jira additionalContext

## 4.1.0

### Minor Changes

- [`8bb807d8c76e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bb807d8c76e6) -
  Adding \*.ts files for no barrel files detection for ai-mate packages

## 4.0.1

### Patch Changes

- [`fa6ccc7d15810`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa6ccc7d15810) -
  Tooling: Add eslint-plugin-no-barrel-files and ignore existing violations. No published code
  affected

## 4.0.0

### Major Changes

- [`7df1d25b57424`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7df1d25b57424) -
  Rovo types have been updated for generic external action errors for consistent naming.

## 3.18.0

### Minor Changes

- [`28b001c5985f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28b001c5985f4) -
  Introduced:
  - URL validation utility with pattern matching (wildcards \* and \*\*)
  - Add promptInputDroppableUr config for configurable URL validation
  - Unit tests for URL validation

  Changed:
  - Simplified useUrlInsertion hook (removed type-specific logic)
  - Updated FileUploadDropzone to validate URLs using new config
  - Event payload: insert-urls → insert-urls-into-prompt-input
  - Removed urlType field from event data structure

- [`15e36868e69c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15e36868e69c6) -
  [ux] Introduce a capability for Rovo to listen to generic external action errors fired to surface
  an error message.

## 3.17.0

### Minor Changes

- [`8c79d013d1465`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c79d013d1465) -
  [ux] Added Drag-and-Drop URL Support

  Added ability to drag and drop card URLs (e.g., Trello cards) directly into chat input
  - URLs are automatically formatted as inline cards
  - Duplicate URLs are automatically detected and prevented
  - Proper spacing and formatting maintained between multiple cards

  Enhanced
  - File upload dropzone now supports both file attachments and URL card drops
  - Chat input editor can now receive URLs from external sources via drag-and-drop

## 3.16.0

### Minor Changes

- [`1e470200487fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e470200487fe) -
  Adds new `useGenericEditorSkill` optional property to be used with rovo context with editor. This
  enables use of the generic editor minion

## 3.15.3

### Patch Changes

- [`939a083bf7a60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/939a083bf7a60) -
  add support for database context

## 3.15.2

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2

## 3.15.1

### Patch Changes

- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1

## 3.15.0

### Minor Changes

- [`534bece8a4fe1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/534bece8a4fe1) -
  Adds the ability to add uploaded files to the chat-new pubsub listener event

## 3.14.1

### Patch Changes

- [`b7c4ffd0fd579`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7c4ffd0fd579) -
  [ux] Adding isViewMode property to send to chat if the user is in view/readonly mode on a
  whiteboard

## 3.14.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

## 3.13.0

### Minor Changes

- [`f2efb53c01833`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2efb53c01833) -
  [ux] Adding isViewMode property to send to chat if the user is in view mode

## 3.12.0

### Minor Changes

- [`e874c628413f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e874c628413f8) -
  Adding initial support for passing minion config when sending a message

## 3.11.0

### Minor Changes

- [`50df18bcd01bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50df18bcd01bb) -
  add ability to set productKey when sending message via pubsub
- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

## 3.10.0

### Minor Changes

- [`93ca2cbba6084`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93ca2cbba6084) -
  Clean up the integrate_aiwb_to_rovo_chat feature flag

## 3.9.0

### Minor Changes

- [`13fbf4dfcc7a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13fbf4dfcc7a4) -
  Prevent Rovo pubsub subscribers from being erreonously dropped
- [`0a6f3cc9c2aeb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a6f3cc9c2aeb) -
  Open chat sidebar when using inline prompt with agent

## 3.8.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

## 3.7.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

## 3.6.0

### Minor Changes

- [`11044e9b6f9f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11044e9b6f9f6) -
  Passing preview message ID to home preview button

## 3.5.3

### Patch Changes

- [`74c2f420ee49b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74c2f420ee49b) -
  Internal changes to how border radius is applied.
- [`afd8a4b9ec9dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/afd8a4b9ec9dd) -
  Add support for prefixing on the sourceId when requesting to generate a loom script for confluence
  page. This change is feature gated behind rovo-chat-glitchiness-fix-loom-script-confluence

## 3.5.2

### Patch Changes

- [`cd70a377d007c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd70a377d007c) -
  Internal changes to how border radius is applied.

## 3.5.1

### Patch Changes

- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema

## 3.5.0

### Minor Changes

- [`6f26b732b4fc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f26b732b4fc0) -
  Include selectionFragment and selectionLocalIds on editor context payload

## 3.4.1

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version

## 3.4.0

### Minor Changes

- [`cd33693cf4431`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd33693cf4431) -
  Add new whiteboards context to pass along to llm as needed

## 3.3.0

### Minor Changes

- [#201076](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/201076)
  [`9c5b61c98daf3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c5b61c98daf3) -
  [ux] Add a new package `loom-script-in-confluence-chat-call-to-action-panel` which has a new
  call-to-action panel for future use in chat history, this component is still not consumed
  anywhere. Also added a new event in `rovo-triggers` forthe cta being clicked. This change relates
  to the experiment
  https://hello.atlassian.net/wiki/spaces/Growth/pages/5129359003/Loom+AI+readtime+prompt+and+script+for+confluence+pages+Project+Poster.

## 3.2.0

### Minor Changes

- [`0e29af758fdf4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e29af758fdf4) -
  Add in support for getting ADF from staging area editor and passing it to the conversation
  assistant

## 3.1.6

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0

## 3.1.5

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0

## 3.1.4

### Patch Changes

- [#191387](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191387)
  [`6f7cc8d725008`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f7cc8d725008) -
  [ux] adding transition id to delete rule payload

## 3.1.3

### Patch Changes

- [#188287](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188287)
  [`51b3b61c573f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51b3b61c573f3) -
  Rovo types for Jira Workflow Builder agent are updated to include statusId for add status
  operations.

## 3.1.2

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5

## 3.1.1

### Patch Changes

- [#181521](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181521)
  [`3ddd40e7aeab6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ddd40e7aeab6) -
  Update rovo trigger types to include update status operation for workflow builder

## 3.1.0

### Minor Changes

- [#175516](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175516)
  [`7ac176c5546bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ac176c5546bf) -
  Added support for a 'chat-close' payload within Rovo Triggers to allow users to remotely close the
  Rovo chat.

## 3.0.0

### Major Changes

- [#172185](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172185)
  [`b8c6a37095ab9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8c6a37095ab9) -
  Support setting AI Feature Context using pubsub

## 2.17.0

### Minor Changes

- [#169814](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169814)
  [`40e4575b749e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40e4575b749e0) -
  Added insertPrompt query param

## 2.16.0

### Minor Changes

- [#170731](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170731)
  [`8d3ba2716ca4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d3ba2716ca4a) -
  add get/set AI Feature Context

## 2.15.0

### Minor Changes

- [#168884](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168884)
  [`62d1dcae72ca1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62d1dcae72ca1) -
  Now the consumers of Rava chat that launch chat with URL mostly for full screen experience can
  provide a new url param `rovoChatInitiator` to enable `initiator` logging in message sent and
  agentMessage received events. Refer this
  [doc](https://hello.atlassian.net/wiki/spaces/AA6/pages/5413278975/RFC-009+Rovo+Chat+Initiator+Tracking)
  for more details.

## 2.14.0

### Minor Changes

- [#159942](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159942)
  [`96479556c8a49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96479556c8a49) -
  DXAI-477: Add new dashboard-insights-actions payload event to Rovo pubsub"

## 2.13.0

### Minor Changes

- [#155265](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155265)
  [`39e13851ab159`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39e13851ab159) -
  Add the ability to take in and store workflow context from jira for the workflow builder agent

## 2.12.0

### Minor Changes

- [#153961](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153961)
  [`0c9bdadc81cb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c9bdadc81cb7) -
  Added support for highlight action placeholder to be inserted into editor when clicking Chat from
  highlight actions menu

## 2.11.0

### Minor Changes

- [#144867](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144867)
  [`ccdd14f4bdaef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ccdd14f4bdaef) -
  Add support for agent-external-config-reference pubsub payload behind fg

## 2.10.0

### Minor Changes

- [#136531](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/136531)
  [`bf09e88468d38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf09e88468d38) -
  Allow New Chat Payload to support ADF prompts.

## 2.9.0

### Minor Changes

- [#133407](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133407)
  [`9e51ca53f3752`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e51ca53f3752) -
  Add JiraIssueWorkBreakdownAction type and support JiraIssueWorkBreakdownUIAction

## 2.8.0

### Minor Changes

- [#132823](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132823)
  [`baec8548ddfdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baec8548ddfdd) -
  Add support for status and rule presentation components in workflow builder rovo agent

## 2.7.1

### Patch Changes

- [#131989](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131989)
  [`3c353c272040f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c353c272040f) -
  Update types for Workflow builder Rovo agent, update agent icon, and add presentational card for
  transition actions

## 2.7.0

### Minor Changes

- [#131838](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131838)
  [`afdb0a7ae2e5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/afdb0a7ae2e5b) -
  updated types for rovo workflow wizard agent

## 2.6.0

### Minor Changes

- [#131371](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131371)
  [`bcdda396edf72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcdda396edf72) -
  Support mimeType as optional prop in ChatNewPayload type

## 2.5.0

### Minor Changes

- [#130965](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130965)
  [`224b0a23d3ee0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/224b0a23d3ee0) -
  EDF-2621 Added open-browse-agent-sidebar payload type to open rovo chat with browse agent tab
  active.

## 2.4.0

### Minor Changes

- [#127018](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127018)
  [`a6014f18c038f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6014f18c038f) -
  Adding types for rovo trigger to invoke workflow editor actions via pub sub

## 2.3.0

### Minor Changes

- [#125175](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/125175)
  [`0befa7f34e357`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0befa7f34e357) -
  Add `placeholderType` to `insert-prompt` pubsub event

## 2.2.0

### Minor Changes

- [#122105](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122105)
  [`73e1118517615`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73e1118517615) - -
  Support new pubsub event to send a placeholder prompt
  - Remove `rovo_conversation_starters_use_placeholder` FG

## 2.1.0

### Minor Changes

- [#119332](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119332)
  [`b1b3d91f244e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1b3d91f244e2) -
  Migrate package to compiled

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

## 1.6.0

### Minor Changes

- [#115442](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115442)
  [`99a5dbb7e64f3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/99a5dbb7e64f3) -
  Add 3p action auth handling

## 1.5.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

## 1.4.1

### Patch Changes

- [#170106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170106)
  [`a77f143e57528`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a77f143e57528) -
  Fixed invalid styles that were not rendering.

## 1.4.0

### Minor Changes

- [#165779](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165779)
  [`e93c2da005e72`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e93c2da005e72) -
  Fix the change introduced in conversation-assistant 2.47.0, some chat-new event are overridden by
  agent-changed event

## 1.3.0

### Minor Changes

- [#162886](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162886)
  [`59490f4204eea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/59490f4204eea) -
  [https://product-fabric.atlassian.net/browse/EDF-1889](EDF-1889) - add subscription to rovo agent
  changes into the Editor AI plugin

## 1.2.0

### Minor Changes

- [#162034](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162034)
  [`b9b034c26952f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9b034c26952f) -
  Support publishing pubsub event through postMessage, and with acknowledgment receipt if the
  postMessage event is published. Will be used for smart-card agent embed inside iframe, as
  communication between iframe and the parent window.

## 1.1.0

### Minor Changes

- [#155717](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155717)
  [`8bb782c91fb02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8bb782c91fb02) -
  Upgrade to react 18

## 1.0.0

### Major Changes

- [#153462](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153462)
  [`6c079f0811ae0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6c079f0811ae0) -
  Initialize rovo-triggers
