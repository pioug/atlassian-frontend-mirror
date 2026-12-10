import type { StatsigBootstrapValues } from './flagCohort';
import { lookupStatsigEvaluation } from './lookupStatsigEvaluation';

/** Whether the bootstrap values have a gate of this name, so its name is not an experiment's. */
export const hasStatsigGate = (values: StatsigBootstrapValues, name: string): boolean =>
	lookupStatsigEvaluation(values.feature_gates, name) !== undefined;
