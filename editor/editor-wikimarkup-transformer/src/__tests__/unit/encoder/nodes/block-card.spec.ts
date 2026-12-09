import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../../../encoder/index';

describe('wiki smart card encoding', () => {
	it('keeps a data-only block card in an ADF macro', () => {
		const data = { title: 'Preview' };
		const block = schema.node('blockCard', { data });

		expect(encode(block)).toBe(
			`{adf:display=block}\n${JSON.stringify({ type: 'blockCard', attrs: { data } })}\n{adf}`,
		);
	});
});
