import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { doc } from '../../../../encoder/nodes/doc';

it('separates document blocks and forwards the attachment mapping', () => {
	const attachment = schema.node('mediaInline', { type: 'file', id: 'diagram' });
	const paragraph = schema.node('paragraph', null, [attachment]);
	const node = schema.node('doc', null, [paragraph, schema.node('rule')]);
	const context = { conversion: { mediaConversion: { diagram: { transform: 'map.png' } } } };

	expect(doc(node, { context })).toBe('[^map.png]\n\n----');
});
