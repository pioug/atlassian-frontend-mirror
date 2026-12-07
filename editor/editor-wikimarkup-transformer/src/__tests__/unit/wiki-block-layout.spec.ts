import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../encoder';

describe('wiki block encoding', () => {
	const paragraph = (value: string) => schema.node('paragraph', null, [schema.text(value)]);

	it('joins headings, paragraphs, and horizontal rules as separate blocks', () => {
		const doc = schema.node('doc', null, [
			schema.node('heading', { level: 3 }, [schema.text('Overview')]),
			paragraph('A note'),
			schema.node('rule'),
		]);

		expect(encode(doc)).toBe('h3. Overview\n\nA note\n\n----');
	});

	it('keeps paragraph separation inside a blockquote', () => {
		const quote = schema.node('blockquote', null, [paragraph('First'), paragraph('Second')]);

		expect(encode(quote)).toBe('{quote}First\n\nSecond{quote}');
	});

	it('encodes an inline hard break without starting a new block', () => {
		const node = schema.node('paragraph', null, [
			schema.text('one'),
			schema.node('hardBreak'),
			schema.text('two'),
		]);

		expect(encode(node)).toBe('one\ntwo');
	});
});
