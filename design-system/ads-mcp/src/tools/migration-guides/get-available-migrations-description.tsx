import { migrationRegistry } from '@atlaskit/ads-ai-tooling-content/migration-registry';

/**
 * Formats the migration labels exposed by the input schema.
 */
export const getAvailableMigrationsDescription = (): string[] => {
	return Object.values(migrationRegistry).map((m) => `- "${m.id}": ${m.description}`);
};
