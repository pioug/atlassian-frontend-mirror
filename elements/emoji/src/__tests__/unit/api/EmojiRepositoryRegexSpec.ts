import { tokenizerRegex } from '../../../api/EmojiRepositoryRegex';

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
