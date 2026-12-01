import { setDialogInitialFocus } from '../../src/internal/set-dialog-initial-focus';

/**
 * Smoke tests. The real behaviour is in `__tests__/playwright/dialog-initial-focus.spec.tsx`: only
 * Chrome focuses a scroll container with no `tabindex`, and jsdom cannot.
 */

type TDialogParts = {
	dialog: HTMLDialogElement;
	scroller: HTMLDivElement;
	field: HTMLInputElement;
	button: HTMLButtonElement;
};

// A dialog with a scroll container that holds a field, and a button after it.
function createDialog(): TDialogParts {
	const dialog = document.createElement('dialog');
	const scroller = document.createElement('div');
	scroller.style.overflowY = 'auto';
	const field = document.createElement('input');
	scroller.append(field);
	const button = document.createElement('button');
	button.textContent = 'Close';
	dialog.append(scroller, button);
	document.body.append(dialog);
	return { dialog, scroller, field, button };
}

// Acts out focus that jsdom cannot give, for example Chrome's focus on a scroll container.
function actOutFocusOn({ element }: { element: HTMLElement }): () => void {
	const activeElement = jest.spyOn(document, 'activeElement', 'get').mockReturnValue(element);
	return () => activeElement.mockRestore();
}

describe('setDialogInitialFocus', () => {
	afterEach(() => {
		jest.restoreAllMocks();
		document.body.replaceChildren();
	});

	it('should move focus from a scroll container with no tabindex to the first focusable element', () => {
		const { dialog, scroller, field, button } = createDialog();
		dialog.showModal();
		button.focus();
		const stopActing = actOutFocusOn({ element: scroller });

		setDialogInitialFocus({ element: dialog });

		stopActing();
		expect(field).toHaveFocus();
	});

	it('should move focus from a scroll container with no tabindex to an [autofocus] element', () => {
		const { dialog, scroller, button } = createDialog();
		dialog.showModal();
		button.setAttribute('autofocus', '');
		const stopActing = actOutFocusOn({ element: scroller });

		setDialogInitialFocus({ element: dialog });

		stopActing();
		expect(button).toHaveFocus();
	});

	it('should leave focus where it is when the dialog has no focusable element', () => {
		const { dialog, scroller, field, button } = createDialog();
		field.remove();
		button.remove();
		dialog.showModal();
		expect(dialog).toHaveFocus();
		const stopActing = actOutFocusOn({ element: scroller });

		setDialogInitialFocus({ element: dialog });

		stopActing();
		expect(dialog).toHaveFocus();
	});

	it('should keep focus on a scroll container that has a tabindex', () => {
		const { dialog, scroller } = createDialog();
		scroller.tabIndex = 0;
		dialog.showModal();
		expect(scroller).toHaveFocus();

		setDialogInitialFocus({ element: dialog });

		expect(scroller).toHaveFocus();
	});

	it('should keep focus on a control', () => {
		const { dialog, button } = createDialog();
		dialog.showModal();
		button.focus();

		setDialogInitialFocus({ element: dialog });

		expect(button).toHaveFocus();
	});

	it('should keep focus on an element with no tabindex that is not a scroll container', () => {
		const { dialog, scroller, button } = createDialog();
		scroller.style.overflowY = 'visible';
		dialog.showModal();
		button.focus();
		const stopActing = actOutFocusOn({ element: scroller });

		setDialogInitialFocus({ element: dialog });

		stopActing();
		expect(button).toHaveFocus();
	});

	it('should keep focus in the shadow root of a scroll container', () => {
		const { dialog, scroller } = createDialog();
		const shadowRoot = scroller.attachShadow({ mode: 'open' });
		const shadowButton = document.createElement('button');
		shadowRoot.append(shadowButton);
		dialog.showModal();
		shadowButton.focus();
		// The active element of the document is the host, which is a scroll container.
		expect(scroller).toHaveFocus();

		setDialogInitialFocus({ element: dialog });

		expect(scroller).toHaveFocus();
		expect(shadowRoot.activeElement).toBe(shadowButton);
	});

	it('should keep focus on the dialog itself', () => {
		const { dialog, button } = createDialog();
		dialog.showModal();
		button.focus();
		const stopActing = actOutFocusOn({ element: dialog });

		setDialogInitialFocus({ element: dialog });

		stopActing();
		expect(button).toHaveFocus();
	});
});
