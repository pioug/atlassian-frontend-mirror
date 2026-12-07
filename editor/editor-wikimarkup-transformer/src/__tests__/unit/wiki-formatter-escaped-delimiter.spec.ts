import { WikiMarkupTransformer } from '../../index';

it('keeps a literal asterisk inside a strong span', () => {
	const text = new WikiMarkupTransformer().parse(String.raw`*1 \* 2*`).firstChild?.firstChild;

	expect(text?.text).toBe('1 * 2');
	expect(text?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});
