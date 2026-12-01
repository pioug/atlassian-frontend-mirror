/* eslint-disable-next-line import/extensions -- MCP SDK requires .js extensions for ESM imports */

import { atlaskitHooks } from '../../generated/structured-content/atlaskit-hooks';

export const getAtlaskitHooksTool = async (): Promise<{
	content: {
		type: string;
		text: string;
	}[];
}> => {
	const hooks = atlaskitHooks.map((hook) => ({
		name: hook.name,
		package: hook.package,
	}));

	return {
		content: [
			{
				type: 'text',
				text: JSON.stringify(hooks, null, 2),
			},
		],
	};
};
