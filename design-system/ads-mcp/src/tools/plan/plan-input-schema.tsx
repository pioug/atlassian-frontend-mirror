import { z } from 'zod';

import { searchTermsSchema, type SearchTermsSchema } from '../../helpers/search-terms-schema';

type SearchTerms = z.ZodDefault<SearchTermsSchema>;

type PlanInputShape = {
	tokens: SearchTerms;
	icons: SearchTerms;
	components: SearchTerms;
	atlaskitComponents: SearchTerms;
	limit: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
};

export const planInputSchema: z.ZodObject<PlanInputShape> = z.object({
	tokens: searchTermsSchema
		.default([])
		.describe(
			'ADS design token terms, as one string or an array. Omit when tokens are outside the task.',
		),
	icons: searchTermsSchema.default([]).describe('ADS icon terms, as one string or an array.'),
	components: searchTermsSchema
		.default([])
		.describe('Canonical ADS component terms, as one string or an array.'),
	atlaskitComponents: searchTermsSchema
		.default([])
		.describe(
			'Terms for non-ADS components. Use when canonical ADS has no match or when looking for a named non-ADS package.',
		),
	limit: z.number().default(2).describe('Maximum matches per term in each category.').optional(),
});
