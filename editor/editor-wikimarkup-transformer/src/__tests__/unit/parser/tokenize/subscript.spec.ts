import { WikiMarkupTransformer } from '../../../../index';

describe('wiki inline special formats', () => {
	const transformer = new WikiMarkupTransformer();

	it.each([['~below~', 'below', 'sub']])(
		'retains the script position from %j',
		(wiki, text, type) => {
			const node = transformer.parse(wiki).firstChild?.firstChild;

			expect(node?.text).toBe(text);
			expect(node?.marks[0]?.type.name).toBe('subsup');
			expect(node?.marks[0]?.attrs.type).toBe(type);
		},
	);
});
