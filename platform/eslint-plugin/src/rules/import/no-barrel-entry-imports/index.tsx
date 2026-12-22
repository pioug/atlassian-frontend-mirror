import { dirname } from 'path';

import type { TSESTree } from '@typescript-eslint/utils';
import type { Rule } from 'eslint';

import { PACKAGE_NAMES } from '@atlaskit/volt-components-entry-point-config/package-names';

import { parseBarrelExportsIfReExporting } from '../shared/barrel-parsing';
import { DEFAULT_TARGET_FOLDERS, findWorkspaceRoot } from '../shared/file-system';
import {
	createApplyToImportsFromMatcher,
	findPackageInRegistry,
	getPackageRegistryMap,
} from '../shared/package-registry';
import {
	findCrossPackageBridgeExportPath,
	findExportForSourceFile,
	parsePackageExports,
} from '../shared/package-resolution';
import { type ExportInfo, type FileSystem, realFileSystem } from '../shared/types';
import { debarrelPackageFolders } from './constants';

/**
 * Options for the no-barrel-entry-imports rule.
 */
interface RuleOptions {
	applyToImportsFrom?: string[];
	includeDebarrelPackages?: boolean;
	/** Allow explicit migration runs to process packages whose consumers are not yet migrated. */
	migratePendingConsumers?: boolean;
	/**
	 * When a barrel re-exports from another package, prefer `@scope/barrel/subpath` if that
	 * subpath's entry file directly re-exports from the dependency, instead of importing the
	 * dependency package.
	 *
	 * Defaults to `true` when omitted. Set to `false` to rewrite cross-package re-exports to a
	 * subpath of the dependency package instead.
	 *
	 * If no such bridge subpath exists in the imported package, the specifier is left in
	 * the original barrel import unchanged (i.e. the rule will NOT fall through to rewriting
	 * the import to a subpath of the dependency package). This keeps consumers from being
	 * dragged across a package boundary they did not opt into.
	 */
	preferImportedPackageSubpath?: boolean;
}

type ImportSpecifierNode =
	| TSESTree.ImportSpecifier
	| TSESTree.ImportDefaultSpecifier
	| TSESTree.ImportNamespaceSpecifier;
type ImportDeclarationNode = TSESTree.ImportDeclaration;
type AugmentedSpecifier = ImportSpecifierNode & { importKind?: 'type' | 'value' };

/**
 * TSESTree and ESLint's own ESTree types describe the same runtime nodes, but the
 * two unions stopped being structurally assignable in typescript-eslint v8, where
 * `ImportSpecifier.imported` widened to `Identifier | StringLiteral`.
 *
 * This rule is written against ESLint's `Rule` API (`context.report`, `fixer`)
 * while typing its own nodes as TSESTree, so the two meet at those call sites.
 * Convert only at that boundary — never to weaken typing elsewhere.
 */
const asRuleNode = (node: TSESTree.Node): Rule.Node => node as unknown as Rule.Node;

// Pre-filtered map of in-scope packageName -> packageDir, derived from the package registry Map.
// Keyed weakly by the registry Map so any yarn.lock-triggered rebuild automatically invalidates it.
const inScopePackagesByRegistry = new WeakMap<
	Map<string, string>,
	WeakMap<string[], Map<string, Map<string, string>>>
>();

function getInScopePackages({
	workspaceRoot,
	fs,
	applyToImportsFrom,
	migratePendingConsumers,
}: {
	workspaceRoot: string;
	fs: FileSystem;
	applyToImportsFrom: string[];
	migratePendingConsumers: boolean;
}): Map<string, string> {
	const registryMap = getPackageRegistryMap({ workspaceRoot, fs });
	let byFolders = inScopePackagesByRegistry.get(registryMap);
	if (!byFolders) {
		byFolders = new WeakMap();
		inScopePackagesByRegistry.set(registryMap, byFolders);
	}
	let byConfig = byFolders.get(applyToImportsFrom);
	if (!byConfig) {
		byConfig = new Map();
		byFolders.set(applyToImportsFrom, byConfig);
	}
	const configKey = `${migratePendingConsumers ? '1' : '0'}\0${workspaceRoot}`;
	let inScope = byConfig.get(configKey);
	if (!inScope) {
		inScope = new Map();
		const isInScopeDir = createApplyToImportsFromMatcher({ workspaceRoot, applyToImportsFrom });
		for (const [packageName, packageDir] of registryMap) {
			if (!migratePendingConsumers && isAwaitingConsumerMigration(packageName)) {
				continue;
			}
			if (isInScopeDir(packageDir)) {
				inScope.set(packageName, packageDir);
			}
		}
		byConfig.set(configKey, inScope);
	}
	return inScope;
}

// Fast-path source text checks. Every matched import/require specifier must start with '@'
// (U+0040 = 0x40 = 0o100), and every CommonJS require() must have an Identifier callee named
// 'require' (either the standalone word 'require' or containing a JS \u unicode escape).
const ESCAPED_AT_SIGN_RE = /\\(?:x40|u0040|u\{0*40\}|100)/i;
const REQUIRE_WORD_RE = /\brequire\b/;

function mayContainScopedModuleSpecifier(text: string): boolean {
	return text.includes('@') || (text.includes('\\') && ESCAPED_AT_SIGN_RE.test(text));
}

function mayContainRequireCall(text: string): boolean {
	if (text.includes('require') && REQUIRE_WORD_RE.test(text)) {
		return true;
	}
	return text.includes('\\u');
}

function parseScopedPackagePath(
	importPath: string,
): { packageName: string; subPath: string } | null {
	if (importPath.charCodeAt(0) !== 64 /* '@' */) {
		return null;
	}
	const firstSlash = importPath.indexOf('/');
	if (firstSlash <= 1 || firstSlash === importPath.length - 1) {
		return null;
	}
	const secondSlash = importPath.indexOf('/', firstSlash + 1);
	if (secondSlash === firstSlash + 1) {
		return null;
	}
	return {
		packageName: secondSlash === -1 ? importPath : importPath.slice(0, secondSlash),
		subPath: secondSlash === -1 ? '' : importPath.slice(secondSlash),
	};
}

function getSourceText(context: Rule.RuleContext): string | undefined {
	// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
	const sourceCode = context.sourceCode ?? context.getSourceCode?.();
	return typeof sourceCode?.text === 'string' ? sourceCode.text : undefined;
}

const isAwaitingConsumerMigration = (packageName: string): boolean => {
	const packageReadiness = PACKAGE_NAMES[packageName as keyof typeof PACKAGE_NAMES];
	return packageReadiness !== undefined && packageReadiness.consumersMigrated !== true;
};

/**
 * Represents a Jest automock call: jest.mock('path') with no additional arguments
 */
interface JestAutomock {
	/** The ExpressionStatement node containing the jest.mock call */
	statementNode: TSESTree.ExpressionStatement;
	path: string;
	quoteChar: string;
}

/**
 * Metadata for the ESLint rule
 */
const ruleMeta: Rule.RuleMetaData = {
	type: 'problem',
	docs: {
		description: 'Disallow importing from barrel files in entry points.',
	},
	fixable: 'code',
	schema: [
		{
			type: 'object',
			properties: {
				applyToImportsFrom: {
					type: 'array',
					items: { type: 'string' },
					description:
						'The folder paths (relative to workspace root) containing packages whose imports will be checked and autofixed.',
				},
				includeDebarrelPackages: {
					type: 'boolean',
					description:
						'When true, include all folders from debarrelPackageFolders in addition to applyToImportsFrom.',
				},
				migratePendingConsumers: {
					type: 'boolean',
					default: false,
					description:
						'Process pending consumer migrations within applyToImportsFrom. Intended for explicit codemod runs; normal lint preserves Stage 1 compatibility shims.',
				},
				preferImportedPackageSubpath: {
					type: 'boolean',
					default: true,
					description:
						'Prefer subpaths on the imported barrel package when they bridge to the dependency (e.g. @scope/pkg/subpath instead of @scope/dependency). Defaults to true when omitted. If no bridge subpath exists, the import is left unchanged instead of being rewritten to a subpath of the dependency package. Set to false to rewrite to a subpath of the dependency package instead.',
				},
			},
			additionalProperties: false,
		},
	],
	messages: {
		barrelEntryImport:
			"Replace the barrel entrypoint {{path}} with the specific package.json exports entry for the symbol you need. Check the source package's exports map and update each imported symbol; add an owned export if the intended public API is missing.",
	},
};

/**
 * Get the imported name from an ImportSpecifier, handling both Identifier and Literal
 */
function getImportedName(spec: TSESTree.ImportSpecifier): string {
	const imported = spec.imported as TSESTree.Identifier | TSESTree.Literal;
	return imported.type === 'Identifier' ? imported.name : String(imported.value);
}

/**
 * Build an import statement for a set of specifiers.
 *
 * Handles the edge case where multiple `ImportDefaultSpecifier`s with distinct local
 * names appear in `specs` — which can happen when merging an aliased barrel re-export
 * into a file that already has a subpath default import (e.g. merging the rewrite of
 * `import { Pressable as EmotionPressable } from '@atlaskit/primitives'` into an
 * existing `import Pressable from '@atlaskit/primitives/pressable'`). JavaScript only
 * allows one `default` import per statement, so we keep the first default as the
 * canonical binding and rebind the rest via `{ default as <local> }` named imports.
 * Defaults with duplicate local names are deduplicated (idempotent merges).
 *
 * Also handles the type-only-import edge case: TypeScript forbids combining a default
 * import with named bindings under `import type` (TS1363
 * "A type-only import can specify a default import or named bindings, but not both").
 * When emitting an `import type` that has both, all defaults are rebound as
 * `{ default as <local> }` named imports so the resulting statement is legal TS.
 */
function buildImportStatement({
	specs,
	path,
	quoteChar,
	isTypeImport = false,
}: {
	specs: AugmentedSpecifier[];
	path: string;
	quoteChar: string;
	isTypeImport?: boolean;
}): string {
	const defaultSpecs = specs.filter(
		(spec): spec is AugmentedSpecifier & TSESTree.ImportDefaultSpecifier =>
			spec.type === 'ImportDefaultSpecifier',
	);
	const namedSpecsFromInput = specs.filter(
		(spec): spec is AugmentedSpecifier & TSESTree.ImportSpecifier =>
			spec.type === 'ImportSpecifier',
	);

	// Deduplicate defaults sharing the same local name so repeated merges stay idempotent.
	const seenDefaultLocals = new Set<string>();
	const uniqueDefaultSpecs = defaultSpecs.filter((spec) => {
		if (seenDefaultLocals.has(spec.local.name)) {
			return false;
		}
		seenDefaultLocals.add(spec.local.name);
		return true;
	});

	// Under `import type`, mixing a default import with named bindings is a TS syntax
	// error (TS1363). When we already have named specifiers in the same statement,
	// rebind every default as `{ default as <local> }` so the type-only import is legal.
	const mustRebindAllDefaultsAsNamed =
		isTypeImport && uniqueDefaultSpecs.length > 0 && namedSpecsFromInput.length > 0;

	const [primaryDefaultCandidate, ...extraDefaults] = uniqueDefaultSpecs;
	const primaryDefault = mustRebindAllDefaultsAsNamed ? undefined : primaryDefaultCandidate;
	const defaultsToRebind: typeof uniqueDefaultSpecs = mustRebindAllDefaultsAsNamed
		? uniqueDefaultSpecs
		: extraDefaults;

	const rebindAsNamed: AugmentedSpecifier[] = defaultsToRebind.map(
		(spec) =>
			({
				type: 'ImportSpecifier',
				imported: {
					type: 'Identifier',
					name: 'default',
					range: [0, 0],
					loc: { start: { line: 0, column: 0 }, end: { line: 0, column: 0 } },
				} as TSESTree.Identifier,
				local: spec.local,
				importKind: spec.importKind,
				range: spec.range,
				loc: spec.loc,
				parent: spec.parent,
			}) as TSESTree.ImportSpecifier as AugmentedSpecifier,
	);
	const namedSpecs = [...namedSpecsFromInput, ...rebindAsNamed];

	const formatNamed = (spec: AugmentedSpecifier): string => {
		if (spec.type !== 'ImportSpecifier') {
			return '';
		}
		const imported = getImportedName(spec);
		const local = spec.local.name;
		const isInlineType = spec.importKind === 'type' && !isTypeImport;
		const prefix = isInlineType ? 'type ' : '';
		return imported === local ? `${prefix}${imported}` : `${prefix}${imported} as ${local}`;
	};

	const namedImports = namedSpecs
		.map(formatNamed)
		.filter((name) => name.length > 0)
		.join(', ');

	const hasDefault = !!primaryDefault;
	const hasNamed = namedImports.length > 0;

	if (!hasDefault && !hasNamed) {
		return '';
	}

	const typeKeyword = isTypeImport ? 'type ' : '';

	if (hasDefault && hasNamed) {
		return `import ${typeKeyword}${primaryDefault.local.name}, { ${namedImports} } from ${quoteChar}${path}${quoteChar};`;
	} else if (hasDefault) {
		return `import ${typeKeyword}${primaryDefault.local.name} from ${quoteChar}${path}${quoteChar};`;
	} else {
		return `import ${typeKeyword}{ ${namedImports} } from ${quoteChar}${path}${quoteChar};`;
	}
}

/**
 * Represents a specifier with its resolved target export path information.
 */
interface SpecifierWithTarget {
	spec: AugmentedSpecifier;
	originalName?: string;
	targetExportPath: string | null;
	kind: 'type' | 'value';
	/** The source package name for cross-package re-exports */
	sourcePackageName?: string;
}

/**
 * Context resolved for an import that may be a barrel import.
 */
interface ImportContext {
	importPath: string;
	packageName: string;
	currentExportPath: string;
	exportsMap: Map<string, string>;
	exportMap: Map<string, ExportInfo>;
}

/**
 * Result of classifying specifiers by their target export paths.
 */
interface SpecifierClassification {
	specifiersByTarget: Map<string, SpecifierWithTarget[]>;
	unmappedSpecifiers: SpecifierWithTarget[];
	hasNamespaceImport: boolean;
}

/**
 * Resolves import context for barrel file analysis from a module specifier string.
 * Returns null if the import should not be processed (relative import, not in target folder, etc.)
 */
function resolveImportContextFromModulePath({
	importPath,
	workspaceRoot,
	fs,
	inScopePackages,
	preferImportedPackageSubpath,
}: {
	importPath: string;
	workspaceRoot: string;
	fs: FileSystem;
	inScopePackages: Map<string, string>;
	preferImportedPackageSubpath: boolean;
}): ImportContext | null {
	if (inScopePackages.size === 0) {
		return null;
	}

	// Only scoped package imports (`@scope/pkg` or `@scope/pkg/subpath`) can match
	const parsedPackage = parseScopedPackagePath(importPath);
	if (!parsedPackage) {
		return null;
	}

	const { packageName, subPath } = parsedPackage;

	const packageDir = inScopePackages.get(packageName);
	if (!packageDir) {
		return null;
	}

	// Get the exports map for this package
	const exportsMap = parsePackageExports({ packageDir, fs });
	if (exportsMap.size === 0 || (preferImportedPackageSubpath && exportsMap.size <= 1)) {
		return null;
	}

	// Determine which export path we're importing from
	// For bare package imports, it's ".", for subpath imports it's "./" + subPath
	const currentExportPath = subPath ? '.' + subPath : '.';

	// Get the resolved path for the current export (the entry point file for this import)
	const entryFilePath = exportsMap.get(currentExportPath);
	if (!entryFilePath) {
		return null;
	}

	// Parse the entry file only if it can contain re-exports from other files
	// Pass workspaceRoot to enable cross-package re-export resolution
	const exportMap = parseBarrelExportsIfReExporting({
		barrelFilePath: entryFilePath,
		fs,
		workspaceRoot,
	});
	if (!exportMap) {
		return null;
	}

	return {
		importPath,
		packageName,
		currentExportPath,
		exportsMap,
		exportMap,
	};
}

/**
 * Resolves import context for barrel file analysis.
 * Returns null if the import should not be processed (relative import, not in target folder, etc.)
 */
function resolveImportContext({
	node,
	workspaceRoot,
	fs,
	inScopePackages,
	preferImportedPackageSubpath,
}: {
	node: ImportDeclarationNode;
	workspaceRoot: string;
	fs: FileSystem;
	inScopePackages: Map<string, string>;
	preferImportedPackageSubpath: boolean;
}): ImportContext | null {
	if (!node.source || typeof node.source.value !== 'string') {
		return null;
	}

	return resolveImportContextFromModulePath({
		importPath: node.source.value,
		workspaceRoot,
		fs,
		inScopePackages,
		preferImportedPackageSubpath,
	});
}

/**
 * Classifies import specifiers by their target export paths.
 * Groups specifiers that can be remapped to more specific exports.
 * For cross-package re-exports, suggests importing from the source package's most specific subpath.
 */
function classifySpecifiers({
	node,
	importContext,
	workspaceRoot,
	fs,
	preferImportedPackageSubpath,
}: {
	node: ImportDeclarationNode;
	importContext: ImportContext;
	workspaceRoot: string;
	fs: FileSystem;
	preferImportedPackageSubpath: boolean;
}): SpecifierClassification {
	const {
		currentExportPath,
		exportsMap,
		exportMap,
		packageName: importedPackageName,
	} = importContext;
	const specifiers = node.specifiers;

	const specifiersByTarget = new Map<string, SpecifierWithTarget[]>();
	const unmappedSpecifiers: SpecifierWithTarget[] = [];
	let hasNamespaceImport = false;

	// Cache for source package exports maps to avoid redundant parsing
	const sourcePackageExportsMaps = new Map<string, Map<string, string>>();

	for (const spec of specifiers) {
		if (spec.type === 'ImportNamespaceSpecifier') {
			hasNamespaceImport = true;
			continue;
		}

		let nameInSource: string;
		let kind: 'type' | 'value' = 'value';

		if (spec.type === 'ImportDefaultSpecifier') {
			nameInSource = 'default';
			kind = node.importKind === 'type' ? 'type' : 'value';
		} else if (spec.type === 'ImportSpecifier') {
			nameInSource = getImportedName(spec);
			const parentImportKind = node.importKind;
			kind = parentImportKind === 'type' || spec.importKind === 'type' ? 'type' : 'value';
		} else {
			continue;
		}

		const exportInfo = exportMap.get(nameInSource);

		if (exportInfo) {
			const effectiveKind: 'type' | 'value' =
				kind === 'type' || exportInfo.isTypeOnly ? 'type' : 'value';

			// Check if this is a cross-package re-export
			const sourcePackageName = exportInfo.crossPackageSource?.packageName;
			if (sourcePackageName) {
				let targetKey: string;
				let resolvedOriginalName = exportInfo.originalName;

				if (preferImportedPackageSubpath) {
					const bridge = findCrossPackageBridgeExportPath({
						exportsMap,
						crossPackageName: sourcePackageName,
						exportedName: nameInSource,
						fs,
					});
					if (bridge) {
						targetKey = importedPackageName + bridge.exportPath.slice(1);

						// If the bridge resolves back to the same subpath the consumer
						// is already importing from, the import is already optimal.
						// Leave it alone instead of rewriting in place — otherwise we'd
						// emit a no-op (or, combined with the originalName logic below,
						// a destructive) rewrite of an import that didn't need to change.
						if (targetKey === importContext.importPath) {
							unmappedSpecifiers.push({
								spec: spec as AugmentedSpecifier,
								targetExportPath: null,
								kind: effectiveKind,
							});
							continue;
						}

						// For preferImportedPackageSubpath, we are rewriting to the imported
						// package's bridge subpath (e.g. `@scope/barrel/bridge`), so import
						// shape must match the bridge subpath's PUBLIC API. Any
						// `entryPointExportName` points at the dependency's internal name
						// (e.g. `SPOTLIGHT_NAMES` in `export { SPOTLIGHT_NAMES as Foo } ...`)
						// and must not leak into consumer imports of the bridge subpath.
						//
						// Keep the original consumer-facing symbol (`nameInSource`) by
						// clearing `originalName` so `transformSpecifierForExport` preserves
						// the named import form from the bridge.
						resolvedOriginalName = undefined;
						if (!specifiersByTarget.has(targetKey)) {
							specifiersByTarget.set(targetKey, []);
						}
						specifiersByTarget.get(targetKey)!.push({
							spec: { ...spec, importKind: effectiveKind } as AugmentedSpecifier,
							originalName: resolvedOriginalName,
							targetExportPath: targetKey,
							kind: effectiveKind,
							sourcePackageName,
						});
						continue;
					}

					// preferImportedPackageSubpath (default true) means: "rewrite to a subpath of
					// the imported package, or leave the import alone". Falling through to the
					// source package's subpath would drag the consumer across the package
					// boundary, which is exactly what this flag is meant to prevent. Mark this
					// specifier as unmapped so the original barrel import stays in place.
					unmappedSpecifiers.push({
						spec: spec as AugmentedSpecifier,
						targetExportPath: null,
						kind: effectiveKind,
					});
					continue;
				}

				// For cross-package re-exports, find the most specific subpath in the source package
				// Note: Package resolution is not constrained by applyToImportsFrom - any package can be resolved
				let sourcePackageExportsMap = sourcePackageExportsMaps.get(sourcePackageName);
				if (!sourcePackageExportsMap) {
					const sourcePackageDir = findPackageInRegistry({
						packageName: sourcePackageName,
						workspaceRoot,
						fs,
					});
					if (sourcePackageDir) {
						sourcePackageExportsMap = parsePackageExports({ packageDir: sourcePackageDir, fs });
						sourcePackageExportsMaps.set(sourcePackageName, sourcePackageExportsMap);
					}
				}

				// Find the best export path in the source package
				let targetExportPath: string | null = null;
				if (sourcePackageExportsMap) {
					const sourceExportName = exportInfo.originalName ?? nameInSource;
					const matchResult = findExportForSourceFile({
						sourceFilePath: exportInfo.path,
						exportsMap: sourcePackageExportsMap,
						fs,
						sourceExportName,
					});
					targetExportPath = matchResult?.exportPath ?? null;
					if (matchResult?.entryPointExportName !== undefined) {
						resolvedOriginalName =
							matchResult.entryPointExportName === nameInSource
								? undefined
								: matchResult.entryPointExportName;
					}
				}

				// Build the full import path: @package/subpath or just @package if no subpath found
				targetKey = targetExportPath
					? sourcePackageName + targetExportPath.slice(1) // Remove leading '.' from subpath
					: sourcePackageName;

				if (!specifiersByTarget.has(targetKey)) {
					specifiersByTarget.set(targetKey, []);
				}
				specifiersByTarget.get(targetKey)!.push({
					spec: { ...spec, importKind: effectiveKind } as AugmentedSpecifier,
					originalName: resolvedOriginalName,
					targetExportPath: targetKey,
					kind: effectiveKind,
					sourcePackageName,
				});
				continue;
			}

			// Get the file that the current export path resolves to before searching exportsMap.
			// If the current export already points directly to the symbol's source file, no rewrite
			// is needed and we can skip scanning package.json exports / entry-point wrappers.
			const currentExportResolvedFile = exportsMap.get(currentExportPath);
			if (
				currentExportResolvedFile !== undefined &&
				currentExportResolvedFile === exportInfo.path
			) {
				unmappedSpecifiers.push({
					spec: spec as AugmentedSpecifier,
					targetExportPath: null,
					kind,
				});
				continue;
			}

			// Find if there's a package.json export that points to this source file
			const sourceExportName = exportInfo.originalName ?? nameInSource;
			const matchResult = findExportForSourceFile({
				sourceFilePath: exportInfo.path,
				exportsMap,
				fs,
				sourceExportName,
			});
			const targetExportPath = matchResult?.exportPath ?? null;

			let resolvedOriginalName2 = exportInfo.originalName;
			if (matchResult?.entryPointExportName !== undefined) {
				resolvedOriginalName2 =
					matchResult.entryPointExportName === nameInSource
						? undefined
						: matchResult.entryPointExportName;
			}

			// Skip if:
			// 1. No target export path found
			// 2. Target is same as current (no change needed)
			if (targetExportPath && targetExportPath !== currentExportPath) {
				if (!specifiersByTarget.has(targetExportPath)) {
					specifiersByTarget.set(targetExportPath, []);
				}
				specifiersByTarget.get(targetExportPath)!.push({
					spec: { ...spec, importKind: effectiveKind } as AugmentedSpecifier,
					originalName: resolvedOriginalName2,
					targetExportPath,
					kind: effectiveKind,
				});
			} else {
				// No more specific export available
				unmappedSpecifiers.push({
					spec: spec as AugmentedSpecifier,
					targetExportPath: null,
					kind,
				});
			}
		} else {
			unmappedSpecifiers.push({
				spec: spec as AugmentedSpecifier,
				targetExportPath: null,
				kind,
			});
		}
	}

	return { specifiersByTarget, unmappedSpecifiers, hasNamespaceImport };
}

/**
 * Transforms a specifier to use the original export name (handling aliasing).
 * Converts named imports of default exports to ImportDefaultSpecifier.
 */
function transformSpecifierForExport({
	spec,
	originalName,
	kind,
}: {
	spec: AugmentedSpecifier;
	originalName: string | undefined;
	kind: 'type' | 'value';
}): AugmentedSpecifier {
	if (!originalName) {
		return spec;
	}

	if (originalName === 'default') {
		// Should be ImportDefaultSpecifier
		if (spec.type === 'ImportDefaultSpecifier') {
			return spec;
		}
		// Convert ImportSpecifier to ImportDefaultSpecifier
		return {
			type: 'ImportDefaultSpecifier',
			local: spec.local,
			range: spec.range,
			loc: spec.loc,
			parent: spec.parent,
		} as TSESTree.ImportDefaultSpecifier;
	} else {
		// Create synthetic ImportSpecifier with correct importKind
		return {
			type: 'ImportSpecifier',
			local: spec.local,
			imported: {
				type: 'Identifier',
				name: originalName,
				range: [0, 0],
				loc: {
					start: { line: 0, column: 0 },
					end: { line: 0, column: 0 },
				},
			},
			importKind: kind,
			range: spec.range,
			loc: spec.loc,
			parent: spec.parent,
		} as TSESTree.ImportSpecifier;
	}
}

/**
 * Merges new specifiers with an existing import declaration.
 * Returns the new import statement string.
 */
function buildMergedImportStatement({
	existingImport,
	newSpecs,
	newImportPath,
	nodeImportKind,
	quoteChar,
}: {
	existingImport: ImportDeclarationNode;
	newSpecs: AugmentedSpecifier[];
	newImportPath: string;
	nodeImportKind: 'type' | 'value' | undefined;
	quoteChar: string;
}): string {
	const existingSpecs: AugmentedSpecifier[] = existingImport.specifiers.map((s) => {
		if (existingImport.importKind === 'type') {
			return { ...s, importKind: 'type' as const } as AugmentedSpecifier;
		}
		return s as AugmentedSpecifier;
	});

	const augmentedNewSpecs: AugmentedSpecifier[] = newSpecs.map((s) => {
		if (nodeImportKind === 'type') {
			return { ...s, importKind: 'type' as const } as AugmentedSpecifier;
		}
		return s as AugmentedSpecifier;
	});

	const mergedSpecs = [...existingSpecs, ...augmentedNewSpecs];

	// Determine if we should use 'import type'
	const allType = mergedSpecs.every((s) => s.importKind === 'type');

	return buildImportStatement({
		specs: mergedSpecs,
		path: newImportPath,
		quoteChar,
		isTypeImport: allType,
	});
}

/**
 * Check if an ExpressionStatement is a Jest automock: jest.mock('path') with exactly one string argument.
 * Returns the JestAutomock info if it is, null otherwise.
 */
function getJestAutomock(node: TSESTree.Node): JestAutomock | null {
	if (node.type !== 'ExpressionStatement') {
		return null;
	}

	const statement = node as TSESTree.ExpressionStatement;
	const expr = statement.expression;
	if (expr.type !== 'CallExpression') {
		return null;
	}

	// Check for jest.mock(...)
	const callee = expr.callee;
	if (
		callee.type !== 'MemberExpression' ||
		callee.object.type !== 'Identifier' ||
		callee.object.name !== 'jest' ||
		callee.property.type !== 'Identifier' ||
		callee.property.name !== 'mock'
	) {
		return null;
	}

	// Must have exactly one argument (automock = no factory function)
	if (expr.arguments.length !== 1) {
		return null;
	}

	const arg = expr.arguments[0];
	// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
	if (arg.type !== 'Literal' || typeof arg.value !== 'string') {
		return null;
	}

	// Get the quote character from the raw value
	// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
	const raw = arg.raw || `'${arg.value}'`;
	const quoteChar = raw[0];

	return {
		statementNode: statement,
		// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
		path: arg.value,
		quoteChar,
	};
}

/**
 * Find all Jest automocks in the AST that match the given import path.
 */
function findMatchingAutomocks({
	sourceCode,
	importPath,
}: {
	sourceCode: Rule.RuleContext['sourceCode'];
	importPath: string;
}): JestAutomock[] {
	const automocks: JestAutomock[] = [];
	const ast = sourceCode.ast as TSESTree.Program;

	for (const statement of ast.body) {
		const automock = getJestAutomock(statement);
		if (automock && automock.path === importPath) {
			automocks.push(automock);
		}
	}

	return automocks;
}

/**
 * Build a jest.mock() statement string
 */
function buildAutomockStatement({ path, quoteChar }: { path: string; quoteChar: string }): string {
	return `jest.mock(${quoteChar}${path}${quoteChar});`;
}

/**
 * Creates a fix to remove a node with proper whitespace handling.
 * Removes surrounding newlines to avoid leaving blank lines.
 */
function createNodeRemovalFix({
	fixer,
	node,
	sourceCode,
}: {
	fixer: Rule.RuleFixer;
	node: ImportDeclarationNode;
	sourceCode: ReturnType<Rule.RuleContext['sourceCode']['getText']> extends string
		? Rule.RuleContext['sourceCode']
		: never;
}): Rule.Fix {
	const nodeStart = node.range![0];
	const nodeEnd = node.range![1];

	// Check for leading newline (prefer removing the line separator before the node)
	const textBeforeNode = sourceCode.text.slice(0, nodeStart);
	const leadingNewlineMatch = textBeforeNode.match(/(\r?\n)$/);

	if (leadingNewlineMatch) {
		// Remove the leading newline plus the node
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		return fixer.removeRange([nodeStart - leadingNewlineMatch[1].length, nodeEnd]);
	}

	// No leading newline - check for trailing newline
	const textAfterNode = sourceCode.text.slice(nodeEnd);
	const trailingNewlineMatch = textAfterNode.match(/^(\r?\n)/);

	if (trailingNewlineMatch) {
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		return fixer.removeRange([nodeStart, nodeEnd + trailingNewlineMatch[1].length]);
	}

	return fixer.remove(asRuleNode(node));
}

/**
 * Creates the auto-fix for barrel import violations.
 * Generates new import statements and handles merging with existing imports.
 * Also updates Jest automocks (jest.mock calls with only a path) when present.
 */
function createBarrelImportFix({
	fixer,
	node,
	context,
	importContext,
	specifiersByTarget,
	unmappedSpecifiers,
}: {
	fixer: Rule.RuleFixer;
	node: ImportDeclarationNode;
	context: Rule.RuleContext;
	importContext: ImportContext;
	specifiersByTarget: Map<string, SpecifierWithTarget[]>;
	unmappedSpecifiers: SpecifierWithTarget[];
}): Rule.Fix[] {
	const { importPath, packageName } = importContext;
	const sourceCode = context.sourceCode;
	const quote = sourceCode.getText(node.source)[0]; // Get quote character

	const fixes: Rule.Fix[] = [];
	const newStatements: string[] = [];

	// Find any Jest automocks that match this import path
	const automocks = findMatchingAutomocks({ sourceCode, importPath });

	// Track which new import paths need automocks (only value imports, not type-only)
	const automockPaths: string[] = [];

	// Track if we have any value imports at all (to determine if automocks should be updated)
	let hasAnyValueImports = false;

	// Get all existing imports to check for merging
	const allImports = (sourceCode.ast.body as TSESTree.Statement[]).filter(
		(n): n is ImportDeclarationNode => n.type === 'ImportDeclaration' && n !== node,
	);

	// Generate new import statements for each target export path
	for (const [targetExportPath, specsWithTarget] of specifiersByTarget) {
		// Check if this is a cross-package re-export (sourcePackageName is set)
		const isCrossPackage = specsWithTarget.some((s) => s.sourcePackageName);
		const newImportPath = isCrossPackage
			? targetExportPath // For cross-package, targetExportPath is already the full import path (e.g., @package/subpath)
			: packageName + targetExportPath.slice(1); // Remove leading '.' for same-package imports

		// Transform specifiers if needed (handle aliasing)
		const specs = specsWithTarget.map(({ spec, originalName, kind }) =>
			transformSpecifierForExport({ spec, originalName, kind }),
		);

		// Check if any specifier in this group is a value import (not type-only)
		// Only add automock paths for value imports (types don't need mocking at runtime)
		if (automocks.length > 0) {
			const hasValueImport = specsWithTarget.some(
				({ kind, spec }) =>
					kind === 'value' && (spec.type !== 'ImportSpecifier' || spec.importKind !== 'type'),
			);
			if (hasValueImport) {
				hasAnyValueImports = true;
				automockPaths.push(newImportPath);
			}
		}

		// Check for existing import from the same path
		const existingImport = allImports.find((n) => n.source.value === newImportPath);

		// Skip merging if existing is namespace import
		const isNamespace = existingImport?.specifiers.some(
			(s) => s.type === 'ImportNamespaceSpecifier',
		);

		if (existingImport && !isNamespace) {
			// Merge with existing import
			const newImportStatement = buildMergedImportStatement({
				existingImport,
				newSpecs: specs,
				newImportPath,
				nodeImportKind: node.importKind,
				// @ts-expect-error - TS2322 - Type is not assignable.
				quoteChar: quote,
			});

			if (newImportStatement.length > 0) {
				fixes.push(fixer.replaceText(asRuleNode(existingImport), newImportStatement));
			}
		} else {
			// Create new import
			const allSpecsAreType = specsWithTarget.every((s) => s.kind === 'type');
			const isTypeImport = node.importKind === 'type' || allSpecsAreType;
			const importStatement = buildImportStatement({
				specs,
				path: newImportPath,
				// @ts-expect-error - TS2322 - Type is not assignable.
				quoteChar: quote,
				isTypeImport,
			});

			if (importStatement.length > 0) {
				newStatements.push(importStatement);
			}
		}
	}

	// Handle unmapped specifiers - they stay in the original import
	if (unmappedSpecifiers.length > 0) {
		const unmappedSpecs = unmappedSpecifiers.map((u) => u.spec);
		const allUnmappedAreType = unmappedSpecifiers.every((u) => u.kind === 'type');
		const isTypeImport = node.importKind === 'type' || allUnmappedAreType;
		const remainingImport = buildImportStatement({
			specs: unmappedSpecs,
			path: importPath,
			// @ts-expect-error - TS2322 - Type is not assignable.
			quoteChar: quote,
			isTypeImport,
		});
		if (remainingImport.length > 0) {
			newStatements.push(remainingImport);
		}

		// If there are unmapped value specifiers and automocks, keep the original automock path too
		if (automocks.length > 0) {
			const hasUnmappedValueImport = unmappedSpecifiers.some(
				({ kind, spec }) =>
					kind === 'value' && (spec.type !== 'ImportSpecifier' || spec.importKind !== 'type'),
			);
			if (hasUnmappedValueImport) {
				hasAnyValueImports = true;
				automockPaths.push(importPath);
			}
		}
	}

	if (newStatements.length > 0) {
		fixes.push(fixer.replaceText(asRuleNode(node), newStatements.join('\n')));
	} else {
		// If all were merged, remove the node including surrounding whitespace/newlines
		fixes.push(createNodeRemovalFix({ fixer, node, sourceCode }));
	}

	// Handle automock updates
	// Only modify automocks if there are value imports being fixed
	// Type-only imports don't need runtime mocking, so we preserve existing automocks
	if (automocks.length > 0 && hasAnyValueImports && automockPaths.length > 0) {
		for (const automock of automocks) {
			// Build new automock statements for all new paths
			const newAutomockStatements = automockPaths.map((path) =>
				buildAutomockStatement({ path, quoteChar: automock.quoteChar }),
			);

			// Replace the original automock statement with the new automock(s)
			fixes.push(
				fixer.replaceTextRange(automock.statementNode.range, newAutomockStatements.join('\n')),
			);
		}
	}

	return fixes;
}

function isPlainRequireCall(node: TSESTree.CallExpression): boolean {
	if (node.callee.type !== 'Identifier' || node.callee.name !== 'require') {
		return false;
	}
	if (node.arguments.length !== 1) {
		return false;
	}
	const arg = node.arguments[0];
	// @ts-expect-error - TS18048/TS2339 - Multiple new diagnostics on this line: TS18048, TS2339.
	return arg.type === 'Literal' && typeof arg.value === 'string';
}

function unwrapToRequireCall(expr: TSESTree.Expression): TSESTree.CallExpression | null {
	let e: TSESTree.Expression = expr;
	for (;;) {
		const wrapped = e as { type?: string; expression?: TSESTree.Expression };
		if (wrapped.type !== 'ParenthesizedExpression' || !wrapped.expression) {
			break;
		}
		e = wrapped.expression;
	}
	if (e.type !== 'CallExpression' || !isPlainRequireCall(e)) {
		return null;
	}
	return e;
}

function buildSyntheticImportFromRequireAccess(
	exportPropertyName: string,
	modulePath: string,
): ImportDeclarationNode {
	const specifiers: TSESTree.ImportDeclaration['specifiers'] =
		exportPropertyName === 'default'
			? ([
					{
						type: 'ImportDefaultSpecifier',
						local: { type: 'Identifier', name: '_r' },
					},
				] as TSESTree.ImportDefaultSpecifier[])
			: ([
					{
						type: 'ImportSpecifier',
						imported: { type: 'Identifier', name: exportPropertyName },
						local: { type: 'Identifier', name: exportPropertyName },
					},
				] as TSESTree.ImportSpecifier[]);

	return {
		type: 'ImportDeclaration',
		source: {
			type: 'Literal',
			value: modulePath,
			raw: `'${modulePath}'`,
		} as TSESTree.StringLiteral,
		specifiers,
		importKind: 'value',
	} as ImportDeclarationNode;
}

function fullNewImportPathForTarget(
	targetKey: string,
	specsWithTarget: SpecifierWithTarget[],
	packageName: string,
): string {
	const isCrossPackage = specsWithTarget.some((s) => s.sourcePackageName);
	return isCrossPackage ? targetKey : packageName + targetKey.slice(1);
}

function getRhsPropertyAfterTransform(spec: AugmentedSpecifier): string {
	if (spec.type === 'ImportDefaultSpecifier') {
		return 'default';
	}
	return getImportedName(spec as TSESTree.ImportSpecifier);
}

function appendAutomockFixesForPathMigration({
	fixer,
	sourceCode,
	oldBarrelPath,
	newPaths,
}: {
	fixer: Rule.RuleFixer;
	sourceCode: Rule.RuleContext['sourceCode'];
	oldBarrelPath: string;
	newPaths: string[];
}): Rule.Fix[] {
	const automocks = findMatchingAutomocks({ sourceCode, importPath: oldBarrelPath });
	if (automocks.length === 0 || newPaths.length === 0) {
		return [];
	}
	const fixes: Rule.Fix[] = [];
	for (const automock of automocks) {
		const newAutomockStatements = newPaths.map((path) =>
			buildAutomockStatement({ path, quoteChar: automock.quoteChar }),
		);
		fixes.push(
			fixer.replaceTextRange(automock.statementNode.range!, newAutomockStatements.join('\n')),
		);
	}
	return fixes;
}

/**
 * `require('barrel').default` or `require('barrel').namedExport`
 */
function handleRequireMemberExpression({
	node,
	context,
	workspaceRoot,
	fs,
	inScopePackages,
	preferImportedPackageSubpath,
}: {
	node: TSESTree.MemberExpression;
	context: Rule.RuleContext;
	workspaceRoot: string;
	fs: FileSystem;
	inScopePackages: Map<string, string>;
	preferImportedPackageSubpath: boolean;
}): void {
	if (node.computed || node.property.type !== 'Identifier') {
		return;
	}

	const reqCall = unwrapToRequireCall(node.object as TSESTree.Expression);
	if (!reqCall) {
		return;
	}

	const modulePath = (reqCall.arguments[0] as TSESTree.StringLiteral).value;
	const importContext = resolveImportContextFromModulePath({
		importPath: modulePath,
		workspaceRoot,
		fs,
		inScopePackages,
		preferImportedPackageSubpath,
	});
	if (!importContext) {
		return;
	}

	const exportPropertyName = node.property.name;
	const synthetic = buildSyntheticImportFromRequireAccess(exportPropertyName, modulePath);
	const { specifiersByTarget, hasNamespaceImport } = classifySpecifiers({
		node: synthetic,
		importContext,
		workspaceRoot,
		fs,
		preferImportedPackageSubpath,
	});

	if (hasNamespaceImport || specifiersByTarget.size === 0) {
		return;
	}

	const entries = [...specifiersByTarget.entries()];
	if (entries.length !== 1) {
		return;
	}

	const [targetKey, specsWithTarget] = entries[0]!;
	if (specsWithTarget.length !== 1) {
		return;
	}

	const st = specsWithTarget[0]!;
	const newImportPath = fullNewImportPathForTarget(
		targetKey,
		specsWithTarget,
		importContext.packageName,
	);
	const transformed = transformSpecifierForExport({
		spec: st.spec,
		originalName: st.originalName,
		kind: st.kind,
	});
	const newRhs = getRhsPropertyAfterTransform(transformed);

	// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
	const sourceCode = context.sourceCode ?? context.getSourceCode();
	const quote = sourceCode.getText(reqCall.arguments[0] as unknown as Rule.Node)[0];

	context.report({
		node: node as unknown as Rule.Node,
		messageId: 'barrelEntryImport',
		data: { path: importContext.importPath },
		fix(fixer) {
			const fixes: Rule.Fix[] = [];
			fixes.push(
				fixer.replaceText(
					node as unknown as Rule.Node,
					`require(${quote}${newImportPath}${quote}).${newRhs}`,
				),
			);
			if (st.kind === 'value') {
				fixes.push(
					...appendAutomockFixesForPathMigration({
						fixer,
						sourceCode,
						oldBarrelPath: modulePath,
						newPaths: [newImportPath],
					}),
				);
			}
			return fixes;
		},
	});
}

/**
 * `const { a, b } = require('barrel')`
 */
function handleRequireDestructuringDeclarator({
	node,
	context,
	workspaceRoot,
	fs,
	inScopePackages,
	preferImportedPackageSubpath,
}: {
	node: TSESTree.VariableDeclarator;
	context: Rule.RuleContext;
	workspaceRoot: string;
	fs: FileSystem;
	inScopePackages: Map<string, string>;
	preferImportedPackageSubpath: boolean;
}): void {
	if (node.id.type !== 'ObjectPattern' || !node.init || node.init.type !== 'CallExpression') {
		return;
	}
	const initCall = node.init;
	if (!isPlainRequireCall(initCall)) {
		return;
	}

	const modulePath = (initCall.arguments[0] as TSESTree.StringLiteral).value;
	const importContext = resolveImportContextFromModulePath({
		importPath: modulePath,
		workspaceRoot,
		fs,
		inScopePackages,
		preferImportedPackageSubpath,
	});
	if (!importContext) {
		return;
	}

	const specifiers: TSESTree.ImportDeclaration['specifiers'] = [];
	for (const prop of node.id.properties) {
		if (prop.type !== 'Property' || prop.computed) {
			continue;
		}
		if (prop.key.type !== 'Identifier' || prop.value.type !== 'Identifier') {
			continue;
		}
		const importedName = prop.key.name;
		const localName = prop.value.name;
		specifiers.push({
			type: 'ImportSpecifier',
			imported: { type: 'Identifier', name: importedName },
			local: { type: 'Identifier', name: localName },
		} as TSESTree.ImportSpecifier);
	}

	if (specifiers.length === 0) {
		return;
	}

	const synthetic: ImportDeclarationNode = {
		type: 'ImportDeclaration',
		source: {
			type: 'Literal',
			value: modulePath,
			raw: `'${modulePath}'`,
		} as TSESTree.StringLiteral,
		specifiers,
		importKind: 'value',
	} as ImportDeclarationNode;

	const { specifiersByTarget, unmappedSpecifiers, hasNamespaceImport } = classifySpecifiers({
		node: synthetic,
		importContext,
		workspaceRoot,
		fs,
		preferImportedPackageSubpath,
	});

	if (hasNamespaceImport || specifiersByTarget.size === 0 || unmappedSpecifiers.length > 0) {
		return;
	}

	const parentDecl = node.parent as TSESTree.VariableDeclaration;
	if (parentDecl.type !== 'VariableDeclaration') {
		return;
	}
	if (specifiersByTarget.size > 1 && parentDecl.declarations.length !== 1) {
		return;
	}

	// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
	const sourceCode = context.sourceCode ?? context.getSourceCode();
	const quote = sourceCode.getText(initCall.arguments[0] as unknown as Rule.Node)[0];
	const pkg = importContext.packageName;

	const buildFixes = (fixer: Rule.RuleFixer): Rule.Fix[] => {
		const fixes: Rule.Fix[] = [];
		let hasValue = false;
		const automockPaths: string[] = [];

		if (specifiersByTarget.size === 1) {
			const [targetKey, specsWithTarget] = [...specifiersByTarget.entries()][0]!;
			const newImportPath = fullNewImportPathForTarget(targetKey, specsWithTarget, pkg);
			if (specsWithTarget.some((s) => s.kind === 'value')) {
				hasValue = true;
				automockPaths.push(newImportPath);
			}
			fixes.push(
				fixer.replaceText(
					initCall.arguments[0] as unknown as Rule.Node,
					`${quote}${newImportPath}${quote}`,
				),
			);
		} else {
			const lines: string[] = [];
			for (const [targetKey, specsWithTarget] of specifiersByTarget) {
				const newImportPath = fullNewImportPathForTarget(targetKey, specsWithTarget, pkg);
				if (specsWithTarget.some((s) => s.kind === 'value')) {
					hasValue = true;
					automockPaths.push(newImportPath);
				}
				for (const st of specsWithTarget) {
					const transformed = transformSpecifierForExport({
						spec: st.spec,
						originalName: st.originalName,
						kind: st.kind,
					});
					const rhs = getRhsPropertyAfterTransform(transformed);
					const local = st.spec.local.name;
					lines.push(`${local} = require(${quote}${newImportPath}${quote}).${rhs}`);
				}
			}
			const declText = lines.map((l) => `${parentDecl.kind} ${l};`).join('\n');
			fixes.push(fixer.replaceText(parentDecl as unknown as Rule.Node, declText));
		}

		if (hasValue) {
			fixes.push(
				...appendAutomockFixesForPathMigration({
					fixer,
					sourceCode,
					oldBarrelPath: modulePath,
					newPaths: [...new Set(automockPaths)],
				}),
			);
		}
		return fixes;
	};

	context.report({
		node: initCall as unknown as Rule.Node,
		messageId: 'barrelEntryImport',
		data: { path: importContext.importPath },
		fix: buildFixes,
	});
}

/**
 * Handles an ImportDeclaration node to check for barrel file imports.
 * Reports and auto-fixes imports that could use more specific export paths.
 */
function handleImportDeclaration({
	node,
	context,
	workspaceRoot,
	fs,
	inScopePackages,
	preferImportedPackageSubpath,
}: {
	node: ImportDeclarationNode;
	context: Rule.RuleContext;
	workspaceRoot: string;
	fs: FileSystem;
	inScopePackages: Map<string, string>;
	preferImportedPackageSubpath: boolean;
}): void {
	// Skip side-effect imports (`import '@scope/pkg'`) before resolving package metadata
	if (node.specifiers.length === 0) {
		return;
	}

	// Resolve import context (validates and extracts package/export info)
	const importContext = resolveImportContext({
		node,
		workspaceRoot,
		fs,
		inScopePackages,
		preferImportedPackageSubpath,
	});
	if (!importContext) {
		return;
	}

	// Classify specifiers by their target export paths
	const { specifiersByTarget, unmappedSpecifiers, hasNamespaceImport } = classifySpecifiers({
		node,
		importContext,
		workspaceRoot,
		fs,
		preferImportedPackageSubpath,
	});

	// If namespace import, report without auto-fix if there are specific exports available
	if (hasNamespaceImport) {
		if (specifiersByTarget.size > 0) {
			context.report({
				node: asRuleNode(node),
				messageId: 'barrelEntryImport',
				data: { path: importContext.importPath },
			});
		}
		return;
	}

	// If no specifiers can be remapped to more specific imports, don't report
	if (specifiersByTarget.size === 0) {
		return;
	}

	// Report with auto-fix
	context.report({
		node: asRuleNode(node),
		messageId: 'barrelEntryImport',
		data: { path: importContext.importPath },
		fix(fixer: Rule.RuleFixer) {
			return createBarrelImportFix({
				fixer,
				node,
				context,
				importContext,
				specifiersByTarget,
				unmappedSpecifiers,
			});
		},
	});
}

function resolveApplyToImportsFromOptions(options: RuleOptions): string[] {
	const applyToImportsFrom = options.applyToImportsFrom ?? DEFAULT_TARGET_FOLDERS;
	if (!options.includeDebarrelPackages) {
		return applyToImportsFrom;
	}

	return Array.from(new Set([...applyToImportsFrom, ...debarrelPackageFolders]));
}

// The folders of each options object, as the debarrel list makes them costly to build for every file
const applyToImportsFromByOptions = new WeakMap<RuleOptions, string[]>();
const noOptions: RuleOptions = {};

// A file system that answers existsSync and statSync once per path, as one file asks for the same paths over and over
const withStatsOncePerFile = (fs: FileSystem): FileSystem => {
	const exists = new Map<string, boolean>();
	const stats = new Map<string, () => ReturnType<FileSystem['statSync']>>();
	return {
		...fs,
		existsSync: (path) => {
			const known = exists.get(path);
			if (known !== undefined) {
				return known;
			}
			const result = fs.existsSync(path);
			exists.set(path, result);
			return result;
		},
		statSync: (path) => {
			const known = stats.get(path);
			if (known) {
				return known();
			}
			try {
				const result = fs.statSync(path);
				stats.set(path, () => result);
				return result;
			} catch (error) {
				stats.set(path, () => {
					throw error;
				});
				throw error;
			}
		},
	};
};

const DEFAULT_STAT_CACHE_TTL_MS = 500;
const DEFAULT_STAT_CACHE_MAX_ENTRIES = 10_000;

/**
 * Wraps a FileSystem with a short-TTL, bounded cache for `existsSync` and `statSync`.
 * Avoids repeating identical kernel stat calls across thousands of files during batch
 * CLI lint runs while preserving sub-second freshness and bounded memory in long-lived
 * IDE language servers. Thrown `statSync` errors are never cached.
 */
export function withShortTtlStats(
	fs: FileSystem,
	{
		ttlMs = DEFAULT_STAT_CACHE_TTL_MS,
		maxEntries = DEFAULT_STAT_CACHE_MAX_ENTRIES,
		now = Date.now,
	}: {
		ttlMs?: number;
		maxEntries?: number;
		now?: () => number;
	} = {},
): FileSystem {
	const existsCache = new Map<string, { value: boolean; expiresAt: number }>();
	const statCache = new Map<
		string,
		{ value: ReturnType<FileSystem['statSync']>; expiresAt: number }
	>();
	return {
		...fs,
		existsSync: (path) => {
			const currentTime = now();
			const cached = existsCache.get(path);
			if (cached && currentTime < cached.expiresAt) {
				return cached.value;
			}
			const result = fs.existsSync(path);
			if (existsCache.size >= maxEntries) {
				existsCache.clear();
			}
			existsCache.set(path, { value: result, expiresAt: currentTime + ttlMs });
			return result;
		},
		statSync: (path) => {
			const currentTime = now();
			const cached = statCache.get(path);
			if (cached && currentTime < cached.expiresAt) {
				return cached.value;
			}
			const result = fs.statSync(path);
			if (statCache.size >= maxEntries) {
				statCache.clear();
			}
			statCache.set(path, { value: result, expiresAt: currentTime + ttlMs });
			return result;
		},
	};
}

const cachedRealFileSystem: FileSystem = withShortTtlStats(realFileSystem);

/**
 * Factory function to create the ESLint rule with a given file system.
 * This enables testing with mock file systems.
 */
export function createRule(fs: FileSystem): Rule.RuleModule {
	const useSharedTtlFs = fs === cachedRealFileSystem;
	return {
		meta: ruleMeta,
		create(context: Rule.RuleContext): Rule.RuleListener {
			const options: RuleOptions = context.options[0] || noOptions;
			let applyToImportsFrom = applyToImportsFromByOptions.get(options);
			if (!applyToImportsFrom) {
				applyToImportsFrom = resolveApplyToImportsFromOptions(options);
				applyToImportsFromByOptions.set(options, applyToImportsFrom);
			}
			if (applyToImportsFrom.length === 0) {
				return {};
			}

			const sourceText = getSourceText(context);
			let visitImports = true;
			let visitCommonJs = true;
			if (sourceText !== undefined) {
				if (!mayContainScopedModuleSpecifier(sourceText)) {
					return {};
				}
				visitImports = sourceText.includes('import');
				visitCommonJs = mayContainRequireCall(sourceText);
				if (!visitImports && !visitCommonJs) {
					return {};
				}
			}

			const preferImportedPackageSubpath = options.preferImportedPackageSubpath ?? true;
			const migratePendingConsumers = options.migratePendingConsumers ?? false;
			let fileState:
				| { fs: FileSystem; workspaceRoot: string; inScopePackages: Map<string, string> }
				| undefined;

			const ensureFileState = () => {
				if (!fileState) {
					const fileFs = useSharedTtlFs ? fs : withStatsOncePerFile(fs);
					const workspaceRoot =
						fileFs.cache.gitRepoRoot ??
						findWorkspaceRoot({
							startPath: dirname(context.filename),
							fs: fileFs,
							applyToImportsFrom,
						});
					const inScopePackages = getInScopePackages({
						workspaceRoot,
						fs: fileFs,
						applyToImportsFrom,
						migratePendingConsumers,
					});
					fileState = { fs: fileFs, workspaceRoot, inScopePackages };
				}
				return fileState;
			};

			const listener: Rule.RuleListener = {};

			if (visitImports) {
				listener.ImportDeclaration = (rawNode) => {
					const node = rawNode as unknown as ImportDeclarationNode;
					if (
						node.specifiers.length === 0 ||
						!node.source ||
						typeof node.source.value !== 'string' ||
						node.source.value.charCodeAt(0) !== 64 /* '@' */
					) {
						return;
					}
					const state = ensureFileState();
					handleImportDeclaration({
						...state,
						preferImportedPackageSubpath,
						node,
						context,
					});
				};
			}

			if (visitCommonJs) {
				listener.MemberExpression = (rawNode) => {
					const node = rawNode as unknown as TSESTree.MemberExpression;
					if (node.computed || node.property.type !== 'Identifier') {
						return;
					}
					const reqCall = unwrapToRequireCall(node.object as TSESTree.Expression);
					if (!reqCall) {
						return;
					}
					const modulePath = (reqCall.arguments[0] as TSESTree.StringLiteral).value;
					if (modulePath.charCodeAt(0) !== 64 /* '@' */) {
						return;
					}
					const state = ensureFileState();
					handleRequireMemberExpression({
						...state,
						preferImportedPackageSubpath,
						node,
						context,
					});
				};

				listener.VariableDeclarator = (rawNode) => {
					const node = rawNode as unknown as TSESTree.VariableDeclarator;
					if (
						node.id.type !== 'ObjectPattern' ||
						!node.init ||
						node.init.type !== 'CallExpression' ||
						!isPlainRequireCall(node.init)
					) {
						return;
					}
					const modulePath = (node.init.arguments[0] as TSESTree.StringLiteral).value;
					if (modulePath.charCodeAt(0) !== 64 /* '@' */) {
						return;
					}
					const state = ensureFileState();
					handleRequireDestructuringDeclarator({
						...state,
						preferImportedPackageSubpath,
						node,
						context,
					});
				};
			}

			return listener;
		},
	};
}

const rule: Rule.RuleModule = createRule(cachedRealFileSystem);

export default rule;
