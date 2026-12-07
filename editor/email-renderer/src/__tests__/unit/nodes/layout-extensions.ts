import { defaultSchema, getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';

import bodiedExtension, { styles as bodiedExtensionStyles } from '../../../nodes/bodiedExtension';
import bodiedSyncBlock, { styles as bodiedSyncBlockStyles } from '../../../nodes/bodiedSyncBlock';
import inlineExtension, { styles as inlineExtensionStyles } from '../../../nodes/inlineExtension';
import layoutColumn from '../../../nodes/layoutColumn';
import layoutSection from '../../../nodes/layoutSection';

describe('layoutColumn node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'layoutColumn', attrs: { width: 50 } });

	it('should render the inner text in a plain div', () => {
		expect(layoutColumn({ node, attrs: node.attrs, marks: node.marks, text: '<p>a</p>' })).toBe(
			'<div><p>a</p></div>',
		);
	});

	it('should render a self closing div when there is no text', () => {
		expect(layoutColumn({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe('<div/>');
		expect(layoutColumn({ node, attrs: node.attrs, marks: node.marks, text: null })).toBe('<div/>');
	});
});

describe('layoutSection node serializer', () => {
	const node = defaultSchema.nodeFromJSON({ type: 'layoutSection' });

	it('should render the inner text in a plain div', () => {
		const text = '<div>a</div><div>b</div>';

		expect(layoutSection({ node, attrs: node.attrs, marks: node.marks, text })).toBe(
			'<div><div>a</div><div>b</div></div>',
		);
	});

	it('should render a self closing div when there is no text', () => {
		expect(layoutSection({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe('<div/>');
		expect(layoutSection({ node, attrs: node.attrs, marks: node.marks })).toBe('<div/>');
	});
});

describe('bodiedExtension node serializer', () => {
	const node = defaultSchema.nodeFromJSON({
		type: 'bodiedExtension',
		attrs: { extensionType: 'com.atlassian.confluence.macro.core', extensionKey: 'details' },
	});

	it('should render the extension key in an inner div wrapped by an outer div', () => {
		expect(bodiedExtension({ node, attrs: node.attrs, marks: node.marks, text: '<p>a</p>' })).toBe(
			'<div class="csg-bodiedExtension-outer"><div class="csg-bodiedExtension-inner">' +
				'&nbsp;details&nbsp;</div></div>',
		);
	});

	it('should not render the inner text of the node', () => {
		const html = bodiedExtension({
			node,
			attrs: node.attrs,
			marks: node.marks,
			text: '<p>secret body</p>',
		});

		expect(html).not.toContain('secret body');
	});

	it('should fall back to the node type name when there is no extension key', () => {
		const html = bodiedExtension({ node, attrs: {}, marks: node.marks });

		expect(html).toContain('&nbsp;bodiedExtension&nbsp;');
	});

	it('should export styles that contain the inner and outer classes', () => {
		expect(bodiedExtensionStyles).toContain('.csg-bodiedExtension-inner {');
		expect(bodiedExtensionStyles).toContain('.csg-bodiedExtension-outer {');
	});
});

describe('inlineExtension node serializer', () => {
	const render = (extensionKey: string): string => {
		const node = defaultSchema.nodeFromJSON({
			type: 'inlineExtension',
			attrs: { extensionType: 'com.atlassian.confluence.macro.core', extensionKey },
		});
		return inlineExtension({ node, attrs: node.attrs, marks: node.marks });
	};

	it('should render the extension key in an inner span wrapped by an outer span', () => {
		expect(render('status')).toBe(
			'<span class="csg-inlineExtension-outer"><span class="csg-inlineExtension-inner">' +
				'&nbsp;status&nbsp;</span></span>',
		);
	});

	it('should render a redaction extension with the redaction classes and a mask', () => {
		expect(render('redaction')).toBe(
			'<span class="csg-inlineExtension-redaction-outer">' +
				'<span class="csg-inlineExtension-redaction-inner">&nbsp;████&nbsp;</span></span>',
		);
	});

	it('should not leak the redaction key into the output', () => {
		expect(render('redaction')).not.toContain('>&nbsp;redaction');
	});

	it('should export styles that contain the inner and outer classes', () => {
		expect(inlineExtensionStyles).toContain('.csg-inlineExtension-inner {');
		expect(inlineExtensionStyles).toContain('.csg-inlineExtension-outer {');
	});
});

describe('bodiedSyncBlock node serializer', () => {
	const schema = getSchemaBasedOnStage('stage0');
	const doc = schema.nodeFromJSON({
		type: 'doc',
		content: [
			{
				type: 'bodiedSyncBlock',
				attrs: {
					resourceId: '54d491ad-0c79-436f-92c3-309487667521',
					localId: 'b82e801e-9719-48c8-8aef-e10958021d58',
				},
				content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Synced' }] }],
			},
		],
	});
	const node = doc.child(0);

	it('should build a bodiedSyncBlock node from the schema', () => {
		expect(node.type.name).toBe('bodiedSyncBlock');
	});

	it('should render the inner text without a wrapper', () => {
		expect(
			bodiedSyncBlock({ node, attrs: node.attrs, marks: node.marks, text: '<p>Synced</p>' }),
		).toBe('<p>Synced</p>');
	});

	it('should render an empty string when there is no text', () => {
		expect(bodiedSyncBlock({ node, attrs: node.attrs, marks: node.marks, text: '' })).toBe('');
		expect(bodiedSyncBlock({ node, attrs: node.attrs, marks: node.marks, text: null })).toBe('');
		expect(bodiedSyncBlock({ node, attrs: node.attrs, marks: node.marks })).toBe('');
	});

	it('should export an empty styles string', () => {
		expect(bodiedSyncBlockStyles).toBe('');
	});
});
