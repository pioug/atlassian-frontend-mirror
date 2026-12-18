import path from 'path';

import {
	extractBuilders,
	type Registration,
	reportFor,
	toTable,
} from '../extract-preset-plugin-mapping';

const IMPORTS = `
import { EditorPresetBuilder } from '@atlaskit/editor-common/preset/builder';
import type { OnePluginOptions } from '@atlaskit/editor-plugins/one';
import { onePlugin } from '@atlaskit/editor-plugins/one';
import { twoPlugin } from '@atlaskit/editor-plugins/two';
import { isFullPage as fullPageCheck } from '../utils/is-full-page';
import { createBasePreset } from './base';
`;

/** The entries of the only builder chain in a preset whose function body is `body`. */
const entriesOf = (body: string) => {
	const builders = extractBuilders(
		`${IMPORTS}
export function createPreset(options: { appearance?: string; one?: OnePluginOptions; two?: boolean }) {
${body}
}`,
	);
	expect(builders).toHaveLength(1);
	return builders[0]?.entries ?? [];
};

describe('extractBuilders', () => {
	describe('registration forms', () => {
		it('reads .add(plugin)', () => {
			expect(entriesOf('return new EditorPresetBuilder().add(onePlugin);')).toEqual([
				{
					kind: 'registration',
					method: 'add',
					plugin: 'onePlugin',
					module: '@atlaskit/editor-plugins/one',
					options: null,
					optionsRefs: [],
					condition: 'always',
					conditionRefs: [],
					location: { line: 10, column: 34 },
				},
			]);
		});

		it('reads .add([plugin, options])', () => {
			expect(
				entriesOf('return new EditorPresetBuilder().add([onePlugin, options.one || {}]);'),
			).toEqual([
				expect.objectContaining({
					plugin: 'onePlugin',
					options: 'options.one || {}',
					optionsRefs: ['options.one'],
					condition: 'always',
				}),
			]);
		});

		it('reads .add([plugin]) as a plugin without options', () => {
			expect(entriesOf('return new EditorPresetBuilder().add([onePlugin]);')).toEqual([
				expect.objectContaining({ plugin: 'onePlugin', options: null }),
			]);
		});

		it('reads .maybeAdd(plugin, condition)', () => {
			expect(
				entriesOf('return new EditorPresetBuilder().maybeAdd(twoPlugin, Boolean(options.two));'),
			).toEqual([
				expect.objectContaining({
					method: 'maybeAdd',
					plugin: 'twoPlugin',
					module: '@atlaskit/editor-plugins/two',
					options: null,
					condition: 'Boolean(options.two)',
					conditionRefs: ['options.two'],
				}),
			]);
		});

		it('reads .maybeAdd([plugin, options], condition)', () => {
			expect(
				entriesOf(`return new EditorPresetBuilder().maybeAdd(
	[onePlugin, { ...options.one, flag: true }],
	Boolean(options.one?.enabled ?? options.two),
);`),
			).toEqual([
				expect.objectContaining({
					plugin: 'onePlugin',
					options: '{ ...options.one, flag: true }',
					optionsRefs: ['options.one'],
					condition: 'Boolean(options.one?.enabled ?? options.two)',
					conditionRefs: ['options.one.enabled', 'options.two'],
				}),
			]);
		});

		it('reads through type assertions', () => {
			expect(
				entriesOf('return new EditorPresetBuilder().add([onePlugin as any, options.one!]);'),
			).toEqual([expect.objectContaining({ plugin: 'onePlugin', options: 'options.one!' })]);
		});

		it('keeps the source text exactly, with tabs', () => {
			const [entry] = entriesOf(
				'\treturn new EditorPresetBuilder().add([\n\t\tonePlugin,\n\t\t{\n\t\t\ta: options.one,\n\t\t},\n\t]);',
			);
			expect((entry as Registration).options).toBe('{\n\t\t\ta: options.one,\n\t\t}');
		});

		it('lists a chain in source order and counts it', () => {
			const [builder] = extractBuilders(`${IMPORTS}
export const createPreset = (options: { two?: boolean }) =>
	new EditorPresetBuilder()
		.add(onePlugin)
		.maybeAdd(twoPlugin, options.two)
		.add(missingPlugin)
		.add([onePlugin, 1]);`);
			expect(builder?.function).toBe('createPreset');
			expect(builder?.base).toEqual({ kind: 'new' });
			expect(
				builder?.entries.map((entry) =>
					entry.kind === 'registration' ? entry.plugin : entry.kind,
				),
			).toEqual(['onePlugin', 'twoPlugin', 'unresolved', 'onePlugin']);
			expect(builder?.counts).toEqual({ always: 2, conditional: 1, unresolved: 1 });
		});
	});

	describe('references', () => {
		const refsOf = (body: string) => {
			const [entry] = entriesOf(body);
			return (entry as Registration).optionsRefs;
		};

		it('follows a local variable to the parameters it is computed from', () => {
			expect(
				refsOf(`const isFullPage = fullPageCheck(options.appearance);
const docking = isFullPage ? 'none' : 'top';
return new EditorPresetBuilder().add([onePlugin, { docking, isFullPage }]);`),
			).toEqual(['options.appearance']);
		});

		it('follows a local function, without its own parameters', () => {
			expect(
				refsOf(`const hasTwo = (options?: { two?: boolean }) => Boolean(options && fallback.two);
const fallback = options.one;
return new EditorPresetBuilder().add([onePlugin, hasTwo(options.two)]);`),
			).toEqual(['options.one', 'options.two']);
		});

		it('lists a parameter that is handed over whole', () => {
			expect(
				refsOf('return new EditorPresetBuilder().add([onePlugin, fullPageCheck(options)]);'),
			).toEqual(['options']);
		});

		it('leaves out method names, property keys, imports and globals', () => {
			expect(
				refsOf(`return new EditorPresetBuilder().add([
	onePlugin,
	{ two: options.one.items.includes(String(fullPageCheck)), [options.two]: undefined },
]);`),
			).toEqual(['options.one.items', 'options.two']);
		});

		it('stops a path at a computed member', () => {
			expect(
				refsOf('return new EditorPresetBuilder().add([onePlugin, options.one[options.two].deep]);'),
			).toEqual(['options.one', 'options.two']);
		});

		it('reads destructured parameters', () => {
			const [builder] = extractBuilders(`${IMPORTS}
export default function ({ appearance, props }: { appearance?: string; props: { two?: boolean } }) {
	return new EditorPresetBuilder().maybeAdd([onePlugin, { appearance }], Boolean(props.two));
}`);
			expect(builder?.function).toBe('default');
			expect(builder?.entries).toEqual([
				expect.objectContaining({ optionsRefs: ['appearance'], conditionRefs: ['props.two'] }),
			]);
		});
	});

	describe('what a chain starts from', () => {
		it('follows a variable to the preset another function returns', () => {
			const [builder] = extractBuilders(`${IMPORTS}
export function createPreset(props: { one?: object; two?: boolean }) {
	const basePreset = createBasePreset({ ...props, one: { ...props.one, two: props.two }, props });
	const finalPreset = basePreset.add(onePlugin);
	return finalPreset;
}`);
			expect(builder?.base).toEqual({
				kind: 'call',
				callee: 'createBasePreset',
				module: './base',
				location: { line: 10, column: 21 },
				argument: null,
				properties: [
					{ name: '...', value: 'props', refs: ['props'] },
					{
						name: 'one',
						value: '{ ...props.one, two: props.two }',
						refs: ['props.one', 'props.two'],
					},
					{ name: 'props', value: 'props', refs: ['props'] },
				],
			});
			expect(builder?.entries).toHaveLength(1);
		});

		it('keeps the argument of a base call that is not an object literal', () => {
			const [builder] = extractBuilders(`${IMPORTS}
export const createPreset = (props: object) => createBasePreset(props).add(onePlugin);`);
			expect(builder?.base).toEqual(
				expect.objectContaining({ kind: 'call', argument: 'props', properties: null }),
			);
		});

		it('reads a chain outside a function', () => {
			const [builder] = extractBuilders(
				`${IMPORTS}\nexport const preset = new EditorPresetBuilder().add(onePlugin);`,
			);
			expect(builder?.function).toBe('<module>');
			expect(builder?.entries).toHaveLength(1);
		});

		it('ignores .add on another class', () => {
			expect(
				extractBuilders(`const excludes = new Set<string>();\nexcludes.add('codeBlock');`),
			).toEqual([]);
		});
	});

	describe('unresolved', () => {
		it.each([
			[
				'a plugin that is not imported',
				'.add(localPlugin)',
				'localPlugin is not imported in this file',
			],
			[
				'a plugin chosen by an expression',
				'.add(options.two ? onePlugin : twoPlugin)',
				'The first argument is not a plugin identifier or a [plugin, options] pair',
			],
			[
				'a spread of plugins',
				'.add(...plugins)',
				'The first argument is not a plugin identifier or a [plugin, options] pair',
			],
			[
				'a pair with more than two elements',
				'.add([onePlugin, 1, 2])',
				'The first argument is not a plugin identifier or a [plugin, options] pair',
			],
			[
				'spread options',
				'.add([onePlugin, ...rest])',
				'The plugin options are not a single expression',
			],
			[
				'.maybeAdd without a condition',
				'.maybeAdd(onePlugin)',
				'Unexpected number of arguments for .maybeAdd()',
			],
			[
				'.add with a condition',
				'.add(onePlugin, true)',
				'Unexpected number of arguments for .add()',
			],
		])('reports %s', (_name, call, reason) => {
			expect(entriesOf(`return new EditorPresetBuilder()\n\t${call};`)).toEqual([
				{
					kind: 'unresolved',
					reason,
					source: expect.stringContaining(call),
					location: { line: 11, column: 3 },
				},
			]);
		});

		it('reports a chain that starts from something it cannot follow, and still lists its entries', () => {
			const [builder] = extractBuilders(`${IMPORTS}
export const createPreset = (builder: EditorPresetBuilder) => builder.add(onePlugin);`);
			expect(builder?.base).toEqual({
				kind: 'unresolved',
				reason: 'The chain does not start from a new builder or a function call',
				source: 'builder',
				location: { line: 9, column: 63 },
			});
			expect(builder?.entries).toEqual([expect.objectContaining({ plugin: 'onePlugin' })]);
			expect(builder?.counts).toEqual({ always: 1, conditional: 0, unresolved: 1 });
		});
	});
});

describe('the presets in this package', () => {
	const packageRoot = path.join(__dirname, '../..');
	const reports = ['default', 'universal'].map((name) =>
		reportFor(
			name,
			path.join(packageRoot, `src/legacy/presets/${name}.ts`),
			path.join(packageRoot, `../editor-core/src/presets/${name}.ts`),
			packageRoot,
		),
	);

	it('are read without anything unresolved', () => {
		for (const { builders } of reports) {
			expect(builders).toHaveLength(1);
			expect(builders[0]?.counts.unresolved).toBe(0);
			expect(builders[0]?.entries.length).toBeGreaterThan(0);
		}
		expect(reports.map(({ file }) => file)).toEqual([
			'src/legacy/presets/default.ts',
			'src/legacy/presets/universal.ts',
		]);
	});

	it('gives the same output on each run', () => {
		expect(
			reportFor(
				'default',
				path.join(packageRoot, 'src/legacy/presets/default.ts'),
				path.join(packageRoot, 'missing.ts'),
				packageRoot,
			),
		).toEqual({
			...reports[0],
			comparedWith: {
				file: 'missing.ts',
				exists: false,
				sourceIdentical: null,
				mappingIdentical: null,
			},
		});
	});

	it('prints one table row for each entry', () => {
		const rows = toTable(reports)
			.split('\n')
			.filter((line) => /^\| \d/u.test(line));
		expect(rows).toHaveLength(
			reports.reduce((total, { builders }) => total + (builders[0]?.entries.length ?? 0), 0),
		);
		expect(rows[0]).toContain(
			'| featureFlagsPlugin | @atlaskit/editor-plugins/feature-flags | always |',
		);
	});
});
