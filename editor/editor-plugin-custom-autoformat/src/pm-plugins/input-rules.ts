import type { AutoformatReplacement } from '@atlaskit/editor-common/provider-factory/autoformatting-provider';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

export type InputRuleHander = (
	view: EditorView,
	match: string[],
	start: number,
	end: number,
) => Promise<AutoformatReplacement>;

export type InputRule = {
	handler: InputRuleHander;
	matchEnter: RegExp;
	matchTyping: RegExp;
};

const MAX_MATCH = 500;

// this is a modified version of
// https://github.com/ProseMirror/prosemirror-inputrules/blob/master/src/inputrules.js#L53
export const triggerInputRule = (
	view: EditorView,
	rules: Array<InputRule>,
	from: number,
	to: number,
	text: string,
): boolean => {
	const { state } = view;
	const $from = state.doc.resolve(from);

	if ($from.parent.type.spec.code) {
		return false;
	}

	const textBefore =
		$from.parent.textBetween(
			Math.max(0, $from.parentOffset - MAX_MATCH),
			$from.parentOffset,
			undefined,
			'\ufffc',
		) + text;

	// loop through rules trying to find one that matches
	for (let i = 0; i < rules.length; i++) {
		let match;
		if (text.length) {
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			match = rules[i].matchTyping.exec(textBefore);
		} else {
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			match = rules[i].matchEnter.exec(textBefore);
		}
		if (match) {
			// kick off the handler
			const pos = from - (match[0].length - text.length);
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			rules[i].handler(view, match, pos, to);
			return true;
		}
	}
	return false;
};
