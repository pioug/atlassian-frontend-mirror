import { WikiMarkupTransformer } from '../../index';

it('keeps the image and emits a text link when the label has no text', () => {
	const doc = new WikiMarkupTransformer().parse('[!preview.png!|https://example.com/preview]');

	expect(doc.firstChild?.type.name).toBe('mediaSingle');
	expect(doc.firstChild?.firstChild?.attrs.id).toBe('preview.png');
	expect(doc.lastChild?.firstChild?.text).toBe('!preview.png!');
	expect(doc.lastChild?.firstChild?.marks[0]?.attrs.href).toBe('https://example.com/preview');
});
