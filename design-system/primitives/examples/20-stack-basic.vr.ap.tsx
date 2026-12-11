import React from 'react';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	container: { display: 'flex' },
	block: { borderRadius: token('radius.xsmall') },
});

export default (): React.JSX.Element => (
	<Box testId="stack-example" padding="space.100" xcss={styles.container}>
		<Stack>
			<Box
				xcss={styles.block}
				backgroundColor="color.background.discovery.bold"
				padding="space.200"
			/>
			<Box
				xcss={styles.block}
				backgroundColor="color.background.discovery.bold"
				padding="space.200"
			/>
		</Stack>
	</Box>
);
