import type { IntlShape } from 'react-intl';

import { messages } from '@atlaskit/editor-common/messages/status';
import { DOMSerializer } from '@atlaskit/editor-prosemirror/model';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { NodeView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { normalizeStatusColorAttr } from '../utils/normalizeStatusColor';
import { statusToDOM } from './statusNodeSpec';

/**
 *
 */
export class StatusNodeView implements NodeView {
	dom: HTMLElement;
	domElement: HTMLElement | undefined;
	private box: HTMLElement | null = null;
	private textContainer: HTMLElement | null = null;
	private node: PMNode;
	private intl: IntlShape;

	/**
	 *
	 * @param node
	 * @param intl
	 * @example
	 */
	constructor(node: PMNode, intl: IntlShape) {
		this.node = node;
		this.intl = intl;
		const spec = statusToDOM(node);
		const { dom } = DOMSerializer.renderSpec(document, spec);
		this.dom = dom;
		this.domElement = dom instanceof HTMLElement ? dom : undefined;
		if (this.domElement) {
			this.box = this.domElement.querySelector('.status-lozenge-span');
			this.textContainer = this.domElement.querySelector('.lozenge-text');
		}

		if (!node.attrs.text) {
			this.setPlaceholder();
		}
	}

	private setPlaceholder() {
		if (this.textContainer && this.domElement) {
			this.textContainer.textContent = this.intl.formatMessage(messages.placeholder);
			this.domElement.style.setProperty('opacity', '0.83');
		}
	}

	/**
	 *
	 * @param node
	 * @example
	 */
	update(node: PMNode): boolean {
		if (node.type !== this.node.type) {
			return false;
		}

		const wasEmpty = !this.node.attrs.text;
		const isEmpty = !node.attrs.text;

		if (this.textContainer && node.attrs.text !== this.node.attrs.text) {
			if (!isExperimentEnabled('platform_editor_improve_inp_batch_2') || !isEmpty) {
				this.textContainer.textContent = node.attrs.text;
			}
			// Also update data-text on outer wrapper for parseDOM extraction when copying
			this.domElement?.setAttribute(
				'data-text',
				// Avoid serialising a null text attr as the literal string "null"
				isExperimentEnabled('platform_editor_improve_inp_batch_2')
					? (node.attrs.text ?? '')
					: node.attrs.text,
			);
		}

		if (
			this.textContainer &&
			node.attrs.style !== this.node.attrs.style &&
			fg('platform-dst-lozenge-tag-badge-visual-uplifts')
		) {
			this.textContainer.style.textTransform = node.attrs.style !== 'mixedCase' ? 'uppercase' : '';
		}

		if (node.attrs.color !== this.node.attrs.color) {
			const dataColor = normalizeStatusColorAttr(node.attrs.color);
			this.box?.setAttribute('data-color', dataColor);
			// Also update data-color on outer wrapper for parseDOM extraction when copying
			this.domElement?.setAttribute('data-color', dataColor);
		}

		if (isExperimentEnabled('platform_editor_improve_inp_batch_2')) {
			if (wasEmpty !== isEmpty) {
				if (isEmpty) {
					this.setPlaceholder();
				} else {
					this.domElement?.style.setProperty('opacity', '1');
				}
			}
		} else {
			if (!node.attrs.text) {
				this.setPlaceholder();
			}

			if (node.attrs.text && this.domElement) {
				this.domElement.style.setProperty('opacity', '1');
			}
		}

		this.node = node;

		return true;
	}
}
