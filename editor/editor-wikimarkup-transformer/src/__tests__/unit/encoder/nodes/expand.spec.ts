import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import {
	doc,
	p,
	strong,
	expand,
	nestedExpand,
	blockquote,
	table,
	tr,
	td,
	ul,
	li,
	code_block,
	taskList,
	taskItem,
	decisionItem,
	decisionList,
	panel,
	hr as rule,
} from '@atlaskit/editor-test-helpers/doc-builder';

import { encode } from '../../../../encoder/index';
import { WikiMarkupTransformer } from '../../../../index';
import { adf2wiki } from '../../_test-helpers';

describe('wiki container encoding', () => {
	const paragraph = (value: string) => schema.node('paragraph', null, [schema.text(value)]);

	it('places the title above the body of an expand', () => {
		const node = schema.node('expand', { title: 'Summary' }, [paragraph('Details')]);

		expect(encode(node)).toBe('*Summary*\n\nDetails');
	});
});

describe('ADF round trip / expand', () => {
	// This is a lossy conversion, expands get lost in converting to WikiMarkup
	describe('ADF => WikiMarkup => ADF Round-trip - Expand', () => {
		const transformer = new WikiMarkupTransformer();

		test('should convert an expand', () => {
			const node = doc(expand({ title: 'Expand title' })(p('Expand content')))(defaultSchema);
			const wiki = transformer.encode(node);
			expect(wiki).toEqual('*Expand title*\n\n' + 'Expand content');

			const adf = transformer.parse(wiki).toJSON();
			const expected = doc(p(strong('Expand title')), p('Expand content'))(defaultSchema);
			expect(adf).toEqual(expected.toJSON());
		});

		test('should convert a nestedExpand inside an expand', () => {
			const node = doc(
				expand({ title: 'Parent expand title' })(
					nestedExpand({ title: 'Nested expand title' })(p('Nested expand content')),
				),
			)(defaultSchema);
			const wiki = transformer.encode(node);
			expect(wiki).toEqual(
				'*Parent expand title*\n\n' +
					'{adf:display=block}\n' +
					'{"type":"nestedExpand","attrs":{"title":"Nested expand title"},"content":[{"type":"paragraph","content":[{"type":"text","text":"Nested expand content"}]}]}\n' +
					'{adf}',
			);

			const adf = transformer.parse(wiki).toJSON();
			const expected = doc(
				p(strong('Parent expand title')),
				expand({ title: 'Nested expand title' })(p('Nested expand content')),
			)(defaultSchema);
			expect(adf).toEqual(expected.toJSON());
		});
	});
});

describe('ADF round trip / nested-expand', () => {
	describe('ADF => WikiMarkup => ADF - Nested expand', () => {
		test('should convert a list inside a nested expand', () => {
			adf2wiki(
				doc(
					table()(
						tr(
							td({})(nestedExpand({ title: 'expand title' })(ul(li(p('item 1')), li(p('item 2'))))),
						),
					),
				)(defaultSchema),
			);
		});

		test('should convert code-block inside a nested expand', () => {
			adf2wiki(
				doc(
					table()(
						tr(
							td({})(
								nestedExpand({ title: 'expand title' })(code_block()(`console.log("Hello World")`)),
							),
						),
					),
				)(defaultSchema),
			);
		});

		test('should convert actions and decisions inside a nested expand', () => {
			adf2wiki(
				doc(
					table()(
						tr(
							td({})(
								nestedExpand({ title: 'expand title' })(
									taskList()(taskItem()('task item 1'), taskItem()('task item 2')),
									decisionList()(
										decisionItem({ localId: 'decision-item-1' })('Decision'),
										decisionItem({ localId: 'decision-item-1' })('Decision'),
									),
								),
							),
						),
					),
				)(defaultSchema),
			);
		});

		test('should convert panel inside a nested expand', () => {
			adf2wiki(
				doc(
					table()(
						tr(
							td({})(
								nestedExpand({ title: 'expand title' })(
									panel({ panelType: 'info' })(p('This is a panel')),
								),
							),
						),
					),
				)(defaultSchema),
			);
		});

		test('should convert a blockquote inside a nested expand', () => {
			adf2wiki(
				doc(
					table()(
						tr(td({})(nestedExpand({ title: 'expand title' })(blockquote(p('This is a quote'))))),
					),
				)(defaultSchema),
			);
		});

		test('should convert a rule inside a nested expand', () => {
			adf2wiki(
				doc(table()(tr(td({})(nestedExpand({ title: 'expand title' })(rule())))))(defaultSchema),
			);
		});
	});
});
