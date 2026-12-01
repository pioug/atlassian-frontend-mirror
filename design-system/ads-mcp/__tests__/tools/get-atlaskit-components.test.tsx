import { getAtlaskitComponentsTool } from '../../src/tools/get-atlaskit-components/get-atlaskit-components-tool';
import { jsonResponse } from './_catalog-fixtures';

jest.mock(
	'../../src/generated/structured-content/atlaskit-components',
	() => ({ atlaskitComponents: jest.requireActual('./_catalog-fixtures').fictionalComponents }),
	{ virtual: true },
);

describe('atlaskit_get_components tool', () => {
	it('lists all three fictional components, omitting descriptions and other private catalog fields', async () => {
		expect(await getAtlaskitComponentsTool()).toEqual(
			jsonResponse(
				[
					{ name: 'Beacon', package: '@fiction/sparrow' },
					{ name: 'Lantern', package: '@fiction/thrush' },
					{ name: 'Harbor', package: '@fiction/pier' },
				],
				true,
			),
		);
	});
});
