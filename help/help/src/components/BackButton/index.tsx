import React, { useRef } from 'react';

import { injectIntl, type WithIntlProps, type WrappedComponentProps } from 'react-intl';
// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import { Transition } from 'react-transition-group';

import AnalyticsContext from '@atlaskit/analytics-next/AnalyticsContext';
import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import Button from '@atlaskit/button/standard-button';
import ArrowleftIcon from '@atlaskit/icon/core/arrow-left';

import { messages } from '../../messages';
import { type TransitionStatus } from '../constants';
import { BackButtonContainer, BACK_BUTTON_CONTAINER_TRANSITION_DURATION_MS } from '../styled';

interface Props {
	// Defines if the back button is visible
	isVisible?: boolean;
	// Function executed when the user press the "Back" button.
	onClick(
		event: React.MouseEvent<HTMLElement, MouseEvent>,
		analyticsEvent?: UIAnalyticsEvent,
	): void;
}

export const BackButton: React.FC<Props & WrappedComponentProps> = ({
	onClick,
	isVisible = true,
	intl: { formatMessage },
}) => {
	const { createAnalyticsEvent } = useAnalyticsEvents();
	const transitionRef = useRef<HTMLDivElement>(null);

	const handleOnClick = (event: React.MouseEvent<HTMLElement, MouseEvent>): void => {
		if (onClick) {
			const analyticsEvent: UIAnalyticsEvent = createAnalyticsEvent({
				action: 'clicked',
			});
			onClick(event, analyticsEvent);
		}
	};

	return (
		<Transition
			in={isVisible}
			timeout={BACK_BUTTON_CONTAINER_TRANSITION_DURATION_MS}
			nodeRef={transitionRef}
			mountOnEnter
			unmountOnExit
		>
			{(state: TransitionStatus) => (
				<BackButtonContainer ref={transitionRef} transitionState={state}>
					<Button
						onClick={(event: React.MouseEvent<HTMLElement, MouseEvent>) => {
							if (state === 'entered') {
								handleOnClick(event);
							}
						}}
						appearance="subtle"
						iconBefore={<ArrowleftIcon color="currentColor" label="" />}
					>
						{formatMessage(messages.help_panel_search_back)}
					</Button>
				</BackButtonContainer>
			)}
		</Transition>
	);
};

const BackButtonWithContext: React.FC<Props & WrappedComponentProps> = (props) => {
	return (
		<AnalyticsContext
			data={{
				componentName: 'backButton',
				packageName: process.env._PACKAGE_NAME_,
				packageVersion: process.env._PACKAGE_VERSION_,
			}}
		>
			<BackButton {...props} />
		</AnalyticsContext>
	);
};

const _default_1: React.FC<WithIntlProps<Props & WrappedComponentProps>> & {
	WrappedComponent: React.ComponentType<Props & WrappedComponentProps>;
} = injectIntl(BackButtonWithContext);
export default _default_1;
