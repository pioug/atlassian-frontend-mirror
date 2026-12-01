import { normalizeLanguage } from '../../../src/internal/utils/get-normalized-language';
import { type SupportedLanguages } from '../../constants';

describe('normalizeLanguage', () => {
	it('should work with base case', () => {
		expect(normalizeLanguage('js')).toEqual('javascript');
	});

	it.each(['cypher', 'Cypher'] as const)('should normalize %s', (language) => {
		expect(normalizeLanguage(language)).toEqual('cypher');
	});

	it.each(['json', 'graphql'] as const)('should preserve %s', (language) => {
		expect(normalizeLanguage(language)).toEqual(language);
	});

	it('should fall back to text for unsupported languages', () => {
		expect(normalizeLanguage('unsupported-language' as SupportedLanguages)).toEqual('text');
	});

	[undefined, null, '', false].forEach((input) => {
		it(`should fallback with falsey input (${input})`, () => {
			expect(normalizeLanguage(input as any)).toEqual('');
		});
	});

	[{}, [], class {}].forEach((input) => {
		it(`should not throw with bad input (${input})`, () => {
			expect(normalizeLanguage(input as any)).toBeDefined();
		});
	});
});
