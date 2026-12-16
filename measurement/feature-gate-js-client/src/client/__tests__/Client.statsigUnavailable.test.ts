import fetchMock from 'jest-fetch-mock';

/* eslint-disable no-console */
import type { FlagClientOptions } from '@atlaskit/flag-client/types';

import { Client } from '../Client';
import { toInitializeValues } from '../fetcher/evalFlags/toInitializeValues';
import { type EvalFlagsResponse } from '../fetcher/types';
import {
	FeatureGateEnvironment,
	type FfpInitializeValues,
	type FrontendExperimentsResult,
	type Provider,
} from '../types';

// A real Statsig client, so these tests observe the values it serves.
jest.mock('@atlaskit/flag-client/client', () => {
	const actual = jest.requireActual('@atlaskit/flag-client/client');
	return {
		FlagClient: class extends actual.FlagClient {
			constructor(options: FlagClientOptions) {
				super({ ...options, exposureLogging: { enabled: false } });
			}
		},
	};
});

fetchMock.enableMocks();

const EVAL_FLAGS_URL = 'https://api.dev.atlassian.com/flags/api/v1/evalFlags';
const OPTIONS = {
	environment: FeatureGateEnvironment.Development,
	targetApp: 'test-app',
	disableAllLogging: true,
};
const FETCH_OPTIONS = { ...OPTIONS, apiKey: 'api-key', includeFfpFlags: true };
const UPDATE_FETCH_OPTIONS = { ...FETCH_OPTIONS, perimeter: 'commercial' } as const;
const USER = { atlassianAccountId: 'aaid-1' };
const NEXT_USER = { atlassianAccountId: 'aaid-2' };

const statsigValues = (value: boolean) => ({
	feature_gates: {
		'statsig-gate': { name: 'statsig-gate', value, rule_id: 'rule', secondary_exposures: [] },
	},
	dynamic_configs: {},
	layer_configs: {},
	has_updates: true,
	time: 1,
});

const ffpValues = (value: boolean): FfpInitializeValues => ({
	requestContext: { identifiers: USER },
	flags: {
		'ffp-gate': {
			returnType: 'BOOLEAN',
			value,
			useCodeDefault: false,
			metadata: { matchReason: 'rule_match', ruleId: 'rule' },
		},
	},
});

const bothOk = (value: boolean): EvalFlagsResponse => ({
	statsig: { experimentValues: statsigValues(value), customAttributes: {} },
	ffp: ffpValues(value),
	status: { statsig: 'OK', ffp: 'OK' },
});

const statsigUnavailable = (ffpValue: boolean): EvalFlagsResponse => ({
	ffp: ffpValues(ffpValue),
	status: { statsig: 'UNAVAILABLE', ffp: 'OK' },
});

const ffpUnavailable = (statsigValue: boolean): EvalFlagsResponse => ({
	statsig: { experimentValues: statsigValues(statsigValue), customAttributes: {} },
	status: { statsig: 'OK', ffp: 'UNAVAILABLE' },
});

const serve = (response: EvalFlagsResponse) => {
	fetchMock.mockResponse(async (req) =>
		JSON.stringify(req.url === EVAL_FLAGS_URL ? response : { clientSdkKey: 'client-key' }),
	);
};

describe('Client when evalFlags reports Statsig as unavailable', () => {
	let client: Client;
	const updateUserCompletionCallback = jest.fn();

	beforeEach(() => {
		console.warn = jest.fn();
		console.error = jest.fn();
		client = new Client({ localStorageKey: 'tmp-statsig-unavailable-test-overrides' });
	});

	afterEach(() => {
		client.shutdownStatsig();
		window.localStorage.clear();
		fetchMock.resetMocks();
		jest.clearAllMocks();
	});

	/** Initializes with a provider and returns its update callback. */
	const initializeWithUpdates = (initial: FrontendExperimentsResult) => {
		let applyUpdate: ((result: FrontendExperimentsResult) => void) | undefined;
		const provider: Provider = {
			setClientVersion: jest.fn(),
			setProfile: jest.fn().mockResolvedValue(undefined),
			getClientSdkKey: jest.fn().mockResolvedValue('client-key'),
			getExperimentValues: jest.fn().mockResolvedValue(initial),
			setApplyUpdateCallback: (callback) => {
				applyUpdate = callback;
			},
		};
		const initialized = client.initializeWithProvider(OPTIONS, provider, USER);
		return {
			provider,
			initialized,
			applyUpdate: (result: FrontendExperimentsResult) => applyUpdate?.(result),
		};
	};

	describe('updateUser', () => {
		beforeEach(async () => {
			serve(bothOk(true));
			await client.initialize({ ...FETCH_OPTIONS, updateUserCompletionCallback }, USER, {});
		});

		test('keeps serving the previous Statsig values', async () => {
			serve(statsigUnavailable(false));
			const result = await client.updateUser(UPDATE_FETCH_OPTIONS, NEXT_USER, {}).then(
				() => 'resolved',
				() => 'rejected',
			);

			expect(client.checkGate('statsig-gate')).toBe(true);
			expect(result).toBe('rejected');
		});

		test('keeps the previous user and FFP values, and reports failure, as for a failed fetch', async () => {
			serve(statsigUnavailable(false));
			await expect(client.updateUser(UPDATE_FETCH_OPTIONS, NEXT_USER, {})).rejects.toThrow();

			expect(client.checkGate('ffp-gate')).toBe(true);
			expect(client.isCurrentUser(USER, {})).toBe(true);
			expect(client.isCurrentUser(NEXT_USER, {})).toBe(false);
			expect(updateUserCompletionCallback).toHaveBeenCalledTimes(1);
			expect(updateUserCompletionCallback).toHaveBeenCalledWith(
				false,
				expect.stringContaining('Statsig values are unavailable'),
			);
			expect(client.initializeCompleted()).toBe(true);
		});

		test('switches both providers when retried once Statsig is available', async () => {
			serve(statsigUnavailable(false));
			await expect(client.updateUser(UPDATE_FETCH_OPTIONS, NEXT_USER, {})).rejects.toThrow();

			serve(bothOk(false));
			await client.updateUser(UPDATE_FETCH_OPTIONS, NEXT_USER, {});

			expect(client.checkGate('statsig-gate')).toBe(false);
			expect(client.checkGate('ffp-gate')).toBe(false);
			expect(client.isCurrentUser(NEXT_USER, {})).toBe(true);
			expect(updateUserCompletionCallback).toHaveBeenLastCalledWith(true, null);
		});
	});

	describe('updateUserWithProvider', () => {
		test('rejects and sets the provider back to the previous user', async () => {
			const { provider, initialized } = initializeWithUpdates(toInitializeValues(bothOk(true), {}));
			await initialized;
			jest
				.mocked(provider.getExperimentValues)
				.mockResolvedValue(toInitializeValues(statsigUnavailable(false), {}));

			await expect(client.updateUserWithProvider(NEXT_USER)).rejects.toThrow();

			expect(client.checkGate('statsig-gate')).toBe(true);
			expect(client.checkGate('ffp-gate')).toBe(true);
			expect(provider.setProfile).toHaveBeenLastCalledWith(expect.anything(), USER, {});
		});
	});

	describe('updateUser with FFP unavailable', () => {
		beforeEach(async () => {
			serve(bothOk(true));
			await client.initialize({ ...FETCH_OPTIONS, updateUserCompletionCallback }, USER, {});
		});

		test('keeps the previous user and values of both providers, and reports failure', async () => {
			serve(ffpUnavailable(false));
			await expect(client.updateUser(UPDATE_FETCH_OPTIONS, NEXT_USER, {})).rejects.toThrow(
				'FFP values are unavailable',
			);

			expect(client.checkGate('statsig-gate')).toBe(true);
			expect(client.checkGate('ffp-gate')).toBe(true);
			expect(client.isCurrentUser(NEXT_USER, {})).toBe(false);
			expect(updateUserCompletionCallback).toHaveBeenLastCalledWith(
				false,
				'FFP values are unavailable',
			);
		});

		test('switches both providers when retried once FFP is available', async () => {
			serve(ffpUnavailable(false));
			await expect(client.updateUser(UPDATE_FETCH_OPTIONS, NEXT_USER, {})).rejects.toThrow();

			serve(bothOk(false));
			await client.updateUser(UPDATE_FETCH_OPTIONS, NEXT_USER, {});

			expect(client.checkGate('statsig-gate')).toBe(false);
			expect(client.checkGate('ffp-gate')).toBe(false);
			expect(client.isCurrentUser(NEXT_USER, {})).toBe(true);
		});
	});

	describe('provider updates', () => {
		test('keep serving the previous Statsig values and apply the FFP values', async () => {
			const { initialized, applyUpdate } = initializeWithUpdates(
				toInitializeValues(bothOk(true), {}),
			);
			await initialized;

			applyUpdate(toInitializeValues(statsigUnavailable(false), {}));

			expect(client.checkGate('statsig-gate')).toBe(true);
			expect(client.checkGate('ffp-gate')).toBe(false);
		});
	});

	describe('initialize', () => {
		test('rejects, and serves FFP values and Statsig defaults', async () => {
			serve(statsigUnavailable(true));

			await expect(client.initialize(FETCH_OPTIONS, USER, {})).rejects.toThrow(
				'Statsig values are unavailable',
			);

			expect(client.initializeCompleted()).toBe(false);
			expect(client.checkGate('ffp-gate')).toBe(true);
			expect(client.checkGate('statsig-gate')).toBe(false);
		});

		test('with a provider, applies Statsig values from a later provider update', async () => {
			const { initialized, applyUpdate } = initializeWithUpdates(
				toInitializeValues(statsigUnavailable(true), {}),
			);
			await expect(initialized).rejects.toThrow('Statsig values are unavailable');
			expect(client.checkGate('statsig-gate')).toBe(false);

			applyUpdate(toInitializeValues(bothOk(true), {}));

			expect(client.checkGate('statsig-gate')).toBe(true);
			expect(client.checkGate('ffp-gate')).toBe(true);
		});
	});
});
