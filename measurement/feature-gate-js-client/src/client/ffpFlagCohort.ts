import type { FlagResult } from '@atlaskit/flag-client/types';

import { FLAG_COHORT_CODE, type FlagCohort } from './flagCohort';

/** FFP IDs are UUIDs. Eight hex characters are enough to tell one flag's rules apart. */
const shortId = (id: string | null | undefined): string | undefined =>
	id ? id.replace(/-/g, '').slice(0, 8) : undefined;

/**
 * Cohort for a flag served by FFP, read from its bootstrap result. Only a stable split is a cohort:
 * `ss_cohort_match` (inside the rule's allocation) or `ss_not_allocated` (outside it, on the flag
 * default). Both carry the rule and the variation served, because arms are only comparable within
 * one rule. How a rule's arms compare is left to the analysis:
 * - a split over two or more variations: compare the variations of `s`, which are equal in size;
 * - a split onto one variation, such as a gate migrated from Statsig at X%: `s` is test and `n` is
 *   control.
 *
 * A holdout (`ss_holdout_withheld`), an A/A test and every other reason are "other": they are not
 * an arm of the rule, and a holdout spans many flags.
 */
export function ffpFlagCohort(result: FlagResult): FlagCohort | undefined {
	const { matchReason, ruleId, variationId } = result.metadata;
	switch (matchReason) {
		case 'ss_cohort_match':
		case 'ss_not_allocated': {
			const rule = shortId(ruleId);
			if (!rule) {
				return undefined;
			}
			const variation = shortId(variationId);
			return {
				code:
					matchReason === 'ss_cohort_match'
						? FLAG_COHORT_CODE.ffpSplit
						: FLAG_COHORT_CODE.ffpNotAllocated,
				rule,
				...(variation && { variation }),
			};
		}
		default:
			// Holdouts, no_rules_matched, aa_test_match, migration_deferred and errors have no arm.
			return undefined;
	}
}
