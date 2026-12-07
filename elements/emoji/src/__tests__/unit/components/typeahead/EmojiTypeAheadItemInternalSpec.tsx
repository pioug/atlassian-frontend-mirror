import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import { EmojiTypeAheadItemInternal } from '../../../../components/typeahead/EmojiTypeAheadItemInternal';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiTypeAheadItemInternal', () => {
	it('ignores modifier clicks while forwarding unmodified selections', () => {
		const onSelection = jest.fn();
		renderWithIntl(
			<EmojiTypeAheadItemInternal
				emoji={teamWaveEmoji}
				onSelection={onSelection}
				onMouseMove={jest.fn()}
				selected={false}
			/>,
		);
		const item = screen.getByText('Team wave');

		expect(fireEvent.mouseDown(item, { button: 0, metaKey: true })).toBe(true);
		expect(onSelection).not.toHaveBeenCalled();
		expect(fireEvent.mouseDown(item, { button: 0 })).toBe(false);
		expect(onSelection).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.anything(),
		);
	});
});
