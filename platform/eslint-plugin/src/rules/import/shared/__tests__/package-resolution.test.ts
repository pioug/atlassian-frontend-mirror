import {
	findCrossPackageBridgeExportPath,
	findExportForSourceFile,
	isKebabCaseExportKey,
	parsePackageExports,
} from '../package-resolution';

type DirectoryEntry = import('../types').DirectoryEntry;
type FileSystem = import('../types').FileSystem;

const WORKSPACE_ROOT = '/workspace';
const AI_MATE_DIR = `${WORKSPACE_ROOT}/platform/packages/ai-mate`;

function createCountingMockFs(files: Record<string, string>) {
	const mtimes = new Map<string, number>();
	// default mtime for provided files
	for (const p of Object.keys(files)) {
		mtimes.set(p, 12345);
	}

	const directories = new Set<string>();
	for (const filePath of Object.keys(files)) {
		const parts = filePath.split('/');
		for (let i = 1; i < parts.length; i++) {
			directories.add(parts.slice(0, i).join('/'));
		}
	}

	const counters = {
		readFileSync: 0,
	};

	const fs: FileSystem = {
		existsSync(path: string): boolean {
			return path in files || directories.has(path);
		},
		readFileSync(path: string, _encoding: 'utf-8'): string {
			counters.readFileSync++;
			if (!(path in files)) {
				throw new Error(`ENOENT: no such file or directory, open '${path}'`);
			}
			// @ts-expect-error - TS2322 - Type is not assignable.
			return files[path];
		},
		realpathSync(path: string): string {
			return path;
		},
		statSync(path: string): { isFile(): boolean; mtimeMs?: number } {
			// Handle yarn.lock specially to test mtime (mtime encoded as file content)
			if (path.endsWith('yarn.lock') && path in files) {
				const content = files[path];
				const mtimeMs = content ? parseInt(content, 10) || 12345 : 12345;
				mtimes.set(path, mtimeMs);
				return {
					isFile: () => true,
					mtimeMs,
				};
			}

			return {
				isFile: () => path in files,
				mtimeMs: mtimes.get(path) ?? 12345,
			};
		},
		readdirSync(path: string, _options: { withFileTypes: true }): DirectoryEntry[] {
			if (!directories.has(path) && !(path in files)) {
				throw new Error(`ENOENT: no such file or directory, scandir '${path}'`);
			}

			const children = new Map<string, 'file' | 'directory'>();
			const prefix = path + '/';

			for (const filePath of Object.keys(files)) {
				if (filePath.startsWith(prefix)) {
					const relativePath = filePath.slice(prefix.length);
					const firstSegment = relativePath.split('/')[0];
					if (firstSegment) {
						const isDir = relativePath.includes('/');
						const existingType = children.get(firstSegment);
						if (!existingType || isDir) {
							children.set(firstSegment, isDir ? 'directory' : 'file');
						}
					}
				}
			}

			return Array.from(children.entries()).map(([name, type]) => ({
				name,
				isDirectory: () => type === 'directory',
				isFile: () => type === 'file',
			}));
		},
		execSync(command: string): string | null {
			if (command === 'git rev-parse --show-toplevel') {
				return WORKSPACE_ROOT;
			}
			return null;
		},
		cache: {},
	};

	return {
		fs,
		counters,
		setMtimeMs(filePath: string, mtimeMs: number) {
			mtimes.set(filePath, mtimeMs);
		},
	};
}

describe('package-resolution / parsePackageExports caching', () => {
	it('should memoize exports map by packageDir', () => {
		const packageDir = `${AI_MATE_DIR}/package-a`;
		const { fs, counters } = createCountingMockFs({
			[`${WORKSPACE_ROOT}/yarn.lock`]: '12345',
			[`${packageDir}/package.json`]: JSON.stringify({
				name: '@atlassian/package-a',
				exports: {
					'.': './src/index.ts',
				},
			}),
			[`${packageDir}/src/index.ts`]: 'export const a = 1;',
		});

		const map1 = parsePackageExports({ packageDir, fs });
		const readsAfterFirst = counters.readFileSync;
		const map2 = parsePackageExports({ packageDir, fs });

		expect(map1.get('.')).toBe(`${packageDir}/src/index.ts`);
		// Same object reference indicates memoization
		expect(map2).toBe(map1);
		// Second call should not have re-read package.json
		expect(counters.readFileSync).toBe(readsAfterFirst);
	});

	it('should recompute exports when package.json mtime changes', () => {
		const packageDir = `${AI_MATE_DIR}/package-a`;
		const packageJsonPath = `${packageDir}/package.json`;

		const mock = createCountingMockFs({
			[`${WORKSPACE_ROOT}/yarn.lock`]: '12345',
			[packageJsonPath]: JSON.stringify({
				name: '@atlassian/package-a',
				exports: {
					'.': './src/index.ts',
				},
			}),
			[`${packageDir}/src/index.ts`]: 'export const a = 1;',
			[`${packageDir}/src/next.ts`]: 'export const next = 1;',
		});

		const map1 = parsePackageExports({ packageDir, fs: mock.fs });
		const readsAfterFirst = mock.counters.readFileSync;

		// Warm call should be cached
		const map2 = parsePackageExports({ packageDir, fs: mock.fs });
		expect(map2).toBe(map1);
		expect(mock.counters.readFileSync).toBe(readsAfterFirst);

		// Simulate a local edit to package.json (mtime changes) that changes exports
		mock.setMtimeMs(packageJsonPath, 99999);
		(mock.fs as any).readFileSync = ((orig) => (p: string, encoding: 'utf-8') => {
			// override content only for package.json
			if (p === packageJsonPath) {
				mock.counters.readFileSync++;
				return JSON.stringify({
					name: '@atlassian/package-a',
					exports: {
						'.': './src/next.ts',
					},
				});
			}
			return orig(p, encoding);
		})(mock.fs.readFileSync as any);

		const map3 = parsePackageExports({ packageDir, fs: mock.fs });
		expect(map3).not.toBe(map1);
		expect(map3.get('.')).toBe(`${packageDir}/src/next.ts`);
		expect(mock.counters.readFileSync).toBeGreaterThan(readsAfterFirst);
	});

	it('should recompute exports when statSync throws (null mtime edge case)', () => {
		const packageDir = `${AI_MATE_DIR}/package-a`;
		const packageJsonPath = `${packageDir}/package.json`;

		const mock = createCountingMockFs({
			[`${WORKSPACE_ROOT}/yarn.lock`]: '12345',
			[packageJsonPath]: JSON.stringify({
				name: '@atlassian/package-a',
				exports: {
					'.': './src/index.ts',
				},
			}),
			[`${packageDir}/src/index.ts`]: 'export const a = 1;',
			[`${packageDir}/src/next.ts`]: 'export const next = 1;',
		});

		// First call - should cache with valid mtime
		const map1 = parsePackageExports({ packageDir, fs: mock.fs });
		expect(map1.get('.')).toBe(`${packageDir}/src/index.ts`);
		const readsAfterFirst = mock.counters.readFileSync;

		// Simulate updated package.json content
		const originalStatSync = mock.fs.statSync;
		const originalReadFileSync = mock.fs.readFileSync;

		mock.fs.readFileSync = (path: string, encoding: 'utf-8') => {
			if (path === packageJsonPath) {
				mock.counters.readFileSync++;
				return JSON.stringify({
					name: '@atlassian/package-a',
					exports: {
						'.': './src/next.ts',
					},
				});
			}
			return originalReadFileSync(path, encoding);
		};

		// Make statSync throw for package.json (simulating inaccessible file)
		mock.fs.statSync = (path: string) => {
			if (path === packageJsonPath) {
				throw new Error('EACCES: permission denied');
			}
			return originalStatSync(path);
		};

		// Should recompute because mtime is null (stat failed), not use stale cache
		const map2 = parsePackageExports({ packageDir, fs: mock.fs });
		expect(map2).not.toBe(map1);
		expect(map2.get('.')).toBe(`${packageDir}/src/next.ts`);
		expect(mock.counters.readFileSync).toBeGreaterThan(readsAfterFirst);
	});
});

describe('isKebabCaseExportKey', () => {
	it('should return true for kebab-case keys', () => {
		expect(isKebabCaseExportKey('./browse-agents')).toBe(true);
		expect(isKebabCaseExportKey('./ui/browse-agents-modal')).toBe(true);
		expect(isKebabCaseExportKey('./controllers/analytics')).toBe(true);
		expect(isKebabCaseExportKey('./a')).toBe(true);
		expect(isKebabCaseExportKey('./some-component123')).toBe(true);
	});

	it('should return false for camelCase / PascalCase keys', () => {
		expect(isKebabCaseExportKey('./BrowseAgentsModal')).toBe(false);
		expect(isKebabCaseExportKey('./ui/BrowseAgentsModal')).toBe(false);
		expect(isKebabCaseExportKey('./browseAgentsModal')).toBe(false);
		expect(isKebabCaseExportKey('./ui/someComponent')).toBe(false);
	});

	it('should return false for keys with underscores', () => {
		expect(isKebabCaseExportKey('./browse_agents')).toBe(false);
		expect(isKebabCaseExportKey('./ui/browse_agents_modal')).toBe(false);
	});

	it('should return false for the bare root export', () => {
		// "." has empty body after removing "./"
		expect(isKebabCaseExportKey('.')).toBe(false);
	});

	it('should return false for empty body after "./" prefix', () => {
		expect(isKebabCaseExportKey('./')).toBe(false);
	});
});

describe('findExportForSourceFile / kebab-case prioritization', () => {
	it('should prefer kebab-case key when two keys point to the same entry-point file', () => {
		const exportsMap = new Map<string, string>([
			['.', '/pkg/src/index.ts'],
			['./BrowseAgentsModal', '/pkg/src/entry-points/browse-agents.ts'],
			['./browse-agents-modal', '/pkg/src/entry-points/browse-agents.ts'],
		]);

		const result = findExportForSourceFile({
			sourceFilePath: '/pkg/src/entry-points/browse-agents.ts',
			exportsMap,
		});

		expect(result).toEqual({ exportPath: './browse-agents-modal' });
	});

	it('should prefer kebab-case key even if it appears after non-kebab key in map', () => {
		const exportsMap = new Map<string, string>([
			['.', '/pkg/src/index.ts'],
			['./CheckboxSelect', '/pkg/src/entry-point/checkbox-select.ts'],
			['./checkbox-select', '/pkg/src/entry-point/checkbox-select.ts'],
			['./SomethingElse', '/pkg/src/entry-point/something-else.ts'],
		]);

		const result = findExportForSourceFile({
			sourceFilePath: '/pkg/src/entry-point/checkbox-select.ts',
			exportsMap,
		});

		expect(result).toEqual({ exportPath: './checkbox-select' });
	});

	it('should prefer kebab-case key even if it appears before non-kebab key in map', () => {
		const exportsMap = new Map<string, string>([
			['.', '/pkg/src/index.ts'],
			['./checkbox-select', '/pkg/src/entry-points/checkbox-select.ts'],
			['./CheckboxSelect', '/pkg/src/entry-points/checkbox-select.ts'],
		]);

		const result = findExportForSourceFile({
			sourceFilePath: '/pkg/src/entry-points/checkbox-select.ts',
			exportsMap,
		});

		expect(result).toEqual({ exportPath: './checkbox-select' });
	});

	it('should fall back to first match when no key is kebab-case', () => {
		const exportsMap = new Map<string, string>([
			['.', '/pkg/src/index.ts'],
			['./BrowseAgentsModal', '/pkg/src/entry-points/browse-agents.ts'],
			['./BrowseAgentsSidebar', '/pkg/src/entry-points/browse-agents.ts'],
		]);

		const result = findExportForSourceFile({
			sourceFilePath: '/pkg/src/entry-points/browse-agents.ts',
			exportsMap,
		});

		expect(result).toEqual({ exportPath: './BrowseAgentsModal' });
	});

	it('should not apply kebab-case preference when value is not an entry-point file', () => {
		// Both point to a file that is NOT in an entry-points folder
		const exportsMap = new Map<string, string>([
			['.', '/pkg/src/index.ts'],
			['./BrowseAgentsModal', '/pkg/src/ui/browse-agents/index.tsx'],
			['./browse-agents-modal', '/pkg/src/ui/browse-agents/index.tsx'],
		]);

		const result = findExportForSourceFile({
			sourceFilePath: '/pkg/src/ui/browse-agents/index.tsx',
			exportsMap,
		});

		// Falls back to first match since neither value is an entry-point file
		expect(result).toEqual({ exportPath: './BrowseAgentsModal' });
	});

	it('should still return null when no export matches', () => {
		const exportsMap = new Map<string, string>([
			['.', '/pkg/src/index.ts'],
			['./foo', '/pkg/src/entry-points/foo.ts'],
		]);

		const result = findExportForSourceFile({
			sourceFilePath: '/pkg/src/entry-points/bar.ts',
			exportsMap,
		});

		expect(result).toBeNull();
	});

	it('should return single match without requiring kebab-case', () => {
		const exportsMap = new Map<string, string>([
			['.', '/pkg/src/index.ts'],
			['./MyComponent', '/pkg/src/entry-points/my-component.ts'],
		]);

		const result = findExportForSourceFile({
			sourceFilePath: '/pkg/src/entry-points/my-component.ts',
			exportsMap,
		});

		expect(result).toEqual({ exportPath: './MyComponent' });
	});
});

describe('findExportForSourceFile / entry-point named-export filtering', () => {
	// Models the @atlaskit/icon shape that triggered the original bug:
	//   - `./base-new` is an entry-point wrapper that re-exports a SUBSET of types
	//     from `../types` (only NewIconProps, NewCoreIconProps).
	//   - `./types`    is an entry-point wrapper that re-exports the FULL set
	//     from `../types`, including GlyphProps.
	// Both wrappers ultimately resolve to the same source file (`src/types.tsx`),
	// so Phase-1 has no direct match and Phase-2 must pick the right wrapper based
	// on which one actually re-exports the requested symbol.
	const PKG_DIR = '/pkg';
	const TYPES_SOURCE = `${PKG_DIR}/src/types.tsx`;
	const BASE_NEW_WRAPPER = `${PKG_DIR}/src/entry-points/base-new.tsx`;
	const TYPES_WRAPPER = `${PKG_DIR}/src/entry-points/types.tsx`;

	function makeIconShapedFs(): FileSystem {
		const files: Record<string, string> = {
			[TYPES_SOURCE]: 'export type GlyphProps = any;\nexport type NewCoreIconProps = any;\n',
			[BASE_NEW_WRAPPER]: `export type { NewIconProps, NewCoreIconProps } from '../types';\n`,
			[TYPES_WRAPPER]: `export type { GlyphProps, NewCoreIconProps, NewIconProps } from '../types';\n`,
		};
		return {
			existsSync(path: string): boolean {
				return path in files;
			},
			readFileSync(path: string): string {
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
				return { isFile: () => path in files, mtimeMs: 1 };
			},
			readdirSync(): DirectoryEntry[] {
				return [];
			},
			execSync(): string | null {
				return null;
			},
			cache: {},
		};
	}

	const exportsMap = new Map<string, string>([
		['.', `${PKG_DIR}/src/index.tsx`],
		['./base-new', BASE_NEW_WRAPPER],
		['./types', TYPES_WRAPPER],
	]);

	it('skips a wrapper that re-exports from the same source file but does not list the requested symbol', () => {
		// `./base-new` re-exports from `../types` but only lists NewIconProps / NewCoreIconProps,
		// so it must NOT be picked for `GlyphProps` even though it appears first in `exports`.
		const result = findExportForSourceFile({
			sourceFilePath: TYPES_SOURCE,
			exportsMap,
			fs: makeIconShapedFs(),
			sourceExportName: 'GlyphProps',
		});

		expect(result).toEqual({ exportPath: './types', entryPointExportName: 'GlyphProps' });
	});

	it('still allows a wrapper that explicitly re-exports the requested symbol (first match wins)', () => {
		// Both wrappers list NewCoreIconProps; iteration order picks `./base-new` first
		// (kebab-case, in entry-points folder), matching the pre-existing `pickBestMatch`
		// behaviour. The fix only filters out wrappers that don't list the symbol.
		const result = findExportForSourceFile({
			sourceFilePath: TYPES_SOURCE,
			exportsMap,
			fs: makeIconShapedFs(),
			sourceExportName: 'NewCoreIconProps',
		});

		expect(result).toEqual({
			exportPath: './base-new',
			entryPointExportName: 'NewCoreIconProps',
		});
	});

	it('treats `export * from "../foo"` wrappers (empty name map) as matching any symbol from that source', () => {
		const starWrapper = `${PKG_DIR}/src/entry-points/star.tsx`;
		const fs: FileSystem = {
			existsSync: (p: string) => p === TYPES_SOURCE || p === starWrapper,
			readFileSync(path: string): string {
				if (path === starWrapper) {
					return `export * from '../types';\n`;
				}
				if (path === TYPES_SOURCE) {
					return 'export type GlyphProps = any;\n';
				}
				throw new Error(`ENOENT: ${path}`);
			},
			realpathSync: (p: string) => p,
			statSync: (p: string) => ({
				isFile: () => p === TYPES_SOURCE || p === starWrapper,
				mtimeMs: 1,
			}),
			readdirSync: () => [],
			execSync: () => null,
			cache: {},
		};

		const result = findExportForSourceFile({
			sourceFilePath: TYPES_SOURCE,
			exportsMap: new Map<string, string>([
				['.', `${PKG_DIR}/src/index.tsx`],
				['./star', starWrapper],
			]),
			fs,
			sourceExportName: 'GlyphProps',
		});

		expect(result).toEqual({ exportPath: './star', entryPointExportName: undefined });
	});

	it('returns null when no wrapper actually re-exports the requested symbol', () => {
		// Only `./base-new` re-exports from `../types`, and it does not list `GlyphProps`.
		const result = findExportForSourceFile({
			sourceFilePath: TYPES_SOURCE,
			exportsMap: new Map<string, string>([
				['.', `${PKG_DIR}/src/index.tsx`],
				['./base-new', BASE_NEW_WRAPPER],
			]),
			fs: makeIconShapedFs(),
			sourceExportName: 'GlyphProps',
		});

		expect(result).toBeNull();
	});
});

describe('findExportForSourceFile / @deprecated re-export shim exclusion', () => {
	// Models the @atlaskit/flag shape: a deprecated shim subpath (`./flag-group`, an
	// entry-points wrapper whose re-exports are all `@deprecated`) alongside the
	// non-deprecated generated per-export subpaths.
	const PKG_DIR = '/pkg';

	function makeFs(files: Record<string, string>): FileSystem {
		return {
			existsSync: (p: string) => p in files,
			readFileSync(path: string): string {
				if (!(path in files)) {
					throw new Error(`ENOENT: ${path}`);
				}
				// @ts-expect-error - TS2322 - Type is not assignable.
				return files[path];
			},
			realpathSync: (p: string) => p,
			statSync: (p: string) => ({ isFile: () => p in files, mtimeMs: 1 }),
			readdirSync: () => [],
			execSync: () => null,
			cache: {},
		};
	}

	it('prefers the non-deprecated direct subpath over a deprecated entry-point shim', () => {
		const CONTEXT_SOURCE = `${PKG_DIR}/src/internal/flag-group-context.tsx`;
		const SHIM = `${PKG_DIR}/src/entry-points/flag-group.tsx`;
		const fs = makeFs({
			[CONTEXT_SOURCE]: `export const FlagGroupContext = {};\n`,
			[SHIM]: `/** @deprecated Import from the generated per-export subpath instead. */\nexport { FlagGroupContext } from '../internal/flag-group-context';\n`,
		});

		const result = findExportForSourceFile({
			sourceFilePath: CONTEXT_SOURCE,
			exportsMap: new Map<string, string>([
				['.', `${PKG_DIR}/src/index.tsx`],
				['./flag-group', SHIM],
				['./flag-group-context', CONTEXT_SOURCE],
			]),
			fs,
			sourceExportName: 'FlagGroupContext',
		});

		expect(result).toEqual({ exportPath: './flag-group-context' });
	});

	it('picks the non-deprecated wrapper when a symbol is reachable only via two wrappers', () => {
		const SOURCE = `${PKG_DIR}/src/flag-group.tsx`;
		const SHIM = `${PKG_DIR}/src/entry-points/flag-group.tsx`;
		const GENERATED = `${PKG_DIR}/src/entry-points/flag-width.tsx`;
		const fs = makeFs({
			[SOURCE]: `export const flagWidth = 100;\n`,
			[SHIM]: `/** @deprecated Import from the generated per-export subpath instead. */\nexport { flagWidth } from '../flag-group';\n`,
			[GENERATED]: `export { flagWidth } from '../flag-group';\n`,
		});

		const result = findExportForSourceFile({
			sourceFilePath: SOURCE,
			exportsMap: new Map<string, string>([
				['.', `${PKG_DIR}/src/index.tsx`],
				['./flag-group', SHIM],
				['./flag-width', GENERATED],
			]),
			fs,
			sourceExportName: 'flagWidth',
		});

		expect(result).toEqual({ exportPath: './flag-width', entryPointExportName: 'flagWidth' });
	});

	it('keeps a direct subpath whose local declaration is @deprecated (declaration-level @deprecated is an API deprecation, not a path deprecation)', () => {
		const SOURCE = `${PKG_DIR}/src/thing.tsx`;
		const GENERATED = `${PKG_DIR}/src/entry-points/thing-new.tsx`;
		const fs = makeFs({
			// The symbol's local *declaration* is @deprecated. That says nothing about which
			// import PATH to use, so it must NOT disqualify the direct subpath `./thing`.
			[SOURCE]: `/** @deprecated */\nexport const Thing = 1;\n`,
			[GENERATED]: `export { Thing } from '../thing';\n`,
		});

		const result = findExportForSourceFile({
			sourceFilePath: SOURCE,
			exportsMap: new Map<string, string>([
				['.', `${PKG_DIR}/src/index.tsx`],
				['./thing', SOURCE],
				['./thing-new', GENERATED],
			]),
			fs,
			sourceExportName: 'Thing',
		});

		// The direct subpath wins: only a @deprecated on a *re-export* (path/shim) excludes a
		// subpath. This is the behaviour that unblocked packages like `@atlaskit/motion/*`.
		expect(result).toEqual({ exportPath: './thing' });
	});

	it('falls back to a deprecated shim only when it is the sole subpath exposing the symbol', () => {
		const CONTEXT_SOURCE = `${PKG_DIR}/src/internal/flag-group-context.tsx`;
		const SHIM = `${PKG_DIR}/src/entry-points/flag-group.tsx`;
		const fs = makeFs({
			[CONTEXT_SOURCE]: `export const FlagGroupContext = {};\n`,
			[SHIM]: `/** @deprecated */\nexport { FlagGroupContext } from '../internal/flag-group-context';\n`,
		});

		const result = findExportForSourceFile({
			sourceFilePath: CONTEXT_SOURCE,
			// Only the deprecated shim wrapper exposes the symbol (no direct subpath).
			exportsMap: new Map<string, string>([
				['.', `${PKG_DIR}/src/index.tsx`],
				['./flag-group', SHIM],
			]),
			fs,
			sourceExportName: 'FlagGroupContext',
		});

		expect(result).toEqual({
			exportPath: './flag-group',
			entryPointExportName: 'FlagGroupContext',
		});
	});

	it('prefers a non-deprecated cross-package bridge over a deprecated one', () => {
		const OLD_BRIDGE = `${PKG_DIR}/src/entry-points/bridge-old.tsx`;
		const NEW_BRIDGE = `${PKG_DIR}/src/entry-points/bridge-new.tsx`;
		const fs = makeFs({
			[OLD_BRIDGE]: `/** @deprecated */\nexport { Foo } from '@scope/dep';\n`,
			[NEW_BRIDGE]: `export { Foo } from '@scope/dep';\n`,
		});

		const result = findCrossPackageBridgeExportPath({
			exportsMap: new Map<string, string>([
				['./bridge-old', OLD_BRIDGE],
				['./bridge-new', NEW_BRIDGE],
			]),
			crossPackageName: '@scope/dep',
			exportedName: 'Foo',
			fs,
		});

		expect(result).toEqual({ exportPath: './bridge-new', entryPointExportName: undefined });
	});

	it('caches parsed entry-point wrapper re-exports and invalidates when file content changes', () => {
		const SOURCE_A = `${PKG_DIR}/src/a.tsx`;
		const SOURCE_B = `${PKG_DIR}/src/b.tsx`;
		const WRAPPER = `${PKG_DIR}/src/entry-points/item.tsx`;
		const files: Record<string, string> = {
			[SOURCE_A]: 'export const Item = 1;\n',
			[SOURCE_B]: 'export const Item = 2;\n',
			[WRAPPER]: "export { Item } from '../a';\n",
		};
		const mtimes = new Map<string, number>([
			[SOURCE_A, 100],
			[SOURCE_B, 100],
			[WRAPPER, 100],
		]);
		const fs: FileSystem = {
			existsSync: (p) => p in files,
			readFileSync: (p) => files[p]!,
			realpathSync: (p) => p,
			statSync: (p) => ({ isFile: () => p in files, mtimeMs: mtimes.get(p) ?? 100 }),
			readdirSync: () => [],
			execSync: () => null,
			cache: {},
		};
		const exportsMap = new Map<string, string>([
			['.', `${PKG_DIR}/src/index.tsx`],
			['./item', WRAPPER],
		]);

		expect(
			findExportForSourceFile({
				sourceFilePath: SOURCE_A,
				exportsMap,
				fs,
				sourceExportName: 'Item',
			}),
		).toEqual({ exportPath: './item', entryPointExportName: 'Item' });

		const cachedEntry1 = fs.cache.entryPointReExportsByPath?.get(WRAPPER);
		expect(cachedEntry1).toBeDefined();

		// Reusing the same content hits the cached reExports array
		expect(
			findExportForSourceFile({
				sourceFilePath: SOURCE_A,
				exportsMap,
				fs,
				sourceExportName: 'Item',
			}),
		).toEqual({ exportPath: './item', entryPointExportName: 'Item' });
		expect(fs.cache.entryPointReExportsByPath?.get(WRAPPER)).toBe(cachedEntry1);

		// Updating content + mtime invalidates and resolves to SOURCE_B
		files[WRAPPER] = "export { Item } from '../b';\n";
		mtimes.set(WRAPPER, 200);

		expect(
			findExportForSourceFile({
				sourceFilePath: SOURCE_B,
				exportsMap,
				fs,
				sourceExportName: 'Item',
			}),
		).toEqual({ exportPath: './item', entryPointExportName: 'Item' });
		expect(fs.cache.entryPointReExportsByPath?.get(WRAPPER)).not.toBe(cachedEntry1);
	});
});
