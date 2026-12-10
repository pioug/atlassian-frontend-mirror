import React, { forwardRef, useCallback } from 'react';

import { FabricChannel } from '@atlaskit/analytics-listeners/types';
import IconButton, { type IconButtonProps } from '@atlaskit/button/icon/button';
import type { NewCoreIconProps } from '@atlaskit/icon/types';
import { componentWithFG } from '@atlaskit/platform-feature-flags-react/component-with-fg';
import Tooltip from '@atlaskit/tooltip/Tooltip';

import { ACTION, ACTION_SUBJECT, EVENT_TYPE } from '../../analytics/types/enums';
import ToolbarButton, { type Props as ToolbarButtonProps } from './index';

type Props = Pick<
	ToolbarButtonProps,
	| 'aria-expanded'
	| 'aria-haspopup'
	| 'buttonId'
	| 'disabled'
	| 'aria-label'
	| 'aria-keyshortcuts'
	| 'title'
	| 'onClick'
	| 'selected'
	| 'spacing'
	| 'testId'
> & {
	iconBefore: React.ReactElement<NewCoreIconProps, React.ComponentType<NewCoreIconProps>>;
};

const TopLayerToolbarButton: React.ForwardRefExoticComponent<
	Props & React.RefAttributes<HTMLButtonElement>
> = forwardRef<HTMLButtonElement, Props>(function TopLayerToolbarButton(
	{
		buttonId,
		disabled,
		iconBefore,
		'aria-label': label,
		'aria-keyshortcuts': shortcuts,
		onClick,
		selected,
		spacing,
		title,
		testId,
		'aria-expanded': expanded,
		'aria-haspopup': hasPopup,
	},
	ref,
) {
	const renderIcon = useCallback(
		({ label }: Pick<NewCoreIconProps, 'label'>) => React.cloneElement(iconBefore, { label }),
		[iconBefore],
	);

	const handleIconClick = useCallback<NonNullable<IconButtonProps['onClick']>>(
		(event, analyticsEvent) => {
			if (buttonId) {
				analyticsEvent
					.update({
						action: ACTION.CLICKED,
						actionSubject: ACTION_SUBJECT.TOOLBAR_BUTTON,
						actionSubjectId: buttonId,
						eventType: EVENT_TYPE.UI,
					})
					.fire(FabricChannel.editor);
			}
			onClick?.(event);
		},
		[buttonId, onClick],
	);

	return (
		<Tooltip content={title} hideTooltipOnClick position="top">
			<IconButton
				testId={testId}
				aria-expanded={expanded}
				aria-haspopup={hasPopup}
				ref={ref}
				appearance="subtle"
				icon={renderIcon}
				label={label}
				aria-keyshortcuts={shortcuts}
				isDisabled={disabled}
				isSelected={selected}
				spacing={spacing === 'none' ? 'compact' : spacing}
				onClick={handleIconClick}
			/>
		</Tooltip>
	);
});

const ToolbarButtonWithTopLayer: React.ComponentType<Props & React.RefAttributes<HTMLElement>> =
	componentWithFG('platform-dst-top-layer', TopLayerToolbarButton, ToolbarButton);

export default ToolbarButtonWithTopLayer;
