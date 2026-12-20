export function parseAttrs(str?: string, sep: string = '|'): { [key: string]: string } {
	const output: { [key: string]: string } = {};
	if (!str) {
		return output;
	}
	const attributesStr = str.split(sep);
	attributesStr.forEach((attributeStr) => {
		// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
		const [key, ...value] = attributeStr.split('=');
		// take only first value of the same keys
		// @ts-expect-error TS2538 (FUN-1770 migration; preserve existing behavior)
		if (!output[key]) {
			// @ts-expect-error TS2538 (FUN-1770 migration; preserve existing behavior)
			output[key] = value.join('=');
		}
	});

	return output;
}
