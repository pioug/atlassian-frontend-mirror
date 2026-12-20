import { Search } from 'js-search';
import pWaitFor from 'p-wait-for';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { setupEditorExperiments } from '@atlaskit/tmp-editor-statsig/setup';

import EmojiRepository, { getEmojiVariation } from '../../../api/EmojiRepository';
import { tokenizerRegex } from '../../../api/EmojiRepositoryRegex';
import { getEmojiVariation as getEmojiVariationModule } from '../../../api/getEmojiVariation';
import type { UsageFrequencyTracker } from '../../../api/internal/UsageFrequencyTracker';
import {
	type EmojiDescription,
	type EmojiDescriptionWithVariations,
	SearchSort,
} from '../../../types';
import { customCategory, customType, frequentCategory } from '../../../util/constants';
import { containsEmojiId } from '../../../util/contains-emoji-id';
import { toEmojiId } from '../../../util/to-emoji-id';
import {
	emojis as allEmojis,
	newEmojiRepository,
	openMouthEmoji,
	searchableEmojis,
	smileyEmoji,
	standardEmojis,
	thumbsdownEmoji,
	thumbsupEmoji,
} from '../_test-data';

function checkOrder(expected: any[], actual: any[]) {
	expect(actual).toHaveLength(expected.length);
	expected.forEach((emoji, idx) => {
		expect(emoji.id).toEqual(actual[idx].id);
	});
}

const cowboy: EmojiDescription = {
	id: '1f920',
	name: 'face with cowboy hat',
	shortName: ':cowboy:',
	type: 'STANDARD',
	category: 'PEOPLE',
	order: 10103,
	representation: {
		sprite: {
			url: 'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/standard/6ba7377a-fbd4-4efe-8dbc-f025cfb40c2b/32x32/people.png',
			row: 23,
			column: 25,
			height: 782,
			width: 850,
		},
		x: 646,
		y: 714,
		height: 32,
		width: 32,
		xIndex: 19,
		yIndex: 21,
	},
	searchable: true,
};

const siteTest: EmojiDescription = {
	id: '1f921',
	name: 'collision symbol',
	shortName: ':test:',
	type: customType,
	category: customCategory,
	representation: {
		sprite: {
			url: 'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/standard/6ba7377a-fbd4-4efe-8dbc-f025cfb40c2b/32x32/people.png',
			row: 23,
			column: 25,
			height: 782,
			width: 850,
		},
		x: 646,
		y: 714,
		height: 32,
		width: 32,
		xIndex: 19,
		yIndex: 21,
	},
	searchable: true,
};

const atlassianTest: EmojiDescription = {
	id: '1f922',
	name: 'boom',
	shortName: ':test:',
	type: 'ATLASSIAN',
	category: 'SYMBOL',
	keywords: ['explosion'],
	representation: {
		sprite: {
			url: 'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/standard/6ba7377a-fbd4-4efe-8dbc-f025cfb40c2b/32x32/people.png',
			row: 23,
			column: 25,
			height: 782,
			width: 850,
		},
		x: 646,
		y: 714,
		height: 32,
		width: 32,
		xIndex: 19,
		yIndex: 21,
	},
	searchable: true,
};

const standardTest: EmojiDescription = {
	id: '1f923',
	name: 'BOOM',
	shortName: ':test1:',
	type: 'STANDARD',
	category: 'SYMBOL',
	representation: {
		sprite: {
			url: 'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/standard/6ba7377a-fbd4-4efe-8dbc-f025cfb40c2b/32x32/people.png',
			row: 23,
			column: 25,
			height: 782,
			width: 850,
		},
		x: 646,
		y: 714,
		height: 32,
		width: 32,
		xIndex: 19,
		yIndex: 21,
	},
	searchable: true,
};

const allNumberTest: EmojiDescription = {
	id: '1f43c',
	name: 'panda face',
	shortName: ':420:',
	type: 'STANDARD',
	category: 'NATURE',
	representation: {
		sprite: {
			url: 'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/standard/551c9814-1d37-4573-819d-afab3afeaf32/32x32/nature.png',
			row: 23,
			column: 25,
			height: 782,
			width: 850,
		},
		x: 238,
		y: 0,
		height: 32,
		width: 32,
		xIndex: 7,
		yIndex: 0,
	},
	searchable: true,
};

const frequentTest: EmojiDescription = {
	id: '1f43c',
	name: 'panda face',
	shortName: ':panda:',
	type: 'FREQUENT',
	category: 'FREQUENT',
	representation: {
		sprite: {
			url: 'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/standard/551c9814-1d37-4573-819d-afab3afeaf32/32x32/nature.png',
			row: 23,
			column: 25,
			height: 782,
			width: 850,
		},
		x: 238,
		y: 0,
		height: 32,
		width: 32,
		xIndex: 7,
		yIndex: 0,
	},
	searchable: true,
};

export const siteEmojiChinese1: {
	category: string;
	creatorUserId: string;
	fallback: string;
	id: string;
	name: string;
	order: number;
	representation: {
		height: number;
		imagePath: string;
		width: number;
	};
	searchable: boolean;
	shortName: string;
	skinVariations: never[];
	type: string;
} = {
	id: 'chinese1',
	name: '我想你',
	fallback: ':chinese1:',
	type: 'SITE',
	category: 'CUSTOM',
	order: -1000,
	searchable: true,
	shortName: ':我想你:',
	creatorUserId: 'Thor',
	representation: {
		height: 120,
		width: 100,
		imagePath:
			'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/atlassian/wtf@4x.png',
	},
	skinVariations: [],
};

export const siteEmojiChinese2: {
	category: string;
	creatorUserId: string;
	fallback: string;
	id: string;
	name: string;
	order: number;
	representation: {
		height: number;
		imagePath: string;
		width: number;
	};
	searchable: boolean;
	shortName: string;
	skinVariations: never[];
	type: string;
} = {
	id: 'chinese2',
	name: '象形字',
	fallback: ':chinese2:',
	type: 'SITE',
	category: 'CUSTOM',
	order: -1000,
	searchable: true,
	shortName: ':象形字:',
	creatorUserId: 'Thor',
	representation: {
		height: 120,
		width: 100,
		imagePath:
			'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/atlassian/wtf@4x.png',
	},
	skinVariations: [],
};

export const siteEmojiChinese3: {
	category: string;
	creatorUserId: string;
	fallback: string;
	id: string;
	name: string;
	order: number;
	representation: {
		height: number;
		imagePath: string;
		width: number;
	};
	searchable: boolean;
	shortName: string;
	skinVariations: never[];
	type: string;
} = {
	id: 'chinese3',
	name: '我字',
	fallback: ':chinese3:',
	type: 'SITE',
	category: 'CUSTOM',
	order: -1000,
	searchable: true,
	shortName: ':我字:',
	creatorUserId: 'Thor',
	representation: {
		height: 120,
		width: 100,
		imagePath:
			'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/atlassian/wtf@4x.png',
	},
	skinVariations: [],
};

export const siteEmojiGreek1: {
	category: string;
	creatorUserId: string;
	fallback: string;
	id: string;
	name: string;
	order: number;
	representation: {
		height: number;
		imagePath: string;
		width: number;
	};
	searchable: boolean;
	shortName: string;
	skinVariations: never[];
	type: string;
} = {
	id: 'greek1',
	name: 'ΦΏϖϘώ',
	fallback: ':greek1:',
	type: 'SITE',
	category: 'CUSTOM',
	order: -1000,
	searchable: true,
	shortName: ':ΦΏϖϘώ:',
	creatorUserId: 'Thor',
	representation: {
		height: 120,
		width: 100,
		imagePath:
			'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/atlassian/wtf@4x.png',
	},
	skinVariations: [],
};

export const siteEmojiGreek2: {
	category: string;
	creatorUserId: string;
	fallback: string;
	id: string;
	name: string;
	order: number;
	representation: {
		height: number;
		imagePath: string;
		width: number;
	};
	searchable: boolean;
	shortName: string;
	skinVariations: never[];
	type: string;
} = {
	id: 'greek2',
	name: 'ϪϮϼϠ',
	fallback: ':greek2:',
	type: 'SITE',
	category: 'CUSTOM',
	order: -1000,
	searchable: true,
	shortName: ':ϪϮϼϠ:',
	creatorUserId: 'Thor',
	representation: {
		height: 120,
		width: 100,
		imagePath:
			'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/atlassian/wtf@4x.png',
	},
	skinVariations: [],
};

export const siteEmojiGreek3: {
	category: string;
	creatorUserId: string;
	fallback: string;
	id: string;
	name: string;
	order: number;
	representation: {
		height: number;
		imagePath: string;
		width: number;
	};
	searchable: boolean;
	shortName: string;
	skinVariations: never[];
	type: string;
} = {
	id: 'greek3',
	name: 'ϪϮϘώ',
	fallback: ':greek3:',
	type: 'SITE',
	category: 'CUSTOM',
	order: -1000,
	searchable: true,
	shortName: ':ϪϮϘώ:',
	creatorUserId: 'Thor',
	representation: {
		height: 120,
		width: 100,
		imagePath:
			'https://pf-emoji-service--cdn.ap-southeast-2.dev.public.atl-paas.net/atlassian/wtf@4x.png',
	},
	skinVariations: [],
};

describe('EmojiRepository', () => {
	let emojiRepository: EmojiRepository;
	let checkGateSpy: jest.SpiedFunction<typeof FeatureGates.checkGate>;
	let initializeCompletedSpy: jest.SpiedFunction<typeof FeatureGates.initializeCompleted>;

	beforeEach(() => {
		setupEditorExperiments('confluence');
		initializeCompletedSpy = jest.spyOn(FeatureGates, 'initializeCompleted').mockReturnValue(true);
		checkGateSpy = jest.spyOn(FeatureGates, 'checkGate').mockReturnValue(false);
		// emojiRepository has state that can influence search results so make it fresh for each test.
		emojiRepository = newEmojiRepository();
	});

	afterEach(() => {
		checkGateSpy.mockRestore();
		initializeCompletedSpy.mockRestore();
	});

	describe('Search with non standard characters', () => {
		it('one match expected when searching emoji with chinese characters', () => {
			const repository = new EmojiRepository([
				cowboy,
				frequentTest,
				siteEmojiChinese1,
				siteEmojiChinese2,
				siteEmojiChinese3,
			]);
			const emojis = repository.search(':想').emojis;
			expect(emojis.length).toEqual(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].shortName).toEqual(':我想你:');
		});

		it('two matches expected when searching emoji with chinese characters', () => {
			const repository = new EmojiRepository([
				cowboy,
				frequentTest,
				siteEmojiChinese1,
				siteEmojiChinese2,
				siteEmojiChinese3,
			]);
			const emojis = repository.search(':字').emojis;
			expect(emojis.length).toEqual(2);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].shortName).toEqual(':我字:');
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[1].shortName).toEqual(':象形字:');
		});

		it('one match expected when searching emoji with greek characters', () => {
			const repository = new EmojiRepository([
				cowboy,
				frequentTest,
				siteEmojiChinese1,
				siteEmojiGreek1,
				siteEmojiGreek2,
				siteEmojiGreek3,
			]);
			const emojis = repository.search(':ϪϮϼ').emojis;
			expect(emojis.length).toEqual(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].id).toEqual('greek2');
		});

		it('two matches expected when searching emoji with greek characters', () => {
			const repository = new EmojiRepository([
				cowboy,
				frequentTest,
				siteEmojiChinese1,
				siteEmojiGreek1,
				siteEmojiGreek2,
				siteEmojiGreek3,
			]);
			const emojis = repository.search(':ϪϮ').emojis;
			expect(emojis.length).toEqual(2);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].id).toEqual('greek3');
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[1].id).toEqual('greek2');
		});
	});

	describe('#search', () => {
		it('all', () => {
			const expectedEmojis = [
				...searchableEmojis.slice(0, 10), // upto flag,
				cowboy,
				...searchableEmojis.slice(10), // rest...
			];
			const repository = new EmojiRepository(expectedEmojis);
			const emojis = repository.all().emojis;
			checkOrder(expectedEmojis, emojis);
		});

		it('all should not include non-searchable emoji', () => {
			const emojis = emojiRepository.all().emojis;

			expect(emojis.length).toBeGreaterThan(0);
			expect(emojis.filter((emoji) => emoji.shortName === ':police_officer:').length).toEqual(0);
		});

		it('search all - colon style', () => {
			const expectedEmojis = [
				...searchableEmojis.slice(0, 10), // upto flag,
				cowboy,
				...searchableEmojis.slice(10), // rest...
			];
			const repository = new EmojiRepository(expectedEmojis);
			const emojis = repository.search(':', { sort: SearchSort.None }).emojis;
			checkOrder(expectedEmojis, emojis);
		});

		it('no categories repeat', () => {
			const emojis = emojiRepository.all().emojis;
			const foundCategories = new Set<string>();
			let lastCategory: string;

			emojis.forEach((emoji) => {
				if (emoji.category !== lastCategory) {
					expect(foundCategories.has(emoji.category)).toEqual(false);
					lastCategory = emoji.category;
				}
			});
		});

		it('returns frequently used before others except for an exact shortname match', async () => {
			const greenHeart = emojiRepository.findByShortName(':green_heart:');
			const heart = emojiRepository.findByShortName(':heart:');

			if (!greenHeart || !heart) {
				throw new Error('The emoji needed for this test were not found in the EmojiRepository');
			}
			const result: EmojiDescription[] = emojiRepository.search(':hear').emojis;
			let heartIndex = result.indexOf(heart);
			let greenHeartIndex = result.indexOf(greenHeart);

			expect(heartIndex).not.toEqual(-1);
			expect(greenHeartIndex).not.toEqual(-1);
			expect(heartIndex < greenHeartIndex).toEqual(true);

			emojiRepository.used(greenHeart);

			await pWaitFor(() => containsEmojiId(emojiRepository.getFrequentlyUsed(), greenHeart), {
				timeout: 1000,
			});
			const nextResult: EmojiDescription[] = emojiRepository.search(':hear').emojis;
			heartIndex = nextResult.indexOf(heart);
			greenHeartIndex = nextResult.indexOf(greenHeart);

			expect(heartIndex).not.toEqual(-1);
			expect(greenHeartIndex).not.toEqual(-1);
			expect(greenHeartIndex < heartIndex).toEqual(true);

			// exact matching shortname should come above usage
			const exactMatchResult: EmojiDescription[] = emojiRepository.search(':heart:').emojis;
			expect(exactMatchResult.indexOf(heart) < exactMatchResult.indexOf(greenHeart)).toEqual(true);
		});

		it('returns exact matches first', () => {
			const firstEmoji = emojiRepository.search(':grin').emojis[0];
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstEmoji.shortName).toEqual(':grin:');
		});

		it('conflicting shortName matches show in type order Site -> Atlassian -> Standard', () => {
			const splitCategoryEmojis = [
				...searchableEmojis.slice(0, 10), // upto flag,
				atlassianTest,
				standardTest,
				siteTest,
				...searchableEmojis.slice(10), // rest...
			];
			const repository = new EmojiRepository(splitCategoryEmojis);
			const emojis = repository.search(':test').emojis;
			const expectedEmoji = [siteTest, atlassianTest, standardTest];
			checkOrder(expectedEmoji, emojis);
		});

		it('thumbsup emojis appears before thumbs down', () => {
			const emojis = emojiRepository.search(':thumbs').emojis;
			const expectedEmoji = [thumbsupEmoji, thumbsdownEmoji];
			checkOrder(expectedEmoji, emojis);
		});

		it('options - limit ignored if missing', () => {
			const emojis = emojiRepository.search('', {
				sort: SearchSort.None,
			}).emojis;
			checkOrder(searchableEmojis, emojis);
		});

		it('options - limit results', () => {
			const emojis = emojiRepository.search('', {
				limit: 10,
				sort: SearchSort.None,
			}).emojis;
			checkOrder(searchableEmojis.slice(0, 10), emojis);
		});

		it('includes ascii match at the top', () => {
			const emojis = emojiRepository.search(':O').emojis;
			expect(emojis[0]).toEqual(openMouthEmoji);
		});

		it('de-dupes ascii match from other matches', () => {
			const emojis = emojiRepository.search(':O').emojis;
			const openMouthEmojiCount = emojis.filter((e) => e.id === openMouthEmoji.id).length;
			expect(openMouthEmojiCount).toEqual(1);
		});

		it('minus not indexed', () => {
			const emojis = emojiRepository.search(':congo').emojis;
			expect(emojis.length).toEqual(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].name).toEqual('Congo - Brazzaville');
			const noEmojis = emojiRepository.search(':-').emojis;
			expect(noEmojis.length).toEqual(0);
		});

		it('returns emojis whose shortName starts with a number', () => {
			const expectedEmojis = [...searchableEmojis, allNumberTest];
			const repository = new EmojiRepository(expectedEmojis);
			const emojis = repository.search(':4').emojis;
			expect(emojis.length).toEqual(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].name).toEqual('panda face');
		});

		it('should include numbers as a part of the query', () => {
			const expectedEmojis = [...searchableEmojis, atlassianTest, standardTest];
			const repository = new EmojiRepository(expectedEmojis);
			const emojis = repository.search(':test1').emojis;
			expect(emojis.length).toEqual(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].name).toEqual('BOOM');
		});

		it('finds Atlassian emojis by keyword', () => {
			const repository = new EmojiRepository([...searchableEmojis, atlassianTest]);
			const emojis = repository.search('explosion').emojis;

			expect(emojis).toContain(atlassianTest);
		});

		it('should not find a non-searchable emoji', () => {
			// ensure :police_officer: is present
			const policeEmoji = emojiRepository.findByShortName(':police_officer:');
			expect(policeEmoji === undefined).toEqual(false);

			const emojis = emojiRepository.search(':police_officer:').emojis;
			expect(emojis.length).toEqual(0);
		});
	});

	describe('search index', () => {
		let addDocumentsSpy: jest.SpiedFunction<typeof Search.prototype.addDocuments>;

		beforeEach(() => {
			addDocumentsSpy = jest.spyOn(Search.prototype, 'addDocuments');
		});

		afterEach(() => {
			addDocumentsSpy.mockRestore();
		});

		it('is not built until a text search is performed', () => {
			const repository = new EmojiRepository(searchableEmojis);

			expect(addDocumentsSpy).not.toHaveBeenCalled();

			// searches without a name query are served from the emoji list, not the index
			repository.all();

			expect(addDocumentsSpy).not.toHaveBeenCalled();

			repository.search(':smiley');

			expect(addDocumentsSpy).toHaveBeenCalled();
		});

		it('is only built once for repeated text searches', () => {
			const repository = new EmojiRepository(searchableEmojis);

			repository.search(':smiley');
			repository.search(':grin');

			expect(addDocumentsSpy).toHaveBeenCalledTimes(1);
		});
	});

	describe('#addUnknownEmoji', () => {
		it('add custom emoji', () => {
			const siteEmojiId = toEmojiId(siteTest);
			const repository = new EmojiRepository(allEmojis);
			repository.addUnknownEmoji(siteTest);
			const searchEmojis = repository.search('').emojis;
			expect(searchEmojis.length).toEqual(searchableEmojis.length + 1);
			expect(containsEmojiId(searchEmojis, siteEmojiId)).toEqual(true);

			expect(repository.findById(siteEmojiId.id as string)).toEqual(siteTest);
			expect(repository.findByShortName(siteEmojiId.shortName)).toEqual(siteTest);
		});

		it('add custom category when the first custom emoji is added', () => {
			const repository = new EmojiRepository(standardEmojis);

			expect(repository.getDynamicCategoryList()).not.toContain(customCategory); // no custom emojis in the repository yet

			repository.addUnknownEmoji(siteTest);

			expect(repository.getDynamicCategoryList()).not.toContain([customCategory]);
		});

		it('add non-custom emoji', () => {
			const standardTest = allEmojis[0];
			const repository = new EmojiRepository(allEmojis.slice(1));
			const numSearchable = repository.search('').emojis.length;
			// @ts-expect-error - TS2345 - Value may be undefined.
			repository.addUnknownEmoji(standardTest);
			const searchEmojis = repository.search('').emojis;
			expect(searchEmojis.length).toEqual(numSearchable + 1);
			// @ts-expect-error - TS2345 - Value may be undefined.
			expect(containsEmojiId(searchEmojis, toEmojiId(standardTest))).toEqual(true);

			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(repository.findById(standardTest.id as string)).toEqual(standardTest);
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(repository.findByShortName(standardTest.shortName)).toEqual(standardTest);
		});
	});

	describe('#findByAsciiRepresentation', () => {
		it('returns the correct emoji for a matching ascii representation', () => {
			const emoji = emojiRepository.findByAsciiRepresentation(':D');
			expect(emoji).toEqual(smileyEmoji);
		});

		it('returns the correct emoji for alternative ascii representation', () => {
			const emoji = emojiRepository.findByAsciiRepresentation('=D');
			expect(emoji).toEqual(smileyEmoji);
		});

		it('returns undefined when there is no matching ascii representation', () => {
			const emoji = emojiRepository.findByAsciiRepresentation('not-ascii');
			expect(emoji).toEqual(undefined);
		});
	});

	describe('#findAllMatchingShortName', () => {
		it('returns a list of emoji with exact match in shortName', () => {
			const repository = new EmojiRepository([...allEmojis, siteTest, atlassianTest]);
			expect(repository.findAllMatchingShortName(':test:')).toEqual([siteTest, atlassianTest]);
		});

		it('returns an empty list if no emoji shortNames match', () => {
			const repository = new EmojiRepository(allEmojis);
			expect(repository.findAllMatchingShortName(':test:')).toEqual([]);
		});

		it('does not partially match on shortname', () => {
			const repository = new EmojiRepository([...allEmojis, standardTest]);
			expect(repository.findAllMatchingShortName(':test:')).toEqual([]);
		});
	});

	describe('#findByShortName', () => {
		it('returns the last matching emoji by default', () => {
			const repository = new EmojiRepository([siteTest, atlassianTest]);
			expect(repository.findByShortName(':test:')).toEqual(atlassianTest);
		});

		it('uses the first matching emoji type in the provided lookup order', () => {
			const standardDuplicate = {
				...standardTest,
				id: 'standard-test',
				shortName: ':test:',
			};
			const repository = new EmojiRepository([standardDuplicate, siteTest, atlassianTest]);

			expect(repository.findByShortName(':test:', ['STANDARD', 'ATLASSIAN'])).toEqual(
				standardDuplicate,
			);
			expect(repository.findByShortName(':test:', ['ATLASSIAN', 'STANDARD'])).toEqual(
				atlassianTest,
			);
		});

		it('falls back to the default lookup order if no preferred emoji type matches', () => {
			const repository = new EmojiRepository([siteTest, atlassianTest]);
			expect(repository.findByShortName(':test:', ['STANDARD'])).toEqual(atlassianTest);
		});
	});

	describe('#delete', () => {
		let copyEmojis: EmojiDescription[];
		beforeEach(() => {
			// Deep copy emoji list
			copyEmojis = JSON.parse(JSON.stringify(allEmojis));
		});

		it('should not be able to search by shortname for an emoji that has been deleted', () => {
			const repository = new EmojiRepository(copyEmojis);
			const numSmileys = repository.search(':smiley').emojis.length;
			repository.delete(smileyEmoji);
			expect(repository.search(':smiley').emojis.length).toEqual(numSmileys - 1);
		});

		it('should not be able to search by ascii for an emoji that has been deleted', () => {
			const repository = new EmojiRepository(copyEmojis);
			const numSmileys = repository.search(':D').emojis.length;
			repository.delete(smileyEmoji);
			expect(repository.search(':D').emojis.length).toEqual(numSmileys - 1);
		});

		it('should not be able to find by shortname for an emoji that has been deleted', () => {
			const repository = new EmojiRepository(copyEmojis);
			repository.delete(smileyEmoji);
			expect(repository.findByShortName(smileyEmoji.shortName)).toEqual(undefined);
		});

		it('should not be able to find by id for an emoji that has been deleted', () => {
			const repository = new EmojiRepository(copyEmojis);
			repository.delete(smileyEmoji);
			expect(repository.findById(smileyEmoji.id!)).toEqual(undefined);
		});

		it('should not be able to find by ascii for an emoji that has been deleted', () => {
			const repository = new EmojiRepository(copyEmojis);
			repository.delete(smileyEmoji);
			smileyEmoji.ascii!.forEach((a: string) =>
				expect(repository.findByAsciiRepresentation(a)).toEqual(undefined),
			);
		});

		it('should not be able to find by category an emoji that has been deleted', () => {
			const repository = new EmojiRepository(copyEmojis);
			repository.delete(smileyEmoji);
			const peopleEmojis = repository.findInCategory('PEOPLE');
			peopleEmojis.forEach((emoji) => expect(emoji.shortName).not.toEqual(smileyEmoji.shortName));
		});
	});

	describe('#getDynamicCategories', () => {
		it('returns an empty list if only standard emojis', () => {
			const repository = new EmojiRepository(standardEmojis);
			expect(repository.getDynamicCategoryList()).toEqual([]);
		});

		it('returns all dynamic categories present in list of stored emojis', () => {
			const allCategoryEmojis = [...allEmojis, frequentTest];
			const repository = new EmojiRepository(allCategoryEmojis);
			expect(repository.getDynamicCategoryList()).toEqual(['ATLASSIAN', 'CUSTOM', 'FREQUENT']);
		});

		it('groups atlassian subcategory values under ATLASSIAN', () => {
			const atlassianProductivity: EmojiDescription = {
				...atlassianTest,
				id: 'atlassian-productivity',
				category: 'PRODUCTIVITY',
			};
			const frequentAtlassian: EmojiDescription = {
				...atlassianTest,
				id: 'frequent-atlassian',
				category: frequentCategory,
			};
			const repository = new EmojiRepository([atlassianProductivity, frequentAtlassian]);

			expect(repository.getDynamicCategoryList()).toEqual(['ATLASSIAN', 'FREQUENT']);
		});

		it('groups atlassian subcategory values under ATLASSIAN but preserves FREQUENT', () => {
			const atlassianFaces: EmojiDescription = {
				...atlassianTest,
				id: 'atlassian-faces',
				category: 'FACES',
			};
			const frequentAtlassian: EmojiDescription = {
				...atlassianTest,
				id: 'frequent-atlassian',
				category: frequentCategory,
			};
			const repository = new EmojiRepository([atlassianFaces, frequentAtlassian]);

			expect(repository.getDynamicCategoryList()).toEqual(['ATLASSIAN', 'FREQUENT']);
		});

		it('finds new-format atlassian emojis by top-level ATLASSIAN category', () => {
			const atlassianProductivity: EmojiDescription = {
				...atlassianTest,
				id: 'atlassian-productivity',
				category: 'PRODUCTIVITY',
			};
			const atlassianLogos: EmojiDescription = {
				...atlassianTest,
				id: 'atlassian-logos',
				category: 'LOGOS',
			};
			const repository = new EmojiRepository([atlassianProductivity, atlassianLogos, standardTest]);

			expect(repository.findInCategory('ATLASSIAN').map((emoji) => emoji.id)).toEqual([
				atlassianProductivity.id,
				atlassianLogos.id,
			]);
		});

		it('finds atlassian subcategory emojis by top-level ATLASSIAN category', () => {
			const atlassianFaces: EmojiDescription = {
				...atlassianTest,
				id: 'atlassian-faces',
				category: 'FACES',
			};
			const atlassianHands: EmojiDescription = {
				...atlassianTest,
				id: 'atlassian-hands',
				category: 'HANDS',
			};
			const repository = new EmojiRepository([atlassianFaces, atlassianHands, standardTest]);

			expect(repository.findInCategory('ATLASSIAN').map((emoji) => emoji.id)).toEqual([
				atlassianFaces.id,
				atlassianHands.id,
			]);
		});

		it('should return FREQUENT as a category if there is emoji use tracked', async () => {
			const repository = new EmojiRepository(standardEmojis);
			const heart = repository.findByShortName(':heart:');

			if (!heart) {
				throw new Error('The emoji needed for this test were not found in the EmojiRepository');
			}
			repository.used(heart);

			await pWaitFor(() => repository.getDynamicCategoryList().includes('FREQUENT'), {
				timeout: 1000,
			});
			expect(repository.getDynamicCategoryList()).toEqual(['FREQUENT']);
		});
	});

	describe('getEmojiVariation', () => {
		it('should return the supplied emoji if invalid skintone provided', () => {
			let variation = getEmojiVariation(thumbsupEmoji, { skinTone: 9 });
			expect(variation.shortName).toEqual(':thumbsup:');

			variation = getEmojiVariation(thumbsupEmoji, { skinTone: 0 });
			expect(variation.shortName).toEqual(':thumbsup:');
		});
	});

	describe('getFrequentlyUsed', () => {
		it('should return frequently used with the correct skin tone', async () => {
			const emojiRepository = newEmojiRepository();
			emojiRepository.used(thumbsupEmoji);

			await pWaitFor(() => containsEmojiId(emojiRepository.getFrequentlyUsed(), thumbsupEmoji), {
				timeout: 1000,
			});
			const emoji = emojiRepository.getFrequentlyUsed({ skinTone: 4 });
			expect(emoji).toHaveLength(1);
			expect(emoji[0].shortName).toEqual(`${thumbsupEmoji.shortName}:skin-tone-5:`);
		});

		it('should return a limited number of frequently used', async () => {
			const emojiRepository = newEmojiRepository();
			emojiRepository.used(thumbsupEmoji);
			emojiRepository.used(thumbsdownEmoji);
			emojiRepository.used(smileyEmoji);
			emojiRepository.used(openMouthEmoji);

			await pWaitFor(() => emojiRepository.getFrequentlyUsed().length === 4);

			let emoji = emojiRepository.getFrequentlyUsed();
			expect(emoji).toHaveLength(4);

			emoji = emojiRepository.getFrequentlyUsed({ limit: 2 });
			expect(emoji).toHaveLength(2);
		});

		it('should return frequent emoji on find operations with original category', async () => {
			const emojiRepository = newEmojiRepository();
			emojiRepository.used(thumbsupEmoji);

			await pWaitFor(() => containsEmojiId(emojiRepository.getFrequentlyUsed(), thumbsupEmoji), {
				timeout: 1000,
			});
			const thumbsUp = emojiRepository.findByShortName(':thumbsup:');
			expect(thumbsUp!.category).toEqual('PEOPLE');
		});
	});

	/* eslint-disable testing-library/await-async-queries -- the find* methods under test are not testing-library queries */
	describe('additional coverage', () => {
		// The repository assigns default values onto the emoji it is given, so build fresh emoji for every test.
		const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
			id: 'emoji-a',
			name: 'Alpha',
			shortName: ':alpha:',
			type: 'STANDARD',
			category: 'PEOPLE',
			order: 1,
			searchable: true,
			representation: {
				imagePath: 'https://emoji.example.com/alpha.png',
				width: 24,
				height: 24,
			},
			...overrides,
		});

		const makeEmojis = () => ({
			alpha: makeEmoji(),
			bravo: makeEmoji({ id: 'emoji-b', name: 'Bravo', shortName: ':bravo:', order: 2 }),
			charlie: makeEmoji({
				id: 'emoji-c',
				name: 'Charlie',
				shortName: ':charlie:',
				category: 'NATURE',
				order: 3,
			}),
			hidden: makeEmoji({
				id: 'emoji-h',
				name: 'Hidden',
				shortName: ':hidden:',
				order: 4,
				searchable: false,
			}),
		});

		const trackerWithOrder = (order: string[] = []) => {
			const recordUsage = jest.fn();
			return {
				recordUsage,
				tracker: { getOrder: () => order, recordUsage } as unknown as UsageFrequencyTracker,
			};
		};

		const ids = (emojis: EmojiDescription[]) => emojis.map((emoji) => emoji.id);

		describe('empty repository', () => {
			it('returns empty results for every lookup', () => {
				const repository = new EmojiRepository([], trackerWithOrder().tracker);

				expect(repository.all()).toEqual({ emojis: [], query: '' });
				expect(repository.search(':alpha').emojis).toEqual([]);
				expect(repository.findById('emoji-a')).toBeUndefined();
				expect(repository.findByShortName(':alpha:')).toBeUndefined();
				expect(repository.findAllMatchingShortName(':alpha:')).toEqual([]);
				expect(repository.findByAsciiRepresentation(':D')).toBeUndefined();
				expect(repository.findInCategory('PEOPLE')).toEqual([]);
				expect(repository.getFrequentlyUsed()).toEqual([]);
				expect(repository.getDynamicCategoryList()).toEqual([]);
				expect(repository.getAsciiMap().size).toEqual(0);
			});
		});

		describe('#all', () => {
			it('returns the searchable emoji in the order they were supplied', () => {
				const { alpha, bravo, charlie, hidden } = makeEmojis();
				const repository = new EmojiRepository(
					[charlie, hidden, alpha, bravo],
					trackerWithOrder(['emoji-b']).tracker,
				);

				const result = repository.all();

				expect(ids(result.emojis)).toEqual(['emoji-c', 'emoji-a', 'emoji-b']);
				expect(result.query).toEqual('');
			});
		});

		describe('#search - additional cases', () => {
			it('returns the query that was searched for alongside the results', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				expect(repository.search(':alp').query).toEqual(':alp');
				expect(repository.search('bravo').query).toEqual('bravo');
				expect(repository.search().query).toBeUndefined();
			});

			it('returns all searchable emoji when no query is supplied', () => {
				const { alpha, bravo, charlie, hidden } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo, charlie, hidden],
					trackerWithOrder().tracker,
				);

				expect(ids(repository.search().emojis).sort()).toEqual(['emoji-a', 'emoji-b', 'emoji-c']);
			});

			it('matches on the emoji name as well as the shortName', () => {
				const named = makeEmoji({ id: 'emoji-n', name: 'Zebra crossing', shortName: ':stripes:' });
				const repository = new EmojiRepository([makeEmoji(), named], trackerWithOrder().tracker);

				expect(ids(repository.search('zebra').emojis)).toEqual(['emoji-n']);
				expect(ids(repository.search(':stripes').emojis)).toEqual(['emoji-n']);
			});

			it('returns no emoji when nothing matches the query', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				expect(repository.search(':nomatch').emojis).toEqual([]);
			});

			it('sorts by usage first when sorting by usage frequency', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo, charlie],
					trackerWithOrder(['emoji-c', 'emoji-b']).tracker,
				);

				const result = repository.search('', { sort: SearchSort.UsageFrequency });

				expect(ids(result.emojis)).toEqual(['emoji-c', 'emoji-b', 'emoji-a']);
			});

			it('falls back to the emoji order when sorting by usage frequency without any usage', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository([charlie, bravo, alpha], trackerWithOrder().tracker);

				const result = repository.search('', { sort: SearchSort.UsageFrequency });

				expect(ids(result.emojis)).toEqual(['emoji-a', 'emoji-b', 'emoji-c']);
			});

			it('sorts emoji with no order, or an order of -1, after emoji with an explicit order', () => {
				const noOrder = makeEmoji({ id: 'no-order', shortName: ':noorder:', order: undefined });
				const minusOne = makeEmoji({ id: 'minus-one', shortName: ':minusone:', order: -1 });
				const ordered = makeEmoji({ id: 'ordered', shortName: ':ordered:', order: 500 });
				const repository = new EmojiRepository(
					[noOrder, minusOne, ordered],
					trackerWithOrder().tracker,
				);

				const result = repository.search('', { sort: SearchSort.UsageFrequency });

				expect(result.emojis).toHaveLength(3);
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(result.emojis[0].id).toEqual('ordered');
			});

			it('does not sort when SearchSort.None is requested', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository(
					[charlie, alpha, bravo],
					trackerWithOrder(['emoji-b']).tracker,
				);

				const result = repository.search('', { sort: SearchSort.None });

				expect(ids(result.emojis)).toEqual(['emoji-c', 'emoji-a', 'emoji-b']);
			});

			it('ignores a limit of zero or less', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo, charlie], trackerWithOrder().tracker);

				expect(repository.search('', { limit: 0 }).emojis).toHaveLength(3);
				expect(repository.search('', { limit: -1 }).emojis).toHaveLength(3);
			});

			it('returns everything when the limit is larger than the number of results', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo, charlie], trackerWithOrder().tracker);

				expect(repository.search('', { limit: 10 }).emojis).toHaveLength(3);
			});

			it('applies the limit after sorting', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo, charlie],
					trackerWithOrder(['emoji-c']).tracker,
				);

				const result = repository.search('', { sort: SearchSort.UsageFrequency, limit: 1 });

				expect(ids(result.emojis)).toEqual(['emoji-c']);
			});

			it('returns the skin tone variation for emoji that have one and the emoji itself otherwise', () => {
				const result = emojiRepository.search(':thumbsup', { skinTone: 3 });
				expect(result.emojis[0]).toEqual(thumbsupEmoji.skinVariations[2]);

				const noVariations = emojiRepository.search(':smiley', { skinTone: 3 });
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(noVariations.emojis[0].id).toEqual(smileyEmoji.id);
				// @ts-expect-error - TS2532 - Value may be undefined.
				expect(noVariations.emojis[0].shortName).toEqual(smileyEmoji.shortName);
			});
		});

		describe('#findById - additional cases', () => {
			it('returns undefined for an unknown id', () => {
				expect(emojiRepository.findById('not-a-real-emoji-id')).toBeUndefined();
			});

			it('finds a non-searchable emoji', () => {
				const { alpha, hidden } = makeEmojis();
				const repository = new EmojiRepository([alpha, hidden], trackerWithOrder().tracker);

				expect(repository.findById('emoji-h')).toBe(hidden);
			});

			it('finds a skin tone variation by its own id', () => {
				const variation = thumbsupEmoji.skinVariations[1];

				expect(emojiRepository.findById(variation.id)).toEqual(variation);
			});
		});

		describe('#findByShortName - additional cases', () => {
			it('returns undefined for an unknown shortName', () => {
				expect(emojiRepository.findByShortName(':not-a-real-emoji:')).toBeUndefined();
			});

			it('finds a skin tone variation by its own shortName', () => {
				const variation = thumbsupEmoji.skinVariations[1];

				expect(emojiRepository.findByShortName(variation.shortName)).toEqual(variation);
			});

			it('returns the last matching emoji when the lookup order is empty', () => {
				const standard = makeEmoji({ id: 'standard-dup', shortName: ':dup:', type: 'STANDARD' });
				const site = makeEmoji({ id: 'site-dup', shortName: ':dup:', type: 'SITE' });
				const repository = new EmojiRepository([standard, site], trackerWithOrder().tracker);

				expect(repository.findByShortName(':dup:', [])).toBe(site);
			});

			it('prefers earlier entries of the lookup order over later ones', () => {
				const standard = makeEmoji({ id: 'standard-dup', shortName: ':dup:', type: 'STANDARD' });
				const atlassian = makeEmoji({ id: 'atl-dup', shortName: ':dup:', type: 'ATLASSIAN' });
				const site = makeEmoji({ id: 'site-dup', shortName: ':dup:', type: 'SITE' });
				const repository = new EmojiRepository(
					[standard, atlassian, site],
					trackerWithOrder().tracker,
				);

				expect(repository.findByShortName(':dup:', ['ATLASSIAN', 'STANDARD'])).toBe(atlassian);
				expect(repository.findByShortName(':dup:', ['STANDARD', 'ATLASSIAN'])).toBe(standard);
			});
		});

		describe('#findAllMatchingShortName - additional cases', () => {
			it('returns every emoji sharing the shortName in the order they were supplied', () => {
				const standard = makeEmoji({ id: 'standard-dup', shortName: ':dup:', type: 'STANDARD' });
				const site = makeEmoji({ id: 'site-dup', shortName: ':dup:', type: 'SITE' });
				const repository = new EmojiRepository(
					[standard, makeEmoji(), site],
					trackerWithOrder().tracker,
				);

				expect(repository.findAllMatchingShortName(':dup:')).toEqual([standard, site]);
			});
		});

		describe('#findInCategory', () => {
			it('returns only the searchable emoji in the category', () => {
				const { alpha, bravo, charlie, hidden } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo, charlie, hidden],
					trackerWithOrder().tracker,
				);

				expect(ids(repository.findInCategory('PEOPLE'))).toEqual(['emoji-a', 'emoji-b']);
				expect(ids(repository.findInCategory('NATURE'))).toEqual(['emoji-c']);
			});

			it('returns an empty list for a category without emoji', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				expect(repository.findInCategory('FLAGS')).toEqual([]);
			});

			it('returns the frequently used emoji, most used first, for the FREQUENT category', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo, charlie],
					trackerWithOrder(['emoji-c', 'emoji-a']).tracker,
				);

				expect(repository.findInCategory(frequentCategory)).toEqual([charlie, alpha]);
			});

			it('returns an empty list for the FREQUENT category when nothing has been used', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				expect(repository.findInCategory(frequentCategory)).toEqual([]);
			});

			it('does not include emoji of other types in the ATLASSIAN category', () => {
				const atlassian = makeEmoji({
					id: 'atl',
					shortName: ':atl:',
					type: 'ATLASSIAN',
					category: 'ATLASSIAN',
				});
				const repository = new EmojiRepository(
					[makeEmoji(), atlassian],
					trackerWithOrder().tracker,
				);

				expect(repository.findInCategory('ATLASSIAN')).toEqual([atlassian]);
			});
		});

		describe('#getAsciiMap', () => {
			it('maps every ascii representation to its emoji', () => {
				const asciiMap = emojiRepository.getAsciiMap();

				expect(asciiMap.get(':D')).toEqual(smileyEmoji);
				expect(asciiMap.get('=D')).toEqual(smileyEmoji);
				smileyEmoji.ascii.forEach((ascii: string) => {
					expect(asciiMap.get(ascii)).toEqual(smileyEmoji);
				});
			});

			it('does not contain entries for emoji without an ascii representation', () => {
				const { alpha, bravo } = makeEmojis();
				const withAscii = makeEmoji({ id: 'ascii', shortName: ':ascii:', ascii: [':-]', '=]'] });
				const repository = new EmojiRepository(
					[alpha, withAscii, bravo],
					trackerWithOrder().tracker,
				);

				expect(Array.from(repository.getAsciiMap().keys())).toEqual([':-]', '=]']);
				expect(repository.getAsciiMap().get('=]')).toBe(withAscii);
			});
		});

		describe('#getFrequentlyUsed - additional cases', () => {
			it('returns an empty list when nothing has been used', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				expect(repository.getFrequentlyUsed()).toEqual([]);
			});

			it('returns the used emoji from most to least used', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo, charlie],
					trackerWithOrder(['emoji-b', 'emoji-c', 'emoji-a']).tracker,
				);

				expect(repository.getFrequentlyUsed()).toEqual([bravo, charlie, alpha]);
			});

			it('ignores used emoji that are not in the repository', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo],
					trackerWithOrder(['unknown-id', 'emoji-b']).tracker,
				);

				expect(repository.getFrequentlyUsed()).toEqual([bravo]);
			});

			it('includes non-searchable emoji that have been used', () => {
				const { alpha, hidden } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, hidden],
					trackerWithOrder(['emoji-h']).tracker,
				);

				expect(repository.getFrequentlyUsed()).toEqual([hidden]);
			});

			it('keeps the usage order when limited without sorting', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo, charlie],
					trackerWithOrder(['emoji-c', 'emoji-b', 'emoji-a']).tracker,
				);

				const result = repository.getFrequentlyUsed({ sort: SearchSort.None, limit: 2 });

				expect(result).toEqual([charlie, bravo]);
			});
		});

		describe('#getDynamicCategoryList - additional cases', () => {
			it('includes FREQUENT when the usage tracker already has usage', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository(
					[alpha, bravo],
					trackerWithOrder(['emoji-a']).tracker,
				);

				expect(repository.getDynamicCategoryList()).toEqual([frequentCategory]);
			});

			it('returns a copy that can be changed without affecting the repository', () => {
				const custom = makeEmoji({
					id: 'site',
					shortName: ':site:',
					type: customType,
					category: customCategory,
				});
				const repository = new EmojiRepository([custom], trackerWithOrder().tracker);

				const categories = repository.getDynamicCategoryList();
				categories.push('ATLASSIAN');
				categories.shift();

				expect(repository.getDynamicCategoryList()).toEqual([customCategory]);
			});
		});

		describe('#used', () => {
			it('records the usage on the usage tracker', () => {
				const { alpha, bravo } = makeEmojis();
				const { tracker, recordUsage } = trackerWithOrder();
				const repository = new EmojiRepository([alpha, bravo], tracker);

				repository.used(bravo);

				expect(recordUsage).toHaveBeenCalledTimes(1);
				expect(recordUsage).toHaveBeenCalledWith(bravo);
			});

			it('does not add the FREQUENT category until after the usage has been recorded', async () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				repository.used(alpha);

				expect(repository.getDynamicCategoryList()).toEqual([]);
				await pWaitFor(() => repository.getDynamicCategoryList().length > 0);
				expect(repository.getDynamicCategoryList()).toEqual([frequentCategory]);
			});

			it('does not add the FREQUENT category again when it is already present', async () => {
				const { alpha, bravo } = makeEmojis();
				const { tracker, recordUsage } = trackerWithOrder(['emoji-a']);
				const repository = new EmojiRepository([alpha, bravo], tracker);

				repository.used(bravo);
				await pWaitFor(() => recordUsage.mock.calls.length > 0, { timeout: 1000 });

				expect(recordUsage).toHaveBeenCalledWith(bravo);
				expect(repository.getDynamicCategoryList()).toEqual([frequentCategory]);
			});
		});

		describe('#addUnknownEmoji - additional cases', () => {
			it('adds the custom category the first time a custom emoji is added, and only once', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);
				expect(repository.getDynamicCategoryList()).toEqual([]);

				repository.addUnknownEmoji(
					makeEmoji({
						id: 'site-1',
						shortName: ':site1:',
						type: customType,
						category: customCategory,
					}),
				);
				expect(repository.getDynamicCategoryList()).toEqual([customCategory]);

				repository.addUnknownEmoji(
					makeEmoji({
						id: 'site-2',
						shortName: ':site2:',
						type: customType,
						category: customCategory,
					}),
				);
				expect(repository.getDynamicCategoryList()).toEqual([customCategory]);
			});

			it('does not add a dynamic category for an emoji in a default category', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				repository.addUnknownEmoji(charlie);

				expect(repository.getDynamicCategoryList()).toEqual([]);
				expect(repository.findInCategory('NATURE')).toEqual([charlie]);
			});

			it('groups an added Atlassian emoji under the ATLASSIAN category', () => {
				const { alpha } = makeEmojis();
				const repository = new EmojiRepository([alpha], trackerWithOrder().tracker);
				const atlassian = makeEmoji({
					id: 'atl',
					shortName: ':atl:',
					type: 'ATLASSIAN',
					category: 'atlassian-productivity',
				});

				repository.addUnknownEmoji(atlassian);

				expect(repository.getDynamicCategoryList()).toEqual(['ATLASSIAN']);
				expect(repository.findInCategory('ATLASSIAN')).toEqual([atlassian]);
			});

			it('makes the ascii representations of the added emoji available', () => {
				const { alpha } = makeEmojis();
				const repository = new EmojiRepository([alpha], trackerWithOrder().tracker);
				const withAscii = makeEmoji({ id: 'ascii', shortName: ':ascii:', ascii: [':-]'] });

				repository.addUnknownEmoji(withAscii);

				expect(repository.findByAsciiRepresentation(':-]')).toBe(withAscii);
				expect(repository.getAsciiMap().get(':-]')).toBe(withAscii);
			});

			it('finds the added emoji exactly once by text search when the search index was not built yet', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);
				const added = makeEmoji({ id: 'added', name: 'Newthing', shortName: ':newthing:' });

				repository.addUnknownEmoji(added);

				expect(repository.search(':newthing').emojis).toEqual([added]);
			});

			it('finds the added emoji exactly once by text search when the search index was already built', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);
				expect(repository.search(':newthing').emojis).toEqual([]);
				const added = makeEmoji({ id: 'added', name: 'Newthing', shortName: ':newthing:' });

				repository.addUnknownEmoji(added);

				expect(repository.search(':newthing').emojis).toEqual([added]);
				expect(ids(repository.all().emojis)).toEqual(['emoji-a', 'emoji-b', 'added']);
			});

			it('does not change the list of emoji the repository was created with', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const suppliedEmojis = [alpha, bravo];
				const repository = new EmojiRepository(suppliedEmojis, trackerWithOrder().tracker);

				repository.addUnknownEmoji(charlie);

				expect(suppliedEmojis).toEqual([alpha, bravo]);
			});
		});

		describe('#delete - additional cases', () => {
			it('does nothing when the emoji is not in the repository', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);

				repository.delete(charlie);

				expect(ids(repository.all().emojis)).toEqual(['emoji-a', 'emoji-b']);
				expect(repository.findById('emoji-a')).toBe(alpha);
				expect(repository.findById('emoji-b')).toBe(bravo);
			});

			it('only deletes the emoji with the matching id', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo, charlie], trackerWithOrder().tracker);

				repository.delete({ ...bravo });

				expect(ids(repository.all().emojis)).toEqual(['emoji-a', 'emoji-c']);
				expect(repository.findById('emoji-b')).toBeUndefined();
				expect(repository.findByShortName(':bravo:')).toBeUndefined();
				expect(repository.findAllMatchingShortName(':bravo:')).toEqual([]);
			});

			it('no longer finds the deleted emoji by text search after the search index was built', () => {
				const { alpha, bravo } = makeEmojis();
				const repository = new EmojiRepository([alpha, bravo], trackerWithOrder().tracker);
				expect(ids(repository.search(':bravo').emojis)).toEqual(['emoji-b']);

				repository.delete(bravo);

				expect(repository.search(':bravo').emojis).toEqual([]);
				expect(ids(repository.search(':alpha').emojis)).toEqual(['emoji-a']);
			});

			it('removes a dynamic category once its last emoji is deleted', () => {
				const { alpha } = makeEmojis();
				const custom = makeEmoji({
					id: 'site',
					shortName: ':site:',
					type: customType,
					category: customCategory,
				});
				const repository = new EmojiRepository([alpha, custom], trackerWithOrder().tracker);
				expect(repository.getDynamicCategoryList()).toEqual([customCategory]);

				repository.delete(custom);

				expect(repository.getDynamicCategoryList()).toEqual([]);
			});

			it('removes the ascii representations of the deleted emoji only', () => {
				const withAscii = makeEmoji({ id: 'ascii', shortName: ':ascii:', ascii: [':-]'] });
				const otherAscii = makeEmoji({ id: 'other', shortName: ':other:', ascii: [':-['] });
				const repository = new EmojiRepository([withAscii, otherAscii], trackerWithOrder().tracker);

				repository.delete(withAscii);

				expect(repository.findByAsciiRepresentation(':-]')).toBeUndefined();
				expect(repository.findByAsciiRepresentation(':-[')).toBe(otherAscii);
			});

			it('keeps tracking usage with the same usage tracker', () => {
				const { alpha, bravo, charlie } = makeEmojis();
				const { tracker, recordUsage } = trackerWithOrder(['emoji-b', 'emoji-c']);
				const repository = new EmojiRepository([alpha, bravo, charlie], tracker);

				repository.delete(bravo);
				repository.used(alpha);

				expect(repository.getFrequentlyUsed()).toEqual([charlie]);
				expect(recordUsage).toHaveBeenCalledWith(alpha);
			});
		});

		describe('getEmojiVariation re-export', () => {
			it('re-exports getEmojiVariation for backwards compatibility', () => {
				expect(getEmojiVariation).toBe(getEmojiVariationModule);
			});
		});
	});
	/* eslint-enable testing-library/await-async-queries */
});

const tokenize = (value: string): string[] => value.match(tokenizerRegex) ?? [];

describe('EmojiRepositoryRegex', () => {
	describe('tokenizerRegex', () => {
		it('is a global regex so that every token in a string is found', () => {
			expect(tokenizerRegex.global).toBe(true);
			expect(tokenize('one two three')).toHaveLength(3);
		});

		it('finds no tokens in an empty string', () => {
			expect(tokenize('')).toEqual([]);
		});

		it('finds no tokens in whitespace or punctuation', () => {
			expect(tokenize('   \t\n')).toEqual([]);
			expect(tokenize(':-_!?.,()[]')).toEqual([]);
		});

		it('treats a single word as one token', () => {
			expect(tokenize('grinning')).toEqual(['grinning']);
		});

		it('splits words on whitespace', () => {
			expect(tokenize('grinning face  with\tsmiling\neyes')).toEqual([
				'grinning',
				'face',
				'with',
				'smiling',
				'eyes',
			]);
		});

		it('splits words on underscores, hyphens and colons', () => {
			expect(tokenize(':stuck_out_tongue-closed:eyes:')).toEqual([
				'stuck',
				'out',
				'tongue',
				'closed',
				'eyes',
			]);
		});

		it('preserves the case of the matched tokens', () => {
			expect(tokenize('Hello WORLD')).toEqual(['Hello', 'WORLD']);
		});

		it('treats numbers as tokens', () => {
			expect(tokenize('100')).toEqual(['100']);
			expect(tokenize('top 10 list')).toEqual(['top', '10', 'list']);
		});

		it('keeps letters and digits that run together in a single token', () => {
			expect(tokenize('e123 1st')).toEqual(['e123', '1st']);
		});

		it('keeps an apostrophe inside a word in a single token', () => {
			expect(tokenize("don't it's")).toEqual(["don't", "it's"]);
		});

		it('keeps accented letters in a single token', () => {
			expect(tokenize('café señor')).toEqual(['café', 'señor']);
		});

		it('keeps combining marks with the word they belong to', () => {
			// "cafe" + combining acute accent + "s"
			expect(tokenize('cafés au lait')).toEqual(['cafés', 'au', 'lait']);
		});

		it('tokenizes words in non latin scripts', () => {
			expect(tokenize('привет мир')).toEqual(['привет', 'мир']);
			expect(tokenize('γειά σου')).toEqual(['γειά', 'σου']);
		});

		it('treats each chinese character as a separate token', () => {
			expect(tokenize('笑脸')).toEqual(['笑', '脸']);
			expect(tokenize('日本語')).toEqual(['日', '本', '語']);
		});

		it('does not match emoji characters', () => {
			expect(tokenize('😀 👍🏽')).toEqual([]);
			expect(tokenize('smile 😀 face')).toEqual(['smile', 'face']);
		});

		it('reports the position of each token when executed repeatedly', () => {
			const regex = new RegExp(tokenizerRegex.source, tokenizerRegex.flags);
			const positions: Array<[string, number]> = [];
			let match = regex.exec('big_smile face');
			while (match) {
				positions.push([match[0], match.index]);
				match = regex.exec('big_smile face');
			}

			expect(positions).toEqual([
				['big', 0],
				['smile', 4],
				['face', 10],
			]);
		});
	});
});

const buildEmoji = (id: string, shortName: string): EmojiDescription => ({
	id,
	name: shortName,
	shortName,
	type: 'STANDARD',
	category: 'PEOPLE',
	order: 1,
	representation: {
		imagePath: `https://example.com/${id}.png`,
		height: 64,
		width: 64,
	},
	searchable: true,
});

const skinVariations: EmojiDescription[] = [
	buildEmoji('1f44d-1f3fb', ':thumbsup::skin-tone-2:'),
	buildEmoji('1f44d-1f3fc', ':thumbsup::skin-tone-3:'),
	buildEmoji('1f44d-1f3fd', ':thumbsup::skin-tone-4:'),
];

const emojiWithVariations: EmojiDescriptionWithVariations = {
	...buildEmoji('1f44d', ':thumbsup:'),
	skinVariations,
};

describe('getEmojiVariation', () => {
	it('returns the first skin variation for skin tone 1', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 1 })).toBe(skinVariations[0]);
	});

	it('returns the matching skin variation for a middle skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 2 })).toBe(skinVariations[1]);
	});

	it('returns the last skin variation for the highest available skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 3 })).toBe(skinVariations[2]);
	});

	it('returns the base emoji when the skin tone is beyond the available variations', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 4 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji for a negative skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: -1 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji for skin tone 0 (default tone)', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 0 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji when the options have no skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, {})).toBe(emojiWithVariations);
		expect(getEmojiVariation(emojiWithVariations, { limit: 10 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji when no options are supplied', () => {
		expect(getEmojiVariation(emojiWithVariations)).toBe(emojiWithVariations);
		expect(getEmojiVariation(emojiWithVariations, undefined)).toBe(emojiWithVariations);
	});

	it('returns the emoji itself when it has no skin variations', () => {
		const emoji = buildEmoji('1f600', ':grinning:');

		expect(getEmojiVariation(emoji, { skinTone: 1 })).toBe(emoji);
	});

	it('returns the emoji itself when its skin variations are empty', () => {
		const emoji: EmojiDescriptionWithVariations = {
			...buildEmoji('1f600', ':grinning:'),
			skinVariations: [],
		};

		expect(getEmojiVariation(emoji, { skinTone: 1 })).toBe(emoji);
	});

	it('returns the base emoji when the selected slot in the variations is empty', () => {
		const emoji: EmojiDescriptionWithVariations = {
			...buildEmoji('1f44d', ':thumbsup:'),
			// @ts-expect-error - TS2322 - Value may be undefined.
			skinVariations: [undefined as unknown as EmojiDescription, skinVariations[1]],
		};

		expect(getEmojiVariation(emoji, { skinTone: 1 })).toBe(emoji);
		expect(getEmojiVariation(emoji, { skinTone: 2 })).toBe(skinVariations[1]);
	});
});
