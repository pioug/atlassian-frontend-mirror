import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { InteractionMetrics, InteractionType } from '../../common';
import { setUFOConfig } from '../../config';
import { createPayloads } from '../createPayloads';
import { createCohortResolver } from '../utils/feature-flag-cohorts/create-cohort-resolver';
import { getFeatureFlagCohorts } from '../utils/feature-flag-cohorts/get-feature-flag-cohorts';

// The reader the gate client hands out per payload reads like `getFlagCohort`.
jest.mock('@atlaskit/feature-gate-js-client/feature-gates', () => {
	const getFlagCohort = jest.fn();
	return {
		__esModule: true,
		default: { getFlagCohort, createFlagCohortReader: jest.fn(() => getFlagCohort) },
	};
});

jest.mock('../utils/feature-flag-cohorts/create-cohort-resolver', () => {
	const actual = jest.requireActual('../utils/feature-flag-cohorts/create-cohort-resolver');
	return { createCohortResolver: jest.fn(actual.createCohortResolver) };
});
jest.mock('../utils/feature-flag-cohorts/get-feature-flag-cohorts', () => {
	const actual = jest.requireActual('../utils/feature-flag-cohorts/get-feature-flag-cohorts');
	return { getFeatureFlagCohorts: jest.fn(actual.getFeatureFlagCohorts) };
});

// Master added no cohort property. `masterBehaviour` swaps `getFeatureFlagCohortsProperty` for
// exactly that, as the reference.
let masterBehaviour = false;
jest.mock('../utils/get-feature-flag-cohorts-property', () => {
	const actual = jest.requireActual('../utils/get-feature-flag-cohorts-property');
	return {
		...actual,
		getFeatureFlagCohortsProperty: (featureFlags: unknown) =>
			masterBehaviour ? {} : actual.getFeatureFlagCohortsProperty(featureFlags),
	};
});

const originalPerformance = global.performance;
const originalPerformanceObserver = global.PerformanceObserver;

// A realistic mix: shipped and rolling gates, experiment parameters of each JSON type, an array
// parameter and a redacted value.
const featureFlags = {
	prior: {
		shipped_gate: true,
		off_gate: false,
		rollout_gate: true,
		'my_experiment:color': 'blue',
		'my_experiment:size': 2,
		'my_experiment:enabled': true,
		'other_experiment:products': ['jira', 'confluence'],
		redacted: 'non_boolean',
	},
	during: { rollout_gate: true, 'my_experiment:color': 'blue', late_gate: false },
};

function createInteraction(type: InteractionType): InteractionMetrics {
	return {
		id: 'test-interaction',
		start: 1000,
		end: 2000,
		ufoName: 'issue-view',
		type,
		marks: [],
		customData: [],
		cohortingCustomData: new Map(),
		customTimings: [],
		spans: [],
		requestInfo: [],
		reactProfilerTimings: [],
		holdInfo: [],
		holdActive: new Map(),
		preloadInfo: [],
		hold3pActive: new Map(),
		hold3pInfo: [],
		measureStart: 1000,
		rate: 1,
		cancelCallbacks: [],
		metaData: {},
		errors: [],
		apdex: [],
		labelStack: null,
		routeName: 'issue',
		knownSegments: [],
		cleanupCallbacks: [],
		awaitReactProfilerCount: 0,
		redirects: [],
		timerID: undefined,
		changeTimeout: jest.fn(),
		trace: null,
		previousInteractionName: undefined,
		isPreviousInteractionAborted: false,
		abortReason: undefined,
		minorInteractions: [],
		featureFlags: JSON.parse(JSON.stringify(featureFlags)),
	};
}

const serialise = async (type: InteractionType) =>
	JSON.stringify(await createPayloads('test-interaction', createInteraction(type)));

describe('createPayloads and the cohort sidecar gate', () => {
	beforeEach(() => {
		// Page load payloads wait on timers, so they advance on their own; the clock still starts fixed.
		jest.useFakeTimers({ now: new Date('2026-12-01T00:00:00Z'), advanceTimers: true });
		Object.defineProperty(global, 'window', {
			value: { location: { hostname: 'test-host' }, __UFO_COMPACT_PAYLOAD__: false },
			writable: true,
		});
		global.PerformanceObserver = jest.fn().mockImplementation(() => ({
			observe: jest.fn(),
			disconnect: jest.fn(),
		})) as any;
		global.performance = {
			...originalPerformance,
			now: jest.fn(() => 1000),
			mark: jest.fn(),
			measure: jest.fn(),
			getEntriesByType: jest.fn(() => []),
		} as any;
		setUFOConfig({ enabled: true, product: 'test-product', region: 'test-region' });
		masterBehaviour = false;
		jest.clearAllMocks();
	});

	afterEach(() => {
		jest.useRealTimers();
		global.performance = originalPerformance;
		global.PerformanceObserver = originalPerformanceObserver;
	});

	it.each<InteractionType>(['page_load', 'transition', 'press'])(
		'serialises a %s payload byte for byte as master did with the gate off, and resolves no cohort',
		async (type) => {
			failGate('platform_ufo_ff_cohorts_sidecar');
			const payload = await serialise(type);
			masterBehaviour = true;
			const masterPayload = await serialise(type);

			expect(payload).toBe(masterPayload);
			expect(payload).toContain(JSON.stringify(featureFlags));
			expect(payload).not.toContain('ufo:fgc');
			expect(FeatureGates.createFlagCohortReader).not.toHaveBeenCalled();
			expect(FeatureGates.getFlagCohort).not.toHaveBeenCalled();
			expect(createCohortResolver).not.toHaveBeenCalled();
			expect(getFeatureFlagCohorts).not.toHaveBeenCalled();
		},
	);

	it.each<InteractionType>(['page_load', 'transition', 'press'])(
		'serialises a %s payload byte for byte as master did with the gate on and no product opt-in',
		async (type) => {
			passGate('platform_ufo_ff_cohorts_sidecar');
			const payload = await serialise(type);
			masterBehaviour = true;
			const masterPayload = await serialise(type);

			expect(payload).toBe(masterPayload);
			expect(payload).not.toContain('ufo:fgc');
			expect(FeatureGates.createFlagCohortReader).not.toHaveBeenCalled();
			expect(createCohortResolver).not.toHaveBeenCalled();
		},
	);

	it.each<InteractionType>(['page_load', 'transition', 'press'])(
		'only adds ufo:fgc to a %s payload with the gate on and cohorts: true',
		async (type) => {
			(FeatureGates.getFlagCohort as jest.Mock).mockImplementation((name: string) =>
				name === 'rollout_gate' ? { code: 't', pct: 10, rule: '07iQhwJ9' } : undefined,
			);
			passGate('platform_ufo_ff_cohorts_sidecar');
			setUFOConfig({
				enabled: true,
				product: 'test-product',
				region: 'test-region',
				featureFlagReporter: { cohorts: true },
			});
			const payloads = JSON.parse(await serialise(type));
			masterBehaviour = true;
			const masterPayload = await serialise(type);

			const withCohorts = payloads.filter(
				(payload: any) => payload.attributes?.properties?.['ufo:fgc'] !== undefined,
			);
			expect(withCohorts).toHaveLength(1);
			expect(withCohorts[0].attributes.properties['ufo:fgc']).toEqual({
				rollout_gate: 't:07iQhwJ9:10',
			});
			delete withCohorts[0].attributes.properties['ufo:fgc'];
			expect(JSON.stringify(payloads)).toBe(masterPayload);
		},
	);

	it('ignores featureFlagReporter with the gate off', async () => {
		failGate('platform_ufo_ff_cohorts_sidecar');
		setUFOConfig({
			enabled: true,
			product: 'test-product',
			region: 'test-region',
			featureFlagReporter: { values: false, cohorts: true },
		});
		const payload = await serialise('page_load');
		masterBehaviour = true;
		setUFOConfig({ enabled: true, product: 'test-product', region: 'test-region' });

		expect(payload).toBe(await serialise('page_load'));
		expect(payload).toContain(JSON.stringify(featureFlags));
		expect(payload).not.toContain('ufo:fgc');
	});

	it('sends cohorts and no featureFlags with values: false and the gate on', async () => {
		(FeatureGates.getFlagCohort as jest.Mock).mockImplementation((name: string) =>
			name === 'rollout_gate' ? { code: 't', pct: 10, rule: '07iQhwJ9' } : undefined,
		);
		passGate('platform_ufo_ff_cohorts_sidecar');
		setUFOConfig({
			enabled: true,
			product: 'test-product',
			region: 'test-region',
			featureFlagReporter: { values: false, cohorts: true },
		});
		const payloads = JSON.parse(await serialise('page_load'));
		const properties = payloads.find(
			(payload: any) => payload.attributes?.properties?.['ufo:fgc'] !== undefined,
		).attributes.properties;

		expect(properties['ufo:fgc']).toEqual({ rollout_gate: 't:07iQhwJ9:10' });
		expect(properties.interactionMetrics).not.toHaveProperty('featureFlags');
		expect(JSON.stringify(payloads)).not.toContain('shipped_gate');
	});
});
