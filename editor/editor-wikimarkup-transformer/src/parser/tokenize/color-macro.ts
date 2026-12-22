import type { Schema } from '@atlaskit/editor-prosemirror/model';

import type { Token, TokenParser } from '.';
import { TokenType } from '.';
import type { Context } from '../../interfaces';
import { getEditorColor } from '../color';
import { parseString } from '../text';
import { parseAttrs } from '../utils/attrs';
import { hasAnyOfMarks } from '../utils/text';
import { commonMacro } from './common-macro';

export const colorMacro: TokenParser = ({ input, position, schema, context }) => {
	return commonMacro(input.substring(position), schema, {
		keyword: 'color',
		paired: true,
		context,
		rawContentProcessor,
	});
};

const rawContentProcessor = (
	rawAttrs: string | undefined,
	rawContent: string,
	length: number,
	schema: Schema,
	context: Context,
): Token => {
	// Removed ISSUE_KEY for https://getsupport.atlassian.com/browse/MOVE-1738018
	// Issue keys were not being migrated correctly if they were inside the color macro.
	const ignoreTokenTypes = [
		TokenType.DOUBLE_DASH_SYMBOL,
		TokenType.TRIPLE_DASH_SYMBOL,
		TokenType.QUADRUPLE_DASH_SYMBOL,
		TokenType.TABLE,
	];

	const parsedAttrs = parseAttrs(rawAttrs);
	const content = parseString({
		ignoreTokenTypes,
		schema,
		context,
		input: rawContent,
	});
	const decoratedContent = content.map((n) => {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const mark = schema.marks.textColor.create({
			color: getEditorColor(parsedAttrs) || '#000000',
		});

		// We don't want to mix `code` mark with others
		if (n.type.name === 'text' && !hasAnyOfMarks(n, ['textColor', 'code'])) {
			return n.mark([...n.marks, mark]);
		}
		return n;
	});

	return {
		type: 'pmnode',
		nodes: decoratedContent,
		length,
	};
};
