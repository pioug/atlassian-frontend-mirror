import type { RefractorNode } from 'refractor';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import createLineElement from './create-line-element';

export default function flattenCodeTree(
	tree: RefractorNode[],
	offset: number = 0,
	className: string[] = [],
): RefractorNode[] {
	let newTree: RefractorNode[] = [];

	for (let i = 0; i < tree.length; i++) {
		const node = tree[i];
		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (node.type === 'text') {
			newTree.push(
				createLineElement({
					// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
					children: [node],
					lineNumber: offset,
					className,
				}),
			);
			// @ts-expect-error - FUN-1770 TS18048/TS2339: noUncheckedIndexedAccess diagnostics at this line
		} else if (node.children) {
			// If this node is a re-highlighted fenced code-block wrapper (added by
			// rehighlightFencedBlocks in get-code-tree.tsx), reset the accumulated
			// class list instead of concatenating onto ancestors.  Without this,
			// every token inside the fenced block inherits all ancestor classes
			// (e.g. "token code token code-block language-jsx token plain-text").
			// @ts-expect-error - FUN-1770 TS18048/TS2339: noUncheckedIndexedAccess diagnostics at this line
			const nodeClasses: string[] = node.properties.className || [];
			const isCodeBlock =
				fg('platform-code-highlight-markdown-safe') && nodeClasses.includes('code-block');
			// When entering a re-highlighted fenced code-block wrapper, reset the
			// accumulated ancestor classes to empty so children only carry their
			// own token classes (not the full ancestor chain).
			const classNames = isCodeBlock ? [] : className.concat(nodeClasses);
			// @ts-expect-error - FUN-1770 TS18048/TS2339: noUncheckedIndexedAccess diagnostics at this line
			flattenCodeTree(node.children, offset + 1, classNames).forEach((i) => newTree.push(i));
		}
	}
	return newTree;
}
