# @atlaskit/platform-feature-flags

Provides runtime feature gate checks for Platform components.

## Runtime gate checks

`fg()` and `getBooleanFF()` take a gate name as a string and evaluate it through the runtime
feature gate resolver. Declare `@atlaskit/platform-feature-flags` as a dependency of the consuming
package. Gate keys are managed in Statsig and need no `platform-feature-flags` entry in the
consuming package's `package.json`.

See the
[Platform feature gate and experiment guidance](../../../.agents/skills/feature-gates-experiments/SKILL.md)
for target apps and test overrides.

