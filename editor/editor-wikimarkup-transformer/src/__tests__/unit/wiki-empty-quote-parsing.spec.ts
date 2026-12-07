import { WikiMarkupTransformer } from '../../index';

it('creates an empty paragraph inside a quote and keeps subsequent prose outside it', () => {
	const doc = new WikiMarkupTransformer().parse('{quote}{quote}\nAfter');

	expect(doc.firstChild?.type.name).toBe('blockquote');
	expect(doc.firstChild?.firstChild?.type.name).toBe('paragraph');
	expect(doc.firstChild?.firstChild?.childCount).toBe(0);
	expect(doc.lastChild?.textContent).toBe('After');
});
