import type * as ESTree from 'eslint-codemod-utils';

import type { StyleCall } from './style-calls';

type ParentedNode = ESTree.Node & { parent?: ParentedNode };

/**
 * Probe a candidate by following the same object and argument boundaries as the selector walker.
 * This avoids walking the style object again just to check membership.
 */
export function isWalkedStyleProperty(
	styleCall: Pick<StyleCall, 'node' | 'styleFunction'>,
	property: ESTree.Property,
): boolean {
	let object = (property as ParentedNode).parent;
	if (object?.type !== 'ObjectExpression') {
		return false;
	}

	let owner = object.parent;
	let nested = false;
	while (
		owner?.type === 'Property' &&
		owner.value === object &&
		owner.parent?.type === 'ObjectExpression'
	) {
		object = owner.parent;
		owner = object.parent;
		nested = true;
	}

	let argument: ESTree.Node = object;
	if (owner?.type === 'ArrowFunctionExpression' && owner.expression && owner.body === object) {
		argument = owner;
		owner = owner.parent;
	}

	return (
		(nested || (styleCall.styleFunction !== 'cssMap' && styleCall.styleFunction !== 'keyframes')) &&
		owner === styleCall.node &&
		styleCall.node.arguments.some((styleArgument) => styleArgument === argument)
	);
}
