import React, { type ReactNode, useContext } from 'react';

import { renderHook } from '@testing-library/react';
import { bind } from 'bind-event-listener';

import { failGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { getConfig, setUFOConfig } from '../../config';
import { clearActiveTrace } from '../../experience-trace-id-context/clear-active-trace';
import { getActiveTrace } from '../../experience-trace-id-context/get-active-trace';
import { setActiveTrace } from '../../experience-trace-id-context/set-active-trace';
import UFOInteractionContext from '../../interaction-context';
import DefaultInteractionID from '../../interaction-id-context/defaultInteractionId';
import {
	abortAll,
	addOnCancelCallback,
	getActiveInteraction,
	PreviousInteractionLog,
	sinkInteractionHandler,
	tryComplete,
} from '../../interaction-metrics';
import UFOSegment from '../segment';

const reportInteraction = jest.fn();

function Wrapper({ children }: { children: ReactNode }) {
	return <UFOSegment name="presses">{children}</UFOSegment>;
}

function setupTracing() {
	const { result } = renderHook(() => useContext(UFOInteractionContext), { wrapper: Wrapper });
	if (!result.current) {
		throw new Error('Expected an enabled UFO interaction context');
	}
	return result.current;
}

describe('pending presses', () => {
	beforeAll(() => {
		sinkInteractionHandler(reportInteraction);
	});

	beforeEach(() => {
		jest.useFakeTimers();
		reportInteraction.mockClear();
		failGate('platform_ufo_enable_otel_context_manager');
		setUFOConfig({
			enabled: true,
			product: 'test',
			region: 'test',
			rates: { outer: 1, inner: 1, dropped: 0, previous: 1, unknown: 0 },
			interactionTimeout: { outer: 20, inner: 200 },
			minorInteractions: ['minor'],
		});
	});

	afterEach(() => {
		abortAll('timeout');
		clearActiveTrace();
		DefaultInteractionID.current = null;
		jest.useRealTimers();
	});

	it('uses the default name for direct presses and skips unnamed capture', () => {
		const context = setupTracing();
		setUFOConfig({ ...getConfig()!, rates: { unknown: 1 } });

		context.tracePress(undefined, 42, { pending: true });
		expect(getActiveInteraction()).toBeUndefined();

		context.tracePress(undefined, 43);
		expect(getActiveInteraction()).toMatchObject({ ufoName: 'unknown', start: 43 });
	});

	it('renames the same press in capture and confirms the last name in bubble', () => {
		const context = setupTracing();
		const timestamp = 42;
		context.tracePress('outer', timestamp, { pending: true });
		const pending = getActiveInteraction()!;
		const trace = getActiveTrace();
		tryComplete(pending.id);
		expect(reportInteraction).not.toHaveBeenCalled();

		const releaseHold = context.hold('entry-point');
		context.tracePress('inner', timestamp, { pending: true });
		expect(getActiveInteraction()).toBe(pending);
		expect(pending.ufoName).toBe('inner');
		context.confirmPendingPress?.(undefined, timestamp);
		expect(getActiveInteraction()?.pendingPress).toBeDefined();
		context.confirmPendingPress?.('inner', timestamp);
		context.confirmPendingPress?.('outer', timestamp);
		jest.advanceTimersByTime(21);
		tryComplete(pending.id);

		expect(getActiveTrace()).toEqual(trace);
		expect(getActiveInteraction()).toBe(pending);
		expect(pending).toMatchObject({ ufoName: 'inner', start: timestamp, rate: 1 });
		expect(pending.pendingPress).toBeUndefined();
		expect(reportInteraction).not.toHaveBeenCalled();

		releaseHold?.();
		tryComplete(pending.id);
		expect(reportInteraction).toHaveBeenCalledTimes(1);
		expect(reportInteraction).toHaveBeenCalledWith(
			pending.id,
			expect.objectContaining({ ufoName: 'inner' }),
		);
	});

	it('uses the confirmed name’s regular timeout when a press stays active', () => {
		const context = setupTracing();
		context.tracePress('outer', 42, { pending: true });
		const pending = getActiveInteraction()!;
		context.hold('entry-point');
		context.tracePress('inner', 42, { pending: true });
		context.confirmPendingPress?.('inner', 42);

		jest.advanceTimersByTime(199);
		expect(getActiveInteraction()).toBe(pending);

		jest.advanceTimersByTime(1);
		expect(getActiveInteraction()).toBeUndefined();
		expect(reportInteraction).toHaveBeenCalledWith(
			pending.id,
			expect.objectContaining({ ufoName: 'inner', abortReason: 'timeout' }),
		);
	});

	it('confirms the matching capture even if the name is now configured as a minor press', () => {
		const context = setupTracing();
		context.tracePress('outer', 42, { pending: true });
		const pending = getActiveInteraction();
		setUFOConfig({ ...getConfig()!, minorInteractions: ['outer'] });

		context.confirmPendingPress?.('outer', 42);
		jest.advanceTimersByTime(0);

		expect(getActiveInteraction()).toBe(pending);
		expect(pending?.pendingPress).toBeUndefined();
		expect(pending?.minorInteractions).toEqual([]);
	});

	it('silently expires an unconfirmed press and preserves an independent newer trace', () => {
		const context = setupTracing();
		const previous = { ...PreviousInteractionLog };
		const onFinish = jest.fn();
		const cancel = jest.fn();
		const unbind = bind(window, { type: 'UFO_FINISH_INTERACTION', listener: onFinish });

		try {
			const timerCount = jest.getTimerCount();
			context.tracePress('outer', 42, { pending: true });
			expect(jest.getTimerCount()).toBe(timerCount + 1);
			addOnCancelCallback(getActiveInteraction()!.id, cancel);
			setActiveTrace('new-trace', 'new-span', 'transition');
			jest.advanceTimersByTime(0);

			expect(getActiveInteraction()).toBeUndefined();
			expect(DefaultInteractionID.current).toBeNull();
			expect(getActiveTrace()).toMatchObject({ traceId: 'new-trace' });
			expect(PreviousInteractionLog).toEqual(previous);
			expect(cancel).toHaveBeenCalledTimes(1);
			expect(reportInteraction).not.toHaveBeenCalled();
			expect(onFinish).not.toHaveBeenCalled();
		} finally {
			unbind();
		}
	});

	it('expires when bubble handlers do not match the last captured name', () => {
		const context = setupTracing();
		context.tracePress('outer', 42, { pending: true });
		context.tracePress('inner', 42, { pending: true });
		context.confirmPendingPress?.('outer', 42);
		expect(getActiveInteraction()?.pendingPress).toBeDefined();

		jest.advanceTimersByTime(0);

		expect(getActiveInteraction()).toBeUndefined();
		expect(reportInteraction).not.toHaveBeenCalled();
	});

	it('uses the winning name for sampling and keeps sampled-out clicks claimed', () => {
		const context = setupTracing();
		context.tracePress('outer', 42, { pending: true });
		context.tracePress('dropped', 42, { pending: true });
		context.confirmPendingPress?.('dropped', 42);
		context.confirmPendingPress?.('outer', 42);

		expect(getActiveInteraction()).toBeUndefined();
		expect(reportInteraction).not.toHaveBeenCalled();
	});

	it('starts a new press for a new click when the current press is already confirmed', () => {
		const context = setupTracing();
		context.tracePress('inner', 42, { pending: true });
		context.confirmPendingPress?.('inner', 42);
		const confirmed = getActiveInteraction()!;

		context.tracePress('outer', 43, { pending: false });
		const nextPress = getActiveInteraction()!;
		context.confirmPendingPress?.('inner', 43);

		expect(nextPress.id).not.toBe(confirmed.id);
		expect(nextPress).toMatchObject({ ufoName: 'outer', start: 43 });
		expect(getActiveInteraction()).toBe(nextPress);
	});

	it('records a minor press without promoting it to the pending press name', () => {
		const context = setupTracing();
		context.tracePress('outer', 42, { pending: true });
		context.tracePress('minor', 42, { pending: true });
		context.confirmPendingPress?.('minor', 42);

		expect(getActiveInteraction()?.pendingPress).toBeDefined();

		context.confirmPendingPress?.('outer', 42);
		expect(getActiveInteraction()).toMatchObject({
			ufoName: 'outer',
			minorInteractions: [{ name: 'minor', startTime: 42 }],
		});
	});

	it('cancels an older press on capture and starts a regular press when capture did not run', () => {
		const context = setupTracing();
		context.tracePress('previous', 42);
		const previousId = getActiveInteraction()?.id;
		context.tracePress('outer', 43, { pending: true });
		const provisionalId = getActiveInteraction()?.id;
		context.tracePress('inner', 44);
		context.confirmPendingPress?.('outer', 43);
		jest.advanceTimersByTime(0);

		expect(getActiveInteraction()).toMatchObject({ ufoName: 'inner', start: 44 });
		expect(getActiveInteraction()?.id).not.toBe(provisionalId);
		expect(reportInteraction).toHaveBeenCalledTimes(1);
		expect(reportInteraction).toHaveBeenCalledWith(
			previousId,
			expect.objectContaining({
				abortReason: 'new_interaction',
				abortedByInteractionName: 'outer',
			}),
		);
	});
});
