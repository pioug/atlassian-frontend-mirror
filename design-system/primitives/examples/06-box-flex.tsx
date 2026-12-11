import React from 'react';

import { cssMap } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';

const styles = cssMap({
	flexContainer: { display: 'flex' },
	fixedWidthFlexContainer: { display: 'flex', width: '300px' },
	flex1: { borderStyle: 'solid', flex: '1' },
	flexGrow0: { borderStyle: 'solid', flexGrow: '0' },
	flexGrow1: { borderStyle: 'solid', flexGrow: '1' },
});

export default (): React.JSX.Element => {
	return (
		<Stack space="space.400" alignInline="start">
			<Stack space="space.200" testId="box-with-flex">
				<Heading size="medium">flex</Heading>
				<Inline space="space.200" alignBlock="center">
					<Box padding="space.400" xcss={styles.flexContainer}>
						<Box xcss={styles.flex1}>flex=1</Box>
						<Box xcss={styles.flex1}>flex=1</Box>
					</Box>
				</Inline>
			</Stack>

			<Stack space="space.200" testId="box-with-flex">
				<Heading size="medium">flexGrow</Heading>
				<Inline space="space.200" alignBlock="center">
					<Box xcss={styles.fixedWidthFlexContainer} padding="space.400">
						<Box xcss={styles.flexGrow0}>flexGrow=0</Box>
						<Box xcss={styles.flexGrow1}>flexGrow=1</Box>
					</Box>
				</Inline>
			</Stack>
		</Stack>
	);
};
