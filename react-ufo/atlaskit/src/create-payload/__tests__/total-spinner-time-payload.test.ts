import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { InteractionMetrics } from '../../common';
import type { PreloadInfo } from '../../common/common/types';
import { setUFOConfig } from '../../config';
import { createExtraSearchPageInteractionPayload } from '../createExtraSearchPageInteractionPayload';
import { createPayloads } from '../createPayloads';
import { getTotalSpinnerTimePayload } from '../getTotalSpinnerTimePayload';

Object.defineProperty(global, 'window', {
	value: {
		location: { hostname: 'test-host' },
		__UFO_COMPACT_PAYLOAD__: false,
	},
	writable: true,
});

const originalPerformance = global.performance;
const originalPerformanceObserver = global.PerformanceObserver;

function buildInteraction(preloadInfo: PreloadInfo[] = []): InteractionMetrics {
	return {
		id: 'test-interaction',
		start: 1000,
		end: 2000,
		ufoName: 'test-ufo-name',
		type: 'transition',
		marks: [],
		customData: [],
		cohortingCustomData: new Map(),
		customTimings: [],
		spans: [],
		requestInfo: [],
		reactProfilerTimings: [],
		holdInfo: [],
		holdActive: new Map(),
		preloadInfo,
		measureStart: 1000,
		rate: 1,
		cancelCallbacks: [],
		metaData: {},
		errors: [],
		apdex: [],
		labelStack: null,
		routeName: 'test-route',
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
	} as InteractionMetrics;
}

async function getInteractionMetricsPayload(interaction: InteractionMetrics, gateEnabled = true) {
	if (gateEnabled) {
		passGate('platform_ufo_loading_state_tst');
	} else {
		failGate('platform_ufo_loading_state_tst');
	}
	const payloads = await createPayloads('test-interaction', interaction);
	const mainPayload = payloads.find(
		(payload: any) =>
			payload.actionSubject === 'experience' &&
			payload.action === 'measured' &&
			payload.attributes?.properties?.interactionMetrics,
	);
	return (mainPayload?.attributes?.properties as any)?.interactionMetrics;
}

describe('Total Spinner Time payload', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		jest.useFakeTimers();

		const mockObserver = { observe: jest.fn(), disconnect: jest.fn() };
		global.PerformanceObserver = jest.fn().mockImplementation(() => mockObserver) as any;
		global.performance = {
			...originalPerformance,
			now: jest.fn(() => 2000),
			mark: jest.fn(),
			measure: jest.fn(),
			getEntriesByType: jest.fn().mockReturnValue([]),
		} as any;

		Object.defineProperty(document, 'visibilityState', { value: 'visible', writable: true });
		Object.defineProperty(document, 'hidden', { value: false, writable: true });

		setUFOConfig({
			enabled: true,
			product: 'test-product',
			region: 'test-region',
		} as any);
	});

	afterEach(() => {
		jest.useRealTimers();
		global.performance = originalPerformance;
		global.PerformanceObserver = originalPerformanceObserver;
	});

	const hold = (start: number, end: number) => ({
		name: 'results',
		labelStack: [],
		start,
		end,
		loadingState: { type: 'network' as const, isVisualHold: true },
	});

	it.each([false, true])(
		'counts overlapping holds once in compact=%s payloads',
		async (compact) => {
			window.__UFO_COMPACT_PAYLOAD__ = compact;
			const interaction = buildInteraction();
			interaction.holdInfo = [
				hold(1000, 1500),
				hold(1350, 1600),
				hold(1800, 1900),
				hold(900, 1400),
				hold(1700, 2100),
			];
			const payload = await getInteractionMetricsPayload(interaction);
			expect(payload['metric:tst']).toBe(1100);
			expect(payload.spinnerInfo).toEqual(
				compact
					? undefined
					: [
							[-100, 400, 'network', 'results'],
							[0, 500, 'network', 'results'],
							[350, 600, 'network', 'results'],
							[700, 1100, 'network', 'results'],
							[800, 900, 'network', 'results'],
						],
			);
			expect(payload).not.toHaveProperty('loadingStates');
		},
	);

	it('reports the full spinner interval when it ends after the standard window', async () => {
		window.__UFO_COMPACT_PAYLOAD__ = false;
		const interaction = buildInteraction();
		interaction.start = 26643;
		interaction.end = 27741;
		interaction.metricWindows = {
			standard: { start: 26643, end: 27715, includeCategories: [], excludeCategories: [] },
		};
		interaction.holdInfo = [{ ...hold(26688, 27723), name: 'legacy-spinner' }];

		const payload = await getInteractionMetricsPayload(interaction);
		expect(payload['metric:tst']).toBe(1035);
		expect(payload.spinnerInfo).toEqual([[45, 1080, 'network', 'legacy-spinner']]);
	});

	it('rounds diagnostic offsets after measuring the full-precision intervals', async () => {
		window.__UFO_COMPACT_PAYLOAD__ = false;
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1005.1996, 1622.0004)];
		const payload = await getInteractionMetricsPayload(interaction);
		expect(payload.spinnerInfo).toEqual([[5.2, 622, 'network', 'results']]);
		expect(payload['metric:tst']).toBe(616.801);
	});

	it('reports zero when capture is enabled and there is no visual cue', async () => {
		const interaction = buildInteraction();
		interaction.holdInfo = [{ ...hold(1000, 1100), loadingState: { isVisualHold: false } }];
		const payload = await getInteractionMetricsPayload(interaction);
		expect(payload['metric:tst']).toBe(0);
		expect(payload).not.toHaveProperty('spinnerInfo');
	});

	it('omits TST from the synthetic search payload even when the gate is on', async () => {
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1000, 1100)];
		expect(await getInteractionMetricsPayload(interaction)).toHaveProperty('metric:tst', 100);
		const [payload] = await createExtraSearchPageInteractionPayload(interaction.id, interaction);
		const metrics = payload.attributes.properties.interactionMetrics;
		expect(metrics).toBeDefined();
		expect(metrics).not.toHaveProperty('metric:tst');
		expect(metrics).not.toHaveProperty('spinnerInfo');
	});

	it('omits TST when the gate is off', async () => {
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1000, 1100)];
		const payload = await getInteractionMetricsPayload(interaction, false);
		expect(payload).not.toHaveProperty('metric:tst');
		expect(payload).not.toHaveProperty('spinnerInfo');
	});

	it('omits TST when an interaction is interrupted', async () => {
		const interaction = buildInteraction();
		interaction.abortReason = 'transition';
		expect(await getInteractionMetricsPayload(interaction)).not.toHaveProperty('metric:tst');
	});

	it('omits TST and diagnostics when the interaction has an error', () => {
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1100, 1300)];
		interaction.errors.push({
			name: 'results',
			labelStack: null,
			errorType: 'Error',
			errorMessage: 'Failed to load results',
		});
		expect(getTotalSpinnerTimePayload(interaction, 'visible', true)).toEqual({});
	});

	it.each(['hidden', 'mixed'] as const)(
		'omits TST and diagnostics for %s visibility',
		(visibility) => {
			const interaction = buildInteraction();
			interaction.holdInfo = [hold(1100, 1300)];
			expect(getTotalSpinnerTimePayload(interaction, visibility, true)).toEqual({});
		},
	);

	it.each([
		[NaN, 2000],
		[1000, Infinity],
		[999, 2000],
		[1000, 2001],
		[1500, 1400],
	])('omits TST and diagnostics for invalid window [%s, %s]', (start, end) => {
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1100, 1300)];
		interaction.metricWindows = {
			standard: { start, end, includeCategories: [], excludeCategories: [] },
		};
		expect(getTotalSpinnerTimePayload(interaction, 'visible', true)).toEqual({});
	});

	it('retains the full metric when spinnerInfo exceeds its payload budget', async () => {
		window.__UFO_COMPACT_PAYLOAD__ = false;
		const interaction = buildInteraction();
		interaction.holdInfo = Array.from({ length: 100 }, (_, i) => hold(1000 + i, 1001 + i));
		const payload = await getInteractionMetricsPayload(interaction);
		expect(payload['metric:tst']).toBe(100);
		expect(payload).not.toHaveProperty('spinnerInfo');
	});

	it.each([
		['a'.repeat(60), true],
		['é'.repeat(60), false],
		['😀'.repeat(30), false],
	])('counts UTF-8 bytes for spinnerInfo names (%s)', async (name, includesDiagnostics) => {
		window.__UFO_COMPACT_PAYLOAD__ = false;
		const interaction = buildInteraction();
		interaction.holdInfo = Array.from({ length: 20 }, (_, i) => ({
			...hold(1000 + i, 1001 + i),
			name,
		}));
		const payload = await getInteractionMetricsPayload(interaction);
		expect(payload['metric:tst']).toBe(20);
		expect(payload.spinnerInfo?.length).toBe(includesDiagnostics ? 20 : undefined);
	});
});
