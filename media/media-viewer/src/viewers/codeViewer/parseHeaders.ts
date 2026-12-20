export function parseHeaders(headers: string): {
	[key: string]: string;
} {
	const parsedHeaders: { [key: string]: string } = {};
	if (!headers) {
		return parsedHeaders;
	}
	const headerRegEx = /(.*)\: (.*)/g;
	let m;
	while ((m = headerRegEx.exec(headers))) {
		// @ts-expect-error - TS2538 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		parsedHeaders[m[1]] = m[2];
	}
	return parsedHeaders;
}
