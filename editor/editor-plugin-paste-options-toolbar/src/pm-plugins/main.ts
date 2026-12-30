import { bindAll } from 'bind-event-listener';

import type { Dispatch } from '@atlaskit/editor-common/event-dispatcher';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import { Slice } from '@atlaskit/editor-prosemirror/model';
import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { Decoration, DecorationSet } from '@atlaskit/editor-prosemirror/view';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { checkAndHideToolbar } from '../editor-commands/commands';
import {
	pasteOptionsPluginKey,
	ToolbarDropdownOption,
	type PasteOptionsPluginState,
} from '../types/types';
import {
	PASTE_HIGHLIGHT_DECORATION_KEY,
	PASTE_TOOLBAR_ITEM_CLASS,
	TEXT_HIGHLIGHT_CLASS,
} from './constants';
import { createPluginState } from './plugin-factory';

const MODIFIER_KEYS = new Set([
	'Shift',
	'Control',
	'Alt',
	'Meta', // Cmd on Mac, Win on Windows
	'CapsLock',
	'NumLock',
	'ScrollLock',
	'Fn',
	'FnLock',
]);

function isModifierKey(event: KeyboardEvent): boolean {
	return MODIFIER_KEYS.has(event.key);
}

let nextToolbarId = 0;

export function createPlugin(
	dispatch: Dispatch,
	options?: { useNewPasteMenu?: boolean },
): SafePlugin<PasteOptionsPluginState> {
	const toolbarId = `${PASTE_TOOLBAR_ITEM_CLASS}-${++nextToolbarId}`;
	const isInsidePasteToolbar = (target: EventTarget | null): boolean =>
		target instanceof Element &&
		Boolean(target.closest(`.${toolbarId}, #${toolbarId}-dropdownList`));

	return new SafePlugin({
		key: pasteOptionsPluginKey,
		state: createPluginState(dispatch, {
			toolbarId,
			showToolbar: false,
			showLegacyOptions: false,
			pasteAncestorNodeNames: [],
			pasteStartPos: 0,
			pasteEndPos: 0,
			plaintext: '',
			isPlainText: false,
			highlightContent: false,
			highlightDecorationSet: DecorationSet.empty,
			richTextSlice: Slice.empty,
			selectedOption: ToolbarDropdownOption.None,
		}),

		view(editorView) {
			if (options?.useNewPasteMenu) {
				return {};
			}

			const shouldHandleEvents = () =>
				pasteOptionsPluginKey.getState(editorView.state)?.showToolbar &&
				fg('platform-dst-new-menu');
			const dismissIfOutside = (target: EventTarget | null) => {
				if (
					target instanceof Node &&
					!editorView.dom.contains(target) &&
					!isInsidePasteToolbar(target)
				) {
					checkAndHideToolbar(editorView);
				}
			};
			const handleMouseDown = (event: MouseEvent) => {
				if (!shouldHandleEvents()) {
					return;
				}
				if (isInsidePasteToolbar(event.target)) {
					// Keep focus through mouse down in browsers that blur without focusing the button.
					event.preventDefault();
				} else {
					dismissIfOutside(event.target);
				}
			};
			const unbind = bindAll(
				editorView.dom.ownerDocument,
				[
					{
						type: 'focusin',
						listener: (event) => {
							if (shouldHandleEvents()) {
								dismissIfOutside(event.target);
							}
						},
					},
					{ type: 'mousedown', listener: handleMouseDown },
				],
				{ capture: true },
			);
			return { destroy: unbind };
		},
		props: {
			handleDOMEvents: {
				blur: (view, event) => {
					if (
						options?.useNewPasteMenu ||
						// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
						(fg('platform-dst-new-menu') && isInsidePasteToolbar(event.relatedTarget))
					) {
						return false;
					}
					checkAndHideToolbar(view);
					return false;
				},
				// Hide toolbar when clicked anywhere within the editor, tr.getMeta('pointer') does not work if clicked on the same line after pasting so relying on mousedown event
				mousedown: checkAndHideToolbar,
			},
			handleKeyDown: (view, event) => {
				// Don't hide toolbar when pressing modifier keys alone (Ctrl, Shift, Alt, Meta/Cmd)
				if (isModifierKey(event)) {
					return false;
				}
				checkAndHideToolbar(view);
				return false;
			},
			decorations: (state: EditorState) => {
				const { highlightContent, pasteStartPos } = pasteOptionsPluginKey.getState(state) || {};
				const decorationSet =
					pasteOptionsPluginKey.getState(state)?.highlightDecorationSet ?? DecorationSet.empty;

				if (!highlightContent) {
					return decorationSet;
				}

				const { selection } = state.tr;
				const pasteEndPos = selection.$anchor.pos;
				const highlightDecoration = Decoration.inline(
					pasteStartPos,
					pasteEndPos,
					{
						class: TEXT_HIGHLIGHT_CLASS,
					},
					{
						key: PASTE_HIGHLIGHT_DECORATION_KEY,
					},
				);

				return decorationSet.add(state.doc, [highlightDecoration]);
			},
		},
	});
}
