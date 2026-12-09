import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { orderedList } from '../../../../encoder/nodes/ordered-list';

it('encodes each list item on its own line', () => {
	const items = ['Plan', 'Review'].map((text) =>
		schema.node('listItem', null, [schema.node('paragraph', null, [schema.text(text)])]),
	);

	expect(orderedList(schema.node('orderedList', null, items))).toBe('# Plan\n# Review');
});
