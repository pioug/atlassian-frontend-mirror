import { findParentNodeOfTypeClosestToPos } from '@atlaskit/editor-prosemirror/utils';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
export const isRichMediaInsideOfBlockNode = (view: EditorView, pos: number | boolean): boolean => {
	if (typeof pos !== 'number' || isNaN(pos) || !view) {
		return false;
	}

	const $pos = view.state.doc.resolve(pos);

	const { expand, nestedExpand, layoutColumn, bodiedSyncBlock } = view.state.schema.nodes;

	return !!findParentNodeOfTypeClosestToPos($pos, [
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		expand,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		nestedExpand,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		layoutColumn,
		// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
		bodiedSyncBlock,
	]);
};
