import { getAllComponentsTool } from '../../src/tools/get-all-components/get-all-components-tool';
import { fictionalComponents } from './_catalog-fixtures';

jest.mock(
	'../../src/generated/structured-content/components',
	() => ({ components: jest.requireActual('./_catalog-fixtures').fictionalComponents }),
	{ virtual: true },
);

describe('ads_get_all_components tool', () => {
	it('returns every complete fictional record as its own pretty-printed text block', async () => {
		expect(await getAllComponentsTool()).toEqual({
			content: [
				{ type: 'text', text: JSON.stringify(fictionalComponents[0], null, 2) },
				{ type: 'text', text: JSON.stringify(fictionalComponents[1], null, 2) },
				{ type: 'text', text: JSON.stringify(fictionalComponents[2], null, 2) },
			],
		});
	});
});
