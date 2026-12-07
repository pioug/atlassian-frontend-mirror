import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { emoji } from '../../encoder/nodes/emoji';
import { WikiMarkupTransformer } from '../../index';

it('retains an unmapped emoji ID and display text through wiki markup', () => {
	const node = defaultSchema.nodes.emoji.create({ id: 'custom-emoji', text: 'Custom' });

	const markup = emoji(node);

	expect(markup.startsWith('{adf:display=inline}')).toBe(true);
	expect(new WikiMarkupTransformer().parse(markup).firstChild?.firstChild?.attrs).toMatchObject({
		id: 'custom-emoji',
		text: 'Custom',
	});
});
