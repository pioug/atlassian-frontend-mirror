import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { forceLineBreak } from '../../../../parser/tokenize/force-line-break';

describe('wiki whitespace and line breaks', () => {
	it('recognizes a forced break but preserves a backslash-protected sequence', () => {
		expect(forceLineBreak({ input: String.raw`a\\ b`, position: 1, schema, context: {} })).toEqual({
			type: 'pmnode',
			nodes: [schema.node('hardBreak')],
			length: 2,
		});
		expect(
			forceLineBreak({ input: String.raw`a\\\ b`, position: 2, schema, context: {} }),
		).toStrictEqual({
			type: 'text',
			text: String.raw`\\`,
			length: 2,
		});
	});
});
