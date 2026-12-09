/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { ComponentType, FC } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { jsx, css, type SerializedStyles } from '@emotion/react';
import type { WithIntlProps, WrappedComponentProps } from 'react-intl';
import { FormattedMessage, injectIntl } from 'react-intl';

import { helpDialogMessages as messages } from '@atlaskit/editor-common/messages/help-dialog';
import ToolbarButton from '@atlaskit/editor-common/ui-menu/ToolbarButton';
import Heading from '@atlaskit/heading/heading';
import CrossIcon from '@atlaskit/icon/core/cross';
import { CloseButton } from '@atlaskit/modal-dialog/close-button';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import type { OnCloseHandler } from '@atlaskit/modal-dialog/types';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

import { header, toolbarButton } from './styles';

const toolbarFocusStyles: SerializedStyles = css({
	// In Firefox/Safari, when user clicks (as suppose to press Enter) on the help quick insert item, focus ring may not be present
	// Hence we manually force it
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
	'button:focus:not(:focus-visible)': {
		outline: `${token('border.width.focused')} solid ${token('color.border.focused')}`,
		outlineOffset: token('space.025'),
	},
});

interface ModalHeaderProps extends WrappedComponentProps {
	onClose: OnCloseHandler | undefined;
}

const ModalHeader: FC<WithIntlProps<ModalHeaderProps>> & {
	WrappedComponent: ComponentType<ModalHeaderProps>;
} = injectIntl(({ intl: { formatMessage }, onClose }: ModalHeaderProps) => {
	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/consistent-css-prop-usage -- Ignored via go/DSP-18766
		<div css={header}>
			<ModalTitle>
				<Heading size="large" as="span">
					<FormattedMessage
						// Ignored via go/ees005
						// eslint-disable-next-line react/jsx-props-no-spreading
						{...messages.editorHelp}
					/>
				</Heading>
			</ModalTitle>
			{onClose ? (
				<div css={toolbarFocusStyles}>
					<Tooltip content={formatMessage(messages.closeHelpDialog)} position="top">
						<CloseButton onClick={onClose} label={formatMessage(messages.closeHelpDialog)} />
					</Tooltip>
				</div>
			) : (
				<div>
					<ToolbarButton
						onClick={onClose}
						title={formatMessage(messages.closeHelpDialog)}
						spacing="compact"
						iconBefore={
							<CrossIcon
								label={formatMessage(messages.closeHelpDialog)}
								color="currentColor"
								spacing="spacious"
							/>
						}
						// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/design-system/no-unsafe-style-overrides -- Ignored via go/DSP-18766
						css={toolbarButton}
					/>
				</div>
			)}
		</div>
	);
});

export default ModalHeader;
