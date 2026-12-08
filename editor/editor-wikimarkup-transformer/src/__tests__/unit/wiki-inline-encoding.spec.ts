import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { inlines } from '../../encoder/nodes/inlines';
import { WikiMarkupTransformer } from '../../index';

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

	it('preserves an unrecognized inline node as ADF', () => {
		const node = schema.node('inlineCard', { data: { title: 'Card' } });

		expect(inlines(node)).toBe(
			'{adf:display=inline}{"type":"inlineCard","attrs":{"data":{"title":"Card"}}}{adf}',
		);
	});
});

it('keeps an inline extension in its original position instead of dropping its data', () => {
	const extension = defaultSchema.node('inlineExtension', {
		extensionType: 'example',
		extensionKey: 'badge',
		parameters: { label: 'Preview' },
	});
	const paragraph = defaultSchema.node('paragraph', null, [
		defaultSchema.text('Before '),
		extension,
		defaultSchema.text(' after'),
	]);
	const transformer = new WikiMarkupTransformer();

	const markup = transformer.encode(defaultSchema.node('doc', null, paragraph));

	expect(markup).toContain('{adf:display=inline}');
	const content = transformer.parse(markup).firstChild;
	expect(content?.firstChild?.text).toBe('Before ');
	expect(content?.child(1).attrs).toMatchObject({
		extensionKey: 'badge',
		parameters: { label: 'Preview' },
	});
	expect(content?.lastChild?.text).toBe(' after');
});
