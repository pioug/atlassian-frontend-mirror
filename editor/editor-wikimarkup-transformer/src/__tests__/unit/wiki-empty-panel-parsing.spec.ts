import { WikiMarkupTransformer } from '../../index';

it.each(['{panel}{panel}', '{panel}\n\n{panel}'])(
	'creates an editable paragraph for %s',
	(wiki) => {
		const panel = new WikiMarkupTransformer().parse(wiki).firstChild;

		expect(panel?.type.name).toBe('panel');
		expect(panel?.childCount).toBe(1);
		expect(panel?.firstChild?.type.name).toBe('paragraph');
		expect(panel?.firstChild?.childCount).toBe(0);
	},
);
