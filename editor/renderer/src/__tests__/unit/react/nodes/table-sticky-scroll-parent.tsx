import React from 'react';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { act } from '@atlassian/testing-library/act';
import { screen } from '@atlassian/testing-library/screen';

import Table from '../../../../react/nodes/table';
import { OverflowParent } from '../../../../react/nodes/table/sticky';
import { TableCell, TableHeader } from '../../../../react/nodes/tableCell';
import TableRow from '../../../../react/nodes/tableRow';

const EXPERIMENT = 'platform_editor_defer_layout_reads';

let computedStyle: jest.SpyInstance;
let added: HTMLElement[] = [];

const element = <K extends keyof HTMLElementTagNameMap>(
	tag: K,
	parent: Node,
	attrs: { id?: string; scrolls?: boolean } = {},
): HTMLElementTagNameMap[K] => {
	const el = (parent.ownerDocument ?? document).createElement(tag);
	if (attrs.id) {
		el.id = attrs.id;
	}
	if (attrs.scrolls) {
		el.style.overflowY = 'scroll';
	}
	parent.appendChild(el);
	if (parent === document.body) {
		added.push(el);
	}
	return el;
};

/** A table two levels inside an element that scrolls, next to another element that scrolls. */
const pageWithScroller = () => {
	const other = element('div', document.body, { id: 'other', scrolls: true });
	const scroller = element('div', document.body, { id: 'scroller', scrolls: true });
	const table = element('table', element('div', scroller));
	return { other, scroller, table };
};

/** A table with nothing above it that scrolls, so that it scrolls with the window. */
const pageWithoutScroller = () => {
	const wrapper = element('div', document.body, { id: 'wrapper' });
	const table = element('table', element('div', wrapper));
	return { wrapper, table };
};

const scroll = (target: EventTarget) => {
	// As the browser sends them: only the document's scroll event bubbles (to the window).
	target.dispatchEvent(new Event('scroll', { bubbles: target === document }));
};

// These two are OverflowParent's own methods, not the DOM's.
const listen = (parent: OverflowParent, listener: EventListener, type = 'scroll') => {
	// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
	parent.addEventListener(type, listener);
};
const stopListening = (parent: OverflowParent, listener: EventListener) => {
	// eslint-disable-next-line @repo/internal/dom-events/no-unsafe-event-listeners
	parent.removeEventListener('scroll', listener);
};

beforeEach(() => {
	// The read that recalculates the style of the document. jsdom has no style to recalculate, so
	// the tests check when it happens and for which elements.
	computedStyle = jest.spyOn(window, 'getComputedStyle');
});

afterEach(() => {
	added.forEach((el) => el.remove());
	added = [];
	jest.restoreAllMocks();
});

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('OverflowParent', () => {
	describe('with platform_editor_defer_layout_reads off', () => {
		beforeEach(() => {
			mockExpDisabled(EXPERIMENT);
		});

		it('looks for the scroll parent when it is created', () => {
			const { scroller, table } = pageWithScroller();

			const parent = OverflowParent.fromElement(table);

			expect(computedStyle).toHaveBeenCalledWith(scroller);
			computedStyle.mockClear();
			expect(parent.id).toBe('scroller');
			expect(parent.isElement).toBe(true);
			expect(computedStyle).not.toHaveBeenCalled();
		});

		it('adds a scroll listener to the scroll parent at once', () => {
			const { other, scroller, table } = pageWithScroller();
			const onScroll = jest.fn();

			listen(OverflowParent.fromElement(table), onScroll);
			scroll(other);
			expect(onScroll).not.toHaveBeenCalled();
			scroll(scroller);

			expect(onScroll).toHaveBeenCalledTimes(1);
		});
	});

	describe('with platform_editor_defer_layout_reads on', () => {
		beforeEach(() => {
			mockExpEnabled(EXPERIMENT);
		});

		it('reads no computed style when it is created or when a scroll listener is added', () => {
			const { table } = pageWithScroller();

			listen(OverflowParent.fromElement(table), jest.fn());

			expect(computedStyle).not.toHaveBeenCalled();
		});

		it('gives the first scroll event of the scroll parent to a listener added before it', () => {
			const { scroller, table } = pageWithScroller();
			const onScroll = jest.fn();
			listen(OverflowParent.fromElement(table), onScroll);

			scroll(scroller);

			expect(computedStyle).toHaveBeenCalledWith(scroller);
			expect(onScroll).toHaveBeenCalledTimes(1);
			expect(onScroll.mock.calls[0][0].target).toBe(scroller);

			// From here on the listener is on the scroll parent, and nothing looks for it again.
			computedStyle.mockClear();
			scroll(scroller);
			expect(onScroll).toHaveBeenCalledTimes(2);
			expect(computedStyle).not.toHaveBeenCalled();
		});

		it('gives the first scroll event of the document to a listener of a table that scrolls with the window', () => {
			const { table } = pageWithoutScroller();
			const onScroll = jest.fn();
			const parent = OverflowParent.fromElement(table);
			listen(parent, onScroll);

			scroll(document);

			expect(onScroll).toHaveBeenCalledTimes(1);
			expect(parent.isElement).toBe(false);
			scroll(document);
			expect(onScroll).toHaveBeenCalledTimes(2);
		});

		it('gives a scroll event sent to the window to a listener of a table that scrolls with the window', () => {
			const { table } = pageWithoutScroller();
			const onScroll = jest.fn();
			listen(OverflowParent.fromElement(table), onScroll);

			scroll(window);

			expect(onScroll).toHaveBeenCalledTimes(1);
		});

		it('does not give the scroll of another element to the listener', () => {
			const { other, scroller, table } = pageWithScroller();
			const onScroll = jest.fn();
			listen(OverflowParent.fromElement(table), onScroll);

			scroll(other);

			// The first scroll event in the document is when the scroll parent is looked for.
			expect(computedStyle).toHaveBeenCalledWith(scroller);
			expect(onScroll).not.toHaveBeenCalled();

			scroll(scroller);
			expect(onScroll).toHaveBeenCalledTimes(1);
		});

		it('does not give the scroll of an element to a listener of a table that scrolls with the window', () => {
			const { table } = pageWithoutScroller();
			const { other } = pageWithScroller();
			const onScroll = jest.fn();
			listen(OverflowParent.fromElement(table), onScroll);

			scroll(other);
			expect(onScroll).not.toHaveBeenCalled();

			scroll(document);
			expect(onScroll).toHaveBeenCalledTimes(1);
		});

		it('never looks for the scroll parent when the listener is removed before any scroll', () => {
			const { scroller, table } = pageWithScroller();
			const onScroll = jest.fn();
			const parent = OverflowParent.fromElement(table);
			listen(parent, onScroll);

			stopListening(parent, onScroll);
			scroll(scroller);

			expect(onScroll).not.toHaveBeenCalled();
			expect(computedStyle).not.toHaveBeenCalled();
		});

		it('keeps waiting for a listener that is still there when another one is removed', () => {
			const { scroller, table } = pageWithScroller();
			const removed = jest.fn();
			const kept = jest.fn();
			const parent = OverflowParent.fromElement(table);
			listen(parent, removed);
			listen(parent, kept);

			stopListening(parent, removed);
			scroll(scroller);

			expect(removed).not.toHaveBeenCalled();
			expect(kept).toHaveBeenCalledTimes(1);
		});

		it('removes a listener from the scroll parent once it has been found', () => {
			const { scroller, table } = pageWithScroller();
			const onScroll = jest.fn();
			const parent = OverflowParent.fromElement(table);
			listen(parent, onScroll);
			scroll(scroller);

			stopListening(parent, onScroll);
			scroll(scroller);

			expect(onScroll).toHaveBeenCalledTimes(1);
		});

		it('looks for the scroll parent when its top or its id is read, and moves the listeners to it', () => {
			const { scroller, table } = pageWithScroller();
			jest.spyOn(scroller, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 56, 800, 600));
			const onScroll = jest.fn();
			const parent = OverflowParent.fromElement(table);
			listen(parent, onScroll);

			expect(parent.top).toBe(56);
			expect(computedStyle).toHaveBeenCalledWith(scroller);
			expect(parent.id).toBe('scroller');

			scroll(scroller);
			expect(onScroll).toHaveBeenCalledTimes(1);
		});

		it('stops at the default scroll root when nothing closer scrolls', () => {
			const { table } = pageWithoutScroller();
			const parent = OverflowParent.fromElement(table, 'wrapper');
			listen(parent, jest.fn());

			expect(computedStyle).not.toHaveBeenCalled();
			expect(parent.id).toBe('wrapper');
		});

		it('adds a listener of another kind at once, since only a scroll can be waited for', () => {
			const { scroller, table } = pageWithScroller();
			const onResize = jest.fn();

			listen(OverflowParent.fromElement(table), onResize, 'resize');

			expect(computedStyle).toHaveBeenCalledWith(scroller);
			scroller.dispatchEvent(new Event('resize'));
			expect(onResize).toHaveBeenCalledTimes(1);
		});

		it('looks for the scroll parent at once for a table inside a shadow tree', () => {
			// A scroll event inside a shadow tree does not pass the window.
			const host = element('div', document.body);
			const shadow = host.attachShadow({ mode: 'open' });
			const scroller = element('div', shadow, { id: 'scroller', scrolls: true });
			const table = element('table', scroller);
			const onScroll = jest.fn();

			listen(OverflowParent.fromElement(table), onScroll);

			expect(computedStyle).toHaveBeenCalledWith(scroller);
			scroll(scroller);
			expect(onScroll).toHaveBeenCalledTimes(1);
		});

		it('looks for the scroll parent at once for a table in the document of a frame', () => {
			// A scroll event in a frame passes the frame's window, not this one.
			const frame = element('iframe', document.body);
			frame.title = 'A frame';
			const frameBody = frame.contentDocument?.body;
			if (!frameBody) {
				throw new Error('The frame has no document');
			}
			const scroller = element('div', frameBody, { id: 'scroller', scrolls: true });
			const table = element('table', scroller);
			const onScroll = jest.fn();

			listen(OverflowParent.fromElement(table), onScroll);

			expect(computedStyle).toHaveBeenCalledWith(scroller);
			scroll(scroller);
			expect(onScroll).toHaveBeenCalledTimes(1);
		});

		it('looks for the scroll parent at once for a table that is not in a document', () => {
			const detached = document.createElement('div');
			const table = element('table', detached);

			const parent = OverflowParent.fromElement(table);

			expect(computedStyle).toHaveBeenCalledWith(detached);
			expect(parent.isElement).toBe(false);
		});
	});
});

describe('a table with sticky headers', () => {
	const tableNode = defaultSchema.nodeFromJSON({
		type: 'table',
		attrs: { width: 1000 },
		content: [
			{ type: 'tableRow', content: [{ type: 'tableHeader', content: [{ type: 'paragraph' }] }] },
			{ type: 'tableRow', content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }] },
		],
	});

	const table = (
		<Table
			tableNode={tableNode}
			columnWidths={[1000]}
			layout="default"
			renderWidth={500}
			rendererAppearance="full-page"
			isNumberColumnEnabled={false}
			allowTableResizing
			stickyHeaders={{ offsetTop: 0 }}
		>
			<TableRow>{[<TableHeader key="header">Header</TableHeader>]}</TableRow>
			<TableRow>
				<TableCell>Body</TableCell>
			</TableRow>
		</Table>
	);

	let frames: FrameRequestCallback[];
	const runFrames = () => {
		act(() => {
			const callbacks = frames;
			frames = [];
			callbacks.forEach((callback) => callback(0));
		});
	};

	/**
	 * jsdom lays nothing out, so say where the table is: 1,000 px tall, with its top scrolled
	 * 100 px above the top of what it scrolls in. Its header should then stick.
	 */
	const scrollTableUp = (container: HTMLElement) => {
		container.querySelectorAll('table').forEach((tableElement) => {
			jest
				.spyOn(tableElement, 'getBoundingClientRect')
				.mockReturnValue(new DOMRect(0, -100, 760, 1000));
			jest.spyOn(tableElement, 'clientHeight', 'get').mockReturnValue(1000);
		});
	};

	beforeEach(() => {
		frames = [];
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
			frames.push(callback);
			return frames.length;
		});
	});

	describe.each([
		['off', mockExpDisabled],
		['on', mockExpEnabled],
	])('with platform_editor_defer_layout_reads %s', (arm, mockExperiment) => {
		beforeEach(() => {
			mockExperiment(EXPERIMENT);
		});

		it(`${arm === 'on' ? 'does not read' : 'reads'} the computed style of its ancestors while it mounts`, () => {
			const { container } = renderWithIntl(table);

			expect(computedStyle.mock.calls.some(([el]) => el === container)).toBe(arm === 'off');
		});

		it('has no stuck header before any scroll', () => {
			const { container } = renderWithIntl(table);
			scrollTableUp(container);
			runFrames();

			expect(screen.getByTestId('sticky-table-fixed')).toHaveAttribute('mode', 'none');
		});

		it('sticks its header on the first scroll of the window', () => {
			const { container } = renderWithIntl(table);
			scrollTableUp(container);

			act(() => {
				scroll(document);
			});
			runFrames();

			expect(screen.getByTestId('sticky-table-fixed')).toHaveAttribute('mode', 'stick');
		});

		it('sticks its header on the first scroll of the element it scrolls in', () => {
			const { container } = renderWithIntl(
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- the scroll parent is found by its computed overflow
				<div data-testid="scroller" style={{ overflowY: 'scroll' }}>
					{table}
				</div>,
			);
			scrollTableUp(container);

			act(() => {
				scroll(screen.getByTestId('scroller'));
			});
			runFrames();

			expect(screen.getByTestId('sticky-table-fixed')).toHaveAttribute('mode', 'stick');
		});

		it('does not stick its header when another element scrolls', () => {
			const { other } = pageWithScroller();
			const { container } = renderWithIntl(table);
			scrollTableUp(container);

			act(() => {
				scroll(other);
			});
			runFrames();

			expect(screen.getByTestId('sticky-table-fixed')).toHaveAttribute('mode', 'none');
		});

		it('stops listening when it unmounts', () => {
			const { unmount } = renderWithIntl(table);

			unmount();
			computedStyle.mockClear();
			scroll(document);

			expect(frames).toHaveLength(0);
			expect(computedStyle).not.toHaveBeenCalled();
		});
	});
});
