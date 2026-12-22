import { normalizeHeadingLevel } from '@atlaskit/adf-schema/heading';
import { getFragmentBackingArray } from '@atlaskit/editor-common/utils/slice';
import type { Node as PMNode, NodeType } from '@atlaskit/editor-prosemirror/model';
import { Fragment, Slice } from '@atlaskit/editor-prosemirror/model';

const normalizeHeadingLevels = (fragment: Fragment, heading: NodeType): Fragment => {
	let children: PMNode[] | undefined;
	for (let index = 0; index < fragment.childCount; index++) {
		const node = fragment.child(index);
		const content = node.childCount ? normalizeHeadingLevels(node.content, heading) : node.content;
		const level = node.type === heading ? normalizeHeadingLevel(node.attrs.level) : undefined;
		const normalized =
			level !== undefined && level !== node.attrs.level
				? node.type.create({ ...node.attrs, level }, content, node.marks)
				: node.copy(content);

		if (normalized !== node) {
			children ??= getFragmentBackingArray(fragment).slice();
			children[index] = normalized;
		}
	}
	return children ? Fragment.fromArray(children) : fragment;
};

export const normalizePastedHeadingLevels = (slice: Slice, heading?: NodeType): Slice => {
	if (!heading) {
		return slice;
	}
	const content = normalizeHeadingLevels(slice.content, heading);
	return content === slice.content ? slice : new Slice(content, slice.openStart, slice.openEnd);
};
