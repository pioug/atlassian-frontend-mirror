import React from 'react';

import { act, screen } from '@testing-library/react';

import type { OnEmojiProviderChange } from '../../../../api/EmojiResource';
import EmojiTypeAheadComponent from '../../../../components/typeahead/EmojiTypeAheadComponent';
import {
	emojiTypeAhead,
	typeAheadListContainer,
	typeaheadSelected,
} from '../../../../components/typeahead/styles';
import type { EmojiProvider } from '../../../../types';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('typeahead compatibility classes', () => {
	it('exposes stable editor hooks on the component, list container and selected item', () => {
		const subscribe = jest.fn<void, [OnEmojiProviderChange]>();
		const provider = {
			subscribe,
			unsubscribe: jest.fn(),
			filter: jest.fn(),
			getSelectedTone: jest.fn(),
		} as unknown as EmojiProvider;
		renderWithIntl(<EmojiTypeAheadComponent emojiProvider={provider} />);
		const [listener] = subscribe.mock.calls[0];

		act(() => listener.result?.({ emojis: [teamWaveEmoji], query: 'wave' }));

		expect(emojiTypeAhead).toBe('emoji-typeahead-element');
		expect(typeAheadListContainer).toBe('emoji-typeahead-list-container');
		expect(typeaheadSelected).toBe('emoji-typeahead-selected');
		const name = screen.getByText('Team wave');
		expect(name.closest('.emoji-typeahead-selected')).toBeInTheDocument();
		expect(name.closest('.emoji-typeahead-list-container')).toBeInTheDocument();
		expect(name.closest('.emoji-typeahead-element')).toBeInTheDocument();
	});
});
