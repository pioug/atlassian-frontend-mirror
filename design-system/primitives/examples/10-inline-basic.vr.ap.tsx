import React from 'react';

import { cssMap } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	block: { borderRadius: token('radius.xsmall') },
});

export default (): React.JSX.Element => (
	<Box testId="inline-example" padding="space.100">
		<Inline>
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
		</Inline>
	</Box>
);
