import type { Rule } from 'eslint';
import { isNodeOfType } from 'eslint-codemod-utils';

import { createLintRule } from '../utils/create-lint-rule';
import { getFormImportLocalNames } from '../utils/get-form-import-local-names';

type ResolvedProp = {
	node: any;
	value: unknown;
};

type StaticValue =
	| { known: false }
	| { known: true; value: boolean | null | number | string | undefined };

const getStaticValue = (value: any): StaticValue => {
	if (value === null) {
		return { known: true, value: true };
	}

	if (isNodeOfType(value, 'JSXExpressionContainer')) {
		return getStaticValue(value.expression);
	}

	if (isNodeOfType(value, 'Literal')) {
		if (
			typeof value.value === 'string' ||
			typeof value.value === 'number' ||
			typeof value.value === 'boolean' ||
			value.value === null
		) {
			return { known: true, value: value.value };
		}
	}

	if (isNodeOfType(value, 'Identifier') && value.name === 'undefined') {
		return { known: true, value: undefined };
	}

	if (isNodeOfType(value, 'TemplateLiteral') && value.expressions.length === 0) {
		return {
			known: true,
			value: value.quasis.map((quasi) => quasi.value.cooked ?? '').join(''),
		};
	}

	return { known: false };
};

const getPropertyName = (property: any): string | undefined => {
	if (property.computed) {
		return undefined;
	}

	if (isNodeOfType(property.key, 'Identifier')) {
		return property.key.name;
	}

	if (isNodeOfType(property.key, 'Literal') && typeof property.key.value === 'string') {
		return property.key.value;
	}

	return undefined;
};

const getResolvedProps = (attributes: readonly any[]) => {
	const props = new Map<string, ResolvedProp | undefined>();
	const markUnknownProps = () => {
		props.set('component', undefined);
		props.set('errorMessage', undefined);
	};

	attributes.forEach((attribute) => {
		if (isNodeOfType(attribute, 'JSXAttribute')) {
			if (isNodeOfType(attribute.name, 'JSXIdentifier')) {
				props.set(attribute.name.name, { node: attribute, value: attribute.value });
			}
			return;
		}

		if (!isNodeOfType(attribute, 'JSXSpreadAttribute')) {
			return;
		}

		if (!isNodeOfType(attribute.argument, 'ObjectExpression')) {
			markUnknownProps();
			return;
		}

		attribute.argument.properties.forEach((property) => {
			if (!isNodeOfType(property, 'Property')) {
				markUnknownProps();
				return;
			}

			const name = getPropertyName(property);
			if (!name) {
				markUnknownProps();
				return;
			}

			props.set(name, { node: property, value: property.value });
		});
	});

	return props;
};

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'require-field-error-message',
		type: 'problem',
		docs: {
			description: 'Requires component-driven Fields to provide an error message.',
			recommended: false,
			severity: 'error',
		},
		messages: {
			missingErrorMessage: 'Component-driven Field requires errorMessage.',
		},
	},

	create(context) {
		const fieldImports = new Set<string>();

		return {
			ImportDeclaration(node) {
				getFormImportLocalNames(node).Field?.forEach((localName) => fieldImports.add(localName));
			},

			JSXElement(node: any) {
				if (!isNodeOfType(node.openingElement.name, 'JSXIdentifier')) {
					return;
				}

				if (!fieldImports.has(node.openingElement.name.name)) {
					return;
				}

				const props = getResolvedProps(node.openingElement.attributes);
				const component = props.get('component');
				if (!component) {
					return;
				}

				const componentValue = getStaticValue(component.value);
				if (componentValue.known && !componentValue.value) {
					return;
				}

				const validate = props.get('validate');
				if (validate) {
					const validateValue = getStaticValue(validate.value);
					if (!validateValue.known || Boolean(validateValue.value)) {
						return;
					}
				}

				const errorMessage = props.get('errorMessage');
				if (!errorMessage) {
					if (props.has('errorMessage')) {
						return;
					}

					context.report({
						node: node.openingElement,
						messageId: 'missingErrorMessage',
					});
					return;
				}

				const errorMessageValue = getStaticValue(errorMessage.value);
				if (
					errorMessageValue.known &&
					(errorMessageValue.value === true ||
						!errorMessageValue.value ||
						(typeof errorMessageValue.value === 'string' && errorMessageValue.value.trim() === ''))
				) {
					context.report({
						node: errorMessage.node,
						messageId: 'missingErrorMessage',
					});
				}
			},
		};
	},
});

export default rule;
