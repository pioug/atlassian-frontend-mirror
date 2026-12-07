import { WikiMarkupTransformer } from '../../index';

it('retains an unmatched bracket in a strong span', () => {
	const node = new WikiMarkupTransformer().parse('*Look [here*').firstChild?.firstChild;

	expect(node?.text).toBe('Look [here');
	expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});
