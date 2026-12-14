import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { renderWithIntl, mockReactDomWarningGlobal } from '../../__tests__/_testing-library';
import {
	type Actions,
	ReactionStatus,
	type ReactionSummary,
	type StorePropInput,
} from '../../types';
import {
	ConnectedReactionsView,
	mapDispatchToPropsHelper,
	mapStateToPropsHelper,
} from './ConnectedReactionsView';

describe('@atlaskit/reactions/containers/ConnectedReactionsView', () => {
	mockReactDomWarningGlobal();

	const containerAri = 'container-ari';
	const ari = 'ari';
	const reactionKey = `${containerAri}|${ari}`;

	const actions: Actions = {
		getReactions: jest.fn(),
		toggleReaction: jest.fn(),
		addReaction: jest.fn(),
		getDetailedReaction: jest.fn(),
	};

	const store: StorePropInput = new Promise((resolve) =>
		resolve({
			getReactions: jest.fn(),
			toggleReaction: jest.fn(),
			addReaction: jest.fn(),
			getDetailedReaction: jest.fn(),
			getState: jest.fn(),
			onChange: jest.fn(),
			removeOnChangeListener: jest.fn(),
			setCreateAnalyticsEvent: jest.fn(),
		}),
	);

	beforeEach(() => Object.keys(actions).forEach((key) => (actions as any)[key].mockClear()));

	describe('mapStateToPropsHelper', () => {
		it('should map empty state to notLoaded', () => {
			expect(
				mapStateToPropsHelper(containerAri, ari, false, {
					reactions: {},
					flash: {},
					particleEffectByEmoji: {},
				}),
			).toMatchObject({
				status: ReactionStatus.notLoaded,
				reactions: [],
			});
		});

		it.each([true, false])('should map ready state', (particleEffectByEmojiEnabled: boolean) => {
			const reactions: ReactionSummary[] = [];
			expect(
				mapStateToPropsHelper(containerAri, ari, particleEffectByEmojiEnabled, {
					reactions: {
						[reactionKey]: { status: ReactionStatus.ready, reactions },
					},
					flash: { [reactionKey]: { emojiA: true } },
					particleEffectByEmoji: { [reactionKey]: { emojiA: true } },
				}),
			).toEqual({
				status: ReactionStatus.ready,
				reactions,
				flash: { emojiA: true },
				particleEffectByEmoji: particleEffectByEmojiEnabled ? { emojiA: true } : {},
			});
		});

		it('should map loading state', () => {
			expect(
				mapStateToPropsHelper(containerAri, ari, true, {
					reactions: {
						[reactionKey]: { status: ReactionStatus.loading },
					},
					flash: {},
					particleEffectByEmoji: {},
				}),
			).toEqual({ status: ReactionStatus.loading, reactions: [] });
		});

		it('should map error state', () => {
			expect(
				mapStateToPropsHelper(containerAri, ari, true, {
					reactions: {
						[reactionKey]: {
							status: ReactionStatus.error,
							message: 'Failed to download reactions',
						},
					},
					flash: {},
					particleEffectByEmoji: {},
				}),
			).toEqual({ status: ReactionStatus.error, reactions: [] });
		});
	});

	describe('mapDispatchToPropsHelper', () => {
		it('should call getReactions on loadReaction', () => {
			mapDispatchToPropsHelper(actions, containerAri, ari).loadReaction();

			expect(actions.getReactions).toHaveBeenCalledTimes(1);
			expect(actions.getReactions).toHaveBeenCalledWith(containerAri, ari);
		});

		it('should call getDetailedReaction on getReactionDetails', () => {
			mapDispatchToPropsHelper(actions, containerAri, ari).getReactionDetails('emojiA');

			expect(actions.getDetailedReaction).toHaveBeenCalledTimes(1);
			expect(actions.getDetailedReaction).toHaveBeenCalledWith(containerAri, ari, 'emojiA');
		});

		const successCallBack = jest.fn();
		it('should call toggleReaction onReactionClick passing through success callback if present', () => {
			mapDispatchToPropsHelper(actions, containerAri, ari, successCallBack).onReactionClick(
				'emojiA',
			);

			expect(actions.toggleReaction).toHaveBeenCalledTimes(1);
			expect(actions.toggleReaction).toHaveBeenCalledWith(
				containerAri,
				ari,
				'emojiA',
				successCallBack,
			);
		});

		it('should call addReaction onSelection passing through success callback if present', () => {
			mapDispatchToPropsHelper(actions, containerAri, ari, successCallBack).onSelection('emojiA');

			expect(actions.addReaction).toHaveBeenCalledTimes(1);
			expect(actions.addReaction).toHaveBeenCalledWith(
				containerAri,
				ari,
				'emojiA',
				successCallBack,
			);
		});

		it('should call toggleReaction onReactionClick without passing success callback if not passed to onReactionClick', () => {
			mapDispatchToPropsHelper(actions, containerAri, ari).onReactionClick('emojiA');

			expect(actions.toggleReaction).toHaveBeenCalledTimes(1);
			expect(actions.toggleReaction).toHaveBeenCalledWith(containerAri, ari, 'emojiA');
		});

		it('should call addReaction onSelection without passing success callback if not passed to onSelection', () => {
			mapDispatchToPropsHelper(actions, containerAri, ari).onSelection('emojiA');

			expect(actions.addReaction).toHaveBeenCalledTimes(1);
			expect(actions.addReaction).toHaveBeenCalledWith(containerAri, ari, 'emojiA');
		});

		const failureCallBack = jest.fn();
		it('should call toggleReaction onReactionClick passing through success and failure callbacks if both present', () => {
			mapDispatchToPropsHelper(
				actions,
				containerAri,
				ari,
				successCallBack,
				failureCallBack,
			).onReactionClick('emojiA');

			expect(actions.toggleReaction).toHaveBeenCalledTimes(1);
			expect(actions.toggleReaction).toHaveBeenCalledWith(
				containerAri,
				ari,
				'emojiA',
				successCallBack,
				failureCallBack,
			);
		});

		it('should call addReaction onSelection passing through success and failure callbacks if both present', () => {
			mapDispatchToPropsHelper(
				actions,
				containerAri,
				ari,
				successCallBack,
				failureCallBack,
			).onSelection('emojiA');

			expect(actions.addReaction).toHaveBeenCalledTimes(1);
			expect(actions.addReaction).toHaveBeenCalledWith(
				containerAri,
				ari,
				'emojiA',
				successCallBack,
				failureCallBack,
			);
		});

		it('should call toggleReaction onReactionClick passing through only the failure callback if success callback is absent', () => {
			mapDispatchToPropsHelper(
				actions,
				containerAri,
				ari,
				undefined,
				failureCallBack,
			).onReactionClick('emojiA');

			expect(actions.toggleReaction).toHaveBeenCalledTimes(1);
			expect(actions.toggleReaction).toHaveBeenCalledWith(
				containerAri,
				ari,
				'emojiA',
				undefined,
				failureCallBack,
			);
		});

		it('should call addReaction onSelection passing through only the failure callback if success callback is absent', () => {
			mapDispatchToPropsHelper(actions, containerAri, ari, undefined, failureCallBack).onSelection(
				'emojiA',
			);

			expect(actions.addReaction).toHaveBeenCalledTimes(1);
			expect(actions.addReaction).toHaveBeenCalledWith(
				containerAri,
				ari,
				'emojiA',
				undefined,
				failureCallBack,
			);
		});
	});

	it('allows keyboard activation in the connected ready view', async () => {
		const user = userEvent.setup();
		const connectedStore = {
			...(await store),
			setCreateAnalyticsEvent: jest.fn(),
			toggleReaction: jest.fn(),
			getState: () => ({
				reactions: {
					[reactionKey]: {
						status: ReactionStatus.ready,
						reactions: [{ ari, containerAri, emojiId: '1f44d', reacted: false, count: 2 }],
					},
				},
				flash: {},
				particleEffectByEmoji: {},
			}),
		} satisfies Awaited<StorePropInput>;
		const { container } = renderWithIntl(
			<ConnectedReactionsView
				store={connectedStore}
				containerAri={containerAri}
				ari={ari}
				emojiProvider={getTestEmojiResource()}
			/>,
		);

		const reaction = await screen.findByRole('button', { name: /thumbs up/i });
		await user.tab();
		expect(reaction).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(connectedStore.toggleReaction).toHaveBeenCalled();
		await expect(container).toBeAccessible();
	});

	it('should set createAnalyticsEvent function in the store in the componentDidMount', async () => {
		renderWithIntl(
			<ConnectedReactionsView
				store={store}
				containerAri={containerAri}
				ari={ari}
				emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
			/>,
		);
		const _store = await Promise.resolve(store);
		expect(_store.setCreateAnalyticsEvent).toHaveBeenCalledTimes(1);
	});
});
