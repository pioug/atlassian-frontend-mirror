import { FLAG_COHORT_CODE } from '@atlaskit/feature-gate-js-client/flag-cohort';

import { splitFlagKey } from './split-flag-key';
import { toCohortFields } from './to-cohort-fields';
import type { CohortOf, FeatureFlags } from './types';

/**
 * Cohorts by flag name, as `<code>[:<field>…]` strings such as `t:07iQhwJ9:10`, `x:4pH3Nd1j` or
 * `s:0c7f61dc:b483e451`: the `ufo:fgc` property. Flags with no cohort are left out. A flag with any
 * parameter overridden through Criterion reports the override.
 */
export function getFeatureFlagCohorts(
	flagMaps: readonly FeatureFlags[],
	cohortOf: CohortOf,
): Record<string, string> {
	const cohorts: Record<string, string> = {};
	// Flags whose cohort is an override, by code rather than by the serialised string, so the rule
	// holds whatever fields an override cohort carries.
	const overridden = new Set<string>();
	for (const flags of flagMaps) {
		for (const key of Object.keys(flags)) {
			// The analytics client drops an `undefined` value, so the flag is not in `featureFlags`.
			if (flags[key] === undefined) {
				continue;
			}
			// `cohortOf` caches per key. Only a gate client with cohorts (and so `FLAG_COHORT_CODE`)
			// returns one, so an older client on the page never reaches the constant.
			const cohort = cohortOf(key);
			if (!cohort) {
				continue;
			}
			const [flagName] = splitFlagKey(key);
			if (overridden.has(flagName)) {
				continue;
			}
			// The first cohort found for a flag wins, except that an override always wins.
			const isOverride = cohort.code === FLAG_COHORT_CODE.override;
			if (isOverride || cohorts[flagName] === undefined) {
				cohorts[flagName] = toCohortFields(cohort).join(':');
			}
			if (isOverride) {
				overridden.add(flagName);
			}
		}
	}
	return cohorts;
}
