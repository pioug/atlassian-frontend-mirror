import React from 'react';

import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import type { EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import {
	mockReactDomWarningGlobal,
	renderWithIntl,
	useFakeTimers,
} from '../../__tests__/_testing-library';
import { RENDER_BUTTON_TESTID } from '../../components/EmojiButton';
import { type StorePropInput } from '../../types';
import { ConnectedReactionPicker } from './ConnectedReactionPicker';

describe('@atlaskit/reactions/containers/ConnectedReactionPicker', () => {
	const containerAri = 'container-ari';
	const ari = 'ari';
	let store: StorePropInput;

	mockReactDomWarningGlobal();
	useFakeTimers(() => {
		store = new Promise((resolve) =>
			resolve({
				getReactions: jest.fn(),
				toggleReaction: jest.fn(),
				addReaction: jest.fn(),
				getDetailedReaction: jest.fn(),
				getState: jest.fn(),
				onChange: jest.fn(),
				removeOnChangeListener: jest.fn(),
			}),
		);
	});

	it('exposes a named keyboard trigger and scans the open connected picker', async () => {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const { container } = renderWithIntl(
			<ConnectedReactionPicker
				store={store}
				containerAri={containerAri}
				ari={ari}
				emojiProvider={getTestEmojiResource()}
			/>,
		);
		const trigger = await screen.findByRole('button', { name: 'Add a reaction' });
		await expect(container).toBeAccessible();

		await user.tab();
		expect(trigger).toHaveFocus();
		await user.keyboard('{Enter}');
		const picker = await screen.findByRole('dialog', { name: 'Add reactions' });
		const reaction = within(picker).getByRole('button', { name: /react with .*thumbs.up/i });
		expect(reaction).toBeEnabled();
		await expect(picker).toBeAccessible();

		reaction.focus();
		await user.keyboard('{Enter}');
		const connectedStore = await store;
		expect(connectedStore.addReaction).toHaveBeenCalledWith(
			containerAri,
			ari,
			'atlassian-thumbs_up',
		);
	});

	it(`Should call addReaction onSelection`, async () => {
		renderWithIntl(
			<ConnectedReactionPicker
				store={store}
				containerAri={containerAri}
				ari={ari}
				emojiProvider={getTestEmojiResource() as Promise<EmojiProvider>}
			/>,
		);
		const triggerPickerButton = await screen.findByLabelText('Add a reaction');

		const btn = triggerPickerButton.closest('button');
		expect(btn).toBeInTheDocument();
		if (btn) {
			fireEvent.click(btn);
		}
		const selectorButtons = await screen.findAllByTestId(RENDER_BUTTON_TESTID);
		const firstEmoji = selectorButtons.at(0);
		expect(firstEmoji).toBeInTheDocument();
		if (firstEmoji) {
			fireEvent.click(firstEmoji);
		}

		// Fast-forward until all timers have been executed
		jest.runAllTimers();

		const _store = await Promise.resolve(store);
		expect(_store.addReaction).toHaveBeenCalled();
	});
});
