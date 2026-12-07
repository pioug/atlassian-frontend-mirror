import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { ListBuilder } from '../../parser/builder/list-builder';

it('creates list segments on both sides of a block that cannot be a list child', () => {
	const builder = new ListBuilder(schema, '#');
	const p = (text: string) => schema.node('paragraph', null, schema.text(text));
	const panel = schema.node('panel', { panelType: 'info' }, p('Details'));
	builder.add([
		{ style: '#', content: [p('First'), panel] },
		{ style: '#', content: [p('Second')] },
	]);

	const nodes = builder.buildPMNode();

	expect(nodes.map((node) => node.type.name)).toStrictEqual([
		'orderedList',
		'panel',
		'orderedList',
	]);
	expect(nodes.map((node) => node.textContent)).toStrictEqual(['First', 'Details', 'Second']);
});
