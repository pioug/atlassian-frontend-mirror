import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import type { FlagCohort, FlagCohortReader } from '@atlaskit/feature-gate-js-client/flag-cohort';

import { splitFlagKey } from './split-flag-key';
import type { CohortOf } from './types';

const noCohort: FlagCohortReader = () => undefined;

/**
 * The gate client's reader for the values applied now. It reads the gate client's state once per
 * payload. A gate client on the page that predates cohorts (an older `FeatureGates` bound to the
 * window) has no reader, so no flag gets a cohort.
 */
const createReader = (): FlagCohortReader => {
	try {
		return typeof FeatureGates.createFlagCohortReader === 'function'
			? FeatureGates.createFlagCohortReader()
			: noCohort;
	} catch {
		return noCohort;
	}
};

/**
 * Resolves cohorts through the gate client, once per flag key per payload: a repeated key (a flag
 * in both `prior` and `during`) costs one map lookup. Create one per payload. It never throws.
 */
export function createCohortResolver(): CohortOf {
	const read = createReader();
	const cohorts = new Map<string, FlagCohort | undefined>();
	return (flagKey) => {
		let cohort = cohorts.get(flagKey);
		if (cohort === undefined && !cohorts.has(flagKey)) {
			try {
				const [name, parameterName] = splitFlagKey(flagKey);
				cohort = read(name, parameterName);
			} catch {
				cohort = undefined;
			}
			cohorts.set(flagKey, cohort);
		}
		return cohort;
	};
}
