import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { i18nConversionInputSchema } from './i18n-conversion-input-schema';

export const listI18nConversionTool: Tool = {
	name: 'ads_i18n_conversion_guide',
	description: `Returns a step-by-step guide for replacing hardcoded JSX or TypeScript UI strings with \`formatMessage\` or \`FormattedMessage\` using \`@jira/platform__react-intl\` or \`react-intl\`. Pass \`guide: "hardcoded-string-to-formatmessage"\` to retrieve it. Covers message constants, descriptions, and placeholders. Use for \`@atlassian/i18n/no-literal-string-in-jsx\` findings or systematic string conversion. See Context Engine \`get_i18n_docs\` for Atlassian-wide Traduki and i18n standards.`,
	annotations: {
		title: 'i18n conversion guide',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: false,
	},
	inputSchema: zodToJsonSchema(i18nConversionInputSchema),
};
