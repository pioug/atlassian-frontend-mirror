import type { NextEditorPlugin } from './index';

export type _MarkdownModePluginStateStub = {
	isLivePage?: boolean;
	isMarkdownMode: boolean;
	showSourceLineNumbers: boolean;
	sourcePositionState: {
		columnNumber: number;
		lineCount: number;
		lineNumber: number;
		wordCount?: number;
	} | null;
	view: 'syntax' | 'split-view' | 'preview';
	wrapSourceCode: boolean;
};

/**
 * Duck-typed mirror of `@atlassian/editor-plugin-markdown-mode`'s
 * `MarkdownModePlugin`, covering all actions and `sharedState` fields
 * declared by that plugin.
 *
 * We avoid importing the real type because `@atlaskit/editor-plugin-text-formatting`
 * publishes to public npm while `@atlassian/editor-plugin-markdown-mode` only
 * publishes to Atlassian's internal registry — re-exporting the cross-namespace
 * type in this package's `.d.ts` would leave the type unresolvable for external
 * consumers. TS structural typing means the real plugin (when loaded by the host)
 * satisfies this stub, so runtime calls are still type-correct.
 *
 * Maintenance: this stub is NOT compile-time checked against the source-of-truth
 * `MarkdownModePlugin` type. If markdown-mode renames, removes, or changes the
 * signature of any of the actions/shared-state fields listed below, the mismatch
 * surfaces only at runtime (stale toolbar state, no-op clicks). Keep the action
 * signatures and `sharedState` fields here in sync with
 * `@atlassian/editor-plugin-markdown-mode/src/markdownModePluginType.ts`.
 */
export type _MarkdownModePluginStub = NextEditorPlugin<
	'markdownMode',
	{
		actions: {
			setShowSourceLineNumbers: (showSourceLineNumbers: boolean) => void;
			setSourcePositionState: (
				state: {
					columnNumber: number;
					lineCount: number;
					lineNumber: number;
					wordCount?: number;
				} | null,
			) => void;
			setView: (view: 'syntax' | 'split-view' | 'preview') => void;
			setWrapSourceCode: (wrapSourceCode: boolean) => void;
		};
		sharedState: _MarkdownModePluginStateStub | undefined;
	}
>;
