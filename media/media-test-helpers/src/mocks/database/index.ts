import { Database } from 'kakapo';
// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v4 as uuidV4 } from 'uuid';

import { RECENTS_COLLECTION } from '@atlaskit/media-client/constants';
import type { ClientBasedAuth } from '@atlaskit/media-core/auth';

import { defaultCollectionName } from '../../collectionNames';
import { defaultBaseUrl } from '../../mediaClientProvider';
import { type MockCollections } from '../media-mock';
import { type Chunk, createChunk } from './chunk';
import { createCollection, type MediaCollection } from './collection';
import { type CollectionItem, createCollectionItem } from './collection-item';
import { createUpload, type Upload } from './upload';

export { createCollection } from './collection';
export {
	createCollectionItem,
	createEmptyCollectionItem,
	isMediaItemDetails,
} from './collection-item';
export type { CollectionItem, CreateCollectionItemOptions } from './collection-item';

export const tenantAuth: ClientBasedAuth = {
	// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
	clientId: uuidV4(),
	token: 'some-tenant-token',
	baseUrl: defaultBaseUrl,
};

export const userAuth: ClientBasedAuth = {
	// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
	clientId: uuidV4(),
	token: 'some-user-token',
	baseUrl: defaultBaseUrl,
};

export const userAuthProvider = (): Promise<ClientBasedAuth> => Promise.resolve(userAuth);
export const tenantAuthProvider = (): Promise<ClientBasedAuth> => Promise.resolve(tenantAuth);

export type MediaDatabaseSchema = {
	collection: MediaCollection;
	collectionItem: CollectionItem;
	upload: Upload;
	chunk: Chunk;
};

export function createDatabase(collections: MockCollections = {}): Database<MediaDatabaseSchema> {
	const database = new Database<MediaDatabaseSchema>();

	database.register('collectionItem', createCollectionItem);
	database.register('collection', createCollection);
	database.register('upload', createUpload);
	database.register('chunk', createChunk);

	if (Object.keys(collections).length > 0) {
		Object.keys(collections).forEach((collectionName) => {
			database.push('collection', {
				name: collectionName,
				createdAt: Date.now(),
			});
			// @ts-expect-error - TS2532 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
			collections[collectionName].forEach(
				({ id, name, blob, mediaType, mimeType, processingStatus }) =>
					database.push(
						'collectionItem',
						createCollectionItem({
							id,
							collectionName,
							blob,
							// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
							occurrenceKey: uuidV4(),
							mediaType,
							mimeType,
							name,
							processingStatus,
						}),
					),
			);
		});
	} else {
		database.push('collection', {
			name: RECENTS_COLLECTION,
			createdAt: Date.now(),
		});
		database.push('collection', {
			name: defaultCollectionName,
			createdAt: Date.now(),
		});
	}

	return database;
}
