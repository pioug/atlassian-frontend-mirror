import fetchMock from 'fetch-mock/cjs/client';
import * as sinon from 'sinon';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill

import { fg } from '@atlaskit/platform-feature-flags/fg';
import type {
	OnProviderChange,
	SecurityOptions,
	ServiceConfig,
} from '@atlaskit/util-service-support/types';

import type EmojiRepository from '../../../api/EmojiRepository';
import EmojiResource, {
	type EmojiResourceConfig,
	supportsUploadFeature,
} from '../../../api/EmojiResource';
import type { SingleEmojiApiLoaderConfig } from '../../../api/EmojiUtils';
import SiteEmojiResource from '../../../api/media/SiteEmojiResource';
import {
	type EmojiDescription,
	type EmojiId,
	type EmojiProvider,
	type EmojiSearchResult,
	type EmojiServiceResponse,
	type MediaApiRepresentation,
	ProviderTypes,
	SearchSort,
} from '../../../types';
import * as samplingUfo from '../../../util/analytics/samplingUfo';
import { ufoExperiences } from '../../../util/analytics/ufoExperiences';
import * as constants from '../../../util/constants';
import { convertMediaToImageRepresentation } from '../../../util/convert-media-to-image-representation';
import {
	atlassianEmojis,
	atlassianServiceEmojis,
	blobResponse,
	defaultMediaApiToken,
	evilburnsEmoji,
	fetchSiteEmojiUrl,
	filterToSearchable,
	grinEmoji,
	mediaEmoji,
	mediaEmojiImagePath,
	missingMediaEmoji,
	missingMediaEmojiId,
	missingMediaServiceEmoji,
	siteServiceEmojis,
	siteUrl,
	standardEmojis,
	standardServiceEmojis,
	thumbsupEmoji,
} from '../_test-data';
import { alwaysPromise } from '../_test-util';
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

const singleFetchApiProvider: SingleEmojiApiLoaderConfig = {
	getUrl: (emojiId) => `${singleEmojiApiUrl + emojiId}`,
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

const singleEmojiApiConfig: EmojiResourceConfig = {
	recordConfig: {
		url: baseUrl,
		securityProvider() {
			return header(defaultSecurityCode);
		},
	},
	providers: [provider1],
	singleEmojiApi: singleFetchApiProvider,
};

const providerData1 = filterToSearchable(standardEmojis);
const providerData2 = filterToSearchable(atlassianEmojis);
const providerServiceData1 = standardServiceEmojis;
const providerServiceData2 = atlassianServiceEmojis;
const singleEmojiServiceData = standardServiceEmojis.emojis[3];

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

/**
 * Extend the EmojiResource to provide access to its underlying EmojiRepository.
 */
class EmojiResourceWithEmojiRepositoryOverride extends EmojiResource {
	constructor(config: EmojiResourceConfig, emojiRepository: EmojiRepository) {
		super(config);
		// replace the usageTracker that was just constructed
		this.emojiRepository = emojiRepository;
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
				// eslint-disable-next-line no-unused-expressions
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

	describe('#recordSelection', () => {
		let mockEmojiRepository: EmojiRepository;
		let mockRecordUsage: sinon.SinonStub;

		beforeEach(() => {
			mockEmojiRepository = {} as EmojiRepository;
			mockRecordUsage = sinon.stub();
			mockEmojiRepository.used = mockRecordUsage;
		});

		it('should call record endpoint and emoji repository', () => {
			fetchMock
				.mock({
					name: 'record',
					matcher: `begin:${baseUrl}`,
					response: {
						body: '',
					},
					method: 'POST',
				})
				.mock({
					matcher: `begin:${provider1.url}`,
					response: providerServiceData1,
				});

			const resource = new EmojiResourceWithEmojiRepositoryOverride(
				defaultApiConfig,
				mockEmojiRepository,
			);
			resource.getEmojiProvider();

			return resource.recordSelection(grinEmoji).then(() => {
				expect(fetchMock.called('record')).toEqual(true);
				expect(mockRecordUsage.calledWith(grinEmoji)).toEqual(true);
			});
		});

		it('should record usage on emoji repository even when no recordConfig configured', () => {
			const resource = new EmojiResourceWithEmojiRepositoryOverride(
				{ providers: [provider1] },
				mockEmojiRepository,
			);
			resource.getEmojiProvider();
			return resource.recordSelection(grinEmoji).then(() => {
				expect(mockRecordUsage.calledWith(grinEmoji)).toEqual(true);
			});
		});
	});

	describe('#deleteSiteEmoji', () => {
		it('Should not attempt to delete if there is no media emoji resource', async () => {
			fetchMock
				.mock({
					matcher: `begin:${siteUrl}`,
					response: {
						emojis: siteServiceEmojis().emojis,
						// no meta.mediaApiToken means no media resource created
					},
					times: 1,
				})
				.mock({
					matcher: `${siteUrl}/${mediaEmoji.id}`,
					response: 200,
				});

			const config = {
				...defaultApiConfig,
				providers: [
					{
						url: siteUrl,
					},
				],
			};

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();
			return resource.deleteSiteEmoji(mediaEmoji).then((success) => expect(success).toEqual(false));
		});
	});

	describe('#fetchByEmojiId', () => {
		it('Fetching emoji by id successful when singleEmojiApi NOT DEFINED and NOT optimistic', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(
				resource.fetchByEmojiId({ shortName: ':grin:', id: '1f601' }, false),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('Fetching emoji by id successful when singleEmojiApi DEFINED and NOT optimistic', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(singleEmojiApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(
				resource.fetchByEmojiId({ shortName: ':grin:', id: '1f601' }, false),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('Fetching emoji by id successful when singleEmojiApi DEFINED and optimistic', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${singleEmojiApiConfig.singleEmojiApi!.getUrl}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource(singleEmojiApiConfig);

			const emojiPromise = alwaysPromise(
				resource.fetchByEmojiId({ shortName: ':grin:', id: '1f601' }, true),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resource.getEmojiProvider();
			resolveProvider1!(singleEmojiServiceData);
			resolveProvider2!(providerServiceData1);
			return done;
		});

		// FIXME: Jest upgrade
		// UnhandledPromiseRejection. possibly due to incorrect mocking
		it.skip('Fetching emoji by id when singleEmojiApi DEFINED and optimistic - graceful fallback', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${singleEmojiApiConfig.singleEmojiApi!.getUrl}`,
					response: new Promise((resolve, reject) => {
						resolveProvider1 = reject;
					}),
				})
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource(singleEmojiApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(
				resource.fetchByEmojiId({ shortName: ':grin:', id: '1f601' }, true),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!();
			resolveProvider2!(providerServiceData1);
			return done;
		});
	});

	/* eslint-disable testing-library/await-async-queries */
	describe('#findByEmojiId', () => {
		it('Before loaded, promise eventually resolved; one provider', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({ shortName: ':wontbeused:', id: '1f601' }),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('one provider, no id', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(resource.findByEmojiId({ shortName: ':grin:' }));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('one provider, unknown id, shortName fallback', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({ shortName: ':grin:', id: 'unknownid' }),
			);
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('Two providers, found first', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({ shortName: ':wontbeused:', id: '1f601' }),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, found second', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({
					shortName: ':wontbeused:',
					id: 'atlassian-evilburns',
				}),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(evilburnsEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, not found', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({ shortName: ':wontbeused:', id: 'bogus' }),
			); // does not exist
			const done = emojiPromise.then((emoji) => {
				expect(emoji).toEqual(undefined);
			});
			resolveProvider1!(providerServiceData1);
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, search after loaded', () => {
			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: providerServiceData1,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: providerServiceData2,
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({
					shortName: ':wontbeused:',
					id: 'atlassian-evilburns',
				}),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(evilburnsEmoji, emoji);
			});
			return done;
		});

		it('Two providers, not found in failing provider', () => {
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: 500,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({ shortName: ':wontbeused:', id: '1f601' }),
			); // grin
			const done = emojiPromise.then((emoji) => {
				expect(emoji).toEqual(undefined);
			});
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, ingore in failing provider', () => {
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: 500,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(
				resource.findByEmojiId({
					shortName: ':wontbeused:',
					id: 'atlassian-evilburns',
				}),
			); // grin
			const done = emojiPromise.then((emoji) => {
				checkEmoji(evilburnsEmoji, emoji);
			});
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it.skip('not found by id - found on server', () => {
			const serviceResponse: EmojiServiceResponse = {
				emojis: [missingMediaServiceEmoji],
				meta: {
					mediaApiToken: defaultMediaApiToken(),
				},
			};

			fetchMock
				.mock({
					matcher: `begin:${fetchSiteEmojiUrl(missingMediaEmojiId)}`,
					response: serviceResponse,
					name: 'fetch-site-emoji',
				})
				.mock({
					matcher: `begin:${siteUrl}`,
					response: siteServiceEmojis(),
					times: 1,
				})
				.mock({
					matcher: mediaEmojiImagePath,
					response: blobResponse(new Blob()),
				});

			const config = {
				...defaultApiConfig,
				providers: [
					{
						url: siteUrl,
					},
				],
			};

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();

			return alwaysPromise(resource.findByEmojiId(missingMediaEmojiId)).then((emoji) => {
				const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
				expect(fetchSiteEmojiCalls.length).toEqual(1);
				expect(emoji).toEqual(missingMediaEmoji);
			});
		});

		it.skip('can resolve non-custom emojis from server', () => {
			const standardEmoji = standardServiceEmojis.emojis[0];
			const standardDescription = standardEmojis[0];
			expect(standardEmoji.shortName).toEqual(standardDescription.shortName);
			const standardId: EmojiId = {
				shortName: standardEmoji.shortName,
				id: standardEmoji.id,
				fallback: standardEmoji.fallback,
			};

			const standardResponse: EmojiServiceResponse = {
				emojis: [standardEmoji],
			};

			fetchMock
				.mock({
					matcher: `begin:${fetchSiteEmojiUrl(standardId)}`,
					response: standardResponse,
					name: 'fetch-standard-emoji',
				})
				.mock({
					matcher: `begin:${siteUrl}`,
					response: siteServiceEmojis(),
					times: 1,
				})
				.mock({
					matcher: mediaEmojiImagePath,
					response: blobResponse(new Blob()),
				});

			const config = {
				...defaultApiConfig,
				providers: [
					{
						url: siteUrl,
					},
				],
			};
			const resource = new EmojiResource(config);
			resource.getEmojiProvider();

			return alwaysPromise(resource.findByEmojiId(standardId)).then((emoji) => {
				const fetchStandardEmojiCalls = fetchMock.calls('fetch-standard-emoji');
				expect(fetchStandardEmojiCalls.length).toEqual(1);
				expect(emoji).not.toEqual(undefined);
				expect(emoji!.shortName).toEqual(standardDescription.shortName);
			});
		});

		it.skip('not found by id - not found on server - try by shortName', () => {
			const serviceResponse: EmojiServiceResponse = {
				emojis: [],
				meta: {
					mediaApiToken: defaultMediaApiToken(),
				},
			};

			fetchMock
				.mock({
					matcher: `begin:${fetchSiteEmojiUrl(missingMediaEmojiId)}`,
					response: serviceResponse,
					name: 'fetch-site-emoji',
				})
				.mock({
					matcher: `begin:${siteUrl}`,
					response: siteServiceEmojis(),
					times: 1,
				})
				.mock({
					matcher: mediaEmojiImagePath,
					response: blobResponse(new Blob()),
				});

			const config = {
				...defaultApiConfig,
				providers: [
					{
						url: siteUrl,
					},
				],
			};

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();

			const emojiId = {
				...missingMediaEmojiId,
				shortName: ':media:', // fallback - match existing by shortName (but different id)
			};

			return alwaysPromise(resource.findByEmojiId(emojiId)).then((emoji) => {
				const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
				expect(fetchSiteEmojiCalls.length).toEqual(1);
				expect(emoji).toEqual(mediaEmoji);
			});
		});

		it('not found by id - no media resource - try by shortName', () => {
			fetchMock
				.mock({
					matcher: `begin:${fetchSiteEmojiUrl(missingMediaEmojiId)}`,
					response: 400,
					name: 'fetch-site-emoji',
				})
				.mock({
					matcher: `begin:${siteUrl}`,
					response: {
						emojis: siteServiceEmojis().emojis,
						// no meta.mediaApiToken means not media resource created
					},
					times: 1,
				})
				.mock({
					matcher: mediaEmojiImagePath,
					response: blobResponse(new Blob()),
				});

			const config = {
				...defaultApiConfig,
				providers: [
					{
						url: siteUrl,
					},
				],
			};

			const resource = new EmojiResource(config);
			resource.getEmojiProvider();

			const emojiId = {
				...missingMediaEmojiId,
				shortName: ':media:', // fallback - match existing by shortName (but different id)
			};

			return alwaysPromise(resource.findByEmojiId(emojiId)).then((emoji) => {
				const fetchSiteEmojiCalls = fetchMock.calls('fetch-site-emoji');
				expect(fetchSiteEmojiCalls.length).toEqual(0);
				// media url not loaded - url pass through
				const representation = convertMediaToImageRepresentation(
					mediaEmoji.representation as MediaApiRepresentation,
				);
				const altRepresentation = convertMediaToImageRepresentation(
					mediaEmoji.altRepresentation as MediaApiRepresentation,
				);
				expect(emoji).toEqual({
					...mediaEmoji,
					representation,
					altRepresentation,
				});
			});
		});
	});

	/* eslint-enable testing-library/await-async-queries */
	describe('#findById', () => {
		it('unknown id', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(resource.findById('unknownid'));
			const done = emojiPromise.then((emoji) => {
				expect(emoji).toEqual(undefined);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('valid emoji id', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();

			const emojiPromise = alwaysPromise(resource.findById('1f601'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});
	});

	describe('#findByShortName', () => {
		it('Before loaded, promise eventually resolved; one provider', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;

			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: new Promise((resolve) => {
					resolveProvider1 = resolve;
				}),
			});

			const resource = new EmojiResource(defaultApiConfig);
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':grin:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('Two providers, found first', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':grin:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(grinEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, found second', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':evilburns:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(evilburnsEmoji, emoji);
			});
			resolveProvider1!(providerServiceData1);
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, duplicate shortName - use from second provider. 1, then 2 resolved.', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const p2grin = {
				...grinEmoji,
				id: 'atlassian-grin',
			};
			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':grin:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(p2grin, emoji);
			});
			resolveProvider1!(providerServiceData1);
			resolveProvider2!({
				emojis: [...providerServiceData2.emojis, p2grin],
				meta: providerServiceData2.meta,
			});
			return done;
		});

		it('Two providers, duplicate shortName - use from second provider. 2, then 1 resolved.', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const p2grin = {
				...grinEmoji,
				id: 'atlassian-grin',
			};
			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':grin:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(p2grin, emoji);
			});
			resolveProvider2!({
				emojis: [...providerServiceData2.emojis, p2grin],
				meta: providerServiceData2.meta,
			});
			resolveProvider1!(providerServiceData1);
			return done;
		});

		it('Two providers, not found', () => {
			let resolveProvider1: (value?: any | PromiseLike<any>) => void;
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: new Promise((resolve) => {
						resolveProvider1 = resolve;
					}),
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':bogus:'));
			const done = emojiPromise.then((emoji) => {
				expect(emoji).toEqual(undefined);
			});
			resolveProvider1!(providerServiceData1);
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, search after loaded', () => {
			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: providerServiceData1,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: providerServiceData2,
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':evilburns:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(evilburnsEmoji, emoji);
			});
			return done;
		});

		it('Two providers, not found in failing provider', () => {
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: 500,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':grin:'));
			const done = emojiPromise.then((emoji) => {
				expect(emoji).toEqual(undefined);
			});
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, ignore in failing provider', () => {
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: 500,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':evilburns:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(evilburnsEmoji, emoji);
			});
			resolveProvider2!(providerServiceData2);
			return done;
		});

		it('Two providers, ufo experience should ', () => {
			let resolveProvider2: (value?: any | PromiseLike<any>) => void;

			fetchMock
				.mock({
					matcher: `begin:${provider1.url}`,
					response: 500,
				})
				.mock({
					matcher: `begin:${provider2.url}`,
					response: new Promise((resolve) => {
						resolveProvider2 = resolve;
					}),
				});

			const resource = new EmojiResource({
				...defaultApiConfig,
				providers: [provider1, provider2],
			});
			resource.getEmojiProvider();
			const emojiPromise = alwaysPromise(resource.findByShortName(':evilburns:'));
			const done = emojiPromise.then((emoji) => {
				checkEmoji(evilburnsEmoji, emoji);
			});
			resolveProvider2!(providerServiceData2);
			return done;
		});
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
				jest.mocked(fg).mockReturnValue(true);

				const resource = new EmojiResource(defaultApiConfig);

				expect(resource.emojiProviderConfig.singleEmojiApi).toBeUndefined();
				expect(resource.emojiProviderConfig.optimisticImageApi).toBeUndefined();
			});

			it('keeps the other settings of singleEmojiApi when rewriting its url', () => {
				jest.mocked(fg).mockReturnValue(true);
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
