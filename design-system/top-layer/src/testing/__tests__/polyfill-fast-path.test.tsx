import { bind } from 'bind-event-listener';

import { screen } from '@atlassian/testing-library/screen';

import '../polyfill';

const containers: HTMLElement[] = [];

function mount({ html }: { html: string }): HTMLElement {
	const container = document.createElement('div');
	// Test fixture markup only.
	container.innerHTML = html;
	containers.push(container);
	document.body.appendChild(container);
	return container;
}

function getElement({ id }: { id: string }): HTMLElement {
	return screen.getByTestId(id);
}

function getPointerEvents({ id }: { id: string }): string {
	return window.getComputedStyle(getElement({ id })).pointerEvents;
}

function expectFastPathGetComputedStyle({ element }: { element: Element }) {
	const originalGetPropertyValue = CSSStyleDeclaration.prototype.getPropertyValue;
	const callsOnDeclaration: Array<{ declaration: CSSStyleDeclaration; property: string }> = [];
	const getPropertyValueSpy = jest
		.spyOn(CSSStyleDeclaration.prototype, 'getPropertyValue')
		.mockImplementation(function mockGetPropertyValue(this: CSSStyleDeclaration, property: string) {
			callsOnDeclaration.push({ declaration: this, property });
			return originalGetPropertyValue.call(this, property);
		});
	const hasAttributeSpy = jest.spyOn(element, 'hasAttribute');
	const closestSpy = jest.spyOn(Element.prototype, 'closest');
	const takeRecordsSpy = jest.spyOn(MutationObserver.prototype, 'takeRecords');
	try {
		const style = window.getComputedStyle(element);
		expect(style).toBeDefined();
		expect(Object.getOwnPropertyDescriptor(style, 'pointerEvents')).toBeUndefined();
		// The slow path reads `declaration.getPropertyValue('pointer-events')` on the returned style
		// declaration, while jsdom internal rule resolution reads other declarations.
		const pointerEventsReadsOnStyle = callsOnDeclaration.filter(
			({ declaration, property }) => declaration === style && property === 'pointer-events',
		);
		expect(pointerEventsReadsOnStyle).toHaveLength(0);
		// Entering the fast-path guard checks `data-popover-open` directly on `element` while skipping
		// the slow path (`flushRemovalObserver` / `takeRecords` and host walks).
		expect(hasAttributeSpy).toHaveBeenCalledWith('data-popover-open');
		expect(takeRecordsSpy).not.toHaveBeenCalled();
		expect(closestSpy).not.toHaveBeenCalled();
	} finally {
		getPropertyValueSpy.mockRestore();
		hasAttributeSpy.mockRestore();
		closestSpy.mockRestore();
		takeRecordsSpy.mockRestore();
	}
}

describe('polyfill top-layer fast-path', () => {
	afterEach(() => {
		screen.queryAllByTestId(/./).forEach((element) => {
			if (element instanceof HTMLDialogElement && element.hasAttribute('open')) {
				element.close();
				return;
			}
			if (element.hasAttribute('popover') && element.hasAttribute('data-popover-open')) {
				element.hidePopover();
			}
		});
		containers.splice(0).forEach((container) => container.remove());
		jest.restoreAllMocks();
	});

	it('skips top-layer host walks and pointer-events writes when no top-layer element is open', () => {
		mount({
			html: '<button data-testid="plain">Plain button</button>',
		});

		expectFastPathGetComputedStyle({ element: getElement({ id: 'plain' }) });
	});

	it('still marks elements inside an inert ancestor as pointer-events: none when no layer is open', () => {
		mount({
			html: '<div inert><button data-testid="inert-button">Inert</button></div><button data-testid="active-button">Active</button>',
		});

		expect(getPointerEvents({ id: 'inert-button' })).toBe('none');
		expect(getPointerEvents({ id: 'active-button' })).not.toBe('none');

		const inertButton = getElement({ id: 'inert-button' });
		inertButton.focus();
		expect(document.activeElement).not.toBe(inertButton);
	});

	it('tracks showPopover, hidePopover, and togglePopover and restores the fast-path on close', () => {
		mount({
			html: '<div style="pointer-events: none"><div popover="auto" data-testid="popover"><button data-testid="inside">Inside</button></div></div><button data-testid="outside">Outside</button>',
		});
		const popover = getElement({ id: 'popover' });
		const outside = getElement({ id: 'outside' });

		popover.showPopover();
		expect(getPointerEvents({ id: 'inside' })).toBe('auto');

		popover.hidePopover();
		expect(getPointerEvents({ id: 'inside' })).toBe('none');
		expectFastPathGetComputedStyle({ element: outside });

		expect(popover.togglePopover(true)).toBe(true);
		expect(getPointerEvents({ id: 'inside' })).toBe('auto');

		expect(popover.togglePopover(false)).toBe(false);
		expectFastPathGetComputedStyle({ element: outside });

		expect(popover.togglePopover()).toBe(true);
		expect(getPointerEvents({ id: 'inside' })).toBe('auto');
	});

	it('restores the fast-path when popover attribute changes or is removed while open', () => {
		mount({
			html: '<div style="pointer-events: none"><div popover="auto" data-testid="popover"><button data-testid="inside">Inside</button></div></div><button data-testid="outside">Outside</button>',
		});
		const popover = getElement({ id: 'popover' });
		const outside = getElement({ id: 'outside' });

		popover.showPopover();
		expect(getPointerEvents({ id: 'inside' })).toBe('auto');

		popover.setAttribute('popover', 'manual');
		expect(popover.hasAttribute('data-popover-open')).toBe(false);
		expectFastPathGetComputedStyle({ element: outside });

		popover.showPopover();
		expect(getPointerEvents({ id: 'inside' })).toBe('auto');

		popover.removeAttribute('popover');
		expect(popover.hasAttribute('data-popover-open')).toBe(false);
		expectFastPathGetComputedStyle({ element: outside });
	});

	it('tracks showModal, close, requestClose, and re-open for modal dialogs', () => {
		mount({
			html: '<button data-testid="outside">Outside</button><dialog data-testid="dialog"><button data-testid="inside">Inside</button></dialog>',
		});
		const dialog = getElement({ id: 'dialog' }) as HTMLDialogElement;
		const outside = getElement({ id: 'outside' });

		dialog.showModal();
		expect(getPointerEvents({ id: 'outside' })).toBe('none');
		expect(getPointerEvents({ id: 'inside' })).not.toBe('none');

		dialog.close();
		expect(getPointerEvents({ id: 'outside' })).not.toBe('none');
		expectFastPathGetComputedStyle({ element: outside });

		dialog.showModal();
		expect(getPointerEvents({ id: 'outside' })).toBe('none');

		dialog.requestClose();
		expectFastPathGetComputedStyle({ element: outside });
	});

	it('prunes open popovers and modal dialogs removed via innerHTML teardown and restores the fast-path', () => {
		const layerContainer = mount({
			html: '<div popover="manual" data-testid="popover">Popover</div><dialog data-testid="dialog"><button>Inside</button></dialog>',
		});
		mount({
			html: '<button data-testid="outside">Outside</button>',
		});
		const popover = getElement({ id: 'popover' });
		const dialog = getElement({ id: 'dialog' }) as HTMLDialogElement;
		const outside = getElement({ id: 'outside' });

		popover.showPopover();
		dialog.showModal();
		expect(getPointerEvents({ id: 'outside' })).toBe('none');

		// Teardown without calling hidePopover() or close().
		layerContainer.innerHTML = '';

		// First read prunes disconnected entries from the tracking set and restores the fast-path
		// even while the detached dialog keeps its `open` attribute (as in Testing Library cleanup).
		expect(getPointerEvents({ id: 'outside' })).not.toBe('none');
		expectFastPathGetComputedStyle({ element: outside });

		// Clearing the open attribute stops watching the detached dialog for re-insertion as well.
		dialog.removeAttribute('open');
		expect(getPointerEvents({ id: 'outside' })).not.toBe('none');
		expectFastPathGetComputedStyle({ element: outside });
	});

	it('re-tracks an open dialog removed and re-inserted into the document', () => {
		const container = mount({
			html: '<div style="pointer-events: none"><dialog data-testid="dialog"><button data-testid="inside">Inside</button></dialog></div><button data-testid="outside">Outside</button>',
		});
		const dialog = getElement({ id: 'dialog' }) as HTMLDialogElement;
		const wrapper = dialog.parentElement as HTMLElement;

		dialog.show();
		expect(getPointerEvents({ id: 'inside' })).toBe('auto');

		dialog.remove();
		expect(getPointerEvents({ id: 'outside' })).not.toBe('none');

		wrapper.appendChild(dialog);
		expect(getPointerEvents({ id: 'inside' })).toBe('auto');
		expect(container.contains(dialog)).toBe(true);
	});

	it('tracks direct attribute writes for open dialogs and data-popover-open', () => {
		mount({
			html: '<div style="pointer-events: none"><dialog data-testid="dialog"><button data-testid="dialog-btn">Dialog</button></dialog><div popover="manual" data-testid="popover"><button data-testid="popover-btn">Popover</button></div></div><button data-testid="outside">Outside</button>',
		});
		const dialog = getElement({ id: 'dialog' }) as HTMLDialogElement;
		const popover = getElement({ id: 'popover' });
		const outside = getElement({ id: 'outside' });

		dialog.setAttribute('open', '');
		expect(getPointerEvents({ id: 'dialog-btn' })).toBe('auto');
		dialog.removeAttribute('open');

		popover.setAttribute('data-popover-open', '');
		expect(getPointerEvents({ id: 'popover-btn' })).toBe('auto');
		popover.removeAttribute('data-popover-open');

		expectFastPathGetComputedStyle({ element: outside });
	});

	it('still applies surface reset for open hosts created outside patched setAttribute (innerHTML, dialog.open, toggleAttribute)', () => {
		mount({
			html: '<div style="pointer-events: none"><dialog open data-testid="parsed-dialog"><button data-testid="parsed-btn">Parsed</button></dialog><dialog data-testid="prop-dialog"><button data-testid="prop-btn">Prop</button></dialog><dialog data-testid="toggle-dialog"><button data-testid="toggle-btn">Toggle</button></dialog><details open><button data-testid="details-btn">Details</button></details></div>',
		});

		expect(getPointerEvents({ id: 'parsed-btn' })).toBe('auto');

		const propDialog = getElement({ id: 'prop-dialog' }) as HTMLDialogElement;
		propDialog.open = true;
		expect(getPointerEvents({ id: 'prop-btn' })).toBe('auto');

		const toggleDialog = getElement({ id: 'toggle-dialog' }) as HTMLDialogElement;
		toggleDialog.toggleAttribute('open', true);
		expect(getPointerEvents({ id: 'toggle-btn' })).toBe('auto');

		// Non-dialog `[open]` elements (e.g. `<details open>`) must not trigger top-layer surface reset.
		expect(getPointerEvents({ id: 'details-btn' })).toBe('none');
	});

	it('still translates :modal and :popover-open selectors when no layer is open', () => {
		mount({
			html: '<div popover="auto" data-testid="popover"></div><dialog data-testid="dialog"></dialog>',
		});

		expect(document.querySelector(':modal')).toBeNull();
		expect(document.querySelector(':popover-open')).toBeNull();
	});

	it('still dismisses an auto popover opened by a target listener during the same Escape keydown', () => {
		mount({
			html: '<button data-testid="trigger">Trigger</button><div popover="auto" data-testid="popover">Popover</div>',
		});
		const trigger = getElement({ id: 'trigger' });
		const popover = getElement({ id: 'popover' });
		const unbind = bind(trigger, {
			type: 'keydown',
			listener: (event) => {
				if (event.key === 'Escape') {
					popover.showPopover();
				}
			},
		});

		try {
			trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
			expect(popover.hasAttribute('data-popover-open')).toBe(false);
		} finally {
			unbind();
		}
	});
});
