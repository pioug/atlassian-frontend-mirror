import { setExperimentValueResolverInternal } from './_internal/experiment-value-resolver-store';
import type { ExperimentValueResolver } from './_internal/types';

export type { ExperimentValueResolver } from './_internal/types';

/** Registers a product experiment resolver used before the built-in Statsig read; `null` clears it. */
export function setExperimentValueResolver(resolver: ExperimentValueResolver | null): void {
	setExperimentValueResolverInternal(resolver);
}
