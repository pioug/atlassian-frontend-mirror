import fetchMock from 'fetch-mock/cjs/client';
import * as sinon from 'sinon';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill

import type {
	OnProviderChange,
	SecurityOptions,
	ServiceConfig,
} from '@atlaskit/util-service-support/types';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type EmojiRepository from '../../../api/EmojiRepository';
import EmojiResource, { type EmojiResourceConfig } from '../../../api/EmojiResource';
import SiteEmojiResource from '../../../api/media/SiteEmojiResource';
import {
	type EmojiDescription,
	type EmojiId,
	type EmojiSearchResult,
	SearchSort,
} from '../../../types';
import * as samplingUfo from '../../../util/analytics/samplingUfo';
import * as constants from '../../../util/constants';
import {
	defaultMediaApiToken,
	filterToSearchable,
	grinEmoji,
	mediaEmoji,
	missingMediaEmoji,
	missingMediaEmojiId,
	siteServiceEmojis,
	siteUrl,
	standardEmojis,
	standardServiceEmojis,
} from '../_test-data';
import { alwaysPromise } from '../_test-util';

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
const checkOrder = (expected: EmojiDescription[], actual: EmojiDescription[]) => {
	expect(actual.length).toEqual(expected.length);
	expected.forEach((emoji, idx) => {
		checkEmoji(emoji, actual[idx]);
	});
};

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

		describe('#constructor', () => {
			it('throws when no providers are specified', () => {
				expect(() => new EmojiResource({ ...defaultApiConfig, providers: [] })).toThrow(
					'No providers specified',
				);
			});

			it('does not add the teamoji 26 query parameter when the url already has one', () => {
				const resource = new EmojiResource({
					...defaultApiConfig,
					providers: [
						{ url: 'https://example.com/gateway/api/emoji/atlassian?useTeamoji26=false' },
						{ url: 'https://example.com/gateway/api/emoji/atlassian?foo=bar&useTeamoji26=true' },
					],
				});

				expect(resource.emojiProviderConfig.providers.map(({ url }) => url)).toEqual([
					'https://example.com/gateway/api/emoji/atlassian?useTeamoji26=false',
					'https://example.com/gateway/api/emoji/atlassian?foo=bar&useTeamoji26=true',
				]);
			});

			it('keeps the hash at the end when adding the teamoji 26 query parameter to a url without a query', () => {
				const resource = new EmojiResource({
					...defaultApiConfig,
					providers: [{ url: 'https://example.com/gateway/api/emoji/atlassian#section' }],
				});

				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(resource.emojiProviderConfig.providers[0].url).toEqual(
					'https://example.com/gateway/api/emoji/atlassian?useTeamoji26=true#section',
				);
			});

			it('keeps the other settings of each provider and of the config', () => {
				const securityProvider = () => header(defaultSecurityCode);
				const config: EmojiResourceConfig = {
					...defaultApiConfig,
					allowUpload: true,
					providers: [{ url: 'https://example.com/gateway/api/emoji/atlassian', securityProvider }],
				};

				const resource = new EmojiResource(config);

				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(resource.emojiProviderConfig.providers[0].securityProvider).toBe(securityProvider);
				expect(resource.emojiProviderConfig.allowUpload).toEqual(true);
				expect(resource.emojiProviderConfig.recordConfig).toBe(defaultApiConfig.recordConfig);
				// the supplied config is left untouched
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(config.providers[0].url).toEqual('https://example.com/gateway/api/emoji/atlassian');
			});

			it('leaves singleEmojiApi and optimisticImageApi undefined when they are not configured', () => {
				passGate('migrate-remaining-emoji-provider-integrations');
				passGate('use-elements-emoji-path-rewrite-for-ascii');

				const resource = new EmojiResource(defaultApiConfig);

				expect(resource.emojiProviderConfig.singleEmojiApi).toBeUndefined();
				expect(resource.emojiProviderConfig.optimisticImageApi).toBeUndefined();
			});

			it('keeps the other settings of singleEmojiApi when rewriting its url', () => {
				passGate('migrate-remaining-emoji-provider-integrations');
				passGate('use-elements-emoji-path-rewrite-for-ascii');
				const securityProvider = () => header(defaultSecurityCode);

				const resource = new EmojiResource({
					...defaultApiConfig,
					singleEmojiApi: {
						getUrl: ({ id }) => `/gateway/api/emoji/single/${id}`,
						securityProvider,
					},
				});

				expect(resource.emojiProviderConfig.singleEmojiApi!.securityProvider).toBe(
					securityProvider,
				);
				expect(resource.emojiProviderConfig.singleEmojiApi!.getUrl(grinId)).toEqual(
					'/gateway/api/elements/emoji/single/1f601',
				);
			});
		});

		describe('#getSelectedTone and #setSelectedTone', () => {
			it('has no selected tone when nothing has been stored', () => {
				const resource = new EmojiResource(defaultApiConfig);

				expect(resource.getSelectedTone()).toBeUndefined();
			});

			it('uses the tone that was previously stored', () => {
				localStorage.setItem(constants.selectedToneStorageKey, '3');

				const resource = new EmojiResource(defaultApiConfig);

				expect(resource.getSelectedTone()).toEqual(3);
			});

			it('has no selected tone when the stored value is not a number', () => {
				localStorage.setItem(constants.selectedToneStorageKey, 'not-a-number');

				const resource = new EmojiResource(defaultApiConfig);

				expect(resource.getSelectedTone()).toBeUndefined();
			});

			it('returns the tone that was set and makes it available to new resources', () => {
				const resource = new EmojiResource(defaultApiConfig);

				resource.setSelectedTone(4);

				expect(resource.getSelectedTone()).toEqual(4);
				expect(new EmojiResource(defaultApiConfig).getSelectedTone()).toEqual(4);
			});

			it('clears the stored tone when the tone is unset', () => {
				const resource = new EmojiResource(defaultApiConfig);
				resource.setSelectedTone(4);

				resource.setSelectedTone(undefined);

				expect(resource.getSelectedTone()).toBeUndefined();
				expect(new EmojiResource(defaultApiConfig).getSelectedTone()).toBeUndefined();
			});

			it('still selects the tone when it cannot be stored', () => {
				const setItem = localStorage.setItem as jest.Mock;
				const originalSetItem = setItem.getMockImplementation()!;
				const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
				const resource = new EmojiResource(defaultApiConfig);
				setItem.mockImplementation((key: string, value: string) => {
					if (key === constants.selectedToneStorageKey) {
						throw new Error('storage is full');
					}
					return originalSetItem(key, value);
				});

				try {
					expect(() => resource.setSelectedTone(2)).not.toThrow();
					expect(resource.getSelectedTone()).toEqual(2);
					expect(consoleError).toHaveBeenCalledTimes(1);
				} finally {
					setItem.mockImplementation(originalSetItem);
					consoleError.mockRestore();
				}
			});
		});

		describe('#getCurrentUser', () => {
			it('returns the user from the config', () => {
				const resource = new EmojiResource({ ...defaultApiConfig, currentUser: { id: 'user-1' } });

				expect(resource.getCurrentUser()).toEqual({ id: 'user-1' });
			});

			it('returns undefined when no user is configured', () => {
				const resource = new EmojiResource(defaultApiConfig);

				expect(resource.getCurrentUser()).toBeUndefined();
			});
		});

		describe('#getOptimisticImageURL', () => {
			it('returns the url from the optimisticImageApi config', () => {
				const resource = new EmojiResource({
					...defaultApiConfig,
					optimisticImageApi: {
						getUrl: ({ id }) => `https://p1/emoji/image/${id}`,
					},
				});

				expect(resource.getOptimisticImageURL(grinId)).toEqual('https://p1/emoji/image/1f601');
			});

			it('returns undefined when no optimisticImageApi is configured', () => {
				const resource = new EmojiResource(defaultApiConfig);

				expect(resource.getOptimisticImageURL(grinId)).toBeUndefined();
			});
		});

		describe('#getEmojiProvider', () => {
			it('resolves to the resource itself once the providers are fetched', async () => {
				mockProvider1();
				const resource = new TestEmojiResource(defaultApiConfig);

				await expect(resource.getEmojiProvider()).resolves.toBe(resource);
				expect(fetchMock.calls('provider1')).toHaveLength(1);
				expect(resource.getRepository()).toBeDefined();
			});

			it('resolves to the resource itself when fetching the providers fails', async () => {
				mockProvider1(500);
				const resource = new TestEmojiResource(defaultApiConfig);

				await expect(resource.getEmojiProvider()).resolves.toBe(resource);
				expect(resource.getRepository()).toBeUndefined();
			});

			it('does not fetch the providers by default when only fetching on demand', async () => {
				mockProvider1();
				const resource = new TestEmojiResource({
					...defaultApiConfig,
					options: { onlyFetchOnDemand: true },
				});

				await expect(resource.getEmojiProvider()).resolves.toBe(resource);
				expect(fetchMock.calls('provider1')).toHaveLength(0);
			});

			it('fetches the providers when asked to, even when only fetching on demand', async () => {
				mockProvider1();
				const resource = new TestEmojiResource({
					...defaultApiConfig,
					options: { onlyFetchOnDemand: true },
				});

				await resource.getEmojiProvider({ fetchAtStart: true });

				expect(fetchMock.calls('provider1')).toHaveLength(1);
			});
		});

		describe('#fetchEmojiProvider', () => {
			it('resolves the repository holding the emoji of the provider', async () => {
				mockProvider1();
				const resource = new TestEmojiResource(defaultApiConfig);

				const repository = await resource.fetchEmojiProvider();

				expect(repository).toBe(resource.getRepository());
				checkOrder(providerData1, repository!.all().emojis);
			});

			it('sends the security headers of the provider', async () => {
				mockProvider1();
				const resource = new TestEmojiResource(defaultApiConfig);

				await resource.fetchEmojiProvider();

				const headers = fetchMock.calls('provider1')[0][1].headers;
				expect(headers[defaultSecurityHeader]).toEqual(defaultSecurityCode);
			});

			it('does not fetch again once the providers have been fetched', async () => {
				mockProvider1();
				const resource = new TestEmojiResource(defaultApiConfig);
				const repository = await resource.fetchEmojiProvider();

				await expect(resource.fetchEmojiProvider()).resolves.toBe(repository);
				expect(fetchMock.calls('provider1')).toHaveLength(1);
			});

			it('fetches again and replaces the repository when forced', async () => {
				mockProvider1();
				const resource = new TestEmojiResource(defaultApiConfig);
				const repository = await resource.fetchEmojiProvider();

				const refetchedRepository = await resource.fetchEmojiProvider(true);

				expect(fetchMock.calls('provider1')).toHaveLength(2);
				expect(refetchedRepository).toBeDefined();
				expect(refetchedRepository).not.toBe(repository);
				checkOrder(providerData1, refetchedRepository!.all().emojis);
			});

			it('rejects and notifies subscribers when a provider cannot be fetched', async () => {
				mockProvider1(500);
				const resource = new TestEmojiResource(defaultApiConfig);
				const onChange = new MockOnProviderChange();
				resource.subscribe(onChange);

				await expect(resource.fetchEmojiProvider()).rejects.toThrow(
					`failed to fetch emoji from ${provider1.url}`,
				);
				expect(onChange.errorCalls).toHaveLength(1);
				expect(resource.getRepository()).toBeUndefined();
			});
		});

		describe('site emoji resource initialisation', () => {
			let optimisticRenderingSpy: jest.SpyInstance;

			const siteConfig: EmojiResourceConfig = { providers: [{ url: siteUrl }] };

			const mockSiteProvider = (response: any) =>
				fetchMock.mock({
					matcher: `begin:${siteUrl}`,
					response,
					name: 'site-provider',
				});

			beforeEach(() => {
				optimisticRenderingSpy = jest.spyOn(SiteEmojiResource.prototype, 'optimisticRendering');
			});

			afterEach(() => {
				optimisticRenderingSpy.mockRestore();
			});

			it('creates a site emoji resource and primes it with the first emoji when the provider returns a media token', async () => {
				optimisticRenderingSpy.mockReturnValue(Promise.resolve(true));
				mockSiteProvider(siteServiceEmojis());
				const resource = new TestEmojiResource(siteConfig);

				await resource.fetchEmojiProvider();

				expect(resource.getSiteEmojiResource()).toBeInstanceOf(SiteEmojiResource);
				expect(optimisticRenderingSpy).toHaveBeenCalledTimes(1);
				expect(optimisticRenderingSpy.mock.calls[0][0].id).toEqual(
					// @ts-expect-error - TS2532 - Value may be undefined.
					siteServiceEmojis().emojis[0].id,
				);
			});

			it('still loads the provider when priming the site emoji resource fails', async () => {
				optimisticRenderingSpy.mockReturnValue(Promise.reject('cannot prime'));
				mockSiteProvider(siteServiceEmojis());
				const resource = new TestEmojiResource(siteConfig);

				const repository = await resource.fetchEmojiProvider();

				expect(resource.getSiteEmojiResource()).toBeInstanceOf(SiteEmojiResource);
				expect(repository!.findById(mediaEmoji.id!)).toBeDefined();
			});

			it('loads the provider when the site emoji resource is already primed', async () => {
				optimisticRenderingSpy.mockReturnValue(true);
				mockSiteProvider(siteServiceEmojis());
				const resource = new TestEmojiResource(siteConfig);

				const repository = await resource.fetchEmojiProvider();

				expect(resource.getSiteEmojiResource()).toBeInstanceOf(SiteEmojiResource);
				expect(repository!.findById(mediaEmoji.id!)).toBeDefined();
			});

			it('creates a site emoji resource without priming it when the provider has no emoji', async () => {
				mockSiteProvider({ emojis: [], meta: { mediaApiToken: defaultMediaApiToken() } });
				const resource = new TestEmojiResource(siteConfig);

				await resource.fetchEmojiProvider();

				expect(resource.getSiteEmojiResource()).toBeInstanceOf(SiteEmojiResource);
				expect(optimisticRenderingSpy).not.toHaveBeenCalled();
			});

			it('does not create a site emoji resource when the provider returns no media token', async () => {
				mockSiteProvider({ emojis: siteServiceEmojis().emojis });
				const resource = new TestEmojiResource(siteConfig);

				await resource.fetchEmojiProvider();

				expect(resource.getSiteEmojiResource()).toBeUndefined();
				expect(optimisticRenderingSpy).not.toHaveBeenCalled();
			});
		});

		describe('#filter', () => {
			it('notifies subscribers that the resource is not ready before any emoji are loaded', () => {
				const resource = new EmojiResource(defaultApiConfig);
				const onChange = new MockOnProviderChange();
				resource.subscribe(onChange);

				resource.filter('grin');

				expect(onChange.notReadyCalls).toEqual(1);
				expect(onChange.resultCalls).toHaveLength(0);
			});

			it('notifies subscribers with the search result, applying the search options', async () => {
				const resource = await createLoadedResource();
				const onChange = new MockOnProviderChange();
				resource.subscribe(onChange);

				resource.filter('', { limit: 2, sort: SearchSort.None });

				expect(onChange.resultCalls).toHaveLength(1);
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(onChange.resultCalls[0].query).toEqual('');
				// @ts-expect-error - TS2532 - Value may be undefined.
				checkOrder(providerData1.slice(0, 2), onChange.resultCalls[0].emojis);
			});

			it('notifies subscribers with an empty result when nothing matches', async () => {
				const resource = await createLoadedResource();
				const onChange = new MockOnProviderChange();
				resource.subscribe(onChange);

				resource.filter(':not-a-real-emoji');

				expect(onChange.resultCalls).toHaveLength(1);
				expect(onChange.resultCalls[0]).toEqual({ emojis: [], query: ':not-a-real-emoji' });
			});

			it('repeats the last filter once the providers have loaded', async () => {
				mockProvider1();
				const resource = new TestEmojiResource(defaultApiConfig);
				const onChange = new MockOnProviderChange();
				resource.subscribe(onChange);
				resource.filter(':grin');
				expect(onChange.notReadyCalls).toEqual(1);

				await resource.fetchEmojiProvider();

				expect(onChange.resultCalls).toHaveLength(1);
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(onChange.resultCalls[0].query).toEqual(':grin');
				// @ts-expect-error - TS2532 - Value may be undefined.
				checkEmoji(grinEmoji, onChange.resultCalls[0].emojis[0]);
			});
		});

		describe('#findByShortName', () => {
			it('passes the provider lookup order on to the repository', async () => {
				const resource = await createLoadedResource();
				const findByShortName = jest.spyOn(resource.getRepository()!, 'findByShortName');

				const emoji = await resource.findByShortName(':grin:', ['SITE', 'STANDARD']);

				checkEmoji(grinEmoji, emoji);
				expect(findByShortName).toHaveBeenCalledWith(':grin:', ['SITE', 'STANDARD']);
			});

			it('resolves undefined when the providers failed to load', async () => {
				const resource = await createFailedResource();

				await expect(alwaysPromise(resource.findByShortName(':grin:'))).resolves.toBeUndefined();
			});
		});

		describe('#findById', () => {
			it('resolves undefined when the providers failed to load', async () => {
				const resource = await createFailedResource();

				await expect(alwaysPromise(resource.findById('1f601'))).resolves.toBeUndefined();
			});
		});

		describe('#findByEmojiId', () => {
			it('resolves undefined when the providers failed to load', async () => {
				const resource = await createFailedResource();

				await expect(alwaysPromise(resource.findByEmojiId(grinId))).resolves.toBeUndefined();
			});

			it('does not ask the site emoji resource for an emoji that is in the repository', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				resource.setSiteEmojiResource(siteEmojiResource);

				const emoji = await resource.findByEmojiId(grinId);

				checkEmoji(grinEmoji, emoji);
				expect(siteEmojiResource.findEmoji.called).toEqual(false);
			});

			it('does not ask the site emoji resource when the emoji id has no id', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				resource.setSiteEmojiResource(siteEmojiResource);

				const emoji = await resource.findByEmojiId({ shortName: ':grin:' });

				checkEmoji(grinEmoji, emoji);
				expect(siteEmojiResource.findEmoji.called).toEqual(false);
			});

			it('finds an unknown emoji through the site emoji resource and adds it to the repository', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.findEmoji.returns(Promise.resolve(missingMediaEmoji));
				resource.setSiteEmojiResource(siteEmojiResource);

				const emoji = await resource.findByEmojiId(missingMediaEmojiId);

				expect(emoji).toEqual(missingMediaEmoji);
				expect(siteEmojiResource.findEmoji.calledWithExactly(missingMediaEmojiId)).toEqual(true);
				expect(resource.getRepository()!.findById(missingMediaEmojiId.id!)).toEqual(
					missingMediaEmoji,
				);

				// now known, so the site emoji resource is not asked again
				await resource.findByEmojiId(missingMediaEmojiId);
				expect(siteEmojiResource.findEmoji.callCount).toEqual(1);
			});

			it('falls back to the shortName when the site emoji resource does not know the emoji either', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.findEmoji.returns(Promise.resolve(undefined));
				resource.setSiteEmojiResource(siteEmojiResource);

				const emoji = await resource.findByEmojiId({
					id: 'not-a-real-emoji-id',
					shortName: ':grin:',
				});

				checkEmoji(grinEmoji, emoji);
				expect(siteEmojiResource.findEmoji.callCount).toEqual(1);
			});

			it('resolves undefined when the emoji cannot be found by id or shortName', async () => {
				const resource = await createLoadedResource();
				const siteEmojiResource = createSiteEmojiResourceStub();
				siteEmojiResource.findEmoji.returns(Promise.resolve(undefined));
				resource.setSiteEmojiResource(siteEmojiResource);

				await expect(alwaysPromise(resource.findByEmojiId(unknownId))).resolves.toBeUndefined();
			});
		});
	});
	/* eslint-enable testing-library/await-async-queries */
});
