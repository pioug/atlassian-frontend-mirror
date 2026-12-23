import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { FeatureFlags } from '@atlaskit/editor-common/types/feature-flags';
import type { InputRuleWrapper } from '@atlaskit/editor-common/types/input-rules';
import { createRule } from '@atlaskit/editor-common/utils';
import type {
	Fragment,
	Node,
	NodeType,
	ResolvedPos,
	Schema,
} from '@atlaskit/editor-prosemirror/model';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import { NodeSelection, TextSelection } from '@atlaskit/editor-prosemirror/state';
import { canInsert } from '@atlaskit/editor-prosemirror/utils';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { leafNodeReplacementCharacter } from '@atlaskit/prosemirror-input-rules/constants';
import { createPlugin } from '@atlaskit/prosemirror-input-rules/utils';

import type {
	AddItemAttrs,
	AddItemTransactionCreator,
	GetContextIdentifier,
	TaskDecisionListType,
} from '../types';
import { changeInDepth, getListTypes, insertTaskDecisionAction } from './insert-commands';

const createListRule =
	(
		editorAnalyticsAPI: EditorAnalyticsAPI | undefined,
		getContextIdentifierProvider: GetContextIdentifier,
	) =>
	(regex: RegExp, listType: TaskDecisionListType, itemAttrs?: AddItemAttrs) => {
		return createRule(
			regex,
			(state: EditorState, match: RegExpExecArray, start: number, end: number) => {
				const { paragraph, hardBreak } = state.schema.nodes;
				const { list } = getListTypes(listType, state.schema);
				const $end = state.doc.resolve(end);
				const $endOfParent = state.doc.resolve($end.after());
				// Only allow creating list in nodes that support them.
				// Parent must be a paragraph as we don't want this applying to headings
				if (
					$end.parent.type !== paragraph ||
					!canInsert($endOfParent, list.createAndFill() as Node)
				) {
					return null;
				}

				// The leaf replacement character in the regex stands for any inline leaf node
				// (emoji, status, date, mention...), not just a hardBreak. Only a hardBreak starts a
				// new line, so the shortcut must not apply after other inline nodes (the match
				// starts at that node, which would then be deleted with the shortcut text).
				if (
					match[1] === leafNodeReplacementCharacter &&
					state.doc.nodeAt(start)?.type !== hardBreak &&
					isExperimentEnabled('platform_editor_bughunt_task_rule_inline_node')
				) {
					return null;
				}

				const insertTr = insertTaskDecisionAction(editorAnalyticsAPI, getContextIdentifierProvider)(
					state,
					listType,
					INPUT_METHOD.FORMATTING,
					addItem(start, end),
					undefined,
					undefined,
					itemAttrs,
				);

				return insertTr;
			},
		);
	};

const isCursorInsideList = ($pos: ResolvedPos): boolean => {
	return $pos.node($pos.depth - 1)?.type.name === 'listItem';
};

const processShortcutForNestedTask = (
	content: Fragment,
	$from: ResolvedPos,
	tr: Transaction,
	list: NodeType,
	item: NodeType,
	listLocalId: string,
	itemLocalId: string,
	itemAttrs?: AddItemAttrs,
): void => {
	//Extracting the content into the 'contentWithoutShortcut' from 'content' after removing the keyboard shortcut text, i.e., '[] '.
	const contentWithoutShortcut = content.cut($from.pos - $from.start(), content.size);

	tr.insert(
		$from.after(),
		list.create({ localId: listLocalId }, [
			item.create({ localId: itemLocalId, ...itemAttrs }, contentWithoutShortcut),
		]),
	)
		.setSelection(new TextSelection(tr.doc.resolve($from.after())))
		.delete($from.start(), $from.end());
};

const addItem =
	(start: number, end: number): AddItemTransactionCreator =>
	({ tr, state, list, item, listLocalId, itemLocalId, itemAttrs }) => {
		const {
			selection: { $from },
			schema,
		} = state;
		const { hardBreak } = schema.nodes;

		const content = $from.node($from.depth).content;
		// `offset` is relative to the start of the textblock, while `start` is a document position.
		// Only a hardBreak before the shortcut should split the node. When the shortcut directly
		// follows a hardBreak, the match includes it, so `start` is the hardBreak's position.
		const isHardBreakOffsetFixEnabled = isExperimentEnabled(
			'platform_editor_bughunt_task_rule_hardbreak',
		);
		const textblockStart = $from.start();
		let shouldBreakNode = false;
		content.forEach((node, offset) => {
			const isBeforeShortcut = isHardBreakOffsetFixEnabled
				? textblockStart + offset <= start
				: offset < start;
			if (node.type === hardBreak && isBeforeShortcut) {
				shouldBreakNode = true;
			}
		});

		if (!shouldBreakNode) {
			if (isCursorInsideList($from)) {
				processShortcutForNestedTask(
					content,
					$from,
					tr,
					list,
					item,
					listLocalId,
					itemLocalId,
					itemAttrs,
				);

				return tr;
			}

			tr.replaceRangeWith(
				$from.before(),
				$from.after(),
				list.create({ localId: listLocalId }, [
					item.create({ localId: itemLocalId, ...itemAttrs }, content),
				]),
			)
				.delete(start + 1, end + 1)
				.setSelection(new TextSelection(tr.doc.resolve(start + 1)));

			return tr;
		}

		const depthAdjustment = changeInDepth($from, tr.selection.$from);
		tr.split($from.pos)
			.setSelection(new NodeSelection(tr.doc.resolve($from.pos + 1)))
			.replaceSelectionWith(
				list.create({ localId: listLocalId }, [
					item.create(
						{ localId: itemLocalId, ...itemAttrs },
						(tr.doc.nodeAt($from.pos + 1) as Node).content,
					),
				]),
			)
			.setSelection(new TextSelection(tr.doc.resolve($from.pos + depthAdjustment)))
			.delete(start, end + 1);

		return tr;
	};

export const inputRulePlugin =
	(
		editorAnalyticsAPI: EditorAnalyticsAPI | undefined,
		getContextIdentifierProvider: GetContextIdentifier,
	) =>
	(schema: Schema, featureFlags: FeatureFlags): SafePlugin => {
		const rules: InputRuleWrapper[] = [];

		const { decisionList, decisionItem, taskList, taskItem } = schema.nodes;

		if (decisionList && decisionItem) {
			rules.push(
				createListRule(editorAnalyticsAPI, getContextIdentifierProvider)(
					// Ignored via go/ees005
					// eslint-disable-next-line require-unicode-regexp
					new RegExp(`(^|${leafNodeReplacementCharacter})\\<\\>\\s$`),
					'decisionList',
				),
			);
		}

		if (taskList && taskItem) {
			rules.push(
				createListRule(editorAnalyticsAPI, getContextIdentifierProvider)(
					// Ignored via go/ees005
					// eslint-disable-next-line require-unicode-regexp
					new RegExp(`(^|${leafNodeReplacementCharacter})\\[\\]\\s$`),
					'taskList',
				),
			);
			rules.push(
				createListRule(editorAnalyticsAPI, getContextIdentifierProvider)(
					// Ignored via go/ees005
					// eslint-disable-next-line require-unicode-regexp
					new RegExp(`(^|${leafNodeReplacementCharacter})\\[x\\]\\s$`),
					'taskList',
					{ state: 'DONE' },
				),
			);
		}

		return new SafePlugin(
			createPlugin('tasks-and-decisions', rules, {
				isBlockNodeRule: true,
			}),
		);
	};

export default inputRulePlugin;
