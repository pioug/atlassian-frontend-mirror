/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap, jsx } from '@atlaskit/css';
import DynamicTable from '@atlaskit/dynamic-table/stateful';

import { lorem } from './content/lorem';
import { caption, head, rows } from './content/sample-data';

const styles = cssMap({
	root: {
		display: 'block',
	},
});

export default function NoPaginationIfOnlyOnePageExample(): React.JSX.Element {
	const [showMoreData, setShowMoreData] = useState(true);
	const [numRows, setNumRows] = useState(10);

	const toggleData = () => {
		setShowMoreData(!showMoreData);
	};

	const handleNumRowsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setNumRows(+e.target.value);
	};

	return (
		<div>
			<Button onClick={toggleData}>Toggle 5 or 15 rows</Button>
			<label htmlFor="rows" css={styles.root}>
				Number of rows per page
			</label>
			{/* eslint-disable-next-line @atlaskit/design-system/no-html-text-input */}
			<input id="rows" value={numRows} onChange={handleNumRowsChange} />
			<p>We're trying to show {numRows} rows</p>
			<DynamicTable
				caption={caption}
				head={head}
				rows={showMoreData ? rows.slice(0, 15) : rows.slice(0, 5)}
				rowsPerPage={numRows}
				defaultPage={1}
				isFixedSize
				defaultSortKey="term"
				defaultSortOrder="ASC"
				onSort={() => console.log('onSort')}
				onSetPage={() => console.log('onSetPage')}
			/>
			<p>{lorem}</p>
			<p>{lorem}</p>
			<p>{lorem}</p>
		</div>
	);
}
