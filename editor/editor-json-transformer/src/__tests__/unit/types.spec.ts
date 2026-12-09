import { JSONTransformer } from '../../JSONTransformer-2';
import type { JSONDocNode, JSONNode } from '../../types';

it('accepts typed child nodes inside an ADF document', () => {
	const text = { type: 'text', text: 'Notes' } satisfies JSONNode;
	const document = {
		type: 'doc',
		version: 1,
		content: [{ type: 'paragraph', content: [text] }],
	} satisfies JSONDocNode;

	const transformer = new JSONTransformer();

	expect(transformer.encode(transformer.parse(document))).toEqual(document);
});
