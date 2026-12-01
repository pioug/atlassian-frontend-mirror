/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { useCallback, useMemo, useState } from 'react';

import { css, jsx } from '@compiled/react';

import { browser } from '@atlaskit/linking-common/user-agent';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';
import { WidthObserver } from '@atlaskit/width-detector/width-observer';

import {
	ActionName,
	InternalActionName,
	SmartLinkAlignment,
	SmartLinkDirection,
	SmartLinkSize,
	SmartLinkWidth,
} from '../../../../../../constants';
import { useFlexibleUiContext } from '../../../../../../state/flexible-ui-context/useFlexibleUiContext';
import { isRemixExperimentEnabled } from '../../../../../../utils/is-remix-action-enabled';
import { useRemixActionExposure } from '../../../../../../utils/use-remix-action-exposure';
import { default as Provider } from '../../../elements/provider-element';
import ActionGroup from '../../action-group';
import Block from '../../block';
import ElementGroup from '../../element-group';
import { filterActionItems } from '../../filterActionItems';
import type { FooterBlockProps } from '../types';

const actionGroupStyles = css({
	maxHeight: token('space.400'),
});

const safariStyles = css({
	height: '100%',
});

const providerStyles = css({
	alignSelf: 'center',
});

const rovoActionStyles = css({
	position: 'relative',
});

const FooterBlockResolvedView = (props: FooterBlockProps): JSX.Element => {
	const {
		actions: requestedActions,
		testId,
		onActionMenuOpenChange,
		size = SmartLinkSize.Medium,
		hideProvider,
		isPreviewBlockErrored,
	} = props;
	const context = useFlexibleUiContext();
	// The resolved BlockCard puts Remix first, where it is reachable inline or in overflow.
	const isRemixGateOn = fg('platform_sl_3p_auth_visualize_killswitch');
	const wouldOfferRemix =
		isRemixGateOn &&
		requestedActions?.[0]?.name === InternalActionName.RemixAction &&
		!!context?.actions?.[InternalActionName.RemixAction];
	useRemixActionExposure(wouldOfferRemix);

	const showRemix = wouldOfferRemix && isRemixExperimentEnabled();
	const actions = useMemo(() => {
		if (
			isRemixGateOn &&
			!showRemix &&
			requestedActions?.some(({ name }) => name === InternalActionName.RemixAction)
		) {
			return requestedActions.filter(({ name }) => name !== InternalActionName.RemixAction);
		}
		return requestedActions;
	}, [isRemixGateOn, requestedActions, showRemix]);
	const rovoChatAction = context?.actions?.[ActionName.RovoChatAction];
	const isRovoActionsEnabled = useMemo(() => {
		return (
			!!rovoChatAction &&
			rovoChatAction.product === 'CONFLUENCE' &&
			actions?.some((action) => action.name === 'RovoChatAction')
		);
	}, [rovoChatAction, actions]);

	const hasExtraActionSlot =
		isRovoActionsEnabled &&
		!!context?.actions?.[InternalActionName.RemixAction] &&
		!!actions?.some((action) => action.name === InternalActionName.RemixAction) &&
		fg('platform_sl_3p_auth_visualize_killswitch');

	const hasPreview = isRovoActionsEnabled && !!context?.preview && !isPreviewBlockErrored;

	const hasActions = useMemo(
		() => filterActionItems(actions, context)?.length > 0,
		[actions, context],
	);

	// eslint-disable-next-line react-hooks/rules-of-hooks
	const { safari = false } = useMemo(() => browser(), []);

	const onDropdownOpenChange = useCallback(
		(isOpen: boolean) => {
			if (onActionMenuOpenChange) {
				onActionMenuOpenChange({ isOpen });
			}
		},
		[onActionMenuOpenChange],
	);

	// WidthObserver fires whenever the footer's available width changes.
	const [containerWidth, setContainerWidth] = useState<number | undefined>(undefined);

	return (
		<Block {...props} testId={`${testId}-resolved-view`}>
			{!hideProvider && (
				<Provider
					appearance="subtle"
					testId={`${testId}-provider`}
					hideLabel={hasPreview}
					css={[isRovoActionsEnabled && providerStyles]}
				/>
			)}
			{actions && hasActions ? (
				<ElementGroup
					testId="smart-element-group-actions"
					align={SmartLinkAlignment.Right}
					direction={SmartLinkDirection.Horizontal}
					css={[
						size === SmartLinkSize.XLarge && actionGroupStyles,
						safari && safariStyles,
						isRovoActionsEnabled && rovoActionStyles,
					]}
					width={SmartLinkWidth.Flexible}
				>
					{!!rovoChatAction && rovoChatAction?.product === 'CONFLUENCE' && (
						<WidthObserver setWidth={setContainerWidth} offscreen={true} />
					)}
					<ActionGroup
						{...(fg('platform_sl_3p_auth_visualize_killswitch')
							? {
									visibleButtonsNum: hasExtraActionSlot ? 3 : undefined,
									showRemainingActionsInOverflow: hasExtraActionSlot,
								}
							: undefined)}
						onDropdownOpenChange={onDropdownOpenChange}
						items={actions}
						appearance={isRovoActionsEnabled ? 'subtle' : 'default'}
						size={isRovoActionsEnabled ? SmartLinkSize.Small : size}
						containerWidth={isRovoActionsEnabled ? containerWidth : undefined}
					/>
				</ElementGroup>
			) : null}
		</Block>
	);
};

export default FooterBlockResolvedView;
