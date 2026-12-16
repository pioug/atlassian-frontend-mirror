import type { Rule } from 'eslint';
import { isNodeOfType, type JSXAttribute } from 'eslint-codemod-utils';

import { createLintRule } from '../utils/create-lint-rule';
import { getFormImportLocalNames } from '../utils/get-form-import-local-names';
import { topLevelAttributeNames } from './top-level-attribute-names';

export const convertForm = 'Convert form to simple form';

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'use-simple-form',
		type: 'suggestion',
		hasSuggestions: true,
		docs: {
			description:
				'Encourage use of simple form for better developer experience and accessibility.',
			recommended: true,
			severity: 'warn',
		},
		messages: {
			useSimpleForm:
				'Convert this render-prop Form to plain JSX children so @atlaskit/form supplies the HTML form. Apply the offered conversion suggestion when available; otherwise preserve custom attributes and handlers using platform/packages/design-system/eslint-plugin/src/rules/use-simple-form/README.md.',
		},
	},
	create(context) {
		let formImport: string;

		return {
			ImportDeclaration(node) {
				formImport = getFormImportLocalNames(node).Form?.[0] ?? formImport;
			},
			JSXElement(node: Rule.Node) {
				if (!isNodeOfType(node, 'JSXElement')) {
					return;
				}
				if (!isNodeOfType(node.openingElement.name, 'JSXIdentifier')) {
					return;
				}

				// if no form import exists, skip
				if (!formImport) {
					return;
				}

				// if component is not field, skip
				if (node.openingElement.name.name !== formImport) {
					return;
				}

				// if children is not a render prop, skip
				const renderProps = node.children.find((child) =>
					isNodeOfType(child, 'JSXExpressionContainer'),
				);
				if (!renderProps) {
					return;
				}

				const renderPropExpression = renderProps.expression;
				// If not an arrow func, ignore
				if (!isNodeOfType(renderPropExpression, 'ArrowFunctionExpression')) {
					return;
				}

				const renderPropParams = renderPropExpression.params;
				// if it is not an object pattern, skip
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				if (!isNodeOfType(renderPropParams[0], 'ObjectPattern')) {
					return;
				}
				// if component uses more than just formProps in render props, skip
				const renderPropArgProperties = renderPropParams[0].properties;
				const formPropsProp = renderPropArgProperties.find(
					(property) =>
						isNodeOfType(property, 'Property') &&
						isNodeOfType(property.key, 'Identifier') &&
						property.key.name === 'formProps',
				);
				if (renderPropArgProperties.length > 1 || !formPropsProp) {
					return;
				}

				const attributes = node.openingElement.attributes;
				const lastProp = attributes.slice(-1)[0] || node.openingElement.name;

				const sourceCode = context.sourceCode;

				// if html form is not first child, don't give a fix
				const renderPropBody = renderPropExpression.body;
				const firstChildIsHTMLForm =
					isNodeOfType(renderPropBody, 'JSXElement') &&
					isNodeOfType(renderPropBody.openingElement.name, 'JSXIdentifier') &&
					renderPropBody.openingElement.name.name === 'form';

				// If this is not an HTML form. skip because we can't convert
				if (!firstChildIsHTMLForm) {
					return;
				}

				// A suggestion must preserve the handlers, attribute values and binding scope.
				const htmlAttributes = renderPropBody.openingElement.attributes;
				const binding =
					isNodeOfType(formPropsProp, 'Property') && isNodeOfType(formPropsProp.value, 'Identifier')
						? formPropsProp.value
						: undefined;
				const spreads = htmlAttributes.filter((attr) => isNodeOfType(attr, 'JSXSpreadAttribute'));
				const suppliedSpread =
					spreads.length === 1 &&
					binding &&
					// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
					isNodeOfType(spreads[0].argument, 'Identifier') &&
					// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
					spreads[0].argument.name === binding.name
						? spreads[0]
						: undefined;
				const bindingVariable =
					binding &&
					sourceCode
						.getDeclaredVariables(renderPropExpression)
						.find((variable) => variable.name === binding.name);
				const onlyUsedForSpread =
					suppliedSpread &&
					bindingVariable &&
					bindingVariable.references.every(
						(reference) => reference.identifier === suppliedSpread.argument,
					);
				const outerNames = attributes.flatMap((attr) =>
					isNodeOfType(attr, 'JSXAttribute') && isNodeOfType(attr.name, 'JSXIdentifier')
						? [attr.name.name]
						: [],
				);
				const inheritedNames: Record<string, string> = {
					'aria-label': 'label',
					'aria-labelledby': 'labelId',
					className: 'xcss',
					'data-testid': 'testId',
					autoComplete: 'autocomplete',
				};
				const unsafeAttribute = htmlAttributes.some((attr) => {
					if (!isNodeOfType(attr, 'JSXAttribute') || !isNodeOfType(attr.name, 'JSXIdentifier')) {
						return !isNodeOfType(attr, 'JSXSpreadAttribute');
					}
					const name = attr.name.name;
					return (
						['onSubmit', 'onKeyDown', 'ref', 'label', 'labelId', 'xcss'].includes(name) ||
						outerNames.includes(name) ||
						// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
						outerNames.includes(inheritedNames[name])
					);
				});
				const canSuggest =
					onlyUsedForSpread &&
					!unsafeAttribute &&
					!outerNames.includes('formProps') &&
					!attributes.some((attr) => isNodeOfType(attr, 'JSXSpreadAttribute')) &&
					node.children.every(
						(child) =>
							child === renderProps ||
							(isNodeOfType(child, 'JSXText') && child.value.trim() === ''),
					);

				context.report({
					node: node,
					messageId: 'useSimpleForm',
					suggest: canSuggest
						? [
								{
									desc: convertForm,
									fix: (fixer) => {
										const fixes: Rule.Fix[] = [];

										// add each attribute in the HTML form inside to the AK form
										const attrs: Record<string, JSXAttribute[]> = { topLevel: [], formProps: [] };
										const htmlFormAttributes = renderPropBody.openingElement.attributes;
										htmlFormAttributes.forEach((attr) => {
											if (
												isNodeOfType(attr, 'JSXAttribute') &&
												isNodeOfType(attr.name, 'JSXIdentifier')
											) {
												if (topLevelAttributeNames.includes(attr.name.name)) {
													// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
													attrs.topLevel.push(attr);
												} else {
													// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
													attrs.formProps.push(attr);
												}
											}
										});
										// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
										attrs.topLevel.forEach((attr) => {
											fixes.push(fixer.insertTextAfter(lastProp, ` ${sourceCode.getText(attr)}`));
										});
										// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
										if (attrs.formProps.length > 0) {
											// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
											const formPropsText = attrs.formProps
												.map((attr) => {
													const value = !attr.value
														? 'true'
														: isNodeOfType(attr.value, 'Literal')
															? JSON.stringify(attr.value.value)
															: isNodeOfType(attr.value, 'JSXExpressionContainer')
																? isNodeOfType(attr.value.expression, 'SequenceExpression')
																	? `(${sourceCode.getText(attr.value.expression)})`
																	: sourceCode.getText(attr.value.expression)
																: sourceCode.getText(attr.value);
													return `'${sourceCode.getText(attr.name)}': ${value}`;
												})
												.join(',\n');
											fixes.push(
												fixer.insertTextAfter(lastProp, ` formProps={{\n${formPropsText}\n}} `),
											);
										}

										// remove the body of the AK form
										fixes.push(fixer.remove(renderProps));

										// Get all children text of HTML form to be added to AK form
										let childrenText = '<>';
										renderPropBody.children.forEach((child) => {
											// Doing `as any` because it doesn't like spread props. I
											// added a test that verifies that this does indeed work,
											// though, so it's fine.
											childrenText += sourceCode.getText(child as any);
										});
										childrenText += '</>';

										// Add the children of the HTML form to the children of the AK form
										node.closingElement &&
											fixes.push(fixer.insertTextBefore(node.closingElement, childrenText));

										return fixes;
									},
								},
							]
						: [],
				});
			},
		};
	},
});

export default rule;
export { topLevelAttributeNames } from './top-level-attribute-names';
