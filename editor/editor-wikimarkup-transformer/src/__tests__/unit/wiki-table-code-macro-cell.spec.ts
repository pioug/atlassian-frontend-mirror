import { WikiMarkupTransformer } from '../../index';

it('keeps the pipe in the code block and leaves a second table cell', () => {
	const row = new WikiMarkupTransformer().parse('|{code:java}a | b{code}|Next|').firstChild
		?.firstChild;

	expect(row?.childCount).toBe(2);
	expect(row?.firstChild?.firstChild?.type.name).toBe('codeBlock');
	expect(row?.firstChild?.firstChild?.textContent).toBe('a | b');
	expect(row?.lastChild?.textContent).toBe('Next');
});
