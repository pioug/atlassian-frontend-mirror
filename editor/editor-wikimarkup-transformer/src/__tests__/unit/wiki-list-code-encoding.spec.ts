import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';

it('keeps a code macro in its list item before emitting the next item', () => {
	const paragraph = (text: string) =>
		defaultSchema.node('paragraph', null, defaultSchema.text(text));
	const code = defaultSchema.node(
		'codeBlock',
		{ language: 'python' },
		defaultSchema.text('print(1)'),
	);
	const list = defaultSchema.node('bulletList', null, [
		defaultSchema.node('listItem', null, [paragraph('Example'), code]),
		defaultSchema.node('listItem', null, paragraph('Next')),
	]);
	const doc = defaultSchema.node('doc', null, list);

	expect(new WikiMarkupTransformer().encode(doc)).toBe(
		'* Example\n{code:python}print(1){code}\n* Next',
	);
});
