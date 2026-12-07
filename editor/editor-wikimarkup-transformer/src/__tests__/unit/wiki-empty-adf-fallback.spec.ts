import { WikiMarkupTransformer } from '../../index';

it('creates an empty code block for an empty ADF macro between paragraphs', () => {
	const doc = new WikiMarkupTransformer().parse('Before\n{adf}{adf}\nAfter');

	expect(doc.childCount).toBe(3);
	expect(doc.firstChild?.textContent).toBe('Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).childCount).toBe(0);
	expect(doc.lastChild?.textContent).toBe('After');
});
