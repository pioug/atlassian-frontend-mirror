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

/**
 * Returns the value, and fails the test when the fixture does not supply it.
 * Use it where `noUncheckedIndexedAccess` types a fixture read as possibly `undefined`.
 */
export function required<T>(value: T | null | undefined, description: string): T {
	if (value === undefined || value === null) {
		throw new Error(`The test fixture does not supply ${description}.`);
	}
	return value;
}

/**
 * Returns the position of the `{name}` ref, and fails the test when the document has no such ref.
 */
export function refPosition(refs: Refs, name: string): number {
	return required(refs[name], `the {${name}} ref`);
}

// Helper functions
export const applyAndInvertTransaction =
	(doc: ProseMirrorNode) =>
	(transaction: Transaction, editorState: EditorState): EditorState => {
		let localState = editorState;
		const addColumnEndStep = required(transaction.steps[0], 'the add column step');

		// apply original transaction
		localState = localState.apply(transaction);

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
		editorState.tr.step(
			AddColumnStep.create(editorState.doc, refPosition(refs, ref), column, false),
		);
export const removeColumnAtFactory =
	(ref: string, column: number): CreateTransaction =>
	(editorState, refs) =>
		editorState.tr.step(
			AddColumnStep.create(editorState.doc, refPosition(refs, ref), column, true),
		);
