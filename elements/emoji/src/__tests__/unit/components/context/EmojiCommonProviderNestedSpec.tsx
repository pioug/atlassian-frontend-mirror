import React, { useContext } from 'react';

import { render, screen } from '@testing-library/react';
import * as sinon from 'sinon';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { EmojiResource } from '../../../../api/EmojiResource';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import { EmojiContext } from '../../../../context/EmojiContext';
import { EmojiContextProvider } from '../../../../context/EmojiContextProvider';

const outerProvider = sinon.createStubInstance(EmojiResource);
const innerProvider = sinon.createStubInstance(EmojiResource);

const ContextStatus = () => {
	const context = useContext(EmojiContext);
	if (!context) {
		return <p>no provider</p>;
	}
	if (context.emoji.emojiProvider === innerProvider) {
		return <p>inner provider</p>;
	}
	return <p>{context.emoji.emojiProvider === outerProvider ? 'outer provider' : 'other'}</p>;
};

describe.each([
	['on', true],
	['off', false],
])('with platform_emoji_reduce_rerenders %s', (_state, enabled) => {
	beforeEach(() => {
		outerProvider.fetchEmojiProvider.resetHistory();
		innerProvider.fetchEmojiProvider.resetHistory();
		if (enabled) {
			mockExpEnabled('platform_emoji_reduce_rerenders');
		} else {
			mockExpDisabled('platform_emoji_reduce_rerenders');
		}
	});

	it('passes on the outer emojiProvider when a nested EmojiCommonProvider has none', () => {
		render(
			<EmojiCommonProvider emojiProvider={outerProvider}>
				<EmojiCommonProvider>
					<ContextStatus />
				</EmojiCommonProvider>
			</EmojiCommonProvider>,
		);

		expect(screen.getByText('outer provider')).toBeInTheDocument();
		// only the provider that owns the emojiProvider triggers the fetch
		expect(outerProvider.fetchEmojiProvider.callCount).toBe(1);
	});

	it('uses the inner emojiProvider when a nested EmojiCommonProvider has its own', () => {
		render(
			<EmojiCommonProvider emojiProvider={outerProvider}>
				<EmojiCommonProvider emojiProvider={innerProvider}>
					<ContextStatus />
				</EmojiCommonProvider>
			</EmojiCommonProvider>,
		);

		expect(screen.getByText('inner provider')).toBeInTheDocument();
		expect(outerProvider.fetchEmojiProvider.callCount).toBe(1);
		expect(innerProvider.fetchEmojiProvider.callCount).toBe(1);
	});

	it('fetches an arriving provider once and restores inherited context when it is removed', () => {
		const ui = (hasInnerProvider: boolean) => (
			<EmojiCommonProvider emojiProvider={outerProvider}>
				<EmojiCommonProvider emojiProvider={hasInnerProvider ? innerProvider : undefined}>
					<ContextStatus />
				</EmojiCommonProvider>
			</EmojiCommonProvider>
		);
		const { rerender } = render(ui(false));
		const originalChild = screen.getByText('outer provider');
		expect(innerProvider.fetchEmojiProvider.callCount).toBe(0);

		rerender(ui(true));
		const updatedChild = screen.getByText('inner provider');
		if (enabled) {
			expect(updatedChild).toBe(originalChild);
		} else {
			expect(updatedChild).not.toBe(originalChild);
		}

		rerender(ui(true));
		expect(innerProvider.fetchEmojiProvider.callCount).toBe(1);

		rerender(ui(false));
		expect(screen.getByText('outer provider')).toBeInTheDocument();
		if (enabled) {
			expect(screen.getByText('outer provider')).toBe(originalChild);
		}
		expect(outerProvider.fetchEmojiProvider.callCount).toBe(1);
		expect(innerProvider.fetchEmojiProvider.callCount).toBe(1);
	});

	it('still clears the context under an EmojiContextProvider given null', () => {
		render(
			<EmojiCommonProvider emojiProvider={outerProvider}>
				<EmojiContextProvider emojiContextValue={null}>
					<ContextStatus />
				</EmojiContextProvider>
			</EmojiCommonProvider>,
		);

		expect(screen.getByText('no provider')).toBeInTheDocument();
	});
});
