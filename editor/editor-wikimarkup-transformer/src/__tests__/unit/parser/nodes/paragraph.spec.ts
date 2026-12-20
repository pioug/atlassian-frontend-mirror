import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';
import {
	createEmptyParagraphNode,
	createParagraphNodeFromInlineNodes,
} from '../../../../parser/nodes/paragraph';

describe('wiki parser node construction', () => {
	it('normalizes an empty abstract tree into an editable document', () => {
		const doc = new WikiMarkupTransformer(schema).parse('');

		expect(doc.childCount).toBe(1);
		expect(doc.firstChild).toEqual(createEmptyParagraphNode(schema));
	});

	it('retains a break next to text but discards break-only groups', () => {
		const hardBreak = schema.node('hardBreak');

		expect(createParagraphNodeFromInlineNodes([hardBreak], schema)).toStrictEqual([]);
		expect(
			// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
			createParagraphNodeFromInlineNodes([schema.text('text'), hardBreak], schema)[0].lastChild,
		).toEqual(hardBreak);
	});
});
