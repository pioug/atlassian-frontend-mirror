/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

// Compiled supports the zero line-height used to demonstrate the icon's exact dimensions.
import { cssMap, jsx } from '@compiled/react';

import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	textBox: {
		width: '100px',
		height: '24px',
		backgroundColor: token('color.background.accent.teal.subtler'),
	},
	iconContainer: {
		backgroundColor: token('color.background.accent.teal.subtle'),
		paddingBlockStart: token('space.050'),
		paddingInlineEnd: token('space.050'),
		paddingBlockEnd: token('space.050'),
		paddingInlineStart: token('space.050'),
	},
	iconWrapper: {
		boxSizing: 'border-box',
		appearance: 'none',
		border: 'none',
		backgroundColor: token('color.background.accent.teal.subtler'),
		// To demonstrate dimensions of child icon
		lineHeight: 0,
	},
	rowHeader: {
		width: '180px',
	},
});

export const RowHeader = ({ children }: { children: React.ReactChild }): React.JSX.Element => (
	<Box xcss={styles.rowHeader}>
		<Text weight="bold">{children}</Text>
	</Box>
);

// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export const IconContainer = ({ children }: { children: React.ReactChild }): React.JSX.Element => (
	<Inline space="space.100" alignBlock="center" xcss={styles.iconContainer}>
		<Box xcss={styles.textBox} />
		<div css={styles.iconWrapper}>{children}</div>
	</Inline>
);
