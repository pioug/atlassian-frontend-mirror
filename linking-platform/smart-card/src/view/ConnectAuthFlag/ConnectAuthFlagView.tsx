import React, { useCallback, useEffect, useRef, useState } from 'react';

import { FormattedMessage, useIntl } from 'react-intl';

import { useAnalyticsEvents } from '@atlaskit/analytics-next/useAnalyticsEvents';
import IconButton from '@atlaskit/button/icon/button';
import { cssMap } from '@atlaskit/css';
import { AUTO_DISMISS_SECONDS } from '@atlaskit/flag/auto-dismiss-flag';
import type { FlagProps } from '@atlaskit/flag/types';
import { useFlagGroup } from '@atlaskit/flag/use-flag-group';
import Heading from '@atlaskit/heading/heading';
import CrossIcon from '@atlaskit/icon/core/cross';
import LinkIcon from '@atlaskit/icon/core/link';
import type { LinkProvider } from '@atlaskit/link-extractors/types';
import { useExitingPersistence } from '@atlaskit/motion/exiting-persistence/use-exiting-persistence';
import { Anchor } from '@atlaskit/primitives/compiled/anchor';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

import type { ConnectAuthPromptStatus } from '../../state/connect-auth-prompt/types';
import ImageIcon from '../common/image-icon';
import { messages, statusMessages } from './messages';

export type ConnectAuthFlagViewProps = {
	id: FlagProps['id'];
	onFlagMounted?: () => void;
	onRetry?: () => void;
	provider?: LinkProvider;
	status: ConnectAuthPromptStatus;
};

const accessAndPrivacyUrl =
	'https://support.atlassian.com/platform-experiences/docs/what-data-is-sent-and-received-when-pasting-a-smart-link/';

const styles = cssMap({
	surface: {
		boxSizing: 'border-box',
		width: '100%',
		borderRadius: token('radius.large'),
		boxShadow: token('elevation.shadow.overlay'),
	},
	icon: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		flexShrink: 0,
		width: '16px',
		height: '24px',
	},
	content: { flexGrow: 1, minWidth: 0 },
	header: { minHeight: '24px' },
	title: { flexGrow: 1, minWidth: 0, paddingBlockStart: token('space.025') },
	titleText: { fontWeight: token('font.weight.semibold') },
	dismiss: { flexShrink: 0 },
	access: { color: token('color.text') },
	action: {
		paddingTop: token('space.0'),
		paddingRight: token('space.0'),
		paddingBottom: token('space.0'),
		paddingLeft: token('space.0'),
		minHeight: '24px',
		backgroundColor: token('color.background.neutral.subtle'),
		borderRadius: token('radius.small'),
		font: token('font.body'),
		fontWeight: token('font.weight.bold'),
		color: token('color.link'),
		transition: token('motion.button.hovered'),
		'&:hover': { textDecoration: 'underline' },
		'&:active': {
			color: token('color.link.pressed'),
			transition: token('motion.button.pressed'),
		},
	},
});

const AccessAndPrivacyLink = (): React.JSX.Element => {
	const { formatMessage } = useIntl();
	return (
		<Anchor
			href={accessAndPrivacyUrl}
			target="_blank"
			rel="noopener noreferrer"
			newWindowLabel={formatMessage(messages.opensNewWindow)}
			testId="connect-auth-flag-details"
			xcss={styles.access}
		>
			{formatMessage(messages.access)}
		</Anchor>
	);
};

const ConnectAuthFlagView = ({
	id,
	status,
	provider,
	onFlagMounted,
	onRetry,
}: ConnectAuthFlagViewProps): React.JSX.Element => {
	const { formatMessage } = useIntl();
	const { isDismissAllowed, onDismissed } = useFlagGroup();
	const { isExiting } = useExitingPersistence();
	const { createAnalyticsEvent } = useAnalyticsEvents();
	const [isHovered, setIsHovered] = useState(false);
	const [focusedControl, setFocusedControl] = useState<Element | null>(null);
	const onFlagMountedRef = useRef(onFlagMounted);

	useEffect(() => {
		onFlagMountedRef.current?.();
		onFlagMountedRef.current = undefined;
	}, []);

	const dismiss = useCallback(() => {
		onDismissed(id, createAnalyticsEvent({ action: 'dismissed', actionSubject: 'flag' }));
	}, [createAnalyticsEvent, id, onDismissed]);

	const canExpire = status === 'success' && isDismissAllowed && !isExiting && !isHovered;
	useEffect(() => {
		// Covering the flag can remove its focused Dismiss button without a blur event.
		if (!canExpire || focusedControl?.matches(':focus')) {
			return;
		}
		const timer = window.setTimeout(dismiss, AUTO_DISMISS_SECONDS * 1000);
		return () => window.clearTimeout(timer);
	}, [canExpire, dismiss, focusedControl]);

	const providerName = provider?.text.trim();
	const copy = statusMessages[status];
	const actionLabel = providerName ? copy.actionLabelWithProviderName : copy.actionLabel;

	return (
		<div
			role="presentation"
			onFocus={(event) => setFocusedControl(event.target)}
			onBlur={() => setFocusedControl(null)}
			onPointerEnter={(event) => {
				if (event.pointerType !== 'touch') {
					setIsHovered(true);
				}
			}}
			onPointerLeave={(event) => {
				if (event.pointerType !== 'touch') {
					setIsHovered(false);
				}
			}}
			onKeyDown={(event) => {
				if (isDismissAllowed && event.key === 'Escape' && event.repeat) {
					event.preventDefault();
					event.stopPropagation();
				}
			}}
		>
			<Box
				{...(isExiting ? { inert: 'inert' } : {})}
				role="alert"
				testId="connect-auth-flag"
				padding="space.200"
				backgroundColor="elevation.surface.overlay"
				xcss={styles.surface}
			>
				<Inline space="space.200" alignBlock="start">
					<Box xcss={styles.icon}>
						<Inline as="span" alignBlock="center" aria-hidden="true">
							{typeof provider?.icon === 'string' ? (
								<ImageIcon
									url={provider.icon}
									label={provider.iconLabel || providerName}
									width="20px"
									height="20px"
									testId="connect-auth-flag-provider-icon"
									hideLoadingSkeleton
									defaultIcon={<LinkIcon label="" />}
								/>
							) : (
								provider?.icon || <LinkIcon label="" />
							)}
						</Inline>
					</Box>
					<Stack space="space.100" xcss={styles.content}>
						<Inline space="space.100" alignBlock="center" xcss={styles.header}>
							<Box xcss={styles.title}>
								<Heading as="h2" size="small">
									<Box as="span" xcss={styles.titleText}>
										{formatMessage(providerName ? copy.titleWithProviderName : copy.title, {
											providerName,
										})}
									</Box>
								</Heading>
							</Box>
							{isDismissAllowed && (
								<Box xcss={styles.dismiss}>
									<IconButton
										icon={(iconProps) => <CrossIcon {...iconProps} size="medium" label="" />}
										appearance="subtle"
										spacing="compact"
										label={formatMessage(messages.dismiss)}
										testId="connect-auth-flag-dismiss"
										onClick={dismiss}
									/>
								</Box>
							)}
						</Inline>
						<Text as="p">
							<FormattedMessage
								{...(providerName ? copy.descriptionWithProviderName : copy.description)}
								values={{ providerName, accessLink: <AccessAndPrivacyLink /> }}
							/>
						</Text>
						{actionLabel && onRetry && (
							<Inline space="space.100" alignBlock="center" shouldWrap>
								<Pressable
									xcss={styles.action}
									onClick={onRetry}
									testId="connect-auth-flag-connect"
								>
									{formatMessage(actionLabel, { providerName })}
								</Pressable>
							</Inline>
						)}
					</Stack>
				</Inline>
			</Box>
		</div>
	);
};

export default ConnectAuthFlagView;
