import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import type { Context } from '../../interfaces';

describe('WikiMarkupTransformer document boundaries', () => {
	const transformer = new WikiMarkupTransformer();

	it('removes NUL characters before matching heading syntax', () => {
		const doc = transformer.parse('h\u00002. First\u0000 heading');

		expect(doc.firstChild?.type.name).toBe('heading');
		expect(doc.firstChild?.attrs.level).toBe(2);
		expect(doc.textContent).toBe('First heading');
	});

	it('removes NUL characters while preserving other characters in a document', () => {
		const paragraph = schema.node('paragraph', null, [schema.text('a\u0000b\u0000c')]);

		expect(transformer.encode(paragraph)).toBe('abc');
	});

	it('applies mention conversion case-insensitively at the public boundary', () => {
		const context: Context = { conversion: { mentionConversion: { CaSe: 'account-id' } } };
		const mention = transformer.parse('[~CASE]', context).firstChild?.firstChild;

		expect(mention?.type.name).toBe('mention');
		expect(mention?.attrs.id).toBe('account-id');
	});
});
