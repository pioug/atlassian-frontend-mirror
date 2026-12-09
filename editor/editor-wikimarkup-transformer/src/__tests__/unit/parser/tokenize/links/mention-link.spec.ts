import { WikiMarkupTransformer } from '../../../../../index';

describe('wiki URL and mention resolution', () => {
	const transformer = new WikiMarkupTransformer();

	it('retains a mention without a conversion mapping', () => {
		const mention = transformer.parse('[~ada]').firstChild?.firstChild;

		expect(mention?.type.name).toBe('mention');
		expect(mention?.attrs.id).toBe('ada');
	});
});
