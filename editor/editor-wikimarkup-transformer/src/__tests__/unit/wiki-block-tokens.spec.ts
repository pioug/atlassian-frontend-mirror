import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import getRuleNodeView from '../../parser/nodes/rule';
import { heading } from '../../parser/tokenize/heading';
import { ruler } from '../../parser/tokenize/ruler';

describe('wiki heading, quote, and rule tokens', () => {
	const parse = (input: string) => new WikiMarkupTransformer().parse(input);

	it('recognizes a heading and leaves an unsupported heading level literal', () => {
		const doc = parse('h3. Notes');

		expect(doc.firstChild?.attrs.level).toBe(3);
		expect(doc.firstChild?.textContent).toBe('Notes');
		expect(heading({ input: 'h7. Notes', position: 0, schema, context: {} })).toStrictEqual({
			type: 'text',
			text: 'h',
			length: 1,
		});
	});

	it('parses the one-line blockquote alias', () => {
		const doc = parse('bq. A quote');

		expect(doc.firstChild?.type.name).toBe('blockquote');
		expect(doc.firstChild?.textContent.trim()).toBe('A quote');
	});

	it('recognizes a standalone ruler and preserves its text in a macro container', () => {
		expect(ruler({ input: '----', position: 0, schema, context: {} })).toEqual({
			type: 'pmnode',
			nodes: [schema.node('rule')],
			length: 4,
		});
		expect(getRuleNodeView(schema, schema.nodes.panel).textContent).toBe('---');
		expect(getRuleNodeView(schema, null).type.name).toBe('rule');
	});
});
