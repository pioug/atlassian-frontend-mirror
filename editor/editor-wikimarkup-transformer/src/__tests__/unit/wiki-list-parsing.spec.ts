import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import { getType, ListBuilder } from '../../parser/builder/list-builder';

describe('wiki list parsing', () => {
	it('preserves parent, nested ordered item, and next sibling', () => {
		const list = new WikiMarkupTransformer().parse('* Parent\n*# Child\n* Sibling').firstChild;

		expect(list?.type.name).toBe('bulletList');
		expect(list?.childCount).toBe(2);
		expect(list?.firstChild?.lastChild?.type.name).toBe('orderedList');
		expect(list?.firstChild?.lastChild?.textContent).toBe('Child');
		expect(list?.lastChild?.textContent).toBe('Sibling');
	});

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
		expect(list.childCount).toBe(2);
		expect(list.firstChild?.textContent).toBe('FirstContinuation');
		expect(list.lastChild?.textContent).toBe('Second');
	});
});
