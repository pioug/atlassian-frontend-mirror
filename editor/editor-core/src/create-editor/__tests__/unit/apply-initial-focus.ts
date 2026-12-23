import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { programmaticSelectionMetaKey } from '@atlaskit/editor-common/ufo/programmatic-selection-meta-key';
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
import { isProgrammaticScroll } from '../../ReactEditorView/programmaticScroll';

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

/**
 * Holds animation frames instead of running them at once (the file's default), so a programmatic scroll mark lasts
 * through the test. Returns a function that runs the held frames, which clears the mark again.
 */
const holdFrames = () => {
	const frames: FrameRequestCallback[] = [];
	jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
		frames.push(callback);
		return frames.length;
	});
	return () => {
		frames.splice(0).forEach((callback) => callback(0));
	};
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

	it('marks the selections it dispatches as programmatic, so UFO hooks do not read them as user input', () => {
		const view = createEditorView();
		const dispatched = recordDispatches(view);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });
		// The hold puts the caret back after a selection change that was not the user's.
		moveSelectionWithoutUserInput(view, 3);

		const selections = dispatched.filter((tr) => tr.selectionSet);
		expect(selections.length).toBeGreaterThanOrEqual(2);
		const unmarked = selections.filter((tr) => tr.getMeta(programmaticSelectionMetaKey) !== true);
		// Only the selection change this test made itself.
		expect(unmarked.map((tr) => tr.selection.head)).toEqual([3]);
		expect(view.state.selection.head).toBe(IN_SECOND_PARAGRAPH);
		view.destroy();
	});

	it('marks scrolling the caret into view as programmatic', () => {
		const readView = document.createElement('button');
		readView.textContent = 'Edit description';
		document.body.appendChild(readView);
		readView.focus();
		const view = createEditorView();
		placeCaretLineAt(view, () => window.innerHeight + 100);
		const runFrame = holdFrames();
		const markedWrites: boolean[] = [];
		jest.spyOn(window, 'scrollBy').mockImplementation(() => {
			markedWrites.push(isProgrammaticScroll());
		});

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });

		expect(markedWrites).toEqual([true]);
		runFrame();
		expect(isProgrammaticScroll()).toBe(false);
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

	/** Mounts the editor in a scroll container three viewports tall whose `scrollTo` is recorded. */
	const createViewInScrollContainer = () => {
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
		scrollContainer.scrollTo = jest.fn();
		return { view, scrollContainer };
	};

	it('treats a caret inside its scroll container but below the viewport as off screen, and scrolls the container to it in one instant write', () => {
		mockExpEnabled('platform_editor_view_to_edit_keep_position');
		const { view, scrollContainer } = createViewInScrollContainer();
		// ProseMirror's own scrollIntoView writes scrollTop, which a smooth container animates over several frames.
		scrollContainer.style.scrollBehavior = 'smooth';
		let caretTop = 300;
		placeCaretLineAt(view, () => caretTop);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });
		const dispatched = recordDispatches(view);

		caretTop = window.innerHeight + 100;
		triggerResize();

		expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(false);
		// The caret's bottom (top + 20) sits 120px below the viewport.
		expect(scrollContainer.scrollTo).toHaveBeenCalledWith({ top: 120, behavior: 'instant' });
		view.destroy();
	});

	it('scrolls the caret into view through ProseMirror without platform_editor_view_to_edit_keep_position', () => {
		mockExpDisabled('platform_editor_view_to_edit_keep_position');
		const { view, scrollContainer } = createViewInScrollContainer();
		let caretTop = 300;
		placeCaretLineAt(view, () => caretTop);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH });
		const dispatched = recordDispatches(view);

		caretTop = window.innerHeight + 100;
		triggerResize();

		expect(dispatched.some((tr) => tr.scrolledIntoView)).toBe(true);
		expect(scrollContainer.scrollTo).not.toHaveBeenCalled();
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
	const TOOLBAR_HEIGHT = 48;
	const TOOLBAR_GAP = 24;
	let caretTop: number;
	/** Current toolbar height: it can grow after the editor mounts, as its items render. */
	let toolbarHeight: number;
	/** Viewport top of the editor frame; scrolls with the content. */
	let frameTop: number;
	/** Whether the frame's toolbar is stuck to the top of the scroll container instead of scrolling with the frame. */
	let toolbarStuckAt: number | null;
	/** Whether the frame has been laid out yet; on mount it can still read as an empty rectangle at 0. */
	let frameHasLayout: boolean;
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
			const clamped = Math.max(0, Math.min(value, maxScrollTop));
			// Scrolling the container moves its content up by the same amount.
			caretTop -= clamped - scrollTop;
			frameTop -= clamped - scrollTop;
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

	/** Mounts the editor inside an `.akEditor` frame whose main toolbar sits at the frame's top, or sticks. */
	const createFramedEditorViewIn = (parent: HTMLElement) => {
		const frame = document.createElement('div');
		frame.className = 'akEditor';
		const toolbar = document.createElement('div');
		toolbar.dataset.testid = 'ak-editor-main-toolbar';
		frame.appendChild(toolbar);
		parent.appendChild(frame);
		jest
			.spyOn(frame, 'getBoundingClientRect')
			.mockImplementation(() =>
				frameHasLayout
					? ({ top: frameTop, bottom: frameTop + 2000, height: 2000 } as DOMRect)
					: ({ top: 0, bottom: 0, height: 0 } as DOMRect),
			);
		jest.spyOn(toolbar, 'getBoundingClientRect').mockImplementation(() => {
			// Sticky at the scroll container's top (0), or pinned at an explicit offset; at the frame's top otherwise.
			const top = toolbarStuckAt ?? Math.max(frameTop, 0);
			return { top, bottom: top + toolbarHeight, height: toolbarHeight } as DOMRect;
		});
		const view = createEditorViewIn(frame);
		// The content starts right under the toolbar's place in the frame.
		jest
			.spyOn(view.dom, 'getBoundingClientRect')
			.mockImplementation(() => ({ top: frameTop + toolbarHeight }) as DOMRect);
		return view;
	};

	let now: number;
	let nextFrameId: number;
	let frames: Map<number, FrameRequestCallback>;
	/** Replaces the immediate requestAnimationFrame mock with frames that run when `advanceFrames` is called. */
	const useManualFrames = () => {
		now = 0;
		nextFrameId = 1;
		frames = new Map();
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
			const id = nextFrameId++;
			frames.set(id, callback);
			return id;
		});
		jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
			frames.delete(id);
		});
		jest.spyOn(performance, 'now').mockImplementation(() => now);
	};
	/** Runs any eased frames when manual frames are in use; a no-op under the immediate rAF mock. */
	const advanceFramesIfAny = () => {
		if (frames && frames.size) {
			advanceFrames(400);
		}
	};
	const advanceFrames = (ms: number) => {
		for (let elapsed = 0; elapsed < ms; elapsed += 16) {
			now += 16;
			const pending = [...frames.values()];
			frames = new Map();
			pending.forEach((callback) => callback(now));
		}
	};

	beforeEach(() => {
		jest.useFakeTimers();
		caretTop = 300;
		frameTop = -1000;
		toolbarStuckAt = null;
		toolbarHeight = TOOLBAR_HEIGHT;
		frameHasLayout = true;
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

	it('marks its scroll writes as programmatic, so the scroll events they fire are not read as user input', () => {
		mockExpEnabled('platform_editor_view_to_edit_keep_position');
		const container = createScrollContainer(1000);
		const runFrame = holdFrames();
		const markedWrites: boolean[] = [];
		const scrollTo = container.scrollTo;
		container.scrollTo = ((options: ScrollToOptions) => {
			markedWrites.push(isProgrammaticScroll());
			scrollTo(options);
		}) as typeof container.scrollTo;
		const view = createEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		caretTop = CLICKED_LINE_TOP + 50;
		triggerResize();

		expect(markedWrites).toEqual([true, true]);
		runFrame();
		expect(isProgrammaticScroll()).toBe(false);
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

	it('eases the caret line out from under a toolbar stuck to the top of the scroll container', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);

		// The clicked line was under where the toolbar now sticks: it is held there first, then eased below it.
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		expect(caretTop).toBe(CLICKED_LINE_TOP);
		advanceFrames(140);
		expect(caretTop).toBeGreaterThan(CLICKED_LINE_TOP);
		expect(caretTop).toBeLessThan(toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP);
		advanceFrames(300);

		expect(caretTop).toBeCloseTo(toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP, 5);
		view.destroy();
	});

	it('stops the easing and the hold when the user scrolls, and a new editor starts afresh', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(100);
		const midway = caretTop;

		document.dispatchEvent(new Event('wheel'));
		advanceFrames(300);
		expect(caretTop).toBe(midway);
		caretTop += 30;
		triggerResize();
		expect(caretTop).toBe(midway + 30);
		view.destroy();

		// A second editor in the same scroll container holds its line instantly: nothing is left of the first.
		caretTop = 300;
		const next = createFramedEditorViewIn(container);
		applyInitialFocus(next, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(caretTop).toBe(CLICKED_LINE_TOP);
		next.destroy();
	});

	it('does not scroll the top of the editor off screen to keep the line in place', () => {
		const container = createScrollContainer(1000);
		// The editor starts 40px below the top of the scroll container, toolbar first.
		frameTop = 40;
		const view = createFramedEditorViewIn(container);

		// Keeping the line would need a 48px scroll (the toolbar's height); only 40px is possible before the
		// editor's top, and the toolbar, leave the screen.
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: 252 });

		expect(container.scrollTop).toBe(1040);
		expect(frameTop).toBe(0);
		expect(caretTop).toBe(260);
		view.destroy();
	});

	it('keeps the line where the user clicked when the toolbar is not in the way', () => {
		const container = createScrollContainer(1000);
		const view = createFramedEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });

		expect(container.scrollTop).toBe(1000 + 300 - CLICKED_LINE_TOP);
		view.destroy();
	});

	it('keeps the line below the stuck toolbar when content above it resizes', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(300);

		// A node view above shrinks by 50px, pulling the caret line up under the toolbar.
		caretTop -= 50;
		triggerResize();
		advanceFrames(300);

		expect(caretTop).toBe(toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP);
		view.destroy();
	});

	it('re-aligns a line that moved while it was still easing, without jumping', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(100);
		const midway = caretTop;

		// Content above grows by 30px while the easing runs: the line is put straight back, and the easing goes on.
		caretTop += 30;
		triggerResize();
		expect(caretTop).toBe(midway);
		advanceFrames(300);

		expect(caretTop).toBeCloseTo(toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP, 5);
		view.destroy();
	});

	it('clears the toolbar at its final height when it grows after the editor mounts', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		toolbarHeight = 16;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(50);

		// The toolbar's items render: it grows to its full height, and the browser anchors the scroll to keep
		// the content in place while the editor's frame grows above it.
		toolbarHeight = TOOLBAR_HEIGHT;
		container.scrollTop += TOOLBAR_HEIGHT - 16;
		caretTop += TOOLBAR_HEIGHT - 16;
		triggerResize();
		advanceFrames(400);

		expect(caretTop).toBeCloseTo(toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP, 5);
		view.destroy();
	});

	it('never moves the line away from the goal while easing towards it', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		const goal = toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP;

		let previous = caretTop;
		for (let frame = 0; frame < 25; frame++) {
			advanceFrames(16);
			expect(caretTop).toBeGreaterThanOrEqual(previous);
			expect(caretTop).toBeLessThanOrEqual(goal);
			previous = caretTop;
		}
		view.destroy();
	});

	it('brings the editor top back on screen when the browser anchors the scroll as the toolbar grows', () => {
		const container = createScrollContainer(1000);
		frameTop = 40;
		toolbarHeight = 16;
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: 252 });
		expect(frameTop).toBe(0);

		// The toolbar grows by 32px and sticks; the browser keeps the content in place by scrolling that far,
		// taking the editor's top off screen.
		toolbarHeight = TOOLBAR_HEIGHT;
		toolbarStuckAt = 0;
		container.scrollTop += 32;
		expect(frameTop).toBe(-32);
		triggerResize();
		advanceFramesIfAny();

		// Back on screen, with no clearance applied for a toolbar that is no longer stuck.
		expect(frameTop).toBe(0);
		expect(container.scrollTop).toBe(1040);
		view.destroy();
	});

	it('holds the cleared position through a re-alignment where the toolbar cannot be measured', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(400);
		const cleared = toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP;
		expect(caretTop).toBe(cleared);

		// The toolbar re-renders as it grows: for a moment the frame has no toolbar element.
		const toolbar = container.querySelector('[data-testid="ak-editor-main-toolbar"]');
		toolbar?.remove();
		triggerResize();
		advanceFrames(400);

		expect(caretTop).toBe(cleared);
		view.destroy();
	});

	it('puts a moved line straight back at its cleared position, without easing from the clicked top', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(400);
		const cleared = toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP;

		// Content above grows by 30px after the line has settled below the toolbar.
		caretTop += 30;
		triggerResize();

		expect(caretTop).toBe(cleared);
		view.destroy();
	});

	it('keeps the line when the frame has no layout yet on mount and turns out to be scrolled past', () => {
		const container = createScrollContainer(1000);
		frameHasLayout = false;
		frameTop = -300;
		const view = createFramedEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		expect(caretTop).toBe(CLICKED_LINE_TOP);

		// The frame lays out well above the visible top: no cap, the line stays where it was clicked.
		frameHasLayout = true;
		caretTop += 20;
		triggerResize();

		expect(caretTop).toBe(CLICKED_LINE_TOP);
		view.destroy();
	});

	it('starts keeping the editor top on screen once the frame lays out with its top on screen', () => {
		const container = createScrollContainer(1000);
		frameHasLayout = false;
		frameTop = 40;
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: 252 });
		// Without a laid-out frame the line is simply kept.
		expect(caretTop).toBe(252);
		expect(frameTop).toBe(-8);

		frameHasLayout = true;
		triggerResize();

		// The frame's top is pulled back on screen; the line shifts down by that much.
		expect(frameTop).toBe(0);
		expect(caretTop).toBe(260);
		view.destroy();
	});

	it('keeps a line the user had scrolled to even when swapping in the editor reset the scroll to the top', () => {
		// The read view was scrolled far down; replacing it collapsed the container and the browser reset the
		// scroll, so the editor mounts with its frame at the top and the clicked line far below where it was.
		const container = createScrollContainer(0);
		frameTop = 1;
		caretTop = 704;
		const view = createFramedEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: 292 });

		expect(caretTop).toBe(292);
		expect(container.scrollTop).toBe(412);
		view.destroy();
	});

	it('does not treat a toolbar at the frame top as stuck because the keep scrolls down', () => {
		const container = createScrollContainer(1000);
		// Editor top on screen; the clicked line sits right under where the toolbar is.
		frameTop = 40;
		caretTop = 148;
		useManualFrames();
		const view = createFramedEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: 100 });
		advanceFrames(400);

		// Capped at 40px: the toolbar stays at the frame's top and covers nothing, so no clearance is added.
		expect(container.scrollTop).toBe(1040);
		expect(caretTop).toBe(108);
		view.destroy();
	});

	it('clears a toolbar that will stick only once the keep has scrolled the editor top away', () => {
		// Swap reset: frame at the top, the clicked line was near the top of the box.
		const container = createScrollContainer(0);
		frameTop = 1;
		caretTop = 704;
		useManualFrames();
		const view = createFramedEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: 20 });
		expect(caretTop).toBe(20);
		advanceFrames(400);

		// The keep scrolled the frame's top off; the toolbar now sticks at the container's top (0..48).
		expect(caretTop).toBeCloseTo(TOOLBAR_HEIGHT + TOOLBAR_GAP, 5);
		view.destroy();
	});

	it('stops an easing that is under way when an edit moves positions', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(100);
		const midway = caretTop;

		// An incoming edit before the caret, then content above resizes.
		view.dispatch(view.state.tr.insertText('x', 3));
		triggerResize();
		advanceFrames(400);

		expect(caretTop).toBe(midway);
		view.destroy();
	});

	it('ends an easing without throwing when the document shrinks below the caret position', () => {
		const container = createScrollContainer(1000);
		toolbarStuckAt = 100;
		useManualFrames();
		const view = createFramedEditorViewIn(container);
		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP });
		advanceFrames(100);
		const midway = caretTop;

		// An incoming edit removes everything after the first paragraph: the position no longer exists.
		view.dispatch(view.state.tr.delete(IN_SECOND_PARAGRAPH - 5, view.state.doc.content.size));

		expect(() => advanceFrames(400)).not.toThrow();
		expect(caretTop).toBe(midway);
		view.destroy();
	});

	it('leaves a toolbar that scrolls with the content alone, even when the line is right under it', () => {
		const container = createScrollContainer(1000);
		// Editor top on screen, toolbar at the frame's top (not stuck), first line just below it.
		frameTop = 40;
		caretTop = frameTop + TOOLBAR_HEIGHT + 4;
		useManualFrames();
		const view = createFramedEditorViewIn(container);

		applyInitialFocus(view, { pos: IN_SECOND_PARAGRAPH, viewportTop: caretTop });
		advanceFrames(400);

		expect(container.scrollTop).toBe(1000);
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
		it("stops the mount alignment's easing when the reader scrolls", () => {
			const container = createScrollContainer(1000);
			toolbarStuckAt = 100;
			useManualFrames();
			const view = createFramedEditorViewIn(container);
			const mountAlignment = {};
			applyInitialFocus(
				view,
				{ pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP },
				{ placeCaret: false, mountAlignment },
			);
			advanceFrames(100);
			const lineTopAtScroll = caretTop;

			document.dispatchEvent(new Event('wheel'));
			advanceFrames(300);

			expect(caretTop).toBe(lineTopAtScroll);
			expect(frames.size).toBe(0);
			view.destroy();
		});

		it("ends the mount alignment's easing when the editor is enabled", () => {
			const container = createScrollContainer(1000);
			toolbarStuckAt = 100;
			useManualFrames();
			const view = createFramedEditorViewIn(container);
			const initialFocus = { pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP };
			const mountAlignment = {};
			applyInitialFocus(view, initialFocus, { placeCaret: false, mountAlignment });
			advanceFrames(50);
			const [mountFrame] = [...frames.keys()];

			applyInitialFocus(view, initialFocus, { mountAlignment });

			expect(window.cancelAnimationFrame).toHaveBeenCalledWith(mountFrame);
			// @ts-expect-error TS2345: the pending animation frame was created by this test.
			expect(frames.has(mountFrame)).toBe(false);
			view.destroy();
		});

		it('clears the toolbar without easing when nothing could cancel the easing', () => {
			const container = createScrollContainer(1000);
			toolbarStuckAt = 100;
			useManualFrames();
			const view = createFramedEditorViewIn(container);

			applyInitialFocus(
				view,
				{ pos: IN_SECOND_PARAGRAPH, viewportTop: CLICKED_LINE_TOP },
				{ placeCaret: false },
			);

			expect(caretTop).toBeCloseTo(toolbarStuckAt + TOOLBAR_HEIGHT + TOOLBAR_GAP, 5);
			expect(frames.size).toBe(0);
			view.destroy();
		});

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
