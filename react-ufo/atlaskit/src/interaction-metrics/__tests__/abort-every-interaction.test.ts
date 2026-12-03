import type { AbortReasonType, LifecycleObservationType } from '../../common/common/types';
import { setUFOConfig } from '../../config';
import DefaultInteractionID from '../../interaction-id-context/defaultInteractionId';
import { interactions } from '../common/constants';
import {
	abort,
	abortAll,
	abortEveryInteraction,
	addHold,
	addNewInteraction,
	tryComplete,
} from '../index';

const mockPerformanceNow = jest.fn(() => 1000);
Object.defineProperty(global.performance, 'now', {
	writable: true,
	value: mockPerformanceNow,
});

const startInteraction = (interactionId: string, withHold: boolean) => {
	addNewInteraction(interactionId, 'test-ufo-name', 'press', 1000, 1, null, null, null);
	if (withHold) {
		addHold(interactionId, [{ name: 'segment1' }], 'regular-hold', false);
	}
	return interactions.get(interactionId)!;
};

describe('abortEveryInteraction', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		interactions.clear();
		DefaultInteractionID.current = null;
		mockPerformanceNow.mockReturnValue(1000);
		setUFOConfig({ enabled: true, product: 'test-product', region: 'test-region' });
	});

	afterEach(() => {
		interactions.clear();
		DefaultInteractionID.current = null;
	});

	it('aborts every open interaction with the reason, with or without active holds', () => {
		const held = startInteraction('held-interaction', true);
		const idle = startInteraction('idle-interaction', false);
		mockPerformanceNow.mockReturnValue(1500);

		abortEveryInteraction('unauthorized');

		[held, idle].forEach((interaction) => {
			expect(interaction.abortReason).toBe('unauthorized');
			expect(interaction.lifecycleObservations).toEqual([
				expect.objectContaining({ type: 'request_unauthorized', timestamp: 1500 }),
			]);
		});
		expect(interactions.size).toBe(0);
	});

	it('does nothing when there is no open interaction', () => {
		expect(() => abortEveryInteraction('unauthorized')).not.toThrow();
		expect(interactions.size).toBe(0);
	});

	it('differs from abortAll, which finishes an interaction with no active holds as a success', () => {
		const idle = startInteraction('idle-interaction', false);

		abortAll('transition');

		expect(idle.abortReason).toBeUndefined();
	});

	describe('when only third-party holds are left', () => {
		const startWithOnlyThirdPartyHold = (interactionId: string) => {
			setUFOConfig({
				enabled: true,
				product: 'test-product',
				region: 'test-region',
				enableVCRawDataRates: { enabled: true, rates: { 'test-ufo-name': 1 } },
			});
			addNewInteraction(interactionId, 'test-ufo-name', 'page_load', 1000, 1, null, null, null);
			addHold(interactionId, [{ name: 'segment1', type: 'third-party' }], '3p-hold', false);
			const removeHold = addHold(interactionId, [{ name: 'segment1' }], 'regular-hold', false);
			removeHold();
			mockPerformanceNow.mockReturnValue(2000);
			tryComplete(interactionId, 2000);
			return interactions.get(interactionId)!;
		};

		it('aborts with reason unauthorized instead of finishing as a success', () => {
			const interaction = startWithOnlyThirdPartyHold('third-party-interaction');

			abortEveryInteraction('unauthorized');

			expect(interaction.abortReason).toBe('unauthorized');
			expect(interactions.size).toBe(0);
		});

		it('still finishes as a success for other reasons, such as timeout', () => {
			const interaction = startWithOnlyThirdPartyHold('third-party-interaction');

			abortEveryInteraction('timeout');

			expect(interaction.abortReason).toBeUndefined();
			expect(interaction.end).toBe(2000);
		});
	});

	const lifecycleTypeByReason: Array<[AbortReasonType, LifecycleObservationType]> = [
		['timeout', 'timeout_expired'],
		['unload', 'page_unloaded'],
		['unauthorized', 'request_unauthorized'],
	];

	it.each(lifecycleTypeByReason)(
		'abort with reason %s records the %s lifecycle observation',
		(reason, type) => {
			const interaction = startInteraction('held-interaction', true);

			abort('held-interaction', reason);

			expect(interaction.abortReason).toBe(reason);
			expect(interaction.lifecycleObservations).toEqual([expect.objectContaining({ type })]);
		},
	);
});
