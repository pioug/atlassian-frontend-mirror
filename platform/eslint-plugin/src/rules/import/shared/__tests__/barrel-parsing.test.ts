import { mayContainReExportsFromOtherFiles, parseBarrelExports } from '../barrel-parsing';
import type { DirectoryEntry, FileSystem } from '../types';

function createMockFs(files: Record<string, string>) {
	const mtimes = new Map<string, number>();
	for (const p of Object.keys(files)) {
		mtimes.set(p, 100);
	}

	const counters = {
		readFileSync: 0,
		readFileSyncPaths: [] as string[],
		statSync: 0,
	};

	const fs: FileSystem = {
		existsSync(path: string): boolean {
			return path in files;
		},
		readFileSync(path: string): string {
			counters.readFileSync++;
			counters.readFileSyncPaths.push(path);
			if (!(path in files)) {
				throw new Error(`ENOENT: ${path}`);
			}
			// @ts-expect-error - TS2322 - Type is not assignable.
			return files[path];
		},
		realpathSync(path: string): string {
			return path;
		},
		statSync(path: string): { isFile(): boolean; mtimeMs?: number } {
			counters.statSync++;
			return {
				isFile: () => path in files,
				mtimeMs: mtimes.get(path) ?? 0,
			};
		},
		readdirSync(_path: string, _options: { withFileTypes: true }): DirectoryEntry[] {
			return [];
		},
		execSync(_command: string): string | null {
			return null;
		},
		cache: {},
	};

	return {
		fs,
		counters,
		setMtimeMs(path: string, mtimeMs: number) {
			mtimes.set(path, mtimeMs);
		},
		setContent(path: string, content: string) {
			files[path] = content;
		},
	};
}

describe('barrel-parsing / parseBarrelExports local import re-exports', () => {
	it('only resolves local imports that are re-exported', () => {
		const barrelFilePath = '/repo/index.ts';
		const mock = createMockFs({
			[barrelFilePath]: [
				"import { used } from './used';",
				"import { unused } from './unused-barrel';",
				'',
				'export { used };',
			].join('\n'),
			'/repo/used.ts': 'export const used = 1;\n',
			'/repo/unused-barrel.ts': "export { expensive } from './expensive';\n",
			'/repo/expensive.ts': 'export const expensive = 2;\n',
		});

		const exports = parseBarrelExports({ barrelFilePath, fs: mock.fs });

		expect(exports.get('used')?.path).toBe('/repo/used.ts');
		expect(exports.has('unused')).toBe(false);
		expect(mock.counters.readFileSyncPaths).toEqual([barrelFilePath, '/repo/used.ts']);
	});

	it('marks local re-exports from import type declarations as type-only', () => {
		const barrelFilePath = '/repo/index.ts';
		const mock = createMockFs({
			[barrelFilePath]: [
				"import type { UsedClass } from './types';",
				'',
				'export { UsedClass };',
			].join('\n'),
			'/repo/types.ts': 'export class UsedClass {}\n',
		});

		const exports = parseBarrelExports({ barrelFilePath, fs: mock.fs });

		expect(exports.get('UsedClass')).toEqual(
			expect.objectContaining({
				path: '/repo/types.ts',
				isTypeOnly: true,
			}),
		);
	});

	it('resolves default export assignments that forward imported bindings', () => {
		const barrelFilePath = '/repo/index.ts';
		const mock = createMockFs({
			[barrelFilePath]: [
				"import FeedbackCollector from './components/FeedbackCollector';",
				'',
				'export default FeedbackCollector;',
			].join('\n'),
			'/repo/components/FeedbackCollector.tsx': [
				'const FeedbackCollector = () => null;',
				'',
				'export default FeedbackCollector;',
			].join('\n'),
		});

		const exports = parseBarrelExports({ barrelFilePath, fs: mock.fs });

		expect(exports.get('default')).toEqual(
			expect.objectContaining({
				path: '/repo/components/FeedbackCollector.tsx',
				isTypeOnly: false,
				originalName: 'default',
			}),
		);
	});
});

describe('barrel-parsing / parseBarrelExports caching', () => {
	it('memoizes barrel exports by file path and mtime', () => {
		const barrelFilePath = '/repo/index.ts';
		const mock = createMockFs({
			[barrelFilePath]: "export { foo } from './foo';\n",
			'/repo/foo.ts': 'export const foo = 1;\n',
		});

		const exports1 = parseBarrelExports({ barrelFilePath, fs: mock.fs });
		const readsAfterFirst = mock.counters.readFileSync;
		const exports2 = parseBarrelExports({ barrelFilePath, fs: mock.fs });

		expect(exports1.get('foo')?.path).toBe('/repo/foo.ts');
		// Same map ref indicates memoization
		expect(exports2).toBe(exports1);
		// Second call should not re-read the barrel file
		expect(mock.counters.readFileSync).toBe(readsAfterFirst);
	});

	it('recomputes barrel exports when mtime changes', () => {
		const barrelFilePath = '/repo/index.ts';
		const mock = createMockFs({
			[barrelFilePath]: "export { foo } from './foo';\n",
			'/repo/foo.ts': 'export const foo = 1;\n',
			'/repo/bar.ts': 'export const bar = 2;\n',
		});

		const exports1 = parseBarrelExports({ barrelFilePath, fs: mock.fs });
		const readsAfterFirst = mock.counters.readFileSync;

		// Change the barrel content and bump mtime
		mock.setContent(barrelFilePath, "export { bar } from './bar';\n");
		mock.setMtimeMs(barrelFilePath, 200);

		const exports2 = parseBarrelExports({ barrelFilePath, fs: mock.fs });
		expect(exports2).not.toBe(exports1);
		expect(exports2.get('bar')?.path).toBe('/repo/bar.ts');
		expect(mock.counters.readFileSync).toBeGreaterThan(readsAfterFirst);
	});

	it('skips parsing leaf nested modules and invalidates non-barrel cache when mtime changes', () => {
		const barrelFilePath = '/repo/index.ts';
		const mock = createMockFs({
			[barrelFilePath]: "export { foo } from './foo';\n",
			'/repo/foo.ts': "import React from 'react';\nexport const foo = () => React;\n",
			'/repo/deep.ts': 'export const foo = 2;\n',
		});

		const exports1 = parseBarrelExports({ barrelFilePath, fs: mock.fs });
		expect(exports1.get('foo')?.path).toBe('/repo/foo.ts');
		// Leaf module recorded in nonBarrelMtimeByPath without polluting barrelExportsByPath
		expect(mock.fs.cache.nonBarrelMtimeByPath?.get('/repo/foo.ts')).toBe(100);
		expect(mock.fs.cache.barrelExportsByPath?.has('/repo/foo.ts')).toBe(false);

		// Turn '/repo/foo.ts' into a nested barrel and bump mtimes
		mock.setContent('/repo/foo.ts', "export { foo } from './deep';\n");
		mock.setMtimeMs('/repo/foo.ts', 200);
		mock.setMtimeMs(barrelFilePath, 200);

		const exports2 = parseBarrelExports({ barrelFilePath, fs: mock.fs });
		expect(exports2.get('foo')?.path).toBe('/repo/deep.ts');
	});
});

describe('barrel-parsing / mayContainReExportsFromOtherFiles', () => {
	it('returns false for leaf files with only local declarations', () => {
		expect(
			mayContainReExportsFromOtherFiles(
				"import React from 'react';\nexport const Foo = () => null;\nexport type Bar = string;\n",
			),
		).toBe(false);
		expect(mayContainReExportsFromOtherFiles('export function helper() { return 1; }\n')).toBe(
			false,
		);
	});

	it('returns true for re-export forms, local forwarded exports, comments, and unicode escapes', () => {
		expect(mayContainReExportsFromOtherFiles("export { Foo } from './foo';")).toBe(true);
		expect(mayContainReExportsFromOtherFiles("export type { Foo } from './foo';")).toBe(true);
		expect(mayContainReExportsFromOtherFiles(['export', '*', 'from', "'./foo';"].join(' '))).toBe(
			true,
		);
		expect(mayContainReExportsFromOtherFiles("export{Foo}from'./foo';")).toBe(true);
		expect(mayContainReExportsFromOtherFiles("import Foo from './foo';\nexport default Foo;")).toBe(
			true,
		);
		expect(mayContainReExportsFromOtherFiles("import { Foo } from './foo';\nexport { Foo };")).toBe(
			true,
		);
		expect(mayContainReExportsFromOtherFiles("export /* comment */ { Foo } from './foo';")).toBe(
			true,
		);
		expect(mayContainReExportsFromOtherFiles("export { Foo } fr\\u006fm './foo';")).toBe(true);
	});
});
