import { CategoryDescriptionMapNew } from '../../../components/picker/categories';
import {
	CATEGORYSELECTOR_KEYBOARD_KEYS_SUPPORTED,
	EMOJI_KEYBOARD_KEYS_SUPPORTED,
	EMOJIPICKERLIST_KEYBOARD_KEYS_SUPPORTED,
	KeyboardKeys,
	KeyboardNavigationDirection,
	TONESELECTOR_KEYBOARD_KEYS_SUPPORTED,
	customCategory,
	customTitle,
	defaultCategories,
	defaultDenseEmojiHeight,
	defaultEmojiHeight,
	denseEmojiHeightH1,
	denseEmojiHeightH2,
	denseEmojiHeightH3,
	denseEmojiHeightH4,
	emojiPickerHeight,
	emojiPickerMinHeight,
	frequentCategory,
	localStoragePrefix,
	scaledEmojiHeightH1,
	scaledEmojiHeightH2,
	scaledEmojiHeightH3,
	scaledEmojiHeightH4,
	searchCategory,
	selectedProductivityColorStorageKey,
	selectedToneStorageKey,
	userCustomTitle,
	yourUploadsCategory,
} from '../../../util/constants';

const supportedKeyLists: [string, string[]][] = [
	['CATEGORYSELECTOR_KEYBOARD_KEYS_SUPPORTED', CATEGORYSELECTOR_KEYBOARD_KEYS_SUPPORTED],
	['EMOJI_KEYBOARD_KEYS_SUPPORTED', EMOJI_KEYBOARD_KEYS_SUPPORTED],
	['TONESELECTOR_KEYBOARD_KEYS_SUPPORTED', TONESELECTOR_KEYBOARD_KEYS_SUPPORTED],
	['EMOJIPICKERLIST_KEYBOARD_KEYS_SUPPORTED', EMOJIPICKERLIST_KEYBOARD_KEYS_SUPPORTED],
];

describe('constants', () => {
	describe('categories', () => {
		const specialCategories = [
			customCategory,
			frequentCategory,
			searchCategory,
			yourUploadsCategory,
		];

		it('uses a distinct id for each special category', () => {
			expect(new Set(specialCategories).size).toBe(specialCategories.length);
		});

		it('has a picker category description for each special category', () => {
			specialCategories.forEach((category) => {
				expect(Object.keys(CategoryDescriptionMapNew)).toContain(category);
			});
		});

		it('uses distinct titles for the all-uploads and user-uploads categories', () => {
			expect(customTitle).not.toBe(userCustomTitle);
		});

		it('does not list a default category more than once', () => {
			expect(new Set(defaultCategories).size).toBe(defaultCategories.length);
		});

		it('has a picker category description for every default category', () => {
			defaultCategories.forEach((category) => {
				expect(CategoryDescriptionMapNew[category]?.id).toBe(category);
			});
		});

		it('does not include the special categories in the default categories', () => {
			specialCategories.forEach((category) => {
				expect(defaultCategories).not.toContain(category);
			});
		});

		it('lists the default categories in picker display order', () => {
			const orders = defaultCategories.map((category) => CategoryDescriptionMapNew[category].order);

			expect(orders).toEqual([...orders].sort((a, b) => a - b));
		});
	});

	describe('keyboard keys', () => {
		const keyboardKeyValues: string[] = Object.values(KeyboardKeys);

		it('maps every KeyboardKeys member to a distinct key value', () => {
			expect(new Set(keyboardKeyValues).size).toBe(keyboardKeyValues.length);
		});

		it('maps every KeyboardNavigationDirection member to a distinct value', () => {
			const directions = Object.values(KeyboardNavigationDirection);

			expect(new Set(directions).size).toBe(directions.length);
		});

		describe.each(supportedKeyLists)('%s', (_name, keys) => {
			it('is not empty', () => {
				expect(keys.length).toBeGreaterThan(0);
			});

			it('only contains KeyboardKeys values', () => {
				keys.forEach((key) => {
					expect(keyboardKeyValues).toContain(key);
				});
			});

			it('does not contain duplicates', () => {
				expect(new Set(keys).size).toBe(keys.length);
			});
		});
	});

	describe('storage keys', () => {
		const storageKeys = [selectedToneStorageKey, selectedProductivityColorStorageKey];

		it('namespaces every storage key under the local storage prefix', () => {
			storageKeys.forEach((key) => {
				expect(key.startsWith(`${localStoragePrefix}.`)).toBe(true);
				expect(key.length).toBeGreaterThan(localStoragePrefix.length + 1);
			});
		});

		it('uses a distinct storage key for each setting', () => {
			expect(new Set(storageKeys).size).toBe(storageKeys.length);
		});
	});

	describe('emoji heights', () => {
		const scaledHeights = [
			scaledEmojiHeightH1,
			scaledEmojiHeightH2,
			scaledEmojiHeightH3,
			scaledEmojiHeightH4,
		];
		const denseHeights = [
			denseEmojiHeightH1,
			denseEmojiHeightH2,
			denseEmojiHeightH3,
			denseEmojiHeightH4,
		];

		it('shrinks the scaled emoji height with each heading level', () => {
			expect(scaledHeights).toEqual([...scaledHeights].sort((a, b) => b - a));
			expect(new Set(scaledHeights).size).toBe(scaledHeights.length);
		});

		it('shrinks the dense emoji height with each heading level', () => {
			expect(denseHeights).toEqual([...denseHeights].sort((a, b) => b - a));
			expect(new Set(denseHeights).size).toBe(denseHeights.length);
		});

		it('keeps every dense heading height below its scaled counterpart', () => {
			denseHeights.forEach((denseHeight, index) => {
				// @ts-expect-error - TS2345 - Value may be undefined.
				expect(denseHeight).toBeLessThan(scaledHeights[index]);
			});
		});

		it('keeps the default dense emoji height below the default emoji height', () => {
			expect(defaultDenseEmojiHeight).toBeLessThan(defaultEmojiHeight);
		});

		it('keeps the picker height at or above its minimum height', () => {
			expect(emojiPickerHeight).toBeGreaterThanOrEqual(emojiPickerMinHeight);
		});
	});
});
