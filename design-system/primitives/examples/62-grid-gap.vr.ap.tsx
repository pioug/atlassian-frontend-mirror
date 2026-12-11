import React from 'react';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Grid } from '@atlaskit/primitives/compiled/grid';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	border: {
		borderColor: token('color.border'),
		borderStyle: 'dashed',
		borderWidth: token('border.width.selected'),
		borderRadius: token('radius.small'),
	},
});

const Block = () => (
	<Box xcss={styles.border} backgroundColor="color.background.neutral" padding="space.600" />
);

export default function Basic(): React.JSX.Element {
	return (
		<Grid gap="space.200" alignItems="center">
			<Grid testId="grid-basic" gap="space.100">
				<Block />
				<Block />
				<Block />
			</Grid>
			<Grid testId="grid-basic" gap="space.200">
				<Block />
				<Block />
				<Block />
			</Grid>
			<Grid testId="grid-basic" gap="space.400">
				<Block />
				<Block />
				<Block />
			</Grid>
		</Grid>
	);
}
