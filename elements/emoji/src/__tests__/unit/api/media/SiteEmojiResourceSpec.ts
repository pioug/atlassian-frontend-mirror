jest.mock('@atlaskit/media-client-react/get-media-client', () => ({
	...jest.requireActual('@atlaskit/media-client-react/get-media-client'),
	getMediaClient: jest.fn(),
}));

import { waitFor } from '@testing-library/react';
import fetchMock from 'fetch-mock/cjs/client';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill
import { Observable } from 'rxjs/Observable';
import * as sinon from 'sinon';

import * as MediaClientReactModule from '@atlaskit/media-client-react/get-media-client';
import type { FileState } from '@atlaskit/media-client/media-state';

import MediaEmojiCache from '../../../../api/media/MediaEmojiCache';
import SiteEmojiResource, {
	type EmojiProgress,
	type EmojiProgessCallback,
	type EmojiUploadResponse,
	mediaProportionOfProgress,
} from '../../../../api/media/SiteEmojiResource';
import TokenManager, { EXPIRES_AT_LATENCY_IN_SECONDS } from '../../../../api/media/TokenManager';
import type {
	EmojiDescription,
	EmojiServiceResponse,
	EmojiUpload,
	ImageRepresentation,
} from '../../../../types';
import { isMediaRepresentation } from '../../../../util/is-media-representation';
import { toEmojiId } from '../../../../util/to-emoji-id';
import {
	atlassianServiceEmojis,
	defaultMediaApiToken,
	expiresAt,
	missingMediaEmoji,
	missingMediaEmojiId,
	missingMediaServiceEmoji,
	siteServiceConfig,
	siteUrl,
	loadedMediaEmoji,
	loadedMediaEmojiWithLoadedAlt,
	loadedMediaEmojiWithoutAlt,
	standardBoomEmoji,
} from '../../_test-data';

class TestSiteEmojiResource extends SiteEmojiResource {
	constructor(tokenManager: TokenManager) {
		super(siteServiceConfig, defaultMediaApiToken());
		this.tokenManager = tokenManager;
	}
}

let mockGetMediaClient: jest.SpyInstance<(typeof MediaClientReactModule)['getMediaClient']> =
	MediaClientReactModule.getMediaClient as any;

const tokenReadUrl = `${siteUrl}/token/read`;
const tokenUploadUrl = `${siteUrl}/token/upload`;

describe('SiteEmojiResource', () => {
	afterEach(() => {
		fetchMock.restore();
		mockGetMediaClient.mockRestore();
	});

	describe('#uploadEmoji', () => {
		const upload: EmojiUpload = {
			name: 'Cheese',
			shortName: ':cheese:',
			filename: 'cheese.png',
			dataURL: 'data:image/png;base64,Y2hlZXNl',
			width: 20,
			height: 30,
		};

		const serviceResponse: EmojiUploadResponse = {
			emojis: [
				{
					id: 'emoji-id-234',
					shortName: upload.shortName,
					name: upload.name,
					fallback: upload.shortName,
					order: -1,
					type: 'SITE',
					category: 'CUSTOM',
					representation: {
						imagePath: 'http://media/123.png',
						width: 20,
						height: 30,
					},
					altRepresentations: {
						XXXHDPI: {
							imagePath: 'http://media/456.png',
							width: 40,
							height: 60,
						},
					},
					searchable: true,
				},
			],
		};

		const setup = (status = 'processed') => {
			const uploadFile = jest.fn().mockReturnValue(
				new Observable((observer) => {
					window.setTimeout(() => {
						// We need it due rxjs sync unsubscription
						observer.next({
							id: '123',
							name: 'some-name',
							size: 1,
							status,
						});
					});
				}),
			);
			const getFileState = jest.fn().mockReturnValue(
				new Observable((observer) => {
					window.setTimeout(() => {
						observer.next({
							id: '123',
							name: 'some-name',
							size: 1,
							status,
						});
					});
				}),
			);
			const uploadExternalFile = jest.fn().mockResolvedValue({
				uploadableFileUpfrontIds: {
					id: '123',
					occurrenceKey: 'occurrence-key',
				},
				mimeType: 'image/png',
				dimensions: {
					width: 20,
					height: 30,
				},
			});

			mockGetMediaClient.mockReturnValue({
				// @ts-ignore This violated type definition upgrade of @types/jest to v24.0.18 & ts-jest v24.1.0.
				//See BUILDTOOLS-210-clean: https://bitbucket.org/atlassian/atlaskit-mk-2/pull-requests/7178/buildtools-210-clean/diff
				file: { upload: uploadFile, uploadExternal: uploadExternalFile, getFileState },
			});

			return { uploadFile, uploadExternalFile, getFileState };
		};

		describe('successful upload', () => {
			const testUploadStatuses = ['processing', 'processed'];

			const assertEmojiUploadSucceeded = (emoji: EmojiDescription) => {
				// @ts-expect-error - TS2339 - Value may be undefined.
				const { altRepresentations, ...serviceEmoji } = serviceResponse.emojis[0];
				expect(emoji).toEqual({
					...serviceEmoji,
					representation: {
						mediaPath: 'http://media/123.png',
						width: 20,
						height: 30,
					},
					altRepresentation: {
						mediaPath: 'http://media/456.png',
						width: 40,
						height: 60,
					},
				});

				const uploadEmojiCalls = fetchMock.calls('emoji-upload');
				expect(uploadEmojiCalls).toHaveLength(1);
				const options = uploadEmojiCalls[0][1];
				const body = JSON.parse(options.body);
				const { shortName, name, width, height } = upload;
				expect(body).toEqual({
					shortName,
					name,
					width,
					height,
					fileId: '123',
				});
			};

			describe('media file upload request includes size', () => {
				testUploadStatuses.forEach((status) => {
					it(`uses mediaClient.file.uploadExternal when upload status is: ${status}`, () => {
						const { uploadFile, uploadExternalFile, getFileState } = setup(status);
						const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
						const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

						fetchMock.post({
							matcher: siteServiceConfig.url,
							response: {
								body: serviceResponse,
							},
							name: 'emoji-upload',
						});

						tokenManagerStub.getToken.returns(Promise.resolve(defaultMediaApiToken()));

						const uploadPromise = siteEmojiResource.uploadEmoji(upload).then((emoji) => {
							assertEmojiUploadSucceeded(emoji);
							expect(uploadFile).not.toHaveBeenCalled();
							expect(uploadExternalFile).toHaveBeenCalledTimes(1);
							expect(uploadExternalFile).toHaveBeenCalledWith(
								'data:image/png;base64,Y2hlZXNl',
								'emoji-collection',
								undefined,
								true,
							);
							expect(getFileState).toHaveBeenCalledTimes(1);
							expect(getFileState).toHaveBeenCalledWith('123', {
								collectionName: 'emoji-collection',
							});
						});

						return uploadPromise;
					});
				});
			});
		});

		it('uploadExternal error to media', () => {
			const uploadFile = jest.fn();
			const uploadExternalFile = jest.fn().mockRejectedValue('upload_fail');
			const getFileState = jest.fn();

			mockGetMediaClient.mockReturnValue({
				// @ts-ignore This violated type definition upgrade of @types/jest to v24.0.18 & ts-jest v24.1.0.
				//See BUILDTOOLS-210-clean: https://bitbucket.org/atlassian/atlaskit-mk-2/pull-requests/7178/buildtools-210-clean/diff
				file: { upload: uploadFile, uploadExternal: uploadExternalFile, getFileState },
			});

			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			fetchMock.post({
				matcher: siteServiceConfig.url,
				response: {
					body: serviceResponse,
				},
				name: 'emoji-upload',
			});

			tokenManagerStub.getToken.returns(Promise.resolve(defaultMediaApiToken()));

			const uploadPromise = siteEmojiResource.uploadEmoji(upload).catch((error) => {
				expect(uploadFile).not.toHaveBeenCalled();
				expect(uploadExternalFile).toHaveBeenCalledTimes(1);
				expect(uploadExternalFile).toHaveBeenCalledWith(
					'data:image/png;base64,Y2hlZXNl',
					'emoji-collection',
					undefined,
					true,
				);
				expect(getFileState).not.toHaveBeenCalled();

				const uploadEmojiCalls = fetchMock.calls('emoji-upload');
				expect(uploadEmojiCalls).toHaveLength(0);
				expect(error).toEqual('upload_fail');
			});

			return uploadPromise;
		});

		it('uploadExternal file state error to media', () => {
			const uploadFile = jest.fn();
			const uploadExternalFile = jest.fn().mockResolvedValue({
				uploadableFileUpfrontIds: {
					id: '123',
					occurrenceKey: 'occurrence-key',
				},
				mimeType: 'image/png',
				dimensions: {
					width: 20,
					height: 30,
				},
			});
			const getFileState = jest.fn().mockReturnValue(
				new Observable((observer) => {
					observer.error('upload_fail');
				}),
			);

			mockGetMediaClient.mockReturnValue({
				// @ts-ignore This violated type definition upgrade of @types/jest to v24.0.18 & ts-jest v24.1.0.
				//See BUILDTOOLS-210-clean: https://bitbucket.org/atlassian/atlaskit-mk-2/pull-requests/7178/buildtools-210-clean/diff
				file: { upload: uploadFile, uploadExternal: uploadExternalFile, getFileState },
			});

			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			fetchMock.post({
				matcher: siteServiceConfig.url,
				response: {
					body: serviceResponse,
				},
				name: 'emoji-upload',
			});

			tokenManagerStub.getToken.returns(Promise.resolve(defaultMediaApiToken()));

			const uploadPromise = siteEmojiResource.uploadEmoji(upload).catch((error) => {
				expect(uploadFile).not.toHaveBeenCalled();
				expect(uploadExternalFile).toHaveBeenCalledTimes(1);
				expect(getFileState).toHaveBeenCalledTimes(1);

				const uploadEmojiCalls = fetchMock.calls('emoji-upload');
				expect(uploadEmojiCalls).toHaveLength(0);
				expect(error).toEqual('upload_fail');
			});

			return uploadPromise;
		});

		it('upload error to emoji service', () => {
			const { uploadFile, uploadExternalFile, getFileState } = setup();
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			fetchMock.post({
				matcher: siteServiceConfig.url,
				response: 400,
				name: 'emoji-upload',
			});

			tokenManagerStub.getToken.returns(Promise.resolve(defaultMediaApiToken()));

			const uploadPromise = siteEmojiResource.uploadEmoji(upload).catch((error) => {
				expect(uploadFile).not.toHaveBeenCalled();
				expect(uploadExternalFile).toHaveBeenCalledTimes(1);
				expect(getFileState).toHaveBeenCalledTimes(1);

				const uploadEmojiCalls = fetchMock.calls('emoji-upload');
				expect(uploadEmojiCalls).toHaveLength(1);
				expect(error).toEqual('Bad Request');
				const options = uploadEmojiCalls[0][1];
				const body = JSON.parse(options.body);
				const { shortName, name, width, height } = upload;
				expect(body).toEqual({
					shortName,
					name,
					width,
					height,
					fileId: '123',
				});
			});

			return uploadPromise;
		});

		it('uploadExternal media progress events', async () => {
			const uploadFile = jest.fn();
			const uploadExternalFile = jest.fn().mockResolvedValue({
				uploadableFileUpfrontIds: {
					id: '123',
					occurrenceKey: 'occurrence-key',
				},
				mimeType: 'image/png',
				dimensions: {
					width: 20,
					height: 30,
				},
			});
			const getFileState = jest.fn().mockReturnValue(
				new Observable<FileState>((observer) => {
					observer.next({
						id: '123',
						name: 'some-name',
						size: 1,
						status: 'uploading',
						progress: 0.5,
						mediaType: 'image',
						mimeType: 'image/png',
					});
				}),
			);

			mockGetMediaClient.mockReturnValue({
				// @ts-ignore This violated type definition upgrade of @types/jest to v24.0.18 & ts-jest v24.1.0.
				//See BUILDTOOLS-210-clean: https://bitbucket.org/atlassian/atlaskit-mk-2/pull-requests/7178/buildtools-210-clean/diff
				file: { upload: uploadFile, uploadExternal: uploadExternalFile, getFileState },
			});
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			tokenManagerStub.getToken.returns(Promise.resolve(defaultMediaApiToken()));

			let progress: EmojiProgress | undefined;
			const progressCallback: EmojiProgessCallback = (progressUpdate) => {
				progress = progressUpdate;
			};

			siteEmojiResource.uploadEmoji(upload, false, progressCallback);

			const portion = 0.5;
			await waitFor(() => expect(progress).toBeDefined());
			expect(progress!.percent).toBeLessThan(portion);
			expect(progress!.percent).toEqual(portion * mediaProportionOfProgress);
		});
	});

	describe('#generateTokenisedMediaURLS', () => {
		let tokenManagerStub: any;
		beforeEach(() => {
			tokenManagerStub = sinon.createStubInstance(TokenManager);
			tokenManagerStub.getToken.returns({
				clientId: 'foo',
				jwt: 'bar',
			});
		});
		it('tokenises mediaPath of representation and altRepresentatio with media jwt and client id', async () => {
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const { representation, altRepresentation } =
				await siteEmojiResource.generateTokenisedMediaURLS(
					loadedMediaEmojiWithLoadedAlt.representation,
					loadedMediaEmojiWithLoadedAlt.altRepresentation,
				);

			expect(tokenManagerStub.getToken.calledOnce).toBeTruthy();
			expect(isMediaRepresentation(representation)).toEqual(true);
			expect(isMediaRepresentation(altRepresentation)).toEqual(true);

			if (isMediaRepresentation(representation) && isMediaRepresentation(altRepresentation)) {
				expect(representation.mediaPath).toContain('token=bar&client=foo');
				expect(altRepresentation.mediaPath).toContain('token=bar&client=foo');
				expect(representation.width).toEqual(24);
				expect(altRepresentation.width).toEqual(48);
			}
		});

		it('tokenises mediaPath of representation with media jwt and client id', async () => {
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const { representation, altRepresentation } =
				await siteEmojiResource.generateTokenisedMediaURLS(
					loadedMediaEmojiWithoutAlt.representation,
				);

			expect(tokenManagerStub.getToken.calledOnce).toBeTruthy();
			expect(isMediaRepresentation(representation)).toEqual(true);
			expect(altRepresentation).toBeUndefined();

			if (isMediaRepresentation(representation)) {
				expect(representation.mediaPath).toContain('token=bar&client=foo');
			}
		});

		it('returns original representation if token manager fails to get token', async () => {
			tokenManagerStub.getToken.returns(Promise.reject('failed'));
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const { representation, altRepresentation } =
				await siteEmojiResource.generateTokenisedMediaURLS(
					loadedMediaEmojiWithoutAlt.representation,
				);

			expect(isMediaRepresentation(representation)).toEqual(true);
			expect(altRepresentation).toBeUndefined();

			if (isMediaRepresentation(representation)) {
				expect(representation.mediaPath).not.toContain('token=');
				expect(representation.mediaPath).not.toContain('client=');
			}
		});

		it('returns original representation and does not call getToken if representation is not media', async () => {
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const { representation } = await siteEmojiResource.generateTokenisedMediaURLS(
				standardBoomEmoji.represenetation,
			);

			expect(tokenManagerStub.getToken.calledOnce).toBeFalsy();
			expect(isMediaRepresentation(representation)).toEqual(false);
		});
	});

	describe('#prepareForUpload', () => {
		it('prepareForUpload initiates request for new token from server', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const getTokenStub = tokenManagerStub.getToken;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			siteEmojiResource.prepareForUpload();
			expect(getTokenStub.called).toBeTruthy();
		});
	});

	describe('#deleteEmoji', () => {
		it('Deleting an emoji calls the site emoji service', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			fetchMock.delete({
				matcher: `${siteServiceConfig.url}/${missingMediaEmoji.id}`,
				response: '204',
				name: 'delete-site-emoji',
			});

			return siteEmojiResource.deleteEmoji(missingMediaEmoji).then(() => {
				const deleteEmojiCalls = fetchMock.calls('delete-site-emoji');
				expect(deleteEmojiCalls.length).toEqual(1);
			});
		});

		it('Delete works for emoji with mediaRepresentation', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			fetchMock.delete({
				matcher: `${siteServiceConfig.url}/${missingMediaEmoji.id}`,
				response: '204',
				name: 'delete-site-emoji',
			});

			return siteEmojiResource.deleteEmoji(missingMediaEmoji).then((response) => {
				expect(response).toBeTruthy();
			});
		});

		it('Deleting an emoji works for CUSTOM emoji with dataURL imgPath', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			fetchMock.delete({
				matcher: `${siteServiceConfig.url}/${loadedMediaEmoji.id}`,
				response: '204',
				name: 'delete-site-emoji',
			});

			return siteEmojiResource.deleteEmoji(loadedMediaEmoji).then((response) => {
				expect(response).toBeTruthy();
			});
		});

		it('Deleting a custom emoji fails for non-CUSTOM category', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const emoji = {
				...loadedMediaEmoji,
				category: 'PEOPLE',
			};

			fetchMock.delete({
				matcher: `${siteServiceConfig.url}/${emoji.id}`,
				response: '204',
				name: 'delete-site-emoji',
			});

			return siteEmojiResource.deleteEmoji(emoji).catch((status) => expect(status).toEqual(false));
		});

		it('Deleting a loaded emoji fails for non-dataURL imgPath', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const rep = loadedMediaEmoji.representation as ImageRepresentation;
			const emoji = {
				...loadedMediaEmoji,
				representation: {
					imagePath: 'https://path-to-image.png',
					height: rep.height,
					width: rep.width,
				},
			};

			fetchMock.delete({
				matcher: `${siteServiceConfig.url}/${emoji.id}`,
				response: '204',
				name: 'delete-site-emoji',
			});

			return siteEmojiResource.deleteEmoji(emoji).catch((status) => expect(status).toEqual(false));
		});
	});

	describe('#findEmoji', () => {
		it('Emoji found', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			const serviceResponse: EmojiServiceResponse = {
				emojis: [missingMediaServiceEmoji],
				meta: {
					mediaApiToken: defaultMediaApiToken(),
				},
			};

			fetchMock.mock({
				method: 'GET',
				matcher: 'end:?altScale=XXXHDPI&preferredRepresentation=IMAGE',
				response: serviceResponse,
				name: 'fetch-site-emoji',
			});

			return siteEmojiResource.findEmoji(missingMediaEmojiId).then((emoji) => {
				expect(emoji).not.toEqual(undefined);
				expect(emoji).toEqual(missingMediaEmoji);
				const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
				expect(fetchSiteEmojiCalls).toHaveLength(1);
			});
		});

		it('Emoji not found', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			const serviceResponse: EmojiServiceResponse = {
				emojis: [],
				meta: {
					mediaApiToken: defaultMediaApiToken(),
				},
			};

			fetchMock.mock({
				method: 'GET',
				matcher: 'end:?altScale=XXXHDPI&preferredRepresentation=IMAGE',
				response: serviceResponse,
				name: 'fetch-site-emoji',
			});

			return siteEmojiResource.findEmoji(missingMediaEmojiId).then((emoji) => {
				expect(emoji).toEqual(undefined);
				const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
				expect(fetchSiteEmojiCalls).toHaveLength(1);
			});
		});

		it('Returns emojis of non-site type', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const atlassianEmoji = atlassianServiceEmojis.emojis[0];
			const atlassianId = toEmojiId(atlassianEmoji as EmojiDescription);

			const serviceResponse: EmojiServiceResponse = {
				emojis: [atlassianEmoji],
				meta: {
					mediaApiToken: defaultMediaApiToken(),
				},
			};

			fetchMock.mock({
				method: 'GET',
				matcher: 'end:?altScale=XXXHDPI&preferredRepresentation=IMAGE',
				response: serviceResponse,
				name: 'fetch-site-emoji',
			});

			return siteEmojiResource.findEmoji(atlassianId).then((emoji) => {
				expect(emoji!.shortName).toEqual(atlassianEmoji.shortName);
				const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
				expect(fetchSiteEmojiCalls).toHaveLength(1);
			});
		});

		it('Request error', () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

			fetchMock.mock({
				method: 'GET',
				matcher: 'end:?altScale=XXXHDPI&preferredRepresentation=IMAGE',
				response: 403,
				name: 'fetch-site-emoji',
			});
			return siteEmojiResource.findEmoji(missingMediaEmojiId).then((emoji) => {
				expect(emoji).toEqual(undefined);
				const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
				expect(fetchSiteEmojiCalls).toHaveLength(1);
			});
		});

		it('rejects without calling the service when the emoji id has no id', async () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			fetchMock.mock({ matcher: '*', response: 200, name: 'any-request' });

			await expect(siteEmojiResource.findEmoji({ shortName: ':no-id:' })).rejects.toEqual(false);
			await expect(siteEmojiResource.findEmoji({ shortName: ':no-id:', id: '' })).rejects.toEqual(
				false,
			);
			expect(fetchMock.calls('any-request')).toHaveLength(0);
		});

		it('URL encodes the emoji id in the request path', async () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const serviceResponse: EmojiServiceResponse = {
				emojis: [missingMediaServiceEmoji],
			};
			fetchMock.mock({
				method: 'GET',
				matcher: '*',
				response: serviceResponse,
				name: 'fetch-site-emoji',
			});

			await siteEmojiResource.findEmoji({ shortName: ':odd:', id: 'odd id/with?chars' });

			const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
			expect(fetchSiteEmojiCalls).toHaveLength(1);
			expect(fetchSiteEmojiCalls[0][0]).toContain('/odd%20id%2Fwith%3Fchars?');
		});

		it('returns the first emoji when the service returns more than one', async () => {
			const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
			const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			const serviceResponse: EmojiServiceResponse = {
				emojis: [missingMediaServiceEmoji, atlassianServiceEmojis.emojis[0]],
				meta: {
					mediaApiToken: defaultMediaApiToken(),
				},
			};
			fetchMock.mock({
				method: 'GET',
				matcher: 'end:?altScale=XXXHDPI&preferredRepresentation=IMAGE',
				response: serviceResponse,
				name: 'fetch-site-emoji',
			});

			await expect(siteEmojiResource.findEmoji(missingMediaEmojiId)).resolves.toEqual(
				missingMediaEmoji,
			);
		});
	});

	describe('additional coverage', () => {
		const mediaPath = 'https://media.example.com/file/abc/image';
		const altMediaPath = 'https://media.example.com/file/abc-alt/image';

		const mediaEmoji: EmojiDescription = {
			id: 'media-emoji-id',
			shortName: ':media-emoji:',
			type: 'SITE',
			category: 'CUSTOM',
			searchable: true,
			representation: { mediaPath, width: 24, height: 24 },
			altRepresentation: { mediaPath: altMediaPath, width: 48, height: 48 },
		};

		const imageEmoji: EmojiDescription = {
			id: 'image-emoji-id',
			shortName: ':image-emoji:',
			type: 'ATLASSIAN',
			category: 'ATLASSIAN',
			searchable: true,
			representation: {
				imagePath: 'https://emoji.example.com/image.png',
				width: 24,
				height: 24,
			},
		};

		describe('#constructor', () => {
			it('uses the supplied media api token as the read token without requesting a new one', async () => {
				fetchMock.mock({ matcher: '*', response: 500, name: 'any-request' });
				const siteEmojiResource = new SiteEmojiResource(siteServiceConfig, defaultMediaApiToken());

				const { representation } = await siteEmojiResource.generateTokenisedMediaURLS(
					mediaEmoji.representation,
				);

				const token = defaultMediaApiToken();
				const params = new URL((representation as any).mediaPath).searchParams;
				expect(params.get('token')).toEqual(token.jwt);
				expect(params.get('client')).toEqual(token.clientId);
				expect(fetchMock.calls('any-request')).toHaveLength(0);
			});
		});

		describe('#generateTokenisedMediaURLS', () => {
			let tokenManagerStub: any;
			let siteEmojiResource: SiteEmojiResource;

			beforeEach(() => {
				tokenManagerStub = sinon.createStubInstance(TokenManager);
				tokenManagerStub.getToken.returns(Promise.resolve({ clientId: 'foo', jwt: 'bar' }));
				siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);
			});

			it('requests the read token', async () => {
				await siteEmojiResource.generateTokenisedMediaURLS(mediaEmoji.representation);

				expect(tokenManagerStub.getToken.calledOnce).toEqual(true);
				expect(tokenManagerStub.getToken.firstCall.args).toEqual(['read']);
			});

			it('replaces stale token and client query parameters instead of duplicating them', async () => {
				const { representation } = await siteEmojiResource.generateTokenisedMediaURLS({
					mediaPath: `${mediaPath}?token=stale&client=old&width=64`,
					width: 24,
					height: 24,
				});

				const params = new URL((representation as any).mediaPath).searchParams;
				expect(params.getAll('token')).toEqual(['bar']);
				expect(params.getAll('client')).toEqual(['foo']);
				expect(params.get('width')).toEqual('64');
			});

			it('leaves a media path that already has the current token and client unchanged', async () => {
				const tokenisedPath = `${mediaPath}?token=bar&client=foo`;

				const { representation } = await siteEmojiResource.generateTokenisedMediaURLS({
					mediaPath: tokenisedPath,
					width: 24,
					height: 24,
				});

				expect(representation).toEqual({ mediaPath: tokenisedPath, width: 24, height: 24 });
			});

			it('keeps the dimensions and does not mutate the supplied representations', async () => {
				const representation = { mediaPath, width: 24, height: 24 };
				const altRepresentation = { mediaPath: altMediaPath, width: 48, height: 48 };

				const result = await siteEmojiResource.generateTokenisedMediaURLS(
					representation,
					altRepresentation,
				);

				expect(result).toEqual({
					representation: { mediaPath: `${mediaPath}?token=bar&client=foo`, width: 24, height: 24 },
					altRepresentation: {
						mediaPath: `${altMediaPath}?token=bar&client=foo`,
						width: 48,
						height: 48,
					},
				});
				expect(representation).toEqual({ mediaPath, width: 24, height: 24 });
				expect(altRepresentation).toEqual({ mediaPath: altMediaPath, width: 48, height: 48 });
			});

			it('only tokenises the representation when the alt representation is not media', async () => {
				const altRepresentation = {
					imagePath: 'https://emoji.example.com/alt.png',
					width: 48,
					height: 48,
				};

				const result = await siteEmojiResource.generateTokenisedMediaURLS(
					mediaEmoji.representation,
					altRepresentation,
				);

				expect(result.representation).toEqual({
					mediaPath: `${mediaPath}?token=bar&client=foo`,
					width: 24,
					height: 24,
				});
				expect(result.altRepresentation).toBe(altRepresentation);
			});

			it('returns the original representations when a media path is not a valid absolute url', async () => {
				const representation = { mediaPath: '/relative/media/path', width: 24, height: 24 };
				const altRepresentation = { mediaPath: altMediaPath, width: 48, height: 48 };

				const result = await siteEmojiResource.generateTokenisedMediaURLS(
					representation,
					altRepresentation,
				);

				expect(result.representation).toBe(representation);
				expect(result.altRepresentation).toBe(altRepresentation);
			});

			it('returns undefined representations without requesting a token when there is no representation', async () => {
				const result = await siteEmojiResource.generateTokenisedMediaURLS(undefined);

				expect(result).toEqual({ representation: undefined, altRepresentation: undefined });
				expect(tokenManagerStub.getToken.called).toEqual(false);
			});
		});

		describe('#loadMediaEmoji', () => {
			let loadEmojiSpy: jest.SpyInstance;
			let siteEmojiResource: SiteEmojiResource;

			beforeEach(() => {
				loadEmojiSpy = jest.spyOn(MediaEmojiCache.prototype, 'loadEmoji');
				siteEmojiResource = new TestSiteEmojiResource(
					sinon.createStubInstance(TokenManager) as any,
				);
			});

			afterEach(() => {
				loadEmojiSpy.mockRestore();
			});

			it('throws for an emoji that is not a media emoji', () => {
				expect(() => siteEmojiResource.loadMediaEmoji(imageEmoji)).toThrow(
					'Only supported for media emoji',
				);
				expect(loadEmojiSpy).not.toHaveBeenCalled();
			});

			it('throws for a media emoji that has already been loaded as an image', () => {
				expect(() => siteEmojiResource.loadMediaEmoji(loadedMediaEmoji)).toThrow(
					'Only supported for media emoji',
				);
			});

			it('returns the emoji loaded synchronously by the media emoji cache', () => {
				loadEmojiSpy.mockReturnValue(loadedMediaEmoji);

				expect(siteEmojiResource.loadMediaEmoji(mediaEmoji)).toBe(loadedMediaEmoji);
				expect(loadEmojiSpy).toHaveBeenCalledWith(mediaEmoji, undefined);
			});

			it('returns the promise from the media emoji cache and passes on useAlt', async () => {
				loadEmojiSpy.mockReturnValue(Promise.resolve(loadedMediaEmoji));

				await expect(siteEmojiResource.loadMediaEmoji(mediaEmoji, true)).resolves.toBe(
					loadedMediaEmoji,
				);
				expect(loadEmojiSpy).toHaveBeenCalledWith(mediaEmoji, true);
			});
		});

		describe('#optimisticRendering', () => {
			let optimisticRenderingSpy: jest.SpyInstance;
			let siteEmojiResource: SiteEmojiResource;

			beforeEach(() => {
				optimisticRenderingSpy = jest.spyOn(MediaEmojiCache.prototype, 'optimisticRendering');
				siteEmojiResource = new TestSiteEmojiResource(
					sinon.createStubInstance(TokenManager) as any,
				);
			});

			afterEach(() => {
				optimisticRenderingSpy.mockRestore();
			});

			it('throws for an emoji that is not a media emoji', () => {
				expect(() => siteEmojiResource.optimisticRendering(imageEmoji)).toThrow(
					'Only supported for media emoji',
				);
				expect(optimisticRenderingSpy).not.toHaveBeenCalled();
			});

			it('throws when useAlt is true and the alt representation is not media', () => {
				const emoji: EmojiDescription = { ...mediaEmoji, altRepresentation: undefined };

				expect(() => siteEmojiResource.optimisticRendering(emoji, true)).toThrow(
					'Only supported for media emoji',
				);
				expect(optimisticRenderingSpy).not.toHaveBeenCalled();
			});

			it('asks the media emoji cache using the media path of the representation', () => {
				optimisticRenderingSpy.mockReturnValue(true);

				expect(siteEmojiResource.optimisticRendering(mediaEmoji)).toEqual(true);
				expect(optimisticRenderingSpy).toHaveBeenCalledTimes(1);
				expect(optimisticRenderingSpy).toHaveBeenCalledWith(mediaPath);
			});

			it('asks the media emoji cache using the media path of the alt representation when useAlt is true', () => {
				optimisticRenderingSpy.mockReturnValue(false);

				expect(siteEmojiResource.optimisticRendering(mediaEmoji, true)).toEqual(false);
				expect(optimisticRenderingSpy).toHaveBeenCalledWith(altMediaPath);
			});

			it('returns the promise from the media emoji cache while the cache is initialising', async () => {
				optimisticRenderingSpy.mockReturnValue(Promise.resolve(true));

				await expect(siteEmojiResource.optimisticRendering(mediaEmoji)).resolves.toEqual(true);
			});
		});

		describe('#uploadEmoji', () => {
			const upload: EmojiUpload = {
				name: 'Cheese',
				shortName: ':cheese:',
				filename: 'cheese.png',
				dataURL: 'data:image/png;base64,Y2hlZXNl',
				width: 20,
				height: 30,
			};

			const serviceEmoji = {
				id: 'emoji-id-234',
				shortName: upload.shortName,
				name: upload.name,
				fallback: upload.shortName,
				order: -1,
				type: 'SITE',
				category: 'CUSTOM',
				representation: {
					imagePath: 'http://media/123.png',
					width: 20,
					height: 30,
				},
				searchable: true,
			};

			const setupMediaClient = (states: Array<Partial<FileState>>) => {
				const unsubscribe = jest.fn();
				const uploadExternal = jest.fn().mockResolvedValue({
					uploadableFileUpfrontIds: { id: '123', occurrenceKey: 'occurrence-key' },
					mimeType: 'image/png',
					dimensions: { width: 20, height: 30 },
				});
				const getFileState = jest.fn().mockReturnValue(
					new Observable((observer) => {
						// emit asynchronously so the subscription exists when the states are handled
						window.setTimeout(() => {
							states.forEach((state) => observer.next({ id: '123', ...state }));
						});
						return unsubscribe;
					}),
				);
				mockGetMediaClient.mockReturnValue({
					// @ts-ignore partial media client used for testing
					file: { uploadExternal, getFileState },
				});
				return { uploadExternal, getFileState, unsubscribe };
			};

			const createResource = (
				uploadToken: Promise<any> = Promise.resolve(defaultMediaApiToken()),
			) => {
				const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
				tokenManagerStub.getToken.returns(uploadToken);
				return {
					tokenManagerStub,
					siteEmojiResource: new TestSiteEmojiResource(tokenManagerStub),
				};
			};

			const mockEmojiService = (response: any) =>
				fetchMock.post({
					matcher: siteServiceConfig.url,
					response,
					name: 'emoji-upload',
				});

			it('requests an upload token without forcing a refresh by default', async () => {
				setupMediaClient([{ status: 'processed' }]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource, tokenManagerStub } = createResource();

				await siteEmojiResource.uploadEmoji(upload);

				expect(tokenManagerStub.getToken.callCount).toEqual(1);
				expect(tokenManagerStub.getToken.firstCall.args).toEqual(['upload', false]);
			});

			it('forces a refresh of the upload token when retrying', async () => {
				setupMediaClient([{ status: 'processed' }]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource, tokenManagerStub } = createResource();

				await siteEmojiResource.uploadEmoji(upload, true);

				expect(tokenManagerStub.getToken.firstCall.args).toEqual(['upload', true]);
			});

			it('creates the media client with the credentials of the upload token', async () => {
				setupMediaClient([{ status: 'processed' }]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const uploadToken = {
					...defaultMediaApiToken(),
					url: 'https://media.example.com',
					clientId: 'upload-client',
					jwt: 'upload-jwt',
				};
				const { siteEmojiResource } = createResource(Promise.resolve(uploadToken));

				await siteEmojiResource.uploadEmoji(upload);

				expect(mockGetMediaClient).toHaveBeenCalledTimes(1);
				const mediaClientConfig: any = mockGetMediaClient.mock.calls[0][0];
				expect(mediaClientConfig.useSha256ForUploads).toEqual(true);
				await expect(mediaClientConfig.authProvider()).resolves.toEqual({
					clientId: 'upload-client',
					token: 'upload-jwt',
					baseUrl: 'https://media.example.com',
				});
			});

			it('rejects without uploading when the upload token cannot be loaded', async () => {
				const { uploadExternal } = setupMediaClient([{ status: 'processed' }]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource } = createResource(Promise.reject('no upload token'));

				await expect(siteEmojiResource.uploadEmoji(upload)).rejects.toEqual('no upload token');
				expect(mockGetMediaClient).not.toHaveBeenCalled();
				expect(uploadExternal).not.toHaveBeenCalled();
				expect(fetchMock.calls('emoji-upload')).toHaveLength(0);
			});

			it('rejects when the emoji service does not return the uploaded emoji', async () => {
				setupMediaClient([{ status: 'processed' }]);
				mockEmojiService({ body: { emojis: [] } });
				const { siteEmojiResource } = createResource();

				await expect(siteEmojiResource.uploadEmoji(upload)).rejects.toThrow(
					'No emoji returns from upload. Upload failed.',
				);
				expect(fetchMock.calls('emoji-upload')).toHaveLength(1);
			});

			it('resolves a media emoji without an alt representation when the service returns none', async () => {
				setupMediaClient([{ status: 'processed' }]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource } = createResource();

				const emoji = await siteEmojiResource.uploadEmoji(upload);

				expect(emoji).toEqual({
					...serviceEmoji,
					representation: { mediaPath: 'http://media/123.png', width: 20, height: 30 },
				});
				expect('altRepresentation' in emoji).toEqual(false);
			});

			it('reports each uploading state to the progress callback before resolving', async () => {
				setupMediaClient([
					{ status: 'uploading', progress: 0.2 },
					{ status: 'uploading', progress: 1 },
					{ status: 'processing' },
				]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource } = createResource();
				const progressCallback = jest.fn();

				const emoji = await siteEmojiResource.uploadEmoji(upload, false, progressCallback);

				expect(emoji.id).toEqual(serviceEmoji.id);
				expect(progressCallback).toHaveBeenCalledTimes(2);
				expect(progressCallback.mock.calls[0][0].percent).toBeCloseTo(
					0.2 * mediaProportionOfProgress,
				);
				expect(progressCallback.mock.calls[1][0].percent).toBeCloseTo(mediaProportionOfProgress);
			});

			it('ignores uploading states when no progress callback is supplied', async () => {
				setupMediaClient([{ status: 'uploading', progress: 0.5 }, { status: 'processed' }]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource } = createResource();

				const emoji = await siteEmojiResource.uploadEmoji(upload);

				expect(emoji.id).toEqual(serviceEmoji.id);
				expect(fetchMock.calls('emoji-upload')).toHaveLength(1);
			});

			it('does not create the emoji while the file is still uploading', async () => {
				setupMediaClient([{ status: 'uploading', progress: 0.5 }]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource } = createResource();
				const progressCallback = jest.fn();

				siteEmojiResource.uploadEmoji(upload, false, progressCallback);

				await waitFor(() => expect(progressCallback).toHaveBeenCalledTimes(1));
				expect(fetchMock.calls('emoji-upload')).toHaveLength(0);
			});

			it('stops listening to the file state and creates the emoji only once after the upload is processed', async () => {
				const { unsubscribe } = setupMediaClient([
					{ status: 'processing' },
					{ status: 'processed' },
				]);
				mockEmojiService({ body: { emojis: [serviceEmoji] } });
				const { siteEmojiResource } = createResource();

				await siteEmojiResource.uploadEmoji(upload);

				expect(unsubscribe).toHaveBeenCalledTimes(1);
				expect(fetchMock.calls('emoji-upload')).toHaveLength(1);
			});
		});

		describe('#hasUploadToken', () => {
			it('resolves true when an upload token is available', async () => {
				const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
				tokenManagerStub.getToken.returns(Promise.resolve(defaultMediaApiToken()));
				const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

				await expect(siteEmojiResource.hasUploadToken()).resolves.toEqual(true);
				expect(tokenManagerStub.getToken.firstCall.args).toEqual(['upload']);
			});

			it('resolves false when the upload token cannot be loaded', async () => {
				const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
				tokenManagerStub.getToken.returns(Promise.reject('no upload token'));
				const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

				await expect(siteEmojiResource.hasUploadToken()).resolves.toEqual(false);
			});

			it('resolves false when no upload token is returned', async () => {
				const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
				tokenManagerStub.getToken.returns(Promise.resolve(undefined));
				const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

				await expect(siteEmojiResource.hasUploadToken()).resolves.toEqual(false);
			});
		});

		describe('#prepareForUpload', () => {
			it('requests the upload token only', () => {
				const tokenManagerStub = sinon.createStubInstance(TokenManager) as any;
				tokenManagerStub.getToken.returns(Promise.resolve(defaultMediaApiToken()));
				const siteEmojiResource = new TestSiteEmojiResource(tokenManagerStub);

				siteEmojiResource.prepareForUpload();

				expect(tokenManagerStub.getToken.callCount).toEqual(1);
				expect(tokenManagerStub.getToken.firstCall.args).toEqual(['upload']);
			});
		});

		describe('#deleteEmoji', () => {
			let siteEmojiResource: SiteEmojiResource;

			beforeEach(() => {
				siteEmojiResource = new TestSiteEmojiResource(
					sinon.createStubInstance(TokenManager) as any,
				);
			});

			it('rejects without calling the service for an emoji that is neither a media nor a loaded media emoji', async () => {
				fetchMock.mock({ matcher: '*', response: 204, name: 'any-request' });

				await expect(siteEmojiResource.deleteEmoji(imageEmoji)).rejects.toEqual(false);
				expect(fetchMock.calls('any-request')).toHaveLength(0);
			});

			it('rejects without calling the service for a loaded emoji that is not in the custom category', async () => {
				fetchMock.mock({ matcher: '*', response: 204, name: 'any-request' });

				await expect(
					siteEmojiResource.deleteEmoji({ ...loadedMediaEmoji, category: 'PEOPLE' }),
				).rejects.toEqual(false);
				expect(fetchMock.calls('any-request')).toHaveLength(0);
			});

			it('rejects without calling the service for a media emoji without an id', async () => {
				fetchMock.mock({ matcher: '*', response: 204, name: 'any-request' });

				await expect(
					siteEmojiResource.deleteEmoji({ ...mediaEmoji, id: undefined }),
				).rejects.toEqual(false);
				expect(fetchMock.calls('any-request')).toHaveLength(0);
			});

			it('sends a DELETE request for the URL encoded emoji id and resolves true', async () => {
				fetchMock.mock({ matcher: '*', response: 204, name: 'delete-site-emoji' });

				await expect(
					siteEmojiResource.deleteEmoji({ ...mediaEmoji, id: 'odd id/with?chars' }),
				).resolves.toEqual(true);

				const deleteEmojiCalls = fetchMock.calls('delete-site-emoji');
				expect(deleteEmojiCalls).toHaveLength(1);
				expect(deleteEmojiCalls[0][0]).toEqual(`${siteServiceConfig.url}/odd%20id%2Fwith%3Fchars`);
				expect(deleteEmojiCalls[0][1].method).toEqual('DELETE');
			});

			it('resolves false when the service fails to delete the emoji', async () => {
				fetchMock.delete({
					matcher: `${siteServiceConfig.url}/${mediaEmoji.id}`,
					response: 500,
					name: 'delete-site-emoji',
				});

				await expect(siteEmojiResource.deleteEmoji(mediaEmoji)).resolves.toEqual(false);
				expect(fetchMock.calls('delete-site-emoji')).toHaveLength(1);
			});
		});
	});
});

describe('TokenManager', () => {
	afterEach(() => {
		fetchMock.restore();
	});

	describe('#addToken', () => {
		it('added token immediately available from getToken read', () => {
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			const addedToken = defaultMediaApiToken();
			tokenManager.addToken('read', addedToken);
			return tokenManager.getToken('read').then((token) => {
				expect(token).toEqual(addedToken);
			});
		});
	});

	describe('#getToken', () => {
		it('get initial read token refreshed from server', () => {
			const expectedToken = defaultMediaApiToken();
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-read',
			});
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			return tokenManager.getToken('read').then((token) => {
				expect(token).toEqual(expectedToken);
				expect(fetchMock.calls('token-read').length).toEqual(1);
			});
		});

		it('second get read returns current token', () => {
			const expectedToken = defaultMediaApiToken();
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-read',
			});
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			return tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedToken);
					expect(fetchMock.calls('token-read').length).toEqual(1);
					return tokenManager.getToken('read');
				})
				.then((token) => {
					expect(token).toEqual(expectedToken);
					expect(fetchMock.calls('token-read').length).toEqual(1);
				});
		});

		it('second get with force read returns new token', () => {
			const expectedToken1 = defaultMediaApiToken();
			const expectedToken2 = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'forced-refresh',
			};
			fetchMock
				.mock({
					matcher: tokenReadUrl,
					response: {
						body: expectedToken1,
					},
					name: 'token-read-1',
					repeat: 1,
				})
				.mock({
					matcher: tokenReadUrl,
					response: {
						body: expectedToken2,
					},
					name: 'token-read-2',
				});

			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});

			return tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedToken1);
					expect(fetchMock.calls('token-read-1').length).toEqual(1);
					return tokenManager.getToken('read', true);
				})
				.then((token) => {
					expect(token).toEqual(expectedToken2);
					expect(fetchMock.calls('token-read-2').length).toEqual(1);
				});
		});

		it('get expired read token refreshes from server', () => {
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});

			const addedExpiredToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(-60),
			};

			const expectedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'refresh',
			};

			fetchMock.mock({
				matcher: tokenReadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-read',
			});

			tokenManager.addToken('read', addedExpiredToken);

			tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedToken);
					return tokenManager.getToken('read');
				})
				.then((token) => {
					expect(token).toEqual(expectedToken);
				});

			tokenManager.getToken('read').then((token) => {
				expect(token).toEqual(expectedToken);
			});
			expect(fetchMock.calls('token-read').length).toEqual(1);
		});

		it('get expired upload token refreshes from server', () => {
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});

			const addedExpiredToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(-60),
			};

			const expectedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'refresh',
			};

			fetchMock.mock({
				matcher: tokenUploadUrl,
				response: {
					body: expectedToken,
				},
				name: 'token-upload',
			});

			tokenManager.addToken('upload', addedExpiredToken);

			tokenManager
				.getToken('upload')
				.then((token) => {
					expect(token).toEqual(expectedToken);
					return tokenManager.getToken('upload');
				})
				.then((token) => {
					expect(token).toEqual(expectedToken);
				});

			tokenManager.getToken('upload').then((token) => {
				expect(token).toEqual(expectedToken);
			});
			expect(fetchMock.calls('token-upload').length).toEqual(1);
		});

		it('read / upload tokens are separate tokens', () => {
			const expectedReadToken = {
				...defaultMediaApiToken(),
				clientId: 'read',
			};
			const expectedUploadToken = {
				...defaultMediaApiToken(),
				clientId: 'upload',
			};

			fetchMock
				.mock({
					matcher: tokenReadUrl,
					response: {
						body: expectedReadToken,
					},
					name: 'token-read',
				})
				.mock({
					matcher: tokenUploadUrl,
					response: {
						body: expectedUploadToken,
					},
					name: 'token-upload',
				});

			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
			});
			return tokenManager
				.getToken('read')
				.then((token) => {
					expect(token).toEqual(expectedReadToken);
					expect(fetchMock.calls('token-read').length).toEqual(1);
					return tokenManager.getToken('upload');
				})
				.then((token) => {
					expect(token).toEqual(expectedUploadToken);
					expect(fetchMock.calls('token-upload').length).toEqual(1);
				});
		});

		it('refreshes an added token that expires within the latency window', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const expiringToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(EXPIRES_AT_LATENCY_IN_SECONDS - 10),
			};
			const refreshedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'refreshed',
			};
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: refreshedToken },
				name: 'token-read',
			});
			tokenManager.addToken('read', expiringToken);

			await expect(tokenManager.getToken('read')).resolves.toEqual(refreshedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('does not request a new token when forceRefresh is false and the token is valid', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const addedToken = defaultMediaApiToken();
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: { ...defaultMediaApiToken(), clientId: 'unexpected' } },
				name: 'token-read',
			});
			tokenManager.addToken('read', addedToken);

			await expect(tokenManager.getToken('read', false)).resolves.toEqual(addedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(0);
		});

		it('force refreshes a valid added token and then serves the refreshed token', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const refreshedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'forced-refresh',
			};
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: refreshedToken },
				name: 'token-read',
			});
			tokenManager.addToken('read', defaultMediaApiToken());

			await expect(tokenManager.getToken('read', true)).resolves.toEqual(refreshedToken);
			await expect(tokenManager.getToken('read')).resolves.toEqual(refreshedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('shares a single request between concurrent forced refreshes', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const refreshedToken = {
				...defaultMediaApiToken(),
				expiresAt: expiresAt(500),
				clientId: 'forced-refresh',
			};
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: refreshedToken },
				name: 'token-read',
			});
			tokenManager.addToken('read', defaultMediaApiToken());

			const tokens = await Promise.all([
				tokenManager.getToken('read', true),
				tokenManager.getToken('read', true),
				tokenManager.getToken('read'),
			]);

			// The unforced request is served the still valid token, the forced ones share one refresh
			expect(tokens[0]).toEqual(refreshedToken);
			expect(tokens[1]).toEqual(refreshedToken);
			expect(tokens[2].clientId).toEqual(defaultMediaApiToken().clientId);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('requests a new token again once a previous refresh has completed', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const firstToken = { ...defaultMediaApiToken(), clientId: 'first' };
			const secondToken = { ...defaultMediaApiToken(), clientId: 'second' };
			fetchMock
				.mock({
					matcher: tokenUploadUrl,
					response: { body: firstToken },
					name: 'token-upload-1',
					repeat: 1,
				})
				.mock({
					matcher: tokenUploadUrl,
					response: { body: secondToken },
					name: 'token-upload-2',
				});

			await expect(tokenManager.getToken('upload', true)).resolves.toEqual(firstToken);
			await expect(tokenManager.getToken('upload', true)).resolves.toEqual(secondToken);
			expect(fetchMock.calls('token-upload-1')).toHaveLength(1);
			expect(fetchMock.calls('token-upload-2')).toHaveLength(1);
		});

		it('rejects when the token request fails', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: 500,
				name: 'token-read',
			});

			await expect(tokenManager.getToken('read')).rejects.toBeDefined();
			expect(fetchMock.calls('token-read')).toHaveLength(1);
		});

		it('a failed read token request does not affect upload tokens', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const uploadToken = { ...defaultMediaApiToken(), clientId: 'upload' };
			fetchMock
				.mock({ matcher: tokenReadUrl, response: 500, name: 'token-read' })
				.mock({ matcher: tokenUploadUrl, response: { body: uploadToken }, name: 'token-upload' });

			await expect(tokenManager.getToken('read')).rejects.toBeDefined();
			await expect(tokenManager.getToken('upload')).resolves.toEqual(uploadToken);
		});
	});

	describe('#addToken - additional cases', () => {
		it('replaces a previously added token of the same type', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const replacement = { ...defaultMediaApiToken(), clientId: 'replacement' };
			tokenManager.addToken('read', defaultMediaApiToken());
			tokenManager.addToken('read', replacement);

			await expect(tokenManager.getToken('read')).resolves.toEqual(replacement);
		});

		it('only makes the token available for the type it was added for', async () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			const readToken = { ...defaultMediaApiToken(), clientId: 'read' };
			const uploadToken = { ...defaultMediaApiToken(), clientId: 'upload' };
			fetchMock.mock({
				matcher: tokenUploadUrl,
				response: { body: uploadToken },
				name: 'token-upload',
			});
			tokenManager.addToken('read', readToken);

			await expect(tokenManager.getToken('upload')).resolves.toEqual(uploadToken);
			await expect(tokenManager.getToken('read')).resolves.toEqual(readToken);
			expect(fetchMock.calls('token-upload')).toHaveLength(1);
		});
	});

	describe('#isValidToken', () => {
		const nowInSeconds = 1700000000;
		let dateNowSpy: jest.SpyInstance;

		beforeEach(() => {
			dateNowSpy = jest.spyOn(Date, 'now').mockReturnValue(nowInSeconds * 1000);
		});

		afterEach(() => {
			dateNowSpy.mockRestore();
		});

		const tokenExpiringIn = (seconds: number) => ({
			...defaultMediaApiToken(),
			expiresAt: nowInSeconds + seconds,
		});

		it('is valid when the token expires well after the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(3600))).toBe(true);
		});

		it('is valid when the token expires just outside the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS + 1))).toBe(
				true,
			);
		});

		it('is invalid when the token expires exactly at the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS))).toBe(false);
		});

		it('is invalid when the token has not expired yet but is inside the latency window', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(1))).toBe(false);
		});

		it('is invalid when the token has already expired', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			expect(tokenManager.isValidToken(tokenExpiringIn(-60))).toBe(false);
		});

		it('takes sub-second time into account', () => {
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			dateNowSpy.mockReturnValue(nowInSeconds * 1000 + 500);

			// 0.5s of validity left outside the latency window
			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS + 1))).toBe(
				true,
			);
			// 0.5s inside the latency window
			expect(tokenManager.isValidToken(tokenExpiringIn(EXPIRES_AT_LATENCY_IN_SECONDS))).toBe(false);
		});
	});

	describe('#fetchNewToken', () => {
		it('requests a read token from the token/read path of the site service', async () => {
			const expectedToken = { ...defaultMediaApiToken(), clientId: 'read' };
			fetchMock
				.mock({ matcher: tokenReadUrl, response: { body: expectedToken }, name: 'token-read' })
				.mock({ matcher: tokenUploadUrl, response: 500, name: 'token-upload' });
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			await expect(tokenManager.fetchNewToken('read')).resolves.toEqual(expectedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(1);
			expect(fetchMock.calls('token-upload')).toHaveLength(0);
		});

		it('requests an upload token from the token/upload path of the site service', async () => {
			const expectedToken = { ...defaultMediaApiToken(), clientId: 'upload' };
			fetchMock
				.mock({ matcher: tokenReadUrl, response: 500, name: 'token-read' })
				.mock({ matcher: tokenUploadUrl, response: { body: expectedToken }, name: 'token-upload' });
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			await expect(tokenManager.fetchNewToken('upload')).resolves.toEqual(expectedToken);
			expect(fetchMock.calls('token-upload')).toHaveLength(1);
			expect(fetchMock.calls('token-read')).toHaveLength(0);
		});

		it('always performs a request, even when a valid token has been added', async () => {
			const fetchedToken = { ...defaultMediaApiToken(), clientId: 'fetched' };
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: fetchedToken },
				name: 'token-read',
			});
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });
			tokenManager.addToken('read', defaultMediaApiToken());

			await expect(tokenManager.fetchNewToken('read')).resolves.toEqual(fetchedToken);
			await expect(tokenManager.fetchNewToken('read')).resolves.toEqual(fetchedToken);
			expect(fetchMock.calls('token-read')).toHaveLength(2);
		});

		it('sends the security headers supplied by the service config', async () => {
			fetchMock.mock({
				matcher: tokenReadUrl,
				response: { body: defaultMediaApiToken() },
				name: 'token-read',
			});
			const tokenManager = new TokenManager({
				url: siteServiceConfig.url,
				securityProvider: () => ({ headers: { 'X-Bogus': '10804' } }),
			});

			await tokenManager.fetchNewToken('read');

			const headers = fetchMock.calls('token-read')[0][1].headers;
			expect(headers['X-Bogus']).toEqual('10804');
		});

		it('rejects when the service responds with an error', async () => {
			fetchMock.mock({ matcher: tokenReadUrl, response: 403, name: 'token-read' });
			const tokenManager = new TokenManager({ url: siteServiceConfig.url });

			await expect(tokenManager.fetchNewToken('read')).rejects.toBeDefined();
		});
	});
});
