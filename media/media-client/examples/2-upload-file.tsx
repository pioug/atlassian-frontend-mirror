import React from 'react';
import { Component, type SyntheticEvent } from 'react';

import type {
	MediaSubscribable,
	MediaSubscription,
} from '@atlaskit/media-client/media-subscribable/types';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';

import { FileWrapper } from '../example-helpers/FileWrapper';
import { type FileState, MediaClient, UploadController } from '../src';
import { defaultCollectionName, defaultMediaPickerAuthProvider } from '../src/test-helpers';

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
	uploadController?: UploadController;
	subscription?: MediaSubscription;

	constructor(props: ComponentProps) {
		super(props);

		this.state = {
			files: {},
		};
		this.fileStreams = [];
	}

	onFileUpdate = (streamId: number) => (state: FileState) => {
		console.log('on update', streamId, state);
		this.setState({
			files: {
				...this.state.files,
				[streamId]: state,
			},
		});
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
			size: file.size,
		};
		const uploadController = new UploadController();
		// @ts-expect-error - TS2345 - Argument of type '{ content: File | undefined; name: string; collection: string; size: number; }' is not assignable to parameter of type 'UploadableFile'.
		const stream = mediaClient.file.upload(uplodableFile, uploadController);

		this.uploadController = uploadController;
		this.addStream(stream);
	};

	addStream = (stream: MediaSubscribable) => {
		const streamId = new Date().getTime();

		const subscription = stream.subscribe({
			next: this.onFileUpdate(streamId),
			complete() {
				console.log('stream complete');
			},
			error: (error) => {
				console.log('stream error', error);
				if (error === 'canceled') {
					const stream: FileState = {
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: this.state.files[streamId].id,
						status: 'error',
						message: 'upload canceled',
					};

					this.onFileUpdate(streamId)(stream);
				}
			},
		});

		this.subscription = subscription;

		this.fileStreams.push(stream);
	};

	renderFiles = () => {
		const { files } = this.state;
		const fileData = Object.keys(files).map((fileId, key) => {
			const file = files[fileId];
			let name, progress, message;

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

			// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
			if (file.status === 'error') {
				// @ts-expect-error - TS18048 TS2339 - TS18048: 'file' is possibly 'undefined'.; TS2339: Property 'message' does not exist on type 'FileState'.
				message = <div>message: {file.message}</div>;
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
						{message}
					</div>
				</FileWrapper>
			);
		});

		return <div>{fileData}</div>;
	};

	cancelUpload = () => {
		if (this.uploadController) {
			this.uploadController.abort();
		}
	};

	unsubscribe = () => {
		if (this.subscription) {
			this.subscription.unsubscribe();
		}
	};

	render() {
		return (
			<>
				<input type="file" onChange={this.uploadFile} />
				<button onClick={this.unsubscribe}>Unsubscribe</button>
				<button onClick={this.cancelUpload}>Cancel upload</button>
				<div>
					<h1>Files</h1>
					{this.renderFiles()}
				</div>
			</>
		);
	}
}

export default (): React.JSX.Element => (
	<div>
		<Example />
	</div>
);
