import { FLAG_COHORT_CODE, type FlagCohort, type StatsigBootstrapValues } from './flagCohort';
import { lookupStatsigEvaluation } from './lookupStatsigEvaluation';

/** Statsig gate rule IDs for a percentage rollout are `<ruleId>:<pct>:<step>`. */
const PERCENTAGE_RULE = /^([^:]+):(\d+(?:\.\d+)?):\d+$/;

/**
 * How many characters of a rule or experiment group ID to keep: enough to tell one flag's rules or
 * groups apart. For a gate rule, the percentage and step are left out, because they change as the
 * rule is ramped.
 */
const RULE_ID_LENGTH = 8;

/**
 * Cohort for a flag served by Statsig, read from the bootstrap values. It reads the values only, so
 * it never logs an exposure or counts a check. A `sha256`-hashed bootstrap is not supported: its
 * names are found neither as given nor by their DJB2 hash, so it yields `undefined`.
 *
 * `kind: 'configs'` reads an experiment, as `getExperimentValue` does, so a gate of the same name is
 * never reported for it. Without a kind, a gate is read first, then an experiment.
 */
export function statsigFlagCohort(
	values: StatsigBootstrapValues,
	name: string,
	kind?: 'configs',
): FlagCohort | undefined {
	const v2 = values.response_format === 'init-v2';

	const gate = kind === 'configs' ? undefined : lookupStatsigEvaluation(values.feature_gates, name);
	if (gate) {
		const ruleId = v2 ? gate.r : gate.rule_id;
		const match = typeof ruleId === 'string' ? PERCENTAGE_RULE.exec(ruleId) : null;
		const [, rule, pctText] = match ?? [];
		const pct = Number(pctText);
		// A 0% or 100% rule, a targeting rule and the default rule have no comparison arm.
		if (!rule || !(pct > 0 && pct < 100)) {
			return undefined;
		}
		const passed = (v2 ? gate.v : gate.value) === true;
		return {
			code: passed ? FLAG_COHORT_CODE.test : FLAG_COHORT_CODE.control,
			pct,
			rule: rule.slice(0, RULE_ID_LENGTH),
		};
	}

	const config = lookupStatsigEvaluation(values.dynamic_configs, name);
	if (config) {
		const active = (v2 ? config.ea : config.is_experiment_active) === true;
		const allocated = (v2 ? config.ue : config.is_user_in_experiment) === true;
		// The group's ID: `r` in init-v2, `group` in v1. An ID with `:` would break `ufo:fgc` parsing.
		const group = v2 ? config.r : config.group;
		return active && allocated && typeof group === 'string' && group && !group.includes(':')
			? { code: FLAG_COHORT_CODE.experiment, group: group.slice(0, RULE_ID_LENGTH) }
			: undefined;
	}

	return undefined;
}
