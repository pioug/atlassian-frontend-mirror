import { EM_DASH } from '../../../../char';
import { WikiMarkupTransformer } from '../../../../index';

describe('wiki inline special formats', () => {
	const transformer = new WikiMarkupTransformer();

	it('adds the citation prefix without converting its inline dash sequence', () => {
		const node = transformer.parse('??Ada -- notes??').firstChild?.firstChild;

		expect(node?.text).toBe(`${EM_DASH} Ada -- notes`);
		expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual(['em']);
	});
});
