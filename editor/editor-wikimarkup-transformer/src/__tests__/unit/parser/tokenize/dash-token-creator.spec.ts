import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { createDashTokenParser } from '../../../../parser/tokenize/dash-token-creator';

it('uses the supplied replacement while preserving the input length', () => {
	const replacement = { type: 'text' as const, text: 'dash', length: 2 };
	const fallback = { type: 'text' as const, text: '--', length: 2 };
	const parse = createDashTokenParser(replacement, fallback);

	expect(parse({ input: ' \t--\n', position: 2, schema, context: {} })).toEqual(replacement);
	expect(parse({ input: '--word', position: 0, schema, context: {} })).toEqual(fallback);
});
