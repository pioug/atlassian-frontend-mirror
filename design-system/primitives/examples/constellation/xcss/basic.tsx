import React from 'react';

import { cssMap } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	text: {
		color: token('color.text'),
	},
	card: {
		backgroundColor: token('elevation.surface'),
		paddingBlockStart: token('space.200'),
		paddingBlockEnd: token('space.200'),
		paddingInlineStart: token('space.200'),
		paddingInlineEnd: token('space.200'),
		borderColor: token('color.border'),
		borderWidth: token('border.width'),
		borderStyle: 'solid',
		borderRadius: token('radius.small'),
	},
});

const MyCard = (): React.JSX.Element => (
	<Box xcss={styles.card}>
		<Stack space="space.100">
			<Heading size="medium">A Card</Heading>
			<Box xcss={styles.text}>With a description.</Box>
		</Stack>
	</Box>
);

export default MyCard;
