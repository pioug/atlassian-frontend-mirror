import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { caption } from '../../../../encoder/nodes/caption';

it('joins formatted and plain inline text in a caption', () => {
	const node = schema.node('caption', null, [
		schema.text('Map', [schema.mark('em')]),
		schema.text(' legend'),
	]);

	expect(caption(node)).toBe('_Map_ legend');
});
