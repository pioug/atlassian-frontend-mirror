import type { Command } from '@atlaskit/editor-common/types/command';
import type { Transaction, EditorState } from '@atlaskit/editor-prosemirror/state';

import { createCommand } from './index';

export const openPixelEditor = (): Command => {
	return createCommand({ type: 'openPixelEditor' });
};

export const closePixelEditorAndSave = (
	saveTransform: (tr: Transaction, state: EditorState) => Transaction,
): Command => {
	return createCommand({ type: 'closePixelEditor' }, saveTransform);
};
