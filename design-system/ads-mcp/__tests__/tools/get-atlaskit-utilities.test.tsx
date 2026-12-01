import { getAtlaskitUtilitiesTool } from '../../src/tools/get-atlaskit-utilities/get-atlaskit-utilities-tool';
import { jsonResponse } from './_catalog-fixtures';

jest.mock(
	'../../src/generated/structured-content/atlaskit-utilities',
	() => ({ atlaskitUtilities: jest.requireActual('./_catalog-fixtures').fictionalUtilities }),
	{ virtual: true },
);

describe('atlaskit_get_utilities tool', () => {
	it('lists all three fictional utilities, omitting descriptions and other private catalog fields', async () => {
		expect(await getAtlaskitUtilitiesTool()).toEqual(
			jsonResponse(
				[
					{ name: 'beaconSignal', package: '@fiction/sparrow' },
					{ name: 'lanternSignal', package: '@fiction/thrush' },
					{ name: 'harborSignal', package: '@fiction/pier' },
				],
				true,
			),
		);
	});
});
