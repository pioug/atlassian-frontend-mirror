/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React from 'react';
import { Component, type SyntheticEvent } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { jsx } from '@emotion/react';

import Button from '@atlaskit/button/default/button';
import Card from '@atlaskit/media-card/cardLoader';
import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import { MediaClient } from '@atlaskit/media-client/media-client';
import type { MediaSubscribable } from '@atlaskit/media-client/media-subscribable/types';
import { UploadController } from '@atlaskit/media-client/upload-controller';
import { defaultCollectionName } from '@atlaskit/media-test-helpers/collectionNames';
import {
	genericFileId,
	audioFileId,
	audioNoCoverFileId,
	videoFileId,
	videoProcessingFailedId,
	docFileId,
	largePdfFileId,
	archiveFileId,
	unknownFileId,
	errorFileId,
	gifFileId,
	noMetadataFileId,
	emptyImageFileId,
} from '@atlaskit/media-test-helpers/exampleMediaItems';
import {
	InsetViewerToggle,
	withInsetViewerExtensions,
	type WithInsetViewerExtensionsProps,
} from '@atlaskit/media-test-helpers/insetViewerToggle';
import { createUploadMediaClientConfig } from '@atlaskit/media-test-helpers/mediaClientProvider';

import { MainWrapper } from '../example-helpers';
import { cardWrapperStyles, cardFlowHeaderStyles } from '../example-helpers/styles';

const mediaClientConfig = createUploadMediaClientConfig();
const mediaClient = new MediaClient(mediaClientConfig);

export interface ComponentProps {}

type fileId = {
	id: string;
	name?: string;
};
export interface ComponentState {
	fileIds: fileId[];
}

const fileIds = [
	{ id: genericFileId.id, name: 'Generic file' },
	{ id: audioFileId.id, name: 'Audio file' },
	{ id: audioNoCoverFileId.id, name: 'Audio no cover file' },
	{ id: videoFileId.id, name: 'Video file' },
	{ id: gifFileId.id, name: 'Gif file' },
	{ id: videoProcessingFailedId.id, name: 'Video processing failed' },
	{ id: errorFileId.id, name: 'Error file' },
	{ id: docFileId.id, name: 'Doc file' },
	{ id: largePdfFileId.id, name: 'Large pdf file' },
	{ id: archiveFileId.id, name: 'Archive file' },
	{ id: unknownFileId.id, name: 'Unknown file' },
	{ id: noMetadataFileId.id, name: 'No metadata file' },
	{ id: emptyImageFileId.id, name: 'Empty image file' },
];

class ExampleBase extends Component<
	ComponentProps & WithInsetViewerExtensionsProps,
	ComponentState
> {
	uploadController?: UploadController;
	state: ComponentState = {
		fileIds,
	};

	renderCards() {
		const { fileIds } = this.state;
		const cards = fileIds.map(({ id, name }) => {
			const identifier: FileIdentifier = {
				id,
				mediaItemType: 'file',
				collectionName: defaultCollectionName,
			};
			return (
				// eslint-disable-next-line @atlaskit/design-system/consistent-css-prop-usage, @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766
				<div css={cardWrapperStyles} key={id}>
					<div>
						<h3>{name}</h3>
						<Card
							mediaViewerExtensions={this.props.insetViewerExtensions}
							mediaClientConfig={mediaClientConfig}
							identifier={identifier}
							shouldEnableDownloadButton
							shouldOpenMediaViewer
						/>
					</div>
				</div>
			);
		});

		return <div>{cards}</div>;
	}

	cancelUpload = () => {
		if (this.uploadController) {
			this.uploadController.abort();
		}
	};

	uploadFile = async (event: SyntheticEvent<HTMLInputElement>) => {
		if (!event.currentTarget.files || !event.currentTarget.files.length) {
			return;
		}

		const file = event.currentTarget.files[0];
		const uplodableFile = {
			content: file,
			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			name: file.name,
			collection: defaultCollectionName,
			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			mimeType: file.type,
			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			size: file.size,
		};
		const uploadController = new UploadController();
		// @ts-expect-error - TS2345 - Argument of type '{ content: File | undefined; name: string; collection: string; mimeType: string; size: number; }' is not assignable to parameter of type 'UploadableFile'.
		const stream = mediaClient.file.upload(uplodableFile, uploadController);

		this.uploadController = uploadController;
		this.addStream(stream);
	};

	addStream = (stream: MediaSubscribable) => {
		let isIdSaved = false;

		const subscription = stream.subscribe({
			next: (state) => {
				const { fileIds } = this.state;

				if (!isIdSaved && state.status === 'uploading') {
					isIdSaved = true;
					this.setState({
						fileIds: [{ id: state.id }, ...fileIds],
					});
				}

				if (state.status === 'processing') {
					// here we have the public id, AKA upload is finished
					console.log('public id', state.id);
					subscription.unsubscribe();
				}
			},
			complete() {
				console.log('stream complete');
			},
			error(error) {
				console.log('stream error', error);
			},
		});
	};

	render() {
		return (
			<React.Fragment>
				{/* eslint-disable-next-line @atlaskit/design-system/consistent-css-prop-usage, @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766 */}
				<div css={cardFlowHeaderStyles}>
					Upload file <input type="file" onChange={this.uploadFile} />
					<Button appearance="primary" onClick={this.cancelUpload}>
						Cancel upload
					</Button>
				</div>
				{this.renderCards()}
			</React.Fragment>
		);
	}
}

const Example = withInsetViewerExtensions(ExampleBase);

export default (): React.JSX.Element => (
	<MainWrapper controls={<InsetViewerToggle />}>
		<Example />
	</MainWrapper>
);

// We export the example without FFs dropdown for SSR test:
// packages/media/media-card/src/__tests__/unit/server-side-hydrate.tsx
export const SSR = (): React.JSX.Element => <Example />;
