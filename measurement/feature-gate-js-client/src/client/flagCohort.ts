/**
 * The one-letter code of each {@link FlagCohort}, as React UFO sends it in `ufo:fgc`. The UFO
 * pipeline (`packages/ufo-events` in perf-portal-monorepo) stores the strings as sent, so a new code
 * needs no pipeline change, but document it for analysis before sending it.
 */
export const FLAG_COHORT_CODE = {
	/** Passed a percentage rollout rule. */
	test: 't',
	/** Failed a percentage rollout rule. */
	control: 'c',
	/** Inside an FFP stable split's allocation (`ss_cohort_match`). */
	ffpSplit: 's',
	/** Outside an FFP stable split's allocation (`ss_not_allocated`). */
	ffpNotAllocated: 'n',
	/** Allocated to a Statsig experiment group. */
	experiment: 'x',
	/** A local or Criterion override served the value. */
	override: 'o',
} as const;

export type FlagCohortCode = (typeof FLAG_COHORT_CODE)[keyof typeof FLAG_COHORT_CODE];

/**
 * Where the current user sits for one flag, for performance telemetry. `undefined` means "other":
 * the flag is not in a live percentage rollout or experiment for this user.
 *
 * - `t` / `c`: test or control of a percentage rollout. `pct` is the rule's pass percentage, so an
 *   analysis can stay within one rollout step. `rule` is a short ID of the rule, so two partial rules
 *   of one gate (say free and enterprise tenants, each at 10%) stay separate arms.
 * - `s` / `n`: a Feature Flag Platform (FFP) stable split, inside (`ss_cohort_match`) or outside
 *   (`ss_not_allocated`) the rule's allocation, with short IDs of the rule and of the variation it
 *   served. The payload carries neither the rule's allocation nor its weights, so the analysis
 *   classifies arms per rule ID, from the rule's definition in Switcheroo.
 * - `x`: allocated to a Statsig experiment, with a short ID of the group. An ID, not the group name,
 *   so renaming a group keeps its arm, and a name never costs payload bytes.
 * - `o`: a local or Criterion override served the value, so the user is in no clean arm.
 *
 * Anything else, including an FFP holdout, an A/A test or a match reason FFP adds later, is "other".
 */
export type FlagCohort =
	| {
			readonly code: typeof FLAG_COHORT_CODE.test | typeof FLAG_COHORT_CODE.control;
			readonly pct: number;
			readonly rule: string;
	  }
	| {
			readonly code: typeof FLAG_COHORT_CODE.ffpSplit | typeof FLAG_COHORT_CODE.ffpNotAllocated;
			readonly rule: string;
			readonly variation?: string;
	  }
	| { readonly code: typeof FLAG_COHORT_CODE.experiment; readonly group: string }
	| { readonly code: typeof FLAG_COHORT_CODE.override };

/**
 * Reads the cohort of one flag, as `FeatureGates.getFlagCohort` does, for the values applied when it
 * was created. See `FeatureGates.createFlagCohortReader`.
 */
export type FlagCohortReader = (name: string, parameterName?: string) => FlagCohort | undefined;

export type StatsigEvaluation = Readonly<Record<string, unknown>>;

/** The parts of a Statsig initialize response (v1 or `init-v2`) that cohorts are read from. */
export interface StatsigBootstrapValues {
	readonly response_format?: unknown;
	readonly hash_used?: unknown;
	readonly feature_gates?: Readonly<Record<string, StatsigEvaluation>>;
	readonly dynamic_configs?: Readonly<Record<string, StatsigEvaluation>>;
}
