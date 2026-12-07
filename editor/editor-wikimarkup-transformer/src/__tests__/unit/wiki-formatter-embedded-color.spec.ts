import { WikiMarkupTransformer } from '../../index';

it('keeps a color macro inside emphasis and applies both marks to its text', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'_Read {color:red}this{color} now_',
	).firstChild;
	const colored = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('Read this now');
	expect(colored?.text).toBe('this');
	expect(colored?.marks.map((mark) => mark.type.name).sort()).toStrictEqual(['em', 'textColor']);
});
