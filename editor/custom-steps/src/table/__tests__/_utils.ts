import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import type { DocBuilder, Refs } from '@atlaskit/editor-common/types/doc-builder';
import type { Node as ProseMirrorNode } from '@atlaskit/editor-prosemirror/model';
import type { Plugin, Transaction } from '@atlaskit/editor-prosemirror/state';
import { EditorState } from '@atlaskit/editor-prosemirror/state';
import { p, td } from '@atlaskit/editor-test-helpers/doc-builder';
import { setSelectionTransform } from '@atlaskit/editor-test-helpers/set-selection-transform/set-selection';
import { history } from '@atlaskit/prosemirror-history/history';
import { undo } from '@atlaskit/prosemirror-history/undo';

import { AddColumnStep } from '../add-column';

const createCell = (color: string, colspan?: number, rowspan?: number, text: string = '') =>
	td({ background: color, colspan, rowspan })(p(text));

export const createCellColorA: (
	colspan?: number | undefined,
	rowspan?: number | undefined,
	text?: string | undefined,
) => DocBuilder = createCell.bind(null, '#AAAAAA');
export const createCellColorB: (
	colspan?: number | undefined,
	rowspan?: number | undefined,
	text?: string | undefined,
) => DocBuilder = createCell.bind(null, '#BBBBBB');
export const createCellColorC: (
	colspan?: number | undefined,
	rowspan?: number | undefined,
	text?: string | undefined,
) => DocBuilder = createCell.bind(null, '#CCCCCC');

export const tdColorA: DocBuilder = createCellColorA();
export const tdColorB: DocBuilder = createCellColorB();
export const tdColorC: DocBuilder = createCellColorC();

// Helper functions
export const applyAndInvertTransaction =
	(doc: ProseMirrorNode) =>
	(transaction: Transaction, editorState: EditorState): EditorState => {
		let localState = editorState;
		const addColumnEndStep = transaction.steps[0];

		// apply original transaction
		localState = localState.apply(transaction);

		// @ts-expect-error - TS18048 - the table fixture supplies the value used by this operation
		const inverted = addColumnEndStep.invert(doc);

		// apply inverted step
		localState = localState.apply(localState.tr.step(inverted));
		return localState;
	};

export type CreateTransaction = (editorState: EditorState, refs: Refs) => Transaction;

export const setup = (
	doc: DocBuilder,
	plugins: Plugin[] = [],
): {
	editorState: EditorState;
	refs: Refs;
} => {
	const docWithRefs = doc(defaultSchema);
	const editorState = EditorState.create({
		doc: docWithRefs,
		plugins,
	});

	const { tr, refs } = setSelectionTransform(docWithRefs, editorState.tr);

	return {
		editorState: editorState.apply(tr),
		refs,
	};
};

export const testHistory = (
	doc: DocBuilder,
	firstTransaction: CreateTransaction,
	historyTransactions: CreateTransaction[],
): EditorState => {
	let { editorState, refs } = setup(doc, [history()]);

	const dispatch = (tr: Transaction) => {
		editorState = editorState.apply(tr);
	};

	dispatch(firstTransaction(editorState, refs));

	historyTransactions.forEach((createTransaction) => {
		dispatch(createTransaction(editorState, refs).setMeta('addToHistory', false));
	});

	undo(editorState, dispatch);

	return editorState;
};

// Factories
export const addColumnAtFactory =
	(ref: string, column: number): CreateTransaction =>
	(editorState, refs) =>
		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		editorState.tr.step(AddColumnStep.create(editorState.doc, refs[ref], column, false));
export const removeColumnAtFactory =
	(ref: string, column: number): CreateTransaction =>
	(editorState, refs) =>
		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		editorState.tr.step(AddColumnStep.create(editorState.doc, refs[ref], column, true));
