import { WikiMarkupTransformer } from '../../index';

it('keeps a continued line in the same cell before parsing the second cell', () => {
	const row = new WikiMarkupTransformer().parse('|First\ncontinued|Second|').firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(row?.firstChild?.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ text: 'First' }, { type: 'hardBreak' }, { text: 'continued' }],
	});
	expect(row?.lastChild?.textContent).toBe('Second');
});
