import React from 'react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import {
	type UploadsStartEventPayload,
	type UploadPreviewUpdateEventPayload,
	type UploadErrorEventPayload,
} from '../src/types';
import { PreviewsTitle } from './PreviewsTitle';
import { PreviewsWrapper } from './PreviewsWrapper';
import { type PreviewData } from './types';
import { UploadPreview } from './upload-preview';
import { UploadPreviewsFlexRow } from './UploadPreviewsFlexRow';

export interface PreviewsDataState {
	previewsData: PreviewData[];
}

interface BrowserPickerCallbacks {
	onUploadsStart: (event: UploadsStartEventPayload) => void;
	onPreviewUpdate: (event: UploadPreviewUpdateEventPayload) => void;
	onError: (data: UploadErrorEventPayload) => void;
}

export interface PreviewsDataProps {
	children: (callbacks: BrowserPickerCallbacks) => React.ReactNode;
}

export class UploadPreviews extends React.Component<PreviewsDataProps, PreviewsDataState> {
	state: PreviewsDataState = {
		previewsData: [],
	};

	onUploadsStart = (event: UploadsStartEventPayload): void => {
		const { files } = event;
		const newPreviewData: PreviewData[] = files.map((file) => {
			const { id } = file;
			return { fileId: id };
		});

		if (fg('platform_media_picker_upload_batching')) {
			this.setState((prevState) => ({
				previewsData: [...prevState.previewsData, ...newPreviewData],
			}));
			return;
		}

		const { previewsData } = this.state;
		this.setState({
			previewsData: [...previewsData, ...newPreviewData],
		});
	};

	onPreviewUpdate = (data: UploadPreviewUpdateEventPayload): void => {
		if (fg('platform_media_picker_upload_batching')) {
			this.setState((prevState) => {
				const { previewsData } = prevState;
				if (previewsData.length === 0) {
					return prevState;
				}
				const updatedPreviews = [...previewsData];
				// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
				updatedPreviews[updatedPreviews.length - 1] = {
					...updatedPreviews[updatedPreviews.length - 1],
					preview: data.preview,
				};
				return { previewsData: updatedPreviews };
			});
			return;
		}

		const { previewsData } = this.state;
		const currentItem = previewsData[previewsData.length - 1];
		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		currentItem.preview = data.preview;
		this.setState({
			previewsData: [...previewsData],
		});
	};

	onError = (data: UploadErrorEventPayload): void => {
		console.log('upload error:', data);
	};

	render(): React.JSX.Element {
		const { previewsData } = this.state;

		return (
			<PreviewsWrapper>
				<PreviewsTitle>Upload previews</PreviewsTitle>
				<div>
					{this.props.children({
						onUploadsStart: this.onUploadsStart,
						onError: this.onError,
						onPreviewUpdate: this.onPreviewUpdate,
					})}
				</div>
				<UploadPreviewsFlexRow>
					{previewsData.map((previewsData, index) => (
						<UploadPreview
							key={`${index}`}
							fileId={previewsData.fileId}
							preview={previewsData.preview}
						/>
					))}
				</UploadPreviewsFlexRow>
			</PreviewsWrapper>
		);
	}
}
