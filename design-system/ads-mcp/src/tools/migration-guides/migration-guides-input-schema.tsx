import { z } from 'zod';

import { getAvailableMigrationIds } from './get-available-migration-ids';
import { getAvailableMigrationsDescription } from './get-available-migrations-description';

const migrationIds = getAvailableMigrationIds();
const migrationDescriptions = getAvailableMigrationsDescription();

export const migrationGuidesInputSchema: z.ZodObject<
	{
		migration: z.ZodEnum<[string]>;
		description: z.ZodEnum<[string]>;
	},
	'strip',
	z.ZodTypeAny,
	{
		migration: string;
		description: string;
	},
	{
		migration: string;
		description: string;
	}
> = z.object({
	migration: z
		.enum(migrationIds as [string])
		.describe('Choose the ID of the guide you want from this enum.'),
	description: z
		.enum(migrationDescriptions as [string])
		.describe('Choose the enum entry whose quoted ID matches `migration`.'),
});
