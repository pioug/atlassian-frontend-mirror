import { slugifyPrompt, MAX_SHORTNAME_LENGTH } from '../../../util/ai-emoji';

describe('slugifyPrompt', () => {
	it('slugifies a simple phrase and strips a leading article', () => {
		expect(slugifyPrompt('a cat wearing a hard hat')).toBe('cat_wearing_a_hard_hat');
	});

	it('strips "the" and "an" leading articles', () => {
		expect(slugifyPrompt('the happy dog')).toBe('happy_dog');
		expect(slugifyPrompt('an orange fox')).toBe('orange_fox');
	});

	it('does not strip a non-leading article', () => {
		expect(slugifyPrompt('cat in a hat')).toBe('cat_in_a_hat');
	});

	it('does not strip an article when it is the only word', () => {
		expect(slugifyPrompt('the')).toBe('the');
	});

	it('lowercases and removes special characters', () => {
		expect(slugifyPrompt('Happy Cat!!! @home')).toBe('happy_cat_home');
	});

	it('collapses repeated separators and trims underscores', () => {
		expect(slugifyPrompt('  rocket   ship  ')).toBe('rocket_ship');
	});

	it('truncates to the maximum length', () => {
		const longPrompt = 'word '.repeat(40);
		const result = slugifyPrompt(longPrompt);
		expect(result.length).toBeLessThanOrEqual(MAX_SHORTNAME_LENGTH);
	});

	it('returns an empty string for empty input', () => {
		expect(slugifyPrompt('')).toBe('');
		expect(slugifyPrompt('   ')).toBe('');
	});

	it('returns an empty string for a missing prompt', () => {
		expect(slugifyPrompt(undefined as unknown as string)).toBe('');
		expect(slugifyPrompt(null as unknown as string)).toBe('');
	});

	it('strips a leading article regardless of case', () => {
		expect(slugifyPrompt('The Happy Dog')).toBe('happy_dog');
		expect(slugifyPrompt('AN orange fox')).toBe('orange_fox');
		expect(slugifyPrompt('A cat')).toBe('cat');
	});

	it('strips a leading article that follows leading whitespace', () => {
		expect(slugifyPrompt('   a cat')).toBe('cat');
	});

	it('strips only a single leading article', () => {
		expect(slugifyPrompt('a the cat')).toBe('the_cat');
	});

	it('does not strip a leading word that merely starts with an article', () => {
		expect(slugifyPrompt('another cat')).toBe('another_cat');
		expect(slugifyPrompt('theatre mask')).toBe('theatre_mask');
		expect(slugifyPrompt('ant hill')).toBe('ant_hill');
	});

	it('does not strip a leading article that is attached to punctuation', () => {
		expect(slugifyPrompt('a, cat')).toBe('a_cat');
	});

	it('keeps digits', () => {
		expect(slugifyPrompt('Top 10 cats of 2024')).toBe('top_10_cats_of_2024');
	});

	it('treats tabs and newlines as word separators', () => {
		expect(slugifyPrompt('big\tred\nball')).toBe('big_red_ball');
	});

	it('removes punctuation inside a word without splitting it', () => {
		expect(slugifyPrompt("hard-hat cat's")).toBe('hardhat_cats');
	});

	it('removes non-ASCII characters', () => {
		expect(slugifyPrompt('café ☕ time')).toBe('caf_time');
	});

	it('collapses and trims underscores that were typed in the prompt', () => {
		expect(slugifyPrompt('__rocket___ship__')).toBe('rocket_ship');
	});

	it('returns an empty string when nothing slug-safe remains', () => {
		expect(slugifyPrompt('!!! ??? ...')).toBe('');
		expect(slugifyPrompt('🎉🎉')).toBe('');
		expect(slugifyPrompt('a !!!')).toBe('');
	});

	it('leaves an already valid shortname unchanged', () => {
		expect(slugifyPrompt('party_parrot_2')).toBe('party_parrot_2');
	});

	it('does not truncate a slug that is exactly the maximum length', () => {
		const prompt = 'x'.repeat(MAX_SHORTNAME_LENGTH);

		expect(slugifyPrompt(prompt)).toBe(prompt);
	});

	it('keeps only the first characters of a slug that is over the maximum length', () => {
		const prompt = 'x'.repeat(MAX_SHORTNAME_LENGTH) + 'yyy';

		expect(slugifyPrompt(prompt)).toBe('x'.repeat(MAX_SHORTNAME_LENGTH));
	});

	it('applies the maximum length to the slug rather than to the raw prompt', () => {
		const prompt = `the !!!!! ${'x'.repeat(MAX_SHORTNAME_LENGTH)}`;

		expect(slugifyPrompt(prompt)).toBe('x'.repeat(MAX_SHORTNAME_LENGTH));
	});
});
