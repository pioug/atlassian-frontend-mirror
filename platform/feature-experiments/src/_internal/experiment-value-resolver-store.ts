import type { ExperimentValueResolver } from './types';

const PFE_GLOBAL_KEY = '__PLATFORM_FEATURE_EXPERIMENTS__' as const;

type GlobalExperimentVars = {
	[PFE_GLOBAL_KEY]?: {
		experimentValueResolver?: ExperimentValueResolver | null;
	};
};

const getGlobalVar = (): GlobalExperimentVars =>
	// eslint-disable-next-line @typescript-eslint/consistent-type-assertions
	(typeof window !== 'undefined' ? window : globalThis) as unknown as GlobalExperimentVars;

export function getExperimentValueResolver(): ExperimentValueResolver | null | undefined {
	return getGlobalVar()[PFE_GLOBAL_KEY]?.experimentValueResolver;
}

let hasWarnedResolverError = false;

export function setExperimentValueResolverInternal(resolver: ExperimentValueResolver | null): void {
	const globalVar = getGlobalVar();
	globalVar[PFE_GLOBAL_KEY] = { ...globalVar[PFE_GLOBAL_KEY], experimentValueResolver: resolver };
	hasWarnedResolverError = false;
}

export function warnResolverErrorOnce(experimentName: string, error: unknown): void {
	if (hasWarnedResolverError) {
		return;
	}
	hasWarnedResolverError = true;
	// eslint-disable-next-line no-console
	console.warn(
		`[platform-feature-experiments] experiment value resolver threw for ${experimentName}, returning the default value`,
		error,
	);
}
