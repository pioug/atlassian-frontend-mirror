import React from 'react';

import { act, render } from '@atlassian/testing-library/testing-library/react';

import { useCloseOnUnclaimedEscape } from '../../src/page-surface/use-close-on-unclaimed-escape';

// An Escape keydown, as a browser sends it.
function fireEscape(): KeyboardEvent {
	const event = new KeyboardEvent('keydown', {
		key: 'Escape',
		bubbles: true,
		cancelable: true,
		composed: true,
	});
	act(() => {
		document.body.dispatchEvent(event);
	});
	return event;
}

function Surface({ onClose, shouldClose }: { onClose: () => void; shouldClose?: () => boolean }) {
	useCloseOnUnclaimedEscape({ isEnabled: true, onClose, shouldClose });
	return null;
}

// The behaviour tests are in `use-unclaimed-escape.test.tsx`. These cover the old option names.
describe('useCloseOnUnclaimedEscape() (deprecated)', () => {
	it('calls onClose with the event on Escape', () => {
		const onClose = jest.fn();
		render(<Surface onClose={onClose} />);

		const event = fireEscape();

		expect(onClose).toHaveBeenCalledTimes(1);
		expect(onClose).toHaveBeenCalledWith({ event });
	});

	it('does not call onClose when shouldClose returns false', () => {
		const onClose = jest.fn();
		render(<Surface onClose={onClose} shouldClose={() => false} />);

		fireEscape();

		expect(onClose).not.toHaveBeenCalled();
	});
});
