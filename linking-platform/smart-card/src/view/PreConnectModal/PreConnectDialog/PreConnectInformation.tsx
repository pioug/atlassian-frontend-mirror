import React, { useEffect, type ReactNode } from 'react';

import { defineMessages, FormattedMessage } from 'react-intl';

import { cssMap } from '@atlaskit/css';
import ArrowUpRightIcon from '@atlaskit/icon/core/arrow-up-right';
import PersonAddedIcon from '@atlaskit/icon/core/person-added';
import ShieldIcon from '@atlaskit/icon/core/shield';
import { Anchor } from '@atlaskit/primitives/compiled/anchor';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Flex } from '@atlaskit/primitives/compiled/flex';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';

const messages = defineMessages({
	redirect: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.redirect',
		defaultMessage: 'This page will redirect to {provider}',
		description: 'Names the provider where the user will sign in after continuing.',
	},
	genericRedirect: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.genericRedirect',
		defaultMessage: 'You’ll be redirected to sign in',
		description: 'Introduces the sign-in redirect when the provider name is unavailable.',
	},
	benefit: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.benefit',
		defaultMessage:
			'Once connected, you can preview, search across, and get answers about linked content.',
		description: 'Explains what connecting a third-party account enables for linked content.',
	},
	privacyHeading: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.privacyHeading',
		defaultMessage: 'Private and secure',
		description: 'Heading for the explanation of access to linked content.',
	},
	privacy: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.privacy',
		defaultMessage:
			'Atlassian securely stores your connection. Access to linked content follows your existing {provider} permissions. <learnMore>Learn more</learnMore>',
		description: 'Explains existing provider permissions and links to Smart Link privacy help.',
	},
	genericPrivacy: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.genericPrivacy',
		defaultMessage:
			'Atlassian securely stores your connection. Access to linked content follows your existing permissions. <learnMore>Learn more</learnMore>',
		description: 'Explains existing permissions when the provider name is unavailable.',
	},
	controlHeading: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.controlHeading',
		defaultMessage: 'You’re in control',
		description: 'Heading for information about disconnecting the account.',
	},
	disconnect: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.disconnect',
		defaultMessage: 'You can disconnect {provider} at any time in your Atlassian account settings.',
		description: 'Tells the user how to disconnect the named provider.',
	},
	genericDisconnect: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectInformation.genericDisconnect',
		defaultMessage: 'You can disconnect this app at any time in your Atlassian account settings.',
		description: 'Tells the user how to disconnect when the provider name is unavailable.',
	},
});

const styles = cssMap({
	details: {
		paddingInline: token('space.200'),
		overflowWrap: 'anywhere',
	},
});

const privacyLink = (children: ReactNode) => (
	<Anchor
		href="https://support.atlassian.com/platform-experiences/docs/what-data-is-sent-and-received-when-pasting-a-smart-link/"
		target="_blank"
		rel="noopener noreferrer"
	>
		{children}
	</Anchor>
);

function InformationRow({
	icon,
	heading,
	children,
}: {
	children: ReactNode;
	heading: ReactNode;
	icon: ReactNode;
}): React.JSX.Element {
	return (
		<Stack space="space.050">
			<Flex gap="space.150" alignItems="center">
				{icon}
				<Text weight="medium">{heading}</Text>
			</Flex>
			<Box paddingInlineStart="space.400">
				<Text as="p" color="color.text.subtle">
					{children}
				</Text>
			</Box>
		</Stack>
	);
}

export default function PreConnectInformation({
	providerName,
	signInProvider,
	onShown,
}: {
	onShown: () => void;
	providerName?: string;
	signInProvider?: string;
}): React.JSX.Element {
	useEffect(onShown, [onShown]);

	return (
		<Stack space="space.200" xcss={styles.details}>
			<InformationRow
				icon={<ArrowUpRightIcon color={token('color.icon')} label="" />}
				heading={
					signInProvider ? (
						<FormattedMessage {...messages.redirect} values={{ provider: signInProvider }} />
					) : (
						<FormattedMessage {...messages.genericRedirect} />
					)
				}
			>
				<FormattedMessage {...messages.benefit} />
			</InformationRow>
			<InformationRow
				icon={<ShieldIcon color={token('color.icon')} label="" />}
				heading={<FormattedMessage {...messages.privacyHeading} />}
			>
				<FormattedMessage
					{...(providerName ? messages.privacy : messages.genericPrivacy)}
					values={{ provider: providerName, learnMore: privacyLink }}
				/>
			</InformationRow>
			<InformationRow
				icon={<PersonAddedIcon color={token('color.icon')} label="" />}
				heading={<FormattedMessage {...messages.controlHeading} />}
			>
				<FormattedMessage
					{...(providerName ? messages.disconnect : messages.genericDisconnect)}
					values={{ provider: providerName }}
				/>
			</InformationRow>
		</Stack>
	);
}
