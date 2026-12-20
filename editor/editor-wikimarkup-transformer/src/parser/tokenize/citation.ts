import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { EM_DASH } from '../../char';
import { parseString } from '../text';
import { hasAnyOfMarks, getSurroundingSymbols } from '../utils/text';
import { TokenType } from './';
import type { Token, TokenParser } from './';
import { commonFormatter } from './common-formatter';

export const citation: TokenParser = ({ input, position, schema, context }) => {
	/**
	 * The following token types will be ignored in parsing
	 * the content
	 */
	const ignoreTokenTypes = [
		TokenType.DOUBLE_DASH_SYMBOL,
		TokenType.TRIPLE_DASH_SYMBOL,
		TokenType.QUADRUPLE_DASH_SYMBOL,
		TokenType.ISSUE_KEY,
	];
	// Add code mark to each text
	const contentDecorator = (n: PMNode, index: number) => {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const mark = schema.marks.em.create();
		// We don't want to mix `code` mark with others
		if (n.type.name === 'text' && !hasAnyOfMarks(n, ['em', 'code'])) {
			if (index === 0) {
				return schema.text(`${EM_DASH} ${n.text}`, [...n.marks, mark]);
			}
			return n.mark([...n.marks, mark]);
		}
		return n;
	};

	const rawContentProcessor = (raw: string, length: number): Token => {
		const content = parseString({
			ignoreTokenTypes,
			schema,
			context,
			input: raw,
		});
		const decoratedContent = content.map(contentDecorator);

		return {
			type: 'pmnode',
			nodes: decoratedContent,
			length,
		};
	};

	const { openingSymbol, closingSymbol } = getSurroundingSymbols(
		input.substring(position),
		'??',
		'??',
	);

	return commonFormatter(input, position, schema, {
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		opening: openingSymbol,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		closing: closingSymbol,
		context,
		rawContentProcessor,
	});
};
