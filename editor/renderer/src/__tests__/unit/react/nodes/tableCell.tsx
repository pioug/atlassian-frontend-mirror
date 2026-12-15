import React from 'react';

import { render, screen } from '@testing-library/react';

import { eeTest } from '@atlaskit/tmp-editor-statsig/editor-experiments-test-utils';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';

import { TableCell } from '../../../../react/nodes/tableCell';

describe('Renderer - React/Nodes/TableCell', () => {
	const baseProps = {
		colspan: 6,
		rowspan: 3,
		background: '#fab',
		colwidth: [10],
	};

	const renderCell = (cell: React.ReactNode) =>
		render(
			<table>
				<tbody>
					<tr>{cell}</tr>
				</tbody>
			</table>,
		);

	it('should create a <td>-tag', () => {
		renderCell(<TableCell />);

		expect(screen.getByRole('cell').tagName).toBe('TD');
	});

	it('should render the <td> props', () => {
		renderCell(<TableCell {...baseProps} />);

		const tableCell = screen.getByRole('cell');

		expect(tableCell.tagName).toBe('TD');
		expect(tableCell).toHaveAttribute('rowspan', '3');
		expect(tableCell).toHaveAttribute('colspan', '6');
		expect(tableCell).toHaveAttribute('data-colwidth', '10');
		expect(tableCell).toHaveStyle({ backgroundColor: '#fab' });
	});

	it.each([
		[[10, 12, 14], 1, '10,12,14', false],
		['200', 1, '200', true],
		['200,150', 2, '200,150', true],
		[['200'], 1, '200', true],
		['unreadable', 1, null, true],
	])('renders data-colwidth for %p (colspan %p)', (colwidth, colspan, expected, exposed) => {
		const experiment = 'platform_editor_fix_invalid_colwidth';
		mockExpEnabled(experiment);
		renderCell(<TableCell colwidth={colwidth as unknown as number[]} colspan={colspan} />);

		expect(screen.getByRole('cell').getAttribute('data-colwidth')).toBe(expected);
		expect(wasExperimentExposed(experiment)).toBe(exposed);
	});

	it('throws on a non-array colwidth in control', () => {
		mockExpDisabled('platform_editor_fix_invalid_colwidth');
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
		try {
			expect(() => renderCell(<TableCell colwidth={'200' as unknown as number[]} />)).toThrow(
				TypeError,
			);
		} finally {
			consoleError.mockRestore();
		}
	});

	it('should capture and report a11y violations', async () => {
		const { container } = renderCell(<TableCell {...baseProps}>content</TableCell>);

		await expect(container).toBeAccessible();
	});

	eeTest.describe('platform_editor_table_menu_updates', 'vertical alignment').variant(true, () => {
		it('should render data-valign and vertical-align on the cell', () => {
			renderCell(<TableCell valign="middle">content</TableCell>);

			const tableCell = screen.getByRole('cell');

			expect(tableCell).toHaveAttribute('data-valign', 'middle');
			expect(tableCell).toHaveStyle({ verticalAlign: 'middle' });
			expect(tableCell).toHaveTextContent('content');
		});
	});

	eeTest.describe('platform_editor_table_menu_updates', 'vertical alignment').variant(false, () => {
		it('should not render data-valign or vertical-align', () => {
			renderCell(<TableCell valign="middle">content</TableCell>);

			const tableCell = screen.getByRole('cell');

			expect(tableCell).not.toHaveAttribute('data-valign');
			expect(tableCell).not.toHaveStyle({ verticalAlign: 'middle' });
		});
	});
});
