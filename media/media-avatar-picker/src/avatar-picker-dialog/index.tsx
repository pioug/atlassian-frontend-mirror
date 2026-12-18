/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { type FormEvent, Fragment, createRef } from 'react';
import { PureComponent } from 'react';

import { jsx, css } from '@compiled/react';
import {
	FormattedMessage,
	IntlProvider,
	injectIntl,
	type MessageDescriptor,
	type WrappedComponentProps,
} from 'react-intl';

import ButtonGroup from '@atlaskit/button/button-group';
import LoadingButton from '@atlaskit/button/loading-button';
import Button from '@atlaskit/button/standard-button';
import { cssMap } from '@atlaskit/css';
import Field from '@atlaskit/form/field';
import { HelperMessage } from '@atlaskit/form/helper-message';
import { dataURItoFile } from '@atlaskit/media-ui/dataURItoFile';
import { fileToDataURI } from '@atlaskit/media-ui/fileToDataURI';
import { messages } from '@atlaskit/media-ui/messages';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';

import { type Avatar } from '../avatar-list';
import ImageNavigator, { type CropProperties } from '../image-navigator';
import { type LoadParameters } from '../image-navigator/index';
import { PredefinedAvatarList } from '../predefined-avatar-list';
import { PredefinedAvatarView } from '../predefined-avatar-view';
import { DEFAULT_VISIBLE_PREDEFINED_AVATARS } from './layout-const';
import { AVATAR_DIALOG_WIDTH, CONTAINER_INNER_SIZE } from './layout-const';
import { SRLiveTitle } from './SRLiveTitle';
import { SubmitErrorDialog } from './SubmitErrorDialog';
import { type AvatarPickerDialogProps, type AvatarPickerDialogState, Mode } from './types';

export const MAX_SIZE_MB = 10;

export const ERROR: {
	URL: MessageDescriptor;
	FORMAT: MessageDescriptor;
	SIZE: MessageDescriptor;
} = {
	URL: messages.image_url_invalid_error,
	FORMAT: messages.image_format_invalid_error,
	SIZE: messages.image_size_too_large_error,
};

export const ACCEPT: string[] = ['image/gif', 'image/jpeg', 'image/png'];

export const fixedCrop = {
	x: 0,
	y: 0,
	size: CONTAINER_INNER_SIZE,
} as CropProperties;

export type AvatarPickerDialogWithIntlProps = AvatarPickerDialogProps &
	Partial<WrappedComponentProps>;

// Preferred dialog height (470px); grows beyond this so the submit error flag cannot push the footer outside the modal.
const AVATAR_DIALOG_HEIGHT = 470;

const dialogContentStyles = cssMap({
	root: {
		minHeight: `${AVATAR_DIALOG_HEIGHT}px`,
	},
});

const formStyles = css({
	margin: 0,
	display: 'flex',
	flexDirection: 'column',
	flexGrow: 1,
});

const avatarPickerViewWrapperStyles = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'flex-start',
	textAlign: 'center',
	minHeight: '339px',
});

const altTextFieldStyles = cssMap({
	root: {
		paddingTop: token('space.100'),
		textAlign: 'left',
	},
});

const croppingWrapperStyles = cssMap({
	root: {
		display: 'inline-block',
		userSelect: 'none',
	},
});

const predefinedAvatarWrapperStyles = cssMap({
	root: {
		display: 'inline-block',
		userSelect: 'none',
	},
});

export class AvatarPickerDialog extends PureComponent<
	AvatarPickerDialogWithIntlProps,
	AvatarPickerDialogState
> {
	static defaultProps: {
		avatars: never[];
	} = {
		avatars: [],
	};

	moreRef: React.RefObject<HTMLButtonElement> = createRef<HTMLButtonElement>();
	goBackRef: React.RefObject<HTMLButtonElement> = createRef<HTMLButtonElement>();

	state: AvatarPickerDialogState = {
		mode: Mode.Cropping,
		selectedAvatar: this.props.defaultSelectedAvatar,
		selectedImageSource: this.props.errorMessage ? undefined : this.props.imageSource,
		selectedImage: undefined,
		errorMessage: this.props.errorMessage,
		isSubmitted: false,
		altText: this.initialiseAltText(),
		prevAltText: '',
	};

	setSelectedImageState = async (selectedImage: File): Promise<void> => {
		// this is the main method to update the image state,
		// it is bubbled from the ImageCropper component through ImageNavigator when the image is loaded
		try {
			this.setState({ selectedImage });
			const dataURI = await fileToDataURI(selectedImage);
			this.setState({ selectedImageSource: dataURI });
		} catch (e) {}
	};

	setSelectedAvatarState = (avatar: Avatar): void => {
		const { requireAltText } = this.props;

		if (requireAltText) {
			this.setState({
				selectedAvatar: avatar,
				altText: avatar.name ?? '',
				isSubmitted: false,
			});
		} else {
			this.setState({
				selectedAvatar: avatar,
				isSubmitted: false,
			});
		}
	};

	onImageNavigatorLoad = (loadParams: LoadParameters): void => {
		this.exportCroppedImage = loadParams.export;
	};

	/**
	 * Initialised with no-op function.  Is assigned cropped image exporting
	 * function when internal ImageCropper mounts via this.onImageNavigatorLoad
	 */
	exportCroppedImage = (_outputSize?: number) => '';

	onSave = (event: React.FormEvent<HTMLFormElement>): void => {
		event.preventDefault();
		const {
			onImagePicked,
			onImagePickedDataURI,
			onAvatarPicked,
			outputSize,
			imageSource,
			requireAltText,
		} = this.props;
		const { selectedImage, selectedAvatar, altText } = this.state;

		if (!(imageSource || selectedImage || selectedAvatar)) {
			this.setState({ isSubmitted: true });
			return;
		}

		if (selectedImage) {
			const exportedCroppedImageURI = this.exportCroppedImage(outputSize);
			if (requireAltText) {
				onImagePicked?.(dataURItoFile(exportedCroppedImageURI), fixedCrop, altText);
				onImagePickedDataURI?.(exportedCroppedImageURI, altText);
			} else {
				onImagePicked?.(dataURItoFile(exportedCroppedImageURI), fixedCrop);
				onImagePickedDataURI?.(exportedCroppedImageURI);
			}
		} else if (selectedAvatar) {
			requireAltText ? onAvatarPicked(selectedAvatar, altText) : onAvatarPicked(selectedAvatar);
		} else {
			this.setState({ isSubmitted: true });
		}
	};

	onShowMore = (): void => {
		this.setState({
			mode: Mode.PredefinedAvatars,
			isSubmitted: false,
		});
		requestAnimationFrame(() => {
			this.goBackRef.current?.focus();
		});
	};

	onGoBack = (): void => {
		this.clearErrorState();
		requestAnimationFrame(() => {
			this.moreRef.current?.focus();
		});
	};

	onRemoveImage = (): void => {
		const { requireAltText } = this.props;
		const { prevAltText } = this.state;

		this.setState({
			selectedImageSource: undefined,
			selectedImage: undefined,
			mode: Mode.Cropping,
			altText: requireAltText ? prevAltText : '',
		});

		this.clearPrevAltText();
	};

	clearErrorState = (): void => {
		this.setState({
			mode: Mode.Cropping,
			errorMessage: undefined,
			isSubmitted: false,
		});
	};

	setErrorState = (errorMessage: string): void => {
		this.setState({
			mode: Mode.Cropping,
			errorMessage,
		});
	};

	onImageUploaded = (): void => {
		const { requireAltText } = this.props;
		const { altText } = this.state;

		if (requireAltText) {
			this.updatePrevAltText(altText);
		}
		this.clearAltText();
		this.clearErrorState();
	};

	onImageError = (errorMessage: string): void => {
		this.setErrorState(errorMessage);
	};

	render(): JSX.Element {
		const content = (
			<ModalDialog
				width={`${AVATAR_DIALOG_WIDTH}px`}
				shouldScrollInViewport
				onClose={this.props.onCancel}
			>
				<Stack xcss={dialogContentStyles.root} testId="avatar-picker-dialog-content">
					{this.props.avatars.length > 0 && <SRLiveTitle mode={this.state.mode} />}

					<ModalHeader
						testId="modal-header"
						hasCloseButton
						closeButtonLabel={this.props.closeButtonLabel}
					>
						<ModalTitle>
							{this.props.title || <FormattedMessage {...messages.upload_an_avatar} />}
						</ModalTitle>
					</ModalHeader>

					{this.state.isSubmitted && (
						<SubmitErrorDialog hasDefaultAvatars={this.props.avatars.length > 0} />
					)}

					<form
						// eslint-disable-next-line @atlassian/i18n/no-literal-string-in-jsx
						aria-label="form"
						// Top layer: this modal renders in place, so this form can be inside a host `<form>`.
						// The browser stops a nested form's `submit` event at the outer form: it does not
						// bubble further. React listens at the root, so `onSubmit` never runs, nothing
						// cancels the submit, and the browser reloads the page.
						// The capture phase runs from the root down, so `onSubmitCapture` still runs.
						onSubmit={fg('platform-dst-top-layer') ? undefined : this.onSave}
						onSubmitCapture={fg('platform-dst-top-layer') ? this.onSave : undefined}
						css={formStyles}
					>
						<ModalBody>
							<div css={avatarPickerViewWrapperStyles}>{this.renderBody()}</div>
						</ModalBody>
						{this.footerContent()}
					</form>
				</Stack>
			</ModalDialog>
		);

		return this.props.intl ? content : <IntlProvider locale="en">{content}</IntlProvider>;
	}

	footerContent = (): JSX.Element => {
		const { primaryButtonText, onCancel, isLoading } = this.props;
		return (
			<ModalFooter testId="avatar-picker-dialog-footer">
				<ButtonGroup>
					<Button appearance="default" onClick={onCancel}>
						<FormattedMessage {...messages.cancel} />
					</Button>
					<LoadingButton appearance="primary" isLoading={isLoading} type="submit">
						{primaryButtonText || <FormattedMessage {...messages.save} />}
					</LoadingButton>
				</ButtonGroup>
			</ModalFooter>
		);
	};

	getPredefinedAvatars(): Avatar[] {
		const { avatars } = this.props;
		const { selectedAvatar } = this.state;
		const avatarsSubset = avatars.slice(0, DEFAULT_VISIBLE_PREDEFINED_AVATARS);
		if (selectedAvatar && avatars.indexOf(selectedAvatar) >= DEFAULT_VISIBLE_PREDEFINED_AVATARS) {
			avatarsSubset[avatarsSubset.length - 1] = selectedAvatar;
		}
		return avatarsSubset;
	}

	renderPredefinedAvatarList(): JSX.Element | null {
		const { isLoading, selectAvatarLabel, showMoreAvatarsButtonLabel } = this.props;
		const { selectedAvatar, selectedImage, selectedImageSource } = this.state;
		const avatars = this.getPredefinedAvatars();

		if (isLoading || selectedImage || selectedImageSource || avatars.length === 0) {
			return null;
		}

		return (
			<PredefinedAvatarList
				selectedAvatar={selectedAvatar}
				avatars={avatars}
				onAvatarSelected={this.setSelectedAvatarState}
				onShowMore={this.onShowMore}
				selectAvatarLabel={selectAvatarLabel}
				showMoreAvatarsButtonLabel={showMoreAvatarsButtonLabel}
				ref={this.moreRef}
			/>
		);
	}

	initialiseAltText(): string {
		const { requireAltText, errorMessage, imageSource, defaultSelectedAvatar } = this.props;

		if (requireAltText) {
			if (!errorMessage && imageSource) {
				// there is a default image
				return this.props.imageSourceAltText ?? '';
			} else {
				// if there is a default avatar, return its name (if defined)
				return defaultSelectedAvatar?.name ?? '';
			}
		} else {
			return '';
		}
	}

	updateAltText(altText: string): void {
		this.setState({ altText });
	}

	clearAltText(): void {
		this.updateAltText('');
	}

	updatePrevAltText(prevAltText: string): void {
		this.setState({ prevAltText });
	}

	clearPrevAltText(): void {
		this.updatePrevAltText('');
	}

	renderAltTextField(): JSX.Element {
		const { altText } = this.state;

		return (
			<Box xcss={altTextFieldStyles.root}>
				<Field name="altText" isRequired label={<FormattedMessage {...messages.alt_text} />}>
					{({ fieldProps }) => (
						<Fragment>
							<Textfield
								{...fieldProps}
								onChange={(event: FormEvent<HTMLInputElement>) =>
									this.updateAltText(event.currentTarget.value)
								}
								value={altText || ''}
							/>
							<HelperMessage>
								<FormattedMessage {...messages.alt_text_description} />
							</HelperMessage>
						</Fragment>
					)}
				</Field>
			</Box>
		);
	}

	renderBody(): JSX.Element {
		const { avatars, isLoading, predefinedAvatarsText, requireAltText, maxImageSize } = this.props;
		const { mode, selectedImageSource, selectedAvatar, errorMessage } = this.state;

		switch (mode) {
			case Mode.Cropping:
				return (
					<Box>
						<Box xcss={croppingWrapperStyles.root}>
							<ImageNavigator
								imageSource={selectedImageSource}
								errorMessage={errorMessage}
								onImageLoaded={this.setSelectedImageState}
								onLoad={this.onImageNavigatorLoad}
								onRemoveImage={this.onRemoveImage}
								onImageUploaded={this.onImageUploaded}
								onImageError={this.onImageError}
								isLoading={isLoading}
								maxImageSize={maxImageSize}
							/>
							{this.renderPredefinedAvatarList()}
						</Box>
						{requireAltText && this.renderAltTextField()}
					</Box>
				);
			case Mode.PredefinedAvatars:
				return (
					<Box xcss={predefinedAvatarWrapperStyles.root}>
						<PredefinedAvatarView
							avatars={avatars}
							onAvatarSelected={this.setSelectedAvatarState}
							onGoBack={this.onGoBack}
							selectedAvatar={selectedAvatar}
							predefinedAvatarsText={predefinedAvatarsText}
							ref={this.goBackRef}
						/>
						{requireAltText && this.renderAltTextField()}
					</Box>
				);
		}
	}
}

export default injectIntl(
	AvatarPickerDialog as React.ComponentType<
		AvatarPickerDialogWithIntlProps & WrappedComponentProps
	>,
	{
		enforceContext: false,
	},
) as React.FC<AvatarPickerDialogProps>;
