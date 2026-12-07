import { WikiMarkupTransformer } from '../../index';

it('lifts a rule out of a quote and keeps both quoted sections', () => {
	const doc = new WikiMarkupTransformer().parse('{quote}\nBefore\n----\nAfter\n{quote}');

	expect(doc.childCount).toBe(3);
	expect(doc.child(0).type.name).toBe('blockquote');
	expect(doc.child(0).textContent).toBe('Before');
	expect(doc.child(1).type.name).toBe('rule');
	expect(doc.child(2).type.name).toBe('blockquote');
	expect(doc.child(2).textContent).toBe('After');
});
