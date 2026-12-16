import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers';
import { searchAtlaskitUtilitiesInputSchema } from './search-atlaskit-utilities-input-schema';

export const listSearchAtlaskitUtilitiesTool: Tool = {
	name: 'atlaskit_search_utilities',
	description: `Find public Atlaskit functions, constants, or types outside ADS when you know what a helper should do but lack its import name. Returns matching names, packages, usage guidance, export kinds, and function signatures when available.`,
	annotations: {
		title: 'Search Atlaskit utilities',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(searchAtlaskitUtilitiesInputSchema),
};
