import React from 'react';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TruncatedName } from '../../../components/TruncatedName';

const mockElementHeights = (
	element: HTMLElement,
	{ client, scroll }: { client: number; scroll: number },
) => {
	Object.defineProperty(element, 'clientHeight', { configurable: true, value: client });
	Object.defineProperty(element, 'scrollHeight', { configurable: true, value: scroll });
};

describe('TruncatedName', () => {
	const longName = 'A very long verified team name that does not fit';

	afterEach(() => {
		jest.useRealTimers();
	});

	it('should render the name and the element after it', async () => {
		render(<TruncatedName elemAfter={<span>Verified team</span>}>{longName}</TruncatedName>);

		expect(screen.getByText(longName)).toBeInTheDocument();
		expect(screen.getByText('Verified team')).toBeInTheDocument();
		await expect(document.body).toBeAccessible();
	});

	it('should show the tooltip content when the name is truncated', async () => {
		const user = userEvent.setup();
		render(
			<TruncatedName tooltipContent={longName}>
				<b>Highlighted name</b>
			</TruncatedName>,
		);

		const nameElement = screen.getByTestId('user-picker-truncated-name');
		mockElementHeights(nameElement, { client: 20, scroll: 60 });
		await user.hover(nameElement);

		expect(await screen.findByRole('tooltip')).toHaveTextContent(longName);
		await expect(document.body).toBeAccessible();
	});

	it('should not show a tooltip when there is no tooltip content', async () => {
		jest.useFakeTimers();
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		render(<TruncatedName>{longName}</TruncatedName>);

		const nameElement = screen.getByTestId('user-picker-truncated-name');
		mockElementHeights(nameElement, { client: 20, scroll: 60 });
		await user.hover(nameElement);
		act(() => {
			jest.runOnlyPendingTimers();
		});

		expect(nameElement).toHaveTextContent(longName);
		expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
		jest.useRealTimers();
		await expect(document.body).toBeAccessible();
	});

	it('should not show a tooltip when the name fits', async () => {
		jest.useFakeTimers();
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		render(<TruncatedName tooltipContent="Short">Short</TruncatedName>);

		const nameElement = screen.getByTestId('user-picker-truncated-name');
		mockElementHeights(nameElement, { client: 20, scroll: 20 });
		await user.hover(nameElement);
		act(() => {
			jest.runOnlyPendingTimers();
		});

		expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
		jest.useRealTimers();
		await expect(document.body).toBeAccessible();
	});
});
