import { type SyntheticEvent, useState } from 'react';

import { getMediaClient } from '@atlaskit/media-client-react/get-media-client';
import type { FileIdentifier } from '@atlaskit/media-client/identifier';
import type { MediaClientConfig } from '@atlaskit/media-core/auth';

export const useSvgUploader = (
	config: MediaClientConfig,
	collectionName?: string,
): {
	status: string;
	identifier: FileIdentifier | undefined;
	uploadFn: (event: SyntheticEvent<HTMLInputElement>) => Promise<void>;
} => {
	const mediaClient = getMediaClient(config);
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
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			name: file.name,
			collection: collectionName,
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			size: file.size,
		};

		// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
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
