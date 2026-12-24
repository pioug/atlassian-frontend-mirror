import type { Rule } from 'eslint';
import type { Variable } from 'eslint-scope';
import type {
	CallExpression,
	Expression,
	Identifier,
	Node,
	ObjectExpression,
	Property,
} from 'estree-jsx';

import {
	type AllowList,
	getAllowedDynamicKeys,
	getAllowedFunctionCalls,
	isAllowListedVariable,
} from '@atlaskit/eslint-utils/allowed-function-calls';
import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { findIdentifierNode } from '@atlaskit/eslint-utils/find-identifier-node';
import { findVariable } from '@atlaskit/eslint-utils/find-variable';

import { isTypeWrapper } from '../utils/is-type-wrapper';
import type { MessageId } from './messages';

type TypeAnnotation = {
	type: string;
	typeName?: { type: string; name: string };
	types?: TypeAnnotation[];
};

type TypeExpression = {
	type: string;
	expression: Node;
	typeAnnotation?: TypeAnnotation;
};

function hasUncheckedType(annotation: TypeAnnotation): boolean {
	return (
		annotation.type === 'TSAnyKeyword' ||
		annotation.type === 'TSUnknownKeyword' ||
		((annotation.type === 'TSUnionType' || annotation.type === 'TSIntersectionType') &&
			annotation.types?.some(hasUncheckedType) === true)
	);
}

function unwrapCheckedTypeExpressions(node: Node, allowConstAssertion = true): Node {
	let value = node;
	while (isTypeWrapper(value)) {
		const { type, typeAnnotation, expression } = value as unknown as TypeExpression;
		const isConstAssertion =
			allowConstAssertion &&
			type === 'TSAsExpression' &&
			typeAnnotation?.type === 'TSTypeReference' &&
			typeAnnotation.typeName?.type === 'Identifier' &&
			typeAnnotation.typeName.name === 'const';
		const isSatisfies =
			type === 'TSSatisfiesExpression' &&
			typeAnnotation !== undefined &&
			!hasUncheckedType(typeAnnotation);
		if (!isConstAssertion && !isSatisfies) {
			break;
		}
		value = expression;
	}
	return value;
}

function calculateArithmetic(operator: string, left: number, right: number): number | undefined {
	switch (operator) {
		case '+':
			return left + right;
		case '-':
			return left - right;
		case '*':
			return left * right;
		case '/':
			return left / right;
		case '%':
			return left % right;
		case '**':
			return left ** right;
		default:
			return undefined;
	}
}

function isReferenceToCssVar(variable: Variable) {
	const definitions = variable.defs;

	return definitions.every((definition) => {
		if (definition.type !== 'Variable') {
			return false;
		}

		const initializer = definition.node.init;
		if (!initializer) {
			return false;
		}

		return (
			initializer.type === 'Literal' &&
			typeof initializer.value === 'string' &&
			initializer.value.startsWith('--')
		);
	});
}

export class Linter {
	private readonly allowedDynamicKeys: AllowList;
	private readonly allowedFunctionCalls: AllowList;

	private readonly context: Rule.RuleContext;
	private readonly baseNode: CallExpression;
	private readonly cssMap: boolean;
	private readonly staticNumbers = new WeakMap<Node, number>();

	constructor(context: Rule.RuleContext, baseNode: CallExpression, cssMap: boolean) {
		this.context = context;
		this.baseNode = baseNode;
		this.cssMap = cssMap;

		this.allowedDynamicKeys = getAllowedDynamicKeys(context.options);
		this.allowedFunctionCalls = getAllowedFunctionCalls(context.options);
	}

	/**
	 * Wrapper around `context.report` to provide type checking on the message ID.
	 */
	private report(descriptor: { node: Node; messageId: MessageId }) {
		this.context.report(descriptor);
	}

	/**
	 * Fallback case to lint any identifier that is not otherwise handled.
	 */
	private lintUnhandledIdentifier(identifier: Identifier) {
		this.report({ node: identifier, messageId: 'no-variables' });
	}

	private getStaticNumber(value: Node, depth = 0, resolvedVariable?: Variable): number | undefined {
		if (depth >= 64) {
			return undefined;
		}
		const cached = this.staticNumbers.get(value);
		if (cached !== undefined) {
			return cached;
		}

		const expression = unwrapCheckedTypeExpressions(value);
		const result = this.calculateStaticNumber(expression, depth, resolvedVariable);
		const finite = result !== undefined && Number.isFinite(result) ? result : undefined;
		// A depth-limited lookup may succeed when reached on a shorter path.
		if (finite !== undefined) {
			this.staticNumbers.set(value, finite);
		}
		return finite;
	}

	private calculateStaticNumber(
		value: Node,
		depth: number,
		resolvedVariable?: Variable,
	): number | undefined {
		if (value.type === 'Literal' && typeof value.value === 'number') {
			return value.value;
		}

		if (value.type === 'UnaryExpression' && (value.operator === '+' || value.operator === '-')) {
			const argument = this.getStaticNumber(value.argument, depth + 1);
			return argument === undefined || value.operator === '+' ? argument : -argument;
		}

		if (value.type === 'BinaryExpression' && (value.left.type as string) !== 'PrivateIdentifier') {
			const left = this.getStaticNumber(value.left, depth + 1);
			if (left === undefined) {
				return undefined;
			}
			const right = this.getStaticNumber(value.right, depth + 1);
			return right === undefined ? undefined : calculateArithmetic(value.operator, left, right);
		}

		if (value.type !== 'Identifier' || value.name === 'undefined') {
			return undefined;
		}

		const variable =
			resolvedVariable ??
			findVariable({ identifier: value, sourceCode: getSourceCode(this.context) });
		const [definition] = variable?.defs ?? [];
		if (
			variable?.defs.length !== 1 ||
			definition?.type !== 'Variable' ||
			definition.parent?.kind !== 'const' ||
			definition.node.id.type !== 'Identifier'
		) {
			return undefined;
		}

		const initializer = definition.node.init;
		// Require a preceding initializer. This also excludes self-references and cycles.
		if (!initializer?.range || !value.range || initializer.range[1] > value.range[0]) {
			return undefined;
		}

		return this.getStaticNumber(initializer, depth + 1);
	}

	private lintIdentifier(value: Identifier) {
		if (value.name === 'undefined') {
			/**
			 * `undefined` gets caught implicitly anyway by other checks below,
			 * but we are explicitly handling it here.
			 *
			 * We could potentially introduce a distinct message for it as well.
			 */
			this.lintUnhandledIdentifier(value);
			return;
		}

		const variable = findVariable({
			identifier: value,
			// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
			sourceCode: this.context.sourceCode ?? this.context.getSourceCode(),
		});
		if (!variable) {
			this.lintUnhandledIdentifier(value);
			return;
		}

		/**
		 * Allows using whitelisted imported values
		 */
		if (
			isAllowListedVariable({
				allowList: this.allowedFunctionCalls,
				variable,
			})
		) {
			return;
		}

		const definitions = variable.defs;
		if (definitions.length === 0) {
			this.lintUnhandledIdentifier(value);
			return;
		}

		definitions.forEach((definition) => {
			if (definition.type === 'Variable') {
				if (
					definition.parent?.kind !== 'const' ||
					definition.node.id.type !== 'Identifier' ||
					!definition.node.init
				) {
					this.lintUnhandledIdentifier(value);
					return;
				}

				const initializer = unwrapCheckedTypeExpressions(definition.node.init);
				if (isTypeWrapper(initializer)) {
					this.report({ node: value, messageId: 'no-unsafe-type-assertions' });
					return;
				}

				if (
					initializer.type === 'Literal' ||
					this.getStaticNumber(value, 0, variable) !== undefined
				) {
					return;
				}

				/**
				 * Not allowing tagged template expressions through variables.
				 */
				if (initializer.type === 'TaggedTemplateExpression') {
					this.report({ node: value, messageId: 'no-function-calls' });
					return;
				}

				/**
				 * Variables can be used if they resolve to an allowed function call.
				 */
				if (initializer.type === 'CallExpression') {
					if (this.isAllowedFunctionCall(initializer)) {
						return;
					}
					this.report({ node: value, messageId: 'no-function-calls' });
					return;
				}

				if (initializer.type === 'TemplateLiteral') {
					for (const expression of initializer.expressions) {
						this.lintValue(expression);
					}
					return;
				}

				/**
				 * This branch is only here for clarity.
				 *
				 * We could fallback to `no-variables` for it too.
				 */
				if (initializer.type === 'ObjectExpression') {
					this.report({ node: value, messageId: 'no-object-references' });
					return;
				}
			}

			this.lintUnhandledIdentifier(value);
		});
	}

	private isAllowedDynamicKey(expression: Expression) {
		const identifier = findIdentifierNode(expression);
		if (!identifier) {
			return false;
		}

		const variable = findVariable({
			identifier,
			// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
			sourceCode: this.context.sourceCode ?? this.context.getSourceCode(),
		});
		if (!variable) {
			return false;
		}

		return (
			isReferenceToCssVar(variable) ||
			isAllowListedVariable({ allowList: this.allowedDynamicKeys, variable })
		);
	}

	private lintKey(property: Property) {
		const key = property.key as Node;

		const unwrappedKey = unwrapCheckedTypeExpressions(key);
		if (isTypeWrapper(unwrappedKey)) {
			this.report({ node: key, messageId: 'no-unsafe-type-assertions' });
			return;
		}

		if (
			property.computed &&
			unwrappedKey !== key &&
			unwrappedKey.type === 'Literal' &&
			typeof (unwrappedKey as { value?: unknown }).value === 'string'
		) {
			// Compiled supports satisfies on cssMap keys, but cannot extract a const-asserted key.
			if (this.cssMap && unwrapCheckedTypeExpressions(key, false) !== unwrappedKey) {
				this.report({ node: key, messageId: 'no-dynamic-keys' });
			}
			return;
		}

		/**
		 * If it's not computed then it must be a plain string.
		 *
		 * Private identifiers cannot be computed,
		 * but we need the extra check for type narrowing.
		 */
		if (!property.computed || property.key.type === 'PrivateIdentifier') {
			return;
		}

		/**
		 * Some dynamic keys are explicitly allowed.
		 */
		if (this.isAllowedDynamicKey(property.key)) {
			return;
		}

		this.report({ node: property.key, messageId: 'no-dynamic-keys' });
	}

	private isAllowedFunctionCall(value: CallExpression) {
		const identifier = findIdentifierNode(value);
		if (!identifier) {
			return false;
		}

		const variable = findVariable({
			identifier,
			// @ts-ignore - Jira's ESLint v10 types expose sourceCode, platform still checks with ESLint v9.
			sourceCode: this.context.sourceCode ?? this.context.getSourceCode(),
		});
		if (!variable) {
			return false;
		}

		return isAllowListedVariable({
			allowList: this.allowedFunctionCalls,
			variable,
		});
	}

	private lintFunctionCall(value: CallExpression) {
		if (this.isAllowedFunctionCall(value)) {
			return;
		}

		this.report({ node: value, messageId: 'no-function-calls' });
	}

	private lintObjectExpression(expression: ObjectExpression, cssMapRoot = false) {
		for (const property of expression.properties) {
			if (property.type === 'SpreadElement') {
				this.report({
					node: property,
					messageId: 'no-spread-elements',
				});
			} else {
				this.lintKey(property);
				this.lintValue(property.value, cssMapRoot);
			}
		}
	}

	private lintUnhandledValue(value: Node) {
		/**
		 * Default to blocking value if it isn't explictly handled.
		 */
		this.report({ node: value, messageId: 'no-unsafe-values' });
	}

	private lintValue(wrappedValue: Property['value'], cssMapVariant = false): void {
		const value = unwrapCheckedTypeExpressions(wrappedValue) as Property['value'];
		if (isTypeWrapper(value)) {
			this.report({ node: wrappedValue, messageId: 'no-unsafe-type-assertions' });
			return;
		}

		if (cssMapVariant && value !== wrappedValue) {
			this.lintUnhandledValue(wrappedValue);
			return;
		}

		/**
		 * Literals are always allowed by this rule.
		 */
		if (value.type === 'Literal') {
			return;
		}

		/**
		 * Allow negative numbers.
		 */
		if (
			value.type === 'UnaryExpression' &&
			((value.operator === '-' && value.argument.type === 'Literal') ||
				this.getStaticNumber(value) !== undefined)
		) {
			return;
		}

		if (value.type === 'TemplateLiteral') {
			for (const expression of value.expressions) {
				this.lintValue(expression);
			}
			return;
		}

		if (value.type === 'ConditionalExpression' || value.type === 'LogicalExpression') {
			this.report({ node: value, messageId: 'no-conditional-values' });
			return;
		}

		if (value.type === 'BinaryExpression') {
			// @ts-ignore -- this needs to be `ts-ignore` because this only errors in jira's typechecking due to update, not platform's
			this.lintValue(value.left);
			this.lintValue(value.right);
			return;
		}

		if (value.type === 'ObjectExpression') {
			this.lintObjectExpression(value);
			return;
		}

		if (value.type === 'Identifier') {
			this.lintIdentifier(value);
			return;
		}

		if (value.type === 'TaggedTemplateExpression') {
			this.report({ node: value, messageId: 'no-function-calls' });
			return;
		}

		if (value.type === 'CallExpression') {
			this.lintFunctionCall(value);
			return;
		}

		if (value.type === 'ArrowFunctionExpression' || value.type === 'FunctionExpression') {
			/**
			 * Function values are handled by `no-dynamic-styles` instead
			 */
			return;
		}

		if (value.type === 'MemberExpression') {
			this.report({ node: value, messageId: 'no-object-access' });
			return;
		}

		if (value.type === 'ArrayExpression') {
			this.report({ node: value, messageId: 'no-array-values' });
			return;
		}

		this.lintUnhandledValue(value);
	}

	private lintArgument(wrappedArgument: CallExpression['arguments'][number]) {
		const argument = unwrapCheckedTypeExpressions(wrappedArgument);
		if (isTypeWrapper(argument)) {
			this.report({ node: wrappedArgument, messageId: 'no-unsafe-type-assertions' });
			return;
		}

		if (this.cssMap && argument !== wrappedArgument) {
			this.lintUnhandledValue(wrappedArgument);
			return;
		}

		if (argument.type === 'ArrowFunctionExpression') {
			if (argument.body.type === 'ObjectExpression') {
				// Something in this form:
				//
				// const styles = styled.div(
				//     (props) => ({ color: props.height }),
				// );
				this.lintArgument(argument.body);
			}
			return;
		}

		if (argument.type === 'ArrayExpression') {
			for (const element of argument.elements) {
				if (element === null) {
					continue;
				}
				this.lintArgument(element);
			}
			return;
		}

		if (argument.type === 'ObjectExpression') {
			this.lintObjectExpression(argument, this.cssMap);
			return;
		}

		if (argument.type === 'CallExpression') {
			this.lintFunctionCall(argument);
			return;
		}

		if (argument.type === 'ConditionalExpression' || argument.type === 'LogicalExpression') {
			this.report({ node: argument, messageId: 'no-conditional-values' });
			return;
		}

		if (argument.type === 'Identifier' || argument.type === 'MemberExpression') {
			this.report({ node: argument, messageId: 'no-identifier-arguments' });
			return;
		}

		this.lintUnhandledValue(argument);
	}

	private lintArguments(args: CallExpression['arguments']) {
		for (const argument of args) {
			this.lintArgument(argument);
		}
	}

	run(): void {
		this.lintArguments(this.baseNode.arguments);
	}
}
