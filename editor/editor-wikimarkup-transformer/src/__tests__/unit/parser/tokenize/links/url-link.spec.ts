import { WikiMarkupTransformer } from '../../../../../index';

describe('wiki URL and mention resolution', () => {
	const transformer = new WikiMarkupTransformer();

	it('preserves the displayed label for an explicit URL', () => {
		const text = transformer.parse('[Guide|https://example.com/docs]').firstChild?.firstChild;

		expect(text?.text).toBe('Guide');
		expect(text?.marks[0]?.attrs.href).toBe('https://example.com/docs');
	});
});

it.each(['[mailto:reader@example.com]'])('uses the email address as the label in %s', (wiki) => {
	const text = new WikiMarkupTransformer().parse(wiki).firstChild?.firstChild;

	expect(text?.text).toBe('reader@example.com');
	expect(text?.marks[0]?.attrs.href).toBe('mailto:reader@example.com');
});

it('preserves code formatting without adding a link mark to the code span', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'[Use {{Enter}}|https://example.com/shortcuts]',
	).firstChild;

	expect(paragraph?.firstChild?.text).toBe('Use ');
	expect(paragraph?.firstChild?.marks[0]?.attrs.href).toBe('https://example.com/shortcuts');
	expect(paragraph?.lastChild?.text).toBe('Enter');
	expect(paragraph?.lastChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['code']);
});

it('keeps the image and emits a text link when the label has no text', () => {
	const doc = new WikiMarkupTransformer().parse('[!preview.png!|https://example.com/preview]');

	expect(doc.firstChild?.type.name).toBe('mediaSingle');
	expect(doc.firstChild?.firstChild?.attrs.id).toBe('preview.png');
	expect(doc.lastChild?.firstChild?.text).toBe('!preview.png!');
	expect(doc.lastChild?.firstChild?.marks[0]?.attrs.href).toBe('https://example.com/preview');
});
