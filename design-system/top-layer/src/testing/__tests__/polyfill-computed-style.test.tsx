/**
 * jsdom 28.1+ returns a read-only computed declaration. The polyfill applies its
 * `getComputedStyle()` overrides without writing to it.
 */
import { screen } from '@atlassian/testing-library/screen';

/**
 * Models jsdom 28.1+, whose computed declaration throws on `setProperty()`.
 */
function toReadOnlyDeclaration({
	declaration,
}: {
	declaration: CSSStyleDeclaration;
}): CSSStyleDeclaration {
	Object.defineProperty(declaration, 'setProperty', {
		value: () => {
			throw new DOMException('read-only', 'NoModificationAllowedError');
		},
	});
	return declaration;
}

const containers: HTMLElement[] = [];

function mount({ html }: { html: string }): void {
	const container = document.createElement('div');
	// Test fixture markup only.
	container.innerHTML = html;
	containers.push(container);
	document.body.appendChild(container);
}

function getElement({ id }: { id: string }): HTMLElement {
	return screen.getByTestId(id);
}

describe('polyfill getComputedStyle', () => {
	const originalGetComputedStyle = window.getComputedStyle;
	let lastDeclaration: CSSStyleDeclaration | undefined;

	beforeAll(() => {
		window.getComputedStyle = function getComputedStyle(element, pseudoElement) {
			lastDeclaration = toReadOnlyDeclaration({
				declaration: originalGetComputedStyle.call(window, element, pseudoElement),
			});
			return lastDeclaration;
		};
		// The Jest setup has already loaded the polyfill. Load it again, so it wraps the read-only
		// `getComputedStyle()` above.
		jest.isolateModules(() => {
			require('../polyfill');
		});
	});

	afterAll(() => {
		window.getComputedStyle = originalGetComputedStyle;
	});

	afterEach(() => {
		screen.queryAllByTestId(/./).forEach((element) => {
			if (element.hasAttribute('popover') && element.hasAttribute('data-popover-open')) {
				element.hidePopover();
			}
		});
		containers.splice(0).forEach((container) => container.remove());
	});

	it('applies its overrides to a read-only computed declaration', () => {
		mount({
			html: '<div style="pointer-events: none"><div popover="manual" data-testid="popover"><button data-testid="button">Button</button></div></div><div inert><button data-testid="inert">Inert</button></div>',
		});
		getElement({ id: 'popover' }).showPopover();

		const buttonStyle = window.getComputedStyle(getElement({ id: 'button' }));
		const inertStyle = window.getComputedStyle(getElement({ id: 'inert' }));

		expect(buttonStyle.pointerEvents).toBe('auto');
		expect(buttonStyle.getPropertyValue('pointer-events')).toBe('auto');
		expect(buttonStyle).toHaveProperty(['pointer-events'], 'auto');
		expect(inertStyle.pointerEvents).toBe('none');
		expect(inertStyle.getPropertyValue('pointer-events')).toBe('none');
	});

	it('returns the jsdom declaration for an element without an override', () => {
		mount({ html: '<div data-testid="plain">Plain</div>' });

		const style = window.getComputedStyle(getElement({ id: 'plain' }));

		expect(style.getPropertyValue('display')).toBe('block');
		expect(style).toBe(lastDeclaration);
		expect(Object.getOwnPropertyNames(style)).not.toContain('getPropertyValue');
	});
});
