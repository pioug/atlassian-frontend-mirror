import { FLAG_COHORT_CODE, type FlagCohort } from '@atlaskit/feature-gate-js-client/flag-cohort';

/**
 * The cohort's code and fields, in the order they follow the value: `t`/`c` → rule, pct; `s`/`n` →
 * rule, variation; `x` → group ID; `o` → nothing. The codes are `FLAG_COHORT_CODE`.
 */
export const toCohortFields = (cohort: FlagCohort): readonly (string | number)[] => {
	switch (cohort.code) {
		case FLAG_COHORT_CODE.test:
		case FLAG_COHORT_CODE.control:
			return [cohort.code, cohort.rule, cohort.pct];
		case FLAG_COHORT_CODE.ffpSplit:
		case FLAG_COHORT_CODE.ffpNotAllocated:
			return cohort.variation
				? [cohort.code, cohort.rule, cohort.variation]
				: [cohort.code, cohort.rule];
		case FLAG_COHORT_CODE.experiment:
			return [cohort.code, cohort.group];
		default:
			return [cohort.code];
	}
};
