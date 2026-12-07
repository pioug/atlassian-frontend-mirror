import { WikiMarkupTransformer } from '../../index';

it('ends an unclosed row before the blank line and keeps the following paragraph', () => {
	const doc = new WikiMarkupTransformer().parse('| First | Last\n\nAfter');
	const table = doc.firstChild;

	expect(table?.type.name).toBe('table');
	expect(table?.firstChild?.lastChild?.textContent).toBe('Last');
	expect(doc.lastChild?.type.name).toBe('paragraph');
	expect(doc.lastChild?.textContent).toBe('After');
});
