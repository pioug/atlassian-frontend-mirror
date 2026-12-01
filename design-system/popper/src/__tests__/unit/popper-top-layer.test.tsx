import React, { useLayoutEffect } from 'react';

import __noop from '@atlaskit/ds-lib/noop';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { Manager } from '../../manager';
import { Popper } from '../../popper';
import { Reference } from '../../reference';

// Wraps the real hook, so the tests can read the placement it gets.
jest.mock('@atlaskit/top-layer/use-anchored-popover', () => {
	const actual = jest.requireActual('@atlaskit/top-layer/use-anchored-popover');
	return { ...actual, useAnchoredPopover: jest.fn(actual.useAnchoredPopover) };
});

// Top-layer renders use the native Popover API, which jsdom does not
// implement. Stub the methods we touch so tests never hit unimplemented
// browser code paths.
beforeAll(() => {
	if (!(HTMLElement.prototype as unknown as { showPopover?: () => void }).showPopover) {
		(HTMLElement.prototype as unknown as { showPopover: () => void }).showPopover =
			function showPopover() {};
		(HTMLElement.prototype as unknown as { hidePopover: () => void }).hidePopover =
			function hidePopover() {};
		(HTMLElement.prototype as unknown as { togglePopover: () => void }).togglePopover =
			function togglePopover() {};
	}
});

function createReferenceButton(): HTMLButtonElement {
	const reference = document.createElement('button');
	reference.setAttribute('aria-label', 'reference anchor');
	document.body.appendChild(reference);
	return reference;
}

afterEach(() => {
	document.body.innerHTML = '';
});

// Covered by the dedicated `accessibility.test.tsx` in this folder; the
// suite below exercises FF-on adapter wiring behaviour rather than a11y.
describe('Popper FF-on top-layer adapter', () => {
	it('passes inert style / arrowProps.style and verbatim placement to children', () => {
		passGate('platform-dst-top-layer');

		const reference = createReferenceButton();

		let captured: {
			ref: unknown;
			style: unknown;
			placement: unknown;
			arrowProps: { style: unknown };
		} | null = null;

		render(
			<Popper referenceElement={reference} placement="top-end">
				{({ ref, style, placement, arrowProps }) => {
					captured = { ref, style, placement, arrowProps };
					return <div ref={ref as React.Ref<HTMLDivElement>}>popover content</div>;
				}}
			</Popper>,
		);

		expect(captured).not.toBeNull();
		expect(captured!.placement).toBe('top-end');
		expect(captured!.style).toEqual({});
		expect(captured!.arrowProps.style).toEqual({});
		expect(typeof captured!.ref).toBe('function');
	});

	it('renders its content with no referenceElement and no Manager anchor', () => {
		passGate('platform-dst-top-layer');

		render(
			<Popper>
				{({ ref }) => (
					<div ref={ref as React.Ref<HTMLDivElement>} data-testid="popover-content">
						x
					</div>
				)}
			</Popper>,
		);

		// The popper is open while it is mounted. With no reference it is not anchored.
		expect(screen.getByTestId('popover-content')).toBeInTheDocument();
	});

	it('reads anchor from <Manager>/<Reference> context when no referenceElement', () => {
		passGate('platform-dst-top-layer');

		render(
			<Manager>
				<Reference>
					{({ ref }) => (
						<button
							ref={ref as React.Ref<HTMLButtonElement>}
							type="button"
							data-testid="ref-btn"
							aria-label="trigger"
						>
							trigger
						</button>
					)}
				</Reference>
				<Popper>
					{({ ref }) => (
						<div ref={ref as React.Ref<HTMLDivElement>} data-testid="popper-content">
							content
						</div>
					)}
				</Popper>
			</Manager>,
		);

		// The popover surface mounts with the popper, anchored to the element that `<Reference>`
		// published.
		expect(screen.getByTestId('popper-content')).toBeInTheDocument();
	});

	it('is anchored in the commit that mounts it together with its <Reference>', () => {
		passGate('platform-dst-top-layer');

		// Rendered after `<Popper>`, so its layout effect runs after the positioning effect of the
		// same commit. It runs once, in the mount commit.
		const hasPositionAtMount: boolean[] = [];
		function AfterPopper(): null {
			useLayoutEffect(() => {
				// eslint-disable-next-line testing-library/no-node-access
				const host = screen.getByTestId('popper-content').closest('[popover]');
				// Only the positioning hook writes inline styles on the host, and only with an anchor.
				hasPositionAtMount.push(host?.hasAttribute('style') ?? false);
			}, []);
			return null;
		}

		render(
			<Manager>
				<Reference>
					{({ ref }) => (
						<button ref={ref as React.Ref<HTMLButtonElement>} type="button" aria-label="trigger">
							trigger
						</button>
					)}
				</Reference>
				<Popper>
					{({ ref }) => (
						<div ref={ref as React.Ref<HTMLDivElement>} data-testid="popper-content">
							content
						</div>
					)}
				</Popper>
				<AfterPopper />
			</Manager>,
		);

		expect(hasPositionAtMount).toEqual([true]);
	});

	it('silently ignores the modifiers prop and does not warn', () => {
		passGate('platform-dst-top-layer');
		const warn = jest.spyOn(console, 'warn').mockImplementation(__noop);

		const reference = createReferenceButton();

		render(
			<Popper referenceElement={reference} modifiers={[{ name: 'noop', enabled: true }]}>
				{({ ref }) => <div ref={ref as React.Ref<HTMLDivElement>}>x</div>}
			</Popper>,
		);

		expect(warn).not.toHaveBeenCalled();

		warn.mockRestore();
	});

	it('passes the offset prop to the top-layer placement', () => {
		passGate('platform-dst-top-layer');

		const reference = createReferenceButton();

		render(
			<Popper referenceElement={reference} placement="bottom-start" offset={[4, 32]}>
				{({ ref }) => <div ref={ref as React.Ref<HTMLDivElement>}>x</div>}
			</Popper>,
		);

		// jsdom has no layout, so check the placement the positioning hook gets.
		expect(jest.mocked(useAnchoredPopover)).toHaveBeenCalledWith(
			expect.objectContaining({
				isEnabled: true,
				placement: expect.objectContaining({
					offset: { gap: 32, crossAxisShift: { value: 4, direction: 'forwards' } },
				}),
			}),
		);
	});

	it('returns stable update and forceUpdate identities across re-renders', () => {
		passGate('platform-dst-top-layer');

		const reference = createReferenceButton();

		const captured: { update: unknown[]; forceUpdate: unknown[] } = {
			update: [],
			forceUpdate: [],
		};

		const { rerender } = render(
			<Popper referenceElement={reference}>
				{({ ref, update, forceUpdate }) => {
					captured.update.push(update);
					captured.forceUpdate.push(forceUpdate);
					return <div ref={ref as React.Ref<HTMLDivElement>}>x</div>;
				}}
			</Popper>,
		);

		rerender(
			<Popper referenceElement={reference}>
				{({ ref, update, forceUpdate }) => {
					captured.update.push(update);
					captured.forceUpdate.push(forceUpdate);
					return <div ref={ref as React.Ref<HTMLDivElement>}>x</div>;
				}}
			</Popper>,
		);

		// Identity must be preserved across renders so consumers that
		// place these in useEffect dep arrays do not see spurious re-runs.
		expect(captured.update.length).toBeGreaterThanOrEqual(2);
		expect(captured.update[0]).toBe(captured.update[captured.update.length - 1]);
		expect(captured.forceUpdate[0]).toBe(captured.forceUpdate[captured.forceUpdate.length - 1]);
	});

	it('silently ignores the strategy prop and does not warn', () => {
		passGate('platform-dst-top-layer');
		const warn = jest.spyOn(console, 'warn').mockImplementation(__noop);

		const reference = createReferenceButton();

		render(
			<Popper referenceElement={reference} strategy="absolute">
				{({ ref }) => <div ref={ref as React.Ref<HTMLDivElement>}>x</div>}
			</Popper>,
		);

		expect(warn).not.toHaveBeenCalled();

		warn.mockRestore();
	});

	// The `useAnchoredPopoverAtPoint` branch. The legacy one is covered by
	// `unit/index.tsx`.
	it('renders the popover surface when referenceElement is a VirtualElement', () => {
		passGate('platform-dst-top-layer');

		const virtual = {
			getBoundingClientRect(): DOMRect {
				return {
					top: 10,
					left: 10,
					right: 100,
					bottom: 30,
					width: 90,
					height: 20,
					x: 10,
					y: 10,
					toJSON: __noop,
				};
			},
		};

		render(
			<Popper referenceElement={virtual}>
				{({ ref }) => (
					<div ref={ref as React.Ref<HTMLDivElement>} data-testid="virtual-popper-content">
						content
					</div>
				)}
			</Popper>,
		);

		expect(screen.getByTestId('virtual-popper-content')).toBeInTheDocument();
	});
});
