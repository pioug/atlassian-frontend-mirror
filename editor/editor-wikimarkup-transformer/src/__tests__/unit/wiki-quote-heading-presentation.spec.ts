import { WikiMarkupTransformer } from '../../index';

it.each([
	[1, 'HEADING', ['strong']],
	[2, 'Heading', ['em', 'strong']],
	[3, 'Heading', ['strong']],
	[4, 'Heading', ['strong', 'textColor']],
	[5, 'Heading', ['em', 'textColor']],
	[6, 'Heading', ['textColor']],
])('renders h%i as a styled paragraph inside a quote', (level, expectedText, expectedMarks) => {
	const doc = new WikiMarkupTransformer().parse(`{quote}\nh${level}. Heading\n{quote}`);
	const paragraph = doc.firstChild?.firstChild;
	const text = paragraph?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(text?.text).toBe(expectedText);
	expect(text?.marks.map((mark) => mark.type.name).sort()).toStrictEqual(expectedMarks);
});
