import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { getGuidelinesInputSchema } from './get-guidelines-input-schema';

export const listGetGuidelinesTool: Tool = {
	name: 'ads_get_guidelines',
	description: `Returns ADS foundations as Markdown. Pass \`terms\` for matching pages, or omit it for the complete bundle. Use for content and UX writing, color, borders, elevation, spacing, layout, icons, typography, tokens, and accessibility foundations.

Use \`ads_search_components\` for component APIs and \`ads_get_a11y_guidelines\` for accessibility patterns. The Context Engine tools \`get_content_standards_docs\` and \`get_accessibility_docs\` cover Atlassian-wide standards.`,
	annotations: {
		title: 'Get ADS guidelines (content, a11y, visual design, design tokens, typography)',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(getGuidelinesInputSchema),
};
