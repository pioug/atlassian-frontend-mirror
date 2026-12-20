import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type {
	EditorState,
	ReadonlyTransaction,
	Transaction,
} from '@atlaskit/editor-prosemirror/state';
import { PluginKey } from '@atlaskit/editor-prosemirror/state';
import { Decoration, DecorationSet } from '@atlaskit/editor-prosemirror/view';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { CellSelection } from '@atlaskit/editor-tables/cell-selection';
import { findCellClosestToPos } from '@atlaskit/editor-tables/utils';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

import type { PluginInjectionAPI } from '../../types';
import { TableCssClassName as ClassName } from '../../types';
import { ACTIVE_CURSOR_CELL_ATTR } from './constants';
import { ActiveCellHighlightOverlayView } from './overlay-view';

interface ActiveCellHighlightState {
	/** Position of the currently highlighted cell, or -1 if none */
	cellPos: number;
	decorationSet: DecorationSet;
	/** Whether the editor has had its first interaction. */
	hasHadInteraction?: boolean;
}

type ActiveCellHighlightStateField = {
	apply: (
		tr: Transaction | ReadonlyTransaction,
		prev: ActiveCellHighlightState,
		oldState: EditorState,
		newState: EditorState,
	) => ActiveCellHighlightState;
	init: (config: unknown, state: EditorState) => ActiveCellHighlightState;
};

const EMPTY_STATE: ActiveCellHighlightState = {
	cellPos: -1,
	decorationSet: DecorationSet.empty,
};

export const activeCellHighlightPluginKey: PluginKey<ActiveCellHighlightState> =
	new PluginKey<ActiveCellHighlightState>('tableActiveCellHighlight');

/**
 * Returns the position of the cell containing the cursor, or -1 if the cursor
 * is not in a table cell or the selection is a CellSelection.
 */
const getActiveCellPos = (state: EditorState): number => {
	if (state.selection instanceof CellSelection) {
		return -1;
	}

	try {
		const cell = findCellClosestToPos(state.selection.$from);
		return cell ? cell.pos : -1;
	} catch {
		return -1;
	}
};

/** Builds the decoration state highlighting the cell at `cellPos`. */
const buildState = (cellPos: number, state: EditorState): ActiveCellHighlightState => {
	if (cellPos === -1) {
		return EMPTY_STATE;
	}

	try {
		const cell = state.doc.nodeAt(cellPos);
		if (!cell) {
			return EMPTY_STATE;
		}

		const decoration = Decoration.node(cellPos, cellPos + cell.nodeSize, {
			class: ClassName.ACTIVE_CURSOR_CELL,
		});

		return {
			cellPos,
			decorationSet: DecorationSet.create(state.doc, [decoration]),
		};
	} catch {
		return EMPTY_STATE;
	}
};

/** Keep the highlight on the whole active cell after document edits. */
const mapOrRebuildActiveCellHighlight = (
	tr: Transaction | ReadonlyTransaction,
	prev: ActiveCellHighlightState,
	newState: EditorState,
	nextCellPos: number,
): ActiveCellHighlightState => {
	const decorationSet = prev.decorationSet.map(tr.mapping, newState.doc);
	const decorations = decorationSet.find();
	const cell = nextCellPos === -1 ? null : newState.doc.nodeAt(nextCellPos);
	if (
		cell &&
		decorations.length === 1 &&
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		decorations[0].from === nextCellPos &&
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		decorations[0].to === nextCellPos + cell.nodeSize
	) {
		return { cellPos: nextCellPos, decorationSet, hasHadInteraction: true };
	}
	return { ...buildState(nextCellPos, newState), hasHadInteraction: true };
};

const hasHadInteraction = (api: PluginInjectionAPI | undefined): boolean => {
	// The interaction plugin is optional - when absent, default to treating the editor as
	// interacted.
	if (!api?.interaction) {
		return true;
	}

	return api.interaction.sharedState.currentState()?.interactionState !== 'hasNotHadInteraction';
};

/** Stays hidden until the first interaction. */
const createStateField = (api: PluginInjectionAPI | undefined): ActiveCellHighlightStateField => ({
	init: (_config, state) => {
		const interacted = hasHadInteraction(api);
		if (
			fg('platform_editor_table_q4_inp_fix') ||
			isExperimentEnabled('platform_editor_table_active_cell_dom_toggle')
		) {
			return {
				cellPos: interacted ? getActiveCellPos(state) : -1,
				decorationSet: DecorationSet.empty,
				hasHadInteraction: interacted,
			};
		}
		return {
			...(interacted ? buildState(getActiveCellPos(state), state) : EMPTY_STATE),
			hasHadInteraction: interacted,
		};
	},

	apply: (tr, prev, _oldState, newState) => {
		const interacted = hasHadInteraction(api);

		// Keep the highlight hidden until the first interaction has happened.
		if (!interacted) {
			return prev;
		}

		// `true` only on the single transaction that crosses from "no interaction"
		// to "interacted" — the meta-only transaction that reveals the highlight.
		const isFirstInteraction = !prev.hasHadInteraction;

		if (!tr.docChanged && !tr.selectionSet && !isFirstInteraction) {
			// Doc, selection and interaction are all unchanged — nothing to do.
			return prev;
		}

		const nextCellPos = getActiveCellPos(newState);

		if (
			fg('platform_editor_table_q4_inp_fix') ||
			isExperimentEnabled('platform_editor_table_active_cell_dom_toggle')
		) {
			if (nextCellPos === prev.cellPos && !isFirstInteraction) {
				return prev;
			}
			return { cellPos: nextCellPos, decorationSet: DecorationSet.empty, hasHadInteraction: true };
		}

		if (tr.docChanged && expValEquals('platform_editor_table_q4_loveability', 'isEnabled', true)) {
			return mapOrRebuildActiveCellHighlight(tr, prev, newState, nextCellPos);
		}
		if (nextCellPos === prev.cellPos && !isFirstInteraction) {
			return prev;
		}

		return { ...buildState(nextCellPos, newState), hasHadInteraction: true };
	},
});

class ActiveCellHighlightView {
	private readonly view: EditorView;
	private cellDom: HTMLElement | null = null;

	constructor(view: EditorView) {
		this.view = view;
		this.sync();
	}

	update(view: EditorView, prevState: EditorState): void {
		const prev = activeCellHighlightPluginKey.getState(prevState);
		const next = activeCellHighlightPluginKey.getState(view.state);
		if (prev === next && prevState.doc === view.state.doc) {
			return;
		}
		this.sync();
	}

	destroy(): void {
		this.cellDom?.removeAttribute(ACTIVE_CURSOR_CELL_ATTR);
		this.cellDom = null;
	}

	private sync(): void {
		const cellPos = activeCellHighlightPluginKey.getState(this.view.state)?.cellPos ?? -1;
		let next: HTMLElement | null = null;
		if (cellPos !== -1) {
			try {
				const dom = this.view.nodeDOM(cellPos);
				next = dom instanceof HTMLElement ? dom : null;
			} catch {
				next = null;
			}
		}

		if (next === this.cellDom) {
			if (next && !next.hasAttribute(ACTIVE_CURSOR_CELL_ATTR)) {
				next.setAttribute(ACTIVE_CURSOR_CELL_ATTR, 'true');
			}
			return;
		}

		this.cellDom?.removeAttribute(ACTIVE_CURSOR_CELL_ATTR);
		next?.setAttribute(ACTIVE_CURSOR_CELL_ATTR, 'true');
		this.cellDom = next;
	}
}

export const createPlugin = (api?: PluginInjectionAPI): SafePlugin<ActiveCellHighlightState> => {
	return new SafePlugin<ActiveCellHighlightState>({
		key: activeCellHighlightPluginKey,
		state: createStateField(api),
		props: {
			decorations: (state) =>
				activeCellHighlightPluginKey.getState(state)?.decorationSet ?? DecorationSet.empty,
		},
		view: fg('platform_editor_table_q4_inp_fix')
			? (view) =>
					new ActiveCellHighlightOverlayView(view, (state) =>
						activeCellHighlightPluginKey.getState(state),
					)
			: isExperimentEnabled('platform_editor_table_active_cell_dom_toggle')
				? (view) => new ActiveCellHighlightView(view)
				: undefined,
	});
};
