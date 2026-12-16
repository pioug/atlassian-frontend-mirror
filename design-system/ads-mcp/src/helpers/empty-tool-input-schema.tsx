/* eslint-disable-next-line import/extensions -- MCP SDK requires .js extensions for ESM imports */
import type { Tool } from '@modelcontextprotocol/sdk/types.js';

export const emptyToolInputSchema: Tool['inputSchema'] = {
	type: 'object',
	properties: {},
	additionalProperties: false,
};
