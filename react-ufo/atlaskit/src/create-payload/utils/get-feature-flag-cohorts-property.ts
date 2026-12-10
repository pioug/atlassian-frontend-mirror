import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { InteractionMetrics } from '../../common';
import { getConfig } from '../../config';
import { createCohortResolver } from './feature-flag-cohorts/create-cohort-resolver';
import { getFeatureFlagCohorts } from './feature-flag-cohorts/get-feature-flag-cohorts';
import { filterReportedFlags } from './feature-flag-reporter/filter-reported-flags';

/**
 * Behind `platform_ufo_ff_cohorts_sidecar`, the `ufo:fgc` property: the cohort (test, control, FFP
 * split, experiment group or override) of each flag in a rollout, by flag name, so performance can
 * be compared by arm without joining exposures. It goes next to `featureFlags`. The UFO pipeline
 * only keeps the properties it knows, so it stores `ufo:fgc` once it maps it (perf-portal-monorepo
 * `ufo-events`).
 *
 * A product opts in with its `featureFlagReporter.cohorts` option: `true` reports every cohort, and
 * a filter keeps the cohorts it returns `true` for. Pass the flags before the `values` filter, so a
 * flag whose value isn't sent still reports its cohort.
 *
 * It takes both keys to add the property: the gate and the product's opt-in. With the gate off, no
 * opt-in (no option, or `cohorts: false`), or no feature flags, it is `{}`: no property is added and
 * no cohort is resolved, so the payload is the one sent before cohorts existed. Once a product opts
 * in, the property is `{}` when no flag has a cohort, so analysis can tell "in no rollout" from
 * "not reporting".
 */
export function getFeatureFlagCohortsProperty(featureFlags: InteractionMetrics['featureFlags']): {
	'ufo:fgc'?: Record<string, string>;
} {
	if (!featureFlags || !fg('platform_ufo_ff_cohorts_sidecar')) {
		return {};
	}
	const option = getConfig()?.featureFlagReporter?.cohorts;
	if (option === undefined || option === false) {
		return {};
	}
	const cohorts = getFeatureFlagCohorts(
		[featureFlags.prior, featureFlags.during],
		createCohortResolver(),
	);
	return { 'ufo:fgc': filterReportedFlags(cohorts, option) ?? {} };
}
