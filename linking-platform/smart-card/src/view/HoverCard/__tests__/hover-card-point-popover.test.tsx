import React from 'react';

import { IntlProvider } from 'react-intl';

import { SmartCardProvider as Provider } from '@atlaskit/link-provider/smart-card-provider';
import { useAnchoredPopoverAtPoint } from '@atlaskit/top-layer/use-anchored-popover-at-point';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, render, waitFor } from '@atlassian/testing-library/testing-library/react';

import { HoverCard } from '../../../entry-points/hover';
import { fakeFactory } from '../../../utils/fake-factory';
import { HoverCardPointPopover } from '../components/HoverCardPointPopover';
import { mockConfluenceResponse } from './__mocks__/mocks';
import { mockUrl } from './common/common.test-utils';

// Records each point the hook reads: it reads `getPoint` each time `isEnabled` turns on.
const mockPointHook = { wasEnabled: false, readPoints: [] as unknown[] };
jest.mock('@atlaskit/top-layer/use-anchored-popover-at-point', () => {
	const actual = jest.requireActual<
		typeof import('@atlaskit/top-layer/use-anchored-popover-at-point')
	>('@atlaskit/top-layer/use-anchored-popover-at-point');
	return {
		...actual,
		useAnchoredPopoverAtPoint: jest.fn(
			(options: Parameters<typeof actual.useAnchoredPopoverAtPoint>[0]) => {
				if (options.isEnabled && !mockPointHook.wasEnabled) {
					mockPointHook.readPoints.push(options.getPoint());
				}
				mockPointHook.wasEnabled = Boolean(options.isEnabled);
				return actual.useAnchoredPopoverAtPoint(options);
			},
		),
	};
});

// The point anchor and the layer are covered here; where the browser puts the card is covered by
// visual regression tests.
skipAutoA11yFile();

const mockUseAnchoredPopoverAtPoint = jest.mocked(useAnchoredPopoverAtPoint);

const renderHoverCard = ({ noFadeDelay = true }: { noFadeDelay?: boolean } = {}) => {
	const mockFetch = jest.fn(() => Promise.resolve(mockConfluenceResponse));
	const mockClient = new (fakeFactory(mockFetch))();
	render(
		<IntlProvider locale="en">
			<Provider client={mockClient}>
				<div data-testid="scroll-container">
					<HoverCard
						url={mockUrl}
						noFadeDelay={noFadeDelay}
						hoverPreviewOptions={{ fadeInDelay: 0 }}
					>
						<div data-testid="hover-trigger">Hover on me</div>
					</HoverCard>
				</div>
			</Provider>
		</IntlProvider>,
	);
	return screen.getByTestId('hover-card-trigger-wrapper');
};

describe('hover card on the top layer', () => {
	beforeEach(() => {
		mockUseAnchoredPopoverAtPoint.mockClear();
		mockPointHook.wasEnabled = false;
		mockPointHook.readPoints = [];
	});

	it('anchors the card at the cursor, moved right by the card gap', async () => {
		passGate('platform-dst-top-layer');
		const trigger = renderHoverCard();

		fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });

		const card = await screen.findByTestId('hover-card');
		expect(screen.getByTestId('hover-card--container')).toContainElement(card);
		expect(screen.getByTestId('hover-card--container').matches(':popover-open')).toBe(true);
		expect(mockPointHook.readPoints).toEqual([{ x: 110, y: 50 }]);
	});

	it('anchors each open at the cursor of that open', async () => {
		passGate('platform-dst-top-layer');
		const trigger = renderHoverCard();

		fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });
		await screen.findByTestId('hover-card');
		fireEvent.mouseLeave(trigger);
		await waitFor(() => expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument());

		fireEvent.mouseOver(trigger, { clientX: 300, clientY: 80 });
		await screen.findByTestId('hover-card');
		expect(mockPointHook.readPoints).toEqual([
			{ x: 110, y: 50 },
			{ x: 310, y: 80 },
		]);
	});

	it('opens below the start of the trigger when it opens without a cursor', async () => {
		passGate('platform-dst-top-layer');
		const trigger = renderHoverCard();
		// The outer span around the trigger is what the card measures.
		jest
			.spyOn(trigger.parentElement as HTMLElement, 'getBoundingClientRect')
			.mockReturnValue({ left: 40, bottom: 30 } as DOMRect);

		fireEvent.keyDown(trigger, { key: ' ' });

		expect(await screen.findByTestId('hover-card')).toBeInTheDocument();
		expect(mockPointHook.readPoints).toEqual([{ x: 40, y: 30 }]);
	});

	it('closes on Escape', async () => {
		passGate('platform-dst-top-layer');
		const trigger = renderHoverCard();
		fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });
		await screen.findByTestId('hover-card');

		fireEvent.keyDown(document.body, { key: 'Escape' });

		await waitFor(() => expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument());
	});

	describe('on scroll', () => {
		it('closes at once when the page scrolls, without the hide delay', async () => {
			passGate('platform-dst-top-layer');
			const trigger = renderHoverCard({ noFadeDelay: false });
			fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });
			await screen.findByTestId('hover-card');

			fireEvent.scroll(window);

			// Shorter than the 300ms hide delay.
			await waitFor(() => expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument(), {
				timeout: 200,
			});
		});

		it('closes when a scroll container around the trigger scrolls', async () => {
			passGate('platform-dst-top-layer');
			const trigger = renderHoverCard();
			fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });
			await screen.findByTestId('hover-card');

			fireEvent.scroll(screen.getByTestId('scroll-container'));

			await waitFor(() => expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument());
		});

		it('stays open when something inside the card scrolls', async () => {
			passGate('platform-dst-top-layer');
			const trigger = renderHoverCard();
			fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });
			const card = await screen.findByTestId('hover-card');

			fireEvent.scroll(card);

			expect(screen.getByTestId('hover-card--container').matches(':popover-open')).toBe(true);
		});

		it('stays closed after the scroll until the trigger is entered again', async () => {
			passGate('platform-dst-top-layer');
			const trigger = renderHoverCard({ noFadeDelay: false });
			fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });
			await screen.findByTestId('hover-card');
			fireEvent.scroll(window);
			await waitFor(() => expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument());

			// Longer than the hide delay: no timer opens the card again.
			await act(() => new Promise((resolve) => setTimeout(resolve, 400)));
			expect(screen.queryByTestId('hover-card')).not.toBeInTheDocument();

			fireEvent.mouseOver(trigger, { clientX: 120, clientY: 60 });
			expect(await screen.findByTestId('hover-card')).toBeInTheDocument();
		});
	});

	describe('focus', () => {
		const noop = jest.fn();
		const getPoint = () => ({ x: 10, y: 10 });
		const triggerRef = { current: null };

		const renderDialogCard = ({ isOpen }: { isOpen: boolean }) => (
			<>
				<input aria-label="Outside" />
				<HoverCardPointPopover
					testId="hover-card"
					isOpen={isOpen}
					role="dialog"
					label="Preview"
					getPoint={getPoint}
					onClose={noop}
					onOutsideScroll={noop}
					triggerRef={triggerRef}
				>
					<button type="button">Inside</button>
				</HoverCardPointPopover>
			</>
		);

		// No gate here: `HoverCardPointPopover` is the top-layer path, and it reads no gate.
		it('keeps focus where it was when a card with a dialog role opens', async () => {
			const { rerender } = render(renderDialogCard({ isOpen: false }));
			screen.getByRole('textbox', { name: 'Outside' }).focus();

			rerender(renderDialogCard({ isOpen: true }));
			// Longer than the time a layer takes to set its initial focus.
			await act(() => new Promise((resolve) => setTimeout(resolve, 100)));

			expect(screen.getByTestId('hover-card--container').matches(':popover-open')).toBe(true);
			expect(screen.getByTestId('hover-card--container')).toHaveAttribute('role', 'dialog');
			expect(screen.getByRole('button', { name: 'Inside' })).not.toHaveFocus();
			expect(screen.getByRole('textbox', { name: 'Outside' })).toHaveFocus();
		});
	});

	it('keeps the legacy popup when the gate is off', async () => {
		failGate('platform-dst-top-layer');
		const trigger = renderHoverCard();

		fireEvent.mouseOver(trigger, { clientX: 100, clientY: 50 });

		const card = await screen.findByTestId('hover-card');
		expect(card.closest('[popover]')).toBeNull();
		expect(mockUseAnchoredPopoverAtPoint).not.toHaveBeenCalled();
	});
});
