import fetchMock from 'fetch-mock/cjs/client';
import * as sinon from 'sinon';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill

import type { SecurityOptions, ServiceConfig } from '@atlaskit/util-service-support/types';

import type EmojiRepository from '../../../api/EmojiRepository';
import EmojiResource, { type EmojiResourceConfig } from '../../../api/EmojiResource';
import type { SingleEmojiApiLoaderConfig } from '../../../api/EmojiUtils';
import {
	type EmojiDescription,
	type EmojiId,
	type EmojiServiceResponse,
	type MediaApiRepresentation,
} from '../../../types';
import * as samplingUfo from '../../../util/analytics/samplingUfo';
import * as constants from '../../../util/constants';
import { convertMediaToImageRepresentation } from '../../../util/convert-media-to-image-representation';
import {
	atlassianServiceEmojis,
	blobResponse,
	defaultMediaApiToken,
	evilburnsEmoji,
	fetchSiteEmojiUrl,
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

const providerServiceData1 = standardServiceEmojis;
const providerServiceData2 = atlassianServiceEmojis;
const singleEmojiServiceData = standardServiceEmojis.emojis[3];

const checkEmoji = (expected: EmojiDescription, actual: EmojiDescription | undefined) => {
	expect(actual).not.toEqual(undefined);
	if (actual) {
		expect(actual.id).toEqual(expected.id);
		expect(actual.shortName).toEqual(expected.shortName);
	}
};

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
	});

	afterEach(() => {
		fetchMock.restore();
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
});
