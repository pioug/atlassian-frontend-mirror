import React from 'react';

import { render, screen } from '@testing-library/react';

import { EmojiTypeAheadListContainer } from '../../../../components/typeahead/EmojiTypeAheadListContainer';

describe('EmojiTypeAheadListContainer', () => {
	it.each([
		{ hasEmoji: false, loading: false, visible: false },
		{ hasEmoji: false, loading: true, visible: true },
		{ hasEmoji: true, loading: false, visible: true },
	])(
		'renders children with hasEmoji=$hasEmoji and loading=$loading',
		({ hasEmoji, loading, visible }) => {
			render(
				<EmojiTypeAheadListContainer hasEmoji={hasEmoji} loading={loading}>
					<span>Typeahead content</span>
				</EmojiTypeAheadListContainer>,
			);

			const content = screen.getByText('Typeahead content');
			expect(content).toBeInTheDocument();
			if (visible) {
				expect(content).toBeVisible();
			} else {
				expect(content).not.toBeVisible();
			}
		},
	);
});
