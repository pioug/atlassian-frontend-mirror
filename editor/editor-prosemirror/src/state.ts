/* eslint-disable @atlaskit/volt-strict-mode/no-re-exports -- These should be re-exported as they are an external dependency */

export type {
	PluginSpec,
	ReadonlyTransaction,
	SafePluginSpec,
	SafeStateField,
	SelectionBookmark,
	StateField,
} from 'prosemirror-state';

export {
	AllSelection,
	EditorState,
	NodeSelection,
	// oxlint-disable-next-line no-restricted-imports -- This entry point re-exports the underlying ProseMirror API.
	Plugin,
	PluginKey,
	Selection,
	SelectionRange,
	TextSelection,
	Transaction,
} from 'prosemirror-state';
