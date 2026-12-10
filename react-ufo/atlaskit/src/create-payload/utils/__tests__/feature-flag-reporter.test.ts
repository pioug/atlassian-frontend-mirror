import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import type { FlagCohort } from '@atlaskit/feature-gate-js-client/flag-cohort';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { type FeatureFlagReporterConfig, setUFOConfig } from '../../../config';
import { filterReportedFlags } from '../feature-flag-reporter/filter-reported-flags';
import { getReportedFeatureFlags } from '../feature-flag-reporter/get-reported-feature-flags';
import { getFeatureFlagCohortsProperty } from '../get-feature-flag-cohorts-property';

jest.mock('@atlaskit/feature-gate-js-client/feature-gates', () => {
	const getFlagCohort = jest.fn();
	return {
		__esModule: true,
		default: { getFlagCohort, createFlagCohortReader: jest.fn(() => getFlagCohort) },
	};
});

const COHORTS: Record<string, FlagCohort> = {
	rollout_gate: { code: 't', pct: 10, rule: '07iQhwJ9' },
	my_experiment: { code: 'x', group: '4pH3Nd1j' },
};

const mockGetFlagCohort = FeatureGates.getFlagCohort as jest.Mock;

const featureFlags = {
	prior: { rollout_gate: true, shipped_gate: false },
	during: { 'my_experiment:color': 'blue', stale_gate: true },
};

function setReporter(featureFlagReporter?: FeatureFlagReporterConfig) {
	setUFOConfig({ product: 'jira', region: 'unknown', featureFlagReporter });
}

beforeEach(() => {
	mockGetFlagCohort.mockReset();
	(FeatureGates.createFlagCohortReader as jest.Mock).mockClear();
	mockGetFlagCohort.mockImplementation((name: string) => COHORTS[name]);
	setReporter(undefined);
});

describe('filterReportedFlags', () => {
	const flags = { a: 1, b: 2 };

	test('reports every flag with no option or true, as the same object', () => {
		expect(filterReportedFlags(flags, undefined)).toBe(flags);
		expect(filterReportedFlags(flags, true)).toBe(flags);
	});

	test('reports no flags with false', () => {
		expect(filterReportedFlags(flags, false)).toBeUndefined();
	});

	test('reports the flags a filter returns true for, with each name and detail', () => {
		const filter = jest.fn((name: string, detail: number) => name === 'b' && detail === 2);
		expect(filterReportedFlags(flags, filter)).toEqual({ b: 2 });
		expect(filter.mock.calls).toEqual([
			['a', 1],
			['b', 2],
		]);
	});

	test('keeps a flag whose filter throws', () => {
		expect(
			filterReportedFlags(flags, (name) => {
				if (name === 'a') {
					throw new Error('broken');
				}
				return false;
			}),
		).toEqual({ a: 1 });
	});
});

describe('getReportedFeatureFlags', () => {
	test('ignores the option with the gate off', () => {
		failGate('platform_ufo_ff_cohorts_sidecar');
		setReporter({ values: false });
		expect(getReportedFeatureFlags(featureFlags)).toBe(featureFlags);
	});

	test('sends the flags as they are with the gate on and no option', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		expect(getReportedFeatureFlags(featureFlags)).toBe(featureFlags);
	});

	test('sends no featureFlags with values: false', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		setReporter({ values: false });
		expect(getReportedFeatureFlags(featureFlags)).toBeUndefined();
	});

	test('filters prior and during with a values filter', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		setReporter({ values: (name) => !name.startsWith('stale_') && name !== 'shipped_gate' });
		expect(getReportedFeatureFlags(featureFlags)).toEqual({
			prior: { rollout_gate: true },
			during: { 'my_experiment:color': 'blue' },
		});
	});

	test('keeps undefined flags undefined, and reads no gate', () => {
		setReporter({ values: false });
		expect(getReportedFeatureFlags(undefined)).toBeUndefined();
	});
});

describe('featureFlagReporter.cohorts', () => {
	test('ignores cohorts: true with the gate off', () => {
		failGate('platform_ufo_ff_cohorts_sidecar');
		setReporter({ cohorts: true });
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({});
		expect(FeatureGates.createFlagCohortReader).not.toHaveBeenCalled();
	});

	test('adds no property, and resolves no cohort, with the gate on and no opt-in', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		setReporter(undefined);
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({});
		setReporter({ values: false });
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({});
		expect(FeatureGates.createFlagCohortReader).not.toHaveBeenCalled();
	});

	test('adds no property, and resolves no cohort, with cohorts: false', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		setReporter({ cohorts: false });
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({});
		expect(FeatureGates.createFlagCohortReader).not.toHaveBeenCalled();
	});

	test('keeps the cohorts a filter returns true for, by flag name and code', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		const cohorts = jest.fn((_name: string, code: string) => code.startsWith('x:'));
		setReporter({ cohorts });
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({
			'ufo:fgc': { my_experiment: 'x:4pH3Nd1j' },
		});
		expect(cohorts.mock.calls).toEqual([
			['rollout_gate', 't:07iQhwJ9:10'],
			['my_experiment', 'x:4pH3Nd1j'],
		]);
	});

	test('reports cohorts for flags whose values are not sent', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		setReporter({ values: false, cohorts: true });
		expect(getReportedFeatureFlags(featureFlags)).toBeUndefined();
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({
			'ufo:fgc': { rollout_gate: 't:07iQhwJ9:10', my_experiment: 'x:4pH3Nd1j' },
		});
	});
});
