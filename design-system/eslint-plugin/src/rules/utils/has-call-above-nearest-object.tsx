import type { Rule } from 'eslint';
import type { CallExpression } from 'estree';

// Whether a call above the nearest object expression containing the node passes the check, which is when a selector like 'CallExpression[callee.name="css"] ObjectExpression Property' matches the node
export const hasCallAboveNearestObject = (
	node: Rule.Node,
	isCall: (call: CallExpression) => boolean,
): boolean => {
	let object: Rule.Node | null = node.parent;
	while (object && object.type !== 'ObjectExpression') {
		object = object.parent;
	}
	for (let ancestor = object?.parent; ancestor; ancestor = ancestor.parent) {
		if (ancestor.type === 'CallExpression' && isCall(ancestor)) {
			return true;
		}
	}
	return false;
};
