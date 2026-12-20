import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import { Schema } from '@atlaskit/editor-prosemirror/model';

import { getType, ListBuilder } from '../../../../parser/builder/list-builder';

describe('wiki list parsing', () => {
	it('keeps a continuation in the same list item', () => {
		const builder = new ListBuilder(schema, '#');
		const paragraph = (text: string) => schema.node('paragraph', null, [schema.text(text)]);
		builder.add([
			{ style: '#', content: [paragraph('First')] },
			{ style: null, content: [paragraph('Continuation')] },
			{ style: '#', content: [paragraph('Second')] },
		]);
		const [list] = builder.buildPMNode();

		expect(getType('*#')).toBe('orderedList');
		expect(builder.type).toBe('orderedList');
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		expect(list.childCount).toBe(2);
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		expect(list.firstChild?.textContent).toBe('FirstContinuation');
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		expect(list.lastChild?.textContent).toBe('Second');
	});
});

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

it('adds the paragraph required by a legacy schema before a nested list', () => {
	const schema = new Schema({
		nodes: {
			doc: { content: 'block+' },
			paragraph: { group: 'block', content: 'text*' },
			bulletList: { group: 'block', content: 'listItem+' },
			listItem: { content: 'paragraph bulletList*' },
			text: {},
		},
	});
	const builder = new ListBuilder(schema, '*');
	builder.add([{ style: '**', content: [schema.node('paragraph', null, schema.text('Nested'))] }]);

	const wrapper = builder.buildPMNode()[0]?.firstChild;

	expect(wrapper?.firstChild?.type.name).toBe('paragraph');
	expect(wrapper?.firstChild?.childCount).toBe(0);
	expect(wrapper?.lastChild?.type.name).toBe('bulletList');
	expect(wrapper?.lastChild?.textContent).toBe('Nested');
});
