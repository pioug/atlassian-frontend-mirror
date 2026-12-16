import React, { useEffect, useRef, useState } from 'react';

import DynamicTableStateless from '@atlaskit/dynamic-table/stateless';
import type { RowType } from '@atlaskit/dynamic-table/types';
import { token } from '@atlaskit/tokens';

import { head, rows } from './content/sample-data';

const paddingStyle = { padding: `${token('space.100')} 0` };

const rowsWithTabIndex: Array<RowType> = rows.map((row) => ({
	...row,
	tabIndex: 0,
}));

const FocusRowExample = (): React.JSX.Element => {
	const [autoFocusDone, setAutoFocusDone] = useState(false);
	const firstRowRef = useRef<HTMLTableRowElement>(null);

	// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
	rowsWithTabIndex[0].ref = firstRowRef;

	useEffect(() => {
		if (firstRowRef.current && !autoFocusDone) {
			firstRowRef.current.focus();
			setAutoFocusDone(true);
		}
	}, [autoFocusDone]);

	return (
		<>
			<h4 style={paddingStyle}>Click on any row to focus on it</h4>
			<DynamicTableStateless head={head} rows={rowsWithTabIndex} rowsPerPage={40} page={1} />
		</>
	);
};

export default FocusRowExample;
