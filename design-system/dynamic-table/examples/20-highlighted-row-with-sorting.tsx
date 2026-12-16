import React from 'react';

import DynamicTable from '@atlaskit/dynamic-table/stateful';

import { head, rows } from './content/sample-data';

const rowsWithHighlightedRow = [...rows];
// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
rowsWithHighlightedRow[6].isHighlighted = true;

export default (): React.JSX.Element => (
	<DynamicTable
		head={head}
		rows={rowsWithHighlightedRow}
		rowsPerPage={10}
		page={1}
		testId="the-table"
	/>
);
