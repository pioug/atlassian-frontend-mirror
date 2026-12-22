import { waitFor } from '@testing-library/react';

import {
	mockReactDomWarningGlobal,
	mockResetUFOInstance,
	useFakeTimers,
} from '../__tests__/_testing-library';
import type { FakeUFOInstance } from '../__tests__/_testing-library';
import * as AnalyticsModule from '../analytics';
import { ari, containerAri, getReactionSummary, getUser } from '../MockReactionsClient';
import { type Client, ReactionStatus, ReactionUpdateType } from '../types';
import { MemoryReactionsStore, ufoExperiences } from './MemoryReactionsStore';

const fakeCreateAndFireSafe = jest.fn();
const spyCreateAndFireSafe = jest.spyOn(AnalyticsModule, 'createAndFireSafe');

// when creating a rejected promise like `const a = Promise.reject('')` in a test, it causes the test failed
// because the rejected value is not caught and handled correctly. That make very hard to test and debug the root cause.
// This helper will create a rejected-promise-like so the test does not need to catch the exception/error.

const createSafeRejectedPromise = (error: any) => {
	const catchError = () => {
		// ignore the error
	};
	const catchFn = (callback: (error: any) => Promise<void>) => {
		try {
			const promise = callback(error);
			if (promise.then !== undefined) {
				promise.catch(catchError);
			}
		} catch (e) {
			catchError();
		}
	};

	return {
		then: () => ({
			then: () => ({
				catch: catchFn,
			}),
			catch: catchFn,
		}),
	};
};

describe('MemoryReactionsStore', () => {
	const fakeCreateAnalyticsEvent = jest.fn();
	const fakeAddUFOInstance: FakeUFOInstance = {
		start: jest.fn(),
		success: jest.fn(),
		failure: jest.fn(),
		abort: jest.fn(),
		addMetadata: jest.fn(),
	};
	const fakeRemoveUFOInstance: FakeUFOInstance = {
		start: jest.fn(),
		success: jest.fn(),
		failure: jest.fn(),
		abort: jest.fn(),
		addMetadata: jest.fn(),
	};
	const fakeRenderUFOInstance: FakeUFOInstance = {
		start: jest.fn(),
		success: jest.fn(),
		failure: jest.fn(),
		abort: jest.fn(),
		addMetadata: jest.fn(),
	};

	const fakeFetchDetailsUFOInstance: FakeUFOInstance = {
		start: jest.fn(),
		success: jest.fn(),
		failure: jest.fn(),
		abort: jest.fn(),
		addMetadata: jest.fn(),
	};

	const fakeClient: Client = {
		getReactions: jest.fn(),
		getDetailedReaction: jest.fn(),
		addReaction: jest.fn(),
		deleteReaction: jest.fn(),
	};

	const successCallBackFn = jest.fn();
	const failureCallBackFn = jest.fn();

	/**
	 * Mock the getInstance method for all different UfoExperience object
	 */
	const loadFakeUFOInstances = () => {
		ufoExperiences.add.getInstance = jest.fn(() => fakeAddUFOInstance as any);
		ufoExperiences.remove.getInstance = jest.fn(() => fakeRemoveUFOInstance as any);
		ufoExperiences.render = jest.fn(() => fakeRenderUFOInstance as any);
		ufoExperiences.fetchDetails.getInstance = jest.fn(() => fakeFetchDetailsUFOInstance as any);
	};

	let store: MemoryReactionsStore;
	mockReactDomWarningGlobal(
		() => {
			spyCreateAndFireSafe.mockImplementation(fakeCreateAndFireSafe);
			loadFakeUFOInstances();
		},
		() => {
			spyCreateAndFireSafe.mockRestore();
		},
	);
	useFakeTimers(() => {
		(fakeClient.getReactions as jest.Mock<any>).mockReset();
		(fakeClient.getDetailedReaction as jest.Mock<any>).mockReset();
		(fakeClient.addReaction as jest.Mock<any>).mockReset();
		(fakeClient.deleteReaction as jest.Mock<any>).mockReset();

		fakeCreateAndFireSafe.mockReset();
		successCallBackFn.mockReset();
		failureCallBackFn.mockReset();

		[
			fakeAddUFOInstance,
			fakeRemoveUFOInstance,
			fakeRenderUFOInstance,
			fakeFetchDetailsUFOInstance,
		].forEach((instance) => {
			mockResetUFOInstance(instance);
			instance.addMetadata.mockReset();
		});

		store = new MemoryReactionsStore(fakeClient);
	});

	it('uses the supplied state without replacing unrelated entries', () => {
		const state = {
			reactions: { item: { status: ReactionStatus.ready as const, reactions: [] } },
			flash: { item: { emoji: true } },
			particleEffectByEmoji: { item: { emoji: true } },
		};
		store = new MemoryReactionsStore(fakeClient, state);
		expect(store.getState()).toBe(state);
	});

	it('combines multiple ARI arguments and calls for the same container into one request', async () => {
		const response = Promise.resolve({});
		jest.mocked(fakeClient.getReactions).mockReturnValue(response);
		store.getReactions(containerAri, 'first', 'second');
		store.getReactions(containerAri, 'third');
		expect(fakeClient.getReactions).not.toHaveBeenCalled();
		jest.runOnlyPendingTimers();
		await response;
		expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);
		expect(fakeClient.getReactions).toHaveBeenCalledWith(containerAri, [
			'first',
			'second',
			'third',
		]);
	});

	it('keeps reaction requests for different containers separate', async () => {
		const response = Promise.resolve({});
		jest.mocked(fakeClient.getReactions).mockReturnValue(response);
		store.getReactions('first-container', ari);
		store.getReactions('second-container', ari);
		jest.runOnlyPendingTimers();
		await response;
		expect(fakeClient.getReactions).toHaveBeenCalledTimes(2);
		expect(fakeClient.getReactions).toHaveBeenCalledWith('first-container', [ari]);
		expect(fakeClient.getReactions).toHaveBeenCalledWith('second-container', [ari]);
	});

	it('preserves existing emoji positions and appends newly fetched reactions', async () => {
		const clap = getReactionSummary(':clap:', 1, true);
		const thumbsUp = getReactionSummary(':thumbsup:', 2, false);
		const fire = getReactionSummary(':fire:', 9, false);
		store = new MemoryReactionsStore(fakeClient, {
			reactions: {
				[`${containerAri}|${ari}`]: { status: ReactionStatus.ready, reactions: [clap, thumbsUp] },
			},
			flash: {},
			particleEffectByEmoji: {},
		});
		const refreshedThumbsUp = { ...thumbsUp, count: 8 };
		const response = Promise.resolve({ [ari]: [fire, refreshedThumbsUp, clap] });
		jest.mocked(fakeClient.getReactions).mockReturnValue(response);
		store.getReactions(containerAri, ari);
		jest.runOnlyPendingTimers();
		await response;
		expect(store.getState().reactions[`${containerAri}|${ari}`]).toEqual({
			status: ReactionStatus.ready,
			reactions: [clap, refreshedThumbsUp, fire],
		});
	});

	it('removes nonpositive reactions from a fetched response', async () => {
		const positive = getReactionSummary(':clap:', 2, false);
		const response = Promise.resolve({
			[ari]: [
				getReactionSummary(':fire:', 0, false),
				positive,
				getReactionSummary(':thumbsup:', -1, false),
			],
		});
		jest.mocked(fakeClient.getReactions).mockReturnValue(response);
		store.getReactions(containerAri, ari);
		jest.runOnlyPendingTimers();
		await response;
		expect(store.getState().reactions[`${containerAri}|${ari}`]).toEqual({
			status: ReactionStatus.ready,
			reactions: [positive],
		});
	});

	it('marks only the requested ARIs as failed and preserves unrelated state', async () => {
		const retained = {
			status: ReactionStatus.ready as const,
			reactions: [getReactionSummary(':clap:', 2, true)],
		};
		const initialState = {
			reactions: { unrelated: retained },
			flash: { unrelated: { emoji: true } },
			particleEffectByEmoji: { unrelated: { emoji: true } },
		};
		store = new MemoryReactionsStore(fakeClient, initialState);
		jest.mocked(fakeClient.getReactions).mockRejectedValue({ code: 500 });
		store.getReactions(containerAri, 'first', 'second');
		jest.runOnlyPendingTimers();
		await waitFor(() =>
			expect(store.getState().reactions[`${containerAri}|first`]).toMatchObject({
				status: ReactionStatus.error,
			}),
		);
		expect(store.getState()).toEqual({
			...initialState,
			reactions: {
				unrelated: retained,
				[`${containerAri}|first`]: { status: ReactionStatus.error, reactions: [] },
				[`${containerAri}|second`]: { status: ReactionStatus.error, reactions: [] },
			},
		});
	});

	it('ignores add and toggle actions when reaction state is missing or loading', () => {
		store.addReaction(containerAri, ari, 'emoji');
		store.toggleReaction(containerAri, ari, 'emoji');
		const loadingState = {
			reactions: { [`${containerAri}|${ari}`]: { status: ReactionStatus.loading as const } },
			flash: {},
			particleEffectByEmoji: {},
		};
		store = new MemoryReactionsStore(fakeClient, loadingState);
		store.addReaction(containerAri, ari, 'emoji');
		store.toggleReaction(containerAri, ari, 'emoji');
		expect(fakeClient.addReaction).not.toHaveBeenCalled();
		expect(fakeClient.deleteReaction).not.toHaveBeenCalled();
		expect(store.getState()).toBe(loadingState);
	});

	it('inserts a newly selected emoji with an optimistic count of one', async () => {
		const existing = getReactionSummary(':clap:', 2, true);
		store = new MemoryReactionsStore(fakeClient, {
			reactions: {
				[`${containerAri}|${ari}`]: { status: ReactionStatus.ready, reactions: [existing] },
			},
			flash: {},
			particleEffectByEmoji: {},
		});
		const response = Promise.resolve([getReactionSummary(':fire:', 1, true)]);
		jest.mocked(fakeClient.addReaction).mockReturnValue(response);
		store.addReaction(containerAri, ari, 'new-emoji');
		expect(store.getState().reactions[`${containerAri}|${ari}`]).toEqual({
			status: ReactionStatus.ready,
			reactions: [
				existing,
				{
					ari,
					containerAri,
					emojiId: 'new-emoji',
					count: 1,
					reacted: true,
					optimisticallyUpdated: true,
				},
			],
		});
		expect(fakeClient.addReaction).toHaveBeenCalledWith(containerAri, ari, 'new-emoji', undefined);
		await response;
	});

	it('removes the last reaction when toggling its count to zero', async () => {
		const reaction = getReactionSummary(':clap:', 1, true);
		store = new MemoryReactionsStore(fakeClient, {
			reactions: {
				[`${containerAri}|${ari}`]: { status: ReactionStatus.ready, reactions: [reaction] },
			},
			flash: {},
			particleEffectByEmoji: {},
		});
		const response = Promise.resolve([]);
		jest.mocked(fakeClient.deleteReaction).mockReturnValue(response);
		store.toggleReaction(containerAri, ari, reaction.emojiId);
		expect(store.getState().reactions[`${containerAri}|${ari}`]).toEqual({
			status: ReactionStatus.ready,
			reactions: [],
		});
		await response;
	});

	it('keeps the reaction flash active for 700 milliseconds', () => {
		const reaction = getReactionSummary(':clap:', 1, true);
		const key = `${containerAri}|${ari}`;
		store = new MemoryReactionsStore(fakeClient, {
			reactions: { [key]: { status: ReactionStatus.ready, reactions: [reaction] } },
			flash: {},
			particleEffectByEmoji: {},
		});
		store.addReaction(containerAri, ari, reaction.emojiId);
		jest.advanceTimersByTime(699);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(store.getState().flash[key][reaction.emojiId]).toBe(true);
		jest.advanceTimersByTime(1);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(store.getState().flash[key][reaction.emojiId]).toBe(false);
		expect(fakeClient.addReaction).not.toHaveBeenCalled();
	});

	it('keeps newly added reaction particles active for 1500 milliseconds', async () => {
		const reaction = getReactionSummary(':clap:', 1, false);
		const key = `${containerAri}|${ari}`;
		store = new MemoryReactionsStore(fakeClient, {
			reactions: { [key]: { status: ReactionStatus.ready, reactions: [reaction] } },
			flash: {},
			particleEffectByEmoji: {},
		});
		const response = Promise.resolve([{ ...reaction, count: 2, reacted: true }]);
		jest.mocked(fakeClient.addReaction).mockReturnValue(response);
		store.addReaction(containerAri, ari, reaction.emojiId);
		jest.advanceTimersByTime(1499);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(store.getState().particleEffectByEmoji[key][reaction.emojiId]).toBe(true);
		jest.advanceTimersByTime(1);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(store.getState().particleEffectByEmoji[key][reaction.emojiId]).toBe(false);
		await response;
	});

	it('disables an active particle effect as soon as its reaction is removed', async () => {
		const reaction = getReactionSummary(':clap:', 2, true);
		const key = `${containerAri}|${ari}`;
		store = new MemoryReactionsStore(fakeClient, {
			reactions: { [key]: { status: ReactionStatus.ready, reactions: [reaction] } },
			flash: {},
			particleEffectByEmoji: { [key]: { [reaction.emojiId]: true } },
		});
		const response = Promise.resolve([]);
		jest.mocked(fakeClient.deleteReaction).mockReturnValue(response);
		store.toggleReaction(containerAri, ari, reaction.emojiId);
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(store.getState().particleEffectByEmoji[key][reaction.emojiId]).toBe(false);
		await response;
	});

	it('passes store metadata to reaction deletion and its experience', async () => {
		const metadata = { subproduct: 'test-product' };
		const reaction = getReactionSummary(':clap:', 2, true);
		store = new MemoryReactionsStore(
			fakeClient,
			{
				reactions: {
					[`${containerAri}|${ari}`]: { status: ReactionStatus.ready, reactions: [reaction] },
				},
				flash: {},
				particleEffectByEmoji: {},
			},
			metadata,
		);
		const response = Promise.resolve([]);
		jest.mocked(fakeClient.deleteReaction).mockReturnValue(response);
		store.toggleReaction(containerAri, ari, reaction.emojiId);
		expect(fakeClient.deleteReaction).toHaveBeenCalledWith(
			containerAri,
			ari,
			reaction.emojiId,
			metadata,
		);
		expect(fakeRemoveUFOInstance.addMetadata).toHaveBeenCalledWith({
			source: 'MemoryReactionsStore',
			storeMetadata: metadata,
			ari,
			containerAri,
			emojiId: reaction.emojiId,
		});
		await response;
	});

	it('reports the removed action and decremented count in its success callback', async () => {
		const reaction = getReactionSummary(':clap:', 3, true);
		store = new MemoryReactionsStore(fakeClient, {
			reactions: {
				[`${containerAri}|${ari}`]: { status: ReactionStatus.ready, reactions: [reaction] },
			},
			flash: {},
			particleEffectByEmoji: {},
		});
		const response = Promise.resolve([]);
		jest.mocked(fakeClient.deleteReaction).mockReturnValue(response);
		store.toggleReaction(containerAri, ari, reaction.emojiId, successCallBackFn);
		await response;
		expect(successCallBackFn).toHaveBeenCalledTimes(1);
		expect(successCallBackFn).toHaveBeenCalledWith(
			ReactionUpdateType.removed,
			ari,
			reaction.emojiId,
			2,
		);
	});

	it('keeps other listeners registered when one listener is removed', async () => {
		const removed = jest.fn();
		const retained = jest.fn();
		store.onChange(removed);
		store.onChange(retained);
		store.removeOnChangeListener(removed);
		const response = Promise.resolve({ [ari]: [] });
		jest.mocked(fakeClient.getReactions).mockReturnValue(response);
		store.getReactions(containerAri, ari);
		jest.runOnlyPendingTimers();
		await response;
		jest.runOnlyPendingTimers();
		expect(removed).not.toHaveBeenCalled();
		expect(retained).toHaveBeenCalledTimes(1);
		expect(retained).toHaveBeenCalledWith(store.getState());
	});

	it('does not create reaction state when details arrive before reactions are loaded', async () => {
		const response = Promise.resolve({
			...getReactionSummary(':clap:', 3, true),
			users: [getUser('user', 'User')],
		});
		jest.mocked(fakeClient.getDetailedReaction).mockReturnValue(response);
		store.getDetailedReaction(containerAri, ari, '1f44f');
		await response;
		expect(store.getState()).toEqual({ reactions: {}, flash: {}, particleEffectByEmoji: {} });
		expect(fakeFetchDetailsUFOInstance.success).toHaveBeenCalledTimes(1);
	});

	it('does not insert an unknown emoji when its reaction details arrive', async () => {
		const existing = getReactionSummary(':clap:', 3, true);
		const key = `${containerAri}|${ari}`;
		store = new MemoryReactionsStore(fakeClient, {
			reactions: { [key]: { status: ReactionStatus.ready, reactions: [existing] } },
			flash: {},
			particleEffectByEmoji: {},
		});
		const response = Promise.resolve({
			...getReactionSummary(':fire:', 4, true),
			users: [getUser('user', 'User')],
		});
		jest.mocked(fakeClient.getDetailedReaction).mockReturnValue(response);
		store.getDetailedReaction(containerAri, ari, '1f525');
		await response;
		expect(store.getState().reactions[key]).toEqual({
			status: ReactionStatus.ready,
			reactions: [existing],
		});
	});

	it('updates state without failure analytics when fetching reactions is unauthorized', async () => {
		jest.mocked(fakeClient.getReactions).mockRejectedValue({ code: 401 });
		store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);
		store.getReactions(containerAri, ari);
		jest.runOnlyPendingTimers();
		await waitFor(() =>
			expect(store.getState().reactions[`${containerAri}|${ari}`]).toMatchObject({
				status: ReactionStatus.error,
			}),
		);
		expect(fakeCreateAndFireSafe).not.toHaveBeenCalled();
		expect(fakeRenderUFOInstance.failure).not.toHaveBeenCalled();
	});

	it('updates state without failure analytics when fetching reactions is forbidden', async () => {
		jest.mocked(fakeClient.getReactions).mockRejectedValue({ code: 403 });
		store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);
		store.getReactions(containerAri, ari);
		jest.runOnlyPendingTimers();
		await waitFor(() =>
			expect(store.getState().reactions[`${containerAri}|${ari}`]).toMatchObject({
				status: ReactionStatus.error,
			}),
		);
		expect(fakeCreateAndFireSafe).not.toHaveBeenCalled();
		expect(fakeRenderUFOInstance.failure).not.toHaveBeenCalled();
	});

	it('rolls back an unauthorized addition without firing service failure analytics', () => {
		const reaction = getReactionSummary(':clap:', 3, false);
		const key = `${containerAri}|${ari}`;
		store = new MemoryReactionsStore(fakeClient, {
			reactions: { [key]: { status: ReactionStatus.ready, reactions: [reaction] } },
			flash: {},
			particleEffectByEmoji: {},
		});
		const error = { code: 401 };
		(fakeClient.addReaction as jest.Mock).mockReturnValue(createSafeRejectedPromise(error));
		store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);
		store.addReaction(containerAri, ari, reaction.emojiId, undefined, failureCallBackFn);
		expect(fakeCreateAndFireSafe).not.toHaveBeenCalled();
		expect(fakeAddUFOInstance.failure).not.toHaveBeenCalled();
		expect(failureCallBackFn).toHaveBeenCalledWith(
			ReactionUpdateType.added,
			ari,
			reaction.emojiId,
			error,
		);
		expect(store.getState().reactions[key]).toEqual({
			status: ReactionStatus.ready,
			reactions: [{ ...reaction, optimisticallyUpdated: true }],
		});
	});

	it('rolls back a forbidden addition without firing service failure analytics', () => {
		const reaction = getReactionSummary(':clap:', 3, false);
		const key = `${containerAri}|${ari}`;
		store = new MemoryReactionsStore(fakeClient, {
			reactions: { [key]: { status: ReactionStatus.ready, reactions: [reaction] } },
			flash: {},
			particleEffectByEmoji: {},
		});
		const error = { code: 403 };
		(fakeClient.addReaction as jest.Mock).mockReturnValue(createSafeRejectedPromise(error));
		store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);
		store.addReaction(containerAri, ari, reaction.emojiId, undefined, failureCallBackFn);
		expect(fakeCreateAndFireSafe).not.toHaveBeenCalled();
		expect(fakeAddUFOInstance.failure).not.toHaveBeenCalled();
		expect(failureCallBackFn).toHaveBeenCalledWith(
			ReactionUpdateType.added,
			ari,
			reaction.emojiId,
			error,
		);
		expect(store.getState().reactions[key]).toEqual({
			status: ReactionStatus.ready,
			reactions: [{ ...reaction, optimisticallyUpdated: true }],
		});
	});
});
