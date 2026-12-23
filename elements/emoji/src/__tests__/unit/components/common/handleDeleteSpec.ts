import type { SyntheticEvent } from 'react';

import { handleDelete } from '../../../../components/common/handleDelete';
import { teamWaveEmoji } from '../_component-test-data';

describe('handleDelete', () => {
	it('forwards the emoji identity, description and triggering event', () => {
		const onDelete = jest.fn();
		const event = { type: 'keydown' } as SyntheticEvent;
		handleDelete({ emoji: teamWaveEmoji, onDelete }, event);

		expect(onDelete).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave', shortName: ':team-wave:' }),
			teamWaveEmoji,
			event,
		);
	});

	it('allows the delete callback to be omitted', () => {
		expect(() =>
			handleDelete({ emoji: teamWaveEmoji }, { type: 'keydown' } as SyntheticEvent),
		).not.toThrow();
	});
});
