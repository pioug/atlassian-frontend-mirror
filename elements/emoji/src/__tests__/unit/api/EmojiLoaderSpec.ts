import fetchMock from 'fetch-mock/cjs/client';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill
import * as sinon from 'sinon';

import type { SecurityOptions } from '@atlaskit/util-service-support/types';

import EmojiLoader from '../../../api/EmojiLoader';
import type { EmojiLoaderConfig } from '../../../api/EmojiUtils';
import { isTestEnvironment } from '../../../util/is-test-environment';

jest.mock('../../../util/is-test-environment', () => ({
	isTestEnvironment: jest.fn(),
}));

const mockIsTestEnvironment = jest.mocked(isTestEnvironment);

const p1Url = 'https://p1/';

const defaultSecurityHeader = 'X-Bogus';

const header = (code: string | number): SecurityOptions => ({
	headers: {
		[defaultSecurityHeader]: code,
	},
});

type MockFetchResponse = Array<
	| string
	| {
			credentials: string;
			headers: any;
			identifier: string;
			isUnmatched: any;
			request: any;
	  }
>;

const getSecurityHeader = (call: MockFetchResponse) => {
	const data = call[1];
	if (typeof data === 'string') {
		return undefined;
	}
	// @ts-expect-error - TS18048 - Value may be undefined.
	return data.headers[defaultSecurityHeader];
};

const defaultSecurityCode = '10804';
const defaultAltScaleParam = 'altScale=XXXHDPI';
const emojiRepresentation = 'preferredRepresentation=IMAGE';

const provider1: EmojiLoaderConfig = {
	url: p1Url,
	securityProvider: () => header(defaultSecurityCode),
};

const providerData1 = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

const fetchResponse = (data: any[]) => ({ emojis: data });

function checkOrder(expected: any[], actual: any[]) {
	expect(actual).toHaveLength(expected.length);
	expected.forEach((emoji, idx) => {
		expect(emoji.id).toEqual(actual[idx].id);
	});
}

describe('EmojiLoader', () => {
	beforeEach(() => {
		// Match how the loader really behaves under Jest: caching disabled, so every test fetches
		// for itself. The caching tests below opt back in explicitly.
		mockIsTestEnvironment.mockReturnValue(true);
	});

	afterEach(() => {
		fetchMock.restore();
	});

	describe('#loadEmoji', () => {
		it('normal', () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: fetchResponse(providerData1),
			});

			const resource = new EmojiLoader(provider1);
			return resource.loadEmoji().then((emojiResponse) => {
				checkOrder(providerData1, emojiResponse.emojis);
			});
		});

		it('is only passed a baseUrl with no securityProvider and default altScale param', () => {
			const simpleProvider: EmojiLoaderConfig = {
				url: p1Url,
			};
			fetchMock.mock({
				matcher: `end:${defaultAltScaleParam}&${emojiRepresentation}`,
				response: fetchResponse(providerData1),
			});

			const resource = new EmojiLoader(simpleProvider);
			return resource.loadEmoji().then((emojiResponse) => {
				checkOrder(providerData1, emojiResponse.emojis);
			});
		});

		it('can handle when a version is specified in the query params', () => {
			const params = '?maxVersion=2';
			fetchMock.mock({
				matcher: `end:${params}&${defaultAltScaleParam}&${emojiRepresentation}`,
				response: fetchResponse(providerData1),
			});

			const provider2 = {
				...provider1,
				url: `${provider1.url}${params}`,
			};

			const resource = new EmojiLoader(provider2);
			return resource.loadEmoji().then((emojiResponse) => {
				checkOrder(providerData1, emojiResponse.emojis);
			});
		});

		it('does not add a scale param when it detects the pixel ratio is <= 1', () => {
			const provider2 = {
				...provider1,
				getRatio: () => 1,
			};
			fetchMock.mock({
				matcher: `${provider1.url}?${defaultAltScaleParam}&${emojiRepresentation}`,
				response: fetchResponse(providerData1),
			});

			const resource = new EmojiLoader(provider2);
			return resource.loadEmoji().then((emojiResponse) => {
				checkOrder(providerData1, emojiResponse.emojis);
			});
		});

		it('adds a scale param when it detects the pixel ratio is > 1', () => {
			const provider2 = {
				...provider1,
				getRatio: () => 2,
			};
			fetchMock.mock({
				matcher: `end:?scale=XXXHDPI&altScale=XXXHDPI&${emojiRepresentation}`,
				response: fetchResponse(providerData1),
			});

			const resource = new EmojiLoader(provider2);
			return resource.loadEmoji().then((emojiResponse) => {
				checkOrder(providerData1, emojiResponse.emojis);
			});
		});

		it('401 error once retry', () => {
			const refreshedSecurityProvider = sinon.stub();
			refreshedSecurityProvider.returns(Promise.resolve(header(666)));

			const provider401 = {
				...provider1,
				refreshedSecurityProvider,
			};

			const matcher = `begin:${provider1.url}`;

			fetchMock
				.mock({
					name: 'auth',
					matcher,
					response: 401,
					repeat: 1,
				})
				.mock({
					name: 'auth2',
					matcher,
					response: fetchResponse(providerData1),
					repeat: 1,
				});

			const resource = new EmojiLoader(provider401);
			return resource.loadEmoji().then((emojiResponse) => {
				expect(refreshedSecurityProvider.callCount).toEqual(1);
				const firstCall = fetchMock.lastCall('auth');
				// eslint-disable-next-line
				expect(firstCall).not.toBeUndefined();
				expect(getSecurityHeader(firstCall)).toEqual(defaultSecurityCode);
				const secondCall = fetchMock.lastCall('auth2');
				// eslint-disable-next-line
				expect(secondCall).not.toBeUndefined();
				expect(getSecurityHeader(secondCall)).toEqual(666);

				checkOrder([...providerData1], emojiResponse.emojis);
			});
		});

		it('401 error twice retry', () => {
			const refreshedSecurityProvider = sinon.stub();
			refreshedSecurityProvider.returns(Promise.resolve(header(666)));

			const provider401 = {
				...provider1,
				refreshedSecurityProvider,
			};

			const provider401Matcher = {
				name: 'authonce',
				matcher: `begin:${provider1.url}`,
			};

			fetchMock.mock({
				...provider401Matcher,
				response: 401,
			});

			const resource = new EmojiLoader(provider401);
			return resource
				.loadEmoji()
				.then(() => {
					expect(true).toBeFalsy();
				})
				.catch((err) => {
					expect(err.code).toEqual(401);
				});
		});

		it('rejects when the service responds with a server error', async () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: 500,
			});

			await expect(new EmojiLoader(provider1).loadEmoji()).rejects.toMatchObject({ code: 500 });
		});

		it('resolves with no emojis when the service returns an empty list', async () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: fetchResponse([]),
			});

			const emojiResponse = await new EmojiLoader(provider1).loadEmoji();

			expect(emojiResponse.emojis).toEqual([]);
			expect(emojiResponse.mediaApiToken).toBeUndefined();
		});

		it('denormalises the service response into emoji descriptions', async () => {
			const mediaApiToken = {
				url: 'https://media.example.com/',
				clientId: 'client-id',
				jwt: 'jwt',
				collectionName: 'emoji-collection',
				expiresAt: 1234,
			};
			const spriteRef = 'https://example.com/sprite.png';
			const spriteSheet = { url: spriteRef, row: 1, column: 2, height: 64, width: 128 };
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: {
					emojis: [
						{
							id: 'sprite',
							representation: {
								spriteRef,
								x: 64,
								y: 0,
								height: 64,
								width: 64,
								xIndex: 1,
								yIndex: 0,
							},
						},
						{
							id: 'media',
							representation: {
								imagePath: 'https://media.example.com/file/media/image',
								height: 32,
								width: 32,
							},
						},
					],
					meta: { mediaApiToken, spriteSheets: { [spriteRef]: spriteSheet } },
				},
			});

			const emojiResponse = await new EmojiLoader(provider1).loadEmoji();

			expect(emojiResponse.mediaApiToken).toEqual(mediaApiToken);
			expect(emojiResponse.emojis).toEqual([
				{
					id: 'sprite',
					representation: {
						sprite: spriteSheet,
						x: 64,
						y: 0,
						height: 64,
						width: 64,
						xIndex: 1,
						yIndex: 0,
					},
					skinVariations: [],
				},
				{
					id: 'media',
					representation: {
						mediaPath: 'https://media.example.com/file/media/image',
						height: 32,
						width: 32,
					},
					skinVariations: [],
				},
			]);
		});

		describe('promise caching', () => {
			// The promise cache is module-level and persists across tests, so each test uses a
			// unique URL to avoid cross-test pollution.
			beforeEach(() => {
				mockIsTestEnvironment.mockReturnValue(false);
			});

			it('reuses the same promise for loaders sharing the same config url', async () => {
				const url = 'https://cache-shared/';
				fetchMock.mock({
					matcher: `begin:${url}`,
					response: fetchResponse(providerData1),
				});

				const first = new EmojiLoader({ ...provider1, url }).loadEmoji();
				const second = new EmojiLoader({ ...provider1, url }).loadEmoji();

				expect(second).toBe(first);
				const [firstResponse] = await Promise.all([first, second]);
				checkOrder(providerData1, firstResponse.emojis);
				expect(fetchMock.calls(`begin:${url}`)).toHaveLength(1);
			});

			it('does not cache a rejected promise so retries can refetch', async () => {
				const url = 'https://cache-reject/';
				fetchMock.mock({ matcher: `begin:${url}`, response: 500, repeat: 1 });
				fetchMock.mock({
					matcher: `begin:${url}`,
					response: fetchResponse(providerData1),
					overwriteRoutes: false,
				});

				await expect(new EmojiLoader({ ...provider1, url }).loadEmoji()).rejects.toBeDefined();

				const retryResponse = await new EmojiLoader({ ...provider1, url }).loadEmoji();
				checkOrder(providerData1, retryResponse.emojis);
				expect(fetchMock.calls(`begin:${url}`)).toHaveLength(2);
			});

			it('reuses an already resolved promise for loaders created later', async () => {
				const url = 'https://cache-resolved/';
				fetchMock.mock({
					matcher: `begin:${url}`,
					response: fetchResponse(providerData1),
				});

				const firstResponse = await new EmojiLoader({ ...provider1, url }).loadEmoji();
				const secondResponse = await new EmojiLoader({ ...provider1, url }).loadEmoji();

				expect(secondResponse).toBe(firstResponse);
				expect(fetchMock.calls(`begin:${url}`)).toHaveLength(1);
			});

			it('reuses the same promise when the same loader is asked to load twice', async () => {
				const url = 'https://cache-same-loader/';
				fetchMock.mock({
					matcher: `begin:${url}`,
					response: fetchResponse(providerData1),
				});
				const loader = new EmojiLoader({ ...provider1, url });

				const first = loader.loadEmoji();
				const second = loader.loadEmoji();

				expect(second).toBe(first);
				await first;
				expect(fetchMock.calls(`begin:${url}`)).toHaveLength(1);
			});

			it('fetches separately for loaders with different config urls', async () => {
				const urlA = 'https://cache-separate-a/';
				const urlB = 'https://cache-separate-b/';
				const providerDataB = [{ id: 'x' }, { id: 'y' }];
				fetchMock.mock({ matcher: `begin:${urlA}`, response: fetchResponse(providerData1) });
				fetchMock.mock({ matcher: `begin:${urlB}`, response: fetchResponse(providerDataB) });

				const first = new EmojiLoader({ ...provider1, url: urlA }).loadEmoji();
				const second = new EmojiLoader({ ...provider1, url: urlB }).loadEmoji();

				expect(second).not.toBe(first);
				const [responseA, responseB] = await Promise.all([first, second]);
				checkOrder(providerData1, responseA.emojis);
				checkOrder(providerDataB, responseB.emojis);
				expect(fetchMock.calls(`begin:${urlA}`)).toHaveLength(1);
				expect(fetchMock.calls(`begin:${urlB}`)).toHaveLength(1);
			});

			it('does not cache in a test environment, so each loader refetches', async () => {
				mockIsTestEnvironment.mockReturnValue(true);

				const url = 'https://cache-disabled-in-tests/';
				fetchMock.mock({
					matcher: `begin:${url}`,
					response: fetchResponse(providerData1),
				});

				const first = new EmojiLoader({ ...provider1, url }).loadEmoji();
				const second = new EmojiLoader({ ...provider1, url }).loadEmoji();

				expect(second).not.toBe(first);
				await Promise.all([first, second]);
				expect(fetchMock.calls(`begin:${url}`)).toHaveLength(2);
			});
		});
	});
});
