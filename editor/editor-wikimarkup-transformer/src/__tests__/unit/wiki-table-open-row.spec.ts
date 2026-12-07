import { WikiMarkupTransformer } from '../../index';

it('keeps the final cell when the trailing pipe is absent at end of input', () => {
	const row = new WikiMarkupTransformer().parse('| first | second | third').firstChild?.firstChild;

	expect(row?.type.name).toBe('tableRow');
	expect(row?.childCount).toBe(3);
	expect(row?.lastChild?.textContent).toBe('third');
});
