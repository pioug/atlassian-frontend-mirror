/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { type ReactNode } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

const mockTopBarStyles = cssMap({
	root: {
		display: 'grid',
		gridTemplateColumns: 'auto 1fr auto',
		paddingBlockStart: token('space.100'),
		paddingInlineEnd: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineStart: token('space.100'),
		backgroundColor: token('elevation.surface'),
		borderColor: token('color.border'),
		borderWidth: token('border.width'),
		borderStyle: 'solid',
		borderRadius: token('radius.small'),
		gap: token('space.200'),
	},
});

export function MockTopBar({ children }: { children: ReactNode }): React.JSX.Element {
	return <Box xcss={mockTopBarStyles.root}>{children}</Box>;
}
