import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { parseString } from '../text';
import { hasAnyOfMarks, getSurroundingSymbols } from '../utils/text';
import { TokenType } from './';
import type { Token, TokenParser } from './';
import { commonFormatter } from './common-formatter';

export const strong: TokenParser = ({ input, position, schema, context }) => {
	/**
	 * The following token types will be ignored in parsing
	 * the content of a strong mark
	 */
	const ignoreTokenTypes = [
		TokenType.DOUBLE_DASH_SYMBOL,
		TokenType.TRIPLE_DASH_SYMBOL,
		TokenType.QUADRUPLE_DASH_SYMBOL,
		TokenType.ISSUE_KEY,
		TokenType.TABLE,
	];
	// Adding strong mark to all text
	const contentDecorator = (pmNode: PMNode) => {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const mark = schema.marks.strong.create();
		// We don't want to mix `code` mark with others
		if (pmNode.type.name === 'text' && !hasAnyOfMarks(pmNode, ['strong', 'code'])) {
			return pmNode.mark([...pmNode.marks, mark]);
		}

		return pmNode;
	};

	const rawContentProcessor = (raw: string, length: number): Token => {
		const content = parseString({
			schema,
			context,
			ignoreTokenTypes: ignoreTokenTypes,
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
		'*',
		'*',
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
