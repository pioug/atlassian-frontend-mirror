import { WikiMarkupTransformer } from '../../../../index';

describe('wiki inline special formats', () => {
	const transformer = new WikiMarkupTransformer();

	it('keeps delimiters inside monospace as literal text', () => {
		const node = transformer.parse('{{*raw*}}').firstChild?.firstChild;

		expect(node?.text).toBe('*raw*');
		expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual(['code']);
	});
});
