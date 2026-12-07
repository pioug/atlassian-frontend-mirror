import type { EmojiDescription } from '../../../types';
import { selectedProductivityColorStorageKey } from '../../../util/constants';
import type * as ProductivityColors from '../../../util/productivity-colors';

describe('productivity-colors', () => {
	let productivityColors: typeof ProductivityColors;

	beforeEach(() => {
		jest.resetModules();
		productivityColors = require('../../../util/productivity-colors');
	});

	afterEach(() => {
		localStorage.clear();
		jest.clearAllMocks();
		jest.restoreAllMocks();
	});

	it('stores the selected productivity colour in localStorage', () => {
		productivityColors.storeProductivityColor('red');

		expect(localStorage.setItem).toHaveBeenCalledWith(selectedProductivityColorStorageKey, 'red');
	});

	it('loads a stored productivity colour from localStorage', () => {
		jest.mocked(localStorage.getItem).mockReturnValue('magenta');

		expect(productivityColors.getStoredProductivityColor()).toBe('magenta');
		expect(localStorage.getItem).toHaveBeenCalledWith(selectedProductivityColorStorageKey);
	});

	it('falls back to the default productivity colour when the stored value is invalid', () => {
		jest.mocked(localStorage.getItem).mockReturnValue('not-a-colour');

		expect(productivityColors.getStoredProductivityColor()).toBe(
			productivityColors.defaultProductivityColor,
		);
	});

	it('uses the in-memory productivity colour when localStorage does not update', () => {
		jest.mocked(localStorage.getItem).mockReturnValue('purple');

		productivityColors.storeProductivityColor('orange');

		expect(productivityColors.getStoredProductivityColor()).toBe('orange');
		expect(localStorage.setItem).toHaveBeenCalledWith(
			selectedProductivityColorStorageKey,
			'orange',
		);
	});
});

describe('productivity-colors storage fallbacks', () => {
	let productivityColors: typeof ProductivityColors;
	let consoleErrorSpy: jest.SpyInstance;

	const failStorageProbe = () => {
		// The availability probe writes a test key first; make that single write fail
		jest.mocked(localStorage.setItem).mockImplementationOnce(() => {
			throw new Error('storage is disabled');
		});
	};

	beforeEach(() => {
		jest.resetModules();
		localStorage.clear();
		jest.clearAllMocks();
		consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
		productivityColors = require('../../../util/productivity-colors');
	});

	afterEach(() => {
		consoleErrorSpy.mockRestore();
		localStorage.clear();
		jest.clearAllMocks();
	});

	it('falls back to the default productivity colour when nothing is stored', () => {
		jest.mocked(localStorage.getItem).mockReturnValueOnce(null);

		expect(productivityColors.getStoredProductivityColor()).toBe(
			productivityColors.defaultProductivityColor,
		);
		expect(consoleErrorSpy).not.toHaveBeenCalled();
	});

	it('falls back to the default productivity colour when the stored value is empty', () => {
		jest.mocked(localStorage.getItem).mockReturnValueOnce('');

		expect(productivityColors.getStoredProductivityColor()).toBe(
			productivityColors.defaultProductivityColor,
		);
	});

	it.each([
		'gray',
		'magenta',
		'purple',
		'blue',
		'teal',
		'green',
		'lime',
		'yellow',
		'orange',
		'red',
	])('accepts "%s" as a stored productivity colour', (color) => {
		jest.mocked(localStorage.getItem).mockReturnValueOnce(color);

		expect(productivityColors.getStoredProductivityColor()).toBe(color);
	});

	it('re-reads localStorage on every call until a colour is selected in this session', () => {
		jest.mocked(localStorage.getItem).mockReturnValueOnce('teal').mockReturnValueOnce('lime');

		expect(productivityColors.getStoredProductivityColor()).toBe('teal');
		expect(productivityColors.getStoredProductivityColor()).toBe('lime');
	});

	it('returns the default productivity colour without reading when localStorage is unavailable', () => {
		failStorageProbe();

		expect(productivityColors.getStoredProductivityColor()).toBe(
			productivityColors.defaultProductivityColor,
		);
		expect(localStorage.getItem).not.toHaveBeenCalled();
	});

	it('returns the default productivity colour and reports the error when reading fails', () => {
		const error = new Error('read failed');
		jest.mocked(localStorage.getItem).mockImplementationOnce(() => {
			throw error;
		});

		expect(productivityColors.getStoredProductivityColor()).toBe(
			productivityColors.defaultProductivityColor,
		);
		expect(consoleErrorSpy).toHaveBeenCalledWith(expect.any(String), error);
	});

	it('keeps the selected colour in memory without persisting when localStorage is unavailable', () => {
		failStorageProbe();

		productivityColors.storeProductivityColor('green');

		expect(localStorage.setItem).not.toHaveBeenCalledWith(
			selectedProductivityColorStorageKey,
			'green',
		);
		expect(productivityColors.getStoredProductivityColor()).toBe('green');
	});

	it('keeps the selected colour in memory and reports the error when persisting fails', () => {
		const error = new Error('write failed');
		jest
			.mocked(localStorage.setItem)
			// First write is the availability probe, which succeeds
			.mockImplementationOnce(() => {})
			.mockImplementationOnce(() => {
				throw error;
			});

		expect(() => productivityColors.storeProductivityColor('yellow')).not.toThrow();

		expect(consoleErrorSpy).toHaveBeenCalledWith(expect.any(String), error);
		expect(productivityColors.getStoredProductivityColor()).toBe('yellow');
	});

	it('returns the most recently stored colour', () => {
		productivityColors.storeProductivityColor('red');
		productivityColors.storeProductivityColor('gray');

		expect(productivityColors.getStoredProductivityColor()).toBe('gray');
	});

	it('uses a default colour that is one of the selectable productivity colours', () => {
		expect(productivityColors.productivityColors).toContain(
			productivityColors.defaultProductivityColor,
		);
		expect(new Set(productivityColors.productivityColors).size).toBe(
			productivityColors.productivityColors.length,
		);
	});
});

describe('productivity-colors emoji helpers', () => {
	const {
		filterProductivityEmojisByColor,
		getProductivityColor,
		getProductivityColorPreviewEmojis,
		isProductivityNumberEmoji,
	}: typeof ProductivityColors = require('../../../util/productivity-colors');

	const createEmoji = (overrides: Partial<EmojiDescription>): EmojiDescription => ({
		id: 'some-id',
		shortName: ':some_emoji:',
		name: 'Some emoji',
		type: 'ATLASSIAN',
		category: 'ATLASSIAN',
		searchable: true,
		representation: {
			imagePath: 'https://example.com/emoji.png',
			width: 24,
			height: 24,
		},
		...overrides,
	});

	const blueOne = createEmoji({ id: 'one-blue', shortName: ':1_one_circle_blue:', color: 'blue' });
	const redOne = createEmoji({ id: 'one-red', shortName: ':1_one_circle_red:', color: 'red' });
	const redTwo = createEmoji({ id: 'two-red', shortName: ':2_two_circle_red:', color: 'red' });
	const colourless = createEmoji({ id: 'yes', shortName: ':yes:' });
	const unknownColour = createEmoji({ id: 'pink', shortName: ':1_one_pink:', color: 'pink' });
	const standardRed = createEmoji({
		id: '1f534',
		shortName: ':red_circle:',
		type: 'STANDARD',
		category: 'SYMBOLS',
		color: 'red',
	});

	describe('getProductivityColor', () => {
		it('returns the colour of an Atlassian emoji with a productivity colour', () => {
			expect(getProductivityColor(redOne)).toBe('red');
		});

		it('returns undefined for an Atlassian emoji without a colour', () => {
			expect(getProductivityColor(colourless)).toBeUndefined();
		});

		it('returns undefined for an Atlassian emoji with an empty colour', () => {
			expect(getProductivityColor(createEmoji({ color: '' }))).toBeUndefined();
		});

		it('returns undefined for an Atlassian emoji with a colour that is not a productivity colour', () => {
			expect(getProductivityColor(unknownColour)).toBeUndefined();
		});

		it('matches productivity colours case-sensitively', () => {
			expect(getProductivityColor(createEmoji({ color: 'Red' }))).toBeUndefined();
		});

		it('returns undefined for a non-Atlassian emoji even if it has a productivity colour', () => {
			expect(getProductivityColor(standardRed)).toBeUndefined();
		});
	});

	describe('isProductivityNumberEmoji', () => {
		it('returns true for an Atlassian emoji with a productivity colour', () => {
			expect(isProductivityNumberEmoji(blueOne)).toBe(true);
		});

		it.each([
			['an Atlassian emoji without a colour', colourless],
			['an Atlassian emoji with an unknown colour', unknownColour],
			['a non-Atlassian emoji with a productivity colour', standardRed],
		])('returns false for %s', (_description, emoji) => {
			expect(isProductivityNumberEmoji(emoji)).toBe(false);
		});
	});

	describe('filterProductivityEmojisByColor', () => {
		const allEmojis = [blueOne, colourless, redOne, unknownColour, standardRed, redTwo];

		it('keeps productivity emojis of the selected colour and drops the other colours', () => {
			const filtered = filterProductivityEmojisByColor(allEmojis, 'red');

			expect(filtered).toContain(redOne);
			expect(filtered).toContain(redTwo);
			expect(filtered).not.toContain(blueOne);
		});

		it('keeps emojis that are not productivity emojis, in their original order', () => {
			expect(filterProductivityEmojisByColor(allEmojis, 'red')).toEqual([
				colourless,
				redOne,
				unknownColour,
				standardRed,
				redTwo,
			]);
		});

		it('drops every productivity emoji when none match the selected colour', () => {
			expect(filterProductivityEmojisByColor(allEmojis, 'teal')).toEqual([
				colourless,
				unknownColour,
				standardRed,
			]);
		});

		it('returns an empty list for an empty list', () => {
			expect(filterProductivityEmojisByColor([], 'blue')).toEqual([]);
		});

		it('does not mutate the provided list', () => {
			const emojis = [...allEmojis];

			filterProductivityEmojisByColor(emojis, 'red');

			expect(emojis).toEqual(allEmojis);
		});
	});

	describe('getProductivityColorPreviewEmojis', () => {
		it('returns an empty object for an empty list', () => {
			expect(getProductivityColorPreviewEmojis([])).toEqual({});
		});

		it('ignores emojis that are not productivity emojis', () => {
			expect(getProductivityColorPreviewEmojis([colourless, unknownColour, standardRed])).toEqual(
				{},
			);
		});

		it('uses the first emoji of each colour as its preview', () => {
			expect(getProductivityColorPreviewEmojis([redOne, blueOne, redTwo])).toEqual({
				red: redOne,
				blue: blueOne,
			});
		});

		it('only includes colours that have at least one emoji', () => {
			expect(Object.keys(getProductivityColorPreviewEmojis([redOne, redTwo]))).toEqual(['red']);
		});

		it('prefers the zero square variant child over an earlier emoji of the same colour', () => {
			const redZeroSquare = createEmoji({
				id: 'zero-square-red',
				shortName: ':0_zero_square_red:',
				color: 'red',
				variantParent: '0_zero_square_blue',
			});

			expect(getProductivityColorPreviewEmojis([redOne, redZeroSquare, redTwo])).toEqual({
				red: redZeroSquare,
			});
		});

		it('prefers the zero square variant parent, identified by its variant children', () => {
			const blueZeroSquare = createEmoji({
				id: 'zero-square-blue',
				shortName: ':0_zero_square_blue:',
				color: 'blue',
				variantBase: true,
				variantChildren: ['0_zero_square_red', '0_zero_square_green'],
			});

			expect(getProductivityColorPreviewEmojis([blueOne, blueZeroSquare])).toEqual({
				blue: blueZeroSquare,
			});
		});

		it('prefers a zero variant base whose children are square variants', () => {
			const blueZero = createEmoji({
				id: 'zero-blue',
				shortName: ':zero_blue:',
				color: 'blue',
				variantBase: true,
				keywords: ['0', 'zero'],
				variantChildren: ['zero_square_red'],
			});

			expect(getProductivityColorPreviewEmojis([blueOne, blueZero])).toEqual({ blue: blueZero });
		});

		it.each([
			['is not a variant base', { keywords: ['0'], variantChildren: ['zero_square_red'] }],
			[
				'does not have the 0 keyword',
				{ variantBase: true, keywords: ['1'], variantChildren: ['one_square_red'] },
			],
			['has no keywords', { variantBase: true, variantChildren: ['zero_square_red'] }],
			[
				'has no square variant children',
				{ variantBase: true, keywords: ['0'], variantChildren: ['zero_circle_red'] },
			],
			['has no variant children', { variantBase: true, keywords: ['0'] }],
			['has a different variant parent', { variantParent: '1_one_square_blue' }],
		])(
			'does not replace the first emoji of a colour with a later emoji that %s',
			(_description, overrides: Partial<EmojiDescription>) => {
				const laterBlue = createEmoji({ id: 'later-blue', color: 'blue', ...overrides });

				expect(getProductivityColorPreviewEmojis([blueOne, laterBlue])).toEqual({
					blue: blueOne,
				});
			},
		);

		it('does not treat a non-productivity zero square emoji as a preview', () => {
			const colourlessZeroSquare = createEmoji({
				id: 'zero-square',
				variantParent: '0_zero_square_blue',
			});

			expect(getProductivityColorPreviewEmojis([colourlessZeroSquare])).toEqual({});
		});
	});
});
