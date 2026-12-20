import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
/**
 * This will return ADF to replace the titles in some macro
 * For example
 * {panel:title}aaa{panel}
 */
export function title(text: string, schema: Schema): PMNode {
	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	const mark = schema.marks.strong.create();
	const title = schema.text(text, [mark]);
	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	return schema.nodes.paragraph.createChecked({}, [title]);
}
