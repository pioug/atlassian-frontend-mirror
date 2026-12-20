import { getLinkMatch } from '@atlaskit/adf-schema/get-link-match';
import type { Match } from '@atlaskit/adf-schema/url';
import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import { INPUT_METHOD } from '@atlaskit/editor-common/analytics/types/enums';
import { addLinkMetadata } from '@atlaskit/editor-common/card';
import {
	addLink,
	bindKeymapWithCommand,
	bindKeymapWithEditorCommand,
	enter,
	escape,
	insertNewLine,
} from '@atlaskit/editor-common/keymaps';
import type { HyperlinkState } from '@atlaskit/editor-common/link/types';
import type { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { Command } from '@atlaskit/editor-common/types/command';
import {
	findFilepaths,
	getLinkCreationAnalyticsEvent,
	isLinkInMatches,
} from '@atlaskit/editor-common/utils/hyperlink';
import { shouldAutoLinkifyMatch } from '@atlaskit/editor-common/utils/should-auto-linkify-tld';
import { keymap } from '@atlaskit/editor-prosemirror/keymap';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { hideLinkToolbar, showLinkToolbar } from '../editor-commands/commands';
import { stateKey } from '../pm-plugins/main';
import { toolbarKey } from './toolbar-buttons';

export function createKeymapPlugin(
	editorAnalyticsApi: EditorAnalyticsAPI | undefined,
): SafePlugin | undefined {
	const list = {};

	bindKeymapWithEditorCommand(
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		addLink.common!,
		showLinkToolbar(INPUT_METHOD.SHORTCUT, editorAnalyticsApi),
		list,
	);

	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
	bindKeymapWithCommand(enter.common!, mayConvertLastWordToHyperlink(editorAnalyticsApi), list);

	bindKeymapWithCommand(
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		insertNewLine.common!,
		mayConvertLastWordToHyperlink(editorAnalyticsApi),
		list,
	);

	bindKeymapWithCommand(
		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		escape.common!,
		(state: EditorState, dispatch, view) => {
			const hyperlinkPlugin = stateKey.getState(state) as HyperlinkState;
			if (hyperlinkPlugin.activeLinkMark) {
				hideLinkToolbar()(state, dispatch);
				if (view) {
					view.focus();
				}
				// On the top-layer path, the Escape that hides the toolbar is taken, so a layer around
				// the editor (for example a modal) closes on the next Escape, as after a native tooltip.
				return fg('platform-dst-top-layer');
			}
			return false;
		},
		list,
	);

	return keymap(list) as SafePlugin;
}

/**
 * Convert the last word before the selection to a hyperlink if it's a valid URL with a tld we want to linkify
 */
const mayConvertLastWordToHyperlink: (
	editorAnalyticsApi: EditorAnalyticsAPI | undefined,
) => Command = (editorAnalyticsApi) => {
	return function (state, dispatch) {
		const skipAnalytics = toolbarKey.getState(state)?.skipAnalytics ?? false;

		const nodeBefore = state.selection.$from.nodeBefore;
		if (!nodeBefore || !nodeBefore.isText || !nodeBefore.text) {
			return false;
		}

		// Ignored via go/ees005
		// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
		const words = nodeBefore.text!.split(' ');
		const lastWord = words[words.length - 1];
		const match: Match | null = getLinkMatch(lastWord);

		if (match) {
			if (!shouldAutoLinkifyMatch(match)) {
				return false;
			}

			const hyperlinkedText = match.raw;
			let start = state.selection.$from.pos - hyperlinkedText.length;
			let end = state.selection.$from.pos;
			if (isExperimentEnabled('platform_editor_bughunt_enter_autolink_punct')) {
				// The match may not end at the cursor: linkify leaves out trailing punctuation
				// (`www.atlassian.com.`) and wrapping characters (`(www.atlassian.com)`), so place the
				// link using the match's offsets within the last word.
				// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
				const lastWordStart = state.selection.$from.pos - lastWord.length;
				start = lastWordStart + match.index;
				end = lastWordStart + match.lastIndex;
			}
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			if (state.doc.rangeHasMark(start, end, state.schema.marks.link)) {
				return false;
			}
			const url = match.url;
			const markType = state.schema.mark('link', { href: url });

			const filepaths = findFilepaths(
				nodeBefore.text,
				// The position referenced by 'start' is relative to the start of the document, findFilepaths deals with index in a node only.
				isExperimentEnabled('platform_editor_bughunt_enter_autolink_punct')
					? state.selection.$from.pos - nodeBefore.text.length
					: start - (nodeBefore.text.length - hyperlinkedText.length),
			);
			if (isLinkInMatches(start, filepaths)) {
				return false;
			}

			const tr = state.tr.addMark(start, end, markType);
			if (dispatch) {
				addLinkMetadata(state.selection, tr, {
					inputMethod: INPUT_METHOD.AUTO_DETECT,
				});
				if (skipAnalytics) {
					dispatch(tr);
				} else {
					editorAnalyticsApi?.attachAnalyticsEvent(
						getLinkCreationAnalyticsEvent(INPUT_METHOD.AUTO_DETECT, url),
					)(tr);
					dispatch(tr);
				}
			}
		}
		return false;
	};
};

export default createKeymapPlugin;
