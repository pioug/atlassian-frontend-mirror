import React, { createRef } from 'react';

import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmojiTypeAheadItem from '../../../../components/typeahead/EmojiTypeAheadItem';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiTypeAheadItem', () => {
	it('forwards its ref, accepts primary selection and ignores secondary clicks', async () => {
		const user = userEvent.setup();
		const ref = createRef<HTMLDivElement>();
		const onSelection = jest.fn();
		const onMouseMove = jest.fn();
		const { container } = renderWithIntl(
			<EmojiTypeAheadItem
				ref={ref}
				emoji={teamWaveEmoji}
				selected
				onSelection={onSelection}
				onMouseMove={onMouseMove}
			/>,
		);
		const item = screen.getByText('Team wave');
		expect(ref.current).toContainElement(item);
		expect(ref.current).toHaveClass('emoji-typeahead-selected');
		await expect(container).toBeAccessible();
		// The assertion checks whether this DOM event was canceled.
		expect(fireEvent.mouseDown(item, { button: 2 })).toBe(true);
		expect(onSelection).not.toHaveBeenCalled();
		expect(fireEvent.mouseDown(item, { button: 0 })).toBe(false);
		expect(onSelection).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.objectContaining({ type: 'mousedown' }),
		);
		await user.pointer({ target: item });
		expect(onMouseMove).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.objectContaining({ type: 'mousemove' }),
		);
	});
});
