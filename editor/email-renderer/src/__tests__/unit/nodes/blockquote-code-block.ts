import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import blockquote, { styles as blockquoteStyles } from '../../../nodes/blockquote';
import codeBlock, { styles as codeBlockStyles } from '../../../nodes/code-block';

describe('blockquote node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'blockquote' });

	it('should render a blockquote tag with the class and inner text', () => {
		expect(blockquote({ node, attrs: node.attrs, marks: node.marks, text: '<p>q</p>' })).toBe(
			'<blockquote class="csg-blockquote"><p>q</p></blockquote>',
		);
	});

	it('should render a self-closing tag when text is empty', () => {
		expect(blockquote({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe(
			'<blockquote class="csg-blockquote"/>',
		);
	});

	it('should export styles containing the blockquote class', () => {
		expect(blockquoteStyles).toContain('.csg-blockquote');
	});
});

describe('codeBlock node serializer', () => {
	const render = (attrs: Record<string, string>, text?: string | null): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'codeBlock', attrs });
		return codeBlock({ node, attrs: node.attrs, marks: node.marks, text });
	};

	it('should wrap the text in a pre inside a div', () => {
		expect(render({}, 'const a = 1;')).toBe(
			'<div class="csg-codeBlock-div"><pre class="csg-codeBlock-pre">const a = 1;</pre></div>',
		);
	});

	it('should replace newlines with br tags', () => {
		expect(render({}, 'a\nb\nc')).toContain('>a<br/>b<br/>c</pre>');
	});

	it('should ignore the language attribute', () => {
		expect(render({ language: 'js' }, 'x')).toBe(render({}, 'x'));
	});

	it('should render an empty pre when text is empty, undefined or null', () => {
		const empty = '<div class="csg-codeBlock-div"><pre class="csg-codeBlock-pre"/></div>';
		expect(render({}, '')).toBe(empty);
		expect(render({})).toBe(empty);
		expect(render({}, null)).toBe(empty);
	});

	it('should export styles containing the pre and div classes', () => {
		expect(codeBlockStyles).toContain('.csg-codeBlock-pre');
		expect(codeBlockStyles).toContain('.csg-codeBlock-div');
	});
});
