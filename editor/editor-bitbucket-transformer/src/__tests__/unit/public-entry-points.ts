import {
	MarkdownSerializer,
	generateOuterBacktickChain,
	marks,
	nodes,
} from '@atlaskit/editor-bitbucket-transformer/serializer';
import { escapeMarkdown, transformHtml } from '@atlaskit/editor-bitbucket-transformer/util';

// `./serializer` and `./util` are public entry points in package.json, and code outside this
// package imports these names from them. This test fails if one of them stops being exported.
describe('BitbucketTransformer: public entry points', () => {
	it('exports nodes, marks and generateOuterBacktickChain from ./serializer', () => {
		expect(typeof nodes.paragraph).toBe('function');
		expect(marks.strong).toEqual(expect.objectContaining({ open: '**', close: '**' }));
		expect(generateOuterBacktickChain('a `b` c')).toBe('``');
		// @ts-expect-error - Our node definitions are not compatible with prosemirror-markdown types
		expect(new MarkdownSerializer(nodes, marks)).toBeInstanceOf(MarkdownSerializer);
	});

	it('exports transformHtml from ./util', () => {
		expect(typeof transformHtml).toBe('function');
		expect(typeof escapeMarkdown).toBe('function');
	});
});
