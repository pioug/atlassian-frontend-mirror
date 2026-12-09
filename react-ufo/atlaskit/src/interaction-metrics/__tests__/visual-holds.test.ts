import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { setUFOConfig } from '../../config';
import { getTotalSpinnerTimePayload } from '../../create-payload/getTotalSpinnerTimePayload';
import DefaultInteractionID from '../../interaction-id-context/defaultInteractionId';
import { interactions } from '../common/constants';
import { addHold, addNewInteraction, ModuleLoadingProfiler, registerPreloadInfo } from '../index';

const gate = 'platform_ufo_loading_state_tst';

describe('visual UFO holds', () => {
	beforeEach(() => {
		jest.useFakeTimers();
		interactions.clear();
		setUFOConfig({
			enabled: true,
			product: 'test',
			region: 'test',
		});
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it('counts the full 500 ms of a hold classified as visual at registration', () => {
		passGate(gate);
		addNewInteraction('first', 'picker', 'press', 0, 1, null);
		const options = { type: 'network' as const, isVisualHold: true };
		const release = addHold('first', [], 'results', false, undefined, options);
		jest.advanceTimersByTime(200);
		options.isVisualHold = false;
		jest.advanceTimersByTime(300);
		release();

		const interaction = interactions.get('first')!;
		interaction.end = 500;
		expect(interaction.holdInfo).toEqual([
			{
				start: 0,
				end: 500,
				labelStack: [],
				name: 'results',
				loadingState: { type: 'network', isVisualHold: true },
			},
		]);
		expect(getTotalSpinnerTimePayload(interaction, 'visible', true)).toEqual({
			'metric:tst': 500,
			spinnerInfo: [[0, 500, 'network', 'results']],
		});
	});

	it.each([false, true])(
		'excludes the adopted preload when a spinner is present=%s',
		(showSpinner) => {
			passGate(gate);
			addNewInteraction('first', 'picker', 'transition', 0, 1, null);
			const releasePreload = registerPreloadInfo('first', {
				source: 'picker-data',
				preloadStartedAt: -100,
				adoptedAt: 0,
			});
			jest.advanceTimersByTime(400);
			const releaseSpinner = showSpinner
				? addHold('first', [], 'spinner', false, undefined, { isVisualHold: true })
				: undefined;
			jest.advanceTimersByTime(200);
			releaseSpinner?.();
			releasePreload();

			const interaction = interactions.get('first')!;
			interaction.end = 600;
			expect(getTotalSpinnerTimePayload(interaction, 'visible', true)).toEqual(
				showSpinner
					? { 'metric:tst': 200, spinnerInfo: [[400, 600, 'other', 'spinner']] }
					: { 'metric:tst': 0 },
			);
		},
	);

	it('does not transfer an old cue to a newer interaction', () => {
		passGate(gate);
		addNewInteraction('first', 'picker', 'press', 0, 1, null);
		const release = addHold('first', [], 'old', false, undefined, { isVisualHold: true });
		addNewInteraction('next', 'picker', 'press', 10, 1, null);
		release();
		expect(interactions.get('next')!.holdInfo).toEqual([]);
	});

	it('defaults a hold with no options to non-visual when the gate is on', () => {
		passGate(gate);
		addNewInteraction('first', 'another-experience', 'press', 0, 1, null);
		addHold('first', [], 'loading', false);
		expect([...interactions.get('first')!.holdActive.values()][0]?.loadingState).toEqual({
			type: 'other',
			isVisualHold: false,
		});
	});

	it.each([
		[undefined, 0],
		[true, 100],
		[false, 0],
	] as const)('measures a network hold with isVisualHold=%s as %s ms', (isVisualHold, expected) => {
		passGate(gate);
		addNewInteraction('first', 'picker', 'press', 0, 1, null);
		const release = addHold('first', [], 'fetch', false, undefined, {
			type: 'network',
			isVisualHold,
		});
		jest.advanceTimersByTime(100);
		release();

		const interaction = interactions.get('first')!;
		interaction.end = 100;
		expect(getTotalSpinnerTimePayload(interaction, 'visible', false)).toEqual({
			'metric:tst': expected,
		});
	});

	it.each([
		[undefined, true],
		[true, true],
		[false, false],
	] as const)(
		'classifies a loosely-lazy fallback with hasFallbackContent=%s as visual=%s',
		(hasFallbackContent, expected) => {
			passGate(gate);
			addNewInteraction('first', 'picker', 'press', 0, 1, null);
			DefaultInteractionID.current = 'first';
			if (hasFallbackContent === undefined) {
				ModuleLoadingProfiler.placeholderFallBackMounted('placeholder', 'module');
			} else {
				ModuleLoadingProfiler.placeholderFallBackMounted(
					'placeholder',
					'module',
					false,
					hasFallbackContent,
				);
			}

			expect(interactions.get('first')!.holdActive.get('placeholder')?.loadingState).toEqual({
				type: 'bundle',
				isVisualHold: expected,
			});
			DefaultInteractionID.current = null;
		},
	);

	it('keeps legacy hold storage when the gate is off', () => {
		failGate(gate);
		addNewInteraction('first', 'picker', 'press', 0, 1, null);
		addHold('first', [], 'results', false, 0, { type: 'network', isVisualHold: true });
		expect([...interactions.get('first')!.holdActive.values()]).toEqual([
			{ labelStack: [], name: 'results', start: 0 },
		]);
	});
});
