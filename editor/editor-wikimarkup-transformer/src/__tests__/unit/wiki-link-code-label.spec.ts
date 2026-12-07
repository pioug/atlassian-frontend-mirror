import { WikiMarkupTransformer } from '../../index';

it('preserves code formatting without adding a link mark to the code span', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'[Use {{Enter}}|https://example.com/shortcuts]',
	).firstChild;

	expect(paragraph?.firstChild?.text).toBe('Use ');
	expect(paragraph?.firstChild?.marks[0]?.attrs.href).toBe('https://example.com/shortcuts');
	expect(paragraph?.lastChild?.text).toBe('Enter');
	expect(paragraph?.lastChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['code']);
});
