import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { doc, p, br, expand, nestedExpand } from '@atlaskit/editor-test-helpers/doc-builder';
import { defaultSchema } from '@atlaskit/editor-test-helpers/schema';

import { BitbucketTransformer } from '../../..';
import { MarkdownSerializer } from '../../../serializer';
import { marks, nodes } from '../../../serializer-nodes';

// @ts-expect-error - Our node definitions are not compatible with prosemirror-markdown types
const markdownSerializer = new MarkdownSerializer(nodes, marks);

describe('Unsupported nodes: expand, nestedExpand', () => {
	it('should throw unsupported node error for a expand', () => {
		expect(() => {
			markdownSerializer.serialize(
				doc(
					expand({ title: 'Parent title' })(
						p('Parent content'),
						nestedExpand({ title: 'Child title' })(p('Child content')),
					),
				)(defaultSchema),
			);
		}).toThrow(new Error('Token type `expand` not supported by Markdown renderer'));
	});
});

const transformer = new BitbucketTransformer(defaultSchema, { parseExpandMarkdown: true });

it('uses a longer outer fence for a nested expand when opted in', () => {
	const value = doc(
		expand({ title: 'Parent' })(p('Intro'), nestedExpand({ title: 'Child' })(p('Detail'))),
	)(defaultSchema);
	expect(transformer.encode(value)).toBe(
		'````expand\nParent\nIntro\n\n```expand\nChild\nDetail\n```\n````',
	);
});

it('keeps incomplete expand fences as editable code when opted in', () => {
	const result = transformer.parse('<div class="language-expand">title only</div>');
	expect(result.child(0).type.name).toBe('codeBlock');
	expect(result.child(0).textContent).toBe('title only');
});

it('preserves indentation and escapes text that would become a fenced block', () => {
	const parsed = transformer.parse('<div class="language-expand">Title\n    code</div>');
	expect(parsed.child(0).child(0).type.name).toBe('codeBlock');
	expect(parsed.child(0).child(0).textContent).toBe('code');
	const value = doc(expand({ title: 'Title' })(p('~~~'), p('body'), p('~~~')))(defaultSchema);
	expect(reopen(value).child(0).content.toJSON()).toEqual(value.child(0).content.toJSON());
});

it('cannot close the outer fence through a multiline title', () => {
	const value = doc(expand({ title: 'first\r\n```\nlast' })(p('body')))(defaultSchema);
	expect(transformer.encode(value)).toBe('````expand\nfirst ``` last\nbody\n````');
});

function reopen(value: PMNode): PMNode {
	const code = document.createElement('code');
	code.textContent = transformer.encode(value).split('\n').slice(1, -1).join('\n');
	return transformer.parse('<div class="language-expand"><pre>' + code.outerHTML + '</pre></div>');
}

it('keeps heading and table delimiters as text after hard breaks', () => {
	const value = doc(
		expand({ title: 'Parent' })(
			p('Title', br(), '==='),
			p('| first | second |', br(), '|---|---|'),
		),
	)(defaultSchema);
	const reopened = reopen(value);
	expect(reopened.child(0).content.toJSON()).toEqual(value.child(0).content.toJSON());
});

it('restores four leading spaces in both expand levels without removing meaningful joiners', () => {
	const value = doc(
		expand({ title: 'Parent' })(
			p('    text'),
			nestedExpand({ title: 'Child' })(p('    word\u200cword')),
		),
	)(defaultSchema);
	const reopened = reopen(value);
	expect(reopened.child(0).child(0).textContent).toBe('    text');
	expect(reopened.child(0).child(1).child(0).textContent).toBe('    word\u200cword');
	expect(transformer.encode(reopened)).toBe(transformer.encode(value));
});
