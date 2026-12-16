import React from 'react';

import { act, render } from '@atlassian/testing-library/testing-library/react';

import { DialogScrollLock } from '../../src/dialog-scroll-lock';
import { Dialog } from '../../src/dialog/dialog-content';

/**
 * `DialogScrollLock` sets `overflow: hidden` on `document.body` while it is open. More than one
 * lock can be active, and they can be released in any order.
 */

function getBodyOverflow(): string {
	return document.body.style.getPropertyValue('overflow');
}

function setBodyOverflow({ value }: { value: string }): void {
	document.body.style.setProperty('overflow', value);
}

afterEach(() => {
	setBodyOverflow({ value: '' });
});

describe('one lock', () => {
	it('locks the page while it is open', () => {
		const { unmount } = render(<DialogScrollLock isOpen />);

		expect(getBodyOverflow()).toBe('hidden');

		unmount();
	});

	it('does not lock the page while it is not open', () => {
		const { unmount } = render(<DialogScrollLock isOpen={false} />);

		expect(getBodyOverflow()).toBe('');

		unmount();
	});

	it('releases the lock when `isOpen` becomes `false`', () => {
		const { rerender, unmount } = render(<DialogScrollLock isOpen />);

		rerender(<DialogScrollLock isOpen={false} />);

		expect(getBodyOverflow()).toBe('');

		unmount();
	});

	it('releases the lock when it unmounts while open', () => {
		const { unmount } = render(<DialogScrollLock isOpen />);

		unmount();

		expect(getBodyOverflow()).toBe('');
	});

	it('puts back the value that the page had', () => {
		setBodyOverflow({ value: 'scroll' });
		const { unmount } = render(<DialogScrollLock isOpen />);
		expect(getBodyOverflow()).toBe('hidden');

		unmount();

		expect(getBodyOverflow()).toBe('scroll');
	});

	it('locks again after a release', () => {
		const { rerender, unmount } = render(<DialogScrollLock isOpen />);
		rerender(<DialogScrollLock isOpen={false} />);

		rerender(<DialogScrollLock isOpen />);

		expect(getBodyOverflow()).toBe('hidden');

		unmount();

		expect(getBodyOverflow()).toBe('');
	});
});

describe('two locks', () => {
	it('keeps the page locked when the first lock is released before the second', () => {
		const { unmount: unmountFirst } = render(<DialogScrollLock isOpen />);
		const { unmount: unmountSecond } = render(<DialogScrollLock isOpen />);

		unmountFirst();

		expect(getBodyOverflow()).toBe('hidden');

		unmountSecond();

		expect(getBodyOverflow()).toBe('');
	});

	it('keeps the page locked when the second lock is released before the first', () => {
		const { unmount: unmountFirst } = render(<DialogScrollLock isOpen />);
		const { unmount: unmountSecond } = render(<DialogScrollLock isOpen />);

		unmountSecond();

		expect(getBodyOverflow()).toBe('hidden');

		unmountFirst();

		expect(getBodyOverflow()).toBe('');
	});

	it('puts back the value that the page had before the first lock', () => {
		setBodyOverflow({ value: 'scroll' });
		const { unmount: unmountFirst } = render(<DialogScrollLock isOpen />);
		const { unmount: unmountSecond } = render(<DialogScrollLock isOpen />);

		unmountFirst();
		unmountSecond();

		expect(getBodyOverflow()).toBe('scroll');
	});

	it('keeps the page locked when one lock is released with `isOpen`', () => {
		const { rerender: rerenderFirst, unmount: unmountFirst } = render(<DialogScrollLock isOpen />);
		const { unmount: unmountSecond } = render(<DialogScrollLock isOpen />);

		rerenderFirst(<DialogScrollLock isOpen={false} />);

		expect(getBodyOverflow()).toBe('hidden');

		unmountSecond();

		expect(getBodyOverflow()).toBe('');

		unmountFirst();
	});

	it('locks again after both locks are released', () => {
		const { unmount: unmountFirst } = render(<DialogScrollLock isOpen />);
		const { unmount: unmountSecond } = render(<DialogScrollLock isOpen />);
		unmountFirst();
		unmountSecond();

		const { unmount: unmountThird } = render(<DialogScrollLock isOpen />);

		expect(getBodyOverflow()).toBe('hidden');

		unmountThird();

		expect(getBodyOverflow()).toBe('');
	});
});

// `Dialog` keeps its children from the last open render while it closes, so the lock inside it
// still has `isOpen={true}` until the exit ends.
describe('a lock inside a `Dialog`', () => {
	function noop() {}

	function Tree({ isOpen }: { isOpen: boolean }) {
		return (
			<Dialog isOpen={isOpen} label="dialog" onClose={noop}>
				<DialogScrollLock isOpen={isOpen} />
				<button type="button">Close</button>
			</Dialog>
		);
	}

	// Runs the task-queued `close` event of the polyfill, which ends the exit.
	async function finishExit() {
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 50));
		});
	}

	it('keeps the page locked while the dialog closes, and releases the lock when the exit ends', async () => {
		const { rerender } = render(<Tree isOpen />);
		expect(getBodyOverflow()).toBe('hidden');

		rerender(<Tree isOpen={false} />);
		expect(getBodyOverflow()).toBe('hidden');

		await finishExit();
		expect(getBodyOverflow()).toBe('');
	});
});
