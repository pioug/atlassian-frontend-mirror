import type { Rule } from 'eslint';
import type {
	ExportNamedDeclaration,
	ExportSpecifier,
	ImportDeclaration,
	ImportDefaultSpecifier,
	ImportNamespaceSpecifier,
	ImportSpecifier,
} from 'eslint-codemod-utils';

import { getConfig } from '../utils/get-deprecated-config';
import { isDeprecatedImportConfig } from '../utils/is-deprecated-import-config';
import type { DeprecatedImportConfig, DeprecatedJSXAttributeConfig } from '../utils/types';
import { importNameWithCustomMessageId, pathWithCustomMessageId } from './constants';
import { getDeprecationIconHandler } from './handlers/icon';

export type CachedDeprecatedImportConfig = {
	config: DeprecatedImportConfig;
	deprecatedImportSources: Set<string>;
	commonPrefix: string;
	sourceMatchRegex: RegExp | null;
};

type ReturnObject = {
	checkImportNode: (node: ImportDeclaration & Rule.NodeParentExtension) => void;
	checkExportNode: (node: ExportNamedDeclaration & Rule.NodeParentExtension) => void;
	throwErrors: () => void;
};

type ConfigImportSpecifier = {
	importName: string;
	message: string;
};

type checkRestrictedPathAndReportArgs =
	| {
			importSource: string;
			type: 'import';
			node: ImportDeclaration & Rule.NodeParentExtension;
			importNames: Map<string, ImportSpecifier | ImportDefaultSpecifier | ImportNamespaceSpecifier>;
	  }
	| {
			importSource: string;
			type: 'export';
			node: ExportNamedDeclaration & Rule.NodeParentExtension;
			importNames: Map<string, ExportSpecifier>;
	  };

// Any JS string literal containing an escape sequence or line continuation has a quote followed by a backslash on the same line
const ESCAPED_STRING_LITERAL_REGEX = /['"][^'"\r\n]*\\/;

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getLongestCommonPrefix = (values: string[]): string => {
	if (values.length === 0) {
		return '';
	}
	let prefix = values[0]!;
	for (let i = 1; i < values.length; i++) {
		const value = values[i]!;
		let j = 0;
		const limit = Math.min(prefix.length, value.length);
		while (j < limit && prefix.charCodeAt(j) === value.charCodeAt(j)) {
			j++;
		}
		prefix = prefix.slice(0, j);
		if (prefix.length === 0) {
			return '';
		}
	}
	return prefix;
};

const buildCachedConfig = (
	rawConfig: DeprecatedJSXAttributeConfig | DeprecatedImportConfig,
): CachedDeprecatedImportConfig => {
	if (!isDeprecatedImportConfig(rawConfig)) {
		throw new Error('Config is invalid for deprecated imports');
	}

	const keys = Object.keys(rawConfig);
	const deprecatedImportSources = new Set<string>(keys);

	if (keys.some((key) => key.length === 0)) {
		return {
			config: rawConfig,
			deprecatedImportSources,
			commonPrefix: '',
			sourceMatchRegex: null,
		};
	}

	// Drop keys that already contain a shorter key to keep the alternation compact
	const sortedKeys = [...keys].sort((a, b) => a.length - b.length);
	const minimalKeys: string[] = [];
	for (const key of sortedKeys) {
		if (!minimalKeys.some((shorter) => key.includes(shorter))) {
			minimalKeys.push(key);
		}
	}

	return {
		config: rawConfig,
		deprecatedImportSources,
		commonPrefix: getLongestCommonPrefix(minimalKeys),
		sourceMatchRegex: new RegExp(minimalKeys.map(escapeRegExp).join('|')),
	};
};

let defaultCachedConfig: CachedDeprecatedImportConfig | undefined;
const customConfigCache = new WeakMap<object, CachedDeprecatedImportConfig>();

export const getCachedDeprecatedImportConfig = (
	context: Rule.RuleContext,
): CachedDeprecatedImportConfig => {
	const customConfig = (
		context.options[0] as
			| {
					deprecatedConfig?: DeprecatedJSXAttributeConfig | DeprecatedImportConfig;
			  }
			| undefined
	)?.deprecatedConfig;

	if (customConfig) {
		const cached = customConfigCache.get(customConfig);
		if (cached) {
			return cached;
		}
		const built = buildCachedConfig(customConfig);
		customConfigCache.set(customConfig, built);
		return built;
	}

	if (!defaultCachedConfig) {
		defaultCachedConfig = buildCachedConfig(getConfig('imports'));
	}
	return defaultCachedConfig;
};

export const mightContainDeprecatedImport = (
	text: string,
	cached: CachedDeprecatedImportConfig,
): boolean => {
	const { commonPrefix, sourceMatchRegex } = cached;
	if (sourceMatchRegex === null) {
		return true;
	}

	if ((commonPrefix === '' || text.includes(commonPrefix)) && sourceMatchRegex.test(text)) {
		return true;
	}

	return text.includes('\\') && ESCAPED_STRING_LITERAL_REGEX.test(text);
};

export const createChecks = (
	context: Rule.RuleContext,
	resolvedConfig: CachedDeprecatedImportConfig = getCachedDeprecatedImportConfig(context),
): ReturnObject => {
	const { config: cachedConfig, deprecatedImportSources } = resolvedConfig;
	let deprecatedIconHandler: ReturnType<typeof getDeprecationIconHandler> | undefined;

	const throwErrors = () => {
		deprecatedIconHandler?.throwErrors();
	};

	const getHandler = (importSource: string) => {
		if (importSource.startsWith('@atlaskit/icon')) {
			if (!deprecatedIconHandler) {
				deprecatedIconHandler = getDeprecationIconHandler(context);
			}
			return deprecatedIconHandler;
		}
	};

	/**
	 * Report a restricted path.
	 * @param {string} importSource path of the import
	 * @param {string} type whether the node is an import or export
	 * @param {node} node representing the restricted path reference
	 * @param {Map<string,TSESTree.Node>} importNames Map of import names that are being imported
	 * @returns {void}
	 * @private
	 */
	function checkRestrictedPathAndReport({
		importSource,
		type,
		node,
		importNames,
	}: checkRestrictedPathAndReportArgs): void {
		if (!deprecatedImportSources.has(importSource)) {
			return;
		}

		const restrictedPathMessages = cachedConfig;

		const config = restrictedPathMessages[importSource];

		const handler = getHandler(importSource);

		if (handler) {
			if (type === 'import') {
				handler.createImportError({
					node,
					importSource,
					// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
					config,
				});
			} else {
				handler.createExportError({
					node,
					importSource,
					// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
					config,
				});
			}
		} else {
			// Default behaviour
			// The message will only exist if the import is completely banned,
			// eg a deprecated package
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if ('message' in config) {
				context.report({
					node,
					messageId: pathWithCustomMessageId,
					data: {
						importSource,
						customMessage: config.message,
					} as any,
				});
			}

			// if there are specific named exports that are banned,
			// iterate through and check if they're being imported
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if ('importSpecifiers' in config) {
				config.importSpecifiers?.forEach((restrictedImport: ConfigImportSpecifier) => {
					if (importNames.has(restrictedImport.importName)) {
						context.report({
							node: importNames.get(restrictedImport.importName)!,
							messageId: importNameWithCustomMessageId,
							data: {
								importName: restrictedImport.importName,
								importSource: importSource,
								customMessage: restrictedImport.message,
							},
						});
					}
				});
			}
		}
	}

	/**
	 * Checks a node to see if any problems should be reported.
	 * @param {ASTNode} node The node to check.
	 * @returns {void}
	 * @private
	 */
	const checkImportNode = (node: ImportDeclaration & Rule.NodeParentExtension): void => {
		const importSource = (node as any).source.value.trim();
		if (!deprecatedImportSources.has(importSource)) {
			return;
		}

		const importNames = new Map<
			string,
			ImportSpecifier | ImportDefaultSpecifier | ImportNamespaceSpecifier
		>();

		if ('specifiers' in node) {
			for (const specifier of node.specifiers) {
				let name;

				if (specifier.type === 'ImportDefaultSpecifier') {
					name = 'default';
				} else if (specifier.type === 'ImportNamespaceSpecifier') {
					name = '*';
				} else if (specifier.type === 'ImportSpecifier') {
					name = specifier.imported.type === 'Identifier' ? specifier.imported.name : '';
				}

				if (name) {
					importNames.set(name, specifier);
				}
			}
		}

		checkRestrictedPathAndReport({ importSource, type: 'import', node, importNames });
	};

	/**
	 * Checks a node to see if any problems should be reported.
	 * @param {ASTNode} node The node to check.
	 * @returns {void}
	 * @private
	 */
	const checkExportNode = (node: ExportNamedDeclaration & Rule.NodeParentExtension): void => {
		if (!node.source || !node.source.value) {
			return;
		}

		const importSource = (node.source.value as string).trim();
		if (!deprecatedImportSources.has(importSource)) {
			return;
		}

		const importNames = new Map<string, ExportSpecifier>();

		if ('specifiers' in node) {
			for (const specifier of node.specifiers) {
				let name;

				if (specifier.local) {
					name = specifier.local.type === 'Identifier' ? specifier.local.name : '';
				}

				if (name) {
					importNames.set(name, specifier);
				}
			}
		}

		checkRestrictedPathAndReport({ importSource, type: 'export', node, importNames });
	};

	return {
		checkImportNode,
		checkExportNode,
		throwErrors,
	};
};
