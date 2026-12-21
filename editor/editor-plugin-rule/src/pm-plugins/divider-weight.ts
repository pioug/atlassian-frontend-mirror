import { pmHistoryPluginKey } from '@atlaskit/editor-common/utils';
import { isReplaceDocOperation } from '@atlaskit/editor-common/utils/document';
import { isTextInput } from '@atlaskit/editor-common/utils/is-text-input';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import { Mapping } from '@atlaskit/editor-prosemirror/transform';

import { dividerWeightByTextStyle, type DividerTextStyle } from '../divider-weight';

const getTextStyle = (label: PMNode): DividerTextStyle => {
	if (label.type.name === 'heading') {
		return label.attrs.level;
	}
	return label.marks.some(
		(mark) => mark.type.name === 'fontSize' && mark.attrs.fontSize === 'small',
	)
		? 'small'
		: 'normal';
};

export const appendDividerWeightTransaction = (
	transactions: readonly Transaction[],
	oldState: EditorState,
	newState: EditorState,
): Transaction | null => {
	if (
		oldState.doc === newState.doc ||
		transactions.every((tr) => !tr.docChanged || (tr.steps.length === 1 && isTextInput(tr))) ||
		transactions.some((tr) => tr.getMeta(pmHistoryPluginKey) || tr.getMeta('isRemote')) ||
		isReplaceDocOperation(transactions, oldState)
	) {
		return null;
	}

	// one selection may include multiple dividers
	const diffStart = oldState.doc.content.findDiffStart(newState.doc.content);
	const diffEnd =
		diffStart === null ? null : oldState.doc.content.findDiffEnd(newState.doc.content);
	if (diffStart === null || !diffEnd) {
		return null;
	}

	// earlier steps may have shifted a divider. combine their position maps, then reverse
	// the mapping so we can look up each divider's previous label in the old document.
	const mapping = new Mapping();
	transactions.forEach((tr) => mapping.appendMapping(tr.mapping));
	const mapBack = mapping.invert();

	// diffEnd.b is the end in the new document. a deletion can leave an empty range.
	const from = Math.min(diffStart, newState.doc.content.size);
	const to = Math.max(from, Math.min(diffEnd.b, newState.doc.content.size));
	const tr = newState.tr;

	newState.doc.nodesBetween(from, to, (divider, pos) => {
		if (divider.type !== newState.schema.nodes.bodiedRule) {
			return;
		}

		// match the existing divider before comparing styles. a pasted or replaced divider
		// can occupy the same position as an old one and should keep its own weight.
		const mapped = mapBack.mapResult(pos, 1);
		const oldDivider = oldState.doc.nodeAt(mapped.pos);
		if (
			!oldDivider ||
			mapped.deleted ||
			oldDivider.type !== divider.type ||
			(oldDivider.attrs.localId &&
				divider.attrs.localId &&
				oldDivider.attrs.localId !== divider.attrs.localId)
		) {
			return false;
		}

		if (!oldDivider.firstChild || !divider.firstChild) {
			return false;
		}

		const style = getTextStyle(divider.firstChild);
		const weight = dividerWeightByTextStyle[style];

		if (
			style !== getTextStyle(oldDivider.firstChild) &&
			weight !== undefined &&
			divider.attrs.weight !== weight
		) {
			tr.setNodeAttribute(pos, 'weight', weight);
		}

		return false;
	});

	// append this transaction to the original edit transaction if the weight was updated
	return tr.steps.length > 0 ? tr : null;
};
