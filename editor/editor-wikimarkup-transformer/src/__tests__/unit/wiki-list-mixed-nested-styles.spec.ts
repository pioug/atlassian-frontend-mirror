import { WikiMarkupTransformer } from '../../index';

it('keeps different nested list types under the same parent item', () => {
	const item = new WikiMarkupTransformer().parse('* Parent\n*# Numbered\n** Bulleted').firstChild
		?.firstChild;

	expect(item?.childCount).toBe(3);
	expect(item?.child(1).type.name).toBe('orderedList');
	expect(item?.child(1).textContent).toBe('Numbered');
	expect(item?.child(2).type.name).toBe('bulletList');
	expect(item?.child(2).textContent).toBe('Bulleted');
});
