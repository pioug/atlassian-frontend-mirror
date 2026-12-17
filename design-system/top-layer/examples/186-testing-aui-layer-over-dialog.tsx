import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { bind } from 'bind-event-listener';

import noop from '@atlaskit/ds-lib/noop';
import { Dialog } from '@atlaskit/top-layer/dialog-content';
import { getAriaForTrigger } from '@atlaskit/top-layer/get-aria-for-trigger';
import { hostAuiLayersOverModalDialog } from '@atlaskit/top-layer/host-aui-layers-over-modal-dialog';
import { isAtCurrentMenuLevel } from '@atlaskit/top-layer/is-at-current-menu-level';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';
import { useArrowNavigation } from '@atlaskit/top-layer/use-arrow-navigation/use-arrow-navigation';
import { useManualLightDismiss } from '@atlaskit/top-layer/use-manual-light-dismiss';
import { usePopoverId } from '@atlaskit/top-layer/use-popover-id';

import { installFakeAui, type TFakeAuiVersion } from '../examples-utils/fake-aui';

/**
 * Test fixture: a legacy AUI dialog that opens over a `Dialog`, with
 * `hostAuiLayersOverModalDialog`.
 *
 * The legacy dialog is not React content. A fake AUI shows it as a child of `<body>`, as real AUI
 * does (see `examples-utils/fake-aui.tsx`). Hosting moves it above the `Dialog`. Without hosting,
 * the legacy dialog is inert under the `Dialog`.
 *
 * The legacy dialog opens from a button in the `Dialog`, from a button on the page, or from an item
 * of a menu in the `Dialog` (see `ActionsMenu`). A button in the legacy dialog opens a second legacy
 * dialog over it.
 *
 * Search params:
 * - `auiVersion=6`: the fake acts as AUI 6 and 7 (Jira and Confluence). The default is AUI 9.
 * - `hosting=off`: do not start hosting.
 */
const layerStyles: [property: string, value: string][] = [
	['position', 'fixed'],
	['width', '280px'],
	['padding', '16px'],
	['border', '1px solid'],
	['background', 'Canvas'],
];

function readParams(): { version: TFakeAuiVersion; hasHosting: boolean } {
	const params = new URLSearchParams(window.location.search);
	return {
		version: params.get('auiVersion') === '6' ? 6 : 9,
		hasHosting: params.get('hosting') !== 'off',
	};
}

function createButton({ testId, text }: { testId: string; text: string }): HTMLButtonElement {
	const button = document.createElement('button');
	button.type = 'button';
	button.textContent = text;
	button.setAttribute('data-testid', testId);
	return button;
}

// A dialog2 that is not in the page until AUI shows it.
function createLegacyLayer({
	version,
	testIdPrefix,
	label,
	inset,
}: {
	version: TFakeAuiVersion;
	testIdPrefix: string;
	label: string;
	inset: string;
}): {
	layer: HTMLElement;
	close: HTMLButtonElement;
	closeDialog: HTMLButtonElement;
} {
	const layer = document.createElement('section');
	layer.className = 'aui-layer aui-dialog2';
	layer.setAttribute('role', 'dialog');
	layer.setAttribute('aria-label', label);
	layer.setAttribute('data-testid', `${testIdPrefix}-layer`);
	layer.setAttribute(version === 6 ? 'aria-hidden' : 'hidden', version === 6 ? 'true' : '');
	layerStyles.forEach(([property, value]) => layer.style.setProperty(property, value));
	layer.style.setProperty('top', inset);
	layer.style.setProperty('left', inset);
	layer.style.setProperty('display', 'none');
	const field = document.createElement('input');
	field.setAttribute('aria-label', `${label} field`);
	field.setAttribute('data-testid', `${testIdPrefix}-field`);
	const close = createButton({ testId: `${testIdPrefix}-close`, text: `Close ${label}` });
	const closeDialog = createButton({
		testId: `${testIdPrefix}-close-dialog`,
		text: 'Close the dialog under this one',
	});
	layer.append(field, close, closeDialog);
	return { layer, close, closeDialog };
}

/**
 * A menu whose items open the legacy dialog and close the menu, as a product menu does.
 *
 * It is set up as `DropdownMenuTopLayer` sets up its menu (`@atlaskit/dropdown-menu`,
 * `dropdown-menu-top-layer.tsx`). It is a copy, because `@atlaskit/dropdown-menu` depends on
 * `@atlaskit/top-layer`: the real menu here would add a dependency cycle. What decides focus is the
 * same here:
 *
 * - The menu is a `manual` `Popover` with `role="menu"`, `useManualLightDismiss` (the trigger
 *   counts as inside) and `useArrowNavigation`.
 * - A click on an item runs the action of the item first, then the code of the menu, in the same
 *   React handler. (`DropdownMenuTopLayer` has the code of the menu in a click handler on a wrapper
 *   of the items, which React calls after the handler of the item. A new `div` with a click handler
 *   fails the accessibility lint rule, so here the item calls both, in that order.)
 * - The code of the menu gives focus to the trigger when focus is in the menu or on `<body>`, and
 *   then closes the menu by state.
 * - An item is a `<button>` that does not cancel `mousedown`, as a `DropdownItem` (a `ButtonItem`
 *   of `@atlaskit/menu`, or a `Pressable`).
 *
 * "Open legacy dialog" shows the legacy dialog in the click. "Open legacy dialog later" shows it in
 * a later task, as a product that loads the legacy code first.
 */
function ActionsMenu({ onShowLegacy }: { onShowLegacy: () => void }): React.ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const popoverId = usePopoverId();
	const insideRefs = useMemo(() => [triggerRef], []);
	const close = useCallback(() => setIsOpen(false), []);
	// A Tab closes the menu before the browser acts on it, as `DropdownMenuTopLayer` does.
	const closeForTab = useCallback(() => {
		flushSync(() => setIsOpen(false));
	}, []);

	useAnchoredPopover({
		anchorRef: triggerRef,
		popoverRef: menuRef,
		placement: { axis: 'block', edge: 'end' },
		isOpen,
	});
	useManualLightDismiss({
		isOpen,
		popoverRef: menuRef,
		additionalInsideElementRefs: insideRefs,
		onClose: close,
	});
	useArrowNavigation({
		containerRef: menuRef,
		onClose: closeForTab,
		isEnabled: isOpen,
		filter: isAtCurrentMenuLevel,
	});

	// A copy of `handleMenuClick` in `DropdownMenuTopLayer`, for a plain item.
	function closeAfterItemClick(): void {
		const trigger = triggerRef.current;
		const activeElement = trigger?.ownerDocument.activeElement;
		if (
			trigger?.isConnected &&
			(activeElement === trigger.ownerDocument.body ||
				menuRef.current?.contains(activeElement ?? null))
		) {
			trigger.focus({ preventScroll: true });
		}
		close();
	}

	return (
		<>
			<button
				ref={triggerRef}
				type="button"
				data-testid="menu-trigger"
				{...getAriaForTrigger({ role: 'menu', isOpen, popoverId })}
				onClick={() => setIsOpen(!isOpen)}
			>
				Actions
			</button>
			<Popover
				ref={menuRef}
				id={popoverId}
				role="menu"
				label="Actions"
				isOpen={isOpen}
				mode="manual"
				onClose={close}
				shouldAnimate
				testId="menu"
			>
				<button
					type="button"
					role="menuitem"
					data-testid="menu-legacy-item"
					onClick={() => {
						onShowLegacy();
						closeAfterItemClick();
					}}
				>
					Open legacy dialog
				</button>
				<button
					type="button"
					role="menuitem"
					data-testid="menu-legacy-item-later"
					onClick={() => {
						setTimeout(onShowLegacy, 0);
						closeAfterItemClick();
					}}
				>
					Open legacy dialog later
				</button>
			</Popover>
		</>
	);
}

/**
 * The fixture with fixed settings. The VR examples use it, because they cannot set search params.
 */
export function AuiLayerOverDialog({
	version,
	hasHosting,
}: {
	version: TFakeAuiVersion;
	hasHosting: boolean;
}): React.ReactNode {
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const showLegacyRef = useRef<() => void>(noop);
	const showLegacy = useCallback(() => showLegacyRef.current(), []);

	useEffect(() => {
		if (hasHosting) {
			hostAuiLayersOverModalDialog({ ownerDocument: document });
		}
		const { aui, uninstall } = installFakeAui({ ownerDocument: document, version });
		const legacy = createLegacyLayer({
			version,
			testIdPrefix: 'legacy',
			label: 'Legacy dialog',
			inset: '40px',
		});
		const nested = createLegacyLayer({
			version,
			testIdPrefix: 'nested-legacy',
			label: 'Nested legacy dialog',
			inset: '120px',
		});
		const openNested = createButton({
			testId: 'legacy-open-nested',
			text: 'Open nested legacy dialog',
		});
		legacy.layer.append(openNested);
		showLegacyRef.current = () => aui.layer(legacy.layer).show();
		const unbindAll = [
			bind(openNested, { type: 'click', listener: () => aui.layer(nested.layer).show() }),
			...[legacy, nested].flatMap(({ layer, close, closeDialog }) => [
				bind(close, { type: 'click', listener: () => aui.layer(layer).hide() }),
				bind(closeDialog, { type: 'click', listener: () => setIsDialogOpen(false) }),
			]),
		];
		return () => {
			unbindAll.forEach((unbind) => unbind());
			uninstall();
			legacy.layer.remove();
			nested.layer.remove();
		};
	}, [version, hasHosting]);

	return (
		<div>
			<button type="button" data-testid="dialog-trigger" onClick={() => setIsDialogOpen(true)}>
				Open dialog
			</button>
			<button type="button" data-testid="page-legacy-trigger" onClick={showLegacy}>
				Open legacy dialog from the page
			</button>
			<button type="button" data-testid="outside">
				Outside
			</button>
			<Dialog
				isOpen={isDialogOpen}
				onClose={() => setIsDialogOpen(false)}
				label="Dialog"
				testId="dialog"
			>
				<button type="button" data-testid="legacy-trigger" onClick={showLegacy}>
					Open legacy dialog
				</button>
				<button type="button" data-testid="dialog-button">
					Dialog button
				</button>
				<ActionsMenu onShowLegacy={showLegacy} />
			</Dialog>
		</div>
	);
}

export default function TestingAuiLayerOverDialog(): React.ReactNode {
	const [{ version, hasHosting }] = useState(readParams);
	return <AuiLayerOverDialog version={version} hasHosting={hasHosting} />;
}
