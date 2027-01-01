# @atlaskit/rovo-agent-components

## 11.1.0

### Minor Changes

- [`a7644d7271b78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7644d7271b78) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 11.0.0

### Major Changes

- [`bb06d64efde22`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb06d64efde22) -
  Publish these AI and Studio packages with the public Meta-main Relay dependencies already declared
  by their AFM source manifests. Consumers upgrading from the previous packages must align their
  `react-relay` and `relay-runtime` dependencies with `0.0.0-main-0d365fde`; the earlier published
  versions declared Relay `^20.1.1` and are not compatible with that new dependency contract.

### Patch Changes

- Updated dependencies

## 10.27.2

### Patch Changes

- Updated dependencies

## 10.27.1

### Patch Changes

- [`85f5f56ec5d2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85f5f56ec5d2d) -
  Recognize Platform feature gate and experiment subpath imports in lint checks, and migrate
  getBooleanFF subpath imports to the fg subpath when applying the prefer-fg autofix. Reuse existing
  fg imports when migrating getBooleanFF to avoid duplicate bindings.

  Evaluate enable-ssr-for-hubs when the home route path is read instead of during module
  initialization.

  Add inline suppressions for existing feature-gate lint violations exposed by subpath import
  recognition. Runtime behavior is unchanged by the suppressions.

  Exclude test files and test-only packages from feature-gate usage lint checks.

  Build Quick Find recent-activity queries and read default user-preference gates at runtime instead
  of module initialization. Guard missing module scopes in the prefer-fg autofix.

- Updated dependencies

## 10.27.0

### Minor Changes

- [`26f1414d76115`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26f1414d76115) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.26.1

### Patch Changes

- Updated dependencies

## 10.26.0

### Minor Changes

- [`c9b2442b79608`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9b2442b79608) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.25.1

### Patch Changes

- [`9a3970a2fdc7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a3970a2fdc7f) -
  Simplify nested conditionals in agent runtime while preserving behavior.

## 10.25.0

### Minor Changes

- [`c414092bf1046`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c414092bf1046) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.24.4

### Patch Changes

- Updated dependencies

## 10.24.3

### Patch Changes

- [`d0525ade51bef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0525ade51bef) -
  Remove the unreleased Cursor generated avatar; hosts pass their own artwork to the coding loop
  agent picker instead.
- Updated dependencies

## 10.24.2

### Patch Changes

- [`2cea8aad497b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2cea8aad497b9) -
  Remove rovo_agent_versioning_enabled from Duplicate actions and open the draft returned by the
  agent mutation.

## 10.24.1

### Patch Changes

- [`3c10a05eec928`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c10a05eec928) -
  Enable noUncheckedIndexedAccess for the second category 8 recovery group.

## 10.24.0

### Minor Changes

- [`ac05bf12be6ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac05bf12be6ba) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.23.4

### Patch Changes

- Updated dependencies

## 10.23.3

### Patch Changes

- Updated dependencies

## 10.23.2

### Patch Changes

- [`100ee2a2a2331`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/100ee2a2a2331) -
  Make the AgentProfileInfo catalogue example interactive
- Updated dependencies

## 10.23.1

### Patch Changes

- [`753a143f5402d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/753a143f5402d) -
  VOICE-643: Restore optical centering offset from Figma 134603:723 on refreshed Jira Delivery Agent
  avatar SVG.
- Updated dependencies

## 10.23.0

### Minor Changes

- [`66d1045d9a9d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66d1045d9a9d6) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.22.3

### Patch Changes

- [`c10f9bce895ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c10f9bce895ed) -
  Avatar images are no longer natively draggable, behind `platform-dst-avatar-image-not-draggable`.
- Updated dependencies

## 10.22.2

### Patch Changes

- Updated dependencies

## 10.22.1

### Patch Changes

- Updated dependencies

## 10.22.0

### Minor Changes

- [`0335f23d3d92e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0335f23d3d92e) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.21.0

### Minor Changes

- [`6b8327d65bfc5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b8327d65bfc5) -
  Behind the `rovo_agent_analytics_trace_id` gate (only while
  `agent-create-anywhere-instrumentation` is also on), pass the mutation's `traceId` to `rovoAgent`
  analytics events fired after trigger, verify, star and delete mutations.

### Patch Changes

- Updated dependencies

## 10.20.3

### Patch Changes

- Updated dependencies

## 10.20.2

### Patch Changes

- Updated dependencies

## 10.20.1

### Patch Changes

- [`933c72feac456`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/933c72feac456) -
  Remove the shipped platform_editor_agent_mentions_drop_one_fixes feature gate and retain the
  enabled behavior.
- Updated dependencies

## 10.20.0

### Minor Changes

- [`64901fc771006`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64901fc771006) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 10.19.10

### Patch Changes

- Updated dependencies

## 10.19.9

### Patch Changes

- Updated dependencies

## 10.19.8

### Patch Changes

- Updated dependencies

## 10.19.7

### Patch Changes

- Updated dependencies

## 10.19.6

### Patch Changes

- Updated dependencies

## 10.19.5

### Patch Changes

- Updated dependencies

## 10.19.4

### Patch Changes

- Updated dependencies

## 10.19.3

### Patch Changes

- Updated dependencies

## 10.19.2

### Patch Changes

- Updated dependencies

## 10.19.1

### Patch Changes

- Updated dependencies

## 10.19.0

### Minor Changes

- [`3c26e8ab888a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c26e8ab888a5) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 10.18.2

### Patch Changes

- Updated dependencies

## 10.18.1

### Patch Changes

- Updated dependencies

## 10.18.0

### Minor Changes

- [`3a1e55eea1971`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a1e55eea1971) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.17.3

### Patch Changes

- Updated dependencies

## 10.17.2

### Patch Changes

- Updated dependencies

## 10.17.1

### Patch Changes

- Updated dependencies

## 10.17.0

### Minor Changes

- [`bbeda055860fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbeda055860fc) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 10.16.10

### Patch Changes

- Updated dependencies

## 10.16.9

### Patch Changes

- Updated dependencies

## 10.16.8

### Patch Changes

- Updated dependencies

## 10.16.7

### Patch Changes

- Updated dependencies

## 10.16.6

### Patch Changes

- Updated dependencies

## 10.16.5

### Patch Changes

- Updated dependencies

## 10.16.4

### Patch Changes

- Updated dependencies

## 10.16.3

### Patch Changes

- Updated dependencies

## 10.16.2

### Patch Changes

- Updated dependencies

## 10.16.1

### Patch Changes

- [`c28aa71e90bd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28aa71e90bd4) -
  Update the package's Rovo Components catalog metadata.
- Updated dependencies

## 10.16.0

### Minor Changes

- [`6fd9450a8b823`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fd9450a8b823) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.15.1

### Patch Changes

- Updated dependencies

## 10.15.0

### Minor Changes

- [`96c23894c75c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96c23894c75c6) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 10.14.0

### Minor Changes

- [`171a703263b38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/171a703263b38) -
  Use @atlaskit/agent-color for AgentBanner palettes behind rovo_agents_studio_use_agent_color,
  retaining legacy generated-avatar artwork and explicit fallbacks.
- [`171a703263b38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/171a703263b38) -
  Add the remaining named avatar aliases to shared agent colours behind
  rovo_agents_studio_use_agent_color. Separate avatar artwork rendering from colour selection and
  use the selected colour for generated avatar backgrounds and artwork. Retain legacy colour
  selection while the gate is off.

### Patch Changes

- [`171a703263b38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/171a703263b38) -
  Preserve the original palette variant for generated artwork without a refreshed SVG behind
  rovo_agents_studio_use_agent_color, while continuing to select agent hues from
  @atlaskit/agent-color.
- Updated dependencies

## 10.13.3

### Patch Changes

- Updated dependencies

## 10.13.2

### Patch Changes

- Updated dependencies

## 10.13.1

### Patch Changes

- Updated dependencies

## 10.13.0

### Minor Changes

- [`659e64114c056`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/659e64114c056) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 10.12.0

### Minor Changes

- [`48245fb0c3c3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48245fb0c3c3f) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.11.4

### Patch Changes

- Updated dependencies

## 10.11.3

### Patch Changes

- Updated dependencies

## 10.11.2

### Patch Changes

- Updated dependencies

## 10.11.1

### Patch Changes

- Updated dependencies

## 10.11.0

### Minor Changes

- [`3c84080fb9ecb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c84080fb9ecb) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.10.1

### Patch Changes

- Updated dependencies

## 10.10.0

### Minor Changes

- [`d1e8de34b8761`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1e8de34b8761) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.9.5

### Patch Changes

- Updated dependencies

## 10.9.4

### Patch Changes

- [`080910a39cbbe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/080910a39cbbe) -
  Clean up feature gate `platform_editor_agent_card_fixes`

## 10.9.3

### Patch Changes

- [`60a0fe732eef9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60a0fe732eef9) -
  Render the Codex SVG for `codex_for_jira_agent` through the OOTB avatar mapping.
- Updated dependencies

## 10.9.2

### Patch Changes

- Updated dependencies

## 10.9.1

### Patch Changes

- Updated dependencies

## 10.9.0

### Minor Changes

- [`1954f32b741a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1954f32b741a9) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 10.8.1

### Patch Changes

- [`03f077bd839b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03f077bd839b2) -
  Remove the fully rolled-out Request Resolver rename feature gate and legacy Rovo Service avatar.
- [`e0fb460e4c662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0fb460e4c662) -
  Use named dropdown menu component imports from their dedicated export paths.
- Updated dependencies

## 10.8.0

### Minor Changes

- [`c13009baa40e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13009baa40e1) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.7.2

### Patch Changes

- Updated dependencies

## 10.7.1

### Patch Changes

- Updated dependencies

## 10.7.0

### Minor Changes

- [`7bba79cfe9d42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bba79cfe9d42) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.6.4

### Patch Changes

- Updated dependencies

## 10.6.3

### Patch Changes

- Updated dependencies

## 10.6.2

### Patch Changes

- Updated dependencies

## 10.6.1

### Patch Changes

- Updated dependencies

## 10.6.0

### Minor Changes

- [`a14ada4ddf365`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a14ada4ddf365) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.5.1

### Patch Changes

- [`68149f04b293a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68149f04b293a) -
  Remove jira_ai_force_rovo_dev_avatar and the retired demo-agent avatar override, retaining normal
  avatar selection.
- Updated dependencies

## 10.5.0

### Minor Changes

- [`b742aadf7b807`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b742aadf7b807) -
  Adopt the major `@atlaskit/tmp-editor-statsig` release that removes
  `confluence_3p_in_cwr_ghost_icons`, preserving each consumer's public API.

  In `@atlassian/conversation-assistant-chat-prompt-input`, make the shipped ghost icon eligibility
  and `confluence_3p_in_cwr_ghost_icons_v2` behavior permanent. Preserve target-app scope, consent,
  dismissal, profile readiness, and the separate Sources styling gate. Skip ghost icon absence
  analytics on unsupported target apps. Remove obsolete rollout setup from the retained behavior
  tests.

### Patch Changes

- Updated dependencies

## 10.4.1

### Patch Changes

- [`f61b45e92d642`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f61b45e92d642) -
  Remove retired Daily Brief agent avatar and palette overrides.

## 10.4.0

### Minor Changes

- [`734e1a05d7df0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/734e1a05d7df0) -
  Adopt the major `@atlaskit/tmp-editor-statsig` release that removes
  `confluence_3p_in_cwr_ghost_icons`, preserving each consumer's public API.

  In `@atlassian/conversation-assistant-chat-prompt-input`, make the shipped ghost icon eligibility
  and `confluence_3p_in_cwr_ghost_icons_v2` behavior permanent. Preserve target-app scope, consent,
  dismissal, profile readiness, and the separate Sources styling gate. Skip ghost icon absence
  analytics on unsupported target apps. Remove obsolete rollout setup from the retained behavior
  tests.

### Patch Changes

- Updated dependencies

## 10.3.6

### Patch Changes

- Updated dependencies

## 10.3.5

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

- [`0c72a135e4e4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c72a135e4e4a) -
  Remove agent_studio_can_duplicate_permission and always enforce agent duplication permissions.

## 10.3.0

### Minor Changes

- [`d3aee689635b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3aee689635b3) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 10.2.0

### Minor Changes

- [`525642c1c9a98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/525642c1c9a98) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 10.1.1

### Patch Changes

- Updated dependencies

## 10.1.0

### Minor Changes

- [`67dea40f2346d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67dea40f2346d) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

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

- [`daad5d62bf7cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/daad5d62bf7cb) -
  Move `ResolvedAgentAvatar` into the Editor-owned shared AI package without changing its behavior.
  Replace imports from `@atlaskit/rovo-agent-components/ui/agent-avatar/ResolvedAgentAvatar` with
  `@atlassian/editor-ai-common/ResolvedAgentAvatar`.

### Patch Changes

- Updated dependencies

## 9.9.23

### Patch Changes

- Updated dependencies

## 9.9.22

### Patch Changes

- Updated dependencies

## 9.9.21

### Patch Changes

- [`dd109cab6a857`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd109cab6a857) -
  Vertically centre the refreshed Content Reviewer avatar icon behind
  `platform-dst-avatar-updated-geometry`.

## 9.9.20

### Patch Changes

- [`a46dc2d6dcf91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a46dc2d6dcf91) -
  Use `rovo_agent_avatar_refresh_teu26` to control the Amplitude v2 avatar alongside the other
  refreshed agent avatars.
- Updated dependencies

## 9.9.19

### Patch Changes

- Updated dependencies

## 9.9.18

### Patch Changes

- Updated dependencies

## 9.9.17

### Patch Changes

- Updated dependencies

## 9.9.16

### Patch Changes

- Updated dependencies

## 9.9.15

### Patch Changes

- Updated dependencies

## 9.9.14

### Patch Changes

- Updated dependencies

## 9.9.13

### Patch Changes

- [`a4aec426811e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4aec426811e1) -
  Use `rovo_agent_avatar_refresh_teu26` for refreshed Rovo agent artwork and colours, independently
  of the ADS avatar geometry gate.
- Updated dependencies

## 9.9.12

### Patch Changes

- Updated dependencies

## 9.9.11

### Patch Changes

- [`9bcbd6db215c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9bcbd6db215c8) -
  Show the updated Content Reviewer avatar when `platform-dst-avatar-updated-geometry` is enabled.

## 9.9.10

### Patch Changes

- Updated dependencies

## 9.9.9

### Patch Changes

- Updated dependencies

## 9.9.8

### Patch Changes

- Updated dependencies

## 9.9.7

### Patch Changes

- Updated dependencies

## 9.9.6

### Patch Changes

- [`34d6cd041f793`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34d6cd041f793) -
  Cleanup `feature_gate` `platform-dst-motion-uplift-custom-button`. The design system motion uplift
  for custom buttons and `Pressable` primitives is now permanently enabled: the gated motion styles
  are applied unconditionally and the pre-uplift transition styles have been removed.

## 9.9.5

### Patch Changes

- Updated dependencies

## 9.9.4

### Patch Changes

- Updated dependencies

## 9.9.3

### Patch Changes

- Updated dependencies

## 9.9.2

### Patch Changes

- Updated dependencies

## 9.9.1

### Patch Changes

- Updated dependencies

## 9.9.0

### Minor Changes

- [`9daae2321c7d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9daae2321c7d1) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 9.8.1

### Patch Changes

- Updated dependencies

## 9.8.0

### Minor Changes

- [`5c876ba893601`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c876ba893601) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 9.7.1

### Patch Changes

- Updated dependencies

## 9.7.0

### Minor Changes

- [`e62dcf4d8960c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e62dcf4d8960c) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 9.6.3

### Patch Changes

- Updated dependencies

## 9.6.2

### Patch Changes

- Updated dependencies

## 9.6.1

### Patch Changes

- Updated dependencies

## 9.6.0

### Minor Changes

- [`bba093aeda375`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bba093aeda375) -
  Allow ResolvedAgentAvatar consumers to opt into updated hexagon geometry behind
  platform-dst-avatar-updated-geometry.

### Patch Changes

- Updated dependencies

## 9.5.6

### Patch Changes

- Updated dependencies

## 9.5.5

### Patch Changes

- Updated dependencies

## 9.5.4

### Patch Changes

- Updated dependencies

## 9.5.3

### Patch Changes

- [`4eabf4c2cc23e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4eabf4c2cc23e) -
  Add avatar for the Jira Delivery Agent (jira_delivery_agent)
- [`4254737e3f847`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4254737e3f847) -
  Update the Jira Triage Agent and Ops Expert avatar icons to match the latest Team 26 EU brand
  artwork.
- Updated dependencies

## 9.5.2

### Patch Changes

- Updated dependencies

## 9.5.1

### Patch Changes

- Updated dependencies

## 9.5.0

### Minor Changes

- [`f3c48159106b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3c48159106b7) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 9.4.3

### Patch Changes

- Updated dependencies

## 9.4.2

### Patch Changes

- Updated dependencies

## 9.4.1

### Patch Changes

- Updated dependencies

## 9.4.0

### Minor Changes

- [`8b8621693100c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b8621693100c) -
  Add refreshed artwork for mapped OOTB agent avatars and apply the designer's updated palette to
  generated custom avatars behind the platform-dst-avatar-updated-geometry feature gate. Keep legacy
  secondary colors for gate-off avatars.

## 9.3.0

### Minor Changes

- [`2c9bd2393dbec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c9bd2393dbec) -
  Add refreshed generated agent avatars behind the platform-dst-avatar-updated-geometry feature
  gate.
- [`9d5a0324d68cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d5a0324d68cd) -
  Renamed `UNSAFE__useAdsAvatar` prop to `UNSAFE_useAdsAvatar`

### Patch Changes

- [`3f554debe10e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f554debe10e9) -
  Enabled UNSAFE_isUpdatedGeometry for Rovo Agent Avatar
- Updated dependencies

## 9.2.0

### Minor Changes

- [`463f291ca4e20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/463f291ca4e20) -
  Select the Amplitude v2 avatar behind a frontend feature gate for the existing Amplitude agent ID,
  and remove the unused versioned agent ID mappings.
- [`b962a1898979b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b962a1898979b) -
  Add the UNSAFE\_\_useAdsAvatar prop to opt AgentAvatar into using ADS Avatar for its hexagon
  frame, border, and geometry while preserving the existing renderer by default.

### Patch Changes

- [`463f291ca4e20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/463f291ca4e20) -
  Use square, full-bleed Amplitude v2 artwork so avatar components apply their own hexagonal shape
  and border.
- [`b962a1898979b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b962a1898979b) -
  Use supported granular testing-library entry points in AgentAvatar tests.
- [`b962a1898979b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b962a1898979b) -
  Avoid constructing generated AgentAvatar artwork when an image is rendered.

## 9.1.0

### Minor Changes

- [`943f7df0bd6d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/943f7df0bd6d9) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 9.0.3

### Patch Changes

- Updated dependencies

## 9.0.2

### Patch Changes

- [`421075b740424`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/421075b740424) -
  Preserve the original Amplitude avatar for existing consumers and register the separate hexagonal
  v2 avatar as `mcp_amplitude_agent_v2`. Match its avatar, brand, and Studio card cover colors to
  the original Amplitude mappings. Declare the v2 avatar props locally to avoid a relative type
  barrel import.
- Updated dependencies

## 9.0.1

### Patch Changes

- Updated dependencies

## 9.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Minor Changes

- [`00fad91fb24eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00fad91fb24eb) -
  Add gated agent duplication permission support and hide unauthorized duplicate actions.

### Patch Changes

- Updated dependencies

## 8.15.4

### Patch Changes

- Updated dependencies

## 8.15.3

### Patch Changes

- Updated dependencies

## 8.15.2

### Patch Changes

- Updated dependencies

## 8.15.1

### Patch Changes

- Updated dependencies

## 8.15.0

### Minor Changes

- [`31ab94fba61b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31ab94fba61b5) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 8.14.3

### Patch Changes

- [`b724786886a1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b724786886a1f) -
  Cleanup `feature_gate` `rovo_agents_agent_verification`. Agent verification badges, the verified
  agents tab, and the agent verification menu items are now always shown, and the
  `atlassianStudio_userSiteContext` user permissions are always requested.
- [`7e54df1e977d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e54df1e977d7) -
  Opt-in component examples to Workbench

## 8.14.2

### Patch Changes

- Updated dependencies

## 8.14.1

### Patch Changes

- [`2d5e3789793e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d5e3789793e9) -
  Internal changes as part of package refactor.

## 8.14.0

### Minor Changes

- [`4142cf1006553`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4142cf1006553) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

### Patch Changes

- Updated dependencies

## 8.13.1

### Patch Changes

- [`7ab7f5213c65b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ab7f5213c65b) -
  Fixed `ResolvedAgentAvatar` drawing a white hexagon border around the fetched picture when
  `showBorder` is false. `Avatar`'s hexagon appearance always paints a border ring from
  `borderColor`, which defaults to `elevation.surface`, so the picture now passes
  `borderColor="transparent"` in that case to match the borderless look callers expect.

## 8.13.0

### Minor Changes

- [`241e671db5235`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/241e671db5235) -
  `ResolvedAgentAvatar` now accepts either a bare account id or a full identity ARI for
  `agentIdentityAccountId`, so callers that already have the bare id don't need to wrap it first.
  `fallback` is now optional, defaulting to a generic hexagon `Avatar` built from `agentName` when a
  caller has nothing more specific to show. The fetched picture now renders through `Avatar`
  directly instead of the deprecated `AgentAvatar`.

## 8.12.3

### Patch Changes

- Updated dependencies

## 8.12.2

### Patch Changes

- [`8039321556a06`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8039321556a06) -
  Deprecate AgentAvatar in favour of AvatarRelay and link to the migration guide. Recommend using
  Avatar directly with a hexagon appearance when an image URL is already available.
- Updated dependencies

## 8.12.1

### Patch Changes

- Updated dependencies

## 8.12.0

### Minor Changes

- [`441bd218eede9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/441bd218eede9) -
  Fetch the real account picture for the default Rovo agent, the same way any other agent's avatar
  resolves, in the agent-mention nudge, the agent profile card, and the editor streaming
  telepointer. Adds a shared `ResolvedAgentAvatar` to `@atlaskit/rovo-agent-components` (real
  picture with a caller-supplied fallback) and uses it from the telepointer and the profile card
  instead of each carrying its own avatar logic. Falls back to the same specialist avatar or
  generated illustration every other agent gets when there's no picture to fetch, rather than a
  Rovo-specific fallback.

### Patch Changes

- Updated dependencies

## 8.11.0

### Minor Changes

- [`3b78768eefc81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b78768eefc81) -
  Add dedicated public entrypoint imports for `@atlaskit/rovo-agent-components`:
  `agent-conversation-starters`, `conversation-starters-2`, `get-conversation-starters`,
  `ui/agent-dropdown-menu/agent-dropdown-menu`, `ui/agent-dropdown-menu/chat-to-agent-button`,
  `ui/agent-verified/agent-verified`, and `ui/agent-verified/agent-verified-icon`. Root and
  deprecated compatibility imports remain supported for existing consumers.

## 8.10.6

### Patch Changes

- Updated dependencies

## 8.10.5

### Patch Changes

- Updated dependencies

## 8.10.4

### Patch Changes

- Updated dependencies

## 8.10.3

### Patch Changes

- Updated dependencies

## 8.10.2

### Patch Changes

- Updated dependencies

## 8.10.1

### Patch Changes

- Updated dependencies

## 8.10.0

### Minor Changes

- [`9b594c204939a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b594c204939a) -
  [ux] Add Rovo Chat avatar

### Patch Changes

- Updated dependencies

## 8.9.33

### Patch Changes

- Updated dependencies

## 8.9.32

### Patch Changes

- Updated dependencies

## 8.9.31

### Patch Changes

- Updated dependencies

## 8.9.30

### Patch Changes

- Updated dependencies

## 8.9.29

### Patch Changes

- [`ce4bca26fddc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce4bca26fddc1) -
  Add a document writer generated avatar.
- Updated dependencies

## 8.9.28

### Patch Changes

- Updated dependencies

## 8.9.27

### Patch Changes

- Updated dependencies

## 8.9.26

### Patch Changes

- Updated dependencies

## 8.9.25

### Patch Changes

- Updated dependencies

## 8.9.24

### Patch Changes

- Updated dependencies

## 8.9.23

### Patch Changes

- [`58af51ca2cc2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58af51ca2cc2f) -
  Add agent profile card to mention typeahead in Jira
- Updated dependencies

## 8.9.22

### Patch Changes

- Updated dependencies

## 8.9.21

### Patch Changes

- Updated dependencies

## 8.9.20

### Patch Changes

- Updated dependencies

## 8.9.19

### Patch Changes

- Updated dependencies

## 8.9.18

### Patch Changes

- Updated dependencies

## 8.9.17

### Patch Changes

- Updated dependencies

## 8.9.16

### Patch Changes

- Updated dependencies

## 8.9.15

### Patch Changes

- [`3516c9fac5ea8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3516c9fac5ea8) -
  Migrates internal 16px Avatar usage from `xsmall` to `xxsmall`.
- Updated dependencies

## 8.9.14

### Patch Changes

- [`bcfe498b206d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcfe498b206d5) -
  Adopt button and list-item motion tokens behind the use-pressable-motion rollout.

## 8.9.13

### Patch Changes

- Updated dependencies

## 8.9.12

### Patch Changes

- Updated dependencies

## 8.9.11

### Patch Changes

- Updated dependencies

## 8.9.10

### Patch Changes

- Updated dependencies

## 8.9.9

### Patch Changes

- Updated dependencies

## 8.9.8

### Patch Changes

- Updated dependencies

## 8.9.7

### Patch Changes

- [`44a80d90ea61d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44a80d90ea61d) -
  Migrate Pressable hover and pressed colour transitions to semantic motion tokens behind
  platform-dst-motion-uplift-custom-button.
- Updated dependencies

## 8.9.6

### Patch Changes

- Updated dependencies

## 8.9.5

### Patch Changes

- Updated dependencies

## 8.9.4

### Patch Changes

- [`2339c88f41eaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2339c88f41eaa) -
  Adds the Jira Scoping Agent avatar behind the jira_ai_task_level_planning_ootb_agent rollout.
- Updated dependencies

## 8.9.3

### Patch Changes

- Updated dependencies

## 8.9.2

### Patch Changes

- Updated dependencies

## 8.9.1

### Patch Changes

- Updated dependencies

## 8.9.0

### Minor Changes

- [`b2a45610e0caa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2a45610e0caa) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 8.8.5

### Patch Changes

- Updated dependencies

## 8.8.4

### Patch Changes

- Updated dependencies

## 8.8.3

### Patch Changes

- Updated dependencies

## 8.8.2

### Patch Changes

- Updated dependencies

## 8.8.1

### Patch Changes

- Updated dependencies

## 8.8.0

### Minor Changes

- [`bfdf195b0f2be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bfdf195b0f2be) -
  Cleanup feature gate `rovo_agent_star_icon_button`. Use the accessible icon button for starring
  agents.

### Patch Changes

- Updated dependencies

## 8.7.4

### Patch Changes

- Updated dependencies

## 8.7.3

### Patch Changes

- Updated dependencies

## 8.7.2

### Patch Changes

- Updated dependencies

## 8.7.1

### Patch Changes

- Updated dependencies

## 8.7.0

### Minor Changes

- [`fa9c2e2279c7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa9c2e2279c7b) -
  Add a dedicated out-of-the-box avatar for the Request router agent (external config reference
  `jsm_service_triage_agent`), which previously fell back to a hash-generated generic avatar.

## 8.6.1

### Patch Changes

- Updated dependencies

## 8.6.0

### Minor Changes

- [`5fbac0cd20e28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5fbac0cd20e28) -
  updating svg for request-resolver agent

### Patch Changes

- Updated dependencies

## 8.5.0

### Minor Changes

- [`6997a74055219`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6997a74055219) -
  Add profile card on hover in the mentions typeahead for agent mentions

### Patch Changes

- Updated dependencies

## 8.4.0

### Minor Changes

- [`4041e39ab85ea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4041e39ab85ea) -
  updating icon for rovo service agent

## 8.3.4

### Patch Changes

- Updated dependencies

## 8.3.3

### Patch Changes

- Updated dependencies

## 8.3.2

### Patch Changes

- Updated dependencies

## 8.3.1

### Patch Changes

- Updated dependencies

## 8.3.0

### Minor Changes

- [`236f9e8bbe74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/236f9e8bbe74e) -
  Refine browse agent iconography, avatar cover colors, and sizing

### Patch Changes

- Updated dependencies

## 8.2.13

### Patch Changes

- [`82d4773eb679e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d4773eb679e) -
  Add a blue avatar for the Tech Writer agent
- Updated dependencies

## 8.2.12

### Patch Changes

- Updated dependencies

## 8.2.11

### Patch Changes

- [`e0edc05cd52d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0edc05cd52d7) -
  Migrates internal 16px Avatar usage from `xsmall` to `xxsmall` as a 1:1 size rename with no visual
  change.
- Updated dependencies

## 8.2.10

### Patch Changes

- [`d4335d42eedbd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4335d42eedbd) -
  chore: migrate gemini VR examples to ap-headless pattern

  Rename all VR example/fixture files to the \`\*.vr.ap.<ext>\` naming convention so the Atlaspack
  (ap) bundler can discover them via the Headless Entry API.

## 8.2.9

### Patch Changes

- Updated dependencies

## 8.2.8

### Patch Changes

- Updated dependencies

## 8.2.7

### Patch Changes

- Updated dependencies

## 8.2.6

### Patch Changes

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

- Updated dependencies

## 8.2.1

### Patch Changes

- Updated dependencies

## 8.2.0

### Minor Changes

- [`dc937f627fb6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc937f627fb6f) -
  Volt Components - Update imports for @atlaskit/icon in ai-mate after flattening entrypoint

### Patch Changes

- Updated dependencies

## 8.1.7

### Patch Changes

- Updated dependencies

## 8.1.6

### Patch Changes

- Updated dependencies

## 8.1.5

### Patch Changes

- [`f75155b315007`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f75155b315007) -
  Remove jira_browse_agents_modal feature gate (winning variant: true). Inline truthy branches,
  delete dead code, and clean up test wrappers.

## 8.1.4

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

- [`d5a23742161f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5a23742161f6) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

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

- [`d5999d2cd6719`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5999d2cd6719) -
  Use the ADS icon button for agent favourite actions.
- Updated dependencies

## 8.0.0

### Major Changes

- [`53dd004a01fc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53dd004a01fc4) -
  Removes the Rovo creator icon on the agent profile card and across all other surfaces where this
  is used. Removes the `hideCreatorIcon` prop from agent profile info - all usages have been cleaned
  up in this PR

### Patch Changes

- Updated dependencies

## 7.5.3

### Patch Changes

- Updated dependencies

## 7.5.2

### Patch Changes

- [`7722b9396665c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7722b9396665c) -
  Add the Servo team as both a Trusted Committer and Trusted Reviewer Team in the `compass.yml` of
  Agents FE-owned packages. This lets the Servo sister team raise and approve PRs in these packages
  without waiting for Agents FE owner approval. No functional/runtime change.
- Updated dependencies

## 7.5.1

### Patch Changes

- Updated dependencies

## 7.5.0

### Minor Changes

- [`aa85779ad72a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa85779ad72a8) -
  [ux] Update agent profile and make delete option optional

### Patch Changes

- [`f3f5ada0cba94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3f5ada0cba94) -
  Align the agent profile card styling with Figma, gated on
  `platform_editor_agent_mentions_drop_one_fixes` and the `platform_editor_agent_mentions`
  experiment

## 7.4.4

### Patch Changes

- [`9965db56641a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9965db56641a6) -
  Update the Slack channel link in compass.yml for Agents FE owned packages to point to
  #rovo-agents-frontend.
- Updated dependencies

## 7.4.3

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

- Updated dependencies

## 7.4.2

### Patch Changes

- Updated dependencies

## 7.4.1

### Patch Changes

- [`6b27fa50e913b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b27fa50e913b) -
  Add fixed OOTB avatar mappings for Planner, Discovery and Feedback, and Daily Brief agents.

## 7.4.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 7.3.1

### Patch Changes

- Updated dependencies

## 7.3.0

### Minor Changes

- [`b84f653c93be0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b84f653c93be0) -
  Update i18n NPM package versions for ai-mate,ai,ai-opt-in,insights-ai-platform (Group 2)

## 7.2.0

### Minor Changes

- [`6cee291426484`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cee291426484) -
  Added `shouldRenderToParent` prop to `AgentDropdownMenu` and enabled for the actions dropdown on
  the View Agent modal

## 7.1.0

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

## 7.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 7.0.0

### Major Changes

- [`9ed7de31803c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ed7de31803c7) -
  Updating rovo_hide_remote_a2a_agent_creator to be an experiment
  rovo_hide_remote_a2a_agent_creator_exp instead of feature gate as per SPRT

## 6.0.2

### Patch Changes

- Updated dependencies

## 6.0.1

### Patch Changes

- [`1562c8fde9669`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1562c8fde9669) -
  Add @ts-expect-error suppressions for TypeScript errors surfaced after enabling
  typescriptExcludeUndefinedFromNullableUnion in the Relay compiler config.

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

## 5.3.0

### Minor Changes

- [`3c682874dac06`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c682874dac06) -
  [ux] Hide the "Agent by …" creator attribution for `REMOTE_A2A` agents on the agent profile card,
  thebrowse agents modal view-agent panel, and agent cards.
  Behind`rovo_hide_remote_a2a_agent_creator`.

## 5.2.3

### Patch Changes

- Updated dependencies

## 5.2.2

### Patch Changes

- [`6b637cd3a7ff3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b637cd3a7ff3) -
  Fix Jira Coding Agent profilecard showing old green Rovo Dev avatar and banner.

  The `creator_type` field for the Jira Coding Agent is still `'ROVO_DEV'` (not updated at the
  source), which caused `isRovoDev` to be `true` and the profilecard to render the legacy green
  avatar and banner header.

  When the `devai-rdij-to-jira-coding-agent` gate is enabled, the `isRovoDev` check now also
  verifies the agent name is `'rovo dev'` (case-insensitive). If the name is anything else (e.g.
  `'Jira Coding Agent'`), `isRovoDev` is `false` and the agent falls through to the named-avatar
  lookup via `external_config_reference`.

  A new `jira_coding_agent` entry has been added to `outOfTheBoxAgentAvatar` with a Jira icon on a
  blue hexagon background, matching the backfilled identity avatar.

## 5.2.1

### Patch Changes

- [`704255fb1bd8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/704255fb1bd8d) -
  Adding avatar for triage agent

## 5.2.0

### Minor Changes

- [`77d13ee041600`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77d13ee041600) -
  [ux] Update agent profile card design

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [`2a6f508e4e6d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a6f508e4e6d2) -
  Hide Rovo logo, hide behaviour, and show 'Agent by …' for REMOTE_A2A agents on the agent profile
  card and the browse agents modal view-agent panel.

## 5.0.0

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

- Updated dependencies

## 4.7.0

### Minor Changes

- [`c5948348a4e51`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5948348a4e51) -
  TREX-1373 (part 3/3): add @typescript-eslint/no-explicit-any OXLint suppression comments across
  rovo-\* and misc packages. Includes OXLint override and Mithril ratchet to prevent new
  suppressions.

### Patch Changes

- Updated dependencies

## 4.6.0

### Minor Changes

- [`2f13c6822ad55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f13c6822ad55) -
  [TREX-1413] Add presentational `AgentResponseHat` (above assistant messages) and `AgentInputHat`
  (above the chat prompt input) components for per-turn agent attribution. Both render under the
  `rovo_chat_agent_identity_ui` feature gate; data wiring (selected agent, dismiss callback) is
  intentionally not yet connected and will land with TREX-1410/TREX-1411.

  Also:
  - Adds shared `deriveAgentIdentity` helper in `@atlaskit/rovo-agent-components` (subpath:
    `ui/agent-identity/derive-agent-identity`) that centralises specialist-vs-default detection,
    visible/accessible name derivation, and Forge prop gating via `rovo_agent_support_a2a_avatar`.
    Both hats consume this helper to avoid drift.
  - Extends `Message.author` in `@atlassian/conversation-assistant-service-api` with
    `external_config_reference`, `identity_account_id`, `creator_type`, and `icon` so
    `AgentResponseHat` receives the right inputs once TREX-1411 wires live data. Also marks the
    existing `named_id` field as `@deprecated` in favour of `external_config_reference` for OOTB
    avatar lookup.
  - Adds storybook examples (`73-agent-response`, `74-chat-prompt-input`) for visual validation.

## 4.5.1

### Patch Changes

- Updated dependencies

## 4.5.0

### Minor Changes

- [`23c709ec00f33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23c709ec00f33) -
  add jira work agent avatar icon

## 4.4.2

### Patch Changes

- [`267b2bb06c564`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/267b2bb06c564) -
  Internal dependency change: switch from pinned Relay v17 aliases to root:\* and upgraded root to
  Relay v20.1.1. No public API changes.
- Updated dependencies

## 4.4.1

### Patch Changes

- Updated dependencies

## 4.4.0

### Minor Changes

- [`9caad6633bc3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9caad6633bc3d) -
  Add jira_admin_agent avatar to out-of-the-box agent avatars.

## 4.3.2

### Patch Changes

- [`ab6e1ed0c80d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab6e1ed0c80d9) -
  We have added the jira_admin_agent as an option such that it has an allocated ottb agent icon

## 4.3.1

### Patch Changes

- [`3f13070221110`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f13070221110) -
  Clean up stale feature gate `rovo_dev_themed_identity_card`. The gated code path is now
  permanently enabled.

## 4.3.0

### Minor Changes

- [`892d2b5b986db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/892d2b5b986db) -
  casing change for agent operations

## 4.2.0

### Minor Changes

- [`266566c8db777`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/266566c8db777) -
  Duplicate agent via BE mutation when versioning is enabled Changing all duplicate touchpoints to
  do useMutation and then redirect. So this requires chaging all the onDuplicate to return Promise
  and handles the loading state.

  3 places where it changes:
  - conversation-assistant-agent useAgentUrlActions - this is browse agent modal, view agent modal,
    agent profile, chat sidebar, studio migration modal
  - atlassian-studio AgentContextMenu - studio `...` buttons in side nav, agent title bar `...`
  - profile-card useAgentUrlActions - Agent profile card (no relay)

## 4.1.0

### Minor Changes

- [`af7c97b639e4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af7c97b639e4f) -
  Removed hardcoded `borderRadius` pixel values from `Skeleton` components

## 4.0.0

### Major Changes

- [`8004b39cfac18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8004b39cfac18) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

## 3.49.2

### Patch Changes

- Updated dependencies

## 3.49.1

### Patch Changes

- [`47b02f048ca4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47b02f048ca4a) -
  Enrol search and ai-mate packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.
- Updated dependencies

## 3.49.0

### Minor Changes

- [`344cad68b44ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/344cad68b44ee) -
  Clean up flag to improve accessibility of links.

## 3.48.2

### Patch Changes

- Updated dependencies

## 3.48.1

### Patch Changes

- Updated dependencies

## 3.48.0

### Minor Changes

- [`5763146cffd44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5763146cffd44) - -
  Update AgentCreatorType import from @atlassian/rovo-agent-components.
  - Update `AssistanceService.getAgentKnowledgeConfiguration` to accept an optional
    `agentCreatorType` to pass as query params to the underlying `/knowledge` endpoint.
  - Update `KnowledgeSourcesField` to pass in `creatorType` value, under a FG
    `rovo_agent_knowledge_source_allow_list`.

## 3.47.0

### Minor Changes

- [`f04cf52b53925`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f04cf52b53925) -
  [ux] This change adds two new props to the browse agent modal and view agent modal to optionally
  allow additional content and CTA to be rendered in the agent profile. An opt-in change to the chat
  button has also been added to account for reduced space when the CTA is used.

### Patch Changes

- Updated dependencies

## 3.46.3

### Patch Changes

- [`255cf43792087`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255cf43792087) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`

## 3.46.2

### Patch Changes

- Updated dependencies

## 3.46.1

### Patch Changes

- Updated dependencies

## 3.46.0

### Minor Changes

- [`d4c66fd8ab94f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4c66fd8ab94f) -
  Add agentName to LinkIconButton and StarIconButton labels for unique accessible names across agent
  cards

### Patch Changes

- Updated dependencies

## 3.45.0

### Minor Changes

- [`4434681e268dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4434681e268dc) -
  update rovo logo

## 3.44.0

### Minor Changes

- [`b9ad62060f899`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9ad62060f899) -
  Add avatar for Lovable agent (OOTB)

## 3.43.0

### Minor Changes

- [`687a8de6184c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687a8de6184c3) -
  [ux] This change adds additional optional options to the dropdown menu on agent cards for the
  browse agents modal. It also removes the showCreateAgentButtonInHeader prop from the browse agents
  modal.

## 3.42.0

### Minor Changes

- [`f502fb4f37f79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f502fb4f37f79) -
  [ux] add rovo agent logo

## 3.41.0

### Minor Changes

- [`8036cb29672c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8036cb29672c7) -
  Add avatar for Replit agent (OOTB)

## 3.40.0

### Minor Changes

- [`e4034958fc116`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4034958fc116) -
  Adjust event tracking for agent analytics to use new trackAgentEvent() method. Remove deprecated
  trackAgentAction() export and exported action const enums

### Patch Changes

- Updated dependencies

## 3.39.0

### Minor Changes

- [`e72179b379afd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e72179b379afd) -
  Update isForgeAgentByCreatorType import

### Patch Changes

- Updated dependencies

## 3.38.1

### Patch Changes

- Updated dependencies

## 3.38.0

### Minor Changes

- [`a4789cedc2893`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4789cedc2893) -
  Cleanup rovo_agent_empty_state_refresh FG

## 3.37.0

### Minor Changes

- [`aa072e4b28464`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa072e4b28464) -
  Add avatar for Gamma agent (OOTB)

## 3.36.4

### Patch Changes

- Updated dependencies

## 3.36.3

### Patch Changes

- Updated dependencies

## 3.36.2

### Patch Changes

- Updated dependencies

## 3.36.1

### Patch Changes

- [`3828b60d0308e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3828b60d0308e) -
  Profile card now supports A2A agent authors properly

## 3.36.0

### Minor Changes

- [`9ad74d8309d6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ad74d8309d6f) -
  Extracted `AgentNameSideNav` into new entry-point
  `@atlaskit/rovo-agent-components/agent-name-side-nav`

## 3.35.1

### Patch Changes

- Updated dependencies

## 3.35.0

### Minor Changes

- [`28160ba7270df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28160ba7270df) -
  Fixed various decorative icon a11y issues

## 3.34.1

### Patch Changes

- Updated dependencies

## 3.34.0

### Minor Changes

- [`beb9688ab2b20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beb9688ab2b20) -
  Add avatar for Amplitude, Box, Canva, Figma, HubSpot and Intercom agents (OOTB)

### Patch Changes

- Updated dependencies

## 3.33.0

### Minor Changes

- [`ebdb0137330d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebdb0137330d9) -
  Support REMOTE_A2A agent exposing isForgeAgentByCreatorType to public repo and deprecating
  isForgeAgent from private repo

### Patch Changes

- Updated dependencies

## 3.32.5

### Patch Changes

- Updated dependencies

## 3.32.4

### Patch Changes

- Updated dependencies

## 3.32.3

### Patch Changes

- Updated dependencies

## 3.32.2

### Patch Changes

- Updated dependencies

## 3.32.1

### Patch Changes

- Updated dependencies

## 3.32.0

### Minor Changes

- [`32fb2d5d28925`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/32fb2d5d28925) -
  Added 'Verify / Unverify agent' dropdown to rovo chat trigger

## 3.31.0

### Minor Changes

- [`8f3aaeeed50ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f3aaeeed50ec) -
  Change copy from 'Unverify agent' to 'Remove verification'

## 3.30.0

### Minor Changes

- [`ab19c61b46546`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab19c61b46546) -
  pass onVerificationSuccess to verification dropdown in browse agent to handle relay connection
  update

## 3.29.0

### Minor Changes

- [`de588876854b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de588876854b6) -
  Improved horizontal alignment of verified icon badge

## 3.28.0

### Minor Changes

- [`8ca108f4ddc19`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ca108f4ddc19) -
  Improved alignment of verified icon badge
- [`e93d0946c0929`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e93d0946c0929) -
  Auto sort for export path for last remaining ai-mate packages. Part of de-barreling effort of
  TREX-67

### Patch Changes

- Updated dependencies

## 3.27.1

### Patch Changes

- Updated dependencies

## 3.27.0

### Minor Changes

- [`f308049ef65c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f308049ef65c0) -
  Removed `id` property from `AgentVerificationDropdownItemProps` and refactored usage. The ID
  property now comes from graqhql fragment.

## 3.26.0

### Minor Changes

- [`d0e843139fc33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d0e843139fc33) -
  [ux] use agent verification dropdown item for view agent in browse agent

## 3.25.0

### Minor Changes

- [`7dcb34bc033ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7dcb34bc033ba) -
  Created new component `AgentVerifiedIcon`

## 3.24.0

### Minor Changes

- [`9d1c583109828`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d1c583109828) -
  Part of de-barreling TREX-67. Ran auto export subpath generation and sorting. Last 3 packages were
  updated from afm ts generate

## 3.23.1

### Patch Changes

- Updated dependencies

## 3.23.0

### Minor Changes

- [`02eaa9533ad2e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02eaa9533ad2e) -
  [ux] refactor agent verification dropdown item
- [`a5540634bb261`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5540634bb261) -
  lift the fg check up in agent verfication component

## 3.22.0

### Minor Changes

- [`04077f2897e0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04077f2897e0e) -
  [ux] Changing the UI for the user identity profile card when the user is the Rovo Dev agent.
  Change is feature gated.
- [`b7e850efc9f82`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7e850efc9f82) -
  [ux] Rovo agents view profile - show verified icon

## 3.21.0

### Minor Changes

- [`023f008de3d39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/023f008de3d39) -
  Added agent icon for rovo service agent

## 3.20.0

### Minor Changes

- [`85b20848660df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85b20848660df) -
  [ux] Display agent verified icon

### Patch Changes

- Updated dependencies

## 3.19.0

### Minor Changes

- [`61adbaa3e8ae1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61adbaa3e8ae1) -
  [ux] add agent verfication option in dropdown menu

## 3.18.1

### Patch Changes

- Updated dependencies

## 3.18.0

### Minor Changes

- [`521db26fb5a9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/521db26fb5a9c) -
  Remove internal barrel file calls

## 3.17.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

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

- [`b08b2dd7d1bb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b08b2dd7d1bb8) -
  [ux] fix all i18n descriptions for rovo agents packages

## 3.15.1

### Patch Changes

- [`0025a26ae0e11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0025a26ae0e11) -
  Icon entrypoint migration

## 3.15.0

### Minor Changes

- [`81f7a388b27a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81f7a388b27a2) -
  clean up expandable_subsection_styling_fix fg and a11y_agents_fixes

## 3.14.0

### Minor Changes

- [`4e43c6db295d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e43c6db295d3) -
  [ux] Refresh agent profile card UI

## 3.13.0

### Minor Changes

- [`302808899d1ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/302808899d1ae) -
  LUNA-607: Added agent icon for Jira Trial Guide

## 3.12.1

### Patch Changes

- Updated dependencies

## 3.12.0

### Minor Changes

- [`264063170c1c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/264063170c1c3) -
  [ux] Don't force shouldRenderToParent prop in AgentDropdownMenu, to address z-index battle between
  agent tools ui on agenct card and tools ui dropdown

## 3.11.3

### Patch Changes

- Updated dependencies

## 3.11.2

### Patch Changes

- [`6cf9d0da3e1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cf9d0da3e1d4) -
  fix typescript issues

## 3.11.1

### Patch Changes

- Updated dependencies

## 3.11.0

### Minor Changes

- [`539c393faefd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/539c393faefd0) -
  Studio permissions settings m1 cleanup
- [`8bb807d8c76e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bb807d8c76e6) -
  Adding \*.ts files for no barrel files detection for ai-mate packages

## 3.10.1

### Patch Changes

- Updated dependencies

## 3.10.0

### Minor Changes

- [`45556fb92fa69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45556fb92fa69) -
  [ux] Updated favicon to match the selected agent

## 3.9.2

### Patch Changes

- Updated dependencies

## 3.9.1

### Patch Changes

- Updated dependencies

## 3.9.0

### Minor Changes

- [`7cdfbaea2c495`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cdfbaea2c495) -
  Create AgentCreatorDataComponent for relay component for AgentCreator, share between viewAgent and
  agentProfile; Above implies that creator logic now purely relying on GraphQL endpoint, before it
  was mix of GQL and REST;

  Consolidate creator product logic to atlaskit/rovo-agent-components to reduce duplication;

  Undo some relay changes added behind agent_studio_permissions_settings_m3_profiles, left the old
  component how it was before, and move relay into the new component;

  Remove the usage of useAtlasURL, instead generate home URL with just `cloudId` without the orgId;

  Fix forge author to use forgeCreator from graphql

  See
  https://hello.atlassian.net/wiki/spaces/agents/pages/5926999212/Consolidating+Agent+creator+component

## 3.8.1

### Patch Changes

- Updated dependencies

## 3.8.0

### Minor Changes

- [`187d94d40d355`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/187d94d40d355) -
  Update ai-mate i18n pkg versions for PLSD-373

## 3.7.0

### Minor Changes

- [`ef771fd2f0150`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef771fd2f0150) -
  [ux] add RovoDev avatar into getAvatarRender based on agentNameId for TeamEU25

## 3.6.0

### Minor Changes

- [`3eb012f40a41d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3eb012f40a41d) -
  Fix accessibility violations

## 3.5.0

### Minor Changes

- [`078ca0c85f404`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/078ca0c85f404) -
  Migrate ai-mate, cmdb, commerce, discovery, policy-platform, studio-foundations pkgs to use i18n
  NPM pkgs from Traduki

## 3.4.0

### Minor Changes

- [`6540674a8d75e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6540674a8d75e) -
  [ux] break lines for long descriptions in rovo agent profile

## 3.3.0

### Minor Changes

- [`0cd445be9fe19`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cd445be9fe19) -
  Remove the label for the atlassian icon to hide it from screen readers

## 3.2.2

### Patch Changes

- Updated dependencies

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [`a3c753aa3c2e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3c753aa3c2e6) -
  added agent avatar skeleton component

## 3.1.2

### Patch Changes

- [`23bcc5bbc9cee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23bcc5bbc9cee) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [`44102fe3bc0dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44102fe3bc0dd) -
  [ux] Hiding agent duplicate entrypoints when user does not have rovo agent create permissions

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [#193947](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193947)
  [`737237ee5c52f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/737237ee5c52f) -
  Removed unused `isAgentCreatedByUser` prop from agent dropdown actions component. This has been
  replaced by a permissions call via `loadAgentPermissions`.

## 2.13.1

### Patch Changes

- [#188589](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188589)
  [`c27342e248d6b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c27342e248d6b) -
  Update to fix the workflow builder icon mapping to use the correct icon.

## 2.13.0

### Minor Changes

- [#186683](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186683)
  [`538ec6ba100e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/538ec6ba100e3) -
  Deprecate useBrowseAgentsUI, split BrowseAgentsContent to BrowseAgentsContentNew and

### Patch Changes

- Updated dependencies

## 2.12.0

### Minor Changes

- [#182035](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182035)
  [`6cb80ec4edf85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cb80ec4edf85) -
  [ux] Show "More" btn on hover / focus only, and when dropdown is opened (Chat Item and Agent Item)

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

- Updated dependencies

## 2.11.2

### Patch Changes

- [#160753](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160753)
  [`617b50b189e84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/617b50b189e84) -
  Migrated utility icon usages to core icons with size small
- Updated dependencies

## 2.11.1

### Patch Changes

- Updated dependencies

## 2.11.0

### Minor Changes

- [#154751](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154751)
  [`f5a3bbc2a8649`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5a3bbc2a8649) -
  Fix A11Y-16540, A11Y-16500, A11Y-16543, A11Y-16545, A11Y-16592, A11Y-17302, A11Y-17303, A11Y-16603

## 2.10.0

### Minor Changes

- [#149822](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149822)
  [`f9ab0e846ae21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9ab0e846ae21) -
  Updated to support `size` prop for new icons from `@atlaskit/icon`.

### Patch Changes

- Updated dependencies

## 2.9.1

### Patch Changes

- Updated dependencies

## 2.9.0

### Minor Changes

- [#154958](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154958)
  [`21f93614739fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21f93614739fd) -
  Patch to respect agent avatar size prop when fixing squished avatar bug

## 2.8.2

### Patch Changes

- Updated dependencies

## 2.8.1

### Patch Changes

- Updated dependencies

## 2.8.0

### Minor Changes

- [#145486](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145486)
  [`7a846609af2b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a846609af2b9) -
  Consolidate browse agents pill and conversation starter pill into single chat pill component

## 2.7.2

### Patch Changes

- Updated dependencies

## 2.7.1

### Patch Changes

- [#144872](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144872)
  [`ce47d82258a6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce47d82258a6d) -
  Add comments to indicate depreciation; clarification on updated agentNamedId param because BE
  changed to use agentExternalConfigReference

## 2.7.0

### Minor Changes

- [#141670](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141670)
  [`0e2aed24db654`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e2aed24db654) -
  Feature gate cleanup for 'rovo_chat_add_template_tab_to_modal'

## 2.6.0

### Minor Changes

- [#137721](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137721)
  [`37f0da49fa1ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/37f0da49fa1ba) -
  Prevent agent avatar from squishing when next to longer text in the AgentCard

### Patch Changes

- Updated dependencies

## 2.5.1

### Patch Changes

- [#137252](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137252)
  [`a2f2ec2381e22`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2f2ec2381e22) -
  Change non-production icon to use new design icon

## 2.5.0

### Minor Changes

- [#136047](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/136047)
  [`8fea349c76752`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8fea349c76752) -
  [ux] Icon changes for Ops Guide and RCA agent

## 2.4.0

### Minor Changes

- [#134724](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134724)
  [`e04c15b164e87`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e04c15b164e87) -
  Updating styles for chat buttons and visual refresh for SAIN for footer and followup prompts

## 2.3.5

### Patch Changes

- Updated dependencies

## 2.3.4

### Patch Changes

- Updated dependencies

## 2.3.3

### Patch Changes

- Updated dependencies

## 2.3.2

### Patch Changes

- [#131989](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131989)
  [`3c353c272040f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c353c272040f) -
  Update types for Workflow builder Rovo agent, update agent icon, and add presentational card for
  transition actions

## 2.3.1

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 2.3.0

### Minor Changes

- [#126674](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/126674)
  [`97f5461448d45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97f5461448d45) -
  Add missing import React to files that are using React.X as typing This is probably the cause of
  unit tests failing in townsquare bump? context in here
  https://atlassian.slack.com/archives/C017XR8K1RB/p1741909754655519?thread_ts=1741759210.231849&cid=C017XR8K1RB

## 2.2.2

### Patch Changes

- Updated dependencies

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#122015](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122015)
  [`23c02e413685e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23c02e413685e) -
  Fix a11y violations

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#119332](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119332)
  [`b1b3d91f244e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1b3d91f244e2) -
  Migrate package to compiled

## 2.0.1

### Patch Changes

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

## 1.19.0

### Minor Changes

- [#116053](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116053)
  [`2c803fec8595b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c803fec8595b) -
  Replace the usage of legacy icons and updating color that is not supported anymore

### Patch Changes

- Updated dependencies

## 1.18.0

### Minor Changes

- [#116674](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116674)
  [`c5129b867be43`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c5129b867be43) -
  Cleanup FF

## 1.17.1

### Patch Changes

- Updated dependencies

## 1.17.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 1.16.1

### Patch Changes

- Updated dependencies

## 1.16.0

### Minor Changes

- [#179509](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179509)
  [`ad407da9c2fe8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ad407da9c2fe8) -
  adding a flag for rendering the chat pill component icon

## 1.15.1

### Patch Changes

- Updated dependencies

## 1.15.0

### Minor Changes

- [#177668](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177668)
  [`d0c36355f77b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0c36355f77b6) -
  Fix bug where ootb agents don't have owners in agent profile

## 1.14.11

### Patch Changes

- [#178053](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178053)
  [`cb318c8c28c26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb318c8c28c26) -
  Internal changes to typography.

## 1.14.10

### Patch Changes

- Updated dependencies

## 1.14.9

### Patch Changes

- [#175202](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175202)
  [`a52a339ca158b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a52a339ca158b) -
  Add copy link button to agent card in browse agents

## 1.14.8

### Patch Changes

- Updated dependencies

## 1.14.7

### Patch Changes

- Updated dependencies

## 1.14.6

### Patch Changes

- Updated dependencies

## 1.14.5

### Patch Changes

- Updated dependencies

## 1.14.4

### Patch Changes

- Updated dependencies

## 1.14.3

### Patch Changes

- Updated dependencies

## 1.14.2

### Patch Changes

- Updated dependencies

## 1.14.1

### Patch Changes

- Updated dependencies

## 1.14.0

### Minor Changes

- [#166276](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166276)
  [`dbaae97cdc26d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dbaae97cdc26d) -
  Fix OOTB agents in agent embed avatar to use agent.external_config_reference for namedId. Share
  star components across agent embed, agent profile page, view agent modal, profile card; updated
  copy and star formatting based on last discussion with content. Added optimistic update on
  favourite behaviour and remove the background fetch on favourite/unfavourite click.

### Patch Changes

- Updated dependencies

## 1.13.2

### Patch Changes

- Updated dependencies

## 1.13.1

### Patch Changes

- Updated dependencies

## 1.13.0

### Minor Changes

- [#163149](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163149)
  [`a70d55df6a66b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a70d55df6a66b) -
  Added new UI for empty state in chat

## 1.12.3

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

- [#163699](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163699)
  [`f946e35c60150`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f946e35c60150) -
  Move AgentDropdownMenu to rovo-agent-components

## 1.11.0

### Minor Changes

- [#160811](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160811)
  [`c35578a9d8158`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c35578a9d8158) -
  Fix agent banner color when embedded

### Patch Changes

- Updated dependencies

## 1.10.0

### Minor Changes

- [#159728](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159728)
  [`55ccdb1b96f3e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/55ccdb1b96f3e) -
  Height is now optional on AgentBanner

## 1.9.1

### Patch Changes

- Updated dependencies

## 1.9.0

### Minor Changes

- [#157700](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157700)
  [`0578a177c381c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0578a177c381c) -
  Custom icon migration behind feature flag

### Patch Changes

- Updated dependencies

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#155717](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155717)
  [`8bb782c91fb02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8bb782c91fb02) -
  Upgrade to react 18

## 1.7.0

### Minor Changes

- [#154365](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154365)
  [`6daa73332cbc2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6daa73332cbc2) -
  Added type to conversation starters

### Patch Changes

- Updated dependencies

## 1.6.3

### Patch Changes

- [#149796](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149796)
  [`e1f44421b5b78`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e1f44421b5b78) -
  Fix Issue Organizer avatar

## 1.6.2

### Patch Changes

- [`047764e9916a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/047764e9916a3) -
  Fix for custom agents showing more than 3 conversation starters

## 1.6.1

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [#143665](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143665)
  [`5b80eb79ccf08`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b80eb79ccf08) -
  Add browse agents chat pill

## 1.5.0

### Minor Changes

- [#144185](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144185)
  [`ee1cf2e1eb652`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee1cf2e1eb652) -
  Support custom forge avatar

## 1.4.0

### Minor Changes

- [#142806](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142806)
  [`638c9a4e4fc33`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/638c9a4e4fc33) -
  [ux] Enable new icons behind a feature flag.

## 1.3.0

### Minor Changes

- [#138946](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138946)
  [`39c8919b0ea6a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/39c8919b0ea6a) -
  Add custom empty state for Issue organizer

## 1.2.0

### Minor Changes

- [#137195](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137195)
  [`0c6a0ad6e8350`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c6a0ad6e8350) -
  Lazy load generated avatars; add identity account id as AgentAvatar prop and use it as a priority

## 1.1.0

### Minor Changes

- [#135110](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135110)
  [`ae41f672c79da`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae41f672c79da) -
  Update rovo agent type definitions

## 1.0.0

### Major Changes

- [#134205](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134205)
  [`a9fe525de8e31`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a9fe525de8e31) -
  Major bump all ai-mate packages and conversation-assistant, because it's been used in production
  for a while, and 1.0.0 signify different semver requirements

## 0.6.0

### Minor Changes

- [#131981](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131981)
  [`ac354a1b52112`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ac354a1b52112) -
  Adds streaming of LLM-generated contextual conversation starters

### Patch Changes

- [#131981](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131981)
  [`32d80ef4b8f70`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32d80ef4b8f70) -
  Change copy capitalization

## 0.5.0

### Minor Changes

- [`e1fa2f4a7dd08`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e1fa2f4a7dd08) -
  [ux] Internal updates to typography.

### Patch Changes

- Updated dependencies

## 0.4.2

### Patch Changes

- [#132411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132411)
  [`097911d8bb135`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/097911d8bb135) -
  Added hidden icon to agent profile

## 0.4.1

### Patch Changes

- [#131878](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131878)
  [`053f5c138b283`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/053f5c138b283) -
  Add hide/show buttons to agent create dropdown

## 0.4.0

### Minor Changes

- [#122546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122546)
  [`b40f5bb07ebcb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b40f5bb07ebcb) -
  Added LLM-generated contextual conversation starters (feature gated)

## 0.3.2

### Patch Changes

- [#129284](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129284)
  [`c469f37faf409`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c469f37faf409) -
  Replace chat button icon with rovo icon

## 0.3.1

### Patch Changes

- Updated dependencies

## 0.3.0

### Minor Changes

- [#129108](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129108)
  [`62b35c6098cf0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/62b35c6098cf0) -
  Use generated agent avatar in browse-agent, view-agent and agent-selector

## 0.2.0

### Minor Changes

- [#129071](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129071)
  [`0ebc7d96cc310`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0ebc7d96cc310) -
  Support forge agent type (THIRD_PARTY) and render profile based on that. Add product and
  experienceId to useViewAgentDetails hook

## 0.1.5

### Patch Changes

- Updated dependencies

## 0.1.4

### Patch Changes

- Updated dependencies

## 0.1.3

### Patch Changes

- [#128206](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128206)
  [`e1d80191eb460`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e1d80191eb460) -
  Adding generated avatar for agent, moving AgentAvatar to rovo-agent-components package
- Updated dependencies

## 0.1.2

### Patch Changes

- [#126478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126478)
  [`09da97621f790`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/09da97621f790) -
  Moving conversation-starters ans ChatPillIcon to rovo-agent-components, created
  ConversationStarterWithAnalytics to be re-exported for internal atlassian consumption

## 0.1.1

### Patch Changes

- [#125026](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125026)
  [`6a0fb797d9383`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a0fb797d9383) -
  Fix not showing loading state if favouriteCount is undefined
- Updated dependencies

## 0.1.0

### Minor Changes

- [#125357](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125357)
  [`b94215c8c2301`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b94215c8c2301) -
  Adding data fetcher and controller for single agent endpoint, added favourites count in view agent
  modal

## 0.0.2

### Patch Changes

- [`b52fe103ff593`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b52fe103ff593) -
  Extracting AgentProfileInfo to atlaskit component and fixing ARI utils
