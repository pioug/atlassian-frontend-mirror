import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import { emoji } from '../../parser/tokenize/emoji';

describe('wiki emoji tokenization', () => {
	it.each([
		[':)', '1f642'],
		[';)', '1f609'],
		['(y)', '1f44d'],
	])('creates an emoji node for %j before punctuation', (markup, id) => {
		const node = new WikiMarkupTransformer().parse(`${markup}!`).firstChild?.firstChild;

		expect(node?.type.name).toBe('emoji');
		expect(node?.attrs.id).toBe(id);
	});

	it('leaves a candidate literal when immediately followed by a word', () => {
		expect(emoji({ input: ':)later', position: 0, schema, context: {} })).toStrictEqual({
			type: 'text',
			text: ':',
			length: 1,
		});
	});
});
