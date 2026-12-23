/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type { ComponentProps } from 'react';

import { css, jsx } from '@compiled/react';
import { FormattedMessage } from 'react-intl';

import AkButton from '@atlaskit/button/default/button';
import { Box } from '@atlaskit/primitives/compiled/box';
import Spinner from '@atlaskit/spinner/spinner';

import { messages } from '../i18n';

const buttonSpinner = css({
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-space
	marginRight: '10px',
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-space
	marginLeft: '10px',
});

export interface Props {
	appearance: ComponentProps<typeof AkButton>['appearance'];
	ariaDescribedBy?: string;
	ariaLabelledBy?: string;
	error: boolean;
	label: string;
	loading: boolean;
	onSubmit: () => void;
}

export const retryUploadButtonTestId = 'retry-upload-button';
export const uploadEmojiButtonTestId = 'upload-emoji-button';

const LoadingSpinner = () => {
	return (
		<span css={buttonSpinner}>
			<Spinner />
		</span>
	);
};

const RetryButton = (props: Props) => {
	const { onSubmit, ariaLabelledBy, ariaDescribedBy } = props;

	return (
		<FormattedMessage {...messages.retryLabel}>
			{(retryLabel) => (
				<Box paddingInlineEnd="space.050">
					<AkButton
						appearance="warning"
						onClick={onSubmit}
						testId={retryUploadButtonTestId}
						aria-describedby={ariaDescribedBy}
						aria-labelledby={ariaLabelledBy}
						autoFocus
					>
						{retryLabel}
					</AkButton>
				</Box>
			)}
		</FormattedMessage>
	);
};

const UploadButton = (props: Props) => {
	const { appearance, onSubmit, label, ariaLabelledBy, ariaDescribedBy } = props;

	return (
		<Box paddingInlineEnd="space.050">
			<AkButton
				appearance={appearance}
				onClick={onSubmit}
				testId={uploadEmojiButtonTestId}
				aria-describedby={ariaDescribedBy}
				aria-labelledby={ariaLabelledBy}
				autoFocus
			>
				{label}
			</AkButton>
		</Box>
	);
};

const RetryableButton = (props: Props): JSX.Element => {
	const { loading, error } = props;

	if (loading) {
		return <LoadingSpinner />;
	}

	if (error) {
		return <RetryButton {...props} />;
	}

	return <UploadButton {...props} />;
};

export default RetryableButton;
