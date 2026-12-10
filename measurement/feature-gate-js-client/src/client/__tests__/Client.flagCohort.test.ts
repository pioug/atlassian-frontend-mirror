import type { StatsigClient } from '@statsig/js-client';

import type { FlagClientOptions, FlagResult } from '@atlaskit/flag-client/types';

import { Client } from '../Client';
import { FeatureGateEnvironment, type FfpInitializeValues } from '../types';

const mockStatsigClient = {
	initializeAsync: jest.fn(),
	updateUserAsync: jest.fn(),
	updateUserSync: jest.fn(),
	checkGate: jest.fn(),
	getFeatureGate: jest.fn(),
	getExperiment: jest.fn(),
	getLayer: jest.fn(),
	getContext: jest.fn(),
	shutdown: jest.fn(),
} satisfies Partial<StatsigClient>;

jest.mock('@statsig/js-client', () => {
	const actual = jest.requireActual('@statsig/js-client');
	return {
		...actual,
		StatsigClient: function () {
			return mockStatsigClient;
		},
	};
});

const mockGetBooleanDetails = jest.fn();

jest.mock('@atlaskit/flag-client/client', () => {
	const actual = jest.requireActual('@atlaskit/flag-client/client');
	return {
		// Never deliver exposure telemetry from unit tests.
		FlagClient: class extends actual.FlagClient {
			constructor(options: FlagClientOptions) {
				super({ ...options, exposureLogging: { enabled: false } });
			}
			getBooleanDetails(...args: unknown[]) {
				mockGetBooleanDetails(...args);
				return super.getBooleanDetails(...args);
			}
		},
	};
});

const OPTIONS = { environment: FeatureGateEnvironment.Development, targetApp: 'test-app' };
const IDENTIFIERS = { atlassianAccountId: 'aaid-1' };

const statsigValues = () => ({
	hash_used: 'none',
	feature_gates: {
		rollout_gate: { name: 'rollout_gate', value: true, rule_id: 'rule:10.00:1' },
		shipped_gate: { name: 'shipped_gate', value: true, rule_id: 'rule:100.00:3' },
		migrated_gate: { name: 'migrated_gate', value: false, rule_id: 'rule:50.00:2' },
	},
	dynamic_configs: {
		my_experiment: {
			name: 'my_experiment',
			value: {},
			rule_id: '4pH3Nd1jE6j8v1Iz7mJ3o5',
			group: '4pH3Nd1jE6j8v1Iz7mJ3o5',
			group_name: 'Test',
			is_experiment_active: true,
			is_user_in_experiment: true,
		},
	},
	layer_configs: {},
});

const ffpFlag = (matchReason: string, value: boolean): FlagResult => ({
	returnType: 'BOOLEAN',
	value,
	useCodeDefault: false,
	metadata: {
		matchReason,
		ruleId: '0c7f61dc-0000-4000-8000-000000000000',
		variationId:
			matchReason === 'ss_cohort_match'
				? 'b483e451-0000-4000-8000-000000000000'
				: 'c0de0000-0000-4000-8000-000000000000',
	},
});

const ffpValues = (matchReason = 'ss_not_allocated'): FfpInitializeValues => ({
	requestContext: { identifiers: { atlassianAccountId: 'aaid-1' } },
	flags: { migrated_gate: ffpFlag(matchReason, matchReason === 'ss_cohort_match') },
});

describe('Client.getFlagCohort', () => {
	let client: Client;

	beforeEach(() => {
		client = new Client({ localStorageKey: 'tmp-flag-cohort-test-overrides' });
	});

	afterEach(() => {
		window.localStorage.clear();
		jest.clearAllMocks();
	});

	test('is undefined before values are applied', () => {
		expect(client.getFlagCohort('rollout_gate')).toBeUndefined();
	});

	describe('once initialised', () => {
		beforeEach(async () => {
			await client.initializeFromValues(OPTIONS, IDENTIFIERS, {}, statsigValues(), ffpValues());
		});

		test('reads Statsig gates and experiments from the bootstrap values', () => {
			expect(client.getFlagCohort('rollout_gate')).toEqual({ code: 't', pct: 10, rule: 'rule' });
			expect(client.getFlagCohort('shipped_gate')).toBeUndefined();
			expect(client.getFlagCohort('my_experiment')).toEqual({ code: 'x', group: '4pH3Nd1j' });
			expect(client.getFlagCohort('unknown')).toBeUndefined();
		});

		test('routes a key in the FFP payload to FFP, like checkGate', () => {
			expect(client.getFlagCohort('migrated_gate')).toEqual({
				code: 'n',
				rule: '0c7f61dc',
				variation: 'c0de0000',
			});
		});

		test('never evaluates a flag, so logs no exposure and counts no check', () => {
			client.getFlagCohort('rollout_gate');
			client.getFlagCohort('my_experiment');
			client.getFlagCohort('migrated_gate');
			expect(mockStatsigClient.checkGate).not.toHaveBeenCalled();
			expect(mockStatsigClient.getFeatureGate).not.toHaveBeenCalled();
			expect(mockStatsigClient.getExperiment).not.toHaveBeenCalled();
			expect(mockStatsigClient.getContext).not.toHaveBeenCalled();
			expect(mockGetBooleanDetails).not.toHaveBeenCalled();
		});

		test('reports a local override as o', () => {
			client.overrideGate('rollout_gate', false);
			expect(client.getFlagCohort('rollout_gate')).toEqual({ code: 'o' });
			client.overrideConfig('my_experiment', { color: 'red' });
			expect(client.getFlagCohort('my_experiment')).toEqual({ code: 'o' });
			expect(client.getFlagCohort('my_experiment', 'color')).toEqual({ code: 'o' });
		});

		test('reads an experiment parameter as an experiment only, like getExperimentValue', () => {
			// A gate override, or a gate, of the same name does not apply to the experiment.
			client.overrideGate('my_experiment', true);
			expect(client.getFlagCohort('my_experiment', 'color')).toEqual({
				code: 'x',
				group: '4pH3Nd1j',
			});
			expect(client.getFlagCohort('rollout_gate', 'color')).toBeUndefined();
			expect(client.getFlagCohort('rollout_gate')).toEqual({ code: 't', pct: 10, rule: 'rule' });
		});

		test('reads a gate as a gate only, like checkGate', () => {
			// An experiment override of a gate's name does not apply to the gate.
			client.overrideConfig('rollout_gate', { color: 'red' });
			expect(client.getFlagCohort('rollout_gate')).toEqual({ code: 't', pct: 10, rule: 'rule' });
		});

		test('recomputes when values for a new user are applied', async () => {
			expect(client.getFlagCohort('migrated_gate')).toEqual({
				code: 'n',
				rule: '0c7f61dc',
				variation: 'c0de0000',
			});
			await client.updateUserWithValues(
				{ atlassianAccountId: 'aaid-2' },
				{},
				statsigValues(),
				ffpValues('ss_cohort_match'),
			);
			expect(client.getFlagCohort('migrated_gate')).toEqual({
				code: 's',
				rule: '0c7f61dc',
				variation: 'b483e451',
			});
		});
	});
});
