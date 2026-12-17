import React from 'react';

import noop from '@atlaskit/ds-lib/noop';

import { installFakeAui, type TFakeAui, type TFakeAuiVersion } from '../../examples-utils/fake-aui';
import { Dialog } from '../../src/dialog/dialog-content';

/**
 * Helpers for the tests of AUI layers over a modal `<dialog>`
 * (`host-aui-layers-over-modal-dialog.test.tsx`).
 *
 * The fake AUI keeps the order of the real `Layer.show()` and `Layer.hide()`. The polyfill models
 * inertness: everything outside the topmost modal dialog is inert, and `focus()` does nothing
 * there.
 */

const cleanups: (() => unknown)[] = [];

export function addCleanup(cleanup: () => unknown): void {
	cleanups.push(cleanup);
}

// Call it in `afterEach`. The last cleanup runs first.
export function runCleanups(): void {
	cleanups
		.splice(0)
		.reverse()
		.forEach((cleanup) => cleanup());
}

export function isInert({ element }: { element: Element }): boolean {
	return window.getComputedStyle(element).pointerEvents === 'none';
}

// Hosting works in microtasks. A task comes after all of them.
export function waitForHosting(): Promise<void> {
	return new Promise((resolve) => {
		setTimeout(resolve, 0);
	});
}

export function getHosts(): HTMLDialogElement[] {
	return Array.from(
		// eslint-disable-next-line testing-library/no-node-access -- the host has no test id, and its name is the name of its layer
		document.querySelectorAll<HTMLDialogElement>('dialog[data-top-layer-aui-layer-host]'),
	);
}

export function getHost(): HTMLDialogElement | null {
	return getHosts()[0] ?? null;
}

export function getHostChildren(): Element[] {
	const host = getHost();
	// eslint-disable-next-line testing-library/no-node-access -- the order of the AUI elements in the host is the subject
	return host ? Array.from(host.children) : [];
}

export function getParent({ element }: { element: Element | null }): Element | null {
	// eslint-disable-next-line testing-library/no-node-access -- where an AUI element is in the DOM is the subject
	return element?.parentElement ?? null;
}

export function getBlanket(): Element | null {
	// eslint-disable-next-line testing-library/no-node-access -- the AUI blanket has no role
	return document.querySelector('.aui-blanket');
}

export function startFakeAui({ version }: { version: TFakeAuiVersion }): TFakeAui {
	const { aui, uninstall } = installFakeAui({ ownerDocument: document, version });
	addCleanup(uninstall);
	return aui;
}

// A dialog2, hidden as AUI keeps it before the first show.
export function createLayer({
	version,
	isInPage = true,
	name = 'Legacy dialog',
}: {
	version: TFakeAuiVersion;
	isInPage?: boolean;
	name?: string;
}): HTMLElement {
	const layer = document.createElement('section');
	layer.className = 'aui-layer aui-dialog2';
	layer.setAttribute('role', 'dialog');
	layer.setAttribute('aria-label', name);
	layer.setAttribute(version === 6 ? 'aria-hidden' : 'hidden', version === 6 ? 'true' : '');
	layer.style.setProperty('display', 'none');
	const field = document.createElement('input');
	field.setAttribute('aria-label', `${name} field`);
	const close = document.createElement('button');
	close.type = 'button';
	close.textContent = `Close ${name}`;
	layer.append(field, close);
	if (isInPage) {
		document.body.appendChild(layer);
	}
	addCleanup(() => layer.remove());
	return layer;
}

// The modal `<dialog>` that an AUI layer opens over.
export function Modal({
	isOpen = true,
	onClose = noop,
	onOpenLegacy = noop,
}: {
	isOpen?: boolean;
	onClose?: () => void;
	onOpenLegacy?: () => void;
}): React.ReactNode {
	return (
		<Dialog isOpen={isOpen} onClose={onClose} label="Modal" testId="modal">
			<button type="button" onClick={onOpenLegacy}>
				Open legacy dialog
			</button>
		</Dialog>
	);
}
