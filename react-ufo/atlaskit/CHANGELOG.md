# @atlaskit/ufo-interaction-ignore

## 8.12.1

### Patch Changes

- [`130c235541cf6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/130c235541cf6) -
  Enable TypeScript noUncheckedIndexedAccess for these packages.

## 8.12.0

### Minor Changes

- [`270f3b004fca7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/270f3b004fca7) -
  Record streamed SSR regions and credit them at their own paint time in the next TTVC revision and
  raw VC data, behind platform_ufo_ssr_streamed_regions

## 8.11.1

### Patch Changes

- [`12b9adf842c45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12b9adf842c45) -
  Cleanup `feature_gate` `platform_ufo_exclude_anchor_name_from_ttvc`. `style` mutations that only
  add or remove `anchor-name` declarations are now always excluded from TTVC, for every anchor name
  rather than only the editor drag and drop `--node-anchor` names.

## 8.11.0

### Minor Changes

- [`4ad7314cfc07c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ad7314cfc07c) -
  `@atlaskit/feature-gate-js-client`: add `FeatureGates.getFlagCohort(name, parameterName?)` and
  `FeatureGates.createFlagCohortReader()`. They return whether the current user is in the test or
  control of a percentage rollout (with the rule's pass percentage and a short rule ID), an
  experiment group (by a short group ID), a Feature Flag Platform stable split (by short rule and
  variation IDs) or an override, read from the bootstrap values. Pass an experiment's
  `parameterName` so a parameter overridden through Criterion reports the override. A reader checks
  Criterion and the client's state once, for callers that read many flags at a time. Neither logs an
  exposure or counts a check. The `FlagCohort` type and the `FLAG_COHORT_CODE` constant are exported
  from `@atlaskit/feature-gate-js-client/flag-cohort`.

  `@atlaskit/react-ufo`: add the cohort of each flag in a rollout or experiment as `ufo:fgc`, next
  to `featureFlags`, for products that opt in. A new `featureFlagReporter: { values, cohorts }`
  config option picks which flags are sent as values (`featureFlags`) and as cohorts (`ufo:fgc`), so
  a product can move from values to cohorts. Each is `true`, `false`, or a filter
  `(flagName, detail) => boolean`. `values` defaults to `true` and `cohorts` to `false`, so no
  payload changes until a product sets `cohorts`. The option is only read with
  `platform_ufo_ff_cohorts_sidecar` on (off by default), so cohorts need both the gate and the
  product's opt-in.

### Patch Changes

- Updated dependencies

## 8.10.1

### Patch Changes

- [`2257bbe6f5e7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2257bbe6f5e7e) -
  Under platform_ufo_loading_state_tst, `spinnerInfo` moves from the top level of
  `interactionMetrics` into the interaction's custom data, so it reaches the processed experience
  event as `custom:spinnerInfo`. `metric:tst` is unchanged.

## 8.10.0

### Minor Changes

- [`1212fb1e2347d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1212fb1e2347d) -
  Under platform_ufo_loading_state_tst, UFO holds now default to non-visual, so only holds whose
  owner renders a loading cue count towards Total Spinner Time. Spinner, Skeleton, the media card
  loading bar and loading hold, and media image loading (`img-loading`) mark their holds visual.
  Loosely-lazy placeholder fallbacks reported without `hasFallbackContent` stay visual. metric:tst
  is rounded up to whole milliseconds.

### Patch Changes

- Updated dependencies

## 8.9.3

### Patch Changes

- [`59c1812a0ed94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59c1812a0ed94) -
  Cleanup `feature_gate` `platform_ufo_data-is-hovered-v4-exclusion`. `data-is-hovered` attribute
  mutations are no longer excluded from the fy26.04 VC calculation.

## 8.9.2

### Patch Changes

- [`8707e6b8ea7e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8707e6b8ea7e1) -
  Cleanup `feature_gate` `platform_ufo_exclude_pdnd_attributes_from_vc`. Pragmatic Drag and Drop
  attribute mutations are now always treated as non-visual and excluded from VC.
- [`e9d258a820bec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9d258a820bec) -
  Remove the platform_ufo_use_native_page_visibility_api gate, preserving event-based visibility
  timing and native background detection.

## 8.9.1

### Patch Changes

- [`2fe36bf6179b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fe36bf6179b3) -
  Cleanup `feature_gate` `platform_ufo_preload_hold_adoption`. Preload hold adoption, the RRR plugin
  preload holds and `preloadInfo` payload emission are now always enabled.

## 8.9.0

### Minor Changes

- [`3965bfa3ed6e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3965bfa3ed6e6) -
  Add the `unauthorized` abort reason and `abortEveryInteraction(abortReason)` to
  `@atlaskit/react-ufo/interaction-metrics`. `abortEveryInteraction` calls `abort` with the given
  reason for every open interaction, so interactions with no active holds are aborted too, where
  `abortAll` finishes them as a success. An interaction aborted with `unauthorized` records the
  `request_unauthorized` lifecycle observation, and it is aborted even when only third-party holds
  are left, where other reasons finish it as a success. Existing abort reasons keep their lifecycle
  observations.

## 8.8.0

### Minor Changes

- [`9a927d5d51ee5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a927d5d51ee5) -
  Add an optional experienceAborted boolean to terminal error reports so callers can record whether
  they aborted the experience. Reporting uses the existing terminalErrors.enabled configuration.

  For example, report a 403 that caused your app to abort the experience.

  ```javascript
  import { setTerminalError } from '@atlaskit/react-ufo/set-terminal-error';

  const error = new Error('Access denied');
  setTerminalError(error, { statusCode: 403, experienceAborted: true });
  ```

## 8.7.0

### Minor Changes

- [`f06c09ff816f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f06c09ff816f0) -
  Add pending React UFO presses. `tracePress` starts a direct press by default. Behind
  `platform_ufo_pending_press`, `Pressable` and `ButtonItem` start or rename a pending press during
  capture and call `confirmPendingPress` during bubbling. A matching capture takes precedence over
  recording the click as a minor interaction. Unconfirmed presses expire when the next timer runs.
  `ButtonItem` also accepts an `onClickCapture` handler.

  Remove the `interactionUseClickCapture` prop from `Pressable`. Remove that prop from call sites
  and continue to use `interactionName` to name UFO presses.

  Pass `openInteractionName` to `PopupTrigger` or `PanelTrigger` and forward its trigger props to
  `Pressable` to trace opening clicks. Both triggers keep the name stable through native updates to
  the open state.

- [`e3ac4ee72513b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3ac4ee72513b) -
  Expose the React UFO fallback content classifier and pass fallback visibility through the optional
  React Loosely Lazy profiler callback argument under platform_ufo_loading_state_tst.

### Patch Changes

- Updated dependencies

## 8.6.0

### Minor Changes

- [`dd715c8fe0e9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd715c8fe0e9b) -
  Calculate Total Spinner Time from the full duration of UFO holds classified as visual behind
  platform_ufo_loading_state_tst, with optional spinner diagnostics. Holds extending beyond the
  interaction window count in full. Holds default to visual unless the caller opts out.

### Patch Changes

- Updated dependencies

## 8.5.4

### Patch Changes

- [`21687eb0a8472`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21687eb0a8472) -
  Remove the platform_ufo_native_task_scheduling feature gate; segment completion and idle callbacks
  now always use native browser scheduling. Remove the `scheduler` and `@types/scheduler`
  dependencies for React 19 compatibility.

## 8.5.3

### Patch Changes

- [`425b0ad6d7eac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/425b0ad6d7eac) -
  Clean up `platform_ufo_press_custom_data` feature gate. `traceUFOPress` now always attaches
  optional `customData` to newly sampled interactions (FFCLEANUP-258375).
- [`ac8839c109154`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac8839c109154) -
  Honor an explicitly empty client-side visual completion revision list so products can rely on
  server-side TTVC while continuing to emit raw observations.

## 8.5.2

### Patch Changes

- [`4c21625132a04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c21625132a04) -
  Cleanup `feature_gate` `platform_ufo_keypress_interaction_abort`. Keydown events now always abort
  VC measurement, including during press interactions (the experiment was not shipped).

## 8.5.1

### Patch Changes

- [`3d004addf56ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d004addf56ce) -
  Clean up `platform_ufo_soft_nav_paint_metrics` feature gate. Soft navigation paint metrics
  (FP/FCP/LCP) are now always captured for transition interactions.

## 8.5.0

### Minor Changes

- [`5509509cbd91f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5509509cbd91f) -
  Add optional customData to traceUFOPress, attaching metadata only to newly sampled interactions
  behind platform_ufo_press_custom_data.

## 8.4.2

### Patch Changes

- [`8f7aedc264b01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f7aedc264b01) -
  Clean up platform_editor_media_vc_fixes experiment: simplify runtime checks to unconditional
  behavior after complete rollout (FFCLEANUP-173308)

## 8.4.1

### Patch Changes

- [`dd92cc5c0b14a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd92cc5c0b14a) -
  Cleanup `feature_gate` `platform_ufo_emit_previous_interaction_id`. `previousInteractionId` is now
  always emitted in UFO interaction metrics payloads.

## 8.4.0

### Minor Changes

- [`43b21fcba1283`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43b21fcba1283) -
  Allow React and native DOM events as timing inputs to `usePressTracing`, `traceUFOPress`,
  `traceUFOHover`, `traceUFOTransition`, and `traceUFORedirect`. Existing numeric timestamps and
  optional timing defaults remain supported.

## 8.3.2

### Patch Changes

- Updated dependencies

## 8.3.1

### Patch Changes

- [`04622a17c6b76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04622a17c6b76) -
  Make the stale segment cache fix permanent by removing the fully rolled-out feature gate.
  Unmounted segments are always removed using the same cache key used to store them, preventing them
  from appearing in later interactions.

## 8.3.0

### Minor Changes

- [`dd0c688ca548f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd0c688ca548f) -
  Add `previousInteractionId` to the UFO `interactionMetrics` payload so interactions can be joined
  to the interaction (e.g. page load) that preceded them. Gated behind
  `platform_ufo_emit_previous_interaction_id`.

## 8.2.1

### Patch Changes

- [`3d03dcbdb3832`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d03dcbdb3832) -
  Behind the `cc_editor_vc_exclude_flags` experiment, VC now also ignores an added or removed
  top-layer host (`[popover]` or `<dialog>`) that holds `data-vc-oob` content. This covers a
  top-layer flag host that is added with its first flag and removed after the last one. Other nodes
  are not searched.

## 8.2.0

### Minor Changes

- [`837cca4562972`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/837cca4562972) -
  Report `metric:fcp` and `metric:lcp` for transition interactions from the Soft Navigations API,
  relative to the transition start, behind `platform_ufo_soft_nav_paint_metrics`.

## 8.1.2

### Patch Changes

- [`48fcbfb7d55a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48fcbfb7d55a4) -
  Add native browser task scheduling behind the `platform_ufo_native_task_scheduling` feature gate,
  as a step towards removing the `scheduler` package dependency for React 19 compatibility:
  - `UFOSegment` completion uses `scheduler.postTask` (`user-visible`) with a `setTimeout` fallback.
  - `scheduleIdleCallback` uses `requestIdleCallback`, then `scheduler.postTask` (`background`),
    then `setTimeout`.
  - Typing performance tracing now schedules work via `scheduleIdleCallback`.

  Clean up the `ufo_payload_use_idle_callback` feature gate (0% in production) in favour of the new
  gate.

## 8.1.1

### Patch Changes

- [`84d2763a3775d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84d2763a3775d) -
  Fix unmounted segments remaining in the global cache and appearing in later interactions and their
  segment payloads. Segments recorded during an active interaction remain in that interaction's
  history.

## 8.1.0

### Minor Changes

- [`1cb267715f21d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cb267715f21d) -
  startDataFetchHold accepts an optional interactionTypes list, and Relay network holds now apply
  only to press and typing interactions. Jira enables these holds with
  platform_ufo_relay_operation_holds.

## 8.0.1

### Patch Changes

- [`65107aee198df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65107aee198df) -
  Cleanup `feature_gate` `platform_ufo_exclude_fdprocessedid_attribute`. The `fdprocessedid` and
  `data-dashlane-classification` third party browser extension attributes are now always excluded
  from the VC observer.

## 8.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 7.13.0

### Minor Changes

- [`f6f3cb62ea900`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f6f3cb62ea900) -
  `createRelayEnvironment` accepts an optional `networkMiddleware` to wrap Relay query and mutation
  execution, and `@atlaskit/react-ufo/data-fetch-hold` adds `startDataFetchHold` to hold the active
  UFO interaction while a fetch is in flight. Jira's Relay environment uses this to hold
  interactions across mutation network requests, gated behind `platform_ufo_relay_operation_holds`.

  ```tsx
  createRelayEnvironment({
  	networkMiddleware: (next) => (request, variables, cacheConfig) =>
  		Observable.create((sink) => {
  			const release = startDataFetchHold({ label: 'graphql', name: request.name });
  			const subscription = next(request, variables, cacheConfig).subscribe(sink);

  			return () => {
  				subscription.unsubscribe();
  				release?.();
  			};
  		}),
  });
  ```

## 7.12.0

### Minor Changes

- [`40e881e735f78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40e881e735f78) -
  Add a direct SSR profiler flush entry point and separate profiler components from shared tracing
  state, preserving legacy exports and lifecycle behavior. Mark the legacy profiler runtime
  re-exports as deprecated compatibility shims; retain type exports unchanged.

## 7.11.0

### Minor Changes

- [`5bb049fcdba7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5bb049fcdba7e) -
  Add a direct ufo-segment entry point for the existing UFOSegment implementation, and migrate
  internal consumers to existing direct bindings while preserving shared interaction state.

## 7.10.0

### Minor Changes

- [`b0e3825b30eb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0e3825b30eb6) -
  Add RRR prefetch observation and adopt resource and entry-point preloads as React UFO interaction
  holds.

## 7.9.1

### Patch Changes

- [`d8079b163f0b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8079b163f0b4) -
  Cleanup `feature_gate` `platform_ufo_exclude_3p_extensions_from_ttvc`. Third-party browser
  extension attributes are permanently included in the FY25.03 TTVC calculation, matching the gate's
  disabled behaviour.

## 7.9.0

### Minor Changes

- [`8f77dadf06bcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f77dadf06bcd) -
  Add public direct-import entrypoints for React UFO APIs that were previously available only
  through internal source paths.
  - **Timing, marks, and metrics:** `add-bm3-timings-to-ufo`, `add-timing-from-performance-mark`,
    `add-ufo-custom-mark`, `get-bm3-timings`, `get-bm3-tracker-timings`, `get-bundle-eval-timings`,
    `get-earliest-legacy-stop-time`, `get-timings`, `get-resource-timings`,
    `get-react-profiler-timings-by-metric-window`, `get-react-profiler-timings-for-window`,
    `get-stylesheet-metrics`, `get-vc-observer`, `new-vc-observer`, `vc-observer-wrapper`,
    `ufo-custom-marks`, and `ufobm3-timings-to-ufo`.
  - **Interaction, trace, span, and segment state:** `clear-active-trace`, `default-interaction-id`,
    `experience-type-key`, `generate-span-id`, `get-active-trace`,
    `get-active-trace-as-query-params`, `get-active-trace-http-request-headers`,
    `get-interaction-id`, `get-tracing-context-data`, `set-active-trace`,
    `set-interaction-active-trace`, `span-id-key`, `state`, `subscribe-to-interaction-id-changes`,
    `third-party-segment`, `trace-id-key`, `trace-ufo-interaction`, `use-interaction-context`,
    `use-interaction-id`, and `use-ufo-transition-completer`.
  - **Payload, custom-data, and analytics helpers:** `add-ufo-custom-cohort-data`,
    `add-ufo-custom-data`, `create-extra-search-page-interaction-payload`,
    `create-interaction-metrics-payload`, `create-payloads`, `get-assets-metrics`,
    `get-error-counts`, `get-metric-variant-hold-info`, `get-payload-size-and-annotate`,
    `get-pps-metrics`, `get-resource-timings-payload`, `object-to-array`, `optimize-custom-data`,
    `optimize-redirects`, and `redact-value`.
  - **Rendering, SSR, visibility, and AI helpers:** `gen-ai-segment`,
    `get-more-accurate-page-visibility-up-to-tti`, `get-page-visibility-up-to-tti`,
    `get-segment3p-timing-abort-markers`, `get-ssr-properties`, `is-environment-supported`,
    `ssr-render-profiler`, `startLighthouseObserver`, `timings`, `types`, and
    `update-pageload-name`.
  - **Lighthouse metrics:** `getLighthouseMetrics`.

  Use the public subpath form, for example `@atlaskit/react-ufo/get-active-trace`, instead of
  importing from React UFO internal source paths.

## 7.8.3

### Patch Changes

- [`7a58648da8989`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a58648da8989) -
  Behind `platform_ufo_exclude_anchor_name_from_ttvc`, `style` mutations that only add or remove
  `anchor-name` declarations are excluded from TTVC for every anchor name, not just the editor drag
  and drop `--node-anchor` names. `anchor-name` never changes the rendering of the element it is set
  on. `@atlaskit/top-layer` writes it to a popover's trigger when the popover opens, and that write
  was being counted as a repaint of the trigger at hover time (COPPER-1736).

## 7.8.2

### Patch Changes

- [`3b625cd7fecf2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b625cd7fecf2) -
  Cleanup feature gate `platform_ufo_exclude_dark_reader_extension`. Dark Reader browser extension
  attribute mutations are now always excluded from TTVC calculations.

## 7.8.1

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

## 7.8.0

### Minor Changes

- [`d7c2318ff1726`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7c2318ff1726) -
  Cleanup experiment `reuse_ssr_placeholder_dimension_collect`. `SSRPlaceholderHandlers` no longer
  deletes `window.__SSR_PLACEHOLDERS_DIMENSIONS__` after collecting, so the SSR-measured geometry is
  now reused by every handler built during a page load instead of only the first one. The
  `window.__REUSE_SSR_PLACEHOLDER_DIMENSIONS__` opt-in that scoped this to Confluence is removed.

  Note for consumers other than Confluence: this was previously off for you, so later VC handlers
  will now compare against SSR geometry rather than geometry measured mid-hydration. That removes a
  synchronous style recalc and full-document layout during hydration, but it can also shift VC/TTVC
  numbers slightly.

## 7.7.2

### Patch Changes

- [`b9e0d6c03a4e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9e0d6c03a4e4) -
  Change how Forge background-script third-party holds are handled so they are excluded from
  `ttai_include_third_party` without altering the standard metric bucket. Previously these holds
  were dropped at creation; they are now retained and excluded only from third-party accounting.

  Background-script holds (labels carrying both `type: 'third-party'` and
  `excludeFromMetrics: true`) are kept in the extended (`hold3pActive`) bucket exactly like any
  other third-party hold, so they continue to gate interaction completion and keep the standard
  bucket (e.g. `vc90`, `ttai`) identical to when the hold is not excluded. They are excluded only
  from third-party accounting: they never contribute a third-party category end, and the `end3p` /
  `include-third-party` window end is never dragged past the real interaction end by a still-active
  background-script hold. This is driven by the existing `excludeFromMetrics` annotation with no new
  feature flag.

  Rollout / gating: this change adds no new feature flag. It builds directly on top of the earlier
  background-script exclusion change (which introduced the drop-at-creation behaviour), and it is
  gated by that same existing implementing Forge feature gate,
  `platform_forge_ufo_exclude_bg_scripts_from_3p` (platform/forge). That gate is what stamps the
  `excludeFromMetrics` label annotation onto background-script holds; this change reacts purely to
  that annotation, so when the gate is off the code path is inert and behaviour is unchanged.

## 7.7.1

### Patch Changes

- [`8e8330fd91a12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e8330fd91a12) -
  Fixed a circular dependency between interaction ID helpers and their public entry point that could
  cause runtime initialization errors in bundled applications.

## 7.7.0

### Minor Changes

- [`ec57a50c9cc90`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec57a50c9cc90) -
  Added dedicated entry points for additional-payload metrics, resource timing, SSR scripts, and VC
  media. These imports let consumers depend on the APIs they use directly:
  - `import { getCacheHitRatio } from '@atlaskit/react-ufo/additional-payload/cache-hit-ratio'`
  - `import { getResourceTimings } from '@atlaskit/react-ufo/resource-timing/main'`
  - `import type { ResourceTiming } from '@atlaskit/react-ufo/resource-timing/types'`
  - `import { bindAbortListeners } from '@atlaskit/react-ufo/ssr-scripts/bindAbortListeners'`

## 7.6.1

### Patch Changes

- [`6c2d9c3b686ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c2d9c3b686ff) -
  Reuse the SSR-measured placeholder dimensions across VC observer instances.

  Several `VCObserverWrapper` instances are built per page load (the lazily created global one, the
  per-interaction one and the post-interaction one) and each constructed its own
  `SSRPlaceholderHandlers`. The first one deleted `window.__SSR_PLACEHOLDERS_DIMENSIONS__` after
  collecting, so every later one fell back to `getBoundingClientRect()` for every placeholder,
  forcing a synchronous style recalc and a full-document layout during hydration. The dimensions are
  now kept until the page is unloaded, which also means later handlers compare against SSR geometry
  as intended instead of geometry measured mid-hydration.

  Gated on `window.__REUSE_SSR_PLACEHOLDER_DIMENSIONS__`, which Confluence's Bifrost SSR resolves
  from the `reuse_ssr_placeholder_dimension_collect` experiment. Behaviour is unchanged when the
  global is absent or false.

## 7.6.0

### Minor Changes

- [`7b7dae9d27b68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b7dae9d27b68) -
  Add a way to exclude a third-party segment subtree from all UFO metric windows, and use it for
  Forge background modules so they no longer inflate `ttai_include_third_party`.

  `@atlaskit/react-ufo`: `UFOSegment`/`UFOThirdPartySegment` now accept an `excludeFromMetrics`
  prop. When set on a `type: 'third-party'` segment, every hold registered under that segment is
  dropped entirely: it is not tracked in the standard or include-third-party buckets, does not gate
  interaction completion. The flag is only honoured alongside a third-party segment, so it can never
  remove first-party work from `ttai`/`vc90`.

  `@atlassian/forge-ui`: `ForgeUIRenderer` accepts an optional `isBackgroundModule` prop. Behind the
  `platform_forge_ufo_exclude_bg_scripts_from_3p` feature gate, background modules (flagged via
  `isBackgroundModule` by the product, or matching the generic `*:backgroundScript` fallback) render
  their third-party segment with `excludeFromMetrics`, so their never-releasing hold no longer
  inflates `ttai_include_third_party` and they contribute to no metric bucket. Products own their
  module taxonomy and opt in by passing `isBackgroundModule`.

  Excluded background modules still record a small, static breadcrumb in a dedicated
  `excluded3pSegments` payload. The breadcrumb is keyed `forgeBackgroundModule:*` and carries the
  module identity (module type, app version, installation id, etc.) plus
  `excludedFromMetrics: true`. It is emitted independently of iframe timings so the module identity
  survives even when `segment3pData` is dropped. It is a pure side-channel: never read by any metric
  window and creates no hold, so the module remains observable (and a gate revert is not an
  unrecoverable data loss) without affecting `ttai`/`vc90`/`ttai_include_third_party`.

  `@atlaskit/react-ufo`: `UFOThirdPartySegment` accepts an optional `excludedData` prop that records
  a diagnostic breadcrumb for an excluded segment into a new `excluded3pSegments` payload field
  (keyed internally by `segmentId` so re-renders upsert rather than duplicate). No effect on any
  metric window.

## 7.5.0

### Minor Changes

- [`4e87fa7c9e65f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e87fa7c9e65f) -
  Export `scheduleOnPaint` (default) and its `OnPaintCallback` type from a new `./schedule-on-paint`
  entry point. It already handles SSR, the hidden-tab case (`setTimeout` fallback), and a
  `scheduler.postTask` fast path ahead of a double-`requestAnimationFrame` fallback, so consumers
  that need to defer work until after the next paint can use this shared primitive instead of
  hand-rolling their own scheduling logic.

## 7.4.0

### Minor Changes

- [`505af56cf057b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/505af56cf057b) -
  Emit metric-variant hold attribution behind `platform_ufo_emit_metric_variant_holds` for GenAI UFO
  segments so downstream page segment metrics can process GenAI segments like normal UFO segments
  without changing root standard TTAI semantics.

## 7.3.27

### Patch Changes

- [`428c5ef681458`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/428c5ef681458) -
  Add optional `isSandbox` config field to react-ufo. When a product sets `isSandbox` on its UFO
  config, it is emitted on the ufo metrics payload as `event:isSandbox`. The property is only
  emitted when a product explicitly provides the signal, so events from products that have not wired
  up a sandbox source omit the field entirely rather than reporting `false`.

## 7.3.26

### Patch Changes

- [`1882e44987695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1882e44987695) -
  Clean up platform_ufo_post_interaction_raw_vc90 and always include raw VC revisions in
  post-interaction logs

## 7.3.25

### Patch Changes

- [`21ddeef55baf4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21ddeef55baf4) -
  Cleanup safe payload size feature gate

## 7.3.24

### Patch Changes

- [`0deb2b2ba8068`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0deb2b2ba8068) -
  Include raw-handler VC data in post-interaction-log payloads behind a feature gate.
- [`49e1b6243cb6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49e1b6243cb6d) -
  Update React UFO ownership metadata

## 7.3.23

### Patch Changes

- [`184b158c412e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/184b158c412e4) -
  Remove deprecated interaction extra metrics payload
- [`0a642e4e64d88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a642e4e64d88) -
  Cleanup feature gate platform_ufo_always_emit_raw_handler

## 7.3.22

### Patch Changes

- [`1b26d668ba1e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b26d668ba1e7) -
  Cleanup feature gate `platform_ufo_always_emit_raw_handler`. Raw handler VC data is now always
  emitted.
- [`bb42ae3742c33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb42ae3742c33) -
  Clean up a fully rolled out gate that controlled third-party iframe UFO segment timing observers,
  cross-segment resource-timing deduplication, and sanitized/backend-aware resource timing labels.
  This behaviour is now always enabled; no functional change is expected.

## 7.3.21

### Patch Changes

- [`b1cf9e336f0f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1cf9e336f0f0) -
  Migrate consumers of @atlaskit/atlassian-context from barrel imports to direct subpath imports,
  and remove the deprecated `./domain-lookup`, `./generalized-domain-lookup`, and `./perimeter`
  entry-point exports (all symbols remain available via their per-export subpaths).

  Also extends the `no-restricted-fedramp-imports` ESLint rule to cover the new
  `@atlaskit/atlassian-context/is-fedramp` and `@atlaskit/atlassian-context/is-isolated-cloud`
  subpaths, so the FedRamp/IsolatedCloud deprecation guardrail keeps firing after the migration.

- Updated dependencies

## 7.3.20

### Patch Changes

- [`cfbfe7106b1bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cfbfe7106b1bf) -
  Report client network errors as terminal errors and always include terminal error classification.

## 7.3.19

### Patch Changes

- [`28407e5cb4af0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28407e5cb4af0) -
  Guard UFO payload size calculations against unsafe JSON serialization

## 7.3.18

### Patch Changes

- [`e083e53a2faf9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e083e53a2faf9) -
  Cleanup feature gate `platform_ufo_trim_labelstack_trailing_slashes`. Trailing slashes are now
  always trimmed from label stack names.
- [`e51a666165605`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e51a666165605) -
  Cleanup feature gate `ufo_vc_revision_trim_enabled`. VC debug data trimming for early viewport
  checkpoints is now always enabled when payload size exceeds the limit.

## 7.3.17

### Patch Changes

- [`06d103f471f2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06d103f471f2a) -
  Cleanup SSR abort feature gates

## 7.3.16

### Patch Changes

- [`014e88bcc7709`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/014e88bcc7709) -
  Cleanup feature gate `platform_ufo_filter_cls_logs_same_rects_positions`; CLS logs now always
  exclude entries whose source rects do not change position.

## 7.3.15

### Patch Changes

- [`2182ee870768f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2182ee870768f) -
  Remove disabled critical metrics payload functionality from React UFO.
- [`0eb3066bf2840`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0eb3066bf2840) -
  Cleanup feature gate `platform_mark_ufo_segment_first_load`; first segment load marks remain
  disabled.

## 7.3.14

### Patch Changes

- [`6cd977a7d0e8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cd977a7d0e8b) -
  Cleanup feature gate ufo_remove_featureflags_from_trimmed_fields.

## 7.3.13

### Patch Changes

- [`62c8a4f72157c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62c8a4f72157c) -
  Cleanup feature gate platform_ufo_gen_ai_segment

## 7.3.12

### Patch Changes

- [`c542c6201f34c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c542c6201f34c) -
  Cleanup feature gate `platform_ufo_ecosystem_data_in_payload`. Ecosystem data (segment3pData) is
  now always included in the UFO payload.

## 7.3.11

### Patch Changes

- [`37a5b3e1f36b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/37a5b3e1f36b6) -
  [ux] Segment count threshold is now always applied when aggregating UFO experience data.

## 7.3.10

### Patch Changes

- [`229d44fc4a334`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/229d44fc4a334) -
  [ux] Host-side resize events for third-party segments are now always ingested.

## 7.3.9

### Patch Changes

- [`8b0e89ffa0467`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b0e89ffa0467) -
  Clean up the platform_ufo_assets_check_for_nan feature gate by making the encoded size null checks
  permanent.

## 7.3.8

### Patch Changes

- [`acd05455db669`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acd05455db669) -
  Deprecate the interaction extra metrics payload capability

## 7.3.7

### Patch Changes

- [`b4d10b23fa133`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4d10b23fa133) -
  Cleanup feature gate `platform_ufo_disable_ufo_names_config`. The `disabledUfoNames` config
  suppression behavior is now unconditionally active across `create-payload`,
  `create-interaction-extra-metrics-payload`, and `create-post-interaction-log-payload`.

## 7.3.6

### Patch Changes

- [`988b750a8dc0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/988b750a8dc0d) -
  Cleanup feature gate platform_enable_better_page_visibility

## 7.3.4

### Patch Changes

- [`bb9eb81035c60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb9eb81035c60) -
  Clean up feature gate `platform_ufo_metric_variants`, making metric variant window behavior
  permanent.

## 7.3.3

### Patch Changes

- [`7ad5da8c88f95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ad5da8c88f95) -
  Cleanup feature gate platform_ufo_exclude_gql_timings_from_length_trim

## 7.3.2

### Patch Changes

- [`8d1c8711c938c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d1c8711c938c) -
  Cleanup feature gate `platform_ufo_compress_resource_timings`. Resource timings are now always
  emitted in the compact format.

## 7.3.1

### Patch Changes

- [`195c9c16f01b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/195c9c16f01b8) -
  Add optional `getSsrSuccessBreakdown` callback to `SSRConfig` and expose `ssr:success:breakdown`
  field on the UFO payload when the callback returns a non-undefined value. This is a purely
  additive, non-breaking change.

## 7.3.0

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

## 7.2.0

### Minor Changes

- [`fe55e2b75abf1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe55e2b75abf1) -
  Add a gated UFOGenAISegment API and GenAI metric window support.

## 7.1.3

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 7.1.2

### Patch Changes

- [`0751d9c5e58bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0751d9c5e58bb) -
  Unify third-party segment resource timing filtering behind `platform_ufo_3p_segment_timings` and
  remove the deprecated `platform_ufo_filter_3p_resource_timings` gate.

## 7.1.1

### Patch Changes

- [`e4fd1aa703224`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4fd1aa703224) -
  Add a gated filter for third-party segment resource timings to limit payloads to CSS, JS,
  query-stripped backend URLs, and broad image/file/avatar placeholders

## 7.1.0

### Minor Changes

- [`9f501971522cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f501971522cb) -
  Add gated disablement for legacy interaction extra metrics payload

## 7.0.0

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

- [`a6df5a37d02d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6df5a37d02d5) -
  Reduce the extended abort timeout for third-party (Forge iframe) UFO segments from 60 s to 30 s.
- Updated dependencies

## 6.7.5

### Patch Changes

- [`d9b1ae2d72110`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9b1ae2d72110) -
  Ingest host-side `resized` events from `useResizeAnalytics` into `segment3pData`. Each emission
  writes a `{ label: 'resized', data: { height, elapsed } }` entry against the active segment so
  downstream consumers can correlate iframe height changes with TTAI / VC90. `measuredHeight` and
  `viewportHeight` are intentionally excluded because they require vendor-supplied macro config that
  is almost always null in practice.

## 6.7.4

### Patch Changes

- Updated dependencies

## 6.7.3

### Patch Changes

- [`e3addc9eaa36a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3addc9eaa36a) -
  Bypass timing name length trim for GraphQL URLs behind a feature gate

## 6.7.2

### Patch Changes

- [`236128665b5ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236128665b5ee) -
  Fix prod volume drop caused by `platform_ufo_labelstack_dedup` rollout. `LabelStackTrieNode` was a
  TypeScript tuple `[string, number]` which serialises to a JSON array `["label", -1]`. The
  analytics-service (Java/Jackson) re-serialises JSON arrays with numeric indices into objects
  `{"0":"label","1":-1}`, causing the UFO service's `expandLabelStackReferences` to fail and
  silently fall through to `splitUFOEvent` with still-numeric labelStacks, throwing "Invalid label
  stack" and dropping events.

  Fix: change `LabelStackTrieNode` to a named-property object `{ l: string; p: number }` which
  survives all JSON serialisers/deserialisers intact.

## 6.7.1

### Patch Changes

- [`7cc6d0c282156`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cc6d0c282156) -
  Cleanup feature gate `platform_ufo_abort_event_target` by always recording element names for
  supported abort event targets.
- [`08b18c01f9f45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08b18c01f9f45) -
  Reduce viewport observer recursion cost
- [`ff29f0391c994`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff29f0391c994) -
  cleanup platform_ufo_ignore_data_fabric_mode feature gate

## 6.7.0

### Minor Changes

- [`e930ff988376f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e930ff988376f) -
  Add a gated option to always emit raw-handler VC observations for server-side TTVC recalculation

## 6.6.2

### Patch Changes

- Updated dependencies

## 6.6.1

### Patch Changes

- [`8e02aad1e3b98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e02aad1e3b98) -
  Accept the new 3-bucket `source` values (`forge-framework` / `forge-app` / `external`) on
  `ufo-forge-resource-timing` events emitted by forge-cdn bridge PR #775. The legacy `internal`
  value (PR #769) is also still accepted for rollout compatibility while bridges in the wild
  transition; `external` remains a first-class value in both schemes. Unknown / malformed values are
  dropped, preserving the existing safety guarantee.

## 6.6.0

### Minor Changes

- [`e7fca8b60a40b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7fca8b60a40b) -
  Separate standard and extended UFO breakdown timings.

## 6.5.1

### Patch Changes

- [`719927ef93dc6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/719927ef93dc6) -
  Adjust react-ufo to receive updated bridge events from Forge app

## 6.5.0

### Minor Changes

- [`95bf648356347`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95bf648356347) -
  Add compressed resource timing payload support

## 6.4.4

### Patch Changes

- [`3a8d099474259`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a8d099474259) -
  Cleanup feature gate `platform_ufo_trim_labelstack_slashes` so label stack leading slashes are
  always trimmed.

## 6.4.3

### Patch Changes

- [`f58693dfa6f50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f58693dfa6f50) -
  Cleanup feature gate `platform_ufo_remove_experimental_holds`. Experimental holds and experimental
  interaction metrics are now permanently disabled.

## 6.4.2

### Patch Changes

- [`1eff073587627`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eff073587627) -
  Clean up "platform_ufo_enable_terminal_errors" FG

## 6.4.1

### Patch Changes

- [`f9cc858ef97da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9cc858ef97da) -
  Drop segment3pData when exceeding payload limit

## 6.4.0

### Minor Changes

- [`79d3fbb4ef569`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79d3fbb4ef569) -
  Encode UFO label stack lookup table as a trie to reduce repeated prefixes

### Patch Changes

- [`573ea344b7579`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/573ea344b7579) -
  Include abort event targets in UFO VC raw event data

## 6.3.1

### Patch Changes

- [`c60b23689f626`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c60b23689f626) -
  Cleanup feature gate `platform_ufo_drop_prior_fg_interactions`. For `press` interactions,
  `priorAccessedFg` is now always `{}` as permanent behaviour.

## 6.3.0

### Minor Changes

- [`f5c47464661f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5c47464661f7) -
  Optimise forge app perf data size

## 6.2.0

### Minor Changes

- [`946a42caf78ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/946a42caf78ef) -
  Optimise forge app perf data size

## 6.1.1

### Patch Changes

- [`ec73518f378a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec73518f378a7) -
  Optimise forge app perf resource timing and navigation timing data in payload

## 6.1.0

### Minor Changes

- [`6a2c84eff60b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a2c84eff60b0) -
  Trim trailing slashes from UFO label stack names

## 6.0.1

### Patch Changes

- [`9d95bc2565463`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d95bc2565463) -
  Remove unused FG in package.json

## 6.0.0

### Major Changes

- [`32e38d1880255`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/32e38d1880255) -
  Add shorter timeout to detect new inframe events receive for forge apps

## 5.22.1

### Patch Changes

- [`12a399c5880e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12a399c5880e9) -
  Capture forge app's perf data by react-ufo UFOThirdPartySegment

## 5.22.0

### Minor Changes

- [`3f23aba4db7f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f23aba4db7f2) -
  Autofix: add explicit package exports (barrel removal)

## 5.21.3

### Patch Changes

- Updated dependencies

## 5.21.2

### Patch Changes

- [`1ffab2fd31cca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ffab2fd31cca) -
  increase DOM traversal levels from 40 to 400

## 5.21.1

### Patch Changes

- [`7fdee239d2cc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fdee239d2cc0) -
  Capture forge app's perf data by react-ufo UFOThirdPartySegment

## 5.21.0

### Minor Changes

- [`be1d39d698418`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be1d39d698418) -
  Report client network errors as terminal errors and include error classification

## 5.20.3

### Patch Changes

- [`caa0499e0b24a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/caa0499e0b24a) -
  Enrol mercury, one-software-catalog, team-central, react-ufo, analytics and performance packages
  into the React Compiler with platform gating via isReactCompilerActivePlatform

## 5.20.2

### Patch Changes

- Updated dependencies

## 5.20.1

### Patch Changes

- [`43cf23ba73745`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43cf23ba73745) -
  Clean up platform_ufo_terminal_errors_fix_missing_data

## 5.20.0

### Minor Changes

- [`7454df4d43465`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7454df4d43465) -
  Trim leading slashes from UFO label stack names

## 5.19.0

### Minor Changes

- [`1541e3b95393e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1541e3b95393e) -
  Add generic metric windows and lifecycle observations to custom.interaction-metrics.

## 5.18.0

### Minor Changes

- [`a5bfa05e68f13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5bfa05e68f13) -
  Exempt Pragmatic Drag and Drop registration attributes (e.g. `draggable`,
  `data-drop-target-for-*`, `data-auto-scrollable`, and `data-rbd-*`) from VC measurement. These
  attributes are added in an effect after first paint as part of pdnd's standard registration
  pattern and do not affect layout or paint. Behind feature gate
  `platform_ufo_exclude_pdnd_attributes_from_vc`.

## 5.17.1

### Patch Changes

- [`9f4cfdc6477b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f4cfdc6477b7) -
  Cleanup `platform_ufo_fedramp_overrides` feature gate. The gate is now assumed to always evaluate
  to `true`, so the FedRAMP override behaviour is now permanently driven solely by
  `isFedrampModerate()` perimeter detection. Removed unused references, gate guards, and updated
  tests accordingly.

## 5.17.0

### Minor Changes

- [`d6c4c4f7f3336`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6c4c4f7f3336) -
  Gate-remove experimental holds and experimental interaction metrics payload.

## 5.16.3

### Patch Changes

- [`47eaa72a51569`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47eaa72a51569) -
  Clean up platform_ufo_3p_forge_detection_fix feature gate

## 5.16.2

### Patch Changes

- [`15a457271c73b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15a457271c73b) -
  Cleanup `platform_ufo_validate_timing_name_length` feature gate. Long timing names are now always
  truncated to 255 characters.

## 5.16.1

### Patch Changes

- [`14515ef2d51e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14515ef2d51e7) -
  FedRAMP-Moderate hardening for `@atlaskit/react-ufo`, all gated behind the `isFedrampModerate()`
  perimeter detection from `@atlaskit/atlassian-context`:
  - `selectorConfig` is forced to all-false in both the new (`VCObserverNew`) and legacy
    (`VCObserver`) viewport observer pipelines. Both now consult `getSelectorConfig()` when no
    caller-provided `selectorConfig` is passed, so element-name selectors collapse to tag-name
    chains (no `id`, `testId`, `role`, `className`, or `data-vc` content).
  - The `raw-handler` revision payload (`RawDataHandler.getRawData()`) is scrubbed of the
    `rawData.att`, `obs[].att`, `rawData.lbl`, and `rawData.lblMode` fields. These are
    `MutationRecord.attributeName` strings and UFO label-stack strings that could in principle embed
    product-specific or user-derived identifiers; they are not required for server-side TTVC
    reconstruction (which is driven by timestamps, encoded rectangles, and mutation kind only).

## 5.16.0

### Minor Changes

- [`cf3992de030d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf3992de030d6) -
  Add data-comment-id to known attributes excluded from Visually Complete

## 5.15.0

### Minor Changes

- [`3f23b70c4fcb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f23b70c4fcb4) -
  Fix `getEnabledVCRevisions` to honour an explicitly-empty `enabledVCRevisions.all` array when the
  `ufo_disable_ttvc_v4` feature gate is on. Previously, passing `all: []` would fall through to the
  default revision (`fy26.04`), causing TTVC v4 to still be calculated client-side even when
  intentionally disabled.

## 5.14.1

### Patch Changes

- [`cc6a486b6fc66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc6a486b6fc66) -
  Add 3p segment timings for third-party iframe perf

## 5.14.0

### Minor Changes

- [`270a4ff44f31c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/270a4ff44f31c) -
  Enable raw VC observation collection when no client-side revisions are configured, behind
  platform_ufo_vc_raw_handler_only gate

## 5.13.1

### Patch Changes

- [`1205cd35c3b71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1205cd35c3b71) -
  Remove the platform_reset_post_interaction_on_new_interaction feature gate and always reset
  post-interaction logging when a new interaction aborts the previous one.

## 5.13.0

### Minor Changes

- [`7b70f90175e38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b70f90175e38) -
  Add labelStack deduplication table to reduce interaction-metrics payload size

## 5.12.6

### Patch Changes

- [`4b4aae1a28777`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b4aae1a28777) -
  Add gated validation to truncate overly long timing names to 255 characters for resource and
  custom timings.

## 5.12.5

### Patch Changes

- [`71d94036332a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71d94036332a6) -
  Remove the platform_ufo_add_segments_count_threshold feature gate and make the threshold behavior
  always-on.
- [`05c074d900a78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05c074d900a78) -
  Remove the platform_ufo_enable_late_holds_post_interaction feature gate and make late holds always
  included in post-interaction logs.

## 5.12.4

### Patch Changes

- [`50ff52fbb9bd9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50ff52fbb9bd9) -
  Refactor create-payload return types: replace ~87K lines of duplicated inline type annotations
  with a named InteractionMetricsPayloadResult type alias

## 5.12.3

### Patch Changes

- [`7186ab86a9c5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7186ab86a9c5f) -
  Remove platform_ufo_raw_lbl_compaction and platform_ufo_ttvc_server_side_sync feature gates

## 5.12.2

### Patch Changes

- [`638d0a6a42953`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/638d0a6a42953) -
  Added `platform_ufo_3p_forge_detection_fix` feature flag that improves third-party detection for
  Forge apps in two ways:
  1. Increases the React fiber tree walk depth limit from 20 to 40 levels when detecting whether a
     DOM element is inside a `UFOThirdPartySegment`. This addresses cases where deeply nested
     component trees (e.g., Confluence Forge extensions) exceed the default 20-level limit, causing
     third-party DOM mutations to incorrectly contribute to standard TTVC calculations.

  2. Moves the `UFOThirdPartySegment` wrapper higher in the Forge editor extension component tree
     (in `ForgeEditorExtension.tsx`) so that the `ForgeExtensionContainer` div is inside the
     third-party segment boundary.

## 5.12.1

### Patch Changes

- [`5481f03a3e3f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5481f03a3e3f4) -
  Remove the platform_ufo_segment_unmount_count feature gate and make segment unmount counting
  always-on.

## 5.12.0

### Minor Changes

- [`793f7dc3f231f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/793f7dc3f231f) -
  Compact raw lbl unknown entries behind a feature gate for TTVC server-side sync

### Patch Changes

- [`6cb3b52b44f41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cb3b52b44f41) -
  Deprecate stopVCAtInteractionFinish as a compatibility no-op

## 5.11.1

### Patch Changes

- [`cb0f154d31d82`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb0f154d31d82) -
  Clean up always-on SSR render profiler handling
- [`d347b52cce4ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d347b52cce4ba) -
  Clean up feature gate platform_ufo_send_extra_metrics_on_dirty_vc (always true): remove gate
  guards, allow dirty VC payloads unconditionally, update tests

## 5.11.0

### Minor Changes

- [`6817bff2f2c83`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6817bff2f2c83) -
  Increase UFO third-party DOM walk depth behind a feature flag.

## 5.10.1

### Patch Changes

- [`aa4a7091a0794`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa4a7091a0794) -
  Remove the rovo search smart answers TTVC cleanup gate

## 5.10.0

### Minor Changes

- [`981c0330e867e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/981c0330e867e) -
  Capture previousRect in raw TTVC observations for server-side layout shift offender analysis

## 5.9.0

### Minor Changes

- [`48386f908b915`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48386f908b915) -
  Prepare for server-side FY26.04 TTVC calculation behind `platform_ufo_ttvc_server_side_sync`
  feature gate. Extends the raw-handler to capture per-element labelStacks in a new `lbl` field for
  server-side reconstruction. When the gate is enabled and `fy26.04` is removed from
  `enabledVCRevisions`, raw data is automatically sent on every event so the server can recalculate
  fy26.04 metrics (ssrRatio, labelStacks, speedIndex) from raw observations.

## 5.8.1

### Patch Changes

- [`29653f924f0e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29653f924f0e1) -
  Remove obsolete abort timestamp raw data feature gate
- Updated dependencies

## 5.8.0

### Minor Changes

- [`bb3f342023003`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb3f342023003) -
  Ignore data-fabric-mode from TTVC calculations

## 5.7.1

### Patch Changes

- [`461e0d45a1b49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/461e0d45a1b49) -
  Exclude fdprocessedid and data-dashlane-classification attributes from TTVC

## 5.7.0

### Minor Changes

- [`b516e549d5e91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b516e549d5e91) -
  Allows statusCode to be provided for terminal error metric

## 5.6.1

### Patch Changes

- [`aa542ab5bad47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa542ab5bad47) -
  Remove platform_ufo_detect_container_scroll and always observe container scrolls

## 5.6.0

### Minor Changes

- [`165ad4e461379`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/165ad4e461379) -
  Allow sending custom.interaction-extra-metrics payload when 3P-inclusive VC is dirty behind
  platform_ufo_send_extra_metrics_on_dirty_vc feature gate. Adds vcClean and vcAbortReason fields to
  the payload properties.

## 5.5.4

### Patch Changes

- [`fe2db5c510193`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe2db5c510193) -
  Clean up feature gate platform_ufo_exclude_3p_elements_from_ttvc - gate always evaluates to true

## 5.5.3

### Patch Changes

- [`89157b4835801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89157b4835801) -
  Clean up platform_ufo_enable_vc_raw_data feature gate
- [`dd2a8188611e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd2a8188611e5) -
  Clean up platform_ufo_reenable_3p_tracking feature gate, assuming always true

## 5.5.2

### Patch Changes

- [`74b7d44630b84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74b7d44630b84) -
  Clean up feature gate platform_ufo_enable_finish_interaction_transition - gate always evaluates to
  true

## 5.5.1

### Patch Changes

- [`d52302fe9ea1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d52302fe9ea1b) -
- [`ac3d03af6d443`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac3d03af6d443) -
  Clean up feature gate platform_ufo_exclude_3p_elements_from_ttai - gate always evaluates to true

## 5.5.0

### Minor Changes

- [`b6474459ca8ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6474459ca8ec) -
  Improve Terminal Error Metric to internally extract statusCode & traceId

## 5.4.11

### Patch Changes

- [`2054e5f97e932`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2054e5f97e932) -
  Use actual page visibility hidden timestamp for browser_backgrounded abort reason in VC
  raw-data-handler instead of hard-coded -1

## 5.4.10

### Patch Changes

- [`3d793d41ae6c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d793d41ae6c9) -
  Add capture-phase scroll detection for container scrollbar drags behind
  platform_ufo_detect_container_scroll feature flag

## 5.4.9

### Patch Changes

- [`700384b28507a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/700384b28507a) -
  Fix this complete is not a function error SSR render profiler

## 5.4.8

### Patch Changes

- [`d19ae6125b99c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d19ae6125b99c) -
  Exclude Dark Reader extension attributes from TTVC

## 5.4.7

### Patch Changes

- [`f1cd4240db95c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1cd4240db95c) -
  Make scheduleOnPaint SSR aware

## 5.4.6

### Patch Changes

- [`7dbaf7d23f178`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7dbaf7d23f178) -
  Clean up platform_ufo_enable_killswitch_config feature gate (assume always true)

## 5.4.5

### Patch Changes

- [`0f2580ac07d48`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f2580ac07d48) -
  Clean up ufo_update_and_enforce_ttvc_v4_default_version feature gate (always true)

## 5.4.4

### Patch Changes

- [`4e77d43cefd28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e77d43cefd28) -
  Bring back the displayName that was removed from the UFOLabel

## 5.4.3

### Patch Changes

- [`d3afa1e1a9fc7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3afa1e1a9fc7) -
  Stop sending ufo events by config

## 5.4.2

### Patch Changes

- [`59746ec1f8366`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59746ec1f8366) -
  Bring back the displayNames that were removed from the ufo components

## 5.4.1

### Patch Changes

- [`44280d02aa09f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44280d02aa09f) -
  Fix 3P metrics silently discarded when TTVC v3 disabled: use dynamic revision resolution via
  getMostRecentVCRevision instead of hardcoded DEFAULT_TTVC_REVISION, update default to fy26.04, and
  fix setUFOConfig enforcement to apply regardless of byExperience presence

## 5.4.0

### Minor Changes

- [`d95ffd10bec80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d95ffd10bec80) -
  remove old FG used by Criterion for reading UFO payloads

## 5.3.0

### Minor Changes

- [`f3d9985c540ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3d9985c540ec) -
  Add page visibility timeline to UFO payload behind platform_ufo_page_visibility_timeline feature
  gate. New getPageVisibilityTimeline export from hidden-timing module returns visibility state
  transitions within a time window.

## 5.2.10

### Patch Changes

- [`06d7af199b6c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06d7af199b6c7) -
  Added experimental API to track VC offenders

## 5.2.9

### Patch Changes

- [`9adf0a8a1c055`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9adf0a8a1c055) -
  FG cleanup - platform_ufo_enable_late_mutation_label_stacks

## 5.2.8

### Patch Changes

- [`1350862f67cba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1350862f67cba) -
  FG cleanup - platform_ufo_is_tab_throttled

## 5.2.7

### Patch Changes

- [`a059dfab456d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a059dfab456d9) -
  Add back UFO killswitch config

## 5.2.6

### Patch Changes

- [`33f328a1704e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/33f328a1704e1) -
  FG cleanup - platform_ufo_browser_backgrounded_abort_timestamp

## 5.2.5

### Patch Changes

- [`71b455c1a8ddd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71b455c1a8ddd) -
  Trim UFO payload if size exceeds max size threshold

## 5.2.4

### Patch Changes

- [`596fad901c189`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/596fad901c189) -
  Add routeName to ufo terminal error metric & exclude client network errors
- [`615a53a036cf9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/615a53a036cf9) -
  FG cleanup - platform_ufo_ttvc_v4_speed_index

## 5.2.3

### Patch Changes

- [`c7cf6502b98d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7cf6502b98d5) -
  FG cleanup - platform_ufo_dedupe_repeated_vc_offenders

## 5.2.2

### Patch Changes

- [`f2fec0bde1efb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2fec0bde1efb) -
  Detect (and have fix ready) for bug in VC aborting event detection during SSR time

## 5.2.1

### Patch Changes

- [`de657e97bdb75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de657e97bdb75) -
  FG cleanup - platform_ufo_vc_ignore_display_none_mutations

## 5.2.0

### Minor Changes

- [`b7f9d9f2e93dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7f9d9f2e93dc) -
  Detect browser throttling in UFO client

### Patch Changes

- [`03e2c7f2a7b38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03e2c7f2a7b38) -
  Remove `featureFlags` field in the list of fields trimmed in the event of payload size exceeding
  240KB

## 5.1.4

### Patch Changes

- [`aa7b28d013b4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa7b28d013b4f) -
  Add Speed Index metric using TTVC v4 ruleset
- [`e565e9abbe8fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e565e9abbe8fd) -
  Added Previous Interaction information to terminal error metric

## 5.1.3

### Patch Changes

- [`376606c3c8197`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/376606c3c8197) -
  FG cleanup - platform_ufo_enable_media_for_ttvc_v3

## 5.1.2

### Patch Changes

- [`6ddf2105a76b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ddf2105a76b8) -
  FG cleanup - platform_ufo_native_pagevisibility_monitoring

## 5.1.1

### Patch Changes

- [`4ebbeaeb5454b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ebbeaeb5454b) -
  FG cleanup - platform_ufo_is_opened_in_background

## 5.1.0

### Minor Changes

- [`c4ed6da74c937`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4ed6da74c937) -
  OBSRVE-2971 Adding the OTel Context Manager to handle trace context for React UFO tracing

### Patch Changes

- [`cd27ffb264a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd27ffb264a01) -
  Added config option for sending the terminal error metric
- [`ac82093b2419b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac82093b2419b) -
  bugfixes with disabling TTVC v3

## 5.0.13

### Patch Changes

- [`3f0729c82ac47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f0729c82ac47) -
  FG cleanup - platform_ufo_disable_vcnext_observations, remove getMutatedElements fn

## 5.0.12

### Patch Changes

- [`898be43686c8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/898be43686c8a) -
  FG cleanup - platform_ufo_fix_post_interaction_check_vc_debug
- [`36667747cf1b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36667747cf1b8) -
  FG cleanup - platform_ufo_auto_add_ssr_entry_in_ttvc_v4
- [`18a9917b5d23d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18a9917b5d23d) -
  FG cleanup - platform_ufo_round_vc_ratios

## 5.0.11

### Patch Changes

- [`1818e2c8ca066`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1818e2c8ca066) -
  FG cleanup - platform_ufo_fix_ttvc_v4_attribute_exclusions

## 5.0.10

### Patch Changes

- [`fd0346f95f6bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd0346f95f6bd) -
  Distinguish events opened in background vs opened in foreground and later backgrounded

## 5.0.9

### Patch Changes

- [`ff09fea96cf45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff09fea96cf45) -
  Add custom terminal error reporting metric

## 5.0.8

### Patch Changes

- [`eeb197f1a3f0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eeb197f1a3f0c) -
  Track whether event would be dropped by native page visibility monitoring before setup

## 5.0.7

### Patch Changes

- [`d962c32704964`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d962c32704964) -
  FG cleanup - platform_ufo_remove_ssr_placeholder_in_ttvc_v4
- [`6367a096e4f17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6367a096e4f17) -
  FG cleanup - platform_ufo_vcnext_for_ttvc_v5

## 5.0.6

### Patch Changes

- [`32b7ffaaecbca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/32b7ffaaecbca) -
  add page visibility hidden timestamp field in UFO payload

## 5.0.5

### Patch Changes

- [`d3ed1b65a2181`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3ed1b65a2181) -
  Add @atlassian/a11y-jest-testing to devDependencies.

## 5.0.4

### Patch Changes

- [`461f1fb9cf949`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/461f1fb9cf949) -
  FG cleanup - platform_ufo_add_segment_names_to_dom_offenders

## 5.0.3

### Patch Changes

- [`0c485e6a6efa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c485e6a6efa4) -
  round off reported VC ratios

## 5.0.2

### Patch Changes

- [`a394e2061cccd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a394e2061cccd) -
  classify attribute changes from routing as mutation:attribute:framework-routing in VC observer,
  and exclude it from TTVC v3 onwards

## 5.0.1

### Patch Changes

- [`60444262e8606`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60444262e8606) -
  Deduplicate reported VC offenders in UFO payload

## 5.0.0

### Major Changes

- [`f06d1289b0fbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f06d1289b0fbd) -
  Decouple fy26.04 and vcNext TTVC revisions, default revision to be fy26.04

## 4.17.1

### Patch Changes

- [`0310b1753d4b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0310b1753d4b1) -
  FG cleanup - platform_ufo_enable_trimmed_payload

## 4.17.0

### Minor Changes

- [`9f645244e3aba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f645244e3aba) -
  Fixed two related problems:
  - The additional metric which fires on the search page was not correctly ignoring smart answer
    mutations
  - fy26.04 metric was not propagating argument to exclude smart answer mutations

## 4.16.8

### Patch Changes

- [`4272868869ef8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4272868869ef8) -
  Updated threshold for observations and keep SSR entry

## 4.16.7

### Patch Changes

- [`b59c796cf683e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b59c796cf683e) -
  Aborting post-interaction logs also when original event is already finished

## 4.16.6

### Patch Changes

- [`2b80f43fe0ea7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b80f43fe0ea7) -
  Add platform feature gate check for collecting more accurate page visibility

## 4.16.5

### Patch Changes

- [`bf458fce99aca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf458fce99aca) -
  refactor page visibility tracking

## 4.16.4

### Patch Changes

- [`101200422febe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/101200422febe) -
  Clean up vc_v3_ssr_ratio_fixed_range

## 4.16.3

### Patch Changes

- [`4f8a657618dc5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f8a657618dc5) -
  add data-is-hovered attribute to list of non-visual excluded attributes for TTVC v4

## 4.16.2

### Patch Changes

- [`0a9debbd75b87`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a9debbd75b87) -
  use getVisibilityStateFromPerformance for page visibility

## 4.16.1

### Patch Changes

- [`bfcf360d7d973`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bfcf360d7d973) -
  FG cleanup - platform_ufo_ttvc_v4_exclude_input_name_mutation

## 4.16.0

### Minor Changes

- [`904c5b49342ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/904c5b49342ff) -
  Adds event population config.

## 4.15.19

### Patch Changes

- [`99c161ec39db8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99c161ec39db8) -
  Send third party holds data when raw data handler is enabled

## 4.15.18

### Patch Changes

- [`4bd92b550a0c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bd92b550a0c8) -
  Drop vc details data when raw data event is enabled

## 4.15.17

### Patch Changes

- [`3171d275a7161`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3171d275a7161) -
  FG cleanup - platform_ufo_detect_zero_dimension_rectangles

## 4.15.16

### Patch Changes

- [`1f10952beb116`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f10952beb116) -
  replace 'next' revision with 'fy26.04'

## 4.15.15

### Patch Changes

- [`e50c3c4b27b3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e50c3c4b27b3d) -
  Added even data to raw data handler

## 4.15.14

### Patch Changes

- [`8671d72bf688c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8671d72bf688c) -
  add attribute exclusion list for mutation:display-contents-children-attribute

## 4.15.13

### Patch Changes

- [`b7caf41846c8c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7caf41846c8c) -
  Prevent keypresses from aborting press interactions in react ufo

## 4.15.12

### Patch Changes

- [`19af60b5294cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19af60b5294cd) -
  Reduces eagerness of ssr placeholder checking

## 4.15.11

### Patch Changes

- [`5d72bfce82052`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d72bfce82052) -
  Fix ufo v4 to work with ssr placeholders

## 4.15.10

### Patch Changes

- [`3929544facf86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3929544facf86) -
  FG cleanup - platform_ufo_default_ssr_edge_timings

## 4.15.9

### Patch Changes

- [`1aacb45a2b77f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1aacb45a2b77f) -
  exclude input name mutations for TTVC v4 due to React/Chromium bug

## 4.15.8

### Patch Changes

- [`7d0c880400e92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d0c880400e92) -
  Add segment and labelstack information to TTVC DOM offenders
- [`533c8404f5973`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/533c8404f5973) -
  Fix offset for vc raw data

## 4.15.7

### Patch Changes

- [`eb8e5acf00c10`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb8e5acf00c10) -
  fix placeholder matching for TTVC v4 display contents elements

## 4.15.6

### Patch Changes

- [`946a6c9f935fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/946a6c9f935fa) -
  Trim UFO payload if size exceeds max size threshold

## 4.15.5

### Patch Changes

- [`80ea06acdd0ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80ea06acdd0ac) -
  Add entrypoints framework detection for TTVC observer
- [`c4c9659ad7ccd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4c9659ad7ccd) -
  refactor display:contents element detection

## 4.15.4

### Patch Changes

- [`81a0f341fac4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81a0f341fac4f) -
  Platformise Jira's SSR Render Profiler timings

## 4.15.3

### Patch Changes

- [`bf14a236a3255`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf14a236a3255) -
  Platformise SSR edge timings within UFO

## 4.15.2

### Patch Changes

- [`e2f8161f78f47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2f8161f78f47) -
  Fix the media data-cursor exclusion to correctly identify `data-cursor` attribute

## 4.15.1

### Patch Changes

- [`30a6e92ff3dda`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30a6e92ff3dda) -
  disable usage of getComputedStyle in VC observer

## 4.15.0

### Minor Changes

- [`5bd9159b5173c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5bd9159b5173c) -
  Change fy25_03 media measurement to correctly exclude cursor styles

## 4.14.8

### Patch Changes

- [`60636efa6fba9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60636efa6fba9) -
  exclude media mutation from ttvc if matching DnD style change, localId and contenteditable
  attribute change, as they are non-visual changes

## 4.14.7

### Patch Changes

- [`ae14db0f1f0c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae14db0f1f0c7) -
  Add isDnDStyleMutation back to attribute change detection in vc observer

## 4.14.6

### Patch Changes

- [`95ab6a9cc653c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95ab6a9cc653c) -
  Auto add SSR entry for TTVC v4 onwards

## 4.14.5

### Patch Changes

- [`7fa9699d9340f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fa9699d9340f) -
  Marks first ufo segment load time

## 4.14.4

### Patch Changes

- [`e52ace29dfa64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e52ace29dfa64) -
  Enable raw vc data for React UFO

## 4.14.3

### Patch Changes

- [`666790c2fd8dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/666790c2fd8dd) -
  Remove SSR placeholder exclusions for VC next

## 4.14.2

### Patch Changes

- [`dd1f939b8a7f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd1f939b8a7f7) -
  FG cleanup - react_ufo_unified_search_ignoring_sain_metric

## 4.14.1

### Patch Changes

- [`1cd3b31cac6ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cd3b31cac6ef) -
  FG cleanup - platform_ufo_ssr_placeholders_for_display_contents

## 4.14.0

### Minor Changes

- [`55c867098e0ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55c867098e0ab) -
  Added battery info and webdriver

## 4.13.1

### Patch Changes

- [`8dedd89369b84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8dedd89369b84) -
  Exclude 3p from attribute change behind feature gate

## 4.13.0

### Minor Changes

- [`b0fe1aee585a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0fe1aee585a6) -
  Updated ssrRatio to 0-1 from 0-100 to be backwards compatibile

## 4.12.5

### Patch Changes

- [`5976942ba053c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5976942ba053c) -
  Additional fixes for display contents children handling in TTVC

## 4.12.4

### Patch Changes

- [`189df14145d27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/189df14145d27) -
  Handle elements that are both display: contents and SSR placeholder replacement

## 4.12.3

### Patch Changes

- [`5f70b8e74f5f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f70b8e74f5f3) -
  tidy up feature flag platform_editor_tables_scaling_css

## 4.12.2

### Patch Changes

- [`62fd2a70c6b2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62fd2a70c6b2a) -
  FG cleanup - platform_ufo_vc_next_filter_ls_entries_same_rect

## 4.12.1

### Patch Changes

- [`eec573b4a7a6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eec573b4a7a6a) -
  Excluded data-test* data-file* and data-context\* attributes from media fy25_03 as they are non
  visual change required internally for testing and supporting copy and paste functionality

## 4.12.0

### Minor Changes

- [`1c7d57038910d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c7d57038910d) -
  Adds react-ufo out of band concept, and prevents flags from impacting visual complete calculations

## 4.11.8

### Patch Changes

- [`29629e6bfc4be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29629e6bfc4be) -
  FG cleanup - platform_ufo_vcnext_v4_enabled
- [`0e2fae38334fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e2fae38334fe) -
  FG cleanup - platform_ufo_enable_timeout_config

## 4.11.7

### Patch Changes

- [`273616f4575b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/273616f4575b7) -
  FG cleanup - platform_ufo_enable_minor_interactions

## 4.11.6

### Patch Changes

- [`b629e44ac5c35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b629e44ac5c35) -
  Do not send prior fg for press interactions

## 4.11.5

### Patch Changes

- [`c7f300b3eed72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7f300b3eed72) -
  FG cleanup of display contents tracking flags

## 4.11.4

### Patch Changes

- [`0e311a2eaf943`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e311a2eaf943) -
  Fixed reporting ssrRatio in v3

## 4.11.3

### Patch Changes

- [`be9b699c35606`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be9b699c35606) -
  deprecate UFO segment highlighting

## 4.11.2

### Patch Changes

- [`2237400c3b932`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2237400c3b932) -
  FG cleanup - platform_ufo_unify_abort_status_in_ttvc_debug_data

## 4.11.1

### Patch Changes

- [`89aa5e2bb9363`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89aa5e2bb9363) -
  Mark layout-shift entries with same-rect in VC observer

## 4.11.0

### Minor Changes

- [`53cdd8bde9bff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53cdd8bde9bff) -
  add optional errorStatusCode param to ufo's addError() and addErrorToAll() api

## 4.10.2

### Patch Changes

- [`4b8df6fc79b12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b8df6fc79b12) -
  Add interactionType to VC debugData
- [`4b8df6fc79b12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b8df6fc79b12) -
  bugfixes on VC debug data

## 4.10.1

### Patch Changes

- [`092ad737a2396`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/092ad737a2396) -
  handle nested display contents elements in TTVC v4
- [`63743e34fad29`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63743e34fad29) -
  Add an optional arg to func addError and addErrorToAll so that to error hash can be included in
  UFO messages

## 4.10.0

### Minor Changes

- [`012e311801a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/012e311801a01) -
  ensure singleton bundling of the package

### Patch Changes

- Updated dependencies

## 4.9.1

### Patch Changes

- [`70c6ad9a84f0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70c6ad9a84f0a) -
  filter out layout shifts where every source is the same rectangle

## 4.9.0

### Minor Changes

- [`c9fb4a692dc7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9fb4a692dc7d) -
  Added opt-in functionality to fire an additional metric on Rovo search page loads. This additional
  metric excludes smart answers related data."

## 4.8.0

### Minor Changes

- [`fed39716487e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fed39716487e7) -
  calculate VCNext (TTVC v4) metric behind FG

## 4.7.6

### Patch Changes

- [`71df791f80bf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71df791f80bf5) -
  Remove TTVC debug data for post-interaction-log events

## 4.7.5

### Patch Changes

- [`1a2a53c0d8141`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a2a53c0d8141) -
  Ignore style mutations from adding drag and drop anchor names

## 4.7.4

### Patch Changes

- [`5c0461336c286`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c0461336c286) -
  Add config to set finish on transition

## 4.7.3

### Patch Changes

- [`0a9ee11a008bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a9ee11a008bd) -
  FG cleanup - platform_ufo_abort_timestamp_by_revision
- [`8127ae8dc5d5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8127ae8dc5d5b) -
  FG cleanup - ufo_disable_aborted_new_interaction_on_confluence
- [`53e3c6f5e41ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53e3c6f5e41ac) -
  Check vc clean before sending custom.interaction-extra-metrics

## 4.7.2

### Patch Changes

- [`d1ac995997b02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1ac995997b02) -
  FG cleanup - platform_ufo_ssr_placeholder_resolution_ttvc_v3
- [`c7980ce6abb45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7980ce6abb45) -
  FG cleanup - platform_ufo_serialise_ttvc_v3_debug_data

## 4.7.1

### Patch Changes

- [`8f8b18e77c187`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f8b18e77c187) -
  Add more timings info into interaction-extra-metrics

## 4.7.0

### Minor Changes

- [`dbde6617644d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbde6617644d6) -
  [NO-ISSUE] Exclude contenteditable, data-has-collab-initialised, and translate attributes from VC
  calculation

## 4.6.2

### Patch Changes

- [`4dd6789885500`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4dd6789885500) -
  Fix unhandled hidden timing error
- [`25fbcd6f57e2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25fbcd6f57e2f) -
  clean up fg

## 4.6.1

### Patch Changes

- [`a308f1abf3cf2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a308f1abf3cf2) -
  unify abort status within TTVC debug data

## 4.6.0

### Minor Changes

- [`a5c2905c301d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5c2905c301d6) -
  add tracking of minor interactions

### Patch Changes

- [`135fc7330f9f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/135fc7330f9f3) -
  serialise TTVC v3 debug data rectangles

## 4.5.12

### Patch Changes

- [`2c7a56c2db1f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c7a56c2db1f8) -
  cleanup platform_ufo_no_vc_on_aborted

## 4.5.11

### Patch Changes

- [`4b87ec99869df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b87ec99869df) -
  Added data-vc information to unknown interactions

## 4.5.10

### Patch Changes

- [`071602112aa5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/071602112aa5e) -
  Set default unknown interaction rate when it is not configured

## 4.5.9

### Patch Changes

- [`7cd8d49ea4953`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cd8d49ea4953) -
  update parameters for useUFOReportError callback

## 4.5.8

### Patch Changes

- [`9b558aefd6806`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b558aefd6806) -
  Reset extra interaction metrics when adding new interaction

## 4.5.7

### Patch Changes

- [`93b3a250fa490`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93b3a250fa490) -
  Remove analysis code and add track for display contents occurrence

## 4.5.6

### Patch Changes

- [`ae5b58482107e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae5b58482107e) -
  Clean up fg React UFO

## 4.5.5

### Patch Changes

- [`d2a5fe501a90f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2a5fe501a90f) -
  useUFOReportError hook for centrally managed error reporting for UFO

## 4.5.4

### Patch Changes

- [`f438ecb761bb1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f438ecb761bb1) -
  Move check for initial page load earlier for React hydration stats

## 4.5.3

### Patch Changes

- [`5c1bb03531687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c1bb03531687) -
  FG cleanup - platform_ufo_handle_non_react_element_for_3p

## 4.5.2

### Patch Changes

- [`4dc561b657a31`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4dc561b657a31) -
  FG cleanup - platform_ufo_report_non_htmlelement_selectors
- [`0251aa356dcf9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0251aa356dcf9) -
  fix logic on checkIfExistedAndSizeMatchingV3 function

## 4.5.1

### Patch Changes

- [`b0a4a5983f4e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0a4a5983f4e8) -
  Update extra metrics onComplete logic and modify its payload

## 4.5.0

### Minor Changes

- [`2a4662d3e7eb5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a4662d3e7eb5) -
  fixing Grammarly extension name and adding common browser extensions to exclude list for TTVC

## 4.4.6

### Patch Changes

- [`0feed18feb110`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0feed18feb110) -
  Add sample rate config for extraInteractionMetrics

## 4.4.5

### Patch Changes

- [`b773a6a1dad0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b773a6a1dad0f) -
  add TTVC abort timestamp to payload
- [`80ff64c68bc70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80ff64c68bc70) -
  Clean up feature gate platform_ufo_post_interaction_check_name

## 4.4.4

### Patch Changes

- [`bd5fbbc05c329`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd5fbbc05c329) -
  Enable TTVC and TTAI for third party segment
- [`7ed8bff88d7c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ed8bff88d7c4) -
  FG cleanup - ufo_chrome_devtools_uplift
- [`c86a0e501d31c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c86a0e501d31c) -
  FG cleanup - platform_ufo_ssr_size_field

## 4.4.3

### Patch Changes

- [`fc8202b0f6195`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc8202b0f6195) -
  FG cleanup - platform_ufo_abort_measurement_fix

## 4.4.2

### Patch Changes

- [`896ce28eae730`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/896ce28eae730) -
  experiment on removing abort by new interactions in confluence

## 4.4.1

### Patch Changes

- [`32ac245da116d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/32ac245da116d) -
  exclude data-is-observed attribute mutation from TTVC

## 4.4.0

### Minor Changes

- [`0bd8e0b53dd60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0bd8e0b53dd60) -
  Adds Grammarly data attribute to exclusions list

## 4.3.3

### Patch Changes

- [`c25a6c65bfd6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c25a6c65bfd6d) -
  Add unmount count to segment

## 4.3.2

### Patch Changes

- [`7cf45d7a0ce8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cf45d7a0ce8d) -
  Include elements with display:contents css property in TTVC

## 4.3.1

### Patch Changes

- [`3f6614a936a5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f6614a936a5e) -
  Send vc100

## 4.3.0

### Minor Changes

- [`45299e3f3ebab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45299e3f3ebab) -
  Add React hydration property to UFO metrics for initial page load

## 4.2.6

### Patch Changes

- [#201076](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/201076)
  [`eda3ae04eeeb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eda3ae04eeeb4) -
  FG clean up React UFO

## 4.2.5

### Patch Changes

- [#200712](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200712)
  [`018d190fdbed5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/018d190fdbed5) -
  FG clean up React UFO

## 4.2.4

### Patch Changes

- [#199942](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199942)
  [`260cb0fb9e934`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/260cb0fb9e934) -
  Fix ssr placeholder size/dimension check resolution in TTVC v3

## 4.2.3

### Patch Changes

- [#199487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199487)
  [`65e285a7a4cbc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65e285a7a4cbc) -
  Added segments threshold when creating React UFO payload

## 4.2.2

### Patch Changes

- [`9675be5a4df37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9675be5a4df37) -
  FG cleanup - platform_ufo_ttvc_exclude_data_test_attribute

## 4.2.1

### Patch Changes

- [`e4fd6ff836b97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4fd6ff836b97) -
  Update `error` selector return by TTVC offenders reporting

## 4.2.0

### Minor Changes

- [#195899](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195899)
  [`ab2e2b57fa3fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab2e2b57fa3fc) -
  Deprecating optional, experimental API about disabling SSR placeholder check of size and position

## 4.1.13

### Patch Changes

- [#195513](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195513)
  [`49b7bf5d4e698`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49b7bf5d4e698) -
  Added reactUFO as marks to Dev Tools

## 4.1.12

### Patch Changes

- [#195371](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195371)
  [`928a3cc316c8f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/928a3cc316c8f) -
  Fix post interaction log naming issue

## 4.1.11

### Patch Changes

- [`690db8120453b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/690db8120453b) -
  Grouped reactUFO spans for chrome devtools

## 4.1.10

### Patch Changes

- [#193091](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193091)
  [`7e879ace28cec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e879ace28cec) -
  AFO-4081 cleanup ttvc v3 ff

## 4.1.9

### Patch Changes

- [#192603](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192603)
  [`75c6397ec21b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/75c6397ec21b6) -
  Clean fg observer per interaction

## 4.1.8

### Patch Changes

- [#192707](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192707)
  [`400679111bbaf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/400679111bbaf) -
  AFO-39898 cleanup ff platform_ufo_rll_placeholder_ignore

## 4.1.7

### Patch Changes

- [#190129](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190129)
  [`396971b979d5d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/396971b979d5d) -
  FG cleanup - platform_ufo_ignore_extra_attributes
- [#190121](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190121)
  [`5541b82436020`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5541b82436020) -
  FG cleanup - platform_ufo_timeout_simplification

## 4.1.6

### Patch Changes

- [#192382](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192382)
  [`5f4f054f58647`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f4f054f58647) -
  Add hard limit for findReactFiber

## 4.1.5

### Patch Changes

- [#191818](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191818)
  [`f8f8080d07991`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8f8080d07991) -
  clean up ff platform_ufo_rev_ratios

## 4.1.4

### Patch Changes

- [#191244](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191244)
  [`2d701ec4a7166`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d701ec4a7166) -
  fix name values used for post-interaction-log rate limiting

## 4.1.3

### Patch Changes

- [#190712](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190712)
  [`20c54200a3179`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20c54200a3179) -
  Stop the post interaction observer properly

## 4.1.2

### Patch Changes

- [#188412](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188412)
  [`4c4fdba396a9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c4fdba396a9f) -
  Clean up fg for unknown elements

## 4.1.1

### Patch Changes

- [#187972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187972)
  [`fff3f06f3e5e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fff3f06f3e5e1) -
  FG cleanup - platform_ufo_emit_vc_debug_data

## 4.1.0

### Minor Changes

- [#185569](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185569)
  [`1c7b682d3bd6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c7b682d3bd6a) -
  Adds UFOCustomCohortData component and addUFOCustomCohortData function to separate cohorting data
  (important for analytics) from general debugging data.

## 4.0.3

### Patch Changes

- [#186813](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186813)
  [`b0dd8177f1f10`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0dd8177f1f10) -
  HOT-119287 only produce critical metrics for root and successful interaction

## 4.0.2

### Patch Changes

- [#185693](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185693)
  [`c8e0df9e675c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8e0df9e675c4) -
  FG cleanup platform_ufo_post_interaction_most_recent_vc_rev

## 4.0.1

### Patch Changes

- [#184818](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184818)
  [`a4cc23a9d8a35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4cc23a9d8a35) -
  FG cleanup - platform_ufo_report_cpu_usage

## 4.0.0

### Major Changes

- [#185849](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185849)
  [`5570de66b8d30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5570de66b8d30) -
  change default TTVC version to v3, remove deprecated config fields, deprecate Placeholder
  component

## 3.14.15

### Patch Changes

- [#184833](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184833)
  [`009166bfcdca7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/009166bfcdca7) -
  FG cleanup - platform_ufo_report_memory_usage

## 3.14.14

### Patch Changes

- [#184795](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184795)
  [`ce7944d6a2a96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce7944d6a2a96) -
  centrally exclude all data-test\* attribute mutations for TTVC v3

## 3.14.13

### Patch Changes

- [#184565](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184565)
  [`c08127cbd5494`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c08127cbd5494) -
  Fix the third party elements excluded from metric logic for non-react rendered components

## 3.14.12

### Patch Changes

- [#183928](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183928)
  [`d9580eee2eedc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9580eee2eedc) -
  Suppress Sentry NotAllowedError on observe PressureObserver

## 3.14.11

### Patch Changes

- [#183338](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183338)
  [`890b79158a11b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/890b79158a11b) -
  FG cleanup - platform_ufo_vc_observer_new_ssr_abort_listener

## 3.14.10

### Patch Changes

- [#180425](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180425)
  [`b932e1047acb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b932e1047acb7) -
  Check if responsiveness exists before updating for press interactions

## 3.14.9

### Patch Changes

- [#180517](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180517)
  [`cba15052f7278`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cba15052f7278) -
  AFO-4101 properly aborting previous interacttion

## 3.14.8

### Patch Changes

- [#179381](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179381)
  [`05fa3d08ecda9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05fa3d08ecda9) -
  User vc observer per interaction

## 3.14.7

### Patch Changes

- [#179438](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179438)
  [`b0d336b1f78b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0d336b1f78b3) -
  AFO-4081 support ssr-placeholder for ttvc v3

## 3.14.6

### Patch Changes

- [#179156](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179156)
  [`81f5605b925fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81f5605b925fc) -
  AFO-4081 ufo vc ignore if no layout shift marker

## 3.14.5

### Patch Changes

- [#179205](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179205)
  [`69957bbb117c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69957bbb117c8) -
  Enable media as part of TTVC v3 calculation

## 3.14.4

### Patch Changes

- [#175348](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175348)
  [`1efcee7c6bc60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1efcee7c6bc60) -
  AFO-4012 react ufo to produce ciritical metrics payload

## 3.14.3

### Patch Changes

- [#178297](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178297)
  [`f7360c64ca98f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7360c64ca98f) -
  Add segment type to ineteraction metrics

## 3.14.2

### Patch Changes

- [#175460](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175460)
  [`57eff35bc7a50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57eff35bc7a50) -
  Cleanup platform_ufo_filter_out_aui_attribute_changes flag

## 3.14.1

### Patch Changes

- [#175174](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175174)
  [`56303bfa2ee79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56303bfa2ee79) -
  Add new component UFOThirdPartySegment to react-ufo

## 3.14.0

### Minor Changes

- [#176314](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176314)
  [`9c32e96190532`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c32e96190532) -
  report memory usage via UFO

## 3.13.28

### Patch Changes

- [#173121](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173121)
  [`0d5a766d0f501`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d5a766d0f501) -
  Track unknown interactions elements

## 3.13.27

### Patch Changes

- [#175316](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175316)
  [`a2a93696df1b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2a93696df1b8) -
  Add extra non-visual attributes to UFO ignore list
- [#173438](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173438)
  [`03117ec2ea74c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03117ec2ea74c) -
  Update README

## 3.13.26

### Patch Changes

- [#175577](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175577)
  [`ab132e5fd6642`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab132e5fd6642) -
  ensure post-interaction-log events are only for page_load and transition events
- [#175545](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175545)
  [`b16b0a70a3516`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b16b0a70a3516) -
  bugfix: correctly layout shift entry sources being undefined in TTVC v3 logic

## 3.13.25

### Patch Changes

- [#174299](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174299)
  [`d5a2065348f4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5a2065348f4d) -
  Use most recent VC revision for post interaction log late mutation

## 3.13.24

### Patch Changes

- [#174440](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174440)
  [`8354b610a7617`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8354b610a7617) -
  Adds displayName to ufo segment to help with component tracking

## 3.13.23

### Patch Changes

- [#173171](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173171)
  [`e60305b08b528`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e60305b08b528) -
  Added fg to enable new interaction metrics in jsm portal

## 3.13.22

### Patch Changes

- [#169345](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169345)
  [`6fab3e0da9d68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fab3e0da9d68) -
  Added API to disable checks for size and position of SSR placeholders

## 3.13.21

### Patch Changes

- [#169263](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169263)
  [`42bff795e359c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42bff795e359c) -
  Add vc to interactions

## 3.13.20

### Patch Changes

- [#169139](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169139)
  [`b4d6e4e5e7a39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4d6e4e5e7a39) -
  AFO-4009 simplify UFO timeout to be 60s uniformly (behind fg)

## 3.13.19

### Patch Changes

- [#166738](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166738)
  [`0a681029d17a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a681029d17a9) -
  AFO-3998 TTVC ignore RLL hydration

## 3.13.18

### Patch Changes

- [#167243](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167243)
  [`63819af8c6eca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63819af8c6eca) -
  emit TTVC debug data from UFO

## 3.13.17

### Patch Changes

- [#160542](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160542)
  [`eadf6fec0762d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eadf6fec0762d) -
  Added extension to VC v3 to include SSR

## 3.13.16

### Patch Changes

- [#164300](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164300)
  [`cd25a7f650fa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd25a7f650fa4) -
  AFO-3919 cleanup platform_ufo_hold_cross_interaction

## 3.13.15

### Patch Changes

- [#164015](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164015)
  [`80c4ba68b4085`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80c4ba68b4085) -
  AFO-3362 cleanup platform_ufo_ttvc_v3_devtool fg
- [#164070](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164070)
  [`a5066408a954b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5066408a954b) -
  AFO-3913 clean up platform_ufo_v3_add_start_entry

## 3.13.14

### Patch Changes

- [#163414](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163414)
  [`7d52256cb4dbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d52256cb4dbd) -
  AFO-3910 ufo:vc:rev to have ratios
- [#164039](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164039)
  [`94c4e7a609b45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94c4e7a609b45) -
  AFO-3905 clean up fg platform_ufo_ignore_non_vis_attributes

## 3.13.13

### Patch Changes

- [#162094](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/162094)
  [`c755719e1423d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c755719e1423d) -
  FG cleanup - platform_ufo_add_vc_abort_reason_by_revisions

## 3.13.12

### Patch Changes

- [#161803](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161803)
  [`71ce852a73a06`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71ce852a73a06) -
  AFO-3919 make DefaultInteractionID global singleton

## 3.13.11

### Patch Changes

- [#161290](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161290)
  [`26388d9d5e089`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26388d9d5e089) -
  AFO-3919 fix pre-existing UFOLoadHold not registering to new interaction

## 3.13.10

### Patch Changes

- [#160800](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160800)
  [`3763aa7aadc8c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3763aa7aadc8c) -
  AFO-3913 fix transitio VC v3 not reaching 100 in VC Chart

## 3.13.9

### Patch Changes

- [#161064](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161064)
  [`26461e98f0825`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26461e98f0825) -
  Fix enabling marking page-layour as a SSR placeholder
- [#161052](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161052)
  [`a16bd256e0ae6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16bd256e0ae6) -
  Clean up fg platform_ufo_use_offscreen_canvas

## 3.13.8

### Patch Changes

- [#160478](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160478)
  [`e79a796bb3b5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e79a796bb3b5a) -
  Add id to ttvc v3 attribute ignore list

## 3.13.7

### Patch Changes

- [#160483](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160483)
  [`b814d89d571f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b814d89d571f0) -
  Extending VC to report how much SSR contributes to VC

## 3.13.6

### Patch Changes

- [#160721](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160721)
  [`5116c586702ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5116c586702ba) -
  FG cleanup - platform_ufo_post_interaction_use_vc_rev

## 3.13.5

### Patch Changes

- [#160658](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160658)
  [`de856e19257ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de856e19257ac) -
  AFO-3905 exclude data-auto-scrollable from ttvc v3

## 3.13.4

### Patch Changes

- [#159955](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159955)
  [`1d25081acf6c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d25081acf6c5) -
  ignore non visual attribute changes
- [#159937](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159937)
  [`d0801dd8e4ef8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0801dd8e4ef8) -
  pass interactionID correctly

## 3.13.3

### Patch Changes

- [#159817](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159817)
  [`b0c2c870bc291`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0c2c870bc291) -
  [HOT-117391] Ignore mutations from data-aui-version

## 3.13.2

### Patch Changes

- [#159297](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159297)
  [`9669e0bb8bda1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9669e0bb8bda1) -
  Make VCObserverNew (TTVC v3) listens to abort events from ssr mark

## 3.13.1

### Patch Changes

- [#156888](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156888)
  [`42a74b76ffd2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42a74b76ffd2b) -
  FG cleanup - platform_ufo_vc_enable_revisions_by_experience

## 3.13.0

### Minor Changes

- [#156673](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156673)
  [`27ecf5244d858`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27ecf5244d858) -
  Added API to account for page layout in VC calculation

## 3.12.5

### Patch Changes

- [#156815](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156815)
  [`a6856b45ef58f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6856b45ef58f) -
  make ttvc v3 more debugable

## 3.12.4

### Patch Changes

- [#156458](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156458)
  [`98659a9117f77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98659a9117f77) -
  FG cleanup - platform_ufo_post_interaction_use_vc_rev

## 3.12.3

### Patch Changes

- [#155959](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155959)
  [`eeaa8485061ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eeaa8485061ce) -
  Add further error handling to CPU monitoring logic

## 3.12.2

### Patch Changes

- [#152526](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152526)
  [`418c1f18e4a6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/418c1f18e4a6e) -
  FG cleanup for platform_ufo_set_event_failed_status_in_client and
  platform_ufo_ignore_bm3_tti_event_status

## 3.12.1

### Patch Changes

- [#155148](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155148)
  [`ae195d27027a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae195d27027a7) -
  [HOT-117381] Remove circular dependency on HTMLElement by using an array of WeakRef

## 3.12.0

### Minor Changes

- [#155304](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155304)
  [`8208673d5be30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8208673d5be30) -
  add CPU usage metrics as part of UFO payload

## 3.11.2

### Patch Changes

- [#153697](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153697)
  [`e513d2cda4042`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e513d2cda4042) -
  AFO-3823 improve VCObserver stop() performance

## 3.11.1

### Patch Changes

- [#154164](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154164)
  [`59249901f5291`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59249901f5291) -
  align logic for UFO events and watchdog event

## 3.11.0

### Minor Changes

- [#152178](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152178)
  [`b61bda55f25b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b61bda55f25b4) -
  Enable TTVC revision logic by experience

## 3.10.4

### Patch Changes

- [#152686](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152686)
  [`d4b943e998cff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4b943e998cff) -
  AFO-3823 improve VCObserverNew perf overhead

## 3.10.3

### Patch Changes

- [#148578](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148578)
  [`d0ee548642b3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0ee548642b3e) -
  Use `ufo:vc:rev` for late mutations post interaction log

## 3.10.2

### Patch Changes

- [#151997](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/151997)
  [`d8723519dfff4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8723519dfff4) -
  Fix memory leak on TTVC v3

## 3.10.1

### Patch Changes

- [#150909](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150909)
  [`3fca421422bb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3fca421422bb6) -
  FF cleanup - platform_ufo_vc_observer_new
- [#150909](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150909)
  [`568e2ae966df9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/568e2ae966df9) -
  FF cleanup - platform_ufo_vc_observer_new

## 3.10.0

### Minor Changes

- [#150556](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150556)
  [`b6a8637092517`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6a8637092517) -
  Add VC abort reason per TTVC revision

## 3.9.5

### Patch Changes

- [#149485](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149485)
  [`e496da2bdb127`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e496da2bdb127) -
  AFO-3615 cleanup fg platform_ufo_log_attr_mutation_values

## 3.9.4

### Patch Changes

- [#148802](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148802)
  [`47aa048599ddc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47aa048599ddc) -
  FF cleanup - ufo_capture_stylesheet_metrics

## 3.9.3

### Patch Changes

- [#149225](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149225)
  [`212d1bc6cd2a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/212d1bc6cd2a7) -
  set the FAILED status client side, and ignore BM3 TTI event status
- [#148864](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148864)
  [`93b2b5271da55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93b2b5271da55) -
  FF cleanup: platform_ufo_custom_data_structured_clone

## 3.9.2

### Patch Changes

- [#149337](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149337)
  [`cf5be62e3c4a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf5be62e3c4a3) -
  clean up fg platform_ufo_vc_ttai_on_paint
- [#148259](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148259)
  [`5504072998c27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5504072998c27) -
  Fixed a performance regression in SPA transitions when feature gate
  'platform_ufo_no_vc_on_aborted' is enabled. The issue was caused by not properly stopping the VC
  observer when returning early for aborted/invisible interactions, which led to background observer
  processes interfering with subsequent interactions. The fix ensures proper cleanup of the VC
  observer in all code paths.

## 3.9.1

### Patch Changes

- [#147978](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147978)
  [`af8b516786ee8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af8b516786ee8) -
  FF cleanup ufo-calc-speed-index

## 3.9.0

### Minor Changes

- [#147017](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147017)
  [`cd0798d2a9a3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd0798d2a9a3d) -
  Enable VC revisions by UFO config

## 3.8.0

### Minor Changes

- [#146843](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146843)
  [`34bd7506b5f71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34bd7506b5f71) -
  remove editor LNV handling, since we already have TTVC v3

## 3.7.0

### Minor Changes

- [#144155](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144155)
  [`328fc686d8e34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/328fc686d8e34) -
  Added inp and input delay to React UFO press interactions

## 3.6.7

### Patch Changes

- [#146024](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146024)
  [`f796438651e2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f796438651e2d) -
  copy UFO custom data via structuredClone, instead of passing the object directly

## 3.6.6

### Patch Changes

- [#144081](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144081)
  [`ef2a781b069a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef2a781b069a3) -
  FF cleanup - ufo_support_other_resource_type_js

## 3.6.5

### Patch Changes

- [#145191](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145191)
  [`cd21ebedb9a08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd21ebedb9a08) -
  Internal change to move towards Compiled CSS-in-JS styling.

## 3.6.4

### Patch Changes

- [#144654](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144654)
  [`f01bae7a69fc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f01bae7a69fc9) -
  remove withProfiling wrappers for intersection observer callbacks

## 3.6.3

### Patch Changes

- [#141647](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141647)
  [`66f1d049bd2ea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66f1d049bd2ea) -
  cleanup ff platform_ufo_vc_fix_ignore_image_mutation
- [#143633](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143633)
  [`16db0c6d6329c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/16db0c6d6329c) -
  FF cleanup - enable-react-ufo-payload-segment-compressed

## 3.6.2

### Patch Changes

- [#143078](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143078)
  [`194c184c53045`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/194c184c53045) -
  FF cleanup - platform-ufo-add-segment-use-effect and ufo_chr_config

## 3.6.1

### Patch Changes

- [#142398](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142398)
  [`0f2c78fab5f90`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f2c78fab5f90) -
  FF cleanup - platform_editor_ed-25937_ignore_mutations_for_ttvc
- [#142273](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142273)
  [`21456ac374d24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21456ac374d24) -
  AFO-3610 cleanup ff platform_ufo_vc_ignore_same_value_mutation

## 3.6.0

### Minor Changes

- [#142786](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142786)
  [`056a68c075470`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/056a68c075470) -
  Added check before applying filter to postInteractionFinshVCUpdates

## 3.5.3

### Patch Changes

- [#141178](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141178)
  [`c85827a02e305`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c85827a02e305) -
  clean up fg platform_ufo_vc_filter_ignored_items

## 3.5.2

### Patch Changes

- [#140777](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140777)
  [`8fa57c7e71b24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8fa57c7e71b24) -
  Filtering out assets with NaN values reported as file size

## 3.5.1

### Patch Changes

- [#140795](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140795)
  [`e1887df1f2005`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1887df1f2005) -
  FF cleanup - platform_ufo_ssr_placeholder_round_rect_size_check
- [#141104](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141104)
  [`186bbb54cfa80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/186bbb54cfa80) -
  ff clean up
- [#141125](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141125)
  [`489dcb094d563`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/489dcb094d563) -
  FF cleanup - platform_ufo_fix_vc_observer_rounding_error

## 3.5.0

### Minor Changes

- [#137917](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137917)
  [`fc0581899e9ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc0581899e9ff) -
  add self profiling to internal functions

## 3.4.14

### Patch Changes

- [#136647](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/136647)
  [`9d50aee5de4c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d50aee5de4c6) -
  Fix bug on ufo:vc:dom that would include element selector that is ignored

## 3.4.13

### Patch Changes

- [#136326](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/136326)
  [`df5ce1960f52f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df5ce1960f52f) -
  add null check for vc90 result

## 3.4.12

### Patch Changes

- [#134926](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134926)
  [`707705f102735`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/707705f102735) -
  clean up platform_ufo_fix_v2_reported_vc90 FG

## 3.4.11

### Patch Changes

- [#134206](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134206)
  [`073d4d11dd3d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/073d4d11dd3d6) -
  add FG to disable TTVC v1 calculations

## 3.4.10

### Patch Changes

- [#134112](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134112)
  [`b993bf17b9c1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b993bf17b9c1b) -
  Ignore same value attribute mutation

## 3.4.9

### Patch Changes

- [#134300](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134300)
  [`5fb9bf529d095`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5fb9bf529d095) -
  SSR placeholder rectangle size comparison to ignore decimal places

## 3.4.8

### Patch Changes

- [#133350](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133350)
  [`9873ae0c37080`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9873ae0c37080) -
  clean up LCP featrue flags

## 3.4.7

### Patch Changes

- [#132798](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132798)
  [`b337a06491cd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b337a06491cd8) -
  fix page visibility check on VC observer

## 3.4.6

### Patch Changes

- [#131564](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131564)
  [`e4cc2be4d7e50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4cc2be4d7e50) -
  Fix get element name to use data vc by default unless specifically disabled

## 3.4.5

### Patch Changes

- [#130268](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130268)
  [`597d9e0c5582d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/597d9e0c5582d) -
  use requestIdleCallback for payload creation if its available

## 3.4.4

### Patch Changes

- [#127813](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127813)
  [`8b9582e990f11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b9582e990f11) -
  Adding additional check to ensure that process variable is defined

## 3.4.3

### Patch Changes

- [#127288](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127288)
  [`ee26211b6cd7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee26211b6cd7a) -
  Optimisation for VC v3

## 3.4.2

### Patch Changes

- [#126657](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/126657)
  [`801d3cfb7f8d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/801d3cfb7f8d0) -
  Added LCP to page load events

## 3.4.1

### Patch Changes

- [#124988](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124988)
  [`fa5bc92ae734d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa5bc92ae734d) -
  Deduplicate nth-child(n) selectors produced by TTVC v3 debug info

## 3.4.0

### Minor Changes

- [#124334](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124334)
  [`419c4451a0c0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/419c4451a0c0f) -
  Updated assets config to include different types of requests

## 3.3.3

### Patch Changes

- [#123538](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123538)
  [`2dd75c16ca0c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2dd75c16ca0c4) -
  fix handling of potentially invalid selectors in TTVC v3

## 3.3.2

### Patch Changes

- [#122448](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122448)
  [`e3c0eec530ab2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3c0eec530ab2) -
  do not produce VC info on failed, aborted, or non active tab events

## 3.3.1

### Patch Changes

- [#122115](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122115)
  [`b39ca387a9eb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b39ca387a9eb6) -
  Remove VC multiheatmap FG

## 3.3.0

### Minor Changes

- [#120083](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120083)
  [`25a022df71ba2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25a022df71ba2) -
  add UFO devtools chrome extension api for more events

## 3.2.0

### Minor Changes

- [#121664](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121664)
  [`20d171c15fa73`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20d171c15fa73) -
  Adding foundations for TTVC v3

## 3.1.4

### Patch Changes

- [#121016](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121016)
  [`1e57491bd2e34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e57491bd2e34) -
  Allowing 'other' type of requests with .js to have information of cache calculated

## 3.1.3

### Patch Changes

- [#120623](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120623)
  [`c225bc1a5daf7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c225bc1a5daf7) -
  fix ufo labelstack formatting by version

## 3.1.2

### Patch Changes

- [#119178](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119178)
  [`f0b97fc480d38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0b97fc480d38) -
  dedupe DOM element selectors within VC debug data
- [#119697](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119697)
  [`62268803ec9e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62268803ec9e6) -
  refactor logic to get react ufo version

## 3.1.1

### Patch Changes

- [#119087](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119087)
  [`24baefc255cbc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24baefc255cbc) -
  Rename revision name

## 3.1.0

### Minor Changes

- [#118212](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118212)
  [`7a1ec3e0fb496`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a1ec3e0fb496) -
  Updating logic to track resource timings to include 'other' type which includes '.js'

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

- [#117324](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117324)
  [`921179f5ee66d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/921179f5ee66d) -
  Remove FG from CHR API
- Updated dependencies

## 2.16.1

### Patch Changes

- [#116098](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116098)
  [`9650ffb0c42b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9650ffb0c42b2) -
  Revert: [AFO-3379] Make the DefaultInteractionID trully global across multiple bundles

  # Impact

  No impact since the flag was never rolled out

## 2.16.0

### Minor Changes

- [#109616](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109616)
  [`5feb3a695a6d9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5feb3a695a6d9) -
  Add Assets API to rUFO

## 2.15.0

### Minor Changes

- [#115462](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115462)
  [`17a3ace9d5f67`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/17a3ace9d5f67) -
  Moved addSegment to useEffect to prevent it added multiple times when running on concurrent mode

### Patch Changes

- Updated dependencies

## 2.14.3

### Patch Changes

- [#112416](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112416)
  [`7bc761ae449f4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7bc761ae449f4) -
  VC ratio calculation precision fix

## 2.14.2

### Patch Changes

- Updated dependencies

## 2.14.1

### Patch Changes

- [#109596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109596)
  [`496dea881c42e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/496dea881c42e) -
  [AFO-3379] Make the DefaultInteractionID trully global across multiple bundles

## 2.14.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 2.13.0

### Minor Changes

- [#106329](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106329)
  [`251d8f2b8d4a9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d8f2b8d4a9) -
  Added ufo:vc:next:dom field to payload

## 2.12.2

### Patch Changes

- [#106016](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106016)
  [`67c5f043b34d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/67c5f043b34d8) -
  mark VCNext metrics on perf timeline

## 2.12.1

### Patch Changes

- [#105652](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105652)
  [`6b7f41a93ff25`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b7f41a93ff25) -
  add ufo:vc:next:entries to payload

## 2.12.0

### Minor Changes

- [#99207](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99207)
  [`59963df2ae2f3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/59963df2ae2f3) -
  Experimental UFO holds

### Patch Changes

- Updated dependencies

## 2.11.0

### Minor Changes

- [#103452](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103452)
  [`4bd40c1e5fb42`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4bd40c1e5fb42) -
  Replaced feature gate for editor lazy node view with config option

## 2.10.0

### Minor Changes

- [#103488](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103488)
  [`1081d09eb1d4b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1081d09eb1d4b) -
  Add API to support SSR whitelist for NIN

## 2.9.0

### Minor Changes

- [#101686](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101686)
  [`e26a94f833e02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e26a94f833e02) -
  Add fallback error handling for check element visibility VC calculation logic

## 2.8.2

### Patch Changes

- [#101605](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101605)
  [`26580d858329c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/26580d858329c) -
  Adjust logic on when to apply getBoundingClientRect check for target rect - handle dummy rect

## 2.8.1

### Patch Changes

- [#98925](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98925)
  [`4c9eae0d55227`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c9eae0d55227) -
  Adjust logic on when to apply getBoundingClientRect check for target rect

## 2.8.0

### Minor Changes

- [#182829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/182829)
  [`38eb19b4da809`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/38eb19b4da809) -
  Revert Experimental UFO holds

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [#179617](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179617)
  [`755cc79765ae8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/755cc79765ae8) -
  Added API to support SSR whitelist

## 2.6.0

### Minor Changes

- [#180750](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/180750)
  [`a876090daed20`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a876090daed20) -
  Experimental UFO holds the third iteration

### Patch Changes

- Updated dependencies

## 2.5.3

### Patch Changes

- [#179859](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179859)
  [`3685feff446c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3685feff446c1) -
  Use getBoundingClientRect instead of value from intersectionObserver for the purpose of checking
  layout shift for SSR placeholders.

## 2.5.2

### Patch Changes

- [#179378](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179378)
  [`0c54148687bda`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c54148687bda) -
  move filtering of components log to allow for ufo:vc:next observation

## 2.5.1

### Patch Changes

- [#172505](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172505)
  [`e43cba2a879aa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e43cba2a879aa) -
  Remove explicit jest extension with .toBeAccessible matcher

## 2.5.0

### Minor Changes

- [#176642](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176642)
  [`66ae71c3d1e72`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/66ae71c3d1e72) -
  Revert "AFO-3080: NO-ISSUE Experimental UFO holds and TTAI - 2nd iteration"

### Patch Changes

- [#174793](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174793)
  [`abbfbb3b49665`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/abbfbb3b49665) -
  remove VC observations after TTAI
- Updated dependencies

## 2.4.7

### Patch Changes

- [#175818](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175818)
  [`1401a5646d271`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1401a5646d271) -
  Add experimentalTTAI and experimentalVC90 to custom.post-interaction-log
- [#173211](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/173211)
  [`202bc8df0c75a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/202bc8df0c75a) -
  Experimental UFO holds, VC90 and TTAI metrics
- [#175826](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175826)
  [`b5c5bf59d1cff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b5c5bf59d1cff) -
  add rate limiting to experimental interaction metrics

## 2.4.6

### Patch Changes

- [#174829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174829)
  [`381735c03773b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/381735c03773b) -
  add ufo: prefix to error count and stylesheet count metrics
- [#174760](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174760)
  [`0c5bbf0079bee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c5bbf0079bee) -
  Remove display style attribute mutation check

## 2.4.5

### Patch Changes

- [#172240](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172240)
  [`db973dafd5ae2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db973dafd5ae2) -
  correctly feature flag and optimise buildSegmentTree function
- [#172231](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172231)
  [`de6f706c54af6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de6f706c54af6) -
  [ED-25937] Skip TTVC calculation from changes that comes from the Editor container

## 2.4.4

### Patch Changes

- [`a03da52505965`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a03da52505965) -
  Remove the flag from test files as well as its not present on LD or Statsig

## 2.4.3

### Patch Changes

- [#171491](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171491)
  [`85cd3e428869a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85cd3e428869a) -
  observe attributes VC90 impact via ufo:vc:next

## 2.4.2

### Patch Changes

- [#171586](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171586)
  [`abec7f72a0d71`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/abec7f72a0d71) -
  add experimental as a noop prop to UFO hold

## 2.4.1

### Patch Changes

- [#170689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170689)
  [`960d36f94739d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/960d36f94739d) -
  [React UFO] Fix sessionStorage no access error

## 2.4.0

### Minor Changes

- [#169410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169410)
  [`70969d8e13353`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/70969d8e13353) -
  Optimising React UFO payload size by referncing segments tree

## 2.3.3

### Patch Changes

- [#169231](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169231)
  [`bf7c1455e4d57`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bf7c1455e4d57) -
  allow for custom VC abort reasons

## 2.3.2

### Patch Changes

- [#167556](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167556)
  [`63da6ebbd7549`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/63da6ebbd7549) -
  add try catch to sessionStorage access within ufo init script

## 2.3.1

### Patch Changes

- [#166517](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166517)
  [`c50bc0f9a3564`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c50bc0f9a3564) -
  Add VC calculations for without invisible elements

## 2.3.0

### Minor Changes

- [#164782](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164782)
  [`1be7ad59ff332`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1be7ad59ff332) -
  fixing ssr attribute in vc observer config

## 2.2.3

### Patch Changes

- [#163513](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163513)
  [`740148acc161b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/740148acc161b) -
  add feature flag override support for Criterion

## 2.2.2

### Patch Changes

- [#160261](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160261)
  [`f147e45fb1a5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f147e45fb1a5a) -
  Extends VC90 detector to include editor lazy node view accomodations

## 2.2.1

### Patch Changes

- [#162445](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162445)
  [`19a11c825b2fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19a11c825b2fe) -
  enable additional performance marks in performance tab

## 2.2.0

### Minor Changes

- [#160594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160594)
  [`4a91df26ce837`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4a91df26ce837) -
  Capture Style display changes

## 2.1.0

### Minor Changes

- [#160884](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160884)
  [`52e16a1e398bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52e16a1e398bf) -
  Exposing VC Media Wrapper Props object

### Patch Changes

- [#160884](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160884)
  [`52e16a1e398bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52e16a1e398bf) -
  Renamed entry point for VC Media export

## 2.0.9

### Patch Changes

- [#154926](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154926)
  [`33fd71f8d4196`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/33fd71f8d4196) -
  Reporting VC with HTML attributes updates as separate field

## 2.0.8

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`b682bf3a24cd4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b682bf3a24cd4) -
  Remove include_node_counts_in_ttvc_metric and no_ssr_placeholder_check_when_not_intersecting

## 2.0.7

### Patch Changes

- [#155785](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155785)
  [`0c6d7f8285d34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c6d7f8285d34) -
  moved atlaskit ufo-interaction-ignore to atlaskit/react-ufo

## 2.0.6

### Patch Changes

- [#157418](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157418)
  [`e6939ccf435a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e6939ccf435a3) -
  Add payload size as part of UFO payload

## 2.0.5

### Patch Changes

- [#158480](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158480)
  [`fcbd1c4e6293b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fcbd1c4e6293b) -
  Sending `custom.post-interaction-log` event for certain Perf Push experiences

## 2.0.4

### Patch Changes

- [#157826](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157826)
  [`cd0465f950cb6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cd0465f950cb6) -
  Added count of network calls

## 2.0.3

### Patch Changes

- [#157758](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157758)
  [`0a582096048e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0a582096048e6) -
  add vc clean field to post interaction log

## 2.0.2

### Patch Changes

- [#157063](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157063)
  [`e710d292f8921`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e710d292f8921) -
  manually track mount phase in UFO segments

## 2.0.1

### Patch Changes

- [#156904](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156904)
  [`285da5f8a4b0b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/285da5f8a4b0b) -
  use weakref for VC observer debug elements

## 2.0.0

### Major Changes

- [#156392](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156392)
  [`c4b79c6ef2fe1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c4b79c6ef2fe1) -
  previous update should've been a major version, this update is a patch however for fixing late
  mutation logic

### Minor Changes

- [#156171](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156171)
  [`cac81bd740336`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cac81bd740336) -
  Re-exporting atlaskit/react-ufo within atlassian/react-ufo

### Patch Changes

- [#156442](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156442)
  [`e74a468fad66a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e74a468fad66a) -
  add switch for compact payload
- [#156476](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156476)
  [`c06bb2cd9e5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c06bb2cd9e5d1) -
  make time window for late mutations and rerenders to be configurable

## 1.1.0

### Minor Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`e5a96535fa143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e5a96535fa143) -
  addCustomSpans accepts optional custom LabelStak object

## 1.0.1

### Patch Changes

- [#151377](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151377)
  [`3c4d80ac5a938`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3c4d80ac5a938) -
  use @atlaskit/react-ufo custom spans within @atlassian/react-ufo create payload

## 1.0.0

### Major Changes

- [#150292](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150292)
  [`98a2d26a620c5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/98a2d26a620c5) -
  new package for parts of react ufo that need to be atlaskit scoped

## 1.3.2

### Patch Changes

- [#141583](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141583)
  [`2573c7152094d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2573c7152094d) -
  Package.json dependecies update

## 1.3.1

### Patch Changes

- [#134143](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134143)
  [`d39c874b29fbb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d39c874b29fbb) -
  Support team reassigning and clearing out unused packages in

## 1.3.0

### Minor Changes

- [#133335](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133335)
  [`45749cd6f091e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/45749cd6f091e) -
  Rexporting separate packages to the consolidated one

## 1.2.0

### Minor Changes

- [#127511](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127511)
  [`db30e29344013`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db30e29344013) -
  Widening range of `react` and `react-dom` peer dependencies from `^16.8.0 || ^17.0.0 || ~18.2.0`
  to the wider range of ``^16.8.0 || ^17.0.0 || ^18.0.0` (where applicable).

  This change has been done to enable usage of `react@18.3` as well as to have a consistent peer
  dependency range for `react` and `react-dom` for `/platform` packages.

## 1.1.2

### Patch Changes

- [#120008](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120008)
  [`044c4997c2aaf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/044c4997c2aaf) -
  Upgrading react version to 18

## 1.1.1

### Patch Changes

- [#101141](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101141)
  [`3af71d3c80fd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3af71d3c80fd) -
  add afm-jira tsconfig for jira consumption

## 1.1.0

### Minor Changes

- [#88895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88895)
  [`a48b908e2bf6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a48b908e2bf6) -
  Add integration of React UFO to not hold react-ufo measurement when media is not in viewport
