import React, { type ReactNode } from 'react';

import { cssMap } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import { BaseCell } from './base-cell';

const styles = cssMap({
	spacing: {
		width: '2rem',
		paddingBlockStart: token('space.0'),
		paddingBlockEnd: token('space.0'),
		paddingInlineStart: token('space.0'),
		paddingInlineEnd: token('space.0'),
	},
});

type SelectableCellProps = {
	as: 'td' | 'th';
	children?: ReactNode;
};

/**
 * __Selectable cell__
 *
 * A selectable cell primitive designed to be used for light weight composition.
 */
export const SelectableCell = ({ children, as }: SelectableCellProps): React.JSX.Element => {
	return (
		<BaseCell as={as} xcss={styles.spacing}>
			{children}
		</BaseCell>
	);
};
