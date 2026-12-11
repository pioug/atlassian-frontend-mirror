import { bindAll, type UnbindFn } from 'bind-event-listener';

import type { EditorView } from '@atlaskit/editor-prosemirror/view';

/** Anything the user does on the page. Listened for on the document. */
const USER_INPUT_EVENTS = ['keydown', 'mousedown', 'pointerdown', 'touchstart', 'wheel'];
/** Input in the editor, including assistive technology that fires no key events. Listened for on the editor. */
const EDITOR_INPUT_EVENTS = ['beforeinput', 'compositionstart'];

/**
 * Calls `listener` on any input from the user: on the page, or in the editor. Returns a function that stops
 * listening.
 */
export const onUserInput = (editorView: EditorView, listener: () => void): UnbindFn => {
	const toCapturedBinding = (type: string) => ({ type, listener, options: { capture: true } });
	const unbinds = [
		bindAll(editorView.dom.ownerDocument, USER_INPUT_EVENTS.map(toCapturedBinding)),
		bindAll(editorView.dom, EDITOR_INPUT_EVENTS.map(toCapturedBinding)),
	];
	return () => unbinds.forEach((unbind) => unbind());
};
