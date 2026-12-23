/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useCallback } from 'react';

import { jsx } from '@compiled/react';

import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import type { CustomTriggerProps } from '@atlaskit/dropdown-menu/types';
import { ToolbarButton } from '@atlaskit/editor-toolbar/toolbar-button';
import { ToolbarTooltip } from '@atlaskit/editor-toolbar/toolbar-tooltip';

/**
 * A compact dropdown button for paste options, styled like floating toolbar buttons.
 * Renders as a ToolbarButton with an icon and dropdown caret that opens a
 * dropdown menu below. Used when AI actions are not visible and the paste
 * options menu is the only content.
 */
export const PasteOptionsDropdownButton = ({
	children,
	elemBefore,
	elemAfter,
	label,
	shouldRenderToParent,
	testId,
	tooltipContent,
}: {
	children?: React.ReactNode;
	elemAfter: React.ReactNode;
	elemBefore: React.ReactNode;
	label: string;
	shouldRenderToParent?: boolean;
	testId?: string;
	tooltipContent?: string;
}): JSX.Element => {
	const trigger = useCallback(
		(triggerProps: CustomTriggerProps<HTMLButtonElement>) => {
			const button = (
				<ToolbarButton
					ref={triggerProps.triggerRef}
					isSelected={triggerProps.isSelected}
					aria-expanded={triggerProps['aria-expanded']}
					aria-haspopup={triggerProps['aria-haspopup']}
					onClick={triggerProps.onClick}
					testId={testId}
					iconBefore={elemBefore}
					label={label}
				>
					{elemAfter}
				</ToolbarButton>
			);

			if (tooltipContent) {
				return (
					<ToolbarTooltip content={tooltipContent} position="top">
						{button}
					</ToolbarTooltip>
				);
			}

			return button;
		},
		[testId, elemBefore, elemAfter, label, tooltipContent],
	);

	return (
		<DropdownMenu<HTMLButtonElement>
			placement="bottom-start"
			shouldRenderToParent={shouldRenderToParent}
			strategy={shouldRenderToParent ? 'absolute' : undefined}
			trigger={trigger}
		>
			{children}
		</DropdownMenu>
	);
};
