import type { Token, TokenParser } from './';
import { rawContentProcessor } from './quote-macro';

// bq. foobarbaz
const BLOCKQUOTE_REGEXP = /^bq\.(.*)/u;

export const blockquote: TokenParser = ({ input, position, schema, context }) => {
	const match = input.substring(position).match(BLOCKQUOTE_REGEXP);

	if (!match) {
		return fallback(input, position);
	}

	const [, rawContent] = match;
	// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
	return rawContentProcessor('', rawContent, match[0].length, schema, context);
};

function fallback(input: string, position: number): Token {
	return {
		type: 'text',
		text: input.substr(position, 1),
		length: 1,
	};
}
