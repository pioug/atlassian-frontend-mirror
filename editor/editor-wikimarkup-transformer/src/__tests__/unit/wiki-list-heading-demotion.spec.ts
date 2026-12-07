import { WikiMarkupTransformer } from '../../index';

it('makes a heading within the item a strong paragraph', () => {
	const list = new WikiMarkupTransformer().parse('* h3. Section\n* Next').firstChild;
	const paragraph = list?.firstChild?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(paragraph?.firstChild?.text).toBe('SECTION');
	expect(paragraph?.firstChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
	expect(list?.lastChild?.textContent).toBe('Next');
});
