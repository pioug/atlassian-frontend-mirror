/**
 * Shared check for regular expressions that gained the `u` flag: each pattern is run with and
 * without the flag on ASCII, emoji / astral and edge-case input and has to behave the same.
 *
 * Where a pattern had a literal `{`, `}` or `]`, or an escape the `u` flag rejects, its source was
 * also re-escaped; legacy mode reads both spellings the same way, so dropping the flag from the
 * new pattern gives the old one.
 */
export interface UnicodeFlagPattern {
	/** Shortest ASCII input the pattern matches, or null when none is listed. */
	matching: string | null;
	regex: RegExp;
	samples: string[];
	/**
	 * Set for patterns the source only calls `test()` on, where the matched text may differ (one
	 * surrogate against a whole astral character) but the answer may not.
	 */
	testOnly?: boolean;
}

const EDGE_CASES: string[] = [
	'',
	' ',
	'\n',
	'plain ascii text',
	'😀',
	'😀 leading emoji',
	'trailing emoji 😀',
	'𝒜𝒷𝒸',
	'👍🏽',
	'e\u0301',
	'中文',
	// lone surrogates
	'\uD83D',
	'\uDE00',
	'a\uD83Db',
	// characters that only case-fold to ASCII under the u flag (Kelvin sign, long s)
	'\u212A',
	'\u017F',
	// line separator, no-break space, byte order mark
	'\u2028',
	'\u00A0',
	'\uFEFF',
];

// Each sample on its own, then with astral characters after, before and inside it.
const withAstral = (sample: string): string[] => [
	sample,
	sample + '😀',
	'😀' + sample,
	sample.slice(0, 1) + '𝒜' + sample.slice(1),
];

const withoutUnicodeFlag = (regex: RegExp): RegExp =>
	new RegExp(regex.source, regex.flags.replace('u', ''));

const run = (regex: RegExp, input: string, testOnly?: boolean) => {
	regex.lastIndex = 0;
	if (testOnly) {
		return { matched: regex.test(input) };
	}
	const match = regex.exec(input);
	regex.lastIndex = 0;
	return {
		index: match ? match.index : -1,
		match: match ? Array.from(match) : null,
		replaced: input.replace(regex, '<$&>'),
		parts: input.split(regex),
	};
};

/**
 * Registers one `describe` block per pattern.
 */
export function describeUnicodeFlagParity(title: string, patterns: UnicodeFlagPattern[]): void {
	describe(title, () => {
		describe.each(patterns)('$regex', ({ regex, matching, samples, testOnly }) => {
			it.each([...samples.flatMap(withAstral), ...EDGE_CASES])(
				'treats %j the same with and without the u flag',
				(input) => {
					expect(run(regex, input, testOnly)).toEqual(
						run(withoutUnicodeFlag(regex), input, testOnly),
					);
				},
			);

			if (matching !== null) {
				it('still matches its ASCII sample', () => {
					expect(regex.test(matching)).toBe(true);
				});
			}
		});
	});
}
