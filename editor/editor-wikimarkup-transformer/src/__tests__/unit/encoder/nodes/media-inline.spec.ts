import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { encode } from '../../../../encoder/index';

describe('wiki attachment encoding', () => {
	it('encodes inline attachments using the conversion mapping', () => {
		const inline = schema.node('mediaInline', { type: 'file', id: 'report-id' });
		const paragraph = schema.node('paragraph', null, [inline]);
		const context = {
			conversion: { mediaConversion: { 'report-id': { transform: 'report.pdf' } } },
		};

		expect(encode(paragraph, context)).toBe('[^report.pdf]');
		expect(encode(paragraph)).toBe('[^report-id]');
	});
});
