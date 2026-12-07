import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import emoji from '../../../nodes/emoji';
import hardBreak from '../../../nodes/hard-break';
import rule, { styles as ruleStyles } from '../../../nodes/rule';
import text from '../../../nodes/text';
import unknownBlock from '../../../nodes/unknown-block';

describe('text node serializer', () => {
	it('should return the text unchanged when there are no marks', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'text', text: 'hello' });
		expect(text({ node, attrs: node.attrs, marks: node.marks, text: 'hello' })).toBe('hello');
	});

	it('should wrap the text in a span for a strong mark', () => {
		const node = defaultSchema.nodeFromJSON({
			type: 'text',
			text: 'bold',
			marks: [{ type: 'strong' }],
		});
		expect(text({ node, attrs: node.attrs, marks: node.marks, text: 'bold' })).toBe(
			'<span class="csg-mark-strong">bold</span>',
		);
	});

	it('should apply several marks', () => {
		const node = defaultSchema.nodeFromJSON({
			type: 'text',
			text: 'x',
			marks: [{ type: 'strong' }, { type: 'em' }],
		});
		const html = text({ node, attrs: node.attrs, marks: node.marks, text: 'x' });
		expect(html).toContain('csg-mark-strong');
		expect(html).toContain('csg-mark-em');
	});

	it('should render a link mark as an anchor with the href', () => {
		const node = defaultSchema.nodeFromJSON({
			type: 'text',
			text: 'site',
			marks: [{ type: 'link', attrs: { href: 'https://example.com' } }],
		});
		const html = text({ node, attrs: node.attrs, marks: node.marks, text: 'site' });
		expect(html).toMatch(/^<a /u);
		expect(html).toContain('href="https://example.com/"');
		expect(html).toContain('>site</a>');
	});

	it('should return undefined when text is missing and there are no marks', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'text', text: 'a' });
		expect(text({ node, attrs: node.attrs, marks: [] })).toBeUndefined();
	});
});

describe('hardBreak node serializer', () => {
	it('should render a self-closing br tag', () => {
		expect(hardBreak()).toBe('<br/>');
	});
});

describe('emoji node serializer', () => {
	const render = (attrs: Record<string, string>): string => {
		const node = defaultSchema.nodeFromJSON({ type: 'emoji', attrs });
		return emoji({ node, attrs: node.attrs, marks: node.marks });
	};

	it('should return the text attribute when present', () => {
		expect(render({ shortName: ':smile:', id: '1f604', text: '😄' })).toBe('😄');
	});

	it('should fall back to the shortName when text is missing', () => {
		expect(render({ shortName: ':smile:', id: '1f604' })).toBe(':smile:');
	});

	it('should fall back to the shortName when text is empty', () => {
		expect(render({ shortName: ':wave:', text: '' })).toBe(':wave:');
	});
});

describe('rule node serializer', () => {
	it('should render a self-closing hr with the rule class', () => {
		expect(rule()).toBe('<hr class="csg-rule"/>');
	});

	it('should ignore the node it is given', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'rule' });
		expect(node.type.name).toBe('rule');
		expect(rule()).toBe('<hr class="csg-rule"/>');
	});

	it('should export styles containing the rule class', () => {
		expect(ruleStyles).toContain('.csg-rule');
	});
});

describe('unknownBlock node serializer', () => {
	it('should return the inner text unchanged when there are no marks', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'paragraph' });
		expect(unknownBlock({ node, attrs: {}, marks: [], text: '<b>inner</b>' })).toBe('<b>inner</b>');
	});

	it('should apply marks to the inner text', () => {
		const node = defaultSchema.nodeFromJSON({
			type: 'text',
			text: 'x',
			marks: [{ type: 'strong' }],
		});
		expect(unknownBlock({ node, attrs: {}, marks: node.marks, text: 'x' })).toBe(
			'<span class="csg-mark-strong">x</span>',
		);
	});

	it('should return undefined when text is missing and there are no marks', () => {
		const node = defaultSchema.nodeFromJSON({ type: 'paragraph' });
		expect(unknownBlock({ node, attrs: {}, marks: [] })).toBeUndefined();
	});
});
