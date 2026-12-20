import type { TokenParser } from './';
import { parseNewlineOnly } from './whitespace';

export const hardbreak: TokenParser = ({ input, position, schema }) => {
	// Look for normal hardbreak \r, \n, \r\n
	const length = parseNewlineOnly(input.substring(position));

	if (length === 0) {
		// not a valid hardbreak
		return {
			type: 'text',
			text: input.substr(position, 1),
			length: 1,
		};
	}

	return {
		type: 'pmnode',
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		nodes: [schema.nodes.hardBreak.createChecked()],
		length,
	};
};
