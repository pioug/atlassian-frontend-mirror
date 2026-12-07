import React from 'react';

import { screen } from '@testing-library/react';

import { type EmojiProvider } from '@atlaskit/emoji/types';
import { getTestEmojiResource } from '@atlaskit/util-data-test/get-test-emoji-resource';

import { renderWithIntl } from '../__tests__/_testing-library';
import { ConnectedReactionPicker } from '../containers/ConnectedReactionPicker/ConnectedReactionPicker';
import { ari, containerAri, MockReactionsClient } from '../MockReactionsClient';
import { MemoryReactionsStore } from '../store/MemoryReactionsStore';
import { PickerRender } from '../ufo';

function FailingTriggerIcon(): never {
	throw new Error('Custom trigger failed');
}

it('reports a connected picker render error and lets the surrounding UI render', () => {
	const failure = jest.spyOn(PickerRender, 'failure').mockResolvedValue(null);
	const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
	const store = new MemoryReactionsStore(new MockReactionsClient());
	const emojiProvider = getTestEmojiResource() as Promise<EmojiProvider>;

	try {
		renderWithIntl(
			<>
				<ConnectedReactionPicker
					ari={ari}
					containerAri={containerAri}
					emojiProvider={emojiProvider}
					reactionPickerTriggerIcon={<FailingTriggerIcon />}
					store={store}
				/>
				<button type="button">Continue without reacting</button>
			</>,
		);

		expect(screen.getByRole('button', { name: 'Continue without reacting' })).toBeEnabled();
		expect(screen.queryByRole('button', { name: 'Add a reaction' })).not.toBeInTheDocument();
		expect(failure).toHaveBeenCalledWith({
			metadata: {
				source: 'UfoErrorBoundary',
				reason: 'error',
				error: {
					name: 'Error',
					message: 'Custom trigger failed',
					infoStack: expect.stringContaining('FailingTriggerIcon'),
				},
			},
		});
	} finally {
		failure.mockRestore();
		consoleError.mockRestore();
	}
});
