import type { Fragment, Mark, Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';

export const createBlockTaskItem = ({
	attrs,
	content,
	marks,
	schema,
}: {
	attrs?: Record<string, unknown> | null;
	content: PMNode[] | Fragment;
	marks?: readonly Mark[];
	schema: Schema;
}): PMNode => {
	const { blockTaskItem, paragraph } = schema.nodes;

	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	const newParagraph = paragraph.createChecked(
		null,
		content,
		// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
		marks?.filter((mark) => blockTaskItem.allowsMarkType(mark.type)),
	);

	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	return blockTaskItem.create(attrs ?? null, newParagraph);
};
