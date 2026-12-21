import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { addFeatureFlagAccessed } from '@atlaskit/react-ufo/feature-flags-accessed';

import { devOverrides, defaultBooleanExperimentsToTrue } from './dev-overrides-store';
import {
	getExperimentValueResolver,
	warnResolverErrorOnce,
} from './experiment-value-resolver-store';
import type { AssurePrimitives } from './types';

const getTypeName = (value: unknown): string => (Array.isArray(value) ? 'array' : typeof value);

// Same type rule as DynamicConfig.get in @atlaskit/feature-gate-js-client.
function matchesDefaultType<T>(value: unknown, defaultValue: T): value is T {
	return (
		value !== null && (defaultValue == null || getTypeName(value) === getTypeName(defaultValue))
	);
}

export function expValInternal<T>(
	experimentName: string,
	param: string,
	defaultValue: T,
	fireExperimentExposure: boolean,
): AssurePrimitives<T> {
	// Dev-mode override (platform website dev panel, Gemini VR test harness).
	if (devOverrides.has(experimentName)) {
		const overrideParams = devOverrides.get(experimentName) as Record<string, T>;
		const overrideValue = overrideParams[param];
		if (overrideValue !== undefined) {
			addFeatureFlagAccessed(`${experimentName}:${param}`, overrideValue as never);
			return overrideValue as AssurePrimitives<T>;
		}
		return defaultValue as AssurePrimitives<T>;
	}

	if (
		process.env.NODE_ENV !== 'production' &&
		defaultBooleanExperimentsToTrue &&
		param === 'isEnabled' &&
		defaultValue === false
	) {
		return true as AssurePrimitives<T>;
	}

	const resolver = getExperimentValueResolver();
	if (typeof resolver === 'function') {
		let resolvedValue: unknown;
		try {
			resolvedValue = resolver(experimentName, param, defaultValue, { fireExperimentExposure });
		} catch (error) {
			warnResolverErrorOnce(experimentName, error);
			// eslint-disable-next-line @typescript-eslint/consistent-type-assertions
			return defaultValue as AssurePrimitives<T>;
		}
		// `undefined` means the resolver declined, so fall through to the built-in read.
		if (resolvedValue !== undefined) {
			// eslint-disable-next-line @typescript-eslint/consistent-type-assertions
			return (
				matchesDefaultType(resolvedValue, defaultValue) ? resolvedValue : defaultValue
			) as AssurePrimitives<T>;
		}
	}

	// If Statsig is not initialized, return the default.
	if (!FeatureGates.initializeCompleted()) {
		return defaultValue as AssurePrimitives<T>;
	}

	// Live Statsig value.
	const value = FeatureGates.getExperimentValue(experimentName, param, defaultValue, {
		fireExperimentExposure,
	});

	addFeatureFlagAccessed(`${experimentName}:${param}`, value as never);

	return value as AssurePrimitives<T>;
}
