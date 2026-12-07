import React from 'react';

import { screen } from '@testing-library/react';

import Emoji from '../../../../components/common/Emoji';
import EmojiPlaceholder from '../../../../components/common/EmojiPlaceholder';
import {
	commonSelectedStyles,
	emojiImage,
	emojiNodeStyles,
	placeholder,
	selectOnHoverStyles,
} from '../../../../components/common/styles';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('shared emoji styling hooks', () => {
	it('applies stable node, image and selection hooks to an image emoji', () => {
		renderWithIntl(<Emoji emoji={teamWaveEmoji} selected selectOnHover />);

		expect([emojiNodeStyles, emojiImage, commonSelectedStyles, selectOnHoverStyles]).toEqual([
			'emoji-common-node',
			'emoji-common-emoji-image',
			'emoji-common-selected',
			'emoji-common-select-on-hover',
		]);
		expect(screen.getByTestId('image-emoji-:team-wave:')).toHaveClass(
			emojiNodeStyles,
			emojiImage,
			commonSelectedStyles,
			selectOnHoverStyles,
		);
	});

	it('retains a stable hook on the fallback placeholder', () => {
		renderWithIntl(<EmojiPlaceholder shortName=":team-wave:" />);

		expect(placeholder).toBe('emoji-common-placeholder');
		expect(screen.getByRole('status', { name: ':team-wave:' })).toHaveClass(placeholder);
	});
});
