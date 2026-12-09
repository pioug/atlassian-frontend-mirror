import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { ruler } from '../../../../parser/tokenize/ruler';

describe('wiki heading, quote, and rule tokens', () => {
	it('recognizes a standalone ruler', () => {
		expect(ruler({ input: '----', position: 0, schema, context: {} })).toEqual({
			type: 'pmnode',
			nodes: [schema.node('rule')],
			length: 4,
		});
	});
});
