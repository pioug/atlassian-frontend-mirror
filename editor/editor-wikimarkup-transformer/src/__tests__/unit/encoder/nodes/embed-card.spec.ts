import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../../../encoder/index';

describe('wiki smart card encoding', () => {
	it('retains layout and width when an embed has an empty URL', () => {
		const attrs = { url: '', layout: 'center', width: 72 };
		const block = schema.node('embedCard', attrs);

		expect(encode(block)).toBe(
			`{adf:display=block}\n${JSON.stringify({ type: 'embedCard', attrs })}\n{adf}`,
		);
	});
});
