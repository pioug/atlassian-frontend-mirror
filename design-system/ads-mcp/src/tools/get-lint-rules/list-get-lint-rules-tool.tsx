import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { getLintRulesInputSchema } from './get-lint-rules-input-schema';

export const listGetLintRulesTool: {
	name: string;
	description: string;
	annotations: {
		title: string;
		readOnlyHint: boolean;
		destructiveHint: boolean;
		idempotentHint: boolean;
		openWorldHint: boolean;
	};
	inputSchema: {
		[x: string]: unknown;
		type: 'object';
		properties?: { [x: string]: unknown } | undefined;
		required?: string[] | undefined;
	};
} = {
	name: 'ads_get_lint_rules',
	description: `Explain or fix an ADS Constellation ESLint finding. Returns rule docs with examples and fixes when available. Use \`exactName\` for a known rule ID, \`terms\` to search, or omit terms for the full catalog. Run ESLint separately to verify a fix.`,
	annotations: {
		title: 'Get ADS ESLint rule docs',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: true,
	},
	inputSchema: zodToJsonSchema(getLintRulesInputSchema),
};
