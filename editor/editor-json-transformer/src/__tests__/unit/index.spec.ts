import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { nodeToJSON } from '../../index';

describe('JSON transformer exports', () => {
	it('serializes a single text node through the package export', () => {
		expect(nodeToJSON(defaultSchema.text('Text'))).toStrictEqual({ type: 'text', text: 'Text' });
	});
});
