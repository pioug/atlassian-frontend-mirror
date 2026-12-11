/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import Heading from '@atlaskit/heading/heading';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

import AppIcon from '../core/app';

const styles = cssMap({
	iconContainerStyles: {
		borderStyle: 'dashed',
		borderWidth: token('border.width'),
		borderRadius: token('radius.small'),
		borderColor: token('color.border.accent.magenta'),
	},
	wrapper: {
		paddingBlockStart: token('space.200'),
		paddingInlineEnd: token('space.200'),
		paddingBlockEnd: token('space.200'),
		paddingInlineStart: token('space.200'),
	},
});

const IconContainer = ({ children }: { children: React.ReactChild }) => (
	// renders children with a surrounding box to show the icon size
	<Box xcss={styles.iconContainerStyles}>{children}</Box>
);

const IconSizeExample = (): React.JSX.Element => {
	return (
		<Stack space="space.200" alignInline="start" xcss={styles.wrapper}>
			<Heading size="small">Core Icon sizing</Heading>

			<Inline space="space.100">
				<IconContainer>
					<AppIcon testId="icon-1" label="" size="small" />
				</IconContainer>
				<IconContainer>
					<AppIcon label="" />
				</IconContainer>
				New icons
			</Inline>
		</Stack>
	);
};

export default IconSizeExample;
