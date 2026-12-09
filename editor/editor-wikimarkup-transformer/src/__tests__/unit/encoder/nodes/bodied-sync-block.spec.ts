import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../../../encoder/index';

describe('wiki container encoding', () => {
	const paragraph = (value: string) => schema.node('paragraph', null, [schema.text(value)]);

	it('keeps child blocks in order when serializing a bodied sync block', () => {
		const node = schema.node('bodiedSyncBlock', null, [paragraph('First'), paragraph('Second')]);

		expect(encode(node)).toBe('First\nSecond');
	});
});
