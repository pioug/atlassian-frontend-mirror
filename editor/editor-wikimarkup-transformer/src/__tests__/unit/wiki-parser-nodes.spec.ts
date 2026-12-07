import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import {
	createEmptyParagraphNode,
	createParagraphNodeFromInlineNodes,
} from '../../parser/nodes/paragraph';
import { createTextNode } from '../../parser/nodes/text';
import { title } from '../../parser/utils/title';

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
			createParagraphNodeFromInlineNodes([schema.text('text'), hardBreak], schema)[0].lastChild,
		).toEqual(hardBreak);
	});

	it('creates marked text and skips empty input', () => {
		const strong = schema.mark('strong');

		expect(createTextNode('', schema)).toStrictEqual([]);
		expect(createTextNode('Title', schema, [strong])).toEqual([schema.text('Title', [strong])]);
	});

	it('represents a macro title as a paragraph of strong text', () => {
		expect(title('Details', schema)).toEqual(
			schema.node('paragraph', null, [schema.text('Details', [schema.mark('strong')])]),
		);
	});
});
