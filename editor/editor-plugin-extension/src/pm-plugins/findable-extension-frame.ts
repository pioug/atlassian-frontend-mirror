import { DOMSerializer, type Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorView, NodeView } from '@atlaskit/editor-prosemirror/view';

export const findableExtensionFrame = (node: PMNode, view: EditorView): NodeView => {
	const toDOM = node.type.spec.toDOM;
	if (!toDOM) {
		throw new Error('Expected an extension frame DOM spec');
	}
	const { ownerDocument } = view.dom;
	const { dom, contentDOM } = DOMSerializer.renderSpec(ownerDocument, toDOM(node));
	const FrameElement = ownerDocument.defaultView?.Element ?? Element;
	if (!(dom instanceof FrameElement)) {
		throw new Error('Expected an extension frame element');
	}
	// Signal that this node view can safely ignore Browser Find visibility changes.
	dom.setAttribute('data-editor-findable-extension-frame', 'true');

	return {
		dom,
		contentDOM,
		ignoreMutation(mutation) {
			// Native Tabs marks inactive frames, and Chrome clears the mark when it finds a match.
			// Reparsing either attribute change would rebuild the frame and drop the Search state.
			return (
				mutation.type === 'attributes' &&
				mutation.target === dom &&
				mutation.attributeName === 'hidden' &&
				(mutation.oldValue === 'until-found' || dom.getAttribute('hidden') === 'until-found')
			);
		},
	};
};
