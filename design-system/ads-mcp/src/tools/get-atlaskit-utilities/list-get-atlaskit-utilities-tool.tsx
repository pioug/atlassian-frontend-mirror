import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { emptyToolInputSchema } from '../../helpers/empty-tool-input-schema';

export const listGetAtlaskitUtilitiesTool: Tool = {
	name: 'atlaskit_get_utilities',
	description: `Returns names and packages for public Atlaskit helper exports outside the ADS catalog. Use to audit available functions, constants, and types. For usage guidance and signatures, call \`atlaskit_search_utilities\`.`,
	annotations: {
		title: 'Get all Atlaskit utilities',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: emptyToolInputSchema,
};
