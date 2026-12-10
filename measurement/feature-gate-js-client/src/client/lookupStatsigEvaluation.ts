import { _DJB2 } from '@statsig/client-core';

import type { StatsigEvaluation } from './flagCohort';

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * A flag's evaluation in a Statsig initialize container (`feature_gates` or `dynamic_configs`). Like
 * the Statsig SDK: the plain name first, then its DJB2 hash, whatever `hash_used` says.
 */
export const lookupStatsigEvaluation = (
	table: Readonly<Record<string, StatsigEvaluation>> | undefined,
	name: string,
): StatsigEvaluation | undefined => {
	if (!isRecord(table)) {
		return undefined;
	}
	const has = (key: string) => Object.prototype.hasOwnProperty.call(table, key);
	if (has(name)) {
		const entry = table[name];
		return isRecord(entry) ? entry : undefined;
	}
	// Hash once: this runs for every flag of every React UFO payload.
	const hashed = _DJB2(name);
	const entry = has(hashed) ? table[hashed] : undefined;
	return isRecord(entry) ? entry : undefined;
};
