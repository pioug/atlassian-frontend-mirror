import type { MouseEvent } from 'react';

import { actualMouseMove } from '../../../util/actual-mouse-move';
import { leftClick } from '../../../util/left-click';
import { mouseLocation } from '../../../util/mouse-location';

describe('leftClick', () => {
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

describe('mouseLocation', () => {
	const createEvent = (clientX: number, clientY: number, extra: object = {}): MouseEvent<any> =>
		({ clientX, clientY, ...extra }) as MouseEvent<any>;

	it('returns the client coordinates of the event as a position', () => {
		expect(mouseLocation(createEvent(120, 45))).toEqual({ x: 120, y: 45 });
	});

	it('uses client coordinates rather than page, screen or offset coordinates', () => {
		const event = createEvent(10, 20, {
			pageX: 110,
			pageY: 220,
			screenX: 1010,
			screenY: 2020,
			nativeEvent: { offsetX: 1, offsetY: 2 },
		});

		expect(mouseLocation(event)).toEqual({ x: 10, y: 20 });
	});

	it('returns only the x and y coordinates', () => {
		const event = createEvent(10, 20, { button: 0, shiftKey: true });

		expect(Object.keys(mouseLocation(event)).sort()).toEqual(['x', 'y']);
	});

	it('supports the origin', () => {
		expect(mouseLocation(createEvent(0, 0))).toEqual({ x: 0, y: 0 });
	});

	it('preserves negative and fractional coordinates', () => {
		expect(mouseLocation(createEvent(-12.5, -0.25))).toEqual({ x: -12.5, y: -0.25 });
	});

	it('returns a new position object for each call', () => {
		const event = createEvent(1, 2);

		expect(mouseLocation(event)).not.toBe(mouseLocation(event));
	});

	it('reads the coordinates from a real DOM mouse event', () => {
		const event = new window.MouseEvent('mousemove', { clientX: 300, clientY: 150 });

		expect(mouseLocation(event as unknown as MouseEvent<any>)).toEqual({ x: 300, y: 150 });
	});
});

describe('actualMouseMove', () => {
	it('returns true when there is no previous position', () => {
		expect(actualMouseMove(undefined, { x: 10, y: 20 })).toBe(true);
	});

	it('returns true when there is no previous position and the new position is the origin', () => {
		expect(actualMouseMove(undefined, { x: 0, y: 0 })).toBe(true);
	});

	it('returns false when both coordinates are unchanged', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 10, y: 20 })).toBe(false);
	});

	it('returns false when the position stays at the origin', () => {
		expect(actualMouseMove({ x: 0, y: 0 }, { x: 0, y: 0 })).toBe(false);
	});

	it('returns true when only x changes', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 11, y: 20 })).toBe(true);
	});

	it('returns true when only y changes', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 10, y: 19 })).toBe(true);
	});

	it('returns true when both coordinates change', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 0, y: 0 })).toBe(true);
	});

	it('returns true when the coordinates are swapped', () => {
		expect(actualMouseMove({ x: 10, y: 20 }, { x: 20, y: 10 })).toBe(true);
	});
});
