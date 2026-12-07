import { WikiMarkupTransformer } from '../../index';

it('keeps a quoted heading’s code span free from additional heading marks', () => {
	const paragraph = new WikiMarkupTransformer().parse('{quote}\nh5. {{Command}}\n{quote}')
		.firstChild?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(paragraph?.firstChild?.text).toBe('Command');
	expect(paragraph?.firstChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['code']);
});
