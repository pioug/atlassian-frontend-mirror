import { isSSR } from '@atlaskit/editor-common/is-ssr';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { DOMSerializer } from '@atlaskit/editor-prosemirror/model';
import { PluginKey } from '@atlaskit/editor-prosemirror/state';
import type { EditorView, NodeView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { LayoutSectionView } from '../nodeviews/layoutSectionView';

export const pluginKey: PluginKey = new PluginKey('layoutResizingPlugin');

/**
 * Minimal node view for layoutColumn that delegates all DOM serialization to the
 * NodeSpec's own toDOM, but overrides ignoreMutation to suppress style attribute
 * mutations from ProseMirror's MutationObserver.
 *
 * This is necessary so that direct inline style mutations during column drag
 * (e.g. setting flex-basis to give real-time visual feedback without dispatching
 * PM transactions) are not "corrected" back by ProseMirror's DOM reconciliation.
 */
const isLayoutElementLike = (element: unknown): element is HTMLElement => {
	if (isSSR()) {
		// In SSR environments, `HTMLElement` is undefined globally so a plain
		// `instanceof HTMLElement` check is always `false`. That makes the
		// `DOMSerializer.renderSpec(...)` result get rejected by the guard below and
		// the NodeView falls back to a bare `<div>`, losing every schema-defined
		// attribute (`data-layout-column`, `style="flex-basis:..."`,
		// `data-column-width`, plus the inner `<div data-layout-content="true">`
		// wrapper) and breaking the layout's flex sizing in SSR output.
		//
		// To unblock SSR without changing CSR semantics, we gate the check:
		// - In SSR, use a duck-typed check that mirrors `safe-plugin`'s `isHTMLElement`.
		// - Everywhere else, keep the original `instanceof HTMLElement` check exactly
		//   as it was so we don't accidentally widen acceptance in CSR.
		if (element === null || element === undefined) {
			return false;
		}
		return (
			typeof element === 'object' &&
			'innerHTML' in element &&
			'style' in element &&
			'classList' in element
		);
	}
	return element instanceof HTMLElement;
};

/**
 * Applies the difference between two renders of the NodeSpec's `toDOM` to the live column element.
 *
 * Only what the schema itself rendered is touched. The element also carries attributes and style
 * properties written by others — node decorations, `SafePlugin`'s anchor metadata and the column
 * index stamped by the node view — which replacing the attributes wholesale would wipe.
 */
const syncRenderedAttributes = (
	target: HTMLElement,
	previous: HTMLElement,
	next: HTMLElement,
): void => {
	for (const { name } of Array.from(previous.attributes)) {
		if (name !== 'style' && !next.hasAttribute(name)) {
			target.removeAttribute(name);
		}
	}
	for (const { name, value } of Array.from(next.attributes)) {
		if (name !== 'style' && target.getAttribute(name) !== value) {
			target.setAttribute(name, value);
		}
	}

	for (const property of Array.from(previous.style)) {
		if (next.style.getPropertyValue(property) === '') {
			target.style.removeProperty(property);
		}
	}
	// Compared with the live element, not the previous render: a column drag writes `flex-basis`
	// straight onto the element and clears it again when the drag ends.
	for (const property of Array.from(next.style)) {
		const value = next.style.getPropertyValue(property);
		if (target.style.getPropertyValue(property) !== value) {
			target.style.setProperty(property, value);
		}
	}
};

class LayoutColumnView implements NodeView {
	dom: HTMLElement;
	contentDOM: HTMLElement;
	private node: PMNode;
	private readonly view: EditorView;
	private readonly getPos: () => number | undefined;

	constructor(node: PMNode, view: EditorView, getPos: () => number | undefined) {
		this.node = node;
		this.view = view;
		this.getPos = getPos;

		// Use the NodeSpec's own toDOM to produce the correct DOM structure and attributes.
		const nodeType = view.state.schema.nodes[node.type.name];

		// Fallback: create a plain div so PM always has a valid DOM node to work with.
		// This path should never be reached in practice — layoutColumn always has a toDOM.
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (!nodeType.spec.toDOM) {
			const fallbackDiv = document.createElement('div');
			this.dom = fallbackDiv;
			this.contentDOM = fallbackDiv;
			return;
		}

		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		const { dom, contentDOM } = DOMSerializer.renderSpec(document, nodeType.spec.toDOM(node));

		if (!isLayoutElementLike(dom) || !isLayoutElementLike(contentDOM)) {
			const fallbackDiv = document.createElement('div');
			this.dom = fallbackDiv;
			this.contentDOM = fallbackDiv;
			return;
		}

		this.dom = dom;
		this.contentDOM = contentDOM;

		// Stamp the column's index within its parent section onto the DOM element so that
		// column-resize-divider can query columns by index rather than relying on positional
		// order of [data-layout-column] elements (which could break if the DOM structure changes).
		const pos = getPos();
		if (pos !== undefined) {
			const $pos = view.state.doc.resolve(pos);
			this.dom.setAttribute('data-layout-column-index', String($pos.index()));
		}
	}

	/**
	 * Without an `update`, ProseMirror only reuses a node view while the node's markup is unchanged,
	 * so committing a column resize (which changes `width`) built a new column element and moved the
	 * column's content into it. An iframe that is detached and re-attached restarts its document, so
	 * every embed in the resized columns reloaded.
	 *
	 * Applying the new attrs to the existing element instead leaves the content where it is.
	 */
	update(node: PMNode): boolean {
		if (node.type !== this.node.type) {
			return false;
		}

		if (!node.sameMarkup(this.node)) {
			// The experiment is read only for this view's own column, where the two paths differ.
			if (
				!this.isSameColumn(node) ||
				!isExperimentEnabled('platform_editor_layout_column_update_in_place')
			) {
				// What ProseMirror does for a node view that has no `update`.
				return false;
			}

			const previous = this.renderColumnElement(this.node);
			const next = this.renderColumnElement(node);
			if (!previous || !next) {
				return false;
			}

			syncRenderedAttributes(this.dom, previous, next);
			this.restampColumnIndex();
		}

		this.node = node;
		return true;
	}

	/**
	 * ProseMirror also offers this view to a different column that takes its place, for example the
	 * next column when this one is deleted. Updating in place for that column would leave this
	 * column's content, and the state of any iframe in it, under the other column's node.
	 *
	 * A local ID identifies the column. The column's content cannot: the first local change to a
	 * layout without local IDs adds them to its content in the same update.
	 */
	private isSameColumn(node: PMNode): boolean {
		const previousId = this.node.attrs.localId;
		const nextId = node.attrs.localId;
		if (previousId && nextId) {
			return previousId === nextId;
		}
		// Without a local ID on both nodes, only a change in the number of columns is detectable.
		return this.isColumnCountUnchanged(node);
	}

	/** Compares the columns ProseMirror last rendered in the section with the section's new node. */
	private isColumnCountUnchanged(node: PMNode): boolean {
		const pos = this.getPos();
		const { doc } = this.view.state;
		if (pos === undefined || pos < 0 || pos > doc.content.size) {
			return false;
		}
		const $pos = doc.resolve(pos);
		// The position comes from a view tree that ProseMirror is part-way through updating.
		if ($pos.nodeAfter !== node) {
			return false;
		}
		let columnCount = 0;
		$pos.parent.forEach((child) => {
			if (child.type === node.type) {
				columnCount++;
			}
		});

		// ProseMirror re-renders the section's children after it has updated their views, so the
		// section's element still holds the columns from before this update.
		const renderedColumns = Array.from(this.dom.parentElement?.children ?? []).filter((child) =>
			child.hasAttribute('data-layout-column'),
		);
		return renderedColumns.length === columnCount;
	}

	/** The element the NodeSpec's `toDOM` renders for `node`, as the constructor builds it. */
	private renderColumnElement(node: PMNode): HTMLElement | undefined {
		const toDOM = node.type.spec.toDOM;
		if (!toDOM) {
			return undefined;
		}
		const { dom } = DOMSerializer.renderSpec(this.dom.ownerDocument, toDOM(node));
		return isLayoutElementLike(dom) ? dom : undefined;
	}

	/** The view used to be rebuilt when a column's attrs changed, which stamped the index again. */
	private restampColumnIndex(): void {
		const pos = this.getPos();
		// `resolve` throws for a position outside the document, and this runs while ProseMirror is
		// part-way through redrawing.
		if (pos !== undefined && pos >= 0 && pos <= this.view.state.doc.content.size) {
			const $pos = this.view.state.doc.resolve(pos);
			this.dom.setAttribute('data-layout-column-index', String($pos.index()));
		}
	}

	ignoreMutation(mutation: MutationRecord | { target: Node; type: 'selection' }): boolean {
		// Ignore style attribute mutations — these are direct DOM writes during column drag
		// (setting flex-basis for real-time resize feedback). Without this, PM's
		// MutationObserver would immediately revert our style changes.
		return mutation.type === 'attributes' && (mutation as MutationRecord).attributeName === 'style';
	}
}

export default (): SafePlugin<undefined> =>
	new SafePlugin<undefined>({
		key: pluginKey,
		props: {
			nodeViews: {
				layoutSection: (node: PMNode) => new LayoutSectionView(node),
				layoutColumn: (node: PMNode, view: EditorView, getPos: () => number | undefined) =>
					new LayoutColumnView(node, view, getPos),
			},
		},
	});
