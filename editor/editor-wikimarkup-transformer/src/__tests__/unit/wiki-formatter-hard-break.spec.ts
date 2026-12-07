import { WikiMarkupTransformer } from '../../index';

it('keeps both sides literal when a strong span crosses a newline', () => {
	const paragraph = new WikiMarkupTransformer().parse('*before\nafter*').firstChild;

	expect(paragraph?.toJSON()).toMatchObject({
		content: [
			{ type: 'text', text: '*before' },
			{ type: 'hardBreak' },
			{ type: 'text', text: 'after*' },
		],
	});
	expect(paragraph?.firstChild?.marks).toHaveLength(0);
	expect(paragraph?.lastChild?.marks).toHaveLength(0);
});
