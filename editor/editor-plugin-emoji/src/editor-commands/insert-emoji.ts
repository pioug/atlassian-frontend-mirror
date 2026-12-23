import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import type { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import {
	ACTION,
	ACTION_SUBJECT,
	ACTION_SUBJECT_ID,
	EVENT_TYPE,
} from '@atlaskit/editor-common/analytics/types/enums';
import type { EditorCommand } from '@atlaskit/editor-common/types/editor-command';
import { getAnnotationMarksForPos } from '@atlaskit/editor-common/utils/annotation';
import { Fragment, Slice } from '@atlaskit/editor-prosemirror/model';
import type { Mark, Node, ResolvedPos } from '@atlaskit/editor-prosemirror/model';
import { Selection, TextSelection } from '@atlaskit/editor-prosemirror/state';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';
import { canInsert, safeInsert } from '@atlaskit/editor-prosemirror/utils';
import type { EmojiId } from '@atlaskit/emoji/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

export const createEmojiFragment = (doc: Node, pos: ResolvedPos, emoji: EmojiId): Fragment => {
	const { id = '', fallback, shortName } = emoji;
	const annotationMarksForPos: Mark[] | undefined = getAnnotationMarksForPos(pos);

	// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
	const emojiNode = doc.type.schema.nodes.emoji.createChecked(
		{
			shortName,
			id,
			text: fallback || shortName,
		},
		null,
		annotationMarksForPos,
	);
	const space = doc.type.schema.text(' ', annotationMarksForPos);

	return Fragment.fromArray([emojiNode, space]);
};

export const insertEmoji =
	(editorAnalyticsAPI: EditorAnalyticsAPI | undefined) =>
	(
		emojiId: EmojiId,
		inputMethod?: INPUT_METHOD.PICKER | INPUT_METHOD.ASCII | INPUT_METHOD.TYPEAHEAD,
	): EditorCommand => {
		return ({ tr }) => {
			const { emoji } = tr.doc.type.schema.nodes;

			if (emoji && emojiId) {
				const attachAnalytics = (newTr: Transaction) => {
					if (inputMethod) {
						editorAnalyticsAPI?.attachAnalyticsEvent({
							action: ACTION.INSERTED,
							actionSubject: ACTION_SUBJECT.DOCUMENT,
							actionSubjectId: ACTION_SUBJECT_ID.EMOJI,
							attributes: { inputMethod },
							eventType: EVENT_TYPE.TRACK,
						})(newTr);
					}
				};

				const { selection } = tr;

				// A picked emoji replaces selected text, like typing does. Without this, safeInsert
				// inserts at the selection start and keeps the selected text.
				if (selection instanceof TextSelection && !selection.empty) {
					// Take annotation marks from the insertion side, not from the end of the selection.
					const replaceFragment = createEmojiFragment(tr.doc, selection.$from, emojiId);
					// Only replace when the emoji fits where the selection starts, so selected text
					// (e.g. in a code block) isn't lost. Check this before the experiment so exposure
					// only fires where the two arms behave differently.
					if (
						canInsert(selection.$from, replaceFragment) &&
						isExperimentEnabled('platform_editor_bughunt_emoji_replace_selection')
					) {
						// replaceSelection keeps the emoji even when the selection ends in a node that
						// can't hold it (e.g. a code block), and leaves the cursor after the space.
						tr.replaceSelection(new Slice(replaceFragment, 0, 0));
						attachAnalytics(tr);
						return tr;
					}
				}

				const fragment = createEmojiFragment(tr.doc, selection.$head, emojiId);
				const newTr = safeInsert(fragment)(tr);
				attachAnalytics(newTr);

				newTr.setSelection(Selection.near(newTr.doc.resolve(selection.$from.pos + fragment.size)));
				return newTr;
			}
			return null;
		};
	};
