import React from 'react';

import { cssMap } from '@atlaskit/css';
import Lozenge from '@atlaskit/lozenge/new/lozenge';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	wrapper: {
		backgroundColor: token('color.background.accent.red.subtlest'),
		display: 'flex',
		blockSize: '6rem',
		inlineSize: '6rem',
		paddingBlockStart: token('space.100'),
		paddingBlockEnd: token('space.100'),
		paddingInlineStart: token('space.100'),
		paddingInlineEnd: token('space.100'),
	},
});

export default (): React.JSX.Element => {
	return (
		<Box xcss={styles.wrapper}>
			<Inline alignBlock="stretch" alignInline="center" grow="fill">
				{/* this Lozenge should not stretch vertically */}
				<Lozenge appearance="success" isBold>
					Hi there
				</Lozenge>
			</Inline>
		</Box>
	);
};
