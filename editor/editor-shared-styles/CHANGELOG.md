# @atlaskit/editor-shared-styles

## 5.2.1

### Patch Changes

- Updated dependencies

## 5.2.0

### Minor Changes

- [`f039487b0e531`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f039487b0e531) -
  Remove the unused `@atlaskit/tmp-editor-statsig` dependency left over from the
  `platform_editor_controls` experiment cleanup. Remove the dead toolbar code that the cleanup left
  behind: unused component props, the text formatting More button, and primary toolbar find group
  configuration that never rendered.

## 5.1.7

### Patch Changes

- [`dc4bf5ef54cd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc4bf5ef54cd1) -
  Remove the `control` branches of experiment `platform_editor_controls`; the editor controls
  (`variant1`) experience is now permanent.

## 5.1.6

### Patch Changes

- Updated dependencies

## 5.1.5

### Patch Changes

- Updated dependencies

## 5.1.4

### Patch Changes

- Updated dependencies

## 5.1.3

### Patch Changes

- Updated dependencies

## 5.1.2

### Patch Changes

- Updated dependencies

## 5.1.1

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [`202f9b8386f13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/202f9b8386f13) -
  Migrate attributed version history checks to the platform_editor_attributed_version_history
  experiment.

### Patch Changes

- Updated dependencies

## 5.0.7

### Patch Changes

- Updated dependencies

## 5.0.6

### Patch Changes

- Updated dependencies

## 5.0.5

### Patch Changes

- Updated dependencies

## 5.0.4

### Patch Changes

- Updated dependencies

## 5.0.3

### Patch Changes

- Updated dependencies

## 5.0.2

### Patch Changes

- Updated dependencies

## 5.0.1

### Patch Changes

- Updated dependencies

## 5.0.0

### Major Changes

- [`88f6eda39f497`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88f6eda39f497) -
  Resolve agent telepointer colours from supplied display names and stable named IDs instead of
  machine types. Under `confluence_ncs_step_diffing_version_history`, collab-provider carries
  `agentId`, `agentName` and `agentNamedId` from received steps into local agent presence, retaining
  known metadata when later steps omit it. This path uses no profile lookups. Missing presentation
  metadata uses the generic agent palette; human participants keep their existing colours.

  Telepointers identify agent participants from these explicit identity fields rather than
  `agentType` or a human participant's display name.

  `getParticipantColor(id, agentName?, agentNamedId?)` and
  `collabEdit.actions.getAvatarColor(id, agentName?, agentNamedId?)` now accept a resolved display
  name in the second argument. Callers previously passing a machine type should supply the agent's
  name instead, and pass stable named IDs in the third argument. With
  `confluence_ncs_step_diffing_version_history` enabled, named brand metadata takes precedence over
  the display name. With the gate off, brand lookup is disabled. Human callers should continue to
  omit agent metadata.

## 4.6.6

### Patch Changes

- Updated dependencies

## 4.6.5

### Patch Changes

- Updated dependencies

## 4.6.4

### Patch Changes

- Updated dependencies

## 4.6.3

### Patch Changes

- Updated dependencies

## 4.6.2

### Patch Changes

- Updated dependencies

## 4.6.1

### Patch Changes

- Updated dependencies

## 4.6.0

### Minor Changes

- [`1a9b1697e578d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a9b1697e578d) -
  Propagate named agent IDs through suggestion diff attribution so OOTB agent colour overrides are
  applied.

## 4.5.4

### Patch Changes

- Updated dependencies

## 4.5.3

### Patch Changes

- Updated dependencies

## 4.5.2

### Patch Changes

- Updated dependencies

## 4.5.1

### Patch Changes

- Updated dependencies

## 4.5.0

### Minor Changes

- [`4704b3ac83f88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4704b3ac83f88) -
  Treat Antigravity and Copilot as third-party agent brands in show-diff contributor tags, sharing
  the fixed third-party participant colour slot, and render their profile avatar when one is
  available (falling back to the generic agent icon). Shorten the contributor tag fade in and out
  from 600ms to 500ms.

### Patch Changes

- Updated dependencies

## 4.4.12

### Patch Changes

- Updated dependencies

## 4.4.11

### Patch Changes

- Updated dependencies

## 4.4.10

### Patch Changes

- Updated dependencies

## 4.4.9

### Patch Changes

- Updated dependencies

## 4.4.8

### Patch Changes

- Updated dependencies

## 4.4.7

### Patch Changes

- Updated dependencies

## 4.4.6

### Patch Changes

- Updated dependencies

## 4.4.5

### Patch Changes

- Updated dependencies

## 4.4.4

### Patch Changes

- Updated dependencies

## 4.4.3

### Patch Changes

- Updated dependencies

## 4.4.2

### Patch Changes

- Updated dependencies

## 4.4.1

### Patch Changes

- Updated dependencies

## 4.4.0

### Minor Changes

- [`1b8ffa1d31cb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b8ffa1d31cb6) -
  Treat Amplitude, Cortex, Databricks, Gemini, Manus and Slack as third-party agent brands alongside
  Figma, Lovable and Replit: they resolve from the attribution agent type, share the fixed
  third-party participant colour slot, and show their profile avatar in the contributor tag, like
  Figma, Lovable and Replit.

## 4.3.46

### Patch Changes

- Updated dependencies

## 4.3.45

### Patch Changes

- Updated dependencies

## 4.3.44

### Patch Changes

- Updated dependencies

## 4.3.43

### Patch Changes

- Updated dependencies

## 4.3.42

### Patch Changes

- Updated dependencies

## 4.3.41

### Patch Changes

- Updated dependencies

## 4.3.40

### Patch Changes

- Updated dependencies

## 4.3.39

### Patch Changes

- Updated dependencies

## 4.3.38

### Patch Changes

- Updated dependencies

## 4.3.37

### Patch Changes

- Updated dependencies

## 4.3.36

### Patch Changes

- Updated dependencies

## 4.3.35

### Patch Changes

- Updated dependencies

## 4.3.34

### Patch Changes

- Updated dependencies

## 4.3.33

### Patch Changes

- Updated dependencies

## 4.3.32

### Patch Changes

- [`6728bb1f412c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6728bb1f412c2) -
  Remove the unused `platform_editor_toolbar_aifc` experiment registration and temporary-only
  runtime branches, preserve toolbar treatments owned by `platform_editor_ai_aifc_streaming` or
  `aifc_create_enabled`, retain the control experience when those checks are disabled, and correctly
  hide decorative Rovo toolbar icons from assistive technology.
- Updated dependencies

## 4.3.31

### Patch Changes

- Updated dependencies

## 4.3.30

### Patch Changes

- Updated dependencies

## 4.3.29

### Patch Changes

- Updated dependencies

## 4.3.28

### Patch Changes

- Updated dependencies

## 4.3.27

### Patch Changes

- [`dec0b5dd31b2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dec0b5dd31b2f) -
  Add Figma, Lovable, and Replit contributor tags behind
  confluence_ncs_step_diffing_version_history.
- Updated dependencies

## 4.3.26

### Patch Changes

- Updated dependencies

## 4.3.25

### Patch Changes

- Updated dependencies

## 4.3.24

### Patch Changes

- [`6fc3ffdbe2bf3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fc3ffdbe2bf3) -
  Use Rovo's registered brand colour in its fixed participant palette slot.
- Updated dependencies

## 4.3.23

### Patch Changes

- Updated dependencies

## 4.3.22

### Patch Changes

- Updated dependencies

## 4.3.21

### Patch Changes

- Updated dependencies

## 4.3.20

### Patch Changes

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

- Updated dependencies

## 4.3.19

### Patch Changes

- Updated dependencies

## 4.3.18

### Patch Changes

- [`05f62aecc1387`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05f62aecc1387) -
  Use the lime diff colour for agents assigned the lime Agent Studio colour.

## 4.3.17

### Patch Changes

- Updated dependencies

## 4.3.16

### Patch Changes

- Updated dependencies

## 4.3.15

### Patch Changes

- [`1351b0fb49e7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1351b0fb49e7d) -
  Support branded Claude and ChatGPT contributor tags, use the ChatGPT Presence artwork, and assign
  Claude and ChatGPT their fixed orange and gray diff colours.

## 4.3.14

### Patch Changes

- Updated dependencies

## 4.3.13

### Patch Changes

- [`5ea393c04c702`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ea393c04c702) -
  [ux] Reserve red for deleted content: telepointers and collab avatars now skip the red participant
  palette slots. Behind `confluence_ncs_step_diffing_version_history`.
- Updated dependencies

## 4.3.12

### Patch Changes

- Updated dependencies

## 4.3.11

### Patch Changes

- Updated dependencies

## 4.3.10

### Patch Changes

- Updated dependencies

## 4.3.9

### Patch Changes

- Updated dependencies

## 4.3.8

### Patch Changes

- Updated dependencies

## 4.3.7

### Patch Changes

- Updated dependencies

## 4.3.6

### Patch Changes

- Updated dependencies

## 4.3.5

### Patch Changes

- [`3f76a4ffe41c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f76a4ffe41c8) -
  Cleanup `platform_editor_controls_increase_full_page_gutter` and the fully rolled-out
  `platform_editor_controls` checks directly stacked with it, retaining the larger full-page gutter
  permanently. Other controls experiment checks remain for iterative cleanup.

## 4.3.4

### Patch Changes

- Updated dependencies

## 4.3.3

### Patch Changes

- Updated dependencies

## 4.3.2

### Patch Changes

- Updated dependencies

## 4.3.1

### Patch Changes

- Updated dependencies

## 4.3.0

### Minor Changes

- [`a8b0726ce1e34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8b0726ce1e34) -
  Adds shared semantic agent colour resolution and aligns diff history with agent telepointers
  behind `confluence_ncs_step_diffing_version_history`.

### Patch Changes

- Updated dependencies

## 4.2.2

### Patch Changes

- Updated dependencies

## 4.2.1

### Patch Changes

- Updated dependencies

## 4.2.0

### Minor Changes

- [`920a9bc294e07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/920a9bc294e07) -
  Show names for supported external agents, plus Claude branding and its consistent orange diff
  colour. Share the Claude colour override through getParticipantColor for diff attribution and
  collaboration telepointers behind confluence_ncs_step_diffing_version_history.

### Patch Changes

- Updated dependencies

## 4.1.17

### Patch Changes

- Updated dependencies

## 4.1.16

### Patch Changes

- Updated dependencies

## 4.1.15

### Patch Changes

- Updated dependencies

## 4.1.14

### Patch Changes

- Updated dependencies

## 4.1.13

### Patch Changes

- Updated dependencies

## 4.1.12

### Patch Changes

- Updated dependencies

## 4.1.11

### Patch Changes

- Updated dependencies

## 4.1.10

### Patch Changes

- Updated dependencies

## 4.1.9

### Patch Changes

- Updated dependencies

## 4.1.8

### Patch Changes

- Updated dependencies

## 4.1.7

### Patch Changes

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

- Updated dependencies

## 4.1.1

### Patch Changes

- Updated dependencies

## 4.1.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 4.0.67

### Patch Changes

- Updated dependencies

## 4.0.66

### Patch Changes

- Updated dependencies

## 4.0.65

### Patch Changes

- Updated dependencies

## 4.0.64

### Patch Changes

- Updated dependencies

## 4.0.63

### Patch Changes

- Updated dependencies

## 4.0.62

### Patch Changes

- Updated dependencies

## 4.0.61

### Patch Changes

- Updated dependencies

## 4.0.60

### Patch Changes

- Updated dependencies

## 4.0.59

### Patch Changes

- Updated dependencies

## 4.0.58

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 4.0.57

### Patch Changes

- Updated dependencies

## 4.0.56

### Patch Changes

- Updated dependencies

## 4.0.55

### Patch Changes

- Updated dependencies

## 4.0.54

### Patch Changes

- Updated dependencies

## 4.0.53

### Patch Changes

- Updated dependencies

## 4.0.52

### Patch Changes

- Updated dependencies

## 4.0.51

### Patch Changes

- Updated dependencies

## 4.0.50

### Patch Changes

- Updated dependencies

## 4.0.49

### Patch Changes

- Updated dependencies

## 4.0.48

### Patch Changes

- Updated dependencies

## 4.0.47

### Patch Changes

- Updated dependencies

## 4.0.46

### Patch Changes

- Updated dependencies

## 4.0.45

### Patch Changes

- Updated dependencies

## 4.0.44

### Patch Changes

- Updated dependencies

## 4.0.43

### Patch Changes

- Updated dependencies

## 4.0.42

### Patch Changes

- Updated dependencies

## 4.0.41

### Patch Changes

- Updated dependencies

## 4.0.40

### Patch Changes

- Updated dependencies

## 4.0.39

### Patch Changes

- Updated dependencies

## 4.0.38

### Patch Changes

- Updated dependencies

## 4.0.37

### Patch Changes

- Updated dependencies

## 4.0.36

### Patch Changes

- Updated dependencies

## 4.0.35

### Patch Changes

- Updated dependencies

## 4.0.34

### Patch Changes

- Updated dependencies

## 4.0.33

### Patch Changes

- Updated dependencies

## 4.0.32

### Patch Changes

- Updated dependencies

## 4.0.31

### Patch Changes

- Updated dependencies

## 4.0.30

### Patch Changes

- [`00f3166426df4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00f3166426df4) -
  adopt cssMapScoped for editor core compiled css migration
- Updated dependencies

## 4.0.29

### Patch Changes

- Updated dependencies

## 4.0.28

### Patch Changes

- Updated dependencies

## 4.0.27

### Patch Changes

- Updated dependencies

## 4.0.26

### Patch Changes

- Updated dependencies

## 4.0.25

### Patch Changes

- Updated dependencies

## 4.0.24

### Patch Changes

- Updated dependencies

## 4.0.23

### Patch Changes

- Updated dependencies

## 4.0.22

### Patch Changes

- Updated dependencies

## 4.0.21

### Patch Changes

- Updated dependencies

## 4.0.20

### Patch Changes

- Updated dependencies

## 4.0.19

### Patch Changes

- Updated dependencies

## 4.0.18

### Patch Changes

- Updated dependencies

## 4.0.17

### Patch Changes

- Updated dependencies

## 4.0.16

### Patch Changes

- Updated dependencies

## 4.0.15

### Patch Changes

- Updated dependencies

## 4.0.14

### Patch Changes

- Updated dependencies

## 4.0.13

### Patch Changes

- Updated dependencies

## 4.0.12

### Patch Changes

- Updated dependencies

## 4.0.11

### Patch Changes

- Updated dependencies

## 4.0.10

### Patch Changes

- Updated dependencies

## 4.0.9

### Patch Changes

- Updated dependencies

## 4.0.8

### Patch Changes

- Updated dependencies

## 4.0.7

### Patch Changes

- Updated dependencies

## 4.0.6

### Patch Changes

- Updated dependencies

## 4.0.5

### Patch Changes

- Updated dependencies

## 4.0.4

### Patch Changes

- Updated dependencies

## 4.0.3

### Patch Changes

- Updated dependencies

## 4.0.2

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- Updated dependencies

## 4.0.0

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

## 3.11.24

### Patch Changes

- Updated dependencies

## 3.11.23

### Patch Changes

- Updated dependencies

## 3.11.22

### Patch Changes

- Updated dependencies

## 3.11.21

### Patch Changes

- Updated dependencies

## 3.11.20

### Patch Changes

- Updated dependencies

## 3.11.19

### Patch Changes

- Updated dependencies

## 3.11.18

### Patch Changes

- Updated dependencies

## 3.11.17

### Patch Changes

- Updated dependencies

## 3.11.16

### Patch Changes

- Updated dependencies

## 3.11.15

### Patch Changes

- Updated dependencies

## 3.11.14

### Patch Changes

- Updated dependencies

## 3.11.13

### Patch Changes

- Updated dependencies

## 3.11.12

### Patch Changes

- Updated dependencies

## 3.11.11

### Patch Changes

- Updated dependencies

## 3.11.10

### Patch Changes

- [`ae8f78f39a5d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae8f78f39a5d2) -
  Fix white masking wrapper (from sticky headers) visible when tables are nested inside coloured
  panels
- Updated dependencies

## 3.11.9

### Patch Changes

- Updated dependencies

## 3.11.8

### Patch Changes

- Updated dependencies

## 3.11.7

### Patch Changes

- Updated dependencies

## 3.11.6

### Patch Changes

- Updated dependencies

## 3.11.5

### Patch Changes

- Updated dependencies

## 3.11.4

### Patch Changes

- Updated dependencies

## 3.11.3

### Patch Changes

- Updated dependencies

## 3.11.2

### Patch Changes

- Updated dependencies

## 3.11.1

### Patch Changes

- Updated dependencies

## 3.11.0

### Minor Changes

- [`7b2ab46c79d94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2ab46c79d94) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 3.10.74

### Patch Changes

- Updated dependencies

## 3.10.73

### Patch Changes

- Updated dependencies

## 3.10.72

### Patch Changes

- Updated dependencies

## 3.10.71

### Patch Changes

- Updated dependencies

## 3.10.70

### Patch Changes

- Updated dependencies

## 3.10.69

### Patch Changes

- Updated dependencies

## 3.10.68

### Patch Changes

- Updated dependencies

## 3.10.67

### Patch Changes

- Updated dependencies

## 3.10.66

### Patch Changes

- Updated dependencies

## 3.10.65

### Patch Changes

- Updated dependencies

## 3.10.64

### Patch Changes

- Updated dependencies

## 3.10.63

### Patch Changes

- Updated dependencies

## 3.10.62

### Patch Changes

- Updated dependencies

## 3.10.61

### Patch Changes

- Updated dependencies

## 3.10.60

### Patch Changes

- Updated dependencies

## 3.10.59

### Patch Changes

- Updated dependencies

## 3.10.58

### Patch Changes

- Updated dependencies

## 3.10.57

### Patch Changes

- Updated dependencies

## 3.10.56

### Patch Changes

- Updated dependencies

## 3.10.55

### Patch Changes

- Updated dependencies

## 3.10.54

### Patch Changes

- Updated dependencies

## 3.10.53

### Patch Changes

- Updated dependencies

## 3.10.52

### Patch Changes

- Updated dependencies

## 3.10.51

### Patch Changes

- Updated dependencies

## 3.10.50

### Patch Changes

- Updated dependencies

## 3.10.49

### Patch Changes

- Updated dependencies

## 3.10.48

### Patch Changes

- Updated dependencies

## 3.10.47

### Patch Changes

- Updated dependencies

## 3.10.46

### Patch Changes

- Updated dependencies

## 3.10.45

### Patch Changes

- Updated dependencies

## 3.10.44

### Patch Changes

- Updated dependencies

## 3.10.43

### Patch Changes

- Updated dependencies

## 3.10.42

### Patch Changes

- Updated dependencies

## 3.10.41

### Patch Changes

- Updated dependencies

## 3.10.40

### Patch Changes

- Updated dependencies

## 3.10.39

### Patch Changes

- Updated dependencies

## 3.10.38

### Patch Changes

- Updated dependencies

## 3.10.37

### Patch Changes

- [`0f4a08b633f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f4a08b633f6e) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`

## 3.10.36

### Patch Changes

- Updated dependencies

## 3.10.35

### Patch Changes

- Updated dependencies

## 3.10.34

### Patch Changes

- Updated dependencies

## 3.10.33

### Patch Changes

- Updated dependencies

## 3.10.32

### Patch Changes

- Updated dependencies

## 3.10.31

### Patch Changes

- Updated dependencies

## 3.10.30

### Patch Changes

- Updated dependencies

## 3.10.29

### Patch Changes

- Updated dependencies

## 3.10.28

### Patch Changes

- Updated dependencies

## 3.10.27

### Patch Changes

- Updated dependencies

## 3.10.26

### Patch Changes

- Updated dependencies

## 3.10.25

### Patch Changes

- Updated dependencies

## 3.10.24

### Patch Changes

- Updated dependencies

## 3.10.23

### Patch Changes

- Updated dependencies

## 3.10.22

### Patch Changes

- Updated dependencies

## 3.10.21

### Patch Changes

- Updated dependencies

## 3.10.20

### Patch Changes

- Updated dependencies

## 3.10.19

### Patch Changes

- Updated dependencies

## 3.10.18

### Patch Changes

- Updated dependencies

## 3.10.17

### Patch Changes

- Updated dependencies

## 3.10.16

### Patch Changes

- Updated dependencies

## 3.10.15

### Patch Changes

- Updated dependencies

## 3.10.14

### Patch Changes

- Updated dependencies

## 3.10.13

### Patch Changes

- Updated dependencies

## 3.10.12

### Patch Changes

- Updated dependencies

## 3.10.11

### Patch Changes

- Updated dependencies

## 3.10.10

### Patch Changes

- Updated dependencies

## 3.10.9

### Patch Changes

- Updated dependencies

## 3.10.8

### Patch Changes

- Updated dependencies

## 3.10.7

### Patch Changes

- [`6e8029473620b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e8029473620b) -
  [EDITOR-4496] clean up experiment platform_editor_toolbar_aifc_patch_3 and remove view-mode plugin
  dependency from loom plugin
- Updated dependencies

## 3.10.6

### Patch Changes

- Updated dependencies

## 3.10.5

### Patch Changes

- Updated dependencies

## 3.10.4

### Patch Changes

- Updated dependencies

## 3.10.3

### Patch Changes

- Updated dependencies

## 3.10.2

### Patch Changes

- [`f910a750d2d52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f910a750d2d52) -
  Moving all references to aifc_create_enabled FG over to a new seperately controlled
  platform_editor_ai_aifc_streaming gate
- Updated dependencies

## 3.10.1

### Patch Changes

- [`d155989f1f294`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d155989f1f294) -
  [ux] EDITOR-2885 Add max-width styles for "max" width appearance in renderer

## 3.10.0

### Minor Changes

- [`81ac927e830b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81ac927e830b5) -
  [ux] EDITOR-2866: Add max-width support and guideline wiring for node custom resizers

## 3.9.0

### Minor Changes

- [`f79abec64be13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f79abec64be13) -
  [EDITOR-2624] Add max width mode for ultra wide monitors to the Editor and Renderer

### Patch Changes

- Updated dependencies

## 3.8.1

### Patch Changes

- Updated dependencies

## 3.8.0

### Minor Changes

- [`668649eea2f53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/668649eea2f53) -
  [ux] EDITOR-2261 Toggles number column numbering sizing to match editor contentMode

## 3.7.3

### Patch Changes

- Updated dependencies

## 3.7.2

### Patch Changes

- [`c8fcf531a86b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8fcf531a86b8) -
  [ux] Scale status in smart link inside excerpt when content in dense mode

## 3.7.1

### Patch Changes

- [`83f9f7557b327`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83f9f7557b327) -
  [EDITOR-2007] Scale paragraph margins based on paragraph size
- Updated dependencies

## 3.7.0

### Minor Changes

- [`ef001bf65d48f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef001bf65d48f) -
  Remove usage of `platform_editor_toolbar_aifc` inside editor packages - instead rely on checking
  for new toolbar plugin option, make `enableNewToolbarExperience` mandatory for consumers to opt in
  to new toolbar experience
- [`2a9e8a0692fdc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a9e8a0692fdc) -
  [NO-ISSUE] Switch from using `cc_editor_ai_content_mode` param `baseFontSize` to having a proper
  variable we can use for the sizing

## 3.6.8

### Patch Changes

- Updated dependencies

## 3.6.7

### Patch Changes

- [`0eac5a71c3834`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0eac5a71c3834) -
  [ED-29037] Fix dynamic buttons (e.g. text style) in full page primary toolbar flickers during the
  initial load
- Updated dependencies

## 3.6.6

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 3.6.5

### Patch Changes

- Updated dependencies

## 3.6.4

### Patch Changes

- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 3.6.3

### Patch Changes

- [`098cfbb01dc36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/098cfbb01dc36) -
  Add missing npmignore files to remove unnecessary files from published package

## 3.6.2

### Patch Changes

- Updated dependencies

## 3.6.1

### Patch Changes

- Updated dependencies

## 3.6.0

### Minor Changes

- [#197477](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197477)
  [`48c9b1edbf876`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48c9b1edbf876) -
  Include additional color mappings for SVG backgrounds

## 3.5.3

### Patch Changes

- Updated dependencies

## 3.5.2

### Patch Changes

- [`373e833d95d52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/373e833d95d52) -
  [ux] COMMIT-19456:Fix forge app coords bug

## 3.5.1

### Patch Changes

- [#188277](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188277)
  [`9e6d67b625ac9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e6d67b625ac9) -
  [ux] Hides drag controls for all nodes and resize handles on expands and layouts on narrow
  screens.
- Updated dependencies

## 3.5.0

### Minor Changes

- [#185940](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185940)
  [`456bee393c4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/456bee393c4d3) -
  [ux] When editor-area is less than 768px wide, we reduce editor gutters to 24px in Full-page
  editor.

### Patch Changes

- Updated dependencies

## 3.4.10

### Patch Changes

- Updated dependencies

## 3.4.9

### Patch Changes

- [#176901](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176901)
  [`501b9262a675a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/501b9262a675a) -
  clean up feature flag live_pages_content_jump_mitigation

## 3.4.8

### Patch Changes

- Updated dependencies

## 3.4.7

### Patch Changes

- Updated dependencies

## 3.4.6

### Patch Changes

- Updated dependencies

## 3.4.5

### Patch Changes

- Updated dependencies

## 3.4.4

### Patch Changes

- Updated dependencies

## 3.4.3

### Patch Changes

- [#137211](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137211)
  [`d00cb55d6fa4b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d00cb55d6fa4b) -
  [ux] ED27118 Increase pull page editor gutter to allow more space for new floating insert button -
  https://hello.atlassian.net/wiki/spaces/EDITOR/pages/5120694962/Editor+DACI+New+insert+button+and+full-width+screens+2.0

## 3.4.2

### Patch Changes

- Updated dependencies

## 3.4.1

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 3.4.0

### Minor Changes

- [#117777](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117777)
  [`6d31e7761757c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d31e7761757c) -
  [ux] ED-26722 Update header area spacing to avoid layout shift when hiding top toolbar

## 3.3.1

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [#114486](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114486)
  [`bd89d7bfae0c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bd89d7bfae0c1) -
  @atlaskit/editor-shared-styles adds an export `akEditorSelectedBoldBoxShadow` recently, which
  should be minor change and causes trouble for Jira and Atlas/townsquare when bumping editor-core.
  This PR triggers a minor bump for @atlaskit/editor-shared-styles

## 3.2.4

### Patch Changes

- Updated dependencies

## 3.2.3

### Patch Changes

- Updated dependencies

## 3.2.2

### Patch Changes

- [#181108](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/181108)
  [`53b2e808822aa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53b2e808822aa) -
  ED-26039 Update status lozenge styles with white bortder and greater boxshadow

## 3.2.1

### Patch Changes

- [#163855](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163855)
  [`893dd8380fd30`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/893dd8380fd30) -
  [ux] Cleaned up FF platform.confluence.frontend.narrow-full-page-editor-toolbar

## 3.2.0

### Minor Changes

- [#159546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159546)
  [`e2dc2f10636c6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e2dc2f10636c6) -
  [ux] Layout responsiveness in renderer

## 3.1.2

### Patch Changes

- [#156102](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156102)
  [`05bfe209f2801`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/05bfe209f2801) -
  Replace platform.editor.core.increase-full-page-guttering with new FG

## 3.1.1

### Patch Changes

- [#156360](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156360)
  [`482dbb03dbf68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/482dbb03dbf68) -
  Add akEditorWrappedNodeZIndex constant

## 3.1.0

### Minor Changes

- [#155573](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155573)
  [`92ca0dc09c6ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/92ca0dc09c6ac) -
  Create new participantColors constant to be used in future updates to avatar badges and
  telepointers

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [#145684](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145684)
  [`8faa0ce1c97d3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8faa0ce1c97d3) -
  [ux] Removed unused consts and updated colours to use tokens instead of the theme package

## 2.13.5

### Patch Changes

- [#143733](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143733)
  [`db2f2648fd208`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db2f2648fd208) -
  [ux] Removing token fallbacks for styling. For apps supporting tokens this has no difference, for
  those not there may be slight variations in colors to align with tokens.

## 2.13.4

### Patch Changes

- [#137474](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137474)
  [`7ca1c34ebf2d5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7ca1c34ebf2d5) -
  make breakout to use css to fix SSR issue on live edit page

## 2.13.3

### Patch Changes

- [#131374](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131374)
  [`9ef24a0e887b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ef24a0e887b2) -
  Fix type definitions for `any` type in editor-core.

## 2.13.2

### Patch Changes

- Updated dependencies

## 2.13.1

### Patch Changes

- [#121871](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121871)
  [`3d286b2a5bdcb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d286b2a5bdcb) -
  ED-24090 increase guideline z index

## 2.13.0

### Minor Changes

- [#118748](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118748)
  [`10bb9e2def098`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10bb9e2def098) -
  [ux] Reduce media single max width padding for all editors except full page

## 2.12.1

### Patch Changes

- Updated dependencies

## 2.12.0

### Minor Changes

- [#106586](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106586)
  [`82b425248ffe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/82b425248ffe) -
  Make akEditorGutterPadding a function so it can read
  platform.editor.core.increase-full-page-guttering ff to change values

## 2.11.0

### Minor Changes

- [#98803](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98803)
  [`b9d6c4c4f418`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9d6c4c4f418) -
  Added new FULL_PAGE_EDITOR_TOOLBAR_HEIGHT constant to editor-shared-styles.

## 2.10.0

### Minor Changes

- [#86433](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86433)
  [`88ca3b199a49`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/88ca3b199a49) -
  [ux] EDF-412 Collaborators avatars and telepointer colors are tokenised.

## 2.9.3

### Patch Changes

- [#88247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88247)
  [`634a42ea0ca8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/634a42ea0ca8) -
  [ux] Fix webkit scrollbar style so header image can be full width

## 2.9.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 2.9.1

### Patch Changes

- [#73177](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73177)
  [`22452599ed8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22452599ed8f) -
  Move styling for certain packages to tokens.

## 2.9.0

### Minor Changes

- [#64679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64679)
  [`0d0b1219b1b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0d0b1219b1b9) -
  Fix insert column button and line above toolbar popups

## 2.8.3

### Patch Changes

- [#63606](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63606)
  [`196f99e732d6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/196f99e732d6) -
  [ux] Add support for drag handle for sticky header in table

## 2.8.2

### Patch Changes

- [#59829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59829)
  [`3120b36a9f2c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3120b36a9f2c) -
  Converted spacing values to the corresponding space tokens

## 2.8.1

### Patch Changes

- [#41274](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41274)
  [`17ba12fb12b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/17ba12fb12b) - fix
  unnecessarily high z-index so that the vertical scrollbar in Safari does not overlay other layer
  components with z-index below 9999

## 2.8.0

### Minor Changes

- [#39366](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39366)
  [`3aaff60be08`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3aaff60be08) - ED-18988
  Adds classnames and constants for table sticky scrollbar

## 2.7.0

### Minor Changes

- [#40236](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40236)
  [`0b1f816e4fa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b1f816e4fa) - [ux]
  Added akEditorTableHeaderCellBackground to store fallback.

## 2.6.1

### Patch Changes

- [#39154](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39154)
  [`113fcc02759`](https://bitbucket.org/atlassian/atlassian-frontend/commits/113fcc02759) - ED-19433
  Extract Emoji Plugin to its own package

## 2.6.0

### Minor Changes

- [#38223](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38223)
  [`79dc812733f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/79dc812733f) -
  [ED-19293] Exposes a new constant value for table guidelines to align with nodes that are using
  wide layout

## 2.5.0

### Minor Changes

- [#37456](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37456)
  [`638784fa9d5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/638784fa9d5) - force
  dependency bump
- [#37270](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37270)
  [`df488d9b806`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df488d9b806) - [ux]
  Adds a new constant with a zIndex that is used for table sticky header and table cells that are in
  the sticky header

## 2.4.4

### Patch Changes

- [#36845](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36845)
  [`e64541c6fda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e64541c6fda) - [ux]
  [ED-18759] Updated table border, handlebar controls, blanket, icon, icon background and table cell
  options button colour tokens on light and dark theme for table selection and table deletion.
  Borders for Table Floating Contextual Button & Floating toolbar color palette button on dark &
  light theme are also updated.

## 2.4.3

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 2.4.2

### Patch Changes

- [#33771](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33771)
  [`9369cc38a68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9369cc38a68) - Migrated
  use of `gridSize` to space tokens where possible. There is no expected visual or behaviour change.

## 2.4.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 2.4.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 2.3.2

### Patch Changes

- [#27634](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27634)
  [`0d93211414e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0d93211414e) - Updates
  usage of removed design token `utilities.UNSAFE_util.transparent` in favour of its replacement
  `utilities.UNSAFE.transparent`.
- Updated dependencies

## 2.3.1

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 2.3.0

### Minor Changes

- [#28090](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28090)
  [`4fbaeb2a1fd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4fbaeb2a1fd) - DSP-4118
  Updated tokens used to render overflow shadows in code blocks.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  beta). These changes are intended to be interoperable with the legacy theme implementation. Legacy
  dark mode users should expect no visual or breaking changes.

  `overflowShadow` now optionally supports customizing the size of the "covers" that appear over
  shadows when at the edge of content, via `leftCoverWidth` and `rightCoverWidth`, and the shadow
  width via the `width` prop.

## 2.2.5

### Patch Changes

- Updated dependencies

## 2.2.4

### Patch Changes

- Updated dependencies

## 2.2.3

### Patch Changes

- [#26712](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26712)
  [`977ac74443c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/977ac74443c) -
  DSP-7235: Fixes issue with overflow shadows on code blocks due to layered transparent colors.

## 2.2.2

### Patch Changes

- Updated dependencies

## 2.2.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 2.2.0

### Minor Changes

- [#24607](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24607)
  [`73d9a2fa116`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73d9a2fa116) - ED-15568
  Restore table's FloatingContextualMenu, extract utils/UI components

## 2.1.5

### Patch Changes

- [#24004](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24004)
  [`a6df7e823d8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a6df7e823d8) - [ux]
  Fixed trello card overflow issue in table cells & fixed merged table cells selection / hover state
- Updated dependencies

## 2.1.4

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 2.1.3

### Patch Changes

- [#22642](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22642)
  [`450a17a332a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/450a17a332a) - [ux]
  ED-14654: Lower z-index values on editor elements so they do not stick out of the editor and
  interfere with consuming products
- [`30c74c32783`](https://bitbucket.org/atlassian/atlassian-frontend/commits/30c74c32783) - [ux]
  ED-15234: reverts ED-14654 because causing header zindex issues

## 2.1.2

### Patch Changes

- [#21570](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21570)
  [`17480b66f3e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/17480b66f3e) -
  [ux][ed-9943] Fix to have the TypeAhead component appear above the main editor toolbar.
- [`d8b3bc73330`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d8b3bc73330) -
  [ED-14507] Deprecate the allowDynamicTextSizing editor prop and remove all code related to it.
  This feature has been unused since 2020.

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#20721](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20721)
  [`02bfb564e45`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02bfb564e45) - [ux]
  Instrumented `@atlaskit/editor-shared-styles` and partial `@atlaskit/editor-core` with the new
  theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

- [`5ab00fca118`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5ab00fca118) -
  Instrumented `@atlaskit/editor-shared-styles` with the new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

## 2.0.1

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4

## 2.0.0

### Major Changes

- [#19019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19019)
  [`e22509504e8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e22509504e8) - ED-14255
  migrate editor-shared-style to emotion

### Patch Changes

- [`9712e78abb0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9712e78abb0) - ED-14255
  moved some usages of editor-shared-styles to emotion

## 1.6.0

### Minor Changes

- [#14319](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14319)
  [`1a07c1caf61`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1a07c1caf61) -
  CETI-93 - Fixed custom panel icon sizing and alignment when icon render as image

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#10316](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10316)
  [`c2c0160f566`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c2c0160f566) - Bump
  editor-shared-styles to pick up relativeFontSizeToBase16

## 1.4.1

### Patch Changes

- [#9756](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9756)
  [`5c835144ef0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c835144ef0) -
  [ME-741][me-743] Remove PX references in editor packages and modify code block font size.
- Updated dependencies

## 1.4.0

### Minor Changes

- [#9281](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9281)
  [`e2fb7440936`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e2fb7440936) -
  ED-12430: Fix issue with Editor showing double scrollbar when context panel is visible.Update
  context panel to have same height as editor content area when using position absolute styles

## 1.3.0

### Minor Changes

- [#8644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8644)
  [`511a91ad376`](https://bitbucket.org/atlassian/atlassian-frontend/commits/511a91ad376) - [ux]
  ED-12128: Update Context Panel to use set width of 320px and remove 'width' prop. Remove 'width'
  prop from the Context Panel component as we no longer allow dynamic panel width to enforce
  consistency.

  All references to this component can safely remove the 'wdith' prop as it is no longer part of the
  component props.

- [`007103b93e6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/007103b93e6) - [ux]
  ED-11993 Change behaviour of context panel so it will not push content if there is enough space to
  slide out without overlapping. Config panel will keep existing behaviour to push content if there
  isn't enough space to show without overlapping content. Also add width css transition to context
  panel content to mimic "slide in" animation.

  Add new shared const of `akEditorFullWidthLayoutLineLength` which indicates the line length of a
  full-width editor

## 1.2.1

### Patch Changes

- [#7762](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7762)
  [`7d24194b639`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d24194b639) -
  EDM-1717: Fix Safari danger styles for inline smart links

## 1.2.0

### Minor Changes

- [#7170](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7170)
  [`0615a2be97`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0615a2be97) - ED-10441:
  share overflow-shadow helper

## 1.1.7

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 1.1.6

### Patch Changes

- [#6228](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6228)
  [`d6c23f1886`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6c23f1886) - Added dark
  mode support to table cell background colors

## 1.1.5

### Patch Changes

- [#5516](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5516)
  [`7895bfa4f3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7895bfa4f3) - [ux]
  ED-10562 Update selection styles for unsupported content

  Use background colour instead of blanket styling Fix an issue on Safari where text inside
  unsupported content appeared selected when node was selected

## 1.1.4

### Patch Changes

- [#5762](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5762)
  [`34674fa4cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/34674fa4cd) - [ux]
  ED-10780 removed the threshold that enabled responsive changes

## 1.1.3

### Patch Changes

- [#5720](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5720)
  [`a2634b5390`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a2634b5390) - [ux]
  ED-10780 reduced the threshold for responcive toolbar oayout;fixed problem with italic button not
  working when it is in collapse menu.

## 1.1.2

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 1.1.1

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`fbc358206c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fbc358206c) - ED-9125
  ED-8837 Export values for selected border and selected box shadow, and util to disable browser
  text selection
- [`4f217f1d92`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4f217f1d92) - ED-10168
  Add new package @atlaskit/editor-shared-styles

### Patch Changes

- [`b9812b8b35`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9812b8b35) - ED-10004
  improved editor toolbar responsiveness
