import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { title } from '../../../../parser/utils/title';

describe('wiki parser node construction', () => {
	it('represents a macro title as a paragraph of strong text', () => {
		expect(title('Details', schema)).toEqual(
			schema.node('paragraph', null, [schema.text('Details', [schema.mark('strong')])]),
		);
	});
});
