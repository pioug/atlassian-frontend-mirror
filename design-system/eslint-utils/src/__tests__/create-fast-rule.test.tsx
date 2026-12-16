import { createFastRule } from '../create-fast-rule';

type Context = { filename: string };
type Nodes = { Identifier: { name: string } };

const createCountingRule = () => {
	const seen: { filename: string; identifiers: string[] }[] = [];
	const rule = createFastRule<{ filename: string; identifiers: string[] }, string, Context, Nodes>({
		meta: 'meta',
		file: (context) =>
			!context.filename.endsWith('.skip.ts') && { filename: context.filename, identifiers: [] },
		visit: {
			Identifier: (node, state) => {
				state.identifiers.push(node.name);
				seen.push({ filename: state.filename, identifiers: [...state.identifiers] });
			},
		},
	});
	return { rule, seen };
};

describe('createFastRule', () => {
	it('gives each file its own state under oxlint, which creates the rule once', () => {
		const { rule, seen } = createCountingRule();
		const context = { filename: 'a.ts' };
		const visitor = rule.createOnce(context);

		expect(visitor.before()).toBe(true);
		// @ts-expect-error - FUN-1770 TS2722: noUncheckedIndexedAccess diagnostics at this line
		visitor.Identifier({ name: 'a' });
		// @ts-expect-error - FUN-1770 TS2722: noUncheckedIndexedAccess diagnostics at this line
		visitor.Identifier({ name: 'b' });
		context.filename = 'b.ts';
		expect(visitor.before()).toBe(true);
		// @ts-expect-error - FUN-1770 TS2722: noUncheckedIndexedAccess diagnostics at this line
		visitor.Identifier({ name: 'c' });
		context.filename = 'c.skip.ts';
		expect(visitor.before()).toBe(false);

		expect(seen).toEqual([
			{ filename: 'a.ts', identifiers: ['a'] },
			{ filename: 'a.ts', identifiers: ['a', 'b'] },
			{ filename: 'b.ts', identifiers: ['c'] },
		]);
	});

	it('creates a listener per file for ESLint', () => {
		const { rule, seen } = createCountingRule();
		// @ts-expect-error - FUN-1770 TS2722: noUncheckedIndexedAccess diagnostics at this line
		rule.create({ filename: 'a.ts' }).Identifier({ name: 'a' });

		expect(seen).toEqual([{ filename: 'a.ts', identifiers: ['a'] }]);
		expect(rule.create({ filename: 'a.skip.ts' })).toEqual({});
	});

	it('keeps the rule meta', () => {
		expect(createCountingRule().rule.meta).toBe('meta');
	});
});
