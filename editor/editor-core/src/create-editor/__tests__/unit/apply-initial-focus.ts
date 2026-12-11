import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import {
	EditorState,
	NodeSelection,
	TextSelection,
	type Transaction,
} from '@atlaskit/editor-prosemirror/state';
import { EditorView } from '@atlaskit/editor-prosemirror/view';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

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

/** Gives `element` more content than fits (jsdom reports no layout, so nothing overflows by default). */
const makeOverflow = (element: HTMLElement) => {
	Object.defineProperty(element, 'clientHeight', { configurable: true, value: window.innerHeight });
	Object.defineProperty(element, 'scrollHeight', {
		configurable: true,
		value: window.innerHeight * 5,
	});
};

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

	describe('onResult', () => {
		it('reports that it applied the caret', () => {
			const view = createEditorView();
			const onResult = jest.fn();

			applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, onResult });

			expect(onResult.mock.calls).toEqual([['applied']]);
			view.destroy();
		});

		it('reports a text mismatch', () => {
			const view = createEditorView();
			const onResult = jest.fn();

			applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, expectedText: 'First para', onResult });

			expect(onResult.mock.calls).toEqual([['textMismatch']]);
			view.destroy();
		});

		it('reports that focus was refused', () => {
			const view = createEditorView();
			const onResult = jest.fn();

			applyInitialFocus(
				view,
				{ pos: IN_SECOND_PARAGRAPH, onResult },
				{ autoFocusGuard: () => false },
			);

			expect(onResult.mock.calls).toEqual([['focusRefused']]);
			view.destroy();
		});

		it('reports nothing for the alignment of an editor mounted disabled', () => {
			const view = createEditorView();
			const onResult = jest.fn();

			applyInitialFocus(
				view,
				{ pos: IN_SECOND_PARAGRAPH, expectedText: 'First para', onResult },
				{ placeCaret: false },
			);

			expect(onResult).not.toHaveBeenCalled();
			view.destroy();
		});
	});

	describe('with expectedText', () => {
		it('puts the caret at the requested position when the document has the expected text there', () => {
			const view = createEditorView();

			expect(applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, expectedText: 'ond para' })).toBe(
				true,
			);

			expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
			expect(view.hasFocus()).toBe(true);
			view.destroy();
		});

		it('applies nothing when the document has other text at the requested position', () => {
			const view = createEditorView();
			const selectionBefore = view.state.selection.head;

			expect(
				applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, expectedText: 'First para' }),
			).toBe(false);

			expect(view.state.selection.head).toBe(selectionBefore);
			expect(view.hasFocus()).toBe(false);
			view.destroy();
		});

		it('checks it without platform_editor_view_to_edit_keep_position too (only that experiment sets it)', () => {
			mockExpDisabled('platform_editor_view_to_edit_keep_position');
			const view = createEditorView();

			expect(
				applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, expectedText: 'First para' }),
			).toBe(false);
			view.destroy();
		});
	});

	describe('with localId', () => {
		// "First paragraph" occupies 1-16, the rule 17-18; "Second paragraph" content starts at 19.
		const SECOND_PARAGRAPH_START = 19;
		const createViewWithLocalIds = () => {
			const doc = defaultSchema.node('doc', null, [
				defaultSchema.node('paragraph', { localId: 'first' }, [
					defaultSchema.text('First paragraph'),
				]),
				defaultSchema.node('rule', { localId: 'divider' }),
				defaultSchema.node('paragraph', { localId: 'second' }, [
					defaultSchema.text('Second '),
					defaultSchema.text('paragraph', [defaultSchema.marks.strong.create()]),
				]),
			]);
			const mount = document.createElement('div');
			document.body.appendChild(mount);
			const view = new EditorView(mount, {
				state: EditorState.create({ doc, schema: defaultSchema }),
			});
			return { view, mount };
		};

		it('puts the caret at the start of the node with the local id', () => {
			const { view } = createViewWithLocalIds();
			const onResult = jest.fn();

			applyInitialFocus(view, { localId: 'second', onResult });

			expect(view.state.selection.head).toBe(SECOND_PARAGRAPH_START);
			expect(view.hasFocus()).toBe(true);
			expect(onResult.mock.calls).toEqual([['applied']]);
			view.destroy();
		});

		it('puts the caret at the expected text inside the node, whichever text node holds it', () => {
			const { view } = createViewWithLocalIds();

			applyInitialFocus(view, { localId: 'second', expectedText: 'paragraph' });

			expect(view.state.selection.head).toBe(SECOND_PARAGRAPH_START + 'Second '.length);
			view.destroy();
		});

		it('falls back to the start of the node when the expected text is not in it', () => {
			const { view } = createViewWithLocalIds();
			const onResult = jest.fn();

			applyInitialFocus(view, {
				localId: 'second',
				expectedText: 'text that was edited away',
				onResult,
			});

			expect(view.state.selection.head).toBe(SECOND_PARAGRAPH_START);
			expect(onResult.mock.calls).toEqual([['applied']]);
			view.destroy();
		});

		it('puts the caret at the occurrence of the expected text nearest to its text offset', () => {
			const doc = defaultSchema.node('doc', null, [
				defaultSchema.node('codeBlock', { localId: 'code' }, [
					defaultSchema.text('return a;\nreturn b;\nreturn c;'),
				]),
			]);
			const mount = document.createElement('div');
			document.body.appendChild(mount);
			const view = new EditorView(mount, {
				state: EditorState.create({ doc, schema: defaultSchema }),
			});

			applyInitialFocus(view, { localId: 'code', expectedText: 'return', textOffset: 21 });

			expect(view.state.selection.head).toBe(1 + 'return a;\nreturn b;\n'.length);
			view.destroy();
		});

		it('finds the expected text across text nodes split by marks', () => {
			const { view } = createViewWithLocalIds();

			applyInitialFocus(view, { localId: 'second', expectedText: 'nd paragraph' });

			expect(view.state.selection.head).toBe(SECOND_PARAGRAPH_START + 'Seco'.length);
			view.destroy();
		});

		it('applies nothing and reports it when more than one node has the local id', () => {
			const doc = defaultSchema.node('doc', null, [
				defaultSchema.node('paragraph', { localId: 'twice' }, [defaultSchema.text('First')]),
				defaultSchema.node('paragraph', { localId: 'twice' }, [defaultSchema.text('Second')]),
			]);
			const mount = document.createElement('div');
			document.body.appendChild(mount);
			const view = new EditorView(mount, {
				state: EditorState.create({ doc, schema: defaultSchema }),
			});
			const onResult = jest.fn();

			expect(applyInitialFocus(view, { localId: 'twice', onResult })).toBe(false);

			expect(onResult.mock.calls).toEqual([['nodeNotFound']]);
			view.destroy();
		});

		it('puts a text caret after a leaf node followed by another leaf node', () => {
			const doc = defaultSchema.node('doc', null, [
				defaultSchema.node('paragraph', null, [defaultSchema.text('Before')]),
				defaultSchema.node('rule', { localId: 'first-rule' }),
				defaultSchema.node('rule', { localId: 'second-rule' }),
				defaultSchema.node('paragraph', null, [defaultSchema.text('After')]),
			]);
			const mount = document.createElement('div');
			document.body.appendChild(mount);
			const view = new EditorView(mount, {
				state: EditorState.create({ doc, schema: defaultSchema }),
			});

			applyInitialFocus(view, { localId: 'first-rule' });

			expect(view.state.selection).toBeInstanceOf(TextSelection);
			expect(view.state.selection).not.toBeInstanceOf(NodeSelection);
			expect(view.state.selection.head).toBe('Before'.length + 2 + 1 + 1 + 1);
			view.destroy();
		});

		it('leaves a tall leaf node aligned by its top instead of scrolling the caret after it into view', () => {
			const { view, mount } = createViewWithLocalIds();
			makeOverflow(mount);
			mount.style.overflowY = 'auto';
			jest.spyOn(view, 'coordsAtPos').mockImplementation(() => ({
				top: window.innerHeight + 100,
				bottom: window.innerHeight + 120,
				left: 0,
				right: 0,
			}));
			const dispatched = recordDispatches(view);

			applyInitialFocus(view, { localId: 'divider', viewportTop: 100 });
			triggerResize();

			expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(false);
			view.destroy();
		});

		it('puts the caret next to a leaf node with the local id and aligns the node itself', () => {
			const { view, mount } = createViewWithLocalIds();
			makeOverflow(mount);
			mount.style.overflowY = 'auto';
			const coordsAtPos = jest
				.spyOn(view, 'coordsAtPos')
				.mockImplementation(() => ({ top: 300, bottom: 320, left: 0, right: 0 }));

			applyInitialFocus(view, { localId: 'divider', viewportTop: 100 });

			expect(view.state.selection.head).toBe(SECOND_PARAGRAPH_START);
			expect(coordsAtPos.mock.calls.map(([pos]) => pos)).toContain(17);
			view.destroy();
		});

		it('applies nothing and reports it when no node has the local id', () => {
			const { view } = createViewWithLocalIds();
			const onResult = jest.fn();

			const applied = applyInitialFocus(view, { localId: 'gone', onResult });

			expect(applied).toBe(false);
			expect(view.state.selection.head).toBe(1);
			expect(view.hasFocus()).toBe(false);
			expect(onResult.mock.calls).toEqual([['nodeNotFound']]);
			view.destroy();
		});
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
		makeOverflow(scrollContainer);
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

	describe('aligns the caret line, not the requested position, when they differ', () => {
		const mountInScrollContainer = (view: EditorView) => {
			const mount = view.dom.parentElement;
			if (!mount) {
				throw new Error('editor mounted without a parent');
			}
			makeOverflow(mount);
			mount.style.overflowY = 'auto';
			mount.scrollTo = jest.fn();
			return jest
				.spyOn(view, 'coordsAtPos')
				.mockImplementation(() => ({ top: 300, bottom: 320, left: 0, right: 0 }));
		};

		it.each([
			['with platform_editor_view_to_edit_keep_position', mockExpEnabled],
			['without platform_editor_view_to_edit_keep_position', mockExpDisabled],
		])('%s: a position before the first paragraph aligns the caret inside it', (_, mockExp) => {
			mockExp('platform_editor_view_to_edit_keep_position');
			const view = createEditorView();
			const coordsAtPos = mountInScrollContainer(view);

			applyInitialFocus(view, { pos: 0, viewportTop: 100 });

			expect(view.state.selection.head).toBe(1);
			const measuredPositions = coordsAtPos.mock.calls.map(([pos]) => pos);
			expect(measuredPositions).toContain(1);
			expect(measuredPositions).not.toContain(0);
			view.destroy();
		});

		it('tolerates a negative position', () => {
			mockExpDisabled('platform_editor_view_to_edit_keep_position');
			const view = createEditorView();
			mountInScrollContainer(view);

			expect(() => applyInitialFocus(view, { pos: -5, viewportTop: 100 })).not.toThrow();

			expect(view.state.selection.head).toBe(1);
			view.destroy();
		});
	});
});

describe('applyInitialFocus with viewportTop', () => {
	const CLICKED_LINE_TOP = 120;
	let caretTop: number;
	let maxScrollTop: number;
	let originalResizeObserver: typeof ResizeObserver;

	let scrollTopWrites: number[];
	let scrollToCalls: ScrollToOptions[];

	/** jsdom has no scrolling: `scrollTop` writes and `scrollTo` calls are recorded and applied directly. */
	const createScrollContainer = (initialScrollTop: number) => {
		const container = document.createElement('div');
		container.style.overflowY = 'auto';
		let scrollTop = initialScrollTop;
		const scrollTo = (value: number) => {
			const clamped = Math.min(value, maxScrollTop);
			// Scrolling the container moves its content up by the same amount.
			caretTop -= clamped - scrollTop;
			scrollTop = clamped;
		};
		Object.defineProperty(container, 'scrollTop', {
			configurable: true,
			get: () => scrollTop,
			set: (value: number) => {
				scrollTopWrites.push(value);
				scrollTo(value);
			},
		});
		container.scrollTo = ((options: ScrollToOptions) => {
			scrollToCalls.push(options);
			scrollTo(options.top ?? scrollTop);
		}) as typeof container.scrollTo;
		makeOverflow(container);
		jest
			.spyOn(container, 'getBoundingClientRect')
			.mockReturnValue({ top: 0, bottom: window.innerHeight } as DOMRect);
		document.body.appendChild(container);
		return container;
	};

	const createEditorViewIn = (parent: HTMLElement) => {
		const view = createEditorView();
		const mount = view.dom.parentElement;
		if (!mount) {
			throw new Error('The editor view has no mount element');
		}
		parent.appendChild(mount);
		placeCaretLineAt(view, () => caretTop);
		return view;
	};

	beforeEach(() => {
		jest.useFakeTimers();
		caretTop = 300;
		maxScrollTop = Infinity;
		scrollTopWrites = [];
		scrollToCalls = [];
		resizeCallbacks = [];
		originalResizeObserver = window.ResizeObserver;
		window.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
			callback(0);
			return 0;
		});
	});

	afterEach(() => {
		jest.runOnlyPendingTimers();
		jest.useRealTimers();
		window.ResizeObserver = originalResizeObserver;
		jest.restoreAllMocks();
		document.body.innerHTML = '';
	});

	it('scrolls the caret line to the requested viewport top', () => {
		const container = createScrollContainer(1000);
		const view = createEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(view.hasFocus()).toBe(true);
		expect(container.scrollTop).toBe(1000 + 300 - CLICKED_LINE_TOP);
		view.destroy();
	});

	it('jumps the line into place without animating when the container scrolls smoothly', () => {
		mockExpEnabled('platform_editor_view_to_edit_keep_position');
		const container = createScrollContainer(1000);
		container.style.scrollBehavior = 'smooth';
		const view = createEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		caretTop = CLICKED_LINE_TOP + 50;
		triggerResize();

		expect(scrollTopWrites).toEqual([]);
		expect(scrollToCalls).toEqual([
			{ top: 1000 + 300 - CLICKED_LINE_TOP, behavior: 'instant' },
			{ top: 1000 + 300 - CLICKED_LINE_TOP + 50, behavior: 'instant' },
		]);
		view.destroy();
	});

	it('aligns the line to the top of its scroll container when the requested top is above it', () => {
		mockExpEnabled('platform_editor_view_to_edit_keep_position');
		const container = createScrollContainer(1000);
		const CONTAINER_TOP = 160;
		jest
			.spyOn(container, 'getBoundingClientRect')
			.mockReturnValue({ top: CONTAINER_TOP, bottom: 800 } as DOMRect);
		const view = createEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(container.scrollTop).toBe(1000 + 300 - CONTAINER_TOP);
		view.destroy();
	});

	describe('without platform_editor_view_to_edit_keep_position', () => {
		it('writes scrollTop even when the container scrolls smoothly', () => {
			mockExpDisabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			container.style.scrollBehavior = 'smooth';
			const view = createEditorViewIn(container);

			applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

			expect(scrollToCalls).toEqual([]);
			expect(scrollTopWrites).toEqual([1000 + 300 - CLICKED_LINE_TOP]);
			view.destroy();
		});

		it('aligns the line to the requested top first even when it is above the scroll container', () => {
			mockExpDisabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			jest
				.spyOn(container, 'getBoundingClientRect')
				.mockReturnValue({ top: 160, bottom: 800 } as DOMRect);
			const view = createEditorViewIn(container);

			applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

			expect(scrollTopWrites[0]).toBe(1000 + 300 - CLICKED_LINE_TOP);
			view.destroy();
		});
	});

	it('aligns the line instead of only scrolling the caret into view', () => {
		const container = createScrollContainer(1000);
		const view = createEditorViewIn(container);
		const dispatched = recordDispatches(view);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(false);
		view.destroy();
	});

	it('keeps the line in place when content above it resizes before the user interacts', () => {
		const container = createScrollContainer(1000);
		const view = createEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		const scrolled = container.scrollTop;

		// A node view above grows by 50px, pushing the caret line down.
		caretTop = CLICKED_LINE_TOP + 50;
		triggerResize();

		expect(container.scrollTop).toBe(scrolled + 50);
		view.destroy();
	});

	it.each<[string, (view: EditorView) => void]>([
		['a key press', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }))],
		['a wheel scroll', () => document.dispatchEvent(new Event('wheel'))],
		['input', (view) => view.dom.dispatchEvent(new Event('beforeinput', { bubbles: true }))],
		['a short time', () => jest.advanceTimersByTime(2000)],
	])('lets go of the line after %s', (_, interact) => {
		const container = createScrollContainer(1000);
		const view = createEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		const scrolled = container.scrollTop;

		interact(view);
		caretTop = CLICKED_LINE_TOP + 50;
		triggerResize();

		expect(container.scrollTop).toBe(scrolled);
		view.destroy();
	});

	it('scrolls the caret into view when the container cannot scroll far enough to align the line', () => {
		const container = createScrollContainer(1000);
		maxScrollTop = 1000;
		caretTop = window.innerHeight + 100;
		const view = createEditorViewIn(container);
		const dispatched = recordDispatches(view);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(true);
		view.destroy();
	});

	it('stops aligning the line after an edit moves positions', () => {
		const container = createScrollContainer(1000);
		const view = createEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		const scrolled = container.scrollTop;

		// An incoming edit before the caret, then content above resizes.
		view.dispatch(view.state.tr.insertText('x', 3));
		caretTop = CLICKED_LINE_TOP + 50;
		triggerResize();

		expect(container.scrollTop).toBe(scrolled);
		view.destroy();
	});

	it('measures the line from the caret range box when the range has no client rects', () => {
		const container = createScrollContainer(1000);
		const view = createEditorViewIn(container);
		const rangeLineTop = 200;
		jest.spyOn(document, 'createRange').mockImplementation(() => {
			const range = new Range();
			Object.assign(range, {
				getClientRects: () => [],
				getBoundingClientRect: () => ({ top: rangeLineTop, height: 20 }),
			});
			return range;
		});

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(container.scrollTop).toBe(1000 + rangeLineTop - CLICKED_LINE_TOP);
		view.destroy();
	});

	it('scrolls the real scroll container past an overflow:auto wrapper with nothing to scroll', () => {
		const container = createScrollContainer(1000);
		const wrapper = document.createElement('div');
		wrapper.style.overflowY = 'auto';
		container.appendChild(wrapper);
		const view = createEditorViewIn(wrapper);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(container.scrollTop).toBe(1000 + 300 - CLICKED_LINE_TOP);
		view.destroy();
	});

	describe('with placeCaret: false', () => {
		it('scrolls the line into place without moving the selection or focusing', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			const view = createEditorViewIn(container);
			const selectionBefore = view.state.selection.head;

			applyInitialFocus(
				view,
				{ pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP },
				{ placeCaret: false },
			);

			expect(container.scrollTop).toBe(1000 + 300 - CLICKED_LINE_TOP);
			expect(view.state.selection.head).toBe(selectionBefore);
			expect(view.hasFocus()).toBe(false);
			view.destroy();
		});

		it('does not pull the line back on enable when the reader scrolled after the mount alignment', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			const view = createEditorViewIn(container);
			const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
			const mountAlignment = {};
			applyInitialFocus(view, initialFocus, { placeCaret: false, mountAlignment });
			document.dispatchEvent(new Event('wheel'));
			container.scrollTop += 50;
			scrollTopWrites = [];
			scrollToCalls = [];

			applyInitialFocus(view, initialFocus, { mountAlignment });

			expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
			expect(view.hasFocus()).toBe(true);
			expect(scrollToCalls).toEqual([]);
			expect(scrollTopWrites).toEqual([]);
			view.destroy();
		});

		it.each<[string, () => void]>([
			['a touch', () => document.dispatchEvent(new Event('touchmove'))],
			[
				'a key press',
				() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' })),
			],
		])(
			"keeps the reader's scroll on enable after %s while the editor was disabled",
			(_, interact) => {
				mockExpEnabled('platform_editor_view_to_edit_keep_position');
				const container = createScrollContainer(1000);
				const view = createEditorViewIn(container);
				const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
				const mountAlignment = {};
				applyInitialFocus(view, initialFocus, { placeCaret: false, mountAlignment });
				interact();
				container.scrollTop += 50;
				scrollToCalls = [];

				applyInitialFocus(view, initialFocus, { mountAlignment });

				expect(scrollToCalls).toEqual([]);
				view.destroy();
			},
		);

		it('aligns the line again on enable when the container moved without the reader (scroll anchoring)', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			const view = createEditorViewIn(container);
			const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
			const mountAlignment = {};
			applyInitialFocus(view, initialFocus, { placeCaret: false, mountAlignment });
			container.scrollTop += 1;

			applyInitialFocus(view, initialFocus, { mountAlignment });

			expect(caretTop).toBe(CLICKED_LINE_TOP);
			view.destroy();
		});

		it('ignores reader input before the mount alignment and after enable', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			const view = createEditorViewIn(container);
			const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
			const mountAlignment = {};
			document.dispatchEvent(new Event('wheel'));
			applyInitialFocus(view, initialFocus, { placeCaret: false, mountAlignment });

			applyInitialFocus(view, initialFocus, { mountAlignment });

			expect(caretTop).toBe(CLICKED_LINE_TOP);
			view.destroy();
		});

		it('does not scroll the old line back into view on enable when the reader scrolled it off screen', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			const view = createEditorViewIn(container);
			const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
			const mountAlignment = {};
			applyInitialFocus(view, initialFocus, { placeCaret: false, mountAlignment });
			document.dispatchEvent(new Event('wheel'));
			container.scrollTop += 2000;
			scrollTopWrites = [];
			scrollToCalls = [];
			const dispatched = recordDispatches(view);

			applyInitialFocus(view, initialFocus, { mountAlignment });
			triggerResize();

			expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
			expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(false);
			expect(scrollToCalls).toEqual([]);
			expect(scrollTopWrites).toEqual([]);
			view.destroy();
		});

		it('aligns the line again on enable when the reader did not scroll after the mount alignment', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			const view = createEditorViewIn(container);
			const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
			const mountAlignment = {};
			applyInitialFocus(view, initialFocus, { placeCaret: false, mountAlignment });
			// Content above the line grew while the editor was disabled.
			caretTop += 40;

			applyInitialFocus(view, initialFocus, { mountAlignment });

			expect(caretTop).toBe(CLICKED_LINE_TOP);
			view.destroy();
		});

		it('aligns the line for a later editor in the same container when an earlier one was never enabled', () => {
			mockExpEnabled('platform_editor_view_to_edit_keep_position');
			const container = createScrollContainer(1000);
			const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
			const neverEnabled = createEditorViewIn(container);
			applyInitialFocus(neverEnabled, initialFocus, { placeCaret: false, mountAlignment: {} });
			neverEnabled.dom.parentElement?.remove();
			neverEnabled.destroy();
			container.scrollTop = 1500;
			caretTop = 300;
			const view = createEditorViewIn(container);

			applyInitialFocus(view, initialFocus, { mountAlignment: {} });

			expect(caretTop).toBe(CLICKED_LINE_TOP);
			view.destroy();
		});

		it('does not scroll without a viewport top', () => {
			const container = createScrollContainer(1000);
			const view = createEditorViewIn(container);

			applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH }, { placeCaret: false });

			expect(container.scrollTop).toBe(1000);
			view.destroy();
		});
	});

	it('does not scroll an ancestor that is not a scroll container', () => {
		const notScrollable = createScrollContainer(1000);
		notScrollable.style.overflowY = 'visible';
		const view = createEditorViewIn(notScrollable);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(notScrollable.scrollTop).toBe(1000);
		view.destroy();
	});
});
