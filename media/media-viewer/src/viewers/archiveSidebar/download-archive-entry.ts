import { type ZipEntry } from 'unzipit';

import { globalMediaEventEmitter } from '@atlaskit/media-client/global-media-event-emitter';
import { downloadUrl } from '@atlaskit/media-common/downloadUrl';

import { rejectAfter } from '../../utils/rejectAfter';

// Downloads one entry of a zip file under the given name.
export const downloadArchiveEntry = async (
	entry: ZipEntry,
	name: string,
	fileId?: string,
): Promise<void> => {
	const blob = await rejectAfter<Blob>(() => entry.blob());

	// Emit media-viewed event when the entry belongs to a known file
	if (fileId) {
		globalMediaEventEmitter.emit('media-viewed', {
			fileId,
			viewingLevel: 'download',
			childFileName: name,
		});
	}

	downloadUrl(URL.createObjectURL(blob), { name });
};
