import React from 'react';

import { cssMap } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';

const styles = cssMap({
	customWidth: { borderStyle: 'solid', width: '600px' },
});

const CustomPaddingBox = ({
	paddingLeft,
	children,
}: {
	paddingLeft: React.CSSProperties['paddingLeft'];
	children: React.ReactNode;
}) => (
	<Box style={{ paddingLeft }} backgroundColor="color.background.discovery.bold">
		{children}
	</Box>
);

export default (): React.JSX.Element => {
	return (
		<Stack space="space.400" alignInline="start">
			<Heading size="medium">Custom width</Heading>
			<Stack space="space.200" testId="box-custom-width">
				<Box xcss={styles.customWidth}>custom width</Box>
			</Stack>

			<Stack space="space.200" testId="box-custom-padding">
				<Heading size="medium">Custom padding</Heading>
				<CustomPaddingBox paddingLeft="14px">
					<Box backgroundColor="elevation.surface">custom padding</Box>
				</CustomPaddingBox>
			</Stack>
		</Stack>
	);
};
