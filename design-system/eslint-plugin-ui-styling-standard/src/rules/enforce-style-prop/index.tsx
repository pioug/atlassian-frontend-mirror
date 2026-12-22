import type { Rule, Scope } from 'eslint';
import { type Identifier, isNodeOfType, type Node } from 'eslint-codemod-utils';
import type { ObjectExpression, Property, SpreadElement, VariableDeclarator } from 'estree-jsx';

import {
	getAllowedFunctionCalls,
	isAllowListedVariable,
} from '@atlaskit/eslint-utils/allowed-function-calls';
import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { findVariable } from '@atlaskit/eslint-utils/find-variable';

import { createLintRule } from '../utils/create-rule';
import { isTypeWrapper } from '../utils/is-type-wrapper';

type ObjProperty = Property | SpreadElement;
type IdentifierWithParent = Scope.Reference['identifier'] & Rule.NodeParentExtension;

const isIdentifierAllowed = (context: Rule.RuleContext, identifier: Identifier): boolean => {
	const variable = findVariable({
		sourceCode: getSourceCode(context),
		identifier: identifier,
	});

	if (!variable) {
		return false;
	}

	// If identifier is a RestElement, report warning
	if ((variable.identifiers[0] as IdentifierWithParent)?.parent?.type === 'RestElement') {
		return false;
	}

	const firstDef = variable.defs[0];
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	if (firstDef.type === 'Parameter') {
		// This ultimately comes from a function parameter, eg. `const value = props.value`
		// ultimately finds this `function (props)` or `function({ width })` and those are parameters
		return true;
	}

	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	if (firstDef.type !== 'Variable') {
		// If this isn't a variable, eg. not `const value = props.value`, it's not an identifier we can track
		return false;
	}

	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	const variableDefinition = firstDef.node as VariableDeclarator & Rule.NodeParentExtension;
	if (variableDefinition.type !== 'VariableDeclarator') {
		return false;
	}

	// Checking if identifier has been destructured from props within function
	// If it's a `let var = …`, ignore, we assume it's dynamically set (but it could be static)
	if ('kind' in variableDefinition.parent && variableDefinition.parent.kind === 'let') {
		return true;
	}

	// Allow for `const { width } = props as Props` (etc)
	let init = variableDefinition.init!;

	// This is not typed for TS types
	if (
		init.type === ('TSAsExpression' as string) &&
		'expression' in init &&
		typeof init.expression !== 'boolean'
	) {
		init = init.expression;
	}

	// If it's initialised by a call expression, ignore
	if (init.type === 'CallExpression') {
		return true;
	}

	if (init.type === 'BinaryExpression') {
		// If it's initialized like `const var = 1 * props.value`, validate either side
		if (init.left.type === 'MemberExpression') {
			return isIdentifierAllowed(context, init.left.object as Identifier);
		}

		if (init.right.type === 'MemberExpression') {
			return isIdentifierAllowed(context, init.right.object as Identifier);
		}
	}

	if (init.type === 'ConditionalExpression') {
		// If it's initialized like `const var = props.value ? 42 : 1`, validate either side
		if (init.test.type === 'MemberExpression') {
			return isIdentifierAllowed(context, init.test.object as Identifier);
		}

		if (init.consequent.type === 'MemberExpression') {
			return isIdentifierAllowed(context, init.consequent.object as Identifier);
		}

		if (init.alternate.type === 'MemberExpression') {
			return isIdentifierAllowed(context, init.alternate.object as Identifier);
		}
	}

	// Destructured from member expression
	// e.g. const width = props.width
	if (init.type === 'MemberExpression') {
		return isIdentifierAllowed(context, init.object as Identifier);
	}

	// Destructured from object pattern
	// e.g. const { width } = props
	return isIdentifierAllowed(context, init as Identifier);
};

const PROJECT_ELEVATION_SURFACE_VALUE = 'var(--project-elevation-surface)';
const PROJECT_THEME_TOKENS_PACKAGE = '@jira/platform__project-theme-tokens';

function isWrappedExpression(node: Node): node is Node & { expression: Node } {
	return isTypeWrapper(node);
}

/**
 * `as` / `satisfies` / `!` do not change the runtime value.
 */
function unwrapExpression(node: Node): Node {
	let current = node;
	while (isWrappedExpression(current)) {
		current = current.expression;
	}
	return current;
}

function isProjectThemeTokensImport(identifier: Identifier, context: Rule.RuleContext): boolean {
	const variable = findVariable({
		sourceCode: getSourceCode(context),
		identifier,
	});
	const definition = variable?.defs[0];
	if (!definition || variable.defs.length !== 1 || definition.type !== 'ImportBinding') {
		return false;
	}
	if (!isNodeOfType(definition.node, 'ImportSpecifier')) {
		return false;
	}

	const imported = definition.node.imported;
	if (
		!isNodeOfType(imported, 'Identifier') ||
		imported.name !== 'Tokens' ||
		!isNodeOfType(definition.parent, 'ImportDeclaration')
	) {
		return false;
	}

	const source = definition.parent.source.value;
	return (
		source === PROJECT_THEME_TOKENS_PACKAGE ||
		(typeof source === 'string' && source.startsWith(`${PROJECT_THEME_TOKENS_PACKAGE}/`))
	);
}

type ElevationSurfaceStyle = 'allow' | 'forbid' | 'none';

/**
 * `allow` is the exempt value. `forbid` is `*.ELEVATION_SURFACE` from any other binding,
 * which the normal member check would otherwise treat as dynamic. Scope lookup runs only then.
 * `satisfies` / `as` are unwrapped and are not matched on their own.
 */
function classifyElevationSurfaceStyle(
	expression: ObjectExpression,
	context: Rule.RuleContext,
): ElevationSurfaceStyle {
	if (expression.properties.length !== 1) {
		return 'none';
	}

	const property = expression.properties[0];
	if (
		!property ||
		!isNodeOfType(property, 'Property') ||
		property.computed ||
		property.shorthand ||
		property.method ||
		property.kind !== 'init'
	) {
		return 'none';
	}

	const name = isNodeOfType(property.key, 'Identifier')
		? property.key.name
		: isNodeOfType(property.key, 'Literal') && typeof property.key.value === 'string'
			? property.key.value
			: null;
	if (name !== 'background') {
		return 'none';
	}

	const value = unwrapExpression(property.value);
	if (isNodeOfType(value, 'Literal')) {
		return value.value === PROJECT_ELEVATION_SURFACE_VALUE ? 'allow' : 'none';
	}

	if (
		!isNodeOfType(value, 'MemberExpression') ||
		value.computed ||
		!isNodeOfType(value.property, 'Identifier') ||
		value.property.name !== 'ELEVATION_SURFACE' ||
		!isNodeOfType(value.object, 'Identifier')
	) {
		return 'none';
	}

	return isProjectThemeTokensImport(value.object, context) ? 'allow' : 'forbid';
}

/**
 * `const` binding that is not reassigned or mutated (`s.color = …`, `delete s.color`).
 */
function isUnmodifiedConst(variable: Scope.Variable): boolean {
	if (variable.defs.length !== 1) {
		return false;
	}

	const definition = variable.defs[0];
	const declaration = definition?.node.parent;
	if (
		!definition ||
		definition.type !== 'Variable' ||
		!isNodeOfType(definition.node, 'VariableDeclarator') ||
		!declaration ||
		!isNodeOfType(declaration, 'VariableDeclaration') ||
		declaration.kind !== 'const'
	) {
		return false;
	}

	return variable.references.every((reference) => !mutatesBinding(reference));
}

function mutatesBinding(reference: Scope.Reference): boolean {
	if (reference.init) {
		return false;
	}
	if (reference.isWrite()) {
		return true;
	}

	const identifier = reference.identifier as IdentifierWithParent;
	const parent = identifier.parent;
	if (isNodeOfType(parent, 'MemberExpression') && parent.object === identifier) {
		const write = parent.parent;
		return (
			(isNodeOfType(write, 'AssignmentExpression') && write.left === parent) ||
			(isNodeOfType(write, 'UpdateExpression') && write.argument === parent) ||
			(isNodeOfType(write, 'UnaryExpression') &&
				write.operator === 'delete' &&
				write.argument === parent)
		);
	}

	if (!isNodeOfType(parent, 'CallExpression') || parent.arguments[0] !== identifier) {
		return false;
	}

	const callee = parent.callee;
	return (
		isNodeOfType(callee, 'MemberExpression') &&
		!callee.computed &&
		isNodeOfType(callee.object, 'Identifier') &&
		callee.object.name === 'Object' &&
		isNodeOfType(callee.property, 'Identifier') &&
		callee.property.name === 'assign'
	);
}

function isPropertyValueAllowed(property: ObjProperty, context: Rule.RuleContext): boolean {
	if (property.type === 'SpreadElement') {
		return false;
	}

	// property.type === 'Property', moving on to check if value is static
	if (property.value.type === 'Literal') {
		return false;
	} else if (property.value.type === 'Identifier') {
		return isIdentifierAllowed(context, property.value);
	} else if (
		property.value.type === 'CallExpression' &&
		property.value.callee.type === 'Identifier'
	) {
		const variable = findVariable({
			sourceCode: getSourceCode(context),
			identifier: property.value.callee,
		});
		// Anything returned by getAllowedFunctionCalls should be used in css prop instead
		const functionAllowList = getAllowedFunctionCalls(context.options);
		if (
			!variable ||
			isAllowListedVariable({
				allowList: functionAllowList,
				variable,
			})
		) {
			return false;
		}
	} else if (
		property.value.type === 'MemberExpression' &&
		property.value.object.type === 'Identifier'
	) {
		const definitions = findVariable({
			sourceCode: getSourceCode(context),
			identifier: property.value.object,
		})?.defs;
		if (!definitions || !definitions.length) {
			return false;
		}
		const variable = definitions[0];
		if (!variable) {
			return false;
		}
		const varType = variable.type;

		if (varType === 'Variable') {
			if (!variable.node.init) {
				return false;
			}
			const varSource = variable.node.init.type;
			// Variables initialised by a call expression or object expression are ok
			if (varSource === 'CallExpression' || varSource === 'ObjectExpression') {
				return true;
			}
			// Check if member expression matches with function argument
		} else if (varType !== 'Parameter') {
			return false;
		}
	}
	return true;
}

/**
 * Returns true if the property is not nested within another property.
 */
function isShallowProperty(property: Property & Rule.NodeParentExtension): boolean {
	const objectPattern = property.parent;
	if (!isNodeOfType(objectPattern, 'ObjectPattern')) {
		return false;
	}

	return (
		isNodeOfType(objectPattern.parent, 'VariableDeclarator') ||
		isNodeOfType(objectPattern.parent, 'FunctionDeclaration') ||
		isNodeOfType(objectPattern.parent, 'FunctionExpression') ||
		isNodeOfType(objectPattern.parent, 'ArrowFunctionExpression')
	);
}

function isAllowedName(name: Identifier): boolean {
	return name.name === 'style';
}

function isAllowedDefinition(definition: Scope.Definition): boolean {
	const name = definition.name as IdentifierWithParent;
	const { parent } = name;

	if (!isNodeOfType(parent, 'Property')) {
		return false;
	}

	if (
		!isNodeOfType(parent.key, 'Identifier') ||
		!isNodeOfType(parent.value, 'Identifier') ||
		!isAllowedName(parent.key) ||
		!isAllowedName(parent.value)
	) {
		return false;
	}

	if (!isShallowProperty(parent)) {
		return false;
	}

	return true;
}

function isFirstParameter(identifier: IdentifierWithParent): boolean {
	if (
		!isNodeOfType(identifier.parent, 'FunctionDeclaration') &&
		!isNodeOfType(identifier.parent, 'ArrowFunctionExpression') &&
		!isNodeOfType(identifier.parent, 'FunctionExpression')
	) {
		return false;
	}

	return identifier.parent.params[0] === identifier;
}

const rule: Rule.RuleModule = createLintRule({
	meta: {
		name: 'enforce-style-prop',
		docs: {
			description: 'Disallows usage of static styles in the `style` attribute in components',
			recommended: true,
			severity: 'error',
		},
		messages: {
			'enforce-style-prop':
				'Move static style values into module-scoped cssMap() or css() declarations and apply them with css or xcss; keep only runtime values in style.',
		},
		type: 'problem',
	},
	file: (context) => {
		const { text } = getSourceCode(context);
		return text.includes('style') && text.includes('<') && text.includes('{') && {};
	},
	visit: {
		JSXAttribute: (attr: Node, _state, context) => {
			if (
				!isNodeOfType(attr, 'JSXAttribute') ||
				attr.name.type !== 'JSXIdentifier' ||
				attr.name.name !== 'style' ||
				!attr.value ||
				!isNodeOfType(attr.value, 'JSXExpressionContainer')
			) {
				return;
			}
			const node = attr.value;

			// Inline objects only. Identifiers reuse the scope lookup below, so this path
			// does not walk scope unless the value is Tokens.ELEVATION_SURFACE.
			if (!isNodeOfType(node.expression, 'Identifier')) {
				const inlineStyle = unwrapExpression(node.expression);
				if (isNodeOfType(inlineStyle, 'ObjectExpression')) {
					const elevationSurface = classifyElevationSurfaceStyle(inlineStyle, context);
					if (elevationSurface === 'allow') {
						return;
					}
					if (elevationSurface === 'forbid') {
						context.report({
							node: inlineStyle.properties[0] ?? inlineStyle,
							messageId: 'enforce-style-prop',
						});
						return;
					}
				}
			}

			// we've reached an attribute named style

			let expression: ObjectExpression | null = null;
			let reportOnNodeExpression: boolean = false;
			if (
				// @ts-expect-error -- TSAsExpression is not valid in estree
				node.expression.type === 'TSAsExpression' &&
				// @ts-expect-error -- TSAsExpression is not valid in estree
				node.expression.expression?.type === 'ObjectExpression'
			) {
				// This is a `style={{ … } as React.CSSProperties}` scenario
				// @ts-expect-error -- TSAsExpression is not valid in estree
				expression = node.expression.expression;
			} else if (node.expression.type === 'ObjectExpression') {
				// Typical `style={{ … }}` scenario
				expression = node.expression;
			} else if (node.expression.type === 'Identifier') {
				/*
				 * Example:
				 * ```tsx
				 * const style = { width: 100 };
				 * <div style={style} />
				 * ```
				 */
				const variable = findVariable({
					sourceCode: getSourceCode(context),
					identifier: node.expression,
				});

				const definition = variable?.defs?.[0];

				/**
				 * Allow passing a function parameter directly to the style prop
				 *
				 * @example
				 * function Component({ style }) { return <div style={style} />; }
				 *
				 * @example
				 * <Popper>
				 *   {({ ref, style }) => <div ref={ref} style={style} />}
				 * </Popper>
				 */
				if (definition?.type === 'Parameter' && isAllowedDefinition(definition)) {
					return;
				}

				/**
				 * Allow passing a value destructured in the body from a function parameter to the style prop
				 *
				 * @example
				 * function Component(props) {
				 * 	 const { style } = props;
				 * 	 return <div style={style} />;
				 * }
				 */
				if (variable && definition?.type === 'Variable' && definition.node.init) {
					const init = unwrapExpression(definition.node.init);
					if (isNodeOfType(init, 'ObjectExpression')) {
						const elevationSurface = classifyElevationSurfaceStyle(init, context);
						if (elevationSurface === 'allow' && isUnmodifiedConst(variable)) {
							return;
						}
						if (elevationSurface === 'forbid') {
							context.report({
								node: node.expression,
								messageId: 'enforce-style-prop',
							});
							return;
						}
					}
				}

				if (definition?.type === 'Variable' && definition.node.init?.type === 'Identifier') {
					const sourceVariable = findVariable({
						identifier: definition.node.init,
						sourceCode: getSourceCode(context),
					});

					const sourceDefinition = sourceVariable?.defs[0];

					if (sourceDefinition?.type === 'Parameter' && isAllowedDefinition(definition)) {
						return;
					}
				}

				// Types are alluding us here, but we really only want an ObjectExpression here
				// Additionally, if we have multiple variable definitions, we're in some unhandled scenario
				// so we're only going to look at the first one…
				const hopefulObjectExpression: ObjectExpression | undefined =
					variable?.defs?.[0]?.node?.init;
				if (hopefulObjectExpression?.type === 'ObjectExpression') {
					expression = hopefulObjectExpression;
				}

				reportOnNodeExpression = true;
			} else if (node.expression.type === 'MemberExpression') {
				/**
				 * Allow passing `props.style` to the style prop
				 */
				if (
					node.expression.object.type === 'Identifier' &&
					node.expression.property.type === 'Identifier' &&
					isAllowedName(node.expression.property)
				) {
					const variable = findVariable({
						sourceCode: getSourceCode(context),
						identifier: node.expression.object,
					});
					const definition = variable?.defs?.[0];
					if (
						definition?.type === 'Parameter' &&
						isFirstParameter(definition.name as IdentifierWithParent)
					) {
						return;
					}
				}
			}

			if (!expression?.properties) {
				context.report({
					node: node,
					messageId: 'enforce-style-prop',
				});

				return;
			}

			if (reportOnNodeExpression) {
				// In some cases we want to report on the `node.expression` itself, eg.
				// `styles` in `style={styles}` should get the error
				if (expression.properties.some((value) => !isPropertyValueAllowed(value, context))) {
					context.report({
						node: node.expression,
						messageId: 'enforce-style-prop',
					});
				}
			} else {
				// Typically we want to report on the individual styles, eg.
				// `color: 'red'` in `style={{ color: 'red' }}` should get the error
				expression.properties.forEach((value) => {
					if (!isPropertyValueAllowed(value, context)) {
						context.report({
							node: value,
							messageId: 'enforce-style-prop',
						});
					}
				});
			}
		},
	},
});

export default rule;
