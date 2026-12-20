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

	const getReactionsResponse = Promise.resolve({
		[ari]: [
			getReactionSummary(':fire:', 2, true),
			getReactionSummary(':thumbsup:', 3, false),
			getReactionSummary(':clap:', 1, true),
		],
	});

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

	describe('with empty state', () => {
		beforeEach(() => {
			store = new MemoryReactionsStore(fakeClient);
		});

		it('should set initial state', () => {
			expect(store.getState()).toMatchObject({
				reactions: {},
				flash: {},
				particleEffectByEmoji: {},
			});
		});

		it('should call client to get reactions', () => {
			(fakeClient.getReactions as jest.Mock<any>).mockReturnValueOnce(getReactionsResponse);

			store.getReactions(containerAri, ari);

			jest.runAllTimers();

			expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);

			return getReactionsResponse.then(() => {
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.ready,
							reactions: [
								getReactionSummary(':thumbsup:', 3, false),
								getReactionSummary(':fire:', 2, true),
								getReactionSummary(':clap:', 1, true),
							],
						},
					},
					flash: {},
					particleEffectByEmoji: {},
				});
			});
		});

		it('should update error state if get reactions failed with response', () => {
			const error = { code: 503, reason: 'error' };
			const response = createSafeRejectedPromise(error);

			(fakeClient.getReactions as jest.Mock<any>).mockReturnValueOnce(response);

			store.getReactions(containerAri, ari);

			jest.runAllTimers();

			expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);

			return expect(store.getState()).toMatchObject({
				reactions: {
					[`${containerAri}|${ari}`]: {
						status: ReactionStatus.error,
						reactions: [],
					},
				},
				flash: {},
				particleEffectByEmoji: {},
			});
		});

		// errors thrown at requestService.fetch in serviceUtils
		it('should update error state if get reactions failed with no response but error code available', async () => {
			const error = { code: 404, reason: 'error' };

			(fakeClient.getReactions as jest.Mock<any>).mockRejectedValueOnce(error);

			store.getReactions(containerAri, ari);

			jest.runAllTimers();

			expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);

			await waitFor(() => {
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.error,
							reactions: [],
						},
					},
					flash: {},
					particleEffectByEmoji: {},
				});
			});
		});

		// errors thrown at requestService.fetch in serviceUtils
		it('should update error state if get reactions failed with no error code', async () => {
			const error = new Error(`I'm error`);

			(fakeClient.getReactions as jest.Mock<any>).mockRejectedValueOnce(error);

			store.getReactions(containerAri, ari);

			jest.runAllTimers();

			expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);

			await waitFor(() => {
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.error,
							reactions: [],
						},
					},
					flash: {},
					particleEffectByEmoji: {},
				});
			});
		});

		it('should notify notify onUpdate', () => {
			(fakeClient.getReactions as jest.Mock<any>).mockReturnValueOnce(getReactionsResponse);

			const callback = jest.fn();
			store.onChange(callback);

			store.getReactions(containerAri, ari);

			jest.runAllTimers();

			return getReactionsResponse.then(() => {
				// we need to run all timers because onUpdate notification is batched
				jest.runAllTimers();
				expect(callback).toHaveBeenCalledTimes(1);
				expect(callback).toHaveBeenCalledWith({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.ready,
							reactions: [
								getReactionSummary(':thumbsup:', 3, false),
								getReactionSummary(':fire:', 2, true),
								getReactionSummary(':clap:', 1, true),
							],
						},
					},
					flash: {},
					particleEffectByEmoji: {},
				});
			});
		});

		it('should not notify after removing the callback', () => {
			(fakeClient.getReactions as jest.Mock<any>).mockReturnValueOnce(getReactionsResponse);

			const callback = jest.fn();
			store.onChange(callback);

			store.removeOnChangeListener(callback);

			store.getReactions(containerAri, ari);

			jest.runAllTimers();

			return getReactionsResponse.then(() => {
				// we need to run all timers because onUpdate notification is batched
				jest.runAllTimers();
				expect(callback).not.toHaveBeenCalled();
			});
		});
	});

	describe('with metadata set', () => {
		const metadata = {
			subproduct: 'atlaskit-test',
		};
		beforeEach(() => {
			store = new MemoryReactionsStore(
				fakeClient,
				{
					reactions: {
						[`${containerAri}|${ari}`]: {
							reactions: [
								getReactionSummary(':thumbsup:', 3, false),
								getReactionSummary(':clap:', 3, true),
							],
							status: ReactionStatus.ready,
						},
					},
					flash: {},
					particleEffectByEmoji: {},
				},
				metadata,
			);
		});

		it('should send metadata information when adding a reaction', () => {
			const response = Promise.resolve(getReactionSummary(':thumbsup:', 4, true));

			(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(response);

			store.addReaction(containerAri, ari, '1f44d');

			expect(fakeClient.addReaction).toHaveBeenCalledWith(containerAri, ari, '1f44d', metadata);
		});
	});
	describe('with state set', () => {
		beforeEach(() => {
			store = new MemoryReactionsStore(fakeClient, {
				reactions: {
					[`${containerAri}|${ari}`]: {
						reactions: [
							getReactionSummary(':thumbsup:', 3, false),
							getReactionSummary(':clap:', 3, true),
						],
						status: ReactionStatus.ready,
					},
				},
				flash: {},
				particleEffectByEmoji: {},
			});
		});

		it('should call adaptor to add reaction', () => {
			const response = Promise.resolve(getReactionSummary(':thumbsup:', 4, true));

			(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(response);

			store.addReaction(containerAri, ari, '1f44d');

			expect(store.getState()).toMatchObject({
				reactions: {
					[`${containerAri}|${ari}`]: {
						status: ReactionStatus.ready,
						reactions: [
							{
								...getReactionSummary(':thumbsup:', 4, true),
								optimisticallyUpdated: true,
							},
							getReactionSummary(':clap:', 3, true),
						],
					},
				},
			});
		});

		it('should call adaptor to add reaction using toggle action', () => {
			const response = Promise.resolve(getReactionSummary(':thumbsup:', 4, true));

			(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(response);

			store.toggleReaction(containerAri, ari, '1f44d');

			expect(store.getState()).toMatchObject({
				reactions: {
					[`${containerAri}|${ari}`]: {
						status: ReactionStatus.ready,
						reactions: [
							{
								...getReactionSummary(':thumbsup:', 4, true),
								optimisticallyUpdated: true,
							},
							getReactionSummary(':clap:', 3, true),
						],
					},
				},
			});
		});

		it('should flash reaction when the user tries to add it again', () => {
			store.addReaction(containerAri, ari, '1f44f');

			expect(store.getState()).toMatchObject({
				reactions: {
					[`${containerAri}|${ari}`]: {
						status: ReactionStatus.ready,
						reactions: [
							getReactionSummary(':thumbsup:', 3, false),
							getReactionSummary(':clap:', 3, true),
						],
					},
				},
				flash: {
					[`${containerAri}|${ari}`]: { '1f44f': true },
				},
				particleEffectByEmoji: {},
			});

			expect(fakeClient.addReaction).not.toHaveBeenCalled();
		});

		it('should call success callback passed to add reaction using toggle action if defined', async () => {
			const REACTIONS_COUNT = 4;
			const response = Promise.resolve(getReactionSummary(':thumbsup:', REACTIONS_COUNT, true));

			(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(response);

			await store.toggleReaction(containerAri, ari, '1f44d', successCallBackFn);

			expect(successCallBackFn).toHaveBeenCalledTimes(1);

			expect(successCallBackFn).toHaveBeenCalledWith(
				ReactionUpdateType.added,
				ari,
				'1f44d',
				REACTIONS_COUNT,
			);
		});

		it('should call adaptor to remove reaction', () => {
			(fakeClient.deleteReaction as jest.Mock<any>).mockRejectedValueOnce(
				new Error('delete error'),
			);

			store.toggleReaction(containerAri, ari, '1f44f');

			expect(store.getState()).toMatchObject({
				reactions: {
					[`${containerAri}|${ari}`]: {
						status: ReactionStatus.ready,
						reactions: [
							getReactionSummary(':thumbsup:', 3, false),
							{
								...getReactionSummary(':clap:', 2, false),
								optimisticallyUpdated: true,
							},
						],
					},
				},
			});
		});

		it('should call success callback passed to remove reaction using toggle action if defined', async () => {
			const response = Promise.resolve();
			(fakeClient.deleteReaction as jest.Mock<any>).mockReturnValueOnce(response);

			store.toggleReaction(containerAri, ari, '1f44f', successCallBackFn);

			await response;

			expect(successCallBackFn).toHaveBeenCalledTimes(1);
		});

		it('should revert the optimistic update and call onFailure when adding a reaction fails and onFailure is passed', async () => {
			const error = new Error('add error');
			(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(
				createSafeRejectedPromise(error),
			);

			store.addReaction(containerAri, ari, '1f44d', undefined, failureCallBackFn);

			await waitFor(() => {
				expect(failureCallBackFn).toHaveBeenCalledWith(
					ReactionUpdateType.added,
					ari,
					'1f44d',
					error,
				);
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.ready,
							reactions: [
								getReactionSummary(':thumbsup:', 3, false),
								getReactionSummary(':clap:', 3, true),
							],
						},
					},
				});
			});
		});

		it('should revert the optimistic update and call onFailure when removing a reaction fails and onFailure is passed', async () => {
			const error = new Error('delete error');
			(fakeClient.deleteReaction as jest.Mock<any>).mockRejectedValueOnce(error);

			store.toggleReaction(containerAri, ari, '1f44f', undefined, failureCallBackFn);

			await waitFor(() => {
				expect(failureCallBackFn).toHaveBeenCalledWith(
					ReactionUpdateType.removed,
					ari,
					'1f44f',
					error,
				);
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.ready,
							reactions: [
								getReactionSummary(':thumbsup:', 3, false),
								getReactionSummary(':clap:', 3, true),
							],
						},
					},
				});
			});
		});

		it('should not revert the optimistic update when adding a reaction fails and onFailure is not passed', async () => {
			const error = new Error('add error');
			(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(
				createSafeRejectedPromise(error),
			);

			store.addReaction(containerAri, ari, '1f44d');

			await waitFor(() => {
				expect(fakeClient.addReaction).toHaveBeenCalledTimes(1);
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.ready,
							reactions: [
								{
									...getReactionSummary(':thumbsup:', 4, true),
									optimisticallyUpdated: true,
								},
								getReactionSummary(':clap:', 3, true),
							],
						},
					},
				});
			});
		});

		it('should not revert the optimistic update when removing a reaction fails and onFailure is not passed', async () => {
			const error = new Error('delete error');
			(fakeClient.deleteReaction as jest.Mock<any>).mockRejectedValueOnce(error);

			store.toggleReaction(containerAri, ari, '1f44f');

			await waitFor(() => {
				expect(fakeClient.deleteReaction).toHaveBeenCalledTimes(1);
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.ready,
							reactions: [
								getReactionSummary(':thumbsup:', 3, false),
								{
									...getReactionSummary(':clap:', 2, false),
									optimisticallyUpdated: true,
								},
							],
						},
					},
				});
			});
		});
	});

	describe('SLI analytics', () => {
		beforeEach(() => {
			store = new MemoryReactionsStore(fakeClient, {
				reactions: {
					[`${containerAri}|${ari}`]: {
						reactions: [
							getReactionSummary(':thumbsup:', 3, false),
							getReactionSummary(':clap:', 3, true),
						],
						status: ReactionStatus.ready,
					},
				},
				flash: {},
				particleEffectByEmoji: {},
			});
		});

		describe('getDetailedReaction analytics', () => {
			it('should call adaptor to get detailed reaction', async () => {
				const response = Promise.resolve({
					...getReactionSummary(':thumbsup:', 1, true),
					users: [getUser('id', 'Some real user')],
				});
				(fakeClient.getDetailedReaction as jest.Mock<any>).mockReturnValueOnce(response);

				store.getDetailedReaction(containerAri, ari, '1f44d');

				// Validate the start method been called
				expect(fakeFetchDetailsUFOInstance.start).toHaveBeenCalled();
				expect(fakeClient.getDetailedReaction).toHaveBeenCalledTimes(1);

				await response;

				// Check success response
				expect(fakeFetchDetailsUFOInstance.success).toHaveBeenCalled();
				expect(fakeFetchDetailsUFOInstance.failure).not.toHaveBeenCalled();
				expect(store.getState()).toMatchObject({
					reactions: {
						[`${containerAri}|${ari}`]: {
							status: ReactionStatus.ready,
							reactions: [
								{
									...getReactionSummary(':thumbsup:', 3, false),
									users: [getUser('id', 'Some real user')],
								},
								getReactionSummary(':clap:', 3, true),
							],
						},
					},
				});
			});

			it('should not call adaptor when detailed reaction data failed to be fetched', async () => {
				const response = Promise.resolve(new Error('delete error'));
				(fakeClient.getDetailedReaction as jest.Mock<any>).mockRejectedValueOnce(response);

				store.getDetailedReaction(containerAri, ari, '1f44d');

				// Validate the start method been called
				expect(fakeFetchDetailsUFOInstance.start).toHaveBeenCalled();

				await response;

				await waitFor(() => {
					expect(fakeFetchDetailsUFOInstance.success).not.toHaveBeenCalled();
					expect(fakeFetchDetailsUFOInstance.failure).toHaveBeenCalled();
				});
			});
		});

		describe('addReaction analytics', () => {
			it('should fire SLI analytics when reaction is added successfully', async () => {
				const response = Promise.resolve(getReactionSummary(':thumbsup:', 4, true));
				store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);
				(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(response);

				store.addReaction(containerAri, ari, '1f44d');

				// Validate the start method been called
				expect(fakeAddUFOInstance.start).toHaveBeenCalled();

				await response;

				// Check success response
				expect(fakeCreateAndFireSafe).toHaveBeenCalledWith(
					fakeCreateAnalyticsEvent,
					AnalyticsModule.createRestSucceededEvent,
					'addReaction',
				);
				expect(fakeAddUFOInstance.success).toHaveBeenCalled();
				expect(fakeAddUFOInstance.failure).not.toHaveBeenCalled();
			});

			it('should fire SLI analytics when reaction failed to be added', async () => {
				// setup
				const error = { code: 503, reason: 'error' };
				const response = createSafeRejectedPromise(error);
				store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);

				(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(response);

				// act
				store.addReaction(containerAri, ari, '1f44d');

				// assert
				// Validate the start method been called
				expect(fakeAddUFOInstance.start).toHaveBeenCalled();
				expect(fakeCreateAndFireSafe).toHaveBeenCalledWith(
					fakeCreateAnalyticsEvent,
					AnalyticsModule.createRestFailedEvent,
					'addReaction',
					503,
				);
				expect(fakeAddUFOInstance.success).not.toHaveBeenCalled();
				expect(fakeAddUFOInstance.failure).toHaveBeenCalled();
			});

			it('should not fire addReaction SLI analytics when createAnalyticsEvent is not provided', async () => {
				const response = Promise.resolve(getReactionSummary(':thumbsup:', 4, true));
				store.setCreateAnalyticsEvent(undefined);
				(fakeClient.addReaction as jest.Mock<any>).mockReturnValueOnce(response);

				store.addReaction(containerAri, ari, '1f44d');

				await response;
				expect(fakeCreateAndFireSafe).not.toHaveBeenCalled();
			});
		});

		describe('removeReaction analytics', () => {
			it('should fire SLI analytics when reaction is removed successfully', async () => {
				const response = Promise.resolve();
				(fakeClient.deleteReaction as jest.Mock<any>).mockReturnValueOnce(response);

				store.toggleReaction(containerAri, ari, '1f44f');

				// Validate the start method been called
				expect(fakeRemoveUFOInstance.start).toHaveBeenCalled();
				await response;
				// Check success response
				expect(fakeRemoveUFOInstance.success).toHaveBeenCalled();
			});

			it('should fire SLI analytics when reaction failed to be removed', async () => {
				const response = Promise.resolve(new Error('delete error'));
				(fakeClient.deleteReaction as jest.Mock<any>).mockRejectedValueOnce(response);

				store.toggleReaction(containerAri, ari, '1f44f');

				// Validate the start method been called
				expect(fakeRemoveUFOInstance.start).toHaveBeenCalled();

				await response;

				await waitFor(() => {
					expect(fakeRemoveUFOInstance.success).not.toHaveBeenCalled();
					expect(fakeRemoveUFOInstance.failure).toHaveBeenCalled();
				});
			});
		});

		describe('getReactions analytics', () => {
			it('should fire SLI analytics when reactions are fetched successfully', async () => {
				(fakeClient.getReactions as jest.Mock<any>).mockReturnValueOnce(getReactionsResponse);

				store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);
				store.getReactions(containerAri, ari);

				jest.runAllTimers();
				expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);

				await getReactionsResponse;

				await waitFor(() => {
					expect(fakeRenderUFOInstance.start).toHaveBeenCalled();
					expect(fakeRenderUFOInstance.success).toHaveBeenCalled();
					expect(fakeCreateAndFireSafe).toHaveBeenCalledWith(
						fakeCreateAnalyticsEvent,
						AnalyticsModule.createRestSucceededEvent,
						'getReactions',
					);
				});
			});

			it('should fire SLI analytics when reactions failed to be fetched', async () => {
				// setup
				const error = { code: 503, reason: 'error' };
				const response = createSafeRejectedPromise(error);
				(fakeClient.getReactions as jest.Mock<any>).mockReturnValueOnce(response);

				store.setCreateAnalyticsEvent(fakeCreateAnalyticsEvent);
				store.getReactions(containerAri, ari);

				jest.runAllTimers();
				expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);

				await getReactionsResponse;

				// assert
				expect(fakeRenderUFOInstance.start).toHaveBeenCalled();
				expect(fakeRenderUFOInstance.failure).toHaveBeenCalled();
				expect(fakeCreateAndFireSafe).toHaveBeenCalledWith(
					fakeCreateAnalyticsEvent,
					AnalyticsModule.createRestFailedEvent,
					'getReactions',
				);
			});

			it('should not fire getReactions SLI analytics when createAnalyticsEvent is not provided', async () => {
				(fakeClient.getReactions as jest.Mock<any>).mockReturnValueOnce(getReactionsResponse);
				store.setCreateAnalyticsEvent(undefined);
				store.getReactions(containerAri, ari);

				jest.runAllTimers();
				expect(fakeClient.getReactions).toHaveBeenCalledTimes(1);

				await getReactionsResponse;

				expect(fakeCreateAndFireSafe).not.toHaveBeenCalled();
			});
		});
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
