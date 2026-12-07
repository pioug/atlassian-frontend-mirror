import { WikiMarkupTransformer } from '../../index';

it('uses the quote paragraphs as the list item content', () => {
	const list = new WikiMarkupTransformer().parse('* {quote}*Quoted*{quote}\n* Next').firstChild;
	const paragraph = list?.firstChild?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(paragraph?.firstChild?.text).toBe('Quoted');
	expect(paragraph?.firstChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
	expect(list?.lastChild?.textContent).toBe('Next');
});
