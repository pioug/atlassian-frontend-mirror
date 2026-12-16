import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { emptyToolInputSchema } from '../../helpers/empty-tool-input-schema';

export const listGetAtlaskitHooksTool: Tool = {
	name: 'atlaskit_get_hooks',
	description: `Returns a package and name inventory of public React hooks outside the ADS catalog. Use when you need to enumerate reusable hook APIs across Atlaskit packages. Search by behavior or inspect parameters with \`atlaskit_search_hooks\`.`,
	annotations: {
		title: 'Get all Atlaskit hooks',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: emptyToolInputSchema,
};
