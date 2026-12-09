import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../../encoder/index';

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
});

describe('wiki smart card encoding', () => {
	const url = 'https://example.com/guide';

	it.each([
		['blockCard', 'smart-card'],
		['embedCard', 'smart-embed'],
	])('preserves the display mode for %s', (type, mode) => {
		expect(encode(schema.node(type, { url }))).toBe(`[${url}|${url}|${mode}]`);
	});
});
