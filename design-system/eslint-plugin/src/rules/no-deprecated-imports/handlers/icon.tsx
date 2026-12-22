import type { Rule } from 'eslint';
import {
	type ExportNamedDeclaration,
	type Identifier,
	type ImportDeclaration,
	isNodeOfType,
	type JSXElement,
	literal,
} from 'eslint-codemod-utils';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import coreIconLabMetadata from '@atlaskit/icon-lab/metadata';
import coreIconMetadata from '@atlaskit/icon/metadata-core';

import { forEachChildNode, type VisitorKeys } from '../../utils/for-each-child-node';
import type { DeprecatedImportConfigEntry } from '../../utils/types';
import { pathWithCustomMessageId } from '../constants';

export type ImportIconDeprecationError = Rule.ReportDescriptor & { node: ImportDeclaration };
export type ExportIconDeprecationError = Rule.ReportDescriptor & { node: ExportNamedDeclaration };

export type ImportIconDeprecationErrorListAuto = {
	[key: string]: ImportIconDeprecationError;
};

export type ExportIconDeprecationErrorListAuto = {
	[key: string]: ExportIconDeprecationError;
};

type DeprecationIconHandler = (context: Rule.RuleContext) => {
	createImportError: (args: {
		node: ImportDeclaration;
		importSource: string;
		config: DeprecatedImportConfigEntry;
	}) => void;
	createExportError: (args: {
		node: ExportNamedDeclaration;
		importSource: string;
		config: DeprecatedImportConfigEntry;
	}) => void;
	throwErrors: () => void;
};

/**
 * __Deprecation icon handler__
 *
 * A deprecation icon handler which is responsible for displaying an error for deprecated icons.
 * It also includes a fixer to replace the deprecated icon with the new icon if a replacement exists.
 */
export const getDeprecationIconHandler: DeprecationIconHandler = (context: Rule.RuleContext) => {
	const jsxElements: Map<string, JSXElement[]> = new Map();
	const identifierContainers: Map<string, Rule.Node[]> = new Map();
	const importErrors: ImportIconDeprecationErrorListAuto = {};
	const exportErrors: ExportIconDeprecationErrorListAuto = {};

	const iconNameToImportSource: Map<string, string> = new Map();

	const getConfigFlag = (key: string, defaultValue: boolean) => {
		if (
			context.options &&
			context.options.length > 0 &&
			context.options[0] &&
			context.options[0].hasOwnProperty(key)
		) {
			return (context.options[0] as { [key: string]: any })[key] === !defaultValue
				? !defaultValue
				: defaultValue;
		}
		return defaultValue;
	};

	const getIconComponentName = (name: string) => {
		return name
			.split(/\W/) /* @ts-expect-error TS2532 */
			.map((part) => `${part[0].toUpperCase()}${part.slice(1)}`)
			.join('')
			.concat('Icon');
	};

	const createImportError = ({
		node,
		importSource,
		config,
	}: {
		node: ImportDeclaration;
		importSource: string;
		config: DeprecatedImportConfigEntry;
	}) => {
		if (config.message) {
			const myError: ImportIconDeprecationError = {
				node,
				messageId: pathWithCustomMessageId,
				data: {
					importSource,
					customMessage: config.message,
					unfixable: config.unfixable ? 'true' : 'false',
				},
			};
			importErrors[node.source.value as string] = myError;

			const importIconName = node.specifiers[0]?.local?.name;
			if (importIconName) {
				iconNameToImportSource.set(importIconName, importSource);
			}
		}
	};

	const createExportError = ({
		node,
		importSource,
		config,
	}: {
		node: ExportNamedDeclaration;
		importSource: string;
		config: DeprecatedImportConfigEntry;
	}) => {
		if (config.message) {
			const myError: ExportIconDeprecationError = {
				node,
				messageId: pathWithCustomMessageId,
				data: {
					importSource,
					customMessage: config.message,
				},
			};
			exportErrors[importSource] = myError;
		}
	};

	const collectIconUsages = () => {
		const sourceCode = getSourceCode(context);
		const visitorKeys = sourceCode.visitorKeys as VisitorKeys | undefined;

		const visit = (node: Rule.Node | null | undefined, parent: Rule.Node | null) => {
			if (!node || typeof node !== 'object') {
				return;
			}

			const { type } = node;
			if (type === 'JSXElement') {
				const jsxNode = node as unknown as JSXElement;
				if (
					'openingElement' in jsxNode &&
					isNodeOfType(jsxNode.openingElement.name, 'JSXIdentifier')
				) {
					const iconName = jsxNode.openingElement.name.name;
					const importSource = iconNameToImportSource.get(iconName);
					if (importSource) {
						const existing = jsxElements.get(importSource);
						if (existing) {
							existing.push(jsxNode);
						} else {
							jsxElements.set(importSource, [jsxNode]);
						}
					}
				}
			} else if (type === 'Identifier') {
				if (parent?.type === 'JSXExpressionContainer') {
					const iconName = (node as unknown as Identifier).name;
					const importSource = iconNameToImportSource.get(iconName);
					if (importSource) {
						const existing = identifierContainers.get(importSource);
						if (existing) {
							existing.push(parent);
						} else {
							identifierContainers.set(importSource, [parent]);
						}
					}
				}
				return;
			} else if (type === 'Literal') {
				return;
			}

			forEachChildNode(node, visitorKeys, (child) => {
				visit(child, node);
			});
		};

		visit(sourceCode.ast as unknown as Rule.Node, null);
	};

	const throwErrors = () => {
		const shouldTurnOffAutoFixer = getConfigFlag('turnOffAutoFixer', false);
		const importEntries = Object.entries(importErrors);
		let hasCollectedUsages = false;

		const ensureUsagesCollected = () => {
			if (!hasCollectedUsages && iconNameToImportSource.size > 0) {
				hasCollectedUsages = true;
				collectIconUsages();
			}
		};

		for (const [importSource, error] of importEntries) {
			if (importSource.includes('/migration/')) {
				const [_location, _, _migration, name] = importSource.split('/').slice(1);
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
				const [deprecatedIconName, legacyIconName] = name.split('--');

				// @ts-expect-error - FUN-1770 TS2538: noUncheckedIndexedAccess diagnostics at this line
				const replacement = coreIconMetadata[deprecatedIconName]?.replacement;
				if (replacement && error.data?.unfixable === 'false') {
					const newIconName = getIconComponentName(replacement.name);
					if (!shouldTurnOffAutoFixer) {
						ensureUsagesCollected();
						addAutoFix(
							error,
							importSource,
							`${replacement.location}/core/migration/${replacement.name}--${legacyIconName}`,
							newIconName,
						);
					}
				}
			} else {
				const [location, _, name] = importSource.split('/').slice(1);

				let metadata;
				if (location === 'icon') {
					metadata = coreIconMetadata;
				} else if (location === 'icon-lab') {
					metadata = coreIconLabMetadata;
				}

				// @ts-expect-error - FUN-1770 TS2538: noUncheckedIndexedAccess diagnostics at this line
				const replacement = metadata?.[name]?.replacement;
				if (replacement) {
					const newIconName = getIconComponentName(replacement.name);
					if (!shouldTurnOffAutoFixer) {
						ensureUsagesCollected();
						addAutoFix(
							error,
							importSource,
							`${replacement.location}/core/${replacement.name}`,
							newIconName,
						);
					}
				}
			}
			context.report(error);
		}

		for (const error of Object.values(exportErrors)) {
			context.report(error);
		}
	};

	const addAutoFix = (
		error: ImportIconDeprecationError,
		importSource: string,
		newImportSource: string,
		newIconName: string,
	) => {
		error.fix = (fixer) => {
			const fixes: Rule.Fix[] = [];

			// Find and update all usages of this icon in JSX with the replacement icon
			const jsxUsageNodes = jsxElements.get(importSource);
			if (jsxUsageNodes) {
				for (const usageNode of jsxUsageNodes) {
					fixes.push(fixer.replaceText(usageNode.openingElement.name, newIconName));
				}
			}

			// Find and update all usages of this icon in identifiers with the replacement icon
			const usageContainers = identifierContainers.get(importSource);
			if (usageContainers) {
				for (const containerNode of usageContainers) {
					fixes.push(fixer.replaceText(containerNode, `{${newIconName}}`));
				}
			}

			fixes.push(
				fixer.replaceText(
					error.node,
					`${literal(`import ${newIconName} from '${newImportSource}'`)};`,
				),
			);

			return fixes;
		};
	};

	return {
		createImportError,
		createExportError,
		throwErrors,
	};
};
