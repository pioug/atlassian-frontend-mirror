import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { text } from '../../../../encoder/nodes/text';

describe('wiki text encoding', () => {
	it.each([
		['[~ada]', String.raw`\[~ada]`],
		['!photo.png!', String.raw`\!photo.png\!`],
		['[^guide.pdf]', String.raw`\[^guide.pdf\]`],
		['a {quote} tag', String.raw`a \{quote} tag`],
		['Hello! [draft]', 'Hello! [draft]'],
	])('escapes markup delimiters in %j', (source, expected) => {
		expect(text(schema.text(source))).toBe(expected);
	});

	it('preserves special characters for the inline code encoder', () => {
		const inline = schema.text('[~ada] !photo.png!', [schema.mark('code')]);

		expect(text(inline)).toBe('{{[~ada] !photo.png!}}');
	});
});
