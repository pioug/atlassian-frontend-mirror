/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { useIntl } from 'react-intl';

import IconButton from '@atlaskit/button/icon/button';
import { cssMap, jsx } from '@atlaskit/css';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { BLOCK_CONTROL_UI_CONTEXT } from '@atlaskit/editor-common/block-controls/block-control-ui-context';
import { BLOCK_CONTROLS_LEFT_GROUP } from '@atlaskit/editor-common/block-controls/surface-keys';
import { messages as blockControlsMessages } from '@atlaskit/editor-common/messages/block-controls';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import type { akEditorSwoopCubicBezier } from '@atlaskit/editor-shared-styles/constants';
import type { RegisterButton } from '@atlaskit/editor-ui-control-model/types';
import ChevronDownIcon from '@atlaskit/icon/core/chevron-down';
import ChevronRightIcon from '@atlaskit/icon/core/chevron-right';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

import type { BlockCollapsePlugin } from '../blockCollapsePluginType';

const iconStyles = cssMap({
	base: {
		display: 'flex',
		transitionProperty: 'transform',
		transitionDuration: token('motion.duration.medium'),
		// Match the Expand icon animation.
		transitionTimingFunction:
			'cubic-bezier(0.15, 1, 0.3, 1)' satisfies typeof akEditorSwoopCubicBezier,
		'@media (prefers-reduced-motion: reduce)': {
			transition: 'none',
		},
	},
	expanded: { transform: 'rotate(90deg)' },
});

const AnimatedChevron = ({ isCollapsed }: { isCollapsed: boolean }) => (
	<span css={[iconStyles.base, !isCollapsed && iconStyles.expanded]}>
		<ChevronRightIcon label="" size="small" />
	</span>
);
const ChevronDownSmallIcon = () => <ChevronDownIcon label="" size="small" />;
const ChevronRightSmallIcon = () => <ChevronRightIcon label="" size="small" />;

const BlockCollapseButton = ({
	api,
	headingPos,
}: {
	api: ExtractInjectionAPI<BlockCollapsePlugin> | undefined;
	headingPos: number;
}): React.JSX.Element => {
	const { formatMessage } = useIntl();
	// The selector is retained across renders, so read the current position outside it.
	const { collapsedHeadingPositions } = useSharedPluginStateWithSelector(
		api,
		['blockCollapse'],
		(states) => ({
			collapsedHeadingPositions: states.blockCollapseState?.collapsedHeadingPositions,
		}),
	);
	const isCollapsed = Boolean(collapsedHeadingPositions?.has(headingPos));
	const handleClick = React.useCallback(
		(event: React.MouseEvent<HTMLButtonElement>) => {
			api?.core.actions.execute(
				api.blockCollapse?.commands.toggleHeading(headingPos, INPUT_METHOD.BUTTON),
			);
			// Keyboard and assistive-technology activation should keep focus on the toggle.
			if (event.detail > 0 && isExperimentEnabled('platform_editor_heading_toggle_focus')) {
				api?.core.actions.focus({ scrollIntoView: false });
			}
		},
		[api, headingPos],
	);
	const label = formatMessage(
		isCollapsed ? blockControlsMessages.expandSection : blockControlsMessages.collapseSection,
	);

	const icon = isExperimentEnabled('platform_editor_empty_section_toggle')
		? () => <AnimatedChevron isCollapsed={isCollapsed} />
		: isCollapsed
			? ChevronRightSmallIcon
			: ChevronDownSmallIcon;

	return (
		<Tooltip content={label} position="top">
			<IconButton
				appearance="subtle"
				aria-expanded={!isCollapsed}
				icon={icon}
				label={label}
				onClick={handleClick}
				spacing="compact"
				testId="editor-collapse-heading-button"
			/>
		</Tooltip>
	);
};

export const getBlockCollapseButtonComponents = ({
	api,
}: {
	api: ExtractInjectionAPI<BlockCollapsePlugin> | undefined;
}): RegisterButton[] => [
	{
		key: 'block-controls-collapse-heading',
		type: 'button',
		parents: [{ ...BLOCK_CONTROLS_LEFT_GROUP, rank: 300 }],
		isHidden: (ctx) => {
			const surfaceContext = ctx?.surfaceContext;
			const context = surfaceContext?.get(BLOCK_CONTROL_UI_CONTEXT);
			// Case 1: Hide the control unless it targets a top-level heading.
			if (context?.targetNode.type.name !== 'heading' || context.targetNode.parentType !== 'doc') {
				return true;
			}
			// Case 2: Keep the control visible while its heading is active.
			if (context.targetNode.pos === context.activeNode?.pos) {
				return false;
			}
			// Case 3: Keep the control visible for an inactive heading only while it is collapsed.
			return !api?.blockCollapse?.sharedState
				.currentState()
				?.collapsedHeadingPositions.has(context.targetNode.pos);
		},
		component: ({ surfaceContext }) => {
			const context = surfaceContext?.get(BLOCK_CONTROL_UI_CONTEXT);
			return context ? <BlockCollapseButton api={api} headingPos={context.targetNode.pos} /> : null;
		},
	},
];
