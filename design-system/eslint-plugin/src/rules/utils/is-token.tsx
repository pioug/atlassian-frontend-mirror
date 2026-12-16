// The entries of each tokens object, and whether all of their values contain --ds-, so that a value without it includes none of them
const entriesByTokens = new WeakMap<
	Record<string, string>,
	{ entries: [string, string][]; prefixed: boolean }
>();

export const isToken: (value: string, tokens: Record<string, string>) => string | undefined = (
	value: string,
	tokens: Record<string, string>,
) => {
	const known = entriesByTokens.get(tokens) ?? {
		entries: Object.entries(tokens),
		prefixed: Object.values(tokens).every((tokenValue) => tokenValue.includes('--ds-')),
	};
	entriesByTokens.set(tokens, known);

	if (known.prefixed && !value.includes('--ds-')) {
		return undefined;
	}

	const tokenValues = known.entries;

	for (let i = 0; i < tokenValues.length; i++) {
		// @ts-expect-error - FUN-1770 TS2488: noUncheckedIndexedAccess diagnostics at this line
		const [tokenKey, tokenValue] = tokenValues[i];
		if (value.includes(tokenValue)) {
			return tokenKey;
		}
	}
};
