import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';

import { type TableDirection, TableDecorations } from '../../types';
import { getDecorations } from '../decorations/plugin';
import { pluginKey } from '../plugin-key';
import {
	createColumnInsertLine,
	createRowInsertLine,
	updateDecorations,
} from '../utils/decoration';

type InsertLineTarget = {
	direction: TableDirection;
	index: number;
	inactive?: boolean;
};

export const setInsertLine = (
	state: EditorState,
	target: InsertLineTarget | null,
	tr: Transaction = state.tr,
): Transaction => {
	const pending = tr.getMeta(pluginKey);
	const createLine = target?.direction === 'row' ? createRowInsertLine : createColumnInsertLine;
	// The decorations plugin maps this set through tr.mapping when applying the transaction.
	const line = target ? createLine(target.index, state.selection, target.inactive ?? false) : [];
	const decorationSet = updateDecorations(
		state.doc,
		pending?.data?.decorationSet ?? getDecorations(state),
		line,
		TableDecorations.INSERT_LINE,
	);
	return tr.setMeta(pluginKey, {
		...pending,
		type: pending?.type ?? 'SET_INSERT_LINE',
		data: { ...pending?.data, decorationSet },
	});
};
