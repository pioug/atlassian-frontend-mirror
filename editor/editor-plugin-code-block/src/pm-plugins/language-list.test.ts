import type { Language } from './language-list';
import {
	createLanguageList,
	DEFAULT_LANGUAGES,
	filterSupportedLanguages,
	findMatchedLanguage,
	getLanguageIdentifier,
} from './language-list';

const mockSupportedLanguages: Language[] = [
	{ name: 'JSON', alias: ['json'], value: 'json' },
	{ name: 'JavaScript', alias: ['javascript', 'js'], value: 'javascript' },
	{ name: 'Python', alias: ['python', 'py'], value: 'python' },
];

describe('languageList utils', () => {
	it('should find matched language', () => {
		expect(findMatchedLanguage(mockSupportedLanguages, 'JavaScript')).toEqual({
			name: 'JavaScript',
			alias: ['javascript', 'js'],
			value: 'javascript',
		});
		expect(findMatchedLanguage(mockSupportedLanguages, 'Python')).toEqual({
			name: 'Python',
			alias: ['python', 'py'],
			value: 'python',
		});
		expect(findMatchedLanguage(mockSupportedLanguages, 'GiBBeRish')).toBeUndefined();
	});

	it('should filter supported languages', () => {
		const mockSupportedLanguageStrings = mockSupportedLanguages.map((language) =>
			language.name.toLowerCase(),
		);
		expect(filterSupportedLanguages([])).toEqual(DEFAULT_LANGUAGES);
		expect(filterSupportedLanguages(mockSupportedLanguageStrings)).toEqual([
			{ name: 'Python', alias: ['python', 'py'], value: 'python' },
			{ name: 'JavaScript', alias: ['javascript', 'js'], value: 'javascript' },
			{ name: 'JSON', alias: ['json'], value: 'json' },
			// '(None)' is not an actual language and should not be 'supported'
		]);
	});

	it('should get language identifier', () => {
		expect(
			getLanguageIdentifier({
				name: 'MyLanguage',
				alias: ['myalias'],
				value: 'myalias',
			}),
		).toEqual('myalias');
	});

	it('should support languages with readonly aliases', () => {
		const customLanguage = {
			name: 'Custom',
			alias: ['custom'] as const,
			value: 'custom',
		};

		expect(findMatchedLanguage([customLanguage], 'CUSTOM')).toBe(customLanguage);
		expect(getLanguageIdentifier(customLanguage)).toEqual('custom');
		expect(createLanguageList([customLanguage])).toEqual([customLanguage]);
	});

	it('should support Cypher from the shared language catalog', () => {
		expect(filterSupportedLanguages(['cypher'])).toEqual([
			{ name: 'Cypher', alias: ['cypher'], value: 'cypher' },
		]);
	});

	it('should create language list sorted as case insensitive', () => {
		expect(createLanguageList(mockSupportedLanguages)).toEqual([
			{ name: 'JavaScript', alias: ['javascript', 'js'], value: 'javascript' },
			{ name: 'JSON', alias: ['json'], value: 'json' },
			{ name: 'Python', alias: ['python', 'py'], value: 'python' },
		]);
	});
});
