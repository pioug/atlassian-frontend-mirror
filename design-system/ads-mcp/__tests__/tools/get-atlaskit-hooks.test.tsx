import { getAtlaskitHooksTool } from '../../src/tools/get-atlaskit-hooks/get-atlaskit-hooks-tool';
import { jsonResponse } from './_catalog-fixtures';

jest.mock(
	'../../src/generated/structured-content/atlaskit-hooks',
	() => ({ atlaskitHooks: jest.requireActual('./_catalog-fixtures').fictionalHooks }),
	{ virtual: true },
);

describe('atlaskit_get_hooks tool', () => {
	it('lists all three fictional hooks, omitting descriptions and other private catalog fields', async () => {
		expect(await getAtlaskitHooksTool()).toEqual(
			jsonResponse(
				[
					{ name: 'useBeacon', package: '@fiction/sparrow' },
					{ name: 'useLantern', package: '@fiction/thrush' },
					{ name: 'useHarbor', package: '@fiction/pier' },
				],
				true,
			),
		);
	});
});
