import { isNodeOfType } from 'eslint-codemod-utils';

import { JSXElementHelper as JSXElement } from '../../ast-nodes/jsx-element-helper';
import { createLintRule } from '../utils/create-lint-rule';
import { getAffectedPackageConfig } from '../utils/get-affected-package-config';
import { FORM_PACKAGE, getFormImportLocalNames } from '../utils/get-form-import-local-names';
import { AFFECTED_ATLASKIT_PACKAGES } from './affected-atlaskit-packages';
import { AFFECTED_HTML_ELEMENTS } from './affected-html-elements';

const ATLASKIT_FIELD_IMPORT = 'Field';

const rule: import('eslint').Rule.RuleModule = createLintRule({
	meta: {
		name: 'no-placeholder',
		type: 'problem',
		docs: {
			description:
				'Placeholders should not be used. If information should be given to the user about the proper type or formatting of a value, this should be included using a helper message that is associated to the input instead.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			noPlaceholder:
				"Remove placeholder from this input and put its instructions in persistent helper text. Give the helper an id and include that id in the input's aria-describedby, preserving any existing described-by ids and label.",
			noPlaceholderOnSimpleField:
				"Remove placeholder from this input and move its instructions to the containing Field's helperMessage prop; keep the input's accessible label.",
			noPlaceholderOnComplexField:
				'Remove placeholder from this input and render its instructions in HelperMessage from @atlaskit/form within the same Field. Keep the supplied fieldProps spread on the input so its aria-describedby references the generated helper id.',
		},
	},

	create(context) {
		let hasFieldImport: boolean = false;
		let fieldLocalName: string | null = null;
		const localComponentNames: string[] = [];

		return {
			ImportDeclaration(node) {
				const source = node.source.value;
				const affectedPackage = getAffectedPackageConfig(source, AFFECTED_ATLASKIT_PACKAGES);

				// Ignore non-atlaskit input/form packages
				if (!affectedPackage && source !== FORM_PACKAGE && source !== `${FORM_PACKAGE}/field`) {
					return;
				}

				if (!node.specifiers.length) {
					return;
				}

				const defaultImport = node.specifiers.filter(
					(spec) => spec.type === 'ImportDefaultSpecifier',
				);
				const namedImport = node.specifiers.filter((spec) => spec.type === 'ImportSpecifier');

				if (source === FORM_PACKAGE || source === `${FORM_PACKAGE}/field`) {
					const formImports = getFormImportLocalNames(node);
					const matchedFieldImport = formImports[ATLASKIT_FIELD_IMPORT]?.[0] ?? null;
					if (matchedFieldImport) {
						hasFieldImport = true;
						fieldLocalName = matchedFieldImport;
					}
				} else {
					const importNames = affectedPackage?.importNames ?? [];
					const usesDefaultImport = importNames.includes('default');
					const possibleNamedImports = importNames.filter((importName) => importName !== 'default');

					// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
					if (usesDefaultImport && defaultImport.length && defaultImport[0].local) {
						// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
						localComponentNames.push(defaultImport[0].local.name);
						// or if popup and using a named import
					} else if (possibleNamedImports.length >= 1 && namedImport.length) {
						namedImport.forEach((imp) => {
							if (
								imp.type === 'ImportSpecifier' &&
								'name' in imp.imported &&
								possibleNamedImports.includes(imp.imported.name)
							) {
								localComponentNames.push(imp.local.name);
							}
						});
					}
				}
			},
			JSXElement(node: any) {
				if (!isNodeOfType(node, 'JSXElement')) {
					return false;
				}

				const elName = JSXElement.getName(node);
				if (!elName) {
					return false;
				}

				// If it is one of the affected native HTML elements
				if (AFFECTED_HTML_ELEMENTS.includes(elName)) {
					// if has a placeholder attribute
					const hasPlaceholderAttribute = node.openingElement.attributes.find(
						(attr) => isNodeOfType(attr, 'JSXAttribute') && attr.name.name === 'placeholder',
					);

					if (hasPlaceholderAttribute) {
						return context.report({
							node: node.openingElement,
							messageId: 'noPlaceholder',
						});
					}
					// Else, it is a React component
				} else {
					// if none of the affected packages is imported, return
					if (localComponentNames.length === 0) {
						return;
					}
					// if component name is not in the list, exit
					if (
						!isNodeOfType(node.openingElement.name, 'JSXIdentifier') ||
						!localComponentNames.includes(node.openingElement.name.name)
					) {
						return;
					}

					if (hasFieldImport && fieldLocalName) {
						let _node: any = node;
						let hasParentField = false;
						let fieldType = 'Complex';
						// If node is a Field element or if
						while (
							isNodeOfType(_node, 'JSXElement') &&
							isNodeOfType(_node.openingElement.name, 'JSXIdentifier') &&
							!hasParentField
						) {
							const name = _node.openingElement.name.name;
							hasParentField = hasParentField || name === fieldLocalName;
							_node = _node.parent;
							// Skip up until a JSXElement or JSXAttribute is reached
							if (
								isNodeOfType(_node, 'JSXFragment') ||
								isNodeOfType(_node, 'ArrowFunctionExpression') ||
								isNodeOfType(_node, 'JSXExpressionContainer') ||
								isNodeOfType(_node, 'JSXAttribute')
							) {
								while (
									_node &&
									!isNodeOfType(_node, 'JSXElement') &&
									!isNodeOfType(_node, 'Program')
								) {
									if (isNodeOfType(_node, 'JSXAttribute')) {
										fieldType = 'Simple';
									}
									_node = _node.parent;
								}
							}
						}
						if (hasParentField) {
							// if has a placeholder attribute
							const hasPlaceholderAttribute = node.openingElement.attributes.find(
								(attr) => isNodeOfType(attr, 'JSXAttribute') && attr.name.name === 'placeholder',
							);

							if (hasPlaceholderAttribute) {
								return context.report({
									node: node.openingElement,
									messageId: `noPlaceholderOn${fieldType}Field`,
								});
							}
						}
					} else {
						// if has a placeholder attribute
						const hasPlaceholderAttribute = node.openingElement.attributes.find(
							(attr) => isNodeOfType(attr, 'JSXAttribute') && attr.name.name === 'placeholder',
						);

						if (hasPlaceholderAttribute) {
							return context.report({
								node: node.openingElement,
								messageId: 'noPlaceholder',
							});
						}
					}
				}
			},
		};
	},
});

export default rule;
