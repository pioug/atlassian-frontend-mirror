import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { emptyToolInputSchema } from '../../helpers/empty-tool-input-schema';

export const listGetAllTokensTool: Tool = {
	name: 'ads_get_all_tokens',
	description: `Returns **every** ADS design token from bundled metadata (name, canonical token description, example value, shared usage guidelines)—one JSON object per token, **very large** output.

WHEN TO USE:
Last resort when \`ads_plan\` / \`ads_search_tokens\` cannot answer the question and you need the full list (e.g. exhaustive audit). Prefer targeted search for normal development.

No parameters.`,
	annotations: {
		title: 'Get all ADS tokens',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: emptyToolInputSchema,
};
