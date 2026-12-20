import fetchMock from 'fetch-mock/cjs/client';
// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v4 as uuid } from 'uuid';

import { isMimeTypeSupportedByServer } from '@atlaskit/media-common/isMimeTypeSupportedByServer';
import {
	expectFunctionToHaveBeenCalledWith,
	asMock,
	asMockFunction,
	asMockFunctionResolvedValue,
} from '@atlaskit/media-common/jestHelpers';
import { sleep } from '@atlaskit/media-common/nextTick';
import { timeoutPromise } from '@atlaskit/media-common/timeoutPromise';
import type { AuthProvider } from '@atlaskit/media-core/auth';
import { authToOwner } from '@atlaskit/media-core/auth-to-owner';
import { createMediaStore } from '@atlaskit/media-state/create-media-store';
import { mediaStore as fileStateStore } from '@atlaskit/media-state/media-store';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import {
	type ResponseFileItem,
	type MediaFile,
	type MediaStore,
	RECENTS_COLLECTION,
	globalMediaEventEmitter,
	type MediaViewedEventPayload,
	uploadFile,
	type UploadableFile,
	type UploadableFileUpfrontIds,
	UploadController,
	type FilePreview,
	isPreviewableFileState,
	isFileFetcherError,
	FileFetcherError,
	getDimensionsFromBlob,
} from '../..';
import { FileFetcherImpl } from '../../client/file-fetcher';
import type * as MediaStoreModule from '../../client/media-store/MediaStore';
import { getFileStreamsCache } from '../../file-streams-cache';
import { fakeMediaClient } from '../../test-helpers';
import { type UploadFileCallbacks } from '../../uploader';
import { fromObservable } from '../../utils/mediaSubscribable/fromObservable';
import { toPromise } from '../../utils/mediaSubscribable/toPromise';

jest.mock('../../utils/getDimensionsFromBlob', () => {
	return {
		getDimensionsFromBlob: jest.fn(),
	};
});

jest.mock('../../uploader');

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('FileFetcher', () => {
	const fileId = 'some-file-id';
	const collectionName = 'some-collection-name';
	const fileName = 'some-name';
	const binaryUrl = 'http://some-binary-url.com/';

	const setup = () => {
		getFileStreamsCache().removeAll();

		const items: ResponseFileItem[] = [
			{
				// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
				id: uuid(),
				type: 'file',
				collection: 'collection-1',
				details: {
					name: 'file-1',
					mimeType: 'image/jpeg',
					mediaType: 'image',
					processingStatus: 'pending',
					size: 0,
					artifacts: {},
					representations: {},
				},
			},
			{
				// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
				id: uuid(),
				type: 'file',
				collection: 'collection-1',
				details: {
					name: 'file-2',
					mimeType: 'image/jpeg',
					mediaType: 'image',
					processingStatus: 'pending',
					size: 0,
					artifacts: {},
					representations: {},
				},
			},
			{
				// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
				id: uuid(),
				type: 'file',
				collection: 'collection-2',
				details: {
					name: 'file-3',
					mimeType: 'image/jpeg',
					mediaType: 'image',
					processingStatus: 'pending',
					size: 0,
					artifacts: {},
					representations: {},
				},
			},
		];

		const createUploadableFile = (
			name: string,
			mimeType: string,
			collection?: string,
		): UploadableFile => ({
			content: new Blob([], { type: mimeType }),
			name,
			mimeType,
			collection,
			size: 0,
		});

		const uploadFileUpfrontIds: UploadableFileUpfrontIds = {
			id: 'upfront-id',
			deferredUploadId: Promise.resolve('deferred-upload-id'),
			occurrenceKey: 'upfront-occurrence-key',
		};

		asMockFunction(uploadFile).mockImplementation(
			(
				_1: UploadableFile,
				_2: MediaStore,
				_3: UploadableFileUpfrontIds,
				callbacks?: UploadFileCallbacks,
			) => {
				if (callbacks) {
					callbacks.onProgress(0);
					callbacks.onProgress(0.5);
					callbacks.onProgress(1);
					callbacks.onUploadFinish();
				}

				return {
					cancel: jest.fn(),
				};
			},
		);

		const mediaClient = fakeMediaClient();
		const touchFiles = asMockFunctionResolvedValue(mediaClient.mediaStore.touchFiles, {
			data: {
				created: [
					{
						fileId: '1',
						uploadId: '1',
					},
					{
						fileId: '2',
						uploadId: '2',
					},
				],
				rejected: [],
			},
		});

		const mockAuthProvider: jest.Mocked<AuthProvider> = jest.fn().mockResolvedValue({
			clientId: 'some-client-id',
			token: 'some-token',
			baseUrl: 'some-service-host',
		});

		const mediaStore = new MockMediaStoreConstructor({
			authProvider: mockAuthProvider,
		}) as jest.Mocked<MediaStore>;

		mediaStore.getFileBinaryURL = asMockFunctionResolvedValue(
			mediaClient.mediaStore.getFileBinaryURL,
			binaryUrl,
		);
		mediaStore.getItems = asMockFunctionResolvedValue(mediaClient.mediaStore.getItems, {
			data: {
				items,
			},
		});
		mediaStore.touchFiles = touchFiles;
		mediaStore.uploadArtifact = jest.fn();
		mediaStore.deleteArtifact = jest.fn();

		const fileFetcher = new FileFetcherImpl(mediaStore, fileStateStore);

		(fileFetcher as any).generateUploadableFileUpfrontIds = jest.fn().mockReturnValue({
			id: 'upfront-id',
			occurrenceKey: 'upfront-occurrence-key',
		});

		return {
			fileFetcher,
			mediaStore,
			items,
			createUploadableFile,
			uploadFileUpfrontIds,
			mockAuthProvider,
		};
	};

	const MockMediaStoreConstructor = (
		jest.createMockFromModule('../../client/media-store/MediaStore') as typeof MediaStoreModule
	)['MediaStore'];

	const createMockMediaStore = (authProvider: AuthProvider) =>
		new MockMediaStoreConstructor({
			authProvider,
		});

	beforeEach(() => {
		(getDimensionsFromBlob as jest.Mock).mockReturnValue({ width: 1, height: 1 });
		jest.spyOn(globalMediaEventEmitter, 'emit');
	});

	afterEach(() => {
		getFileStreamsCache().removeAll();
		jest.restoreAllMocks();
		fetchMock.restore();
	});

	describe('downloadBinary()', () => {
		let appendChild: jest.SpyInstance<any>;

		describe('touchFiles', () => {
			it('masks mediaStore touchFiles', () => {
				const { mediaStore, fileFetcher } = setup();

				const descriptors = [
					{
						fileId: 'id-1',
						collection: 'collection-1',
						occurrenceKey: 'occ-1',
						expireAfter: 100,
						deletable: true,
					},
					{
						fileId: 'id-2',
						collection: 'collection-2',
						occurrenceKey: 'occ-2',
						expireAfter: 200,
						deletable: false,
					},
				];

				const traceContext = {
					traceId: 'some-trace-id',
					spanId: 'some-span-id',
				};

				fileFetcher.touchFiles(descriptors, 'some-collection', traceContext);

				expect(mediaStore.touchFiles).toHaveBeenCalledWith(
					{ descriptors },
					{ collection: 'some-collection' },
					traceContext,
					{ expectedFileSize: undefined },
				);
			});
		});

		describe('with normal browser', () => {
			beforeEach(() => {
				appendChild = jest.spyOn(document.body, 'appendChild');
			});

			it('should trigger media-viewed in globalMediaEventEmitter for recents collection', async () => {
				const { fileFetcher } = setup();
				await fileFetcher.downloadBinary(fileId, fileName, RECENTS_COLLECTION);

				expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
				expectFunctionToHaveBeenCalledWith(globalMediaEventEmitter.emit, [
					'media-viewed',
					{
						fileId,
						viewingLevel: 'download',
						isUserCollection: true,
					} as MediaViewedEventPayload,
				]);
			});

			it('should trigger media-viewed in globalMediaEventEmitter for non-recents collection', async () => {
				const { fileFetcher } = setup();
				await fileFetcher.downloadBinary(fileId, fileName, collectionName);

				expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(1);
				expectFunctionToHaveBeenCalledWith(globalMediaEventEmitter.emit, [
					'media-viewed',
					{
						fileId,
						viewingLevel: 'download',
						isUserCollection: false,
					} as MediaViewedEventPayload,
				]);
			});

			it('should not trigger media-viewed in globalMediaEventEmitter if getFileBinaryURL fails', async () => {
				const { fileFetcher, mediaStore } = setup();
				asMock(mediaStore.getFileBinaryURL).mockRejectedValue(new Error());
				try {
					await fileFetcher.downloadBinary(fileId, fileName, collectionName);
				} catch {
					expect(globalMediaEventEmitter.emit).toHaveBeenCalledTimes(0);
				}
			});

			it('should call getFileBinaryURL', () => {
				const { mediaStore, fileFetcher } = setup();
				fileFetcher.downloadBinary(fileId, fileName, collectionName);
				expect(mediaStore.getFileBinaryURL).toHaveBeenCalledWith(
					fileId,
					collectionName,
					undefined,
					fileName,
				);
			});

			describe('download binary name forwarding', () => {
				it('should not pass a default name to getFileBinaryURL when no name is provided', async () => {
					const { mediaStore, fileFetcher } = setup();

					await fileFetcher.downloadBinary(fileId, undefined, collectionName);

					expect(mediaStore.getFileBinaryURL).toHaveBeenCalledWith(
						fileId,
						collectionName,
						undefined,
						undefined,
					);
				});
			});

			it('should use the default name for the browser download when no name is provided', async () => {
				const { fileFetcher } = setup();

				await fileFetcher.downloadBinary(fileId, undefined, collectionName);

				const lastAppendCall = appendChild.mock.calls[appendChild.mock.calls.length - 1];
				const link = lastAppendCall[0] as HTMLAnchorElement;
				expect(link.download).toBe('download');
			});

			it('should create a link', async () => {
				const { fileFetcher } = setup();
				await fileFetcher.downloadBinary(fileId, fileName, collectionName);
				const lastAppendCall = appendChild.mock.calls[appendChild.mock.calls.length - 1];
				const link = lastAppendCall[0] as HTMLAnchorElement;
				expect(link.download).toBe(fileName);
				expect(link.href).toBe(binaryUrl);
				expect(link.target).toBe('media-download-iframe');
			});

			it('should create iframe and open binary url in it', () => {
				const { fileFetcher } = setup();
				fileFetcher.downloadBinary(fileId, fileName, collectionName);

				const iframe = document.getElementById('media-download-iframe') as HTMLIFrameElement;
				expect(iframe).toBeDefined();
			});
		});

		describe('with IE11', () => {
			beforeEach(() => {
				const { fileFetcher } = setup();
				appendChild = jest.spyOn(document.body, 'appendChild');
				(window as any).MSInputMethodContext = true;
				(document as any).documentMode = true;
				fileFetcher.downloadBinary(fileId, fileName, collectionName);
			});

			it('should detect IE11 and use _blank as target', () => {
				const lastAppendCall = appendChild.mock.calls[appendChild.mock.calls.length - 1];
				const link = lastAppendCall[0] as HTMLAnchorElement;
				expect(link.target).toBe('_blank');
			});
		});
	});

	describe('getFileState()', () => {
		it('should return an errored observable if we pass an invalid file id', (done) => {
			const { fileFetcher } = setup();

			const expectedErrorAttributes = {
				reason: 'invalidFileId',
				id: 'invalid-id',
				collectionName: 'collection',
				occurrenceKey: 'occurrence-key',
			};

			const expectedFileStateDetails = {
				...expectedErrorAttributes,
				error: {
					innerError: undefined,
					metadata: {
						collectionName: 'collection',
						id: 'invalid-id',
						occurrenceKey: 'occurrence-key',
					},
					reason: 'invalidFileId',
				},
			};

			fileFetcher
				.getFileState('invalid-id', {
					collectionName: 'collection',
					occurrenceKey: 'occurrence-key',
				})
				.subscribe({
					error(error) {
						expect(isFileFetcherError(error)).toBeTruthy();
						expect(error.attributes).toEqual(expectedErrorAttributes);
						done();
					},
				});
			const storedFileState: any = fileStateStore.getState().files['invalid-id'];
			expect(storedFileState.details).toEqual(expectedFileStateDetails);
		});

		it('should split calls to /items by collection name', (done) => {
			const { fileFetcher, mediaStore, items } = setup();

			fileFetcher
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				.getFileState(items[0].id, {
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					collectionName: items[0].collection,
				})
				.subscribe((fileState) => {
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					expect(fileState.id).toEqual(items[0].id);
				});

			fileFetcher
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				.getFileState(items[1].id, {
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					collectionName: items[1].collection,
				})
				.subscribe((fileState) => {
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					expect(fileState.id).toEqual(items[1].id);
				});

			fileFetcher
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				.getFileState(items[2].id, {
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					collectionName: items[2].collection,
				})
				.subscribe((fileState) => {
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					expect(fileState.id).toEqual(items[2].id);
					expect(mediaStore.getItems).toHaveBeenCalledTimes(2);
					expect(mediaStore.getItems.mock.calls[0]).toEqual([
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						[items[0].id, items[1].id],
						'collection-1',
						expect.any(Object),
					]);
					expect(mediaStore.getItems.mock.calls[1]).toEqual([
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						[items[2].id],
						'collection-2',
						expect.any(Object),
					]);
					done();
				});

			// eslint-disable-next-line @atlaskit/platform/no-set-immediate
			setImmediate(() => {
				const { files } = fileStateStore.getState();
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(files[items[0].id]).toEqual(
					expect.objectContaining({
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[0].id,
						name: 'file-1',
					}),
				);
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(files[items[1].id]).toEqual(
					expect.objectContaining({
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[1].id,
						name: 'file-2',
					}),
				);
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(files[items[2].id]).toEqual(
					expect.objectContaining({
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[2].id,
						name: 'file-3',
					}),
				);
				done();
			});
		});

		it('should group ids without collection in the same call to /items', (done) => {
			const { fileFetcher, mediaStore, items } = setup();

			// omit collection from original response
			asMockFunctionResolvedValue(mediaStore.getItems, {
				data: {
					items: items.map((item) => ({
						id: item.id,
						type: item.type,
						details: item.details,
					})),
				},
			});

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			fileFetcher.getFileState(items[0].id).subscribe((fileState) => {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(fileState.id).toEqual(items[0].id);
			});

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			fileFetcher.getFileState(items[1].id).subscribe((fileState) => {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(fileState.id).toEqual(items[1].id);
			});

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			fileFetcher.getFileState(items[2].id).subscribe((fileState) => {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(fileState.id).toEqual(items[2].id);
				expect(mediaStore.getItems).toHaveBeenCalledTimes(1);
				expect(mediaStore.getItems.mock.calls[0]).toEqual([
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					[items[0].id, items[1].id, items[2].id],
					undefined,
					expect.any(Object),
				]);
				done();
			});

			// eslint-disable-next-line @atlaskit/platform/no-set-immediate
			setImmediate(() => {
				const { files } = fileStateStore.getState();
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(files[items[0].id]).toEqual(
					expect.objectContaining({
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[0].id,
						name: 'file-1',
					}),
				);
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(files[items[1].id]).toEqual(
					expect.objectContaining({
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[1].id,
						name: 'file-2',
					}),
				);
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				expect(files[items[2].id]).toEqual(
					expect.objectContaining({
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[2].id,
						name: 'file-3',
					}),
				);
				done();
			});
		});

		it('should handle failures when fetching items', (done) => {
			const { fileFetcher, mediaStore, items } = setup();
			const next = jest.fn();
			const error = jest.fn();

			// @ts-expect-error - TS2345 - Argument of type '(_: string[], collectionName?: string) => Promise<MediaStoreResponse<ItemsPayload>> | Promise<{ data: { items: (ResponseFileItem | undefined)[]; }; }>' is not assignable to parameter of type '(ids: string[], collectionName?: string | undefined, traceContext?: MediaTraceContext | undefined, includeHashForDuplicateFiles?: boolean | undefined) => Promise<...>'.
			mediaStore.getItems.mockImplementation((_: string[], collectionName?: string) => {
				// We want to make one of the /items call to fail
				if (collectionName === 'collection-1') {
					return Promise.reject(new Error('any error'));
				}

				return Promise.resolve({
					data: {
						items: [items[2]],
					},
				});
			});

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			fileFetcher.getFileState(items[0].id, { collectionName: items[0].collection }).subscribe({
				error,
			});

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			fileFetcher.getFileState(items[2].id, { collectionName: items[2].collection }).subscribe({
				next,
			});

			// eslint-disable-next-line @atlaskit/platform/no-set-immediate
			setImmediate(() => {
				const expectedFileState = {
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					id: items[2].id,
					status: 'processing',
					name: 'file-3',
					mimeType: 'image/jpeg',
					mediaType: 'image',
					size: 0,
					artifacts: {},
					representations: {},
					metadataTraceContext: expect.any(Object),
				};
				expect(error).toHaveBeenCalledTimes(1);
				expect(next).toHaveBeenCalledTimes(1);
				expect(mediaStore.getItems).toHaveBeenCalledTimes(2);
				expect(error).toHaveBeenCalledWith(expect.any(Error));
				expect(next).toHaveBeenCalledWith(expectedFileState);
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				const storedFileState = fileStateStore.getState().files[items[2].id];
				expect(storedFileState).toEqual(expectedFileState);
				done();
			});
		});

		it('should create emptyItems error when no item returned', (done) => {
			const { fileFetcher, mediaStore, items } = setup();

			mediaStore.getItems.mockImplementation(() =>
				Promise.resolve({
					data: {
						items: [], // no item
					},
				}),
			);

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			fileFetcher.getFileState(items[0].id, { collectionName: items[0].collection }).subscribe({
				error: (err) => {
					expect(err).toBeInstanceOf(FileFetcherError);
					expect(err.attributes.reason).toEqual('emptyItems');
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					expect(err.attributes.id).toEqual(items[0].id);
					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					expect(err.attributes.collectionName).toEqual(items[0].collection);

					const expectedErrorAttributes = {
						collectionName: 'collection-1',
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[0].id,
						occurrenceKey: undefined,
						reason: 'emptyItems',
						metadata: {
							traceContext: {
								traceId: expect.any(String),
								spanId: expect.any(String),
							},
						},
						error: {
							innerError: undefined,
							metadata: {
								collectionName: 'collection-1',
								// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
								id: items[0].id,
								occurrenceKey: undefined,
								traceContext: {
									spanId: expect.any(String),
									traceId: expect.any(String),
								},
							},
							reason: 'emptyItems',
						},
					};

					const expectedFileState = {
						details: expectedErrorAttributes,
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[0].id,
						message: 'emptyItems',
						occurrenceKey: undefined,
						reason: 'emptyItems',
						status: 'error',
					};

					// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
					const storedFileState = fileStateStore.getState().files[items[0].id];
					expect(storedFileState).toEqual(expectedFileState);
					done();
				},
			});
		});

		it('should return processing file state for empty files', (done) => {
			const { fileFetcher, mediaStore, items } = setup();
			const next = jest.fn();
			const error = jest.fn();

			const expectedFileState = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				status: 'processing',
				name: 'file-1',
				mimeType: 'image/jpeg',
				mediaType: 'image',
				size: 0,
				artifacts: {},
				representations: {},
				metadataTraceContext: expect.any(Object),
			};

			asMockFunctionResolvedValue(mediaStore.getItems, {
				data: {
					items: [
						{
							// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
							id: items[0].id,
							type: 'file',
							// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
							collection: items[0].collection,
							details: {
								// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
								name: items[0].details.name,
								// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
								mimeType: items[0].details.mimeType,
								// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
								mediaType: items[0].details.mediaType,
								// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
								processingStatus: items[0].details.processingStatus,
								size: 0,
								artifacts: {},
								representations: {},
							},
						},
					],
				},
			});

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			fileFetcher.getFileState(items[0].id, { collectionName: items[0].collection }).subscribe({
				next,
				error,
			});

			// eslint-disable-next-line @atlaskit/platform/no-set-immediate
			setImmediate(() => {
				expect(next).toHaveBeenCalledTimes(1);
				expect(error).toHaveBeenCalledTimes(0);
				expect(next).toHaveBeenCalledWith(expectedFileState);
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				const storedFileState = fileStateStore.getState().files[items[0].id];
				expect(storedFileState).toEqual(expectedFileState);
				done();
			});
		});
	});

	describe('copyFile', () => {
		it('should call mediaStore.copyFileWithToken', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copyFileWithTokenMock = jest
				.fn()
				.mockResolvedValue({ data: { mimeType: 'application/octet-stream' } });
			const authProvider = jest.fn();
			const mediaStore = createMockMediaStore(authProvider);

			mediaStore.copyFileWithToken = copyFileWithTokenMock;

			const destinationAuthProvider = jest.fn();

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: destinationAuthProvider,
				mediaStore,
			};
			await fileFetcher.copyFile(source, destination);
			expectFunctionToHaveBeenCalledWith(copyFileWithTokenMock, [
				{
					sourceFile: {
						// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
						id: items[0].id,
						collection: 'someCollectionName',
						owner: authToOwner(await mockAuthProvider()),
					},
				},
				{
					collection: RECENTS_COLLECTION,
				},
				undefined,
			]);
		});

		it('should call mediaStore.copyFile when authProvider is not given', async () => {
			const { items, fileFetcher, mediaStore } = setup();
			const copyFileMock = jest
				.fn()
				.mockResolvedValue({ data: { mimeType: 'application/octet-stream' } });

			mediaStore.copyFile = copyFileMock;

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				mediaStore,
			};

			await fileFetcher.copyFile(source, destination);
			expectFunctionToHaveBeenCalledWith(copyFileMock, [
				source.id,
				{
					collection: RECENTS_COLLECTION,
					sourceCollection: source.collection,
					replaceFileId: undefined,
				},
				undefined,
				undefined,
			]);
		});

		it('should pass clientId to mediaStore.copyFile when provided', async () => {
			const { items, fileFetcher, mediaStore } = setup();
			const copyFileMock = jest
				.fn()
				.mockResolvedValue({ data: { mimeType: 'application/octet-stream' } });

			mediaStore.copyFile = copyFileMock;

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				clientId: 'source-client-id',
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				mediaStore,
			};

			await fileFetcher.copyFile(source, destination);
			expectFunctionToHaveBeenCalledWith(copyFileMock, [
				source.id,
				{
					collection: RECENTS_COLLECTION,
					sourceCollection: source.collection,
					replaceFileId: undefined,
				},
				undefined,
				'source-client-id',
			]);
		});

		it('should populate cache when copied file "processingStatus" is succeeded', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				processingStatus: 'succeeded',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
				createdAt: -1,
			};
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockResolvedValue({
				data: copiedFile,
			});
			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore,
			};

			await fileFetcher.copyFile(source, destination);

			const copiedFileObservable = getFileStreamsCache().get('copied-file-id');
			if (!copiedFileObservable) {
				return expect(copiedFileObservable).toBeDefined();
			}

			const copiedFileState = await toPromise(fromObservable(copiedFileObservable));
			const expectedFileState = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				status: 'processed',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
				createdAt: -1,
			};
			expect(copiedFileState).toEqual(expectedFileState);

			const storedFileState = fileStateStore.getState().files['copied-file-id'];
			expect(storedFileState).toEqual(expectedFileState);
		});

		it('should populate cache when copied file "processingStatus" is failed', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				processingStatus: 'failed',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
				createdAt: -1,
			};
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockResolvedValue({
				data: copiedFile,
			});
			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore,
			};

			await fileFetcher.copyFile(source, destination);

			const copiedFileObservable = getFileStreamsCache().get('copied-file-id');
			if (!copiedFileObservable) {
				return expect(copiedFileObservable).toBeDefined();
			}

			const copiedFileState = await toPromise(fromObservable(copiedFileObservable));
			const expectedFileState = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				status: 'failed-processing',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
				createdAt: -1,
				failReason: undefined,
			};
			expect(copiedFileState).toEqual(expectedFileState);

			const storedFileState = fileStateStore.getState().files['copied-file-id'];
			expect(storedFileState).toEqual(expectedFileState);
		});

		it('should populate cache with failReason when copied file "processingStatus" is failed with failReason', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				processingStatus: 'failed',
				failReason: 'timeout',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
				createdAt: -1,
			};
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockResolvedValue({
				data: copiedFile,
			});
			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore,
			};

			await fileFetcher.copyFile(source, destination);

			const copiedFileObservable = getFileStreamsCache().get('copied-file-id');
			if (!copiedFileObservable) {
				return expect(copiedFileObservable).toBeDefined();
			}

			const copiedFileState = await toPromise(fromObservable(copiedFileObservable));
			const expectedFileState = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				status: 'failed-processing',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
				createdAt: -1,
				failReason: 'timeout',
			};
			expect(copiedFileState).toEqual(expectedFileState);

			const storedFileState = fileStateStore.getState().files['copied-file-id'];
			expect(storedFileState).toEqual(expectedFileState);
		});

		it('should populate cache when copied file "processingStatus" is pending', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				processingStatus: 'pending',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
				createdAt: -1,
			};
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockResolvedValue({
				data: copiedFile,
			});
			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore,
			};

			await fileFetcher.copyFile(source, destination);

			const copiedFileObservable = getFileStreamsCache().get('copied-file-id');
			if (!copiedFileObservable) {
				return expect(copiedFileObservable).toBeDefined();
			}

			try {
				await Promise.race([
					toPromise(fromObservable(copiedFileObservable)),
					timeoutPromise(300, 'There should be no emission from copiedFileObservable'),
				]);
			} catch (e) {
				expect(e).toEqual('There should be no emission from copiedFileObservable');
			}
		});

		it('should update cache in case of an error', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const error = new Error('error while copying source file');
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockRejectedValue(error);

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				replaceFileId: 'copied-file-id',
				authProvider: mockAuthProvider,
				mediaStore,
			};

			try {
				await fileFetcher.copyFile(source, destination);
			} catch (err) {
				expect(err).toEqual(error);

				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				const fileObservable = getFileStreamsCache().get(items[0].id);
				if (!fileObservable) {
					return expect(fileObservable).toBeDefined();
				}

				try {
					await toPromise(fromObservable(fileObservable));
				} catch (err) {
					expect(err).toEqual(error);
				}
			}

			const storedFileState = fileStateStore.getState().files['copied-file-id'];
			expect(storedFileState).toEqual(expect.objectContaining(error));
		});

		it('should override preview when provided', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				processingStatus: 'succeeded',
				artifacts: {},
				mediaType: 'image',
				mimeType: 'image/jpeg',
				representations: {},
				size: 1,
			};
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockResolvedValue({
				data: copiedFile,
			});

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore,
			};
			const copyOptions = {
				preview: {
					value: new Blob([], { type: 'image/jpeg' }),
					origin: 'local',
				} as FilePreview,
			};
			await fileFetcher.copyFile(source, destination, copyOptions);

			const copiedFileObservable = getFileStreamsCache().get('copied-file-id');
			if (!copiedFileObservable) {
				return expect(copiedFileObservable).toBeDefined();
			}

			const copiedFileState = await toPromise(fromObservable(copiedFileObservable));
			if (!isPreviewableFileState(copiedFileState)) {
				return expect(isPreviewableFileState(copiedFileState)).toBeTruthy();
			}
			expect(copiedFileState.preview).toEqual(copyOptions.preview);

			const storedFileState = fileStateStore.getState().files['copied-file-id'];
			// @ts-expect-error - TS2345 - Argument of type 'FileState | undefined' is not assignable to parameter of type 'FileState'.
			if (!isPreviewableFileState(storedFileState)) {
				// @ts-expect-error - TS2345 - Argument of type 'FileState | undefined' is not assignable to parameter of type 'FileState'.
				return expect(isPreviewableFileState(storedFileState)).toBeTruthy();
			}

			expect(storedFileState.preview).toEqual(copiedFileState.preview);
		});

		it('should override mimeType when provided', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				processingStatus: 'succeeded',
				artifacts: {},
				mediaType: 'unknown',
				mimeType: 'binary/octet-stream',
				representations: {},
				size: 1,
			};
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockResolvedValue({
				data: copiedFile,
			});

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore,
			};
			const copyOptions = {
				preview: {
					value: new Blob([], { type: 'image/jpeg' }),
					origin: 'local',
				} as FilePreview,
				mimeType: 'image/jpeg',
			};
			await fileFetcher.copyFile(source, destination, copyOptions);

			const copiedFileObservable = getFileStreamsCache().get('copied-file-id');
			if (!copiedFileObservable) {
				return expect(copiedFileObservable).toBeDefined();
			}

			const copiedFileState = await toPromise(fromObservable(copiedFileObservable));
			if (!isPreviewableFileState(copiedFileState)) {
				return expect(isPreviewableFileState(copiedFileState)).toBeTruthy();
			}

			expect(copiedFileState.mimeType).toEqual(copyOptions.mimeType);

			const storedFileState = fileStateStore.getState().files['copied-file-id'];
			// @ts-expect-error - TS2345 - Argument of type 'FileState | undefined' is not assignable to parameter of type 'FileState'.
			if (!isPreviewableFileState(storedFileState)) {
				// @ts-expect-error - TS2345 - Argument of type 'FileState | undefined' is not assignable to parameter of type 'FileState'.
				return expect(isPreviewableFileState(storedFileState)).toBeTruthy();
			}
			expect(storedFileState.preview).toEqual(copyOptions.preview);
		});

		it('should not override mimeType when not provided', async () => {
			const { items, fileFetcher, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				processingStatus: 'succeeded',
				artifacts: {},
				mediaType: 'unknown',
				mimeType: 'binary/octet-stream',
				representations: {},
				size: 1,
			};
			const mediaStore = createMockMediaStore(jest.fn());
			asMock(mediaStore.copyFileWithToken).mockResolvedValue({
				data: copiedFile,
			});

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore,
			};
			const copyOptions = {
				preview: {
					value: new Blob([], { type: 'image/jpeg' }),
					origin: 'local',
				} as FilePreview,
			};
			await fileFetcher.copyFile(source, destination, copyOptions);

			const copiedFileObservable = getFileStreamsCache().get('copied-file-id');
			if (!copiedFileObservable) {
				return expect(copiedFileObservable).toBeDefined();
			}

			const copiedFileState = await toPromise(fromObservable(copiedFileObservable));
			if (!isPreviewableFileState(copiedFileState)) {
				return expect(isPreviewableFileState(copiedFileState)).toBeTruthy();
			}

			expect(copiedFileState.mimeType).toEqual(copiedFile.mimeType);

			const storedFileState = fileStateStore.getState().files['copied-file-id'];

			// @ts-expect-error - TS2345 - Argument of type 'FileState | undefined' is not assignable to parameter of type 'FileState'.
			if (!isPreviewableFileState(storedFileState)) {
				// @ts-expect-error - TS2345 - Argument of type 'FileState | undefined' is not assignable to parameter of type 'FileState'.
				return expect(isPreviewableFileState(storedFileState)).toBeTruthy();
			}

			expect(storedFileState.mimeType).toEqual(copiedFileState.mimeType);
		});

		it('should fetch remote processing states for files requiring remote preview', async () => {
			const { items, fileFetcher, mediaStore, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				artifacts: {},
				mediaType: 'doc',
				mimeType: 'application/pdf',
				representations: {},
				size: 1,
			};
			const copyFileWithTokenMock = jest.fn().mockResolvedValue({ data: copiedFile });
			const tenantMediaStore = createMockMediaStore(jest.fn());
			tenantMediaStore.copyFileWithToken = copyFileWithTokenMock;

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore: tenantMediaStore,
			};
			await fileFetcher.copyFile(source, destination);
			expect(copyFileWithTokenMock).toHaveBeenCalledTimes(1);
			const { files } = fileStateStore.getState();
			expect(files['copied-file-id']).toEqual(expect.objectContaining(copiedFile));
			await sleep(0);
			expect(mediaStore.getItems).toHaveBeenCalledTimes(1);
			expect(mediaStore.getItems).toHaveBeenCalledWith(
				['copied-file-id'],
				destination.collection,
				expect.any(Object),
				undefined,
			);
		});

		it('should not fetch remote processing states for files not requiring remote preview', async () => {
			const { items, fileFetcher, mediaStore, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				artifacts: {},
				mediaType: 'image',
				mimeType: 'image/jpeg',
				representations: {},
				size: 1,
			};
			const copyFileWithTokenMock = jest.fn().mockResolvedValue({ data: copiedFile });
			const tenantMediaStore = createMockMediaStore(jest.fn());
			tenantMediaStore.copyFileWithToken = copyFileWithTokenMock;

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore: tenantMediaStore,
			};

			const options = {
				preview: {
					value: new Blob([], { type: 'image/jpeg' }),
					origin: 'local',
				} as FilePreview,
			};

			await fileFetcher.copyFile(source, destination, options);
			expect(copyFileWithTokenMock).toHaveBeenCalledTimes(1);

			await sleep(0);
			expect(mediaStore.getItems).toHaveBeenCalledTimes(0);
		});

		it('should fetch remote processing states for files not supported by server', async () => {
			const { items, fileFetcher, mediaStore, mockAuthProvider } = setup();
			const copiedFile: MediaFile = {
				id: 'copied-file-id',
				name: 'copied-file-name',
				artifacts: {},
				mediaType: 'archive',
				mimeType: 'application/zip',
				representations: {},
				size: 1,
			};
			const copyFileWithTokenMock = jest.fn().mockResolvedValue({ data: copiedFile });
			const tenantMediaStore = createMockMediaStore(jest.fn());
			tenantMediaStore.copyFileWithToken = copyFileWithTokenMock;

			const source = {
				// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
				id: items[0].id,
				collection: 'someCollectionName',
				authProvider: mockAuthProvider,
			};
			const destination = {
				collection: RECENTS_COLLECTION,
				authProvider: mockAuthProvider,
				mediaStore: tenantMediaStore,
			};
			await fileFetcher.copyFile(source, destination);
			expect(copyFileWithTokenMock).toHaveBeenCalledTimes(1);

			await sleep(0);
			expect(mediaStore.getItems).toHaveBeenCalledTimes(0);
		});
	});

	describe('uploadExternal()', () => {
		const url = 'https://atlassian/logo.png';

		it('should return the correct format', async () => {
			const { fileFetcher } = setup();
			fetchMock.mock(
				url,
				{
					headers: { 'Content-Type': 'image/jpeg' },
					body: new Blob([], { type: 'image/jpeg' }),
				},
				{ sendAsJson: false },
			);
			const result = await fileFetcher.uploadExternal(url);

			expect(result).toEqual({
				dimensions: {
					height: 1,
					width: 1,
				},
				mimeType: 'image/jpeg',
				uploadableFileUpfrontIds: {
					id: 'upfront-id',
					occurrenceKey: 'upfront-occurrence-key',
				},
			});
		});

		it('should populate cache before upload finishes', async () => {
			failGate('platform_media_unique_external_upload_name');
			const { fileFetcher } = setup();

			fileFetcher.uploadExternal(url);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const expectedFileState = expect.objectContaining({
				status: 'processing',
				name: 'logo.png',
				size: 0,
				mediaType: 'unknown',
				mimeType: '',
				id: 'upfront-id',
				occurrenceKey: 'upfront-occurrence-key',
			});

			const fileState = await toPromise(fromObservable(fileObservable));
			expect(fileState).toEqual(expectedFileState);

			const storedFileState = fileStateStore.getState().files['upfront-id'];
			expect(storedFileState).toEqual(expectedFileState);
		});

		it('should set preview on cache for that file', async () => {
			const { fileFetcher } = setup();
			fetchMock.mock(
				url,
				{
					headers: { 'Content-Type': 'image/jpeg' },
					body: new Blob([], { type: 'image/jpeg' }),
				},
				{ sendAsJson: false },
			);

			await fileFetcher.uploadExternal(url);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const fileState: any = await toPromise(fromObservable(fileObservable));
			expect(fileState.status).not.toBe('error');
			expect(fileState.preview).toBeDefined();

			expect((await fileState.preview).value).toBeInstanceOf(Blob);

			const storedFileState: any = fileStateStore.getState().files['upfront-id'];

			expect(storedFileState.status).not.toBe('error');
			expect(storedFileState.preview).toBeDefined();
		});

		it('should use collection name', async () => {
			const { fileFetcher } = setup();
			const uploadSpy = jest.spyOn(fileFetcher, 'upload');
			const collection = 'destination-collection';
			await fileFetcher.uploadExternal(url, collection);

			expect((fileFetcher as any).generateUploadableFileUpfrontIds).toHaveBeenCalledWith(
				collection,
				undefined,
			);
			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			expect(uploadSpy.mock.calls[0][0]).toEqual(expect.objectContaining({ collection }));
		});

		it('should pass trace context to generateUploadableFileUpfrontIds', async () => {
			const { fileFetcher } = setup();
			const uploadSpy = jest.spyOn(fileFetcher, 'upload');
			const collection = 'destination-collection';

			const traceContext = {
				traceId: 'some-trace-id',
				spanId: 'some-span-id',
			};

			await fileFetcher.uploadExternal(url, collection, traceContext);

			expect((fileFetcher as any).generateUploadableFileUpfrontIds).toHaveBeenCalledWith(
				collection,
				traceContext,
			);

			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			expect(uploadSpy.mock.calls[0][0]).toEqual(expect.objectContaining({ collection }));
			// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
			expect(uploadSpy.mock.calls[0][3]).toEqual(traceContext);
		});

		it('should extract the name from the url', async () => {
			failGate('platform_media_unique_external_upload_name');
			const { fileFetcher } = setup();

			fileFetcher.uploadExternal('domain.com/path/file_name.mov');

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const fileState = await toPromise(fromObservable(fileObservable));
			expect(fileState).toEqual(
				expect.objectContaining({
					name: 'file_name.mov',
				}),
			);
		});

		it('should use a UUID as the file name instead of extracting from the URL when anonymizeFilename is true', async () => {
			const { fileFetcher } = setup();

			fileFetcher.uploadExternal('domain.com/path/file_name.mov', undefined, undefined, true);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const fileState = await toPromise(fromObservable(fileObservable));
			expect(fileState).toEqual(
				expect.objectContaining({
					name: expect.not.stringContaining('file_name.mov'),
				}),
			);
			// Name should be a UUID format
			expect((fileState as any).name).toMatch(
				/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
			);
		});

		it('should append an extension derived from the MIME type to an anonymized filename', async () => {
			const { fileFetcher } = setup();
			const uploadSpy = jest.spyOn(fileFetcher, 'upload');
			fetchMock.mock(
				'https://example.com/path/raw_image_blob',
				{
					headers: { 'Content-Type': 'image/png' },
					body: new Blob([], { type: 'image/png' }),
				},
				{ sendAsJson: false },
			);

			await fileFetcher.uploadExternal(
				'https://example.com/path/raw_image_blob',
				undefined,
				undefined,
				true,
			);

			expect(uploadSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					mimeType: 'image/png',
					name: expect.stringMatching(
						/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.png$/i,
					),
				}),
				undefined,
				expect.any(Object),
				undefined,
			);
		});

		describe('unique external upload filenames', () => {
			const UUID_PATTERN = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
			const binaryUrl = 'https://rovo.atlassian.com/images/binary';

			const mockPngResponse = (sourceUrl: string) =>
				fetchMock.mock(
					sourceUrl,
					{
						headers: { 'Content-Type': 'image/png' },
						body: new Blob([], { type: 'image/png' }),
					},
					{ sendAsJson: false },
				);

			const uploadedNames = (uploadSpy: jest.SpyInstance) =>
				uploadSpy.mock.calls.map((call) => (call[0] as UploadableFile).name);

			it('should keep the url-derived name when the gate is off', async () => {
				failGate('platform_media_unique_external_upload_name');
				const { fileFetcher } = setup();
				const uploadSpy = jest.spyOn(fileFetcher, 'upload');
				mockPngResponse(binaryUrl);

				await fileFetcher.uploadExternal(binaryUrl);

				expect(uploadedNames(uploadSpy)).toEqual(['binary']);
			});

			it('should give repeated uploads from the same url distinct names when the gate is on', async () => {
				passGate('platform_media_unique_external_upload_name');
				const { fileFetcher } = setup();
				const uploadSpy = jest.spyOn(fileFetcher, 'upload');
				mockPngResponse(binaryUrl);

				await fileFetcher.uploadExternal(binaryUrl);
				await fileFetcher.uploadExternal(binaryUrl);

				const [first, second] = uploadedNames(uploadSpy);
				expect(first).not.toEqual(second);
				expect(first).toMatch(new RegExp(`^binary-${UUID_PATTERN}\\.png$`, 'i'));
				expect(second).toMatch(new RegExp(`^binary-${UUID_PATTERN}\\.png$`, 'i'));
			});

			it('should preserve the source extension when the url already has one and the gate is on', async () => {
				passGate('platform_media_unique_external_upload_name');
				const { fileFetcher } = setup();
				const uploadSpy = jest.spyOn(fileFetcher, 'upload');
				const movUrl = 'https://example.com/path/file_name.mov';
				fetchMock.mock(
					movUrl,
					{
						headers: { 'Content-Type': 'video/quicktime' },
						body: new Blob([], { type: 'video/quicktime' }),
					},
					{ sendAsJson: false },
				);

				await fileFetcher.uploadExternal(movUrl);

				expect(uploadedNames(uploadSpy)[0]).toMatch(
					new RegExp(`^file_name-${UUID_PATTERN}\\.mov$`, 'i'),
				);
			});

			it('should handle a relative url when the gate is on', async () => {
				passGate('platform_media_unique_external_upload_name');
				const { fileFetcher } = setup();
				const uploadSpy = jest.spyOn(fileFetcher, 'upload');
				const relativeUrl = 'domain.com/path/file_name.mov';
				fetchMock.mock(
					relativeUrl,
					{
						headers: { 'Content-Type': 'video/quicktime' },
						body: new Blob([], { type: 'video/quicktime' }),
					},
					{ sendAsJson: false },
				);

				await fileFetcher.uploadExternal(relativeUrl);

				expect(uploadedNames(uploadSpy)[0]).toMatch(
					new RegExp(`^file_name-${UUID_PATTERN}\\.mov$`, 'i'),
				);
			});

			it('should ignore a query string when deriving the name and the gate is on', async () => {
				passGate('platform_media_unique_external_upload_name');
				const { fileFetcher } = setup();
				const uploadSpy = jest.spyOn(fileFetcher, 'upload');
				const queryUrl = 'https://cdn.example.com/image.png?v=123';
				mockPngResponse(queryUrl);

				await fileFetcher.uploadExternal(queryUrl);

				expect(uploadedNames(uploadSpy)[0]).toMatch(
					new RegExp(`^image-${UUID_PATTERN}\\.png$`, 'i'),
				);
			});

			it('should fall back to a generic stem when the url has no basename and the gate is on', async () => {
				passGate('platform_media_unique_external_upload_name');
				const { fileFetcher } = setup();
				const uploadSpy = jest.spyOn(fileFetcher, 'upload');
				const rootUrl = 'https://example.com/';
				mockPngResponse(rootUrl);

				await fileFetcher.uploadExternal(rootUrl);

				expect(uploadedNames(uploadSpy)[0]).toMatch(
					new RegExp(`^image-${UUID_PATTERN}\\.png$`, 'i'),
				);
			});

			// The gate is never read for anonymized uploads, so this pins the behaviour that the
			// new naming path must not disturb.
			it('should leave anonymized names unchanged by the unique-name gate', async () => {
				const { fileFetcher } = setup();
				const uploadSpy = jest.spyOn(fileFetcher, 'upload');
				mockPngResponse(binaryUrl);

				await fileFetcher.uploadExternal(binaryUrl, undefined, undefined, true);

				expect(uploadedNames(uploadSpy)[0]).toMatch(new RegExp(`^${UUID_PATTERN}\\.png$`, 'i'));
			});
		});

		it('should set the right mediaType', async () => {
			const { fileFetcher } = setup();
			fetchMock.mock(
				url,
				{
					headers: { 'Content-Type': 'image/jpeg' },
					body: new Blob([], { type: 'image/jpeg' }),
				},
				{ sendAsJson: false },
			);

			await fileFetcher.uploadExternal(url);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const expectedFileState = expect.objectContaining({
				mediaType: 'image',
			});

			const fileState = await toPromise(fromObservable(fileObservable));
			expect(fileState).toEqual(expectedFileState);

			expect(fileStateStore.getState().files['upfront-id']).toEqual(expectedFileState);
		});

		it('should set throw an error when `getDimensionsFromBlob` throws an error ', async () => {
			const error = new Error('Test Error');
			(getDimensionsFromBlob as jest.Mock).mockImplementation(() => {
				throw error;
			});
			const { fileFetcher } = setup();
			fetchMock.mock(
				url,
				{
					headers: { 'Content-Type': 'image/jpeg' },
					body: new Blob([], { type: 'text/html' }),
				},
				{ sendAsJson: false },
			);

			await expect(fileFetcher.uploadExternal(url)).rejects.toEqual(error);
		});
	});

	describe('uploads without collection read access', () => {
		it.each(['pending', 'succeeded', 'failed'] as const)(
			'completes from a %s upload response without fetching items',
			async (processingStatus) => {
				passGate('platform_media_upload_without_read');
				const { fileFetcher, mediaStore, createUploadableFile, uploadFileUpfrontIds } = setup();
				let callbacks: UploadFileCallbacks | undefined;
				asMockFunction(uploadFile).mockImplementation((_file, _store, _ids, handlers) => {
					callbacks = handlers;
					return { cancel: jest.fn() };
				});
				const uploadedFile = {
					...createUploadableFile('photo.png', 'image/png', collectionName),
					skipRemoteFileState: true,
				};
				const localIds = { ...uploadFileUpfrontIds, id: `no-read-${processingStatus}` };
				const next = jest.fn();
				const complete = jest.fn();
				fileFetcher.upload(uploadedFile, undefined, localIds).subscribe({ next, complete });
				callbacks?.onUploadFinish(undefined, {
					data: {
						id: localIds.id,
						name: 'photo.png',
						size: 57,
						mimeType: 'image/png',
						mediaType: 'unknown',
						processingStatus,
						artifacts: {},
						representations: {},
					},
				});
				await sleep(1);
				expect(mediaStore.getItems).not.toHaveBeenCalled();
				expect(complete).toHaveBeenCalledTimes(1);
				expect(next).toHaveBeenLastCalledWith(
					expect.objectContaining({
						id: localIds.id,
						status:
							processingStatus === 'pending'
								? 'processing'
								: processingStatus === 'succeeded'
									? 'processed'
									: 'failed-processing',
						name: 'photo.png',
						size: 57,
						mediaType: 'image',
						occurrenceKey: uploadFileUpfrontIds.occurrenceKey,
						preview: { value: uploadedFile.content, origin: 'local' },
					}),
				);
				expect(fileStateStore.getState().files[localIds.id]).toEqual(next.mock.calls.at(-1)?.[0]);
			},
		);

		it('completes from local upload details without reading when the response is absent', async () => {
			passGate('platform_media_upload_without_read');
			const { fileFetcher, mediaStore, createUploadableFile, uploadFileUpfrontIds } = setup();
			const file = { ...createUploadableFile('photo.png', 'image/png'), skipRemoteFileState: true };
			const next = jest.fn();
			const complete = jest.fn();
			const error = jest.fn();
			fileFetcher
				.upload(file, undefined, uploadFileUpfrontIds)
				.subscribe({ next, complete, error });
			await sleep(1);
			expect(mediaStore.getItems).not.toHaveBeenCalled();
			expect(complete).toHaveBeenCalledTimes(1);
			expect(error).not.toHaveBeenCalled();
			expect(next).toHaveBeenLastCalledWith(
				expect.objectContaining({
					id: uploadFileUpfrontIds.id,
					name: file.name,
					mimeType: 'image/png',
					status: 'processing',
					preview: { value: file.content, origin: 'local' },
				}),
			);
			expect(fileStateStore.getState().files[uploadFileUpfrontIds.id]).toEqual(
				next.mock.calls.at(-1)?.[0],
			);
		});
	});

	describe('upload()', () => {
		it('should populate cache before upload finishes', async () => {
			const { fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();
			fileFetcher.upload(
				createUploadableFile('logo.png', 'image/png'),
				undefined,
				uploadFileUpfrontIds,
			);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const expectedFileState = expect.objectContaining({
				status: 'uploading',
				name: 'logo.png',
				size: 0,
				mediaType: 'image',
				mimeType: 'image/png',
				id: 'upfront-id',
				occurrenceKey: 'upfront-occurrence-key',
			});

			const fileState = await toPromise(fromObservable(fileObservable));
			expect(fileState).toEqual(
				expect.objectContaining({
					status: 'uploading',
					name: 'logo.png',
					size: 0,
					mediaType: 'image',
					mimeType: 'image/png',
					id: 'upfront-id',
					occurrenceKey: 'upfront-occurrence-key',
				}),
			);

			const storedFileState = fileStateStore.getState().files['upfront-id'];
			expect(storedFileState).toEqual(expectedFileState);
		});

		it('should be abortable', async () => {
			const { fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();
			const uploadController = new UploadController();

			asMockFunction(uploadFile).mockImplementation(
				(
					_1: UploadableFile,
					_2: MediaStore,
					_3: UploadableFileUpfrontIds,
					callbacks?: UploadFileCallbacks,
				) => {
					if (callbacks) {
						callbacks.onProgress(0);
						// eslint-disable-next-line @atlaskit/platform/no-set-immediate
						setImmediate(() => {
							callbacks.onProgress(0.5);
							callbacks.onProgress(1);
							callbacks.onUploadFinish();
						});
					}

					return {
						cancel: jest.fn(),
					};
				},
			);
			fileFetcher.upload(
				createUploadableFile('logo.png', 'image/png'),
				uploadController,
				uploadFileUpfrontIds,
			);

			uploadController.abort();

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}
			const expectedFileState = expect.objectContaining({
				status: 'uploading',
				progress: 0,
				name: 'logo.png',
				size: 0,
				mediaType: 'image',
				mimeType: 'image/png',
				id: 'upfront-id',
				occurrenceKey: 'upfront-occurrence-key',
			});

			const fileState = await toPromise(fromObservable(fileObservable));
			expect(fileState).toEqual(expectedFileState);

			const storedFileState = fileStateStore.getState().files['upfront-id'];
			expect(storedFileState).toEqual(expectedFileState);
		});

		it('should set preview on cache for that file', async () => {
			const { fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();

			fileFetcher.upload(
				createUploadableFile('logo.png', 'image/png'),
				undefined,
				uploadFileUpfrontIds,
			);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const fileState: any = await toPromise(fromObservable(fileObservable));

			const filePreview = fileState.preview;
			if (!filePreview) {
				return expect(filePreview).toBeDefined();
			}

			expect((await filePreview).value).toBeInstanceOf(Blob);

			const storedFileState: any = fileStateStore.getState().files['upfront-id'];
			expect(storedFileState.preview).toBeDefined();
		});

		it('should set the right mediaType', async () => {
			const { fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();

			fileFetcher.upload(
				createUploadableFile('logo.png', 'image/png'),
				undefined,
				uploadFileUpfrontIds,
			);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			const expectedFileState = expect.objectContaining({
				mediaType: 'image',
			});

			const fileState = await toPromise(fromObservable(fileObservable));
			expect(fileState).toEqual(expectedFileState);

			const storedFileState = fileStateStore.getState().files['upfront-id'];
			expect(storedFileState).toEqual(expectedFileState);
		});

		it('should emit @atlaskit/chunkinator errors through ReplaySubject', async () => {
			const { fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();

			const error = new Error('chunkinator any kind of error');

			asMockFunction(uploadFile).mockImplementation(
				(
					_1: UploadableFile,
					_2: MediaStore,
					_3: UploadableFileUpfrontIds,
					callbacks?: UploadFileCallbacks,
				) => {
					if (callbacks) {
						callbacks.onUploadFinish(error);
					}

					return {
						cancel: jest.fn(),
					};
				},
			);

			fileFetcher.upload(
				createUploadableFile('logo.png', 'image/png'),
				undefined,
				uploadFileUpfrontIds,
			);

			const fileObservable = getFileStreamsCache().get('upfront-id');
			if (!fileObservable) {
				return expect(fileObservable).toBeDefined();
			}

			try {
				await toPromise(fromObservable(fileObservable));
			} catch (err) {
				expect(err).toEqual(error);
			}
			const storedFileState = fileStateStore.getState().files['upfront-id'];
			expect(storedFileState).toEqual(expect.objectContaining(error));
		});

		it('should fetch remote processing states for files requiring remote preview', (done) => {
			const { mediaStore, fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();

			fileFetcher.upload(
				createUploadableFile('image.heic', 'image/heic'), // requires remote preview

				undefined,
				uploadFileUpfrontIds,
			);

			// eslint-disable-next-line @atlaskit/platform/no-set-immediate
			setImmediate(() => {
				expect(mediaStore.getItems).toHaveBeenCalledTimes(1);
				done();
			});
		});

		it(`should fetch remote processing states for files not requiring remote preview`, (done) => {
			const { mediaStore, fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();

			fileFetcher.upload(
				createUploadableFile('image.jpg', 'image/jpeg'), // doesn't require remote preview
				undefined,
				uploadFileUpfrontIds,
			);

			// eslint-disable-next-line @atlaskit/platform/no-set-immediate
			setImmediate(() => {
				expect(mediaStore.getItems).toHaveBeenCalledTimes(1);
				done();
			});
		});

		it(`should fetch remote processing states for files not supported by server`, (done) => {
			const { mediaStore, fileFetcher, createUploadableFile, uploadFileUpfrontIds } = setup();

			fileFetcher.upload(
				createUploadableFile('archive.zip', 'application/zip'), // not supported by server
				undefined,
				uploadFileUpfrontIds,
			);

			expect(isMimeTypeSupportedByServer('application/zip')).toEqual(false);

			// eslint-disable-next-line @atlaskit/platform/no-set-immediate
			setImmediate(() => {
				expect(mediaStore.getItems).toHaveBeenCalledTimes(1);
				done();
			});
		});

		it('should pass trace context to generateUploadableFileUpfrontIds and uploadFile', async () => {
			const { fileFetcher, createUploadableFile } = setup();
			asMock(uploadFile).mockClear();
			const collection = 'destination-collection';

			const traceContext = {
				traceId: 'some-trace-id',
				spanId: 'some-span-id',
			};

			await fileFetcher.upload(
				createUploadableFile('image.jpg', 'image/jpeg', collection), // doesn't require remote preview
				undefined,
				undefined,
				traceContext,
			);

			expect((fileFetcher as any).generateUploadableFileUpfrontIds).toHaveBeenCalledWith(
				collection,
				traceContext,
				0,
			);
			expect(asMock(uploadFile).mock.calls[0][4]).toBe(traceContext);
		});
	});

	describe('getVideoDurations()', () => {
		const processedVideoState = {
			id: 'some-id',
			status: 'processed',
			name: 'my video',
			size: 11222,
			mediaType: 'video',
			mimeType: 'mp4',
			artifacts: {
				'video.mp4': {
					url: '/video',
					processingStatus: 'succeeded',
				},
			},
			representations: {},
		} as const;

		const responseData =
			'AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAUQbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAEh0AAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAABDt0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAEh0AAAAAAAAAAAAAAAA=';

		it('should return duration of video when requested for valid video file', async () => {
			const fileStateStore = createMediaStore({
				files: { 'some-id': processedVideoState },
			});

			const mediaApi = createMockMediaStore(jest.fn());
			mediaApi.getArtifactURL = async () => 'http://some-api/file/id?somep-param';

			mediaApi.request = async () => {
				const arrayBuffer = Uint8Array.from(atob(responseData), (c) => c.charCodeAt(0));
				return new Response(arrayBuffer.buffer);
			};

			const fileFetcher = new FileFetcherImpl(mediaApi, fileStateStore);

			const durations = await fileFetcher.getVideoDurations([{ id: 'some-id' }]);

			expect(durations).toEqual({
				'some-id': 4,
			});
		});

		it.each([
			['file is not a video', { ...processedVideoState, mediaType: 'unknown' } as const],
			['file is not processed', { ...processedVideoState, status: 'processing' } as const],
			[
				'video does not have video.mp4 artifact',
				{ ...processedVideoState, artifacts: {} } as const,
			],
		])('should not return the duration when %s', async (_title, fileState) => {
			const fileStateStore = createMediaStore({
				files: { 'some-id': fileState },
			});

			const mediaApi = createMockMediaStore(jest.fn());
			mediaApi.getArtifactURL = async () => 'http://some-api/file/id?somep-param';

			mediaApi.request = async () => {
				const arrayBuffer = Uint8Array.from(atob(responseData), (c) => c.charCodeAt(0));
				return new Response(arrayBuffer.buffer);
			};

			const fileFetcher = new FileFetcherImpl(mediaApi, fileStateStore);

			const durations = await fileFetcher.getVideoDurations([{ id: 'some-id' }]);

			expect(durations).toEqual({});
		});

		it('should not return the duration of a file that is not a video', async () => {
			const fileStateStore = createMediaStore({
				files: { 'some-id': { ...processedVideoState } },
			});

			const mediaApi = createMockMediaStore(jest.fn());
			mediaApi.getArtifactURL = async () => 'http://some-api/file/id?somep-param';

			mediaApi.request = async () => {
				const arrayBuffer = Uint8Array.from(atob(responseData), (c) => c.charCodeAt(0));
				return new Response(arrayBuffer.buffer);
			};

			const fileFetcher = new FileFetcherImpl(mediaApi, fileStateStore);

			const durations = await fileFetcher.getVideoDurations([{ id: 'some-id' }]);

			expect(durations).toEqual({
				'some-id': 4,
			});
		});

		it('should return cached duration when mediaMetadata.duration is available', async () => {
			const videoStateWithDuration = {
				...processedVideoState,
				mediaMetadata: {
					duration: 120, // 2 minutes duration
				},
			};

			const fileStateStore = createMediaStore({
				files: { 'some-id': videoStateWithDuration },
			});

			const mediaApi = createMockMediaStore(jest.fn());
			const getArtifactURLSpy = jest.fn();
			const requestSpy = jest.fn();

			mediaApi.getArtifactURL = getArtifactURLSpy;
			mediaApi.request = requestSpy;

			const fileFetcher = new FileFetcherImpl(mediaApi, fileStateStore);

			const durations = await fileFetcher.getVideoDurations([{ id: 'some-id' }]);

			// Should return the cached duration from mediaMetadata
			expect(durations).toEqual({
				'some-id': 120,
			});

			// Should not make any API calls since duration is cached
			expect(getArtifactURLSpy).not.toHaveBeenCalled();
			expect(requestSpy).not.toHaveBeenCalled();
		});
	});

	describe('FileFetcherError', () => {
		it('should be identifiable', () => {
			const unknownError = new Error('unknown error');
			expect(isFileFetcherError(unknownError)).toBeFalsy();
			const fileFetcherError = new FileFetcherError('invalidFileId', { id: 'some-id' });
			expect(isFileFetcherError(fileFetcherError)).toBeTruthy();
		});

		it('should return the right arguments', () => {
			const fileFetcherError = new FileFetcherError('invalidFileId', {
				id: 'id',
				collectionName: 'collectionName',
				occurrenceKey: 'occurrenceKey',
			});
			expect(fileFetcherError.reason).toBe('invalidFileId');
			expect(fileFetcherError.metadata).toMatchObject({
				id: 'id',
				collectionName: 'collectionName',
				occurrenceKey: 'occurrenceKey',
			});
		});
	});

	describe('uploadArtifact', () => {
		it('should call mediaApi.uploadArtifact and return data', async () => {
			const { fileFetcher, mediaStore } = setup();
			const fileId = 'test-file-id';
			const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
			const params = {
				type: 'caption' as const,
				language: 'en',
			};
			const collectionName = 'test-collection';
			const traceContext = {
				traceId: 'test-trace-id',
				spanId: 'test-span-id',
			};

			const expectedResponse = {
				id: fileId,
				name: 'test.txt',
				mimeType: 'text/plain',
				processingStatus: 'succeeded',
				artifacts: {
					'test-artifact': {
						url: 'https://test-url.com/artifact',
					},
				},
				representations: {},
				size: 12,
			};

			(mediaStore.uploadArtifact as jest.Mock).mockResolvedValue({
				data: expectedResponse,
			});

			const result = await fileFetcher.uploadArtifact(
				fileId,
				file,
				params,
				collectionName,
				traceContext,
			);

			expect(mediaStore.uploadArtifact).toHaveBeenCalledWith(
				fileId,
				file,
				params,
				collectionName,
				traceContext,
			);
			expect(result).toEqual(expectedResponse);
		});

		it('should handle errors from mediaApi.uploadArtifact', async () => {
			const { fileFetcher, mediaStore } = setup();
			const fileId = 'test-file-id';
			const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
			const params = {
				type: 'caption' as const,
				language: 'en',
			};
			const collectionName = 'test-collection';
			const traceContext = {
				traceId: 'test-trace-id',
				spanId: 'test-span-id',
			};

			const error = new Error('Upload failed');
			(mediaStore.uploadArtifact as jest.Mock).mockRejectedValue(error);

			await expect(
				fileFetcher.uploadArtifact(fileId, file, params, collectionName, traceContext),
			).rejects.toThrow('Upload failed');

			expect(mediaStore.uploadArtifact).toHaveBeenCalledWith(
				fileId,
				file,
				params,
				collectionName,
				traceContext,
			);
		});
	});

	describe('deleteArtifact', () => {
		it('should call mediaApi.deleteArtifact and update file state', async () => {
			const { fileFetcher, mediaStore } = setup();
			const fileId = 'test-file-id';
			const artifactName = 'ugc_caption_en';
			const collectionName = 'test-collection';
			const traceContext = {
				traceId: 'test-trace-id',
				spanId: 'test-span-id',
			};

			// Mock initial file state with artifacts
			const initialFileState = {
				id: fileId,
				status: 'processed' as const,
				name: 'test-video.mp4',
				size: 1000,
				mediaType: 'video' as const,
				mimeType: 'video/mp4',
				artifacts: {
					'video.mp4': {
						url: 'https://test-url.com/video',
						processingStatus: 'succeeded' as const,
					},
					ugc_caption_en: {
						url: 'https://test-url.com/caption',
						createdAt: 1234567890,
						mimeType: 'text/vtt',
					},
				},
			};

			// Set initial state
			fileFetcher['store'].setState(() => ({
				files: {
					[fileId]: initialFileState,
				},
			}));

			(mediaStore.deleteArtifact as jest.Mock).mockResolvedValue(undefined);

			await fileFetcher.deleteArtifact(fileId, artifactName, collectionName, traceContext);

			expect(mediaStore.deleteArtifact).toHaveBeenCalledWith(
				fileId,
				artifactName,
				collectionName,
				traceContext,
			);

			// Verify that the artifact was removed from file state
			const updatedFileState = fileFetcher['store'].getState().files[fileId];
			// @ts-expect-error - TS18048 - 'updatedFileState' is possibly 'undefined'.
			expect(updatedFileState.status).toBe('processed');
			// @ts-expect-error - TS18048 - 'updatedFileState' is possibly 'undefined'.
			if (updatedFileState.status === 'processed') {
				// @ts-expect-error - TS18048 TS2339 - TS18048: 'updatedFileState' is possibly 'undefined'.; TS2339: Property 'artifacts' does not exist on type 'FileState'.
				expect(updatedFileState.artifacts).toEqual({
					'video.mp4': {
						url: 'https://test-url.com/video',
						processingStatus: 'succeeded',
					},
				});
				// @ts-expect-error - TS18048 TS2339 - TS18048: 'updatedFileState' is possibly 'undefined'.; TS2339: Property 'artifacts' does not exist on type 'FileState'.
				expect(updatedFileState.artifacts['ugc_caption_en']).toBeUndefined();
			}
		});

		it('should handle errors from mediaApi.deleteArtifact', async () => {
			const { fileFetcher, mediaStore } = setup();
			const fileId = 'test-file-id';
			const artifactName = 'ugc_caption_en';
			const collectionName = 'test-collection';
			const traceContext = {
				traceId: 'test-trace-id',
				spanId: 'test-span-id',
			};

			const error = new Error('Delete failed');
			(mediaStore.deleteArtifact as jest.Mock).mockRejectedValue(error);

			await expect(
				fileFetcher.deleteArtifact(fileId, artifactName, collectionName, traceContext),
			).rejects.toThrow('Delete failed');
		});
	});
});
