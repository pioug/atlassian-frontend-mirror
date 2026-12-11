import React, { type FC, type ReactNode } from 'react';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	overlay: {
		display: 'flex',
		position: 'absolute',
		insetBlockStart: token('space.0'),
		insetBlockEnd: token('space.0'),
		insetInlineEnd: token('space.0'),
		insetInlineStart: token('space.400'),
	},
});

/**
 * __Bulk action overlay__
 *
 * A bulk action overlay is used to conditionally render when a user makes a row selection
 */
export const BulkActionOverlay: FC<{ children: ReactNode }> = ({ children }) => (
	<Box as="th" paddingInline="space.100" backgroundColor="elevation.surface" xcss={styles.overlay}>
		<Inline space="space.300" alignBlock="center">
			{children}
		</Inline>
	</Box>
);
