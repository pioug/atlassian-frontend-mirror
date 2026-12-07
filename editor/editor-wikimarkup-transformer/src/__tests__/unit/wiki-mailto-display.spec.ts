import { WikiMarkupTransformer } from '../../index';

it.each(['mailto:reader@example.com', '[mailto:reader@example.com]'])(
	'uses the email address as the label in %s',
	(wiki) => {
		const text = new WikiMarkupTransformer().parse(wiki).firstChild?.firstChild;

		expect(text?.text).toBe('reader@example.com');
		expect(text?.marks[0]?.attrs.href).toBe('mailto:reader@example.com');
	},
);
