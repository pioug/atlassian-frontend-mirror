import { WikiMarkupTransformer } from '../../../../../index';

describe('wiki issue and smart links', () => {
	const transformer = new WikiMarkupTransformer();
	const url = 'https://example.com/browse/WORK-12';
	const context = { conversion: { inlineCardConversion: { 'WORK-12': url } } };

	it('resolves an explicit issue link with the same conversion context', () => {
		const card = transformer.parse('[WORK-12]', context).firstChild?.firstChild;

		expect(card?.type.name).toBe('inlineCard');
		expect(card?.attrs.url).toBe(`${url}#icft=WORK-12`);
	});
});
