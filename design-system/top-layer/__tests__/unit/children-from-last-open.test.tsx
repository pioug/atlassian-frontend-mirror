import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { ChildrenFromLastOpen } from '../../src/internal/children-from-last-open';

describe('ChildrenFromLastOpen', () => {
	it('should render the children it is given while open', () => {
		const { rerender } = render(<ChildrenFromLastOpen isOpen>first</ChildrenFromLastOpen>);
		rerender(<ChildrenFromLastOpen isOpen>second</ChildrenFromLastOpen>);

		expect(screen.getByText('second')).toBeInTheDocument();
	});

	it('should render the children from the last open render while closed', () => {
		const { rerender } = render(<ChildrenFromLastOpen isOpen>first</ChildrenFromLastOpen>);
		rerender(<ChildrenFromLastOpen isOpen>second</ChildrenFromLastOpen>);
		rerender(<ChildrenFromLastOpen isOpen={false}>third</ChildrenFromLastOpen>);
		rerender(<ChildrenFromLastOpen isOpen={false}>{null}</ChildrenFromLastOpen>);

		expect(screen.getByText('second')).toBeInTheDocument();
		expect(screen.queryByText('third')).not.toBeInTheDocument();
	});

	it('should render the children it is given when it opens again', () => {
		const { rerender } = render(<ChildrenFromLastOpen isOpen>first</ChildrenFromLastOpen>);
		rerender(<ChildrenFromLastOpen isOpen={false}>second</ChildrenFromLastOpen>);
		rerender(<ChildrenFromLastOpen isOpen>third</ChildrenFromLastOpen>);

		expect(screen.getByText('third')).toBeInTheDocument();
	});
});
