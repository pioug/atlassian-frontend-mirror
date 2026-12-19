import React, { type SyntheticEvent, useState } from 'react';

import { defaultCollectionName } from '@atlaskit/media-test-helpers/collectionNames';
import { mediaPickerAuthProvider } from '@atlaskit/media-test-helpers/mediaPickerAuthProvider';

import { MediaClientProvider } from '../src/MediaClientProvider';
import { useFileState } from '../src/useFileState';
import { useMediaClient } from '../src/useMediaClient';

const mediaClientConfig = {
	authProvider: mediaPickerAuthProvider(),
};

function App(): React.JSX.Element {
	return (
		<MediaClientProvider clientConfig={mediaClientConfig}>
			<MyApp />
		</MediaClientProvider>
	);
}

function MyApp() {
	const [fileId, setFileId] = useState<string>('');
	const mediaClient = useMediaClient();
	const { fileState } = useFileState(fileId, {
		collectionName: defaultCollectionName,
		skipRemote: !fileId,
	});

	const uploadFile = (event: SyntheticEvent<HTMLInputElement>) => {
		const file = event.currentTarget.files![0];

		mediaClient.file
			.upload({
				// @ts-expect-error - TS2322 - Type 'File | undefined' is not assignable to type 'ChunkinatorFile'.
				content: file,
				// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
				name: file.name,
				collection: defaultCollectionName,
				// @ts-expect-error - TS18048 - 'file' is possibly 'undefined'.
				size: file.size,
			})
			.subscribe((stream) => {
				setFileId(stream.id);
			});
	};
	return (
		<div>
			<input type="file" onChange={uploadFile} />
			<h1>File</h1>
			<div>id: {fileState?.id}</div>
			<div>Status: {fileState?.status}</div>
		</div>
	);
}

export default App;
