import type { BodiedRuleAlignment } from '@atlaskit/adf-schema/bodied-rule';
import { uuid } from '@atlaskit/adf-schema/uuid';
import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import {
	ACTION,
	ACTION_SUBJECT,
	EVENT_TYPE,
	INPUT_METHOD,
} from '@atlaskit/editor-common/analytics/types/enums';
import type { AnalyticsEventPayload } from '@atlaskit/editor-common/analytics/types/events';
import { PassiveTransaction } from '@atlaskit/editor-common/preset/editor-commands';
import type { Command } from '@atlaskit/editor-common/types/command';
import type { EditorCommand } from '@atlaskit/editor-common/types/editor-command';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { NodeSelection, TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { ContentNodeWithPos } from '@atlaskit/editor-prosemirror/utils';
import {
	findParentNodeOfType,
	findSelectedNodeOfType,
	removeSelectedNode,
} from '@atlaskit/editor-prosemirror/utils';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { token } from '@atlaskit/tokens';

import {
	DEFAULT_DIVIDER_STYLE,
	DEFAULT_DIVIDER_WEIGHT,
	type DividerStyle,
	type DividerWeight,
} from '../ui/constants';
import { createHorizontalRule } from './input-rule';

export const getSelectedDivider = (state: EditorState): ContentNodeWithPos | undefined => {
	const { rule, bodiedRule } = state.schema.nodes;
	if (isExperimentEnabled('platform_editor_lovability_dividers_m2') && bodiedRule) {
		// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
		return findSelectedNodeOfType([rule, bodiedRule])(state.selection);
	}
	// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
	return findSelectedNodeOfType(rule)(state.selection);
};

/**
 * addTextToRule converts the `rule` node to the `bodiedRule` node preserving attributes and marks.
 */
export const addTextToRule =
	(editorAnalyticsAPI: EditorAnalyticsAPI | undefined): Command =>
	(state, dispatch, view) => {
		if (!isExperimentEnabled('platform_editor_lovability_dividers_m2')) {
			return false;
		}

		const { rule, bodiedRule, paragraph } = state.schema.nodes;
		const selectedBodiedRule = bodiedRule
			? findSelectedNodeOfType(bodiedRule)(state.selection)
			: undefined;
		if (selectedBodiedRule) {
			if (dispatch) {
				const textEnd = selectedBodiedRule.pos + selectedBodiedRule.node.nodeSize - 2;
				const tr = state.tr.setSelection(TextSelection.create(state.doc, textEnd));
				dispatch(tr.scrollIntoView());
				view?.focus();
			}
			return true;
		}

		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		const selectedRule = findSelectedNodeOfType(rule)(state.selection);
		if (!bodiedRule || !selectedRule) {
			return false;
		}

		const { $from } = state.selection;
		if (!$from.parent.canReplaceWith($from.index(), $from.index() + 1, bodiedRule)) {
			return false;
		}

		const node = bodiedRule.createChecked(
			{
				...selectedRule.node.attrs,
				localId: selectedRule.node.attrs.localId || uuid.generate(),
			},
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			paragraph.create(),
			selectedRule.node.marks,
		);
		if (dispatch) {
			const tr = state.tr.replaceWith(
				selectedRule.pos,
				selectedRule.pos + selectedRule.node.nodeSize,
				node,
			);
			tr.setSelection(TextSelection.create(tr.doc, selectedRule.pos + 2));
			editorAnalyticsAPI?.attachAnalyticsEvent({
				action: ACTION.CONVERTED,
				actionSubject: ACTION_SUBJECT.DIVIDER,
				attributes: {
					from: ACTION_SUBJECT.DIVIDER,
					to: ACTION_SUBJECT.BODIED_RULE,
					inputMethod: INPUT_METHOD.FLOATING_TB,
				},
				eventType: EVENT_TYPE.TRACK,
			})(tr);
			dispatch(tr.scrollIntoView());
			view?.focus();
		}
		return true;
	};

export const insertHorizontalRule =
	(editorAnalyticsAPI: EditorAnalyticsAPI | undefined) =>
	(
		inputMethod:
			| INPUT_METHOD.ELEMENT_BROWSER
			| INPUT_METHOD.QUICK_INSERT
			| INPUT_METHOD.TOOLBAR
			| INPUT_METHOD.INSERT_MENU
			| INPUT_METHOD.FORMATTING
			| INPUT_METHOD.SHORTCUT,
	): Command =>
	(state, dispatch) => {
		const tr = createHorizontalRule(
			state,
			state.selection.from,
			state.selection.to,
			inputMethod,
			editorAnalyticsAPI,
		);
		if (tr) {
			if (dispatch) {
				dispatch(tr);
			}
			return true;
		}

		return false;
	};

export const removeHorizontalRule =
	(editorAnalyticsAPI: EditorAnalyticsAPI | undefined): Command =>
	(state, dispatch) => {
		const selectedRule = getSelectedDivider(state);

		if (!selectedRule) {
			return false;
		}

		if (dispatch) {
			const deleteTr = removeSelectedNode(state.tr);
			const payload: AnalyticsEventPayload = {
				action: ACTION.DELETED,
				actionSubject: ACTION_SUBJECT.DIVIDER,
				attributes: {
					inputMethod: INPUT_METHOD.FLOATING_TB,
				},
				eventType: EVENT_TYPE.TRACK,
			};

			editorAnalyticsAPI?.attachAnalyticsEvent(payload)(deleteTr);
			dispatch(deleteTr);
		}

		return true;
	};

export const updateHorizontalRuleWeight =
	(weight: DividerWeight, editorAnalyticsAPI: EditorAnalyticsAPI | undefined): Command =>
	(state, dispatch) => {
		const selectedRule = getSelectedDivider(state);

		if (!selectedRule) {
			return false;
		}

		const previousWeight = selectedRule.node.attrs.weight ?? DEFAULT_DIVIDER_WEIGHT;
		if (previousWeight === weight) {
			return true;
		}

		if (dispatch) {
			const updateTr = state.tr.setNodeMarkup(selectedRule.pos, undefined, {
				...selectedRule.node.attrs,
				weight,
			});

			if (selectedRule.node.type === state.schema.nodes.bodiedRule) {
				updateTr.setSelection(NodeSelection.create(updateTr.doc, selectedRule.pos));
			}

			editorAnalyticsAPI?.attachAnalyticsEvent({
				action: ACTION.UPDATED,
				actionSubject: ACTION_SUBJECT.DIVIDER,
				attributes: {
					inputMethod: INPUT_METHOD.FLOATING_TB,
					previousWeight,
					weight,
					nodeType:
						selectedRule.node.type === state.schema.nodes.bodiedRule
							? ACTION_SUBJECT.BODIED_RULE
							: ACTION_SUBJECT.DIVIDER,
				},
				eventType: EVENT_TYPE.TRACK,
			})(updateTr);
			dispatch(updateTr);
		}

		return true;
	};

export const updateHorizontalRuleStyle =
	(style: DividerStyle, editorAnalyticsAPI: EditorAnalyticsAPI | undefined): Command =>
	(state, dispatch) => {
		const selectedRule = getSelectedDivider(state);

		if (!selectedRule) {
			return false;
		}

		const previousStyle = selectedRule.node.attrs.style ?? DEFAULT_DIVIDER_STYLE;
		if (previousStyle === style) {
			return true;
		}

		if (dispatch) {
			const updateTr = state.tr.setNodeMarkup(selectedRule.pos, undefined, {
				...selectedRule.node.attrs,
				style,
			});

			if (selectedRule.node.type === state.schema.nodes.bodiedRule) {
				updateTr.setSelection(NodeSelection.create(updateTr.doc, selectedRule.pos));
			}

			editorAnalyticsAPI?.attachAnalyticsEvent({
				action: ACTION.UPDATED,
				actionSubject: ACTION_SUBJECT.DIVIDER,
				attributes: {
					inputMethod: INPUT_METHOD.FLOATING_TB,
					previousStyle,
					style,
					nodeType:
						selectedRule.node.type === state.schema.nodes.bodiedRule
							? ACTION_SUBJECT.BODIED_RULE
							: ACTION_SUBJECT.DIVIDER,
				},
				eventType: EVENT_TYPE.TRACK,
			})(updateTr);
			dispatch(updateTr);
		}

		return true;
	};

export const updateHorizontalRuleColor =
	(color: string, editorAnalyticsAPI: EditorAnalyticsAPI | undefined): Command =>
	(state, dispatch) => {
		const selectedRule = getSelectedDivider(state);

		if (!selectedRule) {
			return false;
		}

		const defaultColor = token('color.border');
		const previousColor =
			typeof selectedRule.node.attrs.color === 'string' ? selectedRule.node.attrs.color : null;

		const updatedColor = color === defaultColor ? null : color;
		if (previousColor === updatedColor) {
			return true;
		}

		if (dispatch) {
			const updateTr = state.tr.setNodeMarkup(selectedRule.pos, undefined, {
				...selectedRule.node.attrs,
				color: updatedColor,
			});

			if (selectedRule.node.type === state.schema.nodes.bodiedRule) {
				updateTr.setSelection(NodeSelection.create(updateTr.doc, selectedRule.pos));
			}

			editorAnalyticsAPI?.attachAnalyticsEvent({
				action: ACTION.UPDATED,
				actionSubject: ACTION_SUBJECT.DIVIDER,
				attributes: {
					inputMethod: INPUT_METHOD.FLOATING_TB,
					previousColor,
					color: updatedColor,
					nodeType:
						selectedRule.node.type === state.schema.nodes.bodiedRule
							? ACTION_SUBJECT.BODIED_RULE
							: ACTION_SUBJECT.DIVIDER,
				},
				eventType: EVENT_TYPE.TRACK,
			})(updateTr);
			dispatch(updateTr);
		}

		return true;
	};

export const isBodiedRuleAlignmentEnabled = (node: PMNode): boolean =>
	node.type === node.type.schema.nodes.bodiedRule && (node.firstChild?.content.size ?? 0) > 0;

export const updateBodiedRuleAlignment =
	(
		alignment: BodiedRuleAlignment,
		editorAnalyticsAPI: EditorAnalyticsAPI | undefined,
		inputMethod: INPUT_METHOD.FLOATING_TB | INPUT_METHOD.SHORTCUT = INPUT_METHOD.FLOATING_TB,
	): EditorCommand =>
	({ tr }) => {
		const { bodiedRule } = tr.doc.type.schema.nodes;
		if (!isExperimentEnabled('platform_editor_lovability_dividers_m2') || !bodiedRule) {
			return null;
		}

		const { selection } = tr;
		const selectedRule =
			selection instanceof TextSelection
				? findParentNodeOfType(bodiedRule)(selection)
				: findSelectedNodeOfType(bodiedRule)(selection);
		if (
			!selectedRule ||
			!isBodiedRuleAlignmentEnabled(selectedRule.node) ||
			(selection instanceof TextSelection &&
				selection.to >= selectedRule.pos + selectedRule.node.nodeSize)
		) {
			return null;
		}

		const previousAlignment = selectedRule.node.attrs.alignment ?? 'center';
		if (previousAlignment === alignment) {
			return inputMethod === INPUT_METHOD.SHORTCUT ? new PassiveTransaction() : null;
		}

		tr.setNodeAttribute(selectedRule.pos, 'alignment', alignment === 'center' ? null : alignment);
		editorAnalyticsAPI?.attachAnalyticsEvent({
			action: ACTION.UPDATED,
			actionSubject: ACTION_SUBJECT.DIVIDER,
			attributes: {
				alignment,
				inputMethod,
				nodeType: ACTION_SUBJECT.BODIED_RULE,
				previousAlignment,
			},
			eventType: EVENT_TYPE.TRACK,
		})(tr);
		return tr;
	};
