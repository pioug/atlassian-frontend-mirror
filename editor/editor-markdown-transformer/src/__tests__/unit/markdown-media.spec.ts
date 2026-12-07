import MarkdownIt from 'markdown-it';

import { markdownItMedia } from '../../media';

describe('markdownItMedia', () => {
	const tokenizer = MarkdownIt('zero').enable('emphasis').use(markdownItMedia);

	it('normalizes the image destination and preserves nearby inline marks', () => {
		const tokens = tokenizer.parse('*Before*![diagram](<image name.png> "Title")*After*', {});
		const inline = tokens.filter((token) => token.type === 'inline');
		const media = tokens.find((token) => token.type === 'media');

		expect(media?.attrGet('url')).toBe('image%20name.png');
		expect(media?.attrGet('alt')).toBe('diagram');
		expect(inline.map((token) => token.children?.map((child) => child.type))).toStrictEqual([
			['em_open', 'text', 'em_close'],
			['em_open', 'text', 'em_close'],
		]);
	});

	it('emits adjacent images without empty paragraph tokens', () => {
		const tokens = tokenizer.parse('![A](a.png)![B](b.png)', {});

		expect(tokens.map((token) => token.type)).toStrictEqual([
			'media_single_open',
			'media',
			'media_single_close',
			'media_single_open',
			'media',
			'media_single_close',
		]);
	});

	it('preserves an incomplete image expression as inline text', () => {
		const tokens = tokenizer.parse('Text ![unfinished', {});

		expect(tokens.find((token) => token.type === 'inline')?.content).toBe('Text ![unfinished');
		expect(tokens.some((token) => token.type === 'media')).toBe(false);
	});
});
