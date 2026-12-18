import type { Rule } from 'eslint';
import {
	type Directive,
	type ImportDeclaration,
	isNodeOfType,
	type JSXIdentifier,
	type JSXOpeningElement,
	type ModuleDeclaration,
	type Statement,
} from 'eslint-codemod-utils';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';

import { createLintRule } from '../utils/create-lint-rule';
import { getConfig } from '../utils/get-deprecated-config';
import { isDeprecatedJSXAttributeConfig } from '../utils/is-deprecated-jsx-attribute-config';
import type { DeprecatedConfig } from '../utils/types';

export const noDeprecatedJSXAttributeMessageId = 'noDeprecatedJSXAttributes';

const isImportDeclaration = (
	programStatement: Directive | Statement | ModuleDeclaration,
): programStatement is ImportDeclaration => {
	return programStatement?.type === 'ImportDeclaration';
};

const findJSXElementName = (jsxAttributeNode: Rule.Node): string | undefined => {
	if (!jsxAttributeNode.parent || !isNodeOfType(jsxAttributeNode?.parent, 'JSXOpeningElement')) {
		return;
	}

	const openingElement = jsxAttributeNode.parent as JSXOpeningElement;
	if (!isNodeOfType(openingElement.name, 'JSXIdentifier')) {
		return;
	}

	return (openingElement.name as JSXIdentifier).name;
};

export const name = 'no-deprecated-apis';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name,
		type: 'suggestion',
		docs: {
			description: 'Disallow using deprecated APIs.',
			recommended: true,
			severity: 'error',
		},
		messages: {
			noDeprecatedJSXAttributes:
				'The {{propName}} prop on {{componentName}} imported from {{importSource}} is deprecated. {{migrationHint}}',
		},
		schema: [
			{
				type: 'object',
				properties: {
					deprecatedConfig: {
						type: 'object',
						properties: {
							'.+': {
								type: 'array',
								items: {
									type: 'object',
									properties: {
										moduleSpecifier: { type: 'string' },
										namedSpecifiers: {
											type: 'array',
											items: { type: 'string' },
										},
										actionableVersion: { type: 'string' },
									},
									required: ['moduleSpecifier'],
									additionalProperties: false,
								},
							},
						},
					},
				},
			},
		],
	},
	create(context) {
		// Get the rule configuration specified otherwise use default config.
		// A bit confusing as it seems that the default options have precedence over the user specified options.
		const deprecatedConfig: DeprecatedConfig =
			// TODO: JFP-2823 - this type cast was added due to Jira's ESLint v9 migration
			(context.options[0] as unknown as { deprecatedConfig?: DeprecatedConfig } | undefined)
				?.deprecatedConfig || getConfig('jsxAttributes');

		return {
			// find JSX attribute - find name of attribute - get source and find relevant identifiers.
			JSXAttribute(node: Rule.Node) {
				if (!isNodeOfType(node, 'JSXAttribute') || !isNodeOfType(node.name, 'JSXIdentifier')) {
					return;
				}
				const jsxAttributeName = node.name.name;

				if (
					!isDeprecatedJSXAttributeConfig(deprecatedConfig) ||
					!deprecatedConfig[jsxAttributeName]
				) {
					return;
				}

				const jsxElementName = findJSXElementName(node);

				if (!jsxElementName) {
					return;
				}
				const source = getSourceCode(context);

				// find an import for the path of the banned api
				deprecatedConfig[jsxAttributeName].forEach((importItem) => {
					// A file can have several imports from the same package (for example
					// `@atlaskit/select/types` and `@atlaskit/select`), so check all of them
					// for the one that binds our JSX element.
					let importNode: ImportDeclaration | undefined;
					let targetNode: ImportDeclaration['specifiers'][number] | undefined;
					for (const node of source.ast.body.filter(isImportDeclaration)) {
						if (
							typeof node.source.value !== 'string' ||
							!node.source.value.includes(importItem.moduleSpecifier)
						) {
							continue;
						}
						targetNode = node.specifiers.find(
							(specifier) => specifier.local.name === jsxElementName,
						);
						if (targetNode) {
							importNode = node;
							break;
						}
					}

					// check if the import exists
					if (!importNode || !targetNode) {
						return;
					}

					// if the import has named specifiers, check if the JSX element is one of them
					if (
						importItem?.namedSpecifiers?.length &&
						!importItem.namedSpecifiers.includes(targetNode.local.name)
					) {
						return;
					}

					// if we're here, there is a valid lint error.
					const importSource = String(importNode.source.value);
					const isHeadingLevel =
						jsxAttributeName === 'level' &&
						(importSource === '@atlaskit/heading' || importSource === '@atlaskit/heading/heading');
					context.report({
						node,
						messageId: 'noDeprecatedJSXAttributes',
						data: {
							propName: jsxAttributeName,
							componentName: jsxElementName,
							importSource,
							migrationHint: isHeadingLevel
								? 'Replace level with size using platform/packages/design-system/heading/examples/constellation/heading-migration.tsx (h700 becomes large); set as separately to preserve heading semantics.'
								: "Check this package's supported props and migration examples for its replacement API, preserving the component's behavior.",
						},
					});
				});
			},
		};
	},
});

export default rule;
