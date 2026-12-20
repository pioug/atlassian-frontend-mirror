import getMediaSingleNodeView from '../nodes/mediaSingle';
import { parseAttrs } from '../utils/attrs';
import type { Token, TokenParser } from './';
import { commonFormatter } from './common-formatter';

export const media: TokenParser = ({ input, position, schema, context }) => {
	const rawContentProcessor = (raw: string, length: number): Token => {
		/**
		 * !image.gif|align=right, vspace=4|ignore-this!
		 * If it splits into more than 2 items, we ignore the rest
		 */
		const [rawContent, rawAttrs = ''] = raw.split('|');

		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		const node = getMediaSingleNodeView(schema, rawContent, parseAttrs(rawAttrs, ','), context);

		return {
			type: 'pmnode',
			nodes: [node],
			length,
		};
	};

	return commonFormatter(input, position, schema, {
		opening: '!',
		closing: '!',
		context,
		rawContentProcessor,
	});
};
