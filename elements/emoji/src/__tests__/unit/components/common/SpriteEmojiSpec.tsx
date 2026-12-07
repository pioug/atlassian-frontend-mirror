import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import { SpriteEmoji } from '../../../../components/common/SpriteEmoji';
import { spriteEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

describe('SpriteEmoji', () => {
	it('renders a named sprite and forwards keyboard selection', () => {
		const onSelected = jest.fn();
		renderWithIntl(<SpriteEmoji emoji={spriteEmoji} shouldBeInteractive onSelected={onSelected} />);

		const button = screen.getByRole('button');
		expect(button).toHaveAttribute('data-emoji-type', 'sprite');
		expect(button).toHaveAccessibleName();
		fireEvent.keyDown(button, { key: 'Enter' });
		expect(onSelected).toHaveBeenCalledWith(
			expect.objectContaining({ shortName: spriteEmoji.shortName }),
			spriteEmoji,
			expect.objectContaining({ key: 'Enter' }),
		);
	});
});
