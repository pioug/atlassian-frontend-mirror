import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { createTextNode } from '../../../../parser/nodes/text';

describe('wiki parser node construction', () => {
	it('creates marked text and skips empty input', () => {
		const strong = schema.mark('strong');

		expect(createTextNode('', schema)).toStrictEqual([]);
		expect(createTextNode('Title', schema, [strong])).toEqual([schema.text('Title', [strong])]);
	});
});
