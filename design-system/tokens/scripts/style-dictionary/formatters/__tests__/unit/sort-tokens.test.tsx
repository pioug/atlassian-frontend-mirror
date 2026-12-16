import type { TransformedToken } from 'style-dictionary';

import sortTokens from '../../../sort-tokens';

type Group = 'spacing' | 'paint' | 'fontWeight' | 'palette' | 'typography';
type PaletteCategory =
	| 'red'
	| 'orange'
	| 'yellow'
	| 'green'
	| 'teal'
	| 'blue'
	| 'purple'
	| 'magenta'
	| 'gray'
	| 'light mode neutral'
	| 'dark mode neutral'
	| 'opacity';

const fakeToken = (
	tokenName: string,
	options?: {
		group?: Group;
		category?: PaletteCategory;
	},
): TransformedToken => {
	const attributes = {
		group: options?.group || '',
		category: options?.category || '',
	};

	return {
		name: tokenName,
		path: tokenName.split('.'),
		isSource: false,
		filePath: '',
		attributes,
		original: {
			attributes,
			value: '',
		},
		value: "#ff4'",
	};
};

const fakeTokens = (
	tokenNames: string[] | Array<{ name: string; category: PaletteCategory }>,
	options?: { group?: Group },
) =>
	sortTokens(
		tokenNames.map((tokenName) =>
			fakeToken(typeof tokenName === 'string' ? tokenName : tokenName.name, {
				...options,
				category: typeof tokenName === 'string' ? undefined : tokenName.category,
			}),
		),
	);

describe('sortTokens', () => {
	it('sorts tokens by root paths using a predefined order', () => {
		const result = fakeTokens(['elevation.foo', 'opacity.bar', 'color.baz']);
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[0].name).toEqual('color.baz');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[1].name).toEqual('elevation.foo');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[2].name).toEqual('opacity.bar');
	});

	it('sorts tokens by subpaths using a predefined order', () => {
		const result = fakeTokens(['color.link', 'color.accent.red', 'color.text']);
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[0].name).toEqual('color.text');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[1].name).toEqual('color.link');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[2].name).toEqual('color.accent.red');
	});

	it('sorts tokens by path length', () => {
		const result = fakeTokens(['foo.bar.baz', 'foo', 'foo.bar']);
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[0].name).toEqual('foo');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[1].name).toEqual('foo.bar');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[2].name).toEqual('foo.bar.baz');
	});

	it('sorts token number values from smallest to largest', () => {
		const result = fakeTokens([
			'foo.size.050',
			'foo.size.100',
			'foo.size.075',
			'foo.size.1000',
			'foo.size.025',
			'foo.size.0',
		]);
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[0].name).toEqual('foo.size.0');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[1].name).toEqual('foo.size.025');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[2].name).toEqual('foo.size.050');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[3].name).toEqual('foo.size.075');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[4].name).toEqual('foo.size.100');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(result[5].name).toEqual('foo.size.1000');
	});

	describe('semantic tokens', () => {
		it('are sorted in the correct predefined order', () => {
			const result = fakeTokens([
				'foo.danger',
				'foo.success',
				'foo.warning',
				'foo.information',
				'foo.brand',
				'foo.discovery',
			]);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('foo.brand');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('foo.danger');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('foo.warning');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[3].name).toEqual('foo.success');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[4].name).toEqual('foo.discovery');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[5].name).toEqual('foo.information');
		});

		it('are grouped with children', () => {
			const result = fakeTokens([
				'background.danger',
				'background.danger.bold.hovered',
				'background.warning',
				'background.danger.bold',
				'zoo.zar',
				'ahh.baz',
				'background.danger.hovered',
			]);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('ahh.baz');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('background.danger');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('background.danger.hovered');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[3].name).toEqual('background.danger.bold');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[4].name).toEqual('background.danger.bold.hovered');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[5].name).toEqual('background.warning');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[6].name).toEqual('zoo.zar');
		});

		it('are sorted after non-semantic tokens', () => {
			const result = fakeTokens(['foo.information', 'foo.bar', 'foo.brand']);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('foo.bar');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('foo.brand');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('foo.information');
		});
	});

	describe('color tokens', () => {
		it('are sorted in the correct predefined order for paint tokens', () => {
			const result = fakeTokens(
				[
					'foo.bar.gray',
					'foo.bar.orange',
					'foo.bar.purple',
					'foo.bar.magenta',
					'foo.bar.green',
					'foo.bar.blue',
					'foo.bar.red',
					'foo.bar.yellow',
					'foo.bar.teal',
				],
				{ group: 'paint' },
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('foo.bar.red');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('foo.bar.orange');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('foo.bar.yellow');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[3].name).toEqual('foo.bar.green');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[4].name).toEqual('foo.bar.teal');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[5].name).toEqual('foo.bar.blue');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[6].name).toEqual('foo.bar.purple');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[7].name).toEqual('foo.bar.magenta');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[8].name).toEqual('foo.bar.gray');
		});

		it('are not sorted by color for non-paint tokens', () => {
			const result = fakeTokens([
				'foo.bar.blue',
				'foo.bar.orange',
				'foo.bar.yellow',
				'foo.bar.magenta',
				'foo.bar.gray',
				'foo.bar.teal',
				'foo.bar.green',
				'foo.bar.red',
				'foo.bar.purple',
			]);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).not.toEqual('foo.bar.red');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[8].name).not.toEqual('foo.bar.gray');
		});

		it('are sorted after non-color tokens', () => {
			const result = fakeTokens(['foo.bar.red', 'foo.bar.baz', 'foo.bar.blue'], { group: 'paint' });
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('foo.bar.baz');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('foo.bar.red');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('foo.bar.blue');
		});
	});

	describe('emphasis tokens', () => {
		it('are sorted from subtlest to boldest', () => {
			const result = fakeTokens(['boldest', 'bold', 'subtle', 'subtler', 'bolder', 'subtlest']);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('subtlest');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('subtler');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('subtle');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[3].name).toEqual('bold');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[4].name).toEqual('bolder');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[5].name).toEqual('boldest');
		});

		it('are sorted after non-emphasis tokens', () => {
			const result = fakeTokens(['foo.bold', 'foo.bar', 'foo.subtle']);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('foo.bar');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('foo.subtle');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('foo.bold');
		});

		it('are not sorted for fontWeight tokens (to avoid `font-weight: bold` naming conflicts)', () => {
			const result = fakeTokens(['boldest', 'bold', 'subtle', 'subtler', 'bolder', 'subtlest'], {
				group: 'fontWeight',
			});
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).not.toEqual('subtlest');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[5].name).not.toEqual('boldest');
		});
	});

	describe('palette tokens', () => {
		it('are sorted in the correct predefined order for groups', () => {
			const result = fakeTokens(
				[
					{ name: 'color.palette.Gray100', category: 'gray' },
					{ name: 'color.palette.Yellow100', category: 'yellow' },
					{
						name: 'color.palette.Opacity100',
						category: 'opacity',
					},
					{
						name: 'color.palette.DarkNeutral100',
						category: 'dark mode neutral',
					},
					{ name: 'color.palette.Green100', category: 'green' },
					{ name: 'color.palette.Orange100', category: 'orange' },
					{ name: 'color.palette.Magenta100', category: 'magenta' },
					{ name: 'color.palette.Neutral100', category: 'light mode neutral' },
					{ name: 'color.palette.Blue100', category: 'blue' },
					{ name: 'color.palette.Purple100', category: 'purple' },
					{ name: 'color.palette.Teal100', category: 'teal' },
					{ name: 'color.palette.Red100', category: 'red' },
				],
				{ group: 'palette' },
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('color.palette.Red100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('color.palette.Orange100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('color.palette.Yellow100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[3].name).toEqual('color.palette.Green100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[4].name).toEqual('color.palette.Teal100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[5].name).toEqual('color.palette.Blue100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[6].name).toEqual('color.palette.Purple100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[7].name).toEqual('color.palette.Magenta100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[8].name).toEqual('color.palette.Gray100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[9].name).toEqual('color.palette.Neutral100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[10].name).toEqual('color.palette.DarkNeutral100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[11].name).toEqual('color.palette.Opacity100');
		});

		it('are sorted by numerical value', () => {
			const result = fakeTokens(
				[
					{ name: 'color.palette.Green1000', category: 'green' },
					{ name: 'color.palette.Green1', category: 'green' },
					{ name: 'color.palette.Green500', category: 'green' },
				],
				{ group: 'palette' },
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('color.palette.Green1');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('color.palette.Green500');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('color.palette.Green1000');
		});

		it('numerical value sorting accounts for negative numbers', () => {
			const result = fakeTokens(
				[
					{ name: 'color.palette.Red100', category: 'red' },
					{ name: 'color.palette.Red-50', category: 'red' },
					{ name: 'color.palette.Red-1000', category: 'red' },
				],
				{ group: 'palette' },
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('color.palette.Red-1000');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('color.palette.Red-50');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('color.palette.Red100');
		});

		it('are sorted with alpha tokens after solid equivalents', () => {
			const result = fakeTokens(
				[
					{ name: 'color.palette.Blue100A', category: 'blue' },
					{ name: 'color.palette.Blue100', category: 'blue' },
				],
				{ group: 'palette' },
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('color.palette.Blue100');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('color.palette.Blue100A');
		});
	});

	describe('typography tokens', () => {
		it('are sorted from largest to smallest', () => {
			const result = fakeTokens(
				['font.medium', 'font.large', 'font.xxlarge', 'font.xxsmall', 'font.small'],
				{ group: 'typography' },
			);
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('font.xxlarge');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('font.large');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('font.medium');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[3].name).toEqual('font.small');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[4].name).toEqual('font.xxsmall');
		});

		it('are sorted heading -> body -> code', () => {
			const result = fakeTokens(['font.body', 'font.code', 'font.heading'], {
				group: 'typography',
			});
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[0].name).toEqual('font.heading');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[1].name).toEqual('font.body');
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(result[2].name).toEqual('font.code');
		});
	});
});
