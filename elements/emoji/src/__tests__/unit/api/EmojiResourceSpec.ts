import fetchMock from 'fetch-mock/cjs/client';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill

import { fg } from '@atlaskit/platform-feature-flags/fg';
import type {
	OnProviderChange,
	SecurityOptions,
	ServiceConfig,
} from '@atlaskit/util-service-support/types';

import EmojiResource, {
	type EmojiResourceConfig,
	supportsUploadFeature,
} from '../../../api/EmojiResource';
import {
	type EmojiDescription,
	type EmojiProvider,
	type EmojiSearchResult,
	ProviderTypes,
	SearchSort,
} from '../../../types';
import * as samplingUfo from '../../../util/analytics/samplingUfo';
import { ufoExperiences } from '../../../util/analytics/ufoExperiences';
import * as constants from '../../../util/constants';
import {
	atlassianEmojis,
	atlassianServiceEmojis,
	filterToSearchable,
	standardEmojis,
	standardServiceEmojis,
	thumbsupEmoji,
} from '../_test-data';
import { ErrorEmojiResource } from './_resource-spec-util';

jest.mock('../../../util/constants', () => {
	const originalModule = jest.requireActual('../../../util/constants');
	return {
		...originalModule,
		SAMPLING_RATE_EMOJI_RESOURCE_FETCHED_EXP: 1,
	};
});

jest.mock('@atlaskit/platform-feature-flags/fg', () => ({
	...jest.requireActual('@atlaskit/platform-feature-flags/fg'),
	fg: jest.fn(),
}));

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
const providerData2 = filterToSearchable(atlassianEmojis);
const providerServiceData1 = standardServiceEmojis;
const providerServiceData2 = atlassianServiceEmojis;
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
		jest.mocked(fg).mockReturnValue(false);
	});

	afterEach(() => {
		fetchMock.restore();
	});

	describe('#test data', () => {
		it('expected test data', () => {
			expect(standardEmojis.length > 0).toEqual(true);
			expect(atlassianEmojis.length > 0).toEqual(true);
		});
	});

	describe('#constructor', () => {
		it('activeLoaders is logical amount if SiteEmojiResource errors', async () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: 500,
			});

			const resource = new ErrorEmojiResource(defaultApiConfig);
			const spy = jest.spyOn(resource, 'initSiteEmojiResource');
			// should always resolve emoji provider, even if fetchEmojiProvider inside failed
			try {
				await resource.getEmojiProvider();
			} catch (err) {
				expect(err).not.toBeDefined();
			}
			expect(spy).not.toHaveBeenCalled();
			expect(resource.getActiveLoaders()).toEqual(0);
		});

		it.each([
			{ enabled: false, path: 'gateway/api/emoji' },
			{ enabled: true, path: 'gateway/api/elements/emoji' },
		])('routes emoji URLs when the migration gate is $enabled', ({ enabled, path }) => {
			jest
				.mocked(fg)
				.mockImplementation(
					(flag) => flag === 'migrate-remaining-emoji-provider-integrations' && enabled,
				);
			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [
					{ url: 'https://example.com/gateway/api/emoji/site' },
					{ url: 'gateway/api/emoji/standard' },
					{ url: 'https://example.com/custom/emoji/standard' },
				],
				singleEmojiApi: {
					getUrl: ({ id }) => `/gateway/api/emoji/single/${id}`,
				},
				optimisticImageApi: {
					getUrl: ({ id }) => `gateway/api/emoji/image/${id}`,
				},
			});
			const emojiId = { id: 'abc', shortName: ':abc:' };

			expect(resource.emojiProviderConfig.providers.map(({ url }) => url)).toEqual([
				`https://example.com/${path}/site`,
				`${path}/standard`,
				'https://example.com/custom/emoji/standard',
			]);
			expect(resource.emojiProviderConfig.singleEmojiApi?.getUrl(emojiId)).toEqual(
				`/${path}/single/abc`,
			);
			expect(resource.emojiProviderConfig.optimisticImageApi?.getUrl(emojiId)).toEqual(
				`${path}/image/abc`,
			);
		});

		it.each([
			{ migrate: true, ascii: true, expected: '/gateway/api/elements/emoji/ascii' },
			{ migrate: true, ascii: false, expected: '/gateway/api/emoji/ascii' },
			{ migrate: false, ascii: true, expected: '/gateway/api/emoji/ascii' },
		])(
			'routes asciiApi to $expected when the migration gate is $migrate and the ascii gate is $ascii',
			({ migrate, ascii, expected }) => {
				jest
					.mocked(fg)
					.mockImplementation(
						(flag) =>
							(flag === 'migrate-remaining-emoji-provider-integrations' && migrate) ||
							(flag === 'use-elements-emoji-path-rewrite-for-ascii' && ascii),
					);
				const resource = new EmojiResource({
					...defaultApiConfig,
					asciiApi: '/gateway/api/emoji/ascii',
				});

				expect(resource.emojiProviderConfig.asciiApi).toEqual(expected);
			},
		);

		it('adds teamoji 26 query parameter to atlassian provider urls', () => {
			const config: EmojiResourceConfig = {
				...defaultApiConfig,
				providers: [
					{
						url: 'https://example.com/gateway/api/emoji/standard',
					},
					{
						url: 'https://example.com/gateway/api/emoji/atlassian',
					},
					{
						url: 'https://example.com/gateway/api/emoji/atlassian?foo=bar#section',
					},
				],
			};

			const resource = new EmojiResource(config);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(resource.emojiProviderConfig.providers[0].url).toEqual(
				'https://example.com/gateway/api/emoji/standard',
			);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(resource.emojiProviderConfig.providers[1].url).toEqual(
				'https://example.com/gateway/api/emoji/atlassian?useTeamoji26=true',
			);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(resource.emojiProviderConfig.providers[2].url).toEqual(
				'https://example.com/gateway/api/emoji/atlassian?foo=bar&useTeamoji26=true#section',
			);
		});

		it('rewrites absolute and relative provider urls when the part 2 migration flag is enabled', () => {
			jest
				.mocked(fg)
				.mockImplementation(
					(flag) => flag === 'migrate-remaining-emoji-provider-integrations-pt-2',
				);
			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [
					{ url: 'https://example.com/gateway/api/emoji/site' },
					{ url: 'gateway/api/emoji/standard' },
				],
			});

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(resource.emojiProviderConfig.providers[0].url).toEqual(
				'https://example.com/gateway/api/elements/emoji/site',
			);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(resource.emojiProviderConfig.providers[1].url).toEqual(
				'gateway/api/elements/emoji/standard',
			);
		});
	});

	describe('#get emoji provider', () => {
		it('get emoji provider with disable auto fetch at start', async () => {
			const resource = new EmojiResource(defaultApiConfig);
			resource.fetchEmojiProvider = jest.fn();
			resource.getEmojiProvider({ fetchAtStart: false });
			expect(resource.fetchEmojiProvider).not.toHaveBeenCalled();
		});
		it('get emoji provider with auto fetch at start', async () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: providerServiceData1,
			});
			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromise = onChange.waitForResult().then((emojiResponse) => {
				expect(onChange.resultCalls.length).toEqual(1);
				expect(emojiResponse.emojis.length).toEqual(providerData1.length);
				checkOrder(providerData1, emojiResponse.emojis);
			});
			resource.subscribe(onChange);
			resource.filter('');
			return filteredPromise;
		});
		it('get emoji provider with failure should still return emojiProvider', async () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: 500,
			});
			const resource = new EmojiResource(defaultApiConfig);
			const emojiProvider = resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			resource.subscribe(onChange);
			resource.filter('');
			expect(emojiProvider).toBeDefined();
			const filteredPromise = onChange.waitForAnyCall().then((emojiResponse) => {
				expect(onChange.errorCalls.length).toEqual(1);
			});
			return filteredPromise;
		});
	});

	describe('#onlyFetchOnDemand', () => {
		it('only fetch on demand should return false by default if no config set', () => {
			const resource = new EmojiResource(defaultApiConfig);
			expect(resource.onlyFetchOnDemand()).toEqual(false);
		});
		it('only fetch on demand should return true if config is set true', () => {
			const config = {
				...defaultApiConfig,
				options: {
					onlyFetchOnDemand: true,
				},
			};
			const resource = new EmojiResource(config);
			expect(resource.onlyFetchOnDemand()).toEqual(true);
		});
		it('only fetch on demand should return false if config is set false', () => {
			const config = {
				...defaultApiConfig,
				options: {
					onlyFetchOnDemand: false,
				},
			};
			const resource = new EmojiResource(config);
			expect(resource.onlyFetchOnDemand()).toEqual(false);
		});
	});

	describe('#filter', () => {
		it('no providers', () => {
			const config = {
				...defaultApiConfig,
				providers: [],
			};
			try {
				new EmojiResource(config);
				expect(true).toEqual(false);
			} catch (e) {
				expect(true).toEqual(true);
			}
		});

		it('single provider all emoji', () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: providerServiceData1,
			});

			const config = {
				...defaultApiConfig,
				providers: [provider1],
			};

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromise = onChange.waitForResult().then((emojiResponse) => {
				expect(onChange.resultCalls.length).toEqual(1);
				expect(emojiResponse.emojis.length).toEqual(providerData1.length);
				checkOrder(providerData1, emojiResponse.emojis);
			});
			resource.subscribe(onChange);
			resource.filter('');
			return filteredPromise;
		});

		it('single provider all emoji with skin tone search option', () => {
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: providerServiceData1,
			});

			const config = {
				...defaultApiConfig,
				providers: [provider1],
			};

			const skinTone = 2;
			const resource = new EmojiResource(config);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromise = onChange.waitForResult().then((emojiResponse) => {
				expect(onChange.resultCalls.length).toEqual(1);
				expect(emojiResponse.emojis.length).toEqual(1);
				const expectedSelectedSkinEmoji = (thumbsupEmoji.skinVariations &&
					thumbsupEmoji.skinVariations[skinTone - 1]) as EmojiDescription;
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(emojiResponse.emojis[0].id).toEqual(expectedSelectedSkinEmoji.id);
				const emoji = emojiResponse.emojis[0];
				// @ts-expect-error - TS18048 - Value may be undefined.
				expect(emoji.shortName).toEqual(expectedSelectedSkinEmoji.shortName);
				// @ts-expect-error - TS18048 - Value may be undefined.
				expect(emoji.id).toEqual(expectedSelectedSkinEmoji.id);
			});
			resource.subscribe(onChange);
			resource.filter('thumbsup', { skinTone });
			return filteredPromise;
		});

		it('multiple providers', () => {
			const expStandard = ufoExperiences['emoji-resource-fetched'].getInstance(
				ProviderTypes.STANDARD,
			);
			const expSite = ufoExperiences['emoji-resource-fetched'].getInstance(ProviderTypes.SITE);
			const expStandardStartSpy = jest.spyOn(expStandard, 'start');
			const expStandardFailureSpy = jest.spyOn(expStandard, 'failure');
			const expStandardSuccessSpy = jest.spyOn(expStandard, 'success');
			const expSiteStartSpy = jest.spyOn(expSite, 'start');
			const expSiteFailureSpy = jest.spyOn(expSite, 'failure');
			const expSiteSuccessSpy = jest.spyOn(expSite, 'success');

			const config = {
				...defaultApiConfig,
				providers: [provider1, provider2],
			};
			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: providerServiceData1,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: providerServiceData2,
				});

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromise = onChange.waitForResults(2).then(() => {
				expect(onChange.resultCalls.length).toEqual(2);
				// @ts-expect-error - TS2532 - Value may be undefined.
				const emojis = onChange.resultCalls[1].emojis;
				expect(emojis.length).toEqual(providerData1.length + providerData2.length);
				checkOrder([...providerData1, ...providerData2], emojis);
				// both providers fetched successfully
				expect(expStandardStartSpy).toHaveBeenCalled();
				expect(expStandardFailureSpy).not.toHaveBeenCalled();
				expect(expStandardSuccessSpy).toHaveBeenCalled();
				expect(expSiteStartSpy).toHaveBeenCalled();
				expect(expSiteFailureSpy).not.toHaveBeenCalled();
				expect(expSiteSuccessSpy).toHaveBeenCalled();
			});
			resource.subscribe(onChange);
			resource.filter('', { sort: SearchSort.None });

			return filteredPromise;
		});

		it('multiple providers out of order response, returned in provider config order', () => {
			const expStandard = ufoExperiences['emoji-resource-fetched'].getInstance(
				ProviderTypes.STANDARD,
			);
			const expSite = ufoExperiences['emoji-resource-fetched'].getInstance(ProviderTypes.SITE);
			const expStandardStartSpy = jest.spyOn(expStandard, 'start');
			const expStandardFailureSpy = jest.spyOn(expStandard, 'failure');
			const expStandardSuccessSpy = jest.spyOn(expStandard, 'success');
			const expSiteStartSpy = jest.spyOn(expSite, 'start');
			const expSiteFailureSpy = jest.spyOn(expSite, 'failure');
			const expSiteSuccessSpy = jest.spyOn(expSite, 'success');

			const config = {
				...defaultApiConfig,
				providers: [provider1, provider2],
			};

			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: providerServiceData2,
				});

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromiseChain = onChange
				.waitForResult()
				.then(() => {
					expect(onChange.resultCalls.length).toEqual(1);
					// @ts-expect-error - TS2532 - Value may be undefined.
					const emojis = onChange.resultCalls[0].emojis;
					expect(emojis.length).toEqual(providerData2.length);
					checkOrder(providerData2, emojis);
					// Complete 1st emoji set
					resolveProvider1(providerServiceData1);
					return onChange.waitForResult();
				})
				.then(() => {
					// After 2nd dataset is loaded, this is for the 1st data set
					expect(onChange.resultCalls.length).toEqual(2);
					// @ts-expect-error - TS2532 - Value may be undefined.
					const emojis = onChange.resultCalls[1].emojis;
					expect(emojis.length).toEqual(providerData1.length + providerData2.length);
					checkOrder([...providerData1, ...providerData2], emojis);
					// 2 providers fetched successfully
					expect(expStandardStartSpy).toHaveBeenCalled();
					expect(expStandardFailureSpy).not.toHaveBeenCalled();
					expect(expStandardSuccessSpy).toHaveBeenCalled();
					expect(expSiteStartSpy).toHaveBeenCalled();
					expect(expSiteFailureSpy).not.toHaveBeenCalled();
					expect(expSiteSuccessSpy).toHaveBeenCalled();
					// site provider finished first
					expect(expSite.metrics.endTime!).toBeLessThan(expStandard.metrics.endTime!);
				});
			resource.subscribe(onChange);
			resource.filter('', { sort: SearchSort.None });
			return filteredPromiseChain;
		});

		it('multiple providers, one fails', () => {
			const expStandard = ufoExperiences['emoji-resource-fetched'].getInstance(
				ProviderTypes.STANDARD,
			);
			const expSite = ufoExperiences['emoji-resource-fetched'].getInstance(ProviderTypes.SITE);
			const expStandardStartSpy = jest.spyOn(expStandard, 'start');
			const expStandardFailureSpy = jest.spyOn(expStandard, 'failure');
			const expStandardSuccessSpy = jest.spyOn(expStandard, 'success');
			const expSiteStartSpy = jest.spyOn(expSite, 'start');
			const expSiteFailureSpy = jest.spyOn(expSite, 'failure');
			const expSiteSuccessSpy = jest.spyOn(expSite, 'success');

			const config = {
				...defaultApiConfig,
				providers: [provider1, provider2],
			};
			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: 401,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: providerServiceData2,
				});

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromise = onChange.waitForResult().then(() => {
				expect(onChange.resultCalls.length).toEqual(1);
				// @ts-expect-error - TS2532 - Value may be undefined.
				const emojis = onChange.resultCalls[0].emojis;
				expect(emojis.length).toEqual(providerData2.length);
				checkOrder(providerData2, emojis);
				expect(onChange.errorCalls.length).toEqual(1);

				// first provider fetched failed
				expect(expStandardStartSpy).toHaveBeenCalled();
				expect(expStandardFailureSpy).toHaveBeenCalled();
				expect(expStandardSuccessSpy).not.toHaveBeenCalled();
				// second provider fetched success
				expect(expSiteStartSpy).toHaveBeenCalled();
				expect(expSiteFailureSpy).not.toHaveBeenCalled();
				expect(expSiteSuccessSpy).toHaveBeenCalled();
			});
			resource.subscribe(onChange);
			resource.filter('', { sort: SearchSort.None });
			return filteredPromise;
		});

		it('single provider slow', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromise = onChange
				.waitForAnyCall()
				.then(() => {
					expect(onChange.notReadyCalls).toEqual(1);
					// Complete 1st emoji set
					resolveProvider1(providerServiceData1);
					return onChange.waitForResult();
				})
				.then(() => {
					expect(onChange.resultCalls.length).toEqual(1);
					// @ts-expect-error - TS2532 - Value may be undefined.
					const emojis = onChange.resultCalls[0].emojis;
					expect(emojis.length).toEqual(providerData1.length);
					checkOrder(providerData1, emojis);
				});
			resource.subscribe(onChange);
			resource.filter('');
			return filteredPromise;
		});

		it('multiple providers filtered', () => {
			const config = {
				...defaultApiConfig,
				providers: [provider1, provider2],
			};
			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: providerServiceData1,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: providerServiceData2,
				});

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();
			const onChange = new MockOnProviderChange();
			const filteredPromise = onChange.waitForResults(2).then(() => {
				expect(onChange.resultCalls.length).toEqual(2);
				// @ts-expect-error - TS2532 - Value may be undefined.
				const emojis = onChange.resultCalls[1].emojis;
				expect(emojis.length).toEqual(2);
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(emojis[0].shortName).toEqual(':thumbsup:');
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(emojis[1].shortName).toEqual(':thumbsdown:');
			});
			resource.subscribe(onChange);
			resource.filter('thumbs');
			return filteredPromise;
		});
	});
});

const uploadMethods = () => ({
	isUploadSupported: jest.fn(() => Promise.resolve(true)),
	uploadCustomEmoji: jest.fn(),
	prepareForUpload: jest.fn(() => Promise.resolve()),
});

const asProvider = (provider: object): EmojiProvider => provider as EmojiProvider;

describe('supportsUploadFeature', () => {
	it('is true when the provider implements every upload method', () => {
		expect(supportsUploadFeature(asProvider(uploadMethods()))).toBe(true);
	});

	it('is false for a provider with no upload methods', () => {
		expect(supportsUploadFeature(asProvider({ findByShortName: jest.fn() }))).toBe(false);
	});

	it.each(['isUploadSupported', 'uploadCustomEmoji', 'prepareForUpload'] as const)(
		'is false when %s is missing',
		(missingMethod) => {
			const { [missingMethod]: _omitted, ...provider } = uploadMethods();

			expect(supportsUploadFeature(asProvider(provider))).toBe(false);
		},
	);

	it.each(['isUploadSupported', 'uploadCustomEmoji', 'prepareForUpload'] as const)(
		'is false when %s is explicitly undefined',
		(missingMethod) => {
			const provider = { ...uploadMethods(), [missingMethod]: undefined };

			expect(supportsUploadFeature(asProvider(provider))).toBe(false);
		},
	);

	it('does not call any of the upload methods while checking', () => {
		const provider = uploadMethods();

		supportsUploadFeature(asProvider(provider));

		expect(provider.isUploadSupported).not.toHaveBeenCalled();
		expect(provider.uploadCustomEmoji).not.toHaveBeenCalled();
		expect(provider.prepareForUpload).not.toHaveBeenCalled();
	});

	it('is true for methods inherited from a class prototype', () => {
		class UploadingProvider {
			isUploadSupported() {
				return Promise.resolve(false);
			}
			uploadCustomEmoji() {
				return Promise.resolve(undefined);
			}
			prepareForUpload() {
				return Promise.resolve();
			}
		}

		expect(supportsUploadFeature(asProvider(new UploadingProvider()))).toBe(true);
	});
});
