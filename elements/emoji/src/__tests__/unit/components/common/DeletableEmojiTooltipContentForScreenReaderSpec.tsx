import React from 'react';

import { screen } from '@testing-library/react';

import { DeletableEmojiTooltipContentForScreenReader } from '../../../../components/common/DeletableEmojiTooltipContentForScreenReader';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji as emoji } from '../_component-test-data';

describe('DeletableEmojiTooltipContentForScreenReader', () => {
	it('provides emoji-specific instructions with a referenceable id', async () => {
		const { container } = renderWithIntl(
			<DeletableEmojiTooltipContentForScreenReader emoji={emoji} />,
		);

		expect(screen.getByText('To delete :team-wave: emoji, press Backspace')).toHaveAttribute(
			'id',
			'screenreader-emoji-team-wave',
		);
		await expect(container).toBeAccessible();
	});
});
