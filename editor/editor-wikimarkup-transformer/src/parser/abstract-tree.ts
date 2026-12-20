import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

import type { Context } from '../interfaces';
import { parseString } from './text';
import { normalizePMNodes } from './utils/normalize';

export default class AbstractTree {
	private schema: Schema;
	private wikiMarkup: string;

	constructor(schema: Schema, wikiMarkup: string) {
		this.schema = schema;
		this.wikiMarkup = wikiMarkup;
	}

	/**
	 * Convert reduced macros tree into prosemirror model tree
	 */
	getProseMirrorModel(context: Context): PMNode {
		const content = parseString({
			context,
			ignoreTokenTypes: [],
			input: this.wikiMarkup,
			schema: this.schema,
		});

		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		return this.schema.nodes.doc.createChecked({}, normalizePMNodes(content, this.schema, 'doc'));
	}
}
