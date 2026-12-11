import type { CallExpression } from 'estree';

import { findIdentifierNode } from './find-identifier-node';

// Whether the leftmost identifier of node is one of the names from getSupportedImportNames, which a checker needs to match
export const isSupportedImportName = (
	names: ReadonlySet<string> | undefined,
	node: CallExpression['callee'],
): boolean => {
	const identifier = findIdentifierNode(node);
	return !names || (identifier !== null && names.has(identifier.name));
};
