import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../../../index';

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
