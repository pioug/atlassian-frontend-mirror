import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { canInsert } from '@atlaskit/editor-prosemirror/utils';

import type { MentionPluginState } from '../types';
import { mentionPluginKey } from './key';

export function getMentionPluginState(state: EditorState) {
	return mentionPluginKey.getState(state) as MentionPluginState;
}

export const canMentionBeCreatedInRange =
	(from: number, to: number) =>
	(state: EditorState): boolean => {
		const $from = state.doc.resolve(from);
		const $to = state.doc.resolve(to);
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const mention = state.schema.nodes.mention.createChecked();
		if ($from.parent === $to.parent && canInsert($from, mention)) {
			return true;
		}
		return false;
	};
