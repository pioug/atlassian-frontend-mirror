import React from 'react';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';

const styles = cssMap({
	box: {
		width: '3rem',
		height: '3rem',
	},
});

export default function Basic(): React.JSX.Element {
	return (
		<Box
			backgroundColor="color.background.brand.bold"
			testId="box-basic"
			padding="space.100"
			as="ul"
			xcss={styles.box}
		>
			<li></li>
		</Box>
	);
}
