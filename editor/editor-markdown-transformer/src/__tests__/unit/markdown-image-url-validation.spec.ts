import MarkdownIt from 'markdown-it';

import { markdownItMedia } from '../../media';

it('does not include the destination when the tokenizer rejects an image URL', () => {
	const tokenizer = MarkdownIt('zero').use(markdownItMedia);
	tokenizer.validateLink = (url) => url.endsWith('.png');

	const allowed = tokenizer
		.parse('![diagram](diagram.png)', {})
		.find(({ type }) => type === 'media');
	const rejected = tokenizer.parse('![draft](draft.txt)', {}).find(({ type }) => type === 'media');

	expect(allowed?.attrGet('url')).toBe('diagram.png');
	expect(rejected?.attrGet('url')).toBe('');
	expect(rejected?.attrGet('alt')).toBe('draft');
});
