import fetchMock from 'fetch-mock/cjs/client';
import * as sinon from 'sinon';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill

import type {
	OnProviderChange,
	SecurityOptions,
	ServiceConfig,
} from '@atlaskit/util-service-support/types';

import type EmojiRepository from '../../../api/EmojiRepository';
import EmojiResource, { type EmojiResourceConfig } from '../../../api/EmojiResource';
import SiteEmojiResource from '../../../api/media/SiteEmojiResource';
import {
	type EmojiDescription,
	type EmojiId,
	type EmojiSearchResult,
	type EmojiServiceResponse,
	type MediaApiRepresentation,
} from '../../../types';
import * as samplingUfo from '../../../util/analytics/samplingUfo';
import * as constants from '../../../util/constants';
import {
	atlassianServiceEmojis,
	defaultMediaApiToken,
	filterToSearchable,
	grinEmoji,
	mediaEmoji,
	missingMediaEmojiId,
	missingMediaServiceEmoji,
	standardEmojis,
	standardServiceEmojis,
} from '../_test-data';

jest.mock('../../../util/constants', () => {
	const originalModule = jest.requireActual('../../../util/constants');
	return {
		...originalModule,
		SAMPLING_RATE_EMOJI_RESOURCE_FETCHED_EXP: 1,
	};
});

const mockConstants = constants as {
	SAMPLING_RATE_EMOJI_RESOURCE_FETCHED_EXP: number;
};
/**
 * Skipping 3 tests that are failing since the jest 23 upgrade
 * TODO: JEST-23
 */

const baseUrl = 'https://bogus/';
const p1Url = 'https://p1/standard';
const p2Url = 'https://p2/site';
const singleEmojiApiUrl = 'https://p1/emoji/';

const defaultSecurityHeader = 'X-Bogus';

const header = (code: string | number): SecurityOptions => ({
	headers: {
		[defaultSecurityHeader]: code,
	},
});

const defaultSecurityCode = '10804';

const provider1: ServiceConfig = {
	url: p1Url,
	securityProvider: () => header(defaultSecurityCode),
};

const provider2: ServiceConfig = {
	url: p2Url,
};

const defaultApiConfig: EmojiResourceConfig = {
	recordConfig: {
		url: baseUrl,
		securityProvider() {
			return header(defaultSecurityCode);
		},
	},
	providers: [provider1],
};

const providerData1 = filterToSearchable(standardEmojis);
const providerServiceData1 = standardServiceEmojis;
const providerServiceData2 = atlassianServiceEmojis;
const checkEmoji = (expected: EmojiDescription, actual: EmojiDescription | undefined) => {
	expect(actual).not.toEqual(undefined);
	if (actual) {
		expect(actual.id).toEqual(expected.id);
		expect(actual.shortName).toEqual(expected.shortName);
	}
};

class MockOnProviderChange implements OnProviderChange<EmojiSearchResult, any, undefined> {
	resultCalls: EmojiSearchResult[] = [];
	errorCalls: any[] = [];
	notReadyCalls: number = 0;

	private toResolve: Function[] = [];
	private toResolveOnResult: Function[] = [];

	private resolvePromises(): void {
		const currentToResolve = this.toResolve;
		this.toResolve = [];
		currentToResolve.forEach((resolve) => {
			resolve();
		});
	}

	private resolvePromisesOnResult(result: EmojiSearchResult): void {
		const currentToResolveOnResult = this.toResolveOnResult;
		this.toResolveOnResult = [];
		currentToResolveOnResult.forEach((resolve) => {
			resolve(result);
		});
	}

	result(result: EmojiSearchResult): void {
		this.resultCalls.push(result);
		this.resolvePromises();
		this.resolvePromisesOnResult(result);
	}

	error?(error: any): void {
		this.errorCalls.push(error);
		this.resolvePromises();
	}

	notReady?(): void {
		this.notReadyCalls++;
		this.resolvePromises();
	}

	waitForAnyCall(): Promise<any> {
		return new Promise<any>((resolve) => {
			this.toResolve.push(resolve);
		});
	}

	waitForResult(): Promise<EmojiSearchResult> {
		return new Promise<EmojiSearchResult>((resolve) => {
			this.toResolveOnResult.push(resolve);
		});
	}

	waitForResults(num: number): Promise<EmojiSearchResult> {
		return new Promise<EmojiSearchResult>((resolve) => {
			const minCountResolver = (response: EmojiSearchResult) => {
				if (this.resultCalls.length >= num) {
					resolve(response);
				} else {
					this.toResolveOnResult.push(minCountResolver);
				}
			};
			this.toResolveOnResult.push(minCountResolver);
		});
	}
}

describe('EmojiResource', () => {
	beforeEach(() => {
		mockConstants.SAMPLING_RATE_EMOJI_RESOURCE_FETCHED_EXP = 1;
		samplingUfo.clearSampled();
		jest.clearAllMocks();
	});

	afterEach(() => {
		fetchMock.restore();
	});

	/* eslint-disable testing-library/await-async-queries -- the find* methods under test are not testing-library queries */
	describe('additional coverage', () => {
		/**
		 * Exposes the protected state of the EmojiResource needed to set up and verify the tests below.
		 */
		class TestEmojiResource extends EmojiResource {
			getRepository(): EmojiRepository | undefined {
				return this.emojiRepository;
			}

			getSiteEmojiResource(): SiteEmojiResource | undefined {
				return this.siteEmojiResource;
			}

			setSiteEmojiResource(siteEmojiResource?: SiteEmojiResource): void {
				this.siteEmojiResource = siteEmojiResource;
			}
		}

		const grinId: EmojiId = { shortName: ':grin:', id: '1f601' };
		const unknownId: EmojiId = { shortName: ':not-a-real-emoji:', id: 'not-a-real-emoji-id' };

		const mockProvider1 = (response: any = providerServiceData1) =>
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response,
				name: 'provider1',
			});

		const createLoadedResource = async (config: EmojiResourceConfig = defaultApiConfig) => {
			mockProvider1();
			const resource = new TestEmojiResource(config);
			await resource.fetchEmojiProvider();
			return resource;
		};

		const createFailedResource = async () => {
			mockProvider1(500);
			const resource = new TestEmojiResource(defaultApiConfig);
			await resource.getEmojiProvider();
			return resource;
		};

		const createSiteEmojiResourceStub = () => sinon.createStubInstance(SiteEmojiResource) as any;

		afterEach(() => {
			localStorage.clear();
		});

		describe('#fetchByEmojiId', () => {
			const singleEmojiUrl = (emojiId: EmojiId) => `${singleEmojiApiUrl}${emojiId.id}`;
			const singleEmojiConfig: EmojiResourceConfig = {
				providers: [provider1],
				singleEmojiApi: {
					getUrl: singleEmojiUrl,
					securityProvider: () => header(defaultSecurityCode),
				},
			};
			const grinServiceEmoji = standardServiceEmojis.emojis.find(
				(emoji: EmojiDescription) => emoji.id === grinId.id,
			);

			const mockSingleEmojiApi = (response: any) =>
				fetchMock.mock({
					matcher: `begin:${singleEmojiApiUrl}`,
					response,
					name: 'single-emoji',
				});

			it('returns a loaded emoji without using the single emoji api', async () => {
				mockSingleEmojiApi({ emojis: [grinServiceEmoji] });
				const resource = await createLoadedResource(singleEmojiConfig);

				const emoji = await resource.fetchByEmojiId(grinId, true);

				checkEmoji(grinEmoji, emoji);
				expect(fetchMock.calls('single-emoji')).toHaveLength(0);
			});

			it('fetches a single emoji when optimistic and the providers have not been loaded', async () => {
				mockProvider1();
				mockSingleEmojiApi({ emojis: [grinServiceEmoji] });
				const resource = new TestEmojiResource(singleEmojiConfig);

				const emoji = await resource.fetchByEmojiId(grinId, true);

				checkEmoji(grinEmoji, emoji);
				const singleEmojiCalls = fetchMock.calls('single-emoji');
				expect(singleEmojiCalls).toHaveLength(1);
				expect(singleEmojiCalls[0][0]).toContain(singleEmojiUrl(grinId));
				expect(singleEmojiCalls[0][1].headers[defaultSecurityHeader]).toEqual(defaultSecurityCode);
				expect(fetchMock.calls('provider1')).toHaveLength(0);
			});

			it('resolves undefined when the single emoji api returns no emoji', async () => {
				mockSingleEmojiApi({ emojis: [] });
				const resource = new TestEmojiResource(singleEmojiConfig);

				await expect(resource.fetchByEmojiId(grinId, true)).resolves.toBeUndefined();
				expect(fetchMock.calls('single-emoji')).toHaveLength(1);
			});

			it('falls back to the providers when the single emoji api fails', async () => {
				mockProvider1();
				mockSingleEmojiApi(500);
				const resource = new TestEmojiResource(singleEmojiConfig);
				resource.getEmojiProvider();

				const emoji = await resource.fetchByEmojiId(grinId, true);

				checkEmoji(grinEmoji, emoji);
				expect(fetchMock.calls('single-emoji')).toHaveLength(1);
				expect(fetchMock.calls('provider1')).toHaveLength(1);
			});

			it('resolves undefined when the single emoji api fails and the providers do not have the emoji', async () => {
				mockSingleEmojiApi(500);
				const resource = await createLoadedResource(singleEmojiConfig);

				await expect(resource.fetchByEmojiId(unknownId, true)).resolves.toBeUndefined();
				expect(fetchMock.calls('single-emoji')).toHaveLength(1);
			});

			it('does not use the single emoji api when not optimistic', async () => {
				mockSingleEmojiApi({ emojis: [grinServiceEmoji] });
				const resource = await createLoadedResource(singleEmojiConfig);

				await expect(resource.fetchByEmojiId(unknownId, false)).resolves.toBeUndefined();
				expect(fetchMock.calls('single-emoji')).toHaveLength(0);
			});

			it('resolves undefined for an unknown emoji when no single emoji api is configured', async () => {
				const resource = await createLoadedResource();

				await expect(resource.fetchByEmojiId(unknownId, true)).resolves.toBeUndefined();
			});

			it('returns a loaded emoji with tokenised media urls when there is a site emoji resource', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				const tokenisedRepresentation = {
					mediaPath: 'https://media.example.com/image?token=abc&client=def',
					width: 24,
					height: 24,
				};
				siteEmojiResource.generateTokenisedMediaURLS.returns(
					Promise.resolve({
						representation: tokenisedRepresentation,
						altRepresentation: undefined,
					}),
				);
				resource.setSiteEmojiResource(siteEmojiResource);

				const emoji = await resource.fetchByEmojiId(grinId, false);

				checkEmoji(grinEmoji, emoji);
				expect(emoji!.representation).toEqual(tokenisedRepresentation);
			});

			it('creates a site emoji resource from a single media emoji and returns it with tokenised media urls', async () => {
				const optimisticRenderingSpy = jest
					.spyOn(SiteEmojiResource.prototype, 'optimisticRendering')
					.mockReturnValue(true);
				const serviceResponse: EmojiServiceResponse = {
					emojis: [missingMediaServiceEmoji],
					meta: {
						mediaApiToken: defaultMediaApiToken(),
					},
				};
				mockSingleEmojiApi(serviceResponse);
				const resource = new TestEmojiResource(singleEmojiConfig);

				try {
					const emoji = await resource.fetchByEmojiId(missingMediaEmojiId, true);

					expect(resource.getSiteEmojiResource()).toBeInstanceOf(SiteEmojiResource);
					expect(emoji!.id).toEqual(missingMediaEmojiId.id);
					const token = defaultMediaApiToken();
					const mediaPath = (emoji!.representation as MediaApiRepresentation).mediaPath;
					const params = new URL(mediaPath).searchParams;
					expect(params.get('token')).toEqual(token.jwt);
					expect(params.get('client')).toEqual(token.clientId);
				} finally {
					optimisticRenderingSpy.mockRestore();
				}
			});
		});

		describe('#findInCategory', () => {
			it('resolves the emoji of the category once the providers have loaded', async () => {
				let resolveProvider1: (value?: any | PromiseLike<any>) => void;
				mockProvider1(
					new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				);
				const resource = new EmojiResource(defaultApiConfig);
				resource.getEmojiProvider();

				const emojisPromise = resource.findInCategory('PEOPLE');
				resolveProvider1!(providerServiceData1);
				const emojis = await emojisPromise;

				const expected = providerData1.filter(
					(emoji: EmojiDescription) => emoji.category === 'PEOPLE',
				);
				expect(expected.length).toBeGreaterThan(0);
				expect(emojis.map((emoji) => emoji.id).sort()).toEqual(
					expected.map((emoji: EmojiDescription) => emoji.id).sort(),
				);
			});

			it('resolves an empty list for a category without emoji', async () => {
				const resource = await createLoadedResource();

				await expect(resource.findInCategory('CUSTOM')).resolves.toEqual([]);
			});

			it('resolves an empty list when the providers failed to load', async () => {
				const resource = await createFailedResource();

				await expect(resource.findInCategory('PEOPLE')).resolves.toEqual([]);
			});
		});

		describe('#getAsciiMap', () => {
			it('resolves the ascii map of the loaded emoji', async () => {
				const resource = await createLoadedResource();

				const asciiMap = await resource.getAsciiMap();

				expect(asciiMap.size).toBeGreaterThan(0);
				expect(asciiMap.get(':D')!.shortName).toEqual(':smiley:');
			});

			it('resolves once the providers have loaded when requested earlier', async () => {
				mockProvider1();
				const resource = new EmojiResource(defaultApiConfig);
				const asciiMapPromise = resource.getAsciiMap();

				await resource.fetchEmojiProvider();

				expect((await asciiMapPromise).get(':D')!.shortName).toEqual(':smiley:');
			});

			it('resolves an empty map when the providers failed to load', async () => {
				const resource = await createFailedResource();

				const asciiMap = await resource.getAsciiMap();

				expect(asciiMap).toBeInstanceOf(Map);
				expect(asciiMap.size).toEqual(0);
			});
		});

		describe('#getFrequentlyUsed', () => {
			it('resolves the frequently used emoji of the repository, passing on the options', async () => {
				const resource = await createLoadedResource();
				const getFrequentlyUsed = jest
					.spyOn(resource.getRepository()!, 'getFrequentlyUsed')
					.mockReturnValue([grinEmoji]);
				const options = { limit: 5 };

				await expect(resource.getFrequentlyUsed(options)).resolves.toEqual([grinEmoji]);
				expect(getFrequentlyUsed).toHaveBeenCalledWith(options);
			});

			it('resolves an empty list when the providers failed to load', async () => {
				const resource = await createFailedResource();

				await expect(resource.getFrequentlyUsed()).resolves.toEqual([]);
			});
		});

		describe('#calculateDynamicCategories', () => {
			it('resolves the dynamic categories of the loaded emoji', async () => {
				fetchMock.mock({
					matcher: `begin:${provider2.url}`,
					response: providerServiceData2,
				});
				const resource = await createLoadedResource({
					...defaultApiConfig,
					providers: [provider1, provider2],
				});

				await expect(resource.calculateDynamicCategories()).resolves.toContain('ATLASSIAN');
			});

			it('resolves an empty list when the providers failed to load', async () => {
				const resource = await createFailedResource();

				await expect(resource.calculateDynamicCategories()).resolves.toEqual([]);
			});
		});

		describe('#recordSelection', () => {
			it('resolves without a request when there is no recordConfig and no emoji have been loaded', async () => {
				fetchMock.mock({ matcher: '*', response: 200, name: 'any-request' });
				const resource = new EmojiResource({ providers: [provider1] });

				await expect(resource.recordSelection(grinEmoji)).resolves.toBeUndefined();
				expect(fetchMock.calls('any-request')).toHaveLength(0);
			});

			it('rejects when the record endpoint fails', async () => {
				fetchMock.mock({
					name: 'record',
					matcher: `begin:${baseUrl}`,
					response: 500,
					method: 'POST',
				});
				const resource = new EmojiResource(defaultApiConfig);

				await expect(resource.recordSelection(grinEmoji)).rejects.toBeDefined();
				expect(fetchMock.calls('record')).toHaveLength(1);
			});

			it('sends the security headers of the recordConfig', async () => {
				fetchMock.mock({
					name: 'record',
					matcher: `begin:${baseUrl}`,
					response: { body: '' },
					method: 'POST',
				});
				const resource = new EmojiResource(defaultApiConfig);

				await resource.recordSelection(grinEmoji);

				const headers = fetchMock.calls('record')[0][1].headers;
				expect(headers[defaultSecurityHeader]).toEqual(defaultSecurityCode);
			});
		});

		describe('#deleteSiteEmoji', () => {
			let consoleError: jest.SpyInstance;

			beforeEach(() => {
				consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
			});

			afterEach(() => {
				consoleError.mockRestore();
			});

			it('removes the emoji from the repository once the site emoji resource has deleted it', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.deleteEmoji.returns(Promise.resolve(true));
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(resource.deleteSiteEmoji(grinEmoji)).resolves.toEqual(true);

				expect(siteEmojiResource.deleteEmoji.calledWithExactly(grinEmoji)).toEqual(true);
				expect(resource.getRepository()!.findById(grinEmoji.id)).toBeUndefined();
			});

			it('keeps the emoji in the repository when the site emoji resource could not delete it', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.deleteEmoji.returns(Promise.resolve(false));
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(resource.deleteSiteEmoji(grinEmoji)).resolves.toEqual(false);

				expect(resource.getRepository()!.findById(grinEmoji.id)).toBeDefined();
			});

			it('resolves false and keeps the emoji when the site emoji resource rejects', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.deleteEmoji.returns(Promise.reject(false));
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(resource.deleteSiteEmoji(grinEmoji)).resolves.toEqual(false);

				expect(consoleError).toHaveBeenCalledTimes(1);
				expect(resource.getRepository()!.findById(grinEmoji.id)).toBeDefined();
			});

			it('resolves false without calling the site emoji resource for an emoji without an id', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(resource.deleteSiteEmoji({ ...mediaEmoji, id: undefined })).resolves.toEqual(
					false,
				);

				expect(siteEmojiResource.deleteEmoji.called).toEqual(false);
			});

			it('resolves false when the providers failed to load', async () => {
				const resource = await createFailedResource();

				await expect(resource.deleteSiteEmoji(mediaEmoji)).resolves.toEqual(false);
			});
		});

		describe('#loadMediaEmoji', () => {
			it('returns the emoji as is when there is no site emoji resource', async () => {
				const resource = await createLoadedResource();

				expect(resource.loadMediaEmoji(mediaEmoji)).toBe(mediaEmoji);
			});

			it('returns a non-media emoji as is without using the site emoji resource', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				resource.setSiteEmojiResource(siteEmojiResource);

				expect(resource.loadMediaEmoji(grinEmoji)).toBe(grinEmoji);
				expect(siteEmojiResource.loadMediaEmoji.called).toEqual(false);
			});

			it('loads a media emoji through the site emoji resource', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				const loadedEmoji = { ...mediaEmoji, name: 'loaded' };
				siteEmojiResource.loadMediaEmoji.returns(Promise.resolve(loadedEmoji));
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(resource.loadMediaEmoji(mediaEmoji, true)).resolves.toBe(loadedEmoji);
				expect(siteEmojiResource.loadMediaEmoji.calledWithExactly(mediaEmoji, true)).toEqual(true);
			});
		});

		describe('#optimisticMediaRendering', () => {
			it('is true for a non-media emoji', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				resource.setSiteEmojiResource(siteEmojiResource);

				expect(resource.optimisticMediaRendering(grinEmoji)).toEqual(true);
				expect(siteEmojiResource.optimisticRendering.called).toEqual(false);
			});

			it('is false for a media emoji when there is no site emoji resource', async () => {
				const resource = await createLoadedResource();

				expect(resource.optimisticMediaRendering(mediaEmoji)).toEqual(false);
			});

			it.each([true, false])(
				'is %s when the site emoji resource says so for the media emoji',
				async (optimistic) => {
					const resource = await createLoadedResource();
					const siteEmojiResource = createSiteEmojiResourceStub();
					siteEmojiResource.optimisticRendering.returns(optimistic);
					resource.setSiteEmojiResource(siteEmojiResource);

					expect(resource.optimisticMediaRendering(mediaEmoji, true)).toEqual(optimistic);
					expect(siteEmojiResource.optimisticRendering.calledWithExactly(mediaEmoji, true)).toEqual(
						true,
					);
				},
			);

			it('is false while the site emoji resource does not know yet', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.optimisticRendering.returns(Promise.resolve(true));
				resource.setSiteEmojiResource(siteEmojiResource);

				expect(resource.optimisticMediaRendering(mediaEmoji)).toEqual(false);
			});
		});

		describe('#getMediaEmojiDescriptionURLWithInlineToken', () => {
			it('resolves the emoji as is when there is no site emoji resource', async () => {
				const resource = await createLoadedResource();

				await expect(resource.getMediaEmojiDescriptionURLWithInlineToken(mediaEmoji)).resolves.toBe(
					mediaEmoji,
				);
			});

			it('resolves the emoji with the tokenised representations of the site emoji resource', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				const representation = { mediaPath: 'https://media/rep?token=abc', width: 24, height: 24 };
				const altRepresentation = {
					mediaPath: 'https://media/alt?token=abc',
					width: 48,
					height: 48,
				};
				siteEmojiResource.generateTokenisedMediaURLS.returns(
					Promise.resolve({ representation, altRepresentation }),
				);
				resource.setSiteEmojiResource(siteEmojiResource);

				const emoji = await resource.getMediaEmojiDescriptionURLWithInlineToken(mediaEmoji);

				expect(emoji).toEqual({ ...mediaEmoji, representation, altRepresentation });
				expect(
					siteEmojiResource.generateTokenisedMediaURLS.calledWithExactly(
						mediaEmoji.representation,
						mediaEmoji.altRepresentation,
					),
				).toEqual(true);
			});
		});

		describe('uploading', () => {
			const upload = {
				name: 'cheese',
				shortName: ':cheese:',
				filename: 'cheese.png',
				dataURL: 'data:image/png;base64,Y2hlZXNl',
				width: 32,
				height: 32,
			};

			const uploadedEmoji = (): EmojiDescription => ({
				id: 'uploaded-cheese',
				shortName: ':cheese:',
				name: 'cheese',
				type: 'SITE',
				category: 'CUSTOM',
				searchable: true,
				representation: { mediaPath: 'https://media.example.com/cheese', width: 32, height: 32 },
			});

			const uploadConfig: EmojiResourceConfig = { ...defaultApiConfig, allowUpload: true };

			it('uploads are not supported when allowUpload is not configured, even with an upload token', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.hasUploadToken.returns(Promise.resolve(true));
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(resource.isUploadSupported()).resolves.toEqual(false);
				expect(siteEmojiResource.hasUploadToken.called).toEqual(false);
			});

			it('uploads are not supported when the providers failed to load', async () => {
				mockProvider1(500);
				const resource = new TestEmojiResource(uploadConfig);
				await resource.getEmojiProvider();

				await expect(resource.isUploadSupported()).resolves.toEqual(false);
			});

			it('rejects an upload when uploads are not supported', async () => {
				const resource = await createLoadedResource(uploadConfig);

				await expect(resource.uploadCustomEmoji(upload)).rejects.toEqual(
					'No media api support is configured',
				);
			});

			it('shows the uploaded image for the new emoji, adds it to the repository and repeats the last filter', async () => {
				const resource = await createLoadedResource(uploadConfig);
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.hasUploadToken.returns(Promise.resolve(true));
				siteEmojiResource.uploadEmoji.returns(Promise.resolve(uploadedEmoji()));
				resource.setSiteEmojiResource(siteEmojiResource);
				const onChange = new MockOnProviderChange();
				resource.subscribe(onChange);
				resource.filter(':cheese');
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(onChange.resultCalls[0].emojis).toEqual([]);

				const emoji = await resource.uploadCustomEmoji(upload);

				expect(siteEmojiResource.uploadEmoji.calledWithExactly(upload, false)).toEqual(true);
				expect(emoji.id).toEqual('uploaded-cheese');
				expect((emoji.representation as any).imagePath).toEqual(upload.dataURL);
				expect(resource.getRepository()!.findById('uploaded-cheese')).toBe(emoji);
				expect(onChange.resultCalls).toHaveLength(2);
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(onChange.resultCalls[1].emojis.map(({ id }) => id)).toEqual(['uploaded-cheese']);
			});

			it('does not prepare for upload without a site emoji resource', async () => {
				const resource = await createLoadedResource(uploadConfig);

				await expect(resource.prepareForUpload()).resolves.toBeUndefined();
			});

			it('prepares the site emoji resource for upload', async () => {
				const resource = await createLoadedResource(uploadConfig);
				const siteEmojiResource = createSiteEmojiResourceStub();
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(resource.prepareForUpload()).resolves.toBeUndefined();
				expect(siteEmojiResource.prepareForUpload.calledOnce).toEqual(true);
			});
		});
	});
	/* eslint-enable testing-library/await-async-queries */
});
