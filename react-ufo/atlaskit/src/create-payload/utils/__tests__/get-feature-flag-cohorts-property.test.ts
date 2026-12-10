import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import type { FlagCohort } from '@atlaskit/feature-gate-js-client/flag-cohort';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { type FeatureFlagReporterConfig, setUFOConfig } from '../../../config';
import { getFeatureFlagCohorts } from '../feature-flag-cohorts/get-feature-flag-cohorts';
import { splitFlagKey } from '../feature-flag-cohorts/split-flag-key';
import { getFeatureFlagCohortsProperty } from '../get-feature-flag-cohorts-property';

// The reader the gate client hands out per payload reads like `getFlagCohort`.
jest.mock('@atlaskit/feature-gate-js-client/feature-gates', () => {
	const getFlagCohort = jest.fn();
	return {
		__esModule: true,
		default: { getFlagCohort, createFlagCohortReader: jest.fn(() => getFlagCohort) },
	};
});

const COHORTS: Record<string, FlagCohort> = {
	rollout_gate: { code: 't', pct: 10, rule: '07iQhwJ9' },
	control_gate: { code: 'c', pct: 50, rule: '5yQbPMfm' },
	my_experiment: { code: 'x', group: '4pH3Nd1j' },
	ffp_gate: { code: 's', rule: '0c7f61dc', variation: 'b483e451' },
	ffp_control_gate: { code: 'n', rule: '0c7f61dc', variation: 'c0de0000' },
	overridden_gate: { code: 'o' },
};

// Fakes take a `featureFlags` key, as `CohortOf` does: a gate name or `<experiment>:<parameter>`.
const cohortOf = (key: string): FlagCohort | undefined => COHORTS[splitFlagKey(key)[0]];

function setReporter(featureFlagReporter?: FeatureFlagReporterConfig) {
	setUFOConfig({ product: 'jira', region: 'unknown', featureFlagReporter });
}

describe('splitFlagKey', () => {
	test('splits an experiment key at its first colon, and gives a gate no parameter', () => {
		expect(splitFlagKey('my_gate')).toEqual(['my_gate']);
		expect(splitFlagKey('my_experiment:color')).toEqual(['my_experiment', 'color']);
		expect(splitFlagKey('my_experiment:a:b')).toEqual(['my_experiment', 'a:b']);
	});
});

const mockGetFlagCohort = FeatureGates.getFlagCohort as jest.Mock;

// An experiment whose `color` parameter is overridden, as Criterion overrides it per parameter.
const overriddenColorOf = (key: string): FlagCohort | undefined =>
	key === 'my_experiment:color' ? { code: 'o' } : cohortOf(key);

describe('getFeatureFlagCohorts', () => {
	test('reports an experiment with any overridden parameter as o', () => {
		expect(
			getFeatureFlagCohorts(
				[
					{ 'my_experiment:size': 2 },
					{ 'my_experiment:color': 'blue', 'my_experiment:shape': 'x' },
				],
				overriddenColorOf,
			),
		).toEqual({ my_experiment: 'o' });
	});

	test('keeps an override over cohorts found after it', () => {
		const colorFirst = (key: string): FlagCohort | undefined =>
			key === 'my_experiment:color' ? { code: 'o' } : cohortOf(key);
		expect(
			getFeatureFlagCohorts(
				[{ 'my_experiment:color': 'blue' }, { 'my_experiment:size': 2 }],
				colorFirst,
			),
		).toEqual({ my_experiment: 'o' });
	});

	test('leaves out a flag whose value is undefined, as the analytics client drops it', () => {
		expect(
			getFeatureFlagCohorts(
				[{ rollout_gate: undefined as unknown as boolean, 'my_experiment:color': 'blue' }],
				cohortOf,
			),
		).toEqual({ my_experiment: 'x:4pH3Nd1j' });
	});

	test('lists each flag with a cohort once, by flag name', () => {
		expect(
			getFeatureFlagCohorts(
				[
					{ rollout_gate: true, shipped_gate: true, 'my_experiment:color': 'blue' },
					{ rollout_gate: true, 'my_experiment:size': 2, ffp_gate: true, ffp_control_gate: false },
				],
				cohortOf,
			),
		).toEqual({
			rollout_gate: 't:07iQhwJ9:10',
			my_experiment: 'x:4pH3Nd1j',
			ffp_gate: 's:0c7f61dc:b483e451',
			ffp_control_gate: 'n:0c7f61dc:c0de0000',
		});
	});
});

describe('getFeatureFlagCohortsProperty', () => {
	const featureFlags = {
		prior: { rollout_gate: true, shipped_gate: false },
		during: { 'my_experiment:color': 'blue' },
	};

	beforeEach(() => {
		mockGetFlagCohort.mockReset();
		(FeatureGates.createFlagCohortReader as jest.Mock).mockClear();
		mockGetFlagCohort.mockImplementation(cohortOf);
		setReporter({ cohorts: true });
	});

	test('adds no property and resolves no cohort until the product opts in', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		setReporter(undefined);
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({});
		setReporter({ values: true });
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({});
		expect(FeatureGates.createFlagCohortReader).not.toHaveBeenCalled();
		expect(mockGetFlagCohort).not.toHaveBeenCalled();
	});

	test('adds no property and resolves no cohort with the gate off', () => {
		failGate('platform_ufo_ff_cohorts_sidecar');
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({});
		expect(FeatureGates.createFlagCohortReader).not.toHaveBeenCalled();
		expect(mockGetFlagCohort).not.toHaveBeenCalled();
	});

	test('adds ufo:fgc with the gate on, and leaves the feature flags as they were', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		const before = JSON.stringify(featureFlags);
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({
			'ufo:fgc': { rollout_gate: 't:07iQhwJ9:10', my_experiment: 'x:4pH3Nd1j' },
		});
		expect(JSON.stringify(featureFlags)).toBe(before);
	});

	// The example in the PR description, as the payload serialises it.
	test('serialises the PR description example', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		const example: Record<string, FlagCohort> = {
			my_gate: { code: 'c', pct: 10, rule: '07iQhwJ9' },
			my_exp: { code: 'x', group: '4pH3Nd1j' },
		};
		mockGetFlagCohort.mockImplementation((name: string) => example[name]);
		expect(
			JSON.stringify(
				getFeatureFlagCohortsProperty({
					prior: { my_gate: false, 'my_exp:color': 'blue' },
					during: {},
				}),
			),
		).toBe('{"ufo:fgc":{"my_gate":"c:07iQhwJ9:10","my_exp":"x:4pH3Nd1j"}}');
	});

	test('sends {} when no flag has a cohort', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		expect(getFeatureFlagCohortsProperty({ prior: { shipped_gate: true }, during: {} })).toEqual({
			'ufo:fgc': {},
		});
	});

	test('resolves each flag key once per payload, with one reader', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		getFeatureFlagCohortsProperty({
			prior: { rollout_gate: true, 'my_experiment:a': 1 },
			during: { rollout_gate: true, 'my_experiment:a': 1, 'my_experiment:b': 2 },
		});
		expect(mockGetFlagCohort.mock.calls).toEqual([
			['rollout_gate', undefined],
			['my_experiment', 'a'],
			['my_experiment', 'b'],
		]);
		expect(FeatureGates.createFlagCohortReader).toHaveBeenCalledTimes(1);
	});

	test('treats a reader error as no cohort', () => {
		passGate('platform_ufo_ff_cohorts_sidecar');
		mockGetFlagCohort.mockImplementation(() => {
			throw new Error('broken');
		});
		expect(getFeatureFlagCohortsProperty(featureFlags)).toEqual({ 'ufo:fgc': {} });
	});

	test('adds no property, and reads no gate, when the interaction has no feature flags', () => {
		expect(getFeatureFlagCohortsProperty(undefined)).toEqual({});
	});
});
