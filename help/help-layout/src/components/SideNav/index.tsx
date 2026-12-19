/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { useState } from 'react';

import { jsx } from '@compiled/react';

import { cssMap, cx } from '@atlaskit/css';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Flex } from '@atlaskit/primitives/compiled/flex';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

import type { SideNavTab } from '../../model/HelpLayout';
import { DynamicHeader } from '../DynamicHeader';

interface SideNavProps {
	sideNavTabs: SideNavTab[];
}

const styles = cssMap({
	mainContent: {
		height: '100%',
		width: '100%',
		overflow: 'hidden',
	},
	navBarWrapper: {
		height: '100%',
		width: '100%',
		overflow: 'auto',
	},
	navButton: {
		display: 'flex',
		borderRadius: token('radius.small'),
		backgroundColor: 'transparent',
		flexDirection: 'column',
		alignItems: 'center',
		cursor: 'pointer',
		gap: token('space.100'),
		boxSizing: 'border-box',
		whiteSpace: 'nowrap',
		border: `${token('border.width')} solid transparent`,
		'&:hover': {
			backgroundColor: token('color.background.neutral.subtle.hovered'),
			color: token('color.text'),
		},
		width: '100%',
		paddingBlock: token('space.100'),
	},
	navButtonSelected: {
		backgroundColor: token('color.background.selected'),
		color: token('color.link'),
		borderColor: token('color.border.accent.blue'),
		'&:hover': {
			backgroundColor: token('color.background.selected.hovered'),
			color: token('color.link'),
		},
	},
	wrapper: {
		height: '100%',
		minWidth: '60px',
		overflow: 'auto',
		backgroundColor: token('color.background.input.hovered'),
	},
	navItemWrapper: {
		marginTop: token('space.050'),
		marginRight: token('space.050'),
		marginBottom: token('space.050'),
		marginLeft: token('space.050'),
	},
});

export const SideNav = ({ sideNavTabs }: SideNavProps): JSX.Element => {
	const [activeIndex, setActiveIndex] = useState(0);

	return (
		<Flex xcss={styles.navBarWrapper}>
			<Flex justifyContent="space-between" xcss={styles.wrapper} direction="column">
				<Stack testId="side-nav-tabs">
					{sideNavTabs.map((tab, index) => (
						<Box xcss={styles.navItemWrapper} key={tab.label} testId={`side-nav-${tab.label}`}>
							<Tooltip ignoreTooltipPointerEvents position="left" content={tab.label}>
								<Pressable
									xcss={cx(styles.navButton, index === activeIndex && styles.navButtonSelected)}
									onClick={(event) => {
										setActiveIndex(index);
										tab.onClick && tab?.onClick(event);
									}}
									testId={`side-nav-button-${tab.label}`}
								>
									{tab.icon}
									<Text
										size="small"
										color={index === activeIndex ? 'color.link' : 'color.text.subtle'}
									>
										{tab.label}
									</Text>
								</Pressable>
							</Tooltip>
						</Box>
					))}
				</Stack>
			</Flex>
			<Flex direction="column" xcss={styles.mainContent}>
				<DynamicHeader
					/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */
					title={sideNavTabs[activeIndex].header.title}
					/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */
					onCloseButtonClick={sideNavTabs[activeIndex].header.onCloseButtonClick}
					/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */
					onNewChatButtonClick={sideNavTabs[activeIndex].header.onNewChatButtonClick}
					/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */
					newChatButtonDisabled={sideNavTabs[activeIndex].header.newChatButtonDisabled}
					/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */
					onGoBackToHistoryList={sideNavTabs[activeIndex].header.onGoBackToHistoryList}
					/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */
					isBackButtonVisible={sideNavTabs[activeIndex].header.isBackButtonVisible}
				/>
				{/* @ts-expect-error - TS2532 - Object is possibly 'undefined'. */}
				{sideNavTabs[activeIndex].contentRender()}
			</Flex>
		</Flex>
	);
};
