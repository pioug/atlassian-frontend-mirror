# @atlaskit/agent-color

## 1.2.1

### Patch Changes

- [`e6b673d089da2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6b673d089da2) -
  Enable noUncheckedIndexedAccess type checking.

## 1.2.0

### Minor Changes

- [`171a703263b38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/171a703263b38) -
  Add the remaining named avatar aliases to shared agent colours behind
  rovo_agents_studio_use_agent_color. Separate avatar artwork rendering from colour selection and
  use the selected colour for generated avatar backgrounds and artwork. Retain legacy colour
  selection while the gate is off.

### Patch Changes

- [`171a703263b38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/171a703263b38) -
  Update the owning team to Rovo Agents.

## 1.1.0

### Minor Changes

- [`4ad02bd627f7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ad02bd627f7f) -
  Respect explicit brand active colours and otherwise use the existing gray active diff treatment.
  Preserve Rovo purple active colours and Claude specified light and dark colours. Route contributor
  attribution through shared brand schemes under platform_editor_attributed_version_history,
  platform_editor_show_diff_color_scheme_refactor, platform_editor_agent_mentions and
  platform_editor_agent_telepointer_redesign.

## 1.0.6

### Patch Changes

- [`f61b45e92d642`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f61b45e92d642) -
  Remove retired Daily Brief agent avatar and palette overrides.

## 1.0.5

### Patch Changes

- [`98d6d06eee16d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98d6d06eee16d) -
  Set the content reviewer agent's stable colour to blue.

## 1.0.4

### Patch Changes

- [`dec0b5dd31b2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dec0b5dd31b2f) -
  Add Figma, Lovable, and Replit contributor tags behind
  confluence_ncs_step_diffing_version_history.

## 1.0.3

### Patch Changes

- [`463f291ca4e20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/463f291ca4e20) -
  Select the Amplitude v2 avatar behind a frontend feature gate for the existing Amplitude agent ID,
  and remove the unused versioned agent ID mappings.

## 1.0.2

### Patch Changes

- [`421075b740424`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/421075b740424) -
  Preserve the original Amplitude avatar for existing consumers and register the separate hexagonal
  v2 avatar as `mcp_amplitude_agent_v2`. Match its avatar, brand, and Studio card cover colors to
  the original Amplitude mappings. Declare the v2 avatar props locally to avoid a relative type
  barrel import.

## 1.0.1

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [`b378d1dd86483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b378d1dd86483) -
  Brand ChatGPT contributor tags with the ChatGPT icon and a fixed colour.

  Centralised agent brand metadata in `@atlaskit/agent-color`: added `agent-brand-claude`,
  `agent-brand-chatgpt` and `agent-brand-rovo` colour schemes, and extended
  `getThirdPartyAgentColor` (`./get-third-party-agent-color`) to also resolve the
  `claude`/`chatgpt`/`rovo`/`rovo_chat` aliases and return a canonical display `name`. Removed the
  now-redundant `./chatgpt-brand-color` export (`CHATGPT_BRAND_COLOR`) — its value is now the
  `agent-brand-chatgpt` scheme's `bold`/`boldText` fields, reachable through
  `getThirdPartyAgentColor`.

  `editor-shared-styles` and `editor-plugin-show-diff` now resolve their brand colours and
  contributor-tag names through this shared lookup instead of maintaining their own per-package
  brand tables, with no behaviour change.

## 0.2.1

### Patch Changes

- Updated dependencies

## 0.2.0

### Minor Changes

- [`b2a2413928cac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2a2413928cac) -
  Add shared Studio and third-party agent palettes with theme-responsive colour roles.

### Patch Changes

- Updated dependencies

## 0.1.0

### Minor Changes

- [`a8b0726ce1e34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8b0726ce1e34) -
  Adds shared semantic agent colour resolution and aligns diff history with agent telepointers
  behind `confluence_ncs_step_diffing_version_history`.

## 0.1.0

### Minor Changes

- Adds stable colour selection for agents.
