import React from 'react';

import { bind } from 'bind-event-listener';

import noop from '@atlaskit/ds-lib/noop';
import { hostAuiLayersOverModalDialog } from '@atlaskit/top-layer/host-aui-layers-over-modal-dialog';
import { screen } from '@atlassian/testing-library/screen';
import { render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import {
	addCleanup,
	createLayer,
	getBlanket,
	getHost,
	getHostChildren,
	getHosts,
	getParent,
	isInert,
	Modal,
	runCleanups,
	startFakeAui,
	waitForHosting,
} from './_aui-layer-test-utils';

/**
 * An AUI layer that shows while a modal `<dialog>` is open moves into a modal `<dialog>` of its own
 * (the host), so that it is above the open dialog and usable. See
 * `src/internal/host-aui-layers-over-modal-dialog.tsx`.
 *
 * Hosting starts once for a document and cannot be removed. So the first test runs before it
 * starts, and the test that makes it stop runs last.
 */

afterEach(runCleanups);

it('leaves a layer over a modal dialog in <body>, where it is inert, without hosting', async () => {
	const aui = startFakeAui({ version: 6 });
	const layer = createLayer({ version: 6 });
	render(<Modal onOpenLegacy={() => aui.layer(layer).show()} />);

	await userEvent.click(screen.getByRole('button', { name: 'Open legacy dialog' }));
	await waitForHosting();

	expect(aui.LayerManager.global.indexOf(layer)).toBe(0);
	expect(getParent({ element: layer })).toBe(document.body);
	expect(isInert({ element: layer })).toBe(true);
	expect(getHost()).toBeNull();
});

it('starts once for a document', () => {
	const ownerDocument = document.implementation.createHTMLDocument('');
	const addEventListener = jest.spyOn(ownerDocument, 'addEventListener');

	hostAuiLayersOverModalDialog({ ownerDocument });
	hostAuiLayersOverModalDialog({ ownerDocument });

	expect(addEventListener.mock.calls.filter(([type]) => type === 'aui-layer-show')).toHaveLength(1);
});

describe('with hosting', () => {
	beforeAll(() => {
		hostAuiLayersOverModalDialog({ ownerDocument: document });
	});

	describe.each([6, 9] as const)('AUI %s', (version) => {
		async function openLayerOverModal({
			isInPage = true,
			onClose = noop,
		}: { isInPage?: boolean; onClose?: () => void } = {}) {
			const aui = startFakeAui({ version });
			const layer = createLayer({ version, isInPage });
			const view = render(<Modal onClose={onClose} onOpenLegacy={() => aui.layer(layer).show()} />);
			const opener = screen.getByRole('button', { name: 'Open legacy dialog' });
			await userEvent.click(opener);
			await waitFor(() => expect(getParent({ element: layer })).toBe(getHost()));
			return { aui, layer, opener, view };
		}

		it.each([
			{ isInPage: true, where: 'in the page' },
			{ isInPage: false, where: 'not in the page yet' },
		])(
			'shows a layer that is $where above an open modal dialog, usable and with focus',
			async ({ isInPage }) => {
				const { layer } = await openLayerOverModal({ isInPage });
				const host = getHost();
				const field = screen.getByRole('textbox', { name: 'Legacy dialog field' });

				// The host is a modal dialog that shows after the open one, at the end of `<body>`.
				expect(host?.matches(':modal')).toBe(true);
				expect(getParent({ element: host })).toBe(document.body);
				expect(isInert({ element: layer })).toBe(false);
				expect(isInert({ element: screen.getByTestId('modal') })).toBe(true);
				// The first control in the layer has focus, and it takes input.
				await waitFor(() => expect(field).toHaveFocus());
				await userEvent.type(field, 'abc');
				expect(field).toHaveValue('abc');
			},
		);

		it('moves the blanket into the host after the layer, and names the host after the layer', async () => {
			const { layer } = await openLayerOverModal();

			await waitFor(() => expect(getParent({ element: getBlanket() })).toBe(getHost()));
			expect(getHostChildren()).toEqual([layer, getBlanket()]);
			expect(getHost()).toHaveAttribute('aria-label', 'Legacy dialog');
		});

		it('closes only the layer on Escape, and returns focus to the element that opened it', async () => {
			const onClose = jest.fn();
			const { aui, layer, opener } = await openLayerOverModal({ onClose });
			await waitFor(() =>
				expect(screen.getByRole('textbox', { name: 'Legacy dialog field' })).toHaveFocus(),
			);

			await userEvent.keyboard('{Escape}');

			await waitFor(() => expect(getHost()).toBeNull());
			expect(aui.LayerManager.global.indexOf(layer)).toBe(-1);
			expect(getParent({ element: layer })).toBe(document.body);
			expect(getParent({ element: getBlanket() })).toBe(document.body);
			// The modal dialog stays open and takes input again.
			expect(onClose).not.toHaveBeenCalled();
			expect(screen.getByTestId('modal')).toHaveAttribute('open');
			expect(isInert({ element: opener })).toBe(false);
			expect(opener).toHaveFocus();
		});

		it("closes the layer from the layer's own control, and the modal dialog stays", async () => {
			const onClose = jest.fn();
			const { aui, layer, opener } = await openLayerOverModal({ onClose });
			const close = screen.getByRole('button', { name: 'Close Legacy dialog' });
			addCleanup(bind(close, { type: 'click', listener: () => aui.layer(layer).hide() }));

			await userEvent.click(close);

			await waitFor(() => expect(getHost()).toBeNull());
			expect(getParent({ element: layer })).toBe(document.body);
			expect(onClose).not.toHaveBeenCalled();
			expect(screen.getByTestId('modal')).toHaveAttribute('open');
			expect(opener).toHaveFocus();
		});

		it('closes the layer on a press on its blanket', async () => {
			const onClose = jest.fn();
			const { aui, layer } = await openLayerOverModal({ onClose });
			await waitFor(() => expect(getParent({ element: getBlanket() })).toBe(getHost()));
			const blanket = getBlanket();
			if (!blanket) {
				throw new Error('Expected a blanket');
			}

			await userEvent.click(blanket);

			await waitFor(() => expect(getHost()).toBeNull());
			expect(aui.LayerManager.global.indexOf(layer)).toBe(-1);
			expect(onClose).not.toHaveBeenCalled();
		});

		it('keeps the layer usable when the modal dialog closes first', async () => {
			const { aui, layer, view } = await openLayerOverModal();

			view.rerender(<Modal isOpen={false} />);

			await waitFor(() => expect(screen.queryByTestId('modal')).not.toBeInTheDocument());
			expect(getHost()?.matches(':modal')).toBe(true);
			expect(getParent({ element: layer })).toBe(getHost());
			const field = screen.getByRole('textbox', { name: 'Legacy dialog field' });
			await userEvent.type(field, 'abc');
			expect(field).toHaveValue('abc');

			aui.layer(layer).hide();

			await waitFor(() => expect(getHost()).toBeNull());
			expect(getParent({ element: layer })).toBe(document.body);
		});

		it('puts a dialog that shows from a hosted dialog into a host of its own, with focus, and returns focus when it closes', async () => {
			const { aui, layer } = await openLayerOverModal();
			const outerField = screen.getByRole('textbox', { name: 'Legacy dialog field' });
			await waitFor(() => expect(outerField).toHaveFocus());
			const inner = createLayer({ version, isInPage: false, name: 'Inner legacy dialog' });

			aui.layer(inner).show();

			await waitFor(() => expect(getHosts()).toHaveLength(2));
			const [outerHost, innerHost] = getHosts();
			expect(getParent({ element: layer })).toBe(outerHost);
			expect(getParent({ element: inner })).toBe(innerHost);
			expect(innerHost?.matches(':modal')).toBe(true);
			expect(isInert({ element: inner })).toBe(false);
			expect(isInert({ element: layer })).toBe(true);
			// AUI 6 gives focus during the show, while the inner dialog is inert. The host gives it.
			await waitFor(() =>
				expect(screen.getByRole('textbox', { name: 'Inner legacy dialog field' })).toHaveFocus(),
			);
			// AUI made a new blanket for the inner dialog. It dims the outer one.
			await waitFor(() => expect(getParent({ element: getBlanket() })).toBe(innerHost));
			// AUI 6 sets `aria-hidden` on each child of `<body>` that is not a layer when it dims.
			expect(outerHost).not.toHaveAttribute('aria-hidden');
			expect(innerHost).toHaveAttribute('aria-label', 'Inner legacy dialog');

			aui.layer(inner).hide();

			// The outer dialog is still open, so its host stays, with the blanket AUI made for it.
			await waitFor(() => expect(getHosts()).toHaveLength(1));
			expect(getParent({ element: inner })).toBe(document.body);
			await waitFor(() => expect(getHostChildren()).toEqual([layer, getBlanket()]));
			expect(getHost()?.matches(':modal')).toBe(true);
			expect(outerField).toHaveFocus();
		});

		it('puts a layer that is not a dialog into the host of the dialog it shows from', async () => {
			const { aui, layer } = await openLayerOverModal();
			const menu = createLayer({ version, isInPage: false, name: 'Legacy menu' });
			menu.className = 'aui-layer aui-dropdown2';

			aui.layer(menu).show();

			await waitFor(() => expect(getParent({ element: menu })).toBe(getHost()));
			expect(getHosts()).toHaveLength(1);
			expect(isInert({ element: menu })).toBe(false);
			expect(getParent({ element: layer })).toBe(getHost());
		});

		it('gives focus to a dialog that shows in the place of a hosted dialog', async () => {
			const { aui, layer } = await openLayerOverModal();
			const next = createLayer({ version, isInPage: false, name: 'Next legacy dialog' });

			aui.layer(layer).hide();
			aui.layer(next).show();

			await waitFor(() => expect(getParent({ element: next })).toBe(getHost()));
			expect(getHosts()).toHaveLength(1);
			expect(getParent({ element: layer })).toBe(document.body);
			await waitFor(() =>
				expect(screen.getByRole('textbox', { name: 'Next legacy dialog field' })).toHaveFocus(),
			);
		});

		it('closes the host when AUI removes the layer as it hides it', async () => {
			const { aui, layer, opener } = await openLayerOverModal();

			// As `data-aui-remove-on-hide`, which Connect dialogs set.
			aui.layer(layer).hide();
			layer.remove();

			await waitFor(() => expect(getHost()).toBeNull());
			expect(screen.getByTestId('modal')).toHaveAttribute('open');
			expect(opener).toHaveFocus();
		});

		it('leaves a layer in <body> when no modal dialog is open', async () => {
			const aui = startFakeAui({ version });
			const layer = createLayer({ version, isInPage: false });

			aui.layer(layer).show();

			const field = screen.getByRole('textbox', { name: 'Legacy dialog field' });
			await waitFor(() => expect(field).toHaveFocus());
			await waitForHosting();
			expect(getParent({ element: layer })).toBe(document.body);
			expect(getParent({ element: getBlanket() })).toBe(document.body);
			expect(getHost()).toBeNull();
		});

		it('leaves a layer that was open before the modal dialog under it', async () => {
			const aui = startFakeAui({ version });
			const layer = createLayer({ version });
			aui.layer(layer).show();
			// The modal dialog opens in a later task, as after a user action.
			await waitForHosting();

			render(<Modal />);

			await waitFor(() => expect(screen.getByTestId('modal').matches(':modal')).toBe(true));
			await waitForHosting();
			expect(getParent({ element: layer })).toBe(document.body);
			expect(isInert({ element: layer })).toBe(true);
			expect(getHost()).toBeNull();
		});

		it('moves nothing when another listener cancels the show', async () => {
			const aui = startFakeAui({ version });
			const layer = createLayer({ version });
			addCleanup(bind(layer, { type: 'aui-show', listener: (event) => event.preventDefault() }));
			render(<Modal onOpenLegacy={() => aui.layer(layer).show()} />);

			await userEvent.click(screen.getByRole('button', { name: 'Open legacy dialog' }));
			await waitForHosting();

			expect(aui.LayerManager.global.indexOf(layer)).toBe(-1);
			expect(getParent({ element: layer })).toBe(document.body);
			expect(getHost()).toBeNull();
		});

		it('shows the host again when something closes it while AUI still shows the layer', async () => {
			const { layer } = await openLayerOverModal();

			getHost()?.close();

			await waitFor(() => expect(getHost()?.matches(':modal')).toBe(true));
			expect(getParent({ element: layer })).toBe(getHost());
			expect(isInert({ element: layer })).toBe(false);
		});
	});
});

// Last: after a failure hosting stops for the lifetime of the document.
describe('with hosting, when AUI fails', () => {
	it('puts the layers back in <body> and stops when an AUI lookup throws', async () => {
		const aui = startFakeAui({ version: 6 });
		const layer = createLayer({ version: 6 });
		render(<Modal onOpenLegacy={() => aui.layer(layer).show()} />);
		await userEvent.click(screen.getByRole('button', { name: 'Open legacy dialog' }));
		await waitFor(() => expect(getParent({ element: layer })).toBe(getHost()));
		const other = createLayer({ version: 6, isInPage: false, name: 'Other legacy dialog' });

		aui.LayerManager.global.indexOf = () => {
			throw new Error('legacy lookup failed');
		};
		// As when AUI appends a layer to show it.
		document.body.appendChild(other);

		await waitFor(() => expect(getHost()).toBeNull());
		expect(getParent({ element: layer })).toBe(document.body);
		expect(isInert({ element: layer })).toBe(true);

		// Stopped: a new layer over the modal dialog stays in `<body>`.
		const nextAui = startFakeAui({ version: 6 });
		const next = createLayer({ version: 6, isInPage: false, name: 'Next legacy dialog' });
		nextAui.layer(next).show();
		await waitForHosting();
		expect(getParent({ element: next })).toBe(document.body);
		expect(getHost()).toBeNull();
	});
});
