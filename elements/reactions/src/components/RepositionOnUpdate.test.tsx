import React from 'react';

import { render, screen } from '@testing-library/react';

import { RepositionOnUpdate, type RepositionOnUpdateProps } from './RepositionOnUpdate';

const settings: RepositionOnUpdateProps['settings'] = {
	popperPlacement: 'bottom-start',
	showFullPicker: false,
};

it('renders children without repositioning on mount or on unrelated rerenders', () => {
	const update = jest.fn();
	const { rerender } = render(
		<RepositionOnUpdate settings={settings} update={update}>
			Quick picker
		</RepositionOnUpdate>,
	);

	expect(screen.getByText('Quick picker')).toBeInTheDocument();
	expect(update).not.toHaveBeenCalled();

	rerender(
		<RepositionOnUpdate settings={settings} update={update}>
			Updated picker content
		</RepositionOnUpdate>,
	);

	expect(screen.getByText('Updated picker content')).toBeInTheDocument();
	expect(update).not.toHaveBeenCalled();
});

it('repositions when the picker expands or its placement changes', () => {
	const update = jest.fn();
	const { rerender } = render(<RepositionOnUpdate settings={settings} update={update} />);

	rerender(<RepositionOnUpdate settings={{ ...settings, showFullPicker: true }} update={update} />);
	expect(update).toHaveBeenCalledTimes(1);

	rerender(
		<RepositionOnUpdate
			settings={{ popperPlacement: 'top-start', showFullPicker: true }}
			update={update}
		/>,
	);
	expect(update).toHaveBeenCalledTimes(2);
});

it('repositions with the replacement callback when Popper supplies a new one', () => {
	const originalUpdate = jest.fn();
	const nextUpdate = jest.fn();
	const { rerender } = render(<RepositionOnUpdate settings={settings} update={originalUpdate} />);

	rerender(<RepositionOnUpdate settings={settings} update={nextUpdate} />);

	expect(originalUpdate).not.toHaveBeenCalled();
	expect(nextUpdate).toHaveBeenCalledTimes(1);
});
