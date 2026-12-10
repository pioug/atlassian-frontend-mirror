import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { InteractionMetrics } from '../../../common';
import { getConfig } from '../../../config';
import { filterReportedFlags } from './filter-reported-flags';

/**
 * The `featureFlags` the payload sends, after the product's `featureFlagReporter.values` option.
 * With `values: false` the payload has no `featureFlags`. Only read with
 * `platform_ufo_ff_cohorts_sidecar` on; with it off, or no option, the flags are sent as they are.
 * Cohorts are resolved from the flags before this filter, so a flag left out here keeps its cohort.
 */
export function getReportedFeatureFlags(
	featureFlags: InteractionMetrics['featureFlags'],
): InteractionMetrics['featureFlags'] {
	if (!featureFlags || !fg('platform_ufo_ff_cohorts_sidecar')) {
		return featureFlags;
	}
	const option = getConfig()?.featureFlagReporter?.values;
	if (option === undefined || option === true) {
		return featureFlags;
	}
	const prior = filterReportedFlags(featureFlags.prior, option);
	const during = filterReportedFlags(featureFlags.during, option);
	return prior && during ? { prior, during } : undefined;
}
