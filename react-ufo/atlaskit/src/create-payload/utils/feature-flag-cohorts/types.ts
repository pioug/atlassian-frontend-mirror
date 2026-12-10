import type { FlagCohort } from '@atlaskit/feature-gate-js-client/flag-cohort';

import type { FeatureFlagValue } from '../../../feature-flags-accessed';

export type FeatureFlags = Readonly<Record<string, FeatureFlagValue>>;

/**
 * Resolves the cohort of one `featureFlags` key: a gate name, or `<experiment>:<parameter>` for an
 * experiment parameter, so a parameter overridden through Criterion reports an override.
 */
export type CohortOf = (flagKey: string) => FlagCohort | undefined;
