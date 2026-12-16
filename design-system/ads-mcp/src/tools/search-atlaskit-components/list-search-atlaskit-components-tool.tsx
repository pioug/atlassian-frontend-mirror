import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { searchAtlaskitComponentsInputSchema } from './search-atlaskit-components-input-schema';

export const listSearchAtlaskitComponentsTool: Tool = {
	name: 'atlaskit_search_components',
	description: `Find component APIs outside ADS when canonical ADS has no suitable match or the request names a non-ADS package. Returns names, packages, descriptions, props, and examples. The catalog includes public \`@atlaskit/*\` and internal \`@atlassian/*\` packages. Internal packages require Atlassian access.`,
	annotations: {
		title: 'Search Atlaskit components',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(searchAtlaskitComponentsInputSchema),
};
