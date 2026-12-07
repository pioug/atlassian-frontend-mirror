import type { MouseEvent } from 'react';

import { leftClick } from '../../../util/left-click';

type MouseEventInit = Pick<
	MouseEvent<any>,
	'button' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'
>;

const createEvent = (overrides: Partial<MouseEventInit> = {}): MouseEvent<any> =>
	({
		button: 0,
		altKey: false,
		ctrlKey: false,
		metaKey: false,
		shiftKey: false,
		...overrides,
	}) as MouseEvent<any>;

describe('leftClick', () => {
	it('returns true for a primary button click without modifier keys', () => {
		expect(leftClick(createEvent())).toBe(true);
	});

	it.each([
		['middle (auxiliary)', 1],
		['right (secondary)', 2],
		['browser back', 3],
		['browser forward', 4],
	])('returns false for the %s button', (_name, button) => {
		expect(leftClick(createEvent({ button }))).toBe(false);
	});

	it.each(['altKey', 'ctrlKey', 'metaKey', 'shiftKey'] as const)(
		'returns false for a primary button click while %s is held',
		(modifier) => {
			expect(leftClick(createEvent({ [modifier]: true }))).toBe(false);
		},
	);

	it('returns false when every modifier key is held', () => {
		expect(
			leftClick(createEvent({ altKey: true, ctrlKey: true, metaKey: true, shiftKey: true })),
		).toBe(false);
	});

	it('returns false for a non-primary button click with a modifier key held', () => {
		expect(leftClick(createEvent({ button: 2, ctrlKey: true }))).toBe(false);
	});

	it('returns false when the event has no button information', () => {
		expect(leftClick({} as MouseEvent<any>)).toBe(false);
	});

	it('accepts a real DOM mouse event', () => {
		const plainClick = new window.MouseEvent('click', { button: 0 });
		const shiftClick = new window.MouseEvent('click', { button: 0, shiftKey: true });

		expect(leftClick(plainClick as unknown as MouseEvent<any>)).toBe(true);
		expect(leftClick(shiftClick as unknown as MouseEvent<any>)).toBe(false);
	});
});
