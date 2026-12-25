import type { Rule } from 'eslint';
import type { Variable } from 'eslint-scope';
import type { Identifier, Property } from 'estree';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { findVariable } from '@atlaskit/eslint-utils/find-variable';

import { unwrapCheckedTypeExpressions } from './unwrap-checked-type-expressions';

// AST nodes are file-local; the selector result does not depend on which rule checks the key.
const selectorStart = /^[&.#:*+>~\[]/;
const selectorByProperty = new WeakMap<Property, string | null>();

export function getLocalStaticSelector(
	context: Rule.RuleContext,
	property: Property,
	resolvedVariable?: Variable,
): string | null {
	const { computed, key, value } = property;
	if (!computed || key.type !== 'Identifier' || value.type !== 'ObjectExpression') {
		return null;
	}

	const cached = selectorByProperty.get(property);
	if (cached !== undefined) {
		return cached;
	}

	const variable =
		resolvedVariable ?? findVariable({ identifier: key, sourceCode: getSourceCode(context) });
	const selector = getSelectorFromBinding(key, variable);
	selectorByProperty.set(property, selector);
	return selector;
}

function getSelectorFromBinding(key: Identifier, variable: Variable | null): string | null {
	const definition = variable?.defs[0];
	if (
		variable?.defs.length !== 1 ||
		definition?.type !== 'Variable' ||
		definition.parent.kind !== 'const' ||
		definition.node.id.type !== 'Identifier' ||
		(definition.parent as Rule.Node).parent.type === 'ExportNamedDeclaration'
	) {
		return null;
	}

	const initializer = definition.node.init;
	if (!initializer?.range || !key.range || initializer.range[1] > key.range[0]) {
		return null;
	}

	const value =
		initializer.type === 'Literal' ? initializer : unwrapCheckedTypeExpressions(initializer);
	if (value.type !== 'Literal' || typeof value.value !== 'string') {
		return null;
	}

	// Functional selectors keep their existing diagnostic until their supported syntax is assessed.
	if (value.value.includes('(')) {
		return null;
	}

	// Explicit selector syntax keeps this path separate from declaration and at-rule keys.
	if (!selectorStart.test(value.value.trimStart())) {
		return null;
	}

	const exported = variable.references.some(({ identifier }) => {
		const parentType = (identifier as Rule.Node).parent.type;
		return parentType === 'ExportSpecifier' || parentType === 'ExportDefaultDeclaration';
	});
	return exported ? null : value.value;
}
