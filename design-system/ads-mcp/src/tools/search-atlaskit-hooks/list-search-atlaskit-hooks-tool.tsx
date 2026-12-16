import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers';
import { searchAtlaskitHooksInputSchema } from './search-atlaskit-hooks-input-schema';

export const listSearchAtlaskitHooksTool: Tool = {
	name: 'atlaskit_search_hooks',
	description: `Find reusable React hooks outside ADS by feature or responsibility, such as managing focus. Matches include the hook name, its package, usage guidelines, parameters, and return values.`,
	annotations: {
		title: 'Search Atlaskit hooks',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(searchAtlaskitHooksInputSchema),
};
