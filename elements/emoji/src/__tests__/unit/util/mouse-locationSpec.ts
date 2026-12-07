import type { MouseEvent } from 'react';

import { mouseLocation } from '../../../util/mouse-location';

const createEvent = (clientX: number, clientY: number, extra: object = {}): MouseEvent<any> =>
	({ clientX, clientY, ...extra }) as MouseEvent<any>;

describe('mouseLocation', () => {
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
