import React, { type ReactNode } from 'react';

import { cssMap } from '@atlaskit/css';
import { token } from '@atlaskit/tokens';

import { BaseCell } from './base-cell';

const styles = cssMap({
	spacing: {
		width: '1.5rem',
		paddingBlockStart: token('space.0'),
		paddingBlockEnd: token('space.0'),
		paddingInlineStart: token('space.0'),
		paddingInlineEnd: token('space.0'),
	},
});

type ExpandableCellProps = {
	as: 'td' | 'th';
	children?: ReactNode;
};

/**
 * __Expandable cell__
 *
 * An expandable cell primitive designed to be used for light weight composition.
 */
export const ExpandableCell = ({ children, as }: ExpandableCellProps): React.JSX.Element => {
	return (
		<BaseCell as={as} xcss={styles.spacing}>
			{children}
		</BaseCell>
	);
};
