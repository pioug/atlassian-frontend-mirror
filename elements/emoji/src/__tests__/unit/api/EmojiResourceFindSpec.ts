import fetchMock from 'fetch-mock/cjs/client';
import 'es6-promise/auto'; // 'whatwg-fetch' needs a Promise polyfill

import type { SecurityOptions, ServiceConfig } from '@atlaskit/util-service-support/types';

import EmojiResource, { type EmojiResourceConfig } from '../../../api/EmojiResource';
import { type EmojiDescription } from '../../../types';
import * as samplingUfo from '../../../util/analytics/samplingUfo';
import * as constants from '../../../util/constants';
import {
	atlassianServiceEmojis,
	evilburnsEmoji,
	grinEmoji,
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

const providerServiceData1 = standardServiceEmojis;
const providerServiceData2 = atlassianServiceEmojis;
const checkEmoji = (expected: EmojiDescription, actual: EmojiDescription | undefined) => {
	expect(actual).not.toEqual(undefined);
	if (actual) {
		expect(actual.id).toEqual(expected.id);
		expect(actual.shortName).toEqual(expected.shortName);
	}
};

describe('EmojiResource', () => {
	beforeEach(() => {
		mockConstants.SAMPLING_RATE_EMOJI_RESOURCE_FETCHED_EXP = 1;
		samplingUfo.clearSampled();
		jest.clearAllMocks();
	});

	afterEach(() => {
		fetchMock.restore();
	});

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
});
