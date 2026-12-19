import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

import { nodeMargins, spacingBetweenNodesForPreview } from './consts';

export const buildLayoutColumnMenuMeta = (
	anchorPos: number,
	openedViaKeyboard: boolean,
): { anchorPos: number; openedViaKeyboard: boolean } => ({
	anchorPos,
	openedViaKeyboard,
});

export const getNodeSpacingForDragPreview = (
	node?: PMNode | null,
): { bottom: string; top: string } => {
	if (!node) {
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return spacingBetweenNodesForPreview.default;
	}
	const nodeTypeName = node.type.name;
	if (nodeTypeName === 'heading') {
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return (
			spacingBetweenNodesForPreview[`heading${node.attrs.level}`] ??
			spacingBetweenNodesForPreview.default
		);
	}

	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
	return spacingBetweenNodesForPreview[nodeTypeName] ?? spacingBetweenNodesForPreview.default;
};

export const getNodeMarginsForDragPreview = (
	node?: PMNode | null,
): { bottom: number; top: number } => {
	if (!node) {
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return nodeMargins.default;
	}
	const nodeTypeName = node.type.name;
	if (nodeTypeName === 'heading') {
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return nodeMargins[`heading${node.attrs.level}`] ?? nodeMargins.default;
	}

	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
	return nodeMargins[nodeTypeName] ?? nodeMargins.default;
};
