import { waitFor } from '@testing-library/react';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill
import fetchMock from 'fetch-mock/cjs/client';

import MediaImageLoader from '../../../../api/media/MediaImageLoader';
import type TokenManager from '../../../../api/media/TokenManager';
import {
	blobResponse,
	createTokenManager,
	defaultMediaApiToken,
	mediaBaseUrl,
	mediaEmojiImagePath,
} from '../../_test-data';

jest.mock('../../../../util/image', () => {
	return {
		imageAcceptHeader: () => Promise.resolve('image/webp,image/*,*/*;q=0.8'),
	};
});

const testConcurrentDownloadLimit = 2;

const createMediaImageLoader = (tokenManager?: TokenManager) => {
	const tm = tokenManager || createTokenManager();
	return new MediaImageLoader(tm, {
		concurrentDownloadLimit: testConcurrentDownloadLimit,
	});
};

const isDataURL = (dataURL: string) => dataURL.indexOf('data:') === 0;

describe('MediaImageLoader', () => {
	afterEach(() => {
		fetchMock.restore();
	});

	describe('#loadMediaImage', () => {
		it('image loaded when queue empty', () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: blobResponse(blob),
				name: 'media-emoji',
			});
			return mediaImageLoader.loadMediaImage(mediaEmojiImagePath).then((dataURL) => {
				expect(isDataURL(dataURL)).toEqual(true);

				// Confirm headers
				const token = defaultMediaApiToken();
				const calls = fetchMock.calls('media-emoji');
				expect(calls.length).toEqual(1);
				const headers = calls[0][1].headers;
				expect(headers['Authorization']).toEqual(`Bearer ${token.jwt}`);
				expect(headers['X-Client-Id']).toEqual(token.clientId);
				expect(headers['Accept'].indexOf('image/')).toEqual(0);
			});
		});

		it('load same url only once', () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: blobResponse(blob),
				name: 'media-emoji',
			});

			return Promise.all([
				mediaImageLoader.loadMediaImage(mediaEmojiImagePath),
				mediaImageLoader.loadMediaImage(mediaEmojiImagePath),
			]).then(() => {
				expect(fetchMock.calls('media-emoji').length).toEqual(1);
			});
		});

		it('image loaded when another item loading', () => {
			const mediaImageLoader = createMediaImageLoader();
			const mediaImage2 = `${mediaBaseUrl}/image2.png`;
			const blob = new Blob();
			let resolve1: (value: any | PromiseLike<any>) => void;
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: new Promise((resolve) => {
						resolve1 = resolve;
					}),
					name: 'media-emoji-1',
				})
				.mock({
					matcher: `begin:${mediaImage2}`,
					response: blobResponse(blob),
					name: 'media-emoji-2',
				});
			const p1 = mediaImageLoader.loadMediaImage(mediaEmojiImagePath);
			return mediaImageLoader.loadMediaImage(mediaImage2).then((dataURL2) => {
				// mediaImage2 should be loaded even though first image is still loading
				expect(isDataURL(dataURL2)).toEqual(true);
				expect(fetchMock.called('media-emoji-1'));
				expect(fetchMock.called('media-emoji-2'));
				const p1a = p1.then((dataURL1) => {
					expect(isDataURL(dataURL1)).toEqual(true);
				});
				resolve1(blobResponse(blob));
				return p1a;
			});
		});

		it('maximum concurrent emoji loading, queuing', () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			let resolvers: Function[] = [];
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: () =>
					new Promise((resolve) => {
						resolvers.push(resolve);
					}),
				name: 'media-emoji',
			});
			const p = [
				mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}0`),
				mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}1`),
				mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}2`),
			];

			return (
				waitFor(() => {
					expect(mediaImageLoader.getActiveDownloads()).toBe(2);
					expect(mediaImageLoader.getQueueSize()).toBe(1);
					expect(fetchMock.calls('media-emoji').length).toBe(2);
				})
					.then(() => {
						expect(fetchMock.calls('media-emoji').length).toEqual(2);
						expect(mediaImageLoader.getActiveDownloads()).toEqual(2);
						expect(mediaImageLoader.getQueueSize()).toEqual(1);
						// Complete first download
						// @ts-expect-error - TS2722 - Value may be undefined.
						resolvers[0](blobResponse(blob));
						return waitFor(() => {
							expect(mediaImageLoader.getQueueSize()).toBe(0);
							expect(fetchMock.calls('media-emoji').length).toBe(3);
						});
					})
					.then(() => p[0])
					// @ts-expect-error - TS2345 - Value may be undefined.
					.then((dataURL0: string) => {
						expect(isDataURL(dataURL0)).toEqual(true);
						expect(dataURL0.indexOf('data:')).toEqual(0);

						expect(fetchMock.calls('media-emoji').length).toEqual(3);
						expect(mediaImageLoader.getActiveDownloads()).toEqual(2);
						expect(mediaImageLoader.getQueueSize()).toEqual(0);

						// @ts-expect-error - TS2722 - Value may be undefined.
						resolvers[1](blobResponse(blob));
						// @ts-expect-error - TS2722 - Value may be undefined.
						resolvers[2](blobResponse(blob));
						return Promise.all(p);
					})
					.then((dataURLs: string[]) => {
						dataURLs.forEach((dataURL) => {
							expect(isDataURL(dataURL)).toEqual(true);
						});
						expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
						expect(mediaImageLoader.getQueueSize()).toEqual(0);
					})
			);
		});

		it('image Promise rejection when image load fails', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: 404,
				name: 'media-emoji',
			});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toThrow();
		});

		it('image Promise resolves when image load fails with 403 first time', () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: 403,
					name: 'media-emoji-403',
					repeat: 1,
				})
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: blobResponse(blob),
					name: 'media-emoji',
				});
			return mediaImageLoader.loadMediaImage(mediaEmojiImagePath).then((dataURL) => {
				expect(isDataURL(dataURL)).toEqual(true);
				expect(fetchMock.calls('media-emoji-403').length).toEqual(1);
				expect(fetchMock.calls('media-emoji').length).toEqual(1);
			});
		});

		it('image Promise rejection when image load fails with 403 twice', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: 403,
				name: 'media-emoji',
			});
			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toThrow();
			expect(fetchMock.calls('media-emoji').length).toEqual(2);
		});

		it('image Promise rejection when token load fails', async () => {
			const tokenError = 'get token failure';
			const tokenManager = createTokenManager(Promise.reject(tokenError));
			const mediaImageLoader = createMediaImageLoader(tokenManager);
			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toEqual(
				tokenError,
			);
		});
	});

	describe('Retries on 404 fetching errors', () => {
		it('should retry fetching on 404 errors once', () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: 404,
					name: 'media-emoji-404',
					repeat: 1,
				})
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: blobResponse(blob),
					name: 'media-emoji',
				});
			return mediaImageLoader.loadMediaImage(mediaEmojiImagePath).then((dataURL) => {
				expect(isDataURL(dataURL)).toEqual(true);
				expect(fetchMock.calls('media-emoji-404').length).toEqual(1);
				expect(fetchMock.calls('media-emoji').length).toEqual(1);
			});
		});

		it('should retry fetching on 404 errors twice', () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: 404,
					name: 'media-emoji-404',
					repeat: 2,
				})
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: blobResponse(blob),
					name: 'media-emoji',
				});
			return mediaImageLoader.loadMediaImage(mediaEmojiImagePath).then((dataURL) => {
				expect(isDataURL(dataURL)).toEqual(true);
				expect(fetchMock.calls('media-emoji-404').length).toEqual(2);
				expect(fetchMock.calls('media-emoji').length).toEqual(1);
			});
		});

		it('should have exhausted retries on 404 errors', () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: new Response('not found', {
					status: 404,
					statusText: 'not found',
				}),
				name: 'media-emoji-404',
				repeat: 3,
			});
			return mediaImageLoader.loadMediaImage(mediaEmojiImagePath).catch((e) => {
				expect(e.message).toEqual('Unable to load media image. Status=404 not found');
				expect(fetchMock.calls('media-emoji-404').length).toEqual(3);
			});
		});

		it('should not retry if fetch was successful in the first try', async () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: blobResponse(blob),
					name: 'media-emoji',
				})
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: 404,
					name: 'media-emoji-404',
				});
			return mediaImageLoader.loadMediaImage(mediaEmojiImagePath).then((dataURL) => {
				expect(isDataURL(dataURL)).toEqual(true);
				expect(fetchMock.calls('media-emoji-404').length).toEqual(0);
				expect(fetchMock.calls('media-emoji').length).toEqual(1);
			});
		});
	});

	describe('#getQueueSize and #getActiveDownloads', () => {
		it('are zero before anything has been loaded', () => {
			const mediaImageLoader = createMediaImageLoader();

			expect(mediaImageLoader.getQueueSize()).toEqual(0);
			expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
		});

		it('are zero again once a download has failed', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: 500,
				name: 'media-emoji',
			});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toBeDefined();

			expect(mediaImageLoader.getQueueSize()).toEqual(0);
			expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
		});
	});

	describe('concurrent download limit', () => {
		it('defaults to 16 concurrent downloads when no options are supplied', async () => {
			const mediaImageLoader = new MediaImageLoader(createTokenManager());
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: () => new Promise(() => {}),
				name: 'media-emoji',
			});

			for (let i = 0; i < 17; i++) {
				mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}${i}`);
			}

			await waitFor(() => {
				expect(fetchMock.calls('media-emoji')).toHaveLength(16);
			});
			expect(mediaImageLoader.getActiveDownloads()).toEqual(16);
			expect(mediaImageLoader.getQueueSize()).toEqual(1);
		});

		it('starts a queued download once an active download fails', async () => {
			const mediaImageLoader = createMediaImageLoader();
			const blob = new Blob();
			const resolvers: Array<(response: unknown) => void> = [];
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: () =>
					new Promise((resolve) => {
						resolvers.push(resolve);
					}),
				name: 'media-emoji',
			});
			const p0 = mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}0`);
			const p1 = mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}1`);
			const p2 = mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}2`);
			await waitFor(() => {
				expect(fetchMock.calls('media-emoji')).toHaveLength(2);
			});
			expect(mediaImageLoader.getQueueSize()).toEqual(1);

			// @ts-expect-error - TS2722 - Value may be undefined.
			resolvers[0](500);

			await expect(p0).rejects.toBeDefined();
			await waitFor(() => {
				expect(fetchMock.calls('media-emoji')).toHaveLength(3);
			});
			expect(mediaImageLoader.getQueueSize()).toEqual(0);
			expect(mediaImageLoader.getActiveDownloads()).toEqual(2);

			// @ts-expect-error - TS2722 - Value may be undefined.
			resolvers[1](blobResponse(blob));
			// @ts-expect-error - TS2722 - Value may be undefined.
			resolvers[2](blobResponse(blob));
			const dataURLs = await Promise.all([p1, p2]);
			dataURLs.forEach((dataURL) => expect(isDataURL(dataURL)).toEqual(true));
			expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
		});

		it('starts a queued download once the token for an active download fails to load', async () => {
			const getToken = jest
				.fn()
				.mockRejectedValueOnce('get token failure')
				.mockResolvedValue(defaultMediaApiToken());
			const mediaImageLoader = new MediaImageLoader({ getToken } as unknown as TokenManager, {
				concurrentDownloadLimit: 1,
			});
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: blobResponse(new Blob()),
				name: 'media-emoji',
			});

			const p0 = mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}0`);
			const p1 = mediaImageLoader.loadMediaImage(`${mediaEmojiImagePath}1`);
			expect(mediaImageLoader.getActiveDownloads()).toEqual(1);
			expect(mediaImageLoader.getQueueSize()).toEqual(1);

			await expect(p0).rejects.toEqual('get token failure');
			const dataURL = await p1;

			expect(isDataURL(dataURL)).toEqual(true);
			expect(fetchMock.calls('media-emoji')).toHaveLength(1);
			expect(fetchMock.calls('media-emoji')[0][0]).toEqual(`${mediaEmojiImagePath}1`);
			expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
			expect(mediaImageLoader.getQueueSize()).toEqual(0);
		});
	});

	describe('pending requests', () => {
		it('returns the same promise for concurrent loads of the same url', () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: blobResponse(new Blob()),
				name: 'media-emoji',
			});

			const first = mediaImageLoader.loadMediaImage(mediaEmojiImagePath);
			const second = mediaImageLoader.loadMediaImage(mediaEmojiImagePath);

			expect(second).toBe(first);
			return first;
		});

		it('requests the image again once a previous load of the same url has completed', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: blobResponse(new Blob()),
				name: 'media-emoji',
			});

			await mediaImageLoader.loadMediaImage(mediaEmojiImagePath);
			await mediaImageLoader.loadMediaImage(mediaEmojiImagePath);

			expect(fetchMock.calls('media-emoji')).toHaveLength(2);
		});

		it('requests the image again once a previous load of the same url has failed', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: 500,
					name: 'media-emoji-500',
					repeat: 1,
				})
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: blobResponse(new Blob()),
					name: 'media-emoji',
				});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toBeDefined();
			const dataURL = await mediaImageLoader.loadMediaImage(mediaEmojiImagePath);

			expect(isDataURL(dataURL)).toEqual(true);
			expect(fetchMock.calls('media-emoji-500')).toHaveLength(1);
			expect(fetchMock.calls('media-emoji')).toHaveLength(1);
		});

		it('loads different urls independently', async () => {
			const mediaImageLoader = createMediaImageLoader();
			const otherImage = `${mediaBaseUrl}/other.png`;
			fetchMock
				.mock({
					matcher: mediaEmojiImagePath,
					response: blobResponse(new Blob()),
					name: 'media-emoji',
				})
				.mock({ matcher: otherImage, response: 500, name: 'media-emoji-other' });

			const results = await Promise.all([
				mediaImageLoader.loadMediaImage(mediaEmojiImagePath),
				mediaImageLoader.loadMediaImage(otherImage).catch((error) => error),
			]);

			expect(isDataURL(results[0])).toEqual(true);
			expect(results[1]).toBeInstanceOf(Error);
			expect(fetchMock.calls('media-emoji')).toHaveLength(1);
			expect(fetchMock.calls('media-emoji-other')).toHaveLength(1);
		});
	});

	describe('image content', () => {
		it('resolves with a data URL containing the base64 encoded image', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: new Response('cheese', {
					status: 200,
					headers: { 'Content-Type': 'image/png' },
				}),
				name: 'media-emoji',
			});

			const dataURL = await mediaImageLoader.loadMediaImage(mediaEmojiImagePath);

			// the mime type reported depends on the fetch implementation, so only check the payload
			expect(isDataURL(dataURL)).toEqual(true);
			expect(dataURL.split(';base64,')[1]).toEqual('Y2hlZXNl');
		});

		it('rejects with the reader error when the image cannot be read', async () => {
			const readError = new Error('cannot read blob');
			class FailingFileReader {
				error = readError;
				result = null;
				private listeners: Map<string, () => void> = new Map();
				addEventListener(type: string, callback: () => void) {
					this.listeners.set(type, callback);
				}
				readAsDataURL() {
					this.listeners.get('error')!();
				}
			}
			const fileReaderSpy = jest
				.spyOn(window, 'FileReader')
				.mockImplementation(() => new FailingFileReader() as unknown as FileReader);
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: blobResponse(new Blob()),
				name: 'media-emoji',
			});

			try {
				await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toBe(readError);
				expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
			} finally {
				fileReaderSpy.mockRestore();
			}
		});
	});

	describe('error responses', () => {
		it('rejects without retrying when the server responds with an error other than 403 or 404', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: new Response('boom', { status: 500, statusText: 'Internal Server Error' }),
				name: 'media-emoji',
			});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toThrow(
				'Unable to load media image. Status=500 Internal Server Error',
			);
			expect(fetchMock.calls('media-emoji')).toHaveLength(1);
		});

		it('rejects with the fetch error when the request itself fails', async () => {
			const mediaImageLoader = createMediaImageLoader();
			const networkError = new TypeError('Failed to fetch');
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: { throws: networkError },
				name: 'media-emoji',
			});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toBe(networkError);
			expect(fetchMock.calls('media-emoji')).toHaveLength(1);
			expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
		});

		it('rejects with the status of the second response when a 403 is returned twice', async () => {
			const mediaImageLoader = createMediaImageLoader();
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: () => new Response('forbidden', { status: 403, statusText: 'Forbidden' }),
				name: 'media-emoji',
			});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toThrow(
				'Unable to load media image. Status=403 Forbidden',
			);
			expect(fetchMock.calls('media-emoji')).toHaveLength(2);
		});
	});

	describe('token handling', () => {
		const refreshedToken = {
			...defaultMediaApiToken(),
			jwt: 'refreshed-jwt',
			clientId: 'refreshed-client',
		};

		it('requests a read token without forcing a refresh for the first attempt', async () => {
			const getToken = jest.fn().mockResolvedValue(defaultMediaApiToken());
			const mediaImageLoader = createMediaImageLoader({ getToken } as unknown as TokenManager);
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: blobResponse(new Blob()),
				name: 'media-emoji',
			});

			await mediaImageLoader.loadMediaImage(mediaEmojiImagePath);

			expect(getToken).toHaveBeenCalledTimes(1);
			expect(getToken).toHaveBeenCalledWith('read', false);
		});

		it('forces a token refresh after a 403 and retries with the refreshed token', async () => {
			const getToken = jest
				.fn()
				.mockResolvedValueOnce(defaultMediaApiToken())
				.mockResolvedValueOnce(refreshedToken);
			const mediaImageLoader = createMediaImageLoader({ getToken } as unknown as TokenManager);
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: 403,
					name: 'media-emoji-403',
					repeat: 1,
				})
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: blobResponse(new Blob()),
					name: 'media-emoji',
				});

			const dataURL = await mediaImageLoader.loadMediaImage(mediaEmojiImagePath);

			expect(isDataURL(dataURL)).toEqual(true);
			expect(getToken.mock.calls).toEqual([
				['read', false],
				['read', true],
			]);
			const originalToken = defaultMediaApiToken();
			const firstHeaders = fetchMock.calls('media-emoji-403')[0][1].headers;
			expect(firstHeaders['Authorization']).toEqual(`Bearer ${originalToken.jwt}`);
			expect(firstHeaders['X-Client-Id']).toEqual(originalToken.clientId);
			const retryHeaders = fetchMock.calls('media-emoji')[0][1].headers;
			expect(retryHeaders['Authorization']).toEqual('Bearer refreshed-jwt');
			expect(retryHeaders['X-Client-Id']).toEqual('refreshed-client');
		});

		it('only refreshes the token once when a 403 is returned twice', async () => {
			const getToken = jest
				.fn()
				.mockResolvedValueOnce(defaultMediaApiToken())
				.mockResolvedValueOnce(refreshedToken);
			const mediaImageLoader = createMediaImageLoader({ getToken } as unknown as TokenManager);
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: 403,
				name: 'media-emoji',
			});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toBeDefined();

			expect(getToken).toHaveBeenCalledTimes(2);
			expect(fetchMock.calls('media-emoji')).toHaveLength(2);
		});

		it('rejects when the token refresh after a 403 fails', async () => {
			const getToken = jest
				.fn()
				.mockResolvedValueOnce(defaultMediaApiToken())
				.mockRejectedValueOnce('token refresh failure');
			const mediaImageLoader = createMediaImageLoader({ getToken } as unknown as TokenManager);
			fetchMock.mock({
				matcher: `begin:${mediaEmojiImagePath}`,
				response: 403,
				name: 'media-emoji',
			});

			await expect(mediaImageLoader.loadMediaImage(mediaEmojiImagePath)).rejects.toEqual(
				'token refresh failure',
			);
			expect(fetchMock.calls('media-emoji')).toHaveLength(1);
			expect(mediaImageLoader.getActiveDownloads()).toEqual(0);
		});

		it('does not refresh the token when retrying after a 404', async () => {
			const getToken = jest.fn().mockResolvedValue(defaultMediaApiToken());
			const mediaImageLoader = createMediaImageLoader({ getToken } as unknown as TokenManager);
			fetchMock
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: 404,
					name: 'media-emoji-404',
					repeat: 1,
				})
				.mock({
					matcher: `begin:${mediaEmojiImagePath}`,
					response: blobResponse(new Blob()),
					name: 'media-emoji',
				});

			await mediaImageLoader.loadMediaImage(mediaEmojiImagePath);

			expect(getToken).toHaveBeenCalledTimes(1);
			const retryHeaders = fetchMock.calls('media-emoji')[0][1].headers;
			expect(retryHeaders['Authorization']).toEqual(`Bearer ${defaultMediaApiToken().jwt}`);
		});
	});
});
