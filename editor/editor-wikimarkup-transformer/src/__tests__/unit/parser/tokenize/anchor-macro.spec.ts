import { WikiMarkupTransformer } from '../../../../index';

describe('wiki ADF and anchor macros', () => {
	const transformer = new WikiMarkupTransformer();

	it('consumes an unpaired anchor without adding text', () => {
		expect(transformer.parse('Before{anchor:target} after').textContent).toBe('Before after');
	});
});
