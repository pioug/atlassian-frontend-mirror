import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import {
	INPUT_METHOD,
	ACTION,
	ACTION_SUBJECT,
	ACTION_SUBJECT_ID,
	EVENT_TYPE,
} from '@atlaskit/editor-common/analytics/types/enums';
import type { Command } from '@atlaskit/editor-common/types/command';
import type { Node, NodeType, Schema } from '@atlaskit/editor-prosemirror/model';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import { liftTarget } from '@atlaskit/editor-prosemirror/transform';
import { CellSelection } from '@atlaskit/editor-tables/cell-selection';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { ClearFormattingWithAnalyticsEditorCommand } from './types';
import { cellSelectionNodesBetween } from './utils/cell-selection';

export const FORMATTING_NODE_TYPES: string[] = ['heading', 'blockquote'];
export const FORMATTING_MARK_TYPES: string[] = [
	'em',
	'code',
	'strike',
	'strong',
	'underline',
	'textColor',
	'subsup',
	'backgroundColor',
];

const formatTypes: Record<string, string> = {
	em: ACTION_SUBJECT_ID.FORMAT_ITALIC,
	code: ACTION_SUBJECT_ID.FORMAT_CODE,
	strike: ACTION_SUBJECT_ID.FORMAT_STRIKE,
	strong: ACTION_SUBJECT_ID.FORMAT_STRONG,
	underline: ACTION_SUBJECT_ID.FORMAT_UNDERLINE,
	textColor: ACTION_SUBJECT_ID.FORMAT_COLOR,
	subsup: 'subsup',
	backgroundColor: ACTION_SUBJECT_ID.FORMAT_BACKGROUND_COLOR,
};

/**
 * Returns the content range of `node` (found at `pos` in the document from before the current
 * pass) in the current `tr.doc`. Without the experiment it keeps the old, unmapped positions, which
 * point at the wrong content after an earlier blockquote in the selection has been lifted.
 */
const mapNodeContentRange = (
	tr: Transaction,
	startStep: number,
	pos: number,
	node: Node,
): { from: number; to: number } => {
	const from = pos + 1;
	const to = pos + node.nodeSize - 1;
	if (
		tr.steps.length === startStep ||
		!isExperimentEnabled('platform_editor_bughunt_clear_fmt_multi_quote')
	) {
		return { from, to };
	}
	const mapping = tr.mapping.slice(startStep);
	return { from: mapping.map(from), to: mapping.map(to, -1) };
};

type WrapperNodeMatch = { node: Node; pos: number };

/**
 * Lifts the content out of wrapper nodes (panel or blockquote) collected during a read-only
 * traversal. Their positions are in the document from before this pass, so they are mapped through
 * the steps added by earlier lifts.
 */
const liftWrapperNodes = (
	tr: Transaction,
	wrapperNodes: WrapperNodeMatch[],
	nodeName: string,
	formattingCleared: string[],
): void => {
	const startStep = tr.steps.length;
	wrapperNodes.forEach(({ node, pos }) => {
		const { from, to } = mapNodeContentRange(tr, startStep, pos, node);
		const fromPos = tr.doc.resolve(from);
		const toPos = tr.doc.resolve(to);
		const nodeRange = fromPos.blockRange(toPos);
		if (nodeRange) {
			const targetLiftDepth = liftTarget(nodeRange);
			if (targetLiftDepth || targetLiftDepth === 0) {
				formattingCleared.push(nodeName);
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				tr.lift(nodeRange, targetLiftDepth!);
			}
		}
	});
};

// eslint-disable-next-line @repo/internal/deprecations/deprecation-ticket-required
/**
 * Consider removing this function when cleaning up platform_editor–toolbar_aifc
 * @deprecated use `clearFormattingWithAnalyticsNext` instead, which returns EditorCommand
 */
export function clearFormattingWithAnalytics(
	inputMethod: INPUT_METHOD.TOOLBAR | INPUT_METHOD.SHORTCUT | INPUT_METHOD.FLOATING_TB,
	editorAnalyticsAPI: EditorAnalyticsAPI | undefined,
): Command {
	return clearFormatting(inputMethod, editorAnalyticsAPI);
}

const clearNodeFormattingOnSelectionNext = (
	schema: Schema,
	tr: Transaction,
	formattedNodeType: NodeType,
	nodeName: string,
	formattingCleared: string[],
	wrapperNodes: WrapperNodeMatch[],
) => {
	return function (node: Node, pos: number) {
		if (node.type === formattedNodeType) {
			if (formattedNodeType.isTextblock) {
				tr.setNodeMarkup(pos, schema.nodes.paragraph);
				formattingCleared.push(nodeName);
				return false;
			} else {
				// In case of panel or blockquote. Only collect it here; it is lifted by
				// `liftWrapperNodes` once the traversal is done.
				wrapperNodes.push({ node, pos });
			}
		}
		return true;
	};
};

function clearNodeFormattingOnSelection(
	state: EditorState,
	tr: Transaction,
	formattedNodeType: NodeType,
	nodeName: string,
	formattingCleared: string[],
	wrapperNodes: WrapperNodeMatch[],
) {
	return function (node: Node, pos: number) {
		if (node.type === formattedNodeType) {
			if (formattedNodeType.isTextblock) {
				tr.setNodeMarkup(pos, state.schema.nodes.paragraph);
				formattingCleared.push(nodeName);
				return false;
			} else {
				// In case of panel or blockquote. Only collect it here; it is lifted by
				// `liftWrapperNodes` once the traversal is done.
				wrapperNodes.push({ node, pos });
			}
		}
		return true;
	};
}

export function clearFormatting(
	inputMethod?: INPUT_METHOD.TOOLBAR | INPUT_METHOD.SHORTCUT | INPUT_METHOD.FLOATING_TB,
	editorAnalyticsAPI?: EditorAnalyticsAPI | undefined,
): Command {
	return function (state, dispatch): boolean {
		const { tr } = state;
		const formattingCleared: string[] = [];

		FORMATTING_MARK_TYPES.forEach((mark) => {
			const { from, to } = tr.selection;
			const markType = state.schema.marks[mark];

			if (!markType) {
				return;
			}

			if (tr.selection instanceof CellSelection) {
				cellSelectionNodesBetween(tr.selection, tr.doc, (node, pos): boolean => {
					const isTableCell =
						node.type === state.schema.nodes.tableCell ||
						node.type === state.schema.nodes.tableHeader;

					if (!isTableCell) {
						return true;
					}

					if (tr.doc.rangeHasMark(pos, pos + node.nodeSize, markType)) {
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						formattingCleared.push(formatTypes[mark]);
						tr.removeMark(pos, pos + node.nodeSize, markType);
					}

					return false;
				});
			} else if (tr.doc.rangeHasMark(from, to, markType)) {
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				formattingCleared.push(formatTypes[mark]);
				tr.removeMark(from, to, markType);
			}
		});

		FORMATTING_NODE_TYPES.forEach((nodeName) => {
			const formattedNodeType = state.schema.nodes[nodeName];
			const { $from, $to } = tr.selection;
			// Read pass: collect wrapper nodes without changing `tr`, then lift them below.
			const wrapperNodes: WrapperNodeMatch[] = [];
			if (tr.selection instanceof CellSelection) {
				cellSelectionNodesBetween(
					tr.selection,
					tr.doc,
					clearNodeFormattingOnSelection(
						state,
						tr,
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						formattedNodeType,
						nodeName,
						formattingCleared,
						wrapperNodes,
					),
				);
			} else {
				tr.doc.nodesBetween(
					$from.pos,
					$to.pos,
					clearNodeFormattingOnSelection(
						state,
						tr,
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						formattedNodeType,
						nodeName,
						formattingCleared,
						wrapperNodes,
					),
				);
			}
			// Write pass
			liftWrapperNodes(tr, wrapperNodes, nodeName, formattingCleared);
		});

		tr.setStoredMarks([]);

		if (formattingCleared.length && inputMethod) {
			editorAnalyticsAPI?.attachAnalyticsEvent({
				action: ACTION.FORMATTED,
				eventType: EVENT_TYPE.TRACK,
				actionSubject: ACTION_SUBJECT.TEXT,
				actionSubjectId: ACTION_SUBJECT_ID.FORMAT_CLEAR,
				attributes: {
					inputMethod,
					formattingCleared,
					dropdownMenu:
						inputMethod === INPUT_METHOD.TOOLBAR || inputMethod === INPUT_METHOD.FLOATING_TB
							? 'textFormatting'
							: undefined,
				},
			})(tr);
		}

		if (dispatch) {
			dispatch(tr);
		}
		return true;
	};
}

export const clearFormattingWithAnalyticsNext: ClearFormattingWithAnalyticsEditorCommand =
	(editorAnalyticsApi) =>
	(inputMethod) =>
	({ tr }) => {
		const formattingCleared: string[] = [];
		const { schema } = tr.doc.type;

		FORMATTING_MARK_TYPES.forEach((mark) => {
			const { from, to } = tr.selection;
			const markType = schema.marks[mark];

			if (!markType) {
				return;
			}

			if (tr.selection instanceof CellSelection) {
				cellSelectionNodesBetween(tr.selection, tr.doc, (node, pos): boolean => {
					const isTableCell =
						node.type === tr.doc.type.schema.nodes.tableCell ||
						node.type === schema.nodes.tableHeader;

					if (!isTableCell) {
						return true;
					}

					if (tr.doc.rangeHasMark(pos, pos + node.nodeSize, markType)) {
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						formattingCleared.push(formatTypes[mark]);
						tr.removeMark(pos, pos + node.nodeSize, markType);
					}

					return false;
				});
			} else if (tr.doc.rangeHasMark(from, to, markType)) {
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				formattingCleared.push(formatTypes[mark]);
				tr.removeMark(from, to, markType);
			}
		});

		FORMATTING_NODE_TYPES.forEach((nodeName) => {
			const formattedNodeType = schema.nodes[nodeName];
			const { $from, $to } = tr.selection;
			// Read pass: collect wrapper nodes without changing `tr`, then lift them below.
			const wrapperNodes: WrapperNodeMatch[] = [];
			if (tr.selection instanceof CellSelection) {
				cellSelectionNodesBetween(
					tr.selection,
					tr.doc,
					clearNodeFormattingOnSelectionNext(
						schema,
						tr,
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						formattedNodeType,
						nodeName,
						formattingCleared,
						wrapperNodes,
					),
				);
			} else {
				tr.doc.nodesBetween(
					$from.pos,
					$to.pos,
					clearNodeFormattingOnSelectionNext(
						schema,
						tr,
						// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
						formattedNodeType,
						nodeName,
						formattingCleared,
						wrapperNodes,
					),
				);
			}
			// Write pass
			liftWrapperNodes(tr, wrapperNodes, nodeName, formattingCleared);
		});

		tr.setStoredMarks([]);

		if (formattingCleared.length && inputMethod) {
			editorAnalyticsApi?.attachAnalyticsEvent({
				action: ACTION.FORMATTED,
				eventType: EVENT_TYPE.TRACK,
				actionSubject: ACTION_SUBJECT.TEXT,
				actionSubjectId: ACTION_SUBJECT_ID.FORMAT_CLEAR,
				attributes: {
					inputMethod,
					formattingCleared,
					dropdownMenu:
						inputMethod === INPUT_METHOD.TOOLBAR || inputMethod === INPUT_METHOD.FLOATING_TB
							? 'textFormatting'
							: undefined,
				},
			})(tr);
		}

		return tr;
	};
