import React, { useRef } from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { getFocusables } from '../../src/focus/get-focusables';
import { getTabStops } from '../../src/focus/get-tab-stops';
import { useFocusWrap } from '../../src/internal/use-focus-wrap';

// A focus wrap has the scroll containers that Chrome puts in its Tab order (keyboard focusable
// scroll containers). The Chrome result is in `__tests__/playwright/dialog-initial-focus.spec.tsx`.

// jsdom has no layout: give `element` an `overflow` style on `axis`, and the sizes of a box that
// overflows on that axis.
function setOverflow({
	element,
	overflow = 'auto',
	axis = 'y',
}: {
	element: HTMLElement;
	overflow?: 'auto' | 'hidden' | 'visible';
	axis?: 'x' | 'y';
}): void {
	element.style.setProperty(`overflow-${axis}`, overflow);
	const [scrollSize, clientSize] =
		axis === 'y' ? ['scrollHeight', 'clientHeight'] : ['scrollWidth', 'clientWidth'];
	Object.defineProperty(element, scrollSize, { configurable: true, value: 400 });
	Object.defineProperty(element, clientSize, { configurable: true, value: 100 });
}

function getTestIds(elements: HTMLElement[]): (string | null)[] {
	return elements.map((element) => element.getAttribute('data-testid'));
}

function mountContainer(children: React.ReactNode): HTMLElement {
	render(<div data-testid="container">{children}</div>);
	return screen.getByTestId('container');
}

describe('getTabStops', () => {
	it('adds a scroll container with text only, in DOM order', () => {
		const container = mountContainer(
			<>
				<button type="button" data-testid="before">
					Before
				</button>
				<div data-testid="scroller">Text</div>
				<button type="button" data-testid="after">
					After
				</button>
			</>,
		);
		setOverflow({ element: screen.getByTestId('scroller') });

		expect(getTestIds(getTabStops({ container }))).toEqual(['before', 'scroller', 'after']);
		expect(getTestIds(getFocusables({ container }))).toEqual(['before', 'after']);
	});

	it('adds a scroll container that overflows on the x axis only', () => {
		const container = mountContainer(<div data-testid="scroller">Text</div>);
		setOverflow({ element: screen.getByTestId('scroller'), axis: 'x' });

		expect(getTestIds(getTabStops({ container }))).toEqual(['scroller']);
	});

	it('does not add a scroll container that holds a Tab stop', () => {
		const container = mountContainer(
			<div data-testid="scroller">
				<a href="#help" data-testid="link">
					Scroll container help
				</a>
			</div>,
		);
		setOverflow({ element: screen.getByTestId('scroller') });

		expect(getTestIds(getTabStops({ container }))).toEqual(['link']);
	});

	it('adds a scroll container that holds only elements that Tab skips', () => {
		const container = mountContainer(
			<div data-testid="scroller">
				<p tabIndex={-1}>Heading</p>
				<button type="button" disabled>
					Disabled
				</button>
			</div>,
		);
		setOverflow({ element: screen.getByTestId('scroller') });

		expect(getTestIds(getTabStops({ container }))).toEqual(['scroller']);
	});

	it('adds only the inner one of two nested scroll containers', () => {
		const container = mountContainer(
			<div data-testid="outer">
				<div data-testid="inner">Text</div>
			</div>,
		);
		setOverflow({ element: screen.getByTestId('outer') });
		setOverflow({ element: screen.getByTestId('inner') });

		expect(getTestIds(getTabStops({ container }))).toEqual(['inner']);
	});

	it('does not add a box the user cannot scroll', () => {
		const container = mountContainer(
			<>
				<div data-testid="hidden">Text</div>
				<div data-testid="no-overflow">Text</div>
				<div data-testid="visible">Text</div>
			</>,
		);
		setOverflow({ element: screen.getByTestId('hidden'), overflow: 'hidden' });
		screen.getByTestId('no-overflow').style.setProperty('overflow-y', 'auto');
		setOverflow({ element: screen.getByTestId('visible'), overflow: 'visible' });

		expect(getTabStops({ container })).toEqual([]);
	});

	it('does not add an inert scroll container, and adds one with a `tabindex` once', () => {
		const container = mountContainer(
			<>
				<div data-testid="inert">Text</div>
				<div data-testid="tabindex">Text</div>
			</>,
		);
		setOverflow({ element: screen.getByTestId('inert') });
		screen.getByTestId('inert').setAttribute('inert', '');
		setOverflow({ element: screen.getByTestId('tabindex') });
		screen.getByTestId('tabindex').setAttribute('tabindex', '0');

		expect(getTestIds(getTabStops({ container }))).toEqual(['tabindex']);
	});

	it('adds a scroll container in an open nested popover, but not in a closed one or a nested dialog', () => {
		const container = mountContainer(
			<>
				<div data-testid="closed-popover">
					<div data-testid="in-closed-popover">Text</div>
				</div>
				<div role="dialog" aria-label="Nested" data-testid="nested-dialog">
					<div data-testid="in-nested-dialog">Text</div>
				</div>
				<div data-testid="open-popover">
					<div data-testid="in-open-popover">Text</div>
				</div>
			</>,
		);
		// React 18 does not set `popover` from a prop.
		for (const testId of ['closed-popover', 'nested-dialog', 'open-popover']) {
			screen.getByTestId(testId).setAttribute('popover', 'manual');
		}
		screen.getByTestId('nested-dialog').showPopover();
		screen.getByTestId('open-popover').showPopover();
		for (const testId of ['in-closed-popover', 'in-nested-dialog', 'in-open-popover']) {
			setOverflow({ element: screen.getByTestId(testId) });
		}

		// A closed layer, and a layer that wraps its own Tab, are not in this Tab order.
		expect(getTestIds(getTabStops({ container }))).toEqual(['in-open-popover']);
	});
});

function FocusWrapHarness({ children }: { children: React.ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);
	useFocusWrap({ elementRef: ref, role: 'dialog', phase: 'open' });
	return (
		<div ref={ref} data-testid="container">
			{children}
		</div>
	);
}

describe('useFocusWrap with a scroll container', () => {
	// jsdom, like WebKit, does not focus an element that is not a control and has no `tabindex`.
	it('moves on when the scroll container does not take focus', () => {
		render(
			<FocusWrapHarness>
				<button type="button" data-testid="before">
					Before
				</button>
				<div data-testid="scroller">Text</div>
				<button type="button" data-testid="after">
					After
				</button>
			</FocusWrapHarness>,
		);
		setOverflow({ element: screen.getByTestId('scroller') });
		const before = screen.getByTestId('before');
		before.focus();

		before.dispatchEvent(
			new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
		);
		expect(screen.getByTestId('after')).toHaveFocus();

		screen.getByTestId('after').dispatchEvent(
			new KeyboardEvent('keydown', {
				key: 'Tab',
				shiftKey: true,
				bubbles: true,
				cancelable: true,
			}),
		);
		expect(before).toHaveFocus();
	});

	it('does not move on past a control that does not take focus', () => {
		render(
			<FocusWrapHarness>
				<button type="button" data-testid="before">
					Before
				</button>
				<button
					type="button"
					data-testid="refuses"
					onFocus={() => screen.getByTestId('before').focus()}
				>
					Refuses
				</button>
				<button type="button" data-testid="after">
					After
				</button>
			</FocusWrapHarness>,
		);
		const before = screen.getByTestId('before');
		before.focus();

		before.dispatchEvent(
			new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
		);
		expect(before).toHaveFocus();
	});
});
