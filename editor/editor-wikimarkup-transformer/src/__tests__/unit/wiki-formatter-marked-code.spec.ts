import { WikiMarkupTransformer } from '../../index';

it('keeps an inline code span inside an emphasized sentence', () => {
	const paragraph = new WikiMarkupTransformer().parse('_Press {{Enter}} now_').firstChild;
	const code = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('Press Enter now');
	expect(code?.text).toBe('Enter');
	expect(code?.marks.some((mark) => mark.type.name === 'code')).toBe(true);
	expect(paragraph?.lastChild?.marks.some((mark) => mark.type.name === 'em')).toBe(true);
});
