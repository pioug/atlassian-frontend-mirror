import type { Extension } from '@codemirror/state';
import { EditorView as CodeMirror } from '@codemirror/view';

/**
 * Adds the 'first-node-in-document' class to a codeBlock that starts the document.
 *
 * @param getPos
 * @returns CodeMirror Extension
 * @example
 */
export const firstCodeBlockInDocument = (getPos: () => number | undefined): Extension => {
	return CodeMirror.editorAttributes.of({
		class: getPos?.() === 0 ? 'first-node-in-document' : '',
	});
};
