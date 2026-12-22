import { InsertTypeAheadStages, InsertTypeAheadStep } from '@atlaskit/adf-schema/steps/type-ahead';
import type { InsertContentCallback } from '@atlaskit/editor-common/insert';
import { SelectItemMode } from '@atlaskit/editor-common/type-ahead';
import type { TypeAheadHandler, TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';
import type { Schema } from '@atlaskit/editor-prosemirror/model';
import { Fragment, Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { closeHistory } from '@atlaskit/prosemirror-history/closeHistory';

import type { SubmitPanelItemProps } from '../../typeAheadPluginType';
import { ACTIONS } from '../actions';
import { pluginKey } from '../key';
import { StatsModifier } from '../stats-modifier';
import { getPluginState } from '../utils';
import { closeTypeAhead } from './close-type-ahead';
import { insertBlockNode, insertInlineNodeOrFragment } from './insert-utils';
import { canOpenItemPanel, setItemPanel } from './item-panel';

const validateNode = ({
	schema,
	maybeNode,
}: {
	maybeNode: PMNode | object | string | Fragment | undefined;
	schema: Schema;
}): PMNode | Fragment | null => {
	if (!maybeNode) {
		return null;
	}
	if (maybeNode instanceof PMNode || maybeNode instanceof Fragment) {
		return maybeNode;
	}
	if (typeof maybeNode === 'string') {
		return schema.text(maybeNode);
	}
	try {
		return PMNode.fromJSON(schema, maybeNode);
	} catch (e) {
		// eslint-disable-next-line no-console
		console.error(e);
		return null;
	}
};

type CreateInsertCallbackProps = {
	editorState: EditorState;
	handler: TypeAheadHandler;
	mode: SelectItemMode;
	query: string;
	selectedIndex: number;
	textInserted: string;
	textStartPosition: number;
	wasInsertedBySpace: boolean;
};

const createInsertCallback =
	({
		editorState: state,
		handler,
		query,
		wasInsertedBySpace,
		selectedIndex,
		textStartPosition,
		textInserted,
	}: CreateInsertCallbackProps): InsertContentCallback =>
	(maybeNode, opts = {}): Transaction => {
		const { tr } = state;
		const position = {
			start: textStartPosition,
			end: textStartPosition + (wasInsertedBySpace ? textInserted.length : 0),
		};

		const node = validateNode({ schema: state.schema, maybeNode });
		if (!node) {
			closeTypeAhead(tr);
			// In this kind of situation we need to
			// delete the raw text query
			tr.delete(position.start, position.end);
			return tr;
		}

		node instanceof PMNode && node.isBlock
			? insertBlockNode({
					node,
					tr,
					position,
				})
			: insertInlineNodeOrFragment({
					maybeFragment: node,
					tr,
					position,
					selectInlineNode: Boolean(opts.selectInlineNode),
				});

		closeHistory(tr);
		if (wasInsertedBySpace) {
			return tr;
		}

		const config = {
			stage: InsertTypeAheadStages.INSERTING_ITEM,
			query,
			selectedIndex,
			trigger: handler.trigger,
		};
		tr.step(new InsertTypeAheadStep(config));
		return tr;
	};

type Position = {
	end: number;
	start: number;
};
type CreateDeleteRawTextCallbackProps = {
	insertItem: (state: EditorState) => Transaction | false;
	position: Position;
	query: string;
	selectedIndex: number;
	trigger: string;
	wasInsertedBySpace: boolean;
};
const createDeleteRawTextCallback = ({
	trigger,
	selectedIndex,
	position,
	query,
	wasInsertedBySpace,
	insertItem,
}: CreateDeleteRawTextCallbackProps) => {
	return (newState: EditorState): Transaction => {
		const tr = newState.tr;

		closeHistory(tr);

		if (!wasInsertedBySpace) {
			tr.delete(position.start, position.end);
			const config = {
				stage: InsertTypeAheadStages.DELETING_RAW_QUERY,
				selectedIndex,
				query,
				trigger,
			};
			tr.step(new InsertTypeAheadStep(config));
		}

		tr.setMeta(pluginKey, {
			action: ACTIONS.INSERT_ITEM,
			params: insertItem,
		});
		return tr;
	};
};

type Props = {
	handler: TypeAheadHandler;
	item: TypeAheadItem;
	mode: SelectItemMode;
	query: string;
	sourceListItem: Array<TypeAheadItem>;
};
type ExecuteSelectionProps = Omit<Props, 'item'> & {
	restoreFocus?: boolean;
	selectItem: (
		state: EditorState,
		insert: InsertContentCallback,
		meta: {
			mode: SelectItemMode;
			query: string;
			sourceListItem: Array<TypeAheadItem>;
			stats: ReturnType<StatsModifier['serialize']>;
		},
	) => Transaction | false | void;
};

const executeTypeAheadSelection =
	(view: EditorView) =>
	({
		selectItem,
		handler,
		mode,
		query,
		sourceListItem,
		restoreFocus = true,
	}: ExecuteSelectionProps): boolean => {
		const pluginState = getPluginState(view.state);
		if (!pluginState) {
			return false;
		}

		const stats = (pluginState.stats || new StatsModifier()).serialize();
		const meta = {
			mode,
			query,
			stats,
			sourceListItem,
		};
		const { tr } = view.state;
		const trigger = handler.trigger;
		let text = `${trigger}${query}`;
		if (mode === SelectItemMode.SPACE) {
			text = text.trim().concat(' ');
		}

		const selectedIndex = -1;
		const wasInsertedBySpace = mode === SelectItemMode.SPACE;
		const {
			selection: { from: textStartPosition },
		} = tr;

		// ProseMirror runs the insert callback in an appended transaction during dispatch.
		let insertedContent = false;
		const insertItem = (newEditorState: EditorState): Transaction | false => {
			const insertCallback = createInsertCallback({
				editorState: newEditorState,
				query,
				mode,
				handler,
				wasInsertedBySpace,
				selectedIndex,
				textInserted: text,
				textStartPosition,
			});
			let wasInsertCallbackCalled = false;
			const insertCallbackProxy = new Proxy(insertCallback, {
				apply(target, _thisContext, argumentsList) {
					wasInsertCallbackCalled = true;
					return target(...argumentsList);
				},
			});
			const nextTr = selectItem(newEditorState, insertCallbackProxy, meta);

			if (!wasInsertCallbackCalled && nextTr) {
				closeHistory(nextTr);
				if (!nextTr.getMeta(pluginKey)) {
					closeTypeAhead(nextTr);
				}
			}

			insertedContent = Boolean(
				wasInsertCallbackCalled && nextTr && !newEditorState.doc.eq(nextTr.doc),
			);
			return nextTr || false;
		};

		const position = {
			start: tr.selection.from,
			end: tr.selection.from + text.length,
		};
		tr.setMeta(pluginKey, {
			action: ACTIONS.INSERT_RAW_QUERY,
			params: createDeleteRawTextCallback({
				wasInsertedBySpace,
				selectedIndex,
				insertItem,
				position,
				query,
				trigger,
			}),
		});
		tr.insertText(text);
		closeHistory(tr);

		const originalDoc = view.state.doc;
		view.dispatch(tr);
		if (restoreFocus) {
			view.focus();
		}
		return insertedContent && !view.state.doc.eq(originalDoc);
	};

const insertSelectedItem = (view: EditorView, { item, handler, ...selection }: Props): boolean =>
	executeTypeAheadSelection(view)({
		...selection,
		handler,
		selectItem: (state, insert, meta) => handler.selectItem(state, item, insert, meta),
	});

export const insertTypeAheadItem =
	(view: EditorView) =>
	(props: Props): void => {
		const { item, handler, mode, sourceListItem } = props;
		const state = view.state;
		const pluginState = getPluginState(state);
		if (!pluginState) {
			return;
		}
		// A click can reach the previous row before the query update reaches plugin state.
		const query = (item.panel && pluginState.panelRefs?.query.current?.textContent) ?? props.query;
		if (mode !== SelectItemMode.SPACE && canOpenItemPanel(item, query)) {
			if (!pluginState.activePanel) {
				setItemPanel(view, item);
				if (getPluginState(view.state)?.activePanel) {
					handler.onItemPanelOpen?.(state, item, {
						mode,
						query,
						sourceListItem,
						stats: (pluginState.stats || new StatsModifier()).serialize(),
					});
				}
			}
			return;
		}

		insertSelectedItem(view, { ...props, query });
	};

export const submitPanelItem = (
	view: EditorView,
	{ panel, item, query }: SubmitPanelItemProps,
): boolean => {
	const state = getPluginState(view.state);
	if (
		state?.activePanel !== panel ||
		!state.triggerHandler ||
		state.query !== query ||
		state.panelRefs?.query.current?.textContent !== query ||
		!canOpenItemPanel(panel)
	) {
		return false;
	}
	return insertSelectedItem(view, {
		item,
		handler: state.triggerHandler,
		query,
		mode: SelectItemMode.SELECTED,
		sourceListItem: state.items,
	});
};

export const performTypeAheadSelection =
	(view: EditorView) =>
	({
		handler,
		query,
		restoreFocus,
		selectItem,
	}: {
		handler: TypeAheadHandler;
		query: string;
		restoreFocus?: boolean;
		selectItem: (insert: InsertContentCallback) => Transaction | false | void;
	}): void => {
		executeTypeAheadSelection(view)({
			handler,
			mode: SelectItemMode.SELECTED,
			query,
			restoreFocus,
			sourceListItem: [],
			selectItem: (_state, insert) => selectItem(insert),
		});
	};
