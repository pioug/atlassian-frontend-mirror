import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { planInputSchema } from './plan-input-schema';

export const listPlanTool: Tool = {
	name: 'ads_plan',
	description: `Find ADS components, tokens, and icons together when planning a UI. Returns a JSON object with search results by requested category and match counts. Supply at least one nonblank term.

Use \`components\` for canonical ADS. Use \`atlaskitComponents\` when ADS has no match or the request names a non-ADS component. For design-to-code work, follow the Figma source guidance in \`ads_search_components\`.`,
	annotations: {
		title: 'Search ADS tokens, icons, and components to plan what to build',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(planInputSchema),
};
