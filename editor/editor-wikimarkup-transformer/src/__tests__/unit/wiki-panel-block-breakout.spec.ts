import { WikiMarkupTransformer } from '../../index';

it('splits a panel around a code block and preserves both panel sections', () => {
	const wiki = '{panel:bgColor=#ffebe6}\nBefore\n{code:java}value{code}\nAfter\n{panel}';
	const doc = new WikiMarkupTransformer().parse(wiki);

	expect(doc.childCount).toBe(3);
	expect(doc.child(0).attrs.panelType).toBe('error');
	expect(doc.child(0).textContent).toBe('Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).textContent).toBe('value');
	expect(doc.child(2).attrs.panelType).toBe('error');
	expect(doc.child(2).textContent).toBe('After');
});
