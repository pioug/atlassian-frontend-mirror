import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, mention, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { inlines } from '../../../../encoder/nodes/inlines';
import { WikiMarkupTransformer } from '../../../../index';

describe('wiki inline node encoding', () => {
	it.each([
		{ id: 'accountid:ada', expected: '[~accountid:ada]' },
		{ id: 'ada', expected: '[~accountid:ada]' },
		{ id: 'UNKNOWN_USER', expected: '[~UNKNOWN_USER]' },
	])('emits a wiki mention for $id', ({ id, expected }) => {
		expect(inlines(schema.node('mention', { id }))).toBe(expected);
	});

	it('uses the supplied mention mapping for the account', () => {
		const context = { conversion: { mentionConversion: { ada: 'legacy-ada' } } };

		expect(inlines(schema.node('mention', { id: 'Ada' }), { context })).toBe('[~legacy-ada]');
	});
});

describe('ADF round trip / mention', () => {
	describe('ADF => WikiMarkup - Mention', () => {
		const transformer = new WikiMarkupTransformer();

		test('should convert mention node WITHOUT context', () => {
			const node = doc(p('Hey ', mention({ id: 'supertong' })(), ', please take a look at this.'))(
				defaultSchema,
			);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf.content[0].content[1].attrs.id).toEqual('accountid:supertong');
		});

		test('should convert mention node WITH context', () => {
			const adfContext = {
				conversion: {
					mentionConversion: {
						supertong: 'prefix:supertong',
					},
				},
			};
			const wikiContext = {
				conversion: {
					mentionConversion: {
						'prefix:supertong': 'supertong',
					},
				},
			};
			const node = doc(p('Hey ', mention({ id: 'supertong' })(), ', please take a look at this.'))(
				defaultSchema,
			);
			const wiki = transformer.encode(node, adfContext);
			const adf = transformer.parse(wiki, wikiContext).toJSON();
			expect(adf).toEqual(node.toJSON());
		});
	});
});
