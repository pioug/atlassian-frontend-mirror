import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import type { Token, TokenParser } from '.';
import type { Context } from '../../interfaces';
import { parseString } from '../text';
import { parseAttrs } from '../utils/attrs';
import { normalizePMNodes } from '../utils/normalize';
import { getPanelType } from '../utils/panel-type';
import { title } from '../utils/title';
import { commonMacro } from './common-macro';

const allowedNodeType = ['paragraph', 'heading', 'orderedList', 'bulletList'];

export const panelMacro: TokenParser = ({ input, position, schema, context }) => {
	return commonMacro(input.substring(position), schema, {
		keyword: 'panel',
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
	const output: PMNode[] = [];
	const parsedAttrs = parseAttrs(rawAttrs);
	const nodeAttrs = {
		...parsedAttrs,
		panelType: getPanelType(parsedAttrs),
	};

	const parsedContent = parseString({
		schema,
		context,
		ignoreTokenTypes: [],
		input: rawContent,
	});

	const normalizedContent = normalizePMNodes(parsedContent, schema);
	let contentBuffer: PMNode[] = parsedAttrs.title ? [title(parsedAttrs.title, schema)] : [];

	for (const n of normalizedContent) {
		if (allowedNodeType.indexOf(n.type.name) !== -1) {
			contentBuffer.push(n);
		} else {
			// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
			const panelNode = schema.nodes.panel.createChecked(
				nodeAttrs,
				// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
				contentBuffer.length ? contentBuffer : schema.nodes.paragraph.createChecked(),
			);
			contentBuffer = [];
			output.push(panelNode);
			output.push(n);
		}
	}

	if (contentBuffer.length > 0) {
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		const panelNode = schema.nodes.panel.createChecked(nodeAttrs, contentBuffer);
		output.push(panelNode);
	}

	return {
		type: 'pmnode',
		nodes: output.length ? output : [emptyPanel(schema)],
		length,
	};
};

function emptyPanel(schema: Schema) {
	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	const p = schema.nodes.paragraph.createChecked();
	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	return schema.nodes.panel.createChecked({}, p);
}
