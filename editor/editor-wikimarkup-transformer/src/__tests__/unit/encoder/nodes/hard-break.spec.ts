import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../../../encoder/index';

describe('wiki block encoding', () => {
	it('encodes an inline hard break without starting a new block', () => {
		const node = schema.node('paragraph', null, [
			schema.text('one'),
			schema.node('hardBreak'),
			schema.text('two'),
		]);

		expect(encode(node)).toBe('one\ntwo');
	});
});
