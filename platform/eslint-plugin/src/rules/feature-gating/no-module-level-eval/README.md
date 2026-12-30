# Avoid using feature flags at module level (feature-flags/no-module-level-eval)

Disallow evaluation of feature gates and experiments in global/module scope. Module evaluation can
run before flags are initialized or overridden, caching an incorrect value. Evaluate flags inside
the function or component that uses them instead.

## Examples

👎 Examples of **incorrect** code for this rule: Platform gates and experiments evaluated at module
scope

```tsx
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { expVal } from '@atlaskit/platform-feature-experiments/exp-val';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

const isEnabled = fg('my_gate');
const variant = expVal('my_exp', 'variant', 'control');
const isExperimentOn = isExperimentEnabled('my_exp');
```

👎 Examples of **incorrect** code for this rule: ff is called in module scope

```tsx
import { ff } from '@atlassian/jira-feature-flagging';
import { OldComponent } from './old';
import { NewComponent } from './new';

const isEnabled = ff('is_enabled');

export const Component = ff('is_redesign') ? NewComponent : OldComponent;
```

👎 Examples of **incorrect** code for this rule: `FeatureGates.checkGate` is called in module scope

```tsx
import FeatureGates from '@atlaskit/feature-gate-js-client';
import { OldComponent } from './old';
import { NewComponent } from './new';

const isEnabled = FeatureGates.checkGate('is_enabled');

export const Component = FeatureGates.checkGate('is_redesign') ? NewComponent : OldComponent;
```

👍 Examples of **correct** code: evaluate the gate inside a function/component body

```tsx
import FeatureGates from '@atlaskit/feature-gate-js-client';

export const Container = () => {
	const isEnabled = FeatureGates.checkGate('is_enabled');
};
```

👍 Examples of **correct** code to feature flag components: use ComponentWithFF

```tsx
import { ff } from '@atlassian/jira-feature-flagging';
import { ComponentWithFF } from '@atlassian/jira-feature-flagging-utils';

export const Container = () => {
	const isEnabled = ff('is_enabled');
};

export const Component = ComponentWithFF('is_redesign', NewComponent, OldComponent);
```

👍 Examples of **correct** code to feature flag functions: use functionWithCondition

```tsx
import { ff } from '@atlassian/jira-feature-flagging';
import { functionWithCondition } from '@atlassian/jira-feature-flagging-utils';

const selectorOld = createSelector(
	permissionsSelector,
	(permissions: Permissions): boolean => permissions.canCreateChildren,
);

// Change the signature of the selector by adding new arguments
const selectorNew = createSelector(
	permissionsSelector,
	supportedChildIssueTypesSelector,
	(permissions: Permissions, supportedChildIssueTypes: IssueTypeForHierarchyLevel[]): boolean =>
		permissions.canCreateChildren && !!supportedChildIssueTypes.length,
);

export const selector = functionWithCondition(() => ff('is_enabled'), selectorNew, selectorOld);
```
