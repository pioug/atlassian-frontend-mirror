import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, h1, li, p, panel, ul } from '@atlaskit/editor-test-helpers/doc-builder';

import { encode } from '../../../../encoder/index';
import { WikiMarkupTransformer } from '../../../../index';

describe('wiki container encoding', () => {
	const paragraph = (value: string) => schema.node('paragraph', null, [schema.text(value)]);

	it.each([
		['note', '#eae6ff'],
		['warning', '#fffae6'],
		['error', '#ffebe6'],
	])('preserves the %s panel type as its wiki color', (panelType, color) => {
		const panel = schema.node('panel', { panelType }, [paragraph('Details')]);

		expect(encode(panel)).toBe(`{panel:bgColor=${color}}\nDetails\n{panel}`);
	});
});

describe('ADF round trip / panel', () => {
	describe('ADF => WikiMarkup - Panel', () => {
		const transformer = new WikiMarkupTransformer();

		test('should convert info panel node', () => {
			const node = doc(panel({ panelType: 'info' })(p('This is a info panel')))(defaultSchema);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});

		test('should convert note panel node', () => {
			const node = doc(panel({ panelType: 'note' })(p('This is a note panel')))(defaultSchema);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});

		test('should convert success panel node', () => {
			const node = doc(panel({ panelType: 'success' })(p('This is a success panel')))(
				defaultSchema,
			);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});

		test('should convert error panel node', () => {
			const node = doc(panel({ panelType: 'error' })(p('This is a error panel')))(defaultSchema);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});

		test('should convert warning panel node', () => {
			const node = doc(panel({ panelType: 'warning' })(p('This is a warning panel')))(
				defaultSchema,
			);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});

		test('should convert heading inside panel node', () => {
			const node = doc(panel({ panelType: 'warning' })(h1('This is a warning panel')))(
				defaultSchema,
			);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});

		test('should convert list inside panel node', () => {
			const node = doc(panel({ panelType: 'warning' })(ul(li(p('item 1')), li(p('item 2')))))(
				defaultSchema,
			);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});

		test('should convert mixed content panel node', () => {
			const node = doc(
				panel({ panelType: 'warning' })(
					h1('This is a list'),
					ul(li(p('item 1')), li(p('item 2'))),
					p('that is all'),
				),
			)(defaultSchema);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual(node.toJSON());
		});
	});
});
