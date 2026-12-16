import type { Tool } from '@modelcontextprotocol/sdk/types.js';

import { zodToJsonSchema } from '../../helpers/zod-to-json-schema';
import { migrationGuidesInputSchema } from './migration-guides-input-schema';

export const listMigrationGuidesTool: Tool = {
	name: 'ads_migration_guides',
	description: `Returns the ADS migration guide for a known package or API change, with before/after examples, best practices, and links. Choose a \`migration\` ID and its matching \`description\` label from the input schema.`,
	annotations: {
		title: 'ADS Migration Guides',
		readOnlyHint: true,
		destructiveHint: false,
		idempotentHint: true,
		openWorldHint: false,
	},
	inputSchema: zodToJsonSchema(migrationGuidesInputSchema),
};
