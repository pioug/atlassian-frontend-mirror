import { WikiMarkupTransformer } from '../../index';

it('ends the list before later prose and starts a new list after it', () => {
	const doc = new WikiMarkupTransformer().parse('# First\n \t\nBetween\n\n# Second');

	expect(doc.childCount).toBe(3);
	expect(doc.child(0).type.name).toBe('orderedList');
	expect(doc.child(0).textContent).toBe('First');
	expect(doc.child(1).type.name).toBe('paragraph');
	expect(doc.child(1).textContent.trim()).toBe('Between');
	expect(doc.child(2).type.name).toBe('orderedList');
	expect(doc.child(2).textContent).toBe('Second');
});
