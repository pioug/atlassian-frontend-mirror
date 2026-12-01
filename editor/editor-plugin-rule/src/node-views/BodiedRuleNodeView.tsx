import { bind } from 'bind-event-listener';

import { DOMSerializer } from '@atlaskit/editor-prosemirror/model';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { EditorView, NodeView } from '@atlaskit/editor-prosemirror/view';

export const bodiedRuleNodeViewAttribute = 'data-bodied-rule-node-view';

export class BodiedRuleNodeView implements NodeView {
	dom: HTMLElement;
	contentDOM?: HTMLElement;
	private node: PMNode;
	private readonly view: EditorView;
	private readonly labelDOM: HTMLElement;
	// clicking the divider may not focus the editor, so focus it to keep Cmd+C / Ctrl+C working.
	private readonly handleMousedown = (): void => {
		if (!this.view.hasFocus()) {
			this.view.focus();
		}
	};
	private readonly unbindMousedown: () => void;

	constructor(node: PMNode, view: EditorView, placeholder: string) {
		this.node = node;
		this.view = view;
		this.dom = view.dom.ownerDocument.createElement('div');
		this.dom.setAttribute(bodiedRuleNodeViewAttribute, '');
		this.dom.setAttribute('contenteditable', 'inherit');

		// placeholder
		this.labelDOM = view.dom.ownerDocument.createElement('div');
		this.labelDOM.setAttribute('data-bodied-rule-label', '');
		const placeholderDOM = view.dom.ownerDocument.createElement('span');
		placeholderDOM.setAttribute('data-bodied-rule-placeholder', '');
		placeholderDOM.setAttribute('contenteditable', 'false');
		placeholderDOM.setAttribute('aria-hidden', 'true');
		placeholderDOM.textContent = placeholder;
		this.labelDOM.appendChild(placeholderDOM);

		this.unbindMousedown = bind(this.dom, {
			type: 'mousedown',
			listener: this.handleMousedown,
		});
		this.update(node);
	}

	update(node: PMNode): boolean {
		if (node.type !== this.node.type) {
			return false;
		}
		this.dom.toggleAttribute('data-bodied-rule-empty', node.firstChild?.content.size === 0);
		if (this.dom.firstChild && node.sameMarkup(this.node)) {
			this.node = node;
			return true;
		}
		const toDOM = node.type.spec.toDOM;
		if (!toDOM) {
			return false;
		}

		const { dom, contentDOM } = DOMSerializer.renderSpec(this.view.dom.ownerDocument, toDOM(node));
		if (contentDOM) {
			contentDOM.replaceWith(this.labelDOM);
			if (!this.contentDOM) {
				this.contentDOM = contentDOM;
				this.labelDOM.prepend(contentDOM);
			}
		}
		if (dom instanceof HTMLElement) {
			dom.contentEditable = 'inherit';
		}
		if (this.dom.firstChild) {
			this.dom.replaceChild(dom, this.dom.firstChild);
		} else {
			this.dom.appendChild(dom);
		}
		this.node = node;
		return true;
	}

	ignoreMutation(mutation: MutationRecord | { target: Node; type: 'selection' }): boolean {
		if (!this.contentDOM) {
			return true;
		}
		return mutation.type !== 'selection' && !this.contentDOM.contains(mutation.target);
	}

	destroy(): void {
		this.unbindMousedown();
	}
}
