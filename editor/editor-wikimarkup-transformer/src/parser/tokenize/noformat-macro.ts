import type { Schema, Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import type { Token, TokenParser } from '.';
import type { Context } from '../../interfaces';
import { parseAttrs } from '../utils/attrs';
import { title } from '../utils/title';
import { commonMacro } from './common-macro';

export const noformatMacro: TokenParser = ({ input, position, schema, context }) => {
	return commonMacro(input.substring(position), schema, {
		keyword: 'noformat',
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
	_context: Context,
): Token => {
	const output: PMNode[] = [];
	const { codeBlock } = schema.nodes;

	const parsedAttrs = parseAttrs(rawAttrs);
	const trimedContent = rawContent.replace(/^\s+|\s+$/gu, '');
	const textNode = trimedContent.length ? schema.text(trimedContent) : undefined;

	if (parsedAttrs.title) {
		output.push(title(parsedAttrs.title, schema));
	}

	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	output.push(codeBlock.createChecked({}, textNode));

	return {
		type: 'pmnode',
		nodes: output,
		length,
	};
};
