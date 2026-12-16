import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { searchTokensInputSchema } from './search-tokens-input-schema';

export const listSearchTokensTool: Tool = {
	name: 'ads_search_tokens',
	description: `Find ADS design tokens for color, layout, typography, or other styling. Returns token names and example values. Set \`includeMetadata\` for canonical descriptions and usage guidance. Use the returned name with \`token(...)\`.`,
	annotations: {
		title: 'Search ADS tokens',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(searchTokensInputSchema),
};
