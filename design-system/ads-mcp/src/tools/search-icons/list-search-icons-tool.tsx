import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { searchIconsInputSchema } from './search-icons-input-schema';

export const listSearchIconsTool: Tool = {
	name: 'ads_search_icons',
	description: `Choose an ADS icon for an action or concept. Returns the component name, import package, and usage. Use \`ads_plan\` if you also need components or tokens.`,
	annotations: {
		title: 'Search ADS icons',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(searchIconsInputSchema),
};
