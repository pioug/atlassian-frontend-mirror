import { WikiMarkupTransformer } from '../../index';

it('keeps an internal asterisk that is followed by a letter', () => {
	const text = new WikiMarkupTransformer().parse('*alpha*beta*').firstChild?.firstChild;

	expect(text?.text).toBe('alpha*beta');
	expect(text?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});
