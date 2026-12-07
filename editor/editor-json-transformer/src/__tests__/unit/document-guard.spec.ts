import { isJSONDocNode } from '../../main';

describe('isJSONDocNode', () => {
	it.each([
		{ type: 'doc', content: [] },
		{ type: 'doc', version: 1, content: [{ type: 'paragraph' }] },
	])('accepts an ADF document envelope %j', (value) => {
		expect(isJSONDocNode(value)).toBe(true);
	});

	it.each([
		{ input: null },
		{ input: 'doc' },
		{ input: [] },
		{ input: { type: 'paragraph', content: [] } },
		{ input: { type: 'doc' } },
		{ input: { type: 'doc', content: null } },
		{ input: { type: 'doc', version: '1', content: [] } },
	])('rejects an invalid envelope $input', ({ input }) => {
		expect(isJSONDocNode(input)).toBe(false);
	});
});
