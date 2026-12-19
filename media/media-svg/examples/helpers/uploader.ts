import { type SyntheticEvent, useState } from 'react';

import { useMediaClient } from '@atlaskit/media-client-react/use-media-client';
import type { FileIdentifier } from '@atlaskit/media-client/identifier';

export const useSvgUploader = (
	collectionName?: string,
): {
	status: string;
	identifier: FileIdentifier | undefined;
	uploadFn: (event: SyntheticEvent<HTMLInputElement>) => Promise<void>;
} => {
	const mediaClient = useMediaClient();
	const [identifier, setIdentifier] = useState<FileIdentifier>();
	const [status, setStatus] = useState<string>('');

	const uploadFn = async (event: SyntheticEvent<HTMLInputElement>): Promise<void> => {
		if (!event.currentTarget.files || !event.currentTarget.files.length) {
			return;
		}
		setStatus('Uploading');

		const file = event.currentTarget.files[0];
		const uplodableFile = {
			content: file,
			// @ts-expect-error - TS18048 - The upload example selects a file from the input before building the upload object.
			name: file.name,
			collection: collectionName,
			// @ts-expect-error - TS18048 - The upload example uses the selected file size.
			size: file.size,
		};

		// @ts-expect-error - TS2345 - The example passes the selected file and collection to the media upload helper.
		mediaClient.file.upload(uplodableFile).subscribe({
			next: ({ status, id }) => {
				if (status === 'error') {
					setStatus('Error while uploading');
					return;
				}
				setStatus(status);
				setIdentifier({
					id,
					mediaItemType: 'file' as const,
					collectionName,
				});
			},
			error: () => {
				setStatus('Error while uploading');
			},
		});
	};

	return { status, identifier, uploadFn };
};
