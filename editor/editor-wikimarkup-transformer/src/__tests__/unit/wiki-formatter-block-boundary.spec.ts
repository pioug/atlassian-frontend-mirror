import { WikiMarkupTransformer } from '../../index';

it('retains the code block between text with unmatched strong delimiters', () => {
	const doc = new WikiMarkupTransformer().parse('*Before {code:java}value{code} after*');

	expect(doc.childCount).toBe(3);
	expect(doc.firstChild?.textContent).toContain('*Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).textContent).toBe('value');
	expect(doc.lastChild?.textContent).toContain('after*');
});
