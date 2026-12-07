import { WikiMarkupTransformer } from '../../index';

it('does not use a dash inside a link as the end of a strike span', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'-open [guide|https://example.com/team-docs] now-',
	).firstChild;
	const label = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('open guide now');
	expect(label?.text).toBe('guide');
	expect(label?.marks.find((mark) => mark.type.name === 'link')?.attrs.href).toBe(
		'https://example.com/team-docs',
	);
	expect(label?.marks.some((mark) => mark.type.name === 'strike')).toBe(true);
});
