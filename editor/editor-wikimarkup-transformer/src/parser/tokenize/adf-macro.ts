import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import type { Token, TokenParser } from '.';
import type { Context } from '../../interfaces';
import { commonMacro } from './common-macro';

export const adfMacro: TokenParser = ({ input, position, schema, context }) => {
	return commonMacro(input.substring(position), schema, {
		keyword: 'adf',
		paired: true,
		context,
		rawContentProcessor,
	});
};

const rawContentProcessor = (
	_rawAttrs: string | undefined,
	rawContent: string,
	length: number,
	schema: Schema,
	_context: Context,
): Token => {
	try {
		const json = JSON.parse(rawContent);
		const node = schema.nodeFromJSON(json);

		return {
			type: 'pmnode',
			nodes: [node],
			length,
		};
	} catch (_e) {
		const textContent = `Invalid ADF Macro: ${rawContent}`;
		const textNode = rawContent.length ? schema.text(textContent) : undefined;

		const { codeBlock } = schema.nodes;
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const node: PMNode = codeBlock.create({ language: undefined }, textNode);

		return {
			type: 'pmnode',
			nodes: [node],
			length,
		};
	}
};
