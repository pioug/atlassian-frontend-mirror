import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { searchComponentsInputSchema } from './search-components-input-schema';

export const listSearchComponentsTool: Tool = {
	name: 'ads_search_components',
	description: `Choose a canonical ADS component or inspect its API. Returns names, packages, props, examples, and optional \`references.figmaUrl\`. For design-to-code work, inspect linked canonical Figma sources, reuse library instances and variables, and verify Figma properties against code props. Report missing access or unmapped properties. Use \`ads_plan\` for combined discovery and \`atlaskit_search_components\` for packages outside ADS, such as a non-ADS \`@atlaskit/*\` package.`,
	annotations: {
		title: 'Search ADS components',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(searchComponentsInputSchema),
};
