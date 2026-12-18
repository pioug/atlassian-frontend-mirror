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

function getSpinnerInfo(interactionMetrics: any) {
	return interactionMetrics?.customData?.find((entry: any) => 'spinnerInfo' in entry.data)?.data
		.spinnerInfo;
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
			expect(getSpinnerInfo(payload)).toEqual(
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
		expect(getSpinnerInfo(payload)).toEqual([[45, 1080, 'network', 'legacy-spinner']]);
	});

	describe('spinnerInfo custom data placement', () => {
		const rootLabelStack = [{ name: 'issue-view' }, { name: 'comment' }];
		const spinnerInfo = [[0, 100, 'network', 'results']];
		const spinnerEntry = (payload: any) =>
			payload.customData.find((entry: any) => 'spinnerInfo' in entry.data);
		const resolveLabelStack = (lookup: { n: { l: string; p: number }[] }, ref: number) => {
			const labels: string[] = [];
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			for (let node = ref; node !== -1; node = lookup.n[node].p) {
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				labels.unshift(lookup.n[node].l);
			}
			return labels.join('/');
		};

		beforeEach(() => {
			window.__UFO_COMPACT_PAYLOAD__ = false;
		});

		it('uses the root label stack and leaves metric:tst at the top level', async () => {
			failGate('platform_ufo_labelstack_dedup');
			const interaction = buildInteraction();
			interaction.labelStack = rootLabelStack;
			interaction.customData = [{ labelStack: [], data: { existing: 'value' } }];
			interaction.holdInfo = [hold(1000, 1100)];
			const payload = await getInteractionMetricsPayload(interaction);

			expect(payload['metric:tst']).toBe(100);
			expect(payload).not.toHaveProperty('spinnerInfo');
			expect(payload.labelStack).toBe('issue-view/comment');
			expect(payload.customData).toEqual([
				{ labelStack: '', data: { existing: 'value' } },
				{ labelStack: payload.labelStack, data: { spinnerInfo } },
			]);
		});

		it('resolves through _ls to the root label stack when label stack dedup is on', async () => {
			passGate('platform_ufo_labelstack_dedup');
			const interaction = buildInteraction();
			interaction.labelStack = rootLabelStack;
			interaction.holdInfo = [hold(1000, 1100)];
			const payload = await getInteractionMetricsPayload(interaction);

			expect(typeof payload.labelStack).toBe('number');
			expect(spinnerEntry(payload)).toEqual({
				labelStack: payload.labelStack,
				data: { spinnerInfo },
			});
			expect(resolveLabelStack(payload._ls, spinnerEntry(payload).labelStack)).toBe(
				'issue-view/comment',
			);
		});

		it('adds no _ls node and no root label stack when the interaction has none', async () => {
			passGate('platform_ufo_labelstack_dedup');
			const interaction = buildInteraction();
			interaction.holdInfo = [{ ...hold(1000, 1100), labelStack: [{ name: 'results' }] }];
			const payload = await getInteractionMetricsPayload(interaction);

			expect(payload).not.toHaveProperty('labelStack');
			expect(spinnerEntry(payload)).toEqual({ labelStack: '', data: { spinnerInfo } });
			// Registering the empty stack would add this root node.
			expect(payload._ls.n).toContainEqual({ l: 'results', p: -1 });
			expect(payload._ls.n).not.toContainEqual({ l: '', p: -1 });
		});
	});

	it('rounds diagnostic offsets after measuring the full-precision intervals', async () => {
		window.__UFO_COMPACT_PAYLOAD__ = false;
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1005.1996, 1622.0004)];
		const payload = await getInteractionMetricsPayload(interaction);
		expect(getSpinnerInfo(payload)).toEqual([[5.2, 622, 'network', 'results']]);
		expect(payload['metric:tst']).toBe(617);
	});

	it('reports zero when capture is enabled and there is no visual cue', async () => {
		const interaction = buildInteraction();
		interaction.holdInfo = [{ ...hold(1000, 1100), loadingState: { isVisualHold: false } }];
		const payload = await getInteractionMetricsPayload(interaction);
		expect(payload['metric:tst']).toBe(0);
		expect(getSpinnerInfo(payload)).toBeUndefined();
	});

	it('omits TST from the synthetic search payload even when the gate is on', async () => {
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1000, 1100)];
		expect(await getInteractionMetricsPayload(interaction)).toHaveProperty('metric:tst', 100);
		const [payload] = await createExtraSearchPageInteractionPayload(interaction.id, interaction);
		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		const metrics = payload.attributes.properties.interactionMetrics;
		expect(metrics).toBeDefined();
		expect(metrics).not.toHaveProperty('metric:tst');
		expect(getSpinnerInfo(metrics)).toBeUndefined();
	});

	it('omits TST when the gate is off', async () => {
		const interaction = buildInteraction();
		interaction.holdInfo = [hold(1000, 1100)];
		const payload = await getInteractionMetricsPayload(interaction, false);
		expect(payload).not.toHaveProperty('metric:tst');
		expect(getSpinnerInfo(payload)).toBeUndefined();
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
		expect(getSpinnerInfo(payload)).toBeUndefined();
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
		expect(getSpinnerInfo(payload)?.length).toBe(includesDiagnostics ? 20 : undefined);
	});
});
