import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';
import { emphasis } from '../../../../parser/tokenize/emphasis';

it('applies em while preserving an inline code span', () => {
	const input = '_Start {{raw}}_';
	const token = emphasis({ input, position: 0, schema, context: {} });
	const expected = [
		schema.text('Start ', [schema.mark('em')]),
		schema.text('raw', [schema.mark('code')]),
	];

	expect(token).toEqual({ type: 'pmnode', length: input.length, nodes: expected });
	expect(new WikiMarkupTransformer(schema).parse(input).firstChild).toEqual(
		schema.node('paragraph', null, expected),
	);
});
