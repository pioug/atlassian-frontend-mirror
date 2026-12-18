import type { Tool } from '@modelcontextprotocol/sdk/types.js';

export const emptyToolInputSchema: Tool['inputSchema'] = {
	type: 'object',
	properties: {},
	additionalProperties: false,
};
