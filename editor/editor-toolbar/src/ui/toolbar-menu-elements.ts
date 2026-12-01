import { getDocument } from '@atlaskit/browser-apis';
import { fg } from '@atlaskit/platform-feature-flags/fg';

type MenuKind = 'menu' | 'submenu';

type ToolbarMenuElements = {
	contains: (target: EventTarget | null, kind?: 'submenu') => boolean;
	hasOpenDropdown: (ownerDocument: Document, toolbarSelector: string) => boolean;
	registerMenu: (element: HTMLElement | null) => void;
	registerSubmenu: (element: HTMLElement | null) => void;
};

const menus = new WeakMap<Element, MenuKind>();
const submenuSelector = '[data-toolbar-nested-dropdown-menu]';

export const toolbarMenuElements: ToolbarMenuElements = {
	contains: (target, kind) => {
		if (!(target instanceof Element)) {
			return false;
		}

		if (!fg('platform-dst-new-menu')) {
			return Boolean(
				target.closest(
					kind === 'submenu'
						? submenuSelector
						: `[data-toolbar-component="menu"], ${submenuSelector}`,
				),
			);
		}

		// A submenu can unmount before the outside-click handler receives the event.
		for (let element: Element | null = target; element; element = element.parentElement) {
			const registeredKind = menus.get(element);
			if (registeredKind && (!kind || kind === registeredKind)) {
				return true;
			}
		}
		// Custom popups such as the Remix cascading menu still use the submenu marker.
		return target.closest(submenuSelector) !== null;
	},
	hasOpenDropdown: (ownerDocument, toolbarSelector) => {
		if (!fg('platform-dst-new-menu')) {
			return Boolean(getDocument()?.querySelector('[data-toolbar-component="menu-section"]'));
		}

		return Boolean(
			ownerDocument
				.querySelector(toolbarSelector)
				?.querySelector(
					'[aria-haspopup="menu"][aria-expanded="true"], [aria-haspopup="true"][aria-expanded="true"]',
				),
		);
	},
	registerMenu: (element) => {
		if (element) {
			menus.set(element, 'menu');
		}
	},
	registerSubmenu: (element) => {
		if (element) {
			menus.set(element, 'submenu');
		}
	},
};
