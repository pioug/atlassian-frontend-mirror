import React, { createRef } from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import Scrollable from '../../../../components/common/Scrollable';

function rect(top: number, bottom: number): DOMRect {
	return {
		x: 20,
		y: top,
		left: 20,
		right: 120,
		top,
		bottom,
		width: 100,
		height: bottom - top,
		toJSON: () => ({}),
	};
}

describe('Scrollable', () => {
	afterEach(() => jest.restoreAllMocks());

	it.each([
		{ top: 70, bottom: 100, force: false, expected: 20 },
		{ top: 110, bottom: 130, force: false, expected: 50 },
		{ top: 110, bottom: 130, force: true, expected: 60 },
		{ top: 170, bottom: 240, force: false, expected: 90 },
	])('reveals a child at $top–$bottom with force=$force', ({ top, bottom, force, expected }) => {
		const ref = createRef<Scrollable>();
		render(
			<Scrollable ref={ref} maxHeight="100px">
				<span>Emoji</span>
			</Scrollable>,
		);
		const child = screen.getByText('Emoji');
		const viewport = child.parentElement!;
		jest.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(rect(100, 200));
		jest.spyOn(child, 'getBoundingClientRect').mockReturnValue(rect(top, bottom));
		viewport.scrollTop = 50;

		ref.current!.reveal(child, force);

		expect(viewport.scrollTop).toBe(expected);
		expect(viewport).toHaveStyle({ maxHeight: '100px' });
	});

	it('scrolls to the bottom and reports the first visible item', async () => {
		const onScroll = jest.fn();
		const ref = createRef<Scrollable>();
		render(
			<Scrollable ref={ref} onScroll={onScroll}>
				<span>First visible emoji</span>
			</Scrollable>,
		);
		const firstItem = screen.getByText('First visible emoji');
		const viewport = firstItem.parentElement!;
		const elementFromPoint = jest.fn().mockReturnValueOnce(firstItem).mockReturnValueOnce(null);
		const original = Object.getOwnPropertyDescriptor(document, 'elementFromPoint');
		Object.defineProperty(document, 'elementFromPoint', {
			configurable: true,
			value: elementFromPoint,
		});
		jest.spyOn(viewport, 'getBoundingClientRect').mockReturnValue(rect(100, 200));
		jest.spyOn(viewport, 'scrollHeight', 'get').mockReturnValue(600);

		try {
			ref.current!.scrollToBottom();
			// JSDOM requires an explicit scroll event after the viewport offset changes.
			fireEvent.scroll(viewport);
			fireEvent.scroll(viewport);

			expect(viewport.scrollTop).toBe(600);
			expect(elementFromPoint).toHaveBeenCalledWith(30, 110);
			expect(onScroll).toHaveBeenCalledTimes(1);
			await expect(viewport).toBeAccessible();
			expect(onScroll).toHaveBeenCalledWith(firstItem, expect.objectContaining({ type: 'scroll' }));
		} finally {
			if (original) {
				Object.defineProperty(document, 'elementFromPoint', original);
			} else {
				Reflect.deleteProperty(document, 'elementFromPoint');
			}
		}
	});
});
