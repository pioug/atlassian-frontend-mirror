/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import DynamicTable from '@atlaskit/dynamic-table/stateful'; // defaults to using the STATEFUL component

import { caption, head, rows } from './content/sample-data';

const styles = cssMap({
	root: {
		display: 'block',
	},
});

export default function ReduceRowsPaginationGoesToLastPageExample(): React.JSX.Element {
	const [showMoreData, setShowMoreData] = useState(true);
	const [numRowsPerPage, setNumRowsPerPage] = useState(10);

	const toggleData = () => {
		setShowMoreData(!showMoreData);
	};

	const handleNumRowsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setNumRowsPerPage(+e.target.value);
	};

	return (
		<div>
			<Button onClick={toggleData}>Toggle 5 or 15 rows</Button>
			<label htmlFor="rows" css={styles.root}>
				Number of rows per page
			</label>
			{/* eslint-disable-next-line @atlaskit/design-system/no-html-text-input */}
			<input id="rows" value={numRowsPerPage} onChange={handleNumRowsChange} />
			<p>
				Table has {showMoreData ? 15 : 5} rows total, and is showing {numRowsPerPage} rows per page
			</p>
			<DynamicTable
				caption={caption}
				head={head}
				rows={showMoreData ? rows.slice(0, 15) : rows.slice(0, 5)}
				rowsPerPage={numRowsPerPage}
				defaultPage={1}
				isFixedSize
				defaultSortKey="term"
				defaultSortOrder="ASC"
			/>
		</div>
	);
}
