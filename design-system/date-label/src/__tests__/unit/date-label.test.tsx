import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import DateLabel from '../../ui/date-label';

describe('DateLabel dateTime', () => {
	it('wraps the label in a time element with the dateTime when it is passed', () => {
		render(<DateLabel label="29 Jul 2026" dateTime="2026-07-29" />);

		const time = screen.getByRole('time');
		expect(time).toHaveTextContent('29 Jul 2026');
		expect(time).toHaveAttribute('dateTime', '2026-07-29');
	});

	it.each([undefined, ''])('renders no time element when dateTime is %p', (dateTime) => {
		render(<DateLabel label="29 Jul 2026" dateTime={dateTime} />);

		expect(screen.getByText('29 Jul 2026')).toBeVisible();
		expect(screen.getByText('29 Jul 2026')).not.toHaveAttribute('dateTime');
		expect(screen.queryByRole('time')).not.toBeInTheDocument();
	});
});
