import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';
import { strong } from '../../../../parser/tokenize/strong';

it('applies strong while preserving an inline code span', () => {
	const input = '*Start {{raw}}*';
	const token = strong({ input, position: 0, schema, context: {} });
	const expected = [
		schema.text('Start ', [schema.mark('strong')]),
		schema.text('raw', [schema.mark('code')]),
	];

	expect(token).toEqual({ type: 'pmnode', length: input.length, nodes: expected });
	expect(new WikiMarkupTransformer(schema).parse(input).firstChild).toEqual(
		schema.node('paragraph', null, expected),
	);
});
