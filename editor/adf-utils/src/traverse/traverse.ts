import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { ADFEntity, VisitorCollection, EntityParent } from '../types';
import { validateVisitors } from './validateVisitors';

/**
 * Provides recursive, depth-first search document traversal. Use visitors collection to define nodes of interest.
 * If no visitor for given node is defined, no-op happens.
 * If visitor returns new node, the old node is replaced.
 * If visitor returns false, node is dropped from the document.
 * If visitor returns null/undefined/void, original node is used.
 * @param adf Document to traverse.
 * @param visitors Collection of visitors.
 */
export function traverse(adf: ADFEntity, visitors: VisitorCollection): false | ADFEntity {
	if (!validateVisitors(visitors)) {
		throw new Error(`Visitors are not valid: "${Object.keys(visitors).join(', ')}"`);
	}

	return traverseNode(
		adf,
		{ node: undefined },
		visitors,
		0,
		0,
		fg('platform_editor_adf_immutable_traversal'),
	);
}

function traverseNode(
	adfNode: ADFEntity,
	parent: EntityParent,
	visitors: VisitorCollection,
	index: number,
	depth: number,
	immutableTraversal: boolean,
): ADFEntity | false {
	const visitor = visitors[adfNode.type] || visitors['any'];

	let newNode = { ...adfNode };
	if (visitor) {
		const processedNode = visitor({ ...newNode }, parent, index, depth);

		if (processedNode === false) {
			return false;
		}

		if (immutableTraversal) {
			// Later visitors may update retained mutable results. Copy only frozen results
			// and the original-node fallback used when a visitor returns no replacement.
			newNode =
				processedNode && !Object.isFrozen(processedNode)
					? processedNode
					: { ...(processedNode || adfNode) };
		} else {
			newNode = processedNode || adfNode;
		}
	}

	if (newNode.content) {
		newNode.content = newNode.content.reduce<Array<ADFEntity>>((acc, node, idx) => {
			if (!node) {
				return acc;
			}
			const processedNode = traverseNode(
				node,
				{ node: newNode, parent },
				visitors,
				idx,
				depth + 1,
				immutableTraversal,
			);
			if (processedNode !== false) {
				acc.push(processedNode);
			}
			return acc;
		}, []);
	}

	return newNode;
}

// eslint-disable-next-line @atlaskit/editor/no-re-export
export { validateVisitors } from './validateVisitors';
