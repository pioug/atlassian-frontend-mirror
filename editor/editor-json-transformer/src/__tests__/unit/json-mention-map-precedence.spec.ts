import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { JSONTransformer } from '../../JSONTransformer-2';

it('keeps an authored label and safely encodes an entry missing from a partial map', () => {
	const transformer = new JSONTransformer(defaultSchema, { 'account-1': 'Mapped' });
	const paragraph = defaultSchema.node('paragraph', null, [
		defaultSchema.node('mention', { id: 'account-1', text: '@Original' }),
		defaultSchema.node('mention', { id: 'account-2' }),
	]);

	expect(transformer.encodeNode(paragraph).content).toMatchObject([
		{ type: 'mention', attrs: { id: 'account-1', text: '@Original' } },
		{ type: 'mention', attrs: { id: 'account-2', text: '' } },
	]);
});
