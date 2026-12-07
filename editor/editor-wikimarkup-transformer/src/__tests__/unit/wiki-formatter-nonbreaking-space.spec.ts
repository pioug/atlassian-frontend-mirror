import { WikiMarkupTransformer } from '../../index';

it('parses formatting between nonbreaking spaces in the middle of text', () => {
	const node = new WikiMarkupTransformer().parse('Before\u00a0*bold*\u00a0after').firstChild;

	expect(node?.toJSON()).toMatchObject({
		content: [
			{ text: 'Before\u00a0' },
			{ text: 'bold', marks: [{ type: 'strong' }] },
			{ text: '\u00a0after' },
		],
	});
});
