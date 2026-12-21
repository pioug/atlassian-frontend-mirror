import { AnalyticsStep } from '@atlaskit/adf-schema/steps/analytics';
import { LocalOnlyStep } from '@atlaskit/editor-common/collab-local-only-step';
import type { Step } from '@atlaskit/editor-prosemirror/transform-override';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { Rebaseable } from '@atlaskit/prosemirror-collab';

/**
 * True for a step the collab plugin never sends or rebases: an `AnalyticsStep`, and a `LocalOnlyStep`
 * when `platform_editor_numbered_headings` is on. `prosemirror-history` calls it on the inverted
 * steps of its items, which works because `AnalyticsStep.invert` and `ExternalStateStep.invert`
 * return the same class.
 */
export function isUnsentStep(step: Step): boolean {
	return (
		step instanceof AnalyticsStep ||
		(isExperimentEnabled('platform_editor_numbered_headings') && step instanceof LocalOnlyStep)
	);
}

/**
 * Filter out AnalyticsStep and local-only steps from the steps, so they are never sent or rebased.
 *
 * @param steps Rebaseable steps
 * @returns Rebaseable steps
 * @example
 */
export function filterAnalyticsSteps(steps: Rebaseable[]): Rebaseable[] {
	const filteredSteps = steps.reduce<Rebaseable[]>((acc, rebaseable) => {
		if (!isUnsentStep(rebaseable.step)) {
			acc.push(new Rebaseable(rebaseable.step, rebaseable.inverted, rebaseable.origin));
		}
		return acc;
	}, []);
	return filteredSteps;
}
