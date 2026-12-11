/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

// Compiled preserves the example's literal 1px border, which @atlaskit/css does not accept.
import { cssMap, jsx } from '@compiled/react';

import Heading from '@atlaskit/heading/heading';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

import AppIcon from '../core/app';
import ChevronDownIcon from '../core/chevron-down';

const styles = cssMap({
	iconContainerStyles: {
		boxSizing: 'border-box',
		appearance: 'none',
		borderStyle: 'dashed',
		borderWidth: '1px',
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
	<div css={styles.iconContainerStyles}>{children}</div>
);

const IconSizeExample = (): React.JSX.Element => {
	return (
		<Stack space="space.200" alignInline="start" xcss={styles.wrapper}>
			<Heading size="small">Icon spacing</Heading>

			<Inline space="space.100">
				<IconContainer>
					<ChevronDownIcon label="" size="small" />
				</IconContainer>
				<IconContainer>
					<ChevronDownIcon label="" spacing="compact" size="small" />
				</IconContainer>
				<IconContainer>
					<ChevronDownIcon label="" spacing="spacious" size="small" />
				</IconContainer>
				<IconContainer>
					<AppIcon label="" spacing="none" />
				</IconContainer>
				<IconContainer>
					<AppIcon label="" spacing="compact" />
				</IconContainer>
				<IconContainer>
					<AppIcon label="" spacing="spacious" />
				</IconContainer>
				New icons
			</Inline>
		</Stack>
	);
};

export default IconSizeExample;
