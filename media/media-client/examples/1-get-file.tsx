import React from 'react';
import { Component, type SyntheticEvent } from 'react';

import type { MediaClientConfig } from '@atlaskit/media-core/auth';

import { FileWrapper } from '../example-helpers/FileWrapper';
import { type FileState, MediaClient } from '../src';
import {
	videoProcessingFailedId,
	imageFileId,
	defaultCollectionName,
	defaultMediaPickerAuthProvider,
} from '../src/test-helpers';
import type { MediaSubscribable } from '../src/utils/mediaSubscribable/types';

export interface ComponentProps {}
export interface ComponentState {
	files: { [id: string]: FileState };
}

const mediaClientConfig: MediaClientConfig = {
	authProvider: defaultMediaPickerAuthProvider(),
};
const mediaClient = new MediaClient(mediaClientConfig);

class Example extends Component<ComponentProps, ComponentState> {
	fileStreams: MediaSubscribable[];

	constructor(props: ComponentProps) {
		super(props);

		this.state = {
			files: {},
		};
		this.fileStreams = [];
	}

	componentDidMount() {
		this.getImageFile();
	}

	getImageFile = () => {
		this.getFile(imageFileId.id, imageFileId.collectionName);
	};

	getProcessingFailedFile = () => {
		this.getFile(videoProcessingFailedId.id, videoProcessingFailedId.collectionName);
	};

	getNonExistingFile = () => {
		this.getFile('fake-file-id', 'fake-collection-name');
	};

	onFileUpdate = (streamId: number) => (state: FileState) => {
		console.log('on update', streamId, state);
		this.setState({
			files: {
				...this.state.files,
				[streamId]: state,
			},
		});
	};

	getFile = (id: string, collectionName?: string) => {
		const stream = mediaClient.file.getFileState(id, { collectionName });

		this.addStream(stream);
	};

	uploadFile = async (event: SyntheticEvent<HTMLInputElement>) => {
		const file = event.currentTarget.files![0];
		const stream = mediaClient.file.upload({
			// @ts-expect-error - TS2322 - Type 'File | undefined' is not assignable to type 'ChunkinatorFile'.
			content: file,
			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			name: file.name,
			collection: defaultCollectionName,
			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			size: file.size,
		});
		this.addStream(stream);
	};

	addStream = (stream: MediaSubscribable) => {
		const streamId = new Date().getTime();

		stream.subscribe({
			next: this.onFileUpdate(streamId),
			complete() {
				console.log('stream complete');
			},
			error(error) {
				console.log('stream error', error);
			},
		});

		this.fileStreams.push(stream);
	};

	renderFiles = () => {
		const { files } = this.state;
		const fileData = Object.keys(files).map((fileId, key) => {
			const file = files[fileId];
			let name, progress;

			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			if (file.status !== 'error') {
				// @ts-expect-error - TS18048 TS2339 - TS18048: 'file' is possibly 'undefined'.; TS2339: Property 'name' does not exist on type 'FileState'.
				name = <div>name: {file.name}</div>;
			}

			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			if (file.status === 'uploading') {
				// @ts-expect-error - TS18048 TS2339 - TS18048: 'file' is possibly 'undefined'.; TS2339: Property 'progress' does not exist on type 'FileState'.
				progress = <div>progress: {file.progress}</div>;
			}

			return (
				// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
				<FileWrapper status={file.status} key={key}>
					{/* @ts-expect-error - TS18048 - 'file' is possibly 'undefined'. */}
					<div>Id: {file.id}</div>
					{/* @ts-expect-error - TS18048 - 'file' is possibly 'undefined'. */}
					<div>Status: {file.status}</div>
					<div>
						{name}
						{progress}
					</div>
				</FileWrapper>
			);
		});

		return <div>{fileData}</div>;
	};

	render() {
		return (
			<div>
				<input type="file" onChange={this.uploadFile} />
				<button onClick={this.getImageFile}>Get processed file</button>
				<button onClick={this.getProcessingFailedFile}>Get processing failed file</button>
				<button onClick={this.getNonExistingFile}>Get non existing file</button>
				<div>
					<h1>Files</h1>
					{this.renderFiles()}
				</div>
			</div>
		);
	}
}

export default (): React.JSX.Element => (
	<div>
		<Example />
	</div>
);
