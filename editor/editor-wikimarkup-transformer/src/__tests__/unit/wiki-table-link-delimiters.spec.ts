import { WikiMarkupTransformer } from '../../index';

it('keeps a labeled link in a single cell', () => {
	const row = new WikiMarkupTransformer().parse('|[Guide|https://example.com/docs]|Next|')
		.firstChild?.firstChild;
	const text = row?.firstChild?.firstChild?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(text?.text).toBe('Guide');
	expect(text?.marks[0]?.attrs.href).toBe('https://example.com/docs');
	expect(row?.lastChild?.textContent).toBe('Next');
});
