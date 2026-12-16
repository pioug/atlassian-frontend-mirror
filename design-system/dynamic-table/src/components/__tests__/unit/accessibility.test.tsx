import React from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { axe } from '@af/accessibility-testing/jest-axe';
import Button from '@atlaskit/button/default/button';
import Link from '@atlaskit/link/link';

import DynamicTable, { DynamicTableStateless as StatelessDynamicTable } from '../../../index';
import { type RowCellType, type StatelessProps } from '../../../types';
import LoadingContainer from '../../loading-container';
import { RankableTableCell } from '../../rankable/rankable-table-cell';
import { rowsWithKeys } from './_data';
import rows from './_data-json.json';
import { headMock1 } from './_head-mock';

// @ts-expect-error - FUN-1770 TS2322/TS2532: noUncheckedIndexedAccess diagnostics at this line
const cell: RowCellType = rowsWithKeys[0].cells[0];

describe('Dynamic Table Accessibility', () => {
	describe('Stateful table', () => {
		it('default stateful should pass basic aXe audit', async () => {
			const { container } = render(
				<DynamicTable rowsPerPage={2} defaultPage={2} head={headMock1} rows={rows} />,
			);

			await axe(container);
		});

		it('stateful with pagination should pass basic aXe audit', async () => {
			const { container } = render(
				<DynamicTable rowsPerPage={2} defaultPage={2} head={headMock1} rows={rows} />,
			);

			await axe(container);
		});
	});

	describe('Stateless table', () => {
		const createStatelessProps: () => StatelessProps = () => ({
			head: headMock1,
			rows: rowsWithKeys,
			sortKey: 'first_name',
			sortOrder: 'ASC',
			onSort: jest.fn(),
			onPageRowsUpdate: jest.fn(),
		});

		it('default stateless should pass basic aXe audit', async () => {
			const props = createStatelessProps();
			const { container } = render(<StatelessDynamicTable {...props} />);

			await axe(container);
		});

		it('when changed from ASC to DESC, should pass basic aXe audit', async () => {
			const props = createStatelessProps();
			const { container } = render(<StatelessDynamicTable {...props} sortOrder="DESC" />);

			const sortButtons = screen.getAllByRole('button');
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			fireEvent.click(sortButtons[0]);

			await axe(container);
		});

		it('with pagination, should pass basic aXe audit', async () => {
			const props = createStatelessProps();
			const { container } = render(
				<StatelessDynamicTable {...props} totalRows={25} rowsPerPage={10} />,
			);

			await axe(container);
		});
	});

	describe('With Loading Container', () => {
		it('should pass basic aXe audit', async () => {
			const { container } = render(
				<LoadingContainer>
					<div>Contents</div>
				</LoadingContainer>,
			);

			await axe(container);
		});
	});

	describe('With Rankable Table Cell', () => {
		const createRankableProps = () => ({
			cell,
			head: headMock1.cells[0],
			isRanking: false,
			innerRef: jest.fn(),
			refWidth: -1,
			refHeight: -1,
			isFixedSize: false,
		});

		it('should pass basic aXe audit', async () => {
			const props = createRankableProps();
			const testId = 'dynamic-table';
			const trKeyDownPropagation = jest.fn();
			const { container } = render(
				<table>
					<tbody>
						<tr data-testid={`${testId}--tr`} onKeyDown={trKeyDownPropagation}>
							<RankableTableCell testId={testId} {...props} />
						</tr>
					</tbody>
				</table>,
			);

			const cell = screen.getByTestId(`${testId}--rankable--table--body--cell`);
			fireEvent.keyDown(cell);

			await axe(container);
		});
	});

	describe('Rankable table', () => {
		it('should pass basic aXe audit', async () => {
			// This is not realistic content, but interactive children are realistic usage
			const { container } = render(
				<DynamicTable
					caption="Interactive elements"
					head={{
						cells: [
							{
								key: 'column_1',
								content: 'Column 1',
							},
							{
								key: 'column_2',
								content: 'Column 2',
							},
						],
					}}
					rows={[
						{
							key: 'row',
							cells: [
								{
									key: 'link',
									content: <Link href="https://atlassian.com">Link component</Link>,
								},
								{
									key: 'button',
									content: <Button>Button component</Button>,
								},
							],
						},
					]}
					rowsPerPage={10}
					defaultPage={1}
					isRankable
				/>,
			);
			await waitFor(() =>
				// This is the easiest way to check that drag and drop has loaded + initialized
				// eslint-disable-next-line testing-library/no-container, testing-library/no-node-access
				expect(container.querySelector('[draggable="true"]')).toBeInTheDocument(),
			);
			await axe(container);
		});
	});
});
