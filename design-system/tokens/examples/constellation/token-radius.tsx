import React, { type ReactNode } from 'react';

import { cssMap } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import HeadingContextProvider from '@atlaskit/heading/heading-context/default';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	card: {
		display: 'flex',
		rowGap: token('space.200'),
		columnGap: token('space.200'),
		paddingBlock: token('space.200'),
		paddingInline: token('space.200'),
		backgroundColor: token('color.background.neutral'),
		borderWidth: token('border.width'),
		borderStyle: 'solid',
		borderColor: token('color.border'),
	},
});

const RadiusCard = ({
	heading,
	children,
}: {
	heading: Extract<Parameters<typeof token>[0], 'radius.xlarge' | 'radius.large' | 'radius.small'>;
	children?: ReactNode;
}) => {
	const radiusMap = {
		'radius.xlarge': token('radius.xlarge'),
		'radius.large': token('radius.large'),
		'radius.small': token('radius.small'),
	};

	return (
		<HeadingContextProvider>
			<Box xcss={styles.card} style={{ borderRadius: radiusMap[heading] }}>
				<Heading size="xsmall">{heading}</Heading>
				{children}
			</Box>
		</HeadingContextProvider>
	);
};

const Cards = (): React.JSX.Element => (
	<RadiusCard heading="radius.xlarge">
		<RadiusCard heading="radius.large">
			<RadiusCard heading="radius.small" />
		</RadiusCard>
	</RadiusCard>
);

export default Cards;
