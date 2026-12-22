import { ruleMessages } from '@atlaskit/editor-common/messages/rule';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import { createSelectionClickHandler, selectNode } from '@atlaskit/editor-common/selection';
import { setGapCursorAtPos } from '@atlaskit/editor-common/selection/actions';
import { Side } from '@atlaskit/editor-common/selection/gap-cursor/selection';
import type { Command } from '@atlaskit/editor-common/types/command';
import type { PMPluginFactoryParams } from '@atlaskit/editor-common/types/plugin-factory';
import { keydownHandler } from '@atlaskit/editor-prosemirror/keymap';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { PluginKey, TextSelection } from '@atlaskit/editor-prosemirror/state';
import { Decoration, DecorationSet } from '@atlaskit/editor-prosemirror/view';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { BodiedRuleNodeView, bodiedRuleNodeViewAttribute } from '../node-views/BodiedRuleNodeView';
import { RuleNodeView } from '../node-views/RuleNodeView';
import { appendDividerWeightTransaction } from './divider-weight';

const selectRuleOnClick = createSelectionClickHandler(
	['rule'],
	(target) => !!target.closest('[data-rule-node-view]'),
	{ useLongPressSelection: false },
);

const selectBodiedRuleOnClick = createSelectionClickHandler(
	['bodiedRule'],
	(target) => {
		const wrapper = target.closest(`[${bodiedRuleNodeViewAttribute}]`);
		if (!wrapper) {
			// The read-only schema fallback still supports selecting the whole divider.
			const divider = target.closest('[data-node-type="bodied-rule"]');
			return divider?.getAttribute('contenteditable') === 'false';
		}
		return !target.closest('[data-bodied-rule-content]');
	},
	{ useLongPressSelection: false },
);

const editingDecorationKey = new PluginKey<DecorationSet>('bodiedRuleEditing');

const selectDividerLabel: Command = (state, dispatch) => {
	const { selection } = state;
	const { $from, $to } = selection;
	if (
		!(selection instanceof TextSelection) ||
		!$from.sameParent($to) ||
		$from.node(-1)?.type !== state.schema.nodes.bodiedRule
	) {
		return false;
	}

	const from = $from.start();
	const to = $from.end();
	if (selection.from === from && selection.to === to) {
		return false;
	}

	dispatch?.(state.tr.setSelection(TextSelection.create(state.doc, from, to)));
	return true;
};

const getEditingDecorations = (state: EditorState): DecorationSet => {
	if (state.selection instanceof TextSelection) {
		const { $from, $to } = state.selection;
		for (let depth = $from.depth; depth > 0; depth--) {
			const node = $from.node(depth);
			if (node.type === state.schema.nodes.bodiedRule && $to.pos < $from.after(depth)) {
				const from = $from.before(depth);
				const to = $from.after(depth);
				const showPlaceholder =
					state.selection.empty &&
					$from.parent.type === state.schema.nodes.paragraph &&
					$from.parent.content.size === 0;
				const decorations = [
					Decoration.node(from, to, {
						'data-bodied-rule-editing': '',
						...(showPlaceholder ? { 'data-bodied-rule-placeholder-visible': '' } : {}),
					}),
				];
				return DecorationSet.create(state.doc, decorations);
			}
		}
	}
	return DecorationSet.empty;
};

export const createPlugin = ({ getIntl }: PMPluginFactoryParams): SafePlugin<DecorationSet> => {
	const isBodiedRuleSupported = isExperimentEnabled(
		'platform_editor_lovability_bodied_rule_support',
	);
	const isBodiedRuleEditingEnabled =
		isBodiedRuleSupported && isExperimentEnabled('platform_editor_lovability_dividers_m2');

	const placeholder = isBodiedRuleEditingEnabled
		? getIntl().formatMessage(ruleMessages.addText)
		: '';

	return new SafePlugin<DecorationSet>({
		key: editingDecorationKey,
		appendTransaction: isBodiedRuleEditingEnabled ? appendDividerWeightTransaction : undefined,
		state: {
			init: (_, state) =>
				isBodiedRuleEditingEnabled ? getEditingDecorations(state) : DecorationSet.empty,
			apply(tr, decorations, _oldState, newState) {
				if (!isBodiedRuleEditingEnabled || (!tr.docChanged && !tr.selectionSet)) {
					return decorations;
				}
				return getEditingDecorations(newState);
			},
		},
		props: {
			decorations: (state) => editingDecorationKey.getState(state),
			handleKeyDown: isBodiedRuleEditingEnabled
				? keydownHandler({ 'Mod-a': selectDividerLabel })
				: undefined,
			handleDOMEvents: {
				mousedown(view, event) {
					const { target } = event;
					if (
						!isBodiedRuleEditingEnabled ||
						event.button !== 0 ||
						!(target instanceof HTMLElement) ||
						target.closest('[data-bodied-rule-content]')
					) {
						return false;
					}
					const wrapper = target.closest(`[${bodiedRuleNodeViewAttribute}]`);
					const { state } = view;
					let select: Command;
					if (wrapper) {
						const $pos = state.doc.resolve(view.posAtDOM(wrapper, 0));
						if ($pos.parent.type !== state.schema.nodes.bodiedRule) {
							return false;
						}
						select = selectNode($pos.before());
					} else {
						// if the click was inside the surrounding margins of the bodied rule node,
						// handle the click by setting the selection to the gap cursor
						if (!target.querySelector(`[${bodiedRuleNodeViewAttribute}]`)) {
							return false;
						}
						const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
						if (!coords) {
							return false;
						}
						const $pos = state.doc.resolve(coords.pos);
						const { bodiedRule } = state.schema.nodes;
						if ($pos.nodeBefore?.type !== bodiedRule && $pos.nodeAfter?.type !== bodiedRule) {
							return false;
						}
						const side = $pos.nodeAfter?.type === bodiedRule ? Side.LEFT : Side.RIGHT;
						select = setGapCursorAtPos(coords.pos, side);
					}
					if (!select(state)) {
						return false;
					}
					// prevent native browser behaviour from flashing the selection inside the empty text area
					event.preventDefault();
					select(state, view.dispatch);
					if (view.editable) {
						view.focus();
					}
					return true;
				},
			},
			nodeViews: {
				...(isExperimentEnabled('platform_editor_lovability_dividers')
					? { rule: (node: PMNode, view: EditorView) => new RuleNodeView(node, view) }
					: {}),
				...(isBodiedRuleEditingEnabled
					? {
							bodiedRule: (node: PMNode, view: EditorView) =>
								new BodiedRuleNodeView(node, view, placeholder),
						}
					: {}),
			},
			handleClickOn(view, pos, node, nodePos, event, direct) {
				const handled =
					(isExperimentEnabled('platform_editor_lovability_dividers') &&
						selectRuleOnClick(view, pos, node, nodePos, event, direct)) ||
					(isBodiedRuleSupported &&
						// a click can originate in the label's paragraph, making the bodied rule an ancestor.
						selectBodiedRuleOnClick(view, pos, node, nodePos, event, true));
				if (handled && view.editable) {
					view.focus();
				}
				return handled;
			},
		},
	});
};

export default createPlugin;
