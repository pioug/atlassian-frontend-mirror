import fs from 'fs';
import path from 'path';

// The lint rule `@atlaskit/editor/tmp-editor-deprecated-standalone-copy-in-sync` only sees the files
// a change touches. This test checks every file in `src/legacy` on each run, so it also fails when
// an editor-core original is deleted or renamed, a copy is deleted, or a copy is swapped for a shim.

const LEGACY_ROOT = path.resolve(__dirname, '../../legacy');
const EDITOR_CORE_ROOT = path.resolve(__dirname, '../../../../editor-core');

// Each of these must be byte-identical to the file at the same path under `editor-core/src`.
const COPIES = [
	'create-editor/create-universal-preset.ts',
	'create-editor/preset-utils.ts',
	'editor.tsx',
	'preset-universal.ts',
	'presets/default-preset-type.ts',
	'presets/default.ts',
	'presets/universal.ts',
	'presets/useUniversalPreset.ts',
	'types/editor-onchange.ts',
	'types/editor-props.ts',
	'types/extension-config.ts',
	'utils/editorDeprecationWarnings.ts',
	'utils/is-full-page.ts',
];

// Each of these stands in for an editor-core internal that is not copied. It may only re-export
// from the one public `@atlaskit/editor-core` entry point listed.
const SHIMS: Record<string, string> = {
	'actions/index.ts': '@atlaskit/editor-core/actions',
	'composable-editor.ts': '@atlaskit/editor-core/composable-editor',
	'create-editor/create-plugins-list.ts': '@atlaskit/editor-core/create-plugins-list',
	'utils/feature-flags-from-props.ts': '@atlaskit/editor-core/feature-flags-from-props',
	'version-wrapper.ts': '@atlaskit/editor-core/version-wrapper',
};

const COMMENTS = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/gu;

const listFiles = (directory: string): string[] =>
	fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
		const entryPath = path.join(directory, entry.name);
		return entry.isDirectory() ? listFiles(entryPath) : [entryPath];
	});

const read = (filePath: string) => fs.readFileSync(filePath, 'utf8');

describe('src/legacy', () => {
	it('holds exactly the listed copies and shims', () => {
		const files = listFiles(LEGACY_ROOT).map((filePath) =>
			path.relative(LEGACY_ROOT, filePath).split(path.sep).join('/'),
		);

		expect(files.sort()).toEqual([...COPIES, ...Object.keys(SHIMS)].sort());
	});

	it.each(COPIES)('%s is identical to its editor-core original', (file) => {
		const original = read(path.join(EDITOR_CORE_ROOT, 'src', file));

		expect(read(path.join(LEGACY_ROOT, file))).toBe(original);
	});

	it.each(Object.entries(SHIMS))('%s only re-exports from %s', (file, entryPoint) => {
		const code = read(path.join(LEGACY_ROOT, file)).replace(COMMENTS, '');
		const reExports = code.match(/export\s+(?:type\s+)?\{[^}]*\}\s+from\s+'[^']*';/gu) ?? [];

		expect(reExports.length).toBeGreaterThan(0);
		expect(reExports.map((statement) => statement.match(/from\s+'([^']*)'/u)?.[1])).toEqual(
			reExports.map(() => entryPoint),
		);
		expect(reExports.reduce((rest, statement) => rest.replace(statement, ''), code).trim()).toBe(
			'',
		);
	});

	it.each(Object.values(SHIMS))('%s is a public editor-core entry point', (entryPoint) => {
		const { exports: entryPoints } = JSON.parse(read(path.join(EDITOR_CORE_ROOT, 'package.json')));

		expect(entryPoints).toHaveProperty([entryPoint.replace('@atlaskit/editor-core', '.')]);
	});
});
