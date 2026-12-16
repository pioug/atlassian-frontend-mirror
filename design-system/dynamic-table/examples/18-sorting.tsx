/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { FC } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import DynamicTable from '@atlaskit/dynamic-table/stateful';

const styles = cssMap({
	root: {
		maxWidth: '800px',
	},
});

const caption = 'Example sorting with DynamicTable';

const head = {
	cells: [
		{
			key: 'number',
			content: 'Number',
			isSortable: true,
		},
		{
			key: 'string',
			content: 'String',
			isSortable: true,
		},
	],
};

const rows = [
	[1, 'd'],
	[2, 'c'],
	[3, 'a'],
	[4, 'b'],
].map(([number, letter]) => ({
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	key: number.toString(),
	cells: [
		{
			key: number,
			content: number,
		},
		{
			key: letter,
			content: letter,
		},
	],
}));

const SortingExample: FC = () => (
	<div css={styles.root}>
		<DynamicTable
			caption={caption}
			head={head}
			rows={rows}
			isFixedSize
			defaultSortKey="number"
			defaultSortOrder="ASC"
		/>
	</div>
);

export default SortingExample;
