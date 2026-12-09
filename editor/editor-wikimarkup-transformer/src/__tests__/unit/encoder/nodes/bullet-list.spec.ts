import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { bulletList } from '../../../../encoder/nodes/bullet-list';

it('encodes each list item on its own line', () => {
	const items = ['Plan', 'Review'].map((text) =>
		schema.node('listItem', null, [schema.node('paragraph', null, [schema.text(text)])]),
	);

	expect(bulletList(schema.node('bulletList', null, items))).toBe('* Plan\n* Review');
});
