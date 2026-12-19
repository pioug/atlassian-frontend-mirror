import { Slice } from '@atlaskit/editor-prosemirror/model';
import type { Schema } from '@atlaskit/editor-prosemirror/model';

export const transformSingleColumnLayout = (slice: Slice, schema: Schema): Slice => {
	if (slice.content.childCount === 1 && slice.openStart === 0 && slice.openEnd === 0) {
		if (slice.content.firstChild?.type === schema.nodes.layoutColumn) {
			// @ts-expect-error TS18047 (FUN-1770 migration; preserve existing behavior)
			const newSlice = new Slice(slice.content.firstChild.content, 0, 0);
			return newSlice;
		} else if (
			slice.content.firstChild?.type === schema.nodes.layoutSection &&
			// @ts-expect-error TS18047 (FUN-1770 migration; preserve existing behavior)
			slice.content.firstChild.childCount === 1 &&
			// @ts-expect-error TS18047 (FUN-1770 migration; preserve existing behavior)
			slice.content.firstChild.firstChild?.type === schema.nodes.layoutColumn
		) {
			// @ts-expect-error TS18047 (FUN-1770 migration; preserve existing behavior)
			const newSlice = new Slice(slice.content.firstChild.firstChild.content, 0, 0);
			return newSlice;
		}
	}

	return slice;
};
