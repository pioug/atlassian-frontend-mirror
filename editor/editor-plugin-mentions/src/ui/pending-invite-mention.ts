import type { EditorCommand } from '@atlaskit/editor-common/types/editor-command';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';

export const pendingInviteId = (localId: string): string => `pending-inline-invite:${localId}`;

export const findMentionRange = (
	doc: PMNode,
	localId: string,
): { from: number; to: number } | null => {
	let range: { from: number; to: number } | null = null;
	doc.descendants((node, pos) => {
		if (range) {
			return false;
		}
		if (node.type.name === 'mention' && node.attrs.localId === localId) {
			range = { from: pos, to: pos + node.nodeSize };
			return false;
		}
		return true;
	});
	return range;
};

export const updatePendingInviteMention =
	(localId: string, accountId: string | null): EditorCommand =>
	({ tr }) => {
		const range = findMentionRange(tr.doc, localId);
		const node = range && tr.doc.nodeAt(range.from);
		if (!range || node?.attrs.id !== pendingInviteId(localId)) {
			return null;
		}
		if (accountId === null) {
			tr.delete(range.from, range.to);
		} else {
			tr.setNodeMarkup(range.from, undefined, { ...node.attrs, id: accountId });
		}
		return tr.setMeta('addToHistory', false);
	};

export const findMentionAnchor = (editorView: EditorView, localId: string): HTMLElement | null => {
	const range = findMentionRange(editorView.state.doc, localId);
	const dom = range ? editorView.nodeDOM(range.from) : null;
	return dom instanceof HTMLElement ? dom : null;
};

// Each pending invitation follows one NodeView. Undo and collaborative edits may
// destroy it independently of the invite request or the currently open picker.
const anchorListeners = new WeakMap<HTMLElement, () => void>();

export function onMentionAnchorDestroyed(anchor: HTMLElement, refresh: () => void): () => void {
	let subscribed = true;
	anchorListeners.set(anchor, () => {
		// ProseMirror finishes replacing the NodeView after destroy returns.
		queueMicrotask(() => {
			if (subscribed) refresh();
		});
	});
	return () => {
		subscribed = false;
		anchorListeners.delete(anchor);
	};
}

export function notifyMentionAnchorDestroyed(anchor: HTMLElement): void {
	anchorListeners.get(anchor)?.();
}
