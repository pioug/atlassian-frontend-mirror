import { tokens } from '@atlaskit/tokens/token-metadata';

import { getAllTokensTool } from '../../src/tools/get-all-tokens/get-all-tokens-tool';

describe('ads_get_all_tokens tool', () => {
	it('lists the real tokens with their unchanged canonical descriptions', async () => {
		const { content } = await getAllTokensTool();
		expect(content).toHaveLength(tokens.length);
		content.forEach((tokenResult, index) => {
			const sourceToken = tokens[index];
			expect(tokenResult.type).toBe('text');
			expect(JSON.parse(tokenResult.text)).toEqual({
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
				name: sourceToken.name,
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
				description: sourceToken.description,
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
				exampleValue: sourceToken.exampleValue,
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
				usageGuidelines: sourceToken.usageGuidelines,
			});
		});
	});
});
