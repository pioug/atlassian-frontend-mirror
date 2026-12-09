import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';
import { deleted } from '../../../../parser/tokenize/deleted';

it('applies strike while preserving an inline code span', () => {
	const input = '-Start {{raw}}-';
	const token = deleted({ input, position: 0, schema, context: {} });
	const expected = [
		schema.text('Start ', [schema.mark('strike')]),
		schema.text('raw', [schema.mark('code')]),
	];

	expect(token).toEqual({ type: 'pmnode', length: input.length, nodes: expected });
	expect(new WikiMarkupTransformer(schema).parse(input).firstChild).toEqual(
		schema.node('paragraph', null, expected),
	);
});
