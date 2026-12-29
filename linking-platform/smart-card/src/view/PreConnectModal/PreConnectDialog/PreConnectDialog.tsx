import React from 'react';

import { defineMessages, useIntl } from 'react-intl';

import Button from '@atlaskit/button/default/button';
import { cssMap } from '@atlaskit/css';
import ArrowUpRightIcon from '@atlaskit/icon/core/arrow-up-right';
import { CloseButton } from '@atlaskit/modal-dialog/close-button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { token } from '@atlaskit/tokens';

import PreConnectInformation from './PreConnectInformation';
import ProviderBranding from './ProviderBranding';

const messages = defineMessages({
	title: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectDialog.title',
		defaultMessage: 'Connect {provider}',
		description: 'Title of the dialog before connecting to a named Smart Link provider.',
	},
	genericTitle: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectDialog.genericTitle',
		defaultMessage: 'Connect your account',
		description: 'Title of the dialog when the Smart Link provider has no display name.',
	},
	connect: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectDialog.connect',
		defaultMessage: 'Continue to {provider}',
		description: 'Starts authentication with the named Smart Link provider.',
	},
	genericConnect: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectDialog.genericConnect',
		defaultMessage: 'Connect',
		description: 'Starts authentication when the Smart Link provider has no display name.',
	},
	close: {
		id: 'smart-card.view.PreConnectModal.PreConnectDialog.PreConnectDialog.close',
		defaultMessage: 'Close',
		description:
			'Accessible name for the button that closes the dialog and returns to the Smart Link.',
	},
});

const styles = cssMap({
	header: {
		position: 'relative',
		paddingBlockStart: token('space.400'),
		paddingBlockEnd: token('space.400'),
		paddingInline: token('space.300'),
		marginBlockEnd: token('space.negative.025'),
		textAlign: 'center',
		overflowWrap: 'anywhere',
	},
	close: {
		position: 'absolute',
		insetBlockStart: token('space.150'),
		insetInlineEnd: token('space.150'),
	},
	title: {
		font: token('font.heading.large'),
	},
	action: {
		maxWidth: '100%',
		marginInline: 'auto',
		paddingBlockStart: token('space.200'),
		paddingBlockEnd: token('space.100'),
	},
});

export type PreConnectDialogContent = {
	onConfirm: () => void;
	onDismiss: () => void;
	onShown: () => void;
	providerIcon?: React.ReactNode;
	providerName?: string;
};

type PreConnectDialogProps = PreConnectDialogContent & {
	onClose: () => void;
	onCloseComplete?: () => void;
};

export default function PreConnectDialog({
	providerName,
	providerIcon,
	onShown,
	onConfirm,
	onDismiss,
	onClose,
	onCloseComplete,
}: PreConnectDialogProps): React.JSX.Element {
	const { formatMessage } = useIntl();
	const signInProvider = providerName === 'Google Drive' ? 'Google' : providerName;
	const title = providerName
		? formatMessage(messages.title, { provider: providerName })
		: formatMessage(messages.genericTitle);
	const connectLabel = signInProvider
		? formatMessage(messages.connect, { provider: signInProvider })
		: formatMessage(messages.genericConnect);

	const dismiss = () => {
		onClose();
		onDismiss();
	};
	const connect = () => {
		onClose();
		onConfirm();
	};

	return (
		<ModalDialog
			width={440}
			testId="smart-link-pre-connect-dialog"
			onClose={dismiss}
			onCloseComplete={onCloseComplete}
		>
			<Box xcss={styles.header}>
				<Box xcss={styles.close}>
					<CloseButton label={formatMessage(messages.close)} onClick={dismiss} />
				</Box>
				<Stack alignInline="center" space="space.150">
					<ProviderBranding providerIcon={providerIcon} />
					<ModalTitle>
						<Box as="span" xcss={styles.title}>
							{title}
						</Box>
					</ModalTitle>
				</Stack>
			</Box>
			<ModalBody>
				<PreConnectInformation
					providerName={providerName}
					signInProvider={signInProvider}
					onShown={onShown}
				/>
			</ModalBody>
			<ModalFooter>
				<Box xcss={styles.action}>
					<Button
						appearance="primary"
						iconAfter={(props) => <ArrowUpRightIcon {...props} size="small" />}
						onClick={connect}
					>
						{connectLabel}
					</Button>
				</Box>
			</ModalFooter>
		</ModalDialog>
	);
}
