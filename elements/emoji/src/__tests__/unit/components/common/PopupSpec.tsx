import React from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import Popup from '../../../../components/common/Popup';

function rect(left: number, top: number, width: number, height: number): DOMRect {
	return {
		x: left,
		y: top,
		left,
		top,
		right: left + width,
		bottom: top + height,
		width,
		height,
		toJSON: () => ({}),
	};
}

describe('Popup', () => {
	afterEach(() => {
		jest.useRealTimers();
		jest.restoreAllMocks();
	});

	it('positions a portal below a selector target using offsets and removes it on unmount', async () => {
		render(<button id="popup-anchor">Anchor</button>);
		const anchor = screen.getByRole('button', { name: 'Anchor' });
		jest.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(rect(120, 60, 40, 20));

		const { container, unmount } = render(
			<Popup target="#popup-anchor" relativePosition="below" offsetX={5} offsetY={6} zIndex={21}>
				<div>Popup content</div>
			</Popup>,
		);
		const content = screen.getByText('Popup content');

		expect(container).not.toContainElement(content);
		expect(content.parentElement).toHaveStyle({
			position: 'absolute',
			left: '125px',
			top: '86px',
			zIndex: '21',
		});
		await expect(document.body).toBeAccessible();

		unmount();

		expect(content).not.toBeInTheDocument();
	});

	it('aligns the popup end with the target and chooses above for a lower target', () => {
		const anchor = document.createElement('button');
		const top = window.innerHeight - 100;
		jest.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(rect(200, top, 80, 20));
		jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(50);

		render(
			<Popup target={anchor} horizontalAlign="end" offsetX={-10} offsetY={4}>
				<div>Popup content</div>
			</Popup>,
		);

		const popup = screen.getByText('Popup content').parentElement;
		expect(popup).toHaveStyle({ bottom: '104px', left: '220px', zIndex: '9' });
		expect(popup?.style.top).toBe('');
	});

	it('recomputes automatic placement 30 ms after a viewport resize', () => {
		jest.useFakeTimers();
		const anchor = document.createElement('button');
		const getRect = jest
			.spyOn(anchor, 'getBoundingClientRect')
			.mockReturnValue(rect(260, 40, 40, 30));
		render(
			<Popup target={anchor} horizontalAlign="end-to-start">
				<div>Popup content</div>
			</Popup>,
		);

		expect(screen.getByText('Popup content').parentElement).toHaveStyle({
			top: '70px',
			left: '108px',
		});

		// Window resize is a browser event.
		fireEvent.resize(window);
		getRect.mockReturnValue(rect(300, window.innerHeight - 60, 40, 20));
		act(() => jest.advanceTimersByTime(29));
		expect(screen.getByText('Popup content').parentElement).toHaveStyle({
			top: '70px',
			left: '108px',
		});

		act(() => jest.advanceTimersByTime(1));
		const popup = screen.getByText('Popup content').parentElement;
		expect(popup).toHaveStyle({ bottom: '60px', left: '148px' });
		expect(popup?.style.top).toBe('');
	});

	it('renders without positioning while the target is missing', () => {
		render(
			<Popup target="#missing-anchor">
				<div>Popup content</div>
			</Popup>,
		);

		const popup = screen.getByText('Popup content').parentElement;
		expect(popup).toHaveStyle({ position: 'absolute' });
		expect(popup?.style.left).toBe('');
		expect(popup?.style.top).toBe('');
		expect(popup?.style.bottom).toBe('');
	});

	it('unmounts the popup content and runs its effect cleanup', async () => {
		const anchor = document.createElement('button');
		const onUnmount = jest.fn();
		const Content = () => {
			React.useEffect(() => onUnmount, []);
			return <div>Modern popup content</div>;
		};

		const { unmount } = render(
			<Popup target={anchor}>
				<Content />
			</Popup>,
		);
		expect(await screen.findByText('Modern popup content')).toBeInTheDocument();

		unmount();

		expect(screen.queryByText('Modern popup content')).not.toBeInTheDocument();
		expect(onUnmount).toHaveBeenCalledTimes(1);
	});

	it('honours explicit above placement for an anchor in the upper half of the viewport', () => {
		const anchor = document.createElement('button');
		jest.spyOn(anchor, 'getBoundingClientRect').mockReturnValue(rect(100, 40, 60, 20));

		render(
			<Popup target={anchor} relativePosition="above" offsetX={4} offsetY={6}>
				<div>Popup content</div>
			</Popup>,
		);

		const popup = screen.getByText('Popup content').parentElement;
		expect(popup).toHaveStyle({
			bottom: `${window.innerHeight - 40 + 6}px`,
			left: '104px',
		});
		expect(popup?.style.top).toBe('');
	});
});
