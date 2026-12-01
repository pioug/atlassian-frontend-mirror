import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { EditorState, TextSelection, type Transaction } from '@atlaskit/editor-prosemirror/state';
import { EditorView } from '@atlaskit/editor-prosemirror/view';

import { applyInitialFocus } from '../../ReactEditorView/applyInitialFocus';

// "First paragraph" occupies 1-16; "Second paragraph" content starts at 18.
const IN_SECOND_PARAGRAPH = 21;

const createEditorView = () => {
	const doc = defaultSchema.node('doc', null, [
		defaultSchema.node('paragraph', null, [defaultSchema.text('First paragraph')]),
		defaultSchema.node('paragraph', null, [defaultSchema.text('Second paragraph')]),
	]);
	const mount = document.createElement('div');
	document.body.appendChild(mount);
	const view = new EditorView(mount, {
		state: EditorState.create({ doc, schema: defaultSchema }),
	});
	return view;
};

let resizeCallbacks: ResizeObserverCallback[] = [];

class ResizeObserverMock {
	constructor(callback: ResizeObserverCallback) {
		resizeCallbacks.push(callback);
	}

	observe() {}

	unobserve() {}

	disconnect() {
		resizeCallbacks = [];
	}
}

const triggerResize = () => {
	resizeCallbacks.forEach((callback) => callback([], {} as ResizeObserver));
};

/** Puts the caret's line at `top` in the viewport (jsdom has no layout). */
const placeCaretLineAt = (view: EditorView, top: () => number) =>
	jest
		.spyOn(view, 'coordsAtPos')
		.mockImplementation(() => ({ top: top(), bottom: top() + 20, left: 0, right: 0 }));

/** Records the transactions dispatched from now on. */
const recordDispatches = (view: EditorView) => {
	const dispatched: Transaction[] = [];
	const dispatch = view.dispatch.bind(view);
	jest.spyOn(view, 'dispatch').mockImplementation((tr) => {
		dispatched.push(tr);
		dispatch(tr);
	});
	return dispatched;
};

const moveSelectionWithoutUserInput = (view: EditorView, pos: number) => {
	view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, pos)));
	document.dispatchEvent(new Event('selectionchange'));
};

describe('applyInitialFocus', () => {
	let originalResizeObserver: typeof ResizeObserver;

	beforeEach(() => {
		jest.useFakeTimers();
		resizeCallbacks = [];
		originalResizeObserver = window.ResizeObserver;
		window.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
			callback(0);
			return 0;
		});
	});

	afterEach(() => {
		// Ends the hold, which removes its document listeners.
		jest.runOnlyPendingTimers();
		jest.useRealTimers();
		window.ResizeObserver = originalResizeObserver;
		jest.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('puts the caret at the requested position and focuses the editor', () => {
		const view = createEditorView();

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
		expect(view.hasFocus()).toBe(true);
		view.destroy();
	});

	it('does not scroll on open when the caret is already on screen', () => {
		const view = createEditorView();
		placeCaretLineAt(view, () => 300);
		const dispatched = recordDispatches(view);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(false);
		view.destroy();
	});

	it('scrolls an off-screen caret into view on open when focus starts outside the editor', () => {
		const readView = document.createElement('button');
		readView.textContent = 'Edit description';
		document.body.appendChild(readView);
		readView.focus();
		const view = createEditorView();
		placeCaretLineAt(view, () => window.innerHeight + 100);
		const scrollBy = jest.spyOn(window, 'scrollBy').mockImplementation(() => {});

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		// Before any ResizeObserver callback.
		expect(scrollBy).toHaveBeenCalled();
		expect(view.hasFocus()).toBe(true);
		view.destroy();
	});

	it('treats a caret inside its scroll container but below the viewport as off screen', () => {
		const view = createEditorView();
		const scrollContainer = view.dom.parentElement;
		if (!scrollContainer) {
			throw new Error('editor mounted without a parent');
		}
		scrollContainer.style.overflowY = 'auto';
		jest.spyOn(scrollContainer, 'getBoundingClientRect').mockReturnValue({
			top: 0,
			bottom: window.innerHeight * 3,
		} as DOMRect);
		let caretTop = 300;
		placeCaretLineAt(view, () => caretTop);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });
		const dispatched = recordDispatches(view);

		caretTop = window.innerHeight + 100;
		triggerResize();

		expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(true);
		view.destroy();
	});

	it('scrolls the caret back into view when content settling above pushes it off screen', () => {
		const view = createEditorView();
		let caretTop = 300;
		placeCaretLineAt(view, () => caretTop);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });
		const dispatched = recordDispatches(view);

		// A table above sizes itself after mount and pushes the caret below the viewport.
		caretTop = window.innerHeight + 100;
		triggerResize();

		expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(true);
		view.destroy();
	});

	it('does not scroll when the caret is still on screen after content settles', () => {
		const view = createEditorView();
		let caretTop = 300;
		placeCaretLineAt(view, () => caretTop);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });
		const dispatched = recordDispatches(view);

		caretTop = 420;
		triggerResize();

		expect(dispatched).toHaveLength(0);
		view.destroy();
	});

	it('stops keeping the caret on screen once the user interacts', () => {
		const view = createEditorView();
		let caretTop = 300;
		placeCaretLineAt(view, () => caretTop);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });
		const dispatched = recordDispatches(view);

		document.dispatchEvent(new Event('wheel'));
		caretTop = window.innerHeight + 100;
		triggerResize();

		expect(dispatched).toHaveLength(0);
		view.destroy();
	});

	it('puts the caret back when a node view rewrite moves it before the user interacts', () => {
		const view = createEditorView();
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		moveSelectionWithoutUserInput(view, 3);

		expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
		view.destroy();
	});

	it('keeps holding through a rewrite that leaves positions where they were', () => {
		const view = createEditorView();
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		view.dispatch(view.state.tr.setNodeMarkup(0, defaultSchema.nodes.heading, { level: 2 }));
		moveSelectionWithoutUserInput(view, 3);

		expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
		view.destroy();
	});

	it('lets go of the caret after an edit moves positions', () => {
		const view = createEditorView();
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		// An incoming edit before the caret: ProseMirror maps the caret along with the text.
		view.dispatch(view.state.tr.insertText('x', 3));
		document.dispatchEvent(new Event('selectionchange'));

		expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH + 1);
		view.destroy();
	});

	it.each<[string, (view: EditorView) => void]>([
		['a key press', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }))],
		['a pointer press', () => document.dispatchEvent(new Event('pointerdown'))],
		['a wheel scroll', () => document.dispatchEvent(new Event('wheel'))],
		['input', (view) => view.dom.dispatchEvent(new Event('beforeinput', { bubbles: true }))],
		[
			'focus leaving the editor',
			(view) => view.dom.dispatchEvent(new FocusEvent('focusout', { bubbles: true })),
		],
		['a short time', () => jest.advanceTimersByTime(2000)],
	])('lets go of the caret after %s', (_, interact) => {
		const view = createEditorView();
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		interact(view);
		moveSelectionWithoutUserInput(view, 3);

		expect(view.state.selection.head).toBe(3);
		view.destroy();
	});

	it('keeps holding when focus moves into the editor from elsewhere', () => {
		const view = createEditorView();
		const readViewButton = document.createElement('button');
		readViewButton.textContent = 'Edit description';
		document.body.appendChild(readViewButton);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		readViewButton.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
		moveSelectionWithoutUserInput(view, 3);

		expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
		view.destroy();
	});

	it('clamps a position beyond the document to its end', () => {
		const view = createEditorView();

		applyInitialFocus(view, { pos: 10_000 });

		expect(view.state.selection.head).toBe(view.state.doc.content.size - 1);
		view.destroy();
	});
});
